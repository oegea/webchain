// ── Pedir tokens ────────────────────────────────────────────────────────────
// Para probar la red hacen falta unos pocos tokens, y no deberían tener que pedirse a una persona. La red entrega
// una cantidad pequeña a quien la pida, sin preguntar nada (docs/adr/0049):
//
//   · sale de un FONDO DE ENTREGAS que cualquiera dota con una operación normal y pagada. Las reglas no sacan
//     tokens de la wallet de nadie: lo que hay en el fondo lo puso alguien a propósito, y no vuelve atrás;
//   · como mucho UNA entrega en toda la red cada handoutHours horas, de handoutAmount tokens (dos ajustes que vota
//     el stake). El límite es global y no por wallet: crear wallets es gratis, así que un límite por wallet no
//     limitaría nada. Pase lo que pase, del fondo no sale más que esa cantidad por intervalo;
//   · con handoutAmount a 0 (el valor de fábrica) no se entrega nada.
//
//   handout   { pool, given, count, last }   saldo del fondo, total entregado, nº de entregas, hora de la última
//
// Pedir no cuesta comisión, y eso NO lo decide este fichero sino el núcleo (src/kernel.js, versión 4 del protocolo):
// una petición solo entra en un bloque si aquí prospera. Por eso esta operación no puede «fallar cobrando»: o
// entrega, o no existe. Antes de la versión 4 ninguna de las dos operaciones existe.
const handoutState = () => db.get('handout') ?? { pool: 0, given: 0, count: 0, last: 0 };
// Las dos operaciones nacen con la versión 4: unas reglas nuevas instaladas en una red que sigue en la 3 se niegan
// con el mismo código que da una operación que no existe.
function handoutNeeds(method, args, allowed) {
  if (!(ctx.protocol >= 4)) fail('no_method', { method });
  // Ni un argumento de más: lo que no se conoce no se ignora, se rechaza.
  if (!args || typeof args !== 'object' || Array.isArray(args)) fail('bad_args');
  for (const key of Object.keys(args)) if (allowed.indexOf(key) < 0) fail('bad_args');
}

/** Dota el fondo de entregas con tokens del saldo libre de quien firma. No hay operación para recuperarlos. */
export function handout_fund(args) {
  handoutNeeds('handout_fund', args, ['amount']);
  const amount = int(args.amount, 1, 'bad_amount');
  const h = handoutState();
  move(ctx.sender, 'handout', amount, 'handout_fund'); // falla si no hay saldo libre suficiente
  db.set('handout', { pool: h.pool + amount, given: h.given, count: h.count, last: h.last });
  return { pool: h.pool + amount };
}

/** Pide la entrega del intervalo en curso. No mira quién pide: la primera petición que llega se la lleva. */
export function handout_claim(args) {
  handoutNeeds('handout_claim', args, []);
  const p = params();
  const amount = p.handoutAmount ?? 0;
  const hours = p.handoutHours ?? 24;
  // Los dos ajustes los valida la votación que los cambia; aquí no se da por hecho: sin una cantidad y un intervalo
  // con sentido, no se entrega.
  if (!Number.isSafeInteger(amount) || amount <= 0 || !Number.isSafeInteger(hours) || hours < 1) fail('handout_off');
  const h = handoutState();
  const next = h.last + hours * HOUR;
  if (h.count > 0 && ctx.time < next) fail('handout_wait', { until: next });
  if (h.pool < amount) fail('handout_empty');
  move('handout', ctx.sender, amount, 'handout');
  db.set('handout', { pool: h.pool - amount, given: h.given + amount, count: h.count + 1, last: ctx.time });
  return { amount, next: ctx.time + hours * HOUR };
}

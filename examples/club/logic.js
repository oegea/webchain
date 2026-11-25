// Club de socios: se entra pagando una cuota. El pago viaja adjunto a la operación (ctx.value),
// lo comprueban todos los validadores y, si algo falla, no se cobra nada.
const PRICE = 2_000_000; // 2 tokens, en unidades mínimas

export function join({ name }) {
  if (db.get('member:' + ctx.sender)) fail('Ya eres socio.');
  if (ctx.value < PRICE) fail('La cuota son 2 tokens.');
  pay(ctx.owner, ctx.value); // la cuota va a la wallet de quien publicó la app
  const n = (db.get('count') ?? 0) + 1;
  db.set('count', n);
  db.set('member:' + ctx.sender, { n, name: String(name ?? '').slice(0, 30) || 'socio', since: ctx.time });
  return { member: n };
}

// Solo los socios pueden escribir en el tablón.
export function post({ text }) {
  const me = db.get('member:' + ctx.sender);
  if (!me) fail('Solo los socios pueden publicar.');
  if (typeof text !== 'string' || !text.trim() || text.length > 200) fail('Escribe un mensaje de hasta 200 caracteres.');
  const n = (db.get('posts') ?? 0) + 1;
  db.set('posts', n);
  db.set('post:' + String(n).padStart(8, '0'), { by: me.name, wallet: ctx.sender, text: text.trim(), time: ctx.time });
  return { post: n };
}

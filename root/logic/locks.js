// ── Cesión con condiciones ──────────────────────────────────────────────────
// Enviar tokens a otra wallet (o a la propia) con UNA condición que el software hace cumplir. Hay dos clases:
//
//   sin transferir     grant { to, amount, days }
//                      Son de quien los recibe, pero durante esos días no puede enviarlos ni gastarlos. Sí puede
//                      aportarlos como stake (y entonces rinden); si los retira del stake antes de que venza el
//                      plazo, vuelven a lo bloqueado.
//   obligado a stake   grant { to, amount, days, stake: true, node }
//                      Nacen ya en stake, en el nodo que indica quien cede. Quien los recibe puede llevarlos a
//                      otro nodo cuando quiera, pero no retirarlos del stake hasta que pasen esos días.
//
// Vencido el plazo, son tokens corrientes: lo que se retire del stake va directo al saldo, y lo que esté parado se
// pasa al saldo con `unlock`. Un envío sin condiciones es una transferencia normal. Quien quiera repartir en varias
// partes con plazos distintos hace varias cesiones.
//
// NADIE PUEDE IMPONER CONDICIONES A LA WALLET DE OTRO. Una cesión a otra wallet es una OFERTA: los tokens salen de
// quien cede y quedan apartados hasta que quien los recibe la acepta (y entonces empieza a contar el plazo), la
// rechaza, o quien la hizo la retira. Sin esto, cualquiera podía llenar la lista de cesiones de otro, o cederle
// stake obligado en un nodo propio y hacerle daño con él. Cederse a uno mismo no necesita aceptación.
//
//   offer:<para>:<de>    { amount, days, stake, node, time }   una oferta pendiente (una por pareja)
//   offered:<de>:<para>  1                                     para que quien cede vea las suyas
//
// No hay nadie que vigile ni que revoque: las condiciones se cumplen porque las operaciones que las romperían
// fallan. Aceptada una cesión, nadie, ni quien la hizo ni la red, puede recuperarla ni cambiar su plazo.
//
// Lo bloqueado NO está en el saldo de la wallet, sino aparte: así ni una comisión ni un pago a una app pueden
// tocarlo, por ninguna vía.
//
//   locks:<wallet>   { bal, unbonding, at: { <nodo>: cantidad }, grants: [{ amount, until, stakeUntil, from }] }
//     bal         bloqueado y sin aportar (en la cuenta «locked:<wallet>» del libro)
//     at          bloqueado y aportado como stake, NODO A NODO: una penalización en un nodo solo reduce lo
//                 bloqueado en ese nodo, y nunca alcanza al stake libre que la wallet tenga en otro
//     unbonding   bloqueado y en la cola de retirada del stake
//     grants      las cesiones cuyo plazo aún no ha vencido (stakeUntil = until si obliga a stake; 0 si no)
const MIN_LOCKED = 100000000; // 100 tokens por cesión con condiciones
const MAX_GRANTS = 32; // cesiones vivas por wallet (todas aceptadas por ella)
const MAX_LOCK_DAYS = 3650;

function locksOf(wallet) {
  const l = db.get('locks:' + wallet) ?? { bal: 0, unbonding: 0, at: {}, grants: [] };
  l.grants = l.grants.filter((g) => g.until > ctx.time); // lo vencido deja de obligar
  // Una penalización puede haber reducido el stake de un nodo: lo bloqueado en ese nodo nunca supera lo que queda en él.
  for (const n of Object.keys(l.at).sort()) {
    const real = (db.get('stakers:' + n) ?? {})[wallet] ?? 0;
    if (l.at[n] > real) l.at[n] = real;
    if (l.at[n] <= 0) delete l.at[n];
  }
  return l;
}
function saveLocks(wallet, l) {
  if (l.bal === 0 && l.unbonding === 0 && Object.keys(l.at).length === 0 && l.grants.length === 0) { if (db.get('locks:' + wallet) !== undefined) db.del('locks:' + wallet); } else db.set('locks:' + wallet, l);
}
const lockedStake = (l) => Object.values(l.at).reduce((sum, v) => sum + v, 0);
const mustHold = (l) => l.grants.reduce((sum, g) => sum + g.amount, 0); // sin transferir, hoy
const mustStake = (l) => l.grants.reduce((sum, g) => sum + (g.stakeUntil > ctx.time ? g.amount : 0), 0); // en stake, hoy

function checkGrant({ to, amount, days, stake, node }) {
  if (!WALLET.test(to ?? '')) fail('bad_recipient');
  int(amount, 1, 'bad_amount');
  if (!Number.isSafeInteger(days) || days < 1 || days > MAX_LOCK_DAYS) fail('bad_grant');
  if (stake !== undefined && typeof stake !== 'boolean') fail('bad_grant');
  if (amount < MIN_LOCKED) fail('grant_too_small', { min: MIN_LOCKED });
  if (stake && !WALLET.test(node ?? '')) fail('bad_node');
}
// Hace efectiva una cesión: el plazo empieza ahora. payer: de dónde salen los tokens.
function applyGrant(to, from, { amount, days, stake, node }, payer) {
  const l = locksOf(to);
  if (l.grants.length >= MAX_GRANTS) fail('too_many_locks');
  const until = ctx.time + days * DAY;
  l.grants.push({ amount, until, stakeUntil: stake ? until : 0, from });
  if (stake) {
    const vals = db.get('validators');
    if (!(node in vals) && Object.keys(vals).length >= params().maxValidators) fail('max_validators');
    putStake(to, node, amount, payer); // el stake es de quien recibe
    l.at[node] = (l.at[node] ?? 0) + amount;
  } else {
    move(payer, 'locked:' + to, amount, 'grant');
    l.bal += amount;
  }
  saveLocks(to, l);
  return until;
}

export function grant({ to, amount, days, stake, node }) {
  checkGrant({ to, amount, days, stake, node });
  const terms = { amount, days, stake: !!stake, ...(stake ? { node } : {}) };
  if (to === ctx.sender) return { to, amount, until: applyGrant(to, ctx.sender, terms, ctx.sender), stake: !!stake, accepted: true };
  const key = `offer:${to}:${ctx.sender}`;
  if (db.get(key) !== undefined) fail('offer_pending'); // una oferta por pareja: se acepta, se rechaza o se retira antes de hacer otra
  move(ctx.sender, 'offers', amount, 'grant'); // apartado hasta que se acepte, se rechace o se retire
  db.set(key, { ...terms, time: ctx.time });
  db.set(`offered:${ctx.sender}:${to}`, 1);
  return { to, amount, stake: !!stake, accepted: false };
}

function takeOffer(to, from) {
  const key = `offer:${to}:${from}`;
  const o = db.get(key);
  if (o === undefined) fail('no_offer');
  db.del(key);
  db.del(`offered:${from}:${to}`);
  return o;
}
// Quien recibe acepta la oferta: desde ahora los tokens son suyos, con su condición y su plazo.
export function grant_accept({ from }) {
  if (!WALLET.test(from ?? '')) fail('bad_recipient');
  const o = takeOffer(ctx.sender, from);
  return { from, amount: o.amount, until: applyGrant(ctx.sender, from, o, 'offers'), stake: !!o.stake };
}
// Quien recibe la rechaza, o quien la hizo la retira: los tokens vuelven enteros a quien los ofreció.
export function grant_decline({ from }) {
  if (!WALLET.test(from ?? '')) fail('bad_recipient');
  const o = takeOffer(ctx.sender, from);
  move('offers', from, o.amount, 'grant_back');
  return { from, amount: o.amount };
}
export function grant_cancel({ to }) {
  if (!WALLET.test(to ?? '')) fail('bad_recipient');
  const o = takeOffer(to, ctx.sender);
  move('offers', ctx.sender, o.amount, 'grant_back');
  return { to, amount: o.amount };
}

// Lo que ya no está sujeto a ningún plazo deja de ser «bloqueado»: lo parado pasa al saldo, y lo que sigue en
// stake pasa a ser stake corriente (pero nunca por debajo de lo que alguna cesión aún obliga a tener en stake).
// Devuelve cuánto ha pasado al saldo.
function release(wallet, l) {
  const staked = lockedStake(l);
  const free = l.bal + staked + l.unbonding - mustHold(l);
  if (free <= 0) return 0;
  const spare = Math.min(l.bal, free);
  if (spare > 0) { move('locked:' + wallet, wallet, spare, 'unlock'); l.bal -= spare; }
  let loose = Math.min(Math.max(0, staked - mustStake(l)), free - spare);
  for (const n of Object.keys(l.at).sort()) {
    if (loose <= 0) break;
    const x = Math.min(l.at[n], loose);
    l.at[n] -= x;
    loose -= x;
    if (l.at[n] === 0) delete l.at[n];
  }
  return spare;
}

// Pasa al saldo libre lo que ya no está sujeto a ningún plazo.
export function unlock() {
  const l = locksOf(ctx.sender);
  const before = lockedStake(l);
  const spare = release(ctx.sender, l);
  saveLocks(ctx.sender, l);
  if (spare <= 0 && lockedStake(l) === before) fail('nothing_to_unlock');
  return { unlocked: spare, bal: l.bal, staked: lockedStake(l) };
}

// Aportar como stake tokens bloqueados (lo único que se puede hacer con ellos, además de tenerlos).
export function stake_locked({ node, amount }) {
  if (!WALLET.test(node ?? '')) fail('bad_node');
  int(amount, 1, 'bad_amount');
  if (amount < MIN_STAKE) fail('stake_too_small');
  settleMoves(ctx.sender);
  const l = locksOf(ctx.sender);
  if (amount > l.bal) fail('insufficient_funds', { missing: amount - l.bal });
  const vals = db.get('validators');
  if (!(node in vals) && Object.keys(vals).length >= params().maxValidators) fail('max_validators');
  const total = putStake(ctx.sender, node, amount, 'locked:' + ctx.sender);
  l.bal -= amount;
  l.at[node] = (l.at[node] ?? 0) + amount;
  saveLocks(ctx.sender, l);
  return { node, stake: total, validates: total >= params().minStake };
}

// Cuánto de lo que sale de un nodo es de origen bloqueado: sale primero el stake libre que la wallet tenga AHÍ.
// mine: lo que tenía en ese nodo antes de la operación.
const lockedLeaving = (l, node, amount, mine) => Math.max(0, (l.at[node] ?? 0) - (mine - amount));

// Al retirar stake de un nodo: comprueba que los plazos lo permiten y anota la parte bloqueada, que volverá a lo
// bloqueado. Devuelve esa parte.
function unstakeLocked(staker, node, amount, mine) {
  if (db.get('locks:' + staker) === undefined) return 0;
  const l = locksOf(staker);
  const part = lockedLeaving(l, node, amount, mine);
  if (part === 0) { saveLocks(staker, l); return 0; }
  if (lockedStake(l) - part < mustStake(l)) fail('stake_committed', { until: Math.max(...l.grants.map((g) => g.stakeUntil)) });
  l.at[node] -= part;
  if (l.at[node] === 0) delete l.at[node];
  l.unbonding += part;
  saveLocks(staker, l);
  return part;
}
// Al llevar stake de un nodo a otro: la parte bloqueada cambia de nodo con él. Sigue en stake: nada que comprobar.
function restakeLocked(staker, from, to, amount, mine) {
  if (db.get('locks:' + staker) === undefined) return;
  const l = locksOf(staker);
  const part = lockedLeaving(l, from, amount, mine);
  if (part > 0) {
    l.at[from] -= part;
    if (l.at[from] === 0) delete l.at[from];
    l.at[to] = (l.at[to] ?? 0) + part;
  }
  saveLocks(staker, l);
}
// Al recoger una retirada: la parte bloqueada vuelve a lo bloqueado (menos lo que una penalización se llevó), y lo
// que ya no tenga plazo sigue hasta el saldo.
function settleLocked(staker, lockedPart, lostPart) {
  if (lockedPart <= 0) return;
  const l = locksOf(staker);
  l.unbonding = Math.max(0, l.unbonding - lockedPart);
  l.bal += Math.max(0, lockedPart - lostPart);
  release(staker, l);
  saveLocks(staker, l);
}

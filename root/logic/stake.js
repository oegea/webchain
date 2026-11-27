// ── Stake ───────────────────────────────────────────────────────────────────
// Cualquier wallet puede aportar stake a un nodo. El nodo valida cuando reúne el mínimo.
// Quien aporta stake («staker») conserva su propiedad y su derecho a voto.
//
// CÓMO SE GUARDA. Un registro por cada cosa, nunca una lista que crece:
//
//   stk:<nodo>:<staker>   { a, d }   lo que esa wallet tiene en ese nodo (a) y su cuenta de rendimiento (d)
//   stkn:<nodo>           cuántas wallets distintas tienen stake en ese nodo
//   val:<nodo>            el stake total de ese nodo
//   valn                  cuántos nodos tienen stake · valok: cuántos reúnen el mínimo para validar
//   staked:<staker>       lo que esa wallet tiene en total (su peso al votar)
//   staked_total          todo el stake de la red
//   acc:<nodo>            rendimiento acumulado por cada unidad de stake en ese nodo (lo escribe el núcleo)
//   rewards_pool          rendimiento emitido y aún no cobrado
//
// Antes había un registro por nodo con la lista de todos sus stakers, y otro con la lista de todos los nodos. Para
// cambiar un dato había que leer y reescribir la lista entera, así que aportar o retirar stake costaba más cuanta
// más gente hubiera, y quien llenase una lista de wallets de un token podía dejar sin cómputo la operación de otro.
// Ahora aportar, retirar o mover stake toca solo los registros propios: cuesta lo mismo haya 3 personas o 3.000.
//
// EL RENDIMIENTO no se reparte escribiendo el saldo de cada persona en cada bloque. El núcleo suma en acc:<nodo>
// lo que ha rendido cada unidad de stake de ese nodo; cada aportación recuerda cuánto llevaba acumulado el nodo la
// última vez que se liquidó (d), y lo pendiente es la diferencia. Se cobra solo, antes de cualquier cambio en esa
// aportación, o cuando su dueño lo pide (claim).
const MIN_STAKE = 1000000; // 1 token por aportación
const MAX_STAKERS = 100; // wallets distintas con stake en un mismo nodo: acota lo único que aún las recorre, la penalización
const MAX_UNBONDING = 16; // retiradas en espera por wallet
const MAX_MOVES = 4; // traslados en tránsito por wallet
const SCALE = 1000000000000000000n; // precisión del rendimiento acumulado

const posKey = (node, staker) => `stk:${node}:${staker}`;
// Una red anterior a la versión 3 que aún no ha pasado sus datos al formato nuevo (system.js, migrateStake).
const ready = () => { if (db.get('validators') !== undefined) fail('upgrade_pending'); };
// Cuántos nodos reunirían un mínimo dado.
const validatingWith = (min) => dbList('val:').filter(([, v]) => v >= min).length;
const nodeTotal = (node) => db.get('val:' + node) ?? 0;
const accOf = (node) => BigInt(db.get('acc:' + node) ?? '0');
const bump = (key, by) => db.set(key, (db.get(key) ?? 0) + by);

// Fija lo que un staker tiene en total y mantiene al día la medida de concentración del stake:
//   staked_sq   suma de los cuadrados de lo que tiene cada staker (entero exacto, guardado como texto)
// Con ella se calcula cuánto stake hace falta para proponer cambios (ver governance.js).
function setStaked(staker, value) {
  const old = db.get('staked:' + staker) ?? 0;
  if (value < old) unvote(staker, value);
  db.set('staked_sq', String(BigInt(db.get('staked_sq') ?? '0') + BigInt(value) ** 2n - BigInt(old) ** 2n));
  db.set('staked:' + staker, value);
}
// Fija el stake total de un nodo y lleva la cuenta de cuántos nodos hay y cuántos validan.
function setNodeTotal(node, before, after) {
  if (after === 0) db.del('val:' + node); else db.set('val:' + node, after);
  if (before === 0 && after > 0) bump('valn', 1);
  if (before > 0 && after === 0) bump('valn', -1);
  const min = params().minStake;
  if (before < min && after >= min) bump('valok', 1);
  if (before >= min && after < min) bump('valok', -1);
}
// Paga a una aportación el rendimiento que tenía pendiente. Devuelve el acumulado del nodo, con el que se fija la
// nueva cuenta. Hay que llamarla SIEMPRE antes de cambiar el importe de una aportación.
function settleRewards(node, staker, pos) {
  const acc = accOf(node);
  const due = Number((BigInt(pos.a) * acc - BigInt(pos.d)) / SCALE);
  if (due > 0) { move('rewards', staker, due, 'reward'); bump('rewards_pool', -due); }
  return acc;
}
// Fija el importe de una aportación (0 la elimina), con su cuenta de rendimiento al día.
// owed: rendimiento que se le debe y aún no se le ha pagado (en unidades × SCALE); se conserva en su cuenta.
function setPos(node, staker, amount, acc, existed, owed = 0n) {
  // Una aportación que se queda a cero pero a la que aún se le debe rendimiento se conserva hasta que lo cobra.
  if (amount === 0 && owed < SCALE) { db.del(posKey(node, staker)); if (existed) bump('stkn:' + node, -1); return; }
  db.set(posKey(node, staker), { a: amount, d: String(BigInt(amount) * acc - owed) });
  if (!existed) bump('stkn:' + node, 1);
}
// Suma (o resta, con signo) stake a una aportación, cobrando antes su rendimiento. No mueve tokens ni toca el total
// de la red: de eso se ocupa quien la llama.
function addToPos(node, staker, delta) {
  ready();
  const pos = db.get(posKey(node, staker));
  if (!pos && (db.get('stkn:' + node) ?? 0) >= MAX_STAKERS) fail('too_many_stakers');
  const acc = pos ? settleRewards(node, staker, pos) : accOf(node);
  const before = nodeTotal(node);
  setPos(node, staker, (pos ? pos.a : 0) + delta, acc, !!pos);
  setNodeTotal(node, before, before + delta);
  return before + delta;
}
const stakeOf = (node, staker) => { ready(); return (db.get(posKey(node, staker)) ?? { a: 0 }).a; };

// payer: de dónde salen los tokens (por defecto, del propio staker; en una cesión, de quien cede; o de lo bloqueado).
function putStake(staker, node, amount, payer = staker) {
  if (nodeTotal(node) === 0 && (db.get('valn') ?? 0) >= params().maxValidators) fail('max_validators');
  move(payer, 'stake:' + node, amount, 'stake');
  const total = addToPos(node, staker, amount);
  setStaked(staker, (db.get('staked:' + staker) ?? 0) + amount);
  bump('staked_total', amount);
  return total;
}

export function stake({ node, amount }) {
  settleMoves(ctx.sender);
  node = node ?? ctx.sender;
  if (!WALLET.test(node)) fail('bad_node');
  int(amount, 1, 'bad_amount');
  if (amount < MIN_STAKE) fail('stake_too_small');
  const total = putStake(ctx.sender, node, amount);
  return { node, stake: total, validates: total >= params().minStake };
}

// Cobrar el rendimiento pendiente de una aportación sin cambiarla.
export function claim({ node }) {
  if (!WALLET.test(node)) fail('bad_node');
  ready();
  const pos = db.get(posKey(node, ctx.sender));
  if (!pos) fail('not_your_stake', { have: 0 });
  const before = bal(ctx.sender);
  setPos(node, ctx.sender, pos.a, settleRewards(node, ctx.sender, pos), true); // si estaba a cero, desaparece
  return { node, claimed: bal(ctx.sender) - before };
}

// Retirar stake no es inmediato: el importe deja de contar (ni valida, ni rinde, ni vota) pero queda retenido
// unos días. Así, quien haya hecho trampa no puede retirarlo antes de que se le penalice.
//
//   unbond:<staker>   [{ node, amount, from, at, locked? }]   sus retiradas en espera y cuándo se liberan
//
// Cada wallet guarda solo lo suyo y lo recoge ella misma (withdraw): no hay ninguna lista común que alguien
// pueda llenar para bloquear a los demás.
export function unstake({ node, amount }) {
  node = node ?? ctx.sender;
  if (!WALLET.test(node)) fail('bad_node');
  int(amount, 1, 'bad_amount');
  settleMoves(ctx.sender);
  const mine = stakeOf(node, ctx.sender);
  if (amount > mine) fail('not_your_stake', { have: mine });
  if (amount > mine - inTransit(ctx.sender, node)) fail('stake_in_transit'); // llegó de otro nodo hace poco: aún responde de él
  // Antes de tocar nada: qué parte de lo que sale es de origen bloqueado, y si los plazos lo permiten.
  const lockedPart = unstakeLocked(ctx.sender, node, amount, mine);
  const p = params();
  const before = nodeTotal(node);
  if (before >= p.minStake && before - amount < p.minStake && (db.get('valok') ?? 1) <= 1) fail('last_validator');
  const days = p.unstakeDays ?? 3;
  const queue = db.get('unbond:' + ctx.sender) ?? [];
  if (days > 0 && queue.length >= MAX_UNBONDING) fail('too_many_unbonding');
  const left = addToPos(node, ctx.sender, -amount);
  setStaked(ctx.sender, (db.get('staked:' + ctx.sender) ?? 0) - amount);
  bump('staked_total', -amount);
  if (days === 0) {
    move('stake:' + node, 'locked:' + ctx.sender, lockedPart, 'unstake');
    move('stake:' + node, ctx.sender, amount - lockedPart, 'unstake');
    settleLocked(ctx.sender, lockedPart, 0); // lo que ya no tenga plazo sigue hasta el saldo
    return { node, stake: left, available: ctx.time };
  }
  const available = ctx.time + days * DAY;
  move('stake:' + node, 'unbonding', amount, 'unstake');
  db.set('unbond:' + ctx.sender, [...queue, { node, amount, from: ctx.time, at: available, ...(lockedPart ? { locked: lockedPart } : {}) }]);
  return { node, stake: left, available };
}

// Lo que una retirada en espera pierde por las penalizaciones que sufrió su nodo mientras esperaba.
function slashedPart(e) {
  let left = e.amount;
  for (const s of db.get('slashes:' + e.node) ?? []) if (s.time >= e.from && s.time <= e.at) left -= Math.floor((left * s.pct) / 100);
  return e.amount - left;
}

// Recoge las retiradas cuyo plazo ya ha pasado.
export function withdraw() {
  settleMoves(ctx.sender);
  const queue = db.get('unbond:' + ctx.sender) ?? [];
  const due = queue.filter((e) => e.at <= ctx.time);
  if (!due.length) fail('nothing_to_withdraw');
  let total = 0;
  for (const e of due) {
    const cut = slashedPart(e);
    move('unbonding', 'burn', cut, 'slash');
    // La parte que venía de tokens bloqueados vuelve a lo bloqueado, no al saldo libre. La penalización, si la hubo,
    // se reparte en proporción entre las dos partes.
    const lostLocked = e.locked ? Math.ceil((cut * e.locked) / e.amount) : 0;
    const backLocked = Math.max(0, (e.locked ?? 0) - lostLocked);
    move('unbonding', 'locked:' + ctx.sender, backLocked, 'unbonded');
    move('unbonding', ctx.sender, e.amount - cut - backLocked, 'unbonded');
    settleLocked(ctx.sender, e.locked ?? 0, lostLocked); // y de ahí, lo que ya no tenga plazo, al saldo
    total += e.amount - cut;
  }
  const rest = queue.filter((e) => e.at > ctx.time);
  if (rest.length) db.set('unbond:' + ctx.sender, rest); else db.del('unbond:' + ctx.sender);
  return { withdrawn: total };
}

// ── Penalización por doble firma ────────────────────────────────────────────
// Un validador que firma dos bloques distintos en la misma altura y ronda está intentando partir la red.
// Los dos votos firmados son la prueba. Cualquiera puede presentarla; el núcleo comprueba las firmas antes
// de llegar aquí (ctx.evidence) y entonces se destruye una parte del stake de ese nodo. El stake que estuviera
// en espera de retirada o en tránsito hacia otro nodo también la sufre: se anota la penalización y se descuenta
// cuando su dueño lo recoge o vuelve a operar. Quien presenta la prueba cobra una décima parte, con un tope.
//
//   slashed:<nodo>:<altura>:<ronda>:<tipo>   bloque en que se penalizó (para no penalizar dos veces lo mismo)
//   slashes:<nodo>                           [{ time, pct }] penalizaciones sufridas por ese nodo (las 50 últimas)
//
// Es la única operación que recorre a quienes respaldan a un nodo. Por eso un nodo admite como mucho MAX_STAKERS, y
// la operación tiene un límite de cómputo propio, medido para ese máximo (test/gas.js).
export function report({ a }) {
  if (!ctx.evidence) fail('bad_evidence');
  if (db.get('validators') !== undefined) return reportLegacy(a); // datos aún en el formato anterior: no se espera
  const node = a.from;
  const key = `slashed:${node}:${a.height}:${a.round}:${a.t}`;
  if (db.get(key)) fail('already_reported');
  const rate = params().slashPct ?? 5;
  const acc = accOf(node);
  let cut = 0;
  let sq = BigInt(db.get('staked_sq') ?? '0');
  for (const [k, pos] of dbList(`stk:${node}:`)) {
    const staker = k.slice(k.lastIndexOf(':') + 1);
    const part = Math.floor((pos.a * rate) / 100);
    if (part <= 0) continue;
    // Lo que rindió hasta ahora, sobre lo que tenía, sigue siendo suyo; pero no se le paga aquí (un pago por staker
    // no cabe en una sola operación con el nodo lleno): queda anotado en su cuenta y lo cobra como siempre. Si la
    // penalización se lo lleva todo, la aportación queda a cero con su rendimiento por cobrar.
    setPos(node, staker, pos.a - part, acc, true, BigInt(pos.a) * acc - BigInt(pos.d));
    const old = db.get('staked:' + staker) ?? 0;
    unvote(staker, old - part);
    sq += BigInt(old - part) ** 2n - BigInt(old) ** 2n;
    db.set('staked:' + staker, old - part);
    cut += part;
  }
  if (cut) {
    db.set('staked_sq', String(sq));
    bump('staked_total', -cut);
    const before = nodeTotal(node);
    setNodeTotal(node, before, before - cut);
    // Con un tope pequeño: si no, penalizarse a uno mismo con un cómplice serviría para sacar al saldo libre una
    // parte de un stake que está bloqueado.
    const reward = Math.min(Math.floor(cut / 10), MIN_STAKE);
    move('stake:' + node, ctx.sender, reward, 'slash');
    move('stake:' + node, 'burn', cut - reward, 'slash');
  }
  db.set('slashes:' + node, [...(db.get('slashes:' + node) ?? []).slice(-49), { time: ctx.time, pct: rate }]);
  db.set(key, ctx.height);
  emit('slash', { node, pct: rate, amount: cut });
  return { node, slashed: cut };
}

// La misma penalización sobre los datos del formato anterior (una lista de stakers por nodo). Una red que instala
// esta lógica antes de activar la versión 3, o que está a media conversión, tiene que poder penalizar igualmente:
// si no, quien hizo trampa recogería su stake de la cola mientras tanto.
function reportLegacy(a) {
  const node = a.from;
  const key = `slashed:${node}:${a.height}:${a.round}:${a.t}`;
  if (db.get(key)) fail('already_reported');
  const who = db.get('stakers:' + node);
  if (who === undefined && nodeTotal(node) > 0) fail('upgrade_pending'); // ese nodo ya está convertido: en unos bloques, por la vía normal
  const rate = params().slashPct ?? 5;
  let cut = 0;
  let sq = BigInt(db.get('staked_sq') ?? '0');
  for (const staker of Object.keys(who ?? {}).sort()) {
    const part = Math.floor((who[staker] * rate) / 100);
    if (part <= 0) continue;
    who[staker] -= part;
    if (who[staker] === 0) delete who[staker];
    const old = db.get('staked:' + staker) ?? 0;
    unvote(staker, old - part);
    sq += BigInt(old - part) ** 2n - BigInt(old) ** 2n;
    db.set('staked:' + staker, old - part);
    cut += part;
  }
  if (cut) {
    const vals = db.get('validators');
    db.set('staked_sq', String(sq));
    db.set('stakers:' + node, who);
    bump('staked_total', -cut);
    vals[node] -= cut;
    db.set('validators', vals);
    const reward = Math.min(Math.floor(cut / 10), MIN_STAKE);
    move('stake:' + node, ctx.sender, reward, 'slash');
    move('stake:' + node, 'burn', cut - reward, 'slash');
  }
  db.set('slashes:' + node, [...(db.get('slashes:' + node) ?? []).slice(-49), { time: ctx.time, pct: rate }]);
  db.set(key, ctx.height);
  emit('slash', { node, pct: rate, amount: cut });
  return { node, slashed: cut };
}

// ── Llevar el stake a otro nodo ─────────────────────────────────────────────
// El stake es de quien lo aporta, y puede llevarlo de un nodo a otro cuando quiera: porque su nodo no firma (la
// red lleva esa cuenta en `misses` y la web lo avisa), o por cualquier otro motivo. No sale del stake, así que
// rinde y vota desde el primer momento. Vale también para el stake obligado por una cesión: obliga a estar en
// stake, no a estar en un nodo concreto. Nadie más que su dueño puede moverlo.
//
// Para que esto no sirva para esquivar una penalización (hacer doble firma con un nodo, dejar de firmar y sacar el
// stake antes de que alguien lo denuncie), lo trasladado queda EN TRÁNSITO durante el plazo de retirada: está en
// el nodo nuevo, pero no puede retirarse ni volver a moverse, y sigue respondiendo de las penalizaciones del nodo
// que dejó, exactamente igual que si estuviera en la cola de retirada. Cada wallet guarda solo lo suyo:
//
//   moved:<staker>   [{ from, to, amount, time, at }]

// Lo que una wallet tiene en tránsito en un nodo (aún no puede salir de él).
function inTransit(staker, node) {
  let n = 0;
  for (const e of db.get('moved:' + staker) ?? []) if (e.to === node && e.at > ctx.time) n += e.amount;
  return n;
}
// Cierra los traslados cuyo plazo ha vencido, cobrando lo que el nodo de origen fue penalizado mientras tanto.
// Se llama antes de cualquier operación de esa wallet con su stake: nada sale sin haber pasado por aquí.
function settleMoves(staker) {
  const list = db.get('moved:' + staker);
  if (!list) return;
  const keep = [];
  const lostAt = {}; // nodo de destino → cuánto hay que descontar ahí
  for (const e of list) {
    if (e.at > ctx.time) { keep.push(e); continue; }
    const lost = slashedPart({ node: e.from, amount: e.amount, from: e.time, at: e.at });
    if (lost > 0) lostAt[e.to] = (lostAt[e.to] ?? 0) + lost;
  }
  if (keep.length === list.length) return;
  let total = 0;
  for (const to of Object.keys(lostAt).sort()) {
    const part = Math.min(lostAt[to], stakeOf(to, staker));
    if (part <= 0) continue;
    addToPos(to, staker, -part);
    move('stake:' + to, 'burn', part, 'slash');
    total += part;
  }
  if (total > 0) {
    setStaked(staker, (db.get('staked:' + staker) ?? 0) - total);
    bump('staked_total', -total);
  }
  if (keep.length) db.set('moved:' + staker, keep); else db.del('moved:' + staker);
}

export function restake({ from, to, amount }) {
  if (!WALLET.test(from) || !WALLET.test(to) || from === to) fail('bad_node'); // dos textos distintos: dos registros distintos
  settleMoves(ctx.sender);
  const p = params();
  const mine = stakeOf(from, ctx.sender);
  const movable = mine - inTransit(ctx.sender, from);
  amount = amount ?? movable;
  int(amount, 1, 'bad_amount');
  if (amount > mine) fail('not_your_stake', { have: mine });
  if (amount > movable) fail('stake_in_transit');
  if (amount < MIN_STAKE || (mine - amount !== 0 && mine - amount < MIN_STAKE)) fail('stake_too_small');
  if (nodeTotal(to) === 0 && (db.get('valn') ?? 0) >= p.maxValidators) fail('max_validators');
  const list = db.get('moved:' + ctx.sender) ?? [];
  if (list.length >= MAX_MOVES) fail('too_many_moves');
  const before = nodeTotal(from);
  if (before >= p.minStake && before - amount < p.minStake && nodeTotal(to) + amount < p.minStake && (db.get('valok') ?? 1) <= 1) fail('last_validator');
  restakeLocked(ctx.sender, from, to, amount, mine); // la parte bloqueada cambia de nodo con el resto
  addToPos(from, ctx.sender, -amount);
  const total = addToPos(to, ctx.sender, amount);
  const at = ctx.time + (p.unstakeDays ?? 3) * DAY;
  db.set('moved:' + ctx.sender, [...list, { from, to, amount, time: ctx.time, at }]);
  move('stake:' + from, 'stake:' + to, amount, 'restake');
  return { from, to, amount, stake: total, free: at };
}

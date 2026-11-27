// ── Stake ───────────────────────────────────────────────────────────────────
// Cualquier wallet puede poner stake en un nodo. El nodo valida cuando reúne el mínimo.
// Quien pone stake ("staker") conserva su propiedad y su derecho a voto.
//
//   validators            { nodo: stake total }
//   stakers:<nodo>        { staker: lo que tiene en ese nodo } — a ellos va el rendimiento del stake
//   staked:<staker>       lo que ese staker tiene en total (su peso al votar)
//   staked_total          todo el stake de la red

const validating = (vals, min) => Object.values(vals).filter((v) => v >= min).length;

// Límites para que nadie pueda inutilizar un nodo o su propia cola a base de operaciones minúsculas.
const MIN_STAKE = 1000000; // 1 token por aportación
const MAX_STAKERS = 100; // wallets distintas con stake en un mismo nodo
const MAX_UNBONDING = 16; // retiradas en espera por wallet

// Fija lo que un staker tiene en total y mantiene al día la medida de concentración del stake:
//   staked_sq   suma de los cuadrados de lo que tiene cada staker (entero exacto, guardado como texto)
// Con ella se calcula cuánto stake hace falta para proponer cambios (ver governance.js).
function setStaked(staker, value) {
  const old = db.get('staked:' + staker) ?? 0;
  if (value < old) unvote(staker, value);
  db.set('staked_sq', String(BigInt(db.get('staked_sq') ?? '0') + BigInt(value) ** 2n - BigInt(old) ** 2n));
  db.set('staked:' + staker, value);
}

// payer: de dónde salen los tokens (por defecto, del propio staker; en una cesión, de quien cede; o de lo bloqueado).
function putStake(staker, node, amount, payer = staker) {
  const who = db.get('stakers:' + node) ?? {};
  if (!(staker in who) && Object.keys(who).length >= MAX_STAKERS) fail('too_many_stakers');
  move(payer, 'stake:' + node, amount, 'stake');
  who[staker] = (who[staker] ?? 0) + amount;
  db.set('stakers:' + node, who);
  setStaked(staker, (db.get('staked:' + staker) ?? 0) + amount);
  db.set('staked_total', (db.get('staked_total') ?? 0) + amount);
  const vals = db.get('validators') ?? {};
  vals[node] = (vals[node] ?? 0) + amount;
  db.set('validators', vals);
  return vals[node];
}

export function stake({ node, amount }) {
  settleMoves(ctx.sender);
  node = node ?? ctx.sender;
  if (!WALLET.test(node)) fail('bad_node');
  int(amount, 1, 'bad_amount');
  if (amount < MIN_STAKE) fail('stake_too_small');
  const vals = db.get('validators');
  if (!(node in vals) && Object.keys(vals).length >= params().maxValidators) fail('max_validators');
  const total = putStake(ctx.sender, node, amount);
  return { node, stake: total, validates: total >= params().minStake };
}

// Retirar stake no es inmediato: el importe deja de contar (ni valida, ni rinde, ni vota) pero queda retenido
// unos días. Así, quien haya hecho trampa no puede retirarlo antes de que se le penalice.
//
//   unbond:<staker>   [{ node, amount, from, at }]   sus retiradas en espera y cuándo se liberan
//
// Cada wallet guarda solo lo suyo y lo recoge ella misma (withdraw): no hay ninguna lista común que alguien
// pueda llenar para bloquear a los demás.
export function unstake({ node, amount }) {
  node = node ?? ctx.sender;
  int(amount, 1, 'bad_amount');
  settleMoves(ctx.sender);
  const who = db.get('stakers:' + node) ?? {};
  const mine = who[ctx.sender] ?? 0;
  if (amount > mine) fail('not_your_stake', { have: mine });
  if (amount > mine - inTransit(ctx.sender, node)) fail('stake_in_transit'); // llegó de otro nodo hace poco: aún responde de él
  // Antes de tocar nada: qué parte de lo que sale es de origen bloqueado, y si los plazos lo permiten. (Tiene que
  // ir aquí: se calcula contra lo que la wallet tiene AHORA en el nodo.)
  const lockedPart = unstakeLocked(ctx.sender, node, amount, mine);
  const vals = db.get('validators');
  vals[node] -= amount;
  if (vals[node] === 0) delete vals[node];
  if (validating(vals, params().minStake) === 0) fail('last_validator');
  const days = params().unstakeDays ?? 3;
  const queue = db.get('unbond:' + ctx.sender) ?? [];
  if (days > 0 && queue.length >= MAX_UNBONDING) fail('too_many_unbonding');
  if (mine === amount) delete who[ctx.sender]; else who[ctx.sender] = mine - amount;
  if (Object.keys(who).length) db.set('stakers:' + node, who); else db.del('stakers:' + node);
  setStaked(ctx.sender, db.get('staked:' + ctx.sender) - amount);
  db.set('staked_total', db.get('staked_total') - amount);
  db.set('validators', vals);
  if (days === 0) {
    move('stake:' + node, 'locked:' + ctx.sender, lockedPart, 'unstake');
    move('stake:' + node, ctx.sender, amount - lockedPart, 'unstake');
    settleLocked(ctx.sender, lockedPart, 0); // lo que ya no tenga plazo sigue hasta el saldo
    return { node, stake: vals[node] ?? 0, available: ctx.time };
  }
  const available = ctx.time + days * DAY;
  move('stake:' + node, 'unbonding', amount, 'unstake');
  db.set('unbond:' + ctx.sender, [...queue, { node, amount, from: ctx.time, at: available, ...(lockedPart ? { locked: lockedPart } : {}) }]);
  return { node, stake: vals[node] ?? 0, available };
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
// en espera de retirada también la sufre: se anota la penalización y se descuenta cuando su dueño lo recoge.
// Quien presenta la prueba se lleva una décima parte.
//
//   slashed:<nodo>:<altura>:<ronda>:<tipo>   bloque en que se penalizó (para no penalizar dos veces lo mismo)
//   slashes:<nodo>                           [{ time, pct }] penalizaciones sufridas por ese nodo
export function report({ a }) {
  if (!ctx.evidence) fail('bad_evidence');
  const node = a.from;
  const key = `slashed:${node}:${a.height}:${a.round}:${a.t}`;
  if (db.get(key)) fail('already_reported');
  const rate = params().slashPct ?? 5;
  const who = db.get('stakers:' + node) ?? {};
  let cut = 0;
  // El coste de denunciar no puede depender de cuánta gente respalde al nodo hasta el punto de impedirlo: se suma
  // en memoria y la medida de concentración se escribe una vez, no una por staker.
  let sq = BigInt(db.get('staked_sq') ?? '0');
  for (const staker of Object.keys(who).sort()) {
    const part = Math.floor((who[staker] * rate) / 100);
    if (part <= 0) continue;
    who[staker] -= part;
    const old = db.get('staked:' + staker) ?? 0;
    unvote(staker, old - part);
    sq += BigInt(old - part) ** 2n - BigInt(old) ** 2n;
    db.set('staked:' + staker, old - part);
    cut += part;
  }
  if (cut) db.set('staked_sq', String(sq));
  if (cut) {
    const vals = db.get('validators');
    db.set('stakers:' + node, who);
    db.set('staked_total', db.get('staked_total') - cut);
    vals[node] -= cut;
    db.set('validators', vals);
    // Quien presenta la prueba cobra una décima parte, con un tope pequeño: si no, penalizarse a uno mismo con un
    // cómplice serviría para sacar al saldo libre una parte de un stake que está bloqueado.
    const reward = Math.min(Math.floor(cut / 10), MIN_STAKE);
    move('stake:' + node, ctx.sender, reward, 'slash');
    move('stake:' + node, 'burn', cut - reward, 'slash');
  }
  db.set('slashes:' + node, [...(db.get('slashes:' + node) ?? []).slice(-49), { time: ctx.time, pct: rate }]);
  db.set(key, ctx.height);
  return { node, slashed: cut, reward: Math.floor(cut / 10) };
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
const MAX_MOVES = 4; // traslados en tránsito por wallet (liquidarlos tiene que caber siempre en una operación)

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
  const vals = db.get('validators');
  for (const to of Object.keys(lostAt).sort()) {
    const dst = db.get('stakers:' + to) ?? {}; // se lee y se escribe una vez por nodo, no una por traslado
    const part = Math.min(lostAt[to], dst[staker] ?? 0);
    if (part <= 0) continue;
    dst[staker] -= part;
    if (dst[staker] === 0) delete dst[staker];
    if (Object.keys(dst).length) db.set('stakers:' + to, dst); else db.del('stakers:' + to);
    vals[to] -= part;
    if (vals[to] === 0) delete vals[to];
    move('stake:' + to, 'burn', part, 'slash');
    total += part;
  }
  if (total > 0) {
    setStaked(staker, db.get('staked:' + staker) - total);
    db.set('staked_total', db.get('staked_total') - total);
    db.set('validators', vals);
  }
  if (keep.length) db.set('moved:' + staker, keep); else db.del('moved:' + staker);
}

export function restake({ from, to, amount }) {
  if (!WALLET.test(from) || !WALLET.test(to) || from === to) fail('bad_node'); // dos textos distintos: dos registros distintos
  settleMoves(ctx.sender);
  const p = params();
  const src = db.get('stakers:' + from) ?? {};
  const mine = src[ctx.sender] ?? 0;
  const movable = mine - inTransit(ctx.sender, from);
  amount = amount ?? movable;
  int(amount, 1, 'bad_amount');
  if (amount > mine) fail('not_your_stake', { have: mine });
  if (amount > movable) fail('stake_in_transit');
  if (amount < MIN_STAKE || (mine - amount !== 0 && mine - amount < MIN_STAKE)) fail('stake_too_small');
  const vals = db.get('validators');
  if (!(to in vals) && Object.keys(vals).length >= p.maxValidators) fail('max_validators');
  const dst = db.get('stakers:' + to) ?? {};
  if (!(ctx.sender in dst) && Object.keys(dst).length >= MAX_STAKERS) fail('too_many_stakers');
  const list = db.get('moved:' + ctx.sender) ?? [];
  if (list.length >= MAX_MOVES) fail('too_many_moves');
  restakeLocked(ctx.sender, from, to, amount, mine); // la parte bloqueada cambia de nodo con el resto
  if (mine === amount) delete src[ctx.sender]; else src[ctx.sender] = mine - amount;
  if (Object.keys(src).length) db.set('stakers:' + from, src); else db.del('stakers:' + from);
  dst[ctx.sender] = (dst[ctx.sender] ?? 0) + amount;
  db.set('stakers:' + to, dst);
  vals[from] -= amount;
  if (vals[from] === 0) delete vals[from];
  vals[to] = (vals[to] ?? 0) + amount;
  if (validating(vals, p.minStake) === 0) fail('last_validator');
  db.set('validators', vals);
  const at = ctx.time + (p.unstakeDays ?? 3) * DAY;
  db.set('moved:' + ctx.sender, [...list, { from, to, amount, time: ctx.time, at }]);
  move('stake:' + from, 'stake:' + to, amount, 'restake');
  return { from, to, amount, stake: vals[to], free: at };
}

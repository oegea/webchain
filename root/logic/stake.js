// ── Stake ───────────────────────────────────────────────────────────────────
// Cualquier wallet puede poner stake en un nodo. El nodo valida cuando reúne el mínimo.
// Quien pone stake ("staker") conserva su propiedad y su derecho a voto.
//
//   validators            { nodo: stake total }
//   stakers:<nodo>        { staker: lo que tiene en ese nodo } — a ellos va el rendimiento del stake
//   staked:<staker>       lo que ese staker tiene en total (su peso al votar)
//   staked_total          todo el stake de la red

// Nodos que de verdad validan: reúnen el mínimo y no están apartados.
const validating = (vals, min) => Object.keys(vals).filter((n) => vals[n] >= min && db.get('jailed:' + n) === undefined).length;

// Límites para que nadie pueda inutilizar un nodo o su propia cola a base de operaciones minúsculas.
const MIN_STAKE = 1000000; // 1 token por aportación
const MAX_STAKERS = 100; // wallets distintas con stake en un mismo nodo
const MAX_UNBONDING = 16; // retiradas en espera por wallet

// Fija lo que un staker tiene en total y mantiene al día la medida de concentración del stake:
//   staked_sq   suma de los cuadrados de lo que tiene cada staker (entero exacto, guardado como texto)
// Con ella se calcula cuánto stake hace falta para proponer cambios (ver governance.js).
function setStaked(staker, value) {
  const old = db.get('staked:' + staker) ?? 0;
  db.set('staked_sq', String(BigInt(db.get('staked_sq') ?? '0') + BigInt(value) ** 2n - BigInt(old) ** 2n));
  db.set('staked:' + staker, value);
}

function putStake(staker, node, amount) {
  const who = db.get('stakers:' + node) ?? {};
  if (!(staker in who) && Object.keys(who).length >= MAX_STAKERS) fail('too_many_stakers');
  move(staker, 'stake:' + node, amount, 'stake');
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
  const who = db.get('stakers:' + node) ?? {};
  const mine = who[ctx.sender] ?? 0;
  if (amount > mine) fail('not_your_stake', { have: mine });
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
    move('stake:' + node, ctx.sender, amount, 'unstake');
    return { node, stake: vals[node] ?? 0, available: ctx.time };
  }
  const available = ctx.time + days * DAY;
  move('stake:' + node, 'unbonding', amount, 'unstake');
  db.set('unbond:' + ctx.sender, [...queue, { node, amount, from: ctx.time, at: available }]);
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
  const queue = db.get('unbond:' + ctx.sender) ?? [];
  const due = queue.filter((e) => e.at <= ctx.time);
  if (!due.length) fail('nothing_to_withdraw');
  let total = 0;
  for (const e of due) {
    const cut = slashedPart(e);
    move('unbonding', 'burn', cut, 'slash');
    move('unbonding', ctx.sender, e.amount - cut, 'unbonded');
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
  for (const staker of Object.keys(who).sort()) {
    const part = Math.floor((who[staker] * rate) / 100);
    if (part <= 0) continue;
    who[staker] -= part;
    setStaked(staker, db.get('staked:' + staker) - part);
    cut += part;
  }
  if (cut) {
    const vals = db.get('validators');
    db.set('stakers:' + node, who);
    db.set('staked_total', db.get('staked_total') - cut);
    vals[node] -= cut;
    db.set('validators', vals);
    const reward = Math.floor(cut / 10);
    move('stake:' + node, ctx.sender, reward, 'slash');
    move('stake:' + node, 'burn', cut - reward, 'slash');
  }
  db.set('slashes:' + node, [...(db.get('slashes:' + node) ?? []).slice(-49), { time: ctx.time, pct: rate }]);
  db.set(key, ctx.height);
  return { node, slashed: cut, reward: Math.floor(cut / 10) };
}

// ── Nodos apartados por inactividad ─────────────────────────────────────────
// (Quién se aparta y por qué: ver trackInactive en system.js.)

// El nodo vuelve a validar. Lo firma la wallet del propio nodo: es la prueba de que su operador lo ha levantado.
export function rejoin() {
  if (db.get('jailed:' + ctx.sender) === undefined) fail('not_jailed');
  db.del('jailed:' + ctx.sender);
  const misses = db.get('misses') ?? {};
  if (misses[ctx.sender]) { delete misses[ctx.sender]; db.set('misses', misses); }
  emit('rejoin', { node: ctx.sender });
  return { node: ctx.sender };
}

// Quien aportó stake a un nodo apartado puede llevarlo a otro sin esperar el plazo de retirada: no sale del stake
// en ningún momento, así que su peso al votar no cambia.
export function restake({ from, to, amount }) {
  if (!WALLET.test(from ?? '') || !WALLET.test(to ?? '') || from === to) fail('bad_node');
  const j = db.get('jailed:' + from);
  if (j === undefined) fail('not_jailed');
  // No antes de que pase el plazo de retirada desde que se apartó al nodo: mientras, ese stake sigue respondiendo
  // de una posible doble firma del nodo (si se pudiera mover al instante, la penalización se esquivaría).
  const free = j.time + (params().unstakeDays ?? 3) * DAY;
  if (ctx.time < free) fail('restake_wait', { until: free });
  if (db.get('jailed:' + to) !== undefined) fail('bad_node');
  const src = db.get('stakers:' + from) ?? {};
  const mine = src[ctx.sender] ?? 0;
  amount = amount ?? mine;
  int(amount, 1, 'bad_amount');
  if (amount > mine) fail('not_your_stake', { have: mine });
  if (amount < MIN_STAKE || (mine - amount !== 0 && mine - amount < MIN_STAKE)) fail('stake_too_small');
  const vals = db.get('validators');
  if (!(to in vals) && Object.keys(vals).length >= params().maxValidators) fail('max_validators');
  const dst = db.get('stakers:' + to) ?? {};
  if (!(ctx.sender in dst) && Object.keys(dst).length >= MAX_STAKERS) fail('too_many_stakers');
  if (mine === amount) delete src[ctx.sender]; else src[ctx.sender] = mine - amount;
  if (Object.keys(src).length) db.set('stakers:' + from, src); else db.del('stakers:' + from);
  dst[ctx.sender] = (dst[ctx.sender] ?? 0) + amount;
  db.set('stakers:' + to, dst);
  vals[from] -= amount;
  if (vals[from] === 0) delete vals[from];
  vals[to] = (vals[to] ?? 0) + amount;
  db.set('validators', vals);
  move('stake:' + from, 'stake:' + to, amount, 'restake');
  return { from, to, amount, stake: vals[to] };
}

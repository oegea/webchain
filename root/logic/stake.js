// ── Stake ───────────────────────────────────────────────────────────────────
// Cualquier wallet puede poner stake en un nodo. El nodo valida cuando reúne el mínimo.
// Quien pone stake ("staker") conserva su propiedad y su derecho a voto.
//
//   validators            { nodo: stake total }
//   stakers:<nodo>        { staker: lo que tiene en ese nodo } — a ellos va el rendimiento del stake
//   staked:<staker>       lo que ese staker tiene en total (su peso al votar)
//   staked_total          todo el stake de la red

const validating = (vals, min) => Object.values(vals).filter((s) => s >= min).length;

function putStake(staker, node, amount) {
  move(staker, 'stake:' + node, amount, 'stake');
  const who = db.get('stakers:' + node) ?? {};
  who[staker] = (who[staker] ?? 0) + amount;
  db.set('stakers:' + node, who);
  db.set('staked:' + staker, (db.get('staked:' + staker) ?? 0) + amount);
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
  const vals = db.get('validators');
  if (!(node in vals) && Object.keys(vals).length >= params().maxValidators) fail('max_validators');
  const total = putStake(ctx.sender, node, amount);
  return { node, stake: total, validates: total >= params().minStake };
}

// Retirar stake no es inmediato: el importe deja de contar (ni valida, ni rinde, ni vota) pero queda retenido
// unos días. Así, quien haya hecho trampa no puede retirarlo antes de que se le penalice.
//
//   unbonding   [{ staker, node, amount, at }]   retiradas en espera, con la fecha en que se liberan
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
  if (mine === amount) delete who[ctx.sender]; else who[ctx.sender] = mine - amount;
  if (Object.keys(who).length) db.set('stakers:' + node, who); else db.del('stakers:' + node);
  db.set('staked:' + ctx.sender, db.get('staked:' + ctx.sender) - amount);
  db.set('staked_total', db.get('staked_total') - amount);
  db.set('validators', vals);
  const days = params().unstakeDays ?? 3;
  if (days === 0) {
    move('stake:' + node, ctx.sender, amount, 'unstake');
    return { node, stake: vals[node] ?? 0, available: ctx.time };
  }
  const available = ctx.time + days * DAY;
  move('stake:' + node, 'unbonding', amount, 'unstake');
  db.set('unbonding', [...(db.get('unbonding') ?? []), { staker: ctx.sender, node, amount, at: available }]);
  return { node, stake: vals[node] ?? 0, available };
}

// Lo llama el mantenimiento de cada bloque: devuelve a su dueño las retiradas cuyo plazo ya ha pasado.
function releaseUnbonded() {
  const queue = db.get('unbonding');
  if (!queue || !queue.some((e) => e.at <= ctx.time)) return;
  for (const e of queue) if (e.at <= ctx.time) move('unbonding', e.staker, e.amount, 'unbonded');
  db.set('unbonding', queue.filter((e) => e.at > ctx.time));
}

// ── Penalización por doble firma ────────────────────────────────────────────
// Un validador que firma dos bloques distintos en la misma altura y ronda está intentando partir la red.
// Los dos votos firmados son la prueba. Cualquiera puede presentarla; el núcleo comprueba las firmas antes
// de llegar aquí (ctx.evidence) y entonces se destruye una parte del stake de ese nodo, también del que
// estuviera en espera de retirada. Quien la presenta se lleva una décima parte.
//
//   slashed:<nodo>:<altura>:<ronda>:<tipo>   bloque en que se penalizó (para no penalizar dos veces lo mismo)
export function report({ a }) {
  if (!ctx.evidence) fail('bad_evidence');
  const node = a.from;
  const key = `slashed:${node}:${a.height}:${a.round}:${a.t}`;
  if (db.get(key)) fail('already_reported');
  const rate = params().slashPct ?? 5;
  const who = db.get('stakers:' + node) ?? {};
  const vals = db.get('validators');
  let fromStake = 0;
  for (const staker of Object.keys(who).sort()) {
    const cut = Math.floor((who[staker] * rate) / 100);
    if (cut <= 0) continue;
    who[staker] -= cut;
    db.set('staked:' + staker, db.get('staked:' + staker) - cut);
    fromStake += cut;
  }
  let fromQueue = 0;
  const queue = (db.get('unbonding') ?? []).map((e) => {
    if (e.node !== node) return e;
    const cut = Math.floor((e.amount * rate) / 100);
    fromQueue += cut;
    return { ...e, amount: e.amount - cut };
  });
  if (fromStake + fromQueue <= 0) fail('nothing_to_slash');
  if (fromStake) {
    db.set('stakers:' + node, who);
    db.set('staked_total', db.get('staked_total') - fromStake);
    vals[node] -= fromStake;
    db.set('validators', vals);
  }
  if (fromQueue) db.set('unbonding', queue);
  for (const [account, cut] of [['stake:' + node, fromStake], ['unbonding', fromQueue]]) {
    const reward = Math.floor(cut / 10);
    move(account, ctx.sender, reward, 'slash');
    move(account, 'burn', cut - reward, 'slash');
  }
  db.set(key, ctx.height);
  return { node, slashed: fromStake + fromQueue, reward: Math.floor(fromStake / 10) + Math.floor(fromQueue / 10) };
}

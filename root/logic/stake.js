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
  move('stake:' + node, ctx.sender, amount, 'unstake');
  return { node, stake: vals[node] ?? 0 };
}

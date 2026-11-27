// ── Cesión con condiciones ──────────────────────────────────────────────────
// Enviar tokens a otra wallet (o a la propia) con condiciones que el software hace cumplir, por tramos:
//
//   libre                   lockDays = 0                llega al saldo y se usa como cualquier otro token
//   sin transferir          lockDays > 0                se puede tener o aportar como stake; no enviar ni gastar
//   obligado a stake        stakeDays > 0 (≤ lockDays)  nace ya en stake (en el nodo que se indique) y no puede
//                                                       retirarse antes; sí llevarse a otro nodo
//
// No hay nadie que vigile ni que revoque: las condiciones se cumplen porque las operaciones que las romperían
// fallan. Vencido un plazo, el dueño libera lo suyo con `unlock`. Nadie, ni quien lo envió ni la red, puede
// recuperar lo cedido ni acortar o alargar un plazo.
//
// Lo bloqueado NO está en el saldo de la wallet, sino aparte: así ni una comisión ni un pago a una app pueden
// tocarlo, por ninguna vía.
//
//   locks:<wallet>   { bal, staked, unbonding, grants: [{ amount, until, stakeUntil, from }] }
//     bal         bloqueado y sin aportar (en la cuenta «locked:<wallet>» del libro)
//     staked      bloqueado y aportado como stake
//     unbonding   bloqueado y en la cola de retirada del stake (vuelve a `bal`, no al saldo libre)
//     grants      los tramos que aún no han vencido del todo
const MIN_LOCKED = 100000000; // 100 tokens por tramo con condiciones: evita llenar la lista de otro con migajas
const MAX_GRANTS = 100; // tramos vivos por wallet
const MAX_TRANCHES = 8; // tramos por cesión
const MAX_LOCK_DAYS = 3650;

const emptyLocks = () => ({ bal: 0, staked: 0, unbonding: 0, grants: [] });
function locksOf(wallet) {
  const l = db.get('locks:' + wallet) ?? emptyLocks();
  l.grants = l.grants.filter((g) => g.until > ctx.time); // lo vencido deja de obligar
  // Una penalización puede haber reducido el stake: lo bloqueado en stake nunca supera el stake que queda.
  l.staked = Math.min(l.staked, db.get('staked:' + wallet) ?? 0);
  return l;
}
function saveLocks(wallet, l) {
  if (l.bal === 0 && l.staked === 0 && l.unbonding === 0 && l.grants.length === 0) { if (db.get('locks:' + wallet) !== undefined) db.del('locks:' + wallet); } else db.set('locks:' + wallet, l);
}
const mustHold = (l) => l.grants.reduce((sum, g) => sum + g.amount, 0); // sin transferir, hoy
const mustStake = (l) => l.grants.reduce((sum, g) => sum + (g.stakeUntil > ctx.time ? g.amount : 0), 0); // en stake, hoy

export function grant({ to, tranches }) {
  if (!WALLET.test(to ?? '')) fail('bad_recipient');
  if (!Array.isArray(tranches) || tranches.length < 1 || tranches.length > MAX_TRANCHES) fail('bad_grant');
  const l = locksOf(to);
  let free = 0, locked = 0, staked = 0;
  for (const t of tranches) {
    if (!t || typeof t !== 'object') fail('bad_grant');
    int(t.amount, 1, 'bad_amount');
    const lockDays = t.lockDays ?? 0, stakeDays = t.stakeDays ?? 0;
    if (!Number.isSafeInteger(lockDays) || lockDays < 0 || lockDays > MAX_LOCK_DAYS) fail('bad_grant');
    if (!Number.isSafeInteger(stakeDays) || stakeDays < 0 || stakeDays > lockDays) fail('bad_grant');
    if (lockDays === 0) { move(ctx.sender, to, t.amount, 'grant'); free += t.amount; continue; }
    if (t.amount < MIN_LOCKED) fail('grant_too_small', { min: MIN_LOCKED });
    if (l.grants.length >= MAX_GRANTS) fail('too_many_locks');
    l.grants.push({ amount: t.amount, until: ctx.time + lockDays * DAY, stakeUntil: stakeDays ? ctx.time + stakeDays * DAY : 0, from: ctx.sender });
    if (stakeDays > 0) {
      if (!WALLET.test(t.node ?? '')) fail('bad_node');
      const vals = db.get('validators');
      if (!(t.node in vals) && Object.keys(vals).length >= params().maxValidators) fail('max_validators');
      putStake(to, t.node, t.amount, ctx.sender); // lo paga quien cede; el stake es de quien recibe
      l.staked += t.amount;
      staked += t.amount;
    } else {
      move(ctx.sender, 'locked:' + to, t.amount, 'grant');
      l.bal += t.amount;
      locked += t.amount;
    }
  }
  saveLocks(to, l);
  return { to, free, locked, staked };
}

// Pasa al saldo libre lo que ya no está sujeto a ningún plazo.
export function unlock() {
  const l = locksOf(ctx.sender);
  const spare = Math.min(l.bal, l.bal + l.staked + l.unbonding - mustHold(l));
  if (spare > 0) { move('locked:' + ctx.sender, ctx.sender, spare, 'unlock'); l.bal -= spare; }
  // Lo que sigue en stake pero ya no tiene condición alguna deja de contarse como bloqueado: es stake corriente.
  const loose = Math.min(l.staked, l.bal + l.staked + l.unbonding - mustHold(l));
  if (loose > 0) l.staked -= loose;
  saveLocks(ctx.sender, l);
  if (spare <= 0 && loose <= 0) fail('nothing_to_unlock');
  return { unlocked: spare, bal: l.bal, staked: l.staked };
}

// Aportar como stake tokens bloqueados (lo único que se puede hacer con ellos, además de tenerlos).
export function stake_locked({ node, amount }) {
  if (!WALLET.test(node ?? '')) fail('bad_node');
  int(amount, 1, 'bad_amount');
  if (amount < MIN_STAKE) fail('stake_too_small');
  const l = locksOf(ctx.sender);
  if (amount > l.bal) fail('insufficient_funds', { missing: amount - l.bal });
  const vals = db.get('validators');
  if (!(node in vals) && Object.keys(vals).length >= params().maxValidators) fail('max_validators');
  const total = putStake(ctx.sender, node, amount, 'locked:' + ctx.sender);
  l.bal -= amount;
  l.staked += amount;
  saveLocks(ctx.sender, l);
  return { node, stake: total, validates: total >= params().minStake };
}

// Al retirar stake: qué parte es de origen bloqueado (sale primero el stake libre) y si lo permiten los plazos.
// Devuelve cuánto de lo retirado debe volver a lo bloqueado, y lo deja anotado.
function unstakeLocked(staker, amount) {
  if (db.get('locks:' + staker) === undefined) return 0;
  const l = locksOf(staker);
  const left = (db.get('staked:' + staker) ?? 0) - amount; // stake que le quedará
  const part = Math.max(0, l.staked - left);
  if (part === 0) { saveLocks(staker, l); return 0; }
  if (l.staked - part < mustStake(l)) fail('stake_committed', { until: Math.max(...l.grants.map((g) => g.stakeUntil)) });
  l.staked -= part;
  l.unbonding += part;
  saveLocks(staker, l);
  return part;
}
// Al recoger una retirada: la parte bloqueada vuelve a lo bloqueado (menos lo que una penalización se llevó).
function settleLocked(staker, lockedPart, lostPart) {
  if (lockedPart <= 0) return 0;
  const l = locksOf(staker);
  const back = Math.max(0, lockedPart - lostPart);
  l.unbonding = Math.max(0, l.unbonding - lockedPart);
  l.bal += back;
  saveLocks(staker, l);
  return back;
}

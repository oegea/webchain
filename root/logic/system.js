// ── Llamadas del núcleo ─────────────────────────────────────────────────────
// Las funciones que empiezan por "_" no se pueden invocar con una transacción.

// Arranque de la red: se emiten los tokens iniciales y el fundador pone el stake de los primeros nodos.
export function _genesis({ founder, alloc, validators, params, meta, token }) {
  db.set('params', params);
  db.set('params_meta', meta);
  db.set('token', token);
  db.set('validators', {});
  db.set('burned', 0);
  for (const [wallet, amount] of Object.entries(alloc)) move('mint', wallet, amount, 'genesis');
  for (const [node, amount] of Object.entries(validators)) {
    move('mint', founder, amount, 'genesis');
    putStake(founder, node, amount);
  }
}

// Ajustes que se añadieron después de que algunas redes naciesen. Al activarse una versión nueva del root,
// se incorporan con su valor por defecto para que se puedan cambiar por votación como los demás.
const ADDED_PARAMS = {
  domainDay: { def: 50000, min: 0, max: 100000000000, group: 'names', kind: 'token' },
  slashPct: { def: 5, min: 0, max: 100, group: 'validators', kind: 'pct' },
  unstakeDays: { def: 3, min: 0, max: 60, group: 'validators', kind: 'int' },
  reportDeposit: { def: 1000000, min: 0, max: 1000000000, group: 'gov', kind: 'token' },
  flagDays: { def: 3, min: 1, max: 30, group: 'gov', kind: 'int' },
  proposeShare: { def: 10, min: 0, max: 100, group: 'gov', kind: 'pct' },
  domainCheckFee: { def: 100000, min: 0, max: 1000000000, group: 'names', kind: 'token' },
  haltHours: { def: 2, min: 1, max: 12, group: 'gov', kind: 'int' },
  haltExtendHours: { def: 24, min: 1, max: 72, group: 'gov', kind: 'int' },
  haltCooldownFactor: { def: 3, min: 1, max: 10, group: 'gov', kind: 'int' },
};
const REMOVED_PARAMS = ['haltCooldownHours']; // sustituido por haltCooldownFactor
function migrate() {
  const meta = db.get('params_meta');
  const missing = Object.keys(ADDED_PARAMS).filter((k) => !meta[k]);
  const gone = REMOVED_PARAMS.filter((k) => meta[k]);
  if (!missing.length && !gone.length) return;
  const p = { ...params() };
  for (const k of missing) { meta[k] = ADDED_PARAMS[k]; p[k] = ADDED_PARAMS[k].def; }
  for (const k of gone) { delete meta[k]; delete p[k]; }
  db.set('params_meta', meta);
  db.set('params', p);
}
// Formatos antiguos de datos que la lógica actual ya no usa.
function migrateData() {
  // Redes anteriores a la medida de concentración: se calcula una vez a partir de quién tiene stake en cada nodo.
  if (db.get('staked_sq') === undefined) {
    const each = {};
    for (const node of Object.keys(db.get('validators') ?? {})) for (const [staker, v] of Object.entries(db.get('stakers:' + node) ?? {})) each[staker] = (each[staker] ?? 0) + v;
    let sq = 0n;
    for (const v of Object.values(each)) sq += BigInt(v) ** 2n;
    db.set('staked_sq', String(sq));
  }
  const old = db.get('unbonding'); // antes: una sola lista con todas las retiradas en espera
  if (Array.isArray(old)) {
    for (const e of old) db.set('unbond:' + e.staker, [...(db.get('unbond:' + e.staker) ?? []), { node: e.node, amount: e.amount, from: e.at - (params().unstakeDays ?? 3) * DAY, at: e.at }]);
    db.del('unbonding');
  }
}

// Mantenimiento al inicio de cada bloque.
export function _tick() {
  // Llegado su bloque, la versión de protocolo aprobada pasa a ser la vigente.
  const next = db.get('protocol_next');
  if (next && ctx.height >= next.height) { db.set('protocol', { version: next.version, since: next.height }); db.del('protocol_next'); }
  // Constancia de quién ha sido nodo: la wallet que propone un bloque queda anotada, una sola vez y para siempre.
  // Es la prueba de que detrás hay una máquina que ha participado en la red (ver statements.js).
  if (ctx.proposer && db.get('wasnode:' + ctx.proposer) === undefined) db.set('wasnode:' + ctx.proposer, ctx.time);
  migrate();
  migrateData();
  renewNames();
}

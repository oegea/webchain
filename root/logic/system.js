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
};
function migrate() {
  const meta = db.get('params_meta');
  const missing = Object.keys(ADDED_PARAMS).filter((k) => !meta[k]);
  if (!missing.length) return;
  const p = { ...params() };
  for (const k of missing) { meta[k] = ADDED_PARAMS[k]; p[k] = ADDED_PARAMS[k].def; }
  db.set('params_meta', meta);
  db.set('params', p);
}

// Mantenimiento al inicio de cada bloque.
export function _tick() {
  migrate();
  releaseUnbonded();
  renewNames();
}

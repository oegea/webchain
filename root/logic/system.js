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

// Mantenimiento al inicio de cada bloque.
export function _tick() {
  renewNames();
}

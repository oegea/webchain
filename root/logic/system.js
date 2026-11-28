// ── Llamadas del núcleo ─────────────────────────────────────────────────────
// Las funciones que empiezan por "_" no se pueden invocar con una transacción.

// Arranque de la red: se emiten los tokens iniciales y el fundador pone el stake de los primeros nodos.
export function _genesis({ founder, alloc, validators, params, meta, token, protocol }) {
  if (protocol > 1) db.set('protocol', { version: protocol, since: 0 }); // una red nueva nace en la versión vigente del software
  db.set('params', params);
  db.set('params_meta', meta);
  db.set('token', token);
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
  rewardMaxDays: { def: 30, min: 1, max: 365, group: 'rewards', kind: 'int' },
  idleBlocks: { def: 20, min: 1, max: 100000, group: 'validators', kind: 'int' },
  idleHours: { def: 2, min: 0, max: 720, group: 'validators', kind: 'int' },
  haltHours: { def: 2, min: 1, max: 12, group: 'gov', kind: 'int' },
  haltExtendHours: { def: 24, min: 1, max: 72, group: 'gov', kind: 'int' },
  haltCooldownFactor: { def: 3, min: 1, max: 10, group: 'gov', kind: 'int' },
  // Pedir tokens (handout.js). De fábrica, desactivado.
  handoutAmount: { def: 0, min: 0, max: 1000000000, group: 'handout', kind: 'token' },
  handoutHours: { def: 24, min: 1, max: 8760, group: 'handout', kind: 'int' },
  // Plazo de entrada en vigor de una versión de protocolo, normal y urgente (governance.js; docs/adr/0053).
  protocolHours: { def: 24, min: 0, max: 720, group: 'gov', kind: 'int' },
  protocolUrgentHours: { def: 1, min: 0, max: 720, group: 'gov', kind: 'int' },
};
// Ajustes que solo existen desde una versión de protocolo: antes de ella no se incorporan (son desconocidos, y
// proponer cambiarlos da `unknown_param`), para que una red anterior siga dando exactamente lo mismo aunque adopte
// estas reglas antes que la versión.
const PARAM_SINCE = { protocolHours: 6, protocolUrgentHours: 6 };
const REMOVED_PARAMS = ['haltCooldownHours', 'inactiveBlocks', 'inactiveHours', 'inactiveMaxPct']; // sustituido por haltCooldownFactor
function migrate() {
  const meta = db.get('params_meta');
  const missing = Object.keys(ADDED_PARAMS).filter((k) => !meta[k] && protocolNow() >= (PARAM_SINCE[k] ?? 1));
  const gone = REMOVED_PARAMS.filter((k) => meta[k]);
  if (!missing.length && !gone.length) return;
  const p = { ...params() };
  for (const k of missing) { meta[k] = ADDED_PARAMS[k]; p[k] = ADDED_PARAMS[k].def; }
  for (const k of gone) { delete meta[k]; delete p[k]; }
  db.set('params_meta', meta);
  db.set('params', p);
}
// Formatos antiguos de datos que la lógica actual ya no usa.
// Redes anteriores a la versión 3: guardaban en un registro la lista de nodos (validators) y, por cada nodo, la lista
// de quienes le aportaban stake (stakers:<nodo>). Se pasan al formato de un registro por aportación, unos cuantos
// nodos por bloque. Hasta que termina, el núcleo lee los dos formatos y las operaciones de stake esperan.
const MIGRATE_PER_TICK = 20;
function migrateStake() {
  const legacy = db.get('validators');
  if (legacy === undefined || protocolNow() < 3) return; // antes de la versión 3 el núcleo no sabe leer el formato nuevo
  const min = params().minStake;
  let done = 0;
  for (const node of Object.keys(legacy).sort()) {
    if (done >= MIGRATE_PER_TICK) break;
    let count = 0;
    const who = db.get('stakers:' + node) ?? {};
    for (const staker of Object.keys(who).sort()) if (who[staker] > 0) { db.set(posKey(node, staker), { a: who[staker], d: '0' }); count += 1; }
    if (count) db.set('stkn:' + node, count);
    if (legacy[node] > 0) { db.set('val:' + node, legacy[node]); bump('valn', 1); if (legacy[node] >= min) bump('valok', 1); }
    db.del('stakers:' + node);
    delete legacy[node];
    done += 1;
  }
  if (Object.keys(legacy).length) db.set('validators', legacy); else db.del('validators');
}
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
  migrateStake(); // al final: lo anterior aún lee el formato antiguo
}

// Mantenimiento al inicio de cada bloque.
export function _tick({ signers, validators } = {}) {
  // Llegado su bloque, la versión de protocolo aprobada pasa a ser la vigente. Es la misma condición, letra por
  // letra, que aplica el núcleo (protocolAt, en src/kernel.js) para decidir con qué versión ejecuta este bloque.
  const next = db.get('protocol_next');
  if (next && ctx.height >= next.height && ctx.time >= (next.notBefore ?? 0)) { db.set('protocol', { version: next.version, since: ctx.height }); db.del('protocol_next'); }
  // Constancia de quién ha sido nodo: la wallet que propone un bloque queda anotada, una sola vez y para siempre.
  // Es la prueba de que detrás hay una máquina que ha participado en la red (ver statements.js).
  if (ctx.proposer && db.get('wasnode:' + ctx.proposer) === undefined) db.set('wasnode:' + ctx.proposer, ctx.time);
  migrate();
  migrateData();
  renewNames();
  if (Array.isArray(signers) && Array.isArray(validators)) trackInactive(signers, validators);
}

// ── Nodos que no firman (versión 2 del protocolo) ───────────────────────────
// El stake de un nodo caído sigue contando para los dos tercios que hacen falta para confirmar un bloque: con
// bastantes nodos caídos, la red se para. Aquí solo se LLEVA LA CUENTA de cuántos bloques seguidos lleva cada nodo
// sin figurar entre las firmas:
//
//   misses   { nodo: { n, since } }
//
// La red no hace nada con esa cuenta: ni aparta al nodo, ni le multa, ni mueve el stake de nadie. Sirve para
// AVISAR. El stake es de quien lo aportó: si su nodo lleva tiempo sin firmar (y por tanto sin rendir), la web se
// lo dice, y esa persona puede llevárselo a otro nodo sin esperar el plazo de retirada (restake, en stake.js).
function trackInactive(signers, validators) {
  const signed = {};
  for (const s of signers) signed[s] = true;
  const misses = db.get('misses') ?? {};
  let changed = false;
  for (const v of [...validators].sort()) {
    if (signed[v]) { if (misses[v]) { delete misses[v]; changed = true; } continue; }
    const m = misses[v] ?? { n: 0, since: ctx.time };
    m.n += 1;
    misses[v] = m;
    changed = true;
  }
  for (const v of Object.keys(misses)) if (!validators.includes(v)) { delete misses[v]; changed = true; } // ya no valida
  if (changed) db.set('misses', misses);
}

// ── Llamadas del núcleo ─────────────────────────────────────────────────────
// Las funciones que empiezan por "_" no se pueden invocar con una transacción.

// Arranque de la red: se emiten los tokens iniciales y el fundador pone el stake de los primeros nodos.
export function _genesis({ founder, alloc, validators, params, meta, token, protocol }) {
  if (protocol > 1) db.set('protocol', { version: protocol, since: 0 }); // una red nueva nace en la versión vigente del software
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
  rewardMaxDays: { def: 30, min: 1, max: 365, group: 'rewards', kind: 'int' },
  inactiveBlocks: { def: 50, min: 10, max: 100000, group: 'validators', kind: 'int' },
  inactiveHours: { def: 6, min: 0, max: 720, group: 'validators', kind: 'int' },
  inactiveMaxPct: { def: 20, min: 0, max: 33, group: 'validators', kind: 'pct' },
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
export function _tick({ signers, validators } = {}) {
  // Llegado su bloque, la versión de protocolo aprobada pasa a ser la vigente.
  const next = db.get('protocol_next');
  if (next && ctx.height >= next.height) { db.set('protocol', { version: next.version, since: next.height }); db.del('protocol_next'); }
  // Constancia de quién ha sido nodo: la wallet que propone un bloque queda anotada, una sola vez y para siempre.
  // Es la prueba de que detrás hay una máquina que ha participado en la red (ver statements.js).
  if (ctx.proposer && db.get('wasnode:' + ctx.proposer) === undefined) db.set('wasnode:' + ctx.proposer, ctx.time);
  migrate();
  migrateData();
  renewNames();
  if (Array.isArray(signers) && Array.isArray(validators)) trackInactive(signers, validators);
}

// ── Nodos inactivos (versión 2 del protocolo) ───────────────────────────────
// El stake de un nodo caído sigue contando para los dos tercios que hacen falta para confirmar un bloque: con
// bastantes nodos caídos, la red se para. Por eso un nodo que deja de firmar se aparta del grupo que valida.
//
// Lo único que la red sabe con certeza es quién firmó cada bloque, así que se cuenta eso, no el tiempo: se aparta
// al nodo que no ha firmado NINGUNO de los últimos inactiveBlocks bloques seguidos, siempre que entre el primero
// y el último hayan pasado al menos inactiveHours horas. La segunda condición evita apartar a quien reinicia
// durante una ráfaga de operaciones; y si la red pasa días sin bloques, no hay pruebas y no se aparta a nadie.
//
//   misses          { nodo: { n, since } }    bloques seguidos sin firmar y desde cuándo
//   jailed:<nodo>   { time, height, missed, since }
//
// Apartar a un nodo baja el stake que hace falta para confirmar un bloque, y eso podría aprovecharse: si se pudiera
// apartar a muchos, quien quedase necesitaría menos stake para decidir. Por eso hay un tope (inactiveMaxPct): el
// stake apartado nunca supera ese porcentaje del stake que valida. Con el 20 %, siempre confirma al menos el 80 %
// del stake, y para controlar los bloques sigue haciendo falta más de la mitad del total (2/3 del 80 %). Llegado
// el tope no se aparta a nadie más: es preferible que la red se detenga a que la confirme una minoría.
//
// Apartar no quita nada: el stake sigue siendo de quien lo aportó y sigue votando. Solo deja de contar para el
// quórum y de rendir. El nodo vuelve cuando su operador lo pide (rejoin), y quien le dio stake puede moverlo a
// otro nodo sin espera (restake). Nunca se aparta al último nodo que queda.
function trackInactive(signers, validators) {
  const p = params();
  const need = p.inactiveBlocks ?? 50;
  const span = (p.inactiveHours ?? 6) * 3600000;
  const signed = {};
  for (const s of signers) signed[s] = true;
  const misses = db.get('misses') ?? {};
  let changed = false;
  let active = validators.length;
  let room = null; // cuánto stake más se puede apartar sin pasar del tope (se calcula solo si hace falta)
  for (const v of [...validators].sort()) {
    if (signed[v]) { if (misses[v]) { delete misses[v]; changed = true; } continue; }
    if (db.get('jailed:' + v) !== undefined) continue; // recién apartado: aún figura en el bloque anterior
    const m = misses[v] ?? { n: 0, since: ctx.time };
    m.n += 1;
    misses[v] = m;
    changed = true;
    if (m.n >= need && ctx.time - m.since >= span && active > 1) {
      const stakes = db.get('validators') ?? {};
      if (room === null) {
        let total = 0, out = 0;
        for (const n of Object.keys(stakes).sort()) {
          if (stakes[n] < p.minStake) continue;
          total += stakes[n];
          if (db.get('jailed:' + n) !== undefined) out += stakes[n];
        }
        room = Math.floor((total * (p.inactiveMaxPct ?? 20)) / 100) - out;
      }
      if ((stakes[v] ?? 0) > room) continue; // apartarlo dejaría el quórum en manos de demasiado poco stake
      room -= stakes[v] ?? 0;
      db.set('jailed:' + v, { time: ctx.time, height: ctx.height, missed: m.n, since: m.since });
      delete misses[v];
      active -= 1;
      emit('jail', { node: v, missed: m.n });
    }
  }
  for (const v of Object.keys(misses)) if (!validators.includes(v)) { delete misses[v]; changed = true; } // ya no valida
  if (changed) db.set('misses', misses);
}

// ── Gobierno de la red ──────────────────────────────────────────────────────
// Nadie manda solo. Cambiar los ajustes, el token o el propio servicio root requiere una propuesta
// aprobada por más de 2/3 de todo el stake. Cada staker vota con el peso de lo que tiene en stake.
//
//   prop:<n>   { id, by, kind, data, before, created, expires, status, votes, yes, no, total }
//   kind:      "params"  { ajuste: valor, … }
//              "token"   { name, symbol }
//              "upgrade" { codeHash, size }  — versión nueva del root; el zip viaja con la propuesta
//              "hide"    { targets, category, reason }  — retirar contenido de la vista pública
//              "unhide"  { targets, category, reason }  — volver a mostrarlo
//              "halt"        { category, reason }  — parada de emergencia de toda la red
//              "halt_extend" { reason }            — prorrogar, una sola vez, la parada en curso
//              "publisher"   { wallet, delayHours } — autorizar (o retirar, con wallet: null) la cartera que publica
//                                                    las versiones del software del nodo (ver más abajo)
//
// Parada de emergencia. Ante una incidencia técnica o de seguridad (un fallo que se está explotando, un ataque en
// curso), el stake puede detener la actividad de la red: mientras dura, el núcleo rechaza toda operación que no
// sea de gobierno. No es el camino para actuar contra un contenido: para eso están la retirada y el borrado, que
// no necesitan parar nada. Está pensada para no poder convertirse en un bloqueo:
//   · se aprueba con la mitad del stake (no hace falta llegar a 2/3: tiene que poder activarse rápido);
//   · dura haltHours (2 h) y se levanta sola;
//   · puede prorrogarse una única vez, haltExtendHours (24 h), y para eso sí hacen falta más de 2/3;
//   · nunca es indefinida, y al terminar no puede activarse otra hasta que pase haltCooldownFactor (3) veces lo
//     que duró: 6 h tras una de 2 h, más de tres días tras una prorrogada.
//
//   halt   { until, since, case, extended }   la parada en curso o la última que hubo
//
// Borrado. Retirar un contenido impide que se sirva, pero sigue en el disco de los nodos. Para lo más grave
// existe el borrado: los nodos eliminan el contenido de su copia y solo conservan su huella.
//              "protocol" { version, height }  — pasar a la siguiente versión de las reglas del núcleo
//                         (desde la versión 6: { version }, sin altura; con `urgent: true`, la variante urgente)
//
// Versión de protocolo. Las reglas que aplica el núcleo de cada nodo (no las de este servicio, que se cambian con
// "upgrade") no pueden cambiar de golpe: el libro dejaría de poder recalcularse. Se cambian así: el software nuevo
// trae las reglas nuevas pero sigue aplicando las de siempre; los stakers votan a partir de qué bloque rigen; y
// desde ese bloque todos los nodos las aplican a la vez. Quien no haya actualizado su nodo para entonces, se para.
//   protocol        { version, since }     la versión vigente (si falta, la 1)
//   protocol_next   { version, height, notBefore, case }   la aprobada, pendiente de su bloque y de su hora
//              "erase"  { targets, category, reason }
//   · se propone y se vota como una retirada, en cualquier momento, para poder actuar deprisa;
//   · necesita el 80 % del stake a favor;
//   · solo alcanza a contenido de apps: el código de una app ("service"), un dato ("record") o todos los datos
//     de un almacén ("store"). Nunca a saldos, stake, votaciones ni a nada de lo que guarda el root;
//   · es irreversible, y deja constancia: erased:<tipo>:<id>[:<clave>] = { case, time }.
// El root marca lo borrado y emite el evento "erase"; el núcleo saca los datos del estado y cada nodo limpia su
// disco (ver src/kernel.js y src/node.js).
//
// Retirada de contenido. Nada se borra de la cadena (no se puede), pero los stakers pueden decidir que algo
// deje de mostrarse: una app entera, una entrada de sus datos, un nombre, un dominio o una operación. Lo que
// se aprueba queda anotado aquí, a la vista de todos, y los nodos dejan de servirlo:
//
//   hidden:<tipo>:<id>[:<clave>]   { case, time }
//
// Cualquier wallet puede pedirlo, dejando un depósito que se reparte entre los stakers que respondan con su
// voto, sea cual sea el resultado: cobra quien atiende la petición, y pedir retiradas en masa cuesta.

const power = (a) => db.get('staked:' + a) ?? 0;
const MAX_REVIEWERS = 20; // votantes entre los que se reparte el depósito de una petición
const MAX_OPEN_VOTES = 8; // propuestas abiertas en las que una wallet puede tener voto a la vez

// El stake de una wallet baja (retirada, penalización): sus votos en propuestas abiertas bajan con él. Si no, se
// podría votar y retirar después para reducir el total sobre el que se calcula la mayoría.
// Pasa a los totales de la propuesta lo descontado desde la última vez, y deja el registro a cero.
function fold(p) {
  const tl = db.get('tally:' + p.id);
  if (!tl) return;
  p.yes = Math.max(0, p.yes - tl.yes);
  p.no = Math.max(0, p.no - tl.no);
}
// Tras decidir el estado de la propuesta: el registro de descuentos existe solo mientras sigue abierta.
function keepTally(p) { if (p.status === 'open') db.set('tally:' + p.id, { yes: 0, no: 0 }); else db.del('tally:' + p.id); }
function unvote(staker, left) {
  const ids = db.get('voted:' + staker);
  if (!ids) return;
  const keep = [];
  for (const id of ids) {
    // No se toca la propuesta, que puede ser grande: reescribirla por cada votante y cada propuesta hacía que
    // penalizar a un nodo concurrido, o retirar stake tras votar mucho, se quedase sin cómputo. Lo que hay que
    // descontar se apunta en un registro pequeño (tally:<id>), que existe mientras la propuesta sigue abierta y se
    // suma a sus totales la próxima vez que alguien vota o al cerrarla (fold).
    let tl = db.get('tally:' + id);
    if (tl === undefined) { // propuesta anterior a este registro: se mira una vez
      const p = db.get('prop:' + id);
      if (!p || p.status !== 'open') continue;
      tl = { yes: 0, no: 0 };
    }
    keep.push(id);
    const key = `vote:${id}:${staker}`;
    const v = db.get(key);
    if (!v || v.power <= left) continue;
    if (v.yes) tl.yes += v.power - left; else tl.no += v.power - left;
    db.set(key, { yes: v.yes, power: left });
    db.set('tally:' + id, tl);
  }
  if (keep.length) db.set('voted:' + staker, keep); else db.del('voted:' + staker);
}

// Cuánto stake hace falta para proponer un cambio de reglas. Depende de lo concentrado que esté el stake:
//
//   mínimo = proposeShare % × (stake total ÷ número efectivo de stakers)
//
// El "número efectivo de stakers" es 1 ÷ Σ(parteᵢ²): vale N si hay N stakers iguales, y tiende a 1 cuando uno
// solo lo tiene casi todo. Es decir: para proponer hay que tener, al menos, un porcentaje (10 % por defecto) de
// lo que tiene un staker "típico". Con el stake muy repartido el mínimo es muy pequeño y cualquiera propone; si
// alguien concentra la mitad, quien tenga un 0,5 % no puede llenar la red de propuestas.
// Operando: mínimo = proposeShare × Σ(stakeᵢ²) ÷ (100 × stake total). Se calcula con enteros exactos.
function proposeNeed() {
  const share = params().proposeShare ?? 10;
  const total = db.get('staked_total') ?? 0;
  if (!share || !total) return 0;
  return Number((BigInt(share) * BigInt(db.get('staked_sq') ?? '0')) / (100n * BigInt(total)));
}

function checkParams(patch) {
  const meta = db.get('params_meta');
  if (!patch || typeof patch !== 'object' || Array.isArray(patch) || !Object.keys(patch).length) fail('bad_proposal');
  const next = { ...params() };
  for (const [key, v] of Object.entries(patch)) {
    const m = meta[key];
    if (!m) fail('unknown_param', { key });
    if (!Number.isSafeInteger(v) || v < m.min || v > m.max) fail('param_out_of_range', { key, min: m.min, max: m.max });
    next[key] = v;
  }
  // Solo si cambia el mínimo hay que recontar los nodos (recorre un registro por nodo).
  if (Object.hasOwn(patch, 'minStake') && validatingWith(next.minStake) === 0) fail('no_validators_left');
  return next;
}

function checkToken(d) {
  if (typeof d?.name !== 'string' || d.name.trim().length < 2 || d.name.trim().length > 32) fail('bad_token');
  if (typeof d.symbol !== 'string' || !/^[A-Z0-9]{2,8}$/.test(d.symbol)) fail('bad_token');
  return { name: d.name.trim(), symbol: d.symbol };
}

const TARGETS = {
  service: (t) => /^s[0-9a-f]{24}$/.test(t.id),
  // (hasta 200 caracteres de clave: la marca de retirada lleva la clave dentro de la suya, que tiene un máximo. Un
  // dato con una clave más larga se retira o se borra con su almacén entero.)
  record: (t) => /^d[0-9a-f]{24}$/.test(t.id) && typeof t.key === 'string' && t.key.length > 0 && t.key.length <= 200,
  name: (t) => /^[a-z][a-z0-9-]{2,31}$/.test(t.id),
  domain: (t) => typeof t.id === 'string' && HOST.test(t.id),
  tx: (t) => /^[0-9a-f]{64}$/.test(t.id),
};
const CATEGORIES = ['illegal', 'fraud', 'personal', 'other'];
const hiddenKey = (t) => `hidden:${t.kind}:${t.id}${t.kind === 'record' ? ':' + t.key : ''}`;

function checkCase(d) {
  if (!d || !Array.isArray(d.targets) || d.targets.length < 1 || d.targets.length > 20) fail('bad_report');
  const targets = d.targets.map((t) => {
    if (!t || typeof t.id !== 'string' || !TARGETS[t.kind] || !TARGETS[t.kind](t)) fail('bad_report');
    return t.kind === 'record' ? { kind: t.kind, id: t.id, key: t.key } : { kind: t.kind, id: t.id };
  });
  if (!CATEGORIES.includes(d.category)) fail('bad_report');
  if (typeof d.reason !== 'string' || d.reason.trim().length < 10 || d.reason.length > 600) fail('bad_reason');
  return { targets, category: d.category, reason: d.reason.trim() };
}

// Al cerrarse un caso, su depósito se reparte entre quienes votaron, según su stake. Si nadie votó, se destruye.
function settle(p) {
  if (!p.deposit) return;
  // Se reparte entre los primeros que votaron (hasta 20): repartirlo entre todos obligaría a recorrer una lista
  // de tamaño ilimitado.
  const voters = (p.first ?? Object.keys(p.votes ?? {}).slice(0, MAX_REVIEWERS)).filter((v) => power(v) > 0).sort();
  const total = voters.reduce((sum, v) => sum + power(v), 0);
  let paid = 0;
  for (const v of voters) {
    const share = Math.floor((p.deposit * power(v)) / total);
    move('moderation', v, share, 'review');
    paid += share;
  }
  move('moderation', 'burn', p.deposit - paid, 'review');
  p.deposit = 0;
}

const HOUR = 3600000;
const ERASABLE = { service: TARGETS.service, record: TARGETS.record, store: (t) => /^d[0-9a-f]{24}$/.test(t.id) };
const erasedKey = (t) => `erased:${t.kind}:${t.id}${t.kind === 'record' ? ':' + t.key : ''}`;
function checkErase(d) {
  if (!d || !Array.isArray(d.targets) || d.targets.length < 1 || d.targets.length > 20) fail('bad_report');
  const targets = d.targets.map((t) => {
    if (!t || typeof t.id !== 'string' || !ERASABLE[t.kind] || !ERASABLE[t.kind](t)) fail('bad_erase');
    return t.kind === 'record' ? { kind: t.kind, id: t.id, key: t.key } : { kind: t.kind, id: t.id };
  });
  return { targets, ...checkHalt(d, true) };
}
// ¿Se puede activar una parada ahora? Falla si hay una en curso o si no ha pasado el lapso desde la última.
function haltAllowed() {
  const cur = db.get('halt');
  if (!cur) return;
  if (ctx.time < cur.until) fail('already_halted', { until: cur.until });
  const free = cur.until + (cur.until - cur.since) * (params().haltCooldownFactor ?? 3);
  if (ctx.time < free) fail('halt_cooldown', { until: free });
}
function checkHalt(d, withCategory) {
  if (!d || typeof d.reason !== 'string' || d.reason.trim().length < 80 || d.reason.length > 1200) fail('bad_halt_reason');
  if (withCategory && !CATEGORIES.includes(d.category)) fail('bad_report');
  return withCategory ? { category: d.category, reason: d.reason.trim() } : { reason: d.reason.trim() };
}

// Cartera publicadora del software del nodo (docs/adr/0047). El stake no vota cada versión: autoriza a UNA cartera
// a publicarlas (`release`, en apps.js) y fija cuántas horas esperan los nodos antes de instalar una. Con
// `wallet: null` se retira la autorización, y lo publicado y aún no instalado deja de valer.
//   publisher   { wallet, delayHours, since }     la cartera autorizada (si falta, nadie puede publicar)
// Es el mayor poder que el stake puede dar: quien controle esa cartera ejecuta código en los nodos que se
// actualizan solos. Por eso los datos se validan enteros: ni un campo de más, ni un tipo distinto.
const MAX_DELAY_HOURS = 720;
function checkPublisher(d) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) fail('bad_publisher');
  for (const key of Object.keys(d)) if (key !== 'wallet' && key !== 'delayHours') fail('bad_publisher');
  if (d.wallet !== null && !WALLET.test(d.wallet)) fail('bad_publisher'); // hay que decirlo: una cartera o null, nunca «lo que falte»
  const delayHours = d.delayHours === undefined ? 0 : d.delayHours;
  if (!Number.isSafeInteger(delayHours) || delayHours < 0 || delayHours > MAX_DELAY_HOURS) fail('bad_publisher');
  return { wallet: d.wallet, delayHours };
}

const protocolNow = () => (db.get('protocol') ?? { version: 1 }).version;
// Cuándo entra en vigor una versión aprobada. El núcleo la aplica en el primer bloque que alcanza la altura Y la hora
// anotadas en `protocol_next` (src/kernel.js, protocolAt; y _tick, en system.js). Qué se anota depende de la versión
// que rige al aprobarla:
//
//   · Hasta la 5: la altura que dice la propuesta, con un margen mínimo de 20 bloques, y un día desde la aprobación
//     (una hora si es urgente). Como la red no produce bloques en reposo, esa altura podía no llegar nunca.
//   · Desde la 6 (docs/adr/0053): solo cuenta la hora. La propuesta no lleva altura; se anota la del bloque siguiente
//     al que la aprueba (que se cumple siempre: una versión nunca rige en el mismo bloque que la aprueba, porque la
//     versión de un bloque se decide antes de ejecutar su primera operación) y, como hora, la de ese bloque más el
//     plazo de su ajuste: `protocolHours` (de fábrica 24) o, si es urgente, `protocolUrgentHours` (de fábrica 1).
//     Con el plazo a 0, rige desde el bloque siguiente. El plazo se lee AL APROBAR y queda anotado: votar después
//     otro plazo no adelanta ni retrasa una versión ya aprobada.
const PROTOCOL_MARGIN = 20; // hasta la versión 5: bloques de margen, como mínimo, entre la propuesta y la entrada en vigor
const byTime = () => protocolNow() >= 6;
// ¿Tiene el dato exactamente esos campos, ni uno más ni uno menos?
const hasOnly = (o, keys) => !!o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).length === keys.length && keys.every((k) => Object.hasOwn(o, k));
function checkProtocol(d) {
  // Desde la 6 la propuesta se exige en su forma exacta: { cancel: true }, { version } o { version, urgent: true }.
  // Una altura, o cualquier otro campo, no se ignora: se rechaza, para que nadie crea haber fijado algo que no rige.
  if (byTime() && !(hasOnly(d, ['cancel']) || hasOnly(d, ['version']) || (hasOnly(d, ['version', 'urgent']) && d.urgent === true))) fail('bad_protocol');
  // Anular la versión aprobada que aún no ha entrado en vigor (por si se aprobó por error, o los nodos no llegan).
  // Se anula esa aprobación en concreto (case), no «la versión N»: una anulación antigua no puede tumbar otra posterior.
  if (d && d.cancel === true) { const next = db.get('protocol_next'); if (next === undefined) fail('bad_protocol'); return { cancel: true, version: next.version, case: next.case }; }
  if (!d || !Number.isSafeInteger(d.version) || (!byTime() && !Number.isSafeInteger(d.height))) fail('bad_protocol');
  if (d.version !== protocolNow() + 1 || db.get('protocol_next') !== undefined) fail('bad_protocol'); // de una en una
  if (byTime()) return { version: d.version, ...(d.urgent === true ? { urgent: true } : {}) };
  if (d.height < ctx.height + PROTOCOL_MARGIN) fail('protocol_too_soon', { min: ctx.height + PROTOCOL_MARGIN });
  return { version: d.version, height: d.height, ...(d.urgent === true ? { urgent: true } : {}) };
}

function apply(p) {
  if (p.kind === 'protocol' && p.data.cancel) {
    const next = db.get('protocol_next');
    if (next && next.case === p.data.case) db.del('protocol_next'); // mientras siga pendiente; si ya rige, no hay nada que anular
  } else if (p.kind === 'protocol') {
    if (p.data.version !== protocolNow() + 1 || db.get('protocol_next') !== undefined) fail('bad_protocol');
    if (byTime()) {
      // Desde la 6: solo la hora. Las horas salen del ajuste vigente en ESTE bloque, el que aprueba; si el ajuste
      // todavía no existe (reglas recién adoptadas, antes de su primer mantenimiento), valen las de fábrica.
      const hours = p.data.urgent ? (params().protocolUrgentHours ?? 1) : (params().protocolHours ?? 24);
      db.set('protocol_next', { version: p.data.version, height: ctx.height + 1, notBefore: ctx.time + hours * HOUR, case: p.id });
    } else {
      // Si la votación se decide cuando el bloque previsto ya está encima, la propuesta no vale: hay que presentar
      // otra. (Antes se aplicaba dos bloques después del voto decisivo, sin margen para reaccionar.)
      if (p.data.height < ctx.height + PROTOCOL_MARGIN) fail('protocol_too_soon', { min: ctx.height + PROTOCOL_MARGIN });
      // Margen para reaccionar (y anular) entre la aprobación y la entrada en vigor: un día. Una actualización de
      // emergencia puede pedirse como urgente: entonces basta una hora, pero exige el 80 % del stake en vez de 2/3.
      db.set('protocol_next', { version: p.data.version, height: p.data.height, notBefore: ctx.time + (p.data.urgent ? HOUR : DAY), case: p.id });
    }
  }
  if (p.kind === 'erase') {
    for (const t of p.data.targets) {
      db.set(erasedKey(t), { case: p.id, time: ctx.time });
      if (t.kind !== 'store') db.set(hiddenKey(t), { case: p.id, time: ctx.time }); // además, deja de servirse
      if (t.kind === 'service') {
        const svc = db.get('svc:' + t.id);
        if (svc && !svc.erased) {
          db.set('svc:' + t.id, { ...svc, erased: true });
          // Los tokens que tuviera la app no se pierden: vuelven a quien la publicó.
          if (bal(t.id) > 0) move(t.id, svc.owner, bal(t.id), 'erase');
        }
      }
    }
    // Un aviso por objetivo: todos juntos en uno solo no caben en el tamaño máximo de un aviso, y una orden con
    // muchos objetivos no podía llegar a aprobarse.
    for (const t of p.data.targets) emit('erase', { case: p.id, targets: [t] });
  }
  if (p.kind === 'halt') {
    haltAllowed();
    db.set('halt', { since: ctx.time, until: ctx.time + (params().haltHours ?? 2) * HOUR, case: p.id, extended: false });
    emit('halt', { until: ctx.time + (params().haltHours ?? 2) * HOUR, case: p.id });
  }
  if (p.kind === 'halt_extend') {
    const cur = db.get('halt');
    if (!cur || ctx.time >= cur.until) fail('not_halted');
    if (cur.extended) fail('already_extended');
    db.set('halt', { ...cur, until: cur.until + (params().haltExtendHours ?? 24) * HOUR, extended: true, extendedBy: p.id });
  }
  if (p.kind === 'hide') {
    for (const t of p.data.targets) {
      db.set(hiddenKey(t), { case: p.id, time: ctx.time });
      // Un nombre retirado se le quita a quien lo tenía. Un dominio queda bloqueado: sus alquileres dejan de
      // funcionar y de renovarse, y nadie puede volver a alquilarlo mientras siga retirado.
      if (t.kind === 'name') db.del('name:' + t.id);
    }
  }
  if (p.kind === 'unhide') for (const t of p.data.targets) db.del(hiddenKey(t));
  if (p.kind === 'params') {
    const next = checkParams(p.data);
    db.set('params', next);
    if (Object.hasOwn(p.data, 'minStake')) db.set('valok', validatingWith(next.minStake)); // el mínimo para validar ha cambiado
  }
  if (p.kind === 'token') db.set('token', { ...db.get('token'), ...p.data });
  if (p.kind === 'publisher') {
    if (p.data.wallet === null) db.del('publisher');
    else db.set('publisher', { wallet: p.data.wallet, delayHours: p.data.delayHours, since: ctx.time });
  }
  if (p.kind === 'upgrade') {
    const svc = db.get('svc:root');
    db.set('svc:root', { ...svc, codeHash: p.data.codeHash, size: p.data.size, version: svc.version + 1, updated: ctx.time });
  }
}

// Anota el voto, recuenta con el stake actual de cada votante y, si se alcanza el umbral, aplica el cambio.
function cast(p, yes) {
  fold(p);
  if (ctx.time > p.expires) {
    p.status = 'expired';
  } else {
    // Cada voto se guarda aparte (vote:<propuesta>:<wallet>) con el stake con que contó, y la propuesta lleva solo
    // los totales. Antes la propuesta guardaba la lista de votantes y cada voto volvía a sumarlos a todos: con unos
    // cientos de votantes de un token, el voto de cualquiera agotaba el cómputo y ninguna propuesta podía aprobarse.
    if (p.votes) { // propuesta abierta con el formato anterior: se pasa al nuevo una sola vez
      p.yes = 0; p.no = 0; p.first = []; p.voters = 0;
      for (const w of Object.keys(p.votes).sort().slice(0, 200)) {
        const pw = power(w);
        db.set(`vote:${p.id}:${w}`, { yes: !!p.votes[w], power: pw });
        // Y queda anotado en la lista de cada votante: sin eso, su voto no bajaría al bajar su stake.
        const mineOpen = db.get('voted:' + w) ?? [];
        if (mineOpen.indexOf(p.id) < 0) db.set('voted:' + w, [...mineOpen, p.id]);
        if (p.votes[w]) p.yes += pw; else p.no += pw;
        p.voters += 1;
        if (p.first.length < MAX_REVIEWERS) p.first.push(w);
      }
      delete p.votes;
    }
    const key = `vote:${p.id}:${ctx.sender}`;
    const prev = db.get(key);
    const mine = power(ctx.sender);
    if (prev) { if (prev.yes) p.yes -= prev.power; else p.no -= prev.power; } else {
      p.voters = (p.voters ?? 0) + 1;
      p.first = p.first ?? [];
      if (p.first.length < MAX_REVIEWERS) p.first.push(ctx.sender);
      // Para poder ajustar el voto si este stake baja mientras la propuesta sigue abierta (ver unvote).
      // Una propuesta cuyo plazo ha pasado ya no ocupa hueco, aunque nadie la haya cerrado todavía: si no, quien
      // tenía voto en ocho caducadas no podía votar una parada de emergencia.
      const open = (db.get('voted:' + ctx.sender) ?? []).filter((id) => { const o = db.get('prop:' + id); return o?.status === 'open' && ctx.time <= o.expires; });
      if (open.length >= MAX_OPEN_VOTES) fail('too_many_votes');
      db.set('voted:' + ctx.sender, [...open, p.id]);
    }
    if (yes) p.yes += mine; else p.no += mine;
    db.set(key, { yes: !!yes, power: mine });
    p.total = db.get('staked_total') ?? 0;
    // La parada de emergencia se activa con la mitad del stake; todo lo demás necesita más de 2/3.
    // Y el borrado, que es irreversible, el 80 %.
    const wide = p.kind === 'erase' || (p.kind === 'protocol' && p.data.urgent === true); // lo irreversible y lo urgente exigen el 80 %
    const passes = p.kind === 'halt' ? p.yes * 2 >= p.total && p.yes > 0 : wide ? p.yes * 5 >= p.total * 4 && p.yes > 0 : p.yes * 3 > p.total * 2;
    const lost = p.kind === 'halt' ? p.no * 2 > p.total : wide ? p.no * 5 > p.total : p.no * 3 >= p.total;
    if (passes) { apply(p); p.status = 'passed'; p.closed = ctx.time; }
    else if (lost) { p.status = 'rejected'; p.closed = ctx.time; } // ya no puede alcanzar lo que necesita
  }
  if (p.status !== 'open') settle(p);
  keepTally(p);
  db.set('prop:' + p.id, p);
  emit('gov', { id: p.id, kind: p.kind, status: p.status });
  return { id: p.id, status: p.status, yes: p.yes, no: p.no, total: p.total };
}

export function propose({ kind, data }) {
  const moderation = kind === 'hide' || kind === 'unhide';
  // Cambiar las reglas solo lo proponen los stakers; pedir una retirada, cualquiera (con depósito).
  if (!moderation && power(ctx.sender) <= 0) fail('not_staker');
  if (!moderation && power(ctx.sender) < proposeNeed()) fail('not_enough_stake', { need: proposeNeed(), have: power(ctx.sender) });
  let before;
  let deposit = 0;
  if (kind === 'params') { checkParams(data); before = Object.fromEntries(Object.keys(data).map((k) => [k, params()[k]])); }
  else if (kind === 'token') { data = checkToken(data); before = { name: db.get('token').name, symbol: db.get('token').symbol }; }
  else if (kind === 'upgrade') data = { codeHash: data.codeHash, size: data.size }; // el núcleo ya validó el zip
  else if (kind === 'halt') { haltAllowed(); data = checkHalt(data, true); }
  else if (kind === 'erase') data = checkErase(data);
  else if (kind === 'protocol') data = checkProtocol(data);
  else if (kind === 'publisher') { data = checkPublisher(data); const cur = db.get('publisher'); before = { wallet: cur ? cur.wallet : null, delayHours: cur ? cur.delayHours : 0 }; }

  else if (kind === 'halt_extend') {
    const cur = db.get('halt');
    if (!cur || ctx.time >= cur.until) fail('not_halted');
    if (cur.extended) fail('already_extended');
    data = checkHalt(data, false);
  }
  else if (moderation) {
    data = checkCase(data);
    deposit = params().reportDeposit ?? 1000000;
    move(ctx.sender, 'moderation', deposit, 'report');
  } else fail('bad_proposal');
  const id = db.get('gov:next') ?? 1;
  db.set('gov:next', id + 1);
  const days = kind === 'erase' ? (params().flagDays ?? 3) : kind === 'halt' ? 1 : kind === 'halt_extend' ? Math.max(1, db.get('halt').until - ctx.time) / DAY : moderation ? (params().flagDays ?? 3) : params().voteDays; // una prórroga solo se vota mientras dura la parada
  const p = { id, by: ctx.sender, kind, data, before, deposit, created: ctx.time, expires: ctx.time + days * DAY, status: 'open', voters: 0, first: [], yes: 0, no: 0, total: db.get('staked_total') ?? 0 };
  if (power(ctx.sender) > 0) return cast(p, true); // quien propone con stake, vota a favor
  keepTally(p);
  db.set('prop:' + id, p);
  emit('gov', { id, kind, status: 'open' });
  return { id, status: 'open', yes: 0, no: 0, total: p.total };
}

// Cierra un caso cuyo plazo ha pasado sin decidirse, para que su depósito no quede retenido. Lo puede hacer cualquiera.
export function close({ id }) {
  const p = db.get('prop:' + id);
  if (!p) fail('no_proposal');
  if (p.status !== 'open') fail('proposal_closed');
  if (ctx.time <= p.expires) fail('still_open');
  fold(p);
  p.status = 'expired';
  settle(p);
  keepTally(p);
  db.set('prop:' + id, p);
  emit('gov', { id, kind: p.kind, status: 'expired' });
  return { id, status: 'expired' };
}

export function vote({ id, yes }) {
  const p = db.get('prop:' + id);
  if (!p) fail('no_proposal');
  if (p.status !== 'open') fail('proposal_closed');
  if (power(ctx.sender) <= 0) fail('not_staker');
  return cast(p, !!yes);
}

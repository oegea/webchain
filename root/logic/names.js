// ── Nombres de servicio ─────────────────────────────────────────────────────
//   name:<nombre>   { owner, target, expires, period, auto }
//   exp:<día>       lo que caduca ese día (nombres y dominios), para la renovación automática

const NAME = /^[a-z][a-z0-9-]{2,31}$/;
const ID_LIKE = /^[wsd][0-9a-f]{24,}$/; // un nombre no puede hacerse pasar por un id
// Incluye las carpetas de la web de la red: un nombre igual a una de ellas no debe poder alquilarse (el nodo, además,
// da siempre prioridad a los ficheros del root: ver src/node.js).
const RESERVED = ['root', 'www', 'api', 'admin', 'wallet', 'node', 'webchain', 'i18n', 'logic', 'static', 'assets', 'lib', 'img', 'css', 'fonts'];

function namePrice(name) {
  const p = params();
  return name.length <= 4 ? p.nameShort : name.length <= 7 ? p.nameMid : p.nameLong;
}

// Lo que caduca cada día se apunta en tramos de tamaño fijo (exp:<día>:<n>), para que ninguna lista pueda
// crecer hasta no caber: alquilar miles de nombres que caduquen el mismo día no bloquea a nadie.
const CHUNK = 100;
function schedule(name, expires) {
  const d = dayOf(expires);
  let n = db.get('expn:' + d) ?? 0;
  let list = db.get(`exp:${d}:${n}`) ?? [];
  if (list.includes(name)) return;
  if (list.length >= CHUNK) { n += 1; db.set('expn:' + d, n); list = []; }
  list.push(name);
  db.set(`exp:${d}:${n}`, list);
}

function ownName(name) {
  const rec = db.get('name:' + name);
  if (!rec || rec.owner !== ctx.sender || (rec.expires <= ctx.time && !rec.auto)) fail('not_name_owner');
  return rec;
}

// Un nombre o dominio retirado por votación (ver governance.js) no se puede alquilar, apuntar ni renovar
// mientras siga retirado.
const withdrawn = (kind, id) => db.get(`hidden:${kind}:${id}`) !== undefined;

export function name_rent({ name, days, auto }) {
  if (typeof name !== 'string' || !NAME.test(name) || ID_LIKE.test(name) || RESERVED.includes(name)) fail('bad_name');
  if (withdrawn('name', name)) fail('withdrawn');
  int(days, 1, 'bad_days');
  if (days > 365) fail('bad_days');
  const cur = db.get('name:' + name);
  const active = cur && (cur.expires > ctx.time || cur.auto);
  if (active && cur.owner !== ctx.sender) fail('name_taken');
  const cost = days * namePrice(name);
  charge(ctx.sender, cost, 'name');
  const rec = active
    ? { ...cur, expires: cur.expires + days * DAY, period: days, auto: auto ?? cur.auto }
    : { owner: ctx.sender, target: null, expires: ctx.time + days * DAY, period: days, auto: !!auto };
  db.set('name:' + name, rec);
  schedule(name, rec.expires);
  return { name, expires: rec.expires, auto: rec.auto, cost };
}

export function name_point({ name, target }) {
  const rec = ownName(name);
  if (target !== null && !db.get('svc:' + target)) fail('no_target');
  db.set('name:' + name, { ...rec, target });
  return { name, target };
}

export function name_auto({ name, auto }) {
  const rec = ownName(name);
  db.set('name:' + name, { ...rec, auto: !!auto });
  return { name, auto: !!auto };
}

// Renueva una entrada si le toca: un nombre, o la clave de un dominio ("dom:<dominio>:<wallet>").
function renewOne(name, d) {
  const isDomain = name.startsWith('dom:');
  const key = isDomain ? name : 'name:' + name;
  const rec = db.get(key);
  if (!rec || !rec.auto || dayOf(rec.expires) !== d) return;
  if (isDomain ? withdrawn('domain', name.slice(4, name.lastIndexOf(':'))) : withdrawn('name', name)) { db.set(key, { ...rec, auto: false }); return; }
  const payer = isDomain ? name.slice(name.lastIndexOf(':') + 1) : rec.owner;
  const cost = rec.period * (isDomain ? domainPrice() : namePrice(name));
  if (bal(payer) < cost) { db.set(key, { ...rec, auto: false }); return; }
  charge(payer, cost, 'renew');
  const expires = rec.expires + rec.period * DAY;
  db.set(key, { ...rec, expires });
  schedule(name, expires);
}

// Lo llama el mantenimiento de cada bloque. Procesa como mucho PER_TICK entradas y recuerda por dónde iba
// (tick: { day, chunk, idx }): por muchas renovaciones que coincidan, ningún bloque se atasca.
// chunk = -1 es la lista sin tramos de las redes anteriores (exp:<día>).
const PER_TICK = 60;
function renewNames() {
  const today = dayOf(ctx.time);
  const saved = db.get('tick');
  const cur = saved ? { ...saved } : { day: db.get('tick_day') ?? today, chunk: -1, idx: 0 };
  let budget = PER_TICK;
  while (budget > 0 && cur.day <= today) {
    const key = cur.chunk === -1 ? 'exp:' + cur.day : `exp:${cur.day}:${cur.chunk}`;
    const list = db.get(key);
    if (!list) {
      if (cur.chunk < (db.get('expn:' + cur.day) ?? 0)) { cur.chunk += 1; cur.idx = 0; continue; }
      if (cur.day >= today) break;
      db.del('expn:' + cur.day);
      cur.day += 1; cur.chunk = -1; cur.idx = 0;
      continue;
    }
    while (cur.idx < list.length && budget > 0) { renewOne(list[cur.idx], cur.day); cur.idx += 1; budget -= 1; }
    if (cur.idx >= list.length) { db.del(key); cur.chunk += 1; cur.idx = 0; }
  }
  if (!saved || saved.day !== cur.day || saved.chunk !== cur.chunk || saved.idx !== cur.idx) db.set('tick', cur);
}

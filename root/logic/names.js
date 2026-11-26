// ── Nombres de servicio ─────────────────────────────────────────────────────
//   name:<nombre>   { owner, target, expires, period, auto }
//   exp:<día>       lo que caduca ese día (nombres y dominios), para la renovación automática

const NAME = /^[a-z][a-z0-9-]{2,31}$/;
const ID_LIKE = /^[wsd][0-9a-f]{24,}$/; // un nombre no puede hacerse pasar por un id
const RESERVED = ['root', 'www', 'api', 'admin', 'wallet', 'node', 'webchain'];

function namePrice(name) {
  const p = params();
  return name.length <= 4 ? p.nameShort : name.length <= 7 ? p.nameMid : p.nameLong;
}

function schedule(name, expires) {
  const key = 'exp:' + dayOf(expires);
  const list = db.get(key) ?? [];
  if (!list.includes(name)) { list.push(name); db.set(key, list); }
}

function ownName(name) {
  const rec = db.get('name:' + name);
  if (!rec || rec.owner !== ctx.sender || (rec.expires <= ctx.time && !rec.auto)) fail('not_name_owner');
  return rec;
}

export function name_rent({ name, days, auto }) {
  if (typeof name !== 'string' || !NAME.test(name) || ID_LIKE.test(name) || RESERVED.includes(name)) fail('bad_name');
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

// Lo llama el mantenimiento de cada bloque: renueva lo que caduca y tiene renovación automática.
// Cada entrada de la lista es un nombre, o la clave de un dominio ("dom:<dominio>:<wallet>").
function renewNames() {
  const today = dayOf(ctx.time);
  const last = db.get('tick_day') ?? today;
  for (let d = last; d <= today; d++) {
    const names = db.get('exp:' + d);
    if (!names) continue;
    for (const name of names) {
      const isDomain = name.startsWith('dom:');
      const key = isDomain ? name : 'name:' + name;
      const rec = db.get(key);
      if (!rec || !rec.auto || dayOf(rec.expires) !== d) continue;
      const payer = isDomain ? name.slice(name.lastIndexOf(':') + 1) : rec.owner;
      const cost = rec.period * (isDomain ? domainPrice() : namePrice(name));
      if (bal(payer) < cost) { db.set(key, { ...rec, auto: false }); continue; }
      charge(payer, cost, 'renew');
      const expires = rec.expires + rec.period * DAY;
      db.set(key, { ...rec, expires });
      schedule(name, expires);
    }
    db.del('exp:' + d);
  }
  if (last !== today) db.set('tick_day', today);
}

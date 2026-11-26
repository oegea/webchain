// ── Dominios propios ────────────────────────────────────────────────────────
// Cualquiera puede apuntar un dominio convencional (midominio.com) a una app, alquilándolo por días.
//
//   dom:<dominio>:<wallet>   { target, expires, period, auto }
//
// La red no puede consultar el DNS (no sería igual en todos los nodos), así que aquí solo queda anotado
// QUIÉN reclama el dominio y a qué app lo apunta. La comprobación de que el dominio es suyo la hace cada
// nodo al servir: el dominio debe publicar un registro TXT con esa misma wallet. Por eso pueden convivir
// varias reclamaciones del mismo dominio: solo cuenta la de la wallet que el DNS señala.

const HOST = /^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/;
const DOMAIN_DAY = 50000; // precio por día si la red aún no tiene el ajuste (redes anteriores a esta función)
const domainPrice = () => params().domainDay ?? DOMAIN_DAY;
const domainKey = (domain, wallet) => `dom:${domain}:${wallet}`;

function ownDomain(domain) {
  if (withdrawn('domain', domain)) fail('withdrawn');
  const rec = db.get(domainKey(domain, ctx.sender));
  if (!rec || (rec.expires <= ctx.time && !rec.auto)) fail('not_domain_owner');
  return rec;
}

export function domain_rent({ domain, days, auto, target }) {
  if (typeof domain !== 'string' || !HOST.test(domain)) fail('bad_domain');
  if (withdrawn('domain', domain)) fail('withdrawn');
  int(days, 1, 'bad_days');
  if (days > 365) fail('bad_days');
  if (target != null && !db.get('svc:' + target)) fail('no_target');
  const key = domainKey(domain, ctx.sender);
  const cur = db.get(key);
  const active = cur && (cur.expires > ctx.time || cur.auto);
  const cost = days * domainPrice();
  charge(ctx.sender, cost, 'domain');
  const rec = active
    ? { ...cur, expires: cur.expires + days * DAY, period: days, auto: auto ?? cur.auto, target: target ?? cur.target }
    : { target: target ?? null, expires: ctx.time + days * DAY, period: days, auto: !!auto };
  db.set(key, rec);
  schedule(key, rec.expires);
  return { domain, expires: rec.expires, auto: rec.auto, cost };
}

export function domain_point({ domain, target }) {
  const rec = ownDomain(domain);
  if (target !== null && !db.get('svc:' + target)) fail('no_target');
  db.set(domainKey(domain, ctx.sender), { ...rec, target });
  return { domain, target };
}

export function domain_auto({ domain, auto }) {
  const rec = ownDomain(domain);
  db.set(domainKey(domain, ctx.sender), { ...rec, auto: !!auto });
  return { domain, auto: !!auto };
}

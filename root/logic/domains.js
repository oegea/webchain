// ── Dominios propios ────────────────────────────────────────────────────────
// Cualquiera puede apuntar un dominio convencional (midominio.com) a una app, alquilándolo por días.
//
//   dom:<dominio>:<wallet>   { target, expires, period, auto }
//
// Alquilar deja anotado QUIÉN reclama el dominio y a qué app lo apunta. Que el dominio sea suyo se comprueba
// aparte: el dominio debe publicar un registro TXT (_webchain.<dominio>) con esa wallet.
//
// La lógica de la red no puede consultar el DNS (no daría lo mismo en todos los nodos), así que la consulta la hacen
// los nodos y dejan constancia firmada de lo que vieron:
//
//   domain_check   quien quiere que se compruebe una reclamación paga una comisión (domainCheckFee)
//   domain_attest  cada nodo validador consulta el TXT y anota «a tal hora vi esto»; con dos que coinciden, se decide
//
//   domchk:<dominio>:<wallet>   { by, time, fee, need, yes: [{ node, time, seen }], no: [...], open, ok }
//   domok:<dominio>:<wallet>    { time, nodes }        la reclamación está comprobada
//
// Hacen falta dos nodos de acuerdo (uno, si la red solo tiene uno) para que ninguno pueda falsear el resultado por
// su cuenta. La comisión se reparte entre los nodos que respondieron. Una reclamación comprobada lo sigue estando
// hasta que alguien pague otra comprobación y dos nodos digan que el TXT ya no la señala: así se impugna.
// Los nodos solo consultan el DNS cuando hay una comprobación pagada: no se les puede usar para generar tráfico.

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

const CHECK_FEE = 100000;
const HOUR_MS = 3600000;
const activeNodes = () => { const min = params().minStake; return Object.entries(db.get('validators') ?? {}).filter(([a, v]) => v >= min && db.get('jailed:' + a) === undefined).map(([a]) => a); };
const checkKey = (domain, wallet) => `domchk:${domain}:${wallet}`;

// Reparte la comisión de una comprobación entre los nodos que respondieron. Si no respondió ninguno, se devuelve.
function settleCheck(c) {
  if (!c.fee) return;
  const all = [...c.yes, ...c.no];
  if (!all.length) { move('domaincheck', c.by, c.fee, 'domaincheck'); return; }
  const share = Math.floor(c.fee / all.length);
  let paid = 0;
  for (const a of all) { if (share > 0) move('domaincheck', a.node, share, 'domaincheck'); paid += share; }
  if (c.fee - paid > 0) move('domaincheck', 'burn', c.fee - paid, 'domaincheck');
}

export function domain_check({ domain, wallet }) {
  if (typeof domain !== 'string' || !HOST.test(domain)) fail('bad_domain');
  if (withdrawn('domain', domain)) fail('withdrawn');
  const who = wallet ?? ctx.sender; // por defecto, la reclamación propia; también se puede pedir que se compruebe una ajena
  if (typeof who !== 'string' || !WALLET.test(who)) fail('bad_domain');
  const claim = db.get(domainKey(domain, who));
  if (!claim || (claim.expires <= ctx.time && !claim.auto)) fail('not_domain_owner');
  const key = checkKey(domain, who);
  const cur = db.get(key);
  if (cur && cur.open) {
    // Una comprobación en curso no se pisa durante una hora, salvo que la pida quien tiene la reclamación: así nadie
    // puede dejarle sin comprobar pidiendo comprobaciones que no llegan a resolverse.
    if (ctx.time - cur.time < HOUR_MS && ctx.sender !== who) fail('check_pending');
    settleCheck(cur); // la anterior se liquida (se reparte entre quienes respondieron, o se devuelve) y empieza otra
  }
  const fee = params().domainCheckFee ?? CHECK_FEE;
  if (fee > 0) move(ctx.sender, 'domaincheck', fee, 'domaincheck');
  const need = Math.min(2, Math.max(1, activeNodes().length));
  db.set(key, { by: ctx.sender, time: ctx.time, fee, need, yes: [], no: [], open: true });
  emit('domcheck', { domain, wallet: who });
  return { domain, wallet: who, fee, need };
}

export function domain_attest({ domain, wallet, ok, seen }) {
  if (!activeNodes().includes(ctx.sender) || db.get('wasnode:' + ctx.sender) === undefined) fail('not_node');
  if (typeof domain !== 'string' || typeof wallet !== 'string') fail('bad_domain');
  const key = checkKey(domain, wallet);
  const c = db.get(key);
  if (!c || !c.open) return { late: true }; // ya se decidió con las respuestas de otros nodos
  if ([...c.yes, ...c.no].some((a) => a.node === ctx.sender)) fail('already_attested');
  // Lo que el nodo vio en el DNS queda anotado tal cual (recortado), junto a la hora.
  const txt = Array.isArray(seen) ? seen.filter((x) => typeof x === 'string').slice(0, 4).map((x) => x.slice(0, 120)) : [];
  (ok === true ? c.yes : c.no).push({ node: ctx.sender, time: ctx.time, seen: txt });
  const okKey = `domok:${domain}:${wallet}`;
  if (c.yes.length >= c.need) {
    c.open = false; c.ok = true;
    db.set(okKey, { time: ctx.time, nodes: c.yes.map((a) => a.node) });
  } else if (c.no.length >= c.need) {
    c.open = false; c.ok = false;
    if (db.get(okKey) !== undefined) db.del(okKey);
  }
  if (!c.open) settleCheck(c);
  db.set(key, c);
  return { domain, wallet, open: c.open, ok: c.ok ?? null };
}

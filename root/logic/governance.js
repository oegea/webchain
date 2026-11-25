// ── Gobierno de la red ──────────────────────────────────────────────────────
// Nadie manda solo. Cambiar los ajustes, el token o el propio servicio root requiere una propuesta
// aprobada por más de 2/3 de todo el stake. Cada staker vota con el peso de lo que tiene en stake.
//
//   prop:<n>   { id, by, kind, data, before, created, expires, status, votes, yes, no, total }
//   kind:      "params"  { ajuste: valor, … }
//              "token"   { name, symbol }
//              "upgrade" { codeHash, size }  — versión nueva del root; el zip viaja con la propuesta

const power = (a) => db.get('staked:' + a) ?? 0;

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
  if (validating(db.get('validators'), next.minStake) === 0) fail('no_validators_left');
  return next;
}

function checkToken(d) {
  if (typeof d?.name !== 'string' || d.name.trim().length < 2 || d.name.trim().length > 32) fail('bad_token');
  if (typeof d.symbol !== 'string' || !/^[A-Z0-9]{2,8}$/.test(d.symbol)) fail('bad_token');
  return { name: d.name.trim(), symbol: d.symbol };
}

function apply(p) {
  if (p.kind === 'params') db.set('params', checkParams(p.data));
  if (p.kind === 'token') db.set('token', { ...db.get('token'), ...p.data });
  if (p.kind === 'upgrade') {
    const svc = db.get('svc:root');
    db.set('svc:root', { ...svc, codeHash: p.data.codeHash, size: p.data.size, version: svc.version + 1, updated: ctx.time });
  }
}

// Anota el voto, recuenta con el stake actual de cada votante y, si se alcanza el umbral, aplica el cambio.
function cast(p, yes) {
  if (ctx.time > p.expires) {
    p.status = 'expired';
  } else {
    p.votes[ctx.sender] = yes;
    p.total = db.get('staked_total') ?? 0;
    p.yes = 0;
    p.no = 0;
    for (const [voter, v] of Object.entries(p.votes)) { if (v) p.yes += power(voter); else p.no += power(voter); }
    if (p.yes * 3 > p.total * 2) { apply(p); p.status = 'passed'; p.closed = ctx.time; }
    else if (p.no * 3 >= p.total) { p.status = 'rejected'; p.closed = ctx.time; } // ya no puede llegar a 2/3
  }
  db.set('prop:' + p.id, p);
  emit('gov', { id: p.id, kind: p.kind, status: p.status });
  return { id: p.id, status: p.status, yes: p.yes, no: p.no, total: p.total };
}

export function propose({ kind, data }) {
  if (power(ctx.sender) <= 0) fail('not_staker');
  let before;
  if (kind === 'params') { checkParams(data); before = Object.fromEntries(Object.keys(data).map((k) => [k, params()[k]])); }
  else if (kind === 'token') { data = checkToken(data); before = { name: db.get('token').name, symbol: db.get('token').symbol }; }
  else if (kind === 'upgrade') data = { codeHash: data.codeHash, size: data.size }; // el núcleo ya validó el zip
  else fail('bad_proposal');
  const id = db.get('gov:next') ?? 1;
  db.set('gov:next', id + 1);
  return cast({ id, by: ctx.sender, kind, data, before, created: ctx.time, expires: ctx.time + params().voteDays * DAY, status: 'open', votes: {}, yes: 0, no: 0, total: 0 }, true);
}

export function vote({ id, yes }) {
  const p = db.get('prop:' + id);
  if (!p) fail('no_proposal');
  if (p.status !== 'open') fail('proposal_closed');
  if (power(ctx.sender) <= 0) fail('not_staker');
  return cast(p, !!yes);
}

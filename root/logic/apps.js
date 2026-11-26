// ── Servicios (apps) y almacenes ────────────────────────────────────────────
//   svc:<id>     { owner, codeHash, size, version, stores }
//   store:<id>   { owner, services }

// El núcleo ya ha comprobado que el zip adjunto coincide con codeHash y size y respeta los límites.
export function deploy({ codeHash, size, service }) {
  const cost = Math.ceil(size / 1024) * params().storagePerKb;
  if (service === 'root') fail('use_governance'); // el root solo cambia por votación
  if (service !== undefined) {
    const svc = db.get('svc:' + service);
    if (!svc || svc.owner !== ctx.sender) fail('not_app_owner');
    if (svc.erased) fail('erased'); // una app borrada por orden de los stakers no vuelve a publicarse
    charge(ctx.sender, cost, 'publish');
    db.set('svc:' + service, { ...svc, codeHash, size, version: svc.version + 1, updated: ctx.time });
    return { service, version: svc.version + 1, cost };
  }
  charge(ctx.sender, cost, 'publish');
  const id = 's' + ctx.tx.slice(0, 24);
  const store = 'd' + ctx.tx.slice(0, 24); // cada servicio nace con su almacén
  db.set('svc:' + id, { owner: ctx.sender, codeHash, size, version: 1, stores: [store], created: ctx.time });
  db.set('store:' + store, { owner: ctx.sender, services: [id] });
  return { service: id, store, cost };
}

// Almacén adicional, compartido entre varios servicios del mismo titular.
export function store_create({ services }) {
  if (!Array.isArray(services) || services.length < 1 || services.length > 8) fail('bad_services');
  const list = [...new Set(services)];
  const recs = list.map((s) => {
    const svc = db.get('svc:' + s);
    if (!svc || svc.owner !== ctx.sender) fail('not_app_owner');
    if (svc.stores.length >= 8) fail('too_many_stores');
    return svc;
  });
  charge(ctx.sender, params().storeCreate, 'store');
  const store = 'd' + ctx.tx.slice(0, 24);
  db.set('store:' + store, { owner: ctx.sender, services: list });
  list.forEach((s, i) => db.set('svc:' + s, { ...recs[i], stores: [...recs[i].stores, store] }));
  return { store };
}

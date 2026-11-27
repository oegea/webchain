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

// ── Versiones del software del nodo (docs/adr/0047) ─────────────────────────
//   release   { codeHash, size, version, by, service, time, n, tree, root: { codeHash, size } }   la última publicada
//
// Una versión es un zip que ya está en el registro (una app de la cartera publicadora, publicada con `deploy`: el
// núcleo comprobó su huella y su tamaño) más esta operación, que lo señala. Solo la firma la cartera que el stake ha
// autorizado (propuesta `publisher`, en governance.js). Cada nodo decide por su cuenta si la instala
// (src/update.js): aquí solo queda anotado qué se publicó, quién y cuándo.
//
// La versión es `mayor.menor.N`, tres números sin ceros a la izquierda (una sola forma de escribir cada versión:
// el nodo compara este texto con el que dice el programa instalado), y tiene que ser ESTRICTAMENTE mayor que la
// anterior, comparando número a número: las reglas no dejan volver atrás.
//
// Con la versión se anotan dos huellas más, que la cartera declara y las reglas solo comprueban de forma (no pueden
// leer el zip): `tree`, la del contenido del software sin el sello de versión (para no volver a publicar lo que no
// ha cambiado), y `root`, la del zip de reglas y web de ese commit, que viaja dentro del zip de la versión como
// `root.zip`. Anotarla NO propone ni aplica nada: quien tiene stake puede proponer ese zip, como cualquier `upgrade`,
// y quien lo proponga comprueba antes que los bytes tienen esa huella (el núcleo lo vuelve a comprobar con la suya).
// Una versión anotada antes de existir estos campos no los tiene: quien la lee debe contar con ello.
const HEX64 = /^[0-9a-f]{64}$/;
const SOFT_VERSION = /^(0|[1-9][0-9]{0,3})\.(0|[1-9][0-9]{0,3})\.(0|[1-9][0-9]{0,8})$/;
function versionAfter(a, b) {
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
}
export function release({ service, version, tree, root }) {
  const pub = db.get('publisher');
  if (!pub || pub.wallet !== ctx.sender) fail('not_publisher');
  if (!/^s[0-9a-f]{24}$/.test(service)) fail('bad_release');
  const svc = db.get('svc:' + service);
  if (!svc || svc.owner !== ctx.sender) fail('not_app_owner');
  if (svc.erased) fail('erased');
  if (!SOFT_VERSION.test(version)) fail('bad_version');
  // Ni un campo de más, ni un tipo distinto: lo que queda anotado es lo que después se compara con unos bytes.
  if (typeof tree !== 'string' || !HEX64.test(tree)) fail('bad_release_content');
  if (!root || typeof root !== 'object' || Array.isArray(root) || Object.keys(root).length !== 2 || typeof root.codeHash !== 'string' || !HEX64.test(root.codeHash)
    || !Number.isSafeInteger(root.size) || root.size < 1 || root.size > params().maxZipKb * 1024) fail('bad_release_content');
  const prev = db.get('release');
  if (prev && !versionAfter(version, prev.version)) fail('version_not_newer', { current: prev.version });
  const n = (prev ? prev.n : 0) + 1;
  db.set('release', { codeHash: svc.codeHash, size: svc.size, version, by: ctx.sender, service, time: ctx.time, n, tree, root: { codeHash: root.codeHash, size: root.size } });
  return { version, codeHash: svc.codeHash, service, n, tree, root: { codeHash: root.codeHash, size: root.size } };
}

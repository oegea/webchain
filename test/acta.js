// Aplicar un bloque por su acta (ADR 0036) y quitar contenido del libro (borrado ordenado, ADR 0036; poda, ADR 0055).
//
// Quitar algo del libro —un dato, una operación, el zip de una versión— cambia cómo se comprueba un bloque: ya no se
// puede volver a ejecutar, y se aplica por su acta, contrastada con el resultado que firmó el bloque. Las rondas 25 a
// 30 encontraron seis fallos distintos en ese camino, cada uno con una combinación concreta de operaciones. Esta
// batería no prueba combinaciones elegidas: genera libros enteros al azar, con TODAS las operaciones de las reglas y
// de las apps, varias por bloque, con versiones que se superan y órdenes de borrado, y exige una sola cosa:
//
//   quite lo que quite el nodo de su libro, el estado al que llega es EXACTAMENTE el que tenía la red.
//
// Dos comprobaciones por libro:
//   · en el núcleo, sola: al libro se le quita cualquier subconjunto de zips y se recarga; mismo resultado, mismo estado;
//   · con nodos de verdad: un nodo recibe el libro a trozos (limpia y poda en cada arranque, con lo que tenga), otro
//     lo sigue en vivo, un tercero se une al final. Los tres llegan al estado de la red en cada punto, vuelven a
//     arrancar, no guardan nada de lo borrado, conservan todos los zips que hacen falta y ninguno de los que no.
//
//   node test/acta.js                 (4 libros; puertos ACTA_PORT+1…+3, por defecto 9741…9743)
//   ACTA_SEMILLAS=40 node test/acta.js      más libros     ·     ACTA_SEMILLA=17 node test/acta.js     uno concreto
//   ACTA_GUARDAR=1                    no borra los directorios al terminar (para mirar un fallo)
process.env.WEBCHAIN_PASSWORD = 'contraseña-de-prueba';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { zipSync, strToU8 } from 'fflate';
import { Kernel, voteBody, blockHash } from '../src/kernel.js';
import { newWallet, sign, signTx, sha256 } from '../src/crypto.js';
import { K, DEFAULT_PARAMS, PARAMS_META } from '../src/params.js';
import { writeLine } from '../src/wire.js';

const REPO = fileURLToPath(new URL('..', import.meta.url));
const BIN = path.join(REPO, 'bin', 'webchain.js');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'webchain-acta-'));
const PORT = Number(process.env.ACTA_PORT ?? 9740);
const KEEP = !!process.env.ACTA_GUARDAR;
const ONLY_KERNEL = !!process.env.ACTA_SOLO_NUCLEO;
const SEEDS = process.env.ACTA_SEMILLA ? [Number(process.env.ACTA_SEMILLA)] : Array.from({ length: Number(process.env.ACTA_SEMILLAS ?? 4) }, (_, i) => i + Number(process.env.ACTA_DESDE ?? 1));
const U = K.UNIT, H = 3600_000, D = 24 * H;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ok = (s) => console.log(`  ✓ ${s}`);

// ── Los zips: unas reglas pequeñas (solo la lógica) en seis versiones, y tres apps en cuatro versiones ──
const LOGIC_DIR = path.join(REPO, 'root', 'logic');
const rootZip = (v) => Buffer.from(zipSync({ 'index.html': strToU8(`<h1>reglas ${v}</h1>`), ...Object.fromEntries(fs.readdirSync(LOGIC_DIR).filter((f) => f.endsWith('.js')).sort().map((f) => [`logic/${f}`, new Uint8Array(fs.readFileSync(path.join(LOGIC_DIR, f)))])) }));
const ROOTS = Array.from({ length: 6 }, (_, v) => { const zip = rootZip(v); return { zip, b64: zip.toString('base64'), hash: sha256(zip), size: zip.length }; });
// Una app que hace de todo: escribe, borra, lee lo suyo y lo de la red, cobra, paga, falla y responde con su versión.
const appLogic = (t, v) => `// app ${t}, versión ${v}
export function put({ k, v }) { const n = (db.get('n') ?? 0) + 1; db.set('n', n); db.set('r:' + k, { v, by: ctx.sender, n, ver: ${v} }); return { n, ver: ${v} }; }
export function del({ k }) { db.del('r:' + k); return { ver: ${v} }; }
export function peek({ k }) { const x = db.get('r:' + k); if (x === undefined) fail('nada', { k }); return { n: x.n, len: String(x.v).length }; }
export function derive({ from, to }) { const x = db.get('r:' + from); db.set('r:' + to, { v: x === undefined ? 'vacío' : 'copia de ' + x.n, by: ctx.sender, n: -1, ver: ${v} }); return { had: x !== undefined }; }
export function tip() { db.set('tips', (db.get('tips') ?? 0) + ctx.value); return { got: ctx.value }; }
export function payout({ to, amount }) { pay(to, amount); return { paid: amount }; }
export function net() { const p = db.get('params', 'root'); return { fee: p.baseFee, staked: db.get('staked_total', 'root') ?? 0, mine: db.get('staked:' + ctx.sender, 'root') ?? 0 }; }
export function boom() { fail('adrede', { app: ${t}, ver: ${v} }); }
`;
const APPS = Array.from({ length: 3 }, (_, t) => Array.from({ length: 4 }, (_, v) => {
  const zip = Buffer.from(zipSync({ 'index.html': strToU8(`<h1>app ${t} v${v}</h1>`), 'logic.js': strToU8(appLogic(t, v)) }));
  return { zip, b64: zip.toString('base64'), hash: sha256(zip), size: zip.length };
}));
const REASON = 'Motivo desarrollado para que la propuesta sea válida: se describe qué ocurre, a qué afecta y qué se pretende hacer con ello.';

// Azar reproducible: la misma semilla da la misma secuencia de decisiones.
function rng(seed) {
  let s = (seed * 2654435761) >>> 0;
  const next = () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { next, int: (n) => Math.floor(next() * n), pick: (a) => a[Math.floor(next() * a.length)], chance: (p) => next() < p };
}

/**
 * Un libro entero, tal como lo escribiría la red: bloques construidos, validados y confirmados por el núcleo, con
 * sus firmas y su acta. Devuelve además lo que la prueba necesita saber de él, llevado aparte del nodo.
 */
function makeBook(seed) {
  const R = rng(seed);
  const start = [K.PROTOCOL, 2, 6, 4][seed % 4]; // unas nacen en la versión vigente; otras recorren las anteriores hasta llegar a ella
  const N = 70 + (K.PROTOCOL - start) * 26;
  const chain = 'acta-' + seed;
  const w = Object.fromEntries(['founder', 'V', 'N2', 'ana', 'bea', 'cid'].map((n) => [n, newWallet()]));
  const genesis = {
    chain, time: Date.now() - 3 * 365 * D, founder: w.founder.address, token: {},
    alloc: { [w.founder.address]: 1_000_000 * U, [w.ana.address]: 60_000 * U, [w.bea.address]: 60_000 * U, [w.cid.address]: 20_000 * U, [w.V.address]: 200 * U },
    validators: { [w.V.address]: 9000 * U },
    params: { ...DEFAULT_PARAMS, minStake: 1000 * U, voteDays: 1, flagDays: 1, unstakeDays: 1, handoutAmount: 5 * U, handoutHours: 1, protocolHours: 0 },
    meta: PARAMS_META, protocol: start, rootBlob: ROOTS[0].b64,
  };
  const k = new Kernel(genesis);
  const recs = [], resultsAt = [k.results];
  let now = k.time;
  const seen = {}; // operación → [veces que salió bien, veces que falló]
  const note = { erased: new Set(), sameBlock: 0, eraseOrders: 0, byVote: 0, claims: 0, payThenSpend: 0, oldBlob: 0, extraField: 0, multi: 0, halts: 0 };
  // Lo que la prueba sabe del libro, sin preguntárselo al nodo.
  const apps = [];              // { id, store, owner, hashes: [huella de cada versión], erased, keys:Set, stores:[...] }
  const rootHashes = [ROOTS[0].hash];
  const marks = [];             // { text, store, key, height }: cada dato escrito lleva un texto único
  const names = [], domains = [], poor = [];
  let evRound = 0, rootNext = 1, lastHalt = -99;
  const rich = () => R.pick([w.founder, w.ana, w.bea, w.cid]);
  const anyone = () => (R.chance(0.2) && poor.length ? R.pick(poor) : rich());
  const liveApps = () => apps.filter((a) => !a.erased);
  const protocol = () => k.protocolAt(k.height + 1, undefined, now);
  const proto = () => (k.get('root', 'protocol') ?? { version: 1 }).version;

  const T = (wallet, method, args = {}, more = {}) => ({ wallet, service: 'root', method, args, ...more });
  const deployNew = (owner = R.pick([w.ana, w.bea, w.founder])) => { const z = R.pick(R.pick(APPS)); return T(owner, 'deploy', { codeHash: z.hash, size: z.size }, { blob: z.b64 }); };
  const deployUpdate = (a = R.pick(liveApps()), by) => { const z = R.pick(R.pick(APPS)); return T(by ?? a.owner, 'deploy', { codeHash: z.hash, size: z.size, service: a.id }, { blob: z.b64 }); };
  const upgrade = (by = w.founder) => { const z = ROOTS[rootNext % ROOTS.length]; rootNext += 1; return T(by, 'propose', { kind: 'upgrade', data: { codeHash: z.hash, size: z.size } }, { blob: z.b64 }); };
  const put = (a = R.pick(liveApps()), who = anyone()) => { const key = R.pick(['a', 'b', 'c', 'd', 'e']); const text = `SECRETO-${seed}-${marks.length}-${'x'.repeat(R.int(40))}`; marks.push({ text, store: a.store, key: 'r:' + key, height: k.height + 1 }); return { wallet: who, service: a.id, method: 'put', args: { k: key, v: text } }; };
  const appOp = (a = R.pick(liveApps())) => {
    const who = anyone(), key = () => R.pick(['a', 'b', 'c', 'd', 'e']);
    switch (R.int(9)) {
      case 0: case 1: case 2: return put(a, who);
      case 3: return { wallet: who, service: a.id, method: 'del', args: { k: key() } };
      case 4: return { wallet: who, service: a.id, method: 'peek', args: { k: key() } };
      case 5: return { wallet: who, service: a.id, method: 'derive', args: { from: key(), to: key() } };
      case 6: return { wallet: rich(), service: a.id, method: 'tip', args: {}, value: (1 + R.int(5)) * U };
      case 7: return { wallet: who, service: a.id, method: R.pick(['net', 'boom']), args: {} };
      default: return { wallet: who, service: a.id, method: 'payout', args: { to: R.pick([w.cid, w.ana, ...poor.slice(-3)].filter(Boolean)).address, amount: (1 + R.int(3)) * U } };
    }
  };
  // Una app paga a una wallet sin saldo, y esa wallet opera en el mismo bloque: solo puede pagar su comisión gracias
  // a ese pago. Si después se borra la app, el bloque no puede volver a ejecutarse (ronda 30).
  const payThenSpend = (a = R.pick(liveApps())) => { const fresh = newWallet(); poor.push(fresh); note.payThenSpend += 1;
    return [{ wallet: w.founder, service: a.id, method: 'tip', args: {}, value: 6 * U }, { wallet: w.founder, service: a.id, method: 'payout', args: { to: fresh.address, amount: 5 * U } }, T(fresh, 'transfer', { to: w.cid.address, amount: 1 * U })]; };
  const eraseOrder = (kind, by = w.founder) => {
    const pool = apps.filter((a) => (kind === 'service' ? !a.erased : a.keys.size));
    if (!pool.length) return null;
    const a = R.pick(pool);
    const target = kind === 'service' ? { kind, id: a.id } : kind === 'store' ? { kind, id: a.store } : { kind, id: a.store, key: R.pick([...a.keys]) };
    const targets = [target];
    if (kind === 'record' && R.chance(0.4)) for (const key of [...a.keys].slice(0, 2)) if (key !== target.key) targets.push({ kind, id: a.store, key });
    return T(by, 'propose', { kind: 'erase', data: { targets, category: R.pick(['illegal', 'other']), reason: REASON } });
  };
  const evidence = (who) => { const v = (b) => { const x = { t: 'precommit', height: 2, round: evRound, block: b, from: who.address }; return { ...x, sig: sign(voteBody(chain, x), who) }; }; evRound += 1; return { a: v('a'.repeat(64)), b: v('b'.repeat(64)) }; };
  const openProps = () => k.list('root', 'prop:', 500).map(({ value }) => value).filter((p) => p?.status === 'open');

  // Una operación de las reglas, al azar. Muchas fallarán (sin saldo, sin permiso, a destiempo): también es libro.
  const rootOp = () => {
    const a = liveApps().length ? R.pick(liveApps()) : null;
    const node = () => R.pick([w.V, w.N2]).address;
    const staker = () => R.pick([w.ana, w.bea]);
    const dom = () => (domains.length ? R.pick(domains) : { domain: 'no.example', by: w.cid });
    const options = [
      () => T(rich(), 'transfer', { to: R.chance(0.3) ? (poor.push(newWallet()), poor.at(-1)).address : anyone().address, amount: R.chance(0.1) ? 9e12 : (1 + R.int(30)) * U }),
      () => T(rich(), 'transfer', { to: anyone().address, amount: (1 + R.int(30)) * U }),
      () => T(poor.length ? R.pick(poor) : w.cid, 'transfer', { to: w.cid.address, amount: 1 + R.int(2 * U) }),
      () => T(w.founder, 'stake', { node: w.N2.address, amount: (R.chance(0.5) ? 1000 : 50) * U }),
      () => T(staker(), 'stake', { node: node(), amount: (10 + R.int(150)) * U }),
      () => T(staker(), 'unstake', { node: node(), amount: (1 + R.int(40)) * U }),
      () => T(staker(), 'restake', { from: node(), to: node(), amount: (1 + R.int(20)) * U }),
      () => T(staker(), 'claim', { node: node() }),
      () => T(staker(), 'withdraw', {}),
      () => T(staker(), 'unlock', {}),
      () => T(w.ana, 'grant', { to: R.pick([w.bea, w.ana, w.cid]).address, amount: (100 + R.int(200)) * U, days: 1 + R.int(5), ...(R.chance(0.4) ? { stake: true, node: node() } : {}) }),
      () => T(R.pick([w.bea, w.cid]), R.pick(['grant_accept', 'grant_decline']), { from: w.ana.address }),
      () => T(w.ana, 'grant_cancel', { to: R.pick([w.bea, w.cid]).address }),
      () => T(R.pick([w.bea, w.ana]), 'stake_locked', { node: node(), amount: (1 + R.int(20)) * U }),
      () => { const name = 'nombre' + seed + 'x' + R.int(6), by = staker(); names.push({ name, by }); return T(by, 'name_rent', { name, days: 1 + R.int(4), auto: R.chance(0.5) }); },
      () => { const n = names.length ? R.pick(names) : { name: 'ninguno', by: w.cid }, by = R.chance(0.85) ? n.by : staker(); return R.chance(0.5) ? T(by, 'name_point', { name: n.name, target: a?.id ?? null }) : T(by, 'name_auto', { name: n.name, auto: R.chance(0.5) }); },
      () => { const domain = `sitio${R.int(5)}.s${seed}.example`, by = staker(); domains.push({ domain, by }); return T(by, 'domain_rent', { domain, days: 1 + R.int(4), auto: R.chance(0.5), ...(a && R.chance(0.5) ? { target: a.id } : {}) }); },
      () => { const d = dom(), by = R.chance(0.85) ? d.by : staker(); return R.chance(0.5) ? T(by, 'domain_point', { domain: d.domain, target: a?.id ?? null }) : T(by, 'domain_auto', { domain: d.domain, auto: R.chance(0.5) }); },
      () => { const d = dom(); return T(R.chance(0.85) ? d.by : staker(), 'domain_check', { domain: d.domain }); },
      () => T(w.V, 'domain_attest', { domain: dom().domain, wallet: dom().by.address, ok: R.chance(0.7), seen: ['w' + 'a'.repeat(10)] }),
      () => T(R.pick([w.V, w.N2]), 'statement', R.chance(0.2) ? { text: null } : { text: 'Declaración del operador de este nodo, a título personal y con fines de prueba. Número ' + R.int(1000) }),
      () => (a ? T(a.owner, 'store_create', { services: [a.id] }) : T(w.ana, 'store_create', { services: ['s' + '0'.repeat(24)] })),
      () => T(rich(), 'handout_fund', { amount: (5 + R.int(20)) * U }),
      () => T(R.chance(0.7) ? (poor.push(newWallet()), poor.at(-1)) : anyone(), 'handout_claim', {}),
      () => T(w.founder, 'propose', { kind: 'params', data: R.pick([{ handoutAmount: R.pick([0, 3, 5, 8]) * U }, { handoutHours: 1 + R.int(3) }, { rewardBps: 300 + R.int(400) }, { voteDays: 1 + R.int(2) }]) }),
      () => T(w.founder, 'propose', { kind: 'token', data: { name: 'Moneda ' + R.int(9), symbol: 'MN' + R.int(9) } }),
      () => T(anyone(), 'propose', { kind: R.pick(['hide', 'hide', 'unhide']), data: { targets: [R.chance(0.5) || !a ? { kind: 'name', id: R.pick(names)?.name ?? 'algo' } : { kind: 'service', id: a.id }], category: 'other', reason: REASON } }),
      () => T(w.founder, 'propose', { kind: 'publisher', data: { wallet: R.chance(0.85) ? w.ana.address : null, delayHours: R.int(3) } }),
      () => (a ? T(w.ana, 'release', { service: a.id, version: `0.${1 + Math.floor(k.height / 40)}.${k.height}`, tree: sha256('t' + k.height), root: { codeHash: R.pick(ROOTS).hash, size: 1000 } }) : null),
      () => { const open = openProps(); return open.length ? T(R.pick([w.founder, w.founder, w.ana, w.bea]), 'vote', { id: R.pick(open).id, yes: R.chance(0.6) }) : null; },
      () => { const due = openProps().filter((p) => p.expires <= now); return T(anyone(), 'close', { id: due.length ? R.pick(due).id : 1 + R.int(Math.max(1, (k.get('root', 'gov:next') ?? 1) - 1)) }); },
      () => { const due = openProps().filter((p) => p.expires <= now); return due.length ? T(anyone(), 'close', { id: R.pick(due).id }) : null; },
      () => (R.chance(0.3) && k.validators.has(w.N2.address) ? T(rich(), 'report', evidence(w.N2)) : null),
      () => (R.chance(0.15) && k.height - lastHalt > 30 ? (lastHalt = k.height, T(w.founder, 'propose', { kind: 'halt', data: { category: 'other', reason: REASON } })) : null),
      () => deployNew(),
      () => (a ? deployUpdate(a) : null),
      () => (a ? deployUpdate(a, R.pick([w.cid, w.bea])) : null),                  // no es suya: falla, y su zip se queda en el libro
      () => (R.chance(0.3) ? upgrade(R.pick([w.ana, w.bea])) : null),              // con poco stake: queda abierta, y se vota o caduca
      () => { const z = R.pick(R.pick(APPS)); return T(w.cid, 'deploy', { codeHash: z.hash, size: z.size + 1 }, { blob: z.b64 }); }, // el zip no es el que dice
    ];
    return R.pick(options)();
  };

  // Lo que tiene que pasar sí o sí en cada libro, repartido por él. Lo demás es relleno al azar.
  const at = (f) => Math.max(1, Math.floor(f * (N - 3)));
  const forced = new Map();
  const force = (f, fn) => { let i = at(f); while (forced.has(i)) i += 1; forced.set(i, fn); };
  force(0.02, () => [deployNew(w.ana), T(w.founder, 'handout_fund', { amount: 500 * U })]);
  force(0.04, () => [deployNew(w.bea), T(w.founder, 'stake', { node: w.N2.address, amount: 1000 * U }), T(w.ana, 'stake', { node: w.V.address, amount: 950 * U })]);
  force(0.06, () => [put(), put(), put(apps[0]), deployNew(w.founder)]);
  force(0.08, () => [T(w.ana, 'grant', { to: w.cid.address, amount: 150 * U, days: 2 }), T(w.ana, 'grant_cancel', { to: w.cid.address }), T(w.ana, 'restake', { from: w.V.address, to: w.N2.address, amount: 20 * U }),
    T(w.bea, 'domain_rent', { domain: `fijo.s${seed}.example`, days: 4 }), T(w.bea, 'domain_point', { domain: `fijo.s${seed}.example`, target: apps[0]?.id ?? null }), T(w.bea, 'domain_auto', { domain: `fijo.s${seed}.example`, auto: true }),
    T(w.bea, 'name_rent', { name: 'fijo' + seed, days: 3 }), T(w.bea, 'name_point', { name: 'fijo' + seed, target: apps[0]?.id ?? null }), T(w.bea, 'name_auto', { name: 'fijo' + seed, auto: true })]);
  for (const f of [0.1, 0.3, 0.5, 0.7, 0.9]) force(f, () => [T((poor.push(newWallet()), poor.at(-1)), 'handout_claim', {})]);
  for (const f of [0.12, 0.2, 0.28, 0.36, 0.44, 0.52, 0.6, 0.68, 0.76, 0.84]) force(f, () => [deployUpdate(), put(), appOp()]);
  for (const f of [0.25, 0.45, 0.65]) force(f, () => [upgrade()]);
  for (const f of [0.18, 0.4, 0.62]) force(f, () => payThenSpend());
  force(0.48, () => [eraseOrder('record')]);
  force(0.56, () => [eraseOrder('record', w.ana)]); // con poco stake queda abierta: la aprueba el voto del fundador
  force(0.58, () => openProps().filter((p) => p.kind === 'erase').map((p) => T(w.founder, 'vote', { id: p.id, yes: true })));
  // Una escritura sobre lo señalado DETRÁS de la orden, en su mismo bloque: es contenido nuevo, y se queda.
  force(0.72, () => { const order = eraseOrder('store'); const a = order && apps.find((x) => x.store === order.args.data.targets[0].id); return [a && !a.erased ? put(a, w.founder) : put(), order, a && !a.erased ? put(a, w.founder) : put()]; });
  force(0.86, () => [eraseOrder('service')]);
  force(0.93, () => [eraseOrder(R.pick(['record', 'store', 'service']))]);

  // Firma siempre el nodo principal; el segundo, casi siempre, y siempre que sin él no se llegue a más de dos tercios.
  const alone = () => 3 * (k.validators.get(w.V.address) ?? 0) > 2 * k.totalStake;
  const sigs = (block) => [w.V, w.N2].filter((x) => k.validators.has(x.address) && (x === w.V || !alone() || R.chance(0.7)))
    .map((x) => ({ from: x.address, sig: sign(voteBody(chain, { t: 'precommit', height: block.height, round: 0, block: block.hash }), x) }));

  for (let i = 1; i <= N; i++) {
    let wanted = [];
    if (i > N - 2) wanted = [T(w.founder, 'transfer', { to: w.cid.address, amount: U })]; // los dos últimos, sin nada que deje de hacer falta: la poda no se apoya en la punta
    else {
      if (forced.has(i)) wanted.push(...forced.get(i)().filter(Boolean));
      // Cambio de versión del núcleo, de una en una, hasta la vigente.
      if (proto() < K.PROTOCOL && k.get('root', 'protocol_next') === undefined && R.chance(0.5)) wanted.push(T(w.founder, 'propose', { kind: 'protocol', data: proto() >= 6 ? { version: proto() + 1 } : { version: proto() + 1, height: k.height + 22 + R.int(3) } }));
      const extra = R.pick([0, 1, 1, 1, 2, 2, 3, 5]);
      for (let j = 0; j < extra; j++) { const op = liveApps().length && R.chance(0.45) ? appOp() : rootOp(); if (op) wanted.push(op); }
      if (!forced.has(i) && R.chance(0.3)) for (let j = wanted.length - 1; j > 0; j--) { const x = R.int(j + 1); [wanted[j], wanted[x]] = [wanted[x], wanted[j]]; }
    }
    // Firmar: cada wallet lleva su número de operación, contando las suyas de este mismo bloque.
    const pending = new Map();
    const txs = wanted.map((op) => {
      const from = op.wallet.address;
      const nonce = (k.get('k', 'nonce:' + from) ?? JSON.parse(k.kv.get('k/nonce:' + from) ?? '0')) + (pending.get(from) ?? 0) + 1;
      pending.set(from, (pending.get(from) ?? 0) + 1);
      let tx = signTx(chain, { service: op.service, method: op.method, args: op.args, nonce, ...(op.blob ? { blob: op.blob } : {}), ...(op.value ? { value: op.value } : {}) }, op.wallet);
      // Antes de la versión 3 valían dos cosas que hoy no: un campo de más, y un zip en una operación cualquiera.
      if (protocol() < 3 && R.chance(0.15)) { tx = { ...tx, memo: 'campo de más ' + i }; note.extraField += 1; }
      if (protocol() < 3 && op.service !== 'root' && R.chance(0.2)) { tx = { ...tx, blob: R.pick(R.pick(APPS)).b64 }; note.oldBlob += 1; }
      return tx;
    });
    now += R.pick([1000, 1000, 5000, 30_000, 60_000, 10 * 60_000, H, 2 * H, 5 * H, D + H, D + H, 2 * D, 4 * D]);
    const { block, exec } = k.build(txs, w.V.address, now);
    k.validate(block, { checkTime: false }); // lo que haría cada validador antes de firmarlo
    const cm = { round: 0, sigs: sigs(block) };
    k.commit(block, exec, cm);
    recs.push({ block, commit: cm, fx: exec.fx });
    resultsAt.push(k.results);
    if (block.txs.length > 1) note.multi += 1;
    // Anotar lo ocurrido, a partir de los recibos.
    block.txs.forEach((tx, j) => {
      const r = exec.receipts[j], name = tx.service === 'root' ? (tx.method === 'propose' ? 'propose:' + tx.args.kind : tx.method) : 'app:' + tx.method;
      (seen[name] ??= [0, 0])[r.ok ? 0 : 1] += 1;
      if (!r.ok) { if (r.error === 'halted') note.halts += 1; if (process.env.ACTA_ERRORES) console.log(`    ${name}: ${r.error} ${JSON.stringify(r.detail ?? '')}`); return; }
      if (tx.service !== 'root') { const a = apps.find((x) => x.id === tx.service); for (const key of r.w) { const [store, ...rest] = key.split('/'); if (store === a.store && rest.join('/').startsWith('r:')) a.keys.add(rest.join('/')); } return; }
      if (tx.method === 'deploy') {
        // (Las versiones se cuentan por bloque: de varias publicadas en uno, cuenta la última. Ver src/versions.js.)
        if (tx.args.service) { const a = apps.find((x) => x.id === tx.args.service); if (a.at === block.height) a.hashes.pop(); a.hashes.push(tx.args.codeHash); a.at = block.height; }
        else apps.push({ id: r.result.service, store: r.result.store, owner: Object.values(w).find((x) => x.address === tx.from), hashes: [tx.args.codeHash], at: block.height, erased: false, keys: new Set() });
      }
      if (tx.method === 'handout_claim') note.claims += 1;
      for (const e of r.events ?? []) if (e?.type === 'erase') for (const t of e.targets) {
        note.eraseOrders += 1; if (tx.method === 'vote') note.byVote += 1;
        if (t.kind === 'service') apps.find((a) => a.id === t.id).erased = true;
        // Lo escrito ANTES de la orden en lo señalado tiene que desaparecer de todos los libros.
        else for (const m of marks) {
          // (antes de la orden: en un bloque anterior, o en el suyo pero delante de ella. Lo de detrás es contenido nuevo.)
          const before = m.height < block.height || (m.height === block.height && block.txs.findIndex((x) => x.args?.v === m.text) < j);
          if (before && m.store === t.id && (t.kind === 'store' || m.key === t.key)) note.erased.add(m.text); else if (m.height === block.height && m.store === t.id) note.sameBlock += 1;
        }
      }
    });
    const svcNow = k.get('root', 'svc:root');
    if (svcNow.codeHash !== rootHashes.at(-1)) rootHashes.push(svcNow.codeHash);
  }
  assert.equal(proto(), K.PROTOCOL, 'el libro termina en la versión vigente (si no, sus nodos no podan y la prueba no prueba)');
  // Los zips que hacen falta al final, contados aquí por separado de src/versions.js: de cada app sin borrar y de
  // las reglas, sus dos últimas versiones; los de propuestas de versión aún abiertas; y la versión publicada del programa.
  const live = new Set([...rootHashes.slice(-2), ...apps.filter((a) => !a.erased).flatMap((a) => a.hashes.slice(-2))]);
  for (const p of openProps()) if (p.kind === 'upgrade') live.add(p.data.codeHash);
  const rel = k.get('root', 'release'); if (rel?.codeHash && !apps.find((a) => a.id === rel.service)?.erased) live.add(rel.codeHash);
  // Las marcas que se escribieron en una operación que NO salió bien no llegaron a ningún dato: la orden no las alcanza.
  const written = new Set(recs.flatMap(({ block, fx }) => block.txs.filter((tx, j) => fx.receipts[j].ok && tx.method === 'put').map((tx) => tx.args.v)));
  for (const text of [...note.erased]) if (!written.has(text)) note.erased.delete(text);
  return { seed, start, N, genesis, recs, resultsAt, k, live, note, seen, apps, rootHashes };
}

// ── Recargar un libro en el núcleo, como hace un nodo al arrancar (o al recibirlo de otro) ──
function reload(genesis, recs, received) {
  const k = new Kernel(genesis);
  let replayed = 0;
  for (const { block, commit, fx } of recs) {
    const exec = k.validate(block, { checkTime: false, fx, received });
    if (exec.replayed) replayed += 1;
    k.commit(block, exec, commit);
  }
  return { k, replayed };
}
const sameState = (a, b, what) => {
  assert.equal(a.results, b.results, `${what}: el resultado encadenado no es el de la red`);
  assert.equal(a.lastHash, b.lastHash, `${what}: el último bloque no es el de la red`);
  assert.equal(a.kv.size, b.kv.size, `${what}: el estado no tiene los mismos registros`);
  for (const [key, v] of b.kv) assert.equal(a.kv.get(key), v, `${what}: el registro ${key} no es el de la red`);
};
const carriers = (recs) => recs.flatMap(({ block }, i) => block.txs.map((tx, j) => ({ i, j, tx })).filter(({ tx }) => typeof tx.blob === 'string' && tx.blob !== '' && !tx.erased));
const strip = (recs, which) => recs.map((rec, i) => (which.some((c) => c.i === i)
  ? { ...rec, block: { ...rec.block, txs: rec.block.txs.map((tx, j) => { if (!which.some((c) => c.i === i && c.j === j)) return tx; const { blob, ...rest } = tx; return { ...rest, blobHash: sha256(blob) }; }) } } : rec));

function checkKernel(book, R) {
  const { genesis, recs, k } = book;
  const plain = reload(genesis, recs, false);
  sameState(plain.k, k, 'el libro entero');
  assert.equal(plain.replayed, 0, 'un libro entero se vuelve a ejecutar de principio a fin');
  const all = carriers(recs);
  for (const { block } of recs) assert.equal(blockHash(block), block.hash);
  const subsets = [all, ...Array.from({ length: Math.min(all.length, 3) }, () => [R.pick(all)]), ...Array.from({ length: 4 }, () => all.filter(() => R.chance(0.5))),
    all.filter(({ tx }) => tx.method === 'propose'), all.filter(({ tx }) => tx.method === 'deploy')];
  let most = 0;
  for (const [n, which] of subsets.entries()) for (const received of n === 0 ? [false, true] : [n % 2 === 1]) {
    const cut = strip(recs, which);
    for (const [i, { block }] of cut.entries()) assert.equal(blockHash(block), recs[i].block.hash, 'quitar un zip dejando su huella no cambia la huella del bloque');
    const again = reload(genesis, cut, received);
    sameState(again.k, k, `sin ${which.length} de sus ${all.length} zips${received ? ', recibido de otro nodo' : ''}`);
    most = Math.max(most, again.replayed);
  }
  return { zips: all.length, subsets: subsets.length, most };
}

// ── Nodos de verdad ──
const nodes = {};
const make = (name, i, seed) => (nodes[name] = { name, dir: path.join(TMP, `${seed}-${name}`), port: PORT + i, url: `http://localhost:${PORT + i}`, log: '', proc: null });
const cli = (n, ...args) => execFileSync('node', [BIN, '--dir', n.dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const api = async (n, p) => (await fetch(`${n.url}/_/api/${p}`)).json();
async function until(fn, what, ms = 90_000) {
  const end = Date.now() + ms;
  let last;
  while (Date.now() < end) { try { const v = await fn(); if (v) return v; } catch (e) { last = e; } await sleep(150); }
  throw new Error(`tiempo agotado esperando: ${what}${last ? ` (${last.message})` : ''}`);
}
async function start(n) {
  n.proc = spawn('node', [BIN, 'start', '--dir', n.dir], { stdio: ['ignore', 'pipe', 'pipe'] });
  n.proc.stdout.on('data', (c) => { n.log += c; });
  n.proc.stderr.on('data', (c) => { n.log += c; });
  const proc = n.proc;
  await until(async () => { if (proc.exitCode !== null) throw new Error(`${n.name} no arranca:\n${n.log.split('\n').slice(-6).join('\n')}`); return (await api(n, 'status')).chain; }, `arranque de ${n.name}`);
}
async function stop(n) {
  if (!n.proc) return;
  if (n.proc.exitCode === null) { const gone = new Promise((r) => n.proc.once('exit', r)); n.proc.kill(); await gone; } // solo el proceso que lanzó esta prueba
  n.proc = null;
}
const bookFile = (n) => path.join(n.dir, 'blocks.jsonl');
const bookOf = (n) => fs.readFileSync(bookFile(n), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const zipsOnDisk = (n) => fs.readdirSync(path.join(n.dir, 'blobs')).filter((f) => f.endsWith('.zip')).map((f) => f.slice(0, -4));
const declared = (tx) => (tx.service === 'root' && tx.method === 'deploy' ? tx.args?.codeHash : tx.service === 'root' && tx.method === 'propose' && tx.args?.kind === 'upgrade' ? tx.args?.data?.codeHash : null);

// Lo que tiene que cumplir el libro de un nodo que ha llegado al final.
function checkNodeBook(n, book) {
  const { genesis, k, live, note } = book;
  const text = fs.readFileSync(bookFile(n), 'utf8');
  const recs = bookOf(n);
  assert.equal(recs.length, book.N, `${n.name}: tiene todos los bloques`);
  // 1) Vale tal cual, recibido por otro: en el núcleo da el estado de la red, sin ningún dato a medio borrar.
  for (const received of [false, true]) { const again = reload(genesis, recs, received); sameState(again.k, k, `el libro de ${n.name}${received ? ', recibido de otro nodo' : ''}`); assert.equal(again.k.tombs(), 0); }
  // 1b) De quién es una operación borrada no lo elige quien sirve la copia (ronda 31). Se le cambia cada campo, uno
  //     a uno, y el libro deja de valer: desde la versión 7 lo dice el recibo firmado; antes, remitente y número
  //     tienen que cuadrar con el acta, y los demás solo pueden tener su forma exacta.
  const other = 'w' + sha256('otra wallet').slice(0, 64);
  const tamper = (i, j, change) => recs.map((rec, x) => (x === i ? { ...rec, block: { ...rec.block, txs: rec.block.txs.map((tx, y) => (y === j ? { ...tx, ...change } : tx)) } } : rec));
  const refused = (book2) => { try { reload(genesis, book2, true); return null; } catch (e) { return e.message; } };
  let relabeled = 0, signedOnes = 0;
  recs.forEach(({ block, fx }, i) => block.txs.forEach((tx, j) => {
    if (!tx.erased || relabeled >= 6) return;
    relabeled += 1;
    const signed = fx.receipts[j].op !== undefined;
    if (signed) signedOnes += 1;
    for (const [what, change] of [['otro remitente', { from: other }], ['otro número', { nonce: tx.nonce + 1 }], ['un método de 2 MB', { method: 'm'.repeat(2_000_000) }], ['un campo de más', { args: {} }],
      ...(signed ? [['otro método', { method: tx.method + 'x' }], ['otro servicio', { service: 's' + '0'.repeat(24) }], ['otro pago', { value: (tx.value ?? 0) + 1 }]] : [])]) {
      const why = refused(tamper(i, j, change));
      assert.ok(why, `${n.name}, bloque ${block.height}: una operación borrada con ${what} no se da por buena`);
    }
    assert.equal(blockHash({ ...block, txs: block.txs.map((t, y) => (y === j ? { ...t, from: other } : t)) }), block.hash, 'la huella del bloque no ve ese cambio: por eso hay que rechazarlo por otro lado');
  }));
  // 2) Nada de lo borrado por orden sigue en él.
  for (const secret of note.erased) assert.ok(!text.includes(secret), `${n.name} sigue guardando un dato borrado por orden (${secret.slice(0, 24)})`);
  // 3) Los zips: están todos los que hacen falta, y ninguno más.
  const disk = new Set(zipsOnDisk(n));
  const inBook = new Set();
  for (const { block, fx } of recs) block.txs.forEach((tx, j) => {
    if (typeof tx.blob !== 'string') return;
    const h = declared(tx);
    if (!fx.receipts[j].ok) assert.fail(`${n.name}: el bloque ${block.height} conserva el zip de una operación que falló`);
    if (h === null) return; // un zip en una operación cualquiera (antes de la versión 3): no es de ninguna versión, no se toca
    assert.ok(live.has(h), `${n.name}: el bloque ${block.height} conserva un zip que ya no hace falta (${h.slice(0, 12)})`);
    inBook.add(h);
  });
  for (const h of live) {
    assert.ok(disk.has(h), `${n.name}: falta en disco un zip que hace falta (${h.slice(0, 12)})`);
    if (h !== ROOTS[0].hash) assert.ok(inBook.has(h), `${n.name}: falta en el libro un zip que hace falta (${h.slice(0, 12)})`);
  }
  for (const h of disk) assert.ok(live.has(h) || h === ROOTS[0].hash, `${n.name}: guarda en disco un zip que ya no hace falta (${h.slice(0, 12)})`);
  assert.ok(!/NODO DETENIDO|NO se ha podido limpiar|no se retira nada del bloque/.test(n.log), `${n.name} avisó de un problema:\n${n.log.split('\n').filter((l) => /NODO DETENIDO|NO se ha podido|no se retira/.test(l)).join('\n')}`);
  return { relabeled, signedOnes, holes: recs.filter(({ block, fx }) => block.txs.some((tx) => tx.erased || tx.blobHash) || fx.writes.some(([, v]) => v && typeof v === 'object')).length };
}

async function checkNodes(book, R) {
  const { seed, genesis, recs, resultsAt, N } = book;
  const A = make('a', 1, seed), B = make('b', 2, seed), C = make('c', 3, seed);
  const lines = recs.map(({ block, commit, fx }) => writeLine(block, commit, fx));
  const at = async (n, height, what) => {
    const s = await until(async () => { const x = await api(n, 'status'); return x.height === height && x; }, `${n.name} llega al bloque ${height} (${what})`);
    assert.equal(s.results, resultsAt[height], `${n.name}, bloque ${height} (${what}): su estado no es el de la red`);
    assert.equal(s.head, recs[height - 1].block.hash);
  };
  // A no valida ni tiene pares: solo carga el libro que se le va dejando, como un nodo que estuvo apagado.
  cli(A, 'init', '--port', String(A.port));
  fs.writeFileSync(path.join(A.dir, 'genesis.json'), JSON.stringify(genesis));
  fs.writeFileSync(path.join(A.dir, 'config.json'), JSON.stringify({ ...JSON.parse(fs.readFileSync(path.join(A.dir, 'config.json'), 'utf8')), autoUpdate: false }));
  const cuts = [...new Set([3 + R.int(N / 3), Math.floor(N / 3) + R.int(N / 3), Math.floor((2 * N) / 3) + R.int(N / 3 - 2), N - 1, N])].filter((c) => c <= N).sort((a, b) => a - b);
  let have = 0;
  for (const [i, cut] of cuts.entries()) {
    await stop(A);
    fs.appendFileSync(bookFile(A), lines.slice(have, cut).join('\n') + '\n');
    have = cut;
    await start(A);
    await at(A, cut, 'al cargar');
    if (i === 0) { cli(B, 'join', A.url, '--port', String(B.port)); fs.writeFileSync(path.join(B.dir, 'config.json'), JSON.stringify({ ...JSON.parse(fs.readFileSync(path.join(B.dir, 'config.json'), 'utf8')), autoUpdate: false })); await start(B); }
    await at(B, cut, 'siguiendo a A'); // B sigue en marcha: lo que le llega después lo limpia y lo poda en vivo
    if (i === 1) { await stop(B); await start(B); await at(B, cut, 'al volver a arrancar a mitad'); }
  }
  // Un tercero se une al final, a partir del que sincronizó (no del que tenía el libro).
  cli(C, 'join', B.url, '--port', String(C.port));
  await start(C);
  await at(C, N, 'sincronizando de B');
  // Los tres vuelven a arrancar dos veces con lo que les ha quedado.
  for (const vez of ['primera', 'segunda']) for (const n of [A, B, C]) { await stop(n); n.log = ''; await start(n); await at(n, N, `${vez} vez que vuelve a arrancar`); if (vez === 'segunda') assert.ok(!/retirados los zips|bloque\(s\) limpiados|reescritos/.test(n.log), `${n.name}: al segundo arranque ya no queda nada que quitar`); }
  for (const n of [A, B, C]) await stop(n);
  // Ataque (ronda 32): una copia con un zip quitado ANTES de que la red llegue a la versión en que se poda. Ningún
  // nodo honrado la produce; quien la aceptara se quedaría con un libro que el programa anterior no sabe leer.
  let early = 0;
  {
    const first7 = recs.findIndex(({ fx }) => fx.receipts.some((r) => r.op !== undefined)); // el primer bloque de la 7 con operaciones
    const upTo = first7 < 0 ? recs.length : first7 - 1;
    const victim = carriers(recs.slice(0, Math.max(0, upTo - 1))).find(({ i, j }) => !recs[i].fx.receipts[j].ok) ?? carriers(recs.slice(0, Math.max(0, upTo - 1))).find(({ tx }) => !book.live.has(declared(tx)) && declared(tx));
    if (book.start < K.PROTOCOL && victim && upTo > victim.i + 1) {
      const evil = { name: 'adelantada', dir: path.join(TMP, `${seed}-adelantada`), log: '' };
      fs.cpSync(A.dir, evil.dir, { recursive: true });
      const cut = strip(recs.slice(0, upTo), [victim]);
      fs.writeFileSync(bookFile(evil), cut.map((r) => writeLine(r.block, r.commit, r.fx)).join('\n') + '\n');
      let out = '';
      try { out = execFileSync('node', [BIN, 'start', '--dir', evil.dir], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 60_000 }); } catch (e) { out = String(e.stdout) + String(e.stderr); }
      // (Si ese zip aún hacía falta en ese punto, se rechaza por eso; si ya no, o era de una operación fallida, por la versión.)
      assert.match(out, /aún no ha llegado a la versión en que se poda|sigue haciendo falta/, `una copia podada antes de la versión 7 (zip del bloque ${victim.i + 1} quitado, libro hasta el ${upTo}) no se da por buena`);
      if (/aún no ha llegado a la versión en que se poda/.test(out)) early = 1;
      if (!KEEP) fs.rmSync(evil.dir, { recursive: true, force: true });
    }
  }
  const checked = [A, B, C].map((n) => checkNodeBook(n, book));
  const holes = checked.map((c) => c.holes);
  // Ataque: a la copia de A se le quita un dato escrito DESPUÉS de la orden que borró ese mismo dato (y que más tarde
  // se volvió a escribir, así que al final no queda nada a medio borrar). Una orden no ampara lo posterior a ella.
  let attacked = 0;
  {
    const flag = new Map(); // dato o almacén → hora de su orden
    for (const [key, raw] of book.k.kv) { const m = /^root\/erased:(record|store):(d[0-9a-f]{24})(?::(.*))?$/s.exec(key); if (m) flag.set(m[1] === 'store' ? m[2] + '/' : `${m[2]}/${m[3]}`, JSON.parse(raw).time); }
    const timeOf = (key) => Math.max(flag.get(key) ?? -1, flag.get(key.slice(0, key.indexOf('/') + 1)) ?? -1);
    const mine = bookOf(A);
    const at = mine.findIndex(({ block, fx }, i) => fx.writes.some(([key, v]) => typeof v === 'string' && !key.startsWith('root/') && !key.startsWith('k/') && timeOf(key) >= 0 && block.time >= timeOf(key) && mine.slice(i + 1).some((later) => later.fx.writes.some(([k2, v2]) => k2 === key && typeof v2 === 'string'))));
    if (at >= 0) {
      const evil = { name: 'recortada', dir: path.join(TMP, `${seed}-recortada`), port: A.port, url: A.url, log: '', proc: null };
      fs.cpSync(A.dir, evil.dir, { recursive: true });
      const rec = mine[at];
      const i = rec.fx.writes.findIndex(([key, v]) => typeof v === 'string' && !key.startsWith('root/') && !key.startsWith('k/') && timeOf(key) >= 0 && rec.block.time >= timeOf(key) && mine.slice(at + 1).some((later) => later.fx.writes.some(([k2, v2]) => k2 === key && typeof v2 === 'string')));
      rec.fx.writes[i] = [rec.fx.writes[i][0], { h: sha256(rec.fx.writes[i][1]) }];
      fs.writeFileSync(bookFile(evil), mine.map((r, j) => writeLine(r.block, r.commit, j === at ? rec.fx : r.fx)).join('\n') + '\n');
      let out = '';
      try { out = execFileSync('node', [BIN, 'start', '--dir', evil.dir], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 60_000 }); } catch (e) { out = String(e.stdout) + String(e.stderr); }
      assert.match(out, /sin una orden de borrado posterior/, `una copia sin un dato escrito después de su orden de borrado (bloque ${rec.block.height}) no se da por buena`);
      attacked = 1;
      if (!KEEP) fs.rmSync(evil.dir, { recursive: true, force: true });
    }
  }
  if (!KEEP) for (const n of [A, B, C]) fs.rmSync(n.dir, { recursive: true, force: true });
  return { cuts, holes, attacked, early, relabeled: checked[0].relabeled, signedOnes: checked[0].signedOnes };
}

// ── La batería ──
let failed = false;
const total = {}, totals = { erased: 0, sameBlock: 0, eraseOrders: 0, byVote: 0, claims: 0, payThenSpend: 0, oldBlob: 0, extraField: 0, multi: 0, halts: 0, blocks: 0, replayed: 0, attacked: 0, early: 0, relabeled: 0, signedOnes: 0 };
try {
  console.log(`\n▸ Aplicar por acta, borrado y poda: ${SEEDS.length} libro(s) generados al azar`);
  for (const seed of SEEDS) {
    let book;
    try {
      book = makeBook(seed);
      const R = rng(seed + 1000);
      const kern = checkKernel(book, R);
      const { note } = book;
      for (const [name, [good, bad]] of Object.entries(book.seen)) { (total[name] ??= [0, 0])[0] += good; total[name][1] += bad; }
      for (const key of Object.keys(totals)) if (key in note) totals[key] += typeof note[key] === 'number' ? note[key] : note[key].size;
      totals.blocks += book.N; totals.replayed += kern.most;
      let line = `libro ${seed}: nace en la versión ${book.start}, ${book.N} bloques, ${book.recs.reduce((a, r) => a + r.block.txs.length, 0)} operaciones, ${kern.zips} zips, ${note.eraseOrders} borrados ordenados · sin zips, hasta ${kern.most} bloques por acta`;
      if (!ONLY_KERNEL) { const net = await checkNodes(book, R); line += ` · 3 nodos, cortes en ${net.cuts.join(', ')}; bloques con huecos: ${net.holes.join('/')}${net.attacked ? ' · rechazada la copia sin un dato posterior a su orden' : ''}`; totals.attacked += net.attacked; totals.early += net.early; totals.relabeled += net.relabeled; totals.signedOnes += net.signedOnes; }
      ok(line);
    } catch (e) {
      // El libro que falla se guarda entero, para poder repetirlo: las wallets son nuevas en cada ejecución.
      if (book) { const dump = path.join(os.tmpdir(), `webchain-acta-fallo-${seed}-${Date.now()}.json`); fs.writeFileSync(dump, JSON.stringify({ genesis: book.genesis, recs: book.recs })); console.error(`  (libro guardado en ${dump})`); }
      throw Object.assign(e, { message: `libro ${seed}: ${e.message}` });
    }
  }
  // La batería prueba lo que dice: si un cambio en el generador deja de producir algo, se nota aquí.
  const never = (list) => list.filter((name) => !(total[name]?.[0] > 0));
  const ROOT_OPS = ['transfer', 'stake', 'unstake', 'restake', 'claim', 'withdraw', 'grant', 'grant_accept', 'grant_decline', 'grant_cancel', 'stake_locked', 'name_rent', 'name_point', 'name_auto', 'domain_rent', 'domain_point', 'domain_auto', 'domain_check', 'domain_attest',
    'statement', 'store_create', 'handout_fund', 'handout_claim', 'deploy', 'release', 'vote', 'close', 'report', 'propose:params', 'propose:token', 'propose:hide', 'propose:publisher', 'propose:upgrade', 'propose:erase', 'propose:halt'];
  const APP_OPS = ['app:put', 'app:del', 'app:peek', 'app:derive', 'app:tip', 'app:payout', 'app:net'];
  console.log(`\n  ${totals.blocks} bloques · ${Object.values(total).reduce((a, [g, b]) => a + g + b, 0)} operaciones (${Object.values(total).reduce((a, [, b]) => a + b, 0)} fallidas) · ${totals.multi} bloques con varias · ${totals.eraseOrders} órdenes de borrado (${totals.byVote} aprobadas por un voto) · ${totals.erased} datos que tenían que desaparecer`);
  console.log(`  ${totals.claims} entregas de tokens · ${totals.payThenSpend} «una app paga y el que cobra opera en el mismo bloque» · antes de la versión 3: ${totals.extraField} operaciones con un campo de más, ${totals.oldBlob} con un zip que no era suyo · ${totals.halts} rechazadas por parada`);
  if (process.env.ACTA_DETALLE) console.log('  ' + Object.entries(total).sort().map(([n, [g, b]]) => `${n} ${g}/${b}`).join(' · '));
  // Lo que cada libro lleva sí o sí (va forzado en el generador), con cualquier número de libros…
  const CORE = ['transfer', 'stake', 'restake', 'grant', 'grant_cancel', 'domain_rent', 'domain_point', 'domain_auto', 'name_rent', 'name_point', 'name_auto', 'deploy', 'handout_fund', 'handout_claim', 'propose:upgrade', 'propose:erase', 'app:put', 'app:tip', 'app:payout'];
  assert.deepEqual(never(CORE), [], 'operaciones forzadas que no han salido bien ni una vez');
  for (const key of ['erased', 'sameBlock', 'eraseOrders', 'claims', 'payThenSpend', 'multi']) assert.ok(totals[key] > 0, `la batería no ha producido ni un caso de «${key}»`);
  if (!ONLY_KERNEL) assert.ok(totals.attacked > 0, 'ni un libro ha permitido probar la copia sin un dato posterior a su orden');
  if (!ONLY_KERNEL) assert.ok(totals.early > 0, 'ni un libro ha permitido probar la copia podada antes de la versión 7');
  if (!ONLY_KERNEL) assert.ok(totals.relabeled > 0 && totals.signedOnes > 0, 'ni una operación borrada a la que cambiarle el remitente (con recibo firmado y sin él)');
  // …y lo que depende del azar, que con una docena de libros tiene que haber salido todo.
  if (SEEDS.length >= 12) {
    assert.deepEqual(never([...ROOT_OPS, ...APP_OPS]), [], 'operaciones que no han salido bien ni una vez en toda la batería');
    for (const key of ['byVote', 'oldBlob', 'extraField']) assert.ok(totals[key] > 0, `la batería no ha producido ni un caso de «${key}»`);
    assert.ok(total['app:boom']?.[1] > 0 && total.deploy[1] > 0, 'y operaciones fallidas, de app y con zip');
  }
} catch (e) {
  failed = true;
  console.error('\n✗ ' + (e.stack ?? e));
  for (const n of Object.values(nodes)) if (n.log) console.error(`\n── ${n.name} ──\n${n.log.split('\n').slice(-15).join('\n')}`);
} finally {
  for (const n of Object.values(nodes)) await stop(n);
  if (!KEEP) fs.rmSync(TMP, { recursive: true, force: true }); else console.log(`(directorios en ${TMP})`);
}
console.log(failed ? '\nHAY FALLOS' : '\nTODO CORRECTO');
process.exit(failed ? 1 : 0);

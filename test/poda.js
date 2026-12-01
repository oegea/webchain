// Poda de versiones superadas (docs/adr/0055), en una red real.
//
// Del libro se quitan los zips de las versiones que ya no hacen falta: de cada servicio (una app, las reglas y web
// de la red) se conservan los de sus dos últimas versiones. Aquí se comprueba entero, con nodos de verdad:
//   · qué se conserva y qué no, en memoria, en la carpeta de zips y en el fichero del libro;
//   · que el nodo que poda vuelve a arrancar con su libro podado y llega al mismo estado;
//   · que un nodo nuevo se sincroniza desde esa copia podada y llega al mismo estado;
//   · y, escrito como ataque, que una copia a la que le falta un zip que SÍ hace falta no se da por buena.
//
//   node test/poda.js        (puertos PODA_PORT+1 y +2; por defecto 9721 y 9722)
process.env.WEBCHAIN_PASSWORD = 'contraseña-de-prueba';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { K } from '../src/params.js';
import { Versions, Zips, declaredZip } from '../src/versions.js';
import { writeLine } from '../src/wire.js';
import { sha256 } from '../src/crypto.js';

const REPO = fileURLToPath(new URL('..', import.meta.url));
const BIN = path.join(REPO, 'bin', 'webchain.js');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'webchain-poda-'));
const PORT = Number(process.env.PODA_PORT ?? 9720);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const step = (s) => console.log(`\n▸ ${s}`);
const ok = (s) => console.log(`  ✓ ${s}`);

// ── La decisión, sola: qué huellas hacen falta según lo que escribe el root ──
step('Qué zips hacen falta (src/versions.js)');
{
  const h = (n) => String(n).repeat(64).slice(0, 64);
  const svc = (id, version, codeHash, more = {}) => [`root/svc:${id}`, JSON.stringify({ owner: 'w', codeHash, version, ...more })];
  const prop = (id, status, codeHash, kind = 'upgrade') => [`root/prop:${id}`, JSON.stringify({ id, kind, status, data: { codeHash, size: 1 } })];
  const v = new Versions(h(0));
  assert.ok(v.live(h(0)), 'el zip del génesis hace falta mientras sea una de las dos últimas versiones del root');
  assert.deepEqual(v.note([svc('sa', 1, h(1))]), []);
  assert.deepEqual(v.note([svc('sa', 2, h(2))]), [], 'con dos versiones se conservan las dos');
  assert.deepEqual(v.note([svc('sa', 2, h(2), { owner: 'otro' })]), [], 'cambiar la ficha sin cambiar de versión no mueve nada');
  assert.deepEqual(v.note([svc('sa', 3, h(3))]), [h(1)], 'la tercera versión deja de hacer falta la primera');
  assert.ok(v.live(h(2)) && v.live(h(3)) && !v.live(h(1)));
  // El mismo zip en dos apps: mientras una lo use, hace falta.
  assert.deepEqual(v.note([svc('sb', 1, h(2))]), []);
  assert.deepEqual(v.note([svc('sa', 4, h(4))]), [], 'la versión 2 de sa sale, pero su zip es el vigente de sb');
  assert.deepEqual(v.note([svc('sb', 2, h(5)), svc('sb', 3, h(6))]), [h(2)]);
  // Propuestas de versión del root: abierta, hace falta; rechazada o caducada, no; aprobada, pasa a ser versión.
  assert.deepEqual(v.note([prop(1, 'open', h(7))]), []);
  assert.ok(v.live(h(7)), 'el zip de una propuesta abierta hace falta: si se aprueba, será las reglas');
  assert.deepEqual(v.note([prop(1, 'rejected', h(7))]), [h(7)]);
  assert.deepEqual(v.note([prop(2, 'open', h(8))]), []);
  assert.deepEqual(v.note([prop(2, 'passed', h(8)), svc('root', 2, h(8))]), [], 'aprobada: en el mismo bloque sale de las abiertas y entra como versión');
  assert.ok(v.live(h(8)) && v.live(h(0)));
  assert.deepEqual(v.note([prop(3, 'open', h(9)), prop(4, 'open', h(9))]), []);
  assert.deepEqual(v.note([prop(3, 'expired', h(9))]), [], 'dos propuestas con el mismo zip: mientras una siga abierta, hace falta');
  assert.deepEqual(v.note([prop(4, 'passed', h(9)), svc('root', 3, h(9))]), [h(0)], 'con la versión 3 del root deja de hacer falta la del génesis');
  assert.deepEqual(v.note([prop(5, 'open', h(1), 'params')]), [], 'una propuesta que no es de versión no trae zip');
  // Una app borrada por orden, o sin ficha: nada suyo hace falta.
  assert.deepEqual(v.note([svc('sa', 4, h(4), { erased: true })]).sort(), [h(3), h(4)].sort());
  assert.deepEqual(v.note([['root/svc:sb', null]]).sort(), [h(5), h(6)].sort());
  assert.deepEqual(v.note([['sa/root/svc:x', '{}'], ['dabc/svc:sa', 'x'], ['root/other', '{'], ['root/svcx', 'x']]), [], 'solo cuentan las fichas del root');
  // Una ficha que no se entiende no mueve nada (y no lanza: esto se llama al confirmar cada bloque).
  for (const raro of [JSON.stringify({ version: 'uno', codeHash: h(1) }), '{', '7', 'null', JSON.stringify({ version: 2, codeHash: 'x' })]) assert.deepEqual(v.note([['root/svc:sc', raro], ['root/prop:9', raro], ['root/release', raro.replace(h(1), 'x')]]), []);
  assert.ok(!v.live(h(1)));
  // La versión publicada del programa del nodo: su zip hace falta aunque la app que lo trae siga publicando versiones.
  {
    const w = new Versions(h(0));
    w.note([svc('sp', 1, h(1)), ['root/release', JSON.stringify({ codeHash: h(1), version: '0.1.1' })]]);
    assert.deepEqual(w.note([svc('sp', 2, h(2))]), []); assert.deepEqual(w.note([svc('sp', 3, h(3))]), [], 'la versión 1 sale de la app, pero es la publicada');
    assert.ok(w.live(h(1)));
    assert.deepEqual(w.note([['root/release', JSON.stringify({ codeHash: h(3), version: '0.1.3' })]]), [h(1)]);
    // Una huella que deja de hacer falta y vuelve a hacerla: cuenta lo que hay en cada momento.
    assert.deepEqual(w.note([svc('sq', 1, h(1))]), []); assert.ok(w.live(h(1)));
    assert.deepEqual(w.note([['root/svc:sq', null]]), [h(1)]); assert.ok(!w.live(h(1)));
  }
  assert.equal(declaredZip({ service: 'root', method: 'deploy', args: { codeHash: h(1) } }), h(1));
  assert.equal(declaredZip({ service: 'root', method: 'propose', args: { kind: 'upgrade', data: { codeHash: h(2) } } }), h(2));
  for (const tx of [{ service: 'sabc', method: 'deploy', args: { codeHash: h(1) } }, { service: 'root', method: 'transfer', args: { codeHash: h(1) } }, { service: 'root', method: 'deploy', args: { codeHash: 'x' } },
    { service: 'root', method: 'propose', args: { kind: 'params', data: { codeHash: h(1) } } }, { service: 'root', method: 'deploy' }, null]) assert.equal(declaredZip(tx), null);
  ok('se conservan las dos últimas versiones de cada servicio y las propuestas abiertas; lo borrado, lo rechazado y lo superado, no');

  // La cuenta de un libro (Zips): un hueco vale si su huella deja de hacer falta en su bloque o DESPUÉS; nunca por
  // algo anterior, ni por lo que pase con otra huella. Y la copia sale idéntica de alimentarla de una vez o a trozos.
  const dep = (id, version, codeHash, hole) => ({ tx: { service: 'root', method: 'deploy', args: { codeHash }, ...(hole ? { blobHash: h(9) } : { blob: 'AAAA' }) }, r: { ok: true, result: { service: id, version } }, w: svc(id, version, codeHash) });
  const blk = (height, ...ops) => [{ height, txs: ops.map((o) => o.tx) }, { writes: ops.map((o) => o.w).filter(Boolean), receipts: ops.map((o) => o.r) }];
  const never = () => false;
  const run = (...blocks) => { const z = new Zips(h(0)); for (const b of blocks) z.feed(...b); return z; };
  assert.equal(run(blk(1, dep('sa', 1, h(1), true))).verdict(never)?.slice(0, 9), 'bloque 1:', 'falta el zip de la única versión');
  assert.equal(run(blk(1, dep('sa', 1, h(1), true)), blk(2, dep('sa', 2, h(2)))).verdict(never)?.slice(0, 9), 'bloque 1:', 'con dos versiones, la primera aún hace falta');
  assert.equal(run(blk(1, dep('sa', 1, h(1), true)), blk(2, dep('sa', 2, h(2))), blk(3, dep('sa', 3, h(3)))).verdict(never), null, 'con tres, el hueco de la primera vale');
  // La huella vuelve a hacer falta: el hueco antiguo sigue valiendo (ronda 25), el del portador nuevo no.
  const life2 = [blk(1, dep('sa', 1, h(1), true)), blk(2, dep('sa', 2, h(2))), blk(3, dep('sa', 3, h(3)))];
  assert.equal(run(...life2, blk(4, dep('sb', 1, h(1)))).verdict(never), null);
  assert.equal(run(...life2, blk(4, dep('sb', 1, h(1), true))).verdict(never)?.slice(0, 9), 'bloque 4:', 'la muerte de la primera vida no justifica el hueco de la segunda');
  assert.equal(run(...life2, blk(4, dep('sb', 1, h(1), true)), blk(5, dep('sb', 2, h(5))), blk(6, dep('sb', 3, h(6)))).verdict(never), null);
  // La versión publicada del programa hace falta aunque su ficha vaya sola en un bloque (ronda 26).
  const rel = (height, codeHash) => [{ height, txs: [{ service: 'root', method: 'release', args: {} }] }, { writes: [['root/release', JSON.stringify({ codeHash })]], receipts: [{ ok: true }] }];
  const prog = (hole) => [blk(1, dep('sp', 1, h(1), hole)), rel(2, h(1)), blk(3, dep('sp', 2, h(2))), blk(4, dep('sp', 3, h(3)))];
  assert.equal(run(...prog(true)).verdict(never)?.slice(0, 9), 'bloque 1:', 'sin el zip de la versión publicada, la copia no vale');
  assert.equal(run(...prog(true), rel(5, h(3))).verdict(never), null, 'publicada otra, la anterior deja de hacer falta');
  // Una orden de borrado de la app también justifica; una operación fallida no necesita justificarse.
  assert.equal(run(blk(1, dep('sa', 1, h(1), true))).verdict((id) => id === 'sa'), null);
  const failed = dep('sa', 1, h(1), true); failed.r = { ok: false }; failed.w = null;
  assert.equal(run(blk(1, failed)).verdict(never), null);
  const odd = { tx: { service: 'root', method: 'transfer', args: {}, blobHash: h(9) }, r: { ok: true }, w: null };
  assert.match(run(blk(1, odd)).verdict(never), /no es de ninguna versión/);
  // Clonar a mitad y seguir da lo mismo que alimentarlo todo seguido (así se comprueba un tramo sincronizado).
  { const all = [...life2, blk(4, dep('sb', 1, h(1), true))]; const a = run(...all), b = run(...all.slice(0, 2)).clone(); for (const x of all.slice(2)) b.feed(...x);
    assert.equal(a.verdict(never), b.verdict(never)); assert.deepEqual([...a.versions.refs], [...b.versions.refs]); }
  ok('un hueco vale si su huella deja de hacer falta en su bloque o después; no por algo anterior ni por otra huella');

  // Rondas 32 y 33. Un hueco que solo explica la poda vale únicamente en un libro que ya está en la versión en que se
  // poda, con otro bloque encima. Y «desde cuándo se poda» es el primer bloque de esa versión, para siempre: una
  // versión posterior no lo mueve (el registro `root/protocol` sí cambia, y dice otra cosa).
  {
    const proto = (height, version) => [{ height, txs: [] }, { writes: [['root/protocol', JSON.stringify({ version, since: height })]], receipts: [] }];
    const failedHole = { tx: { service: 'root', method: 'deploy', args: { codeHash: h(1) }, blobHash: h(9) }, r: { ok: false }, w: null };
    const z = run(blk(1, failedHole), blk(2, dep('sa', 1, h(2), true)), blk(3, dep('sa', 2, h(3))), blk(4, dep('sa', 3, h(4))));
    assert.equal(z.since, null); assert.equal(z.prunes(4), false);
    assert.match(z.verdict(never, z.prunes(4)), /bloque 1: .*aún no ha llegado a la versión en que se poda/, 'antes de la versión 7, ni el zip de una operación fallida');
    z.feed(...proto(5, 6)); assert.equal(z.since, null, 'la 6 no es la versión en que se poda');
    z.feed(...proto(6, 7));
    assert.deepEqual([z.since, z.prunes(6), z.prunes(7), z.prunes(7, 1), z.prunes(8, 1)], [6, false, true, false, true], 'vale con un bloque encima; para quitar, con dos');
    assert.equal(z.verdict(never, z.prunes(7)), null);
    z.feed(...proto(9, 8));
    assert.deepEqual([z.since, z.prunes(9), z.clone().since], [6, true, 6], 'con la versión 8 recién entrada, el libro podado sigue valiendo: la poda empezó en el bloque 6');
    assert.equal(new Zips(h(0), 0).prunes(1), true, 'una red que nace en la 7 poda desde el principio');
    // Un hueco de poda no pasa por uno de borrado: solo lo ampara la orden de borrado de SU app.
    const z2 = run(blk(1, dep('sa', 1, h(1), true)), blk(2, dep('sa', 2, h(2))), blk(3, dep('sa', 3, h(3))));
    assert.match(z2.verdict(never, false), /bloque 1: /); assert.equal(z2.verdict((id) => id === 'sa', false), null); assert.match(z2.verdict((id) => id === 'otra', false), /bloque 1: /);
    ok('un hueco de poda solo vale en un libro que ya está en la versión 7 con otro bloque encima; y desde cuándo se poda no lo mueve una versión posterior');
  }

  // Ronda 28. Limpiar una operación (borrado ordenado) no puede cambiar la huella de su bloque, traiga o no un zip.
  {
    const { blockHash, redactTx } = await import('../src/kernel.js');
    const base = { chain: 'c', height: 2, prev: h(1), time: 5, proposer: 'w' + h(2), lastCommit: null, results: h(3) };
    for (const tx of [{ from: 'w' + h(4), service: 'sabc', method: 'put', args: { x: 1 }, nonce: 1, sig: 'ff', blob: 'QUJD' }, { from: 'w' + h(4), service: 'sabc', method: 'put', args: { x: 1 }, nonce: 1, sig: 'ff' },
      { from: 'w' + h(4), service: 'sabc', method: 'put', args: {}, nonce: 1, sig: 'ff', blobHash: h(5) }, { from: 'w' + h(4), service: 'sabc', method: 'put', args: {}, nonce: 1, sig: 'ff', blob: '' }]) {
      const before = blockHash({ ...base, txs: [tx] }), clean = redactTx(tx);
      assert.equal(blockHash({ ...base, txs: [clean] }), before, 'la huella del bloque no cambia al limpiar la operación');
      assert.equal(clean.blob, undefined); assert.equal(blockHash({ ...base, txs: [redactTx(clean)] }), before);
    }
    // Y una operación borrada con la huella de su zip no cuenta como hueco de la poda: la justifica su orden de borrado.
    const z = new Zips(h(0));
    z.feed({ height: 1, txs: [{ from: 'w', service: 'sabc', method: 'put', nonce: 1, hash: h(6), erased: true, blobHash: h(5) }] }, { writes: [], receipts: [{ ok: true, erased: true }] });
    assert.equal(z.verdict(() => false), null);
    ok('limpiar una operación conserva la huella de su bloque, también si traía un zip');
  }

  // Ronda 29. Un bloque recibido que se aplica por su acta tiene que traer exactamente los campos que el nodo
  // escribiría: ni uno más en el bloque, en una operación, en el acta o en un recibo.
  {
    const { strangeForm, redactTx, redactReceipt } = await import('../src/kernel.js');
    const tx = { service: 'root', method: 'deploy', args: { codeHash: h(1), size: 3 }, from: 'w' + h(4), nonce: 1, sig: 'ff', blobHash: h(5) };
    const app = { service: 'sabc', method: 'put', args: { x: 1 }, from: 'w' + h(4), nonce: 2, sig: 'ff', value: 5 };
    const r1 = { tx: h(6), ok: true, result: { service: 'sabc', version: 1 }, events: [], gas: 1, fee: 2, burned: 1, tip: 1, w: [] };
    const r2 = { tx: h(7), ok: false, error: 'x', detail: { a: 1 }, gas: 1, fee: 2, burned: 1, tip: 1, w: [] };
    const blk = (txs, more = {}) => ({ chain: 'c', height: 2, prev: h(1), time: 5, proposer: 'w' + h(2), lastCommit: null, txs, results: h(3), hash: h(8), ...more });
    const acta = (receipts, more = {}) => ({ writes: [], receipts, rewards: [], events: [], ...more });
    assert.equal(strangeForm(blk([tx, app]), acta([r1, r2])), null, 'la forma que escribe el propio nodo');
    assert.equal(strangeForm(blk([redactTx(app), redactTx({ ...app, blob: 'QUJD' })]), acta([redactReceipt(r1), redactReceipt(r2)])), null, 'y la de lo borrado por orden');
    assert.equal(strangeForm(blk([tx]), null), null, 'sin acta lo dice quien la aplica, no esto');
    for (const [what, b, a2] of [
      ['campo en el bloque', blk([tx], { zz: 1 }), acta([r1])], ['campo en una operación', blk([{ ...tx, zz: 1 }]), acta([r1])], ['`hash` en una operación sin borrar', blk([{ ...app, hash: h(9) }]), acta([r2])],
      ['`erased: false`', blk([{ ...app, erased: false }]), acta([r2])], ['`erased: 0`', blk([{ ...app, erased: 0 }]), acta([r2])], ['datos en una operación borrada', blk([{ ...redactTx(app), args: { x: 'reinsertado' } }]), acta([redactReceipt(r1)])],
      ['firma en una operación borrada', blk([{ ...redactTx(app), sig: 'ff' }]), acta([redactReceipt(r1)])], ['campo en el acta', blk([tx]), acta([r1], { zz: 1 })], ['`moves` en un recibo sin borrar', blk([tx]), acta([{ ...r1, moves: [] }])],
      ['`c` en un recibo sin borrar', blk([tx]), acta([{ ...r1, c: h(9) }])], ['resultado en un recibo borrado', blk([redactTx(app)]), acta([{ ...redactReceipt(r1), result: { v: 'falso' } }])],
      ['error en un recibo borrado', blk([redactTx(app)]), acta([{ ...redactReceipt(r2), error: 'falso' }])], ['campo en un recibo', blk([tx]), acta([{ ...r1, zz: 1 }])], ['`erased: 1` en un recibo', blk([tx]), acta([{ ...r1, erased: 1 }])],
      ['un recibo que no es un objeto', blk([tx]), acta([[]])], ['un recibo sin su contenido con la operación entera', blk([app]), acta([redactReceipt(r2)])],
      ['una operación borrada con su recibo entero', blk([redactTx(app)]), acta([r2])], ['un zip que no es texto', blk([{ ...app, blob: null }]), acta([r2])]]) assert.equal(typeof strangeForm(b, a2), 'string', what + ': se rechaza');
    // Ronda 30: antes de la versión 3 una operación con un campo de más era válida; a esos bloques no se les exige.
    assert.equal(strangeForm(blk([{ ...tx, memo: 'x' }]), acta([r1]), true), null);
    assert.equal(typeof strangeForm(blk([{ ...redactTx(app), args: {} }]), acta([redactReceipt(r1)]), true), 'string', 'una operación borrada, sí');
    ok('un bloque recibido que se aplica por su acta solo puede traer los campos que el nodo escribiría');
  }
}

// ── En una red real ──
const nodes = {};
const make = (name, i) => (nodes[name] = { name, dir: path.join(TMP, name), port: PORT + i, url: `http://localhost:${PORT + i}`, log: '' });
const cli = (n, ...args) => execFileSync('node', [BIN, '--dir', n.dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const tryCli = (n, ...args) => { try { return cli(n, ...args); } catch (e) { return 'ERR ' + e.stdout + e.stderr; } };
const api = async (n, p) => (await fetch(`${n.url}/_/api/${p}`)).json();
async function until(fn, what, ms = 60_000) {
  const end = Date.now() + ms;
  let last;
  while (Date.now() < end) { try { const v = await fn(); if (v) return v; } catch (e) { last = e; } await sleep(200); }
  throw new Error(`tiempo agotado esperando: ${what}${last ? ` (${last.message})` : ''}`);
}
async function start(n) {
  n.log = '';
  n.proc = spawn('node', [BIN, 'start', '--dir', n.dir], { stdio: ['ignore', 'pipe', 'pipe'] });
  n.proc.stdout.on('data', (c) => { n.log += c; });
  n.proc.stderr.on('data', (c) => { n.log += c; });
  await until(async () => (await api(n, 'status')).chain, `arranque de ${n.name}`);
}
async function stop(n) {
  if (!n.proc) return;
  const gone = new Promise((r) => n.proc.once('exit', r));
  n.proc.kill(); // solo el proceso que lanzó esta prueba
  await gone;
  n.proc = null;
}
const book = (n) => fs.readFileSync(path.join(n.dir, 'blocks.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const zipsOnDisk = (n) => fs.readdirSync(path.join(n.dir, 'blobs')).filter((f) => f.endsWith('.zip')).map((f) => f.slice(0, -4)).sort();
// Las operaciones del libro que traen (o traían) un zip: [{ height, hash, ok, has }]
const zipOps = (n) => book(n).flatMap(({ block, fx }) => block.txs.map((tx, i) => ({ tx, r: fx.receipts[i], height: block.height })))
  .filter(({ tx }) => tx.blob !== undefined || tx.blobHash !== undefined).map(({ tx, r, height }) => ({ height, hash: declaredZip(tx), ok: r.ok, has: typeof tx.blob === 'string' }));

let failed = false;
try {
  const A = make('a', 1), B = make('b', 2);
  // Una app con lógica, en cuatro versiones (cada una responde con su número), y cuatro versiones de las reglas y web.
  const appDir = (v) => { const d = path.join(TMP, 'app-v' + v); if (fs.existsSync(d)) return d; fs.mkdirSync(d); fs.writeFileSync(path.join(d, 'index.html'), `<h1>versión ${v}</h1>`);
    fs.writeFileSync(path.join(d, 'logic.js'), `export function put({ x }) { db.set('k', { x, v: ${v} }); return { v: ${v} }; }\n`); return d; };
  const rootDir = (v) => { const d = path.join(TMP, 'root-v' + v); fs.cpSync(path.join(REPO, 'root'), d, { recursive: true }); fs.appendFileSync(path.join(d, 'style.css'), `\n/* prueba de poda: versión ${v} */\n`); return d; };

  step('Una red con una app en cuatro versiones y las reglas en cuatro versiones');
  cli(A, 'init', '--port', String(A.port), '--supply', '1001000000', '--stake', '1000000');
  await start(A);
  cli(A, 'autoupdate', 'off'); // más abajo se publica una «versión del programa» de mentira: que nadie intente instalarla
  const svc = cli(A, 'deploy', appDir(1)).match(/s[0-9a-f]{24}/)[0];
  const use = (x) => cli(A, 'call', svc, 'put', JSON.stringify({ x }));
  const other = cli(A, 'wallet', 'new', 'otra').match(/w[0-9a-f]{64}/)[0];
  use('con la 1'); cli(A, 'transfer', other, '5');
  for (const v of [2, 3, 4]) {
    cli(A, 'deploy', appDir(v), '--update', svc); use('con la ' + v);
    assert.match(cli(A, 'propose', 'upgrade', rootDir(v)), /passed|aprobad/i, 'con todo el stake, la propuesta se aprueba al proponerla');
    cli(A, 'transfer', other, '1');
  }
  // Una publicación que falla (la app no existe) deja su zip en el libro igualmente.
  assert.match(tryCli(A, 'deploy', appDir(5), '--update', 's' + '0'.repeat(24)), /ERR/);
  cli(A, 'transfer', other, '1');
  const before = await api(A, 'status');
  const ops = zipOps(A);
  const appZips = ops.filter((o) => o.ok && o.height < 99).map((o) => o.hash); // en orden: app v1, (app v2, root v2), (app v3, root v3), (app v4, root v4)
  assert.equal(ops.length, 8, 'cuatro publicaciones, tres propuestas y una publicación fallida');
  assert.ok(ops.every((o) => o.has), 'mientras el nodo sigue en marcha, el fichero del libro no se reescribe');
  const [a1, a2, r2, a3, r3, a4, r4] = appZips;
  const genesisZip = sha256(Buffer.from(JSON.parse(fs.readFileSync(path.join(A.dir, 'genesis.json'), 'utf8')).rootBlob, 'base64'));
  let keep = [a3, a4, r3, r4].sort();
  assert.deepEqual(zipsOnDisk(A).filter((h) => h !== genesisZip), keep, 'la carpeta de zips se queda, en el momento, con las dos últimas versiones de cada servicio');
  assert.equal((await (await fetch(`${A.url}/${svc}/`)).text()), '<h1>versión 4</h1>');
  ok(`altura ${before.height}: 8 operaciones con zip en el libro (${Math.round(before.book.bytes / 1024)} KB); en disco solo quedan los zips de las dos últimas versiones de la app y de las reglas`);

  step('Al arrancar de nuevo, el nodo quita del fichero del libro lo que sobra');
  await stop(A);
  const sizeBefore = fs.statSync(path.join(A.dir, 'blocks.jsonl')).size;
  await start(A);
  const after = await api(A, 'status');
  assert.equal(after.height, before.height); assert.equal(after.head, before.head); assert.equal(after.results, before.results, 'el estado es el mismo');
  const pruned = zipOps(A);
  assert.deepEqual(pruned.filter((o) => o.has).map((o) => o.hash).sort(), keep, 'en el libro quedan exactamente los zips que hacen falta');
  assert.deepEqual(pruned.filter((o) => !o.has && o.ok).map((o) => o.hash).sort(), [a1, a2, r2].sort(), 'faltan las versiones superadas: app 1 y 2, reglas 2');
  assert.equal(pruned.filter((o) => !o.ok).length, 1); assert.ok(!pruned.find((o) => !o.ok).has, 'y el zip de la publicación que falló');
  assert.ok(book(A).every(({ block }) => block.txs.every((tx) => !tx.erased)), 'ninguna operación se ha tocado: solo falta el zip, y queda su huella');
  assert.match(A.log, /retirados los zips de versiones superadas de 4 bloque\(s\)/);
  assert.ok(after.book.bytes < sizeBefore - 3_000_000, 'el libro ocupa lo que ocupaba menos los zips retirados (unas reglas enteras y dos apps)');
  assert.equal((await api(A, `store/${(await api(A, 'resolve/' + svc)).store}/k`)).value.v, 4);
  ok(`mismo estado (${after.results.slice(0, 12)}…); el libro pasa de ${Math.round(sizeBefore / 1024)} KB a ${Math.round(after.book.bytes / 1024)} KB`);

  step('El libro podado se vuelve a cargar, y la red sigue');
  await stop(A); await start(A);
  assert.equal((await api(A, 'status')).results, before.results);
  assert.ok(!/retirados los zips/.test(A.log), 'no queda nada por quitar');
  use('tras la poda'); cli(A, 'transfer', other, '1');
  assert.equal((await api(A, `store/${(await api(A, 'resolve/' + svc)).store}/k`)).value.x, 'tras la poda');
  ok('el nodo arranca con su libro podado (comprueba por su acta los bloques cuyo zip falta) y sigue confirmando bloques');

  // El fallo de la ronda 25: una wallet cualquiera publica, como app nueva, el zip de una versión ya podada. La huella
  // vuelve a hacer falta; el hueco antiguo sigue valiendo (dejó de hacer falta en su momento) y el nodo arranca.
  step('Ataque (ronda 25): alguien vuelve a publicar un zip que ya se podó');
  const again = cli(A, 'deploy', appDir(1)).match(/s[0-9a-f]{24}/)[0];
  assert.notEqual(again, svc);
  assert.deepEqual(zipOps(A).filter((o) => o.hash === a1).map((o) => o.has), [false, true], 'el zip está en la operación nueva; la antigua sigue con su huella');
  keep.push(a1); keep.sort();
  const mid = await api(A, 'status');
  await stop(A); await start(A);
  assert.equal((await api(A, 'status')).results, mid.results, 'el nodo vuelve a arrancar, con el mismo estado');
  assert.equal((await (await fetch(`${A.url}/${again}/`)).text()), '<h1>versión 1</h1>');
  assert.deepEqual(zipOps(A).filter((o) => o.has).map((o) => o.hash).sort(), keep);
  ok('el nodo arranca: un hueco vale si su zip dejó de hacer falta en algún momento posterior, aunque después vuelva a hacerla');

  step('Un nodo nuevo se sincroniza desde la copia podada');
  cli(B, 'join', A.url, '--port', String(B.port));
  await start(B);
  const tip = await api(A, 'status');
  await until(async () => (await api(B, 'status')).height === tip.height, 'B alcanza a A');
  const sb = await api(B, 'status');
  assert.equal(sb.results, tip.results); assert.equal(sb.head, tip.head);
  assert.deepEqual(zipOps(B).filter((o) => o.has).map((o) => o.hash).sort(), keep);
  assert.equal((await (await fetch(`${B.url}/${svc}/`)).text()), '<h1>versión 4</h1>');
  assert.deepEqual(zipsOnDisk(B).filter((h) => h !== genesisZip), keep);
  ok(`B llega al bloque ${sb.height} con el mismo estado y sirve la app en su versión vigente`);
  await stop(B);

  // Ronda 26. La versión publicada del programa: su ficha (`root/release`) va sola en su bloque, que es lo normal.
  step('La versión publicada del programa se conserva aunque su app publique dos versiones más');
  assert.match(cli(A, 'propose', 'publisher', 'founder'), /passed|aprobad/i);
  const progDir = (v) => { const d = path.join(TMP, 'prog-v' + v); fs.mkdirSync(d); fs.writeFileSync(path.join(d, 'index.html'), `<h1>programa ${v}</h1>`); return d; };
  const prog = cli(A, 'deploy', progDir(1)).match(/s[0-9a-f]{24}/)[0];
  const fake = 'ab'.repeat(32);
  cli(A, 'call', 'root', 'release', JSON.stringify({ service: prog, version: '9.0.1', tree: fake, root: { codeHash: fake, size: 10 } }));
  cli(A, 'deploy', progDir(2), '--update', prog); cli(A, 'deploy', progDir(3), '--update', prog);
  cli(A, 'transfer', other, '1');
  const [p1, p2, p3] = zipOps(A).filter((o) => o.ok).slice(-3).map((o) => o.hash);
  assert.equal((await api(A, 'store/root/release')).value.codeHash, p1);
  let tipState = (await api(A, 'status')).results;
  for (const vez of ['primera', 'segunda']) { await stop(A); await start(A); assert.equal((await api(A, 'status')).results, tipState, `el nodo arranca la ${vez} vez`); }
  assert.deepEqual(zipOps(A).filter((o) => [p1, p2, p3].includes(o.hash)).map((o) => o.has), [true, true, true], 'la versión publicada y las dos últimas de su app');
  assert.ok(zipsOnDisk(A).includes(p1), 'y sigue en la carpeta de zips, que es de donde se instala');
  ok('el zip de la versión publicada sigue en el libro y en disco, y el nodo arranca dos veces seguidas');

  // Ronda 26. El último bloque es el único que un nodo puede llegar a descartar (reparación): nada se poda por él.
  step('La poda no se apoya en el último bloque');
  cli(A, 'deploy', progDir(4), '--update', prog); // con la versión 4, la 2 deja de hacer falta… en el último bloque
  await stop(A); await start(A);
  assert.ok(zipOps(A).find((o) => o.hash === p2).has, 'lo que dejó de hacer falta en el último bloque no se quita todavía');
  cli(A, 'transfer', other, '1');
  tipState = (await api(A, 'status')).results;
  await stop(A); await start(A);
  assert.ok(!zipOps(A).find((o) => o.hash === p2).has, 'con otro bloque encima, sí');
  await stop(A); await start(A);
  assert.equal((await api(A, 'status')).results, tipState);
  ok('lo que deja de hacer falta en el último bloque se quita cuando ese bloque ya tiene otro encima');

  step('Ataque: una copia a la que le falta un zip que sí hace falta');
  await stop(A);
  const strip = (dir, hash) => {
    const file = path.join(dir, 'blocks.jsonl');
    const out = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map((l) => {
      const rec = JSON.parse(l);
      if (!rec.block.txs.some((tx) => typeof tx.blob === 'string' && declaredZip(tx) === hash)) return l;
      rec.block.txs = rec.block.txs.map((tx) => { if (typeof tx.blob !== 'string' || declaredZip(tx) !== hash) return tx; const { blob, ...rest } = tx; return { ...rest, blobHash: sha256(blob) }; });
      return writeLine(rec.block, rec.commit, rec.fx);
    });
    fs.writeFileSync(file, out.join('\n') + '\n');
  };
  for (const [what, hash] of [['el zip vigente de la app', a4], ['el de su versión anterior', a3], ['el de las reglas vigentes', r4], ['el de las reglas anteriores', r3], ['el zip que volvió a publicarse', a1], ['el de la versión publicada del programa', p1]]) {
    const dir = path.join(TMP, 'copia-' + hash.slice(0, 8));
    fs.cpSync(A.dir, dir, { recursive: true });
    strip(dir, hash);
    let out = '';
    try { out = execFileSync('node', [BIN, 'start', '--dir', dir], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 60_000 }); } catch (e) { out = String(e.stdout) + String(e.stderr); }
    assert.match(out, /falta el zip de una versión que sigue haciendo falta/, `sin ${what}, el nodo no arranca`);
  }
  ok('sin el zip vigente o el anterior, de la app o de las reglas, el nodo se niega a arrancar con esa copia');

  // Ronda 27. La huella de un bloque no distingue «sin zip» de «con un zip vacío»: una copia servida con `blob: ""`
  // añadido a una operación podada pasaba por auténtica, y la poda del que la recibía pisaba la huella buena.
  step('Ataque (ronda 27): una operación podada a la que se le añade un zip vacío');
  {
    const dir = path.join(TMP, 'copia-vacio');
    fs.cpSync(A.dir, dir, { recursive: true });
    const file = path.join(dir, 'blocks.jsonl');
    let touched = 0;
    const { blockHash } = await import('../src/kernel.js');
    const out = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map((l) => {
      const rec = JSON.parse(l);
      if (touched || !rec.block.txs.some((tx) => tx.blobHash)) return l;
      rec.block.txs = rec.block.txs.map((tx) => (tx.blobHash ? { ...tx, blob: '' } : tx));
      assert.equal(blockHash(rec.block), rec.block.hash, 'la huella del bloque no cambia: por eso hay que rechazarlo por su forma');
      touched += 1;
      return writeLine(rec.block, rec.commit, rec.fx);
    });
    assert.equal(touched, 1);
    fs.writeFileSync(file, out.join('\n') + '\n');
    let res = '';
    try { res = execFileSync('node', [BIN, 'start', '--dir', dir], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 60_000 }); } catch (e) { res = String(e.stdout) + String(e.stderr); }
    assert.match(res, /con un zip y, a la vez, con la marca de que no lo tiene/);
    ok('un bloque con una operación que trae zip y huella a la vez no se acepta, aunque su huella de bloque cuadre');
  }

  step('Ataque: un nodo que sirve una copia a la que le falta un zip que hace falta');
  fs.rmSync(B.dir, { recursive: true, force: true });
  const evil = make('malo', 1); // ocupa el puerto de A, que está parado: B solo conoce esa dirección
  evil.dir = path.join(TMP, 'malo');
  fs.cpSync(A.dir, evil.dir, { recursive: true });
  strip(evil.dir, a3);
  // Un nodo honrado no arranca con esa copia; el atacante usa un programa sin la comprobación.
  const SOFT = path.join(TMP, 'programa-malo');
  fs.mkdirSync(SOFT);
  for (const d of ['bin', 'src', 'root']) fs.cpSync(path.join(REPO, d), path.join(SOFT, d), { recursive: true });
  fs.copyFileSync(path.join(REPO, 'package.json'), path.join(SOFT, 'package.json'));
  fs.symlinkSync(path.join(REPO, 'node_modules'), path.join(SOFT, 'node_modules'));
  { const f = path.join(SOFT, 'src', 'node.js'), src = fs.readFileSync(f, 'utf8'); assert.equal(src.split('    const why = unjustified();').length, 2); fs.writeFileSync(f, src.replace('    const why = unjustified();', '    const why = null;')); }
  evil.proc = spawn('node', [path.join(SOFT, 'bin', 'webchain.js'), 'start', '--dir', evil.dir], { stdio: ['ignore', 'pipe', 'pipe'] });
  evil.proc.stdout.on('data', (c) => { evil.log += c; }); evil.proc.stderr.on('data', (c) => { evil.log += c; });
  await until(async () => (await api(evil, 'status')).chain, 'arranque del nodo que miente');
  cli(B, 'join', evil.url, '--port', String(B.port));
  await start(B);
  await until(() => /huecos sin orden de borrado/.test(B.log), 'B descarta la copia');
  assert.equal((await api(B, 'status')).height, 0, 'B no incorpora ni un bloque de esa copia');
  assert.equal(fs.existsSync(path.join(B.dir, 'blocks.jsonl')) ? fs.statSync(path.join(B.dir, 'blocks.jsonl')).size : 0, 0);
  ok('B comprueba la copia entera antes de incorporarla, ve que falta un zip que hace falta y la descarta');
} catch (e) {
  failed = true;
  console.error('\n✗ ' + (e.stack ?? e));
  for (const n of Object.values(nodes)) if (n.log) console.error(`\n── ${n.name} ──\n${n.log.split('\n').slice(-25).join('\n')}`);
} finally {
  for (const n of Object.values(nodes)) await stop(n);
  fs.rmSync(TMP, { recursive: true, force: true });
}
console.log(failed ? '\nHAY FALLOS' : '\nTODO CORRECTO');
process.exit(failed ? 1 : 0);

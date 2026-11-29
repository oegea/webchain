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
import { Versions, declaredZip } from '../src/versions.js';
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
  assert.throws(() => v.note([['root/svc:sc', JSON.stringify({ version: 'uno', codeHash: h(1) })]]), /no tiene versión o huella/);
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
  for (const [what, hash] of [['el zip vigente de la app', a4], ['el de su versión anterior', a3], ['el de las reglas vigentes', r4], ['el de las reglas anteriores', r3], ['el zip que volvió a publicarse', a1]]) {
    const dir = path.join(TMP, 'copia-' + hash.slice(0, 8));
    fs.cpSync(A.dir, dir, { recursive: true });
    strip(dir, hash);
    let out = '';
    try { out = execFileSync('node', [BIN, 'start', '--dir', dir], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 60_000 }); } catch (e) { out = String(e.stdout) + String(e.stderr); }
    assert.match(out, /falta el zip de una versión que sigue haciendo falta/, `sin ${what}, el nodo no arranca`);
  }
  ok('sin el zip vigente o el anterior, de la app o de las reglas, el nodo se niega a arrancar con esa copia');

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

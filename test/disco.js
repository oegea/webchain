// Cuando el disco no deja escribir (ronda 34). Con nodos de verdad y un fallo de escritura inyectado:
//   · si no se puede GUARDAR un bloque, el nodo se detiene, lo dice, y al volver a arrancar retoma desde su libro. Antes
//     podía seguir en marcha con la línea escrita dos veces, sin firmar y sin poder arrancar después;
//   · si no se puede LIMPIAR un borrado ordenado (reescribir el libro necesita sitio para una copia), el nodo sigue, la
//     orden no se pierde, y se cumple en cuanto se puede: al reintentar, sin reiniciar, y también al arrancar.
//
//   node test/disco.js        (puertos DISCO_PORT+1 y +2; por defecto 9791 y 9792)
process.env.WEBCHAIN_PASSWORD = 'contraseña-de-prueba';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPO = fileURLToPath(new URL('..', import.meta.url));
const BIN = path.join(REPO, 'bin', 'webchain.js');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'webchain-disco-'));
const PORT = Number(process.env.DISCO_PORT ?? 9790);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ok = (s) => console.log(`  ✓ ${s}`);
const nodes = {};
const make = (name, i) => (nodes[name] = { name, dir: path.join(TMP, name), port: PORT + i, url: `http://localhost:${PORT + i}`, log: '', proc: null, code: null });
const cli = (n, ...args) => execFileSync('node', [BIN, '--dir', n.dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const api = async (n, p) => (await fetch(`${n.url}/_/api/${p}`)).json();
async function until(fn, what, ms = 60_000) { const end = Date.now() + ms; let last; while (Date.now() < end) { try { const v = await fn(); if (v) return v; } catch (e) { last = e; } await sleep(200); } throw new Error(`tiempo agotado esperando: ${what}${last ? ` (${last.message})` : ''}`); }
// Lo que se le pone delante al nodo B, sin tocar el programa: mientras exista el fichero FAIL, escribir en un fichero
// cuyo nombre acabe como dice ese fichero falla con «sin espacio»; y el reloj va adelantado lo que diga AHEAD.
const FAIL = path.join(TMP, 'falla'), AHEAD = path.join(TMP, 'adelanto'), SHIM = path.join(TMP, 'disco.mjs');
fs.writeFileSync(AHEAD, '0');
fs.writeFileSync(SHIM, `import fs from 'node:fs';
const real = Date.now.bind(Date);
Date.now = () => real() + Number(fs.readFileSync(${JSON.stringify(AHEAD)}, 'utf8'));
const open = fs.openSync, write = fs.writeSync, close = fs.closeSync, names = new Map(), full = new Set();
fs.openSync = (file, ...rest) => { const fd = open(file, ...rest); names.set(fd, String(file)); return fd; };
fs.closeSync = (fd) => { names.delete(fd); return close(fd); };
const rename = fs.renameSync;
fs.renameSync = (from, to) => { const r = rename(from, to); for (const [fd, name] of names) if (name === String(from)) names.set(fd, String(to)); return r; }; // un fichero abierto sigue siéndolo con su nombre nuevo
fs.writeSync = (fd, ...rest) => {
  let suffix = null; try { suffix = fs.readFileSync(${JSON.stringify(FAIL)}, 'utf8').trim(); } catch { /* no hay fallo pedido */ }
  const nospc = () => Object.assign(new Error('ENOSPC: no space left on device, write'), { code: 'ENOSPC', errno: -28, syscall: 'write' });
  // «nombre:corto»: como un disco al que le cabe media línea: la primera escritura escribe la mitad SIN lanzar y
  // devuelve cuánto; las siguientes ya no caben.
  if (suffix && suffix.endsWith(':corto') && (names.get(fd) ?? '').endsWith(suffix.slice(0, -6))) {
    if (full.has(fd)) throw nospc();
    full.add(fd);
    const [buf, off = 0, len = buf.length - off] = rest;
    return write(fd, buf, off, Math.max(1, Math.floor(len / 2)));
  }
  if (suffix && suffix.startsWith('~') ? (names.get(fd) ?? '').includes(suffix.slice(1)) : suffix && (names.get(fd) ?? '').endsWith(suffix)) throw nospc(); // «~texto»: el nombre lo contiene
  return write(fd, ...rest);
};
`);
async function start(n, shim = false) {
  n.code = null;
  n.proc = spawn('node', [BIN, 'start', '--dir', n.dir], { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, ...(shim ? { NODE_OPTIONS: `--import ${pathToFileURL(SHIM).href}` } : {}) } });
  n.proc.stdout.on('data', (c) => { n.log += c; }); n.proc.stderr.on('data', (c) => { n.log += c; });
  n.proc.once('exit', (code) => { n.code = code; });
  const proc = n.proc;
  await until(async () => { if (proc.exitCode !== null) throw new Error(`${n.name} no arranca:\n${n.log.split('\n').slice(-8).join('\n')}`); return (await api(n, 'status')).chain; }, `arranque de ${n.name}`);
}
async function stop(n) { if (!n.proc) return; if (n.proc.exitCode === null) { const gone = new Promise((r) => n.proc.once('exit', r)); n.proc.kill(); await gone; } n.proc = null; } // solo el proceso que lanzó esta prueba
const bookText = (n) => fs.readFileSync(path.join(n.dir, 'blocks.jsonl'), 'utf8');
const heights = (n) => bookText(n).split('\n').filter(Boolean).map((l) => JSON.parse(l).block.height);
const inOrder = (n) => { const h = heights(n); return h.every((x, i) => x === i + 1); };

let failed = false;
try {
  console.log('\n▸ Cuando el disco no deja escribir');
  const A = make('a', 1), B = make('b', 2);
  cli(A, 'init', '--port', String(A.port), '--supply', '1001000000', '--stake', '1000000');
  await start(A);
  cli(A, 'autoupdate', 'off');
  const app = path.join(TMP, 'app'); fs.mkdirSync(app);
  fs.writeFileSync(path.join(app, 'index.html'), '<h1>app</h1>');
  fs.writeFileSync(path.join(app, 'logic.js'), `export function put({ k, v }) { db.set(k, v); return {}; }\n`);
  const svc = cli(A, 'deploy', app).match(/s[0-9a-f]{24}/)[0];
  const store = (await api(A, 'resolve/' + svc)).store;
  const SECRET = 'CONTENIDO-QUE-HAY-QUE-BORRAR-' + Date.now();
  cli(A, 'call', svc, 'put', JSON.stringify({ k: 'dato', v: SECRET }));
  cli(B, 'join', A.url, '--port', String(B.port));
  await start(B, true);
  const same = async (what) => { const s = await api(A, 'status'); await until(async () => { const x = await api(B, 'status'); return x.height === s.height && x.results === s.results; }, `B alcanza a A (${what})`); return s; };
  await same('al unirse');
  assert.ok(bookText(B).includes(SECRET));

  // 1) No se puede limpiar un borrado ordenado.
  fs.writeFileSync(FAIL, 'blocks.jsonl.tmp');
  const reason = 'Motivo desarrollado para que la orden de borrado sea válida: se describe qué contenido es, a qué afecta y por qué debe eliminarse de la red.';
  assert.match(cli(A, 'propose', 'erase', JSON.stringify({ targets: [{ kind: 'record', id: store, key: 'dato' }], category: 'illegal', reason })), /passed|aprobad/i);
  await until(() => /NO se ha podido limpiar de este nodo/.test(B.log), 'B avisa de que no ha podido limpiar');
  let s = await same('con la orden de borrado sin poder cumplirla en su disco');
  assert.equal(B.proc.exitCode, null, 'B sigue en marcha');
  assert.ok(inOrder(B), 'su libro tiene cada bloque una vez, en orden');
  assert.ok(bookText(B).includes(SECRET), 'el contenido sigue en su fichero: no se ha podido reescribir');
  assert.equal((await api(B, `store/${store}/dato`)).value ?? null, null, 'pero ya no está en el estado ni lo sirve la API');
  assert.ok(!fs.existsSync(path.join(B.dir, 'blocks.jsonl.tmp')), 'y no queda un fichero a medias');
  cli(A, 'transfer', 'w' + 'a'.repeat(64), '1');
  await same('la red sigue y B con ella');
  ok('una orden de borrado que no se puede limpiar por falta de sitio no detiene el nodo ni se pierde: B sigue a la red, su libro está en orden, y avisa');
  // Vuelve a haber sitio: se cumple sin reiniciar, al reintentar (un minuto después; aquí, adelantando su reloj).
  fs.rmSync(FAIL);
  fs.writeFileSync(AHEAD, String(2 * 60_000));
  await until(() => !bookText(B).includes(SECRET), 'B limpia el contenido en cuanto puede', 30_000);
  assert.ok(inOrder(B)); assert.equal(B.proc.exitCode, null);
  assert.ok(!bookText(A).includes(SECRET));
  ok('en cuanto vuelve a haber sitio, B limpia el contenido de su fichero sin reiniciar');
  fs.writeFileSync(AHEAD, '0');

  // 2) Lo mismo, pero el nodo se reinicia antes de poder reintentar: la orden está en el libro y se cumple al arrancar.
  cli(A, 'call', svc, 'put', JSON.stringify({ k: 'otro', v: SECRET + '-2' }));
  await same('otro dato');
  fs.writeFileSync(FAIL, 'blocks.jsonl.tmp');
  assert.match(cli(A, 'propose', 'erase', JSON.stringify({ targets: [{ kind: 'record', id: store, key: 'otro' }], category: 'illegal', reason })), /passed|aprobad/i);
  await same('segunda orden');
  assert.ok(bookText(B).includes(SECRET + '-2'));
  await stop(B); fs.rmSync(FAIL); B.log = '';
  await start(B, true);
  await same('tras reiniciar');
  assert.ok(!bookText(B).includes(SECRET + '-2') && inOrder(B), 'al arrancar, con sitio, la limpia');
  ok('y si el nodo se reinicia antes, la orden sigue en el libro y se cumple al arrancar');

  // 3) No se puede guardar un bloque: el nodo se detiene, lo dice, y al volver retoma desde su libro.
  const before = heights(B).length;
  fs.writeFileSync(FAIL, 'blocks.jsonl');
  cli(A, 'transfer', 'w' + 'b'.repeat(64), '1');
  await until(() => B.code !== null, 'B se detiene al no poder guardar el bloque');
  assert.match(B.log, /NODO DETENIDO: no se ha podido guardar el bloque \d+/);
  assert.equal(B.code, 0, 'sale como «ha parado porque ha querido»: el lanzador ni lo relanza ni culpa a la versión');
  assert.ok(inOrder(B) && heights(B).length === before, 'su libro queda como estaba: ni línea repetida ni a medias');
  fs.rmSync(FAIL); B.proc = null; B.log = '';
  await start(B, true);
  cli(A, 'transfer', 'w' + 'b'.repeat(64), '1');
  s = await same('tras volver a arrancar');
  assert.ok(inOrder(B) && heights(B).length === s.height);
  ok('si no se puede guardar un bloque, B se detiene y lo dice; su libro queda intacto y, con sitio, vuelve a arrancar y alcanza a la red');

  // 4) El voto que no cabe entero (ronda 35). Al disco le cabe media línea del registro de firmas: el sistema escribe
  //    lo que cabe y no avisa. Antes el voto se daba por apuntado y salía; al reiniciar, la línea a medias se
  //    descartaba y el validador no recordaba haber firmado: podía firmar otra cosa en esa altura. Ahora no sale.
  await stop(A); A.log = '';
  await start(A, true);
  const tip = (await same('antes del voto que no cabe')).height;
  fs.writeFileSync(FAIL, 'votes.log:corto');
  try { execFileSync('node', [BIN, '--dir', A.dir, 'transfer', 'w' + 'c'.repeat(64), '1'], { stdio: 'ignore', timeout: 30_000 }); } catch { /* el nodo se detiene antes de confirmarla */ }
  await until(() => A.code !== null, 'A se detiene al no poder apuntar su voto');
  assert.match(A.log, /NODO DETENIDO: no se ha podido apuntar en disco lo que este nodo iba a firmar/);
  assert.equal(A.code, 0);
  assert.equal((await api(B, 'status')).height, tip, 'la red no ha recibido ningún bloque: lo que no se pudo apuntar no se firmó');
  assert.equal(heights(A).length, tip);
  fs.rmSync(FAIL); A.proc = null; A.log = '';
  await start(A);
  cli(A, 'transfer', 'w' + 'c'.repeat(64), '1');
  s = await same('tras volver el validador');
  assert.ok(s.height > tip && inOrder(A) && inOrder(B));
  assert.ok(!/doble firma/.test(A.log + B.log));
  ok('un voto que no cabe entero en el registro de firmas no sale del nodo: el validador se detiene, la red no recibe nada firmado a medias, y al volver sigue sin doble firma');

  // 5) El disco sigue lleno cuando el operador vuelve a arrancar (ronda 36): el nodo ni llega a ponerse en marcha (no
  //    puede reescribir su registro de firmas). También eso es «el sistema no deja», no «esta versión está rota»: sale
  //    con 0, y el lanzador ni lo relanza ni marca la versión. Antes salía con 1, y a la tercera el lanzador daba por
  //    fallida una versión buena.
  await stop(A); A.log = '';
  fs.writeFileSync(FAIL, '~votes.log.tmp'); // A es validador: al arrancar reescribe lo último que firmó
  A.code = null;
  A.proc = spawn('node', [BIN, 'start', '--dir', A.dir], { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, NODE_OPTIONS: `--import ${pathToFileURL(SHIM).href}` } });
  A.proc.stdout.on('data', (c) => { A.log += c; }); A.proc.stderr.on('data', (c) => { A.log += c; });
  A.proc.once('exit', (code) => { A.code = code; });
  await until(() => A.code !== null, 'A termina al no poder arrancar');
  assert.match(A.log, /NODO DETENIDO: el sistema no deja trabajar al nodo .*No es un fallo de esta versión del programa/s);
  assert.equal(A.code, 0, 'sale con 0 también cuando no llega a arrancar');
  fs.rmSync(FAIL); A.proc = null; A.log = '';
  await start(A);
  cli(A, 'transfer', 'w' + 'd'.repeat(64), '1');
  await same('A arranca en cuanto hay sitio y la red sigue');
  ok('si el disco sigue lleno al volver a arrancar, el nodo lo dice y sale sin culpar a la versión; con sitio, arranca');
} catch (e) {
  failed = true;
  console.error('\n✗ ' + (e.stack ?? e));
  for (const n of Object.values(nodes)) if (n.log) console.error(`\n── ${n.name} ──\n${n.log.split('\n').slice(-14).join('\n')}`);
} finally {
  for (const n of Object.values(nodes)) await stop(n);
  fs.rmSync(TMP, { recursive: true, force: true });
}
console.log(failed ? '\nHAY FALLOS' : '\nTODO CORRECTO');
process.exit(failed ? 1 : 0);

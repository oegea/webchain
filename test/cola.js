// La cola de operaciones vuelve a pasar por su puerta cuando cambia la versión de las reglas (ronda 33).
//
// Una versión nueva puede dejar sin validez operaciones que ya estaban admitidas: desde la 7, el servicio de una
// operación tiene que tener forma de servicio. El nodo que propone las descarta al armar el bloque; uno que no
// propone se las quedaba para siempre, y quien enviaba muchas justo antes de la hora le llenaba la cola gratis.
// Aquí, con nodos de verdad: un validador y un nodo sin stake en la versión 6, la 7 aprobada con una hora de plazo,
// el validador parado (no sale ningún bloque), operaciones «a un servicio sin forma» esperando en la cola del otro, y
// el reloj de ese nodo adelantado dos horas. Sin un solo bloque, su cola tiene que quedarse sin ellas.
//
//   node test/cola.js        (puertos COLA_PORT+1 y +2; por defecto 9781 y 9782)
process.env.WEBCHAIN_PASSWORD = 'contraseña-de-prueba';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { newWallet, signTx } from '../src/crypto.js';
import { K } from '../src/params.js';

const REPO = fileURLToPath(new URL('..', import.meta.url));
const BIN = path.join(REPO, 'bin', 'webchain.js');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'webchain-cola-'));
const PORT = Number(process.env.COLA_PORT ?? 9780);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ok = (s) => console.log(`  ✓ ${s}`);
const nodes = {};
const make = (name, i) => (nodes[name] = { name, dir: path.join(TMP, name), port: PORT + i, url: `http://localhost:${PORT + i}`, log: '', proc: null });
const cli = (n, ...args) => execFileSync('node', [BIN, '--dir', n.dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const api = async (n, p, body) => (await fetch(`${n.url}/_/api/${p}`, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : undefined)).json();
async function until(fn, what, ms = 60_000) { const end = Date.now() + ms; let last; while (Date.now() < end) { try { const v = await fn(); if (v) return v; } catch (e) { last = e; } await sleep(200); } throw new Error(`tiempo agotado esperando: ${what}${last ? ` (${last.message})` : ''}`); }
// El reloj del nodo se adelanta lo que diga un fichero: así pasa «una hora» sin esperar una hora y sin tocar el programa.
const CLOCK = path.join(TMP, 'reloj.mjs'), AHEAD = path.join(TMP, 'adelanto');
fs.writeFileSync(AHEAD, '0');
fs.writeFileSync(CLOCK, `import fs from 'node:fs';\nconst real = Date.now.bind(Date);\nDate.now = () => real() + Number(fs.readFileSync(${JSON.stringify(AHEAD)}, 'utf8'));\n`);
async function start(n, shifted = false) {
  n.proc = spawn('node', [BIN, 'start', '--dir', n.dir], { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, ...(shifted ? { NODE_OPTIONS: `--import ${pathToFileURL(CLOCK).href}` } : {}) } });
  n.proc.stdout.on('data', (c) => { n.log += c; }); n.proc.stderr.on('data', (c) => { n.log += c; });
  await until(async () => (await api(n, 'status')).chain, `arranque de ${n.name}`);
}
async function stop(n) { if (!n.proc) return; if (n.proc.exitCode === null) { const gone = new Promise((r) => n.proc.once('exit', r)); n.proc.kill(); await gone; } n.proc = null; } // solo el proceso que lanzó esta prueba

let failed = false;
try {
  console.log('\n▸ La cola y el cambio de versión');
  assert.ok(K.PROTOCOL >= 7);
  const A = make('a', 1), B = make('b', 2);
  cli(A, 'init', '--port', String(A.port), '--supply', '1001000000', '--stake', '1000000');
  // La red nace en la 6, como la real: el paso a la 7 es el que estrena la regla.
  const gfile = path.join(A.dir, 'genesis.json');
  fs.writeFileSync(gfile, JSON.stringify({ ...JSON.parse(fs.readFileSync(gfile, 'utf8')), protocol: 6 }));
  await start(A);
  cli(A, 'autoupdate', 'off');
  const chain = (await api(A, 'status')).chain;
  const user = newWallet(), honest = newWallet(), mixed = newWallet();
  cli(A, 'transfer', user.address, '100'); cli(A, 'transfer', honest.address, '100'); cli(A, 'transfer', mixed.address, '100');
  assert.match(cli(A, 'propose', 'params', '{"protocolHours":1}'), /passed|aprobad/i);
  assert.match(cli(A, 'propose', 'protocol', '7'), /passed|aprobad/i);
  cli(B, 'join', A.url, '--port', String(B.port));
  await start(B, true);
  const tip = await api(A, 'status');
  await until(async () => (await api(B, 'status')).height === tip.height, 'B alcanza a A');
  assert.deepEqual([tip.protocol.version, tip.protocol.next.version], [6, 7], 'la 7 está aprobada y pendiente de su hora');
  // El validador se para: desde aquí no sale ningún bloque. Lo que llegue a B se queda en su cola.
  await stop(A);
  const send = (w, nonce, service) => api(B, 'tx', { tx: signTx(chain, { service, method: 'algo', args: {}, nonce }, w), wait: false });
  for (let n = 1; n <= 8; n++) { const r = await send(user, n, 'un servicio sin forma ' + n); assert.ok(!r.error, `en la 6 se admite (${JSON.stringify(r).slice(0, 80)})`); }
  assert.ok(!(await send(honest, 1, 's' + '0'.repeat(24))).error);
  // Una wallet con una sin forma delante y dos normales detrás: al quitar la primera, las otras no pueden entrar.
  assert.ok(!(await send(mixed, 1, 'sin forma, delante')).error); assert.ok(!(await send(mixed, 2, 's' + '1'.repeat(24))).error); assert.ok(!(await send(mixed, 3, 's' + '2'.repeat(24))).error);
  assert.equal((await api(B, 'status')).pending, 12, 'las doce esperan en la cola de B');
  ok('en la versión 6, ocho operaciones a un servicio sin forma de servicio (y una normal) esperan en la cola de un nodo que no propone');
  // Pasa la hora: sin ningún bloque, la versión que regirá en el siguiente ya es la 7.
  fs.writeFileSync(AHEAD, String(2 * 3600_000));
  await until(async () => (await api(B, 'status')).pending === 1, 'B saca de su cola lo que ya no puede entrar en ningún bloque', 20_000);
  const s = await api(B, 'status');
  assert.deepEqual([s.height, s.protocol.version], [tip.height, 7], 'sin un solo bloque más');
  const again = await send(user, 1, 'otro servicio sin forma');
  assert.equal(again.error, 'bad_tx', 'y ya no admite otra así');
  assert.equal((await api(B, 'status')).pending, 1, 'la operación normal sigue esperando');
  // Ronda 34: las que quedaban detrás de una quitada salen con ella (ya no les toca ese número), y la wallet puede
  // volver a operar en el acto, sin esperar a un bloque.
  const retry = await send(mixed, 1, 's' + '1'.repeat(24));
  assert.ok(!retry.error, `la wallet que tenía una sin forma delante vuelve a operar con su número (${JSON.stringify(retry).slice(0, 90)})`);
  assert.equal((await api(B, 'status')).pending, 2);
  ok('cumplida la hora, sin ningún bloque, B las saca de su cola; la operación válida se queda y las nuevas sin forma se rechazan en la puerta');
} catch (e) {
  failed = true;
  console.error('\n✗ ' + (e.stack ?? e));
  for (const n of Object.values(nodes)) if (n.log) console.error(`\n── ${n.name} ──\n${n.log.split('\n').slice(-12).join('\n')}`);
} finally {
  for (const n of Object.values(nodes)) await stop(n);
  fs.rmSync(TMP, { recursive: true, force: true });
}
console.log(failed ? '\nHAY FALLOS' : '\nTODO CORRECTO');
process.exit(failed ? 1 : 0);

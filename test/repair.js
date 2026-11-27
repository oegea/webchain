// Un nodo que se quedó solo en una rama se repara: descarta su último bloque y vuelve a seguir a la red.
// Se fabrica la situación de forma exacta, con nodos reales: el nodo D tiene en su libro un bloque X, firmado de
// verdad por el validador, que la red nunca siguió; la red tiene otro (Y) en esa altura y uno más encima (Z).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { Kernel, voteBody } from '../src/kernel.js';
import { sign, signTx } from '../src/crypto.js';
import { openWalletFile } from '../src/keystore.js';
process.env.WEBCHAIN_PASSWORD = 'contraseña-de-prueba';

const BIN = fileURLToPath(new URL('../bin/webchain.js', import.meta.url));
const base = fs.mkdtempSync(path.join(os.tmpdir(), 'webchain-repair-'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const node = (name, port) => ({ name, port, url: `http://localhost:${port}`, dir: path.join(base, name), log: '', proc: null });
const A = node('a', 9711), D = node('d', 9712);
const cli = (n, ...args) => execFileSync('node', [BIN, '--dir', n.dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const status = async (n) => (await fetch(`${n.url}/_/api/status`)).json();
const ok = (m) => console.log('  ✓ ' + m);
async function until(fn, what, ms = 40_000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { try { const v = await fn(); if (v) return v; } catch { /* aún no */ } await sleep(200); }
  throw new Error('tiempo agotado esperando: ' + what);
}
// `webchain start` es el lanzador (docs/adr/0047): si el nodo termina con 75 («me he reparado»), lo relanza él solo.
// Con `bare`, se arranca el nodo sin lanzador (`start --child`), para ver que se detiene y con qué código.
function start(n, bare = false) {
  n.log = '';
  n.proc = spawn('node', [BIN, 'start', '--dir', n.dir, ...(bare ? ['--child'] : [])], { stdio: ['ignore', 'pipe', 'pipe'] });
  n.proc.stdout.on('data', (c) => { n.log += c; });
  n.proc.stderr.on('data', (c) => { n.log += c; });
  n.exited = new Promise((r) => n.proc.once('exit', (code) => { n.proc = null; r(code); }));
}
async function stop(n) { if (n.proc) { n.proc.kill(); await n.exited; } }
const same = async (what) => until(async () => { const [a, d] = [await status(A), await status(D)]; return a.height === d.height && a.results === d.results && a; }, what);
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

console.log('\n▸ Un nodo que se quedó solo en una rama se repara');
try {
  cli(A, 'init', '--port', String(A.port));
  start(A);
  await until(async () => (await status(A)).chain, 'arranque de A');
  cli(D, 'join', A.url, '--port', String(D.port));
  start(D);
  await until(async () => (await status(D)).chain, 'arranque de D');
  const other = readJson(path.join(D.dir, 'node.json')).address;
  cli(A, 'transfer', other, '5');
  cli(A, 'transfer', other, '6');
  const common = await same('A y D al día');
  await stop(D);

  // El bloque X: se construye sobre el libro de D, con una operación real y la firma real del validador.
  const k = new Kernel(readJson(path.join(D.dir, 'genesis.json')));
  for (const line of fs.readFileSync(path.join(D.dir, 'blocks.jsonl'), 'utf8').split('\n').filter(Boolean)) {
    const { block, commit, fx } = JSON.parse(line);
    k.commit(block, k.validate(block, { checkTime: false, fx }), commit);
  }
  assert.equal(k.height, common.height);
  const founder = openWalletFile(path.join(A.dir, 'wallets', 'founder.json'), process.env.WEBCHAIN_PASSWORD), validator = openWalletFile(path.join(A.dir, 'node.json'), process.env.WEBCHAIN_PASSWORD);
  const tx = signTx(k.chain, { service: 'root', method: 'transfer', args: { to: other, amount: 777 }, nonce: k.nonce(founder.address) + 1 }, founder);
  const { block: X, exec } = k.build([tx], validator.address, Date.now());
  assert.equal(exec.receipts.length, 1);
  const cm = { round: 0, sigs: [{ from: validator.address, sig: sign(voteBody(k.chain, { t: 'precommit', height: X.height, round: 0, block: X.hash }), validator) }] };
  fs.appendFileSync(path.join(D.dir, 'blocks.jsonl'), JSON.stringify({ block: X, commit: cm, fx: exec.fx }) + '\n');

  // La red, mientras tanto, decide otro bloque en esa altura y sigue.
  cli(A, 'transfer', other, '1');
  cli(A, 'transfer', other, '2');
  const net = await status(A);
  assert.equal(net.height, X.height + 1);

  // D arranca con X, ve que la red va por otra rama con firmas y continuación, lo anota y se detiene.
  // (El nodo, sin su lanzador: con él no llegaría a verse parado, porque lo relanza al momento.)
  start(D, true);
  const code = await Promise.race([D.exited, sleep(40_000).then(() => 'sigue vivo')]);
  assert.equal(code, 75, 'D debía detenerse para repararse. Registro:\n' + D.log);
  assert.match(D.log, /NODO DETENIDO PARA REPARARSE/);
  assert.deepEqual([readJson(path.join(D.dir, 'repair.json')).drop, readJson(path.join(D.dir, 'repair.json')).floor], [X.height, X.height]);
  ok('lo detecta, lo deja anotado en disco y se detiene');

  // Al arrancar de nuevo quita X y vuelve a coincidir con la red; el tope queda guardado.
  start(D);
  const healed = await same('D reparado');
  assert.ok(healed.height >= X.height + 1);
  assert.match(D.log, /descartado el bloque/);
  assert.deepEqual(readJson(path.join(D.dir, 'repair.json')), { floor: X.height });
  assert.ok(!fs.readFileSync(path.join(D.dir, 'blocks.jsonl'), 'utf8').includes(X.hash), 'el bloque descartado ya no está en su libro');
  cli(A, 'transfer', other, '3');
  await same('D sigue a la red después');
  ok('al arrancar descarta ese bloque, vuelve a sincronizar y coincide con la red; el tope queda en disco');

  // Un nodo al día, sin bifurcación, no se repara por sincronizar con normalidad.
  await stop(D);
  cli(A, 'transfer', other, '4');
  start(D);
  await same('D se pone al día sin más');
  assert.ok(!/REPARARSE/.test(D.log));
  ok('sincronizar con normalidad no dispara ninguna reparación');
  console.log('\nTODO CORRECTO');
} catch (e) {
  console.error('\n✗ FALLO: ' + e.message + '\n--- a ---\n' + A.log.slice(-800) + '\n--- d ---\n' + D.log.slice(-1200));
  process.exitCode = 1;
} finally {
  await stop(A); await stop(D);
  fs.rmSync(base, { recursive: true, force: true });
}

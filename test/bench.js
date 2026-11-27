// Medición de capacidad: una red real de 4 validadores en esta máquina, y cuántas operaciones confirma por segundo.
// No es una prueba (no falla): imprime números.   node test/bench.js [operaciones=400]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { openWalletFile } from '../src/keystore.js';
process.env.WEBCHAIN_PASSWORD = 'contraseña-de-prueba';
import * as wc from '../src/client.js';

const BIN = fileURLToPath(new URL('../bin/webchain.js', import.meta.url));
const EXAMPLE = fileURLToPath(new URL('../examples/guestbook', import.meta.url));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'webchain-bench-'));
const PORT = Number(process.env.BENCH_PORT ?? 9500);
const N = Number(process.argv[2] ?? 400);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const nodes = ['a', 'b', 'c', 'd'].map((name, i) => ({ name, dir: path.join(TMP, name), port: PORT + i, url: `http://localhost:${PORT + i}` }));
const cli = (n, ...args) => execFileSync('node', [BIN, '--dir', n.dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const status = async (n) => (await fetch(`${n.url}/_/api/status`)).json();
async function until(fn, what, ms = 60_000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { try { const v = await fn(); if (v) return v; } catch { /* aún no */ } await sleep(150); }
  throw new Error('tiempo agotado: ' + what);
}
function start(n) {
  // La medición llega toda desde esta máquina: se levantan los límites por origen, que frenarían a un solo cliente.
  const conf = path.join(n.dir, 'config.json');
  fs.writeFileSync(conf, JSON.stringify({ ...JSON.parse(fs.readFileSync(conf, 'utf8')), rate: { web: 1e9, tx: 1e9, p2p: 1e9 } }));
  n.proc = spawn('node', [BIN, 'start', '--dir', n.dir], { stdio: 'ignore' });
  return until(async () => (await status(n)).chain, 'arranque de ' + n.name);
}
const same = () => until(async () => { const s = await Promise.all(nodes.map(status)); return s.every((x) => x.height === s[0].height && x.results === s[0].results) && s[0]; }, 'convergencia');

async function load(label, txs) {
  const before = await same();
  const t0 = Date.now();
  // Cada operación se entrega a un nodo distinto; la respuesta llega cuando su bloque es definitivo.
  const out = await Promise.all(txs.map(async (make, i) => { const sent = Date.now(); const r = await make(wc.connect(nodes[i % nodes.length].url)).catch((e) => ({ error: e.code ?? e.message })); return { ok: !!r.receipt?.ok, error: r.error ?? r.receipt?.error, ms: Date.now() - sent }; }));
  const secs = (Date.now() - t0) / 1000;
  const after = await same();
  const okN = out.filter((o) => o.ok).length;
  const waits = out.filter((o) => o.ok).map((o) => o.ms).sort((a, b) => a - b);
  const blocks = after.height - before.height;
  const errors = [...new Set(out.filter((o) => !o.ok).map((o) => o.error))];
  console.log(`  ${label}: ${okN}/${txs.length} confirmadas en ${secs.toFixed(1)} s → ${(okN / secs).toFixed(0)} op/s · ${blocks} bloques (${(okN / Math.max(1, blocks)).toFixed(0)} op/bloque, uno cada ${(secs / Math.max(1, blocks)).toFixed(2)} s) · espera mediana ${(waits[waits.length >> 1] / 1000).toFixed(2)} s, máxima ${(waits.at(-1) / 1000).toFixed(2)} s${errors.length ? ' · errores: ' + errors.join(', ') : ''}`);
}

try {
  const [A, ...rest] = nodes;
  cli(A, 'init', '--port', String(A.port), '--supply', '1001000000', '--stake', '1000000');
  await start(A);
  for (const n of rest) { cli(n, 'join', A.url, '--port', String(n.port)); await start(n); }
  await until(async () => (await Promise.all(nodes.map(status))).every((s) => s.peers.length === 3), 'pares');
  for (const n of rest) cli(A, 'stake', (await status(n)).node, '1000000');
  const s = await same();
  console.log(`\n▸ Capacidad · ${s.validators.length} validadores en una sola máquina (${os.cpus().length} núcleos, ${os.cpus()[0].model.trim()})`);

  const founder = openWalletFile(path.join(A.dir, 'wallets', 'founder.json'), process.env.WEBCHAIN_PASSWORD);
  const node = wc.connect(A.url);
  const users = await Promise.all(Array.from({ length: N }, () => wc.newWallet()));
  // Reparto inicial, doblando: en cada ronda, cada wallet con saldo envía una sola operación a una nueva.
  const funded = [founder];
  let t0 = Date.now();
  let share = 1_000_000;
  for (let i = 0; i < users.length;) {
    const batch = funded.slice(0, users.length - i).map((from) => [from, users[i++]]);
    await Promise.all(batch.map(async ([from, to]) => node.api('tx', { tx: await wc.signTx(s.chain, { service: 'root', method: 'transfer', args: { to: to.address, amount: share * 1_000_000 }, nonce: (await node.account(from.address)).next }, from) })));
    for (const [, to] of batch) funded.push(to);
    share = Math.floor(share / 2.2);
  }
  await same();
  console.log(`  preparación: ${N} wallets con saldo en ${((Date.now() - t0) / 1000).toFixed(1)} s`);

  const dep = cli(A, 'deploy', EXAMPLE);
  const svc = /s[0-9a-f]{24}/.exec(dep)[0];
  const signed = async (w, call) => { const { next } = await node.account(w.address); return wc.signTx(s.chain, { ...call, nonce: next }, w); };
  const transfers = await Promise.all(users.map((u) => signed(u, { service: 'root', method: 'transfer', args: { to: founder.address, amount: 1 } })));
  await load('transferencias', transfers.map((tx) => (n) => n.api('tx', { tx })));
  const writes = await Promise.all(users.map((u, i) => signed(u, { service: svc, method: 'sign', args: { name: 'u' + i, msg: 'hola' } })));
  await load('escrituras en una app', writes.map((tx) => (n) => n.api('tx', { tx })));
  // Una sola operación, con la red en reposo: lo que espera una persona.
  const one = [];
  for (let i = 0; i < 5; i++) { const tx = await signed(users[i], { service: 'root', method: 'transfer', args: { to: founder.address, amount: 1 } }); const t = Date.now(); await node.api('tx', { tx }); one.push(Date.now() - t); }
  console.log(`  una operación suelta, red en reposo: ${(one.sort((a, b) => a - b)[2] / 1000).toFixed(2)} s hasta ser definitiva`);
  t0 = Date.now();
  let reads = 0;
  while (Date.now() - t0 < 3000) { await Promise.all(Array.from({ length: 50 }, (_, i) => fetch(`${nodes[i % 4].url}/_/api/store/root/supply`).then((r) => r.arrayBuffer()))); reads += 50; }
  console.log(`  lecturas: ${Math.round(reads / ((Date.now() - t0) / 1000))} por segundo entre los 4 nodos (no pasan por el consenso)\n`);
} finally {
  for (const n of nodes) n.proc?.kill();
  fs.rmSync(TMP, { recursive: true, force: true });
}

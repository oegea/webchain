// La herramienta OFICIAL de Ledger (ledgerblue 0.1.58, dentro de su imagen de Docker) instala la app en el mismo
// panel simulado que usa la prueba del instalador de la web (test/bolos-simulado.mjs).
//
// Para qué: el simulador lo hemos escrito nosotros, así que por sí solo solo demuestra que la web y el simulador se
// entienden. Si la herramienta oficial también abre el canal con él y el simulador descifra de ella exactamente el
// mismo guion, entonces la web y la herramienta oficial hablan igual al aparato. Necesita Docker; no va en `npm test`.
//
//   node test/ledger-oficial.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as loader from '../root/ledger-loader.js';
import { bolos } from './bolos-simulado.mjs';

const IMAGE = process.env.LEDGER_IMAGE ?? 'ghcr.io/ledgerhq/ledger-app-builder/ledger-app-dev-tools:latest';
const PORT = Number(process.env.BOLOS_PORT ?? 20390);
const dir = fileURLToPath(new URL('../root/ledger-app/', import.meta.url));
const script = readFileSync(dir + 'webchain.apdu', 'utf8');
const lines = loader.parseScript(script).map((l) => Buffer.from(l).toString('hex'));
const hexOf = (list) => list.map((l) => Buffer.from(l).toString('hex'));

const dev = bolos();
const server = await dev.listen(PORT);
try {
  const docker = (args) => new Promise((ok) => {
    const p = spawn('docker', ['run', '--rm', '--add-host', 'host.docker.internal:host-gateway', '-e', 'LEDGER_PROXY_ADDRESS=host.docker.internal', '-e', `LEDGER_PROXY_PORT=${PORT}`,
      '-v', `${dir}:/app:ro`, IMAGE, 'python3', '-m', ...args]);
    let out = ''; p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { out += d; });
    p.on('close', (status) => ok({ status, out }));
  });

  console.log('1. La herramienta oficial instala en el panel simulado');
  const r = await docker(['ledgerblue.runScript', '--scp', '--targetId', '0x33100004', '--fileName', '/app/webchain.apdu']);
  assert.equal(r.status, 0, r.out);
  assert.deepEqual(hexOf(dev.received), lines);
  assert.deepEqual(dev.seen.map((q) => q.kind), ['manager', 'install']);
  console.log(`  ✓ abre el canal y el simulador descifra de ella las ${lines.length} órdenes del guion, idénticas`);

  console.log('2. La web instala en el mismo panel');
  const before = dev.received.length;
  await loader.install(dev, script);
  assert.deepEqual(hexOf(dev.received.slice(before)), lines);
  console.log('  ✓ el simulador recibe de la web exactamente lo mismo que de la herramienta oficial');

  console.log('3. La herramienta oficial quita la app');
  assert.equal(dev.installed.size, 1);
  const d = await docker(['ledgerblue.deleteApp', '--targetId', '0x33100004', '--appName', 'Webchain']);
  assert.equal(d.status, 0, d.out);
  assert.equal(dev.installed.size, 0);
  const official = Buffer.from(dev.received.at(-1)).toString('hex');
  await loader.install(dev, script); await loader.remove(dev, 'Webchain');
  assert.equal(Buffer.from(dev.received.at(-1)).toString('hex'), official);
  console.log('  ✓ y la web envía la misma orden para quitarla');
  console.log('\nherramienta oficial contra el panel simulado: TODO CORRECTO');
} finally { server.close(); }

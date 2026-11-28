// Cambio de versión de protocolo en una red real, con la red en reposo (docs/adr/0053).
//
// El fallo que motivó la versión 6 se vio en uso real y no en las pruebas, porque ninguna probaba un cambio de
// protocolo con la red parada: se aprobaba para «un bloque lejano» y se anulaba. Aquí se hace entero, con nodos de
// verdad: tres nodos con un programa que ya entiende una versión más y uno que no; la red aprueba el paso y NO SE
// FABRICA NINGUNA OPERACIÓN para que entre.
//
//   node test/protocolo.js        (puertos PROTO_PORT+1 … +4; por defecto 9701–9704)
//
// La versión siguiente a la del programa no existe. Para tener nodos que «la conocen» se usa una copia del programa
// con `K.PROTOCOL` un número más alto (lo mismo que hace test/actualizacion.js): esa versión no cambia nada en el
// núcleo, que es justo lo que hace falta para probar el mecanismo del cambio y nada más.
process.env.WEBCHAIN_PASSWORD = 'contraseña-de-prueba';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { K } from '../src/params.js';
import { protocolPending, protocolRule } from '../root/offers.js';

const REPO = fileURLToPath(new URL('..', import.meta.url));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'webchain-protocolo-'));
const PORT = Number(process.env.PROTO_PORT ?? 9700);
const NEXT = K.PROTOCOL + 1;
const H = 3_600_000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const step = (s) => console.log(`\n▸ ${s}`);
const ok = (s) => console.log(`  ✓ ${s}`);

// El programa que ya entiende la versión siguiente: una copia de este, con ese único número cambiado.
const SOFT = path.join(TMP, 'programa-nuevo');
fs.mkdirSync(SOFT);
for (const d of ['bin', 'src', 'root']) fs.cpSync(path.join(REPO, d), path.join(SOFT, d), { recursive: true });
fs.copyFileSync(path.join(REPO, 'package.json'), path.join(SOFT, 'package.json'));
fs.symlinkSync(path.join(REPO, 'node_modules'), path.join(SOFT, 'node_modules'));
{
  const file = path.join(SOFT, 'src', 'params.js'), src = fs.readFileSync(file, 'utf8');
  assert.equal(src.split(`PROTOCOL: ${K.PROTOCOL},`).length, 2);
  fs.writeFileSync(file, src.replace(`PROTOCOL: ${K.PROTOCOL},`, `PROTOCOL: ${NEXT},`));
}
const BIN_OLD = path.join(REPO, 'bin', 'webchain.js'), BIN_NEW = path.join(SOFT, 'bin', 'webchain.js');

const nodes = {};
function make(name, i, bin) {
  const n = { name, dir: path.join(TMP, name), port: PORT + i, url: `http://localhost:${PORT + i}`, log: '', bin };
  nodes[name] = n;
  return n;
}
const cli = (n, ...args) => execFileSync('node', [n.bin, '--dir', n.dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const api = async (n, p) => (await fetch(`${n.url}/_/api/${p}`)).json();
const status = (n) => api(n, 'status');
async function until(fn, what, ms = 40_000) {
  const end = Date.now() + ms;
  let last;
  while (Date.now() < end) {
    try { const v = await fn(); if (v) return v; } catch (e) { last = e; }
    await sleep(200);
  }
  throw new Error(`tiempo agotado esperando: ${what}${last ? ` (${last.message})` : ''}`);
}
async function start(n) {
  n.proc = spawn('node', [n.bin, 'start', '--dir', n.dir], { stdio: ['ignore', 'pipe', 'pipe'] });
  n.proc.stdout.on('data', (c) => { n.log += c; });
  n.proc.stderr.on('data', (c) => { n.log += c; });
  await until(async () => (await status(n)).chain, `arranque de ${n.name}`);
  n.address = (await status(n)).node;
}
async function stop(n) {
  if (!n.proc) return;
  const gone = new Promise((r) => n.proc.once('exit', r));
  n.proc.kill(); // solo el proceso que lanzó esta prueba
  await gone;
  n.proc = null;
}
const converged = (list, what) => until(async () => {
  const s = await Promise.all(list.map(status));
  return s.every((x) => x.height === s[0].height && x.results === s[0].results && x.height > 0) && s[0];
}, `convergencia: ${what}`);

async function main() {
  // A, B y C llevan el programa que entiende la versión siguiente; D, el de este repositorio, que no.
  const A = make('a', 1, BIN_NEW), B = make('b', 2, BIN_NEW), C = make('c', 3, BIN_NEW), D = make('d', 4, BIN_OLD);
  const all = [A, B, C, D], updated = [A, B, C];
  const root = (...args) => cli(A, ...args);

  step(`Red de 4 nodos en la versión ${K.PROTOCOL}: tres entienden la ${NEXT} y uno no`);
  execFileSync('node', [BIN_OLD, '--dir', A.dir, 'init', '--port', String(A.port), '--supply', '1001000000', '--stake', '1000000'], { stdio: 'pipe' }); // la crea el programa de hoy: nace en su versión
  await start(A);
  for (const n of [B, C, D]) { cli(n, 'join', A.url, '--port', String(n.port)); await start(n); }
  await until(async () => (await Promise.all(all.map(status))).every((s) => s.peers.length === 3), 'descubrimiento de pares');
  for (const n of [B, C, D]) root('stake', n.address, '1000000');
  let s = await converged(all, 'cuatro validadores');
  assert.equal(s.validators.length, 4);
  for (const n of all) { const x = await status(n); assert.deepEqual([x.protocol.version, x.protocol.supported, x.protocol.next], [K.PROTOCOL, n === D ? K.PROTOCOL : NEXT, null], n.name); }
  assert.deepEqual([s.params.protocolHours, s.params.protocolUrgentHours], [24, 1], 'los plazos de fábrica');
  const meta = (await api(A, 'store/root/params_meta')).value;
  assert.equal(protocolRule(s, meta), 'time');
  ok(`4 validadores con el mismo stake; A, B y C entienden hasta la versión ${NEXT}; D, hasta la ${K.PROTOCOL}; plazos de fábrica: 24 h y 1 h`);

  step('Con el plazo de fábrica: aprobada, queda pendiente por hora; fabricar bloques no la adelanta; se anula');
  assert.throws(() => root('propose', 'protocol', String(NEXT), String(s.height + 100)), /no lleva bloque/, 'la orden con un bloque se rechaza con su explicación, sin enviar nada');
  assert.equal((await status(A)).height, s.height);
  root('propose', 'protocol', String(NEXT));
  s = await converged(all, 'versión aprobada con un día de plazo');
  const day = s.protocol.next;
  assert.deepEqual([s.protocol.version, day.version, day.height, day.notBefore - s.time], [K.PROTOCOL, NEXT, s.height + 1, 24 * H]);
  let pend = protocolPending(s);
  assert.deepEqual([pend.blocksLeft, pend.ready, pend.timeLeft > 23 * H], [0, false, true], 'lo único que falta es la hora');
  for (let i = 0; i < 3; i++) { root('transfer', B.address, '1'); await converged(all, 'bloques con la versión pendiente'); }
  s = await status(A);
  assert.deepEqual([s.protocol.version, s.protocol.next], [K.PROTOCOL, day], 'tres bloques después sigue pendiente, con la misma hora');
  // Votar otro plazo no toca la versión ya aprobada.
  root('propose', 'params', '{"protocolHours":0}');
  s = await converged(all, 'plazo a 0');
  assert.deepEqual([s.params.protocolHours, s.protocol.next, s.protocol.version], [0, day, K.PROTOCOL], 'el plazo nuevo no adelanta la que ya estaba aprobada');
  root('propose', 'protocol', 'cancel');
  s = await converged(all, 'versión anulada');
  assert.equal(s.protocol.next, null);
  ok('aprobada con 24 h: lo único que falta es la hora; tres bloques y un cambio de plazo después sigue igual; anulada por votación');

  step('Plazo 0 y la red en reposo: aprobada en un bloque, rige sin fabricar ninguna operación');
  root('propose', 'protocol', String(NEXT));
  s = await converged(all, 'versión aprobada con plazo 0');
  const at = s.height; // el bloque que la aprueba: el último que ejecuta la versión anterior
  const headAt = s.head;
  assert.deepEqual([s.protocol.next.version, s.protocol.next.height, s.protocol.next.notBefore], [NEXT, at + 1, s.time], 'anotada para el bloque siguiente, con la hora del bloque que la aprueba');
  // Sin un solo bloque más, todos los nodos dan ya por vigente la versión nueva: la hora se ha cumplido.
  for (const n of all) {
    const x = await until(async () => { const y = await status(n); return y.protocol.version === NEXT && y; }, `${n.name} da por vigente la versión ${NEXT}`);
    assert.deepEqual([x.height, x.pending, protocolPending(x).ready], [at, 0, true], `${n.name}: sin bloques nuevos ni operaciones en cola`);
  }
  await sleep(3000);
  for (const n of all) assert.equal((await status(n)).height, at, `${n.name}: la red sigue en reposo; nadie ha fabricado bloques`);
  ok(`aprobada en el bloque ${at}: sin ninguna operación más, los 4 nodos dan por vigente la versión ${NEXT}, y la red sigue en reposo`);

  step('La primera operación que llega ya se ejecuta con la versión nueva, en el bloque siguiente; D no bifurca');
  root('transfer', B.address, '5');
  s = await converged(updated, 'primer bloque de la versión nueva');
  assert.equal(s.height, at + 1, 'una sola operación: un solo bloque');
  for (const n of updated) {
    const x = await status(n);
    assert.deepEqual([x.protocol.version, x.protocol.next, (await api(n, 'store/root/protocol')).value], [NEXT, null, { version: NEXT, since: at + 1 }], `${n.name}: anotada en el libro desde el bloque ${at + 1}`);
  }
  // El nodo que no la conoce se detiene solo, y lo dice. Sigue sirviendo lecturas, en el último bloque que entiende.
  await until(() => /NODO DETENIDO/.test(D.log) || /actualizar el software/.test(D.log), 'D anota que se detiene');
  await sleep(1500);
  const d = await status(D);
  assert.deepEqual([d.height, d.head], [at, headAt], 'D se queda en el último bloque de la versión anterior, el mismo que tienen los demás: no sigue por su cuenta');
  // La red sigue con tres de cuatro validadores (más de 2/3 del stake).
  root('transfer', C.address, '7');
  s = await converged(updated, 'la red sigue tras el cambio');
  assert.equal(s.height, at + 2);
  assert.equal((await status(D)).height, at);
  ok(`bloque ${at + 1}: versión ${NEXT} anotada en A, B y C; la red sigue (bloque ${at + 2}) con 3 de 4 validadores; D sigue en el ${at}, sin bifurcar`);

  step('Recargar el libro con el cambio dentro, y actualizar el nodo detenido');
  await stop(A);
  await start(A);
  s = await converged(updated, 'A recarga su libro');
  assert.deepEqual([s.height, s.protocol.version], [at + 2, NEXT]);
  // D se actualiza (arranca con el programa que entiende la versión) y alcanza a los demás.
  await stop(D);
  D.bin = BIN_NEW;
  await start(D);
  s = await converged(all, 'D, ya actualizado, alcanza a la red');
  assert.deepEqual([s.height, s.protocol.version], [at + 2, NEXT]);
  root('transfer', D.address, '1');
  s = await converged(all, 'los cuatro otra vez');
  assert.equal(s.height, at + 3);
  ok(`A recarga el libro y da el mismo estado; D, al actualizarse, alcanza a la red: 4 nodos en el bloque ${s.height} con el estado ${s.results.slice(0, 16)}…`);
  console.log('\nTODO CORRECTO');
}

let failed = false;
try {
  await main();
} catch (e) {
  failed = true;
  console.error('\n✗ FALLO:', e.message, '\n', e.stack?.split('\n').slice(1, 4).join('\n'));
  for (const n of Object.values(nodes)) console.error(`\n--- ${n.name} ---\n${n.log.split('\n').slice(-12).join('\n')}`);
} finally {
  for (const n of Object.values(nodes)) await stop(n);
  fs.rmSync(TMP, { recursive: true, force: true });
}
process.exit(failed ? 1 : 0);

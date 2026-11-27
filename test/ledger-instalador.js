// El instalador de la app del Ledger desde la web (root/ledger-loader.js) contra un panel de Ledger simulado.
// Sin navegador ni aparato: la curva, el canal seguro, el envío del guion y cada forma de fallar.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import * as k1 from '../root/secp256k1.js';
import * as loader from '../root/ledger-loader.js';
import { bolos } from './bolos-simulado.mjs';

const here = new URL('..', import.meta.url);
const script = readFileSync(new URL('root/ledger-app/webchain.apdu', here), 'utf8');
const app = JSON.parse(readFileSync(new URL('root/ledger-app/app.json', here), 'utf8'));
const hexOf = (b) => Buffer.from(b).toString('hex');
const un = (h) => new Uint8Array(Buffer.from(h, 'hex'));
let n = 0;
const ok = (name) => { n += 1; console.log('  ✓ ' + name); };
const code = async (p) => { try { await p; return 'ok'; } catch (e) { return e.code ?? 'error: ' + e.message; } };

console.log('La capa de registros da los mismos bytes que la herramienta oficial de Ledger');
{
  const v = JSON.parse(readFileSync(new URL('ledger/research/scp-check/vectors.json', here), 'utf8'));
  // El secreto de los vectores sale de las claves 11…11 y 22…22.
  const secret = await k1.ecdh(un('11'.repeat(32)), un(v.pubB));
  assert.equal(hexOf(secret), v.ecdh); ok('mismo secreto compartido (ECDH)');
  const host = await loader.records(secret);
  for (let i = 0; i < v.msgs.length; i++) assert.equal(hexOf(await host.wrap(un(v.msgs[i]))), v.wrapped[i]);
  ok(`${v.msgs.length} órdenes encadenadas cifradas byte a byte igual`);
  const rx = await loader.records(secret);
  for (let i = 0; i < v.replies.length; i++) assert.equal(hexOf(await rx.unwrap(un(v.replies_wrapped[i]))), v.replies[i]);
  ok('descifra las respuestas que cifra la herramienta oficial');
  assert.ok(await k1.verify(un(v.masterPub), un('01' + v.masterPub), un(v.masterSelfSig))); ok('verifica un certificado firmado por la herramienta oficial');
  const bad = await loader.records(secret); const w = un(v.replies_wrapped[0]); w[3] ^= 1;
  assert.equal(await code(bad.unwrap(w)), 'channel'); ok('una respuesta manipulada se rechaza');
}

console.log('El guion publicado');
{
  assert.equal(createHash('sha256').update(script).digest('hex'), app.sha256); ok('la huella de webchain.apdu es la de app.json');
  // La web dice que el identificador está también en el repositorio: que sea verdad, y el mismo.
  const readme = readFileSync(new URL('ledger/README.md', here), 'utf8');
  assert.ok(readme.includes(app.identifier) && readme.includes(app.sha256) && readme.includes(`| ${app.version} |`)); ok('el identificador y la huella publicados en ledger/README.md son los de app.json');
  const lines = loader.parseScript(script);
  assert.equal(lines[0][0], 0x0c); assert.equal(lines.at(-1)[0], 0x09); ok(`${lines.length} órdenes: empieza borrando la versión anterior y acaba confirmando`);
  for (const bad of ['', 'zz', 'e0000000', 'b001000000', 'e000000002aa', 'e0010000' + '01aa', 'e0000000' + '02aa']) assert.throws(() => loader.parseScript(bad), (e) => e.code === 'bad_script', bad);
  ok('un guion con algo que no sea una orden de carga no se admite');
}

console.log('Instalación completa');
{
  const dev = bolos();
  const stages = [];
  await loader.install(dev, script, { on: (e) => stages.push(e) });
  const lines = loader.parseScript(script);
  assert.deepEqual(dev.received.map(hexOf), lines.map(hexOf)); ok('el aparato recibe exactamente las órdenes del guion, en orden');
  assert.deepEqual(dev.seen.map((q) => q.kind), ['manager', 'install']); ok('el aparato pregunta dos veces: permitir el instalador y confirmar la app');
  assert.equal(dev.installed.get('Webchain'), lines.filter((l) => l[0] === 0x06).length); ok('la app queda instalada con todos sus trozos');
  assert.deepEqual(stages.slice(0, 2).map((e) => e.stage), ['channel', 'allow']);
  assert.deepEqual(stages.at(-1), { stage: 'load', done: lines.length, total: lines.length }); ok('avisa del avance: canal, permiso y cada orden');
  assert.deepEqual(await loader.deviceInfo(dev), { targetId: 0x33100004, firmware: '1.3.1' }); ok('lee modelo y firmware del panel');
  // Reinstalar encima y quitar.
  await loader.install(dev, script); assert.equal(dev.installed.size, 1); ok('instalar otra vez sustituye a la anterior');
  await loader.remove(dev, 'Webchain'); assert.equal(dev.installed.size, 0); ok('quitar la app');
}

console.log('Lo que puede salir mal');
{
  const cases = [
    ['aparato bloqueado', { locked: true }, 'locked'],
    ['hay una app abierta', { app: 'Bitcoin' }, 'not_dashboard'],
    ['otro modelo', { targetId: 0x33000004 }, 'wrong_target'],
    ['el usuario no permite el instalador', { approve: async (q) => q.kind !== 'manager' }, 'install_rejected'],
    ['el usuario no confirma la app', { approve: async (q) => q.kind !== 'install' }, 'install_rejected'],
    ['firmware de otra versión', { failAt: { n: 1, sw: 0x511f } }, 'firmware'],
    ['sin espacio', { failAt: { n: 1, sw: 0x6a84 } }, 'no_space'],
    ['estado desconocido', { failAt: { n: 5, sw: 0x6f42 } }, 'unknown'],
    ['respuesta cifrada manipulada', { tamper: 'reply' }, 'channel'],
  ];
  for (const [name, opts, want] of cases) {
    const dev = bolos(opts);
    assert.equal(await code(loader.install(dev, script)), want, name);
    assert.equal(dev.installed.size, 0, name + ': no debe quedar instalada');
    ok(name + ' → ' + want);
  }
  // Un aparato que da una clave efímera no firmada por su propia clave.
  const dev = bolos();
  const real = dev.exchange;
  dev.exchange = async (a) => { const r = await real(a); if (a[1] === 0x52 && a[2] === 0x80) r[r.length - 10] ^= 1; return r; };
  assert.equal(await code(loader.install(dev, script)), 'channel'); assert.equal(dev.received.length, 0); ok('certificado del aparato inválido → no se envía nada');
  // Una orden manipulada por el camino: el aparato la rechaza.
  const dev2 = bolos();
  const real2 = dev2.exchange;
  let count = 0;
  dev2.exchange = async (a) => { if (a[1] === 0x00 && a[0] === 0xe0 && ++count === 4) { a = new Uint8Array(a); a[9] ^= 1; } return real2(a); };
  assert.notEqual(await code(loader.install(dev2, script)), 'ok'); assert.equal(dev2.installed.size, 0); ok('una orden alterada por el camino no pasa');
}
console.log(`\ninstalador del Ledger: ${n} comprobaciones, TODO CORRECTO`);

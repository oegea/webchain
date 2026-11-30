// La actualización automática del software del nodo (docs/adr/0047), de punta a punta y con procesos de verdad:
// reglas (`publisher`, `release`), la decisión de cada nodo, la instalación, el lanzador y la vuelta atrás.
//
//   · Primero, sin red: las reglas sobre el núcleo, la función que decide, y la instalación con zips construidos
//     como ataques (rutas que se salen, versión que no es la declarada).
//   · Después, una red local de 3 nodos, cada uno arrancado con el lanzador desde este repositorio. Las versiones que
//     se publican salen de una copia del repositorio hecha aquí (con su propio historial de git, en un directorio
//     temporal): así se usa la orden de verdad, `webchain release`, y el repositorio no se toca.
//   · Las versiones llevan el mismo `package-lock.json` que el programa en marcha (se copian sus dependencias, sin
//     Internet). Cuando cambia, se llama a `npm`: aquí hay uno falso en el PATH, que primero falla y luego funciona.
//
//   node test/actualizacion.js          (puertos ACT_PORT+1 … +3; por defecto 9501–9503)
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { zipSync, strToU8 } from 'fflate';
import { Kernel, voteBody } from '../src/kernel.js';
import { newWallet, sign, signTx, sha256 } from '../src/crypto.js';
import { zipDir } from '../src/blobs.js';
import { K, DEFAULT_PARAMS } from '../src/params.js';
import { openWalletFile } from '../src/keystore.js';
import { readLock, nodeState, requestStop } from '../src/control.js';
import { softwareVersion, compareVersions, isNewer, parseVersion } from '../src/version.js';
import { updateVerdict, createUpdater, readCurrent, readBad, softwareDir, versionDir, EXIT_UPDATE } from '../src/update.js';
import { chooseVersion, rollBack, runLauncher, EXIT_REPAIR } from '../src/launcher.js';
import { writeCurrent } from '../src/update.js';
import { buildRelease, excluded } from '../src/release.js';
import * as wc from '../src/client.js';
import { releaseInForce, rootOffer, protocolOffer, upgradeMatch, releaseRootBytes, releaseRootPath } from '../root/offers.js';

const REPO = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const BIN = path.join(REPO, 'bin', 'webchain.js');
const TMP = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'webchain-act-')));
const PORT = Number(process.env.ACT_PORT ?? 9500);
const PW = 'contraseña-de-prueba';
const U = 1_000_000, HOUR = 3_600_000;
const sleep = (ms) => new Promise((r) => { setTimeout(r, ms); });
// Lo que toda versión anota además de su número: la huella de su contenido y la de su zip de reglas y web.
const NOTED = { tree: 'ab'.repeat(32), root: { codeHash: 'cd'.repeat(32), size: 4096 } };
const sha256Hex = async (bytes) => crypto.createHash('sha256').update(bytes).digest('hex'); // la que usa el navegador (wc.sha256), aquí con Node
let n = 0;
const step = (s) => console.log(`\n▸ ${s}`);
const ok = (s) => { n += 1; console.log(`  ✓ ${s}`); };
const nodes = {}; // los nodos de la red de prueba: al terminar no queda ninguno en marcha
let giveUp = false;
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
const gitEnv = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
const git = (root, ...args) => execFileSync('git', ['-C', root, ...args], { env: gitEnv, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 28 });
async function until(fn, what, ms = 60_000) {
  const end = Date.now() + ms;
  let last;
  while (Date.now() < end) {
    try { const v = await fn(); if (v) return v; } catch (e) { last = e; }
    await sleep(150);
  }
  throw new Error(`tiempo agotado esperando: ${what}${last ? ` (${last.message})` : ''}`);
}

// El repositorio, tal como está: nombre y contenido de cada fichero que no está ignorado, y el commit.
function repoState() {
  const h = crypto.createHash('sha256');
  for (const f of git(REPO, 'ls-files', '-co', '--exclude-standard', '-z').split('\0').filter(Boolean).sort()) {
    h.update(f + '\0');
    try { h.update(fs.readFileSync(path.join(REPO, f))); } catch { h.update('(no está)'); }
  }
  return `${git(REPO, 'rev-parse', 'HEAD').trim()} ${h.digest('hex')}`;
}
const repoBefore = repoState();
const RUNNING = softwareVersion(); // la versión del programa de este repositorio: la que ejecutan los nodos al empezar

// ── La copia de publicación: este mismo programa, con su propio historial de git y una versión muy alta ──────────
const PUB = path.join(TMP, 'publicar');
function makePub() {
  fs.mkdirSync(PUB);
  for (const f of git(REPO, 'ls-files', '-co', '--exclude-standard', '-z').split('\0').filter(Boolean)) {
    if (excluded(f) && f !== '.gitignore') continue; // lo que no viaja en una versión no hace falta aquí
    fs.mkdirSync(path.dirname(path.join(PUB, f)), { recursive: true });
    fs.copyFileSync(path.join(REPO, f), path.join(PUB, f));
  }
  const pkg = JSON.parse(fs.readFileSync(path.join(PUB, 'package.json'), 'utf8'));
  fs.writeFileSync(path.join(PUB, 'package.json'), JSON.stringify({ ...pkg, version: '9000.0.0' }, null, 2) + '\n');
  fs.symlinkSync(path.join(REPO, 'node_modules'), path.join(PUB, 'node_modules')); // ignorado por su .gitignore: para poder ejecutar la CLI desde aquí
  git(PUB, 'init', '-q');
  for (const [k, v] of [['user.name', 'prueba'], ['user.email', 'prueba@localhost'], ['commit.gpgsign', 'false']]) git(PUB, 'config', k, v);
  commitPub('versión de prueba');
}
function commitPub(msg) { git(PUB, 'add', '-A'); git(PUB, 'commit', '-q', '-m', msg); return softwareVersionOf(PUB); }
const softwareVersionOf = (root) => `9000.0.${git(root, 'rev-list', '--count', 'HEAD').trim()}`;

// ── Zips construidos a mano ───────────────────────────────────────────────────────────────────────────────────
const LOCK = fs.readFileSync(path.join(REPO, 'package-lock.json'));
const fakeVersion = (version, extra = {}, declared = version) => {
  const zip = Buffer.from(zipSync({
    'index.html': strToU8('<p>versión de prueba</p>'), 'package.json': strToU8(JSON.stringify({ name: 'webchain', version: declared, type: 'module' })),
    'package-lock.json': new Uint8Array(LOCK), 'bin/webchain.js': strToU8(`if (process.argv[2] === '--version') console.log(${JSON.stringify(declared)}); else process.exit(1);\n`), ...extra,
  }, { level: 6, mtime: new Date(2020, 0, 1, 12, 0, 0) }));
  return { zip, codeHash: sha256(zip), version };
};

// Un nodo «de bolsillo» para el actualizador: su estado dice lo que se le ponga, y terminar es anotar el código.
function pocket(name, { release, publisher, zips = [], time = 2_000_000_000_000, running = '1.0.0', launcher } = {}) {
  const dir = path.join(TMP, name);
  fs.mkdirSync(path.join(dir, 'blobs'), { recursive: true });
  for (const z of zips) fs.writeFileSync(path.join(dir, 'blobs', z.codeHash + '.zip'), z.zip);
  const state = { release, publisher, time };
  const logs = [], exits = [];
  const kernel = { get: (_s, key) => state[key], get time() { return state.time; } };
  const updater = createUpdater({
    dir, kernel, blobStore: { path: (h) => path.join(dir, 'blobs', h + '.zip') }, enabled: () => state.enabled !== false, settings: () => ({ updateJitterSeconds: 0, updateRetrySeconds: 1 }),
    log: (s) => logs.push(s), exit: (code) => exits.push(code), running, ...(launcher ? { launcher } : {}),
  });
  return { dir, state, logs, exits, updater };
}
const settle = async (p) => { await p.updater.idle(); await sleep(60); };
const entries = (dir) => (fs.existsSync(softwareDir(dir)) ? fs.readdirSync(softwareDir(dir)).sort() : []);

try {
  // ══ Sin red ══════════════════════════════════════════════════════════════════════════════════════════════════
  step('La versión del programa');
  {
    assert.match(RUNNING, /^\d+\.\d+\.\d+$/);
    assert.equal(execFileSync('node', [BIN, '--version'], { encoding: 'utf8' }).trim(), RUNNING);
    assert.equal(RUNNING.split('.')[2], git(REPO, 'rev-list', '--count', 'HEAD').trim());
    ok(`una copia de git dice mayor.menor de package.json y N = número de commits (${RUNNING}); «webchain --version» la imprime`);
    assert.equal(compareVersions('0.10.0', '0.9.99'), 1); assert.equal(compareVersions('1.0.2', '1.0.10'), -1); assert.equal(compareVersions('2.3.4', '2.3.4'), 0);
    assert.ok(isNewer('0.1.100', '0.1.99') && !isNewer('0.1.99', '0.1.99') && !isNewer('0.1.9', '0.1.10'));
    for (const bad of ['1.2', '1.2.3-beta', '01.2.3', '1.2.3.4', ' 1.2.3', '1.2.x', '', null, 5, ['1.2.3']]) { assert.equal(parseVersion(bad), null, String(bad)); assert.equal(isNewer(bad, '0.0.1'), false); assert.equal(isNewer('9.9.9', bad), false); }
    ok('las versiones se comparan número a número (0.10.0 > 0.9.99), y lo que no es mayor.menor.N nunca es «más nuevo»');
    // Una versión instalada dentro de un repositorio ajeno (el directorio del nodo suele estar dentro de uno) dice la
    // de su package.json: no le pregunta a git por los commits de ese otro repositorio.
    const inner = path.join(TMP, 'dentro-de-git'); fs.mkdirSync(path.join(inner, 'software', 'x'), { recursive: true });
    git(inner, 'init', '-q'); fs.writeFileSync(path.join(inner, 'software', 'x', 'package.json'), '{"version":"7.7.7"}');
    assert.equal(softwareVersion(path.join(inner, 'software', 'x')), '7.7.7');
    ok('una versión instalada dice la de su package.json aunque su carpeta esté dentro de un repositorio de git ajeno');
  }

  step('Reglas de la red: quién puede publicar y qué versión');
  {
    const founder = newWallet(), node = newWallet(), pub = newWallet(), other = newWallet();
    const k = new Kernel({ chain: 'test', time: 1_800_000_000_000, founder: founder.address, params: { ...DEFAULT_PARAMS, minStake: 1000 * U }, alloc: { [founder.address]: 10_000 * U, [pub.address]: 1000 * U, [other.address]: 1000 * U }, validators: { [node.address]: 5000 * U }, rootBlob: zipDir(path.join(REPO, 'root')).toString('base64') });
    const nonces = new Map();
    let now = k.time;
    const call = (w, method, args = {}, { blob, after = 1000 } = {}) => {
      const nn = (nonces.get(w.address) ?? 0) + 1;
      now += after;
      const { block, exec } = k.build([signTx('test', { service: 'root', method, args, nonce: nn, blob }, w)], node.address, now);
      if (!exec.receipts.length) return { ok: false, error: 'not_included' };
      nonces.set(w.address, nn);
      k.validate(block, { checkTime: false });
      k.commit(block, exec, { round: 0, sigs: [{ from: node.address, sig: sign(voteBody('test', { t: 'precommit', height: block.height, round: 0, block: block.hash }), node) }] });
      return exec.receipts[0];
    };
    const deploy = (w, z) => call(w, 'deploy', { codeHash: sha256(z), size: z.length }, { blob: z.toString('base64') });
    const v1 = fakeVersion('1.0.1'), v2 = fakeVersion('1.0.2');
    const app = deploy(pub, v1.zip).result.service, otherApp = deploy(other, fakeVersion('1.0.9').zip).result.service;
    const verdict = (running = '1.0.0', bad = []) => updateVerdict({ release: k.get('root', 'release'), publisher: k.get('root', 'publisher'), running, blockTime: k.time, bad });

    assert.equal(call(pub, 'release', { ...NOTED, service: app, version: '1.0.1' }).error, 'not_publisher');
    assert.equal(k.get('root', 'release'), undefined); assert.match(verdict(), /no hay ninguna versión/);
    ok('sin cartera autorizada, `release` falla (not_publisher) y no hay nada que instalar');

    for (const data of [null, 'w' + '1'.repeat(64), [], {}, { delayHours: 0 }, { wallet: undefined, delayHours: 0 }, { wallet: 'none' }, { wallet: pub.address.slice(1) }, { wallet: [pub.address] }, { wallet: pub.address, delayHours: -1 },
      { wallet: pub.address, delayHours: 721 }, { wallet: pub.address, delayHours: 1.5 }, { wallet: pub.address, delayHours: '0' }, { wallet: pub.address, delayHours: null }, { wallet: pub.address, delayHours: 0, extra: 1 }, { wallet: null, since: 5 }]) {
      assert.equal(call(founder, 'propose', { kind: 'publisher', data }).error, 'bad_publisher', JSON.stringify(data));
    }
    assert.equal(call(other, 'propose', { kind: 'publisher', data: { wallet: other.address } }).error, 'not_staker');
    ok('la propuesta `publisher` se valida entera (una cartera o null, 0–720 horas, ni un campo de más) y solo la propone quien tiene stake');

    const p1 = call(founder, 'propose', { kind: 'publisher', data: { wallet: pub.address } });
    assert.equal(p1.result.status, 'passed');
    assert.deepEqual(k.get('root', 'publisher'), { wallet: pub.address, delayHours: 0, since: k.time });
    assert.deepEqual(k.get('root', 'prop:' + p1.result.id).before, { wallet: null, delayHours: 0 });
    ok('aprobada por más de 2/3, queda `publisher = { wallet, delayHours: 0, since }` (el plazo es 0 si no se dice) y la propuesta recuerda lo que había');

    assert.equal(call(other, 'release', { ...NOTED, service: otherApp, version: '1.0.1' }).error, 'not_publisher');
    assert.equal(call(pub, 'release', { ...NOTED, service: otherApp, version: '1.0.1' }).error, 'not_app_owner');
    for (const service of ['root', 'svc:' + app, app.slice(1), [app], undefined, 's' + '0'.repeat(24)]) assert.ok(['bad_release', 'not_app_owner'].includes(call(pub, 'release', { ...NOTED, service, version: '1.0.1' }).error), String(service));
    for (const version of ['1.0', '1.0.1.0', '01.0.1', '1.0.01', 'v1.0.1', '1.0.1-rc', '1.0.x', '10000.0.1', '1.0.1234567890', '', 101, ['1.0.1'], null, undefined]) assert.equal(call(pub, 'release', { ...NOTED, service: app, version }).error, 'bad_version', String(version));
    ok('una cartera sin autorizar no publica; la autorizada solo señala una app SUYA y una versión con forma mayor.menor.N');

    const r1 = call(pub, 'release', { ...NOTED, service: app, version: '1.0.1' });
    assert.equal(r1.ok, true, r1.error);
    assert.deepEqual(k.get('root', 'release'), { codeHash: v1.codeHash, size: v1.zip.length, version: '1.0.1', by: pub.address, service: app, time: k.time, n: 1, ...NOTED });
    assert.deepEqual(r1.result.root, NOTED.root);
    assert.equal(verdict(), null);
    ok('la cartera autorizada publica: `release = { codeHash, size, version, by, service, time, n, tree, root: { codeHash, size } }`, y un nodo en la 1.0.0 la instalaría');

    // Las dos huellas que se anotan se validan enteras: son lo que después se compara con unos bytes.
    const H = 'ab'.repeat(32), maxZip = k.params().maxZipKb * 1024;
    for (const tree of [undefined, null, '', 'AB'.repeat(32), H.slice(1), H + 'a', 'g'.repeat(64), 5, [H], { H }]) assert.equal(call(pub, 'release', { service: app, version: '1.0.2', root: NOTED.root, tree }).error, 'bad_release_content', 'tree ' + JSON.stringify(tree));
    for (const root of [undefined, null, H, [], [H, 4096], {}, { codeHash: H }, { size: 4096 }, { codeHash: H, size: 4096, extra: 1 }, { codeHash: H.toUpperCase(), size: 4096 }, { codeHash: H.slice(2), size: 4096 }, { codeHash: [H], size: 4096 },
      { codeHash: H, size: 0 }, { codeHash: H, size: -1 }, { codeHash: H, size: 1.5 }, { codeHash: H, size: '4096' }, { codeHash: H, size: maxZip + 1 }, { codeHash: H, size: null }]) {
      assert.equal(call(pub, 'release', { service: app, version: '1.0.2', tree: H, root }).error, 'bad_release_content', 'root ' + JSON.stringify(root));
    }
    assert.equal(k.get('root', 'release').n, 1);
    ok('`release` exige la huella del contenido (`tree`) y la del zip de reglas y web (`root: { codeHash, size }`): hex de 64, tamaño entero entre 1 y el máximo de un zip, ni un campo de más (bad_release_content)');

    // Anotar la huella de unas reglas NO las propone ni las aplica, y publicar no da ningún derecho a proponer.
    const rootBefore = k.get('root', 'svc:root');
    assert.equal(k.get('root', 'gov:next'), p1.result.id + 1);
    assert.equal(k.get('root', 'staked:' + pub.address), undefined);
    const reason = 'Motivo desarrollado para que la propuesta sea válida: se describe qué ocurre, a qué afecta y qué se pretende hacer con ello.';
    const rootZip = zipDir(path.join(REPO, 'root'));
    for (const w of [pub, other]) {
      for (const [kind, data] of [['params', { baseFee: 300 }], ['token', { name: 'Libre', symbol: 'LIB' }], ['publisher', { wallet: w.address }], ['publisher', { wallet: null }], ['protocol', { version: 2, height: k.height + 500 }], ['protocol', { cancel: true }],
        ['halt', { category: 'other', reason }], ['halt_extend', { reason }], ['erase', { targets: [{ kind: 'service', id: app }], category: 'other', reason }], ['otra', {}]]) {
        assert.equal(call(w, 'propose', { kind, data }).error, 'not_staker', `${w === pub ? 'publicadora' : 'otra'}: ${kind}`);
      }
      assert.equal(call(w, 'propose', { kind: 'upgrade', data: { codeHash: sha256(rootZip), size: rootZip.length } }, { blob: rootZip.toString('base64') }).error, 'not_staker');
      assert.equal(call(w, 'vote', { id: p1.result.id, yes: true }).error, 'proposal_closed');
    }
    assert.deepEqual([k.get('root', 'gov:next'), k.get('root', 'svc:root')], [p1.result.id + 1, rootBefore]);
    ok('una cartera sin stake, sea la publicadora o no, NO puede proponer nada (ajustes, token, publicadora, protocolo, anulación, parada, prórroga, borrado, reglas y web): `not_staker`; publicar una versión no propone ni aplica nada');

    for (const version of ['1.0.1', '1.0.0', '0.9.9', '0.99.99']) { const r = call(pub, 'release', { ...NOTED, service: app, version }); assert.equal(r.error, 'version_not_newer', version); assert.deepEqual(r.detail, { current: '1.0.1' }); }
    assert.equal(k.get('root', 'release').n, 1);
    assert.match(verdict('1.0.1'), /no es más nueva/); assert.match(verdict('1.0.2'), /no es más nueva/); assert.match(verdict('2.0.0'), /no es más nueva/);
    assert.match(updateVerdict({ release: { ...k.get('root', 'release'), version: '0.0.9' }, publisher: k.get('root', 'publisher'), running: '1.0.0', blockTime: k.time, bad: [] }), /no es más nueva/);
    ok('una versión igual o menor se rechaza en las reglas (version_not_newer); y un nodo nunca retrocede, diga lo que diga el estado');

    // Plazo: con la hora de los bloques, no con el reloj de la máquina.
    assert.equal(call(founder, 'propose', { kind: 'publisher', data: { wallet: pub.address, delayHours: 2 } }).result.status, 'passed');
    assert.equal(call(pub, 'deploy', { codeHash: v2.codeHash, size: v2.zip.length, service: app }, { blob: v2.zip.toString('base64') }).ok, true);
    assert.equal(call(pub, 'release', { ...NOTED, service: app, version: '1.0.2' }).ok, true);
    const published = k.get('root', 'release').time;
    assert.match(verdict('1.0.1'), /plazo/);
    call(founder, 'transfer', { to: other.address, amount: 1 }, { after: 2 * HOUR - 5000 });
    assert.ok(k.time < published + 2 * HOUR); assert.match(verdict('1.0.1'), /plazo/);
    assert.match(updateVerdict({ release: k.get('root', 'release'), publisher: k.get('root', 'publisher'), running: '1.0.1', blockTime: undefined, bad: [] }), /plazo/);
    { // Retirar la autorización y devolvérsela después a la misma cartera no resucita lo que publicó antes.
      const rel = k.get('root', 'release'), pub = k.get('root', 'publisher');
      assert.match(updateVerdict({ release: rel, publisher: { ...pub, since: rel.time + 1 }, running: '0.0.1', blockTime: rel.time + 10 * 3600000 * 1000, bad: [] }), /antes de la autorización vigente/);
      assert.match(updateVerdict({ release: rel, publisher: { wallet: pub.wallet, delayHours: 0 }, running: '0.0.1', blockTime: rel.time + 1, bad: [] }), /antes de la autorización vigente/);
    }
    call(founder, 'transfer', { to: other.address, amount: 1 }, { after: 5000 });
    assert.ok(k.time >= published + 2 * HOUR); assert.equal(verdict('1.0.1'), null);
    ok('con plazo de 2 horas, la versión no se instala hasta que un bloque lleva una hora 2 horas posterior a la publicación');

    assert.match(verdict('1.0.1', [v2.codeHash]), /fallida/); assert.match(verdict('1.0.1', null), /bad\.json/);
    ok('una versión marcada como fallida en el nodo no se instala; si la lista de fallidas no se puede leer, tampoco');

    // Retirar la autorización cancela lo publicado y no instalado; autorizar a otra cartera, también.
    assert.equal(call(founder, 'propose', { kind: 'publisher', data: { wallet: other.address } }).result.status, 'passed');
    assert.match(verdict('1.0.1'), /no es hoy la cartera autorizada/);
    const none = call(founder, 'propose', { kind: 'publisher', data: { wallet: null } });
    assert.equal(none.result.status, 'passed'); assert.equal(k.get('root', 'publisher'), undefined);
    assert.deepEqual(k.get('root', 'prop:' + none.result.id).before, { wallet: other.address, delayHours: 0 });
    assert.match(verdict('1.0.1'), /no es hoy la cartera autorizada/);
    assert.equal(call(pub, 'release', { ...NOTED, service: app, version: '1.0.3' }).error, 'not_publisher');
    ok('retirar la autorización (wallet: null), o dársela a otra cartera, cancela la versión publicada y aún no instalada');

    // Un zip con rutas que se salen ni siquiera llega al registro: el núcleo no lo admite como app.
    for (const name of ['../fuera.js', 'a/../../fuera.js', '/tmp/fuera.js']) assert.equal(deploy(pub, fakeVersion('1.0.4', { [name]: strToU8('x') }).zip).error, 'bad_zip_path', name);
    ok('un zip con rutas absolutas o con «..» no se puede publicar (bad_zip_path): no llega al almacén de ningún nodo');
  }

  step('La instalación, con zips construidos como ataques');
  {
    const pubW = 'w' + 'a'.repeat(64);
    const state = (v) => ({ release: { codeHash: v.codeHash, size: v.zip.length, version: v.version, by: pubW, service: 's' + '0'.repeat(24), time: 1_999_999_000_000, n: 1 }, publisher: { wallet: pubW, delayHours: 0, since: 1 } });
    const good = fakeVersion('1.0.1');
    {
      const p = pocket('bolsillo-bien', { ...state(good), zips: [good] });
      for (let i = 0; i < 6; i++) p.updater.check(); // seis comprobaciones a la vez: tras cada bloque y por el temporizador
      await settle(p);
      for (let i = 0; i < 3; i++) p.updater.check(); // y otras tres con la versión ya instalada
      await settle(p);
      assert.equal(p.logs.filter((l) => /instalando la versión 1\.0\.1/.test(l)).length, 1, p.logs.join('\n'));
      assert.deepEqual(p.exits, [EXIT_UPDATE]);
      assert.deepEqual(readCurrent(p.dir), { codeHash: good.codeHash, version: '1.0.1', previous: null });
      assert.deepEqual(entries(p.dir), [good.codeHash, 'current.json'].sort());
      const dest = versionDir(p.dir, good.codeHash);
      assert.equal((fs.statSync(path.join(dest, 'bin', 'webchain.js')).mode & 0o777).toString(8), '644');
      assert.ok(fs.statSync(path.join(dest, 'node_modules')).isDirectory() && !fs.lstatSync(path.join(dest, 'node_modules')).isSymbolicLink() && fs.existsSync(path.join(dest, 'node_modules', 'fflate', 'package.json')));
      ok('nueve comprobaciones seguidas instalan UNA vez: carpeta por huella, ficheros 0644, dependencias copiadas (no enlazadas), current.json y salida con el código 76');
      assert.deepEqual(chooseVersion(p.dir, { root: REPO, version: '1.0.0' }), { root: dest, version: '1.0.1', codeHash: good.codeHash });
      assert.equal(chooseVersion(p.dir, { root: REPO, version: '1.0.1' }).codeHash, null); assert.equal(chooseVersion(p.dir, { root: REPO, version: '2.0.0' }).codeHash, null);
      ok('el lanzador elige la versión instalada solo si es MAYOR que su propio programa (una actualización a mano no queda tapada)');
      rollBack(p.dir, good.codeHash);
      assert.deepEqual(readBad(p.dir), [good.codeHash]); assert.equal(readCurrent(p.dir), null); assert.equal(chooseVersion(p.dir, { root: REPO, version: '1.0.0' }).codeHash, null);
      p.updater.check(); await settle(p);
      const again = pocket('bolsillo-bien', { ...state(good) }); again.updater.check(); await settle(again);
      assert.equal(again.logs.filter((l) => /instalando/.test(l)).length, 0); assert.ok(again.logs.some((l) => /marcó como fallida/.test(l)), again.logs.join('\n'));
      ok('vuelta atrás: la versión queda en bad.json, deja de ser la vigente y el nodo no la reinstala');
    }
    {
      // Sin lanzador vivo (su proceso padre ya no es quien lo arrancó), el nodo instala pero no se para solo.
      const p = pocket('bolsillo-sin-lanzador', { ...state(good), zips: [good], launcher: 999999 });
      p.updater.check(); await settle(p);
      assert.deepEqual(p.exits, []); assert.equal(readCurrent(p.dir).codeHash, good.codeHash); assert.ok(p.logs.some((l) => /el lanzador de este nodo ya no existe/.test(l)));
      ok('si el lanzador ha muerto, el nodo no termina (nadie lo relanzaría): lo dice y sigue');
    }
    const outside = path.join(TMP, 'FUERA');
    const attacks = [
      ['una ruta con «..» que sale de la carpeta', fakeVersion('1.0.1', { '../../../FUERA': strToU8('x') }), /no se puede abrir|ruta/],
      ['una ruta con «..» en medio', fakeVersion('1.0.1', { 'src/../../../../FUERA': strToU8('x') }), /no se puede abrir|ruta/],
      ['una ruta absoluta', fakeVersion('1.0.1', { [outside]: strToU8('x') }), /no se puede abrir|ruta/],
      ['una ruta con barra invertida', fakeVersion('1.0.1', { 'src\\..\\..\\FUERA': strToU8('x') }), /ruta que no se admite/],
      ['dependencias dentro del zip (node_modules/)', fakeVersion('1.0.1', { 'node_modules/fflate/index.js': strToU8('x') }), /ruta que no se admite/],
      ['un package.json cuya versión no es la declarada', fakeVersion('1.0.1', {}, '1.0.0'), /dice la versión "1\.0\.0" y la publicada es 1\.0\.1/],
      ['un programa que no dice la versión publicada', fakeVersion('1.0.1', { 'bin/webchain.js': strToU8('console.log("9.9.9")') }), /no arranca/],
      ['un programa que termina mal', fakeVersion('1.0.1', { 'bin/webchain.js': strToU8('console.log("1.0.1"); process.exit(2)') }), /no arranca/],
      ['un zip sin package-lock.json', (() => { const z = Buffer.from(zipSync({ 'index.html': strToU8('x'), 'package.json': strToU8('{"version":"1.0.1"}'), 'bin/webchain.js': strToU8('console.log("1.0.1")') })); return { zip: z, codeHash: sha256(z), version: '1.0.1' }; })(), /package-lock/],
    ];
    for (const [i, [what, v, why]] of attacks.entries()) {
      const p = pocket('bolsillo-ataque-' + i, { ...state(v), zips: [v] });
      p.updater.check(); await settle(p); p.updater.check(); await settle(p);
      assert.ok(p.logs.some((l) => /NO se instala/.test(l) && why.test(l)), `${what}: ${p.logs.join(' | ')}`);
      assert.equal(p.logs.filter((l) => /instalando/.test(l)).length, 1, what + ': se ha reintentado algo que no puede salir bien');
      assert.deepEqual(entries(p.dir), [], what + ': ha quedado algo en software/');
      assert.deepEqual(p.exits, []); assert.equal(readCurrent(p.dir), null);
      assert.deepEqual(fs.readdirSync(p.dir).sort(), ['blobs', 'software'], what + ': ha escrito fuera de su carpeta');
    }
    assert.ok(!fs.existsSync(outside) && !fs.existsSync(path.join(os.tmpdir(), 'FUERA')) && !fs.existsSync(path.join(TMP, '..', 'FUERA')));
    ok(`${attacks.length} zips maliciosos (rutas con «..», absolutas o con «\\», node_modules dentro, versión que no es la declarada, programa que no arranca): ninguno se instala ni escribe fuera de su carpeta, y no se reintentan`);
    {
      // El zip del almacén no tiene la huella publicada (disco dañado, o aún no ha llegado): no es culpa de la versión.
      const p = pocket('bolsillo-huella', { ...state(good), zips: [] });
      fs.writeFileSync(path.join(p.dir, 'blobs', good.codeHash + '.zip'), fakeVersion('1.0.1', { 'otro.txt': strToU8('x') }).zip);
      p.updater.check(); await settle(p);
      assert.ok(p.logs.some((l) => /no tiene la huella publicada/.test(l) && /se reintenta/.test(l)), p.logs.join(' | ')); assert.deepEqual(entries(p.dir), []); assert.deepEqual(p.exits, []);
      p.updater.check(); await settle(p);
      assert.equal(p.logs.filter((l) => /instalando/.test(l)).length, 1, 'se ha reintentado sin esperar');
      fs.writeFileSync(path.join(p.dir, 'blobs', good.codeHash + '.zip'), good.zip);
      await until(async () => { p.updater.check(); await settle(p); return p.exits.length === 1; }, 'reintento tras la espera', 15_000);
      assert.equal(readCurrent(p.dir).codeHash, good.codeHash);
      ok('un zip del almacén que no tiene la huella publicada no se desempaqueta; se reintenta más tarde, con espera, y entonces se instala');
    }
    {
      // Apagado, no hace nada; y lo que el estado diga al terminar de instalar es lo que cuenta.
      const p = pocket('bolsillo-apagado', { ...state(good), zips: [good] });
      p.state.enabled = false; p.updater.check(); await settle(p);
      assert.deepEqual([p.logs.length, entries(p.dir).length, p.exits.length], [0, 0, 0]);
      p.state.enabled = true; p.updater.check(); p.state.publisher = undefined; // se retira la autorización mientras instala
      await settle(p);
      assert.deepEqual(p.exits, []); assert.equal(readCurrent(p.dir), null); assert.ok(p.logs.some((l) => /ya no es la que toca/.test(l)), p.logs.join(' | '));
      ok('con el ajuste apagado no se instala nada; y si la autorización se retira mientras se instala, la versión no llega a arrancarse');
    }
  }

  step('El lanzador, con programas de mentira');
  {
    // Un «programa» es una carpeta con package.json y bin/webchain.js. Cada uno apunta que ha arrancado y hace lo que se le diga.
    const X = 'ab'.repeat(32);
    const program = (root, version, body) => {
      fs.mkdirSync(path.join(root, 'bin'), { recursive: true });
      fs.writeFileSync(path.join(root, 'package.json'), JSON.stringify({ version }));
      fs.writeFileSync(path.join(root, 'bin', 'webchain.js'), `const fs = require('node:fs'), path = require('node:path');\nconst dir = process.argv[process.argv.indexOf('--dir') + 1], runs = path.join(dir, 'arranques');\nconst n = fs.existsSync(runs) ? fs.readFileSync(runs, 'utf8').split('\\n').filter(Boolean).length : 0;\nfs.appendFileSync(runs, ${JSON.stringify(version)} + '\\n');\n${body}\n`);
    };
    const scene = (name, ownBody, installedBody) => {
      const dir = path.join(TMP, name), own = { root: path.join(TMP, name + '-propio'), version: '1.0.0' };
      fs.mkdirSync(dir, { recursive: true });
      program(own.root, '1.0.0', ownBody);
      if (installedBody) { program(versionDir(dir, X), '1.0.5', installedBody); writeCurrent(dir, { codeHash: X, version: '1.0.5', previous: null }); }
      const logs = [];
      return { dir, own, logs, runs: () => fs.readFileSync(path.join(dir, 'arranques'), 'utf8').trim().split('\n'), go: () => runLauncher({ dir, password: 'la-contraseña-del-nodo', own, log: (l) => logs.push(l) }) };
    };
    const OK = 'setTimeout(() => process.exit(0), 150);', FAIL = 'process.exit(1);';
    {
      const sc = scene('lanza-contraseña', `fs.writeFileSync(path.join(dir, 'visto.json'), JSON.stringify({ argv: process.argv.slice(2), fd: process.env.WEBCHAIN_PASSWORD_FD, pipe: fs.readFileSync(3, 'utf8'), env: Object.keys(process.env).filter((k) => /^WEBCHAIN_(PASSWORD$|NEW|LAUNCHER)/.test(k)) })); ${OK}`);
      process.env.WEBCHAIN_PASSWORD = 'la-contraseña-del-nodo'; process.env.WEBCHAIN_NEW_PASSWORD = 'otra-cosa-123';
      const code = await sc.go();
      delete process.env.WEBCHAIN_PASSWORD; delete process.env.WEBCHAIN_NEW_PASSWORD;
      assert.equal(code, 0);
      assert.deepEqual(JSON.parse(fs.readFileSync(path.join(sc.dir, 'visto.json'), 'utf8')), { argv: ['start', '--dir', sc.dir, '--child'], fd: '3', pipe: 'la-contraseña-del-nodo', env: [] });
      ok('arranca `start --dir <dir> --child` y le pasa la contraseña por una tubería: no va en su entorno ni en sus argumentos; si el nodo termina con 0, el lanzador también');
    }
    {
      const sc = scene('lanza-propio-falla', 'process.exit(7);');
      assert.equal(await sc.go(), 7); assert.deepEqual(sc.runs(), ['1.0.0']);
      ok('si el programa propio termina mal, el lanzador termina con su mismo código: no es un supervisor');
    }
    {
      // 76: el nodo ha instalado una versión (aquí lo hace el programa de mentira) y pide arrancarla. 75: reparación, la misma.
      const sc = scene('lanza-76', `if (n === 0) { fs.mkdirSync(path.join(dir, 'software'), { recursive: true }); fs.renameSync(path.join(dir, 'preparada'), path.join(dir, 'software', '${X}')); fs.writeFileSync(path.join(dir, 'software', 'current.json'), JSON.stringify({ codeHash: '${X}', version: '1.0.5', previous: null })); process.exit(${EXIT_UPDATE}); } ${OK}`);
      program(path.join(sc.dir, 'preparada'), '1.0.5', `if (n === 1) process.exit(${EXIT_REPAIR}); ${OK}`);
      assert.equal(await sc.go(), 0); assert.deepEqual(sc.runs(), ['1.0.0', '1.0.5', '1.0.5']);
      ok('código 76: vuelve a elegir y arranca la versión recién instalada; código 75 (reparación de rama): relanza la misma');
    }
    {
      const sc = scene('lanza-vuelta-atras', OK, FAIL);
      assert.equal(await sc.go(), 0); assert.deepEqual(sc.runs(), ['1.0.5', '1.0.5', '1.0.5', '1.0.0']);
      assert.deepEqual(readBad(sc.dir), [X]); assert.equal(readCurrent(sc.dir), null);
      ok('una versión instalada que muere 3 veces al arrancar: queda en bad.json y se arranca la anterior, que sí arranca');
    }
    {
      // El mismo síntoma con otra causa: lo que falla es el entorno (puerto ocupado, disco, otro nodo en el directorio).
      // La versión anterior tampoco arranca: la nueva no tenía la culpa y no puede quedar marcada para siempre.
      const sc = scene('lanza-entorno', FAIL, FAIL);
      assert.equal(await sc.go(), 1); assert.deepEqual(sc.runs(), ['1.0.5', '1.0.5', '1.0.5', '1.0.0']);
      assert.deepEqual(readBad(sc.dir), []); assert.deepEqual(readCurrent(sc.dir), { codeHash: X, version: '1.0.5', previous: null });
      assert.ok(sc.logs.some((l) => /la versión anterior tampoco arranca/.test(l)));
      ok('si la versión anterior TAMPOCO arranca, el fallo no es de la nueva: se le quita la marca, todo queda como estaba y el lanzador termina con el error');
    }
  }

  step('`webchain release`: mismo commit, mismo zip');
  makePub();
  const V1 = softwareVersionOf(PUB);
  let rel1;
  {
    assert.equal(V1, '9000.0.1'); assert.equal(softwareVersion(PUB), V1);
    rel1 = buildRelease(PUB);
    const clone = path.join(TMP, 'otra-copia'); git(TMP, 'clone', '-q', PUB, clone);
    fs.appendFileSync(path.join(PUB, 'src', 'node.js'), '\n// cambio sin confirmar: no viaja\n'); // la carpeta, tocada; el commit, no
    const again = buildRelease(PUB), fromClone = buildRelease(clone);
    git(PUB, 'checkout', '-q', '--', 'src/node.js');
    assert.equal(again.codeHash, rel1.codeHash); assert.equal(fromClone.codeHash, rel1.codeHash); assert.ok(again.dirty && !rel1.dirty && rel1.zip.equals(fromClone.zip));
    ok(`el zip sale del commit: dos veces, desde otra copia del mismo commit y con cambios sin confirmar, los mismos bytes (${rel1.codeHash.slice(0, 12)}…, ${Math.ceil(rel1.zip.length / 1024)} KB, ${rel1.files} ficheros)`);
    const { unzipSync } = await import('fflate');
    const names = Object.keys(unzipSync(new Uint8Array(rel1.zip)));
    assert.ok(names.includes('package-lock.json') && names.includes('bin/webchain.js') && names.includes('src/update.js') && names.includes('root/logic/apps.js') && names.includes('index.html'));
    assert.deepEqual(names.filter((f) => !f.startsWith('root/') && /^(ledger|docs|test|node_modules)\/|^\.|\/\.|\.md$|(^|\/)node\.json$|(^|\/)wallets\//.test(f)), []);
    // La carpeta de la web viaja entera: también su documentación en Markdown (antes se quedaba fuera por llamarse .md).
    assert.ok(names.includes('root/docs/index.json') && names.some((f) => /^root\/docs\/es\/.+\.md$/.test(f)), 'la versión no lleva la documentación de la web');
    assert.equal(JSON.parse(Buffer.from(unzipSync(new Uint8Array(rel1.zip))['package.json']).toString()).version, V1);
    assert.ok(rel1.files <= K.MAX_FILES && rel1.zip.length <= DEFAULT_PARAMS.maxZipKb * 1024);
    ok('lleva el programa, package.json con la versión sellada y package-lock.json; no lleva pruebas, documentación, la app del Ledger, ficheros con punto ni claves; y cabe en una app');

    // Las reglas y la web del commit viajan dentro, como `root.zip`: el mismo zip que propone `webchain propose upgrade root`.
    const inner = Buffer.from(unzipSync(new Uint8Array(rel1.zip))['root.zip']);
    const byHand = zipDir(path.join(PUB, 'root')); // lo que arma `webchain propose upgrade root` (bin/webchain.js: packed → zipDir)
    assert.ok(inner.equals(byHand) && inner.equals(rel1.root.zip));
    assert.deepEqual([rel1.root.codeHash, rel1.root.size], [sha256(byHand), byHand.length]);
    assert.deepEqual([again.root.codeHash, fromClone.root.codeHash, again.tree, fromClone.tree], [rel1.root.codeHash, rel1.root.codeHash, rel1.tree, rel1.tree]);
    assert.ok(byHand.length <= DEFAULT_PARAMS.maxZipKb * 1024 && /^[0-9a-f]{64}$/.test(rel1.tree));
    ok(`la versión lleva dentro \`root.zip\`, y su huella (${rel1.root.codeHash.slice(0, 12)}…) es la del zip que da \`webchain propose upgrade root\` sobre el mismo commit: mismos bytes, desde esta copia y desde otra`);
    // La carpeta root/ tiene que ser la del commit: si no, la huella anotada no sería la de ningún commit.
    fs.appendFileSync(path.join(PUB, 'root', 'index.html'), '\n<!-- sin confirmar -->\n');
    assert.throws(() => buildRelease(PUB), (e) => e.key === 'cli.release.root_differs' && e.vars.file === 'root/index.html');
    git(PUB, 'checkout', '-q', '--', 'root/index.html');
    fs.writeFileSync(path.join(PUB, 'root', 'de-mas.js'), '// sin seguimiento\n');
    assert.throws(() => buildRelease(PUB), (e) => e.key === 'cli.release.root_differs' && e.vars.file === 'root/de-mas.js');
    fs.rmSync(path.join(PUB, 'root', 'de-mas.js'));
    assert.equal(buildRelease(PUB).codeHash, rel1.codeHash);
    ok('si la carpeta root/ no es exactamente la del commit (un cambio sin confirmar, un fichero de más), no se arma ninguna versión');
    // La huella del contenido no depende del sello de versión ni de lo que no viaja.
    const docs = path.join(TMP, 'solo-docs'); git(TMP, 'clone', '-q', PUB, docs);
    for (const [k2, v] of [['user.name', 'prueba'], ['user.email', 'prueba@localhost'], ['commit.gpgsign', 'false']]) git(docs, 'config', k2, v);
    fs.writeFileSync(path.join(docs, 'NOTAS.md'), '# notas\n'); fs.mkdirSync(path.join(docs, 'test'), { recursive: true }); fs.writeFileSync(path.join(docs, 'test', 'nueva.js'), '// una prueba\n');
    git(docs, 'add', '-A'); git(docs, 'commit', '-q', '-m', 'solo documentación y pruebas');
    const relDocs = buildRelease(docs);
    assert.ok(relDocs.version !== rel1.version && relDocs.codeHash !== rel1.codeHash && relDocs.tree === rel1.tree && relDocs.root.codeHash === rel1.root.codeHash);
    fs.appendFileSync(path.join(docs, 'src', 'version.js'), '\n// un cambio de verdad\n'); git(docs, 'add', '-A'); git(docs, 'commit', '-q', '-m', 'cambia el programa');
    const relSrc = buildRelease(docs);
    assert.ok(relSrc.tree !== rel1.tree && relSrc.root.codeHash === rel1.root.codeHash);
    fs.appendFileSync(path.join(docs, 'root', 'style.css'), '\n/* un cambio en la web */\n'); git(docs, 'add', '-A'); git(docs, 'commit', '-q', '-m', 'cambia la web');
    const relRoot = buildRelease(docs);
    assert.ok(relRoot.tree !== relSrc.tree && relRoot.root.codeHash !== rel1.root.codeHash);
    ok('la huella del contenido (`tree`) es la misma tras un commit que solo toca un .md o un fichero de test/ (aunque la versión suba), y cambia si cambia un fichero de src/ o de root/');
  }

  step('Lo que la web ofrece proponer (root/offers.js), con estados construidos');
  {
    const W = 'w' + '1'.repeat(64), X = 'w' + '2'.repeat(64), svc = 's' + '0'.repeat(24), now = 1_900_000_000_000;
    const hNew = 'aa'.repeat(32), hCur = 'bb'.repeat(32);
    const base = () => ({ publisher: { wallet: W, delayHours: 0, since: 1000 }, release: { codeHash: 'cc'.repeat(32), version: '1.0.5', by: W, service: svc, time: 2000, n: 3, tree: 'dd'.repeat(32), root: { codeHash: hNew, size: 10 } },
      root: { codeHash: hCur, size: 9, version: 4 }, protocol: { version: 3, supported: 3, next: null } });
    const tweak = (f) => { const S = base(); f(S); return S; };
    const prop = (kind, data, more = {}) => ({ id: 7, kind, data, status: 'open', expires: now + 1000, ...more });
    assert.deepEqual(rootOffer(base(), [], now), { codeHash: hNew, size: 10, service: svc, version: '1.0.5', protocolFirst: null });
    assert.equal(protocolOffer(base(), [], now), null);
    // (iv) Solo la versión VIGENTE: publicada por la cartera autorizada hoy y bajo la autorización de hoy.
    for (const [what, f] of [['sin cartera autorizada', (S) => { S.publisher = null; }], ['publicada por una cartera que ya no es la autorizada', (S) => { S.publisher.wallet = X; }],
      ['publicada antes de la autorización vigente', (S) => { S.publisher.since = 2001; }], ['autorización sin fecha', (S) => { delete S.publisher.since; }], ['sin versión publicada', (S) => { S.release = null; }],
      ['versión antigua, sin huella de reglas', (S) => { delete S.release.root; }], ['huella con mala forma', (S) => { S.release.root.codeHash = 'zz'; }], ['tamaño con mala forma', (S) => { S.release.root.size = '10'; }],
      ['servicio con mala forma', (S) => { S.release.service = '../x'; }], ['las reglas publicadas ya son las vigentes', (S) => { S.root.codeHash = hNew; }]]) {
      assert.equal(rootOffer(tweak(f), [], now), null, what);
    }
    assert.equal(releaseInForce(tweak((S) => { S.publisher.since = 2000; })).version, '1.0.5'); // publicada en el mismo instante de la autorización: vale (como en src/update.js)
    assert.equal(rootOffer(base(), [prop('upgrade', { codeHash: hNew, size: 10 })], now), null);
    assert.notEqual(rootOffer(base(), [prop('upgrade', { codeHash: hCur, size: 9 }), prop('upgrade', { codeHash: hNew, size: 10 }, { status: 'expired' }), prop('upgrade', { codeHash: hNew, size: 10 }, { status: 'rejected' }),
      prop('upgrade', { codeHash: hNew, size: 10 }, { expires: now - 1 }), prop('protocol', { version: 4, height: 9 })], now), null);
    ok('reglas y web: se ofrecen solo si la última versión es de la cartera autorizada hoy y posterior a su autorización, anota la huella, es distinta de la vigente y no hay ya una propuesta abierta con ella (una cerrada o caducada no cuenta)');
    // La etiqueta de cada propuesta `upgrade`: ¿su huella es la de la versión publicada VIGENTE, o va a mano?
    assert.deepEqual(upgradeMatch(base(), prop('upgrade', { codeHash: hNew, size: 10 })), { published: true, version: '1.0.5' });
    for (const more of [{ status: 'passed' }, { status: 'rejected' }, { status: 'expired' }, { expires: now - 1 }]) assert.deepEqual(upgradeMatch(base(), prop('upgrade', { codeHash: hNew, size: 10 }, more)), { published: true, version: '1.0.5' }); // abierta o ya cerrada
    assert.deepEqual(upgradeMatch(tweak((S) => { S.root.codeHash = hNew; }), prop('upgrade', { codeHash: hNew, size: 10 }, { status: 'passed' })), { published: true, version: '1.0.5' }); // ya aplicada: sigue siendo la publicada
    assert.deepEqual(upgradeMatch(tweak((S) => { S.publisher.since = 2000; }), prop('upgrade', { codeHash: hNew, size: 10 })), { published: true, version: '1.0.5' });
    assert.deepEqual(upgradeMatch(base(), prop('upgrade', { codeHash: hCur, size: 9 })), { published: false }); // hay versión vigente, con otra huella
    assert.deepEqual(upgradeMatch(base(), prop('upgrade', { codeHash: 'cc'.repeat(32), size: 9 })), { published: false }); // la huella del software de los nodos no es la de las reglas
    for (const [what, f] of [['sin cartera autorizada', (S) => { S.publisher = null; }], ['publicada por una cartera que ya no es la autorizada', (S) => { S.publisher.wallet = X; }],
      ['publicada antes de la autorización vigente', (S) => { S.publisher.since = 2001; }], ['autorización sin fecha', (S) => { delete S.publisher.since; }], ['sin versión publicada', (S) => { S.release = null; }],
      ['versión antigua, sin huella de reglas', (S) => { delete S.release.root; }], ['huella de reglas que no es un objeto', (S) => { S.release.root = hNew; }]]) {
      assert.deepEqual(upgradeMatch(tweak(f), prop('upgrade', { codeHash: hNew, size: 10 })), { published: false }, what);
    }
    for (const [what, data] of [['sin huella', {}], ['sin datos', undefined], ['huella que no es texto', { codeHash: 7 }], ['huella con mala forma', { codeHash: 'zz' }]]) assert.deepEqual(upgradeMatch(base(), prop('upgrade', data)), { published: false }, what);
    assert.deepEqual(upgradeMatch(tweak((S) => { S.release.root.codeHash = 'zz'; }), prop('upgrade', { codeHash: 'zz' })), { published: false }); // dos huellas mal formadas e iguales no «coinciden»
    assert.deepEqual(upgradeMatch(tweak((S) => { S.release.version = 105; }), prop('upgrade', { codeHash: hNew })), { published: true, version: '' }); // un número de versión que no es texto no se enseña
    for (const p of [prop('protocol', { version: 4, height: 9 }), prop('params', { baseFee: 1 }), prop('publisher', { wallet: W, delayHours: 0 }), null, undefined]) assert.equal(upgradeMatch(base(), p), null); // no aplica
    assert.deepEqual(upgradeMatch(undefined, prop('upgrade', { codeHash: hNew })), { published: false });
    ok('etiqueta de una propuesta de reglas: «coincide con la versión publicada» solo si su huella es la de la última versión, publicada por la cartera autorizada hoy y bajo su autorización; con otra huella o sin versión vigente, «a mano»; en las demás propuestas, nada');
    // (vi) Protocolo: solo cuando el software entiende uno mayor que el vigente y que el ya programado.
    const P = (protocol) => tweak((S) => { S.protocol = protocol; });
    assert.deepEqual(protocolOffer(P({ version: 3, supported: 4, next: null }), [], now), { version: 4, supported: 4, current: 3 });
    assert.deepEqual(protocolOffer(P({ version: 3, supported: 6, next: null }), [], now), { version: 4, supported: 6, current: 3 }); // de una en una
    for (const protocol of [{ version: 3, supported: 3, next: null }, { version: 4, supported: 3, next: null }, { version: 3, supported: 4, next: { version: 4, height: 99 } }, { version: 3, supported: 5, next: { version: 4, height: 99 } }, undefined, { version: 3 }]) assert.equal(protocolOffer(P(protocol), [], now), null, JSON.stringify(protocol));
    assert.equal(protocolOffer(P({ version: 3, supported: 4, next: null }), [prop('protocol', { version: 4, height: 500 })], now), null);
    assert.notEqual(protocolOffer(P({ version: 3, supported: 4, next: null }), [prop('protocol', { cancel: true, version: 4 }), prop('protocol', { version: 4, height: 500 }, { status: 'expired' }), prop('protocol', { version: 4, height: 500 }, { expires: now - 1 }), prop('upgrade', { codeHash: hNew })], now), null);
    assert.equal(rootOffer(P({ version: 3, supported: 4, next: null }), [], now).protocolFirst, 4);
    ok('protocolo: se ofrece proponer la versión siguiente solo si el software del nodo entiende una mayor que la vigente, no hay una aprobada pendiente y no hay ya una propuesta abierta para ella; y entonces las reglas esperan al protocolo');
    // (iii) Los bytes: solo valen los que tienen exactamente el tamaño y la huella anotados.
    const good = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const offer = { ...rootOffer(base(), [], now), codeHash: await sha256Hex(good), size: good.length };
    const asked = [];
    assert.deepEqual([...await releaseRootBytes(offer, async (p) => { asked.push(p); return good; }, sha256Hex)], [...good]);
    assert.deepEqual(asked, [`/${svc}/root.zip`]); assert.equal(releaseRootPath(offer), `/${svc}/root.zip`);
    const flipped = Uint8Array.from(good); flipped[3] ^= 1;
    for (const [bytes, code] of [[flipped, 'mismatch'], [good.subarray(0, 9), 'mismatch'], [new Uint8Array([...good, 0]), 'mismatch'], [new Uint8Array(0), 'unavailable'], ['no son bytes', 'unavailable'], [null, 'unavailable']]) {
      await assert.rejects(releaseRootBytes(offer, async () => bytes, sha256Hex), (e) => e.code === code, `${code}: ${bytes?.length}`);
    }
    await assert.rejects(releaseRootBytes(offer, async () => { throw new Error('HTTP 451'); }, sha256Hex), (e) => e.code === 'unavailable');
    await assert.rejects(releaseRootBytes({ ...offer, size: 11 }, async () => good, sha256Hex), (e) => e.code === 'mismatch'); // la huella coincide pero el tamaño anotado no
    ok('los bytes de las reglas solo se aceptan si su tamaño y su SHA-256 son los anotados en el estado: un byte cambiado, uno de más o de menos, o nada, y no hay nada que proponer');
  }

  // ══ Red de 3 nodos ═══════════════════════════════════════════════════════════════════════════════════════════
  step('Red de 3 nodos, cada uno arrancado con el lanzador desde este repositorio');
  // Un `npm` falso, delante en el PATH de los nodos: apunta cada llamada y hace lo que diga el fichero `modo`.
  const FAKE = path.join(TMP, 'npm-falso'); fs.mkdirSync(FAKE);
  fs.writeFileSync(path.join(FAKE, 'npm'), `#!/usr/bin/env node
const fs = require('node:fs'), path = require('node:path');
const dir = ${JSON.stringify(FAKE)};
fs.appendFileSync(path.join(dir, 'llamadas'), JSON.stringify({ cwd: process.cwd(), args: process.argv.slice(2), secretos: Object.keys(process.env).filter((k) => /^WEBCHAIN_(PASSWORD|KEY|IMPORT|NEW)/.test(k)) }) + '\\n');
if (fs.readFileSync(path.join(dir, 'modo'), 'utf8').trim() !== 'bien') { console.error('npm ERR! el registro de paquetes no responde'); process.exit(1); }
fs.cpSync(${JSON.stringify(fs.realpathSync(path.join(REPO, 'node_modules')))}, path.join(process.cwd(), 'node_modules'), { recursive: true, verbatimSymlinks: true });
`, { mode: 0o755 });
  fs.writeFileSync(path.join(FAKE, 'modo'), 'falla');
  const npmCalls = () => (fs.existsSync(path.join(FAKE, 'llamadas')) ? fs.readFileSync(path.join(FAKE, 'llamadas'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
  const ENV = { ...process.env, WEBCHAIN_PASSWORD: PW, PATH: `${FAKE}${path.delimiter}${process.env.PATH}` };
  const make = (name, i) => (nodes[name] = { name, dir: path.join(TMP, name), port: PORT + i, url: `http://localhost:${PORT + i}`, log: '' });
  const cli = (nd, ...args) => execFileSync('node', [BIN, '--dir', nd.dir, '--lang', 'es', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: ENV, cwd: TMP });
  const cliTry = (nd, args, { bin = BIN, env = {}, input } = {}) => { const r = spawnSync('node', [bin, '--dir', nd.dir, '--lang', 'es', ...args], { encoding: 'utf8', env: { ...ENV, ...env }, cwd: TMP, input }); return { status: r.status, out: r.stdout + r.stderr }; };
  const api = async (nd, p) => (await fetch(`${nd.url}/_/api/${p}`, { signal: AbortSignal.timeout(4000) })).json();
  const status = (nd) => api(nd, 'status');
  const lockPid = (nd) => readLock(nd.dir)?.pid;
  async function start(nd) {
    nd.proc = spawn('node', [BIN, 'start', '--dir', nd.dir], { stdio: ['ignore', 'pipe', 'pipe'], env: ENV, cwd: TMP });
    nd.exit = new Promise((r) => nd.proc.once('exit', (code) => r(code)));
    nd.proc.stdout.on('data', (c) => { nd.log += c; });
    nd.proc.stderr.on('data', (c) => { nd.log += c; });
    await until(async () => (await status(nd)).chain, `arranque de ${nd.name}`);
  }
  async function stop(nd) { if (!nd.proc) return; nd.proc.kill(); await nd.exit; nd.proc = null; }
  const converged = (list, what) => until(async () => { const s = await Promise.all(list.map(status)); return s.every((x) => x.height === s[0].height && x.results === s[0].results && x.height > 0) && s; }, `convergencia: ${what}`);
  const tune = (nd, more) => { const f = path.join(nd.dir, 'config.json'); fs.writeFileSync(f, JSON.stringify({ ...JSON.parse(fs.readFileSync(f, 'utf8')), updateJitterSeconds: 1, updateRetrySeconds: 2, ...more })); };
  const softwareOf = async (nd) => (await status(nd)).software;
  const count = (text, re) => (text.match(re) ?? []).length;

  const A = make('a', 1), B = make('b', 2), C = make('c', 3);
  const all = [A, B, C];
  // Los tres nodos tienen el mismo stake: un bloque necesita más de 2/3, es decir, la firma de LOS TRES. Que la red
  // produzca un bloque es que los tres siguen validando.
  const signedByAll = async (what) => {
    cli(A, 'transfer', otra.address, '1');
    const blk = (await api(A, 'blocks?limit=1')).blocks[0];
    const addrs = (await Promise.all(all.map(status))).map((x) => x.node).sort();
    assert.deepEqual([...blk.signers].sort(), addrs, `el último bloque no lleva la firma de los tres (${what})`);
  };
  assert.match(cli(A, 'init', '--port', String(A.port), '--supply', '1000000', '--stake', '100000'), /Actualización automática del software: encendida/);
  tune(A);
  await start(A);
  for (const nd of [B, C]) { assert.match(cli(nd, 'join', A.url, '--port', String(nd.port)), /Actualización automática del software: encendida/); tune(nd); await start(nd); }
  await until(async () => (await Promise.all(all.map(status))).every((s) => s.peers.length === 2), 'descubrimiento de pares');
  for (const nd of [B, C]) cli(A, 'stake', (await status(nd)).node, '100000');
  cli(A, 'wallet', 'new', 'pub'); cli(A, 'wallet', 'new', 'otra');
  const pub = openWalletFile(path.join(A.dir, 'wallets', 'pub.json'), PW), otra = openWalletFile(path.join(A.dir, 'wallets', 'otra.json'), PW);
  cli(A, 'transfer', pub.address, '50000'); cli(A, 'transfer', otra.address, '50000');
  let s = await converged(all, 'red montada');
  assert.equal(s[0].validators.length, 3); assert.ok(s.every((x) => x.software === RUNNING && x.autoUpdate === true && x.publisher === null && x.release === null));
  assert.equal(JSON.parse(fs.readFileSync(path.join(B.dir, 'config.json'), 'utf8')).autoUpdate, true);
  ok(`3 validadores; cada uno es un lanzador con el nodo como proceso hijo; /_/api/status dice el programa en marcha (${RUNNING}) y que se actualiza solo`);
  const via = wc.connect(A.url);

  step('1 · Sin cartera autorizada, `release` falla y nadie se actualiza');
  {
    const dep = await via.call(pub, 'root', 'deploy', { codeHash: rel1.codeHash, size: rel1.zip.length }, rel1.zip.toString('base64'));
    assert.equal(dep.receipt.ok, true, dep.receipt.error);
    nodes.app = dep.receipt.result.service;
    assert.equal((await via.call(pub, 'root', 'release', { ...NOTED, service: nodes.app, version: V1 })).receipt.error, 'not_publisher');
    const r = cliTry(A, ['release', '--from', 'pub', '--node', A.url], { bin: path.join(PUB, 'bin', 'webchain.js') });
    assert.ok(r.status !== 0 && /no está autorizada a publicar/.test(r.out), r.out);
    await sleep(6500); // más de una vuelta del temporizador de cada nodo
    s = await converged(all, 'sin autorización');
    assert.ok(s.every((x) => x.software === RUNNING && x.release === null)); assert.ok(all.every((nd) => !fs.existsSync(softwareDir(nd.dir))));
    ok('el zip está en el registro (es una app más), pero sin cartera autorizada no es una versión: `release` falla y ningún nodo instala nada');
  }

  step('2 · Una cartera sin autorizar no publica; la autorizada, tras la votación, sí');
  // Antes de que haya versión: el nodo C apaga la actualización automática, en marcha y sin reiniciar (prueba 4).
  assert.match(cli(C, 'autoupdate', 'off'), /apagada en este nodo/);
  assert.match(cli(C, 'autoupdate', 'status'), /apagada[^]*Versión en marcha/);
  await until(async () => (await status(C)).autoUpdate === false, 'el nodo C ve el ajuste apagado sin reiniciar');
  {
    assert.match(cli(A, 'propose', 'publisher', 'pub'), /aprobada/);
    s = await converged(all, 'cartera autorizada');
    assert.deepEqual([s[2].publisher.wallet, s[2].publisher.delayHours], [pub.address, 0]);
    assert.match(cli(A, 'autoupdate', 'status'), new RegExp(`encendida[^]*${RUNNING}[^]*${pub.address}[^]*ninguna`));
    const dep = await via.call(otra, 'root', 'deploy', { codeHash: rel1.codeHash, size: rel1.zip.length }, rel1.zip.toString('base64'));
    assert.equal((await via.call(otra, 'root', 'release', { ...NOTED, service: dep.receipt.result.service, version: V1 })).receipt.error, 'not_publisher');
    assert.equal((await via.call(otra, 'root', 'release', { ...NOTED, service: nodes.app, version: V1 })).receipt.error, 'not_publisher');
    const r = cliTry(A, ['release', '--from', 'otra', '--node', A.url], { bin: path.join(PUB, 'bin', 'webchain.js') });
    assert.ok(r.status !== 0 && /no está autorizada a publicar/.test(r.out), r.out);
    assert.equal((await status(A)).release, null);
    ok('`webchain propose publisher pub`, aprobada; otra cartera, con el mismo zip publicado como app suya, no puede señalarlo como versión');
  }

  step('3 · Publicada una versión mayor, los nodos la instalan en su carpeta, reinician y siguen en la red');
  // Prueba 10: al nodo B se le mata (SIGKILL) a mitad de instalar.
  const killed = (async () => {
    const soft = softwareDir(B.dir);
    for (;;) {
      if (giveUp) return null;
      let names = []; try { names = fs.readdirSync(soft); } catch { /* aún no existe */ }
      if (names.some((x) => x.includes('.tmp-'))) break;
      await sleep(5);
    }
    const pid = lockPid(B);
    process.kill(pid, 'SIGKILL');
    return { pid, code: await B.exit, current: readCurrent(B.dir), names: fs.readdirSync(soft) };
  })();
  {
    const heightBefore = (await status(A)).height;
    const out = cliTry(A, ['release', '--from', 'pub', '--node', A.url, '--service', nodes.app], { bin: path.join(PUB, 'bin', 'webchain.js') });
    assert.equal(out.status, 0, out.out);
    assert.match(out.out, new RegExp(`Versión ${V1.replace(/\./g, '\\.')} publicada\\. Huella: ${rel1.codeHash}\\. Servicio: ${nodes.app}`));
    // (el zip ya estaba publicado en esa app con la misma huella: solo ha hecho falta señalarlo)
    assert.equal((await until(() => status(A), 'A responde')).height >= heightBefore + 1, true);

    const k10 = await killed;
    assert.ok(k10 && k10.code !== 0 && k10.code !== null, 'el lanzador de B no ha terminado con error: ' + k10?.code);
    assert.equal(k10.current, null); assert.ok(!k10.names.includes(rel1.codeHash) && k10.names.some((x) => x.includes('.tmp-')), k10.names.join());
    assert.ok(!alive(k10.pid) && (await nodeState(B.dir)).state === 'none');
    ok('B, matado con SIGKILL a mitad de instalar: no queda versión vigente ni carpeta definitiva, solo el resto de la instalación; el lanzador termina con error (no es un supervisor)');

    await until(async () => (await softwareOf(A)) === V1, 'A reinicia con la versión nueva', 90_000);
    const from = B.log.length;
    await start(B);
    await until(async () => (await softwareOf(B)) === V1, 'B completa la instalación y reinicia', 90_000);
    const after = B.log.slice(from);
    assert.ok(after.indexOf('webchain · red') >= 0 && after.indexOf('webchain · red') < after.indexOf('instalando la versión') && after.indexOf('instalando la versión') < after.indexOf('lanzador: arranca la versión instalada'), after);
    assert.ok(!fs.readdirSync(softwareDir(B.dir)).some((x) => x.includes('.tmp-')));
    ok('B arranca después con la versión anterior, retira el resto, completa la instalación y reinicia con la nueva');

    s = await converged(all, 'tras instalar la primera versión');
    assert.deepEqual(s.map((x) => x.software), [V1, V1, RUNNING]);
    for (const nd of [A, B]) {
      assert.deepEqual(readCurrent(nd.dir), { codeHash: rel1.codeHash, version: V1, previous: null });
      assert.deepEqual(fs.readdirSync(softwareDir(nd.dir)).sort(), [rel1.codeHash, 'current.json'].sort());
      assert.equal(softwareVersion(versionDir(nd.dir, rel1.codeHash)), V1);
      const cmd = spawnSync('ps', ['-o', 'command=', '-p', String(lockPid(nd))], { encoding: 'utf8' }).stdout;
      assert.ok(cmd.includes(path.join(softwareDir(nd.dir), rel1.codeHash, 'bin', 'webchain.js')) && cmd.includes('--child'), cmd);
    }
    assert.equal(count(A.log, /instalando la versión/g), 1); assert.equal(count(A.log, /lanzador: arranca la versión instalada/g), 1);
    ok(`A y B ejecutan ${V1} desde <dir>/software/<huella>/ (lo dice /_/api/status y lo dice la lista de procesos); A la instaló una sola vez`);

    const before = (await status(A)).height;
    await signedByAll('con la versión nueva');
    s = await converged(all, 'bloques con la versión nueva');
    assert.ok(s[0].height > before && s[0].validators.length === 3);
    ok(`la red sigue produciendo bloques (altura ${s[0].height}), con firmas de los tres nodos, y los tres coinciden en altura y estado`);
    assert.equal(repoState(), repoBefore);
    ok('la copia de git del repositorio no ha cambiado: ni un fichero');
  }

  step('4 · Un nodo con `autoupdate off` no la instala y sigue en la red');
  {
    assert.ok(!fs.existsSync(softwareDir(C.dir)) && (await softwareOf(C)) === RUNNING && !/instalando/.test(C.log));
    const st = await status(C);
    assert.equal(st.release.version, V1); assert.equal(st.autoUpdate, false);
    assert.equal(JSON.parse(fs.readFileSync(path.join(C.dir, 'config.json'), 'utf8')).autoUpdate, false); // y el nodo, al guardar sus pares, no lo ha pisado
    ok(`C ve la versión ${V1} en su estado, no la instala, sigue en la ${RUNNING} y firma bloques con los demás`);
  }

  step('5 · Versión igual o menor: se rechaza; y publicar dos veces el mismo commit no hace nada (prueba 12)');
  {
    for (const version of [V1, '9000.0.0', '0.1.999999']) assert.equal((await via.call(pub, 'root', 'release', { ...NOTED, service: nodes.app, version })).receipt.error, 'version_not_newer', version);
    const h = (await status(A)).height;
    const again = cliTry(A, ['release', '--from', 'pub', '--node', A.url], { bin: path.join(PUB, 'bin', 'webchain.js') });
    assert.equal(again.status, 0, again.out); assert.match(again.out, /no se publica nada/);
    assert.equal((await status(A)).height, h); assert.equal((await status(A)).release.n, 1);
    assert.equal(buildRelease(PUB).codeHash, rel1.codeHash);
    ok('`release` con la misma versión o una menor: version_not_newer; `webchain release` otra vez sobre el mismo commit da el mismo zip, no publica nada y termina bien');
  }

  step('Dependencias: cuando cambia package-lock.json se llama a npm, y su fallo no tumba el nodo');
  let rel2, V2;
  {
    fs.appendFileSync(path.join(PUB, 'package-lock.json'), '\n');
    V2 = commitPub('cambian las dependencias'); rel2 = buildRelease(PUB);
    assert.equal(V2, '9000.0.2');
    const out = cliTry(A, ['release', '--from', 'pub', '--node', A.url], { bin: path.join(PUB, 'bin', 'webchain.js') });
    assert.equal(out.status, 0, out.out); assert.match(out.out, new RegExp(`Servicio: ${nodes.app}`)); // la misma app: se actualiza
    await until(() => npmCalls().length >= 2 && /no se han podido instalar las dependencias con npm[^\n]*se reintenta/.test(A.log) && /no se han podido instalar las dependencias/.test(B.log), 'npm falla en A y en B');
    const calls = npmCalls();
    assert.ok(calls.every((c) => c.args.join(' ') === 'ci --omit=dev --ignore-scripts'), JSON.stringify(calls));
    assert.ok(calls.every((c) => c.cwd.includes(`${path.sep}software${path.sep}${rel2.codeHash}.tmp-`) && c.secretos.length === 0), JSON.stringify(calls));
    assert.ok(!npmCalls().some((c) => c.cwd.startsWith(C.dir)));
    cli(A, 'transfer', otra.address, '1');
    s = await converged(all, 'con npm fallando');
    assert.deepEqual(s.map((x) => x.software), [V1, V1, RUNNING]);
    for (const nd of [A, B]) { assert.deepEqual(readBad(nd.dir), []); assert.equal(readCurrent(nd.dir).codeHash, rel1.codeHash); }
    ok('lockfile distinto → `npm ci --omit=dev --ignore-scripts` en la carpeta temporal, sin secretos en su entorno; falla, y los nodos siguen en la red con su versión, sin marcarla como fallida');
    fs.writeFileSync(path.join(FAKE, 'modo'), 'bien');
    await until(async () => (await softwareOf(A)) === V2 && (await softwareOf(B)) === V2, 'A y B reintentan, instalan y reinician', 120_000);
    s = await converged(all, 'tras la segunda versión');
    for (const nd of [A, B]) {
      assert.deepEqual(readCurrent(nd.dir), { codeHash: rel2.codeHash, version: V2, previous: rel1.codeHash });
      assert.deepEqual(fs.readdirSync(softwareDir(nd.dir)).sort(), [rel1.codeHash, rel2.codeHash, 'current.json'].sort());
    }
    assert.ok(count(A.log, /se reintenta en/g) >= 1);
    ok(`cuando npm responde, se reintenta (con espera creciente) y se instala: A y B en la ${V2}, recordando la anterior`);
  }

  // ── Lo que trae cada versión: software, reglas y web, protocolo. Tres piezas independientes ─────────────────────
  const release = (...extra) => cliTry(A, ['release', '--from', 'pub', '--node', A.url, ...extra], { bin: path.join(PUB, 'bin', 'webchain.js') });
  // Lo que la página de gobierno ofrecería proponer, visto desde un nodo: las mismas funciones que usa la web.
  const offers = async (nd) => { const [S, props] = await Promise.all([status(nd), wc.connect(nd.url).list('prop:', 'root', 500)]); const list = props.map((x) => x.value); return { S, root: rootOffer(S, list), protocol: protocolOffer(S, list) }; };
  const installs = (nd) => count(nd.log, /instalando la versión/g);
  const fromNode = (nd) => async (p) => { const res = await fetch(nd.url + p, { signal: AbortSignal.timeout(8000) }); if (!res.ok) throw new Error('HTTP ' + res.status); return new Uint8Array(await res.arrayBuffer()); };
  const installed = (v, what) => until(async () => (await softwareOf(A)) === v && (await softwareOf(B)) === v, what, 120_000);
  const founder = openWalletFile(path.join(A.dir, 'wallets', 'founder.json'), PW);

  step('Un commit que solo cambia documentación o pruebas no publica versión, y ningún nodo reinicia');
  {
    const before = { st: await status(A), installs: [installs(A), installs(B)], pids: [lockPid(A), lockPid(B)] };
    fs.writeFileSync(path.join(PUB, 'NOTAS.md'), '# notas\n'); fs.mkdirSync(path.join(PUB, 'test'), { recursive: true }); fs.writeFileSync(path.join(PUB, 'test', 'nueva.js'), '// una prueba\n');
    const Vdoc = commitPub('solo documentación y pruebas');
    assert.ok(isNewer(Vdoc, V2));
    const out = release();
    assert.equal(out.status, 0, out.out); assert.match(out.out, new RegExp(`El contenido de la versión ${Vdoc.replace(/\./g, '\\.')} es el mismo que el de la última publicada \\(${V2.replace(/\./g, '\\.')}\\): no se publica nada`));
    await sleep(6500); // más de una vuelta del temporizador de cada nodo
    s = await converged(all, 'tras un commit que no cambia nada');
    assert.deepEqual([s[0].height, s[0].release.n, s[0].release.version], [before.st.height, before.st.release.n, V2]);
    assert.deepEqual(s.map((x) => x.software), [V2, V2, RUNNING]);
    assert.deepEqual([[installs(A), installs(B)], [lockPid(A), lockPid(B)]], [before.installs, before.pids]);
    ok(`la versión subiría a ${Vdoc}, pero el contenido es el de la ${V2}: \`webchain release\` no publica nada (ni una operación), termina bien, y A y B siguen con los mismos procesos`);
  }

  step('(a) Cambia solo el software del nodo: los nodos se actualizan y no se ofrece proponer nada');
  let Va;
  {
    fs.appendFileSync(path.join(PUB, 'src', 'version.js'), '\n// solo cambia el programa\n');
    Va = commitPub('cambia solo el software');
    const rela = buildRelease(PUB);
    const out = release();
    assert.equal(out.status, 0, out.out); assert.match(out.out, new RegExp(`Versión ${Va.replace(/\./g, '\\.')} publicada[^]*Reglas y web de esta versión: huella ${rela.root.codeHash}\\. Son las vigentes en la red`));
    await installed(Va, 'A y B instalan la versión que solo cambia el software');
    s = await converged(all, 'solo software');
    assert.deepEqual([s[0].release.tree, s[0].release.root, s[0].root.codeHash], [rela.tree, { codeHash: rela.root.codeHash, size: rela.root.size }, rela.root.codeHash]);
    for (const nd of all) { const o = await offers(nd); assert.deepEqual([o.root, o.protocol], [null, null], nd.name); }
    assert.match(cli(A, 'autoupdate', 'status'), new RegExp(`Reglas y web publicadas con esa versión: huella ${rela.root.codeHash} · son las vigentes`));
    ok(`${Va}: \`release\` anota la huella del contenido y la de reglas y web; es la vigente, así que en ningún nodo se ofrece proponer reglas ni protocolo`);
  }

  step('(b) Cambia solo reglas y web: se ofrece proponerlas (y nada más); tras dos publicaciones, la última');
  let relc, Vc;
  {
    fs.writeFileSync(path.join(PUB, 'root', 'nota-b.txt'), 'reglas y web B\n');
    const Vb = commitPub('cambian las reglas y la web (B)'), relb = buildRelease(PUB);
    let out = release();
    assert.equal(out.status, 0, out.out); assert.match(out.out, new RegExp(`huella ${relb.root.codeHash}\\. Son distintas de las vigentes[^]*no las propone`));
    await installed(Vb, 'A y B instalan la versión con reglas nuevas (el zip cambia)');
    s = await converged(all, 'reglas B publicadas');
    assert.equal(relb.root.codeHash, sha256(zipDir(path.join(PUB, 'root')))); // la que daría `webchain propose upgrade root` en ese commit
    assert.notEqual(s[0].root.codeHash, relb.root.codeHash); // publicar no las ha aplicado
    for (const nd of all) {
      const o = await offers(nd);
      assert.deepEqual([o.root, o.protocol], [{ codeHash: relb.root.codeHash, size: relb.root.size, service: nodes.app, version: Vb, protocolFirst: null }, null], nd.name);
      const served = await fromNode(nd)(releaseRootPath(o.root));
      assert.deepEqual([served.length, await sha256Hex(served)], [relb.root.size, relb.root.codeHash], nd.name);
    }
    assert.match(cli(A, 'autoupdate', 'status'), /Reglas y web publicadas con esa versión[^\n]*distintas de las vigentes/);
    assert.equal((await via.list('prop:', 'root', 500)).filter((x) => x.value.status === 'open').length, 0);
    ok(`${Vb}: los nodos se actualizan (el zip cambia), nadie ha propuesto nada, y los tres ofrecen proponer esas reglas y solo eso; cada nodo sirve \`root.zip\` con la huella anotada (${relb.root.codeHash.slice(0, 12)}…)`);

    // Otra publicación (C) sin haber aplicado B: solo cuenta la última.
    fs.writeFileSync(path.join(PUB, 'root', 'nota-c.txt'), 'reglas y web C\n');
    Vc = commitPub('cambian otra vez (C)'); relc = buildRelease(PUB);
    out = release();
    assert.equal(out.status, 0, out.out);
    await installed(Vc, 'A y B instalan la versión C');
    s = await converged(all, 'reglas C publicadas');
    const offer = (await offers(A)).root;
    assert.deepEqual([offer.codeHash, offer.version], [relc.root.codeHash, Vc]); assert.notEqual(offer.codeHash, relb.root.codeHash);
    ok(`publicadas B y después C sin aplicar B: se ofrece C (${relc.root.codeHash.slice(0, 12)}…), nunca B`);

    // Lo que hace el botón, con su misma función. Si lo servido no es lo anotado (aquí, el zip de B), se niega.
    await assert.rejects(releaseRootBytes(offer, async () => new Uint8Array(relb.root.zip), sha256Hex), (e) => e.code === 'mismatch');
    await assert.rejects(releaseRootBytes({ ...offer, service: 's' + '0'.repeat(24) }, fromNode(A), sha256Hex), (e) => e.code === 'mismatch' || e.code === 'unavailable');
    const bytes = await releaseRootBytes(offer, fromNode(B), sha256Hex);
    const ask = (w) => via.call(w, 'root', 'propose', { kind: 'upgrade', data: { codeHash: offer.codeHash, size: offer.size } }, wc.toBase64(bytes));
    // Sin stake no se propone, ni siquiera siendo la cartera publicadora y con los bytes buenos.
    for (const w of [pub, otra]) assert.equal((await ask(w)).receipt.error, 'not_staker');
    assert.notEqual((await status(A)).root.codeHash, relc.root.codeHash);
    const done = await ask(founder); // el fundador tiene todo el stake: al proponer, aprueba
    assert.deepEqual([done.receipt.ok, done.receipt.result.status], [true, 'passed'], done.receipt.error);
    s = await converged(all, 'reglas C aplicadas');
    assert.ok(s.every((x) => x.root.codeHash === relc.root.codeHash));
    for (const nd of all) {
      const page = await fetch(`${nd.url}/nota-c.txt`);
      assert.deepEqual([page.status, await page.text(), page.headers.get('x-webchain-code')], [200, 'reglas y web C\n', relc.root.codeHash], nd.name);
      const o = await offers(nd); assert.deepEqual([o.root, o.protocol], [null, null], nd.name);
    }
    await signedByAll('con las reglas nuevas');
    ok('con la función del botón: un zip que no es el anotado se rechaza; sin stake no se propone (ni la publicadora); una wallet con stake lo propone, se aprueba, y las reglas y la web nuevas rigen en los tres nodos, que dejan de ofrecerlo');
  }

  step('(c) Cambia solo el protocolo que entiende el software: tras actualizarse, se ofrece proponer el paso (y nada más)');
  {
    const paramsJs = path.join(PUB, 'src', 'params.js'), src = fs.readFileSync(paramsJs, 'utf8');
    assert.equal(src.split(`PROTOCOL: ${K.PROTOCOL},`).length, 2);
    fs.writeFileSync(paramsJs, src.replace(`PROTOCOL: ${K.PROTOCOL},`, `PROTOCOL: ${K.PROTOCOL + 1},`));
    const Vp = commitPub('el software entiende un protocolo más'), relp = buildRelease(PUB);
    assert.equal(relp.root.codeHash, relc.root.codeHash);
    for (const nd of all) assert.equal((await offers(nd)).protocol, null, nd.name); // antes de publicarla, nadie lo ofrece
    const out = release();
    assert.equal(out.status, 0, out.out); assert.match(out.out, /Son las vigentes en la red/);
    // Publicada pero aún sin instalar: el nodo todavía no lo entiende. Instalar ocupa al nodo (copia ficheros sin
    // soltar el hilo) y acaba en un reinicio: si en ese momento no contesta, aquí no hay nada que mirar.
    const early = await offers(A).catch(() => null);
    if (early && early.S.software !== Vp) assert.equal(early.protocol, null);
    await installed(Vp, 'A y B instalan la versión que entiende el protocolo nuevo');
    s = await converged(all, 'protocolo nuevo entendido');
    for (const nd of [A, B]) { const o = await offers(nd); assert.deepEqual([o.root, o.protocol], [null, { version: K.PROTOCOL + 1, supported: K.PROTOCOL + 1, current: K.PROTOCOL }], nd.name); }
    const oc = await offers(C); // C no se actualiza solo: su software no entiende el nuevo, y no lo ofrece
    assert.deepEqual([oc.root, oc.protocol, oc.S.protocol.supported, oc.S.protocol.version], [null, null, K.PROTOCOL, K.PROTOCOL]);
    await signedByAll('con software que entiende un protocolo más');
    ok(`los nodos actualizados entienden el protocolo ${K.PROTOCOL + 1} y la red usa el ${K.PROTOCOL}: ofrecen proponer el paso, y no reglas; el nodo sin actualizar no ofrece nada; la red sigue con los tres`);
    V2 = Vp; rel2 = relp; // la versión buena en marcha, para lo que sigue
  }

  step('8 · Vuelta atrás: una versión que no arranca');
  let rel3, V3;
  {
    const nodeJs = path.join(PUB, 'src', 'node.js');
    const original = fs.readFileSync(nodeJs, 'utf8');
    const head = 'export async function startNode({ dir, log = console.log, wallet: opened, supervised = false }) {';
    assert.ok(original.includes(head));
    fs.writeFileSync(nodeJs, original.replace(head, head + "\n  throw new Error('versión rota a propósito');"));
    V3 = commitPub('una versión que no arranca'); rel3 = buildRelease(PUB);
    const out = cliTry(A, ['release', '--from', 'pub', '--node', A.url], { bin: path.join(PUB, 'bin', 'webchain.js') });
    assert.equal(out.status, 0, out.out);
    await until(() => [A, B].every((nd) => readBad(nd.dir)?.includes(rel3.codeHash)), 'A y B marcan la versión como fallida', 120_000);
    await until(async () => (await softwareOf(A)) === V2 && (await softwareOf(B)) === V2, 'A y B vuelven a la anterior');
    for (const nd of [A, B]) {
      assert.equal(count(nd.log, /versión rota a propósito/g), 3, nd.log.slice(-3000));
      assert.match(nd.log, /ha terminado mal a poco de arrancar[^\n]*3 de 3/); assert.match(nd.log, /queda marcada como fallida/);
      assert.deepEqual(readCurrent(nd.dir), { codeHash: rel2.codeHash, version: V2, previous: null });
      // Al instalar la tercera se borró la primera: en disco, la que se instalaba y la anterior, nunca más.
      assert.deepEqual(fs.readdirSync(softwareDir(nd.dir)).sort(), ['bad.json', 'current.json', rel2.codeHash, rel3.codeHash].sort());
      assert.ok(nd.proc.exitCode === null, 'el lanzador ha terminado');
    }
    cli(A, 'transfer', otra.address, '1'); cli(A, 'transfer', otra.address, '1');
    s = await converged(all, 'tras la vuelta atrás');
    assert.equal(s[0].release.version, V3); assert.deepEqual(s.map((x) => x.software), [V2, V2, RUNNING]);
    await sleep(7000); // varias comprobaciones más (bloques y temporizador)
    cli(A, 'transfer', otra.address, '1');
    s = await converged(all, 'sin reinstalar');
    for (const nd of [A, B]) { assert.equal(count(nd.log, new RegExp(`instalando la versión ${V3.replace(/\./g, '\\.')}`, 'g')), 1); assert.match(nd.log, /la marcó como fallida/); }
    assert.deepEqual(s.map((x) => x.software), [V2, V2, RUNNING]);
    ok(`la ${V3} pasa la comprobación mínima pero lanza al arrancar: tras 3 intentos el lanzador la apunta en bad.json, vuelve a la ${V2}, el nodo sigue en la red y no la reinstala; de las versiones antiguas solo se guarda la anterior`);
    fs.writeFileSync(nodeJs, original);
  }

  step('6 y 7 · Plazo de instalación, y retirar la autorización cancela lo publicado');
  {
    assert.match(cli(A, 'propose', 'publisher', 'pub', '--delay-hours', '1'), /aprobada/);
    const V4 = commitPub('una versión buena, con plazo'), rel4 = buildRelease(PUB);
    const out = cliTry(A, ['release', '--from', 'pub', '--node', A.url], { bin: path.join(PUB, 'bin', 'webchain.js') });
    assert.equal(out.status, 0, out.out);
    await until(() => [A, B].every((nd) => new RegExp(`la versión ${V4.replace(/\./g, '\\.')} está publicada y no se instala: aún no ha pasado el plazo`).test(nd.log)), 'A y B dicen que esperan el plazo');
    await sleep(6500);
    cli(A, 'transfer', otra.address, '1');
    s = await converged(all, 'con plazo');
    assert.deepEqual([s[0].release.version, s[0].publisher.delayHours], [V4, 1]); assert.deepEqual(s.map((x) => x.software), [V2, V2, RUNNING]);
    assert.ok([A, B].every((nd) => !fs.existsSync(versionDir(nd.dir, rel4.codeHash)) && !new RegExp(`instalando la versión ${V4.replace(/\./g, '\\.')}`).test(nd.log)));
    ok(`con plazo de 1 hora, la ${V4} publicada no se instala antes de tiempo (la hora es la de los bloques)`);
    assert.match(cli(A, 'propose', 'publisher', 'none'), /aprobada/);
    await until(() => [A, B].every((nd) => /no se instala: quien la publicó no es hoy la cartera autorizada/.test(nd.log)), 'A y B dan la versión por cancelada');
    assert.equal((await via.call(pub, 'root', 'release', { ...NOTED, service: nodes.app, version: '9000.0.99' })).receipt.error, 'not_publisher');
    await sleep(6500);
    s = await converged(all, 'autorización retirada');
    assert.equal(s[0].publisher, null); assert.deepEqual(s.map((x) => x.software), [V2, V2, RUNNING]);
    assert.ok([A, B].every((nd) => !fs.existsSync(versionDir(nd.dir, rel4.codeHash))));
    assert.match(cli(A, 'autoupdate', 'status'), /ninguna \(cada nodo se actualiza a mano\)/);
    ok('`webchain propose publisher none`, aprobada: la versión publicada y aún no instalada queda cancelada, y la cartera ya no puede publicar');
  }

  step('11 · stop, restart y la contraseña');
  {
    await stop(C);
    assert.equal((await nodeState(C.dir)).state, 'none');
    assert.match(cliTry(C, ['start', '--detach']).out, /en marcha en segundo plano/);
    const node1 = lockPid(C);
    const parent = (pid) => Number(spawnSync('ps', ['-o', 'ppid=', '-p', String(pid)], { encoding: 'utf8' }).stdout.trim());
    const launcher1 = parent(node1);
    const seen = (pid) => spawnSync('ps', ['eww', '-o', 'command=', '-p', String(pid)], { encoding: 'utf8' }).stdout;
    assert.ok(seen(launcher1).includes('webchain.js') && seen(launcher1).includes('start') && !seen(launcher1).includes('--child'), seen(launcher1).slice(0, 300));
    assert.ok(seen(node1).includes('--child'));
    for (const pid of [launcher1, node1]) assert.ok(!seen(pid).includes(PW) && !/WEBCHAIN_PASSWORD=/.test(seen(pid)), 'la contraseña se ve en el proceso ' + pid);
    assert.ok(!fs.readFileSync(path.join(C.dir, 'node.log'), 'utf8').includes(PW));
    ok('en segundo plano: un lanzador y, como hijo suyo, el nodo; la contraseña no está en el entorno ni en los argumentos de ninguno de los dos, ni en el registro');
    const bad = cliTry(C, ['restart'], { env: { WEBCHAIN_PASSWORD: 'equivocada-123' } });
    assert.ok(bad.status !== 0 && alive(node1) && alive(launcher1), bad.out);
    assert.match(cliTry(C, ['restart']).out, /parado[^]*en marcha/);
    const node2 = lockPid(C), launcher2 = parent(node2);
    await until(() => !alive(launcher1), 'el lanzador anterior termina');
    assert.ok(node2 !== node1 && launcher2 !== launcher1 && !alive(node1) && alive(node2) && alive(launcher2));
    await until(async () => (await status(C)).chain, 'C responde tras restart');
    ok('restart: comprueba la contraseña antes de parar nada; paran el lanzador y el nodo anteriores y arrancan otros');
    assert.match(cliTry(C, ['stop']).out, /parado/);
    await until(() => !alive(launcher2) && !alive(node2), 'stop para el nodo y su lanzador');
    assert.ok(readLock(C.dir).released && (await nodeState(C.dir)).state === 'none');
    ok('stop: se le pide al nodo, que termina con 0, y el lanzador termina con él');
    await start(C);
    // Una señal al lanzador pasa al nodo, y el lanzador termina cuando él termina.
    const nodeA = lockPid(A);
    A.proc.kill('SIGTERM');
    assert.equal(await A.exit, 0); assert.ok(!alive(nodeA) && readLock(A.dir).released);
    A.proc = null;
    ok('SIGTERM al lanzador: se la pasa al nodo y termina con 0 cuando él ha terminado');
    await start(A);
    assert.equal(await softwareOf(A), V2); // el lanzador vuelve a elegir la versión instalada vigente
  }

  step('`webchain wallet import`: la clave nunca va en un argumento');
  {
    let w = await wc.newWallet();
    while (w.secret.startsWith('-')) w = await wc.newWallet(); // que la CLI no la tome por una opción
    const viaArg = cliTry(C, ['wallet', 'import', 'copia', w.secret]);
    assert.ok(viaArg.status !== 0 && /no se pasa como argumento/.test(viaArg.out) && !fs.existsSync(path.join(C.dir, 'wallets', 'copia.json')), viaArg.out);
    const viaEnv = cliTry(C, ['wallet', 'import', 'copia'], { env: { WEBCHAIN_IMPORT_KEY: w.secret } });
    assert.equal(viaEnv.status, 0, viaEnv.out); assert.ok(viaEnv.out.includes(w.address) && !viaEnv.out.includes(w.secret));
    const viaStdin = cliTry(C, ['wallet', 'import', 'copia2'], { input: w.secret + '\n' });
    assert.equal(viaStdin.status, 0, viaStdin.out);
    for (const f of ['copia', 'copia2']) {
      const stored = JSON.parse(fs.readFileSync(path.join(C.dir, 'wallets', f + '.json'), 'utf8'));
      assert.ok(stored.sealed && !JSON.stringify(stored).includes(w.secret)); assert.deepEqual(openWalletFile(path.join(C.dir, 'wallets', f + '.json'), PW), { address: w.address, secret: w.secret });
      assert.equal((fs.statSync(path.join(C.dir, 'wallets', f + '.json')).mode & 0o777).toString(8), '600');
    }
    for (const junk of ['', 'no-es-una-clave', w.secret.slice(2), w.address]) assert.ok(cliTry(C, ['wallet', 'import', 'mala'], { env: { WEBCHAIN_IMPORT_KEY: junk } }).status !== 0, junk);
    assert.ok(!fs.existsSync(path.join(C.dir, 'wallets', 'mala.json')) && cliTry(C, ['wallet', 'import', 'copia'], { env: { WEBCHAIN_IMPORT_KEY: w.secret } }).status !== 0);
    ok('la clave llega por WEBCHAIN_IMPORT_KEY o por la entrada estándar, queda cifrada (0600) como las demás, y una que no es válida o un alias que ya existe se rechazan');
  }

  step('Final: la red, entera');
  {
    cli(A, 'transfer', otra.address, '1');
    await signedByAll('final');
    s = await converged(all, 'final');
    assert.deepEqual(s.map((x) => x.software), [V2, V2, RUNNING]); assert.equal(s[0].validators.length, 3);
    assert.equal(repoState(), repoBefore);
    ok(`los tres nodos coinciden (altura ${s[0].height}): dos actualizados solos y uno a mano; el repositorio sigue intacto`);
  }
  console.log(`\nactualización: ${n} comprobaciones, TODO CORRECTO`);
} finally {
  giveUp = true;
  // Parar es pedírselo a cada lanzador (que se lo pasa a su nodo) y, por si alguno quedó sin lanzador, a cada nodo
  // por su canal de control. Aquí no se mata a ningún número de proceso leído de un fichero.
  const procs = Object.values(nodes).map((nd) => nd.proc).filter((p) => p && p.exitCode === null && p.signalCode === null);
  for (const p of procs) p.kill('SIGTERM');
  await Promise.race([Promise.all(procs.map((p) => new Promise((r) => { p.once('exit', r); }))), sleep(8000)]);
  for (const p of procs) if (p.exitCode === null && p.signalCode === null) p.kill('SIGKILL');
  for (const nd of Object.values(nodes)) { try { await requestStop(nd.dir); } catch { /* no hay nodo */ } }
  for (const nd of Object.values(nodes)) { for (let i = 0; i < 50 && (await nodeState(nd.dir)).state === 'running'; i++) await sleep(100); }
  await sleep(300);
  fs.rmSync(TMP, { recursive: true, force: true });
}

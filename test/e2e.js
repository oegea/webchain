import crypto from 'node:crypto';
import { openWalletFile } from '../src/keystore.js';
process.env.WEBCHAIN_PASSWORD = 'contraseña-de-prueba'; // las claves en disco van cifradas: la heredan todos los nodos que se lanzan
// Prueba de extremo a extremo: levanta una red local de varios nodos y recorre todo el sistema.
//   npm test
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawnSync } from 'node:child_process';
import { spawn, execFileSync } from 'node:child_process';
import https from 'node:https';
import { fileURLToPath } from 'node:url';
import { redactTx, redactReceipt } from '../src/kernel.js';
import * as wc from '../src/client.js'; // el mismo código de firma que usa el navegador
import * as FEES from '../root/fees.js'; // y la misma cuenta de comisiones que hace la web

const BIN = fileURLToPath(new URL('../bin/webchain.js', import.meta.url));
const ROOT_DIR = fileURLToPath(new URL('../root', import.meta.url));
const CLUB = fileURLToPath(new URL('../examples/club', import.meta.url));
const EXAMPLE = fileURLToPath(new URL('../examples/guestbook', import.meta.url));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'webchain-e2e-'));
const PORT = Number(process.env.E2E_PORT ?? 9300);
const nodes = {};
const U = 1_000_000; // unidades por token
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const step = (s) => console.log(`\n▸ ${s}`);
const ok = (s) => console.log(`  ✓ ${s}`);

function make(name, i) {
  const n = { name, dir: path.join(TMP, name), port: PORT + i, url: `http://localhost:${PORT + i}`, log: '' };
  nodes[name] = n;
  return n;
}
const cli = (n, ...args) => execFileSync('node', [BIN, '--dir', n.dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const api = async (n, p, body) => (await fetch(`${n.url}/_/api/${p}`, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : undefined)).json();
const status = (n) => api(n, 'status');
// Petición a un nodo como si se entrara por otro dominio (cabecera Host).
const visit = (n, host, pathname = '/') => new Promise((resolve, reject) => {
  http.get({ host: 'localhost', port: n.port, path: pathname, headers: { host } }, (res) => {
    let text = '';
    res.on('data', (c) => { text += c; }).on('end', () => resolve({ status: res.statusCode, headers: res.headers, text }));
  }).on('error', reject);
});

async function start(n) {
  n.proc = spawn('node', [BIN, 'start', '--dir', n.dir], { stdio: ['ignore', 'pipe', 'pipe'] });
  n.proc.stdout.on('data', (c) => { n.log += c; });
  n.proc.stderr.on('data', (c) => { n.log += c; });
  await until(async () => (await status(n)).chain, `arranque de ${n.name}`);
  n.address = (await status(n)).node;
}
async function stop(n) {
  if (!n.proc) return;
  const gone = new Promise((r) => n.proc.once('exit', r));
  n.proc.kill();
  await gone;
  n.proc = null;
}
async function until(fn, what, ms = 40_000) {
  const end = Date.now() + ms;
  let last;
  while (Date.now() < end) {
    try { const v = await fn(); if (v) return v; } catch (e) { last = e; }
    await sleep(200);
  }
  throw new Error(`tiempo agotado esperando: ${what}${last ? ` (${last.message})` : ''}`);
}
// Todos los nodos indicados llegan a la misma altura y al mismo hash de estado.
async function converged(list, what) {
  return until(async () => {
    const s = await Promise.all(list.map(status));
    return s.every((x) => x.height === s[0].height && x.results === s[0].results && x.height > 0) && s[0];
  }, `convergencia: ${what}`);
}

async function main() {
  const A = make('a', 1), B = make('b', 2), C = make('c', 3), D = make('d', 4), E = make('e', 5);
  const all = [A, B, C, D];
  const root = (...args) => cli(A, ...args); // la wallet fundadora vive en el directorio de A

  step('Red nueva con un nodo, y tres nodos más que se unen');
  cli(A, 'init', '--port', String(A.port), '--supply', '1001000000', '--stake', '1000000'); // la prueba fija su reparto: no depende del de fábrica
  // Para probar dominios propios sin DNS real: el nodo A tiene fijado el registro TXT de un dominio de prueba.
  const founderAddress = JSON.parse(fs.readFileSync(path.join(A.dir, 'wallets', 'founder.json'), 'utf8')).address;
  const confA = path.join(A.dir, 'config.json');
  fs.writeFileSync(confA, JSON.stringify({ ...JSON.parse(fs.readFileSync(confA, 'utf8')), dns: { 'miweb.test': [`webchain=${founderAddress}`] }, points: { 'miweb.test': A.url }, https: true, acme: 'selfsigned', httpsPort: PORT + 50 }));
  await start(A);
  // B y C ven el mismo registro TXT. D «miente»: su DNS dice que el dominio es de otra wallet.
  const liarWallet = 'w' + 'ab'.repeat(32);
  for (const n of [B, C, D]) {
    cli(n, 'join', A.url, '--port', String(n.port));
    const conf = path.join(n.dir, 'config.json');
    fs.writeFileSync(conf, JSON.stringify({ ...JSON.parse(fs.readFileSync(conf, 'utf8')), dns: { 'miweb.test': [`webchain=${n === D ? liarWallet : founderAddress}`] } }));
    await start(n);
  }
  await until(async () => (await Promise.all(all.map(status))).every((s) => s.peers.length === 3), 'descubrimiento de pares');
  ok('4 nodos conectados entre sí');

  step('Stake: los nodos nuevos pasan a validar');
  for (const n of [B, C, D]) root('stake', n.address, '1000000');
  let s = await converged(all, 'tras el stake');
  assert.equal(s.validators.length, 4);
  root('transfer', B.address, '1000');
  await converged(all, 'bloque con 4 validadores');
  const blk = (await api(A, 'blocks?limit=1')).blocks[0];
  assert.ok(blk.signers.length >= 3, 'el bloque debe llevar firmas de más de 2/3 del stake');
  ok(`4 validadores; último bloque firmado por ${blk.signers.length}`);

  step('Wallet creada con el código del navegador; envío de tokens');
  const alice = await wc.newWallet();
  const bob = await wc.newWallet();
  assert.equal((await wc.walletFromSecret(alice.secret)).address, alice.address);
  root('transfer', alice.address, '200000');
  root('transfer', bob.address, '200000');
  await converged(all, 'transferencias');
  assert.equal((await api(D, 'account/' + alice.address)).balance, 200000 * U);
  ok('saldo visible desde otro nodo');

  step('Reglas del root: no se puede gastar lo que no se tiene');
  const viaC = wc.connect(C.url);
  const bad = await viaC.call(alice, 'root', 'transfer', { to: bob.address, amount: 10_000_000 * U });
  assert.equal(bad.receipt.ok, false);
  assert.equal(bad.receipt.error, 'insufficient_funds');
  assert.equal((await api(A, 'account/' + alice.address)).balance, 200000 * U - bad.receipt.fee);
  ok(`transferencia rechazada por la lógica; solo se cobró la comisión (${bad.receipt.fee})`);
  const tampered = await wc.signTx(s.chain, { service: 'root', method: 'transfer', args: { to: alice.address, amount: 5 }, nonce: 1 }, bob);
  tampered.args.amount = 5000; // manipulada tras firmar
  assert.equal((await api(B, 'tx', { tx: tampered })).error, 'bad_signature');
  ok('transacción manipulada rechazada');

  step('Lo que ocupa una operación se paga: relleno, método inexistente, saldo justo y «enviar todo»');
  {
    const S = await status(C);
    for (const n of all) { const x = await status(n); assert.deepEqual([x.protocol.version, x.fees], [x.protocol.supported, S.fees], `${n.name}: mismas comisiones publicadas`); }
    assert.deepEqual([S.fees.perKb, S.fees.app, S.fees.root, S.fees.methods.stake, S.fees.methods.vote], [S.params.storagePerKb, S.maxFee, S.params.baseFee + 25_000 * S.params.gasPrice, S.params.baseFee + 50_000 * S.params.gasPrice, S.params.baseFee + 150_000 * S.params.gasPrice]);
    const pad = 'x'.repeat(30 * 1024);
    // El ataque medido: 30 KB de relleno en una transferencia, y en un método que no existe. Ahora cuestan lo que ocupan.
    const plain = await viaC.call(alice, 'root', 'transfer', { to: bob.address, amount: 1 });
    const padded = await viaC.call(alice, 'root', 'transfer', { to: bob.address, amount: 1, relleno: pad });
    const ghost = await viaC.call(alice, 'root', 'no_existe', { relleno: pad });
    assert.deepEqual([plain.receipt.ok, padded.receipt.ok, ghost.receipt.ok, ghost.receipt.error], [true, true, false, 'no_method']);
    assert.equal(plain.receipt.fee, S.params.baseFee + plain.receipt.gas * S.params.gasPrice + 1 * S.fees.perKb, 'una transferencia normal paga 1 KB');
    assert.equal(padded.receipt.fee, S.params.baseFee + padded.receipt.gas * S.params.gasPrice + 31 * S.fees.perKb, 'con 30 KB de relleno, 31 KB');
    assert.deepEqual([ghost.receipt.gas, ghost.receipt.fee], [31, S.params.baseFee + 31 * S.params.gasPrice + 31 * S.fees.perKb], 'el método inexistente falla y paga sus 31 KB, y los 31 bytes de su error como cómputo');
    // Saldo justo: con una unidad menos de lo que hay que tener, el nodo no la admite y dice cuánto hace falta
    // (la cifra que calcula la web); con lo justo, entra.
    const carol = await wc.newWallet();
    const op = { service: 'root', method: 'transfer', args: { to: bob.address, amount: 1, relleno: pad } };
    const need = FEES.holdFor(S, { ...op, from: carol.address, nonce: 1 });
    assert.equal(need, S.fees.root + 31 * S.fees.perKb);
    await viaC.call(alice, 'root', 'transfer', { to: carol.address, amount: need - 1 });
    await converged(all, 'saldo justo');
    const refused = await wc.connect(B.url).call(carol, 'root', 'transfer', op.args).catch((e) => e);
    assert.deepEqual([refused.code, refused.detail], ['cannot_pay_fee', { need }], 'el nodo dice exactamente cuánto hace falta: comisión máxima + tamaño');
    await viaC.call(alice, 'root', 'transfer', { to: carol.address, amount: 1 });
    await converged(all, 'una unidad más');
    const just = await wc.connect(B.url).call(carol, 'root', 'transfer', op.args);
    assert.deepEqual([just.receipt.ok, just.receipt.error], [false, 'insufficient_funds'], 'entra en el bloque (podía pagar comisión y tamaño), y la regla la rechaza porque no le queda la unidad que enviaba');
    assert.equal((await api(A, 'account/' + carol.address)).balance, need - just.receipt.fee);
    // «Enviar todo»: lo máximo enviable es el saldo menos lo que hay que tener libre para firmar esa transferencia.
    const dave = await wc.newWallet();
    await viaC.call(alice, 'root', 'transfer', { to: dave.address, amount: 3 * U });
    await converged(all, 'saldo para enviar todo');
    const acc = await api(D, 'account/' + dave.address);
    const max = acc.balance - FEES.holdFor(S, { service: 'root', method: 'transfer', args: { to: bob.address, amount: acc.balance }, from: dave.address, nonce: acc.next });
    const over = await wc.connect(D.url).call(dave, 'root', 'transfer', { to: bob.address, amount: max + S.fees.perKb + 1 });
    assert.equal(over.receipt.error, 'insufficient_funds', 'más que el máximo enviable: la regla la rechaza');
    const acc2 = await api(D, 'account/' + dave.address);
    const max2 = acc2.balance - FEES.holdFor(S, { service: 'root', method: 'transfer', args: { to: bob.address, amount: acc2.balance }, from: dave.address, nonce: acc2.next });
    const sent = await wc.connect(D.url).call(dave, 'root', 'transfer', { to: bob.address, amount: max2 });
    assert.equal(sent.receipt.ok, true, sent.receipt.error);
    await converged(all, 'enviar todo');
    const left = (await api(A, 'account/' + dave.address)).balance;
    assert.ok(left === acc2.balance - max2 - sent.receipt.fee && left < S.fees.root, 'queda menos de una comisión máxima');
    ok(`transferencia ${plain.receipt.fee / U}; con 30 KB de relleno ${padded.receipt.fee / U}; método inexistente con 30 KB ${ghost.receipt.fee / U}; con una unidad menos de lo necesario el nodo responde cannot_pay_fee con la cifra exacta (${need / U}); «enviar todo» prospera y deja ${left / U}`);
  }

  step('Servicio con web + lógica, publicado a través del nodo B');
  const out = cli(A, 'deploy', EXAMPLE, '--node', B.url);
  const svc = /s[0-9a-f]{24}/.exec(out)[0];
  const store = /d[0-9a-f]{24}/.exec(out)[0];
  await converged(all, 'despliegue');
  const signed = await viaC.call(alice, svc, 'sign', { name: 'Alice', msg: 'hola red' });
  assert.equal(signed.receipt.ok, true, signed.receipt.error);
  // Desde la versión 5 lleva además 1 KB de tamaño (0,001 con los ajustes de fábrica): base + cómputo siguen por debajo de 0,001.
  assert.ok(signed.receipt.fee - s.params.storagePerKb < 0.001 * U && signed.receipt.fee < 0.002 * U, `una escritura normal debe costar menos de 0,001 tokens más 1 KB de tamaño (costó ${signed.receipt.fee / U})`);
  await converged(all, 'firma del libro');
  const entries = await wc.connect(D.url).list('entry:', store);
  assert.equal(entries.length, 1);
  assert.equal(entries[0].value.wallet, alice.address);
  ok(`escritura enviada por C, leída en D; costó ${signed.receipt.fee / U} tokens`);
  const twice = await viaC.call(alice, svc, 'sign', { name: 'Alice', msg: 'otra vez' });
  assert.match(twice.receipt.error, /ya ha firmado/);
  const empty = await wc.connect(A.url).call(bob, svc, 'sign', { msg: '   ' });
  assert.match(empty.receipt.error, /vacío/);
  assert.equal((await wc.connect(B.url).list('entry:', store)).length, 1);
  ok('la lógica del servicio rechaza las escrituras que incumplen sus reglas');
  const hack = await viaC.call(bob, svc, 'nope', {});
  assert.equal(hack.receipt.ok, false);
  ok('no se pueden invocar métodos que la lógica no exporta');

  step('App de pago: la red verifica el cobro');
  const club = /s[0-9a-f]{24}/.exec(cli(A, 'deploy', CLUB, '--node', C.url))[0];
  await converged(all, 'despliegue del club');
  const clubStore = (await wc.connect(A.url).get('svc:' + club, 'root')).stores[0];
  const founderBefore = (await api(A, 'account/' + s.founder)).balance;
  const short = await wc.connect(B.url).call(bob, club, 'join', { name: 'Bob' }, undefined, 1 * U);
  assert.match(short.receipt.error, /cuota/);
  assert.equal((await api(D, 'account/' + club)).balance, 0);
  const paid = await wc.connect(D.url).call(bob, club, 'join', { name: 'Bob' }, undefined, 2 * U);
  assert.equal(paid.receipt.ok, true, paid.receipt.error);
  await converged(all, 'pago en el club');
  assert.equal((await wc.connect(A.url).get('member:' + bob.address, clubStore)).name, 'Bob');
  assert.ok((await api(C, 'account/' + s.founder)).balance - founderBefore >= 2 * U);
  const trail = (await api(B, 'tx/' + paid.hash)).moves.filter((m) => m.why === 'app').map((m) => [m.from === bob.address ? 'bob' : 'club', m.to === club ? 'club' : 'titular', m.amount / U]);
  assert.deepEqual(trail, [['bob', 'club', 2], ['club', 'titular', 2]]);
  const forged = await wc.signTx(s.chain, { service: club, method: 'join', args: {}, nonce: (await api(A, 'account/' + alice.address)).next, value: 2 * U }, alice);
  forged.value = 1; // rebajar el pago tras firmar invalida la firma
  assert.equal((await api(A, 'tx', { tx: forged })).error, 'bad_signature');
  ok('pago rechazado no se cobra; pago válido llega al titular, desbloquea al usuario y queda en el libro');

  step('Nombre de servicio y web servida por todos los nodos');
  root('name', 'rent', 'guestbook', '--days', '2', '--auto');
  root('name', 'point', 'guestbook', svc);
  await converged(all, 'nombre');
  for (const n of all) {
    const page = await fetch(`${n.url}/guestbook/`);
    assert.match(await page.text(), /Libro de visitas/);
    const csp = page.headers.get('content-security-policy');
    assert.match(csp, /connect-src 'self'/);
    assert.match(csp, /sandbox allow-scripts/);
    assert.doesNotMatch(csp, /allow-same-origin/);
    // Safari no acepta 'self' en una página aislada: la política nombra además el propio servidor, tal como se pidió.
    const own = new URL(n.url).host;
    assert.ok(csp.includes(`connect-src 'self' http://${own} https://${own};`) && csp.includes(`default-src 'self' http://${own} https://${own} `), 'la política de la app nombra su propio servidor: ' + csp);
    // La cabecera Host es un dato ajeno: una que no sea exactamente un nombre de servidor no llega a la política.
    for (const bad of ['evil.example; script-src *', "a'b", '*.example', 'a b', 'a..b', '-a.example', 'a.example:999999', '[::1]:80']) {
      const raw = await new Promise((resolve, reject) => { const r = http.request(`${n.url}/guestbook/`, { headers: { host: bad } }, (res) => { res.resume(); resolve(res.headers['content-security-policy'] ?? ''); }); r.on('error', reject); r.end(); });
      assert.ok(!raw.includes('evil') && !raw.includes('script-src') && raw.includes("connect-src 'self';") && raw.includes('sandbox allow-scripts'), `un Host hostil (${bad}) no entra en la política, y la política sigue ahí: ${raw}`);
    }
    // El mismo nombre en mayúsculas es el mismo servidor: entra, en minúsculas. Y la respuesta 304 lleva la misma política.
    const upper = await new Promise((resolve, reject) => { const r = http.request(`${n.url}/guestbook/`, { headers: { host: own.toUpperCase() } }, (res) => { res.resume(); resolve(res.headers['content-security-policy'] ?? ''); }); r.on('error', reject); r.end(); });
    assert.equal(upper, csp, 'el Host en mayúsculas da la misma política');
    const again = await fetch(`${n.url}/guestbook/`, { headers: { 'if-none-match': page.headers.get('etag') } });
    assert.equal(again.status, 304); assert.equal(again.headers.get('content-security-policy'), csp, 'el 304 lleva la política');
    assert.match(await (await fetch(`${n.url}/${svc}/`)).text(), /Libro de visitas/);
    const card = (await api(n, 'apps')).apps.find((x) => x.id === svc);
    assert.deepEqual([card.title, card.icon, card.color], ['Libro de visitas', 'icon.svg', '#4f46e5']);
    assert.match((await fetch(`${n.url}/${svc}/icon.svg`)).headers.get('content-type'), /svg/);
    assert.deepEqual(await api(n, 'resolve/guestbook'), { service: svc, store });
    const bare = await fetch(`${n.url}/guestbook`, { redirect: 'manual' });
    assert.equal(bare.status, 308);
    assert.equal(bare.headers.get('location'), '/guestbook/');
    const home = await fetch(`${n.url}/`);
    assert.match(await home.text(), /webchain/i);
    assert.doesNotMatch(home.headers.get('content-security-policy'), /sandbox/);
  }
  assert.equal((await api(A, 'resolve/noexiste')).service, null);
  ok('app servida por ruta en los 4 nodos, aislada de la wallet y con el exterior bloqueado');

  // Seguridad: ningún nombre alquilado puede suplantar un fichero de la web de la red. Antes, quien alquilase
  // "i18n" servía /i18n/es.js, que el navegador ejecuta con acceso a las wallets.
  assert.throws(() => root('name', 'rent', 'i18n'), /nombre/i, 'el nombre de una carpeta de la web no se alquila');
  for (const n of all) {
    const r = await fetch(`${n.url}/i18n/es.js`);
    assert.deepEqual([r.status, r.headers.get('x-webchain-service')], [200, 'root']);
  }
  ok('los ficheros de la web de la red tienen prioridad sobre cualquier nombre alquilado');

  // Los ficheros se sirven comprimidos y con huella: si el navegador ya los tiene, no se reenvían.
  {
    const plain = await fetch(`${B.url}/i18n/es.js`, { headers: { 'accept-encoding': 'identity' } });
    const body = Buffer.from(await plain.arrayBuffer());
    const br = await new Promise((resolve) => http.get(`${B.url}/i18n/es.js`, { headers: { 'accept-encoding': 'br' } }, (r) => { const c = []; r.on('data', (d) => c.push(d)); r.on('end', () => resolve({ head: r.headers, body: Buffer.concat(c) })); }));
    assert.equal(br.head['content-encoding'], 'br');
    assert.ok(br.body.length < body.length / 3, `comprimido ocupa ${br.body.length} de ${body.length}`);
    assert.deepEqual((await import('node:zlib')).brotliDecompressSync(br.body), body, 'descomprimido es idéntico');
    const again = await fetch(`${B.url}/i18n/es.js`, { headers: { 'if-none-match': plain.headers.get('etag') } });
    assert.equal(again.status, 304);
    ok(`ficheros comprimidos (${Math.round(body.length / 1024)} → ${Math.round(br.body.length / 1024)} KB) y sin reenviar lo que el navegador ya tiene`);
  }

  step('Dominio propio verificado por DNS');
  root('domain', 'rent', 'miweb.test', '--days', '5', '--target', svc);
  await converged(all, 'alquiler del dominio');
  // Alquilado pero sin comprobar: ningún nodo lo sirve todavía, y ninguno consulta el DNS por su cuenta.
  assert.doesNotMatch((await visit(A, 'miweb.test')).text, /Libro de visitas/);
  assert.equal((await api(A, 'domain/miweb.test?fresh=1')).claims[0].verified, false);
  // Los nodos necesitan algo de saldo para anotar su respuesta.
  for (const n of all) root('transfer', (await status(n)).node, '2');
  await converged(all, 'saldo de los nodos');
  root('domain', 'check', 'miweb.test');
  const checked = await until(async () => { const c = (await api(B, 'domain/miweb.test')).claims[0]; return c.verified && !c.check.open ? c : null; }, 'dos nodos comprueban el dominio');
  assert.equal(checked.check.need, 2);
  assert.ok(checked.check.yes.length >= 2 && checked.check.yes.every((a) => a.seen.includes('webchain=' + founderAddress)), 'cada nodo anota lo que vio en el DNS');
  assert.ok(checked.check.no.every((a) => a.seen.includes('webchain=' + liarWallet)), 'el nodo que ve otra cosa queda en minoría, con su respuesta a la vista');
  await converged(all, 'comprobación');
  let site = await visit(A, 'miweb.test');
  assert.match(site.text, /Libro de visitas/);
  assert.match(site.headers['content-security-policy'], /sandbox allow-scripts/);
  const lib = (await visit(A, 'miweb.test', '/_/client.js')).text;
  assert.ok(lib.startsWith('const __WC__ = ') && lib.includes(svc) && lib.includes(A.url), 'la librería sabe qué app es y dónde está la wallet');
  assert.equal(JSON.parse((await visit(A, 'miweb.test', '/_/api/status')).text).chain, s.chain); // la API también responde en ese dominio
  const dom = await api(A, 'domain/miweb.test');
  assert.equal(dom.service, svc);
  assert.deepEqual(dom.claims.map((c) => [c.owner === founderAddress, c.verified]), [[true, true]]);
  // Otra wallet reclama el mismo dominio apuntando a otra app y pide que se compruebe: los nodos no la ven en el DNS.
  const squat = await viaC.call(alice, 'root', 'domain_rent', { domain: 'miweb.test', days: 1, target: club });
  assert.equal(squat.receipt.ok, true);
  await converged(all, 'reclamación ajena');
  assert.equal((await viaC.call(alice, 'root', 'domain_check', { domain: 'miweb.test' })).receipt.ok, true);
  const refused = await until(async () => { const c = (await api(A, 'domain/miweb.test')).claims.find((x) => x.owner === alice.address); return c.check && !c.check.open ? c : null; }, 'la reclamación ajena se rechaza');
  assert.deepEqual([refused.verified, refused.check.ok], [false, false]);
  await converged(all, 'comprobación rechazada');
  site = await visit(A, 'miweb.test');
  assert.match(site.text, /Libro de visitas/);
  assert.equal((await api(A, 'domain/miweb.test')).claims.filter((c) => c.verified).length, 1);
  // La comprobación consta en el libro, así que todos los nodos sirven el dominio, también el que veía otra cosa.
  for (const n of [B, D]) assert.match((await visit(n, 'miweb.test')).text, /Libro de visitas/);
  assert.equal((await api(D, 'domain/miweb.test')).service, svc);
  assert.equal((await fetch(`${A.url}/_/api/tls?domain=miweb.test`)).status, 200);
  assert.equal((await fetch(`${A.url}/_/api/tls?domain=otro.test`)).status, 404);
  // HTTPS automático. El nodo A lo ofrece: pide un certificado la primera vez que alguien llega por un nombre que
  // le corresponde (el suyo, o un dominio verificado que apunta a una app) y se niega para cualquier otro.
  const secure = (name, pathname = '/') => new Promise((resolve, reject) => {
    const req = https.get({ host: '127.0.0.1', port: PORT + 50, path: pathname, servername: name, headers: { host: name }, rejectUnauthorized: false, agent: false }, (res) => {
      const cert = res.socket.getPeerCertificate();
      let text = ''; res.on('data', (c) => { text += c; }); res.on('end', () => resolve({ status: res.statusCode, text, cn: cert.subject?.CN, validTo: new Date(cert.valid_to).getTime() }));
    });
    req.on('error', reject);
  });
  let page = await secure('miweb.test');
  assert.deepEqual([page.status, page.cn], [200, 'miweb.test']);
  assert.match(page.text, /Libro de visitas/);
  assert.ok(page.validTo > Date.now() + 60 * 86_400_000);
  page = await secure('localhost', '/_/api/status');
  assert.deepEqual([page.status, page.cn, JSON.parse(page.text).https], [200, 'localhost', true]);
  await assert.rejects(secure('otro.test'), 'no hay certificado para un dominio que no corresponde al nodo');
  await assert.rejects(secure('banco.example.com'));
  const certDir = path.join(A.dir, 'certs');
  assert.deepEqual(fs.readdirSync(certDir).filter((f) => f.endsWith('.json')).sort(), ['localhost.json', 'miweb.test.json']);
  assert.equal(fs.statSync(path.join(certDir, 'miweb.test.json')).mode & 0o077, 0, 'la clave del certificado solo la lee el operador');
  const firstCert = fs.readFileSync(path.join(certDir, 'miweb.test.json'), 'utf8');
  await secure('miweb.test');
  assert.equal(fs.readFileSync(path.join(certDir, 'miweb.test.json'), 'utf8'), firstCert, 'el certificado se reutiliza, no se pide otro en cada visita');
  assert.equal((await fetch(`${A.url}/.well-known/acme-challenge/no-existe`)).status, 404);
  // Lo que cada nodo dice de sí mismo, y a cuál apunta el dominio.
  const known = (await api(A, 'nodes')).nodes;
  assert.equal(known.length, 4);
  assert.deepEqual(known.filter((n) => n.https).map((n) => n.url), [A.url]);
  assert.equal((await api(A, 'domain/miweb.test')).pointsTo, A.url);
  assert.equal((await api(B, 'domain/miweb.test')).pointsTo, null);
  // Quien prefiera un proxy propio puede usarlo: el nodo le dice para qué dominios pedir certificado.
  assert.equal((await fetch(`${A.url}/_/api/tls?domain=localhost`)).status, 200);
  assert.equal((await fetch(`${B.url}/_/api/tls?domain=miweb.test`)).status, 200, 'el dominio está comprobado en el libro: vale para todos los nodos');
  const tmpNode = path.join(TMP, 'https-demo');
  execFileSync('node', [BIN, '--dir', tmpNode, 'init', '--port', '9399'], { stdio: 'ignore' });
  execFileSync('node', [BIN, '--dir', tmpNode, 'https', 'Nodo.Example.com', '--email', 'ops@example.com'], { stdio: 'ignore' });
  let tmpConf = JSON.parse(fs.readFileSync(path.join(tmpNode, 'config.json'), 'utf8'));
  assert.deepEqual([tmpConf.url, tmpConf.https, tmpConf.port, tmpConf.httpsPort, tmpConf.email, tmpConf.proxy], ['https://nodo.example.com', true, 80, 443, 'ops@example.com', undefined]);
  execFileSync('node', [BIN, '--dir', tmpNode, 'https', 'nodo.example.com', '--proxy', '--port', '9399'], { stdio: 'ignore' });
  tmpConf = JSON.parse(fs.readFileSync(path.join(tmpNode, 'config.json'), 'utf8'));
  assert.equal(tmpConf.proxy, true);
  assert.match(fs.readFileSync(path.join(tmpNode, 'Caddyfile'), 'utf8'), /ask http:\/\/127\.0\.0\.1:\d+\/_\/api\/tls[\s\S]*on_demand[\s\S]*reverse_proxy/);
  ok('HTTPS automático: certificado para el nodo y para el dominio verificado, y para nadie más');
  ok('el dominio abre la app cuando dos nodos confirman en el libro lo que dice su DNS; uno solo no puede falsearlo, y una reclamación ajena no lo secuestra');

  step('Gobierno: los cambios los aprueban los stakers');
  const denied = await viaC.call(alice, 'root', 'propose', { kind: 'params', data: { baseFee: 0 } });
  assert.equal(denied.receipt.error, 'not_staker');
  assert.equal((await viaC.call(alice, 'root', 'set_params', { baseFee: 0 })).receipt.error, 'no_method');
  root('propose', 'params', '{"baseFee":250}'); // el fundador puso todo el stake: su voto basta
  s = await converged(all, 'ajustes');
  assert.equal(s.params.baseFee, 250);
  assert.throws(() => root('propose', 'params', '{"burnPct":250}'), /fuera de los límites/);
  ok('sin stake no se puede proponer; con más de 2/3 el cambio se aplica en toda la red');
  // Versión de protocolo: la red aprueba pasar a la siguiente; entra en vigor por hora (un día de fábrica), no por
  // altura (desde la versión 6). Todos lo anotan y siguen igual. (El cambio completo, con la red en reposo: test/protocolo.js.)
  const pv = s.protocol.version; // una red nueva nace en la versión del software
  assert.equal(pv, s.protocol.supported);
  root('propose', 'protocol', String(pv + 1));
  s = await converged(all, 'versión de protocolo aprobada');
  for (const n of all) { const st = await status(n); assert.deepEqual([st.protocol.version, st.protocol.next.version, st.protocol.next.height, st.protocol.next.notBefore - st.time], [pv, pv + 1, st.height + 1, 24 * 3_600_000]); }
  // Como ningún nodo conoce todavía esa versión, se anula antes de que llegue su bloque.
  root('propose', 'protocol', 'cancel');
  s = await converged(all, 'versión anulada');
  assert.equal(s.protocol.next, null);
  ok('la red aprueba una versión nueva de las reglas del núcleo para un bloque futuro, y puede anularla; mientras, todos los nodos siguen en la actual');

  step('Nueva versión del servicio root, aprobada por votación');
  {
    // El root no se actualiza publicándolo como una app. (El adjunto tiene que ser el que la operación firma: uno
    // que no coincide ni siquiera se admite.)
    const junk = Buffer.alloc(10);
    const sha256 = (x) => crypto.createHash('sha256').update(x).digest('hex');
    assert.equal((await viaC.call(alice, 'root', 'deploy', { codeHash: sha256(junk), size: 10, service: 'root' }, junk.toString('base64'))).receipt.ok, false);
    await assert.rejects(viaC.call(alice, 'root', 'deploy', { codeHash: 'a'.repeat(64), size: 10, service: 'root' }, junk.toString('base64')), /blob_mismatch/);
    await assert.rejects(viaC.call(alice, 'root', 'transfer', { to: s.founder, amount: 1 }, junk.toString('base64')), /bad_tx/, 'un adjunto en una operación que no lo usa');
  }
  root('propose', 'upgrade', ROOT_DIR);
  await converged(all, 'actualización del root');
  for (const n of all) assert.equal((await wc.connect(n.url).get('svc:root', 'root')).version, 2);
  root('transfer', alice.address, '5');
  await converged(all, 'operación con el root nuevo');
  ok('todos los nodos pasan a ejecutar la versión 2 del root');

  step('Pedir tokens: una wallet sin saldo recibe de un fondo dotado; una entrega por intervalo en toda la red');
  {
    const via = all.map((n) => wc.connect(n.url));
    const claim = async (w, i) => { try { const r = await via[i % 4].call(w, 'root', 'handout_claim', {}); return { ok: r.receipt.ok, w, r }; } catch (e) { return { ok: false, code: e.code, detail: e.detail, w }; } };
    // De fábrica, desactivado: no se puede pedir, y la petición ni siquiera entra en la cola de un nodo.
    for (const n of all) assert.equal((await status(n)).handout.amount, 0);
    assert.match(root('handout'), /desactivado/);
    const nobody = await wc.newWallet();
    assert.equal((await claim(nobody, 2)).code, 'handout_off');
    assert.equal((await status(C)).pending, 0);
    // Se dota el fondo (operación corriente, pagada) y el stake vota cuánto se entrega y cada cuánto.
    assert.match(root('handout', 'fund', '10'), /Fondo dotado/);
    root('propose', 'params', '{"handoutAmount":2000000,"handoutHours":1}');
    s = await converged(all, 'fondo dotado y ajustes votados');
    assert.deepEqual(s.handout, { amount: 2 * U, hours: 1, pool: 10 * U, given: 0, count: 0, last: null, next: 0 });
    assert.match(root('handout'), /cada 1 h/);
    // Una petición que no es exactamente la suya no se admite.
    for (const extra of [{ args: { x: 1 } }, { args: { amount: 9 * U } }, { blob: 'AAAA' }]) {
      const tx = await wc.signTx(s.chain, { service: 'root', method: 'handout_claim', args: extra.args ?? {}, nonce: 1, blob: extra.blob }, nobody);
      assert.equal((await api(B, 'tx', { tx })).error, 'bad_tx', JSON.stringify(extra));
    }
    // 200 wallets que no han existido nunca piden a la vez, repartidas entre los cuatro nodos. A la vez se envía una
    // operación corriente, para medir que la red no se frena.
    const crowd = await Promise.all(Array.from({ length: 200 }, () => wc.newWallet()));
    const h0 = s.height, supply0 = s.supply.total - (await wc.connect(A.url).get('rewards_pool', 'root') ?? 0);
    const t0 = Date.now();
    const normal = (async () => { const r = await viaC.call(alice, 'root', 'transfer', { to: bob.address, amount: 1 }); return { ms: Date.now() - t0, ok: r.receipt.ok }; })();
    let slowest = 0;
    const probe = setInterval(async () => { const t = Date.now(); await status(D); slowest = Math.max(slowest, Date.now() - t); }, 100);
    const results = await Promise.all(crowd.map(claim));
    const burst = Date.now() - t0;
    const paid = await normal;
    clearInterval(probe);
    const won = results.filter((x) => x.ok), lost = results.filter((x) => !x.ok);
    assert.equal(won.length, 1, `entra exactamente una petición: ${JSON.stringify(results.map((x) => x.code ?? 'ok').reduce((o, c) => ({ ...o, [c]: (o[c] ?? 0) + 1 }), {}))}`);
    assert.deepEqual([...new Set(lost.map((x) => x.code))].filter((c) => !['handout_taken', 'handout_wait'].includes(c)), [], 'las demás se descartan diciendo por qué: otra llegó antes, o ya se hizo la entrega');
    assert.deepEqual([won[0].r.receipt.fee, won[0].r.receipt.result.amount], [0, 2 * U]);
    assert.equal(paid.ok, true);
    s = await converged(all, 'tras las 200 peticiones');
    for (const n of all) {
      const st = await status(n);
      assert.deepEqual([st.handout.pool, st.handout.given, st.handout.count, st.handout.last === won[0].r.time, st.handout.next, st.pending], [8 * U, 2 * U, 1, true, won[0].r.time + 3_600_000, 0], `registro en ${n.name}`);
    }
    assert.deepEqual(await api(B, 'account/' + won[0].w.address), { address: won[0].w.address, balance: 2 * U, staked: 0, nonce: 1, next: 2 });
    // Las 199 descartadas no dejan rastro: sin saldo, sin nonce, sin nada en la cola, y ninguna operación suya en el libro.
    for (const n of [A, D]) for (const x of lost) { const acc = await api(n, 'account/' + x.w.address); assert.deepEqual([acc.balance, acc.nonce, acc.next], [0, 0, 1]); }
    const moves = await api(C, 'ledger?limit=200&account=handout');
    assert.deepEqual(moves.items.map((m) => [m.why, m.amount, m.to === 'handout' ? 'fondo' : m.to]).reverse(), [['handout_fund', 10 * U, 'fondo'], ['handout', 2 * U, won[0].w.address]], 'en el libro: una dotación y una entrega, identificadas como tales');
    let claimsInBook = 0;
    for (let h = h0 + 1; h <= s.height; h++) claimsInBook += (await api(A, 'block/' + h)).txs.filter((t) => t.tx.method === 'handout_claim').length;
    assert.equal(claimsInBook, 1, 'en los bloques producidos solo hay una petición');
    assert.equal(s.supply.total - (await wc.connect(A.url).get('rewards_pool', 'root') ?? 0) < supply0 + 1, true); // nada se crea: solo se destruye la comisión de la transferencia corriente
    assert.ok(paid.ms < 15_000 && slowest < 5_000, `la red no se frena: transferencia en ${paid.ms} ms, respuesta más lenta ${slowest} ms`);
    ok(`200 wallets nuevas pidiendo a la vez en 4 nodos (${burst} ms): entra 1, las otras 199 se descartan sin rastro; los nodos coinciden; una transferencia enviada a la vez se confirmó en ${paid.ms} ms y el nodo respondió siempre en menos de ${slowest + 1} ms`);
    // Antes de que pase el intervalo no se puede pedir, lo pida quien lo pida, y no se produce ni un bloque.
    const h1 = (await status(A)).height;
    const again = await Promise.all([won[0].w, ...crowd.slice(0, 39)].map(claim));
    assert.deepEqual([...new Set(again.map((x) => x.code))], ['handout_wait']);
    assert.equal(again[0].detail.until, won[0].r.time + 3_600_000);
    assert.throws(() => root('handout', 'claim'), /intervalo/);
    await sleep(1500);
    for (const n of all) assert.deepEqual([(await status(n)).height, (await status(n)).pending], [h1, 0]);
    assert.match(root('handout'), /Se podrá volver a pedir/);
    ok('segunda petición antes de tiempo, de la misma wallet o de otras 40: rechazada en la entrada de cada nodo, sin bloque, sin coste para nadie');
  }

  step('Retirada de contenido: lo piden terceros, lo deciden los stakers, lo aplican los nodos');
  const entryKey = (await wc.connect(A.url).list('entry:', store))[0].key;
  const ask = await viaC.call(alice, 'root', 'propose', { kind: 'hide', data: { targets: [{ kind: 'service', id: club }, { kind: 'record', id: store, key: entryKey }, { kind: 'tx', id: signed.hash }], category: 'fraud', reason: 'Prueba de retirada: contenido que no debe servirse.' } });
  assert.equal(ask.receipt.ok, true, ask.receipt.error);
  assert.equal(ask.receipt.result.status, 'open');
  await converged(all, 'petición de retirada');
  assert.equal((await fetch(`${B.url}/${club}/`)).status, 200, 'pedirlo no retira nada');
  root('vote', String(ask.receipt.result.id), 'yes');
  await converged(all, 'retirada aprobada');
  for (const n of all) {
    assert.equal((await fetch(`${n.url}/${club}/`)).status, 451);
    assert.equal((await fetch(`${n.url}/_/api/store/${clubStore}`)).status, 451);
    assert.equal((await api(n, 'apps')).apps.find((x) => x.id === club).hidden, true);
    assert.equal((await api(n, 'apps')).apps.find((x) => x.id === club).title, undefined);
    const item = (await api(n, `store/${store}?prefix=entry:`)).items[0];
    assert.deepEqual([item.key, item.value, item.hidden], [entryKey, null, true]);
    assert.equal((await api(n, `store/${store}/${encodeURIComponent(entryKey)}`)).hidden, true);
    const t = await api(n, 'tx/' + signed.hash);
    assert.deepEqual([t.hidden, t.tx.args, t.tx.from], [true, {}, alice.address]);
    assert.equal((await api(n, 'hidden')).voted.length, 3);
    assert.match(await (await fetch(`${n.url}/guestbook/`)).text(), /Libro de visitas/); // lo demás sigue igual
  }
  // La lógica sigue viendo el dato (si no, los nodos discreparían): Alice sigue sin poder firmar dos veces.
  assert.match((await viaC.call(alice, svc, 'sign', { name: 'Alice', msg: 'de nuevo' })).receipt.error, /ya ha firmado/);
  root('propose', 'unhide', JSON.stringify({ targets: [{ kind: 'service', id: club }, { kind: 'record', id: store, key: entryKey }, { kind: 'tx', id: signed.hash }], category: 'other', reason: 'Fin de la prueba: se vuelve a mostrar.' }));
  await converged(all, 'retirada revertida');
  for (const n of all) {
    assert.equal((await fetch(`${n.url}/${club}/`)).status, 200);
    assert.equal((await api(n, `store/${store}?prefix=entry:`)).items[0].value.wallet, alice.address);
    assert.equal((await api(n, 'hidden')).voted.length, 0);
  }
  ok('lo retirado deja de servirse en los 4 nodos sin tocar la cadena, y se puede revertir');

  step('Publicación automática: una versión nueva firmada con la clave de una variable de entorno');
  // Lo que hace un sistema de integración continua: sin ficheros de wallet, solo WEBCHAIN_KEY, --node y --update.
  const ciDir = path.join(TMP, 'ci-vacio');
  const ciKey = openWalletFile(path.join(A.dir, 'wallets', 'founder.json'), process.env.WEBCHAIN_PASSWORD).secret;
  const ci = (key, ...args) => execFileSync('node', [BIN, '--dir', ciDir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, WEBCHAIN_KEY: key } });
  const v0 = (await wc.connect(A.url).get('svc:' + svc, 'root')).version;
  ci(ciKey, 'deploy', EXAMPLE, '--update', svc, '--node', C.url);
  await converged(all, 'versión publicada desde CI');
  for (const n of all) assert.equal((await wc.connect(n.url).get('svc:' + svc, 'root')).version, v0 + 1);
  assert.equal((await wc.connect(D.url).list('entry:', store)).length, 1, 'los datos se conservan');
  assert.throws(() => ci('esto-no-es-una-clave', 'deploy', EXAMPLE, '--update', svc, '--node', C.url));
  assert.throws(() => ci(alice.secret, 'deploy', EXAMPLE, '--update', svc, '--node', C.url), 'otra wallet no puede actualizar la app');
  assert.equal(fs.existsSync(ciDir), false, 'no deja nada en disco');
  ok('con solo la clave en una variable se publica una versión nueva; una clave ajena no puede');

  step('Cesión con condiciones: tokens que no se pueden transferir, u obligados a stake, hasta una fecha');
  {
    const carol = await wc.newWallet();
    const nodeB = (await status(B)).node;
    root('transfer', carol.address, '5');
    root('grant', carol.address, '300', '--days', '30');
    await converged(all, 'oferta');
    assert.equal((await api(C, 'store/root/locks:' + carol.address)).value, null, 'una oferta no le impone nada a quien la recibe');
    assert.equal((await viaC.call(carol, 'root', 'grant_accept', { from: founderAddress })).receipt.ok, true);
    root('grant', carol.address, '400', '--days', '60', '--stake', '--on', nodeB);
    assert.equal((await viaC.call(carol, 'root', 'grant_accept', { from: founderAddress })).receipt.ok, true);
    await converged(all, 'cesión');
    for (const n of all) {
      const acc = await api(n, 'account/' + carol.address);
      const locks = (await api(n, 'store/root/locks:' + carol.address)).value;
      assert.ok(acc.balance > 4.9 * U && acc.balance <= 5 * U);
      assert.deepEqual([acc.staked, locks.bal, locks.at[nodeB], locks.grants.length], [400 * U, 300 * U, 400 * U, 2]);
    }
    const tryOut = await viaC.call(carol, 'root', 'transfer', { to: bob.address, amount: 10 * U });
    assert.equal(tryOut.receipt.error, 'insufficient_funds', 'lo bloqueado no está en el saldo que se puede gastar');
    assert.equal((await viaC.call(carol, 'root', 'unstake', { node: nodeB, amount: 400 * U })).receipt.error, 'stake_committed');
    assert.equal((await viaC.call(carol, 'root', 'unlock', {})).receipt.error, 'nothing_to_unlock');
    assert.equal((await viaC.call(carol, 'root', 'stake_locked', { node: nodeB, amount: 300 * U })).receipt.ok, true);
    await converged(all, 'stake desde lo bloqueado');
    assert.equal((await api(D, 'account/' + carol.address)).staked, 700 * U);
    ok('las cesiones quedan igual en los 4 nodos: lo bloqueado no se gasta ni sale del stake antes de tiempo, pero sí puede aportarse y rinde');
  }

  step('Rendimiento del stake: para quien lo puso');
  const rewards = (await api(A, 'ledger?limit=200&account=mint')).items.filter((m) => m.why === 'reward');
  assert.ok(rewards.length > 0);
  assert.ok(rewards.every((m) => m.to === 'rewards'), 'se acumula por nodo; no se abona a nadie en cada bloque');
  assert.equal(new Set(rewards.map((m) => m.node)).size, 4, 'por el stake puesto en los 4 nodos');
  {
    const view = await api(B, 'stake?address=' + s.founder);
    assert.ok(Object.keys(view.pending).length >= 4 && Object.values(view.pending).every((v) => v > 0), 'la wallet fundadora tiene rendimiento pendiente en los nodos en que aportó');
    const nodeD = Object.keys(view.pending).sort()[0];
    const before = (await api(A, 'account/' + s.founder)).balance;
    assert.match(root('claim', nodeD), /Cobrado/);
    await converged([A, B, C, D], 'cobro del rendimiento');
    assert.ok((await api(C, 'account/' + s.founder)).balance > before - 1 * U, 'cobrado en su saldo');
    assert.ok(((await api(C, 'stake?address=' + s.founder)).pending[nodeD] ?? 0) < view.pending[nodeD], 'y deja de estar pendiente');
    for (const n of [B, C, D]) assert.deepEqual((await api(n, 'stake')).validators, (await api(A, 'stake')).validators);
  }
  ok('el rendimiento se acumula para quien aportó el stake y lo cobra cuando quiere; los nodos de otros no lo cobran');

  step('El libro: cada token se puede seguir');
  const sup = await Promise.all(all.map((n) => api(n, 'supply')));
  for (const x of sup) assert.deepEqual(x, sup[0]);
  assert.equal(sup[0].minted.genesis + sup[0].minted.rewards - sup[0].burnedBy.fees - sup[0].burnedBy.services, sup[0].total);
  assert.equal(sup[0].staked, (4_000_000 + 700) * U); // los cuatro nodos, más lo que Carol tiene en stake por la cesión
  const led = await api(D, `ledger?limit=200&account=${alice.address}`);
  const net = led.items.reduce((t, m) => t + (m.to === alice.address ? m.amount : -m.amount), 0);
  assert.equal(net, (await api(A, 'account/' + alice.address)).balance);
  const g = await api(C, 'block/0');
  assert.deepEqual(g.moves.map((m) => m.why), ['genesis', 'genesis', 'stake']);
  const last = await api(B, `block/${(await status(B)).height}`);
  assert.ok(last.proposer && last.signers.length >= 3 && last.summary.fees > 0);
  ok(`creado − destruido = existente (${sup[0].total / U}); el saldo de una wallet sale de sumar sus ${led.total} movimientos`);

  step('Tolerancia a fallos: cae 1 de 4 validadores');
  await stop(D);
  root('transfer', alice.address, '10');
  const three = await converged([A, B, C], 'con 3 de 4');
  ok(`la red sigue confirmando (altura ${three.height})`);

  step('Sin quórum: caen 2 de 4 validadores');
  await stop(C);
  const before = (await status(A)).height;
  const stuck = await wc.signTx(s.chain, { service: 'root', method: 'transfer', args: { to: bob.address, amount: 7 }, nonce: (await api(A, 'account/' + alice.address)).next }, alice);
  const pendingTx = api(A, 'tx', { tx: stuck });
  await sleep(6000);
  assert.equal((await status(A)).height, before);
  assert.equal((await status(B)).height, before);
  ok('con la mitad del stake no se confirma nada (ni se bifurca)');
  await start(C);
  // La API deja de esperar a los 20 s; si la red tarda más en reagruparse, se consulta hasta que quede confirmada.
  const first = await pendingTx;
  const done = first.receipt ? first : await until(async () => { const r = await api(A, 'tx/' + first.hash); return r.receipt && r; }, 'confirmación tras recuperar el quórum', 60_000);
  assert.equal(done.receipt?.ok, true, JSON.stringify(done));
  ok('al volver un validador, la operación pendiente se confirma');

  step('El nodo caído vuelve y se pone al día');
  // Su operador decide, por su cuenta, no servir una app en su nodo.
  const dConf = JSON.parse(fs.readFileSync(path.join(D.dir, 'config.json'), 'utf8'));
  fs.writeFileSync(path.join(D.dir, 'config.json'), JSON.stringify({ ...dConf, block: ['service:' + club] }, null, 2));
  await start(D);
  await converged(all, 'reincorporación de D');
  assert.equal((await fetch(`${D.url}/${club}/`)).status, 451);
  assert.equal((await fetch(`${A.url}/${club}/`)).status, 200);
  assert.deepEqual((await api(D, 'hidden')).local, ['service:' + club]);
  assert.ok(fs.readFileSync(path.join(A.dir, 'votes.log'), 'utf8').trim().split('\n').every((l) => JSON.parse(l).height > 0), 'cada validador guarda en disco lo que ha firmado');
  ok('D recupera los bloques perdidos y coincide con el resto; su operador bloquea una app solo en su nodo');

  step('Un nodo nuevo se une tarde y reconstruye todo el estado');
  cli(E, 'join', B.url, '--port', String(E.port));
  await start(E);
  s = await converged([...all, E], 'nodo E');
  assert.equal((await wc.connect(E.url).list('entry:', store)).length, 1);
  assert.match(await (await fetch(`${E.url}/guestbook/`)).text(), /Libro de visitas/);
  assert.equal(s.validators.length, 4);
  assert.deepEqual([s.handout.count, (await status(E)).handout], [1, (await status(A)).handout], 'el registro del fondo de entregas, igual en el nodo que sincroniza desde cero');
  ok('E sirve la web y los datos sin ser validador');

  step('Reinicio: el estado se reconstruye desde disco');
  await stop(A);
  await start(A);
  s = await converged([...all, E], 'reinicio de A');
  root('transfer', bob.address, '1');
  s = await converged([...all, E], 'operación tras el reinicio');
  assert.deepEqual([(await status(A)).handout.given, (await status(A)).handout], [2 * U, (await status(E)).handout], 'y tras recargar el libro desde disco');
  // Privacidad: tras atender cientos de peticiones, ningún nodo ha dejado en disco la dirección IP de quien le habló.
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  // (Los zips de las apps son contenido publicado y van comprimidos: tres bytes al azar pueden parecer «::1». Se
  // comprueba lo que el nodo escribe por su cuenta.)
  for (const n of [...all, E]) for (const f of walk(n.dir).filter((x) => !x.endsWith('.zip'))) assert.doesNotMatch(fs.readFileSync(f, 'latin1'), /127\.0\.0\.1|::ffff:|::1\b/, `${f} contiene una dirección IP`);
  ok('ningún nodo guarda en disco direcciones IP de quienes lo visitan');

  step('Parada de emergencia, y borrado: el 80 % del stake ordena eliminar un contenido de todos los nodos');
  const todos = [...all, E];
  const SECRET = 'CONTENIDO-QUE-HAY-QUE-BORRAR-7c1f';
  const lesivo = await viaC.call(bob, svc, 'sign', { name: 'Bob', msg: SECRET });
  assert.equal(lesivo.receipt.ok, true, lesivo.receipt.error);
  await converged(todos, 'contenido lesivo');
  const entradas = await wc.connect(A.url).list('entry:', store);
  const victim = entradas.find((x) => JSON.stringify(x.value).includes(SECRET));
  const kept = entradas.find((x) => !JSON.stringify(x.value).includes(SECRET));
  assert.ok(victim && kept, 'hay un dato que borrar y otro que debe quedar');
  const book = (n) => fs.readFileSync(path.join(n.dir, 'blocks.jsonl'), 'utf8');
  // El estado dice lo que ocupa el fichero del libro de ese nodo (entre dos bloques, exactamente lo que hay en disco).
  {
    let igual = false;
    for (let i = 0; i < 40 && !igual; i++) { const bytes = (await api(A, 'status')).book.bytes; igual = Number.isSafeInteger(bytes) && bytes > 0 && bytes === fs.statSync(path.join(A.dir, 'blocks.jsonl')).size; if (!igual) await sleep(100); }
    assert.ok(igual, 'el tamaño del libro que da el estado es el del fichero en disco');
  }
  const clubZip = book(A).split('\n').filter(Boolean).map((l) => JSON.parse(l)).flatMap(({ block, fx }) => block.txs.filter((tx, i) => tx.blob && fx.receipts[i].result?.service === club)).map((tx) => tx.blob.slice(0, 300))[0];
  assert.ok(clubZip && todos.every((n) => book(n).includes(SECRET) && book(n).includes(clubZip)), 'antes del borrado, todos los nodos guardan el contenido');
  const clubHash = (await api(A, 'store/root/svc:' + club)).value.codeHash;
  assert.ok(todos.every((n) => fs.existsSync(path.join(n.dir, 'blobs', clubHash + '.zip'))), 'cada nodo guarda en disco el zip de la app');
  const clubFunds = (await api(A, 'account/' + club)).balance;
  const ownerBefore = (await api(A, 'account/' + s.founder)).balance;
  const motivo = 'Se ha publicado en el libro de visitas un contenido gravemente lesivo, y una app que lo difunde: se pide detener la red y eliminarlos.';
  const orden = JSON.stringify({ targets: [{ kind: 'record', id: store, key: victim.key }, { kind: 'service', id: club }], category: 'illegal', reason: motivo });
  root('propose', 'halt', JSON.stringify({ category: 'illegal', reason: motivo }));
  await converged(todos, 'parada');
  assert.equal((await viaC.call(alice, 'root', 'transfer', { to: bob.address, amount: 1 }).catch((e) => ({ receipt: { error: e.code ?? e.message } }))).receipt.error, 'halted');
  assert.throws(() => root('propose', 'erase', JSON.stringify({ targets: [{ kind: 'record', id: 'root', key: 'bal:' + bob.address }], category: 'illegal', reason: motivo })), /borrar/, 'lo del root no se puede borrar');
  root('propose', 'erase', orden);
  s = await converged(todos, 'borrado');
  for (const n of todos) {
    assert.ok(!book(n).includes(SECRET), `${n.name} sigue guardando el dato borrado`);
    assert.ok(!book(n).includes(clubZip), `${n.name} sigue guardando el código de la app borrada`);
    assert.ok(!fs.existsSync(path.join(n.dir, 'blobs', clubHash + '.zip')), `${n.name} sigue guardando el zip de la app borrada`);
    assert.ok(fs.readdirSync(path.join(n.dir, 'blobs')).length >= 2, 'los zips de las demás apps siguen en disco');
    assert.deepEqual((await wc.connect(n.url).list('entry:', store)).map((x) => x.key), [kept.key], 'queda el dato que no se pidió borrar');
    const seen = await api(n, 'tx/' + lesivo.hash);
    assert.deepEqual([seen.erased, seen.tx.args, seen.receipt.fee], [true, {}, lesivo.receipt.fee], 'de la operación queda quién, cuándo y qué pagó; no su contenido');
    assert.equal((await fetch(`${n.url}/${club}/`)).status, 451);
  }
  assert.equal((await api(A, 'account/' + club)).balance, 0);
  assert.equal((await api(A, 'account/' + s.founder)).balance - ownerBefore > 0 || clubFunds === 0, true, 'los tokens de la app vuelven a quien la publicó');
  ok('el dato, la operación que lo escribió y el código de la app desaparecen del disco de los 5 nodos; la contabilidad queda intacta');

  // El libro sigue siendo válido: un nodo que reinicia lo comprueba entero, y uno nuevo lo reconstruye.
  await stop(A); await start(A);
  await stop(C); await start(C);
  s = await converged(todos, 'reinicio tras el borrado');
  const F = make('f', 6);
  cli(F, 'join', B.url, '--port', String(F.port));
  await start(F);
  s = await converged([...todos, F], 'nodo nuevo tras el borrado');
  assert.ok(!book(F).includes(SECRET) && !book(F).includes(clubZip));
  assert.equal((await api(F, 'account/' + bob.address)).balance, (await api(A, 'account/' + bob.address)).balance);
  assert.equal((await api(F, 'supply')).total, (await api(A, 'supply')).total);
  ok(`tras borrar, los nodos reinician y un nodo nuevo reconstruye el mismo estado (${s.results.slice(0, 16)}…) sin haber visto nunca el contenido`);

  // Nadie puede aprovechar el mecanismo para quitar del libro algo que no se ordenó borrar.
  await stop(F);
  const intacto = book(F);
  const sha = (x) => crypto.createHash('sha256').update(x).digest('hex');
  const edited = (when, change) => { let done = false; return intacto.split('\n').filter(Boolean).map((l) => { if (done || !when(l)) return l; const rec = JSON.parse(l); done = change(rec); return done ? JSON.stringify(rec) : l; }).join('\n') + '\n'; };
  const boot = (text) => { fs.writeFileSync(path.join(F.dir, 'blocks.jsonl'), text); const r = spawnSync('node', [BIN, '--dir', F.dir, 'start'], { encoding: 'utf8', timeout: 45_000 }); return (r.stdout + r.stderr).slice(-3000); };
  // 1) Quitar un dato que nadie ordenó borrar, con la operación que lo escribió.
  const keptKey = `${store}/${kept.key}`;
  const hole = edited((l) => l.includes(kept.key), (rec) => {
    const j = rec.fx.receipts.findIndex((r) => (r.w ?? []).includes(keptKey));
    if (j < 0) return false;
    rec.fx.writes = rec.fx.writes.map(([k, v]) => (k === keptKey ? [k, { h: sha(v) }] : [k, v]));
    rec.fx.receipts[j] = redactReceipt(rec.fx.receipts[j]);
    rec.block.txs[j] = redactTx(rec.block.txs[j]);
    return true;
  });
  assert.notEqual(hole, intacto);
  assert.match(boot(hole), /sin una orden/, 'un dato que falta sin orden de borrado invalida la copia');
  // 2) y 3) En un bloque que ya no puede re-ejecutarse (el del dato borrado): quitar un saldo, o cambiarlo.
  const isBal = (k) => k.startsWith('root/bal:');
  const noBal = edited((l) => l.includes('"erased":true'), (rec) => { const w = rec.fx.writes.find(([k, v]) => isBal(k) && typeof v === 'string'); if (!w) return false; w[1] = { h: sha(w[1]) }; return true; });
  assert.match(boot(noBal), /no se puede borrar/, 'un saldo no puede faltar nunca');
  const richer = edited((l) => l.includes('"erased":true'), (rec) => { const w = rec.fx.writes.find(([k, v]) => isBal(k) && typeof v === 'string'); if (!w) return false; w[1] = String(Number(w[1]) + 1_000_000); return true; });
  assert.match(boot(richer), /no coincide con el resultado firmado/, 'un saldo cambiado en el acta no pasa');
  // 4) Si a un bloque íntegro solo le falta un valor en el acta, el nodo no lo necesita: lo recalcula ejecutando.
  fs.writeFileSync(path.join(F.dir, 'blocks.jsonl'), intacto);
  await start(F);
  s = await converged([...todos, F], 'copia restaurada');
  ok('una copia a la que le falta un dato sin orden, le falta un saldo o tiene un saldo cambiado, no arranca');

  // Sincronizar un tramo con contenido borrado es todo o nada (ADR 0052). F se unió después del borrado: los bloques
  // con huecos y su orden le llegaron juntos, se comprobaron aparte y se incorporaron de una vez.
  assert.match(F.log, /incorporados los bloques \d+ a \d+, a los que les falta contenido/, 'el nodo nuevo no pasó por la comprobación del tramo');
  await stop(F);
  const enteras = intacto.split('\n').filter(Boolean);
  const primerHueco = enteras.findIndex((l) => /"erased":true|"blobHash"|\{"h":"/.test(l));
  assert.ok(primerHueco > 0 && primerHueco < enteras.length - 1);
  const aMedias = enteras.slice(0, primerHueco + 1).join('\n') + '\n'; // el bloque con el hueco, sin la orden que lo ampara
  // 1) Un apagón justo ahí, a mitad de incorporar el tramo: al arrancar deshace lo que quedó a medias y lo vuelve a pedir.
  fs.writeFileSync(path.join(F.dir, 'blocks.jsonl'), aMedias);
  fs.writeFileSync(path.join(F.dir, 'tramo.json'), JSON.stringify({ keep: primerHueco, upTo: enteras.length }));
  F.log = '';
  await start(F);
  s = await converged([...todos, F], 'tras un apagón a mitad de incorporar un tramo');
  assert.match(F.log, /se apagó mientras incorporaba los bloques/);
  assert.ok(!fs.existsSync(path.join(F.dir, 'tramo.json')) && !fs.existsSync(path.join(F.dir, 'blocks.jsonl.tramo')));
  assert.deepEqual((await wc.connect(F.url).list('entry:', store)).map((x) => x.key), [kept.key]);
  await stop(F);
  // 2) Un nodo que quedó con una copia recortada sin orden (la sincronizó de un servidor de dos caras con una versión
  //    anterior, o murió a medias sin la marca): no arranca, no borra nada, y dice exactamente qué hacer. Se hace.
  for (const [what, text] of [['un tramo a medias sin su marca', aMedias], ['una copia recortada sin orden', hole]]) {
    const said = boot(text);
    assert.match(said, /no es válida/, what);
    const mv = /mv "([^"]+)" "([^"]+)"/.exec(said);
    assert.ok(mv && mv[1] === path.join(F.dir, 'blocks.jsonl'), `el nodo no dice qué hacer con ${what}: ${said.slice(-400)}`);
    assert.equal(fs.readFileSync(mv[1], 'utf8'), text, 'el nodo ha tocado una copia que no era válida');
    fs.rmSync(mv[2], { force: true });
    fs.renameSync(mv[1], mv[2]);
    await start(F);
    s = await converged([...todos, F], `recuperación de ${what}`);
    assert.equal(fs.readFileSync(mv[2], 'utf8'), text, 'lo apartado sigue ahí: no se borra nada del operador');
    assert.deepEqual((await wc.connect(F.url).list('entry:', store)).map((x) => x.key), [kept.key], 'recuperado, tiene el dato que la copia recortada no tenía');
    assert.ok(!book(F).includes(SECRET));
    await stop(F);
  }
  fs.writeFileSync(path.join(F.dir, 'blocks.jsonl'), intacto);
  await start(F);
  s = await converged([...todos, F], 'copia restaurada');
  ok('un apagón a mitad de incorporar un tramo se deshace solo al arrancar; una copia recortada sin orden no arranca, no se borra, y siguiendo lo que dice el nodo (apartar el fichero) vuelve a sincronizar entera');

  // Un nodo malicioso ofrece esa misma copia recortada a uno nuevo. Los bloques llevan firmas válidas y sus huellas
  // cuadran, pero falta un dato que nadie ordenó borrar: el nodo nuevo lo detecta ANTES de guardar nada.
  const badLines = hole.split('\n').filter(Boolean);
  const goodLines = intacto.split('\n').filter(Boolean);
  const holeAt = badLines.findIndex((l, i) => l !== goodLines[i]) + 1;
  const liar = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    const send = (body) => { res.writeHead(200, { 'content-type': 'application/json' }); res.end(body); };
    if (u.pathname === '/_/p2p/genesis') return send(fs.readFileSync(path.join(F.dir, 'genesis.json'), 'utf8'));
    if (u.pathname === '/_/p2p/hello') return send(JSON.stringify({ height: badLines.length, peers: [] }));
    if (u.pathname === '/_/p2p/blocks') { const from = Math.max(1, Number(u.searchParams.get('from')) || 1); return send(`[${badLines.slice(from - 1, from + 19).join(',')}]`); }
    if (u.pathname === '/_/api/status') return send(JSON.stringify({ chain: s.chain, height: badLines.length }));
    res.writeHead(404); res.end();
  });
  await new Promise((r) => liar.listen(PORT + 60, r));
  const G = make('g', 7);
  cli(G, 'join', B.url, '--port', String(G.port));
  const confG = path.join(G.dir, 'config.json');
  fs.writeFileSync(confG, JSON.stringify({ ...JSON.parse(fs.readFileSync(confG, 'utf8')), peers: [`http://localhost:${PORT + 60}`] }));
  await start(G);
  await until(() => /huecos sin orden de borrado/.test(G.log), 'el nodo nuevo detecta la copia recortada');
  const gs = await status(G);
  assert.ok(gs.height < holeAt, `el nodo nuevo no acepta el bloque recortado (se queda en ${gs.height}, el hueco está en ${holeAt})`);
  assert.ok(!fs.existsSync(path.join(G.dir, 'blocks.jsonl')) || !book(G).includes('"erased":true') || gs.height < holeAt);
  await stop(G); liar.close();
  ok(`un nodo que ofrece una copia con un hueco sin orden de borrado es descartado: el nodo nuevo no guarda el bloque ${holeAt}`);
  ok(`6 nodos en altura ${s.height} con el mismo estado ${s.results.slice(0, 16)}…`);
  console.log(`\nExisten ${s.supply.total / U} ${s.token.symbol} · destruidos ${s.supply.burned / U}\n\nTODO CORRECTO`);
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

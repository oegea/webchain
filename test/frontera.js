// La frontera de red (docs/adr/0051): ninguna entrada del nodo interpreta datos de forma libre mayores que lo que las
// reglas permiten a ese dato, y lo grande se autentica antes de interpretarlo.
//   node test/frontera.js
//
// Tres partes:
//  1. Las funciones de la frontera (src/wire.js), solas: leen lo mismo que JSON.parse y rechazan sin interpretar.
//  2. Un nodo real dentro de este proceso: CADA entrada con su peor caso, midiendo cuánto tiempo seguido deja ocupado
//     el hilo del nodo (que es el del consenso). Son las medidas de la tabla del ADR, con su umbral.
//  3. Una red real de 3 validadores, con las tasas de fábrica: el ataque de la ronda 21 (peticiones sin firma de
//     25 MB por HTTP y entre nodos, propuestas inventadas, un servidor que se hace pasar por nodo) no frena la red, y
//     lo legítimo sigue entrando (apps de casi 10 MB, un bloque con varios zips, un nodo que se une, uno que se reinicia).
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { Kernel, blockHash, blockForm, voteBody, txBytes, resultsOf } from '../src/kernel.js';
import { messageForm } from '../src/consensus.js';
import { K, DEFAULT_PARAMS } from '../src/params.js';
import { newWallet, sign, signTx, sha256, txHash } from '../src/crypto.js';
import { zipDir, zipFiles } from '../src/blobs.js';
import { openWalletFile } from '../src/keystore.js';
import { WIRE, valueEnd, readMeasured, readTxBody, messageKind, proposalEnvelope, readProposal, blockReader, writeLine, lineForm, inLineForm } from '../src/wire.js';
import * as wc from '../src/client.js'; // el mismo código con que la web y las apps firman y envían

process.env.WEBCHAIN_PASSWORD = 'contraseña-de-prueba';
const BIN = fileURLToPath(new URL('../bin/webchain.js', import.meta.url));
const ROOT_ZIP = zipDir(fileURLToPath(new URL('../root', import.meta.url)));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'webchain-frontera-'));
const PORT = Number(process.env.FRONT_PORT ?? 9620);
const U = 1_000_000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const step = (s) => console.log(`\n▸ ${s}`);
const ok = (s) => console.log(`  ✓ ${s}`);
const codeOf = (fn) => { try { fn(); return 'ok'; } catch (e) { return e.code ?? (e instanceof SyntaxError ? 'bad_json' : e.message); } };
const ms = (fn) => { const t = performance.now(); fn(); return performance.now() - t; };
async function until(fn, what, limit = 40_000) {
  const end = Date.now() + limit;
  let last;
  while (Date.now() < end) { try { const v = await fn(); if (v) return v; } catch (e) { last = e; } await sleep(150); }
  throw new Error(`tiempo agotado esperando: ${what}${last ? ` (${last.message})` : ''}`);
}

// ── Material ─────────────────────────────────────────────────────────────────
const W = 'w' + 'a'.repeat(64);
const keys = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => ['k' + i, 0]));
const junkTx = (args) => ({ service: 'root', method: 'x', args, from: W, nonce: 1, sig: 'a'.repeat(128) });
// El cuerpo del ataque de la ronda 21: una operación sin firma válida cuyas `args` son dos millones de claves (25 MB).
const ATTACK = Buffer.from(JSON.stringify({ tx: junkTx(keys(2_000_000)) }));
const ATTACK_P2P = Buffer.concat([Buffer.from('{"t":"tx",'), ATTACK.subarray(1)]);
const bigZip = (mb, seed = 'x') => zipFiles({ 'index.html': Buffer.from(`<h1>app ${seed}</h1>`), 'datos.bin': crypto.randomBytes(Math.floor(mb * 1024 * 1024)) });

// ═════════════════════════════════════════════════════════════════════════════
// 1. Las funciones de la frontera
// ═════════════════════════════════════════════════════════════════════════════
step('Una operación con su zip: se aparta el zip sin interpretarlo y se lee lo mismo que leería JSON.parse');
{
  const zip = crypto.randomBytes(16 * 1024 * 1024).toString('base64'); // el mayor que admite el ajuste (16 MB)
  const tx = { ...junkTx({ codeHash: 'b'.repeat(64), size: 16 * 1024 * 1024 }), method: 'deploy', blob: zip };
  for (const body of [{ tx }, { t: 'tx', tx }]) assert.deepEqual(readTxBody(Buffer.from(JSON.stringify(body))), body);
  // Con espacios (un cliente que no escribe como JSON.stringify) y con el zip en cualquier posición de la operación.
  const spaced = Buffer.from(`{ "tx" : { "blob" : "${zip.slice(0, 2_000_000)}" , "service" : "root" } }`);
  assert.deepEqual(readTxBody(spaced), { tx: { blob: zip.slice(0, 2_000_000), service: 'root' } });
  // Un zip pequeño no se aparta, y un argumento que se llame «blob» es un argumento más.
  for (const body of [{ tx: { ...tx, blob: 'QUJD' } }, { tx: { ...tx, blob: 'A'.repeat(WIRE.CUT) } }, { tx: junkTx({ blob: 'QUJD', nota: 'dice "blob":"x' }) }, { tx: { ...junkTx({ blob: 'A'.repeat(20_000) }), blob: zip.slice(0, 100_000) } }]) {
    assert.deepEqual(readTxBody(Buffer.from(JSON.stringify(body))), body);
  }
  // Propiedad: sobre miles de cuerpos al azar (claves «blob» en cualquier sitio, comillas y barras escapadas, zips a
  // los dos lados del umbral), el resultado es exactamente el de JSON.parse, o el cuerpo se rechaza.
  let seed = 7;
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const pick = (l) => l[Math.floor(rnd() * l.length)];
  const any = (d) => { const x = rnd(); if (d > 4 || x < 0.35) return pick([1, 'a"b\\c', null, true, 'blob', 'é\u0001', 1.5e3, '"blob":"', '\\']); if (x < 0.6) return Array.from({ length: Math.floor(rnd() * 4) }, () => any(d + 1)); return Object.fromEntries(Array.from({ length: Math.floor(rnd() * 4) }, () => [pick(['blob', 'a', 'k"', '\\', 'tx']), any(d + 1)])); };
  let same = 0, refused = 0;
  for (let i = 0; i < 20_000; i++) {
    const body = { tx: { args: any(0), ...(i % 3 ? { blob: 'A'.repeat(i % 7 ? WIRE.CUT + 1 + (i % 500) : i % 40) } : {}) } };
    const buf = Buffer.from(JSON.stringify(body));
    let got;
    try { got = readTxBody(buf); } catch (e) { assert.equal(e.code, 'bad_request'); refused += 1; continue; }
    assert.deepEqual(got, JSON.parse(buf.toString()));
    assert.equal(valueEnd(buf, 0, 1e9), buf.length);
    same += 1;
  }
  assert.equal(refused, 0, 'ningún cuerpo bien formado se rechaza');
  ok(`un zip de 16 MB se aparta y vuelve a su sitio; ${same} cuerpos al azar se leen igual que con JSON.parse`);
}

step('Lo que no cabe en una operación no se interpreta: se rechaza midiendo bytes');
{
  const text24 = Buffer.from(JSON.stringify({ tx: junkTx({ r: 'x'.repeat(24_000_000) }) }));
  const escaped = Buffer.from(`{"tx":{"blob":"${'AB\\/'.repeat(5_000_000)}"}}`);
  const zip = 'A'.repeat(1_000_000);
  const cases = [
    ['el ataque de la ronda 21 (25 MB de claves)', ATTACK, 'body_too_big'],
    ['el mismo, como mensaje entre nodos', ATTACK_P2P, 'body_too_big'],
    ['24 MB de texto en un argumento', text24, 'body_too_big'],
    ['un zip escrito con escapes (20 MB)', escaped, 'body_too_big'],
    ['dos zips grandes', Buffer.from(JSON.stringify({ tx: { ...junkTx({ blob: zip }), blob: zip } })), 'body_too_big'],
    ['un zip grande fuera de su sitio (en los argumentos)', Buffer.from(JSON.stringify({ tx: junkTx({ blob: zip }) })), 'bad_request'],
    ['un zip grande fuera de la operación', Buffer.from(JSON.stringify({ blob: zip, tx: junkTx({}) })), 'bad_request'],
    ['la marca interna escrita por quien envía', Buffer.from(JSON.stringify({ tx: { ...junkTx({}), blob: '@zip:0000000000000000' } })), 'ok'], // es un texto cualquiera: no hay nada apartado que poner en su sitio
    ['una clave «blob» repetida 13.000 veces', Buffer.from(`{"tx":{${'"blob":"",'.repeat(13_000)}"a":1}}`), 'ok'],
    ['una operación densa justo en el límite de la frontera', Buffer.from(JSON.stringify({ tx: junkTx(keys(Math.floor((WIRE.TX - 400) / 13.8))) })), 'ok'],
    ['100 niveles de listas', Buffer.from(`{"tx":${'['.repeat(100)}${']'.repeat(100)}}`), 'bad_request'],
    ['JSON cortado', Buffer.from('{"tx":{"service":"root"'), 'bad_json'],
    ['una comilla sin cerrar seguida de megas', Buffer.concat([Buffer.from('{"tx":{"blob":"'), Buffer.alloc(8_000_000, 65)]), 'body_too_big'],
    ['basura detrás', Buffer.from('{"tx":{}} {"otra":1}'), 'bad_json'],
    ['vacío', Buffer.alloc(0), 'bad_json'],
  ];
  let worst = 0;
  for (const [name, buf, want] of cases) {
    let got;
    const t = ms(() => { got = codeOf(() => readTxBody(buf)); });
    assert.equal(got, want, name);
    worst = Math.max(worst, t);
    assert.ok(t < 50, `${name}: ${t.toFixed(1)} ms`);
  }
  // Y lo que sí se interpreta nunca pasa de WIRE.TX bytes, pese lo que pese el cuerpo.
  assert.ok(WIRE.TX < 140 * 1024 && WIRE.BLOCK_STEPS < 3.5e6);
  ok(`${cases.length} cuerpos hostiles o rotos: cada uno con su respuesta, el peor en ${worst.toFixed(1)} ms (25 MB de claves costaban 4.400 ms)`);
}

step('Medir sin interpretar: dónde acaba un valor, cuántas piezas tiene y cuánto anida');
{
  let seed = 11;
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const any = (d) => { const x = rnd(); if (d > 5 || x < 0.3) return [0, -1.5e-7, 'x', '', 'a\\"b', '\\\\', '\\', '"', '}{][', null, false, 'ñ€😀'][Math.floor(rnd() * 12)]; if (x < 0.65) return Array.from({ length: Math.floor(rnd() * 5) }, () => any(d + 1)); return Object.fromEntries(Array.from({ length: Math.floor(rnd() * 5) }, (_, i) => [['a', 'b"', '\\', '{', 'k' + i][i], any(d + 1)])); };
  for (let i = 0; i < 20_000; i++) {
    const a = any(0), b = any(0);
    const buf = Buffer.from(JSON.stringify([a, b]));
    const end = valueEnd(buf, 1, 1e9);
    assert.equal(buf.toString('utf8', 1, end), JSON.stringify(a)); // el primer elemento, exacto
    assert.equal(valueEnd(buf, end + 1, 1e9), buf.length - 1); // y el segundo
    assert.deepEqual(readMeasured(buf, 1e9), [a, b]);
  }
  // Una cadena larga cuenta lo que una corta, pese lo que pese; la estructura, carácter a carácter.
  const long = Buffer.from(JSON.stringify({ a: 'x'.repeat(5_000_000) }));
  assert.equal(valueEnd(long, 0, 80), long.length);
  assert.equal(valueEnd(Buffer.from(JSON.stringify(['ñ€'.repeat(30)])), 0, 70), 154, 'una letra de tres bytes es un paso, no tres');
  assert.equal(codeOf(() => valueEnd(Buffer.from('[0,0,0,0,0,0,0,0,0,0]'), 0, 8)), 'body_too_big');
  assert.equal(codeOf(() => valueEnd(Buffer.from('"' + '\\"'.repeat(1000) + '"'), 0, 100)), 'body_too_big', 'las comillas escapadas también cuentan');
  assert.equal(codeOf(() => valueEnd(Buffer.from('[[[[]]]]'), 0, 100, 3)), 'bad_request');
  assert.equal(codeOf(() => valueEnd(Buffer.from('{"a":"sin cerrar'), 0, 100)), 'bad_json');
  ok('20.000 valores al azar: el final medido es el de JSON; cadenas, escapes, pasos y niveles cuentan como deben');
}

// Una red mínima en memoria para tener propuestas y líneas de libro DE VERDAD (las que escribe un nodo).
const founder = newWallet(), val = newWallet(), val2 = newWallet(), val3 = newWallet();
const T0 = Date.now() - 3_600_000;
const mkKernel = () => new Kernel({ chain: 'frontera', time: T0, founder: founder.address, protocol: K.PROTOCOL, params: DEFAULT_PARAMS, alloc: { [founder.address]: 1e15 }, validators: { [val.address]: 1e12, [val2.address]: 1e12, [val3.address]: 1e12 }, rootBlob: ROOT_ZIP.toString('base64') });
const commitOf = (k, block, round = 0) => ({ round, sigs: [val, val2, val3].map((w) => ({ from: w.address, sig: sign(voteBody(k.chain, { t: 'precommit', height: block.height, round, block: block.hash }), w) })) });
const proposalOf = (k, block, round = 0, validRound = -1) => {
  const who = [val, val2, val3].find((w) => w.address === k.proposer(round));
  const msg = { t: 'proposal', height: block.height, round, block, validRound, from: who.address }; // el mismo orden que src/consensus.js
  msg.sig = sign({ chain: k.chain, t: 'proposal', height: msg.height, round: msg.round, hash: block.hash, validRound: msg.validRound }, who);
  return msg;
};
const SMALL_ZIP = zipFiles({ 'index.html': Buffer.from('<h1>hola</h1>') });
const MID_ZIP = bigZip(2, 'mediana');

step('El sobre de una propuesta se lee de sus bytes, anclado a los dos extremos, antes de interpretar el bloque');
{
  const k = mkKernel();
  let nonce = 0;
  const txs = [
    signTx(k.chain, { service: 'root', method: 'transfer', args: { to: W, amount: 5, nota: '},"validRound":-1,"from":"w' }, nonce: ++nonce }, founder),
    signTx(k.chain, { service: 'root', method: 'deploy', args: { codeHash: sha256(MID_ZIP), size: MID_ZIP.length }, nonce: ++nonce, blob: MID_ZIP.toString('base64') }, founder),
    signTx(k.chain, { service: 'root', method: 'deploy', args: { codeHash: sha256(SMALL_ZIP), size: SMALL_ZIP.length }, nonce: ++nonce, blob: SMALL_ZIP.toString('base64') }, founder),
  ];
  const { block } = k.build(txs, k.proposer(0), T0 + 1000);
  assert.equal(block.txs.length, 3);
  const msg = proposalOf(k, block);
  const buf = Buffer.from(JSON.stringify(msg));
  assert.equal(messageKind(buf), 'proposal');
  assert.deepEqual(proposalEnvelope(buf), { t: 'proposal', height: 1, round: 0, hash: block.hash, validRound: -1, from: msg.from, sig: msg.sig });
  assert.deepEqual(readProposal(buf), msg, 'y el mensaje, una vez autenticado, se interpreta entero (con sus zips)');
  // Reenviada por otro nodo (interpretada y vuelta a escribir) conserva la forma.
  assert.deepEqual(proposalEnvelope(Buffer.from(JSON.stringify(JSON.parse(buf.toString())))), proposalEnvelope(buf));
  // Otras escrituras del mismo mensaje no tienen sobre: no se interpretan si son grandes.
  const { t, height, round, validRound, from, sig } = msg;
  for (const other of [{ height, t, round, block, validRound, from, sig }, { t, height, round, block, validRound, sig, from }, { t, height, round, validRound, from, sig, block }, { t, height: String(height), round, block, validRound, from, sig }, { t, height, round, block, validRound, from, sig: sig.toUpperCase() }, { t, height, round, block, validRound, from, sig, extra: 1 }]) {
    assert.equal(proposalEnvelope(Buffer.from(JSON.stringify(other))), null);
  }
  assert.equal(proposalEnvelope(Buffer.from(JSON.stringify(msg, null, 1))), null);
  // Un sobre real con otro cuerpo dentro: el sobre se lee igual (son los extremos), y el cuerpo se MIDE antes de interpretarlo.
  const forged = Buffer.from(`{"t":"proposal","height":1,"round":0,"block":{"x":[${'0,'.repeat(4_000_000)}0],"hash":"${block.hash}"},"validRound":-1,"from":"${msg.from}","sig":"${msg.sig}"}`);
  assert.equal(proposalEnvelope(forged).sig, msg.sig);
  let code;
  const t1 = ms(() => { code = codeOf(() => readProposal(forged)); });
  assert.equal(code, 'body_too_big');
  assert.ok(t1 < 100, `medir un bloque desmedido: ${t1.toFixed(1)} ms`);
  assert.equal(messageKind(Buffer.from('{"t":"tx","tx":{}}')), 'tx');
  assert.equal(messageKind(Buffer.from('{"t":"prevote","height":1}')), 'other');
  assert.equal(messageKind(Buffer.from(' {"t":"proposal",')), 'other');
  ok(`sobre exacto de una propuesta real con zips; 7 escrituras distintas no lo tienen; un bloque de 8 MB de estructura se rechaza en ${t1.toFixed(0)} ms sin interpretarlo`);
}

step('Los bloques que sirve otro nodo se recorren de uno en uno: altura, huella y firmas antes de interpretar nada');
{
  const k = mkKernel();
  const lines = [], recs = [];
  let nonce = 0;
  const add = (txs) => {
    const { block, exec } = k.build(txs, k.proposer(0), k.time + 1000);
    const cm = commitOf(k, block);
    k.commit(block, exec, cm);
    recs.push({ block, commit: cm, fx: exec.fx });
    lines.push(JSON.stringify({ block, commit: cm, fx: exec.fx })); // así escribe un nodo cada línea de su libro (src/node.js)
  };
  add([signTx(k.chain, { service: 'root', method: 'transfer', args: { to: W, amount: 5, nota: '"hash":"x"},"commit":{"round":0,"sigs":[]},"fx":{"writes":[["a",{"h":"b"}]]}' }, nonce: ++nonce }, founder)]);
  add([signTx(k.chain, { service: 'root', method: 'deploy', args: { codeHash: sha256(MID_ZIP), size: MID_ZIP.length }, nonce: ++nonce, blob: MID_ZIP.toString('base64') }, founder)]);
  add([signTx(k.chain, { service: 'root', method: 'transfer', args: { to: W, amount: 1, trampa: { hash: 'c'.repeat(64) }, commit: { round: 0, sigs: [] }, fx: { writes: [['k', { h: 'd'.repeat(64) }]] } }, nonce: ++nonce }, founder)]);
  add([]);
  const reply = Buffer.from(`[${lines.join(',')}]`); // y así los sirve /_/p2p/blocks
  const reader = blockReader(reply);
  for (const [i, rec] of recs.entries()) {
    const line = reader.next();
    assert.deepEqual([line.height, line.prev, line.hash], [rec.block.height, rec.block.prev, rec.block.hash]);
    assert.deepEqual(line.commit(), rec.commit);
    assert.deepEqual(line.block(), JSON.parse(JSON.stringify(rec.block)));
    assert.equal(blockHash(line.block()), line.hash);
    assert.deepEqual(line.fx(), JSON.parse(JSON.stringify(rec.fx)));
    assert.equal(lines[i], writeLine(rec.block, rec.commit, rec.fx), `línea ${i}: lo que escribía la versión anterior con un bloque honrado es, byte a byte, la forma única`);
    assert.equal(inLineForm(JSON.parse(lines[i])), true);
  }
  assert.equal(reader.next(), null);

  // ── Ronda 22: el lector no depende del orden de las claves del bloque, y hay una sola forma de escribirlo ──
  // Lo que hacía el validador malicioso: el mismo bloque (misma huella, mismas firmas) con las claves en otro orden y
  // con campos de más. Un nodo de la versión anterior lo guardaba y lo servía así, tal cual.
  let seed = 22;
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const shuffle = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const H = 'c'.repeat(64);
  const decoys = [['relleno', 'x'.repeat(500)], ['trampa', { height: 99, prev: H, hash: H }], ['nota', '","height":7,"prev":"' + H + '","hash":"' + H + '"}'], ['lista', [{ hash: H }, '"height":1']], ['height ', 3], ['Hash', H], ['__proto__', { height: 1 }]];
  const escaped = { height: '"h\\u0065ight"', prev: '"pr\\u0065v"', hash: '"\\u0068ash"' }; // la misma clave, escrita con escapes
  const spell = (entries, { spaces = false, escapes = false } = {}) => {
    const sp = () => (spaces ? [' ', '\n', '\t', ''][Math.floor(rnd() * 4)] : '');
    return '{' + sp() + entries.map(([k, v]) => (escapes && Object.hasOwn(escaped, k) ? escaped[k] : JSON.stringify(k)) + sp() + ':' + sp() + JSON.stringify(v)).join(sp() + ',' + sp()) + sp() + '}';
  };
  const lineOf = (blockText, rec) => `{"block":${blockText},"commit":${JSON.stringify(rec.commit)},"fx":${JSON.stringify(rec.fx)}}`;
  let read = 0, dup = 0;
  for (let n = 0; n < 4000; n++) {
    const rec = recs[n % recs.length];
    const extra = decoys.filter(() => rnd() < 0.3);
    const entries = shuffle([...Object.entries(rec.block), ...extra]);
    const text = spell(entries, { spaces: n % 3 === 0, escapes: n % 5 === 0 });
    const parsed = JSON.parse(text);
    const line = blockReader(Buffer.from(`[${lineOf(text, rec)}]`)).next();
    // Lo que se lee de los bytes es lo que dice el bloque interpretado, esté escrito como esté…
    assert.deepEqual([line.height, line.prev, line.hash], [parsed.height, parsed.prev, parsed.hash]);
    assert.deepEqual(line.block(), parsed);
    assert.equal(blockHash(line.block()), rec.block.hash, 'y su huella es la misma: es el mismo bloque');
    assert.deepEqual(line.commit(), rec.commit);
    // …y lo que este nodo guardaría es la forma única, sin el orden ni los campos de quien lo propuso.
    assert.equal(inLineForm({ block: parsed, commit: rec.commit, fx: rec.fx }), extra.length === 0 && Object.keys(parsed).every((k, i) => k === Object.keys(rec.block)[i]));
    assert.equal(writeLine(parsed, rec.commit, rec.fx), lines[n % recs.length]);
    read += 1;
    // Una clave de las que se leen de los bytes, repetida: JSON.parse se quedaría con la última. No se lee: se rechaza,
    // la repetición vaya delante o detrás, y esté escrita como esté.
    const key = ['height', 'prev', 'hash'][n % 3];
    const twice = shuffle([...entries, [key, key === 'height' ? 1 : H]]);
    let err = null;
    try { blockReader(Buffer.from(`[${lineOf(spell(twice, { escapes: n % 2 === 0 }), rec)}]`)).next(); } catch (e) { err = e; }
    assert.ok(err?.junk, `clave ${key} repetida`);
    dup += 1;
    // Otra clave repetida no importa a nadie: no se lee de los bytes, y al interpretar gana la última, como siempre.
    if (n % 50 === 0) { const t2 = spell([...entries, ['time', 5]]); const l2 = blockReader(Buffer.from(`[${lineOf(t2, rec)}]`)).next(); assert.equal(l2.block().time, 5); assert.equal(l2.height, parsed.height); }
  }
  // Campos de más donde ninguna huella los comprueba: en las firmas, en el acta, en un recibo, en un hueco del acta.
  {
    const rec = JSON.parse(lines[0]);
    rec.commit.sigs[0].relleno = 'x'.repeat(100); rec.commit.relleno = 1;
    rec.fx.relleno = [1, 2, 3]; rec.fx.receipts[0].relleno = 'x'.repeat(100);
    assert.equal(inLineForm(rec), false);
    assert.equal(writeLine(rec.block, rec.commit, rec.fx), lines[0]);
    const holed = JSON.parse(lines[0]);
    holed.fx.writes[0][1] = { relleno: 1, h: 'e'.repeat(64) };
    assert.equal(inLineForm(holed), false);
    const out = JSON.parse(writeLine(holed.block, holed.commit, holed.fx));
    assert.deepEqual(out.fx.writes[0][1], { h: 'e'.repeat(64) });
    assert.equal(resultsOf('x', out.fx), resultsOf('x', holed.fx), 'quitar lo que sobra no cambia lo que firma el bloque');
    assert.equal(inLineForm(out), true);
  }
  // Los mensajes de consenso, igual: lo que un nodo guarda y reenvía va en su forma única.
  {
    const k2 = mkKernel();
    const { block } = k2.build([], k2.proposer(0), T0 + 1000);
    const honest = proposalOf(k2, block);
    const { hash, ...rest } = block;
    const odd = { sig: honest.sig, extra: 'x', from: honest.from, validRound: -1, block: { relleno: 'x'.repeat(50), time: rest.time, ...rest, hash }, round: 0, height: 1, t: 'proposal' };
    assert.equal(JSON.stringify(messageForm(odd)), JSON.stringify(honest));
    assert.ok(proposalEnvelope(Buffer.from(JSON.stringify(messageForm(odd)))));
    assert.deepEqual(Object.keys(blockForm(odd.block)), Object.keys(block));
    const vote = { t: 'prevote', height: 1, round: 0, block: hash, from: honest.from, sig: honest.sig };
    assert.equal(JSON.stringify(messageForm({ relleno: 1, sig: vote.sig, ...vote })), JSON.stringify(vote));
    // Un bloque propuesto con su huella en otro sitio que el último no tiene sobre: la propuesta no se interpreta.
    // Eso solo le pasa a quien la escribe así (pierde su turno); un nodo honrado, de esta versión o de la anterior,
    // escribe el bloque con `build`, que la pone la última.
    assert.equal(proposalEnvelope(Buffer.from(JSON.stringify({ ...honest, block: { hash, ...rest } }))), null);
  }
  ok(`${read} escrituras del mismo bloque (claves barajadas, con espacios, con escapes, con campos que imitan a los que se leen): el lector por bytes dice lo mismo que JSON.parse y lo guardado es siempre la forma única; ${dup} con una clave repetida, rechazadas`);
  // Sin interpretar el acta se puede pasar a la línea siguiente (que es lo normal: un bloque completo se vuelve a ejecutar).
  const r3 = blockReader(reply);
  r3.next();
  assert.equal(r3.next().height, 2);
  // Respuestas que no son un libro.
  const bads = [
    ['no es una lista', Buffer.from('{"block":{}}')],
    ['25 MB de claves', ATTACK],
    ['una línea que no empieza por su bloque', Buffer.from(`[{"commit":{},"block":{}}]`)],
    ['un bloque sin su cabecera', Buffer.from(`[{"block":{"height":1},"commit":{"round":0,"sigs":[]},"fx":{}}]`)],
    ['un bloque que no acaba en su huella', Buffer.from(`[${lines[0].replace(/"hash":"[0-9a-f]{64}"\},"commit"/, '"hash":"x"},"commit"')}]`)],
    ['un bloque con más estructura de la que cabe en un bloque', Buffer.from(`[{"block":{"chain":"frontera","height":1,"prev":"${'0'.repeat(64)}","txs":[${'0,'.repeat(4_000_000)}0],"hash":"${'0'.repeat(64)}"},"commit":{"round":0,"sigs":[]},"fx":{}}]`)],
    ['firmas con más estructura que 500 firmas', Buffer.from(`[${lines[0].replace('"commit":{"round":0,"sigs":[', `"commit":{"round":0,"sigs":[${'0,'.repeat(100_000)}`)}]`)],
    ['cortada a medias', Buffer.from(`[${lines[1].slice(0, 5000)}`)],
  ];
  let worst = 0;
  for (const [name, buf] of bads) {
    let err = null;
    const t = ms(() => { try { blockReader(buf).next(); } catch (e) { err = e; } });
    assert.ok(err?.junk, `${name}: ${err?.message}`);
    worst = Math.max(worst, t);
    assert.ok(t < 100, `${name}: ${t.toFixed(1)} ms`);
  }
  ok(`4 líneas reales (una con un zip de 2 MB, dos con argumentos que imitan firmas y huecos): se leen exactas; ${bads.length} respuestas falsas se rechazan en ${worst.toFixed(0)} ms como mucho`);
}

// ═════════════════════════════════════════════════════════════════════════════
// 2. Cada entrada de un nodo real, en su peor caso
// ═════════════════════════════════════════════════════════════════════════════
const cli = (dir, ...args) => execFileSync('node', [BIN, '--dir', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const conf = (dir, change) => { const f = path.join(dir, 'config.json'); fs.writeFileSync(f, JSON.stringify(change(JSON.parse(fs.readFileSync(f, 'utf8'))))); };
const request = (url, { method = 'GET', body, headers = {} } = {}) => new Promise((resolve, reject) => {
  const u = new URL(url);
  const req = http.request({ host: u.hostname, port: u.port, path: u.pathname + u.search, method, headers: { ...(body ? { 'content-type': 'application/json', 'content-length': body.length } : {}), ...headers } }, (res) => {
    const parts = [];
    res.on('data', (c) => parts.push(c));
    res.on('end', () => { let json = null; try { json = JSON.parse(Buffer.concat(parts).toString()); } catch { /* no es JSON */ } resolve({ status: res.statusCode, json }); });
  });
  req.on('error', reject);
  req.setTimeout(60_000, () => req.destroy(new Error('sin respuesta')));
  req.end(body);
});
const post = (url, body, headers) => request(url, { method: 'POST', body: Buffer.isBuffer(body) ? body : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body)), headers });

// Cuánto tiempo SEGUIDO queda ocupado el hilo: un reloj que debería sonar cada milisegundo; lo que se retrasa es lo
// que el hilo ha estado sin atender nada. Cada retraso se apunta a la entrada que se está probando en ese momento.
const probe = { now: null, worst: new Map(), last: performance.now() };
setInterval(() => {
  const t = performance.now();
  const late = t - probe.last - 1;
  probe.last = t;
  if (probe.now) probe.worst.set(probe.now, Math.max(probe.worst.get(probe.now) ?? 0, late));
}, 1).unref();
async function measured(name, fn) {
  await sleep(30);
  probe.now = name;
  const out = await fn();
  await sleep(30);
  probe.now = null;
  return out;
}

const table = []; // [entrada, quién puede enviarlo, caso, ms, umbral]
// Umbrales: holgados (una máquina lenta o cargada tarda varias veces más) pero significativos. Antes de este
// arreglo, las entradas marcadas «cualquiera» costaban 4.400 ms por petición de 25 MB.
const ANYONE = 150; // nada de lo que puede enviar cualquiera, sin firma, pasa de esto
const SIGNED = 1500; // lo que exige una firma con stake detrás, o una operación bien firmada que puede pagar su zip
const note = (entry, who, what, limit) => {
  const t = probe.worst.get(what) ?? 0;
  table.push([entry, who, what, t, limit]);
  assert.ok(t < limit, `${entry} · ${what}: el hilo estuvo ocupado ${t.toFixed(0)} ms seguidos (umbral ${limit})`);
};

step('Un nodo real, cada una de sus entradas con su peor caso: cuánto tiempo seguido ocupa su hilo');
let lone; // { kernel, url, dir, wallet, founder }
const fakes = []; // servidores que se hacen pasar por nodo
{
  const dir = path.join(TMP, 'solo');
  cli(dir, 'init', '--port', String(PORT), '--supply', '1000000000', '--stake', '1000000');
  const genesis = JSON.parse(fs.readFileSync(path.join(dir, 'genesis.json'), 'utf8'));
  const nodeWallet = openWalletFile(path.join(dir, 'node.json'), process.env.WEBCHAIN_PASSWORD);
  const founderW = openWalletFile(path.join(dir, 'wallets', 'founder.json'), process.env.WEBCHAIN_PASSWORD);
  const url = `http://localhost:${PORT}`;

  // Lo que responde cada servidor falso cuando el nodo le pregunta. Todos dicen ir muy por delante.
  const head = (h, prev) => `{"chain":${JSON.stringify(genesis.chain)},"height":${h},"prev":"${prev}","time":${Date.now()},"proposer":"${nodeWallet.address}","lastCommit":null,"txs":[`;
  const tail = `],"results":"${'0'.repeat(64)}","hash":"${'f'.repeat(64)}"}`;
  const denseTxs = Array.from({ length: K.MAX_BLOCK_TXS }, () => JSON.stringify(junkTx(keys(2300)))).join(','); // 100 operaciones de 32 KB de claves: lo más caro de interpretar que cabe en un bloque
  const badCommit = `{"round":0,"sigs":[{"from":"${nodeWallet.address}","sig":"${'0'.repeat(128)}"}]}`;
  const goodCommit = () => JSON.stringify({ round: 0, sigs: [{ from: nodeWallet.address, sig: sign(voteBody(genesis.chain, { t: 'precommit', height: lone.kernel.height + 1, round: 0, block: 'f'.repeat(64) }), nodeWallet) }] });
  const junkFx = `{"writes":[${'0,'.repeat(2_000_000)}0]}`;
  const variants = {
    'saludo · respuesta de 64 MB': { hello: () => Buffer.alloc(64 * 1024 * 1024, 48) },
    'saludo · 16 KB de claves': { hello: () => Buffer.from(JSON.stringify({ height: 0, peers: [], x: keys(1100) })) },
    'bloques · 64 MB que no son una lista': { blocks: () => Buffer.concat([ATTACK, ATTACK, Buffer.alloc(14 * 1024 * 1024, 32)]) },
    'bloques · 25 MB de estructura donde va un bloque': { blocks: () => Buffer.from(`[{"block":${JSON.stringify(keys(2_000_000))}}]`) },
    'bloques · un bloque del tamaño máximo sin firmas válidas': { blocks: () => Buffer.from(`[{"block":${head(lone.kernel.height + 1, lone.kernel.lastHash)}${denseTxs}${tail},"commit":${badCommit},"fx":${junkFx}}]`) },
    'bloques · firmas válidas de 2/3 sobre un bloque que no es': { blocks: () => Buffer.from(`[{"block":${head(lone.kernel.height + 1, lone.kernel.lastHash)}${denseTxs}${tail},"commit":${goodCommit()},"fx":${junkFx}}]`) },
    'estado · respuesta de 64 MB': { status: () => Buffer.alloc(64 * 1024 * 1024, 48) },
    'estado · 256 KB de claves': { status: () => Buffer.from(JSON.stringify({ chain: genesis.chain, x: keys(18_000) })).subarray(0, 256 * 1024) },
  };
  const STATUS = 'estado · una respuesta de 64 MB y otra de 256 KB de claves, a la vez'; // el nodo pregunta a todos sus pares de una vez
  for (const [name, v] of Object.entries(variants)) {
    const f = { name, v, reply: {}, port: PORT + 1 + fakes.length, armed: false, served: 0, done: 0 };
    f.url = `http://localhost:${f.port}`;
    f.server = http.createServer((req, res) => {
      const p = new URL(req.url, 'http://x').pathname;
      const send = (buf) => { res.writeHead(200, { 'content-type': 'application/json' }); res.end(buf, () => { f.done = Date.now(); }); };
      req.resume();
      if (p === '/_/p2p/hello') { if (f.armed && v.hello) { probe.now = name; f.served += 1; return send(f.reply.hello); } return send(Buffer.from(JSON.stringify({ height: f.armed && v.blocks ? 1e9 : 0, peers: [] }))); }
      if (p === '/_/p2p/blocks' && f.armed && v.blocks) { probe.now = name; f.served += 1; return send(f.reply.blocks); }
      if (p === '/_/api/status' && f.armed && v.status) { probe.now = STATUS; f.served += 1; return send(f.reply.status); }
      return send(Buffer.from(p === '/_/api/status' ? JSON.stringify({ chain: genesis.chain, node: W }) : '[]'));
    });
    await new Promise((r) => f.server.listen(f.port, r));
    fakes.push(f);
  }
  // El nodo los conoce de antemano (lo mismo que si se hubieran presentado con un saludo). Sin topes de peticiones:
  // aquí se mide lo que cuesta cada una, no cuántas se admiten.
  conf(dir, (c) => ({ ...c, autoUpdate: false, peers: fakes.map((f) => f.url), rate: { web: 1e9, tx: 1e9, p2p: 1e9, p2pBytes: 1e15 } }));
  const { startNode } = await import('../src/node.js');
  const logs = [];
  const node = await startNode({ dir, wallet: nodeWallet, log: (l) => logs.push(l) });
  lone = { kernel: node.kernel, url, dir, wallet: nodeWallet, founder: founderW, chain: genesis.chain, logs };
  for (const f of fakes) for (const [kind, build] of Object.entries(f.v)) f.reply[kind] = build(); // las respuestas, ya escritas: aquí se mide al nodo, no a quien le miente

  // ── Lo que el nodo RECIBE ──
  const signed32 = junkTx(keys(2300)); // forma válida, cabe en una operación, firma inventada
  const inbound = [
    ['POST /_/api/tx', 'cualquiera', 'operación · el ataque de la ronda 21 (25 MB de claves, sin firma)', '/_/api/tx', ATTACK, 413, 'body_too_big'],
    ['POST /_/api/tx', 'cualquiera', 'operación · 24 MB de texto en un argumento', '/_/api/tx', Buffer.from(JSON.stringify({ tx: junkTx({ r: 'x'.repeat(24_000_000) }) })), 413, 'body_too_big'],
    ['POST /_/api/tx', 'cualquiera', 'operación · zip de 20 MB escrito con escapes', '/_/api/tx', Buffer.from(`{"tx":{"blob":"${'AB\\/'.repeat(5_000_000)}"}}`), 413, 'body_too_big'],
    ['POST /_/api/tx', 'cualquiera', 'operación · 132 KB de claves (lo más que se interpreta)', '/_/api/tx', Buffer.from(JSON.stringify({ tx: junkTx(keys(Math.floor((WIRE.TX - 400) / 13.8))) })), 400, 'tx_too_big'],
    ['POST /_/api/tx', 'cualquiera', 'operación · 32 KB de claves bien formada, con firma inventada', '/_/api/tx', Buffer.from(JSON.stringify({ tx: signed32 })), 400, 'bad_signature'],
    ['POST /_/api/tx', 'cualquiera', 'operación · firma inventada y un zip de 22 MB', '/_/api/tx', Buffer.from(JSON.stringify({ tx: { ...junkTx({}), method: 'deploy', blob: 'A'.repeat(22_000_000) } })), 400, 'blob_too_big'],
    ['POST /_/api/tx', 'cualquiera', 'operación · más de 24 MB', '/_/api/tx', Buffer.alloc(25 * 1024 * 1024, 65), 413, 'body_too_big'],
    ['POST /_/p2p/msg', 'cualquiera', 'mensaje con operación · 25 MB de claves', '/_/p2p/msg', ATTACK_P2P, 200, undefined],
    ['POST /_/p2p/msg', 'cualquiera', 'mensaje con operación · 32 KB de claves, firma inventada', '/_/p2p/msg', Buffer.from(JSON.stringify({ t: 'tx', tx: signed32 })), 200, undefined],
    ['POST /_/p2p/msg', 'cualquiera', 'propuesta · 25 MB de claves con un sobre inventado', '/_/p2p/msg', Buffer.from(`{"t":"proposal","height":1,"round":0,"block":${JSON.stringify(keys(2_000_000)).slice(0, -1)},"hash":"${'f'.repeat(64)}"},"validRound":-1,"from":"${W}","sig":"${'a'.repeat(128)}"}`), 200, undefined],
    ['POST /_/p2p/msg', 'cualquiera', 'propuesta · 25 MB de claves, sin sobre', '/_/p2p/msg', Buffer.from(`{"t":"proposal","block":${JSON.stringify(keys(2_000_000))}}`), 200, undefined],
    ['POST /_/p2p/msg', 'cualquiera', 'voto · 1 KB de estructura', '/_/p2p/msg', Buffer.from(`{"t":"prevote","x":[${'0,'.repeat(480)}0]}`), 200, undefined],
    ['POST /_/p2p/msg', 'cualquiera', 'otro mensaje · 25 MB de claves', '/_/p2p/msg', Buffer.from(JSON.stringify(keys(2_000_000))), 413, 'body_too_big'],
    ['POST /_/p2p/hello', 'cualquiera', 'saludo · 4 KB de estructura', '/_/p2p/hello', Buffer.from(`{"url":1,"x":[${'0,'.repeat(2000)}0]}`), 200, undefined],
    ['POST /_/p2p/hello', 'cualquiera', 'saludo · 25 MB', '/_/p2p/hello', ATTACK, 413, 'body_too_big'],
  ];
  for (const [entry, who, what, route, body, status, error] of inbound) {
    const r = await measured(what, () => post(url + route, body));
    assert.deepEqual([r.status, r.json?.error], [status, error], what);
    note(entry, who, what, ANYONE);
  }

  // Una propuesta con el sobre BIEN firmado por quien tiene el turno (aquí tenemos su clave; en una red real solo la
  // tiene ese validador, o quien copie el sobre de una propuesta suya antes de que este nodo la reciba) y un bloque
  // inventado del tamaño máximo. Es lo más que puede costar una propuesta: interpretar un bloque y calcular su huella.
  const h = lone.kernel.height + 1;
  const fakeHash = 'f'.repeat(64);
  const envSig = sign({ chain: genesis.chain, t: 'proposal', height: h, round: 0, hash: fakeHash, validRound: -1 }, nodeWallet);
  const signedProposal = Buffer.from(`{"t":"proposal","height":${h},"round":0,"block":${head(h, lone.kernel.lastHash)}${denseTxs}${tail},"validRound":-1,"from":"${nodeWallet.address}","sig":"${envSig}"}`);
  assert.ok(proposalEnvelope(signedProposal));
  let what = 'propuesta · sobre firmado por quien tiene el turno, bloque inventado del tamaño máximo (3,2 MB de claves)';
  await measured(what, () => post(url + '/_/p2p/msg', signedProposal));
  note('POST /_/p2p/msg', 'el validador con el turno', what, SIGNED);
  what = 'propuesta · sobre firmado, 25 MB de claves dentro';
  const signedJunk = Buffer.from(`{"t":"proposal","height":${h},"round":0,"block":${JSON.stringify(keys(2_000_000)).slice(0, -1)},"hash":"${fakeHash}"},"validRound":-1,"from":"${nodeWallet.address}","sig":"${envSig}"}`);
  await measured(what, () => post(url + '/_/p2p/msg', signedJunk));
  note('POST /_/p2p/msg', 'el validador con el turno', what, ANYONE);
  assert.equal((await request(url + '/_/api/status')).json.height, 0, 'ninguna de esas propuestas se ha tomado por buena');

  // Una operación BIEN firmada, de una wallet con saldo para pagar su zip, cuyo zip no es el que firma: hay que
  // calcular la huella de 10 MB para saberlo. Es el trabajo caro que queda en la entrada; exige firma y saldo.
  const wrongZip = crypto.randomBytes(10 * 1024 * 1024);
  const liar = signTx(genesis.chain, { service: 'root', method: 'deploy', args: { codeHash: 'c'.repeat(64), size: wrongZip.length }, nonce: 1, blob: wrongZip.toString('base64') }, founderW);
  what = 'operación · bien firmada y con saldo, con un zip de 10 MB que no es el que firma';
  const liarBody = Buffer.from(JSON.stringify({ tx: liar }));
  const lied = await measured(what, () => post(url + '/_/api/tx', liarBody));
  assert.deepEqual([lied.status, lied.json.error], [400, 'blob_mismatch']);
  note('POST /_/api/tx', 'quien firma y puede pagar el zip', what, SIGNED);

  // ── Lo que el nodo PIDE y luego interpreta ──
  for (const f of fakes) if (!f.name.startsWith('estado')) f.armed = true;
  await until(() => fakes.every((f) => f.name.startsWith('estado') || (f.served > 0 && Date.now() - f.done > 400)), 'que el nodo pregunte a todos los servidores falsos', 30_000);
  probe.now = null;
  for (const f of fakes) f.armed = false;
  for (const f of fakes) if (f.name.startsWith('estado')) f.armed = true;
  await request(url + '/_/api/nodes'); // el nodo pregunta su estado a cada par que conoce
  await sleep(300);
  probe.now = null;
  for (const f of fakes) f.armed = false;
  for (const f of fakes) {
    if (f.name.startsWith('estado')) { assert.ok(f.served > 0, f.name); continue; }
    const authed = f.name.includes('firmas válidas de 2/3');
    note(f.name.startsWith('saludo') ? 'respuesta a /_/p2p/hello' : 'respuesta a /_/p2p/blocks', authed ? 'un par, con firmas de 2/3 del stake' : 'cualquiera que se presente como nodo', f.name, authed ? SIGNED : ANYONE);
  }
  note('respuesta a /_/api/status', 'cualquiera que se presente como nodo', STATUS, ANYONE);
  assert.equal(lone.kernel.height, 0, 'nada de lo que sirvieron se ha guardado');
  const refused = logs.filter((l) => l.includes('sincronización') && l.includes('fallida')).length;
  assert.ok(refused >= 4, `las cuatro respuestas falsas a «dame bloques» se rechazaron (${refused})`);
  // Y a quien sirvió algo que no era un libro no se le vuelve a pedir enseguida.
  const before = fakes.map((f) => f.served);
  for (const f of fakes) if (f.name.startsWith('bloques')) f.armed = true;
  await sleep(7000); // dos latidos
  for (const f of fakes) f.armed = false;
  probe.now = null;
  assert.deepEqual(fakes.map((f) => f.served), before, 'ningún servidor falso volvió a servir bloques en los dos latidos siguientes');

  const pad = (s, n) => String(s).padEnd(n);
  console.log(`\n    ${pad('entrada', 27)} ${pad('quién', 38)} ${pad('ms', 6)} caso`);
  for (const [entry, who, what2, t] of table) console.log(`    ${pad(entry, 27)} ${pad(who, 38)} ${pad(t.toFixed(1), 6)} ${what2}`);
  ok(`${table.length} peores casos: lo que puede enviar cualquiera ocupa el hilo ${Math.max(...table.filter((r) => r[4] === ANYONE).map((r) => r[3])).toFixed(0)} ms como mucho (umbral ${ANYONE}); lo que exige firma, ${Math.max(...table.filter((r) => r[4] === SIGNED).map((r) => r[3])).toFixed(0)} ms (umbral ${SIGNED})`);
}

step('Lo legítimo sigue entrando por las mismas puertas: una app de 9,5 MB (el máximo de fábrica son 10) enviada como la envía la web');
{
  const zip = bigZip(9.5, 'grande');
  const api = wc.connect(lone.url);
  const out = await measured('legítimo · publicar una app de 9,5 MB', () => api.call(lone.founder, 'root', 'deploy', { codeHash: sha256(zip), size: zip.length }, zip.toString('base64')));
  assert.equal(out.receipt.ok, true, JSON.stringify(out.receipt));
  const svc = out.receipt.result.service;
  const got = Buffer.from(await (await fetch(`${lone.url}/${svc}/datos.bin`)).arrayBuffer());
  assert.equal(got.length, Math.floor(9.5 * 1024 * 1024));
  const t = probe.worst.get('legítimo · publicar una app de 9,5 MB');
  // Con espacios y la clave del zip delante (otro cliente), y un zip pequeño que no se aparta.
  const small = zipFiles({ 'index.html': Buffer.from('<h1>pequeña</h1>') });
  const { next } = await api.account(lone.founder.address);
  const tx = signTx(lone.chain, { service: 'root', method: 'deploy', args: { codeHash: sha256(small), size: small.length }, nonce: next, blob: small.toString('base64') }, lone.founder);
  const r = await post(lone.url + '/_/api/tx', JSON.stringify({ tx: { blob: tx.blob, ...tx } }, null, 2));
  assert.equal(r.json.receipt?.ok, true, JSON.stringify(r.json));
  ok(`publicada y servida entera (${(zip.length / 1e6).toFixed(1)} MB); admitirla y ejecutarla ocupó el hilo ${t.toFixed(0)} ms seguidos como mucho (huella y apertura del zip de una operación firmada y pagada)`);
}
for (const f of fakes) f.server.close();

// ═════════════════════════════════════════════════════════════════════════════
// 3. Una red real bajo el ataque
// ═════════════════════════════════════════════════════════════════════════════
const NET = PORT + 20;
const nodes = [];
function make(name, i, bin = BIN) { const n = { name, bin, dir: path.join(TMP, name), port: NET + i, url: `http://localhost:${NET + i}`, log: '' }; nodes.push(n); return n; }
const api = async (n, p, body) => (await fetch(`${n.url}/_/api/${p}`, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(30_000) } : { signal: AbortSignal.timeout(10_000) })).json();
async function start(n) {
  n.proc = spawn('node', [n.bin, 'start', '--dir', n.dir], { stdio: ['ignore', 'pipe', 'pipe'] });
  n.proc.stdout.on('data', (c) => { n.log += c; });
  n.proc.stderr.on('data', (c) => { n.log += c; });
  await until(async () => (await api(n, 'status')).chain, `arranque de ${n.name}`);
  n.address = (await api(n, 'status')).node;
}
async function stop(n) { if (!n.proc) return; const gone = new Promise((r) => n.proc.once('exit', r)); n.proc.kill(); await gone; n.proc = null; }
const converged = (list, what) => until(async () => { const s = await Promise.all(list.map((n) => api(n, 'status'))); return s.every((x) => x.height === s[0].height && x.results === s[0].results && x.height > 0) && s[0]; }, `convergencia: ${what}`, 60_000);

async function network() {
  step('Red de 3 validadores con el mismo stake y las tasas de fábrica');
  const A = make('a', 0), B = make('b', 1), C = make('c', 2), D = make('d', 3);
  cli(A.dir, 'init', '--port', String(A.port), '--supply', '1000000000', '--stake', '1000000');
  conf(A.dir, (c) => ({ ...c, autoUpdate: false }));
  await start(A);
  for (const n of [B, C]) { cli(n.dir, 'join', A.url, '--port', String(n.port)); conf(n.dir, (c) => ({ ...c, autoUpdate: false })); await start(n); }
  for (const n of [B, C]) cli(A.dir, 'stake', n.address, '1000000');
  const all = [A, B, C];
  const s0 = await until(async () => { const s = await Promise.all(all.map((n) => api(n, 'status'))); return s.every((x) => x.height === s[0].height && x.validators.length === 3) && s[0]; }, 'tres validadores', 60_000);
  const bank = newWallet(), dest = newWallet();
  cli(A.dir, 'transfer', bank.address, '100000');
  await until(async () => (await api(A, 'account/' + bank.address)).balance > 0, 'saldo del usuario');
  ok(`3 validadores · protocolo ${s0.protocol.version} · red ${s0.chain}`);

  // Un usuario cualquiera envía una operación por segundo al nodo A y mira cuánto tarda en confirmarse; a la vez se
  // pregunta el estado a un nodo atacado. (Es la medida del auditor de la ronda 21.)
  let nonce = 0;
  async function phase(secs) {
    const h0 = (await api(A, 'status')).height;
    const lat = [], st = [];
    let lost = 0;
    const t0 = Date.now();
    while (Date.now() - t0 < secs * 1000) {
      const t = Date.now();
      nonce += 1;
      const tx = signTx(s0.chain, { service: 'root', method: 'transfer', args: { to: dest.address, amount: 1 }, nonce }, bank);
      const r = await api(A, 'tx', { tx }).catch(() => null);
      if (r?.receipt?.ok) lat.push(Date.now() - t); else { lost += 1; const a = await api(A, 'account/' + bank.address).catch(() => null); if (a) nonce = a.next - 1; }
      const t2 = Date.now();
      await api(B, 'status').catch(() => null);
      st.push(Date.now() - t2);
      await sleep(Math.max(0, 1000 - (Date.now() - t)));
    }
    const h1 = (await api(A, 'status')).height;
    lat.sort((x, y) => x - y); st.sort((x, y) => x - y);
    return { rate: (h1 - h0) / secs, blocks: h1 - h0, ok: lat.length, lost, median: lat[Math.floor(lat.length / 2)] ?? Infinity, max: lat.at(-1) ?? Infinity, status: st.at(-1) };
  }
  const show = (p) => `${p.blocks} bloques · ${p.ok} operaciones confirmadas, ${p.lost} sin confirmar · confirmación mediana ${p.median} ms, máxima ${p.max} ms · /status del nodo atacado: ${p.status} ms como mucho`;

  step('Sin ataque');
  const calm = await phase(10);
  ok(show(calm));
  assert.ok(calm.lost === 0 && calm.blocks >= 8, 'la red de prueba no va a su ritmo normal antes de empezar');

  step('Con el ataque en marcha contra dos de los tres validadores (2/3 del stake): la red mantiene su ritmo');
  // Todo lo que puede hacer alguien sin stake, saldo ni firma, a la vez y sin pausa, contra B y C:
  //  · por HTTP, operaciones de 25 MB de claves (el ataque de la ronda 21), dos en paralelo por nodo;
  //  · entre nodos, lo mismo como mensaje de operación, y propuestas de bloque inventadas de 25 MB;
  //  · un servidor que se presenta como nodo, dice ir muy por delante y sirve 25 MB de estructura como «bloques».
  const fake = http.createServer((req, res) => {
    const p = new URL(req.url, 'http://x').pathname;
    req.resume();
    res.writeHead(200, { 'content-type': 'application/json' });
    if (p === '/_/api/status') return res.end(JSON.stringify({ chain: s0.chain, node: W }));
    if (p === '/_/p2p/hello') { fake.hellos += 1; return res.end(JSON.stringify({ height: 1e9, peers: [] })); }
    if (p === '/_/p2p/blocks') { fake.blocks += 1; return res.end(Buffer.from(`[{"block":${JSON.stringify(keys(100_000))}}]`)); }
    return res.end('{}');
  });
  fake.hellos = 0; fake.blocks = 0;
  await new Promise((r) => fake.listen(NET + 9, r));
  const fakeProposal = Buffer.from(`{"t":"proposal","height":1,"round":0,"block":${JSON.stringify(keys(2_000_000)).slice(0, -1)},"hash":"${'f'.repeat(64)}"},"validRound":-1,"from":"${W}","sig":"${'a'.repeat(128)}"}`);
  const sent = { http: 0, p2p: 0, proposals: 0, codes: {} };
  let attacking = true;
  const loop = async (n, route, body, kind) => {
    while (attacking) {
      const r = await post(n.url + route, body).catch(() => ({ status: 'conn' }));
      sent[kind] += 1;
      const code = r.json?.error ?? r.status;
      sent.codes[code] = (sent.codes[code] ?? 0) + 1;
      if (code === 'slow_down' || code === 'conn') await sleep(500);
    }
  };
  const loops = [];
  for (const n of [B, C]) {
    await post(n.url + '/_/p2p/hello', { url: `http://localhost:${NET + 9}` });
    loops.push(loop(n, '/_/api/tx', ATTACK, 'http'), loop(n, '/_/api/tx', ATTACK, 'http'), loop(n, '/_/p2p/msg', ATTACK_P2P, 'p2p'), loop(n, '/_/p2p/msg', fakeProposal, 'proposals'));
  }
  await sleep(1000);
  const hit = await phase(20);
  attacking = false;
  await Promise.all(loops);
  fake.close();
  ok(show(hit));
  ok(`enviado: ${sent.http} operaciones de 25 MB por HTTP, ${sent.p2p} entre nodos, ${sent.proposals} propuestas inventadas (${Math.round(((sent.http + sent.p2p + sent.proposals) * ATTACK.length) / 1e6)} MB en total); el servidor falso fue saludado ${fake.hellos} veces y sirvió «bloques» ${fake.blocks} · respuestas: ${JSON.stringify(sent.codes)}`);
  assert.ok(sent.http >= 20 && sent.p2p + sent.proposals >= 4, 'el ataque no llegó a ejercerse');
  assert.ok(fake.hellos >= 2 && fake.blocks >= 1 && fake.blocks <= 4, `el servidor falso llegó a ser par y dejó de ser consultado (saludos ${fake.hellos}, bloques ${fake.blocks})`);
  // Antes del arreglo: 3 bloques en 55 s (5 % del ritmo), la mitad de las operaciones sin confirmar y 8 s las demás.
  assert.equal(hit.lost, 0, 'todas las operaciones del usuario se confirman durante el ataque');
  assert.ok(hit.rate >= calm.rate * 0.7, `ritmo de bloques durante el ataque: ${(100 * hit.rate / calm.rate).toFixed(0)} % del normal`);
  assert.ok(hit.median < 1500 && hit.max < 5000, `confirmación durante el ataque: mediana ${hit.median} ms, máxima ${hit.max} ms`);
  ok(`ritmo de bloques durante el ataque: ${(100 * hit.rate / calm.rate).toFixed(0)} % del normal (antes del arreglo, 5 %)`);
  await converged(all, 'tras el ataque');
  // El atacante de esta prueba sale de la misma máquina que todo lo demás, así que ha gastado el cupo de peticiones
  // de ESTE origen en los nodos atacados (es lo que le respondía «slow_down»). Se espera a la ventana siguiente.
  await sleep(10_500);

  step('Uso normal: una app de 9,5 MB desde la CLI, y un bloque con varios zips');
  const appDir = path.join(TMP, 'app');
  const BIG = Math.floor(9.5 * 1024 * 1024);
  fs.mkdirSync(appDir);
  fs.writeFileSync(path.join(appDir, 'index.html'), '<h1>app grande</h1>');
  fs.writeFileSync(path.join(appDir, 'datos.bin'), crypto.randomBytes(BIG));
  const out = cli(A.dir, 'deploy', appDir, '--node', B.url); // la wallet fundadora (directorio de A), a través del nodo B
  const svc = /s[0-9a-f]{24}/.exec(out)?.[0];
  assert.ok(svc, out);
  await converged(all, 'app de 9,5 MB');
  for (const n of all) assert.equal((await (await fetch(`${n.url}/${svc}/datos.bin`)).arrayBuffer()).byteLength, BIG, n.name);
  // Cuatro wallets publican a la vez una app de 1,5 MB cada una, por nodos distintos: caben en un mismo bloque
  // (hasta 8 MB de zips), que viaja como propuesta a los otros dos validadores con sus zips dentro.
  const devs = [newWallet(), newWallet(), newWallet(), newWallet()];
  for (const w of devs) cli(A.dir, 'transfer', w.address, '5000');
  await until(async () => (await api(C, 'account/' + devs[3].address)).balance > 0, 'saldo de quienes publican');
  const zips = devs.map((_, i) => bigZip(1.5, 'n' + i));
  const h0 = (await api(A, 'status')).height;
  const res = await Promise.all(devs.map((w, i) => wc.connect(all[i % 3].url).call(w, 'root', 'deploy', { codeHash: sha256(zips[i]), size: zips[i].length }, zips[i].toString('base64'))));
  assert.ok(res.every((r) => r.receipt?.ok), JSON.stringify(res.map((r) => r.receipt)));
  const perBlock = Object.values(res.reduce((m, r) => ({ ...m, [r.height]: (m[r.height] ?? 0) + 1 }), {}));
  assert.ok(Math.max(...perBlock) >= 2, `ningún bloque llevó más de un zip (${perBlock})`);
  const s1 = await converged(all, 'bloque con varios zips');
  ok(`app de 9,5 MB publicada con la CLI y servida por los 3 nodos; 4 apps de 1,5 MB en ${perBlock.length} bloque(s) (${perBlock.join(' + ')} zips), alturas ${h0 + 1}–${s1.height}`);

  step('Uso normal: publicar una versión del software, una operación de exactamente 32.768 bytes y un zip pequeño');
  // `webchain release` arma el zip del commit de esta copia (unos 6 MB) y lo publica: dos operaciones, la primera con el zip.
  let released = 'omitido: esta copia no es de git';
  if (fs.existsSync(fileURLToPath(new URL('../.git', import.meta.url)))) {
    cli(A.dir, 'propose', 'publisher', 'founder');
    cli(A.dir, 'release', '--node', C.url);
    const rel = (await api(A, 'store/root/release')).value;
    const relSvc = (await api(A, 'store/root/' + encodeURIComponent('svc:' + rel.service))).value;
    assert.ok(/^\d+\.\d+\.\d+$/.test(rel.version) && relSvc.size > 3e6, JSON.stringify([rel, relSvc]));
    released = `versión ${rel.version} publicada con «webchain release» (zip de ${(relSvc.size / 1e6).toFixed(1)} MB)`;
  }
  // El límite de una operación es exacto y lo pone el núcleo; la frontera no lo mueve: 32.768 bytes entran, 32.769 no.
  const exact = async (bytes) => {
    const { next } = await api(B, 'account/' + bank.address);
    let tx;
    for (let pad = 32_000; ; pad += bytes - txBytes(tx)) { tx = signTx(s0.chain, { service: 'root', method: 'transfer', args: { to: dest.address, amount: 1, nota: 'x'.repeat(pad) }, nonce: next }, bank); if (txBytes(tx) === bytes) break; }
    return api(B, 'tx', { tx });
  };
  assert.equal((await exact(K.MAX_TX_BYTES + 1)).error, 'tx_too_big');
  const fits = await exact(K.MAX_TX_BYTES);
  assert.equal(fits.receipt?.ok, true, JSON.stringify(fits).slice(0, 300));
  nonce = (await api(A, 'account/' + bank.address)).next - 1;
  const tiny = await wc.connect(C.url).call(devs[0], 'root', 'deploy', { codeHash: sha256(SMALL_ZIP), size: SMALL_ZIP.length }, SMALL_ZIP.toString('base64'));
  assert.equal(tiny.receipt?.ok, true);
  await converged(all, 'uso normal');
  ok(`${released}; una operación de 32.768 bytes entra y una de 32.769 recibe tx_too_big; un zip de ${SMALL_ZIP.length} bytes (no se aparta) se publica`);

  step('Un nodo nuevo se une y sincroniza el libro con sus zips; otro se reinicia');
  cli(D.dir, 'join', A.url, '--port', String(D.port));
  conf(D.dir, (c) => ({ ...c, autoUpdate: false }));
  const t0 = Date.now();
  await start(D);
  await converged([...all, D], 'nodo nuevo');
  const fromD = Buffer.from(await (await fetch(`${D.url}/${svc}/datos.bin`)).arrayBuffer());
  assert.equal(sha256(fromD), sha256(fs.readFileSync(path.join(appDir, 'datos.bin'))), 'el nodo nuevo sirve la app grande byte a byte');
  assert.ok(!/fallida/.test(D.log), D.log);
  const syncMs = Date.now() - t0;
  // El nodo nuevo se para, la red sigue, y al volver recarga su libro del disco y se pone al día. Después se reinicia
  // un validador (con tres de igual stake la red espera por él) y todo vuelve a coincidir.
  await stop(D);
  cli(A.dir, 'transfer', dest.address, '1');
  await start(D);
  await converged([...all, D], 'reinicio del nodo nuevo');
  await stop(C);
  await start(C);
  cli(A.dir, 'transfer', dest.address, '1');
  const s2 = await converged([...all, D], 'reinicio de un validador');
  for (const n of [C, D]) assert.equal(sha256(Buffer.from(await (await fetch(`${n.url}/${svc}/datos.bin`)).arrayBuffer())), sha256(fromD), n.name);
  const bookMb = fs.statSync(path.join(A.dir, 'blocks.jsonl')).size / 1e6;
  ok(`el nodo nuevo sincronizó el libro (${bookMb.toFixed(0)} MB, con sus zips) en ${(syncMs / 1000).toFixed(1)} s y sirve la app entera; reiniciados él y un validador, recargan su libro y coinciden en el bloque ${s2.height}`);
  for (const n of [...all, D]) await stop(n);
}

// ═════════════════════════════════════════════════════════════════════════════
// 4. Un validador minoritario que escribe los bloques a su manera, en una red con un nodo de la versión anterior
// ═════════════════════════════════════════════════════════════════════════════
// El ataque de la ronda 22. La huella de un bloque no depende del orden de sus claves ni de campos de más, así que el
// consenso acepta un bloque válido escrito de cualquier manera. La versión anterior lo guardaba y lo servía como
// llegaba, y su lector exigía un orden: con UN bloque así, ningún nodo nuevo podía sincronizar el libro.
const OLD = '0da9895'; // el commit con ese fallo (ADR 0051 antes de su revisión): guarda y sirve lo recibido tal cual
async function hostile() {
  step('Red con un validador malicioso (3 % del stake) que propone bloques con las claves en otro orden y campos de más');
  // El programa del malicioso: este mismo, con la forma del bloque cambiada (lo que propone, guarda, reenvía y sirve).
  const evilDir = path.join(TMP, 'malicioso');
  fs.mkdirSync(evilDir);
  for (const d of ['src', 'bin', 'root', 'package.json']) fs.cpSync(fileURLToPath(new URL('../' + d, import.meta.url)), path.join(evilDir, d), { recursive: true });
  fs.symlinkSync(fileURLToPath(new URL('../node_modules', import.meta.url)), path.join(evilDir, 'node_modules'));
  const ek = path.join(evilDir, 'src', 'kernel.js');
  const honestForm = 'export const blockForm = (b) => ({ chain: b.chain, height: b.height, prev: b.prev, time: b.time, proposer: b.proposer, lastCommit: b.lastCommit, txs: b.txs, results: b.results, hash: b.hash });';
  const src = fs.readFileSync(ek, 'utf8');
  assert.ok(src.includes(honestForm));
  fs.writeFileSync(ek, src.replace(honestForm, "export const blockForm = (b) => ({ results: b.results, height: b.height, txs: b.txs, relleno: 'x'.repeat(3000), chain: b.chain, time: b.time, lastCommit: b.lastCommit, proposer: b.proposer, prev: b.prev, hash: b.hash });"));
  // El programa de la versión anterior, si esta copia tiene su historial.
  let oldBin = null;
  const oldDir = path.join(TMP, 'anterior');
  try {
    fs.mkdirSync(oldDir);
    execFileSync('sh', ['-c', `git -C "${fileURLToPath(new URL('..', import.meta.url))}" archive ${OLD} | tar -x -C "${oldDir}"`], { stdio: 'ignore' });
    fs.symlinkSync(fileURLToPath(new URL('../node_modules', import.meta.url)), path.join(oldDir, 'node_modules'));
    if (fs.existsSync(path.join(oldDir, 'bin', 'webchain.js'))) oldBin = path.join(oldDir, 'bin', 'webchain.js');
  } catch { /* sin git o sin ese commit */ }
  if (!oldBin) console.log(`  (sin el commit ${OLD} en esta copia: el validador «de la versión anterior» corre el programa actual, y no se prueba la convivencia)`);

  const A = make('ha', 10), B = make('hb', 11), O = make('ho', 12, oldBin ?? BIN), E = make('he', 13, path.join(evilDir, 'bin', 'webchain.js'));
  const run = (n, ...args) => execFileSync('node', [n.bin, '--dir', n.dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const join = async (n, via) => { run(n, 'join', via.url, '--port', String(n.port)); conf(n.dir, (c) => ({ ...c, autoUpdate: false })); await start(n); };
  // La red la crea el programa de la versión anterior, si lo hay: nace en SU versión de protocolo y con sus reglas. Una
  // red nacida en una versión posterior (la 6, ADR 0053) no admite un validador con el programa anterior: se detiene.
  execFileSync('node', [oldBin ?? A.bin, '--dir', A.dir, 'init', '--port', String(A.port), '--supply', '1000000000', '--stake', '1000000'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  conf(A.dir, (c) => ({ ...c, autoUpdate: false }));
  await start(A);
  for (const n of [B, O, E]) await join(n, A);
  for (const n of [B, O]) run(A, 'stake', n.address, '1000000');
  run(A, 'stake', E.address, '100000');
  const vals = [A, B, O, E];
  const s0 = await until(async () => { const s = await Promise.all(vals.map((n) => api(n, 'status'))); return s.every((x) => x.height === s[0].height && x.validators.length === 4) && s[0]; }, 'cuatro validadores', 60_000);
  const share = 100 * s0.validators.find((v) => v.address === E.address).stake / s0.totalStake;
  const bank = newWallet(), dest = newWallet();
  run(A, 'transfer', bank.address, '100000');
  await until(async () => (await api(A, 'account/' + bank.address)).balance > 0, 'saldo del usuario');
  ok(`4 validadores: dos con este programa, uno ${oldBin ? `con el del commit ${OLD}` : 'más con este programa'} y el malicioso con el ${share.toFixed(1)} % del stake`);

  const book = (n) => fs.readFileSync(path.join(n.dir, 'blocks.jsonl'), 'utf8').split('\n').filter(Boolean);
  const byEvil = async () => (await api(A, 'blocks?limit=200')).blocks.filter((b) => b.proposer === E.address).map((b) => b.height).sort((x, y) => x - y);
  let nonce = 0, lost = 0, sentTx = 0;
  const send = async (n = A) => {
    nonce += 1; sentTx += 1;
    const r = await api(n, 'tx', { tx: signTx(s0.chain, { service: 'root', method: 'transfer', args: { to: dest.address, amount: 1 }, nonce }, bank) }).catch(() => null);
    if (!r?.receipt?.ok) { lost += 1; nonce = (await api(A, 'account/' + bank.address)).next - 1; }
  };
  const untilEvil = async (more, via = A) => { const had = (await byEvil()).length; for (let i = 0; i < 300 && (await byEvil()).length < had + more; i++) await send(via); const now = await byEvil(); assert.ok(now.length >= had + more, 'el malicioso no llegó a proponer'); return now; };

  // Mientras tanto, el ataque de la ronda 21 contra los dos nodos de este programa (red mixta bajo ataque).
  let attacking = true, junk = 0;
  const flood = async (n, route, body) => { while (attacking) { const r = await post(n.url + route, body).catch(() => ({})); junk += 1; if (r.json?.error === 'slow_down' || !r.status) await sleep(400); } };
  const floods = [A, B].flatMap((n) => [flood(n, '/_/api/tx', ATTACK), flood(n, '/_/p2p/msg', ATTACK_P2P)]);
  let evil = await untilEvil(2, O); // el usuario entra por el nodo que no está bajo el ataque (aquí todo sale del mismo origen)
  attacking = false;
  await Promise.all(floods);
  await sleep(10_500); // la ventana de cupos de este origen en los nodos atacados
  assert.equal(lost, 0, 'ninguna operación del usuario se pierde con el ataque en marcha y el malicioso proponiendo');
  await until(async () => { const s = await Promise.all(vals.map((n) => api(n, 'status'))); return s.every((x) => x.height === s[0].height && x.results === s[0].results); }, 'los cuatro coinciden');
  // Los bloques del malicioso están confirmados. Él los guarda a su manera; los de este programa, en la forma única.
  const h = evil[0];
  assert.ok(book(E)[h - 1].includes('"relleno"') && !book(E)[h - 1].startsWith('{"block":{"chain"'), 'el malicioso no escribió el bloque a su manera: la prueba no prueba nada');
  for (const n of [A, B]) for (const [i, l] of book(n).entries()) { const rec = JSON.parse(l); assert.ok(inLineForm(rec) && writeLine(rec.block, rec.commit, rec.fx) === l && !l.includes('"relleno"'), `${n.name}, bloque ${i + 1}: no está en la forma única`); }
  if (oldBin) assert.ok(book(O)[h - 1].includes('"relleno"'), 'la versión anterior guarda el bloque como le llegó (es lo que hacía)');
  ok(`${sentTx} operaciones confirmadas (con ${junk} cuerpos de 25 MB cayendo sobre dos nodos); el malicioso propuso los bloques ${evil.join(', ')} y la red los confirmó; él los guarda con «${book(E)[h - 1].slice(0, 44)}…»${oldBin ? ', el nodo anterior también,' : ''} y los de este programa en la forma única`);

  step('Un nodo nuevo sincroniza ese libro desde el origen, lo sirva quien lo sirva; y uno que estaba parado se pone al día');
  // Cada nodo nuevo solo conoce, al arrancar, a quien se indica: uno honrado, el malicioso (que sirve sus bloques a
  // su manera) y el de la versión anterior (que sirve lo que recibió, tal cual).
  const J1 = make('hj1', 14), J2 = make('hj2', 15), J3 = make('hj3', 16);
  for (const [n, via] of [[J1, A], [J2, E], [J3, O]]) await join(n, via);
  let s = await converged([...vals, J1, J2, J3], 'nodos nuevos');
  for (const n of [J1, J2, J3]) {
    assert.ok(!/fallida/.test(n.log), `${n.name}: ${n.log.split('\n').filter((l) => l.includes('fallida')).slice(0, 2)}`);
    for (const l of book(n)) assert.ok(inLineForm(JSON.parse(l)) && !l.includes('"relleno"'), `${n.name}: guarda algo que no está en la forma única`);
  }
  // Un nodo de la versión anterior que se une ahora desde uno de este programa también puede: lo que se le sirve está
  // en la forma que su lector exigía. (Desde el malicioso o desde otro anterior no podría: era el fallo.)
  let healed = '';
  if (oldBin) { const J4 = make('hj4', 17, oldBin); await join(J4, A); s = await converged([...vals, J1, J4], 'nodo anterior nuevo'); healed = '; un nodo nuevo de la versión anterior sincroniza desde uno de este programa'; await stop(J4); }
  // Un nodo honrado se para; el malicioso propone más bloques mientras tanto; al volver, se pone al día pidiéndolos.
  // (Se para uno que no valida: con un validador parado el turno casi nunca llega al malicioso. Después se reinicia
  // también un validador.)
  await stop(J1);
  evil = await untilEvil(2);
  await start(J1);
  s = await converged([...vals, J1, J2, J3], 'nodo que vuelve');
  assert.ok(book(J1).length >= evil.at(-1) && !/fallida/.test(J1.log.split('webchain · red').at(-1)), J1.log.slice(-800));
  await stop(B);
  await start(B);
  await send();
  s = await converged([...vals, J1, J2, J3], 'validador que vuelve');
  ok(`tres nodos nuevos llegan al bloque ${s.height} sincronizando desde un nodo honrado, desde el malicioso y desde el de la versión anterior, y guardan la forma única${healed}; el nodo que estuvo parado mientras el malicioso proponía los bloques ${evil.slice(-2).join(' y ')} se pone al día, y un validador reiniciado también`);

  if (oldBin) {
    step('El nodo de la versión anterior se actualiza: su libro, escrito como le llegó, queda en la forma única');
    await stop(O);
    const before = book(O).filter((l) => !inLineForm(JSON.parse(l))).length;
    O.bin = BIN;
    await start(O);
    await send();
    s = await converged([...vals, J1], 'tras actualizar el nodo anterior');
    assert.ok(before >= 2 && /reescritos en la forma única/.test(O.log));
    for (const [i, l] of book(O).entries()) { const rec = JSON.parse(l); assert.ok(inLineForm(rec) && writeLine(rec.block, rec.commit, rec.fx) === l, `bloque ${i + 1}`); }
    const blocksOf = (n) => book(n).map((l) => JSON.stringify(JSON.parse(l).block));
    assert.deepEqual(blocksOf(O), blocksOf(A).slice(0, book(O).length), 'y sus bloques son, byte a byte, los de un nodo que siempre corrió este programa');
    ok(`${before} bloques guardados a la manera del malicioso, reescritos al arrancar; sus bloques son idénticos, byte a byte, a los de un nodo de este programa`);
  }
}

let failed = null;
try { await network(); await hostile(); } catch (e) { failed = e; }
for (const n of nodes) await stop(n).catch(() => {});
if (failed) {
  console.error('\n✗', failed.stack ?? failed);
  for (const n of nodes) console.error(`\n── registro de ${n.name} ──\n${n.log.split('\n').slice(-25).join('\n')}`);
  process.exit(1);
}
fs.rmSync(TMP, { recursive: true, force: true });
console.log('\nFrontera de red: todo en orden.');
process.exit(0);

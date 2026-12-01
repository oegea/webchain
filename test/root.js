// Pruebas de la lógica del servicio root (root/logic/), sin red: se ejecuta sobre el núcleo directamente.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Kernel, voteBody, blockHash, txBytes } from '../src/kernel.js';
import { newWallet, sign, signTx, sha256, jsonBytes } from '../src/crypto.js';
import { zipDir, dirEntries, zipFiles } from '../src/blobs.js';
import { K, DEFAULT_PARAMS, PARAMS_META } from '../src/params.js';
import { zipSync, strToU8 } from 'fflate';
import { LOGIC } from './ejemplos-logica.js';

const ok = (s) => console.log(`  ✓ ${s}`);
const U = 1_000_000;
// Estas pruebas fijan los ajustes con que trabajan, para no depender de los valores de fábrica de una red nueva.
const PARAMS = { ...DEFAULT_PARAMS, minStake: 1000 * U, rewardBps: 500, unstakeDays: 3 };
const ROOT_ZIP = zipDir(fileURLToPath(new URL('../root', import.meta.url)));
const CLUB = zipDir(fileURLToPath(new URL('../examples/club', import.meta.url)));
const GUESTBOOK = zipDir(fileURLToPath(new URL('../examples/guestbook', import.meta.url)));
const BLOG = zipDir(fileURLToPath(new URL('../examples/blog', import.meta.url)));

// El stake se guarda en un registro por nodo (val:<nodo>) y uno por aportación (stk:<nodo>:<staker>). Para las pruebas,
// 'validators' y 'stakers:<nodo>' se leen como un resumen de esos registros: { nodo: total } y { staker: importe }.
function stakeView(k, key) {
  const scan = (prefix, f) => { const o = {}; for (const [kk, v] of k.kv) if (kk.startsWith('root/' + prefix)) o[kk.slice(kk.lastIndexOf(':') + 1)] = f(JSON.parse(v)); return o; };
  if (key === 'validators') return scan('val:', (v) => v);
  if (key.startsWith('stakers:')) { const o = scan(`stk:${key.slice(8)}:`, (v) => v.a); return Object.keys(o).length ? o : undefined; }
  return k.get('root', key);
}
// Una red de bolsillo: un nodo validador y las wallets que haga falta.
function net({ token, without, protocol } = {}) {
  const founder = newWallet(), node = newWallet();
  // "without": simula una red nacida antes de que existiera ese ajuste.
  const drop = (o) => Object.fromEntries(Object.entries(o).filter(([key]) => key !== without));
  const k = new Kernel({ chain: 'test', time: 1_800_000_000_000, founder: founder.address, token, ...(protocol ? { protocol } : {}), ...(without ? { params: drop(PARAMS), meta: drop(PARAMS_META) } : { params: PARAMS }), alloc: { [founder.address]: 10_000 * U }, validators: { [node.address]: 5000 * U }, rootBlob: ROOT_ZIP.toString('base64') });
  const nonces = new Map();
  let now = k.time;
  let last = null;
  const moves = []; // el libro, reconstruido a partir de los recibos
  for (const e of k.genesisEvents) if (e.type === 'move') moves.push(e);
  // Firma y ejecuta una operación en un bloque nuevo. Devuelve su recibo.
  const call = (w, method, args = {}, { blob, service = 'root', after = 1000, value } = {}) => {
    const n = (nonces.get(w.address) ?? 0) + 1;
    const tx = signTx('test', { service, method, args, nonce: n, blob, value }, w);
    now += after;
    const { block, exec } = k.build([tx], node.address, now);
    if (!exec.receipts.length) return { ok: false, error: 'not_included' };
    nonces.set(w.address, n);
    k.validate(block, { checkTime: false });
    k.commit(block, exec, { round: 0, sigs: [{ from: node.address, sig: sign(voteBody('test', { t: 'precommit', height: block.height, round: 0, block: block.hash }), node) }] });
    last = exec;
    for (const r of exec.rewards) moves.push({ from: 'mint', to: r.to, amount: r.amount, why: 'reward' });
    const rc = exec.receipts[0];
    moves.push({ from: w.address, to: 'burn', amount: rc.burned, why: 'fee' }, { from: w.address, to: node.address, amount: rc.tip, why: 'fee' });
    for (const e of rc.events ?? []) if (e.type === 'move') moves.push(e);
    return rc;
  };
  return { k, founder, node, call, moves, get: (key) => stakeView(k, key), last: () => last };
}

console.log('\n▸ Tokens y libro de movimientos');
{
  const { k, founder, node, call, moves, get } = net();
  const alice = newWallet();
  assert.deepEqual(k.genesisEvents.filter((e) => e.type === 'move').map((e) => [e.from === 'mint' ? 'mint' : 'founder', e.why, e.amount / U]),
    [['mint', 'genesis', 10000], ['mint', 'genesis', 5000], ['founder', 'stake', 5000]]);
  ok('el génesis queda anotado: se emiten los tokens y el fundador pone el stake del primer nodo');

  let r = call(founder, 'transfer', { to: alice.address, amount: 100 * U });
  assert.equal(r.ok, true);
  assert.deepEqual(r.events, [{ type: 'move', from: founder.address, to: alice.address, amount: 100 * U, why: 'transfer' }]);
  assert.equal(r.fee, r.burned + r.tip);
  r = call(alice, 'transfer', { to: founder.address, amount: 500 * U });
  assert.equal(r.error, 'insufficient_funds');
  assert.ok(r.detail.missing > 0);
  assert.equal(call(alice, 'transfer', { to: 'nadie', amount: 1 }).error, 'bad_recipient');
  assert.equal(call(alice, 'transfer', { to: founder.address, amount: -5 }).error, 'bad_amount');
  assert.equal(call(alice, 'transfer', { to: founder.address, amount: 0.5 }).error, 'bad_amount');
  ok('enviar: reglas con códigos de error estables (saldo, destinatario, importe)');

  // El libro cuadra: sumando todos los movimientos se obtiene exactamente el estado.
  const sums = new Map();
  for (const m of moves) { sums.set(m.from, (sums.get(m.from) ?? 0) - m.amount); sums.set(m.to, (sums.get(m.to) ?? 0) + m.amount); }
  for (const w of [founder, alice, node]) assert.equal(sums.get(w.address) ?? 0, k.balance(w.address), 'saldo de ' + w.address.slice(0, 8));
  assert.equal(-sums.get('mint') - sums.get('burn'), get('supply'));
  assert.equal(sums.get('burn'), get('burned'));
  assert.equal(sums.get('stake:' + node.address), get('staked_total'));
  ok('el libro cuadra con el estado: saldos, suministro, destruido y stake salen de sumar los movimientos');
}

console.log('\n▸ Stake');
{
  const { k, founder, node, call, get } = net();
  const other = newWallet(), node2 = newWallet();
  call(founder, 'transfer', { to: other.address, amount: 500 * U });
  let r = call(other, 'stake', { node: node2.address, amount: 400 * U });
  assert.equal(r.result.validates, false);
  assert.equal(k.validators.size, 1);
  ok('con menos del mínimo el nodo tiene stake pero no valida');
  r = call(founder, 'stake', { node: node2.address, amount: 600 * U }, { after: 3_600_000 });
  assert.equal(r.result.validates, true);
  assert.equal(k.validators.size, 2);
  assert.equal(get('staked:' + other.address), 400 * U);
  assert.deepEqual(get('stakers:' + node2.address), { [other.address]: 400 * U, [founder.address]: 600 * U });
  ok('varias wallets pueden poner stake en un mismo nodo; al llegar al mínimo, valida');
  assert.equal(call(other, 'unstake', { node: node2.address, amount: 401 * U }).error, 'not_your_stake');
  assert.equal(call(other, 'unstake', { node: node.address, amount: 1 }).error, 'not_your_stake');
  const before = k.balance(other.address);
  r = call(other, 'unstake', { node: node2.address, amount: 400 * U });
  assert.equal(k.balance(other.address), before - r.fee, 'al retirar, el importe queda en espera');
  assert.equal(k.validators.size, 1, 'pero deja de contar al instante');
  assert.equal(get('staked:' + other.address), 0);
  assert.deepEqual(get('unbond:' + other.address).map((e) => [e.node === node2.address, e.amount / U]), [[true, 400]]);
  assert.equal(call(other, 'withdraw').error, 'nothing_to_withdraw');
  assert.equal(call(other, 'withdraw', {}, { after: 2 * 86_400_000 }).error, 'nothing_to_withdraw', 'a los 2 días sigue retenido');
  const mid = k.balance(other.address);
  r = call(other, 'withdraw', {}, { after: 1.1 * 86_400_000 });
  assert.equal(k.balance(other.address) - mid, 400 * U - r.fee, 'pasado el plazo lo recoge íntegro');
  assert.equal(get('unbond:' + other.address), undefined);
  ok('cada uno retira solo lo suyo: deja de contar al instante y lo recoge íntegro tras la espera');
  assert.equal(call(other, 'stake', { node: node2.address, amount: 5 }).error, 'stake_too_small');
  assert.equal(call(founder, 'unstake', { node: node2.address, amount: 600 * U }).ok, true);
  assert.equal(get('unbond:' + founder.address).length, 1);
  assert.equal(call(founder, 'unstake', { node: node.address, amount: 5000 * U }).error, 'last_validator');
  ok('la red no puede quedarse sin validadores');
}

console.log('\n▸ Penalización por doble firma');
{
  const { k, founder, node, call, get, moves } = net();
  const ana = newWallet(), cheat = newWallet(), reporter = newWallet();
  call(founder, 'transfer', { to: ana.address, amount: 3000 * U });
  call(founder, 'transfer', { to: reporter.address, amount: 5 * U });
  // Importes por debajo del mínimo para validar: así el nodo tramposo tiene stake sin alterar quién firma en esta red de bolsillo.
  call(founder, 'stake', { node: cheat.address, amount: 400 * U });
  call(ana, 'stake', { node: cheat.address, amount: 400 * U });
  call(ana, 'unstake', { node: cheat.address, amount: 200 * U }); // Ana intenta salir antes: 200 quedan en espera
  const vote = (w, block, over = {}) => { const v = { t: 'precommit', height: 3, round: 0, block, from: w.address, ...over }; return { ...v, sig: sign(voteBody('test', v), w) }; };
  const a = vote(cheat, 'aa'.repeat(32)), b = vote(cheat, 'bb'.repeat(32));

  assert.equal(call(reporter, 'report', { a, b: a }).error, 'bad_evidence'); // el mismo voto dos veces no prueba nada
  assert.equal(call(reporter, 'report', { a, b: vote(cheat, 'bb'.repeat(32), { round: 1 }) }).error, 'bad_evidence'); // rondas distintas: legítimo
  assert.equal(call(reporter, 'report', { a, b: { ...b, sig: a.sig } }).error, 'bad_evidence'); // firma que no corresponde
  assert.equal(call(reporter, 'report', { a, b: vote(node, 'bb'.repeat(32)) }).error, 'bad_evidence'); // otro validador
  assert.equal(call(reporter, 'report', { a, b: { ...b, height: 9999 } }).error, 'bad_evidence');
  ok('solo vale como prueba un par de votos firmados por el mismo validador, misma altura y ronda, bloques distintos');

  const supply = get('supply'), burned = get('burned'), repBefore = k.balance(reporter.address);
  const r = call(reporter, 'report', { a, b });
  assert.equal(r.ok, true, r.error);
  // 5 % del stake activo del nodo: 400 del fundador + 200 de Ana = 30
  assert.equal(r.result.slashed, 30 * U);
  assert.deepEqual(get('stakers:' + cheat.address), { [founder.address]: 380 * U, [ana.address]: 190 * U });
  assert.equal(get('validators')[cheat.address], 570 * U);
  assert.equal(k.balance(reporter.address) - repBefore, 1 * U - r.fee, 'quien denuncia recibe una décima parte, con un tope de 1 token');
  assert.equal(get('burned') - burned, 29 * U + r.burned);
  assert.ok(supply - get('supply') >= 27 * U, 'lo penalizado se destruye');
  assert.equal(call(reporter, 'report', { a, b }).error, 'already_reported');
  assert.equal(call(founder, 'report', { a: b, b: a }).error, 'already_reported');
  ok('se destruye el 5 % del stake del nodo; quien denuncia cobra el 10 %; no se penaliza dos veces');

  // Ana había retirado 200 antes de la denuncia: al recogerlos, también pierden el 5 %.
  const anaBefore = k.balance(ana.address);
  const w = call(ana, 'withdraw', {}, { after: 3.1 * 86_400_000 });
  assert.equal(w.result.withdrawn, 190 * U);
  assert.equal(k.balance(ana.address) - anaBefore, 190 * U - w.fee);
  ok('retirar el stake antes de que llegue la denuncia no libra de la penalización');

  const sums = new Map();
  for (const m of moves) { sums.set(m.from, (sums.get(m.from) ?? 0) - m.amount); sums.set(m.to, (sums.get(m.to) ?? 0) + m.amount); }
  for (const x of [founder, ana, reporter]) assert.equal(sums.get(x.address) ?? 0, k.balance(x.address));
  assert.equal(sums.get('stake:' + cheat.address), 570 * U);
  assert.equal(sums.get('unbonding') ?? 0, 0);
  assert.equal(-sums.get('mint') - sums.get('burn'), get('supply'));
  ok('la penalización queda en el libro, que sigue cuadrando');
}
{
  // Un nodo que ve dos votos distintos del mismo validador avisa para que se denuncie.
  const { Consensus } = await import('../src/consensus.js');
  const { k, node } = net();
  const seen = [];
  const c = new Consensus({ kernel: k, wallet: newWallet(), mempool: { size: 0, list: () => [], drop() {} }, send() {}, commit() {}, onEvidence: (a, b) => seen.push([a.block, b.block]) });
  const vote = (block) => { const v = { t: 'prevote', height: k.height + 1, round: 0, block, from: node.address }; return { ...v, sig: sign(voteBody('test', v), node) }; };
  assert.equal(c.handle(vote('aa'.repeat(32))), true);
  assert.equal(c.handle(vote('aa'.repeat(32))), false);
  assert.equal(seen.length, 0, 'repetir el mismo voto no es doble firma');
  assert.equal(c.handle(vote('bb'.repeat(32))), false);
  assert.deepEqual(seen, [['aa'.repeat(32), 'bb'.repeat(32)]]);
  for (const t of c.timers) clearTimeout(t);
  ok('el consenso detecta la doble firma en cuanto la ve');

  // Un nodo honesto que se reinicia a mitad de bloque no debe firmar dos cosas distintas.
  const { VoteLog } = await import('../src/consensus.js');
  let disk = null;
  const log1 = new VoteLog(() => disk, (st) => { disk = JSON.parse(JSON.stringify(st)); });
  assert.equal(log1.guard(7, 'prevote', 0, 'aa'), 'aa');
  const afterRestart = new VoteLog(() => disk, (st) => { disk = st; });
  assert.equal(afterRestart.guard(7, 'prevote', 0, 'bb'), 'aa', 'misma ronda: repite lo ya firmado');
  assert.equal(afterRestart.guard(7, 'prevote', 1, 'bb'), 'bb', 'otra ronda: puede votar otra cosa');
  assert.equal(afterRestart.guard(7, 'precommit', 0, null), null);
  assert.equal(afterRestart.guard(8, 'prevote', 0, 'cc'), 'cc', 'altura nueva: empieza de cero');
  ok('tras un reinicio, un validador repite su voto en vez de firmar otro distinto');
}

console.log('\n▸ Rendimiento del stake');
{
  const { k, founder, node, call, last, get } = net();
  const ana = newWallet();
  call(founder, 'transfer', { to: ana.address, amount: 2000 * U });
  call(ana, 'stake', { node: node.address, amount: 1250 * U }); // fundador 5000, Ana 1250 → 80 % / 20 %
  call(founder, 'transfer', { to: ana.address, amount: 1 }); // el stake nuevo empieza a rendir desde el bloque siguiente
  const nodeBefore = k.balance(node.address);
  const r = call(founder, 'transfer', { to: ana.address, amount: 1 }, { after: 86_400_000 });
  assert.equal(k.balance(node.address) - nodeBefore, r.tip, 'el operador del nodo solo cobra su parte de la comisión');
  // El bloque no escribe el saldo de nadie: suma a lo que ha rendido cada unidad de stake del nodo (un solo registro).
  const expected = Math.floor((6250 * U * 0.05) / 365);
  assert.deepEqual(last().rewards.map((x) => [x.to, x.node]), [['rewards', node.address]]);
  assert.ok(Math.abs(last().rewards[0].amount - expected) <= 2, `un día al 5 % anual sobre 6250: ${expected}`);
  // Quien llega después no cobra nada de lo que rindió antes de llegar.
  const bea = newWallet();
  call(founder, 'transfer', { to: bea.address, amount: 3000 * U });
  call(bea, 'stake', { node: node.address, amount: 1250 * U });
  assert.ok(call(bea, 'claim', { node: node.address }).result.claimed < 20, 'solo lo de los segundos que lleva');
  // Cada cual cobra lo suyo cuando quiere, o al tocar su stake.
  const of = (w) => call(w, 'claim', { node: node.address }).result.claimed;
  const [f, a] = [of(founder), of(ana)];
  assert.ok(Math.abs(f / a - 4) < 0.001, 'reparto proporcional al stake de cada uno');
  assert.ok(Math.abs(f + a - expected) <= 60, `entre los dos, lo de ese día: ${f + a} ≈ ${expected}`);
  assert.ok(call(ana, 'claim', { node: node.address }).result.claimed < 20, 'cobrar dos veces no da dos veces');
  const balAna = k.balance(ana.address);
  call(founder, 'transfer', { to: ana.address, amount: 1 }, { after: 86_400_000 });
  const out = call(ana, 'unstake', { node: node.address, amount: 1250 * U });
  const day2 = Math.floor((1250 * U * 0.05) / 365);
  assert.ok(Math.abs(k.balance(ana.address) - (balAna + 1 - out.fee) - day2) <= 60, 'al retirar el stake se cobra antes lo que había rendido');
  assert.equal(call(ana, 'claim', { node: node.address }).error, 'not_your_stake');
  assert.ok(get('rewards_pool') >= 0 && get('rewards_pool') < expected * 2, 'lo emitido y no cobrado queda apartado');

  ok('el rendimiento va a quienes aportaron el stake, en proporción y desde que llegaron; se acumula y cada cual lo cobra; el operador del nodo cobra las comisiones');
}

console.log('\n▸ Apps y nombres');
{
  const { k, founder, call, get } = net();
  const eve = newWallet();
  call(founder, 'transfer', { to: eve.address, amount: 50 * U });
  const args = { codeHash: sha256(GUESTBOOK), size: GUESTBOOK.length };
  assert.equal(call(founder, 'deploy', args).error, 'blob_missing');
  assert.equal(call(founder, 'deploy', { ...args, size: 5 }, { blob: GUESTBOOK.toString('base64') }).error, 'blob_mismatch');
  assert.equal(call(founder, 'deploy', { codeHash: sha256('x'), size: 1 }, { blob: Buffer.from('x').toString('base64') }).error, 'bad_zip');
  let r = call(founder, 'deploy', args, { blob: GUESTBOOK.toString('base64') });
  assert.equal(r.ok, true, r.error);
  const { service, store } = r.result;
  assert.deepEqual(get('svc:' + service).stores, [store]);
  assert.equal(call(eve, 'deploy', { ...args, service }, { blob: GUESTBOOK.toString('base64') }).error, 'not_app_owner');
  assert.equal(call(founder, 'deploy', { ...args, service: 'root' }, { blob: GUESTBOOK.toString('base64') }).error, 'use_governance');
  assert.equal(call(founder, 'deploy', { ...args, service }, { blob: GUESTBOOK.toString('base64') }).result.version, 2);
  ok('publicar: el zip debe coincidir con lo firmado; solo el titular actualiza; el root no se toca así');

  r = call(eve, 'sign', { name: 'Eve', msg: 'hola' }, { service });
  assert.equal(r.ok, true);
  assert.equal(k.get(store, 'count'), 1);
  r = call(eve, 'sign', { msg: 'otra' }, { service });
  assert.equal(r.ok, false);
  assert.match(r.error, /ya ha firmado/); // las apps pueden rechazar con su propio texto
  assert.equal(call(eve, 'nope', {}, { service }).error, 'no_method');
  assert.equal(call(eve, '_tick', {}).error, 'not_included'); // ni siquiera entra en un bloque
  ok('la lógica de una app escribe en su almacén y aplica sus reglas; lo interno del root no se puede invocar');

  for (const bad of ['ab', 'Mayus', '9abc', 'root', 's' + 'a'.repeat(24), 'con espacio']) assert.equal(call(founder, 'name_rent', { name: bad, days: 1 }).error, 'bad_name', bad);
  assert.equal(call(founder, 'name_rent', { name: 'tienda', days: 0 }).error, 'bad_days');
  assert.equal(call(founder, 'name_rent', { name: 'tienda', days: 400 }).error, 'bad_days');
  r = call(founder, 'name_rent', { name: 'tienda', days: 10 });
  assert.equal(r.result.cost, 10 * k.params().nameMid);
  assert.deepEqual(r.events.map((e) => [e.to === 'burn' ? 'burn' : 'proposer', e.why]), [['burn', 'name'], ['proposer', 'name']]);
  assert.equal(call(eve, 'name_rent', { name: 'tienda', days: 1 }).error, 'name_taken');
  assert.equal(call(eve, 'name_point', { name: 'tienda', target: service }).error, 'not_name_owner');
  assert.equal(call(founder, 'name_point', { name: 'tienda', target: 's' + '0'.repeat(24) }).error, 'no_target');
  assert.equal(call(founder, 'name_point', { name: 'tienda', target: service }).ok, true);
  assert.equal(get('name:tienda').target, service);
  ok('nombres: formato, precio por longitud, titularidad y destino');
}

console.log('\n▸ Dominios propios');
{
  const { k, founder, node, call, get } = net();
  const eve = newWallet();
  call(founder, 'transfer', { to: eve.address, amount: 50 * U });
  const dep = call(founder, 'deploy', { codeHash: sha256(GUESTBOOK), size: GUESTBOOK.length }, { blob: GUESTBOOK.toString('base64') });
  const service = dep.result.service;
  for (const bad of ['http://miweb.com', 'sinpunto', 'MAYUS.com', 'a..b.com', 'miweb.com/ruta', '-mal.com']) assert.equal(call(founder, 'domain_rent', { domain: bad, days: 1 }).error, 'bad_domain', bad);
  assert.equal(call(founder, 'domain_rent', { domain: 'miweb.com', days: 400 }).error, 'bad_days');
  assert.equal(call(founder, 'domain_rent', { domain: 'miweb.com', days: 1, target: 's' + '0'.repeat(24) }).error, 'no_target');
  let r = call(founder, 'domain_rent', { domain: 'miweb.com', days: 10, target: service });
  assert.equal(r.result.cost, 10 * k.params().domainDay);
  assert.deepEqual(r.events.map((e) => e.why), ['domain', 'domain']);
  assert.equal(get(`dom:miweb.com:${founder.address}`).target, service);
  ok('alquilar un dominio: formato, precio por día y destino');

  // Otra wallet puede reclamar el mismo dominio: en la cadena conviven; lo que decide es la comprobación del DNS.
  assert.equal(call(eve, 'domain_rent', { domain: 'miweb.com', days: 1 }).ok, true);
  assert.equal(get(`dom:miweb.com:${eve.address}`).target, null);
  assert.equal(get(`dom:miweb.com:${founder.address}`).target, service);
  assert.equal(call(eve, 'domain_point', { domain: 'otra.com', target: service }).error, 'not_domain_owner');
  assert.equal(call(founder, 'domain_point', { domain: 'miweb.com', target: null }).ok, true);
  assert.equal(get(`dom:miweb.com:${founder.address}`).target, null);
  ok('dos wallets pueden reclamar un mismo dominio sin pisarse; cada una gestiona solo lo suyo');

  // Comprobación de titularidad: la pide quien quiera pagando; la anotan los nodos; con dos de acuerdo, se decide.
  {
    const outsider = newWallet();
    for (const w of [outsider]) assert.equal(call(founder, 'transfer', { to: w.address, amount: 50 * U }).ok, true, 'saldo para la prueba');
    assert.equal(call(founder, 'domain_rent', { domain: 'prueba.com', days: 5, target: service }).ok, true);
    assert.equal(call(founder, 'domain_check', { domain: 'sin-alquilar.com' }).error, 'not_domain_owner');
    const fee = k.params().domainCheckFee;
    const before = k.balance(founder.address);
    let c = call(founder, 'domain_check', { domain: 'prueba.com' });
    assert.deepEqual([c.ok, c.result.need, c.result.fee], [true, 1, fee], 'con un solo nodo validando, basta con él');
    assert.equal(call(outsider, 'domain_check', { domain: 'prueba.com', wallet: founder.address }).error, 'check_pending', 'un tercero no pisa una comprobación en curso');
    assert.equal(call(founder, 'domain_check', { domain: 'prueba.com' }).ok, true, 'quien tiene la reclamación sí puede volver a pedirla; la anterior se le devuelve');
    assert.ok(before - k.balance(founder.address) < fee + 3 * k.maxFee(undefined, 'root'), 'solo queda retenida una comisión');
    assert.equal(call(outsider, 'domain_attest', { domain: 'prueba.com', wallet: founder.address, ok: true, seen: [] }).error, 'not_node', 'solo anota un nodo que valida');
    const nodeBefore = k.balance(node.address);
    c = call(node, 'domain_attest', { domain: 'prueba.com', wallet: founder.address, ok: true, seen: ['webchain=' + founder.address, 'x'.repeat(500)] });
    assert.deepEqual([c.ok, c.result.ok], [true, true]);
    assert.deepEqual(get(`domok:prueba.com:${founder.address}`).nodes, [node.address]);
    const rec = get(`domchk:prueba.com:${founder.address}`);
    assert.deepEqual([rec.open, rec.yes[0].node, rec.yes[0].seen[0], rec.yes[0].seen[1].length], [false, node.address, 'webchain=' + founder.address, 120], 'queda anotado quién lo vio, cuándo y qué vio');
    assert.ok(k.balance(node.address) > nodeBefore, 'la comisión de la comprobación va al nodo que la hizo');
    assert.equal(call(node, 'domain_attest', { domain: 'prueba.com', wallet: founder.address, ok: false, seen: [] }).result.late, true, 'una respuesta tardía no cambia nada');
    assert.ok(get(`domok:prueba.com:${founder.address}`));
    // Impugnación: cualquiera paga otra comprobación; si el DNS ya no señala la wallet, deja de estar comprobado.
    c = call(outsider, 'domain_check', { domain: 'prueba.com', wallet: founder.address });
    assert.equal(c.ok, true);
    assert.equal(call(node, 'domain_attest', { domain: 'prueba.com', wallet: founder.address, ok: false, seen: ['webchain=otra'] }).result.ok, false);
    assert.equal(get(`domok:prueba.com:${founder.address}`), undefined);
    assert.equal(call(node, 'domain_attest', { domain: 'prueba.com', wallet: founder.address, ok: true, seen: [] }).result.late, true);
    // Una comprobación a la que nadie responde se puede repetir pasada una hora, y la comisión anterior se devuelve.
    const b0 = k.balance(outsider.address);
    assert.equal(call(outsider, 'domain_check', { domain: 'prueba.com', wallet: founder.address }).ok, true);
    assert.equal(call(outsider, 'domain_check', { domain: 'prueba.com', wallet: founder.address }, { after: 3_700_000 }).ok, true);
    assert.ok(b0 - k.balance(outsider.address) < fee + 2 * k.maxFee(undefined, 'root'), 'solo queda retenida una comisión de comprobación');
  }
  ok('comprobar un dominio: se paga, lo anota un nodo que valida con lo que vio, la comisión es para él, y se puede impugnar');

  r = call(founder, 'domain_rent', { domain: 'auto.com', days: 1, auto: true });
  const first = r.result.expires;
  call(eve, 'domain_rent', { domain: 'manual.com', days: 1 });
  call(founder, 'transfer', { to: eve.address, amount: 1 }, { after: 1.5 * 86_400_000 });
  assert.equal(get(`dom:auto.com:${founder.address}`).expires, first + 86_400_000);
  assert.equal(call(eve, 'domain_point', { domain: 'manual.com', target: service }).error, 'not_domain_owner'); // caducó
  ok('el alquiler de un dominio se renueva solo si así se pidió; si no, caduca');
}
{
  // Una red nacida antes de que existieran los dominios recibe el ajuste nuevo al activarse la lógica.
  const { k, founder, call, get } = net({ without: 'domainDay' });
  assert.equal(get('params').domainDay, undefined);
  call(founder, 'transfer', { to: newWallet().address, amount: 1 });
  assert.equal(get('params').domainDay, 50_000);
  assert.equal(get('params_meta').domainDay.kind, 'token');
  assert.equal(call(founder, 'propose', { kind: 'params', data: { domainDay: 70_000 } }).result.status, 'passed');
  assert.equal(k.params().domainDay, 70_000);
  ok('una red anterior incorpora el ajuste nuevo y puede cambiarlo por votación');
}

console.log('\n▸ Quién puede proponer: depende de lo concentrado que esté el stake');
{
  const { k, founder, node, call, get } = net();
  const need = () => Number((BigInt(k.params().proposeShare) * BigInt(get('staked_sq'))) / (100n * BigInt(get('staked_total'))));
  const tiny = newWallet(), mid = newWallet();
  call(founder, 'transfer', { to: tiny.address, amount: 100 * U });
  call(founder, 'transfer', { to: mid.address, amount: 2000 * U });
  // Un solo staker con todo (5000): Σ cuadrados = total², así que hace falta el 10 % del total.
  assert.equal(get('staked_sq'), String(BigInt(5000 * U) ** 2n));
  assert.equal(need(), 500 * U);
  // Alguien con muy poco: no puede proponer mientras otro concentra casi todo.
  call(tiny, 'stake', { node: node.address, amount: 20 * U });
  let r = call(tiny, 'propose', { kind: 'params', data: { baseFee: 200 } });
  assert.equal(r.error, 'not_enough_stake');
  assert.ok(r.detail.need > 400 * U && r.detail.have === 20 * U);
  assert.equal(call(tiny, 'vote', { id: 1, yes: true }).error, 'no_proposal', 'votar sí puede, cuando haya algo que votar');
  // Pero sí puede pedir una retirada de contenido: eso va por depósito, no por peso.
  assert.equal(call(tiny, 'propose', { kind: 'hide', data: { targets: [{ kind: 'name', id: 'algo' }], category: 'other', reason: 'Motivo suficientemente largo.' } }).ok, true);
  // Alguien con una parte apreciable sí puede.
  call(mid, 'stake', { node: node.address, amount: 1500 * U });
  assert.ok(need() < 1500 * U);
  assert.equal(call(mid, 'propose', { kind: 'params', data: { baseFee: 200 } }).ok, true);
  assert.equal(call(founder, 'propose', { kind: 'params', data: { baseFee: 300 } }).ok, true);
  // La medida se mantiene exacta al retirar, y coincide con recalcularla desde cero.
  call(mid, 'unstake', { node: node.address, amount: 500 * U });
  const each = {};
  for (const [w, v] of Object.entries(get('stakers:' + node.address))) each[w] = v;
  assert.equal(get('staked_sq'), String(Object.values(each).reduce((s, v) => s + BigInt(v) ** 2n, 0n)));
  // Con el ajuste a cero, basta con tener algo de stake.
  assert.equal(call(founder, 'propose', { kind: 'params', data: { proposeShare: 0 } }).result.status, 'passed');
  assert.equal(call(tiny, 'propose', { kind: 'params', data: { baseFee: 200 } }).ok, true);
  ok('con el stake concentrado, proponer exige una parte apreciable; con el ajuste a 0, basta tener stake');

  // Muy repartido: 20 stakers iguales. El mínimo es el 10 % de lo que tiene cada uno: todos pueden proponer.
  const flat = net();
  const many = Array.from({ length: 19 }, () => newWallet());
  for (const w of many) { flat.call(flat.founder, 'transfer', { to: w.address, amount: 510 * U }, { after: 10 }); assert.equal(flat.call(w, 'stake', { node: flat.node.address, amount: 500 * U }, { after: 10 }).ok, true); }
  assert.equal(flat.call(flat.founder, 'unstake', { node: flat.node.address, amount: 4500 * U }).ok, true); // el fundador se queda con 500, como los demás
  const flatNeed = Number((10n * BigInt(flat.get('staked_sq'))) / (100n * BigInt(flat.get('staked_total'))));
  assert.equal(flatNeed, 50 * U, '20 iguales de 500: hace falta 50, un 0,5 % del total');
  assert.equal(flat.call(many[7], 'propose', { kind: 'params', data: { baseFee: 200 } }).ok, true);
  ok('con el stake repartido entre 20 iguales, basta el 0,5 % del total: cualquiera de ellos propone');
}

console.log('\n▸ Declaración legal del operador de un nodo');
{
  const { founder, node, call, get } = net();
  const text = 'Este nodo opera bajo la jurisdicción de un país de ejemplo y se compromete a dejar de servir el contenido ilícito que se le notifique.';
  call(founder, 'transfer', { to: node.address, amount: 5 * U });
  assert.equal(call(founder, 'statement', { text }).error, 'not_node', 'tener stake no basta: hay que ser la wallet del nodo');
  // Tampoco basta con aportar stake a una dirección propia: hace falta haber propuesto algún bloque.
  const fake = newWallet();
  call(founder, 'transfer', { to: fake.address, amount: 2000 * U });
  assert.equal(call(fake, 'stake', { node: fake.address, amount: 1 * U }).ok, true);
  assert.equal(call(fake, 'statement', { text }).error, 'not_node', 'una dirección con stake que nunca ha propuesto un bloque no es un nodo');
  assert.ok(get('wasnode:' + node.address), 'queda constancia de quién ha propuesto bloques');
  assert.equal(call(node, 'statement', { text: 'corta' }).error, 'bad_statement');
  assert.equal(call(node, 'statement', { text: 'x'.repeat(3501) }).error, 'bad_statement');
  assert.equal(call(node, 'statement', { text }).ok, true);
  assert.equal(get(`stmt:${node.address}:1`), text);
  assert.equal(get('stmt:' + node.address).parts, 1);
  assert.equal(call(node, 'statement', { text: text + ' Actualizada.' }).ok, true);
  assert.match(get(`stmt:${node.address}:1`), /Actualizada\.$/);
  // Un texto legal bien explicado no cabe en una operación: se publica por partes, y solo al llegar la última
  // sustituye a la declaración anterior.
  assert.equal(call(node, 'statement', { text, part: 2, parts: 1 }).error, 'bad_statement');
  assert.equal(call(node, 'statement', { text, part: 1, parts: 9 }).error, 'bad_statement');
  call(founder, 'transfer', { to: node.address, amount: 5 * U });
  const es = fileURLToPath(new URL('../docs/legal/declaracion-operador-es.txt', import.meta.url));
  const real = (await import('node:fs')).readFileSync(es, 'utf8');
  const chunks = (() => { const out = ['']; for (const par of real.trim().split(/\n\s*\n/)) { if (out.at(-1) && out.at(-1).length + par.length + 2 > 3400) out.push(''); out[out.length - 1] += (out.at(-1) ? '\n\n' : '') + par; } return out; })();
  assert.ok(chunks.length >= 3 && chunks.length <= 8, `la declaración por defecto ocupa ${chunks.length} partes`);
  assert.ok(chunks.every((c) => c.length <= 3500 && c.trim().length >= 40));
  for (let n = 0; n < chunks.length - 1; n++) assert.equal(call(node, 'statement', { text: chunks[n], part: n + 1, parts: chunks.length }).ok, true);
  assert.equal(get('stmt:' + node.address).parts, 1, 'hasta la última parte sigue vigente la anterior');
  assert.equal(call(node, 'statement', { text: chunks.at(-1), part: chunks.length, parts: chunks.length }).ok, true);
  assert.equal(get('stmt:' + node.address).parts, chunks.length);
  assert.equal(Array.from({ length: chunks.length }, (_, n) => get(`stmt:${node.address}:${n + 1}`)).join('\n\n'), real.trim());
  // Una declaración posterior más corta no deja restos de la anterior.
  assert.equal(call(node, 'statement', { text }).ok, true);
  assert.deepEqual([get('stmt:' + node.address).parts, get(`stmt:${node.address}:2`)], [1, undefined]);
  assert.equal(call(node, 'statement', { text: null }).result.removed, true);
  assert.deepEqual([get('stmt:' + node.address), get(`stmt:${node.address}:1`)], [undefined, undefined]);
  ok('solo la wallet de un nodo publica su declaración, en una o varias partes; puede cambiarla y retirarla');
}

console.log('\n▸ Versión de protocolo: cambiar las reglas del núcleo sin romper el libro');
{
  const { k, founder, call, get } = net();
  const other = newWallet();
  call(founder, 'transfer', { to: other.address, amount: 10 * U });
  assert.deepEqual([k.protocolAt(), get('protocol')], [1, undefined], 'una red nace en la versión 1');
  assert.equal(call(other, 'propose', { kind: 'protocol', data: { version: 2, height: k.height + 50 } }).error, 'not_staker');
  assert.equal(call(founder, 'propose', { kind: 'protocol', data: { version: 3, height: k.height + 50 } }).error, 'bad_protocol', 'de una en una');
  assert.equal(call(founder, 'propose', { kind: 'protocol', data: { version: 2, height: k.height + 3 } }).error, 'protocol_too_soon', 'con margen para que los nodos se actualicen');
  const at = k.height + 25;
  assert.equal(call(founder, 'propose', { kind: 'protocol', data: { version: 2, height: at } }).result.status, 'passed');
  assert.deepEqual([get('protocol_next').version, get('protocol_next').height, k.protocolAt()], [2, at, 1], 'aprobada, pero aún no rige');
  assert.equal(call(founder, 'propose', { kind: 'protocol', data: { version: 2, height: at + 100 } }).error, 'bad_protocol', 'no se aprueba otra mientras hay una pendiente');
  // Hasta el bloque acordado todo sigue igual; al llegar, la red pasa a la versión 2 sin interrupción.
  while (k.height < at + 3) assert.equal(call(other, 'transfer', { to: founder.address, amount: 1 }).ok, true);
  assert.deepEqual([k.protocolAt(undefined, undefined, k.time), get('protocol'), get('protocol_next').version], [1, undefined, 2], 'pasada la altura pero no el día de margen: aún no rige');
  assert.equal(call(other, 'transfer', { to: founder.address, amount: 1 }, { after: 86_400_000 }).ok, true);
  assert.deepEqual([k.protocolAt(undefined, undefined, k.time), get('protocol').version, get('protocol_next')], [2, 2, undefined], 'con la altura y el día cumplidos, rige');
  // Una versión aprobada que aún no rige se puede anular por votación.
  const far = k.height + 500;
  assert.equal(call(founder, 'propose', { kind: 'protocol', data: { version: 3, height: far } }).result.status, 'passed');
  assert.equal(call(founder, 'propose', { kind: 'protocol', data: { cancel: true } }).result.status, 'passed');
  assert.deepEqual([get('protocol_next'), k.protocolAt(far + 1, undefined, k.time + 10 * 86_400_000)], [undefined, 2], 'anulada: la red sigue en la 2');
  assert.equal(call(founder, 'propose', { kind: 'protocol', data: { cancel: true } }).error, 'bad_protocol', 'no hay nada que anular');
  // Y una versión que este software NO conoce: el nodo se para en seco justo antes de ese bloque.
  assert.equal(call(founder, 'propose', { kind: 'protocol', data: { version: 3, height: k.height + 25 } }).result.status, 'passed');
  for (let i = 0; i < 30; i++) assert.equal(call(other, 'transfer', { to: founder.address, amount: 1 }, { after: i === 0 ? 86_400_000 : 1000 }).ok, true);
  assert.equal(k.protocolAt(undefined, undefined, k.time), 3, 'la 3 sí la conoce este software');
  // …y así, de una en una, hasta la última que conoce.
  for (let v = 4; v <= K.PROTOCOL; v++) {
    assert.equal(call(founder, 'propose', { kind: 'protocol', data: v <= 6 ? { version: v, height: k.height + 25 } : { version: v } }).result.status, 'passed'); // desde la 6, sin altura
    for (let i = 0; i < 30; i++) assert.equal(call(other, 'transfer', { to: founder.address, amount: 1 }, { after: i === 0 ? 86_400_000 : 1000 }).ok, true);
    assert.equal(k.protocolAt(undefined, undefined, k.time), v, `la ${v} también`);
  }
  // (Desde la 6 la propuesta no lleva altura: la versión entra por hora, en el primer bloque que cumple el plazo.)
  assert.equal(call(founder, 'propose', { kind: 'protocol', data: { version: K.PROTOCOL + 1, height: k.height + 25 } }).error, 'bad_protocol', 'desde la 6, una propuesta con altura no vale');
  assert.equal(call(founder, 'propose', { kind: 'protocol', data: { version: K.PROTOCOL + 1 } }).result.status, 'passed');
  for (let i = 0; i < 5; i++) assert.equal(call(other, 'transfer', { to: founder.address, amount: 1 }).ok, true, 'antes de su hora, la red sigue');
  const at3 = k.height + 1;
  let stopped = null;
  for (let i = 0; i < 40 && !stopped; i++) {
    try { const r = call(other, 'transfer', { to: founder.address, amount: 1 }, { after: i === 0 ? 86_400_000 : 1000 }); assert.equal(r.ok, true); } catch (e) { stopped = e; }
  }
  assert.ok(stopped?.unsupportedProtocol, 'el nodo sin actualizar no sigue por su cuenta');
  assert.equal(k.height, at3 - 1, 'se detiene justo antes del bloque en que cambian las reglas');
  assert.match(stopped.message, /actualizar el software/);
  ok('la red vota a partir de qué bloque rige la versión nueva y puede anularla antes; un nodo que no la conoce se detiene en vez de separarse');
  // Un voto tardío no puede activar una versión cuando su bloque ya está encima (antes se aplicaba dos bloques después).
  {
    const g = net({ protocol: 2 });
    const big = newWallet(), late = newWallet();
    g.call(g.founder, 'transfer', { to: big.address, amount: 3000 * U });
    g.call(g.founder, 'transfer', { to: late.address, amount: 1500 * U });
    g.call(big, 'stake', { node: g.node.address, amount: 2500 * U });
    g.call(late, 'stake', { node: g.node.address, amount: 1200 * U }); // fundador 5.000 (57 %) · big 29 % · late 14 %
    const r = g.call(g.founder, 'propose', { kind: 'protocol', data: { version: 3, height: g.k.height + 25 } });
    assert.equal(r.result.status, 'open', 'con el 57 % queda abierta');
    for (let i = 0; i < 30; i++) g.call(g.founder, 'transfer', { to: late.address, amount: 1 });
    const v = g.call(late, 'vote', { id: r.result.id, yes: true });
    assert.deepEqual([v.ok, v.error, g.get('protocol_next')], [false, 'protocol_too_soon', undefined], 'el voto decisivo llega con el bloque ya pasado: no se aplica');
    assert.equal(g.call(g.founder, 'transfer', { to: late.address, amount: 1 }, { after: 2 * 86_400_000 }).ok, true, 'y la red sigue funcionando');
  }
  ok('una propuesta de versión cuyo bloque ya ha pasado no se activa con un voto tardío');
}

console.log('\n▸ Versión 2: nodos inactivos y rendimiento acumulado');
{
  const H = 3_600_000;
  // En la versión 1 nada de esto existe: un nodo que no firma sigue contando, y el rendimiento acumula un día como mucho.
  {
    const { k, founder, call, get } = net();
    const idle = newWallet();
    call(founder, 'stake', { node: idle.address, amount: 1500 * U });
    for (let i = 0; i < 60; i++) call(founder, 'transfer', { to: idle.address, amount: 1 }, { after: H });
    assert.deepEqual([get('misses'), get('jailed:' + idle.address), k.validators.has(idle.address)], [undefined, undefined, true], 'versión 1: sin cambios');
    const before = get('rewards_pool') ?? 0;
    call(founder, 'transfer', { to: idle.address, amount: 1 }, { after: 40 * 24 * H });
    const paid1 = get('rewards_pool') - before;
    const g2 = net({ protocol: 2 });
    g2.call(g2.founder, 'transfer', { to: idle.address, amount: 1 }); // el primer bloque no reparte: aún no hay firmas del anterior
    const b2 = g2.get('rewards_pool') ?? 0;
    g2.call(g2.founder, 'transfer', { to: idle.address, amount: 1 }, { after: 40 * 24 * H });
    const paid2 = g2.get('rewards_pool') - b2;
    assert.ok(paid2 > paid1 * 20 && paid2 < paid1 * 31, `tras 40 días sin bloques: la versión 1 paga 1 día (${paid1}); la 2, hasta 30 (${paid2})`);
    assert.equal(g2.call(g2.founder, 'propose', { kind: 'params', data: { rewardMaxDays: 3 } }).result.status, 'passed', 'el tope es un ajuste votable');
  }
  const { k, founder, node, call, get } = net({ protocol: 2 });
  assert.equal(k.protocolAt(), 2, 'una red nueva nace en la versión del software');
  const lazy = newWallet(), backer = newWallet(), other = newWallet();
  call(founder, 'transfer', { to: backer.address, amount: 900 * U });
  call(founder, 'stake', { node: lazy.address, amount: 400 * U });
  call(backer, 'stake', { node: lazy.address, amount: 800 * U });
  assert.equal(k.validators.has(lazy.address), true);
  const votes = get('staked:' + backer.address);
  // La red NO hace nada con un nodo que no firma, por mucho que pase: solo lleva la cuenta, para avisar.
  for (let i = 0; i < 30; i++) call(founder, 'transfer', { to: backer.address, amount: 1 }, { after: H });
  assert.deepEqual([k.validators.has(lazy.address), get('validators')[lazy.address], get('staked:' + backer.address)], [true, 1200 * U, votes], 'ni se le aparta ni se toca el stake de nadie');
  assert.ok(get('misses')[lazy.address].n >= 20 && get('misses')[node.address] === undefined, 'la cuenta de faltas queda a la vista');
  // Quien tiene stake ahí (y solo él) puede llevárselo a otro nodo en el acto, haya aviso o no.
  assert.equal(call(founder, 'restake', { from: lazy.address, to: node.address, amount: 5000 * U }).error, 'not_your_stake');
  assert.equal(call(backer, 'restake', { from: lazy.address, to: node.address, amount: 1 }).error, 'stake_too_small', 'ni migajas');
  assert.equal(call(backer, 'restake', { from: lazy.address, to: lazy.address }).error, 'bad_node');
  const total = get('staked_total'), sq = get('staked_sq');
  let r = call(backer, 'restake', { from: lazy.address, to: node.address });
  assert.deepEqual([r.ok, r.result.amount], [true, 800 * U]);
  assert.deepEqual([get('stakers:' + node.address)[backer.address], get('stakers:' + lazy.address)[backer.address], get('validators')[lazy.address], get('staked:' + backer.address), get('staked_total'), get('staked_sq'), get('unbond:' + backer.address)], [800 * U, undefined, 400 * U, votes, total, sq, undefined], 'cambia de nodo sin cola de retirada; su voto y el total no cambian');
  // Pero lo trasladado queda en tránsito durante el plazo de retirada: no puede salir del nodo nuevo ni volver a
  // moverse, y sigue respondiendo de una doble firma del nodo que dejó.
  assert.ok(r.result.free > k.time);
  assert.equal(call(backer, 'unstake', { node: node.address, amount: 800 * U }).error, 'stake_in_transit', 'no vale mover y retirar para esquivar la multa');
  assert.equal(get('moved:' + backer.address).length, 1);
  const vote = (round, block) => { const v = { t: 'precommit', height: 3, round, block, from: lazy.address }; return { ...v, sig: sign(voteBody('test', v), lazy) }; };
  r = call(founder, 'report', { a: vote(0, 'a'.repeat(64)), b: vote(0, 'b'.repeat(64)) });
  assert.equal(r.ok, true, r.error);
  assert.equal(get('stakers:' + lazy.address)[founder.address], 380 * U, 'el 5 % de quien se quedó, en el acto');
  // Vencido el plazo, antes de dejarle hacer nada con su stake se le cobra lo que le tocaba: el 5 % de lo que se llevó.
  r = call(backer, 'unstake', { node: node.address, amount: 800 * U }, { after: 4 * 24 * H });
  assert.deepEqual([r.error, r.detail.have], ['not_your_stake', 760 * U], 'ya solo tiene 760');
  const burnedBefore = get('burned');
  assert.equal(call(backer, 'unstake', { node: node.address, amount: 760 * U }).ok, true);
  assert.deepEqual([get('stakers:' + node.address)[backer.address], get('staked:' + backer.address), get('moved:' + backer.address), get('unbond:' + backer.address)[0].amount], [undefined, 0, undefined, 760 * U], 'retira 760: los otros 40 se destruyeron');
  assert.ok(get('burned') - burnedBefore >= 40 * U);
  // Una doble firma denunciada cuando el plazo ya venció no le alcanza (igual que a quien retira por la vía normal).
  const b2 = newWallet();
  call(founder, 'transfer', { to: b2.address, amount: 50 * U });
  call(founder, 'stake', { node: lazy.address, amount: 700 * U }); // para que siga validando (y sin firmar)
  call(b2, 'stake', { node: lazy.address, amount: 40 * U });
  for (let i = 0; i < 25; i++) call(founder, 'transfer', { to: b2.address, amount: 1 }, { after: H });
  assert.equal(call(b2, 'restake', { from: lazy.address, to: node.address }).ok, true);
  r = call(founder, 'report', { a: vote(1, 'c'.repeat(64)), b: vote(1, 'd'.repeat(64)) }, { after: 4 * 24 * H });
  assert.equal(r.ok, true, r.error);
  assert.equal(call(b2, 'unstake', { node: node.address, amount: 40 * U }).ok, true, 'fuera de plazo: conserva sus 40');
  // Nadie puede estorbar el traslado de otro: cada wallet lleva su propia cuenta de traslados.
  assert.equal(get('moved:' + lazy.address), undefined);
  ok('la red no aparta ni multa a un nodo que no firma: lo avisa, y cada cual puede llevar su stake a otro nodo, que sigue respondiendo de una doble firma');

  // El sorteo de quién propone no depende del bloque anterior: quien propone no puede amañarse el turno siguiente.
  {
    const g = net({ protocol: 2 });
    const before = g.k.proposer(0);
    const saved = g.k.lastHash;
    const seen = new Set();
    for (let i = 0; i < 50; i++) { g.k.lastHash = sha256('intento ' + i); seen.add(g.k.proposer(0)); }
    g.k.lastHash = saved;
    assert.deepEqual([...seen], [before], 'cambiar el bloque anterior no cambia a quién le toca');
    const old = net();
    const s1 = new Set();
    old.call(old.founder, 'stake', { node: other.address, amount: 3000 * U });
    for (let i = 0; i < 200; i++) { old.k.lastHash = sha256('x' + i); s1.add(old.k.proposer(0)); }
    assert.equal(s1.size, 2, 'en la versión 1 sí dependía (por eso cambia en la 2)');
  }
  // Es un turno rotatorio ponderado: cada nodo propone en proporción exacta a su stake, y retocar el stake en unas
  // unidades (lo que permitía amañar un sorteo) no altera a quién le toca.
  {
    const g = net({ protocol: 2 });
    const n2 = newWallet();
    g.call(g.founder, 'stake', { node: n2.address, amount: 2000 * U }); // 5.000 y 2.000: el otro nodo sigue por debajo de 1/3
    g.call(g.founder, 'transfer', { to: n2.address, amount: 1 });
    const count = {};
    const prio = new Map(g.k.prio);
    for (let i = 0; i < 700; i++) { const w = Kernel.turn(prio, g.k.validators); count[w] = (count[w] ?? 0) + 1; }
    assert.deepEqual([count[g.node.address], count[n2.address]], [500, 200], 'en 700 turnos, 500 y 200: la proporción exacta');
    // Retocar el stake en unas unidades (o en mucho) no da más turnos de los que corresponden a ese stake: como
    // mucho intercambia dos turnos vecinos. Con un sorteo, unas unidades bastaban para quedarse todos.
    for (const d of [1, 2, 3, 7, 13, 101, 999_983, 1 * U]) {
      const tweaked = new Map(g.k.validators); tweaked.set(n2.address, tweaked.get(n2.address) + d);
      const p2 = new Map(g.k.prio);
      let mine = 0, streak = 0, longest = 0;
      for (let r = 0; r < 700; r++) { if (Kernel.turn(p2, tweaked) === n2.address) { mine += 1; streak += 1; longest = Math.max(longest, streak); } else streak = 0; }
      assert.ok(Math.abs(mine - 200) <= 1 && longest === 1, `con ${d} unidades más: ${mine} turnos de 700, ${longest} seguidos como máximo`);
    }
    // Un nodo nuevo empieza al final de la cola: no le toca nada más entrar.
    const n3 = newWallet();
    g.call(g.founder, 'stake', { node: n3.address, amount: 1000 * U });
    g.call(g.founder, 'transfer', { to: n2.address, amount: 1 });
    assert.ok(g.k.validators.has(n3.address) && g.k.proposer(0) !== n3.address);
  }
  // Versión urgente: una hora en vez de un día, pero exige el 80 % del stake.
  {
    const g = net({ protocol: 2 });
    const w = newWallet();
    g.call(g.founder, 'transfer', { to: w.address, amount: 2000 * U });
    g.call(w, 'stake', { node: g.node.address, amount: 1500 * U }); // fundador 5.000 (77 %) · w 23 %
    let v = g.call(g.founder, 'propose', { kind: 'protocol', data: { version: 3, height: g.k.height + 25, urgent: true } });
    assert.equal(v.result.status, 'open', 'con el 77 % una urgente no pasa (una normal sí pasaría)');
    v = g.call(w, 'vote', { id: v.result.id, yes: true });
    assert.equal(v.result.status, 'passed');
    assert.ok(g.get('protocol_next').notBefore - g.k.time <= H && g.get('protocol_next').notBefore > g.k.time, 'margen de una hora');
  }
  ok('proponer va por turno rotatorio en proporción al stake, sin sorteo que amañar; una versión urgente necesita el 80 % y da una hora de margen');
}

console.log('\n▸ Ninguna operación de la que depende la red puede bloquearse inflando una lista');
{
  const H = 3_600_000, D = 24 * H;
  // 1) Votar cuesta lo mismo haya 3 votantes o 300: cientos de wallets de un token no pueden vetar una propuesta.
  {
    const { k, founder, node, call, get } = net({ protocol: 2 });
    const big = newWallet();
    call(founder, 'transfer', { to: big.address, amount: 4500 * U });
    call(big, 'stake', { node: node.address, amount: 4000 * U }); // fundador 5.000 (55 %) · big 44 %
    const r = call(founder, 'propose', { kind: 'params', data: { baseFee: 111 } });
    assert.equal(r.result.status, 'open');
    const dust = [];
    const spots = [node.address, newWallet().address, newWallet().address]; // un nodo admite 100 stakers: se reparten en tres
    for (let i = 0; i < 150; i++) { const w = newWallet(); dust.push(w); call(founder, 'transfer', { to: w.address, amount: 3 * U }); assert.equal(call(w, 'stake', { node: spots[i % 3], amount: 1 * U }).ok, true); }
    let gas = [];
    for (const w of dust) { const v = call(w, 'vote', { id: r.result.id, yes: false }); assert.equal(v.ok, true, v.error); gas.push(v.gas); }
    assert.ok(gas.at(-1) <= gas[25] * 1.05 && gas.at(-1) < 4000 && get('prop:' + r.result.id).voters === 151, `pasados los 20 primeros, votar cuesta siempre lo mismo (voto 26: ${gas[25]} · voto 150: ${gas.at(-1)})`);
    assert.ok(JSON.stringify(get('prop:' + r.result.id)).length < 2500, 'la propuesta no crece con los votantes');
    const v = call(big, 'vote', { id: r.result.id, yes: true });
    assert.deepEqual([v.ok, v.result.status, k.params().baseFee], [true, 'passed', 111], 'el voto que decide entra y la propuesta se aplica');
    // Y no se puede votar y retirar después para encoger el total: el voto baja con el stake.
    const q = call(big, 'propose', { kind: 'params', data: { baseFee: 112 } });
    assert.equal(q.result.status, 'open');
    assert.equal(call(big, 'unstake', { node: node.address, amount: 3990 * U }).ok, true);
    // El descuento se apunta aparte (la propuesta no se reescribe) y entra en los totales con el siguiente voto.
    assert.deepEqual([get('prop:' + q.result.id).yes - get('tally:' + q.result.id).yes, get(`vote:${q.result.id}:${big.address}`).power, get('prop:' + q.result.id).status], [10 * U, 10 * U, 'open']);
    const again = call(dust[0], 'vote', { id: q.result.id, yes: true });
    assert.deepEqual([again.result.yes, get('prop:' + q.result.id).yes, get('tally:' + q.result.id)], [11 * U, 11 * U, { yes: 0, no: 0 }], 'recuento con el descuento aplicado');
    assert.equal(get('tally:' + r.result.id), undefined, 'una propuesta cerrada no deja registro de descuentos');
  }
  // Una operación con argumentos anidados sin medida no entra en un bloque (versión 3).
  {
    const { k, founder, node, call } = net({ protocol: 3 });
    let deep = 1;
    for (let i = 0; i < 40; i++) deep = [deep];
    assert.equal(call(founder, 'transfer', { to: node.address, amount: 1, memo: deep }).error, 'not_included');
    let fine = 1;
    for (let i = 0; i < 20; i++) fine = [fine];
    assert.equal(call(founder, 'transfer', { to: node.address, amount: 1, memo: fine }).ok, true);
    const h = k.height;
    let huge = 1;
    for (let i = 0; i < 20_000; i++) huge = [huge];
    assert.equal(call(founder, 'transfer', { to: node.address, amount: 1, memo: huge }).error, 'not_included', 'ni desborda ni entra');
    assert.equal(k.height, h);
  }
  // Multa del 100 % a un nodo con 70 personas con rendimiento pendiente: cabe, y lo rendido se cobra después.
  {
    const D = 86_400_000;
    const { k, founder, node, call, get } = net({ protocol: 3 });
    const safe = newWallet();
    assert.equal(call(founder, 'stake', { node: safe.address, amount: 2000 * U }).ok, true); // la red no se queda sin validadores
    assert.equal(call(founder, 'propose', { kind: 'params', data: { slashPct: 100 } }).result.status, 'passed');
    const crowd = [];
    for (let i = 0; i < 70; i++) { const w = newWallet(); crowd.push(w); call(founder, 'transfer', { to: w.address, amount: 30 * U }); assert.equal(call(w, 'stake', { node: node.address, amount: 20 * U }).ok, true); }
    call(founder, 'transfer', { to: crowd[0].address, amount: 1 }, { after: D });
    const owed = k.stakeView(crowd[3].address).pending[node.address];
    const dv = (b) => { const x = { t: 'precommit', height: 3, round: 0, block: b, from: node.address }; return { ...x, sig: sign(voteBody('test', x), node) }; };
    const rp = call(crowd[1], 'report', { a: dv('a'.repeat(64)), b: dv('b'.repeat(64)) });
    assert.equal(rp.ok, true, 'denuncia con multa total: ' + rp.error);
    assert.deepEqual([get('staked:' + crowd[3].address), k.get('root', 'val:' + node.address), k.stakeView().stakers[node.address]], [0, undefined, {}], 'el stake se pierde entero');
    assert.equal(k.stakeView(crowd[3].address).pending[node.address], owed, 'lo que ya había rendido, no');
    // El nodo penalizado ya no valida: los bloques siguientes los propone y firma el otro.
    let n = 1;
    const via = (method, args) => {
      const tx = signTx('test', { service: 'root', method, args, nonce: ++n }, crowd[3]);
      const { block, exec } = k.build([tx], safe.address, k.time + 1000);
      k.validate(block, { checkTime: false });
      k.commit(block, exec, { round: 0, sigs: [{ from: safe.address, sig: sign(voteBody('test', { t: 'precommit', height: block.height, round: 0, block: block.hash }), safe) }] });
      return exec.receipts[0];
    };
    assert.equal(via('unstake', { node: node.address, amount: 1 }).error, 'not_your_stake');
    assert.equal(via('claim', { node: node.address }).result.claimed, owed);
    assert.deepEqual([k.get('root', `stk:${node.address}:${crowd[3].address}`), via('claim', { node: node.address }).error], [undefined, 'not_your_stake'], 'cobrado, la aportación vacía desaparece');
  }
  // Penalizar a un nodo con mucha gente que firma (todos con rendimiento pendiente): cabe en una operación, no
  // paga a nadie en ese momento y nadie pierde lo que había rendido.
  {
    const D = 86_400_000;
    const { k, founder, node, call, get, last } = net({ protocol: 3 });
    const crowd = [];
    for (let i = 0; i < 80; i++) { const w = newWallet(); crowd.push(w); call(founder, 'transfer', { to: w.address, amount: 30 * U }); assert.equal(call(w, 'stake', { node: node.address, amount: 20 * U }).ok, true); }
    call(founder, 'transfer', { to: crowd[0].address, amount: 1 }, { after: D }); // un día de rendimiento pendiente para los 81
    const pend = (w) => k.stakeView(w.address).pending[node.address] ?? 0;
    const owed = pend(crowd[5]);
    assert.ok(owed > 2000, 'rendimiento pendiente: ' + owed);
    const vote = (b) => { const x = { t: 'precommit', height: 3, round: 0, block: b, from: node.address }; return { ...x, sig: sign(voteBody('test', x), node) }; };
    const rep = call(crowd[1], 'report', { a: vote('a'.repeat(64)), b: vote('b'.repeat(64)) });
    assert.equal(rep.ok, true, 'denunciar con 81 stakers con rendimiento pendiente: ' + rep.error);
    assert.equal(rep.events.filter((e) => e.type === 'move' && e.why === 'reward').length, 0, 'sin un pago por staker');
    assert.deepEqual([get('stakers:' + node.address)[crowd[5].address], pend(crowd[5]) >= owed], [19 * U, true], 'pierde el 5 % del stake, no lo que ya había rendido');
    const got = call(crowd[5], 'claim', { node: node.address }).result.claimed;
    assert.ok(got >= owed && got < owed + 100, `y lo cobra entero después: ${got} de ${owed}`);
  }
  // 2) Denunciar una doble firma funciona aunque el nodo tenga los 100 stakers que admite y la red, 50 nodos.
  {
    const { k, founder, node, call, get } = net({ protocol: 2 });
    const cheat = newWallet();
    call(founder, 'stake', { node: cheat.address, amount: 1500 * U });
    for (let i = 0; i < 99; i++) { const w = newWallet(); call(founder, 'transfer', { to: w.address, amount: 3 * U }); assert.equal(call(w, 'stake', { node: cheat.address, amount: 1 * U }).ok, true); }
    for (let i = 0; i < 48; i++) call(founder, 'stake', { node: newWallet().address, amount: 1 * U });
    assert.deepEqual([Object.keys(get('stakers:' + cheat.address)).length, Object.keys(get('validators')).length], [100, 50]);
    const vote = (b) => { const v = { t: 'precommit', height: 2, round: 0, block: b, from: cheat.address }; return { ...v, sig: sign(voteBody('test', v), cheat) }; };
    const r = call(founder, 'report', { a: vote('a'.repeat(64)), b: vote('b'.repeat(64)) });
    assert.equal(r.ok, true, 'la denuncia no se queda sin cómputo: ' + r.error);
    assert.equal(get('stakers:' + cheat.address)[founder.address], 1425 * U, 'y el tramposo pierde su 5 %');
    assert.ok(r.gas < K.ROOT_GAS_BY_METHOD.report / 4, 'con margen de sobra: ' + r.gas);
    assert.equal(BigInt(get('staked_sq')), [...k.kv].filter(([key]) => key.startsWith('root/staked:')).reduce((sum, [, v]) => sum + BigInt(JSON.parse(v)) ** 2n, 0n), 'la medida de concentración sigue exacta');
  }
  // 3) Liquidar traslados con penalización cabe siempre en una operación, aunque el destino sea un nodo lleno.
  {
    const { k, founder, node, call, get } = net({ protocol: 2 });
    const bad = newWallet(), vic = newWallet();
    call(founder, 'transfer', { to: vic.address, amount: 500 * U });
    call(founder, 'stake', { node: bad.address, amount: 1200 * U });
    for (let i = 0; i < 98; i++) { const w = newWallet(); call(founder, 'transfer', { to: w.address, amount: 3 * U }); call(w, 'stake', { node: node.address, amount: 1 * U }); }
    assert.equal(call(vic, 'stake', { node: bad.address, amount: 400 * U }).ok, true);
    for (let i = 0; i < 4; i++) assert.equal(call(vic, 'restake', { from: bad.address, to: node.address, amount: 100 * U }).ok, true);
    assert.equal(call(vic, 'stake', { node: bad.address, amount: 10 * U }).ok, true);
    assert.equal(call(vic, 'restake', { from: bad.address, to: node.address, amount: 5 * U }).error, 'too_many_moves', 'como mucho 4 traslados en tránsito');
    const vote = (b) => { const v = { t: 'precommit', height: 2, round: 0, block: b, from: bad.address }; return { ...v, sig: sign(voteBody('test', v), bad) }; };
    assert.equal(call(founder, 'report', { a: vote('a'.repeat(64)), b: vote('b'.repeat(64)) }).ok, true);
    const r = call(vic, 'unstake', { node: node.address, amount: 100 * U }, { after: 4 * D });
    assert.equal(r.ok, true, 'su stake no queda congelado: ' + r.error);
    assert.deepEqual([get('moved:' + vic.address), get('stakers:' + node.address)[vic.address]], [undefined, 280 * U], 'los cuatro traslados liquidados de una vez: 400 − 5 % − 100 retirados');
    assert.ok(r.gas < K.ROOT_GAS_BY_METHOD.unstake, 'dentro del límite: ' + r.gas);
  }
  ok('votar, denunciar una doble firma y liquidar traslados funcionan con las listas al máximo: nadie puede bloquearlos inflándolas');
}

console.log('\n▸ Una red anterior pasa sus datos de stake al formato de un registro por aportación');
{
  const D = 86_400_000;
  const { k, founder, node, call, get } = net({ protocol: 2 });
  const a = newWallet(), b = newWallet(), n2 = newWallet(), n3 = newWallet();
  call(founder, 'transfer', { to: a.address, amount: 2000 * U });
  call(founder, 'transfer', { to: b.address, amount: 500 * U });
  call(founder, 'stake', { node: n2.address, amount: 300 * U });
  call(a, 'stake', { node: n2.address, amount: 400 * U });
  call(a, 'stake', { node: node.address, amount: 500 * U });
  { const r = call(b, 'stake', { node: n3.address, amount: 50 * U }); assert.equal(r.ok, true, r.error); }
  const before = { vals: get('validators'), who: [node, n2, n3].map((n) => get('stakers:' + n.address)), total: get('staked_total'), set: [...k.validators] };
  // Se deja el estado como lo guardaba la lógica anterior: una lista de nodos y una lista de stakers por nodo.
  for (const key of [...k.kv.keys()]) if (/^root\/(val:|stk:|stkn:|valn$|valok$|acc:|rewards_pool$)/.test(key)) k.kv.delete(key);
  k.kv.set('root/validators', JSON.stringify(before.vals));
  [node, n2, n3].forEach((n, i) => k.kv.set('root/stakers:' + n.address, JSON.stringify(before.who[i])));
  k.reindex();
  assert.deepEqual([...k.validators], before.set, 'el núcleo sigue leyendo el formato anterior');
  // Mientras rige la versión 2 nada se convierte: el rendimiento se reparte como antes y las operaciones de stake esperan.
  const balA = k.balance(a.address);
  call(founder, 'transfer', { to: b.address, amount: 1 }, { after: D });
  assert.ok(k.balance(a.address) > balA, 'reparto del formato anterior: directo al saldo');
  assert.equal(call(a, 'stake', { node: node.address, amount: 5 * U }).error, 'upgrade_pending');
  assert.equal(call(a, 'unstake', { node: node.address, amount: 5 * U }).error, 'upgrade_pending');
  assert.notEqual(k.get('root', 'validators'), undefined);
  // …pero una doble firma se penaliza igualmente, sobre los datos antiguos: no se puede esperar a la conversión.
  {
    const dv = (b) => { const x = { t: 'precommit', height: 2, round: 0, block: b, from: node.address }; return { ...x, sig: sign(voteBody('test', x), node) }; };
    const rp = call(b, 'report', { a: dv('a'.repeat(64)), b: dv('b'.repeat(64)) });
    assert.equal(rp.ok, true, rp.error);
    const cut = (x) => x - Math.floor((x * 5) / 100);
    assert.deepEqual(k.get('root', 'stakers:' + node.address), Object.fromEntries(Object.entries(before.who[0]).map(([w, x]) => [w, cut(x)])));
    before.who[0] = k.get('root', 'stakers:' + node.address);
    before.vals = k.get('root', 'validators');
    before.total = get('staked_total');
    before.set = [...k.validators];
  }
  // Con la versión 3 en vigor, el mantenimiento convierte los datos; no se pierde ni se crea nada.
  assert.equal(call(founder, 'propose', { kind: 'protocol', data: { version: 3, height: k.height + 25 } }).result.status, 'passed');
  for (let i = 0; i < 30; i++) assert.equal(call(founder, 'transfer', { to: b.address, amount: 1 }, { after: i === 0 ? D : 1000 }).ok, true);
  assert.deepEqual([k.get('root', 'validators'), k.get('root', 'stakers:' + node.address)], [undefined, undefined], 'las listas antiguas desaparecen');
  assert.deepEqual([get('validators'), [node, n2, n3].map((n) => get('stakers:' + n.address)), get('staked_total'), [...k.validators]], [before.vals, before.who, before.total, before.set]);
  assert.deepEqual([get('valn'), get('valok'), get('stkn:' + n2.address), get('stkn:' + node.address)], [3, 1, 2, 2]);
  assert.equal(call(a, 'stake', { node: node.address, amount: 5 * U }).ok, true, 'y el stake vuelve a operar');
  call(founder, 'transfer', { to: b.address, amount: 1 }, { after: D });
  assert.ok(call(a, 'claim', { node: node.address }).result.claimed > 0, 'con el rendimiento por acumulador');
  assert.equal(call(a, 'unstake', { node: n2.address, amount: 400 * U }).ok, true);
  assert.equal(call(founder, 'propose', { kind: 'params', data: { minStake: 200 * U } }).result.status, 'passed');
  assert.deepEqual([get('valok'), k.validators.size], [2, 2], 'al cambiar el mínimo se recuenta cuántos nodos validan');
  ok('las listas antiguas se convierten al activarse la versión 3; hasta entonces el núcleo las lee y el stake espera');
}

console.log('\n▸ Valores del tipo equivocado: ninguna operación los confunde con uno bueno');
{
  const H = 3_600_000, D = 24 * H;
  const { k, founder, node, call, get } = net({ protocol: 2 });
  // Las cuentas, exactas: lo emitido = saldos + bloqueado + stake + colas + ofertas; y el stake cuadra por todos lados.
  const audit = (when) => {
    let sum = 0, stakers = 0; const perStaker = {}, perNode = {};
    for (const [key, raw] of k.kv) {
      const v = JSON.parse(raw);
      if (key.startsWith('root/bal:')) { assert.ok(Number.isSafeInteger(v) && v >= 0, `${when}: saldo inválido en ${key}: ${v}`); sum += v; }
      else if (key.startsWith('root/locks:')) sum += v.bal;
      else if (key.startsWith('root/unbond:')) for (const e of v) sum += e.amount;
      else if (key.startsWith('root/offer:')) sum += v.amount;
      else if (key.startsWith('root/domchk:') && v.open) sum += v.fee;
      else if (key.startsWith('root/prop:') && v.status === 'open') sum += v.deposit ?? 0;
      else if (key === 'root/rewards_pool') sum += v;
      else if (key === 'root/handout') sum += v.pool; // fondo de entregas (versión 4)
      else if (key.startsWith('root/stk:')) { const [, n, w] = key.split(':'); const x = v.a; assert.ok(Number.isSafeInteger(x) && x > 0, `${when}: stake inválido ${x}`); stakers += x; perStaker[w] = (perStaker[w] ?? 0) + x; perNode[n] = (perNode[n] ?? 0) + x; }
    }
    assert.equal(sum + get('staked_total'), k.get('root', 'supply'), `${when}: lo que existe no coincide con lo emitido`);
    assert.equal(stakers, get('staked_total'), `${when}: el stake total no coincide con la suma de aportaciones`);
    assert.deepEqual(get('validators'), perNode, `${when}: el stake de cada nodo no coincide con sus aportaciones`);
    for (const [w, x] of Object.entries(perStaker)) assert.equal(get('staked:' + w), x, `${when}: el stake de una wallet no coincide`);
  };
  const a = newWallet(), b = newWallet(), n2 = newWallet();
  call(founder, 'transfer', { to: a.address, amount: 2500 * U });
  call(founder, 'transfer', { to: b.address, amount: 500 * U });
  call(founder, 'stake', { node: n2.address, amount: 300 * U }); // un nodo pequeño: no llega a validar, pero tiene stake
  call(a, 'stake', { node: n2.address, amount: 600 * U });
  call(a, 'stake', { node: node.address, amount: 500 * U });
  call(a, 'grant', { to: a.address, amount: 300 * U, days: 30 });
  call(a, 'grant', { to: b.address, amount: 200 * U, days: 30 });
  call(a, 'name_rent', { name: 'prueba-tipos', days: 30 });
  call(a, 'domain_rent', { domain: 'tipos.example', days: 30 });
  call(a, 'unstake', { node: n2.address, amount: 10 * U });
  const prop = call(a, 'propose', { kind: 'hide', data: { targets: [{ kind: 'name', id: 'algo' }], category: 'other', reason: 'Motivo suficiente para la prueba.' } }).result.id;
  audit('antes');
  // El caso que se explotó: el mismo nodo como origen y destino, uno de ellos envuelto en una lista.
  for (const [from, to] of [[[n2.address], n2.address], [n2.address, [n2.address]], [[n2.address], [n2.address]], [{ toString: () => n2.address }, n2.address], [n2.address, n2.address]]) {
    const r = call(a, 'restake', { from, to, amount: 200 * U });
    assert.equal(r.error, 'bad_node', 'mover stake de un nodo a sí mismo: ' + JSON.stringify([from, to]));
  }
  assert.equal(get('stakers:' + n2.address)[a.address], 590 * U, 'el stake no se ha duplicado');
  audit('tras intentar duplicar');
  // Y de forma sistemática: cada argumento de cada operación de dinero o stake, cambiado por un valor del tipo
  // equivocado. Pueden rechazarse o no, pero las cuentas no pueden moverse de sitio.
  const ops = [
    [a, 'transfer', { to: b.address, amount: 3 * U }], [a, 'stake', { node: n2.address, amount: 5 * U }], [a, 'unstake', { node: n2.address, amount: 5 * U }],
    [a, 'restake', { from: n2.address, to: node.address, amount: 5 * U }], [a, 'withdraw', {}], [a, 'unlock', {}], [a, 'stake_locked', { node: n2.address, amount: 5 * U }],
    [a, 'grant', { to: b.address, amount: 150 * U, days: 5, stake: true, node: n2.address }], [b, 'grant_accept', { from: a.address }], [b, 'grant_decline', { from: a.address }],
    [a, 'grant_cancel', { to: b.address }], [a, 'vote', { id: prop, yes: true }], [a, 'close', { id: prop }], [a, 'name_rent', { name: 'otro-nombre', days: 3 }],
    [a, 'name_point', { name: 'prueba-tipos', target: null }], [a, 'domain_rent', { domain: 'otro.example', days: 3 }], [a, 'domain_check', { domain: 'tipos.example', wallet: a.address }],
    [node, 'domain_attest', { domain: 'tipos.example', wallet: a.address, ok: true, seen: ['x'] }],
  ];
  call(founder, 'transfer', { to: node.address, amount: 20 * U });
  const twist = (v) => (typeof v === 'string' ? [[v], [v, v], { toString: () => v }, { length: v.length }, 7, true, null]
    : typeof v === 'number' ? [[v], String(v), v + 0.5, -v, { valueOf: () => v }, v * 1e12, null, true]
      : typeof v === 'boolean' ? ['true', 1, [v], {}] : [[v], 'x', 1]);
  let tried = 0;
  for (const [w, method, args] of ops) {
    for (const field of Object.keys(args)) {
      for (const bad of twist(args[field])) {
        let r;
        try { r = call(w, method, { ...args, [field]: bad }); } catch (e) { assert.fail(`${method}.${field} = ${JSON.stringify(bad)} hace fallar el bloque: ${e.message}`); }
        tried += 1;
        audit(`${method}.${field} = ${JSON.stringify(bad)} (${r.ok ? 'aceptada' : r.error})`);
      }
    }
  }
  ok(`${tried} operaciones con un argumento del tipo equivocado (listas, objetos, números donde va texto y al revés): las cuentas siguen exactas`);
}

console.log('\n▸ Cesión con condiciones');
{
  const H = 3_600_000, D = 24 * H;
  const { k, founder, node, call, get } = net({ protocol: 2 });
  const ana = newWallet(), eve = newWallet(), node2 = newWallet();
  call(founder, 'transfer', { to: eve.address, amount: 300 * U });
  const bad = (args) => call(founder, 'grant', { to: ana.address, ...args }).error;
  const ls = (w) => Object.values(get('locks:' + w)?.at ?? {}).reduce((a, b) => a + b, 0); // bloqueado en stake, sumando nodos
  assert.equal(bad({ amount: 200 * U }), 'bad_grant', 'una cesión lleva siempre un plazo');
  assert.equal(bad({ amount: 200 * U, days: 0 }), 'bad_grant');
  assert.equal(bad({ amount: 200 * U, days: 4000 }), 'bad_grant');
  assert.equal(bad({ amount: 200 * U, days: 1.5 }), 'bad_grant');
  assert.equal(bad({ amount: 5 * U, days: 10 }), 'grant_too_small', 'una cesión con condiciones tiene un mínimo');
  assert.equal(bad({ amount: 200 * U, days: 10, stake: true }), 'bad_node', 'si obliga a stake, hay que decir en qué nodo empieza');
  assert.equal(bad({ amount: 200 * U, days: 10, stake: 'sí', node: node.address }), 'bad_grant');
  assert.equal(call(founder, 'grant', { to: 'no-es-wallet', amount: 200 * U, days: 10 }).error, 'bad_recipient');
  // Tres envíos, cada uno con su condición: 100 sin condiciones, 1.000 sin transferir dos años y 2.000 obligados a
  // stake un año, que empiezan en el nodo que elige quien cede.
  const votesBefore = get('staked_total');
  assert.equal(call(founder, 'transfer', { to: ana.address, amount: 100 * U }).ok, true);
  // Una cesión a otra wallet es una oferta: no le impone nada hasta que la acepta.
  const f0 = k.balance(founder.address);
  let r = call(founder, 'grant', { to: ana.address, amount: 1000 * U, days: 730 });
  assert.deepEqual([r.ok, r.result.accepted, get('locks:' + ana.address)], [true, false, undefined], r.error);
  assert.ok(f0 - k.balance(founder.address) >= 1000 * U, 'los tokens salen de quien cede y quedan apartados');
  assert.equal(call(founder, 'grant', { to: ana.address, amount: 300 * U, days: 5 }).error, 'offer_pending', 'una oferta por pareja');
  assert.equal(call(eve, 'grant_accept', { from: founder.address }).error, 'no_offer', 'solo la acepta su destinataria');
  // La puede rechazar ella o retirar quien la hizo: los tokens vuelven enteros.
  assert.equal(call(ana, 'grant_decline', { from: founder.address }).ok, true);
  assert.ok(f0 - k.balance(founder.address) < 1 * U, 'rechazada: vuelve todo (menos comisiones)');
  assert.equal(call(founder, 'grant', { to: ana.address, amount: 1000 * U, days: 730 }).ok, true);
  assert.equal(call(founder, 'grant_cancel', { to: ana.address }).ok, true);
  assert.equal(call(ana, 'grant_accept', { from: founder.address }).error, 'no_offer', 'retirada: ya no se puede aceptar');
  assert.equal(get('offered:' + founder.address + ':' + ana.address), undefined);
  // Aceptada, el plazo empieza a contar desde ese momento.
  assert.equal(call(founder, 'grant', { to: ana.address, amount: 1000 * U, days: 730 }).ok, true);
  r = call(ana, 'grant_accept', { from: founder.address }, { after: 5 * D });
  assert.deepEqual([r.ok, r.result.stake, r.result.until], [true, false, k.time + 730 * D], r.error);
  assert.equal(call(founder, 'grant', { to: ana.address, amount: 2000 * U, days: 365, stake: true, node: node.address }).ok, true);
  assert.equal(get('stakers:' + node.address)[ana.address], undefined, 'nada entra en stake hasta que se acepta');
  r = call(ana, 'grant_accept', { from: founder.address });
  assert.deepEqual([r.ok, r.result.stake], [true, true], r.error);
  assert.equal(call(founder, 'grant_cancel', { to: ana.address }).error, 'no_offer', 'aceptada: quien cedió ya no puede recuperarla');
  assert.ok(k.balance(ana.address) > 99 * U && k.balance(ana.address) <= 100 * U, 'su saldo libre: los 100, menos las comisiones de aceptar');
  assert.deepEqual([get('locks:' + ana.address).bal, ls(ana.address), get('staked:' + ana.address), get('stakers:' + node.address)[ana.address]], [1000 * U, 2000 * U, 2000 * U, 2000 * U]);
  assert.equal(get('staked_total'), votesBefore + 2000 * U, 'el stake obligado cuenta y vota desde el primer día');
  // Lo libre se usa. Lo bloqueado no se puede enviar, ni gastar, ni liberar antes de tiempo.
  assert.equal(call(ana, 'transfer', { to: eve.address, amount: 50 * U }).ok, true);
  assert.equal(call(ana, 'transfer', { to: eve.address, amount: 100 * U }).error, 'insufficient_funds', 'el saldo que puede gastar no incluye lo bloqueado');
  assert.equal(call(ana, 'unlock', {}).error, 'nothing_to_unlock');
  assert.equal(call(eve, 'unlock', {}).error, 'nothing_to_unlock');
  // «Sin transferir» sí puede aportarse como stake, y retirarse; pero antes del plazo vuelve a lo bloqueado.
  assert.equal(call(ana, 'stake_locked', { node: node.address, amount: 2000 * U }).error, 'insufficient_funds');
  assert.equal(call(ana, 'stake_locked', { node: node.address, amount: 600 * U }).ok, true);
  assert.deepEqual([get('locks:' + ana.address).bal, ls(ana.address), get('staked:' + ana.address)], [400 * U, 2600 * U, 2600 * U]);
  assert.equal(call(ana, 'unstake', { node: node.address, amount: 700 * U }).error, 'stake_committed', 'no puede bajar de los 2.000 obligados');
  r = call(ana, 'unstake', { node: node.address, amount: 600 * U });
  assert.equal(r.ok, true, r.error);
  assert.deepEqual([ls(ana.address), get('locks:' + ana.address).unbonding, get('unbond:' + ana.address)[0].locked], [2000 * U, 600 * U, 600 * U]);
  const free0 = k.balance(ana.address);
  assert.equal(call(ana, 'withdraw', {}, { after: 4 * D }).ok, true);
  assert.deepEqual([get('locks:' + ana.address).bal, get('locks:' + ana.address).unbonding], [1000 * U, 0], 'lo retirado del stake antes del plazo vuelve a lo bloqueado');
  assert.ok(k.balance(ana.address) - free0 < 3 * U, 'ni un token bloqueado llega al saldo libre (solo el rendimiento de esos días)');
  const freeBefore = k.balance(ana.address);
  assert.ok(call(ana, 'claim', { node: node.address }).result.claimed > 0 && k.balance(ana.address) > freeBefore - 1 * U, 'el rendimiento se cobra en el saldo libre');
  // El stake obligado puede cambiar de nodo cuando su dueña quiera; lo que no puede es salir del stake.
  call(founder, 'stake', { node: node2.address, amount: 1200 * U });
  r = call(ana, 'restake', { from: node.address, to: node2.address, amount: 500 * U });
  assert.equal(r.ok, true, r.error);
  assert.deepEqual([get('stakers:' + node2.address)[ana.address], ls(ana.address), get('staked:' + ana.address)], [500 * U, 2000 * U, 2000 * U], 'sigue obligado a stake, en otro nodo');
  assert.equal(call(ana, 'unstake', { node: node2.address, amount: 500 * U }, { after: 8 * D }).error, 'stake_committed');
  // Pasado el año, el stake obligado es stake corriente: lo que retire va directo a su saldo.
  const b0 = k.balance(ana.address);
  assert.equal(call(ana, 'unstake', { node: node.address, amount: 1500 * U }, { after: 365 * D }).ok, true);
  assert.equal(call(ana, 'unstake', { node: node2.address, amount: 500 * U }).ok, true);
  assert.equal(call(ana, 'withdraw', {}, { after: 4 * D }).ok, true);
  assert.ok(k.balance(ana.address) - b0 > 1999 * U, 'los 2.000 llegan al saldo, sin paso intermedio');
  assert.deepEqual([get('locks:' + ana.address).bal, ls(ana.address), get('locks:' + ana.address).unbonding], [1000 * U, 0, 0], 'quedan bloqueados solo los 1.000 de la otra cesión');
  assert.equal(call(ana, 'unlock', {}).error, 'nothing_to_unlock');
  // Pasados dos años vence la cesión «sin transferir»: se liberan sus 1.000 y el registro desaparece.
  r = call(ana, 'unlock', {}, { after: 365 * D });
  assert.deepEqual([r.ok, r.result.unlocked, get('locks:' + ana.address)], [true, 1000 * U, undefined], r.error);
  assert.equal(call(ana, 'transfer', { to: eve.address, amount: 2900 * U }).ok, true, 'ahora sí son suyos sin condiciones');
  // Nadie puede recuperar lo cedido ni tocar los plazos de otro; y cederse a uno mismo sirve para blindar tokens.
  assert.equal(call(founder, 'grant', { to: founder.address, amount: 500 * U, days: 30 }).ok, true);
  assert.equal(call(founder, 'unlock', {}).error, 'nothing_to_unlock', 'ni quien lo bloqueó puede adelantarlo');
  assert.equal(get('locks:' + founder.address).grants[0].from, founder.address);
  // La obligación de stake no se puede saltar combinando cesiones: liberar una que venció no «desbloquea» el stake
  // que otra aún obliga a mantener. (Hallado en una auditoría: `unlock` lo permitía.)
  {
    const g = net({ protocol: 2 });
    const z = newWallet();
    g.call(g.founder, 'transfer', { to: z.address, amount: 3000 * U });
    assert.equal(g.call(z, 'grant', { to: z.address, amount: 1000 * U, days: 365, stake: true, node: g.node.address }).ok, true);
    assert.equal(g.call(z, 'grant', { to: z.address, amount: 1000 * U, days: 1 }).ok, true);
    assert.equal(g.call(z, 'stake_locked', { node: g.node.address, amount: 1000 * U }).ok, true);
    assert.equal(g.call(z, 'unstake', { node: g.node.address, amount: 1000 * U }).ok, true);
    assert.equal(g.call(z, 'unlock', {}, { after: 2 * D }).error, 'nothing_to_unlock', 'lo de un día está en la cola de retirada; lo obligado sigue obligado');
    assert.equal(g.call(z, 'unstake', { node: g.node.address, amount: 1000 * U }).error, 'stake_committed', 'los 1.000 obligados a un año no salen');
    assert.equal(Object.values(g.get('locks:' + z.address).at)[0], 1000 * U);
  }
  // Lo bloqueado en stake se lleva nodo a nodo: una penalización en un nodo no congela el stake libre de otro.
  // (Hallado en una auditoría: cediéndole stake obligado en un nodo propio y penalizándolo, se congelaba el ajeno.)
  {
    const g = net({ protocol: 2 });
    const vic = newWallet(), evil = newWallet();
    g.call(g.founder, 'transfer', { to: vic.address, amount: 2500 * U });
    g.call(g.founder, 'transfer', { to: evil.address, amount: 2500 * U });
    assert.equal(g.call(vic, 'stake', { node: g.node.address, amount: 1000 * U }).ok, true); // su stake libre, en un nodo honrado
    assert.equal(g.call(evil, 'grant', { to: vic.address, amount: 1000 * U, days: 3650, stake: true, node: evil.address }).ok, true);
    assert.equal(g.get('locks:' + vic.address), undefined, 'sin su aceptación, a la víctima no le pasa nada');
    assert.equal(g.call(vic, 'unstake', { node: g.node.address, amount: 1000 * U }).ok, true, 'su stake libre sigue siendo libre');
    // Y aunque la aceptara: lo que le penalicen en el nodo ajeno no toca lo que tiene en otro.
    assert.equal(g.call(vic, 'stake', { node: g.node.address, amount: 1000 * U }).ok, true);
    assert.equal(g.call(vic, 'grant_accept', { from: evil.address }).ok, true);
    const ev = (round) => { const v = (b) => { const x = { t: 'precommit', height: 2, round, block: b, from: evil.address }; return { ...x, sig: sign(voteBody('test', x), evil) }; }; return { a: v('a'.repeat(64)), b: v('b'.repeat(64)) }; };
    for (let i = 0; i < 12; i++) assert.equal(g.call(g.founder, 'report', ev(i)).ok, true);
    assert.ok(g.get('stakers:' + evil.address)[vic.address] < 560 * U, 'el stake cedido en el nodo tramposo se ha ido reduciendo');
    assert.equal(g.call(vic, 'unstake', { node: g.node.address, amount: 1000 * U }).ok, true, 'su stake libre en el nodo honrado sale entero');
  }
  // Las cuentas cuadran: lo que hay en saldos + stake + bloqueado + en espera = lo emitido menos lo destruido.
  let sum = 0;
  for (const [key, raw] of k.kv) if (key.startsWith('root/bal:')) sum += JSON.parse(raw);
  for (const [key, raw] of k.kv) if (key.startsWith('root/locks:')) sum += JSON.parse(raw).bal;
  for (const [key, raw] of k.kv) if (key.startsWith('root/unbond:')) for (const e of JSON.parse(raw)) sum += e.amount;
  sum += k.get('root', 'rewards_pool') ?? 0; // rendimiento emitido y aún no cobrado
  for (const [key, raw] of k.kv) if (key.startsWith('root/offer:')) sum += JSON.parse(raw).amount;
  sum += get('staked_total');
  assert.equal(sum, k.get('root', 'supply'), 'suma de todo = suministro');
  ok('cesión con una condición, que quien recibe acepta: sin transferir, u obligado a stake (movible entre nodos); sin vigilancia ni revocación; las cuentas cuadran');
}

console.log('\n▸ Una operación no puede acaparar la CPU de los validadores');
// El zip adjunto a una operación: solo en las operaciones que lo usan, tiene que ser el que se firma, lo paga quien
// lo envía salga bien o mal, y solo se conserva en memoria si su operación sale bien (versión 3).
{
  const { k, founder, node, call, get, last } = net({ protocol: 3 });
  const poor = newWallet(), rich = newWallet();
  call(founder, 'transfer', { to: poor.address, amount: 0.1 * U });
  call(founder, 'transfer', { to: rich.address, amount: 500 * U });
  const zip = Buffer.from(zipSync({ 'logic.js': strToU8('export function hi() { return 1; }\n// ' + 'x'.repeat(300_000)), 'index.html': strToU8('<!doctype html>x') }, { level: 0 }));
  const blob = zip.toString('base64');
  const args = { codeHash: sha256(zip), size: zip.length };
  const cost = Math.ceil(zip.length / 1024) * k.params().storagePerKb;
  const tryBuild = (w, nonce, tx) => k.build([signTx('test', { ...tx, nonce }, w)], node.address, k.time + 1000).exec;
  // 1) Adjunto en una operación que no lo usa: no entra en un bloque.
  let e = tryBuild(rich, 1, { service: 'root', method: 'transfer', args: { to: node.address, amount: 1 }, blob });
  assert.deepEqual([e.receipts.length, e.rejected.length], [0, 1], 'una transferencia con un zip pegado');
  // 2) Adjunto que no es el firmado (otro contenido, mismo tamaño declarado): tampoco.
  const other = Buffer.from(zip); other[other.length - 1] ^= 1;
  e = tryBuild(rich, 1, { service: 'root', method: 'deploy', args, blob: other.toString('base64') });
  assert.deepEqual([e.receipts.length, e.rejected.length], [0, 1], 'zip cambiado por un tercero');
  // 2b) El mismo zip con relleno que la lectura de base64 ignora (espacios, saltos, basura tras el «=»): los bytes
  //     que se leen son los firmados, pero lo que se guardaría en el libro no. Tampoco entra.
  for (const padded of [blob + ' '.repeat(50_000), blob.replace(/(.{64})/g, '$1\n'), blob + '='.repeat(4) + 'A'.repeat(50_000), ' ' + blob]) {
    assert.equal(Buffer.from(padded, 'base64').equals(zip) || padded.startsWith(' '), true);
    e = tryBuild(rich, 1, { service: 'root', method: 'deploy', args, blob: padded });
    assert.deepEqual([e.receipts.length, e.rejected.length], [0, 1], 'adjunto con relleno: ' + padded.length + ' caracteres para ' + zip.length + ' bytes');
    assert.equal(k.blobProblem({ service: 'root', method: 'deploy', args, blob: padded }), 'blob_mismatch');
  }
  // 3) Quien no puede pagar el alojamiento no mete el zip en el libro, aunque pueda pagar la comisión.
  assert.ok(k.balance(poor.address) > k.maxFee(undefined, 'root', 'deploy') && k.balance(poor.address) < cost);
  e = tryBuild(poor, 1, { service: 'root', method: 'deploy', args, blob });
  assert.deepEqual([e.receipts.length, e.rejected.length], [0, 1], 'sin saldo para el alojamiento');
  e = tryBuild(poor, 1, { service: 'root', method: 'propose', args: { kind: 'upgrade', data: args }, blob });
  assert.deepEqual([e.receipts.length, e.rejected.length], [0, 1], 'propuesta de root nuevo sin saldo para alojarla');
  // 4) Una operación con zip que FALLA lo paga igual, y su zip no se queda en memoria.
  const before = k.balance(rich.address);
  const failed = call(rich, 'propose', { kind: 'upgrade', data: args }, { blob }); // no tiene stake
  assert.deepEqual([failed.ok, failed.error, failed.fee >= cost, before - k.balance(rich.address) === failed.fee, k.blobs.has(args.codeHash)], [false, 'not_staker', true, true, false], 'falla, paga el alojamiento y no deja el zip en memoria');
  // 5) Publicar bien cuesta lo de siempre (el alojamiento lo cobran las reglas, una vez) y el zip queda disponible.
  const b2 = k.balance(rich.address);
  const okd = call(rich, 'deploy', args, { blob });
  assert.deepEqual([okd.ok, okd.result.cost, b2 - k.balance(rich.address), k.blobs.has(args.codeHash)], [true, cost, cost + okd.fee, true]);
  assert.ok(okd.fee < cost / 10, 'sin cobrar el alojamiento dos veces');
  // 6) Y al volver a cargar el libro, igual: lo que falló no se conserva.
  ok('un zip adjunto solo entra donde corresponde, es el que se firmó, se paga siempre y solo se conserva si su operación sale bien');
}

// Borrar una app con saldo: su saldo pasa a quien la publicó, y sale de la app (antes se abonaba sin restarse).
{
  const { k, founder, node, call, get } = net({ protocol: 3 });
  const zip = Buffer.from(zipSync({ 'logic.js': strToU8('export function tip() { return ctx.value; }'), 'index.html': strToU8('<!doctype html>x') }));
  const svc = call(founder, 'deploy', { codeHash: sha256(zip), size: zip.length }, { blob: zip.toString('base64') }).result.service;
  assert.equal(call(founder, 'tip', {}, { service: svc, value: 7 * U }).ok, true);
  assert.equal(k.balance(svc), 7 * U);
  const sum = () => { let t = 0; for (const [key, raw] of k.kv) if (key.startsWith('root/bal:')) t += JSON.parse(raw); return t; };
  const [total, owner] = [sum(), k.balance(founder.address)];
  const r = call(founder, 'propose', { kind: 'erase', data: { targets: [{ kind: 'service', id: svc }], category: 'illegal', reason: 'Motivo desarrollado para que la petición de borrado sea válida: se describe con detalle qué contenido es, por qué debe eliminarse de todos los nodos y qué norma lo exige. '.repeat(2) } });
  assert.equal(r.result?.status, 'passed', r.error + ' ' + JSON.stringify(r.detail ?? ''));
  assert.deepEqual([k.balance(svc), k.balance(founder.address) - owner + r.fee, sum() + r.burned], [0, 7 * U, total], 'el saldo cambia de sitio; no aparece de la nada');
  ok('al borrar una app, su saldo vuelve a quien la publicó sin duplicarse');
}

// Un voto en una propuesta cuyo plazo ya pasó no ocupa hueco, aunque nadie la haya cerrado.
{
  const { k, founder, call, get } = net({ protocol: 3 });
  const small = newWallet();
  call(founder, 'transfer', { to: small.address, amount: 50 * U });
  call(small, 'stake', { node: k.validators.keys().next().value, amount: 10 * U });
  const ids = [];
  for (let i = 0; i < 8; i++) { const r = call(founder, 'transfer', { to: small.address, amount: 1 }); assert.equal(r.ok, true); }
  const big = newWallet();
  call(founder, 'transfer', { to: big.address, amount: 3000 * U });
  call(big, 'stake', { node: k.validators.keys().next().value, amount: 2500 * U }); // puede proponer, no decide solo
  const big2 = newWallet();
  call(founder, 'transfer', { to: big2.address, amount: 3000 * U });
  call(big2, 'stake', { node: k.validators.keys().next().value, amount: 2500 * U });
  for (let i = 0; i < 9; i++) { const r = call(i < 8 ? big : big2, 'propose', { kind: 'hide', data: { targets: [{ kind: 'name', id: 'nombre-' + i }], category: 'other', reason: 'Motivo suficiente para la prueba.' } }); assert.equal(r.result?.status, 'open', r.error); ids.push(r.result.id); }
  for (const id of ids.slice(0, 8)) assert.equal(call(small, 'vote', { id, yes: false }).ok, true);
  assert.equal(call(small, 'vote', { id: ids[8], yes: false }).error, 'too_many_votes', 'ocho abiertas: tope');
  assert.equal(call(small, 'vote', { id: ids[8], yes: false }, { after: 40 * 86_400_000 }).error !== 'too_many_votes', true, 'caducadas (sin cerrar): ya no cuentan');
  ok('las propuestas caducadas no bloquean el voto de quien votó en ellas');
}

// Una operación con un campo que no es suyo (no va firmado): desde la versión 3 no es válida; antes se tolera, pero
// por anidado que venga no puede hacer fallar al núcleo.
{
  let junk = 1;
  for (let i = 0; i < 10_000; i++) junk = [junk]; // 20 KB: cabe en el tamaño máximo de una operación
  for (const protocol of [2, 3]) {
    const { k, founder, node } = net({ protocol });
    const tx = { ...signTx('test', { service: 'root', method: 'transfer', args: { to: node.address, amount: 1 }, nonce: 1 }, founder), junk };
    const { block, exec } = k.build([tx], node.address, k.time + 1000);
    assert.deepEqual([exec.receipts.length, exec.rejected.length], protocol >= 3 ? [0, 1] : [1, 0], 'versión ' + protocol);
    k.validate(block, { checkTime: false });
  }
  // Una operación que llega marcada como «borrada» (campo que no va firmado) no entra en un bloque en ninguna
  // versión: el bloque que la llevase solo podría comprobarse con un acta que una propuesta no trae.
  for (const protocol of [undefined, 2, 3]) {
    const { k, founder, node } = net({ protocol });
    for (const extra of [{ erased: true }, { hash: 'ab'.repeat(32) }, { blobHash: 'ab'.repeat(32) }]) {
      const tx = { ...signTx('test', { service: 'root', method: 'transfer', args: { to: node.address, amount: 1 }, nonce: 1 }, founder), ...extra };
      const { block, exec } = k.build([tx], node.address, k.time + 1000);
      assert.deepEqual([exec.receipts.length, exec.rejected.length, block.txs.length], [0, 1, 0], JSON.stringify(extra));
      k.validate(block, { checkTime: false });
    }
  }
  ok('un campo desconocido en una operación ni entra en un bloque (versión 3) ni hace fallar al núcleo');
}

// El contador de cómputo cuenta instrucciones, y una sola instrucción puede hacer mucho trabajo dentro del motor.
// Versión 3: las búsquedas en texto se cobran por su tamaño y las apps tienen menos memoria. Y en cualquier versión,
// como defensa de cada nodo: una operación que tarda demasiado no entra en el bloque que propone, ni vota la
// propuesta de otro que la lleve; al aplicar un bloque ya decidido no hay reloj, para que todos calculen lo mismo.
{
  const { k, founder, node, call } = net({ protocol: 3 });
  const src = `export function search({ n }) { const s = 'a'.repeat(n); const t = 'a'.repeat(n >> 1) + 'b'; return s.indexOf(t); }
export function text() { const s = 'uno,dos,tres'.repeat(50); return [s.split(',').length, s.includes('tres'), s.replace('uno', 'x').length, s.indexOf('dos'), 'ab'.startsWith('a')]; }
export function fill({ n }) { const a = new Uint8Array(n); let x = 0; for (;;) { a.fill(x++ & 255); } }
export function mem() { return 'a'.repeat(3_000_000).length; }
export function render({ n, k }) { let s = ''; for (let i = 0; i < k; i++) s = 'ab'.repeat(n); return s.length; }
export function relook({ n }) { const s = 'a'.repeat(n); let x = 0; for (;;) x += s.search(/a*a*b/); }`;
  const zip = Buffer.from(zipSync({ 'logic.js': strToU8(src), 'index.html': strToU8('<!doctype html>x') }));
  const svc = call(founder, 'deploy', { codeHash: sha256(zip), size: zip.length }, { blob: zip.toString('base64') }).result.service;
  const usual = call(founder, 'text', {}, { service: svc });
  assert.deepEqual([usual.result, usual.gas < 600], [[101, true, 598, 4, true], true], 'el uso normal de texto apenas cuesta: ' + usual.gas);
  let t0 = performance.now();
  const q = call(founder, 'search', { n: 400_000 }, { service: svc });
  assert.deepEqual([q.error, performance.now() - t0 < 500], ['out_of_gas', true], 'una búsqueda cuadrática se cobra antes de hacerla');
  assert.equal(call(founder, 'mem', {}, { service: svc }).ok, false, 'memoria de app acotada');
  // Al proponer: la operación lenta no entra, y la app queda apartada un rato en este nodo.
  t0 = performance.now();
  assert.equal(call(founder, 'fill', { n: 500_000 }, { service: svc }).error, 'not_included');
  assert.ok(performance.now() - t0 < 2000 && k.slowApps.get(svc) > Date.now(), 'cortada en ' + Math.round(performance.now() - t0) + ' ms');
  assert.equal(call(founder, 'text', {}, { service: svc }).error, 'not_included', 'apartada');
  assert.equal(call(founder, 'transfer', { to: node.address, amount: 1 }).ok, true, 'lo demás sigue');
  k.slowApps.clear();
  // La operación lenta que no entra no deja NADA en el bloque. Antes dejaba anotados su número de operación y la
  // comisión apartada: el bloque propuesto llevaba un resultado que nadie obtenía al validarlo (ni quien lo proponía),
  // y esa ronda se perdía (lo encontró test/acta.js, con la máquina cargada).
  {
    const n0 = JSON.parse(k.kv.get('k/nonce:' + founder.address));
    const slow = signTx('test', { service: svc, method: 'fill', args: { n: 500_000 }, nonce: n0 + 1 }, founder);
    const after = signTx('test', { service: 'root', method: 'transfer', args: { to: node.address, amount: 1 }, nonce: n0 + 2 }, founder);
    const b = k.build([slow, after], node.address, k.time + 1000);
    assert.deepEqual([b.exec.receipts.length, b.exec.rejected.length], [0, 2], 'ni la lenta ni la que venía detrás con el número siguiente');
    assert.deepEqual(b.exec.fx.writes.filter(([key]) => key === 'k/nonce:' + founder.address || key === 'root/bal:' + founder.address), [], 'ni su número de operación ni su saldo se han tocado');
    assert.equal(k.validate(b.block, { checkTime: false }).results, b.exec.results, 'el bloque propuesto valida');
    k.slowApps.clear();
  }
  // Un proponente que la incluye de todos modos: quien vota su propuesta la rechaza a tiempo; ya decidido el
  // bloque, se aplica sin reloj y con el mismo resultado para todos.
  const { K: KK } = await import('../src/params.js');
  const saved = KK.SLOW_TX_MS;
  KK.SLOW_TX_MS = 60_000;
  const tx = signTx('test', { service: svc, method: 'fill', args: { n: 500_000 }, nonce: 6 }, founder);
  const { block, exec } = k.build([tx], node.address, k.time + 1000);
  KK.SLOW_TX_MS = saved;
  assert.deepEqual([exec.receipts.length, exec.receipts[0]?.error], [1, 'out_of_gas']);
  t0 = performance.now();
  assert.throws(() => k.validate(block, { checkTime: false, budgetMs: 100 }), /demasiado lenta/);
  assert.ok(performance.now() - t0 < 1000);
  assert.equal(k.validate(block, { checkTime: false }).results, exec.results, 'sin reloj: mismo resultado');
  // Lo que el contador de cómputo no ve: un bucle corto de funciones del motor (casi sin instrucciones, 250 de
  // cómputo) que trabaja segundos. Solo lo corta parar el motor desde fuera; y lo corta al margen, no «algo después».
  for (const [method, args] of [['render', { n: 250_000, k: 100_000 }], ['relook', { n: 400_000 }]]) {
    k.slowApps.clear();
    const slowTx = signTx('test', { service: svc, method, args, nonce: 6 }, founder);
    t0 = performance.now();
    const b = k.build([slowTx], node.address, k.time + 1000);
    const ms = performance.now() - t0;
    // (o se queda sin cómputo enseguida, o se corta por tiempo: lo que no puede es salir bien ni tardar)
    assert.deepEqual([b.exec.receipts.length + b.exec.rejected.length, b.exec.receipts[0]?.ok ?? false, ms < KK.SLOW_TX_MS + 400], [1, false, true], `${method}: ${Math.round(ms)} ms`);
    if (method === 'render') assert.equal(b.exec.rejected.length, 1, 'cortada por tiempo');
  }
  k.slowApps.clear();
  // Y un bloque propio no dedica más que un tiempo fijo a las apps: lo que no cabe espera al siguiente, sin perderse.
  // Se calibra en esta máquina una operación que tarde unos 15 ms (muy por debajo del margen por operación, para
  // que un momento de carga de la máquina no la haga pasar por lenta).
  let kk = 50;
  for (;; kk *= 2) {
    const one = signTx('test', { service: svc, method: 'render', args: { n: 100_000, k: kk }, nonce: 6 }, founder);
    t0 = performance.now();
    const b = k.build([one], node.address, k.time + 1000);
    if (performance.now() - t0 > 10 || b.exec.rejected.length) break;
  }
  k.slowApps.clear();
  const many = Array.from({ length: 80 }, (_, i) => signTx('test', { service: svc, method: 'render', args: { n: 100_000, k: kk }, nonce: 6 + i }, founder));
  t0 = performance.now();
  const full = k.build(many, node.address, k.time + 1000);
  const took = performance.now() - t0;
  assert.ok(full.exec.receipts.length >= 1 && full.exec.receipts.length < 80 && full.exec.rejected.length <= 1, `entran ${full.exec.receipts.length} de 80, rechazadas ${full.exec.rejected.length}`);
  assert.ok(took < KK.SLOW_BLOCK_MS + KK.SLOW_TX_MS + 500, `bloque construido en ${Math.round(took)} ms`);
  t0 = performance.now();
  k.validate(full.block, { checkTime: false, budgetMs: KK.SLOW_VOTE_MS, blockBudgetMs: KK.SLOW_VOTE_BLOCK_MS });
  assert.ok(performance.now() - t0 < KK.SLOW_VOTE_BLOCK_MS, 'y quien lo vota lo comprueba dentro de su margen');
  // Las operaciones de detrás no esperan a las que no caben: un envío puesto al final de la cola entra igual.
  const sender = newWallet();
  call(founder, 'transfer', { to: sender.address, amount: 5 * U });
  const mixed = [...Array.from({ length: 30 }, (_, i) => signTx('test', { service: svc, method: 'render', args: { n: 100_000, k: kk }, nonce: 7 + i }, founder)),
    signTx('test', { service: 'root', method: 'transfer', args: { to: node.address, amount: 1 }, nonce: 1 }, sender)];
  const mb = k.build(mixed, node.address, k.time + 1000);
  assert.ok(mb.exec.receipts.length < 31 && mb.exec.included.some((x) => x.from === sender.address), 'el envío del final entra en el mismo bloque');
  ok('búsquedas en texto cobradas por tamaño y memoria acotada (versión 3); una operación lenta no entra en el bloque propio ni se vota la ajena');
}

// El entorno en que corren las apps es uno solo (proponer, votar, aplicar) y cada operación estrena motor: el
// resultado no depende de la máquina ni de lo que se ejecutó antes, y la memoria se mide de verdad.
{
  const src = `export function paren({ n }) { try { return eval('('.repeat(n) + '1' + ')'.repeat(n)); } catch (e) { return 'catch:' + e.message; } }
export function rec({ n }) { const f = (i) => (i ? 1 + f(i - 1) : 0); try { return f(n); } catch (e) { return 'catch:' + e.message; } }
export function nest({ n }) { let v = 1; for (let i = 0; i < n; i++) v = [v]; try { return JSON.stringify(v).length; } catch (e) { return 'catch:' + e.message; } }
export function hog({ n }) { const a = []; for (let i = 0; i < n; i++) a.push(new Uint8Array(900000)); return a.length; }
export function fine() { return 'ok'; }`;
  const zip = Buffer.from(zipSync({ 'logic.js': strToU8(src), 'index.html': strToU8('<!doctype html>x') }));
  const seen = {};
  for (const protocol of [2, 3]) {
    const { k, founder, node, call } = net({ protocol });
    const svc = call(founder, 'deploy', { codeHash: sha256(zip), size: zip.length }, { blob: zip.toString('base64') }).result.service;
    // Anidamiento y recursión en el borde: dos veces cada una (motor «frío» y «caliente»), y al proponer y al
    // comprobar el bloque (call hace las dos cosas y compara). Lo que salta es el límite del motor, que es exacto.
    for (const [method, n] of [['paren', 500], ['paren', 3000], ['paren', 6000], ['rec', 1000], ['rec', 5000], ['nest', 1500]]) {
      const first = call(founder, method, { n }, { service: svc });
      const again = call(founder, method, { n }, { service: svc });
      assert.equal(first.ok, true, `${method}(${n}): ${first.error}`);
      assert.deepEqual([again.result, again.gas], [first.result, first.gas], `${method}(${n}) no da siempre lo mismo`);
      assert.ok(!String(first.result).includes('Maximum call stack'), `${method}(${n}): ha saltado el límite de la máquina, no el del motor`);
      seen[`${method}(${n})`] ??= first.result;
      assert.equal(first.result, seen[`${method}(${n})`]);
    }
    assert.equal(call(founder, 'fine', {}, { service: svc }).result, 'ok', 'y lo anterior no deja dañado el motor para la siguiente');
    // Memoria: muchas reservas que por separado pasan el límite del motor.
    const hog = call(founder, 'hog', { n: 300 }, { service: svc });
    if (protocol >= 3) assert.deepEqual([hog.ok, hog.error], [false, 'out_of_memory'], 'versión 3: falla, igual para todos');
    else assert.equal(hog.error, 'not_included', 'antes de la 3: este nodo no la propone');
    assert.equal(call(founder, 'hog', { n: 3 }, { service: svc }).error === 'not_included', protocol < 3 ? true : false);
    k.slowApps.clear();
    assert.equal(call(founder, 'fine', {}, { service: svc }).result, 'ok');
  }
  ok('las apps dan el mismo resultado al proponer, votar y aplicar; cada operación estrena motor; la memoria total se mide');
}

// Ni el reloj ni la zona horaria de la máquina llegan a una app: «ahora» es la hora del bloque y la zona es UTC,
// se pregunte como se pregunte. Y el código de error de un recibo tiene medida, como todo lo demás.
{
  const src = `export function clock() {
  const Real = Object.getPrototypeOf(Date), d = new Date(), r = new Real();
  return { now: Date.now(), real: Real.now(), fresh: r.getTime(), off: d.getTimezoneOffset(), offReal: r.getTimezoneOffset(), h: d.getHours(), hu: d.getUTCHours(),
    text: String(d), loc: d.toLocaleString(), built: new Date(2030, 0, 2, 3, 4, 5).getTime(), parsed: new Date('2030-01-02T03:04:05').getTime(), n: (1234567.5).toLocaleString(), cmp: 'a'.localeCompare('B') };
}
export function longcode({ n }) { throw new Error('x'.repeat(n)); }`;
  const zip = Buffer.from(zipSync({ 'logic.js': strToU8(src), 'index.html': strToU8('<!doctype html>x') }));
  const out = [];
  for (const tz of ['Asia/Tokyo', 'America/Los_Angeles']) {
    process.env.TZ = tz;
    const { k, founder, call, last } = net({ protocol: 3 });
    const svc = call(founder, 'deploy', { codeHash: sha256(zip), size: zip.length }, { blob: zip.toString('base64') }).result.service;
    const r = call(founder, 'clock', {}, { service: svc });
    assert.equal(r.ok, true, r.error);
    assert.deepEqual([r.result.now, r.result.real, r.result.fresh, r.result.off, r.result.offReal, r.result.h], [k.time, k.time, k.time, 0, 0, r.result.hu], 'la hora es la del bloque y la zona, UTC: ' + JSON.stringify(r.result));
    assert.deepEqual([r.result.built, r.result.parsed], [Date.UTC(2030, 0, 2, 3, 4, 5), Date.UTC(2030, 0, 2, 3, 4, 5)]);
    out.push(JSON.stringify(r.result));
    const e = call(founder, 'longcode', { n: 200_000 }, { service: svc });
    assert.ok(e.ok === false && e.error.length <= 300 && JSON.stringify(last().fx).length < 5000, 'código de error recortado: ' + e.error.length);
  }
  delete process.env.TZ;
  assert.equal(out[0], out[1], 'mismo resultado con la máquina en Tokio y en Los Ángeles');
  ok('una app no ve ni el reloj ni la zona horaria de la máquina; el código de error de un recibo tiene medida');
}

// Denunciar una doble firma no puede depender de que quien denuncia tenga saldo (versión 3).
{
  const { k, founder, node, call, get } = net({ protocol: 3 });
  const safe = newWallet(), poor = newWallet();
  call(founder, 'stake', { node: safe.address, amount: 2000 * U });
  const dv = (round, b) => { const x = { t: 'precommit', height: 2, round, block: b, from: node.address }; return { ...x, sig: sign(voteBody('test', x), node) }; };
  const proof = (round) => ({ a: dv(round, 'a'.repeat(64)), b: dv(round, 'b'.repeat(64)) });
  assert.equal(k.balance(poor.address), 0);
  const before = get('validators')[node.address];
  const r = call(poor, 'report', proof(0));
  assert.deepEqual([r.ok, r.fee, get('validators')[node.address] < before, k.balance(poor.address) > 0], [true, 0, true, true], 'sin saldo, la denuncia entra, no paga y cobra su parte: ' + r.error);
  const again = signTx('test', { service: 'root', method: 'report', args: proof(0), nonce: 2 }, newWallet());
  assert.equal(k.build([again], node.address, k.time + 1000).exec.rejected.length, 1, 'la misma prueba otra vez ya no es gratis: sin saldo no entra');
  const junk = signTx('test', { service: 'root', method: 'report', args: { a: dv(1, 'a'.repeat(64)), b: dv(1, 'a'.repeat(64)) }, nonce: 1 }, newWallet());
  assert.equal(k.build([junk], node.address, k.time + 1000).exec.rejected.length, 1, 'ni una prueba que no lo es');
  // Una «prueba» firmada por una wallet que no es validador es una firma válida, pero no es gratis.
  const ghost = newWallet();
  const gv = (b) => { const x = { t: 'precommit', height: 2, round: 0, block: b, from: ghost.address }; return { ...x, sig: sign(voteBody('test', x), ghost) }; };
  const fake = signTx('test', { service: 'root', method: 'report', args: { a: gv('a'.repeat(64)), b: gv('b'.repeat(64)) }, nonce: 1 }, newWallet());
  assert.equal(k.build([fake], safe.address, k.time + 1000).exec.rejected.length, 1, 'denuncia contra quien no valida: sin saldo no entra');
  assert.equal(k.freeReport(fake), false);
  ok('una doble firma se puede denunciar sin saldo: la denuncia válida y nueva no paga comisión');
}

// A quién le toca proponer depende solo de lo que va dentro de los bloques (versión 3): dos nodos que ven decidirse
// el mismo bloque con firmas de rondas distintas siguen de acuerdo.
{
  for (const protocol of [2, 3]) {
    const a = net({ protocol }), who = [];
    const other = newWallet();
    a.call(a.founder, 'stake', { node: other.address, amount: 3000 * U });
    for (const round of [0, 3]) {
      const k2 = a.k.fork();
      const tx = signTx('test', { service: 'root', method: 'transfer', args: { to: other.address, amount: 1 }, nonce: 2 }, a.founder);
      const { block, exec } = k2.build([tx], k2.proposer(0), k2.time + 1000);
      k2.commit(block, exec, { round, sigs: [] });
      who.push([k2.proposer(0), k2.proposer(1), k2.proposer(2)].join());
    }
    if (protocol >= 3) assert.equal(who[0], who[1], 'mismas previsiones de turno con firmas de ronda 0 y de ronda 3');
  }
  ok('el turno de proponer no depende de con qué firmas vio cada nodo decidirse el bloque (versión 3)');
}

// Lo que una app deja en el recibo de una operación (resultado, o detalle del error) tiene medida de tamaño y de
// forma. Un detalle de error con miles de niveles pasaba la validación y tumbaba a todos los nodos al guardar el bloque.
{
  for (const protocol of [undefined, 2, 3]) {
    const { k, founder, call, last } = net({ protocol });
    const src = `export function deepFail({ n }) { throw new Error('x ' + '{"a":'.repeat(n) + '1' + '}'.repeat(n)); }
export function bigFail({ n }) { throw new Error('x {"a":"' + 'A'.repeat(n) + '"}'); }
export function deepOk({ n }) { let v = 1; for (let i = 0; i < n; i++) v = [v]; return v; }
export function bigOk({ n }) { return 'A'.repeat(n); }
export function fine() { throw new Error('motivo {"dato":[1,{"a":2}]}'); }`;
    const zip = Buffer.from(zipSync({ 'logic.js': strToU8(src), 'index.html': strToU8('<!doctype html>x') }));
    const svc = call(founder, 'deploy', { codeHash: sha256(zip), size: zip.length }, { blob: zip.toString('base64') }).result.service;
    assert.deepEqual(call(founder, 'fine', {}, { service: svc }).detail, { dato: [1, { a: 2 }] }, 'un detalle normal llega tal cual');
    for (const [method, n] of [['deepFail', 20_000], ['deepFail', 40], ['bigFail', 200_000], ['deepOk', 400], ['deepOk', 40], ['bigOk', 100_000]]) {
      const r = call(founder, method, { n }, { service: svc });
      assert.equal(r.ok, false, method);
      assert.ok(['value_too_big', 'bad_result', 'x', 'out_of_gas'].includes(r.error), `${method}(${n}): ${r.error}`);
      assert.ok(JSON.stringify(last().fx).length < 20_000, `${method}(${n}): nada desmedido llega al acta (versión ${protocol ?? 1})`);
    }
    assert.equal(call(founder, 'deepOk', { n: 20 }, { service: svc }).ok, true);
  }
  ok('ni el resultado ni el detalle de error de una app llegan al recibo si son enormes o están anidados sin medida');
}

{
  const { founder, call } = net();
  const zip = Buffer.from(zipSync({ 'logic.js': strToU8('export function spin({ n }) { let x = 0; for (let i = 0; i < n; i++) x += i; return x; }\nexport function re() { return /^(a+)+$/.test("a".repeat(40) + "!"); }'), 'index.html': strToU8('<!doctype html>x') }));
  const svc = call(founder, 'deploy', { codeHash: sha256(zip), size: zip.length }, { blob: zip.toString('base64') }).result.service;
  assert.equal(call(founder, 'spin', { n: 1000 }, { service: svc }).ok, true, 'el cómputo normal sigue costando lo mismo que un tramo');
  for (const [method, args] of [['spin', { n: 1e9 }], ['re', {}]]) {
    const t0 = performance.now();
    const r = call(founder, method, args, { service: svc });
    const ms = performance.now() - t0;
    assert.equal(r.error, 'out_of_gas', method);
    assert.ok(ms < 150, `${method}: una operación abusiva se corta en ${ms.toFixed(0)} ms (antes, más de 300)`);
  }
  assert.ok(PARAMS_META.gasLimit.max <= 50_000, 'ni una votación puede subir el límite hasta permitir segundos de CPU por operación');
  ok('un bucle o una expresión regular abusivos se cortan en pocos milisegundos; el uso normal no cambia');
  // Aportar stake tiene que seguir funcionando con la red llena: 50 validadores y 100 personas respaldando un nodo.
  {
    const { founder: f, node: n, call: c, get: g } = net();
    for (let i = 0; i < 49; i++) { const r = c(f, 'stake', { node: newWallet().address, amount: 1 * U }); assert.equal(r.ok, true, `nodo ${i + 2}: ${r.error}`); } // con poco stake: constan, pero no firman (la prueba firma con un solo nodo)
    assert.equal(Object.keys(g('validators')).length, 50);
    for (let i = 0; i < 99; i++) {
      const w = newWallet();
      assert.equal(c(f, 'transfer', { to: w.address, amount: 5 * U }).ok, true);
      const r = c(w, 'stake', { node: n.address, amount: 2 * U });
      assert.equal(r.ok, true, `staker ${i + 2} del nodo: ${r.error}`);
    }
    assert.equal(Object.keys(g('stakers:' + n.address)).length, 100);
    assert.equal(c(f, 'unstake', { node: n.address, amount: 1 * U }).ok, true, 'y retirar también');
  }
  ok('con 50 validadores y 100 personas en un nodo, aportar y retirar stake siguen funcionando');
}

console.log('\n▸ Parada de emergencia');
{
  const { k, founder, node, call, get } = net();
  const half = newWallet(), small = newWallet(), user = newWallet();
  call(founder, 'transfer', { to: half.address, amount: 6000 * U });
  call(founder, 'transfer', { to: small.address, amount: 100 * U });
  call(founder, 'transfer', { to: user.address, amount: 10 * U });
  call(half, 'stake', { node: node.address, amount: 5000 * U }); // fundador 5000 · half 5000
  call(small, 'stake', { node: node.address, amount: 20 * U });
  const reason = 'Se está difundiendo a través de una app material gravemente lesivo y hay que detener la actividad mientras se retira.';
  const H = 3_600_000;
  assert.equal(call(founder, 'propose', { kind: 'halt', data: { category: 'illegal', reason: 'porque sí' } }).error, 'bad_halt_reason', 'una parada exige un motivo desarrollado');
  assert.equal(call(small, 'propose', { kind: 'halt', data: { category: 'illegal', reason } }).error, 'not_enough_stake', 'no la propone cualquiera');
  assert.equal(call(user, 'propose', { kind: 'halt_extend', data: { reason } }).error, 'not_staker');
  assert.equal(call(founder, 'propose', { kind: 'halt_extend', data: { reason } }).error, 'not_halted');
  let r = call(founder, 'propose', { kind: 'halt', data: { category: 'illegal', reason } });
  assert.equal(r.result.status, 'open', 'con el 49,9 % no basta');
  assert.equal(call(user, 'transfer', { to: founder.address, amount: 1 }).ok, true, 'proponer la parada no para nada');
  r = call(small, 'vote', { id: r.result.id, yes: true });
  assert.equal(r.result.status, 'passed', 'con la mitad del stake, se activa');
  const until = get('halt').until;
  // Mientras dura: nada salvo gobierno, en el root y en cualquier app.
  r = call(user, 'transfer', { to: founder.address, amount: 1 });
  assert.deepEqual([r.ok, r.error, r.detail.until], [false, 'halted', until]);
  assert.equal(call(founder, 'stake', { node: node.address, amount: 10 * U }).error, 'halted');
  assert.equal(call(user, 'name_rent', { name: 'durante-la-parada', days: 1 }).error, 'halted');
  assert.equal(call(founder, 'propose', { kind: 'halt', data: { category: 'illegal', reason } }).error, 'already_halted');
  // El gobierno sigue: se puede pedir y aprobar una retirada de contenido en plena parada.
  r = call(founder, 'propose', { kind: 'hide', data: { targets: [{ kind: 'name', id: 'algo' }], category: 'illegal', reason: 'Contenido lesivo que motiva la parada.' } });
  assert.equal(r.ok, true);
  assert.equal(call(half, 'vote', { id: r.result.id, yes: true }).result.status, 'passed');
  // Prórroga: una sola vez, y con más de 2/3.
  r = call(founder, 'propose', { kind: 'halt_extend', data: { reason } });
  assert.equal(r.result.status, 'open', 'la mitad no basta para prorrogar');
  assert.equal(call(half, 'vote', { id: r.result.id, yes: true }).result.status, 'passed');
  assert.deepEqual([get('halt').until - until, get('halt').extended], [24 * H, true]);
  assert.equal(call(founder, 'propose', { kind: 'halt_extend', data: { reason } }).error, 'already_extended', 'nunca es indefinida');
  // Se levanta sola.
  assert.equal(call(user, 'transfer', { to: founder.address, amount: 1 }, { after: 25 * H }).error, 'halted');
  assert.equal(call(user, 'transfer', { to: founder.address, amount: 1 }, { after: 2 * H }).ok, true, 'pasado el plazo, la red vuelve a funcionar sin que nadie haga nada');
  // Y no se puede volver a parar hasta que pase el lapso.
  // Y no se puede volver a parar hasta que pase el triple de lo que duró: fueron 26 h, así que 78 h.
  r = call(founder, 'propose', { kind: 'halt', data: { category: 'illegal', reason } });
  assert.equal(r.error, 'halt_cooldown');
  assert.equal(call(founder, 'propose', { kind: 'halt', data: { category: 'illegal', reason } }, { after: 70 * H }).error, 'halt_cooldown', 'a las 72 h de terminar, todavía no');
  r = call(founder, 'propose', { kind: 'halt', data: { category: 'other', reason } }, { after: 7 * H });
  assert.equal(r.ok, true, 'pasadas 78 h, sí');
  // Una parada sin prorrogar (2 h) obliga a esperar solo 6 h.
  assert.equal(call(small, 'vote', { id: r.result.id, yes: true }).result.status, 'passed');
  assert.equal(call(founder, 'propose', { kind: 'halt', data: { category: 'other', reason } }, { after: 7 * H }).error, 'halt_cooldown', '2 h de parada + 5 h: aún no');
  assert.equal(call(founder, 'propose', { kind: 'halt', data: { category: 'other', reason } }, { after: 2 * H }).ok, true, '2 h de parada + 6 h de espera: ya se puede');
  // El borrado no depende de la parada: se propone en cualquier momento y exige el 80 %.
  {
    const { founder: f2, node: n2, call: c2, get: g2 } = net();
    const other = newWallet();
    c2(f2, 'transfer', { to: other.address, amount: 3000 * U });
    c2(other, 'stake', { node: n2.address, amount: 2100 * U }); // fundador 10.000 · other 2.100 → 82,6 % y 17,4 %
    const store = 'd' + 'ab'.repeat(12);
    let e = c2(other, 'propose', { kind: 'erase', data: { targets: [{ kind: 'record', id: store, key: 'x' }], category: 'illegal', reason } });
    assert.deepEqual([e.ok, e.result.status], [true, 'open'], 'se puede proponer sin parar la red; con el 17 % no basta');
    assert.equal(c2(f2, 'vote', { id: e.result.id, yes: true }).result.status, 'passed', 'con más del 80 %, se aprueba');
    assert.ok(g2(`erased:record:${store}:x`));
    assert.equal(c2(f2, 'propose', { kind: 'erase', data: { targets: [{ kind: 'record', id: 'root', key: 'bal:x' }], category: 'illegal', reason } }).error, 'bad_erase', 'lo del root no se puede borrar');
    assert.equal(c2(f2, 'propose', { kind: 'erase', data: { targets: [{ kind: 'record', id: store, key: 'x' }], category: 'illegal', reason: 'corto' } }).error, 'bad_halt_reason');
  }
  ok('la mitad del stake para la red 2 h; se prorroga una vez con 2/3; se levanta sola; la espera es el triple de lo que duró. El borrado va aparte, con el 80 %');
}

console.log('\n▸ Retirada de contenido');
{
  const { k, founder, call, get, moves } = net();
  const eve = newWallet();
  call(founder, 'transfer', { to: eve.address, amount: 20 * U });
  const dep = call(founder, 'deploy', { codeHash: sha256(GUESTBOOK), size: GUESTBOOK.length }, { blob: GUESTBOOK.toString('base64') });
  const { service, store } = dep.result;
  const reason = 'Contenido que suplanta a otra página para robar contraseñas.';
  const hide = (targets, over = {}) => ({ kind: 'hide', data: { targets, category: 'fraud', reason, ...over } });

  assert.equal(call(eve, 'propose', hide([{ kind: 'service', id: service }], { reason: 'corto' })).error, 'bad_reason');
  assert.equal(call(eve, 'propose', hide([{ kind: 'service', id: 'no-es-un-id' }])).error, 'bad_report');
  assert.equal(call(eve, 'propose', hide([{ kind: 'record', id: store }])).error, 'bad_report'); // falta la clave
  assert.equal(call(eve, 'propose', hide([])).error, 'bad_report');
  assert.equal(call(eve, 'propose', hide([{ kind: 'service', id: service }], { category: 'porque sí' })).error, 'bad_report');

  // Cualquiera puede pedirlo, sin stake, dejando un depósito.
  const eveBefore = k.balance(eve.address);
  let r = call(eve, 'propose', hide([{ kind: 'service', id: service }, { kind: 'record', id: store, key: 'entry:00000001' }]));
  assert.equal(r.result.status, 'open');
  assert.equal(eveBefore - k.balance(eve.address), k.params().reportDeposit + r.fee);
  assert.equal(get('hidden:service:' + service), undefined, 'pedirlo no retira nada');
  assert.equal(call(eve, 'vote', { id: r.result.id, yes: true }).error, 'not_staker');
  ok('cualquiera puede pedir una retirada dejando un depósito; pedirla no retira nada');

  const founderBefore = k.balance(founder.address);
  const v = call(founder, 'vote', { id: r.result.id, yes: true });
  assert.equal(v.result.status, 'passed');
  assert.equal(get('hidden:service:' + service).case, r.result.id);
  assert.equal(get(`hidden:record:${store}:entry:00000001`).case, r.result.id);
  assert.ok(k.balance(founder.address) - founderBefore >= k.params().reportDeposit - v.fee, 'el depósito va a quien votó');
  assert.equal(k.get(store, 'count'), undefined); // los datos de la app no se tocan: solo dejan de servirse
  assert.ok(get('svc:' + service), 'el servicio sigue registrado: nada se borra');
  ok('con más de 2/3 del stake, queda anotado como retirado; el depósito paga a quien respondió');

  r = call(founder, 'propose', { kind: 'unhide', data: { targets: [{ kind: 'service', id: service }], category: 'other', reason: 'Se revisó y el contenido era legítimo.' } });
  assert.equal(r.result.status, 'passed');
  assert.equal(get('hidden:service:' + service), undefined);
  assert.ok(get(`hidden:record:${store}:entry:00000001`), 'lo demás sigue retirado');
  ok('una retirada se puede revertir por el mismo procedimiento');

  // Un caso que nadie atiende caduca y su depósito se destruye (no vuelve a quien lo pidió: evita pedir por pedir).
  r = call(eve, 'propose', hide([{ kind: 'name', id: 'tienda' }]));
  assert.equal(call(eve, 'close', { id: r.result.id }).error, 'still_open');
  const burned = get('burned');
  const c = call(eve, 'close', { id: r.result.id }, { after: 3.1 * 86_400_000 });
  assert.equal(c.result.status, 'expired');
  assert.equal(get('burned') - burned, k.params().reportDeposit + c.burned);
  assert.equal(get('hidden:name:tienda'), undefined);
  const sums = new Map();
  for (const m of moves) { sums.set(m.from, (sums.get(m.from) ?? 0) - m.amount); sums.set(m.to, (sums.get(m.to) ?? 0) + m.amount); }
  assert.equal(sums.get('moderation') ?? 0, 0, 'ningún depósito queda retenido');
  for (const x of [founder, eve]) assert.equal(sums.get(x.address) ?? 0, k.balance(x.address));
  ok('un caso sin respuesta caduca; los depósitos nunca quedan retenidos y el libro cuadra');

  // Retirar un nombre o un dominio se lo quita a quien lo tenía, y nadie puede volver a alquilarlo mientras tanto.
  assert.equal(call(eve, 'name_rent', { name: 'banco-falso', days: 5, auto: true }).ok, true);
  assert.equal(call(eve, 'domain_rent', { domain: 'banco-falso.test', days: 5, auto: true, target: service }).ok, true);
  const why = { category: 'fraud', reason: 'Suplanta a una entidad para robar credenciales.' };
  assert.equal(call(founder, 'propose', { kind: 'hide', data: { targets: [{ kind: 'name', id: 'banco-falso' }, { kind: 'domain', id: 'banco-falso.test' }], ...why } }).result.status, 'passed');
  assert.equal(get('name:banco-falso'), undefined, 'el nombre deja de ser suyo');
  assert.equal(call(eve, 'name_rent', { name: 'banco-falso', days: 1 }).error, 'withdrawn');
  assert.equal(call(founder, 'name_rent', { name: 'banco-falso', days: 1 }).error, 'withdrawn');
  assert.equal(call(eve, 'domain_point', { domain: 'banco-falso.test', target: null }).error, 'withdrawn');
  assert.equal(call(eve, 'domain_rent', { domain: 'banco-falso.test', days: 1 }).error, 'withdrawn');
  const before = k.balance(eve.address);
  call(founder, 'transfer', { to: founder.address, amount: 1 }, { after: 5.1 * 86_400_000 }); // llega el día de renovar
  call(founder, 'transfer', { to: founder.address, amount: 1 });
  assert.equal(k.balance(eve.address), before, 'un dominio retirado no se renueva ni se cobra');
  assert.equal(get('dom:banco-falso.test:' + eve.address).auto, false);
  assert.equal(call(founder, 'propose', { kind: 'unhide', data: { targets: [{ kind: 'name', id: 'banco-falso' }], category: 'other', reason: 'Queda libre para quien lo quiera.' } }).result.status, 'passed');
  assert.equal(call(founder, 'name_rent', { name: 'banco-falso', days: 1 }).ok, true);
  ok('un nombre retirado se le quita a quien lo tenía; un dominio retirado deja de funcionar y de renovarse');
}

console.log('\n▸ Límites contra el abuso');
{
  const { k, founder, call, get } = net();
  // 130 nombres que caducan el mismo día, todos con renovación automática.
  for (let i = 0; i < 130; i++) assert.equal(call(founder, 'name_rent', { name: 'nombre-largo-' + i, days: 1, auto: true }, { after: 10 }).ok, true);
  const d = Math.floor(get('name:nombre-largo-0').expires / 86_400_000);
  assert.equal(get(`exp:${d}:0`).length, 100, 'las listas de caducidad van por tramos');
  assert.equal(get(`exp:${d}:1`).length, 30);
  const original = Array.from({ length: 130 }, (_, i) => get('name:nombre-largo-' + i).expires);
  const renewed = () => original.filter((t, i) => get('name:nombre-largo-' + i).expires > t).length;
  const other = newWallet();
  call(founder, 'transfer', { to: other.address, amount: 1 }, { after: 86_400_000 });
  assert.equal(renewed(), 60, 'cada bloque renueva una cantidad acotada');
  call(founder, 'transfer', { to: other.address, amount: 1 });
  assert.equal(renewed(), 120);
  call(founder, 'transfer', { to: other.address, amount: 1 });
  assert.equal(renewed(), 130);
  ok('miles de renovaciones el mismo día no atascan ningún bloque: se reparten entre los siguientes');
}

console.log('\n▸ Los ejemplos de la guía para desarrolladores funcionan');
{
  const { k, founder, call } = net();
  const ana = newWallet(), bob = newWallet();
  call(founder, 'transfer', { to: ana.address, amount: 50 * U });
  call(founder, 'transfer', { to: bob.address, amount: 50 * U });
  // Publica un ejemplo tal cual aparece en la guía y devuelve cómo llamarlo y cómo leer sus datos.
  const publish = (name) => {
    const zip = Buffer.from(zipSync({ 'index.html': strToU8('<h1>' + name + '</h1>'), 'logic.js': strToU8(LOGIC[name]) }));
    const dep = call(founder, 'deploy', { codeHash: sha256(zip), size: zip.length }, { blob: zip.toString('base64') });
    assert.equal(dep.ok, true, `${name}: ${dep.error}`);
    const { service, store } = dep.result;
    return { service, get: (key) => k.get(store, key), run: (w, method, args = {}, opts = {}) => call(w, method, args, { service, ...opts }) };
  };
  const yes = (r, what) => { assert.equal(r.ok, true, `${what}: ${r.error}`); return r.result; };

  let app = publish('counter');
  assert.equal(yes(app.run(ana, 'add', { by: 3 }), 'counter').total, 3);
  assert.equal(yes(app.run(bob, 'add', { by: 1 }), 'counter').total, 4);
  assert.match(app.run(bob, 'add', { by: 99 }).error, /1 to 10/);
  assert.equal(app.get('last').wallet, bob.address);

  app = publish('post');
  assert.equal(yes(app.run(ana, 'post', { text: 'hello' }), 'post').n, 1);
  assert.match(app.run(ana, 'post', { text: ' ' }).error, /Write something/);
  assert.equal(app.get('post:00000001').by, ana.address);

  app = publish('notes');
  assert.equal(yes(app.run(ana, 'save', { text: 'mine' }), 'notes').id, 1);
  assert.equal(yes(app.run(bob, 'save', { text: 'his' }), 'notes').id, 1);
  yes(app.run(ana, 'save', { id: 1, text: 'edited' }), 'notes edit');
  assert.equal(app.get(`note:${ana.address}:000001`).text, 'edited');
  assert.equal(app.get(`note:${bob.address}:000001`).text, 'his', 'cada wallet solo alcanza sus notas');
  assert.match(app.run(bob, 'save', { id: 7, text: 'x' }).error, /does not exist/);
  yes(app.run(ana, 'remove', { id: 1 }), 'notes remove');
  assert.equal(app.get(`note:${ana.address}:000001`), undefined);
  assert.equal(app.get('count:' + ana.address), 0);
  assert.equal(yes(app.run(ana, 'save', { text: 'x'.repeat(1000) }), 'nota de tamaño máximo').id, 2);

  app = publish('poll');
  assert.match(app.run(ana, 'open', { question: 'Pizza or pasta?', options: ['Pizza', 'Pasta'], days: 2 }).error, /Only the publisher/);
  assert.equal(yes(app.run(founder, 'open', { question: 'Pizza or pasta?', options: ['Pizza', 'Pasta'], days: 2 }), 'poll').id, 1);
  assert.deepEqual(yes(app.run(ana, 'vote', { id: 1, option: 1 }), 'vote').votes, [0, 1]);
  assert.match(app.run(ana, 'vote', { id: 1, option: 0 }).error, /already voted/);
  assert.match(app.run(bob, 'vote', { id: 1, option: 5 }).error, /Pick one/);
  assert.match(app.run(bob, 'vote', { id: 1, option: 0 }, { after: 3 * 86_400_000 }).error, /closed/);

  app = publish('blog');
  assert.match(app.run(ana, 'publish', { title: 'Hi', body: 'x' }).error, /Only the publisher/);
  assert.equal(yes(app.run(founder, 'publish', { title: 'Hi', body: 'y'.repeat(3000) }), 'entrada de tamaño máximo').post, 1);
  assert.equal(yes(app.run(ana, 'comment', { post: 1, text: 'Nice' }), 'comment').comment, 1);
  assert.match(app.run(ana, 'comment', { post: 1, text: 'Again' }).error, /Wait a few seconds/);
  assert.equal(yes(app.run(ana, 'comment', { post: 1, text: 'Again' }, { after: 40_000 }), 'comment 2').comment, 2);
  assert.match(app.run(bob, 'erase', { post: 1, comment: 1 }).error, /Only its author/);
  yes(app.run(ana, 'erase', { post: 1, comment: 1 }), 'erase own');
  yes(app.run(founder, 'erase', { post: 1, comment: 2 }), 'erase as publisher');
  assert.equal(app.get('comment:00000001:00000002'), undefined);

  app = publish('club');
  assert.match(app.run(ana, 'join', { name: 'Ana' }, { value: 1 * U }).error, /fee is 2 tokens/);
  const before = k.balance(founder.address);
  yes(app.run(ana, 'join', { name: 'Ana' }, { value: 2 * U }), 'club');
  assert.ok(k.balance(founder.address) - before >= 2 * U, 'la cuota llega a quien publicó la app');
  assert.equal(app.get('member:' + ana.address).name, 'Ana');

  app = publish('shop');
  assert.match(app.run(ana, 'setItem', { id: 'tee', title: 'T-shirt', price: 3 * U, stock: 2 }).error, /Only the seller/);
  yes(app.run(founder, 'setItem', { id: 'tee', title: 'T-shirt', price: 3 * U, stock: 2 }), 'setItem');
  assert.match(app.run(ana, 'buy', { item: 'tee' }, { value: 1 * U }).error, /price is 3 tokens/);
  assert.equal(yes(app.run(ana, 'buy', { item: 'tee', note: 'M' }, { value: 3 * U }), 'buy').order, 1);
  assert.equal(yes(app.run(bob, 'buy', { item: 'tee' }, { value: 3 * U }), 'buy 2').order, 2);
  assert.match(app.run(bob, 'buy', { item: 'tee' }, { value: 3 * U }).error, /Sold out/);
  assert.equal(k.balance(app.service), 6 * U, 'el dinero espera en el saldo de la app');
  const bobBefore = k.balance(bob.address);
  yes(app.run(founder, 'settle', { order: 1, ship: true }), 'ship');
  yes(app.run(founder, 'settle', { order: 2, ship: false }), 'refund');
  assert.equal(k.balance(bob.address) - bobBefore, 3 * U, 'el reembolso vuelve íntegro al comprador');
  assert.equal(k.balance(app.service), 0);
  assert.deepEqual([app.get('order:00000001').status, app.get('order:00000002').status, app.get('item:tee').stock], ['shipped', 'refunded', 1]);
  assert.match(app.run(founder, 'settle', { order: 2, ship: true }).error, /not waiting/);

  app = publish('raffle');
  assert.match(app.run(ana, 'enter', {}, { value: 2 * U }).error, /costs 1 token/);
  yes(app.run(ana, 'enter', {}, { value: 1 * U }), 'enter');
  assert.match(app.run(founder, 'draw').error, /two players/);
  yes(app.run(bob, 'enter', {}, { value: 1 * U }), 'enter 2');
  assert.match(app.run(ana, 'enter', {}, { value: 1 * U }).error, /One ticket/);
  const winner = yes(app.run(founder, 'draw'), 'draw').winner;
  assert.ok([ana.address, bob.address].includes(winner));
  assert.equal(k.balance(app.service), 0, 'el bote entero va al ganador');
  assert.match(app.run(founder, 'draw').error, /two players|Already drawn/);
  assert.equal(Object.keys(LOGIC).length, 8, 'un ejemplo nuevo en la guía necesita su prueba aquí');
  ok('los 8 ejemplos de lógica de la guía se publican y se comportan como dicen, con pagos y reembolsos incluidos');
}

console.log('\n▸ El blog de novedades: una app independiente gobernada por el stake de la red');
{
  const { k, founder, node, call, get } = net();
  const big = newWallet(), small = newWallet(), reader = newWallet();
  call(founder, 'transfer', { to: big.address, amount: 3000 * U });
  call(founder, 'transfer', { to: small.address, amount: 100 * U });
  call(founder, 'transfer', { to: reader.address, amount: 10 * U });
  call(big, 'stake', { node: node.address, amount: 2500 * U }); // fundador 5000 + big 2500 + small 20 = 7520
  call(small, 'stake', { node: node.address, amount: 20 * U });
  // La publica una wallet cualquiera, sin stake: ser quien la publicó no da ningún poder dentro del blog.
  const dep = call(reader, 'deploy', { codeHash: sha256(BLOG), size: BLOG.length }, { blob: BLOG.toString('base64') });
  assert.equal(dep.ok, true, dep.error);
  const { service, store } = dep.result;
  const blog = (w, method, args = {}, opts = {}) => call(w, method, args, { service, ...opts });
  const at = (key) => k.get(store, key);
  const body = 'Primera novedad de la red.\n\n# Qué cambia\n\nAhora hay un blog donde contar lo que pasa.';

  // Proponer una entrada: mismo mínimo que para proponer cambios de gobierno.
  assert.match(blog(reader, 'propose', { kind: 'post', title: 'Hola', body }).error, /tener stake/);
  assert.match(blog(small, 'propose', { kind: 'post', title: 'Hola', body }).error, /mismo stake que para proponer cambios de gobierno/);
  assert.match(blog(big, 'propose', { kind: 'post', title: 'Hola', body: 'corto' }).error, /entre 20 y 3500/);
  let r = blog(big, 'propose', { kind: 'post', title: 'Ya tenemos blog', body });
  assert.equal(r.ok, true, r.error);
  assert.deepEqual([r.result.status, r.result.yes, r.result.total], ['open', 2500 * U, 7520 * U], 'quien propone vota a favor con su stake: 33 %, no basta');
  assert.equal(at('posts'), undefined, 'proponer no publica');
  assert.equal(at('body:1'), body);
  // Votar: con el stake de la red. Sin stake no se vota.
  assert.match(blog(reader, 'vote', { id: 1, yes: true }).error, /Solo vota quien tiene stake/);
  r = blog(small, 'vote', { id: 1, yes: true });
  assert.equal(r.result.status, 'open');
  r = blog(founder, 'vote', { id: 1, yes: true });
  assert.deepEqual([r.result.status, r.result.post], ['passed', 1], 'con más del 50 % a favor, se publica');
  assert.deepEqual([at('post:00000001').title, at('post:00000001').by, at('post:00000001').body], ['Ya tenemos blog', big.address, 1]);
  // Cada noticia guarda su rastro en el libro: la operación que la propuso y la que la aprobó, y quién votó qué.
  assert.match(at('prop:00000001').tx, /^[0-9a-f]{64}$/);
  assert.match(at('post:00000001').tx, /^[0-9a-f]{64}$/);
  assert.notEqual(at('prop:00000001').tx, at('post:00000001').tx);
  assert.deepEqual(at('prop:00000001').votes, { [big.address]: true, [small.address]: true, [founder.address]: true });
  assert.match(blog(founder, 'vote', { id: 1, yes: false }).error, /ya está cerrada/);
  ok('proponen entradas quienes pueden proponer en el gobierno; se publican al votar a favor el 50 % del stake de la red');

  // Comentar: cualquiera, pagando lo configurado; el pago va a quien escribió la entrada.
  assert.match(blog(reader, 'comment', { post: 1, text: 'Enhorabuena' }).error, /Comentar cuesta 0.005 tokens/);
  const authorBefore = k.balance(big.address), readerBefore = k.balance(reader.address);
  r = blog(reader, 'comment', { post: 1, text: 'Enhorabuena' }, { value: 5000 });
  assert.equal(r.ok, true, r.error);
  const got = k.balance(big.address) - authorBefore; // el autor además recibe en ese bloque unas unidades de rendimiento de su stake
  assert.ok(got >= 5000 && got < 5100, 'el pago del comentario llega al autor de la entrada');
  assert.equal(readerBefore - k.balance(reader.address), 5000 + r.fee, 'quien comenta paga la comisión de la red más el pago');
  assert.equal(k.balance(service), 0, 'el blog no se queda nada');
  assert.deepEqual([at('comment:00000001:00000001').text, at('post:00000001').comments], ['Enhorabuena', 1]);
  const beforeBad = k.balance(reader.address);
  const bad = blog(reader, 'comment', { post: 9, text: 'x' }, { value: 5000 });
  assert.match(bad.error, /no existe/);
  assert.equal(beforeBad - k.balance(reader.address), bad.fee, 'un comentario rechazado no cobra el pago, solo la comisión');
  ok('comentar cuesta la comisión de la red más un pago, que recibe quien escribió la entrada');

  // Retirar un comentario: lo pide cualquiera con stake; se aprueba con el 34 %.
  blog(reader, 'comment', { post: 1, text: 'Compra mi token milagroso' }, { value: 5000 });
  assert.match(blog(reader, 'propose', { kind: 'remove', post: 1, comment: 2, reason: 'Es publicidad engañosa.' }).error, /tener stake/);
  r = blog(small, 'propose', { kind: 'remove', post: 1, comment: 2, reason: 'Es publicidad engañosa.' });
  assert.equal(r.result.status, 'open', 'con poco stake se puede pedir, pero no basta para aprobar');
  const removal = r.result.id;
  assert.equal(blog(big, 'vote', { id: removal, yes: true }).result.status, 'open', '2520 de 7520 es el 33,5 %: aún no llega al 34 %');
  assert.equal(blog(founder, 'vote', { id: removal, yes: true }).result.status, 'passed');
  assert.equal(at('comment:00000001:00000002'), undefined);
  assert.ok(at('comment:00000001:00000001'), 'los demás comentarios siguen');
  // Quien escribió un comentario puede borrarlo; otra persona no.
  assert.match(blog(small, 'erase', { post: 1, comment: 1 }).error, /quien lo escribió/);
  assert.equal(blog(reader, 'erase', { post: 1, comment: 1 }).ok, true);
  ok('retirar un comentario lo pide cualquiera con stake y lo aprueba el porcentaje configurado; su autor puede borrarlo');

  // La configuración solo cambia por votación, aquí mismo.
  assert.match(blog(small, 'propose', { kind: 'config', changes: { commentFee: 0 } }).error, /mismo stake/);
  assert.match(blog(big, 'propose', { kind: 'config', changes: { approvePct: 0 } }).error, /entre 1 y 100/);
  assert.match(blog(big, 'propose', { kind: 'config', changes: { inventado: 1 } }).error, /No existe el ajuste/);
  r = blog(big, 'propose', { kind: 'config', changes: { commentFee: 20000, approvePct: 30 } });
  assert.equal(r.result.status, 'open');
  assert.equal(at('config'), undefined, 'proponer no cambia nada');
  r = blog(founder, 'vote', { id: r.result.id, yes: true });
  assert.equal(r.result.status, 'passed');
  assert.deepEqual(at('config'), { approvePct: 50, removePct: 34, configPct: 67, voteDays: 7, commentFee: 20000, commentMax: 500, approvePct: 30 });
  assert.match(blog(reader, 'comment', { post: 1, text: 'Otra vez' }, { value: 5000 }).error, /Comentar cuesta 0.02 tokens/);
  // Con el nuevo 30 %, big (33 %) publica solo.
  r = blog(big, 'propose', { kind: 'post', title: 'Segunda entrada', body });
  assert.deepEqual([r.result.status, r.result.post], ['passed', 2]);
  ok('la configuración del blog (porcentajes, pago por comentar) solo cambia por votación dentro del propio blog');

  // Rechazo, caducidad y retirada de una entrada.
  r = blog(small, 'propose', { kind: 'remove', post: 2, reason: 'No me gusta esta entrada.' });
  const rid = r.result.id;
  assert.equal(blog(founder, 'vote', { id: rid, yes: false }).result.status, 'rejected', 'con el 66 % en contra ya no puede alcanzar el 34 %');
  r = blog(small, 'propose', { kind: 'remove', post: 2, reason: 'Insisto: no me gusta.' });
  assert.match(blog(small, 'close', { id: r.result.id }).error, /aún no ha terminado/);
  assert.equal(blog(reader, 'close', { id: r.result.id }, { after: 8 * 86_400_000 }).result.status, 'expired');
  r = blog(founder, 'propose', { kind: 'remove', post: 2, reason: 'Contenía un error grave.' });
  assert.equal(r.result.status, 'passed');
  assert.deepEqual([at('post:00000002').removed, at('post:00000002').title, at('body:' + 5)], [true, undefined, undefined]);
  assert.match(blog(reader, 'comment', { post: 2, text: 'hola' }, { value: 20000 }).error, /no existe/);
  // El peso es el del stake actual: si quien votó retira su stake, deja de contar en el siguiente recuento.
  r = blog(big, 'propose', { kind: 'config', changes: { voteDays: 3 } });
  call(big, 'unstake', { node: node.address, amount: 2500 * U });
  r = blog(small, 'vote', { id: r.result.id, yes: true });
  assert.equal(r.result.yes, 20 * U, 'el voto de quien ya no tiene stake no pesa');
  // Ni el blog ni ninguna otra app puede escribir en el almacén de la red.
  assert.equal(get('staked_total'), 5020 * U);
  ok('una propuesta puede rechazarse o caducar; el peso de cada voto es el stake que se tiene en cada recuento');
}

console.log('\n▸ Pagos en apps');
{
  const { k, founder, call, moves } = net();
  const ana = newWallet(), bob = newWallet();
  call(founder, 'transfer', { to: ana.address, amount: 10 * U });
  call(founder, 'transfer', { to: bob.address, amount: 1 * U });
  const dep = call(founder, 'deploy', { codeHash: sha256(CLUB), size: CLUB.length }, { blob: CLUB.toString('base64') });
  const club = dep.result.service;
  const store = dep.result.store;
  const ownerBefore = k.balance(founder.address);

  let r = call(ana, 'join', { name: 'Ana' }, { service: club });
  assert.match(r.error, /cuota/);
  const anaBefore = k.balance(ana.address);
  r = call(ana, 'join', { name: 'Ana' }, { service: club, value: 1 * U });
  assert.match(r.error, /cuota/);
  assert.equal(k.balance(ana.address), anaBefore - r.fee, 'un pago rechazado por la lógica no se cobra');
  assert.equal(k.balance(club), 0);
  ok('si la lógica de la app rechaza la operación, el pago adjunto no se hace');

  r = call(bob, 'join', { name: 'Bob' }, { service: club, value: 2 * U });
  assert.equal(r.error, 'insufficient_funds');
  r = call(ana, 'join', { name: 'Ana' }, { service: club, value: 2 * U });
  assert.equal(r.ok, true, r.error);
  assert.deepEqual(r.events.map((e) => [e.from === ana.address ? 'ana' : 'club', e.to === club ? 'club' : 'owner', e.amount / U, e.why]), [['ana', 'club', 2, 'app'], ['club', 'owner', 2, 'app']]);
  const gained = k.balance(founder.address) - ownerBefore; // la cuota, más unas décimas de rendimiento de su stake
  assert.ok(gained >= 2 * U && gained < 2 * U + 10_000, String(gained));
  assert.equal(k.balance(club), 0);
  assert.equal(k.get(store, 'member:' + ana.address).name, 'Ana');
  assert.match(call(ana, 'join', {}, { service: club, value: 2 * U }).error, /Ya eres socio/);
  assert.match(call(bob, 'post', { text: 'hola' }, { service: club }).error, /Solo los socios/);
  assert.equal(call(ana, 'post', { text: 'hola club' }, { service: club }).ok, true);
  ok('pago adjunto verificado por la red: la app lo reenvía a su titular y desbloquea al usuario');

  assert.equal(call(ana, 'transfer', { to: bob.address, amount: 1 }, { value: 5 }).error, 'not_included');
  const sums = new Map();
  for (const m of moves) { sums.set(m.from, (sums.get(m.from) ?? 0) - m.amount); sums.set(m.to, (sums.get(m.to) ?? 0) + m.amount); }
  for (const w of [founder, ana, bob]) assert.equal(sums.get(w.address) ?? 0, k.balance(w.address));
  ok('los pagos de las apps también quedan en el libro, que sigue cuadrando');
}
{
  // Una app no puede inventarse movimientos de tokens ni tocar saldos ajenos.
  const { runLogic } = await import('../src/vm.js');
  const ctx = { sender: 'w' + 'a'.repeat(64), time: 1, height: 1, proposer: null, tx: 'ab'.repeat(32), seed: 'cd'.repeat(32), service: 's' + '1'.repeat(24), owner: 'w' + 'b'.repeat(64), store: 'd1', stores: ['d1'], value: 0 };
  const run = (code) => runLogic({ code, method: 'f', args: {}, ctx, stores: ['d1'], read: () => undefined, gasLimit: 100_000 });
  assert.equal(run(`export function f() { emit('move', { from: 'mint', to: ctx.sender, amount: 1e12, why: 'genesis' }); }`).error, 'reserved_event');
  assert.equal(run(`export function f() { pay(ctx.sender, 5); }`).error, 'insufficient_funds');
  assert.equal(run(`export function f() { db.set('bal:' + ctx.sender, 1e12, 'root'); }`).error, 'foreign_store');
  assert.equal(run(`export function f() { pay('mint', 5); }`).error, 'bad_recipient');
  assert.equal(run(`export function f() { emit('hola', { n: 1 }); return balanceOf(); }`).result, 0);
  ok('una app no puede falsear el libro, crear tokens ni gastar lo que su saldo no tiene');
}

console.log('\n▸ Gobierno por stake');
{
  const { k, founder, call } = net();
  const nobody = newWallet();
  call(founder, 'transfer', { to: nobody.address, amount: 10 * U });
  assert.equal(call(nobody, 'propose', { kind: 'params', data: { baseFee: 200 } }).error, 'not_staker');
  assert.equal(call(founder, 'propose', { kind: 'params', data: { noexiste: 1 } }).error, 'unknown_param');
  assert.equal(call(founder, 'propose', { kind: 'params', data: { burnPct: 250 } }).error, 'param_out_of_range');
  assert.equal(call(founder, 'propose', { kind: 'params', data: { minStake: 999_999 * U } }).error, 'no_validators_left');
  assert.equal(call(founder, 'propose', { kind: 'otra', data: {} }).error, 'bad_proposal');
  assert.equal(call(founder, 'set_params', { baseFee: 1 }).error, 'no_method');
  ok('solo proponen los stakers; las propuestas imposibles se rechazan al crearlas; ya no existe una wallet que mande');

  // Con todo el stake en una mano, proponer equivale a aprobar.
  let r = call(founder, 'propose', { kind: 'params', data: { baseFee: 250, rewardBps: 700 } });
  assert.equal(r.result.status, 'passed');
  assert.equal(k.params().baseFee, 250);
  assert.equal(k.params().rewardBps, 700);
  ok('quien tiene más de 2/3 del stake aprueba al proponer, y el cambio se aplica en el acto');
}
{
  // Tres stakers: 50 % / 30 % / 20 %.
  const founder = newWallet(), ana = newWallet(), bob = newWallet(), n1 = newWallet(), nobody = newWallet();
  const k = new Kernel({ chain: 'test', time: 1_800_000_000_000, founder: founder.address, params: PARAMS, alloc: { [founder.address]: 100 * U, [ana.address]: 3100 * U, [bob.address]: 2100 * U, [nobody.address]: 10 * U }, validators: { [n1.address]: 5000 * U }, rootBlob: ROOT_ZIP.toString('base64') });
  const nonces = new Map();
  let now = k.time;
  const call = (w, method, args = {}, { blob, after = 1000 } = {}) => {
    const n = (nonces.get(w.address) ?? 0) + 1;
    now += after;
    const { block, exec } = k.build([signTx('test', { service: 'root', method, args, nonce: n, blob }, w)], n1.address, now);
    nonces.set(w.address, n);
    k.commit(block, exec, { round: 0, sigs: [{ from: n1.address, sig: sign(voteBody('test', { t: 'precommit', height: block.height, round: 0, block: block.hash }), n1) }] });
    return exec.receipts[0];
  };
  call(ana, 'stake', { node: n1.address, amount: 3000 * U });
  call(bob, 'stake', { node: n1.address, amount: 2000 * U });

  let r = call(founder, 'propose', { kind: 'params', data: { baseFee: 300 } });
  assert.equal(r.result.status, 'open');
  assert.equal(k.params().baseFee, 100);
  const id = r.result.id;
  assert.equal(call(nobody, 'vote', { id, yes: true }).error, 'not_staker');
  assert.equal(call(ana, 'vote', { id: 99, yes: true }).error, 'no_proposal');
  r = call(bob, 'vote', { id, yes: true });
  assert.equal(r.result.status, 'passed'); // 50 % + 20 % = 70 % > 2/3
  assert.equal(k.params().baseFee, 300);
  assert.equal(call(ana, 'vote', { id, yes: false }).error, 'proposal_closed');
  ok('con el stake repartido hace falta sumar más de 2/3: 50 % no basta, 50 % + 20 % sí');

  r = call(ana, 'propose', { kind: 'params', data: { baseFee: 1 } });
  assert.equal(r.result.status, 'open');
  r = call(founder, 'vote', { id: r.result.id, yes: false });
  assert.equal(r.result.status, 'rejected'); // un 50 % en contra hace imposible llegar a 2/3
  assert.equal(k.params().baseFee, 300);
  ok('una propuesta que ya no puede alcanzar 2/3 se cierra como rechazada');

  r = call(bob, 'propose', { kind: 'params', data: { baseFee: 2 } });
  const late = call(founder, 'vote', { id: r.result.id, yes: true }, { after: 8 * 86_400_000 });
  assert.equal(late.result.status, 'expired');
  assert.equal(k.params().baseFee, 300);
  ok('las propuestas caducan pasado el plazo de votación');

  assert.equal(call(founder, 'propose', { kind: 'token', data: { name: 'x', symbol: 'malo!' } }).error, 'bad_token');
  r = call(founder, 'propose', { kind: 'token', data: { name: 'Libre', symbol: 'LIB' } });
  call(ana, 'vote', { id: r.result.id, yes: true });
  assert.deepEqual(k.token(), { name: 'Libre', symbol: 'LIB', decimals: 6 });
  ok('el nombre y el símbolo del token también se cambian por votación');

  // Versión nueva del root: el zip viaja con la propuesta y solo se activa si se aprueba.
  const v1 = k.get('root', 'svc:root');
  const up = { codeHash: sha256(ROOT_ZIP), size: ROOT_ZIP.length };
  assert.equal(call(founder, 'propose', { kind: 'upgrade', data: up }).error, 'blob_missing');
  r = call(founder, 'propose', { kind: 'upgrade', data: up }, { blob: ROOT_ZIP.toString('base64') });
  assert.equal(r.result.status, 'open');
  assert.equal(k.get('root', 'svc:root').version, v1.version);
  call(ana, 'vote', { id: r.result.id, yes: true });
  assert.equal(k.get('root', 'svc:root').version, v1.version + 1);
  assert.equal(call(founder, 'transfer', { to: ana.address, amount: 1 }).ok, true);
  ok('una versión nueva del servicio root se activa solo cuando la aprueban los stakers, y la red sigue funcionando');
}

console.log('\n▸ Token configurable');
{
  const { k } = net({ token: { name: 'Moneda Libre', symbol: 'MLB' } });
  assert.deepEqual(k.token(), { name: 'Moneda Libre', symbol: 'MLB', decimals: 6 });
  assert.deepEqual(net().k.token(), { name: 'Crédito', symbol: 'CRED', decimals: 6 });
  ok('nombre y símbolo se eligen al crear la red');
}

// Una red de bolsillo con bloques de varias operaciones, un segundo núcleo que valida cada bloque como lo haría
// otro nodo (el camino de votar), y el libro guardado para recargarlo desde cero (el camino de recargar).
function pocket({ protocol = K.PROTOCOL, params = {}, rootZip = ROOT_ZIP, meta, only, time = 1_800_000_000_000 } = {}) {
  const founder = newWallet(), node = newWallet();
  const genesis = { chain: 'test', time, founder: founder.address, protocol, params: only ?? { ...PARAMS, ...params }, ...(meta ? { meta } : {}), alloc: { [founder.address]: 10_000 * U }, validators: { [node.address]: 5000 * U }, rootBlob: rootZip.toString('base64') };
  const k = new Kernel(genesis), twin = new Kernel(genesis);
  const book = [];
  const nonces = new Map();
  let now = k.time;
  const tx = (w, method, args = {}, extra = {}) => ({ ...signTx('test', { service: extra.service ?? 'root', method, args, nonce: extra.nonce ?? (nonces.get(w.address) ?? 0) + 1, blob: extra.blob, value: extra.value }, w), ...(extra.fields ?? {}) });
  // Propone un bloque con esas operaciones como un nodo honrado. Si no entra ninguna no hay bloque (un nodo no
  // propone bloques vacíos en reposo). Si lo hay, lo valida el otro núcleo y se aplica en los dos.
  const block = (txs, after = 1000) => {
    now += after;
    const { block: b, exec } = k.build(txs, node.address, now);
    if (!exec.included.length) return { receipts: [], included: [], rejected: exec.rejected, block: null, line: 0 };
    const cm = { round: 0, sigs: [{ from: node.address, sig: sign(voteBody('test', { t: 'precommit', height: b.height, round: 0, block: b.hash }), node) }] };
    const seen = twin.validate(b, { checkTime: false });
    k.commit(b, exec, cm); twin.commit(b, seen, cm);
    assert.equal(twin.results, k.results, 'quien propone y quien vota calculan lo mismo');
    book.push({ block: b, commit: cm });
    for (const t of b.txs) nonces.set(t.from, t.nonce);
    return { receipts: exec.receipts, included: exec.included, rejected: exec.rejected, block: b, line: Buffer.byteLength(JSON.stringify({ block: b, commit: cm, fx: exec.fx })) }; // line: lo que ocupa el bloque en el libro de un nodo
  };
  const call = (w, method, args, opts = {}) => block([tx(w, method, args, opts)], opts.after).receipts[0] ?? { ok: false, error: 'not_included' };
  // Un bloque armado a mano por un proponente tramposo: las operaciones que él quiera, tal cual.
  const forged = (txs) => { const b = { chain: 'test', height: k.height + 1, prev: k.lastHash, time: now + 1000, proposer: node.address, lastCommit: k.lastCommit, txs, results: 'f'.repeat(64) }; b.hash = blockHash(b); return b; };
  const refused = (txs, why) => assert.throws(() => twin.validate(forged(txs), { checkTime: false }), why, 'un bloque así no lo vota nadie');
  const reload = () => { const x = new Kernel(genesis); for (const { block: b, commit: cm } of book) x.commit(b, x.validate(b, { checkTime: false }), cm); return x; };
  // Todo el estado, para comprobar que algo «no ha dejado rastro»: ni un registro distinto.
  const state = () => sha256(JSON.stringify([k.height, k.results, [...k.kv].sort(([a], [b]) => (a < b ? -1 : 1))]));
  // Las cuentas, exactas: lo emitido = saldos + bloqueado + stake + colas + ofertas + rendimiento por cobrar + fondo de entregas.
  const audit = (when) => {
    let sum = 0;
    for (const [key, raw] of k.kv) {
      const v = JSON.parse(raw);
      if (key.startsWith('root/bal:')) { assert.ok(Number.isSafeInteger(v) && v >= 0, `${when}: saldo inválido en ${key}: ${v}`); sum += v; }
      else if (key.startsWith('root/locks:')) sum += v.bal;
      else if (key.startsWith('root/unbond:')) for (const e of v) sum += e.amount;
      else if (key.startsWith('root/offer:')) sum += v.amount;
      else if (key.startsWith('root/prop:') && v.status === 'open') sum += v.deposit ?? 0;
      else if (key === 'root/rewards_pool') sum += v;
      else if (key === 'root/handout') { assert.ok([v.pool, v.given, v.count, v.last].every((x) => Number.isSafeInteger(x) && x >= 0), `${when}: registro del fondo inválido: ${raw}`); sum += v.pool; }
    }
    assert.equal(sum + (k.get('root', 'staked_total') ?? 0), k.get('root', 'supply'), `${when}: lo que existe no coincide con lo emitido`);
  };
  const set = (data) => assert.equal(call(founder, 'propose', { kind: 'params', data }).result?.status, 'passed', 'el fundador tiene todo el stake: lo que propone se aplica');
  return { k, twin, founder, node, tx, block, call, forged, refused, reload, state, audit, set, book, time: () => now };
}

console.log('\n▸ Pedir tokens: el fondo de entregas (versión 4 del protocolo)');
{
  const H = 3_600_000;
  const ROOT_SRC = fileURLToPath(new URL('../root', import.meta.url));
  // Unas reglas con el fichero de «pedir tokens» cambiado (o quitado): para probar lo que garantiza el núcleo por sí
  // solo, diga lo que diga ese fichero, y una red cuyas reglas todavía no conocen la operación.
  const rootWith = (edit) => { const e = dirEntries(ROOT_SRC); const src = edit(Buffer.from(e['logic/handout.js']).toString('utf8')); if (src === null) delete e['logic/handout.js']; else e['logic/handout.js'] = Buffer.from(src); return zipFiles(e, false); };
  // 1) Con el ajuste a 0 (como nace una red) no se puede pedir, aunque el fondo tenga tokens.
  {
    const g = pocket();
    const ana = newWallet();
    assert.deepEqual([g.k.params().handoutAmount, g.k.params().handoutHours, g.k.protocolAt()], [0, 24, K.PROTOCOL], 'de fábrica: desactivado, y la red nace en la versión vigente del software');
    assert.equal(g.call(g.founder, 'handout_fund', { amount: 5 * U }).ok, true);
    const before = g.state();
    assert.deepEqual(g.k.claimProblem(g.tx(ana, 'handout_claim')), { code: 'handout_off' }, 'la cola de un nodo no la admite');
    assert.equal(g.call(ana, 'handout_claim').error, 'not_included', 'quien propone no la incluye');
    g.refused([g.tx(ana, 'handout_claim')], /handout_off/);
    assert.equal(g.state(), before, 'y no ha cambiado ni un registro');
    ok('con el ajuste a 0 no se puede pedir: la petición no entra en la cola ni en un bloque, haya o no fondo');
  }

  // 2) Primera petición, intervalo, fondo, ajustes por votación.
  {
    const g = pocket();
    const { k, founder, node } = g;
    const ana = newWallet(), bea = newWallet(), cam = newWallet();
    g.set({ handoutAmount: 2 * U, handoutHours: 6 });
    assert.deepEqual(k.claimProblem(g.tx(ana, 'handout_claim')), { code: 'handout_empty' }, 'activado, pero el fondo está vacío');
    assert.equal(g.call(ana, 'handout_claim').error, 'not_included');
    let r = g.call(founder, 'handout_fund', { amount: 5 * U });
    assert.deepEqual([r.ok, r.result, r.events], [true, { pool: 5 * U }, [{ type: 'move', from: founder.address, to: 'handout', amount: 5 * U, why: 'handout_fund' }]]);
    assert.ok(r.fee > 0, 'dotar es una operación corriente: paga su comisión');
    assert.deepEqual(k.get('root', 'handout'), { pool: 5 * U, given: 0, count: 0, last: 0 });
    g.audit('tras dotar');

    // Primera entrega: a una wallet que no ha existido nunca, sin saldo.
    const net0 = () => k.get('root', 'supply') - (k.get('root', 'rewards_pool') ?? 0); // lo emitido, sin el rendimiento del stake que se emite en cada bloque
    const supply = net0(), burned = k.get('root', 'burned'), tips = k.balance(node.address), donor = k.balance(founder.address);
    assert.deepEqual([k.balance(ana.address), k.nonce(ana.address)], [0, 0]);
    assert.equal(k.claimProblem(g.tx(ana, 'handout_claim')), null, 'la cola la admite');
    r = g.call(ana, 'handout_claim');
    assert.deepEqual([r.ok, r.fee, r.burned, r.tip], [true, 0, 0, 0], 'no paga comisión: ni base ni cómputo');
    assert.deepEqual(r.events, [{ type: 'move', from: 'handout', to: ana.address, amount: 2 * U, why: 'handout' }], 'queda en el libro como una entrega');
    assert.deepEqual(r.result, { amount: 2 * U, next: k.time + 6 * H });
    assert.ok(r.gas > 0 && r.gas < K.HANDOUT_GAS * 0.3, `el cómputo de la petición es mínimo y tiene margen: ${r.gas} de ${K.HANDOUT_GAS}`);
    assert.deepEqual([k.balance(ana.address), k.nonce(ana.address)], [2 * U, 1], 'recibe exactamente lo que dice el ajuste; su nonce avanza como siempre');
    assert.deepEqual(k.get('root', 'handout'), { pool: 3 * U, given: 2 * U, count: 1, last: k.time }, 'el registro: saldo del fondo, total entregado, número de entregas y hora de la última');
    assert.deepEqual([net0(), k.get('root', 'burned'), k.balance(node.address), k.balance(founder.address)], [supply, burned, tips, donor], 'ni se crea ni se destruye nada, y no le cuesta a quien propone ni a quien dotó');
    g.audit('tras la primera entrega');
    ok('primera petición: entrega exacta y sin comisión a una wallet con saldo 0; el registro y el suministro cuadran al token');

    // Segunda petición antes de tiempo: de la misma wallet o de otra, no existe.
    const until = k.get('root', 'handout').last + 6 * H;
    for (const [w, opts] of [[ana, {}], [bea, {}], [ana, { after: 6 * H - 5000 }], [bea, { after: 1 }]]) {
      const before = g.state();
      const t = g.tx(w, 'handout_claim');
      assert.equal(g.block([t], opts.after).block, null, 'no entra en ningún bloque');
      assert.deepEqual(k.claimProblem(t, g.time()), { code: 'handout_wait', detail: { until } }, 'la cola dice hasta cuándo');
      g.refused([t], /handout_wait/);
      assert.equal(g.state(), before, 'no ha cambiado ni un registro: ni el fondo, ni el proponente, ni quien dotó, ni el nonce de quien pide');
    }
    // No se repite una petición ya atendida (su nonce ya pasó), ni vale adelantar el nonce.
    assert.deepEqual(k.claimProblem(g.tx(ana, 'handout_claim', {}, { nonce: 1 }), until + 1).code, 'bad_nonce');
    assert.deepEqual(k.claimProblem(g.tx(bea, 'handout_claim', {}, { nonce: 2 }), until + 1).code, 'bad_nonce');
    // Pasado el intervalo, vale: y entra UNA, aunque lleguen varias a la vez.
    const many = [bea, cam, ana].map((w) => g.tx(w, 'handout_claim'));
    const out = g.block(many, 10_000);
    assert.deepEqual([out.included.length, out.rejected.length, out.included[0].from, out.receipts[0].ok], [1, 2, bea.address, true], 'de tres peticiones válidas a la vez entra la primera; las otras dos se descartan');
    assert.deepEqual([k.balance(bea.address), k.balance(cam.address), k.nonce(cam.address), k.balance(ana.address), k.nonce(ana.address)], [2 * U, 0, 0, 2 * U, 1], 'las descartadas no dejan rastro');
    assert.deepEqual(k.get('root', 'handout'), { pool: 1 * U, given: 4 * U, count: 2, last: k.time });
    g.audit('tras la segunda entrega');
    ok('segunda petición antes de tiempo, de la misma wallet o de otra: no entra en el libro ni cuesta nada a nadie; pasado el intervalo vale, y de varias a la vez entra una');

    // Fondo insuficiente: queda 1 y la entrega es de 2.
    const t3 = g.tx(cam, 'handout_claim');
    let before = g.state();
    assert.equal(g.block([t3], 7 * H).block, null);
    assert.deepEqual(k.claimProblem(t3, g.time()), { code: 'handout_empty' });
    g.refused([t3], /handout_empty/);
    assert.equal(g.state(), before);
    // Fondo exacto: se entrega y queda a 0.
    assert.equal(g.call(founder, 'handout_fund', { amount: 1 * U }).ok, true);
    r = g.call(cam, 'handout_claim');
    assert.deepEqual([r.ok, r.fee, k.balance(cam.address), k.get('root', 'handout').pool, k.get('root', 'handout').given, k.get('root', 'handout').count], [true, 0, 2 * U, 0, 6 * U, 3]);
    before = g.state();
    assert.equal(g.call(newWallet(), 'handout_claim', {}, { after: 7 * H }).error, 'not_included', 'fondo vacío: no se entrega');
    assert.equal(g.state(), before);
    g.audit('con el fondo a cero');
    ok('fondo insuficiente o vacío: no se entrega nada; fondo exacto: se entrega y queda a 0');

    // Los ajustes cambian por votación y surten efecto en la petición siguiente.
    assert.equal(g.call(founder, 'handout_fund', { amount: 50 * U }).ok, true);
    g.set({ handoutAmount: 5 * U }); // subir la cantidad
    const dan = newWallet(), eli = newWallet(), fer = newWallet();
    assert.deepEqual([g.call(dan, 'handout_claim', {}, { after: 7 * H }).result?.amount, k.balance(dan.address)], [5 * U, 5 * U], 'subir X: la entrega siguiente es de la cantidad nueva');
    g.set({ handoutHours: 1 }); // acortar el intervalo
    assert.equal(g.call(eli, 'handout_claim', {}, { after: 30 * 60_000 }).error, 'not_included', 'a la media hora aún no');
    assert.equal(g.call(eli, 'handout_claim', {}, { after: 31 * 60_000 }).ok, true, 'cambiar H: con una hora basta');
    g.set({ handoutHours: 48 }); // alargarlo
    assert.equal(g.call(fer, 'handout_claim', {}, { after: 47 * H }).error, 'not_included', 'con H = 48, a las 47 horas aún no');
    g.set({ handoutAmount: 0 }); // desactivar
    const off = g.state();
    assert.deepEqual([g.call(fer, 'handout_claim', {}, { after: 100 * H }).error, k.claimProblem(g.tx(fer, 'handout_claim'), g.time())], ['not_included', { code: 'handout_off' }], 'bajar a 0: no se puede pedir');
    assert.equal(g.state(), off);
    assert.equal(k.get('root', 'handout').pool, 40 * U, 'lo que queda en el fondo sigue ahí');
    assert.equal(g.call(founder, 'propose', { kind: 'params', data: { handoutAmount: 1001 * U } }).error, 'param_out_of_range', 'la cantidad tiene un máximo');
    assert.equal(g.call(founder, 'propose', { kind: 'params', data: { handoutHours: 0 } }).error, 'param_out_of_range', 'el intervalo es de una hora como poco');
    g.audit('tras cambiar los ajustes');
    assert.equal(g.reload().results, k.results, 'recargar el libro desde cero da el mismo estado');
    ok('los ajustes se cambian por votación y surten efecto: subir la cantidad, cambiar el intervalo, bajar a 0');
  }

  // 3) Un proponente malicioso: lo que un nodo honrado no incluiría, él lo mete a mano. Ningún bloque así se vota.
  {
    const g = pocket({ params: { handoutAmount: 1 * U, handoutHours: 1 } });
    const { k, founder } = g;
    assert.equal(g.call(founder, 'handout_fund', { amount: 100 * U }).ok, true);
    const a = newWallet(), b = newWallet();
    g.refused([g.tx(a, 'handout_claim'), g.tx(b, 'handout_claim')], /handout_taken/); // dos peticiones en un bloque
    g.refused([g.tx(a, 'handout_claim'), g.tx(founder, 'transfer', { to: b.address, amount: 1 }), g.tx(b, 'handout_claim')], /handout_taken/);
    // Cada forma de petición que no es exactamente la suya: con argumentos, con pago, con zip, con campos de más.
    const bad = [
      ['un argumento', g.tx(a, 'handout_claim', { x: 1 }), /bad_tx/], ['un importe', g.tx(a, 'handout_claim', { amount: 99 * U }), /bad_tx/], ['un destinatario', g.tx(a, 'handout_claim', { to: founder.address }), /bad_tx/],
      ['argumentos en lista', g.tx(a, 'handout_claim', []), /bad_tx/], ['argumentos en lista con algo', g.tx(a, 'handout_claim', [1]), /bad_tx/],
      ['un pago adjunto', g.tx(a, 'handout_claim', {}, { value: 5 }), /bad_tx/], ['un zip adjunto', g.tx(a, 'handout_claim', {}, { blob: GUESTBOOK.toString('base64') }), /bad_tx/],
      ['un zip vacío', { ...g.tx(a, 'handout_claim'), blob: '' }, /bad_tx/], ['la marca de borrada', g.tx(a, 'handout_claim', {}, { fields: { erased: true } }), /falta contenido|borrada mal formada/],
      ['una huella', g.tx(a, 'handout_claim', {}, { fields: { hash: 'a'.repeat(64) } }), /bad_tx/], ['un campo inventado', g.tx(a, 'handout_claim', {}, { fields: { nota: 'x'.repeat(2000) } }), /bad_tx/],
      ['un pago sin firmar', { ...g.tx(a, 'handout_claim'), value: 1 }, /bad_tx|bad_signature/], ['un nonce adelantado', g.tx(a, 'handout_claim', {}, { nonce: 2 }), /bad_nonce/],
      ['una firma ajena', { ...g.tx(a, 'handout_claim'), from: b.address }, /bad_signature/],
      // Ronda 19: la firma, en su forma exacta. Seguida de texto «verificaba» (Node deja de leer hexadecimal en el
      // primer carácter que no lo es) y ese texto entraba gratis en el libro; en mayúsculas daba otra huella.
      ['la firma seguida de 30 KB de relleno', ((t) => ({ ...t, sig: t.sig + 'Z' + 'relleno '.repeat(3700) }))(g.tx(a, 'handout_claim')), /bad_signature/],
      ['la firma seguida de más hexadecimal', ((t) => ({ ...t, sig: t.sig + 'ab' }))(g.tx(a, 'handout_claim')), /bad_signature/],
      ['la firma en mayúsculas', ((t) => ({ ...t, sig: t.sig.toUpperCase() }))(g.tx(a, 'handout_claim')), /bad_signature/],
      ['la firma con un espacio delante', ((t) => ({ ...t, sig: ' ' + t.sig }))(g.tx(a, 'handout_claim')), /bad_signature/],
    ];
    const before = g.state();
    for (const [what, t, why] of bad) {
      assert.equal(g.block([t]).block, null, `petición con ${what}: un nodo honrado no la incluye`);
      assert.notEqual(k.claimProblem(t, g.time()), null, `petición con ${what}: la cola no la admite`);
      g.refused([t], why);
      g.refused([g.tx(founder, 'transfer', { to: b.address, amount: 1 }), t], why);
    }
    assert.equal(g.state(), before, 'ninguna ha dejado rastro');
    // Lo mismo vale para cualquier operación desde la versión 4, también las que pagan: la firma tiene una sola forma.
    for (const mut of [(x) => x + 'Zrelleno', (x) => x.toUpperCase(), (x) => x + '00']) {
      const t = g.tx(founder, 'transfer', { to: b.address, amount: 1 }); t.sig = mut(t.sig);
      assert.equal(g.block([t]).block, null); g.refused([t], /bad_signature/);
    }
    assert.equal(g.state(), before, 'ni una transferencia con la firma en otra forma deja rastro');
    assert.equal(g.call(a, 'handout_claim').ok, true, 'y la petición bien formada sí entra');
    g.refused([g.tx(b, 'handout_claim')], /handout_wait/); // una que no prospera, sola en su bloque
    g.audit('tras los bloques tramposos');
    ok(`un bloque con dos peticiones, o con una que no prospera, o con una petición que lleva algo de más (${bad.length} formas): no lo vota nadie, y no se escribe nada gratis`);

    // Durante una parada de emergencia la red solo admite gobierno y denuncias: tampoco se entrega, y la petición
    // no entra en el libro como operación fallida (que es lo que les pasa a las demás operaciones durante la parada).
    {
      const h = pocket({ params: { handoutAmount: 1 * U, handoutHours: 1 } });
      assert.equal(h.call(h.founder, 'handout_fund', { amount: 5 * U }).ok, true);
      const reason = 'Motivo desarrollado para que la parada sea válida: se describe qué ocurre, a qué afecta y qué se pretende hacer con ello.';
      assert.equal(h.call(h.founder, 'propose', { kind: 'halt', data: { category: 'other', reason } }).result?.status, 'passed');
      const w = newWallet(), t = h.tx(w, 'handout_claim');
      const stopped = h.state();
      assert.equal(h.block([t]).block, null);
      assert.equal(h.k.claimProblem(t, h.time()).code, 'halted');
      h.refused([t], /halted/);
      assert.equal(h.state(), stopped);
      assert.deepEqual([h.call(h.founder, 'handout_fund', { amount: U }).error, h.k.get('root', 'handout').pool], ['halted', 5 * U], 'dotar, durante la parada: operación corriente rechazada, que paga su comisión');
      assert.equal(h.call(w, 'handout_claim', {}, { after: 3 * H }).ok, true, 'terminada la parada, vale');
      h.audit('tras la parada');
    }
    ok('durante una parada de emergencia tampoco se entrega: la petición no existe; al terminar, vale');

    // Lo que garantiza el núcleo por sí solo: con unas reglas que entregasen sin mirar el intervalo, sigue entrando
    // una sola petición por bloque (y las siguientes del mismo bloque no se llegan a ejecutar).
    const loose = pocket({ params: { handoutAmount: 1 * U, handoutHours: 1 }, rootZip: rootWith((src) => { const out = src.replace("if (h.count > 0 && ctx.time < next) fail('handout_wait', { until: next });", ''); assert.notEqual(out, src); return out; }) });
    assert.equal(loose.call(loose.founder, 'handout_fund', { amount: 100 * U }).ok, true);
    const ws = Array.from({ length: 5 }, () => newWallet());
    const one = loose.block(ws.map((w) => loose.tx(w, 'handout_claim')));
    assert.deepEqual([one.included.length, one.rejected.length, loose.k.get('root', 'handout').count], [1, 4, 1]);
    loose.refused(ws.slice(1, 3).map((w) => loose.tx(w, 'handout_claim')), /handout_taken/);
    assert.equal(loose.block(ws.slice(1).map((w) => loose.tx(w, 'handout_claim'))).included.length, 1, 'en el bloque siguiente, otra (ahí el ritmo lo ponen las reglas)');
    ok('como mucho una petición por bloque lo impone el núcleo, digan lo que digan las reglas; una por intervalo, las reglas');
  }

  // 4) Tipos raros y campos de más en la dotación: rechazo sin efecto sobre el fondo.
  {
    const g = pocket({ params: { handoutAmount: 1 * U, handoutHours: 1 } });
    const { k, founder } = g;
    assert.equal(g.call(founder, 'handout_fund', { amount: 3 * U }).ok, true);
    const pool = () => k.get('root', 'handout').pool;
    let n = 0;
    for (const amount of [[5 * U], [5 * U, 5 * U], String(5 * U), '5', 5.5, -5 * U, -1, 0, 1e30, 2 ** 53, Number.MAX_SAFE_INTEGER + 2, null, true, false, {}, { amount: 5 * U }, '']) {
      const r = g.call(founder, 'handout_fund', { amount });
      assert.deepEqual([r.ok, r.error, pool()], [false, 'bad_amount', 3 * U], `importe ${JSON.stringify(amount)}`);
      g.audit(`handout_fund con importe ${JSON.stringify(amount)}`); n += 1;
    }
    assert.deepEqual([g.call(founder, 'handout_fund', {}).error, g.call(founder, 'handout_fund', { amount: Number.MAX_SAFE_INTEGER }).error, pool()], ['bad_amount', 'insufficient_funds', 3 * U], 'sin importe, o con más de lo que hay');
    for (const args of [{ amount: U, to: founder.address }, { amount: U, pool: 0 }, { amount: U, given: 9 }, { amount: U, extra: null }, [U], [{ amount: U }]]) {
      const r = g.call(founder, 'handout_fund', args);
      assert.ok(r.error === 'bad_args' || r.error === 'not_included', `argumentos ${JSON.stringify(args)}: ${r.error}`);
      assert.equal(pool(), 3 * U); n += 1;
    }
    for (const extra of [{ value: 5 }, { blob: GUESTBOOK.toString('base64') }, { fields: { erased: true } }, { fields: { hash: 'a'.repeat(64) } }, { fields: { blobHash: 'a'.repeat(64) } }, { fields: { nota: 1 } }]) {
      const t = g.tx(founder, 'handout_fund', { amount: U }, extra);
      assert.equal(g.block([t]).block, null, `dotación con ${JSON.stringify(Object.keys(extra))}: no entra en el bloque`);
      g.refused([t], /bad_tx|falta contenido|borrada mal formada/); // (un bloque con una operación «borrada» solo se comprueba con un acta, que una propuesta no trae)
      assert.equal(pool(), 3 * U); n += 1;
    }
    // Una wallet sin saldo no puede dotar (ni pagar la comisión): dotar no es gratis.
    assert.equal(g.call(newWallet(), 'handout_fund', { amount: 1 }).error, 'not_included');
    // Y el fondo no es una cuenta: no se le puede enviar por otra vía ni sacar nada de él.
    assert.equal(g.call(founder, 'transfer', { to: 'handout', amount: U }).error, 'bad_recipient');
    assert.equal(g.call(founder, 'handout_fund', { amount: 1 }).ok, true, 'un importe válido, por pequeño que sea, sí');
    assert.equal(pool(), 3 * U + 1);
    g.audit('tras los importes raros');
    assert.equal(g.reload().results, k.results);
    ok(`${n} dotaciones con listas, textos, decimales, negativos, importes enormes, argumentos, pago, zip o campos de más: ninguna toca el fondo y las cuentas siguen exactas`);
  }

  // 5) Antes de la versión 4 nada de esto existe; y los dos órdenes de adopción (reglas antes que protocolo, y al revés).
  {
    // Reglas nuevas en una red que sigue en la versión 3.
    const g = pocket({ protocol: 3, params: { handoutAmount: 1 * U, handoutHours: 1 } });
    const { k, founder } = g;
    const rich = newWallet(), poor = newWallet();
    g.call(founder, 'transfer', { to: rich.address, amount: 10 * U });
    assert.deepEqual([k.protocolAt(), k.claimsFree()], [3, false]);
    let r = g.call(founder, 'handout_fund', { amount: 5 * U });
    assert.deepEqual([r.ok, r.error, r.detail, k.get('root', 'handout')], [false, 'no_method', { method: 'handout_fund' }, undefined], 'dotar: la operación no existe');
    assert.ok(r.fee > 0, 'se cobra como cualquier operación fallida de una versión anterior');
    r = g.call(rich, 'handout_claim');
    assert.deepEqual([r.ok, r.error, r.fee > 0, k.balance(rich.address) < 10 * U], [false, 'no_method', true, true], 'pedir, con saldo: operación desconocida que paga su comisión, como siempre');
    assert.equal(g.call(poor, 'handout_claim').error, 'not_included', 'pedir, sin saldo: no puede pagar, no entra');
    g.refused([g.tx(poor, 'handout_claim')], /cannot_pay_fee/);
    assert.equal(k.get('root', 'handout'), undefined);
    g.audit('versión 3 con reglas nuevas');
    const at3 = g.reload();
    assert.deepEqual([at3.results, at3.height], [k.results, k.height], 'un libro en la versión 3 se recarga igual');
    // La red vota pasar a la 4: desde ese bloque, y no antes, las dos operaciones valen.
    const at = k.height + 25;
    assert.equal(g.call(founder, 'propose', { kind: 'protocol', data: { version: 4, height: at } }).result.status, 'passed');
    for (let i = 0; i < 26; i++) assert.equal(g.call(rich, 'transfer', { to: founder.address, amount: 1 }).ok, true);
    assert.deepEqual([k.protocolAt(undefined, undefined, k.time), g.call(poor, 'handout_claim').error], [3, 'not_included'], 'pasada la altura pero no el día de margen: sigue sin existir');
    assert.equal(g.call(rich, 'transfer', { to: founder.address, amount: 1 }, { after: 24 * H }).ok, true);
    assert.deepEqual([k.protocolAt(undefined, undefined, k.time), k.get('root', 'protocol').version, k.claimsFree(g.time())], [4, 4, true]);
    assert.equal(g.call(founder, 'handout_fund', { amount: 5 * U }).ok, true);
    r = g.call(poor, 'handout_claim');
    assert.deepEqual([r.ok, r.fee, k.balance(poor.address)], [true, 0, 1 * U], 'activada la 4, la wallet sin saldo recibe su entrega');
    r = g.call(rich, 'handout_claim');
    assert.equal(r.error, 'not_included', 'y una petición fuera de plazo ya no se cobra: no existe');
    g.audit('tras activar la 4');
    assert.equal(g.reload().results, k.results, 'el libro, con el cambio de versión dentro, se recarga igual');
    ok('en la versión 3 las dos operaciones no existen (reglas nuevas con protocolo viejo: se niegan limpiamente); al activarse la 4 empiezan a valer; el libro se recarga igual');

    // El otro orden: protocolo 4 con unas reglas que todavía no las conocen.
    const old = pocket({ rootZip: rootWith(() => null) });
    const z = newWallet();
    assert.deepEqual([old.k.protocolAt(), old.k.claimProblem(old.tx(z, 'handout_claim'))], [K.PROTOCOL, { code: 'no_method', detail: { method: 'handout_claim' } }]);
    assert.equal(old.call(z, 'handout_claim').error, 'not_included', 'pedir: las reglas no la conocen, así que no prospera, así que no existe');
    old.refused([old.tx(z, 'handout_claim')], /no_method/);
    r = old.call(old.founder, 'handout_fund', { amount: U });
    assert.deepEqual([r.ok, r.error, r.fee > 0], [false, 'no_method', true], 'dotar: operación desconocida, pagada');
    // Llegan las reglas por votación (propose upgrade root): desde entonces funciona.
    r = old.call(old.founder, 'propose', { kind: 'upgrade', data: { codeHash: sha256(ROOT_ZIP), size: ROOT_ZIP.length } }, { blob: ROOT_ZIP.toString('base64') });
    assert.equal(r.result?.status, 'passed', r.error);
    old.set({ handoutAmount: 1 * U });
    assert.equal(old.call(old.founder, 'handout_fund', { amount: 2 * U }).ok, true);
    assert.deepEqual([old.call(z, 'handout_claim').ok, old.k.balance(z.address)], [true, 1 * U]);
    old.audit('protocolo 4 y reglas después');
    assert.equal(old.reload().results, old.k.results);
    ok('protocolo 4 con reglas que aún no conocen la operación: pedir no existe y dotar falla pagando; con las reglas nuevas, funciona');
  }

  // 6) Una red nacida antes de estos ajustes los incorpora al instalar las reglas, con sus valores de fábrica.
  {
    const drop = (o) => Object.fromEntries(Object.entries(o).filter(([key]) => !key.startsWith('handout')));
    const founder = newWallet(), node = newWallet();
    const k = new Kernel({ chain: 'test', time: 1_800_000_000_000, founder: founder.address, protocol: 3, params: drop(PARAMS), meta: drop(PARAMS_META), alloc: { [founder.address]: 10_000 * U }, validators: { [node.address]: 5000 * U }, rootBlob: ROOT_ZIP.toString('base64') });
    assert.deepEqual([k.get('root', 'params').handoutAmount, k.get('root', 'params_meta').handoutAmount, k.params().handoutAmount, k.params().handoutHours], [undefined, undefined, 0, 24], 'sin el ajuste en su estado, vale el de fábrica: desactivado');
    const { block, exec } = k.build([signTx('test', { service: 'root', method: 'transfer', args: { to: node.address, amount: 1 }, nonce: 1 }, founder)], node.address, k.time + 1000);
    k.commit(block, exec, { round: 0, sigs: [] });
    assert.deepEqual([k.get('root', 'params').handoutAmount, k.get('root', 'params').handoutHours, k.get('root', 'params_meta').handoutAmount, k.get('root', 'params_meta').handoutHours],
      [0, 24, { def: 0, min: 0, max: 1000 * U, group: 'handout', kind: 'token' }, { def: 24, min: 1, max: 8760, group: 'handout', kind: 'int' }]);
    assert.deepEqual([k.get('root', 'params_meta').handoutAmount, k.get('root', 'params_meta').handoutHours], [PARAMS_META.handoutAmount, PARAMS_META.handoutHours], 'los mismos límites que en una red nueva');
    ok('una red anterior recibe los dos ajustes con el primer bloque de las reglas nuevas, desactivados, y puede votarlos');
  }

  // 7) Fuzz contable con las dos operaciones mezcladas con el resto: invariantes exactos tras cada bloque, un segundo
  //    núcleo validando cada bloque, y el libro recargado desde cero al final.
  {
    const g = pocket({ params: { handoutAmount: 1 * U, handoutHours: 1 } });
    const { k, founder, node } = g;
    let seed = 20261128;
    const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
    const pick = (list) => list[Math.floor(rnd() * list.length)];
    const wallets = Array.from({ length: 10 }, () => newWallet());
    for (const w of wallets.slice(0, 5)) g.call(founder, 'transfer', { to: w.address, amount: 200 * U });
    const weird = () => pick([[U], String(U), 1.5, -U, 0, 1e30, null, true, {}]);
    let funded = 0, given = 0, count = 0, lastAt = 0, blocks = 0, tried = 0, refusedClaims = 0;
    const BLOCKS = 350;
    for (let i = 0; i < BLOCKS; i++) {
      const used = new Set();
      const txs = [];
      const n = 1 + Math.floor(rnd() * 5);
      for (let j = 0; j < n; j++) {
        const w = rnd() < 0.15 ? newWallet() : rnd() < 0.2 ? founder : pick(wallets);
        if (used.has(w.address)) continue;
        used.add(w.address);
        const x = rnd();
        if (x < 0.34) txs.push(g.tx(w, 'handout_claim', rnd() < 0.08 ? { amount: U } : {}, rnd() < 0.05 ? { value: 1 } : {}));
        else if (x < 0.50) txs.push(g.tx(w, 'handout_fund', { amount: rnd() < 0.25 ? weird() : 1 + Math.floor(rnd() * 3 * U) }));
        else if (x < 0.72) txs.push(g.tx(w, 'transfer', { to: pick(wallets).address, amount: rnd() < 0.1 ? weird() : 1 + Math.floor(rnd() * 5 * U) }));
        else if (x < 0.82) txs.push(g.tx(w, 'stake', { node: node.address, amount: (1 + Math.floor(rnd() * 3)) * U }));
        else if (x < 0.88) txs.push(g.tx(w, 'unstake', { node: node.address, amount: 1 * U }));
        else if (x < 0.92) txs.push(g.tx(w, 'withdraw', {}));
        else if (x < 0.96) { if (w !== founder && used.has(founder.address)) continue; used.add(founder.address); txs.push(g.tx(founder, 'propose', { kind: 'params', data: rnd() < 0.5 ? { handoutAmount: pick([0, U / 2, U, 3 * U]) } : { handoutHours: pick([1, 2, 5]) } })); }
        else txs.push(g.tx(w, 'handout_claim'));
      }
      tried += txs.length;
      const out = g.block(txs, pick([1000, 5000, 20 * 60_000, 61 * 60_000, 3 * H]));
      if (!out.block) continue;
      blocks += 1;
      let claimsHere = 0;
      out.included.forEach((t, idx) => {
        const r = out.receipts[idx];
        if (t.method === 'handout_fund' && r.ok) funded += t.args.amount;
        if (t.method !== 'handout_claim') return;
        claimsHere += 1;
        assert.deepEqual([r.ok, r.fee, r.burned, r.tip], [true, 0, 0, 0], 'toda petición que entra en un bloque entrega, y gratis');
        assert.ok(r.result.amount > 0 && Object.keys(t.args).length === 0 && t.value === undefined);
        assert.ok(count === 0 || out.block.time - lastAt >= 1 * H, 'nunca dos entregas a menos de una hora, que es el intervalo mínimo');
        given += r.result.amount; count += 1; lastAt = out.block.time;
      });
      refusedClaims += out.rejected.filter((t) => t.method === 'handout_claim').length;
      assert.ok(claimsHere <= 1, 'como mucho una petición por bloque');
      const h = k.get('root', 'handout') ?? { pool: 0, given: 0, count: 0, last: 0 };
      assert.deepEqual([h.pool, h.given, h.count, h.last], [funded - given, given, count, lastAt], `bloque ${k.height}: el registro del fondo no coincide con lo dotado y lo entregado`);
      g.audit(`bloque ${k.height}`);
    }
    assert.ok(count >= 10 && funded > 0 && refusedClaims > 50, `el fuzz tiene que ejercitar entregas (${count}), dotaciones y peticiones descartadas (${refusedClaims})`);
    // El libro no contiene ni una petición que no entregase.
    for (const { block } of g.book) assert.ok(block.txs.filter((t) => t.method === 'handout_claim').length <= 1);
    const again = g.reload();
    assert.deepEqual([again.results, again.height, g.twin.results], [k.results, k.height, k.results], 'proponer, votar y recargar desde cero dan el mismo estado');
    ok(`fuzz contable: ${blocks} bloques con ${tried} operaciones mezcladas (${count} entregas, ${refusedClaims} peticiones descartadas sin rastro): cuentas exactas tras cada bloque; proponer = votar = recargar`);
  }
}

console.log('\n▸ Lo que ocupa una operación en el libro se paga (versión 5 del protocolo, docs/adr/0050)');
{
  const H = 3_600_000;
  const PAD = 'x'.repeat(30 * 1024); // 30 KB de relleno en un argumento que ninguna regla mira
  const kb = (tx) => Math.ceil(txBytes(tx) / 1024);
  // Bytes de lo que una operación deja en su recibo al salir del sandbox: el resultado, o el error y su detalle. Desde
  // la versión 5 consumen cómputo, una unidad por byte.
  const exit = (r) => (r.ok ? jsonBytes(r.result ?? null) : Buffer.byteLength(r.error) + (r.detail === undefined ? 0 : jsonBytes(r.detail)));
  // Los ajustes de comisión de estas pruebas son los de fábrica: las cifras de abajo son las de una red recién creada.
  for (const key of ['baseFee', 'gasPrice', 'gasLimit', 'burnPct', 'storagePerKb']) assert.equal(PARAMS[key], DEFAULT_PARAMS[key]);
  const { baseFee, storagePerKb, burnPct } = DEFAULT_PARAMS;
  // Con qué necesidad rechaza un bloque el núcleo que valida (lo que exige de verdad la red).
  const needOf = (g, tx) => { try { g.twin.validate(g.forged([tx]), { checkTime: false }); } catch (e) { return e.code === 'cannot_pay_fee' ? e.detail.need : e.code ?? e.message; } return null; };
  const evidence = (g, who, round, extra = {}) => { const v = (b) => { const x = { t: 'precommit', height: 1, round, block: b, from: who.address }; return { ...x, sig: sign(voteBody('test', x), who), ...extra }; }; return { a: v('a'.repeat(64)), b: v('b'.repeat(64)) }; };

  // 1) El ataque medido en PENDIENTES.md, antes y después: relleno en un argumento, y método inexistente con 30 KB.
  {
    const run = (protocol) => {
      const g = pocket({ protocol });
      const w = newWallet();
      g.call(g.founder, 'transfer', { to: w.address, amount: 100 * U });
      const one = (method, args) => { const tx = g.tx(w, method, args); const b = g.block([tx]); return { tx, r: b.receipts[0] }; };
      const plain = one('transfer', { to: newWallet().address, amount: 1 });
      const padded = one('transfer', { to: newWallet().address, amount: 1, relleno: PAD });
      const ghost = one('no_existe', { relleno: PAD });
      g.audit(`ataque en la versión ${protocol}`);
      assert.equal(g.reload().results, g.k.results);
      return { g, plain, padded, ghost };
    };
    const v4 = run(4), v5 = run(5);
    // Versión 4 (lo que había): el relleno no cuesta nada.
    assert.deepEqual([v4.plain.r.ok, v4.padded.r.ok, v4.ghost.r.ok, v4.ghost.r.error], [true, true, false, 'no_method']);
    assert.equal(v4.padded.r.fee, v4.plain.r.fee, 'versión 4: la transferencia con 30 KB de relleno cuesta lo mismo que sin él');
    assert.equal(v4.ghost.r.fee, baseFee, 'versión 4: 30 KB en un método que no existe cuestan la comisión base');
    const perToken4 = Math.round((txBytes(v4.ghost.tx) / v4.ghost.r.fee) * U / 1e6);
    assert.ok(perToken4 > 290 && perToken4 < 320, `versión 4: un token compraba unos 300 MB de libro (${perToken4})`);
    // Versión 5: las mismas tres operaciones hacen lo mismo y gastan el mismo cómputo, y cada una paga lo que ocupa.
    assert.deepEqual([v5.plain.r.ok, v5.padded.r.ok, v5.ghost.r.ok, v5.ghost.r.error], [true, true, false, 'no_method']);
    assert.deepEqual([v5.plain.r.gas, v5.padded.r.gas, v5.ghost.r.gas], [v4.plain.r.gas + exit(v5.plain.r), v4.padded.r.gas + exit(v5.padded.r), exit(v5.ghost.r)], 'el tamaño no sale del presupuesto de cómputo: el cómputo solo sube en los bytes del recibo (resultado o error), que no dependen del relleno');
    assert.deepEqual([v5.padded.r.gas, exit(v5.plain.r), exit(v5.ghost.r)], [v5.plain.r.gas, 20, 31]);
    assert.deepEqual([kb(v5.plain.tx), kb(v5.padded.tx), kb(v5.ghost.tx)], [1, 31, 31]);
    assert.equal(v5.plain.r.fee, v4.plain.r.fee + 20 + 1 * storagePerKb, 'una transferencia normal ocupa menos de 1 KB: paga 1 KB (y 20 unidades por su resultado)');
    assert.equal(v5.padded.r.fee, v4.padded.r.fee + 20 + 31 * storagePerKb, 'con 30 KB de relleno paga 31 KB');
    assert.equal(v5.ghost.r.fee, baseFee + 31 + 31 * storagePerKb, 'el método que no existe falla y paga igual sus 31 KB (y los 31 bytes de su error)');
    for (const x of [v5.plain, v5.padded, v5.ghost]) assert.deepEqual([x.r.burned, x.r.tip], [Math.floor((x.r.fee * burnPct) / 100), x.r.fee - Math.floor((x.r.fee * burnPct) / 100)], 'mismo destino que la comisión y que el alojamiento del zip: una parte se destruye y el resto va a quien propone');
    // Cuánto libro compra un token, en el peor caso para la red: la operación que más bytes mete por unidad pagada.
    // Con c KB enteros se pagan baseFee + cómputo + c × storagePerKb por, como mucho, c × 1024 bytes: nunca más de
    // 1024 / storagePerKb bytes por unidad. Con los valores de fábrica, menos de 1 MB por token (antes, unos 300 MB).
    const bound = (1024 / storagePerKb) * U; // bytes por token
    assert.equal(bound, 1_024_000);
    let worst = 0;
    const g = v5.g, w = newWallet();
    g.call(g.founder, 'transfer', { to: w.address, amount: 100 * U });
    for (const n of [0, 1, 600, 700, 1024, 5000, 30 * 1024, 32 * 1024 - 400]) {
      const tx = g.tx(w, 'no_existe', { r: 'x'.repeat(n) });
      const r = g.block([tx]).receipts[0];
      assert.equal(r.fee, baseFee + exit(r) + kb(tx) * storagePerKb);
      worst = Math.max(worst, (txBytes(tx) / r.fee) * U);
    }
    assert.ok(worst < bound && worst > 0.95 * bound, `peor caso medido: ${Math.round(worst)} bytes por token`);
    // Lo que se mide son los bytes que se guardan, no los caracteres: 10.000 letras de tres bytes son 30 KB.
    const wide = g.tx(w, 'no_existe', { r: '中'.repeat(10_000) });
    assert.deepEqual([JSON.stringify(wide).length < 11_000, txBytes(wide), Buffer.byteLength(JSON.stringify(wide)), kb(wide)], [true, Buffer.byteLength(JSON.stringify(wide)), txBytes(wide), 30]);
    assert.equal(g.block([wide]).receipts[0].fee, baseFee + 31 + 30 * storagePerKb, 'se cobra por bytes reales (UTF-8), que es lo que ocupa la línea del libro');
    // Y el límite usa la misma medida: una operación que cabía por caracteres (32.368) pero ocupa 96 KB ya no entra,
    // ni en un bloque ni en la cola de un nodo. En la versión 4 entraba (y pagaba la comisión base).
    const fat = g.tx(w, 'no_existe', { r: '中'.repeat(32 * 1024 - 400) });
    assert.deepEqual([JSON.stringify(fat).length < 32 * 1024, kb(fat) > 90, g.k.tooBig(fat), g.block([fat]).block, needOf(g, fat)], [true, true, true, null, 'tx_too_big']);
    const room = 32 * 1024 - txBytes(g.tx(w, 'no_existe', { r: '' }));
    const edgeOk = g.tx(w, 'no_existe', { r: 'ñ' + 'x'.repeat(room - 2) }), edgeBig = g.tx(w, 'no_existe', { r: 'ñ' + 'x'.repeat(room - 1) });
    assert.deepEqual([txBytes(edgeOk), txBytes(edgeBig), g.k.tooBig(edgeOk), g.k.tooBig(edgeBig), needOf(g, edgeBig)], [32 * 1024, 32 * 1024 + 1, false, true, 'tx_too_big'], 'el límite es de 32.768 bytes exactos');
    assert.equal(g.block([edgeOk]).receipts[0].fee, baseFee + 31 + 32 * storagePerKb, 'la operación más grande posible paga 32 KB');
    const fat4 = v4.g.tx(v4.g.founder, 'no_existe', { r: '中'.repeat(32 * 1024 - 400) });
    assert.deepEqual([v4.g.k.tooBig(fat4), v4.g.block([fat4]).receipts[0].fee], [false, baseFee], 'versión 4: el límite contaba caracteres');
    assert.equal(v4.g.reload().results, v4.g.k.results);
    g.audit('tras medir el peor caso');
    assert.equal(g.reload().results, g.k.results);
    ok(`regresión del ataque: transferencia ${v4.plain.r.fee / U} → ${v5.plain.r.fee / U}; con 30 KB de relleno ${v4.padded.r.fee / U} → ${v5.padded.r.fee / U}; método inexistente con 30 KB ${v4.ghost.r.fee / U} → ${v5.ghost.r.fee / U}; 1 token compraba ~${perToken4} MB de libro y ahora, como mucho, ${(worst / 1e6).toFixed(3)} MB (cota: ${bound / 1e6})`);
  }

  // 2) Fijo y por adelantado: se conoce antes de ejecutar, se aparta con la comisión máxima, no lo puede gastar la
  //    lógica, y para entrar en un bloque hay que poder pagar comisión máxima + tamaño + zip. Lo que exige el bloque
  //    (validar), lo que deja entrar quien propone y lo que calcula la cola del nodo (kernel.due) son la misma cifra.
  {
    const g = pocket();
    const { k, founder } = g;
    const fund = (amount) => { const w = newWallet(); assert.equal(g.call(founder, 'transfer', { to: w.address, amount }).ok, true); return w; };
    const zip = CLUB, deploy = { codeHash: sha256(zip), size: zip.length };
    const cases = [
      ['transferencia', (w) => g.tx(w, 'transfer', { to: founder.address, amount: 1 })],
      ['transferencia con relleno', (w) => g.tx(w, 'transfer', { to: founder.address, amount: 1, relleno: PAD })],
      ['método inexistente con relleno', (w) => g.tx(w, 'no_existe', { relleno: PAD })],
      ['aportar stake', (w) => g.tx(w, 'stake', { node: g.node.address, amount: 1 })],
      ['votar', (w) => g.tx(w, 'vote', { id: 1, approve: true, relleno: 'ñ'.repeat(3000) })],
      ['publicar una app', (w) => g.tx(w, 'deploy', deploy, { blob: zip.toString('base64') })],
    ];
    for (const [name, make] of cases) {
      const probe = make(newWallet());
      const due = k.due(probe, undefined, 5);
      const blob = k.blobCost(probe);
      assert.equal(due, k.maxFee(undefined, 'root', probe.method, 5) + Math.ceil(txBytes(probe) / 1024) * storagePerKb + blob, name);
      assert.equal(k.due(probe), due, 'la cola del nodo usa la versión que regirá en el bloque siguiente');
      // Con una unidad menos no entra: ni la propone un nodo honrado ni se vota un bloque que la lleve.
      const short = fund(due - 1), txShort = make(short), before = g.state();
      assert.equal(needOf(g, txShort), due, `${name}: quien valida exige exactamente comisión máxima + tamaño + zip`);
      assert.deepEqual([g.block([txShort]).block, g.state()], [null, before], `${name}: quien propone no la incluye, y no deja rastro`);
      // Con lo justo, entra. El tamaño se cobra entero, prospere o no; nunca queda un saldo negativo.
      const exact = fund(due), txExact = make(exact);
      const r = g.block([txExact]).receipts[0];
      assert.ok(r, `${name}: con lo justo entra en el bloque`);
      const hosted = r.ok && txExact.method === 'deploy' ? 0 : blob; // al publicar bien, el zip lo cobran las reglas (r.result.cost)
      assert.equal(r.fee, baseFee + r.gas * PARAMS.gasPrice + Math.ceil(txBytes(txExact) / 1024) * storagePerKb + hosted, `${name}: comisión = base + cómputo + tamaño (+ zip si no lo cobraron las reglas)`);
      assert.ok(k.balance(exact.address) >= 0 && k.balance(exact.address) <= due);
    }
    // La lógica no puede gastar lo apartado: «enviar todo» es saldo − lo que hay que poder pagar; una unidad más falla
    // (y la operación fallida paga su comisión y su tamaño, sin dejar el saldo en negativo).
    const all = fund(5 * U), probe = g.tx(all, 'transfer', { to: founder.address, amount: 5 * U });
    const max = 5 * U - k.due(probe);
    let r = g.call(all, 'transfer', { to: founder.address, amount: max + 1 });
    assert.deepEqual([r.ok, r.error, r.detail], [false, 'insufficient_funds', { missing: 1 }], 'una unidad más de lo enviable: falla, y dice cuánto falta');
    const left = k.balance(all.address);
    assert.equal(left, 5 * U - r.fee);
    const max2 = left - k.due(g.tx(all, 'transfer', { to: founder.address, amount: left }));
    r = g.call(all, 'transfer', { to: founder.address, amount: max2 });
    assert.deepEqual([r.ok, k.balance(all.address)], [true, left - max2 - r.fee], '«enviar todo»: el máximo enviable prospera');
    assert.ok(k.balance(all.address) < k.maxFee(undefined, 'root', 'transfer'), 'y en la wallet queda menos de una comisión máxima');
    // El precio es el ajuste del zip, y lo mueve una votación: a 0 no se cobra tamaño; al doble, el doble.
    const w = fund(50 * U);
    const feeAt = () => { const r = g.call(w, 'no_existe', { relleno: PAD }); return r.fee - r.gas * PARAMS.gasPrice; };
    assert.equal(feeAt(), baseFee + 31 * storagePerKb);
    g.set({ storagePerKb: 2 * storagePerKb });
    assert.equal(feeAt(), baseFee + 31 * 2 * storagePerKb);
    g.set({ storagePerKb: 0 });
    assert.deepEqual([feeAt(), k.sizeCost(g.tx(w, 'no_existe', { relleno: PAD })), k.fees().perKb], [baseFee, 0, 0], 'con el precio a 0 (decisión del stake) no se cobra tamaño');
    g.set({ storagePerKb });
    g.audit('fijo y por adelantado');
    assert.deepEqual([g.reload().results, g.twin.results], [k.results, k.results], 'proponer = votar = recargar');
    ok(`fijo y por adelantado: en ${cases.length} operaciones (con relleno, fallidas, con zip) hay que poder pagar comisión máxima + tamaño + zip, la misma cifra al proponer, al validar y en la cola; con lo justo entra y con una unidad menos no; «enviar todo» prospera; el precio es storagePerKb`);
  }

  // 3) Las dos operaciones gratuitas siguen siéndolo, y su tamaño está acotado por su forma exacta.
  {
    const g = pocket({ params: { handoutAmount: 1 * U, handoutHours: 1 } });
    const { k, founder, node } = g;
    const BIG = Number.MAX_SAFE_INTEGER; // el número más largo que cabe en un campo numérico
    // Pedir tokens: { service, method, args: {}, from, nonce, sig }, sin nada más. Su tamaño máximo real:
    const claimMax = txBytes({ ...g.tx(newWallet(), 'handout_claim'), nonce: BIG });
    assert.equal(claimMax, 290, "una petición de tokens ocupa como mucho 290 bytes");
    assert.equal(g.call(founder, 'handout_fund', { amount: 5 * U }).ok, true);
    const ana = newWallet();
    let r = g.call(ana, 'handout_claim');
    assert.deepEqual([r.ok, r.fee, k.balance(ana.address)], [true, 0, 1 * U], 'pedir tokens sigue siendo gratis: ni comisión ni tamaño');
    for (const bad of [g.tx(newWallet(), 'handout_claim', { relleno: PAD }), g.tx(newWallet(), 'handout_claim', {}, { fields: { relleno: PAD } }), { ...g.tx(newWallet(), 'handout_claim'), sig: 'a'.repeat(128) + PAD }]) {
      assert.equal(g.block([bad], 2 * H).block, null, 'una petición con cualquier cosa de más no es una operación');
    }
    // Denuncia de doble firma: gratis solo en su forma exacta { a, b }, con los seis campos de cada voto.
    const exactTx = g.tx(newWallet(), 'report', evidence(g, node, 7));
    assert.equal(Kernel.exactReport(exactTx), true);
    const biggest = { ...exactTx, nonce: BIG, args: { a: { ...exactTx.args.a, height: BIG, round: BIG }, b: { ...exactTx.args.b, height: BIG, round: BIG } } };
    assert.deepEqual([Kernel.exactReport(biggest), txBytes(biggest)], [true, 1002], "una denuncia en su forma exacta ocupa como mucho 1002 bytes");
    const poor = newWallet();
    r = g.call(poor, 'report', evidence(g, node, 7));
    assert.deepEqual([r.ok, r.fee, r.burned, r.tip], [true, 0, 0, 0], 'la denuncia exacta de una wallet sin saldo entra y no paga');
    // Con relleno (un argumento de más, o un campo de más dentro de un voto) deja de ser gratis: es una operación
    // corriente, que paga comisión y tamaño; sin saldo, no entra.
    const variants = [(n) => ({ ...evidence(g, node, n), relleno: PAD }), (n) => evidence(g, node, n, { relleno: PAD.slice(0, 10_000) }), (n) => ({ ...evidence(g, node, n), c: 1 })];
    let round = 20;
    for (const make of variants) {
      const args = make(round++);
      const tx = g.tx(newWallet(), 'report', args);
      assert.deepEqual([Kernel.exactReport(tx), k.freeReport(tx)], [false, false]);
      const before = g.state();
      assert.equal(needOf(g, tx), k.due(tx), 'sin saldo no entra: hay que poder pagar comisión máxima + tamaño');
      assert.deepEqual([g.block([tx]).block, g.state()], [null, before]);
      const rich = newWallet();
      g.call(founder, 'transfer', { to: rich.address, amount: 5 * U });
      const paid = g.tx(rich, 'report', args);
      r = g.block([paid]).receipts[0];
      assert.deepEqual([r.ok, r.fee], [true, baseFee + r.gas * PARAMS.gasPrice + Math.ceil(txBytes(paid) / 1024) * storagePerKb], 'con saldo sigue valiendo como denuncia, pagada');
    }
    g.audit('operaciones gratuitas');
    assert.equal(g.reload().results, k.results);
    // Antes de la versión 5 esa denuncia con relleno era gratis: 30 KB de libro sin coste por cada prueba (queda
    // fijado aquí porque un libro anterior tiene que seguir dando lo mismo).
    const g4 = pocket({ protocol: 4 });
    const nobody = newWallet();
    r = g4.call(nobody, 'report', { ...evidence(g4, g4.node, 3), relleno: PAD });
    assert.deepEqual([r.ok, r.fee, txBytes(g4.book.at(-1).block.txs[0]) > 30 * 1024], [true, 0, true], 'versión 4: una denuncia con 30 KB de relleno entraba gratis');
    assert.equal(g4.reload().results, g4.k.results);
    ok(`operaciones gratuitas acotadas por su forma: pedir tokens ocupa como mucho ${claimMax} bytes y la denuncia 1002; con algo de más, la petición no existe y la denuncia paga comisión y tamaño (en la versión 4 entraba gratis con 30 KB)`);
  }

  // 4) Bloques anteriores: en las versiones 1 a 4 todo da lo mismo que daba, y el paso de la 4 a la 5 a mitad de
  //    libro se recarga idéntico. Un mismo libro pasa por las cinco versiones, con las tres operaciones del ataque
  //    en cada una.
  {
    const g = pocket({ protocol: 1 });
    const { k, founder } = g;
    const w = newWallet();
    g.call(founder, 'transfer', { to: w.address, amount: 500 * U });
    const sample = () => {
      const fee = (method, args) => { const r = g.call(w, method, args); assert.ok(r.fee !== undefined, r.error); return r; };
      const plain = fee('transfer', { to: newWallet().address, amount: 1 }), padded = fee('transfer', { to: newWallet().address, amount: 1, relleno: PAD }), ghost = fee('no_existe', { relleno: PAD });
      return { plain, padded, ghost };
    };
    const seen = {};
    for (let v = 1; v <= 5; v++) {
      if (v > 1) {
        assert.equal(g.call(founder, 'propose', { kind: 'protocol', data: { version: v, height: k.height + 25 } }).result?.status, 'passed');
        for (let i = 0; i < 26; i++) assert.equal(g.call(w, 'transfer', { to: founder.address, amount: 1 }, { after: i === 0 ? 25 * H : 1000 }).ok, true);
      }
      assert.equal(k.protocolAt(undefined, undefined, k.time), v);
      seen[v] = sample();
      const tx = g.tx(w, 'no_existe', { relleno: PAD });
      assert.deepEqual([k.sizeCost(tx, undefined, v), k.fees(undefined, v).perKb], v < 5 ? [0, 0] : [31 * storagePerKb, storagePerKb]);
      g.audit(`versión ${v}`);
    }
    for (let v = 1; v <= 4; v++) {
      assert.equal(seen[v].padded.fee, seen[v].plain.fee - (seen[v].plain.gas - seen[v].padded.gas) * PARAMS.gasPrice, `versión ${v}: el relleno no se cobra`);
      assert.equal(seen[v].padded.fee, baseFee + seen[v].padded.gas * PARAMS.gasPrice, `versión ${v}: comisión = base + cómputo, sin tamaño`);
      assert.equal(seen[v].ghost.fee, baseFee, `versión ${v}: el método inexistente con 30 KB paga solo la base`);
    }
    assert.deepEqual([seen[5].plain.fee, seen[5].padded.fee, seen[5].ghost.fee], [baseFee + seen[5].plain.gas + storagePerKb, baseFee + seen[5].padded.gas + 31 * storagePerKb, baseFee + 31 + 31 * storagePerKb], 'versión 5: cada una paga lo que ocupa');
    for (let v = 1; v <= 4; v++) assert.equal(seen[v].ghost.gas, 0, `versión ${v}: lo que sale al recibo no consume cómputo`);
    assert.deepEqual([seen[5].ghost.gas, exit(seen[5].ghost)], [31, 31], 'versión 5: lo que sale al recibo consume cómputo por sus bytes');
    const again = g.reload();
    assert.deepEqual([again.results, again.height, again.protocolAt(undefined, undefined, again.time), g.twin.results], [k.results, k.height, 5, k.results], 'el libro entero, con los cuatro cambios de versión dentro, se recarga igual');
    // El bloque exacto del cambio: el anterior no cobra tamaño y ese sí, en todos los nodos a la vez.
    const edge = pocket({ protocol: 4 });
    const u = newWallet();
    edge.call(edge.founder, 'transfer', { to: u.address, amount: 500 * U });
    const at = edge.k.height + 25;
    assert.equal(edge.call(edge.founder, 'propose', { kind: 'protocol', data: { version: 5, height: at } }).result.status, 'passed');
    edge.call(u, 'transfer', { to: edge.founder.address, amount: 1 }, { after: 25 * H });
    const fees = [];
    while (edge.k.height < at + 2) { const r = edge.call(u, 'no_existe', { relleno: PAD }); fees.push([edge.k.height, r.fee]); }
    for (const [h, fee] of fees) assert.equal(fee, h < at ? baseFee : baseFee + 31 + 31 * storagePerKb, `bloque ${h} (el cambio es en el ${at})`);
    assert.ok(fees.some(([h]) => h === at - 1) && fees.some(([h]) => h === at));
    assert.deepEqual([edge.reload().results, edge.twin.results], [edge.k.results, edge.k.results]);
    // Y un nodo con este software sigue a una red que se queda en la 4: no hay nada que le haga discrepar.
    const stay = pocket({ protocol: 4 });
    const s = newWallet();
    stay.call(stay.founder, 'transfer', { to: s.address, amount: 50 * U });
    for (let i = 0; i < 5; i++) assert.equal(stay.call(s, 'no_existe', { relleno: PAD }).fee, baseFee);
    assert.deepEqual([stay.k.protocolAt(), stay.k.fees().perKb, stay.k.due(stay.tx(s, 'no_existe', { relleno: PAD })), stay.reload().results], [4, 0, stay.k.maxFee(undefined, 'root', 'no_existe'), stay.k.results]);
    ok('versiones 1 a 4: el tamaño no se cobra y las comisiones son base + cómputo, como siempre; el paso a la 5 cobra desde su bloque exacto; el libro con los cambios de versión dentro se recarga idéntico');
  }

  // 5) Fuzz contable con operaciones de todos los tamaños, saldos al límite, zips, fallidas y gratuitas mezcladas, a
  //    caballo del cambio de la versión 4 a la 5: cuentas exactas tras cada bloque; proponer = votar = recargar.
  {
    const g = pocket({ protocol: 4, params: { handoutAmount: U / 10, handoutHours: 1 } });
    const { k, founder, node } = g;
    let seed = 50505;
    const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
    const pick = (list) => list[Math.floor(rnd() * list.length)];
    const wallets = Array.from({ length: 12 }, () => newWallet());
    for (const w of wallets.slice(0, 8)) g.call(founder, 'transfer', { to: w.address, amount: pick([1, 3, 40]) * U });
    g.call(founder, 'handout_fund', { amount: 20 * U });
    const at = k.height + 25;
    assert.equal(g.call(founder, 'propose', { kind: 'protocol', data: { version: 5, height: at } }).result.status, 'passed');
    const pad = () => pick(['', '', 'x'.repeat(Math.floor(rnd() * 3000)), '中'.repeat(Math.floor(rnd() * 9000)), 'x'.repeat(Math.floor(rnd() * 31_000)), '\u0000'.repeat(Math.floor(rnd() * 5000))]);
    const small = zipSync({ 'index.html': strToU8('<h1>hola</h1>') }), smallB64 = Buffer.from(small).toString('base64');
    let blocks = 0, tried = 0, sized = 0, total = 0, short = 0, round = 100;
    for (let i = 0; i < 400; i++) {
      const used = new Set(), txs = [];
      const n = 1 + Math.floor(rnd() * 5);
      for (let j = 0; j < n; j++) {
        const w = rnd() < 0.1 ? newWallet() : rnd() < 0.15 ? founder : pick(wallets);
        if (used.has(w.address)) continue;
        used.add(w.address);
        const x = rnd();
        const junk = rnd() < 0.5 ? { relleno: pad() } : {};
        if (x < 0.30) txs.push(g.tx(w, 'transfer', { to: pick(wallets).address, amount: rnd() < 0.3 ? Math.max(1, k.balance(w.address) - pick([0, 1, 5100, 25_100, 26_100, 57_000])) : 1 + Math.floor(rnd() * U), ...junk }));
        else if (x < 0.45) txs.push(g.tx(w, 'no_existe', junk));
        else if (x < 0.55) txs.push(g.tx(w, 'stake', { node: node.address, amount: (1 + Math.floor(rnd() * 2)) * U, ...junk }));
        else if (x < 0.62) txs.push(g.tx(w, 'unstake', { node: node.address, amount: 1 * U, ...junk }));
        else if (x < 0.67) txs.push(g.tx(w, 'withdraw', junk));
        else if (x < 0.74) txs.push(g.tx(w, 'deploy', { codeHash: sha256(small), size: small.length, ...junk }, { blob: smallB64 }));
        else if (x < 0.80) txs.push(g.tx(w, 'handout_claim', rnd() < 0.2 ? junk : {}));
        else if (x < 0.86) txs.push(g.tx(w, 'report', { ...evidence(g, node, round++), ...(rnd() < 0.5 ? junk : {}) }));
        else if (x < 0.92) txs.push(g.tx(w, 'handout_fund', { amount: 1 + Math.floor(rnd() * U), ...junk }));
        else txs.push(g.tx(w, 'name_rent', { name: 'n' + Math.floor(rnd() * 1e9).toString(36) + 'xxxxxxx', ...junk }));
      }
      tried += txs.length;
      const supply0 = k.get('root', 'supply'), burned0 = k.get('root', 'burned') ?? 0;
      const out = g.block(txs, i === 3 ? 25 * H : pick([1000, 5000, 61 * 60_000]));
      short += out.rejected.length;
      if (!out.block) continue;
      blocks += 1;
      const v5 = k.protocolAt(out.block.height, undefined, out.block.time) >= 5;
      let burnedFees = 0;
      out.included.forEach((t, idx) => {
        const r = out.receipts[idx];
        burnedFees += r.burned;
        const free = r.fee === 0;
        if (free) assert.ok(t.method === 'handout_claim' || (t.method === 'report' && (!v5 || Kernel.exactReport(t))), `solo las dos gratuitas pagan 0 (${t.method})`);
        const size = v5 && !free ? Math.ceil(txBytes(t) / 1024) * storagePerKb : 0;
        const zipFee = t.blob && !(r.ok && t.method === 'deploy') ? Math.ceil(small.length / 1024) * storagePerKb : 0;
        if (!free) assert.equal(r.fee, baseFee + r.gas * PARAMS.gasPrice + size + zipFee, `bloque ${out.block.height}, ${t.method}: comisión = base + cómputo + tamaño + zip`);
        if (size) { sized += 1; total += size; }
      });
      assert.ok(k.get('root', 'burned') - burned0 >= burnedFees);
      g.audit(`bloque ${k.height}`);
    }
    assert.ok(k.protocolAt(undefined, undefined, k.time) === 5 && sized > 300 && short > 50 && blocks > 300, `el fuzz tiene que cruzar el cambio de versión y ejercitar el cobro (${sized}) y los rechazos por saldo (${short})`);
    const again = g.reload();
    assert.deepEqual([again.results, again.height, g.twin.results], [k.results, k.height, k.results], 'proponer, votar y recargar desde cero dan el mismo estado');
    ok(`fuzz contable a caballo del cambio 4→5: ${blocks} bloques, ${tried} operaciones (${sized} pagaron tamaño, ${total / U} tokens en total; ${short} no entraron): cuentas exactas tras cada bloque; proponer = votar = recargar`);
  }

  // 6) La otra puerta: lo que una operación SACA al libro. Todo lo que la lógica deja en el acta de un bloque tiene
  //    que haber pagado por su tamaño. Lo escrito y los avisos ya consumían cómputo por carácter; el resultado, el
  //    detalle de un error y las claves borradas, no. Una app propia de un token bastaba (medido antes del arreglo:
  //    37 MB de libro por token devolviendo texto, 240 MB borrando claves que no existen).
  {
    const LOGIC_OUT = `
export function big(a) { return '中'.repeat(a.n); }
export function bad(a) { fail('x', { d: '中'.repeat(a.n) }); }
export function text(a) { throw new Error('中'.repeat(a.n)); }
export function del(a) { for (let i = 0; i < a.n; i++) db.del('中'.repeat(250) + i); return 1; }
export function wr(a) { for (let i = 0; i < a.n; i++) db.set('中'.repeat(250) + i, 1); return 1; }
export function ev(a) { for (let i = 0; i < a.n; i++) emit('e', { t: '中'.repeat(1000) }); return 1; }
export function ctl(a) { throw new Error('\\u0001'.repeat(a.n)); }
export function small() { return { ok: true, n: 7 }; }`;
    const zip = Buffer.from(zipSync({ 'logic.js': strToU8(LOGIC_OUT) }));
    const net6 = (protocol) => {
      const g = pocket({ protocol });
      const d = g.call(g.founder, 'deploy', { codeHash: sha256(zip), size: zip.length }, { blob: zip.toString('base64') });
      assert.equal(d.ok, true, d.error);
      const run = (method, args = {}) => { const tx = g.tx(g.founder, method, args, { service: d.result.service }); const b = g.block([tx]); return { tx, r: b.receipts[0], line: b.line, perToken: (b.line / b.receipts[0].fee) * U / 1e6 }; };
      return { g, run };
    };
    const limit = PARAMS.gasLimit, top = baseFee + limit * PARAMS.gasPrice + storagePerKb; // lo más que paga una operación pequeña de app
    // Versión 4 (lo que había, fijado para que un libro anterior siga dando lo mismo).
    const a4 = net6(4);
    const big4 = a4.run('big', { n: 16_000 }), bad4 = a4.run('bad', { n: 16_000 }), del4 = a4.run('del', { n: 900 });
    assert.deepEqual([big4.r.ok, big4.r.gas, big4.r.fee, big4.line > 48_000], [true, 250, baseFee + 250, true]);
    assert.deepEqual([bad4.r.ok, bad4.r.error, bad4.r.detail.d.length, bad4.r.fee, bad4.line > 48_000], [false, 'x', 16_000, baseFee + 250, true]);
    assert.deepEqual([del4.r.ok, del4.r.fee < top, del4.line > 1_400_000], [true, true, true]);
    assert.ok(big4.perToken > 130 && bad4.perToken > 130 && del4.perToken > 200, 'versión 4: más de 130 MB de libro por token devolviendo texto, y más de 200 borrando');
    a4.g.audit('salidas en la versión 4');
    assert.equal(a4.g.reload().results, a4.g.k.results);
    // Versión 5: lo que sale consume cómputo por sus bytes. Lo que no se puede pagar no sale.
    const a5 = net6(5);
    const { run } = a5;
    const sm = run('small');
    assert.deepEqual([sm.r.ok, sm.r.result, sm.r.gas], [true, { ok: true, n: 7 }, a4.run('small').r.gas + 17], 'un resultado corriente: su cómputo sube en sus 17 bytes');
    for (const [m, n] of [['big', 16_000], ['bad', 16_000], ['big', 1700], ['bad', 1700], ['del', 900]]) {
      const x = run(m, { n });
      assert.deepEqual([x.r.ok, x.r.error, x.r.detail, x.r.result, x.r.gas, x.r.fee, x.r.w], [false, 'out_of_gas', undefined, undefined, limit, top, []], `${m}(${n}): no hay cómputo para pagar lo que saca; falla sin detalle y paga el máximo`);
      assert.ok(x.line < 2000, `${m}(${n}): y no deja en el libro más que la operación y un recibo mínimo (${x.line} bytes)`);
    }
    // Lo que sí cabe se paga byte a byte: 1.500 letras de tres bytes son 4.502 unidades de cómputo más.
    const fit = run('big', { n: 1500 });
    assert.deepEqual([fit.r.ok, fit.r.result.length, fit.r.gas], [true, 1500, 250 + 4502]);
    const fitBad = run('bad', { n: 1500 });
    assert.deepEqual([fitBad.r.ok, fitBad.r.error, fitBad.r.detail.d.length, fitBad.r.gas], [false, 'x', 1500, 250 + 1 + 4508], 'el error y su detalle, igual: por bytes');
    const fitText = run('text', { n: 100 });
    assert.deepEqual([fitText.r.ok, fitText.r.error.length, fitText.r.gas], [false, 100, 250 + 300], 'y un mensaje de error libre, también');
    const longText = run('text', { n: 4000 });
    assert.deepEqual([longText.r.ok, longText.r.error.length, longText.r.gas], [false, 300, 250 + 900], 'un mensaje libre sale recortado a 300 caracteres, y paga los bytes de lo que sale');
    // Ronda 21: el texto del error se mide como queda escrito. Un carácter de control ocupa seis bytes en el recibo
    // (\u0001); contado en crudo pagaba uno, y el mensaje salía seis veces más barato que cualquier otra salida.
    const ctl = run('ctl', { n: 300 });
    assert.deepEqual([ctl.r.ok, ctl.r.error.length, ctl.r.gas], [false, 300, 250 + 1800], 'un mensaje de error con caracteres de control paga los bytes que ocupa escrito');
    // Cuánto libro compra un token por cada puerta de salida, buscando el mejor caso para quien quiere llenar el libro.
    const best = {};
    const probe = (name, m, ns) => { for (const n of ns) { const x = run(m, { n }); if (x.r.ok || m !== 'big') best[name] = Math.max(best[name] ?? 0, x.perToken); } };
    probe('resultado', 'big', [200, 800, 1200, 1500, 1550, 1570, 1580]);
    probe('error', 'bad', [200, 800, 1200, 1500, 1550, 1570, 1580]);
    probe('borrados', 'del', [1, 5, 10, 15, 16, 17, 18, 19, 20]);
    probe('escrituras', 'wr', [1, 5, 10, 15, 16, 17, 18, 19, 20]);
    probe('avisos', 'ev', [1, 2, 3, 4, 5]);
    // La referencia es la operación más pequeña posible: un bloque con una sola operación mínima ya ocupa (bloque,
    // firmas, operación y recibo) algo más de 1 MB por token pagado. Devolver texto no compra más libro que eso.
    best.minima = run('small').perToken;
    assert.ok(best.minima < 1.5 && best.resultado <= best.minima * 1.05 && best.error <= best.minima * 1.05, `resultado y error no compran más libro que una operación mínima (${best.resultado.toFixed(2)}, ${best.error.toFixed(2)}; mínima ${best.minima.toFixed(2)})`);
    // Límite conocido y acotado (ADR 0050): escrituras, borrados y avisos pagan por carácter, no por byte, y una clave
    // queda anotada dos veces en el acta. Con letras de tres bytes eso da hasta unos 5 MB por token; el tope lo pone
    // el límite de cómputo de una operación.
    assert.ok(best.escrituras < 5.5 && best.borrados < 5.5 && best.avisos < 3, `escrituras ${best.escrituras.toFixed(2)}, borrados ${best.borrados.toFixed(2)}, avisos ${best.avisos.toFixed(2)} MB por token`);
    assert.ok(Math.max(...Object.values(best)) < 5.5);
    a5.g.audit('salidas en la versión 5');
    assert.deepEqual([a5.g.reload().results, a5.g.twin.results], [a5.g.k.results, a5.g.k.results], 'proponer = votar = recargar');
    ok(`lo que sale se paga: una operación de app que devuelve (o falla con) 16.000 letras de tres bytes, o borra 900 claves largas, dejaba ${big4.line}, ${bad4.line} y ${del4.line} bytes en el libro (${Math.round(big4.perToken)}, ${Math.round(bad4.perToken)} y ${Math.round(del4.perToken)} MB por token); en la versión 5 falla con out_of_gas, sin detalle, y paga el máximo. Libro por token, mejor caso de cada salida: ${Object.entries(best).map(([k2, v]) => `${k2} ${v.toFixed(2)}`).join(', ')} MB`);
  }

  // 7) Denuncia gratuita: solo si hay castigo. Con la penalización a 0 la denuncia vale, pero paga.
  {
    const g = pocket();
    const poor = newWallet(), rich = newWallet();
    g.call(g.founder, 'transfer', { to: rich.address, amount: 5 * U });
    g.set({ slashPct: 0 });
    const tx = g.tx(poor, 'report', evidence(g, g.node, 1));
    assert.deepEqual([Kernel.exactReport(tx), g.k.freeReport(tx), needOf(g, tx), g.block([tx]).block], [true, false, g.k.due(tx), null], 'sin penalización, la denuncia de una wallet sin saldo no entra');
    let r = g.call(rich, 'report', evidence(g, g.node, 1));
    assert.deepEqual([r.ok, r.result.slashed, r.fee > baseFee + storagePerKb], [true, 0, true], 'con saldo entra, no penaliza a nadie, y paga comisión y tamaño');
    g.set({ slashPct: 5 });
    r = g.call(poor, 'report', evidence(g, g.node, 2));
    assert.deepEqual([r.ok, r.fee, r.result.slashed > 0], [true, 0, true], 'con penalización vuelve a ser gratis');
    const g4 = pocket({ protocol: 4 });
    g4.set({ slashPct: 0 });
    r = g4.call(newWallet(), 'report', evidence(g4, g4.node, 1));
    assert.deepEqual([r.ok, r.fee, r.result.slashed], [true, 0, 0], 'versión 4: era gratis aunque no penalizase a nadie');
    g.audit('denuncia sin castigo');
    assert.deepEqual([g.reload().results, g4.reload().results], [g.k.results, g4.k.results]);
    ok('la denuncia de doble firma solo es gratuita si penaliza: con slashPct a 0 es una operación corriente (en la versión 4 era gratis sin castigo)');
  }
}
console.log('\n▸ Versión 6: el paso de protocolo depende solo de la hora, con plazos votables (docs/adr/0053)');
{
  const H = 3_600_000, D = 24 * H;
  const SRC = fileURLToPath(new URL('../root', import.meta.url));
  // Las reglas tal como regían en la versión 5 (las que tiene una red anterior hasta que vota las nuevas).
  const RULES5 = (() => { const e = dirEntries(SRC); for (const f of ['governance.js', 'system.js']) e['logic/' + f] = fs.readFileSync(fileURLToPath(new URL('./fixtures/reglas-protocolo-5/' + f, import.meta.url))); return zipFiles(e, false); })();
  const NEW = ['protocolHours', 'protocolUrgentHours'];
  const drop = (o) => Object.fromEntries(Object.entries(o).filter(([key]) => !NEW.includes(key)));
  const propose = (g, data, w = g.founder) => g.call(w, 'propose', { kind: 'protocol', data });
  const upgrade = (g) => assert.equal(g.call(g.founder, 'propose', { kind: 'upgrade', data: { codeHash: sha256(ROOT_ZIP), size: ROOT_ZIP.length } }, { blob: ROOT_ZIP.toString('base64') }).result?.status, 'passed');
  // Simular que este software conoce una versión más (la 7 no existe: no cambia nada en el núcleo).
  const knowing = (version, f) => { const was = K.PROTOCOL; K.PROTOCOL = version; try { return f(); } finally { K.PROTOCOL = was; } };
  assert.deepEqual([K.PROTOCOL, PARAMS_META.protocolHours, PARAMS_META.protocolUrgentHours], [7, { def: 24, min: 0, max: 720, group: 'gov', kind: 'int' }, { def: 1, min: 0, max: 720, group: 'gov', kind: 'int' }]);
  // Este grupo prueba el paso a la 6 y, desde ella, a «la siguiente, que este programa no conoce». Se escribió cuando la
  // 6 era la última; se ejecuta así, como un programa que conoce hasta la 6 (lo que la 7 cambia se prueba en test/acta.js).
  const REAL_PROTOCOL = K.PROTOCOL;
  K.PROTOCOL = 6;

  // 1) Una red en la versión 5, con sus reglas de entonces y sin los ajustes nuevos, seguida por este software: el
  //    paso a la 6 se hace todavía con la regla anterior (altura votada con margen, y un día).
  {
    const g = pocket({ protocol: 5, rootZip: RULES5, only: drop(PARAMS), meta: drop(PARAMS_META) });
    const { k, founder } = g;
    const w = newWallet();
    g.call(founder, 'transfer', { to: w.address, amount: 100 * U });
    assert.deepEqual([k.protocolAt(), k.get('root', 'params_meta').protocolHours, k.get('root', 'params').protocolHours], [5, undefined, undefined]);
    assert.equal(g.call(founder, 'propose', { kind: 'params', data: { protocolHours: 0 } }).error, 'unknown_param', 'en la 5 el ajuste no existe');
    assert.equal(propose(g, { version: 6 }).error, 'bad_protocol', 'en la 5 la propuesta lleva altura');
    assert.equal(propose(g, { version: 6, height: k.height + 5 }).error, 'protocol_too_soon');
    const at = k.height + 25;
    assert.equal(propose(g, { version: 6, height: at }).result.status, 'passed');
    const approved = k.time;
    assert.deepEqual(k.get('root', 'protocol_next'), { version: 6, height: at, notBefore: approved + D, case: k.get('root', 'protocol_next').case });
    // El fallo visto en uso real, fijado como lo que era la regla anterior: con la red en reposo la hora pasa, la
    // altura no, y la versión no entra por mucho que se espere.
    assert.deepEqual([k.nextProtocol(approved + 2 * D), k.nextProtocol(approved + 400 * D)], [5, 5], 'regla anterior: sin bloques, no entra nunca');
    for (let i = 0; k.height < at - 1; i++) assert.equal(g.call(w, 'transfer', { to: founder.address, amount: 1 }, { after: i === 0 ? 25 * H : 1000 }).ok, true);
    assert.deepEqual([k.height, k.get('root', 'protocol')?.version], [at - 1, 5]);
    assert.equal(g.call(w, 'transfer', { to: founder.address, amount: 1 }).ok, true);
    assert.deepEqual([k.height, k.get('root', 'protocol'), k.get('root', 'protocol_next')], [at, { version: 6, since: at }, undefined], 'la 6 entra en su bloque, con la regla anterior');
    // En la 6 con las reglas de antes nada ha cambiado todavía: ni ajustes nuevos ni propuestas sin altura.
    g.call(w, 'transfer', { to: founder.address, amount: 1 });
    assert.deepEqual([k.get('root', 'params_meta').protocolHours, propose(g, { version: 7 }).error, g.call(founder, 'propose', { kind: 'params', data: { protocolHours: 0 } }).error], [undefined, 'bad_protocol', 'unknown_param']);
    // Llegan las reglas nuevas por votación: en su primer bloque incorporan los dos ajustes, con los valores de fábrica.
    upgrade(g);
    assert.equal(k.get('root', 'params_meta').protocolHours, undefined, 'en el bloque que las aprueba aún no ha habido mantenimiento');
    g.call(w, 'transfer', { to: founder.address, amount: 1 });
    assert.deepEqual([k.get('root', 'params_meta').protocolHours, k.get('root', 'params_meta').protocolUrgentHours, k.get('root', 'params').protocolHours, k.get('root', 'params').protocolUrgentHours], [PARAMS_META.protocolHours, PARAMS_META.protocolUrgentHours, 24, 1]);

    // 2) Desde la 6, con las reglas nuevas: la propuesta se exige en su forma exacta, sin altura.
    const bad = [{ version: 7, height: k.height + 25 }, { version: 7, height: k.height + 1 }, { version: 7, urgent: false }, { version: 7, urgent: 1 }, { version: 7, urgent: 'true' }, { version: 7, urgent: true, height: 9 }, { version: 7, x: 1 }, { version: '7' }, { version: 7.5 },
      { version: 8 }, { version: 6 }, { version: 5 }, {}, null, [], [7], 'x', 7, { cancel: true, version: 7 }, { cancel: false }, { cancel: 1 }, { urgent: true }];
    for (const data of bad) assert.equal(propose(g, data).error, 'bad_protocol', JSON.stringify(data));
    assert.equal(propose(g, { cancel: true }).error, 'bad_protocol', 'no hay nada que anular');
    let r = propose(g, { version: 7 });
    assert.equal(r.result.status, 'passed');
    let t0 = k.time, h0 = k.height;
    assert.deepEqual([k.get('root', 'protocol_next'), k.get('root', 'prop:' + r.result.id).data], [{ version: 7, height: h0 + 1, notBefore: t0 + 24 * H, case: r.result.id }, { version: 7 }], 'se anota el bloque siguiente y la hora del bloque que aprueba más el plazo');
    // Red en reposo: sin un solo bloque más, la versión que regiría en el siguiente cambia al cumplirse la hora, ni antes ni después.
    assert.deepEqual([k.nextProtocol(t0 + 24 * H - 1), k.nextProtocol(t0 + 24 * H), k.height], [6, 7, h0], 'en reposo basta la hora: no hace falta fabricar bloques');
    // Con bloques por medio, lo mismo: muchos bloques no la adelantan.
    for (let i = 0; i < 40; i++) assert.equal(g.call(w, 'transfer', { to: founder.address, amount: 1 }).ok, true);
    assert.deepEqual([k.protocolAt(undefined, undefined, k.time), k.get('root', 'protocol').version], [6, 6], 'cuarenta bloques después, antes de su hora, sigue la 6');
    // Votar otro plazo con una versión pendiente no la adelanta ni la retrasa: su hora ya está anotada.
    g.set({ protocolHours: 0 });
    assert.equal(k.get('root', 'protocol_next').notBefore, t0 + 24 * H, 'el plazo votado después no toca la versión ya aprobada');
    g.set({ protocolHours: 720 });
    assert.equal(k.get('root', 'protocol_next').notBefore, t0 + 24 * H);
    assert.equal(g.call(founder, 'propose', { kind: 'params', data: { protocolHours: 721 } }).error, 'param_out_of_range');
    assert.equal(g.call(founder, 'propose', { kind: 'params', data: { protocolUrgentHours: -1 } }).error, 'param_out_of_range');
    // Anularla y aprobarla de nuevo sí aplica el plazo vigente: hace falta la misma mayoría que para aprobarla.
    assert.equal(propose(g, { cancel: true }).result.status, 'passed');
    assert.equal(k.get('root', 'protocol_next'), undefined);

    // 3) Plazo 0: rige desde el bloque siguiente al que la aprueba, nunca en el mismo. Un nodo cuyo software no la
    //    conoce se detiene en el acto; no hay tiempo para anularla.
    g.set({ protocolHours: 0 });
    r = propose(g, { version: 7 });
    t0 = k.time; h0 = k.height;
    assert.deepEqual([r.result.status, k.get('root', 'protocol_next'), k.get('root', 'protocol').version], ['passed', { version: 7, height: h0 + 1, notBefore: t0, case: r.result.id }, 6], 'en el bloque que la aprueba sigue rigiendo la 6');
    assert.equal(k.nextProtocol(t0 + 1), 7);
    let stopped = null;
    try { g.call(w, 'transfer', { to: founder.address, amount: 1 }, { after: 1 }); } catch (e) { stopped = e; }
    assert.ok(stopped?.unsupportedProtocol && k.height === h0, 'un nodo que no conoce la 7 se detiene antes del bloque siguiente');
    assert.throws(() => propose(g, { cancel: true }), (e) => e.unsupportedProtocol === true, 'tampoco puede meter una anulación: el bloque siguiente ya es de la 7');
    knowing(7, () => {
      // La anulación llega tarde por definición: el primer bloque posterior ya ejecuta con la 7.
      const c = propose(g, { cancel: true });
      assert.deepEqual([c.ok, c.error, k.height, k.get('root', 'protocol'), k.get('root', 'protocol_next')], [false, 'bad_protocol', h0 + 1, { version: 7, since: h0 + 1 }, undefined], 'con plazo 0, entra en el bloque h+1 y ya no se puede anular');
      // Urgente y normal, cada una con su ajuste; no se exige que el urgente sea menor.
      g.set({ protocolHours: 2, protocolUrgentHours: 100 });
      r = propose(g, { version: 8, urgent: true });
      assert.deepEqual([r.result.status, k.get('root', 'protocol_next').notBefore - k.time, k.get('root', 'prop:' + r.result.id).data], ['passed', 100 * H, { version: 8, urgent: true }]);
      assert.equal(propose(g, { cancel: true }).result.status, 'passed');
      r = propose(g, { version: 8 });
      assert.equal(k.get('root', 'protocol_next').notBefore - k.time, 2 * H);
      assert.equal(propose(g, { version: 8 }).error, 'bad_protocol', 'de una en una');
      assert.equal(propose(g, { cancel: true }).result.status, 'passed');
      g.audit('cambios de versión por hora');
      const again = g.reload();
      assert.deepEqual([again.results, again.height, again.protocolAt(undefined, undefined, again.time), g.twin.results], [k.results, k.height, 7, k.results], 'el libro con el paso 5→6 (regla anterior) y 6→7 (regla nueva, plazo 0) se recarga idéntico');
    });
    assert.throws(() => g.reload(), (e) => e.unsupportedProtocol === true && /actualizar el software/.test(e.message), 'y un nodo sin actualizar tampoco recarga ese libro más allá del cambio: se detiene, no bifurca');
    ok(`una red en la 5 pasa a la 6 con la regla anterior (altura y un día; en reposo no entraba nunca); con las reglas nuevas recibe los dos ajustes; desde entonces la propuesta no lleva altura (${bad.length} formas rechazadas), en reposo basta la hora, votar otro plazo no toca la versión ya aprobada y, con plazo 0, rige en el bloque siguiente; el libro se recarga idéntico`);
  }

  // 4) Reglas nuevas antes que la versión: en la 5 se comportan como las de antes, y los ajustes no aparecen hasta
  //    el bloque en que entra la 6.
  {
    const g = pocket({ protocol: 5, only: drop(PARAMS), meta: drop(PARAMS_META) });
    const old = pocket({ protocol: 5, rootZip: RULES5, only: drop(PARAMS), meta: drop(PARAMS_META) });
    const { k, founder } = g;
    for (const x of [g, old]) {
      x.call(x.founder, 'transfer', { to: x.node.address, amount: 1 });
      assert.deepEqual([x.k.get('root', 'params_meta').protocolHours, x.k.get('root', 'params_meta').protocolUrgentHours], [undefined, undefined]);
      assert.equal(x.call(x.founder, 'propose', { kind: 'params', data: { protocolUrgentHours: 0 } }).error, 'unknown_param');
      assert.deepEqual([propose(x, { version: 6 }).error, propose(x, { version: 6, urgent: true }).error, propose(x, { version: 6, height: x.k.height + 3 }).error], ['bad_protocol', 'bad_protocol', 'protocol_too_soon']);
      const at = x.k.height + 25;
      assert.equal(propose(x, { version: 6, height: at, urgent: true, de_mas: 1 }).result.status, 'passed', 'la forma laxa de antes se sigue aceptando antes de la 6');
      assert.deepEqual([x.k.get('root', 'protocol_next').height, x.k.get('root', 'protocol_next').notBefore - x.k.time], [at, H], 'urgente, regla anterior: una hora fija');
    }
    // Las dos redes, operación a operación, dejan lo mismo en el estado de gobierno hasta el bloque del cambio.
    const view = (x) => ['protocol', 'protocol_next', 'params', 'params_meta', 'gov:next'].map((key) => JSON.stringify(x.k.get('root', key)));
    const at = k.get('root', 'protocol_next').height;
    for (let i = 0; k.height < at - 1; i++) { for (const x of [g, old]) x.call(x.founder, 'transfer', { to: x.node.address, amount: 1 }, { after: i === 0 ? 2 * H : 1000 }); assert.deepEqual(view(g), view(old)); }
    g.call(founder, 'transfer', { to: g.node.address, amount: 1 });
    assert.deepEqual([k.get('root', 'protocol'), k.get('root', 'params').protocolHours, k.get('root', 'params').protocolUrgentHours, k.get('root', 'params_meta').protocolUrgentHours], [{ version: 6, since: at }, 24, 1, PARAMS_META.protocolUrgentHours], 'los ajustes aparecen en el mismo bloque en que entra la 6');
    assert.equal(g.reload().results, k.results);
    ok('reglas nuevas con la versión 5: mismo estado de gobierno que con las reglas de antes, bloque a bloque (ajustes desconocidos, altura con margen, un día o una hora fijos); los ajustes aparecen en el bloque en que entra la 6');
  }

  // 5) Quién puede mover la entrada en vigor: solo más de 2/3 (el 80 % si es urgente), y quien propone un bloque
  //    no puede fecharlo más allá del margen de reloj.
  {
    const g = pocket({ time: Date.now() - 60_000, params: { protocolHours: 1, protocolUrgentHours: 0 } });
    const { k, founder, node } = g;
    const mid = newWallet();
    g.call(founder, 'transfer', { to: mid.address, amount: 1600 * U }, { after: 50_000 });
    assert.equal(g.call(mid, 'stake', { node: node.address, amount: 1500 * U }, { after: 1 }).ok, true); // fundador 5.000 (77 %) · mid 23 %
    let r = propose(g, { version: 7, urgent: true }, founder);
    assert.equal(r.result.status, 'open', 'con el 77 % la urgente no pasa');
    assert.equal(k.get('root', 'protocol_next'), undefined);
    assert.equal(g.call(mid, 'vote', { id: r.result.id, yes: false }, { after: 1 }).result.status, 'rejected');
    r = g.call(mid, 'propose', { kind: 'protocol', data: { version: 7 } }, { after: 1 });
    assert.deepEqual([r.result.status, k.get('root', 'protocol_next')], ['open', undefined], 'con el 23 % no se aprueba nada');
    assert.equal(g.call(founder, 'vote', { id: r.result.id, yes: true }, { after: 1 }).result.status, 'passed');
    const next = k.get('root', 'protocol_next');
    assert.equal(next.notBefore, k.time + H);
    // Con el 23 %: ni anular, ni cambiar el plazo.
    for (const [kind, data] of [['protocol', { cancel: true }], ['params', { protocolHours: 0 }], ['params', { protocolHours: 720 }]]) {
      const x = g.call(mid, 'propose', { kind, data }, { after: 1 });
      assert.equal(x.result.status, 'open', kind);
    }
    assert.deepEqual([k.get('root', 'protocol_next'), k.params().protocolHours], [next, 1], 'sin 2/3 nada se mueve');
    // Quien propone el bloque siguiente lo fecha en la hora de entrada (dentro de una hora): nadie lo vota.
    const forge = (time) => { const b = { chain: 'test', height: k.height + 1, prev: k.lastHash, time, proposer: node.address, lastCommit: k.lastCommit, txs: [], results: 'f'.repeat(64) }; b.hash = blockHash(b); return b; };
    assert.throws(() => g.twin.validate(forge(next.notBefore)), /bloque con hora futura/, 'un bloque fechado en la hora de entrada, antes de tiempo, no es válido');
    assert.throws(() => g.twin.validate(forge(Date.now() + K.MAX_CLOCK_DRIFT + 5000)), /bloque con hora futura/);
    // Lo más que puede adelantar es el margen de reloj: un bloque fechado dentro de ese margen se ejecuta con la 6.
    const { block: near } = k.build([g.tx(founder, 'transfer', { to: mid.address, amount: 1 })], node.address, Date.now() + K.MAX_CLOCK_DRIFT - 2000);
    assert.equal(k.protocolAt(near.height, undefined, near.time), 6);
    g.twin.validate(near);
    assert.deepEqual([K.MAX_CLOCK_DRIFT, K.MAX_BLOCK_AGE], [10_000, 120_000], 'los márgenes que acotan lo que puede mover quien propone');
    ok('con el 23 % del stake no se aprueba, no se anula y no se cambia el plazo (la urgente exige el 80 %); quien propone un bloque no puede fecharlo en la hora de entrada: lo más que adelanta es el margen de reloj (10 s)');
  }
  K.PROTOCOL = REAL_PROTOCOL;
}
console.log('');

// Pruebas de la lógica del servicio root (root/logic/), sin red: se ejecuta sobre el núcleo directamente.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { Kernel, voteBody } from '../src/kernel.js';
import { newWallet, sign, signTx, sha256 } from '../src/crypto.js';
import { zipDir } from '../src/blobs.js';

const ok = (s) => console.log(`  ✓ ${s}`);
const U = 1_000_000;
const ROOT_ZIP = zipDir(fileURLToPath(new URL('../root', import.meta.url)));
const GUESTBOOK = zipDir(fileURLToPath(new URL('../examples/guestbook', import.meta.url)));

// Una red de bolsillo: un nodo validador y las wallets que haga falta.
function net({ token } = {}) {
  const founder = newWallet(), node = newWallet();
  const k = new Kernel({ chain: 'test', time: 1_800_000_000_000, founder: founder.address, token, alloc: { [founder.address]: 10_000 * U }, validators: { [node.address]: 5000 * U }, rootBlob: ROOT_ZIP.toString('base64') });
  const nonces = new Map();
  let now = k.time;
  const moves = []; // el libro, reconstruido a partir de los recibos
  for (const e of k.genesisEvents) if (e.type === 'move') moves.push(e);
  // Firma y ejecuta una operación en un bloque nuevo. Devuelve su recibo.
  const call = (w, method, args = {}, { blob, service = 'root', after = 1000 } = {}) => {
    const n = (nonces.get(w.address) ?? 0) + 1;
    const tx = signTx('test', { service, method, args, nonce: n, blob }, w);
    now += after;
    const { block, exec } = k.build([tx], node.address, now);
    if (!exec.receipts.length) return { ok: false, error: 'not_included' };
    nonces.set(w.address, n);
    k.validate(block, { checkTime: false });
    k.commit(block, exec, { round: 0, sigs: [{ from: node.address, sig: sign(voteBody('test', { t: 'precommit', height: block.height, round: 0, block: block.hash }), node) }] });
    for (const r of exec.rewards) moves.push({ from: 'mint', to: r.to, amount: r.amount, why: 'reward' });
    const rc = exec.receipts[0];
    moves.push({ from: w.address, to: 'burn', amount: rc.burned, why: 'fee' }, { from: w.address, to: node.address, amount: rc.tip, why: 'fee' });
    for (const e of rc.events ?? []) if (e.type === 'move') moves.push(e);
    return rc;
  };
  return { k, founder, node, call, moves, get: (key) => k.get('root', key) };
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
  assert.equal(get(`stake:${node2.address}:${founder.address}`), 600 * U);
  ok('varias wallets pueden poner stake en un mismo nodo; al llegar al mínimo, valida');
  assert.equal(call(other, 'unstake', { node: node2.address, amount: 401 * U }).error, 'not_your_stake');
  assert.equal(call(other, 'unstake', { node: node.address, amount: 1 }).error, 'not_your_stake');
  const before = k.balance(other.address);
  r = call(other, 'unstake', { node: node2.address, amount: 400 * U });
  assert.equal(k.balance(other.address) - before, 400 * U - r.fee);
  assert.equal(k.validators.size, 1);
  ok('cada uno retira solo lo suyo y lo recupera íntegro');
  assert.equal(call(founder, 'unstake', { node: node2.address, amount: 600 * U }).ok, true);
  assert.equal(call(founder, 'unstake', { node: node.address, amount: 5000 * U }).error, 'last_validator');
  ok('la red no puede quedarse sin validadores');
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
  const k = new Kernel({ chain: 'test', time: 1_800_000_000_000, founder: founder.address, alloc: { [founder.address]: 100 * U, [ana.address]: 3100 * U, [bob.address]: 2100 * U, [nobody.address]: 10 * U }, validators: { [n1.address]: 5000 * U }, rootBlob: ROOT_ZIP.toString('base64') });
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
console.log('');

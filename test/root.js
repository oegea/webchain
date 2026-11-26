// Pruebas de la lógica del servicio root (root/logic/), sin red: se ejecuta sobre el núcleo directamente.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { Kernel, voteBody } from '../src/kernel.js';
import { newWallet, sign, signTx, sha256 } from '../src/crypto.js';
import { zipDir } from '../src/blobs.js';
import { DEFAULT_PARAMS, PARAMS_META } from '../src/params.js';

const ok = (s) => console.log(`  ✓ ${s}`);
const U = 1_000_000;
const ROOT_ZIP = zipDir(fileURLToPath(new URL('../root', import.meta.url)));
const CLUB = zipDir(fileURLToPath(new URL('../examples/club', import.meta.url)));
const GUESTBOOK = zipDir(fileURLToPath(new URL('../examples/guestbook', import.meta.url)));

// Una red de bolsillo: un nodo validador y las wallets que haga falta.
function net({ token, without } = {}) {
  const founder = newWallet(), node = newWallet();
  // "without": simula una red nacida antes de que existiera ese ajuste.
  const drop = (o) => Object.fromEntries(Object.entries(o).filter(([key]) => key !== without));
  const k = new Kernel({ chain: 'test', time: 1_800_000_000_000, founder: founder.address, token, ...(without ? { params: drop(DEFAULT_PARAMS), meta: drop(PARAMS_META) } : {}), alloc: { [founder.address]: 10_000 * U }, validators: { [node.address]: 5000 * U }, rootBlob: ROOT_ZIP.toString('base64') });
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
  return { k, founder, node, call, moves, get: (key) => k.get('root', key), last: () => last };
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
  assert.deepEqual(get('unbonding').map((e) => [e.staker === other.address, e.amount / U]), [[true, 400]]);
  call(founder, 'transfer', { to: other.address, amount: 1 }, { after: 2 * 86_400_000 });
  assert.equal(k.balance(other.address), before - r.fee + 1, 'a los 2 días sigue retenido');
  call(founder, 'transfer', { to: other.address, amount: 1 }, { after: 1.1 * 86_400_000 });
  assert.equal(k.balance(other.address), before - r.fee + 2 + 400 * U, 'pasado el plazo vuelve íntegro');
  assert.deepEqual(get('unbonding'), []);
  ok('cada uno retira solo lo suyo: deja de contar al instante y lo recupera íntegro tras la espera');
  assert.equal(call(founder, 'unstake', { node: node2.address, amount: 600 * U }).ok, true);
  assert.ok(get('unbonding').some((e) => e.staker === founder.address));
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
  // 5 % de: 400 del fundador + 200 de Ana en stake + 200 de Ana en espera = 40
  assert.equal(r.result.slashed, 40 * U);
  assert.deepEqual(get('stakers:' + cheat.address), { [founder.address]: 380 * U, [ana.address]: 190 * U });
  assert.equal(get('unbonding')[0].amount, 190 * U, 'el stake en espera de retirada también se penaliza');
  assert.equal(get('validators')[cheat.address], 570 * U);
  assert.equal(k.balance(reporter.address) - repBefore, 4 * U - r.fee, 'quien denuncia recibe una décima parte');
  assert.equal(get('burned') - burned, 36 * U + r.burned);
  assert.ok(supply - get('supply') >= 36 * U, 'lo penalizado se destruye');
  assert.equal(call(reporter, 'report', { a, b }).error, 'already_reported');
  assert.equal(call(founder, 'report', { a: b, b: a }).error, 'already_reported');
  ok('se destruye el 5 % del stake del nodo, también del que estaba en espera; quien denuncia cobra el 10 %; no se penaliza dos veces');

  const sums = new Map();
  for (const m of moves) { sums.set(m.from, (sums.get(m.from) ?? 0) - m.amount); sums.set(m.to, (sums.get(m.to) ?? 0) + m.amount); }
  for (const w of [founder, ana, reporter]) assert.equal(sums.get(w.address) ?? 0, k.balance(w.address));
  assert.equal(sums.get('stake:' + cheat.address), 570 * U);
  assert.equal(sums.get('unbonding'), 190 * U);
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
}

console.log('\n▸ Rendimiento del stake');
{
  const { k, founder, node, call, last } = net();
  const ana = newWallet();
  call(founder, 'transfer', { to: ana.address, amount: 2000 * U });
  call(ana, 'stake', { node: node.address, amount: 1250 * U }); // fundador 5000, Ana 1250 → 80 % / 20 %
  call(founder, 'transfer', { to: ana.address, amount: 1 }); // el stake nuevo empieza a rendir desde el bloque siguiente
  const nodeBefore = k.balance(node.address);
  const r = call(founder, 'transfer', { to: ana.address, amount: 1 }, { after: 86_400_000 });
  const rewards = last().rewards;
  assert.deepEqual(rewards.map((x) => x.to).sort(), [ana.address, founder.address].sort());
  const of = (w) => rewards.find((x) => x.to === w.address).amount;
  assert.ok(Math.abs(of(founder) / of(ana) - 4) < 0.001, 'reparto proporcional al stake de cada uno');
  const expected = Math.floor((6250 * U * 0.05) / 365);
  assert.ok(Math.abs(of(founder) + of(ana) - expected) <= 2, `un día al 5 % anual sobre 6250: ${expected}`);
  assert.equal(k.balance(node.address) - nodeBefore, r.tip, 'el operador del nodo solo cobra su parte de la comisión');
  ok('el rendimiento va a quienes pusieron el stake, en proporción; el operador del nodo cobra las comisiones');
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
  const { k, founder, call, get } = net();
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

  // Otra wallet puede reclamar el mismo dominio: en la cadena conviven; lo que decide es el DNS, que mira cada nodo.
  assert.equal(call(eve, 'domain_rent', { domain: 'miweb.com', days: 1 }).ok, true);
  assert.equal(get(`dom:miweb.com:${eve.address}`).target, null);
  assert.equal(get(`dom:miweb.com:${founder.address}`).target, service);
  assert.equal(call(eve, 'domain_point', { domain: 'otra.com', target: service }).error, 'not_domain_owner');
  assert.equal(call(founder, 'domain_point', { domain: 'miweb.com', target: null }).ok, true);
  assert.equal(get(`dom:miweb.com:${founder.address}`).target, null);
  ok('dos wallets pueden reclamar un mismo dominio sin pisarse; cada una gestiona solo lo suyo');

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

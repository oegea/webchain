// Peor caso de cómputo de cada operación del root.
//
// Varias operaciones leen y reescriben registros que contienen una lista entera (quién tiene stake en un nodo, qué
// nodos hay). Su coste no depende de quien firma, sino de lo llena que esté la lista, y la puede llenar un tercero.
// Tres veces se ha podido bloquear así algo de lo que dependía la red (aportar stake, denunciar una doble firma,
// votar). Esta prueba llena TODAS las listas hasta el máximo que permiten las reglas y ejecuta cada operación:
// ninguna puede quedarse sin cómputo, y todas deben tener margen.
//
//   node test/gas.js
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { Kernel, voteBody } from '../src/kernel.js';
import { newWallet, sign, signTx, sha256, jsonBytes } from '../src/crypto.js';
import { zipDir } from '../src/blobs.js';
import { K, DEFAULT_PARAMS, PARAMS_META } from '../src/params.js';

const U = 1_000_000, H = 3_600_000, D = 24 * H;
const ROOT_ZIP = zipDir(fileURLToPath(new URL('../root', import.meta.url)));
const GUESTBOOK = zipDir(fileURLToPath(new URL('../examples/guestbook', import.meta.url)));

const founder = newWallet(), node = newWallet();
const k = new Kernel({
  chain: 'gas', time: 1_800_000_000_000, founder: founder.address, protocol: K.PROTOCOL,
  rootBlob: ROOT_ZIP.toString('base64'), meta: PARAMS_META,
  params: { ...DEFAULT_PARAMS, minStake: 1000 * U, handoutAmount: 1000 * U, handoutHours: 8760 }, alloc: { [founder.address]: 50_000_000 * U }, validators: { [node.address]: 9_000_000 * U },
});
const nonces = new Map();
let now = k.time;
const worst = {}; // operación → mayor cómputo visto
const exits = {}; // operación → más bytes vistos en su recibo al salir del sandbox (resultado, o error y detalle): desde la versión 5 consumen cómputo
const signers = []; // nodos que, además del principal, firman cada bloque (y por tanto rinden)
function call(w, method, args = {}, { after = 1000, service = 'root', blob } = {}) {
  const n = (nonces.get(w.address) ?? 0) + 1;
  const tx = signTx('gas', { service, method, args, nonce: n, blob }, w);
  now += after;
  const { block, exec } = k.build([tx], node.address, now);
  if (!exec.receipts.length) throw new Error(`${method}: la operación no entró en el bloque`);
  nonces.set(w.address, n);
  const set = k.validators;
  k.validate(block, { checkTime: false });
  k.commit(block, exec, { round: 0, sigs: [node, ...signers].filter((w) => set.has(w.address)).map((w) => ({ from: w.address, sig: sign(voteBody('gas', { t: 'precommit', height: block.height, round: 0, block: block.hash }), w) })) });
  const r = exec.receipts[0];
  if (service === 'root') worst[method] = Math.max(worst[method] ?? 0, r.gas);
  if (service === 'root') exits[method] = Math.max(exits[method] ?? 0, r.ok ? jsonBytes(r.result ?? null) : Buffer.byteLength(r.error) + (r.detail === undefined ? 0 : jsonBytes(r.detail)));
  return r;
}
const must = (r, what) => { assert.equal(r.ok, true, `${what}: ${r.error} ${JSON.stringify(r.detail ?? '')}`); return r; };
const scan = (prefix, f) => { const o = {}; for (const [kk, v] of k.kv) if (kk.startsWith('root/' + prefix)) o[kk.slice(kk.lastIndexOf(':') + 1)] = f(JSON.parse(v)); return o; };
// 'validators' y 'stakers:<nodo>': resumen de los registros por nodo (val:) y por aportación (stk:).
const get = (key) => (key === 'validators' ? scan('val:', (v) => v) : key.startsWith('stakers:') ? scan(`stk:${key.slice(8)}:`, (v) => v.a) : k.get('root', key));
const funded = (amount = 50) => { const w = newWallet(); must(call(founder, 'transfer', { to: w.address, amount: amount * U }), 'transfer'); return w; };

console.log('\n▸ Peor caso de cómputo: todas las listas al máximo que permiten las reglas');

// 1) La red llena: 50 nodos, y dos de ellos con 100 personas cada uno.
const full = newWallet(), other = newWallet(); // dos nodos concurridos
must(call(founder, 'stake', { node: full.address, amount: 2000 * U }), 'stake');
signers.push(full); // el nodo concurrido firma: todos sus stakers tienen rendimiento pendiente cuando se le penaliza
must(call(founder, 'stake', { node: other.address, amount: 2000 * U }), 'stake');
const crowd = [];
for (let i = 0; i < 98; i++) { const w = funded(40); crowd.push(w); must(call(w, 'stake', { node: full.address, amount: 2 * U }), 'stake'); } // 98 + el fundador: vip será la número 100
for (let i = 0; i < 97; i++) must(call(funded(10), 'stake', { node: other.address, amount: 1 * U }), 'stake'); // 97 + el fundador + vip + ana
while (Object.keys(get('validators')).length < k.params().maxValidators) must(call(founder, 'stake', { node: newWallet().address, amount: 1 * U }), 'stake');
assert.deepEqual([Object.keys(get('stakers:' + full.address)).length, Object.keys(get('validators')).length], [99, 50]);

// 2) Una wallet con todas SUS listas llenas: 32 cesiones vivas, 16 retiradas en cola, 4 traslados en tránsito y
//    voto en 8 propuestas abiertas. Tiene stake en los dos nodos concurridos.
const vip = funded(200_000);
must(call(vip, 'stake', { node: other.address, amount: 3000 * U }), 'stake');
for (let i = 0; i < 31; i++) must(call(vip, 'grant', { to: vip.address, amount: 100 * U, days: 3000 + i }), 'grant'); // sin transferir
must(call(vip, 'grant', { to: vip.address, amount: 500 * U, days: 3650, stake: true, node: other.address }), 'grant'); // obligado a stake
assert.equal(get('locks:' + vip.address).grants.length, 32);
must(call(vip, 'stake_locked', { node: other.address, amount: 1500 * U }), 'stake_locked');
for (let i = 0; i < 4; i++) must(call(vip, 'restake', { from: other.address, to: full.address, amount: 100 * U }), 'restake');
assert.equal(get('moved:' + vip.address).length, 4);
assert.deepEqual([Object.keys(get('stakers:' + full.address)).length, Object.keys(get('stakers:' + other.address)).length], [100, 99]);
for (let i = 0; i < 16; i++) must(call(vip, 'unstake', { node: other.address, amount: 2 * U }), 'unstake');
assert.equal(get('unbond:' + vip.address).length, 16);

// 3) Propuestas: 8 abiertas con muchos votantes de poco stake, y vip con voto en todas.
const reason = 'Motivo desarrollado para que la propuesta sea válida: se describe qué ocurre, a qué afecta y qué se pretende hacer con ello.';
const ids = [];
for (let i = 0; i < 8; i++) {
  const r = must(call(vip, 'propose', { kind: 'hide', data: { targets: Array.from({ length: 20 }, (_, j) => ({ kind: 'name', id: `nombre-${i}-${j}` })), category: 'other', reason: reason.slice(0, 500) } }), 'propose');
  assert.equal(r.result.status, 'open');
  ids.push(r.result.id);
}
for (const w of crowd.slice(0, 60)) must(call(w, 'vote', { id: ids[0], yes: false }), 'vote');
// Y todos los del nodo concurrido, con voto en las 8: al penalizarlo hay que ajustar 100 × 8 votos.
for (const w of crowd) for (const id of ids) if (!get(`vote:${id}:${w.address}`)) must(call(w, 'vote', { id, yes: false }), 'vote');
assert.ok(JSON.stringify(get('prop:' + ids[1])).length > 2000 && get('voted:' + crowd[97].address).length === 8);
assert.equal(get('voted:' + vip.address).length, 8);
must(call(vip, 'vote', { id: ids[0], yes: false }), 'vote'); // cambia su voto en la más concurrida

// 4) El nodo concurrido hace doble firma con todo esto encima; y a vip se le liquidan sus cuatro traslados.
const ev = (who, round) => { const v = (b) => { const x = { t: 'precommit', height: 2, round, block: b, from: who.address }; return { ...x, sig: sign(voteBody('gas', x), who) }; }; return { a: v('a'.repeat(64)), b: v('b'.repeat(64)) }; };
must(call(founder, 'report', ev(other, 0)), 'report'); // el nodo que vip dejó: sus traslados responden de esto
must(call(founder, 'report', ev(full, 0)), 'report'); // 100 personas, con votos abiertos que hay que ajustar
must(call(vip, 'withdraw', {}, { after: 8 * D }), 'withdraw'); // liquida los 4 traslados (con penalización) y recoge las 16 retiradas (con parte bloqueada y penalización)
assert.deepEqual([get('moved:' + vip.address), get('unbond:' + vip.address)], [undefined, undefined]);
must(call(vip, 'unstake', { node: full.address, amount: 2 * U }), 'unstake');
must(call(vip, 'restake', { from: full.address, to: other.address, amount: 50 * U }), 'restake');
must(call(vip, 'claim', { node: full.address }), 'claim');
must(call(vip, 'stake', { node: full.address, amount: 5 * U }), 'stake');
assert.equal(call(vip, 'unlock', {}).error, 'nothing_to_unlock'); // recorre las 32 cesiones aunque no libere nada

// 5) Lo demás, con sus tamaños máximos.
const ana = funded(5000);
must(call(vip, 'grant', { to: ana.address, amount: 300 * U, days: 30, stake: true, node: other.address }), 'grant'); // ana será la número 100 de ese nodo
must(call(ana, 'grant_accept', { from: vip.address }), 'grant_accept');
must(call(vip, 'grant', { to: ana.address, amount: 300 * U, days: 30 }), 'grant');
must(call(ana, 'grant_decline', { from: vip.address }), 'grant_decline');
must(call(vip, 'grant', { to: ana.address, amount: 300 * U, days: 30 }), 'grant');
must(call(vip, 'grant_cancel', { to: ana.address }), 'grant_cancel');
const app = must(call(ana, 'deploy', { codeHash: sha256(GUESTBOOK), size: GUESTBOOK.length }, { blob: GUESTBOOK.toString('base64') }), 'deploy').result;
// Un almacén compartido por 8 apps, cada una con 7 almacenes ya: lo máximo que admite.
const apps8 = [app.service];
for (let i = 0; i < 7; i++) { const z = zipDir(fileURLToPath(new URL('../examples/guestbook', import.meta.url))); apps8.push(must(call(ana, 'deploy', { codeHash: sha256(z), size: z.length }, { blob: z.toString('base64') }), 'deploy').result.service); }
for (let i = 0; i < 6; i++) must(call(ana, 'store_create', { services: apps8 }), 'store_create');
must(call(ana, 'store_create', { services: apps8 }), 'store_create');
must(call(ana, 'name_rent', { name: 'a' + 'b'.repeat(31), days: 365, auto: true }), 'name_rent');
must(call(ana, 'name_point', { name: 'a' + 'b'.repeat(31), target: app.service }), 'name_point');
must(call(ana, 'name_auto', { name: 'a' + 'b'.repeat(31), auto: false }), 'name_auto');
const host = `${'x'.repeat(60)}.${'y'.repeat(60)}.${'z'.repeat(40)}.example`; // lo más largo que cabe en una clave
must(call(ana, 'domain_rent', { domain: host, days: 365, auto: true, target: app.service }), 'domain_rent');
must(call(ana, 'domain_point', { domain: host, target: null }), 'domain_point');
must(call(ana, 'domain_auto', { domain: host, auto: false }), 'domain_auto');
must(call(ana, 'domain_check', { domain: host }), 'domain_check');
must(call(founder, 'transfer', { to: node.address, amount: 10 * U }), 'transfer');
must(call(node, 'domain_attest', { domain: host, wallet: ana.address, ok: true, seen: Array.from({ length: 8 }, () => 'w'.repeat(200)) }), 'domain_attest');
for (let part = 1; part <= 8; part++) must(call(node, 'statement', { text: 'Declaración. ' + 'x'.repeat(3480), part, parts: 8 }), 'statement');
must(call(node, 'statement', { text: null }), 'statement');
// La cartera publicadora del software señala una versión: la propuesta que la autoriza y la operación `release`.
must(call(founder, 'propose', { kind: 'publisher', data: { wallet: ana.address, delayHours: 720 } }), 'propose');
must(call(ana, 'release', { tree: 'f'.repeat(64), root: { codeHash: 'e'.repeat(64), size: 10_240 * 1024 }, service: app.service, version: '9999.9999.999999998' }), 'release');
must(call(ana, 'release', { tree: 'f'.repeat(64), root: { codeHash: 'e'.repeat(64), size: 10_240 * 1024 }, service: app.service, version: '9999.9999.999999999' }), 'release');
// Pedir tokens: la única operación que no paga su cómputo, así que su tope es propio y fijo (K.HANDOUT_GAS). Su coste
// no depende de ninguna lista ni de nada que elija un tercero: lee los ajustes, el registro del fondo y el saldo de
// quien pide. Se mide con las cifras más largas que caben (entrega máxima, fondo y totales enormes, intervalo máximo)
// y pidiendo una wallet que no ha existido nunca.
must(call(founder, 'handout_fund', { amount: 40_000_000 * U }), 'handout_fund');
must(call(newWallet(), 'handout_claim', {}), 'handout_claim');
must(call(founder, 'handout_fund', { amount: 1 }), 'handout_fund'); // con el registro ya lleno de cifras
must(call(vip, 'handout_claim', {}, { after: 8761 * H }), 'handout_claim'); // segunda entrega, a una wallet con todo lo suyo lleno
const allParams = Object.fromEntries(Object.entries(k.params()).filter(([key]) => !['minStake', 'maxValidators'].includes(key)));
must(call(founder, 'propose', { kind: 'params', data: allParams }), 'propose'); // todos los ajustes a la vez, y se aplica
must(call(founder, 'propose', { kind: 'halt', data: { category: 'other', reason: reason.padEnd(1200, '.') } }), 'propose');
must(call(founder, 'propose', { kind: 'halt_extend', data: { reason: reason.padEnd(1200, '.') } }), 'propose');
must(call(founder, 'propose', { kind: 'erase', data: { targets: Array.from({ length: 20 }, (_, j) => ({ kind: 'record', id: app.store, key: 'k'.repeat(195) + String(j).padStart(2, '0') })), category: 'other', reason: reason.padEnd(1200, '.') } }), 'propose');
must(call(founder, 'close', { id: ids[1] }, { after: 5 * D }), 'close'); // caducada: reparte el depósito entre los primeros votantes

// Resultado: cada operación, frente a su límite.
const limit = (m) => (m === 'handout_claim' ? K.HANDOUT_GAS : k.gasLimit('root', k.params(), m)); // la petición gratuita tiene su tope aparte
const rows = Object.entries(worst).sort((a, b) => b[1] / limit(b[0]) - a[1] / limit(a[0]));
for (const [m, g] of rows) console.log(`  ${m.padEnd(15)} ${String(g).padStart(7)} de ${String(limit(m)).padStart(7)}  ${'█'.repeat(Math.ceil((g / limit(m)) * 30))} ${(100 * g / limit(m)).toFixed(0)} %  · sale al recibo: ${exits[m]} bytes`);
// Desde la versión 5, lo que la operación deja en su recibo consume cómputo por sus bytes. Las cifras de arriba ya lo
// llevan dentro (esta red está en la 5). Para que ninguna operación del root «se quede sin presupuesto» por ese
// cargo, lo que sale tiene que ser pequeño frente a su límite, también con todo lleno: ninguna deja más de 600 bytes
// ni gasta en ello más de un 2 % de su cómputo.
const fat = Object.entries(exits).filter(([m, b]) => b > 600 || b > limit(m) * 0.02);
assert.deepEqual(fat.map(([m, b]) => `${m} (${b} bytes)`), [], 'operaciones del root cuyo recibo pesa demasiado frente a su límite de cómputo');
const tight = rows.filter(([m, g]) => g > limit(m) * 0.7);
assert.deepEqual(tight.map(([m, g]) => `${m} (${g})`), [], 'operaciones a menos de un 30 % de quedarse sin cómputo en el peor caso');
const seen = Object.keys(worst).sort();
const all = ['claim', 'close', 'deploy', 'domain_attest', 'domain_auto', 'domain_check', 'domain_point', 'domain_rent', 'grant', 'grant_accept', 'grant_cancel', 'grant_decline', 'handout_claim', 'handout_fund', 'name_auto', 'name_point', 'name_rent', 'propose', 'release', 'report', 'restake', 'stake', 'stake_locked', 'statement', 'store_create', 'transfer', 'unlock', 'unstake', 'vote', 'withdraw'];
assert.deepEqual(seen, all, 'esta prueba debe cubrir todas las operaciones del root: si se añade una, hay que medirla aquí');
console.log(`  ✓ las ${seen.length} operaciones caben en su límite con las listas al máximo, todas con más de un 30 % de margen`);
console.log(`  ✓ lo que cada una deja en su recibo (hasta ${Math.max(...Object.values(exits))} bytes) consume menos de un 2 % de su límite: el cobro de la salida no deja a ninguna sin cómputo`);

// El cobro por tamaño (versión 5, docs/adr/0050) no sale del presupuesto de cómputo. Las veces que una operación «se
// quedó sin presupuesto» fue porque algo ajeno a quien firma consumía su cómputo. El tamaño no es cómputo: no cambia
// el límite de ninguna operación, y una operación con el relleno máximo gasta el mismo cómputo que sin él, también
// con la red llena.
{
  const p = k.params();
  for (const m of [...all, 'transfer', 'cualquiera']) assert.equal(k.gasLimit('root', p, m, 5), k.gasLimit('root', p, m, 4), `el límite de cómputo de ${m} es el mismo en la versión 4 y en la 5`);
  assert.equal(k.gasLimit('s' + '0'.repeat(24), p, 'x', 5), k.gasLimit('s' + '0'.repeat(24), p, 'x', 4));
  assert.equal(k.protocolAt(), K.PROTOCOL);
  const pad = 'x'.repeat(31 * 1024);
  const pairs = [
    ['transfer', () => ({ to: newWallet().address, amount: 1 })],
    ['stake', () => ({ node: node.address, amount: 1 * U })],
    ['unstake', () => ({ node: node.address, amount: 1 * U })],
    ['no_existe', () => ({})],
  ];
  const a = funded(60), b = funded(60); // dos wallets en el mismo estado: una firma sin relleno y la otra con él
  for (const [m, args] of pairs) {
    const plain = call(a, m, args()), padded = call(b, m, { ...args(), relleno: pad });
    assert.deepEqual([padded.ok, padded.error, padded.gas], [plain.ok, plain.error, plain.gas], `${m}: con 31 KB de relleno hace lo mismo y gasta el mismo cómputo`);
    assert.equal(padded.fee - plain.fee, 31 * p.storagePerKb, `${m}: la diferencia de comisión es solo el tamaño (32 KB frente a 1 KB)`);
    assert.ok(padded.gas < k.gasLimit('root', p, m) * 0.7);
  }
  delete worst.no_existe;
  console.log('  ✓ el cobro por tamaño no toca el cómputo: mismos límites en las versiones 4 y 5, y una operación con el relleno máximo gasta el mismo cómputo y solo paga de más lo que ocupa');
}

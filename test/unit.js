// Pruebas del intérprete de lógica y del mantenimiento del root (sin red).
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { Kernel, voteBody } from '../src/kernel.js';
import { runLogic } from '../src/vm.js';
import { newWallet, sign, signTx } from '../src/crypto.js';
import { zipDir } from '../src/blobs.js';
import { DEFAULT_PARAMS } from '../src/params.js';

// Los zips en disco: solo se guardan y se sirven si sus bytes tienen exactamente la huella que dicen.
{
  const require2 = (await import('node:module')).createRequire(import.meta.url);
  const fsx = await import('node:fs'); const osx = await import('node:os'); const px = await import('node:path');
  const { zipSync, strToU8 } = await import('fflate');
  const { BlobStore, LazyFiles, Book } = await import('../src/book.js');
  const { parseBlob } = await import('../src/blobs.js');
  const sha256 = (b) => (require2('node:crypto')).createHash('sha256').update(b).digest('hex');
  const dir = fsx.mkdtempSync(px.join(osx.tmpdir(), 'wc-blobs-'));
  const good = Buffer.from(zipSync({ 'index.html': strToU8('<h1>la app de verdad</h1>') }));
  const evil = Buffer.from(zipSync({ 'index.html': strToU8('<h1>suplantada</h1>') }));
  const H = sha256(good);
  const store = new BlobStore(px.join(dir, 'blobs'));
  let blob = parseBlob(good);
  assert.equal(store.offload(blob, H, () => evil), false, 'un zip con otra huella no se guarda');
  assert.ok(blob.files instanceof Map && !fsx.existsSync(store.path(H)), 'ni se escribe en disco ni sustituye a los ficheros en memoria');
  assert.equal(store.offload(blob, H, () => good), true);
  assert.equal(Buffer.from(blob.files.get('index.html')).toString(), '<h1>la app de verdad</h1>');
  // Si alguien cambia el fichero en disco, deja de servirse: no se entrega lo que no tiene esa huella.
  fsx.writeFileSync(store.path(H), evil);
  const again = new LazyFiles(store.path(H), H, ['index.html']);
  store.drop('0'.repeat(64));
  const fresh = new BlobStore(px.join(dir, 'blobs2'));
  fsx.mkdirSync(px.join(dir, 'blobs2')); fsx.writeFileSync(fresh.path(H), evil);
  assert.equal(new LazyFiles(fresh.path(H), H, ['index.html']).get('index.html'), undefined, 'un zip manipulado en disco no se sirve');
  blob = parseBlob(good);
  assert.equal(fresh.offload(blob, H, () => good), true);
  assert.equal(sha256(fsx.readFileSync(fresh.path(H))), H, 'y al volver a guardarlo se repone el bueno');
  // El libro en disco: una última línea a medio escribir se descarta; lo demás se lee tal cual.
  const file = px.join(dir, 'blocks.jsonl');
  fsx.writeFileSync(file, '{"a":"ñ€"}\n\n{"b":2}\n{"c":');
  const book = new Book(file); const got = [];
  book.load((t) => got.push(t));
  assert.deepEqual([got, book.length, book.get(0), book.get(1)], [['{"a":"ñ€"}', '{"b":2}'], 2, '{"a":"ñ€"}', '{"b":2}']);
  book.append('{"d":"日本"}');
  book.rewrite((i) => (i === 0 ? '{"a":1}' : undefined));
  book.append('{"e":5}');
  assert.deepEqual([...book], ['{"a":1}', '{"b":2}', '{"d":"日本"}', '{"e":5}']);
  assert.equal(fsx.readFileSync(file, 'utf8'), '{"a":1}\n{"b":2}\n{"d":"日本"}\n{"e":5}\n');
  fsx.rmSync(dir, { recursive: true, force: true });
  console.log('  ✓ un zip solo se guarda y se sirve con su huella exacta; el libro en disco resiste líneas rotas y reescrituras');
}
// Un nodo solo comprueba «pares» que estén en internet: no se le puede usar para sondear una red interna.
{
  const { privateAddress, isPublicUrl } = await import('../src/node.js');
  for (const ip of ['127.0.0.1', '10.1.2.3', '172.16.0.9', '172.31.255.1', '192.168.1.1', '169.254.169.254', '100.64.0.1', '0.0.0.0', '224.0.0.1', '::1', '::', 'fd00::1', 'fe80::1', '::ffff:10.0.0.1', '::ffff:127.0.0.1']) assert.equal(privateAddress(ip), true, ip);
  for (const ip of ['8.8.8.8', '172.15.0.1', '172.32.0.1', '100.63.0.1', '1.1.1.1', '2606:4700:4700::1111']) assert.equal(privateAddress(ip), false, ip);
  for (const url of ['http://127.0.0.1:8080', 'http://localhost', 'http://[::1]:80', 'http://192.168.0.10', 'http://169.254.169.254/latest/meta-data', 'ftp://8.8.8.8', 'file:///etc/passwd', 'http://user:pw@8.8.8.8', 'no es una url', 'http://0x7f.1']) assert.equal(await isPublicUrl(url), false, url);
  assert.equal(await isPublicUrl('http://8.8.8.8:9000'), true);
  console.log('  ✓ las direcciones internas (la propia máquina, redes privadas, metadatos de nube) no se consideran pares válidos');
}
// Un zip pequeño que se abre a un tamaño desproporcionado (se paga por el zip, ocupa memoria lo abierto) se rechaza.
{
  const { zipSync } = await import('fflate');
  const { parseBlob } = await import('../src/blobs.js');
  const bomb = Buffer.from(zipSync({ 'index.html': new Uint8Array(40 * 1024 * 1024) }, { level: 9 }));
  assert.ok(bomb.length < 200 * 1024);
  assert.throws(() => parseBlob(bomb), /zip_too_big/);
  const fine = Buffer.from(zipSync({ 'index.html': new Uint8Array(900 * 1024) }, { level: 9 }));
  assert.ok(parseBlob(fine).files.has('index.html'), 'hasta 1 MB abierto, cualquier zip vale');
  console.log('  ✓ un zip que se abre a mucho más de 20 veces su tamaño se rechaza');
}
// Lo que el nodo abre hacia otros (ronda 36): a un mismo nodo, dos peticiones en curso de cada clase, y un tope de todas.
{
  const { outbound } = await import('../src/node.js');
  const { environmentFailure } = await import('../src/files.js');
  const a = outbound.take('push http://a'), b = outbound.take('push http://a');
  assert.ok(a && b); assert.equal(outbound.take('push http://a'), null, 'la tercera a un nodo que aún no ha contestado no se abre');
  const c = outbound.take('ask http://a'); assert.ok(c, 'pedirle algo va por otro carril: reenviar no deja al nodo sin poder sincronizar');
  assert.ok(outbound.take('push http://b'), 'y otro nodo no paga por el lento');
  a(); a(); assert.equal(outbound.total, 3, 'soltar dos veces la misma no descuenta dos');
  assert.ok(outbound.take('push http://a'));
  const was = outbound.cap; outbound.cap = outbound.total;
  assert.equal(outbound.take('push http://c'), null, 'con el tope de todas alcanzado, ninguna más');
  outbound.cap = was; outbound.inFlight.clear(); outbound.total = 0;
  // Lo que se reenvía espera su turno, no se descarta (fallo de la primera versión de ese tope: el consenso repite
  // sus mensajes en ráfaga, y de [propuesta, prevoto, precommit] el tercero no salía nunca).
  {
    const { relay } = await import('../src/node.js');
    const sent = [], open = [];
    let flying = 0, most = 0;
    const r = relay({ room: 3, send: (peer, body) => new Promise((res) => { flying += 1; most = Math.max(most, flying); sent.push(`${peer} ${body}`); open.push(() => { flying -= 1; res(); }); }) });
    const turn = () => new Promise((res) => setImmediate(res));
    const answer = async () => { while (open.length) { open.shift()(); await turn(); } };
    for (let vuelta = 0; vuelta < 2; vuelta++) for (const m of ['propuesta', 'prevoto', 'precommit']) r.put('a', m, m, { first: true });
    await turn();
    assert.deepEqual(sent, ['a propuesta', 'a prevoto'], 'a un par, dos en curso');
    assert.equal(r.waiting('a'), 1, 'el tercero espera (y repetido, espera una sola vez)');
    await answer();
    assert.deepEqual(sent, ['a propuesta', 'a prevoto', 'a precommit'], 'la ráfaga entera llega, en su orden');
    assert.equal(most, 2);
    // Un par que no contesta: sus operaciones esperan hasta el cupo; un mensaje del consenso entra siempre y pasa delante.
    sent.length = 0;
    let vivo = true;
    for (const k of ['t1', 't2', 't3', 't4', 't5']) r.put('b', k, k, { live: () => vivo || k !== 't4' });
    assert.equal(r.put('b', 't6', 't6'), false, 'cola de operaciones llena: no entra (el latido la volverá a anunciar)');
    assert.equal(r.put('b', 'voto', 'voto', { first: true }), true);
    r.put('c', 't1', 't1');
    await turn();
    assert.deepEqual(sent, ['b t1', 'b t2', 'b voto', 'c t1'], 'el voto no espera a las operaciones (carril propio), y el par lento no retiene lo de otro par');
    vivo = false; // t4 deja de estar pendiente mientras espera
    await answer();
    assert.deepEqual(sent.filter((x) => x.startsWith('b ')), ['b t1', 'b t2', 'b voto', 'b t3', 'b t5'], 'lo que ya no sirve no se envía');
    // Un par que deja de serlo: lo que le esperaba se retira.
    sent.length = 0;
    for (const k of ['x1', 'x2', 'x3']) r.put('d', k, k);
    r.sweep((peer) => peer !== 'd');
    assert.equal(r.waiting('d'), 0);
    await answer();
    assert.deepEqual(sent, ['d x1', 'd x2']);
    // Y un envío que falla no para la cola.
    const r2 = relay({ send: async (peer, body) => { sent.push(body); throw new Error('caído'); } });
    sent.length = 0;
    for (const k of ['1', '2', '3', '4']) r2.put('e', k, k);
    for (let i = 0; i < 6; i++) await turn();
    assert.deepEqual(sent, ['1', '2', '3', '4']);
  }
  for (const code of ['ENOSPC', 'EMFILE', 'ENFILE', 'EROFS', 'EIO', 'EDQUOT']) assert.equal(environmentFailure(Object.assign(new Error('x'), { code })), true, code);
  for (const e of [new Error('x'), Object.assign(new Error('x'), { code: 'ENOENT' }), Object.assign(new Error('x'), { code: 'ERR_ASSERTION' }), null, { code: 7 }]) assert.equal(environmentFailure(e), false);
  console.log('  ✓ un nodo que no contesta retiene como mucho dos peticiones de cada clase; «el sistema no deja escribir» se distingue de un fallo del programa');
}
// Escribir entero o lanzar (src/files.js, `writeAll`): una escritura que se queda corta sin lanzar no da nada por guardado.
{
  const fsx = await import('node:fs'); const osx = await import('node:os'); const px = await import('node:path');
  const { writeAll, writeAtomic } = await import('../src/files.js');
  const dir = fsx.mkdtempSync(px.join(osx.tmpdir(), 'wc-escribir-'));
  const real = fsx.default.writeSync;
  const fd = fsx.openSync(px.join(dir, 'a'), 'w');
  let calls = 0;
  fsx.default.writeSync = (f, buf, off = 0, len = buf.length - off) => { calls += 1; return real(f, buf, off, Math.min(len, 3)); }; // de tres en tres bytes
  try { writeAll(fd, 'línea entera con ñ y 日本\n'); writeAtomic(px.join(dir, 'b'), 'otra línea entera\n'); } finally { fsx.default.writeSync = real; }
  fsx.closeSync(fd);
  assert.deepEqual([fsx.readFileSync(px.join(dir, 'a'), 'utf8'), fsx.readFileSync(px.join(dir, 'b'), 'utf8'), calls > 10], ['línea entera con ñ y 日本\n', 'otra línea entera\n', true]);
  // Media línea y después «sin sitio»: lanza, no devuelve como si hubiera escrito.
  const fd2 = fsx.openSync(px.join(dir, 'c'), 'w');
  let n = 0;
  fsx.default.writeSync = (f, buf, off = 0, len = buf.length - off) => { if (n++) throw Object.assign(new Error('ENOSPC'), { code: 'ENOSPC' }); return real(f, buf, off, Math.floor(len / 2)); };
  try { assert.throws(() => writeAll(fd2, 'una línea que no cabe\n'), /ENOSPC/); } finally { fsx.default.writeSync = real; }
  // Y un disco que acepta la llamada pero no escribe nada: no se queda esperando para siempre.
  fsx.default.writeSync = () => 0;
  try { assert.throws(() => writeAll(fd2, 'x'), /no avanza/); } finally { fsx.default.writeSync = real; }
  fsx.closeSync(fd2);
  fsx.rmSync(dir, { recursive: true, force: true });
  console.log('  ✓ lo que no puede quedar a medias se escribe entero o lanza: una escritura corta sin error no da nada por guardado');
}
const ok = (s) => console.log(`  ✓ ${s}`);
const ctx = { sender: null, time: 1_700_000_000_000, height: 1, proposer: null, tx: 'ab'.repeat(32), seed: 'cd'.repeat(32), store: 's', stores: ['s'] };
const run = (code, gasLimit = 100_000) => runLogic({ code, method: 'f', args: {}, ctx, stores: ['s'], read: () => undefined, gasLimit });

console.log('\n▸ Intérprete de lógica');
{
  // Una app puede LEER el almacén del root (el estado público de la red), pero no escribir en él ni tocar el de otra app.
  const world = { 'root/staked_total': '123', 'd2/secreto': '"x"' };
  const go = (body) => runLogic({ code: `export function f() { ${body} }`, method: 'f', args: {}, ctx, stores: ['s'], read: (key) => world[key], gasLimit: 5000 });
  assert.equal(go(`return db.get('staked_total', 'root');`).result, 123);
  assert.equal(go(`db.set('staked_total', 1, 'root');`).error, 'foreign_store');
  assert.equal(go(`db.del('staked_total', 'root');`).error, 'foreign_store');
  assert.equal(go(`return db.get('secreto', 'd2');`).error, 'foreign_store');
  assert.equal(go(`db.set('a', 1); return db.get('a');`).result, 1);
  ok('una app lee el estado público de la red, pero solo escribe en su propio almacén');
}
const iso = run(`export function f() { return [typeof require, typeof process, typeof fetch, typeof XMLHttpRequest, typeof setTimeout, typeof WebAssembly, typeof os, typeof std].join(); }`);
assert.equal(iso.result, Array(8).fill('undefined').join());
ok('sin acceso a ficheros, red, procesos ni temporizadores');

const heavy = `export function f() { let x = 0; for (let i = 0; i < 300000; i++) x += i % 7; db.set('k', x); return [x, Math.random(), Math.random(), Date.now(), new Date().getTime()]; }`;
const runs = [run(heavy), run(heavy), run(heavy)];
assert.ok(runs[0].ok && runs[0].gas > 100, 'debe consumir cómputo medible');
for (const r of runs) { assert.deepEqual(r.result, runs[0].result); assert.equal(r.gas, runs[0].gas); }
assert.equal(runs[0].result[3], ctx.time);
assert.equal(runs[0].result[4], ctx.time);
ok(`misma entrada → mismo resultado y mismo coste (${runs[0].gas} unidades); reloj y azar deterministas`);

for (const [what, code] of [
  ['bucle infinito', `export function f() { for (;;) {} }`],
  ['bucle infinito con try/catch', `export function f() { for (;;) { try { for (;;) {} } catch (e) {} } }`],
  ['bomba de memoria', `export function f() { const a = []; for (;;) a.push('x'.repeat(1000000) + a.length); }`],
  ['recursión infinita', `export function f() { return f(); }`],
  ['escritura fuera de su almacén', `export function f() { db.set('bal:x', 1e9, 'root'); }`],
  ['lógica asíncrona', `export function f() { return Promise.resolve(1); }`],
  ['demasiados eventos', `export function f() { for (let i = 0; i < 1000; i++) emit('x', { i }); }`],
]) {
  const r = run(code);
  assert.equal(r.ok, false, what);
  assert.equal(r.writes.size, 0);
  ok(`${what}: cortado (${r.error})`);
}

console.log('\n▸ Renovación automática de nombres');
const DAY = 86_400_000;
const owner = newWallet(), node = newWallet(), other = newWallet();
const T0 = 1_800_000_000_000;
const k = new Kernel({ chain: 'test', time: T0, founder: owner.address, params: { ...DEFAULT_PARAMS, minStake: 1000 * 1_000_000, rewardBps: 500, unstakeDays: 3 }, alloc: { [owner.address]: 1e12, [other.address]: 1e12 }, validators: { [node.address]: 1e12 }, rootBlob: zipDir(fileURLToPath(new URL('../root', import.meta.url))).toString('base64') });
const nonces = new Map();
const call = (w, method, args) => { const n = (nonces.get(w.address) ?? 0) + 1; nonces.set(w.address, n); return signTx('test', { service: 'root', method, args, nonce: n }, w); };
let lastExec;
const block = (now, ...txs) => { const { block: b, exec } = k.build(txs, node.address, now); lastExec = exec; k.validate(b, { checkTime: false }); const sig = sign(voteBody('test', { t: 'precommit', height: b.height, round: 0, block: b.hash }), node); k.commit(b, exec, { round: 0, sigs: [{ from: node.address, sig }] }); return exec.receipts; };

let r = block(T0 + 1000, call(owner, 'name_rent', { name: 'miapp', days: 1, auto: true }), call(other, 'name_rent', { name: 'manual', days: 1, auto: false }));
assert.ok(r[0].ok && r[1].ok);
const first = k.get('root', 'name:miapp').expires;
const before = k.balance(owner.address);
r = block(T0 + 1.5 * DAY, call(other, 'name_rent', { name: 'miapp', days: 1 }), call(owner, 'name_rent', { name: 'manual', days: 1 }));
assert.equal(k.get('root', 'name:miapp').expires, first + DAY);
const yieldEarned = lastExec.rewards.reduce((t, x) => t + x.amount, 0); // se acumula en el nodo: no toca el saldo de nadie
assert.equal(before - k.balance(owner.address) - r[1].fee - r[1].result.cost, k.params().nameMid);
assert.ok(Math.abs(yieldEarned - Math.floor((1e12 * 0.05) / 365)) <= 1, 'un día al 5 % anual');
assert.equal(r[0].error, 'name_taken');
ok('el nombre con renovación automática se renueva solo y se cobra a su titular');

assert.equal(r[1].ok, true);
assert.equal(k.get('root', 'name:manual').owner, owner.address);
ok('el nombre sin renovación caduca y otra wallet puede alquilarlo');
console.log('');

// ── Frase de 24 palabras: se compara con implementaciones de referencia ──
{
  console.log('▸ Frase de recuperación y derivación de cuentas');
  const hd = await import('../root/hd.js');
  const bip39 = await import('@scure/bip39');
  const { wordlist } = await import('@scure/bip39/wordlists/english.js');
  const { derivePath } = await import('ed25519-hd-key');
  const wc = await import('../src/client.js');
  const hex = (b) => Buffer.from(b).toString('hex');

  const phrase = await hd.newMnemonic();
  assert.equal(phrase.split(' ').length, 24);
  assert.ok(bip39.validateMnemonic(phrase, wordlist));
  assert.equal(await hd.checkMnemonic(`  ${phrase.toUpperCase()}  `), null);
  const words = phrase.split(' ');
  assert.ok([undefined, 'checksum'].includes((await hd.checkMnemonic([words[1], words[0], ...words.slice(2)].join(' ')))?.code));
  assert.equal((await hd.checkMnemonic(words.slice(0, 23).join(' '))).code, 'length');
  assert.equal((await hd.checkMnemonic([...words.slice(0, 23), 'webchain'].join(' '))).code, 'unknown');
  ok('frases generadas válidas según la referencia BIP-39; se detectan errores al escribirlas');

  const ref = bip39.generateMnemonic(wordlist, 256);
  assert.equal(await hd.checkMnemonic(ref), null);
  const seed = await hd.mnemonicToSeed(ref);
  assert.equal(hex(seed), hex(bip39.mnemonicToSeedSync(ref)));
  for (const n of [0, 1, 7]) {
    const expected = derivePath(`m/44'/7765'/${n}'/0'`, hex(seed)).key;
    assert.equal(hex(await hd.derivePath(seed, [44, 7765, n, 0])), hex(expected));
    const w = await wc.walletFromSecret(await hd.accountSecret(ref, n));
    assert.match(w.address, /^w[0-9a-f]{64}$/);
  }
  assert.notEqual(await hd.accountSecret(ref, 0), await hd.accountSecret(ref, 1));
  assert.equal(await hd.accountSecret(ref, 3), await hd.accountSecret(`  ${ref}  `, 3));
  ok('semilla y cuentas derivadas idénticas a las implementaciones de referencia (BIP-39 + SLIP-0010)');
  console.log('');
}

// ── Empaquetado en el navegador: lo que crea root/zip.js debe abrirlo el nodo ──
{
  console.log('▸ Publicar arrastrando una carpeta');
  const zip = await import('../root/zip.js');
  const { parseBlob, zipDir } = await import('../src/blobs.js');
  const enc = new TextEncoder();
  const files = [
    { path: 'index.html', bytes: enc.encode('<h1>hola</h1>'.repeat(200)) },
    { path: 'logic.js', bytes: enc.encode('export function f() { return 1; }') },
    { path: 'img/ñandú.svg', bytes: enc.encode('<svg/>') },
  ];
  const packed = await zip.pack(files);
  const parsed = parseBlob(Buffer.from(packed));
  assert.deepEqual([...parsed.files.keys()].sort(), files.map((f) => f.path).sort());
  for (const f of files) assert.equal(Buffer.from(parsed.files.get(f.path)).toString(), Buffer.from(f.bytes).toString());
  assert.equal(parsed.logic, 'export function f() { return 1; }');
  assert.ok(packed.length < files[0].bytes.length, 'debe ir comprimido');
  ok('el .zip creado en el navegador lo abre el nodo, con el contenido intacto y comprimido');
  assert.deepEqual(zip.inspect(packed).map((e) => [e.name, e.size]).sort(), files.map((f) => [f.path, f.bytes.length]).sort());
  const real = zip.inspect(new Uint8Array(zipDir(fileURLToPath(new URL('../examples/club', import.meta.url)))));
  assert.deepEqual(real.map((e) => e.name).sort(), ['app.json', 'icon.svg', 'index.html', 'logic.js']);
  assert.throws(() => zip.inspect(enc.encode('esto no es un zip, aunque sea largo.')), /bad_zip/);
  ok('se puede ver qué trae un .zip antes de publicarlo');
  console.log('');
}

console.log('\n▸ Datos anidados sin medida');
{
  const { canonical, tooDeep } = await import('../src/crypto.js');
  const sample = { b: [1, { z: null, a: 'x', u: undefined }, [], {}], a: { c: [[['d']]], 'k"': 2 } };
  assert.equal(canonical(sample), '{"a":{"c":[[["d"]]],"k\\"":2},"b":[1,{"a":"x","z":null},[],{}]}');
  let deep = 'fin';
  for (let i = 0; i < 200_000; i++) deep = i % 2 ? [deep] : { a: deep };
  const text = canonical({ x: deep }); // la versión recursiva agotaría la pila: no puede fallar ni depender de la máquina
  assert.ok(text.startsWith('{"x":[{"a":[{"a":') && text.length > 600_000);
  assert.deepEqual([tooDeep(sample, 32), tooDeep(sample, 4), tooDeep(sample, 5), tooDeep({ x: deep }, 32), tooDeep('x', 0)], [false, true, false, true, false]);
  ok('la forma canónica de un dato no depende de cuánto esté anidado, y el anidamiento se mide sin recursión');
}

console.log('\n▸ JSON que viene de fuera');
{
  const { parseJson, cleanTx, extraFields, jsonSize } = await import('../src/crypto.js');
  assert.deepEqual(parseJson('{"a":[1,{"b":"[[[[{{{{ \\" ]]]] \\\\"}]}', 3), { a: [1, { b: '[[[[{{{{ " ]]]] \\' }] }, 'los corchetes dentro de un texto no cuentan');
  assert.throws(() => parseJson('{"a":[1,{"b":[]}]}', 3), /too_deep/);
  assert.throws(() => parseJson('['.repeat(100_000) + ']'.repeat(100_000)), /too_deep/, 'se rechaza sin llegar a interpretarlo');
  assert.throws(() => parseJson('{"a":'), SyntaxError);
  const tx = { service: 'root', method: 'transfer', args: { a: 1 }, from: 'w1', nonce: 3, sig: 'x', junk: [[1]], __proto__x: 1 };
  assert.deepEqual([extraFields(tx), Object.keys(cleanTx(tx)).sort(), cleanTx(tx).args, extraFields(cleanTx(tx))], [true, ['args', 'from', 'method', 'nonce', 'service', 'sig'], { a: 1 }, false]);
  let deep = 1;
  for (let i = 0; i < 100_000; i++) deep = [deep];
  assert.equal(jsonSize({ x: deep }), 200_007, 'medir un dato no puede agotar la pila');
  ok('todo JSON externo se lee con medida de anidamiento; los campos que no son de una operación se descartan');
}

console.log('\n▸ Lo que no depende de la máquina');
{
  const fs = await import('node:fs');
  const { zipDir } = await import('../src/blobs.js');
  const { sha256 } = await import('../src/crypto.js');
  const dir = new URL('../examples/guestbook', import.meta.url).pathname;
  const hashes = ['UTC', 'Asia/Tokyo', 'Pacific/Kiritimati', 'America/Los_Angeles'].map((tz) => { process.env.TZ = tz; return sha256(zipDir(dir)); });
  delete process.env.TZ;
  assert.equal(new Set(hashes).size, 1, 'el zip de una carpeta es el mismo en cualquier zona horaria');
  // El root se ejecuta en el hilo principal, con el reloj de la máquina: sus reglas no pueden usar la hora local.
  for (const f of fs.readdirSync(new URL('../root/logic', import.meta.url))) {
    const src = fs.readFileSync(new URL('../root/logic/' + f, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
    assert.equal(/new Date\(|Date\.now|getHours|getTimezoneOffset|toLocale|localeCompare|Math\.random|getDay\(|getDate\(|getMonth\(|getFullYear\(/.test(src), false, `root/logic/${f} usa reloj, zona horaria, idioma o azar de la máquina`);
  }
  ok('el zip de una app no depende de la zona horaria; las reglas del root no usan reloj, zona, idioma ni azar de la máquina');
}

console.log('\n▸ Reparar un nodo que se quedó solo en una rama');
{
  const { repairVerdict, readRepair, writeRepair } = await import('../src/repair.js');
  const os = await import('node:os'); const fsx = await import('node:fs'); const px = await import('node:path');
  const hashOf = (b) => 'h:' + b.id;
  const blk = (id, height, prev) => ({ id, height, prev, hash: 'h:' + id });
  const mine = blk('X', 100, 'h:99');
  const Y = { block: blk('Y', 100, 'h:99'), commit: 'ok' }, Z = { block: blk('Z', 101, 'h:Y'), commit: 'ok' };
  const signed = (hash, height, cm) => cm === 'ok';
  const ask = (over = {}) => repairVerdict({ mine, tip: 100, floor: 0, a: Y, b: Z, hashOf, signed, ...over });
  assert.equal(ask(), null, 'alternativa firmada, con continuación firmada, para el último bloque: se repara');
  // Cada condición, quitada de una en una, lo impide.
  assert.match(ask({ b: undefined }), /siguiente/, 'sin un bloque encima es un empate: no se toca');
  assert.match(ask({ a: { ...Y, commit: 'no' } }), /firmas/, 'sin 2/3 de firmas');
  assert.match(ask({ b: { ...Z, commit: 'no' } }), /continuación/, 'la continuación también tiene que estar firmada');
  assert.match(ask({ a: { block: blk('Y', 100, 'h:98'), commit: 'ok' } }), /mismo bloque anterior/, 'no parte de donde parte el nuestro');
  assert.match(ask({ b: { block: blk('Z', 101, 'h:OTRO'), commit: 'ok' } }), /no continúa/);
  assert.match(ask({ a: { block: { ...Y.block, hash: 'h:FALSA' }, commit: 'ok' } }), /alterados/);
  assert.match(ask({ a: { block: blk('X', 100, 'h:99'), commit: 'ok' } }), /mismo bloque/);
  assert.match(ask({ a: { block: blk('Y', 99, 'h:98'), commit: 'ok' }, b: { block: blk('Z', 100, 'h:Y'), commit: 'ok' } }), /alturas/, 'solo el último bloque, no uno anterior');
  // El tope: tras reparar la altura 100, ni esa ni ninguna anterior se vuelve a quitar (no se encadenan hacia atrás).
  assert.match(ask({ floor: 100 }), /ya se reparó/);
  const mine99 = blk('W', 99, 'h:98');
  assert.match(repairVerdict({ mine: mine99, tip: 99, floor: 100, a: { block: blk('V', 99, 'h:98'), commit: 'ok' }, b: { block: blk('U', 100, 'h:V'), commit: 'ok' }, hashOf, signed }), /ya se reparó/, 'tras quitar el 100, el 99 no se quita aunque traigan firmas');
  assert.equal(repairVerdict({ mine: blk('P', 105, 'h:104'), tip: 105, floor: 100, a: { block: blk('Q', 105, 'h:104'), commit: 'ok' }, b: { block: blk('R', 106, 'h:Q'), commit: 'ok' }, hashOf, signed }), null, 'más adelante sí puede repararse otra altura');
  // Y el tope se conserva en disco; si el fichero no se puede leer, no se arranca sin él.
  const d = fsx.mkdtempSync(px.join(os.tmpdir(), 'webchain-repair-'));
  assert.deepEqual(readRepair(d), { floor: 0 });
  writeRepair(d, { floor: 100, drop: 100, hash: 'h:X' });
  assert.deepEqual(readRepair(d), { floor: 100, drop: 100, hash: 'h:X' });
  fsx.writeFileSync(px.join(d, 'repair.json'), '{"floor":');
  assert.throws(() => readRepair(d));
  fsx.rmSync(d, { recursive: true });
  ok('solo el último bloque, con 2/3 de firmas y continuación firmada; nunca por debajo de una reparación anterior');
}

console.log('\n▸ Una firma tiene una sola forma');
{
  const { verify, verifyTx, isSig } = await import('../src/crypto.js');
  const w = newWallet(), obj = { a: 1, b: 'x' };
  const sig = sign(obj, w);
  assert.ok(isSig(sig) && verify(obj, sig, w.address));
  const others = [sig + 'Zcualquier cosa', sig + 'ab', sig.toUpperCase(), ' ' + sig, sig + ' ', sig.slice(0, 127), '0x' + sig, [sig], null, 12];
  for (const bad of others) assert.equal(verify(obj, bad, w.address), false, 'se ha aceptado una firma en otra forma: ' + String(bad).slice(0, 20));
  ok('64 bytes en hexadecimal y en minúsculas: con algo detrás, en mayúsculas, con espacios, corta o de otro tipo no verifica');
  // Los bloques anteriores a la versión 4 no pueden cambiar de validez: ahí se lee como se leía.
  assert.equal(verify(obj, sig + 'Zrelleno', w.address, true), true);
  assert.equal(verify(obj, sig.toUpperCase(), w.address, true), true);
  assert.equal(verify(obj, [sig], w.address, true), false);
  const tx = signTx('red', { service: 'root', method: 'transfer', args: { to: w.address, amount: 1 }, nonce: 0 }, w);
  assert.ok(verifyTx('red', tx) && !verifyTx('red', { ...tx, sig: tx.sig + 'Z' }) && verifyTx('red', { ...tx, sig: tx.sig + 'Z' }, true));
  ok('solo al reejecutar bloques anteriores a la versión 4 se admite la lectura antigua');
}

console.log('\n▸ Lo que ocupa una operación se mide en bytes, y la web hace la misma cuenta que el núcleo');
{
  const { jsonBytes, jsonSize, sha256 } = await import('../src/crypto.js');
  const { txBytes } = await import('../src/kernel.js');
  const { K } = await import('../src/params.js');
  const F = await import('../root/fees.js');
  const { zipSync, strToU8 } = await import('fflate');
  // Bytes de lo que se guarda (JSON en UTF-8), no caracteres: es lo que ocupa la línea del libro.
  for (const [v, chars, bytes] of [['abc', 5, 5], ['ñ', 3, 4], ['中', 3, 5], ['😀', 4, 6], ['\u0000', 8, 8], ['\ud800', 8, 8], [{ a: 'é', b: [1, null] }, 22, 23]]) {
    assert.deepEqual([jsonSize(v), jsonBytes(v), Buffer.byteLength(JSON.stringify(v))], [chars, bytes, bytes], JSON.stringify(v));
  }
  let deep = 'x'; for (let i = 0; i < 20_000; i++) deep = [deep];
  assert.equal(jsonBytes(deep), 40_003, 'medir un dato muy anidado no agota la pila');
  // Un núcleo en la versión 5 y otro en la 4, con ajustes de fábrica y con otros: lo que publica el nodo (`fees`) y
  // lo que calcula la web con ello (root/fees.js) frente a lo que exige el núcleo (`due`), operación por operación.
  const founder = newWallet(), node = newWallet();
  const ROOT = zipDir(fileURLToPath(new URL('../root', import.meta.url))).toString('base64');
  const zip = Buffer.from(zipSync({ 'index.html': strToU8('<h1>hola</h1>') }));
  let n = 0;
  for (const protocol of [4, 5]) for (const params of [DEFAULT_PARAMS, { ...DEFAULT_PARAMS, baseFee: 7, gasPrice: 3, gasLimit: 40_000, storagePerKb: 123_456 }, { ...DEFAULT_PARAMS, storagePerKb: 0 }]) {
    const k = new Kernel({ chain: 'fees', time: 1_800_000_000_000, founder: founder.address, protocol, params, alloc: { [founder.address]: 1e12 }, validators: { [node.address]: 1e11 }, rootBlob: ROOT });
    const S = JSON.parse(JSON.stringify({ params: k.params(), maxFee: k.maxFee(), fees: k.fees() })); // como llega por HTTP
    assert.equal(S.fees.perKb, protocol >= 5 ? params.storagePerKb : 0);
    assert.deepEqual(Object.keys(S.fees.methods).sort(), [...new Set([...Object.keys(K.ROOT_GAS_BY_METHOD), ...Object.keys(K.ROOT_GAS_V3)])].sort());
    const app = 's' + 'a'.repeat(24);
    const ops = [
      { service: 'root', method: 'transfer', args: { to: node.address, amount: 1 } },
      { service: 'root', method: 'transfer', args: { to: node.address, amount: 123_456_789_012 } },
      { service: 'root', method: 'stake', args: { node: node.address, amount: 5e6 } },
      { service: 'root', method: 'unstake', args: { node: node.address, amount: 5e6 } },
      { service: 'root', method: 'claim', args: { node: node.address } },
      { service: 'root', method: 'vote', args: { id: 3, approve: true } },
      { service: 'root', method: 'propose', args: { kind: 'params', data: { baseFee: 200 }, reason: 'porque sí, con eñes y 中文 '.repeat(40) } },
      { service: 'root', method: 'name_rent', args: { name: 'minombre', days: 30 } },
      { service: 'root', method: 'handout_fund', args: { amount: 1 } },
      { service: 'root', method: 'grant', args: { to: node.address, amount: 2e6, days: 365, stake: true, node: node.address } },
      { service: 'root', method: 'statement', args: { text: 'Declaración. ' + 'ñ'.repeat(3400), part: 1, parts: 8 } },
      { service: 'root', method: 'no_existe', args: { relleno: 'x'.repeat(30_000) } },
      { service: 'root', method: 'deploy', args: { codeHash: sha256(zip), size: zip.length }, blob: zip.toString('base64') },
      { service: app, method: 'post', args: { text: 'hola 😀', n: [1, 2, { a: null }] } },
      { service: app, method: 'buy', args: {}, value: 2_500_000 },
      ...[1010, 1022, 1023, 1024, 1025, 1040].map((len) => ({ service: app, method: 'x', args: { r: 'x'.repeat(len - 262) } })), // justo en la frontera de 1 KB
    ];
    for (const op of ops) for (const nonce of [1, 9, 10, 123_456]) {
      const tx = signTx('fees', { ...op, nonce }, founder);
      const web = { ...op, from: founder.address, nonce };
      assert.equal(F.opBytes(web), txBytes(tx), `${op.method}: la web mide los mismos bytes que el núcleo`);
      const zipFee = k.blobCost(tx);
      assert.equal(F.holdFor(S, web) + zipFee, k.due(tx), `${op.method} (versión ${protocol}): lo que la web dice que hay que tener es lo que exige el núcleo`);
      // Sin saber aún quién firma ni con qué número de orden, la web no se queda corta (y se pasa, como mucho, en 1 KB).
      const blind = F.holdFor(S, op) + zipFee;
      assert.ok(blind >= k.due(tx) && blind <= k.due(tx) + S.fees.perKb, `${op.method}: la estimación a ciegas no se queda corta`);
      // La comisión «estimada»: base + lo que ocupa + un cómputo habitual; nunca menos que eso ni más que el máximo.
      const hint = F.feeHint(S, web);
      assert.ok(hint >= Math.min(params.baseFee + k.sizeCost(tx), F.quote(S, web).total) && hint <= F.quote(S, web).total, `${op.method}: la estimada queda entre lo fijo y el máximo`);
      assert.equal(F.feeHint(S), params.baseFee + 300 * params.gasPrice + (S.fees?.perKb ?? 0), 'sin operación concreta, la de una operación corriente');
      n += 1;
    }
    assert.equal(F.feeHint(S), params.baseFee + 300 * params.gasPrice + S.fees.perKb, 'una operación corriente ocupa menos de 1 KB');
    // Un nodo con software anterior no publica `fees`: la web se comporta como antes (sin tamaño).
    const old = { params: S.params, maxFee: S.maxFee };
    assert.deepEqual([F.holdFor(old, ops[0]), F.feeHint(old), F.sizeFee(old, 5000)], [S.maxFee, params.baseFee + 300 * params.gasPrice, 0]);
  }
  ok(`bytes reales (UTF-8) de lo guardado; en ${n} casos (versiones 4 y 5, tres juegos de ajustes, operaciones de todo tipo y en la frontera de 1 KB) la web calcula lo mismo que exige el núcleo`);
}

console.log('\n▸ El desglose de una comisión que enseña la web suma lo que cobra el núcleo');
{
  const { sha256 } = await import('../src/crypto.js');
  const F = await import('../root/fees.js');
  const { zipSync, strToU8 } = await import('fflate');
  const ROOT = zipDir(fileURLToPath(new URL('../root', import.meta.url))).toString('base64');
  const zip = Buffer.from(zipSync({ 'index.html': strToU8('<h1>hola</h1>'.repeat(300)) }, { level: 0 }));
  assert.ok(zip.length > 3 * 1024, 'un zip de varios KB');
  let n = 0;
  for (const protocol of [4, 5, 6]) for (const params of [DEFAULT_PARAMS, { ...DEFAULT_PARAMS, baseFee: 7, gasPrice: 3, gasLimit: 40_000, storagePerKb: 123_456 }, { ...DEFAULT_PARAMS, gasPrice: 0 }]) {
    const founder = newWallet(), node = newWallet(), poor = newWallet();
    const k = new Kernel({ chain: 'fees', time: 1_800_000_000_000, founder: founder.address, protocol, params, alloc: { [founder.address]: 1e12 }, validators: { [node.address]: 1e11 }, rootBlob: ROOT });
    const state = () => JSON.parse(JSON.stringify({ params: k.params(), maxFee: k.maxFee(), fees: k.fees(undefined, k.protocolAt(undefined, undefined, k.time)) })); // como llega por HTTP
    const nonces = new Map();
    let now = k.time;
    // Ejecuta una operación en un bloque y devuelve lo que la web tendría delante: el estado ANTES (para el
    // presupuesto), la operación como la sirve el nodo (sin el zip, con `blobBytes`) y su recibo.
    const run = (w, op) => {
      const nonce = (nonces.get(w.address) ?? 0) + 1;
      const before = state();
      const tx = signTx('fees', { ...op, nonce }, w);
      const due = k.due(tx, undefined, k.protocolAt(undefined, undefined, k.time));
      now += 1000;
      const { block, exec } = k.build([tx], node.address, now);
      assert.equal(exec.receipts.length, 1, `${op.method}: entra en el bloque`);
      nonces.set(w.address, nonce);
      k.commit(block, exec, { round: 0, sigs: [{ from: node.address, sig: sign(voteBody('fees', { t: 'precommit', height: block.height, round: 0, block: block.hash }), node) }] });
      const { blob, ...slim } = JSON.parse(JSON.stringify(tx));
      if (blob) slim.blobBytes = Math.floor((blob.length * 3) / 4);
      return { before, tx: slim, receipt: exec.receipts[0], due, web: { ...op, blob: undefined, from: w.address, nonce }, zipBytes: blob ? Buffer.from(blob, 'base64').length : 0 };
    };
    const app = { codeHash: sha256(zip), size: zip.length };
    const cases = [
      ['envío', founder, { service: 'root', method: 'transfer', args: { to: poor.address, amount: 5_000_000 } }],
      ['envío rechazado', poor, { service: 'root', method: 'transfer', args: { to: founder.address, amount: 9e11 } }],
      ['aportar stake', founder, { service: 'root', method: 'stake', args: { node: node.address, amount: 5e6 } }],
      ['operación de 30 KB que no existe', founder, { service: 'root', method: 'no_existe', args: { relleno: 'ñ'.repeat(14_000) } }],
      ['propuesta', founder, { service: 'root', method: 'propose', args: { kind: 'params', data: { voteDays: 8 } } }],
      ['publicar una app', founder, { service: 'root', method: 'deploy', args: app, blob: zip.toString('base64') }],
      ['publicar sobre una app ajena (falla, y el zip se cobra con la comisión)', founder, { service: 'root', method: 'deploy', args: { ...app, service: 's' + '0'.repeat(24) }, blob: zip.toString('base64') }],
    ];
    for (const [what, w, op] of cases) {
      const x = run(w, op);
      const label = `${what} (versión ${protocol})`;
      // Antes de firmar: las partes suman lo que el núcleo exige tener, y lo fijo más el tope de cómputo es el total.
      const q = F.quote(x.before, x.web, x.zipBytes);
      assert.equal(q.base + q.gasMax + q.size + q.zip, q.total, `${label}: el presupuesto suma su total`);
      assert.equal(q.fixed, q.base + q.size + q.zip);
      assert.equal(q.total, x.due, `${label}: el total del presupuesto es lo que exige el núcleo`);
      assert.deepEqual([q.size > 0, q.kb], [protocol >= 5 && params.storagePerKb > 0, Math.ceil(F.opBytes(x.web) / 1024)], `${label}: el tamaño solo desde la versión 5`);
      assert.equal(q.gasUnits, params.gasPrice > 0 ? k.gasLimit(op.service, undefined, op.method, protocol) : null, `${label}: las unidades de cómputo máximas son las del núcleo`);
      // Después: base + cómputo + tamaño + zip = comisión del recibo, exactamente.
      const f = F.paid(x.before, x.tx, x.receipt);
      assert.equal(f.exact, true, `${label}: se puede desglosar`);
      assert.equal(f.base + f.gasCost + f.size + f.zip, x.receipt.fee, `${label}: base + cómputo + tamaño + zip = comisión del recibo`);
      assert.deepEqual([f.base, f.gas, f.gasCost, f.burned + f.tip], [params.baseFee, x.receipt.gas, x.receipt.gas * params.gasPrice, x.receipt.fee]);
      assert.equal(f.size, protocol >= 5 ? Math.ceil(F.txBytes(x.tx) / 1024) * params.storagePerKb : 0, `${label}: antes de la versión 5 no hay parte de tamaño`);
      assert.equal(f.size, q.size, `${label}: el tamaño cobrado es el presupuestado`);
      assert.equal(f.zip, what.startsWith('publicar sobre') ? Math.ceil(zip.length / 1024) * params.storagePerKb : 0, `${label}: el zip va en la comisión solo si la operación falla`);
      assert.ok(x.receipt.fee <= q.total, `${label}: lo cobrado no pasa del máximo`);
      // Con otros ajustes (han cambiado desde entonces) no se inventa un desglose: se dice que no es exacto.
      const later = { ...x.before, params: { ...x.before.params, baseFee: x.before.params.baseFee + 13 } };
      const g = F.paid(later, x.tx, x.receipt);
      assert.deepEqual([g.exact, g.total, g.gas, g.burned + g.tip, 'base' in g], [false, x.receipt.fee, x.receipt.gas, x.receipt.fee, false], `${label}: si los ajustes han cambiado, solo lo cierto`);
      n += 1;
    }
    assert.deepEqual(F.paid(state(), { service: 'root', method: 'handout_claim', args: {}, from: poor.address, nonce: 9, sig: 'f'.repeat(128) }, { fee: 0, gas: 400, burned: 0, tip: 0 }), { free: true, total: 0 });
  }
  ok(`${n} operaciones reales en las versiones 4, 5 y 6 (envío, rechazada, stake, 30 KB, propuesta, publicar, publicar fallido con zip), con tres juegos de ajustes: el presupuesto suma lo que exige el núcleo y base + cómputo + tamaño + zip = comisión del recibo; antes de la 5 no hay tamaño; si los ajustes cambiaron, no se inventa`);
}

console.log('\n▸ Qué le falta a una versión de protocolo aprobada (lo que enseña Gobierno)');
{
  const { protocolPending, protocolRule, protocolOffer } = await import('../root/offers.js');
  const now = 1_800_000_000_000, H = 3_600_000;
  const S = (protocol, height = 100) => ({ height, protocol });
  assert.equal(protocolPending(S({ version: 6, supported: 6, next: null }), now), null);
  for (const next of [undefined, {}, { version: 7 }, { version: '7', height: 5 }, { version: 7, height: 5.5 }]) assert.equal(protocolPending(S({ version: 6, supported: 6, next }), now), null, JSON.stringify(next));
  // Regla de la versión 6: altura = bloque siguiente; solo falta la hora.
  assert.deepEqual(protocolPending(S({ version: 6, supported: 7, next: { version: 7, height: 101, notBefore: now + 24 * H, case: 3 } }), now), { version: 7, height: 101, notBefore: now + 24 * H, blocksLeft: 0, timeLeft: 24 * H, ready: false });
  assert.deepEqual(protocolPending(S({ version: 7, supported: 7, next: { version: 7, height: 101, notBefore: now, case: 3 } }), now), { version: 7, height: 101, notBefore: now, blocksLeft: 0, timeLeft: 0, ready: true }, 'plazo 0: no falta nada, el próximo bloque la aplica');
  // Regla anterior: faltan bloques (la red en reposo no los produce) aunque la hora haya pasado.
  assert.deepEqual(protocolPending(S({ version: 5, supported: 6, next: { version: 6, height: 131, notBefore: now - H, case: 3 } }), now), { version: 6, height: 131, notBefore: now - H, blocksLeft: 30, timeLeft: 0, ready: false }, 'la hora pasó y faltan 30 bloques: es el caso visto en uso real');
  assert.equal(protocolPending(S({ version: 5, supported: 6, next: { version: 6, height: 101, notBefore: now + 1, case: 3 } }), now).ready, false);
  assert.equal(protocolPending(S({ version: 2, supported: 6, next: { version: 3, height: 90 } }), now).ready, true, 'una pendiente de la versión 1 no lleva hora');
  // Con qué forma se propone: sin altura solo si rige la 6 Y las reglas traen el ajuste.
  const meta = { protocolHours: { def: 24, min: 0, max: 720 } };
  assert.deepEqual([protocolRule(S({ version: 6 }), meta), protocolRule(S({ version: 7 }), meta), protocolRule(S({ version: 5 }), meta), protocolRule(S({ version: 6 }), {}), protocolRule(S({ version: 6 }), null), protocolRule({}, meta), protocolRule(null, meta)],
    ['time', 'time', 'height', 'height', 'height', 'height', 'height']);
  // Con una aprobada pendiente no se propone otra.
  assert.equal(protocolOffer({ protocol: { version: 5, supported: 6, next: { version: 6, height: 131, notBefore: now } } }, [], now), null);
  ok('lo que falta, exacto: nada (pendiente lista), solo la hora (regla de la versión 6) o bloques además de la hora (regla anterior); la propuesta va sin altura solo con la versión 6 y unas reglas que traen el ajuste');
}

console.log('\n▸ Claves cifradas en disco');
{
  const { seal, unseal, isSealed } = await import('../src/keystore.js');
  const { newWallet } = await import('../src/crypto.js');
  const w = newWallet();
  const stored = seal(w, 'una contraseña larga');
  assert.deepEqual([isSealed(stored), stored.address, 'secret' in stored, JSON.stringify(stored).includes(w.secret)], [true, w.address, false, false], 'en disco queda la dirección; la clave, no');
  assert.deepEqual(unseal(stored, 'una contraseña larga'), w);
  assert.throws(() => unseal(stored, 'otra contraseña'), /bad_password/);
  assert.throws(() => unseal({ ...stored, address: newWallet().address }, 'una contraseña larga'), /bad_password/, 'no se puede cambiar la dirección de un fichero cifrado');
  assert.throws(() => unseal({ ...stored, sealed: { ...stored.sealed, data: stored.sealed.data.replace(/^./, (c) => (c === 'A' ? 'B' : 'A')) } }, 'una contraseña larga'), /bad_password/, 'ni alterar su contenido');
  assert.notEqual(seal(w, 'una contraseña larga').sealed.data, stored.sealed.data, 'cada cifrado usa su propia sal');
  assert.deepEqual(unseal(w, 'da igual'), w, 'una clave anterior, aún en claro, se sigue leyendo');
  ok('la clave de una wallet se guarda cifrada con contraseña; la dirección queda ligada a ella');
}


console.log('\n▸ El libro en disco: reescribirlo con el proceso muriendo en cada punto, y recortarlo');
{
  // `Book.rewrite` (limpiar un borrado, pasar el libro a la forma única al recargar) escribe a un fichero aparte y lo
  // cambia de una vez. Se mata de verdad al proceso que reescribe (SIGKILL: no hay `finally` que valga) en cada punto:
  // antes de escribir nada, a mitad, con todo escrito, antes y después de asegurar en disco, y antes y después de
  // renombrar. En el fichero queda SIEMPRE el libro anterior entero o el nuevo entero, y el siguiente lo lee y termina.
  const fs = (await import('node:fs')).default; const os = await import('node:os'); const path = await import('node:path');
  const { spawnSync } = await import('node:child_process');
  const { Book } = await import('../src/book.js');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wc-libro-'));
  const file = path.join(dir, 'blocks.jsonl');
  const N = 300;
  const line = (i, mark) => JSON.stringify({ n: i, mark, relleno: `${i}-`.repeat(1000 + (i % 7) * 300), 'ñ': 'año €' });
  const OLD = Array.from({ length: N }, (_, i) => line(i, 'anterior')).join('\n') + '\n';
  const NEW = Array.from({ length: N }, (_, i) => line(i, i % 3 ? 'nueva' : 'anterior')).join('\n') + '\n'; // dos de cada tres líneas cambian
  const worker = path.join(dir, 'reescribe.mjs');
  fs.writeFileSync(worker, `
    import fs from 'node:fs';
    const { Book } = await import(${JSON.stringify(new URL('../src/book.js', import.meta.url).href)});
    const [file, at] = process.argv.slice(2);
    const die = () => process.kill(process.pid, 'SIGKILL');
    const real = { fsync: fs.fsyncSync, rename: fs.renameSync };
    if (at === 'antes-de-asegurar') fs.fsyncSync = die;
    if (at === 'tras-asegurar') fs.fsyncSync = (fd) => { real.fsync(fd); die(); };
    if (at === 'antes-de-renombrar') fs.renameSync = die;
    if (at === 'tras-renombrar') fs.renameSync = (a, b) => { real.rename(a, b); die(); };
    const book = new Book(file);
    book.load(() => {});
    book.rewrite((i) => { if (at === 'linea-' + i) die(); const rec = JSON.parse(book.get(i)); return i % 3 ? JSON.stringify({ ...rec, mark: 'nueva' }) : undefined; });
    process.exit(0);
  `);
  const run = (at) => spawnSync('node', [worker, file, at], { encoding: 'utf8' });
  const points = ['linea-0', 'linea-1', `linea-${N >> 1}`, `linea-${N - 1}`, 'antes-de-asegurar', 'tras-asegurar', 'antes-de-renombrar', 'tras-renombrar', 'nunca'];
  for (const at of points) {
    fs.writeFileSync(file, OLD);
    const r = run(at);
    assert.equal(r.signal, at === 'nunca' ? null : 'SIGKILL', `${at}: ${r.stderr}`);
    const now = fs.readFileSync(file, 'utf8');
    assert.equal(now, ['tras-renombrar', 'nunca'].includes(at) ? NEW : OLD, `proceso muerto en «${at}»: el libro no es ni el anterior ni el nuevo, o no es el que toca`);
    const book = new Book(file); let seen = 0;
    book.load((text) => { assert.equal(JSON.parse(text).n, seen); seen += 1; });
    assert.equal(seen, N, `proceso muerto en «${at}»: el libro no se puede recorrer entero`);
    book.close();
    // Y el que viene detrás (con el temporal a medias del anterior todavía ahí) termina la reescritura.
    assert.equal(run('nunca').status, 0);
    assert.equal(fs.readFileSync(file, 'utf8'), NEW, `tras morir en «${at}», la reescritura siguiente no deja el libro nuevo`);
    assert.ok(!fs.existsSync(file + '.tmp'), 'queda el temporal después de una reescritura completa');
  }
  ok(`el proceso que reescribe el libro muere en ${points.length - 1} puntos (antes, a mitad, al asegurar y al renombrar): queda siempre el anterior entero o el nuevo entero, y el siguiente termina`);

  // Dos procesos reescribiendo a la vez el mismo libro NO es un caso admitido: un directorio es de un solo nodo
  // (src/control.js) y solo el nodo toca su libro. Aquí se comprueba lo que sí se promete: que varios procesos SEGUIDOS,
  // cada uno muerto a mitad, no acumulan daño.
  fs.writeFileSync(file, OLD);
  for (let i = 0; i < 12; i++) assert.equal(run(`linea-${(i * 37) % N}`).signal, 'SIGKILL');
  assert.equal(fs.readFileSync(file, 'utf8'), OLD);
  assert.equal(run('nunca').status, 0);
  assert.equal(fs.readFileSync(file, 'utf8'), NEW);
  ok('doce procesos seguidos muertos a mitad de reescribir no dejan rastro: el decimotercero termina');

  // `cut(n)`: dejar el libro en sus primeras n líneas (deshacer un tramo a medio incorporar, ADR 0052; reparar una rama).
  const lines = NEW.trimEnd().split('\n');
  const book = new Book(file);
  book.load(() => {});
  book.cut(N + 5); book.cut(N); book.cut(-1); book.cut(1.5);
  assert.equal(book.length, N, 'cortar por encima del final, o con un número que no es una posición, no hace nada');
  book.cut(200);
  assert.equal(fs.readFileSync(file, 'utf8'), lines.slice(0, 200).join('\n') + '\n');
  book.append('{"n":"añadida tras cortar"}'); book.flush();
  assert.deepEqual([book.length, book.get(199), book.get(200)], [201, lines[199], '{"n":"añadida tras cortar"}']);
  book.dropLast(); book.dropLast();
  assert.deepEqual([book.length, book.get(198), book.get(199)], [199, lines[198], undefined]);
  book.cut(0);
  assert.deepEqual([book.length, fs.readFileSync(file, 'utf8')], [0, '']);
  book.close();
  const again = new Book(file); let count = 0; again.load(() => { count += 1; });
  assert.equal(count, 0);
  fs.rmSync(dir, { recursive: true, force: true });
  ok('el libro se recorta a sus primeras n líneas, se sigue pudiendo escribir en él y releer');
}

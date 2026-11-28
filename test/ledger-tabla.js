// La tabla de operaciones de la red que firma la app del Ledger (root/ledger.js, espejo de ledger/src/tx.rs), sin
// aparato ni Docker:
//   · lista cerrada: cada método que exportan las reglas (root/logic/*.js) o está en la tabla, o está en la lista
//     explícita de los que no se firman con un Ledger, con su motivo. Un método nuevo sin decidir hace fallar esto;
//   · la tabla de la web y la del aparato nombran las mismas operaciones;
//   · el texto libre se simplifica igual que en el aparato (misma tabla, mismo vector que ledger/host-tests/lib.rs);
//   · lo que la web construye (root/flows.js) encaja en la tabla, y lo que no debe firmarse se rechaza.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { OPS, simplify, escaped, isSimplified, isEscaped, unreviewable, precheck, review, txBody, compareVersions } from '../root/ledger.js';

const here = (p) => fileURLToPath(new URL('../' + p, import.meta.url));
let n = 0;
const ok = (s) => { n += 1; console.log('  ✓ ' + s); };

// Métodos del root que NO se firman con un Ledger, y por qué. Añadir aquí uno exige un motivo; si lo firma una
// persona desde la web, no va aquí: va a la tabla OPS (en root/ledger.js y en ledger/src/tx.rs).
const NOT_SIGNABLE = {
  report: 'lo firma el nodo con su propia clave al ver una prueba de doble firma (src/node.js); el núcleo solo lo admite con esa prueba',
  domain_attest: 'lo firma el nodo con su propia clave al comprobar un dominio en el DNS; las reglas solo lo admiten de un nodo activo',
  release: 'lo firma la cartera publicadora desde un sistema automático (webchain release, en integración continua): señala como versión del software un zip ya publicado; no es algo que una persona firme desde la web',
  _genesis: 'interno: lo ejecuta el núcleo al crear la red, no es una operación que se firme',
  _tick: 'interno: lo ejecuta el núcleo en cada bloque, no es una operación que se firme',
};

console.log('Lista cerrada de operaciones de la red');
{
  const dir = here('root/logic/');
  const exported = fs.readdirSync(dir).filter((f) => f.endsWith('.js')).flatMap((f) => [...fs.readFileSync(dir + f, 'utf8').matchAll(/^export (?:async )?function ([A-Za-z0-9_$]+)/gm)].map((m) => m[1])).sort();
  assert.ok(exported.length > 20, 'no se han leído las reglas');
  assert.equal(new Set(exported).size, exported.length, 'un método exportado dos veces');
  // Los ficheros de las reglas se unen en uno solo: dos funciones con el mismo nombre no dan error, gana la última.
  // Así, al añadir el método `release`, una función interna que ya se llamaba igual (en locks.js) lo sustituía sin
  // avisar: la operación firmada ejecutaba esa otra función. Ningún nombre de primer nivel se declara dos veces.
  const declared = fs.readdirSync(dir).filter((f) => f.endsWith('.js')).flatMap((f) => [...fs.readFileSync(dir + f, 'utf8').matchAll(/^(?:export )?(?:async )?function\*? ?([A-Za-z0-9_$]+)|^(?:const|let|var) ([A-Za-z0-9_$]+)/gm)].map((m) => m[1] ?? m[2])).sort();
  assert.deepEqual(declared.filter((name, i) => declared[i - 1] === name), [], 'nombres declarados dos veces en root/logic: al unirse los ficheros, uno sustituye al otro');
  const undecided = exported.filter((m) => !Object.hasOwn(OPS, m) && !Object.hasOwn(NOT_SIGNABLE, m));
  assert.deepEqual(undecided, [], 'métodos de las reglas que no están ni en la tabla del Ledger ni en la lista de no firmables: decide dónde van');
  assert.deepEqual(Object.keys(OPS).filter((m) => !exported.includes(m)), [], 'la tabla tiene operaciones que las reglas no exportan');
  assert.deepEqual(Object.keys(NOT_SIGNABLE).filter((m) => !exported.includes(m) || Object.hasOwn(OPS, m)), [], 'la lista de no firmables tiene métodos que no existen o que están en la tabla');
  ok(`${exported.length} métodos en las reglas: ${Object.keys(OPS).length} en la tabla y ${Object.keys(NOT_SIGNABLE).length} que no se firman con Ledger (${Object.keys(NOT_SIGNABLE).join(', ')})`);

  // La tabla del aparato (ledger/src/tx.rs): mismas operaciones, mismos títulos.
  const rust = fs.readFileSync(here('ledger/src/tx.rs'), 'utf8');
  const table = rust.slice(rust.indexOf('static OPS: &[Op] = &['), rust.indexOf('static LATIN'));
  const inRust = [...table.matchAll(/(?:\bop\(\s*|method:\s*)"([a-z_]+)",\s*(?:title:\s*)?"([^"]+)"/g)].map((m) => [m[1], m[2]]).sort();
  assert.deepEqual(inRust, Object.entries(OPS).map(([m, op]) => [m, op[0]]).sort(), 'la tabla de root/ledger.js y la de ledger/src/tx.rs no nombran las mismas operaciones');
  ok('la tabla de la web y la del aparato tienen las mismas operaciones y títulos');

  const from = 'w' + '1'.repeat(64);
  const body = (method, args, extra = {}) => txBody('webchain-test', { service: 'root', method, args, from, nonce: 1, ...extra });
  for (const m of [...Object.keys(NOT_SIGNABLE), 'metodo_futuro', 'Transfer', '', 'enviá']) {
    assert.equal(unreviewable(body(m, {})), true, m);
    assert.equal(unreviewable(body(m, { nota: 'ñ' })), true, m);
    assert.throws(() => precheck('webchain-test', { service: 'root', method: m, args: {}, from, nonce: 1 }), { code: 'unexpected' });
    await assert.rejects(review('webchain-test', { service: 'root', method: m, args: {}, from, nonce: 1 }), { code: 'unexpected' });
  }
  ok('un método del root fuera de la tabla no se firma: ni en bruto ni a ciegas');
  const app = txBody('webchain-test', { service: 's0123456789abcdef01234567', method: 'report', args: { nota: 'ñ' }, from, nonce: 1 });
  assert.equal(unreviewable(app), false);
  assert.equal((await review('webchain-test', { service: 's0123456789abcdef01234567', method: 'report', args: { nota: 'ñ' }, from, nonce: 1 })).blind, true);
  ok('la vista en bruto y la firma a ciegas siguen para los servicios que no son root');
}

console.log('Texto libre simplificado');
{
  const ascii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(0x20 + i)).join('');
  assert.equal(simplify(ascii), ascii);
  // El mismo vector que `simplification_table` de ledger/host-tests/lib.rs: U+00A0 a U+017F, entero.
  assert.equal(simplify(" ¡¢£¤¥¦§¨©ª«¬­®¯°±²³´µ¶·¸¹º»¼½¾¿ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖ×ØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõö÷øùúûüýþÿĀāĂăĄąĆćĈĉĊċČčĎďĐđĒēĔĕĖėĘęĚěĜĝĞğĠġĢģĤĥĦħĨĩĪīĬĭĮįİıĲĳĴĵĶķĸĹĺĻļĽľĿŀŁłŃńŅņŇňŉŊŋŌōŎŏŐőŒœŔŕŖŗŘřŚśŜŝŞşŠšŢţŤťŦŧŨũŪūŬŭŮůŰűŲųŴŵŶŷŸŹźŻżŽžſ"), " !????????a\"???????????.??o\"????AAAAAAAECEEEEIIIIDNOOOOOxOUUUUYThssaaaaaaaeceeeeiiiidnooooo/ouuuuythyAaAaAaCcCcCcCcDdDdEeEeEeEeEeGgGgGgGgHhHhIiIiIiIiIiIJijJjKkkLlLlLlLlLlNnNnNnnNnOoOoOoOEoeRrRrRrSsSsSsSsTtTtTtUuUuUuUuUuUuWwYyYZzZzZzs");
  // …y la misma tabla que el código del aparato, leída de su fuente.
  const rust = fs.readFileSync(here('ledger/src/tx.rs'), 'utf8');
  const latin = JSON.parse('[' + rust.slice(rust.indexOf('static LATIN: [&str; 224] = [') + 29, rust.indexOf('];', rust.indexOf('static LATIN'))).trim().replace(/,$/, '') + ']');
  assert.equal(latin.length, 224);
  latin.forEach((to, i) => assert.equal(simplify(String.fromCodePoint(0xa0 + i)), to, 'U+' + (0xa0 + i).toString(16)));
  assert.equal(simplify('a\nb\tc\rd\be\ff\u0000g\u001fh'), 'a b c d e f g h');
  assert.equal(simplify('\ud800x\udc00'), '?x?');
  assert.equal(simplify('\u007f'), '?');
  assert.equal(simplify('‘a’ ‚b “c” „d – — …'), '\'a\' \'b "c" "d - - ...');
  assert.equal(simplify('a😀b中文cпр€\u200b\u0301d'), 'a?b??c?????d');
  assert.equal(simplify('\u0180\u009f\u2028\ufeff\u{10ffff}'), '?????');
  ok('la tabla de simplificación es la del aparato (vector completo y tabla leída de ledger/src/tx.rs)');

  const from = 'w' + '1'.repeat(64);
  const NOTICE = 'Free text below is shown without accents, with ? where a symbol cannot be drawn. You sign the original text.'; // la pantalla que avisa, la misma que en ledger/src/tx.rs
  assert.ok(fs.readFileSync(here('ledger/src/tx.rs'), 'utf8').includes(`pub const SIMPLIFIED_TITLE: &str = "Simplified";\npub const SIMPLIFIED_NOTICE: &str = "${NOTICE}";`));
  const shown = async (method, args) => (await review('webchain-test', { service: 'root', method, args, from, nonce: 7 })).fields;
  assert.deepEqual(await shown('statement', { text: 'Declaración del nodo: operamos desde Barcelona — 100 % renovable.\n¿Dudas? Escríbenos 😀', part: 1, parts: 2 }), [
    ['Network', 'webchain-test'], ['Operation', 'Node statement'],
    ['Simplified', NOTICE], ['Text', 'Declaracion del nodo: operamos desde Barcelona - 100 % renovable. ?Dudas? Escribenos ?'], ['Part', '1'], ['Of parts', '2'], ['Nonce', '7']]);
  const plain = await shown('statement', { text: 'We run this node from "Barcelona" since 2026.' });
  assert.deepEqual(plain[2], ['Text', 'We run this node from "Barcelona" since 2026.']);
  assert.ok(!plain.some(([k]) => isSimplified(k)));
  const long = await shown('statement', { text: Array.from({ length: 3000 }, (_, i) => [...'áéíóúñçüß…'][i % 10]).join('') });
  assert.ok(isSimplified(long[2][0]));
  const parts = long.filter(([k]) => k.endsWith(' Text'));
  assert.deepEqual(parts.map(([k]) => k), Array.from({ length: 17 }, (_, i) => `${i + 1}/17 Text`));
  assert.equal(parts.map(([, x]) => x).join(''), Array.from({ length: 3900 }, (_, i) => 'aeiouncuss...'[i % 13]).join(''));
  const data = (reason) => ({ targets: [{ kind: 'name', id: 'shop' }], category: 'fraud', reason });
  assert.deepEqual((await shown('propose', { kind: 'hide', data: data('Suplantación de «Tienda»:\nengaña a quien paga') })).slice(3, 5),
    [['Simplified', NOTICE], ['Data', '{"category":"fraud","reason":"Suplantacion de \\"Tienda\\": engana a quien paga","targets":[{"id":"shop","kind":"name"}]}']]);
  assert.deepEqual((await shown('propose', { kind: 'hide', data: data('é","targets":[]') }))[4],
    ['Data', '{"category":"fraud","reason":"e\\",\\"targets\\":[]","targets":[{"id":"shop","kind":"name"}]}']);
  assert.equal((await shown('propose', { kind: 'hide', data: data('Sells "fake" tickets') }))[3][0], 'Data');
  ok('una declaración y el motivo de una propuesta, en cualquier idioma: texto simplificado, tras una pantalla que lo dice');

  // Lo que tiene efecto no se enseña con pérdida: el nombre del token y las claves de registro, exactos.
  const ESCAPED = 'Below, each character the screen cannot draw is shown as its exact code, \\uXXXX.';
  assert.ok(fs.readFileSync(here('ledger/src/tx.rs'), 'utf8').includes('pub const ESCAPED_TITLE: &str = "Escaped";\npub const ESCAPED_NOTICE: &str = "' + ESCAPED.replace('\\', '\\\\') + '";'));
  assert.equal(escaped('ñ\\u00f1 "x" 😀\ud800\n\u007f中'), '"\\u00f1\\\\u00f1 \\"x\\" \\ud83d\\ude00\\ud800\\n\\u007f\\u4e2d"');
  assert.equal(JSON.parse(escaped('ñ\\u00f1 "x" 😀\ud800\n\u007f中')), 'ñ\\u00f1 "x" 😀\ud800\n\u007f中'); // reversible
  assert.deepEqual((await shown('propose', { kind: 'token', data: { name: 'Céntimo «nuevo» 😀', symbol: 'CTM' } })).slice(3, 5),
    [['Escaped', ESCAPED], ['Data', '{"name":"C\\u00e9ntimo \\u00abnuevo\\u00bb \\ud83d\\ude00","symbol":"CTM"}']]);
  assert.deepEqual((await shown('propose', { kind: 'token', data: { name: 'Peseta', symbol: 'PTA' } })).slice(3), [['Data', '{"name":"Peseta","symbol":"PTA"}'], ['Nonce', '7']]);
  const rec = 'd' + '0'.repeat(24);
  const dataOf = (fields) => fields.filter(([k]) => k.endsWith('Data')).map(([, x]) => x).join('');
  for (const kind of ['hide', 'unhide', 'erase']) {
    const targets = (a, b) => [{ kind: 'record', id: rec, key: a }, { kind: 'name', id: 'shop' }, { kind: 'record', id: rec, key: b }];
    const data = { targets: targets('canción/1', 'año\n"2"\u007f中'), category: 'other', reason: 'Engaño' };
    const got = await shown('propose', { kind, data });
    assert.ok(isSimplified(got[3][0]) && isEscaped(got[4][0]), kind); // el motivo, simplificado; las claves, exactas: cada cosa con su aviso
    assert.equal(dataOf(got),
      '{"category":"other","reason":"Engano","targets":[{"id":"' + rec + '","key":"canci\\u00f3n/1","kind":"record"},{"id":"shop","kind":"name"},{"id":"' + rec + '","key":"a\\u00f1o\\n\\"2\\"\\u007f\\u4e2d","kind":"record"}]}');
    assert.deepEqual(JSON.parse(dataOf(got)), { ...data, reason: 'Engano' }); // lo mostrado, leído como JSON, es lo firmado (salvo el motivo)
  }
  assert.equal((await shown('propose', { kind: 'hide', data: { targets: [{ kind: 'record', id: rec, key: 'é"},{"id":"shop' }] } }))[4][1],
    '{"targets":[{"id":"' + rec + '","key":"\\u00e9\\"},{\\"id\\":\\"shop","kind":"record"}]}');
  const keyShown = async (key) => dataOf(await shown('propose', { kind: 'erase', data: { targets: [{ kind: 'record', id: rec, key }] } }));
  assert.notEqual(await keyShown('ñ'), await keyShown('\\u00f1')); // una barra literal seguida de u00f1 no es la eñe
  // Un salto de línea o medio par suelto ya van como código en lo firmado: se enseñan así, y también se avisa.
  for (const key of ['a\nb', '\ud800', '\\\ud800u00f1']) assert.ok(isEscaped((await shown('propose', { kind: 'erase', data: { targets: [{ kind: 'record', id: rec, key }] } }))[3][0]), JSON.stringify(key));
  assert.equal((await shown('propose', { kind: 'erase', data: { targets: [{ kind: 'record', id: rec, key: 'a"b\\c' }] } }))[3][0], 'Data');
  ok('el nombre del token y las claves de registro de una propuesta se enseñan exactos, con \\uXXXX, tras una pantalla que lo dice');

  // Ronda 17, hallazgo 2: `propose` vota por quien la firma y, si tiene él solo el umbral, se aplica en esa misma
  // operación. Con el nombre y las claves simplificados, dos mensajes distintos daban pantallas idénticas.
  const eraseOf = (kind, key) => shown('propose', { kind, data: { targets: [{ kind: 'record', id: rec, key }], category: 'illegal', reason: 'Motivo del borrado' } });
  const tokenOf = (name) => shown('propose', { kind: 'token', data: { name, symbol: 'PTA' } });
  for (const [x, y] of [['factura-año-2024', 'factura-aňo-2024'], ['perfil/José', 'perfil/Josè'], ['perfil/José', 'perfil/Jose'], ['中', '文'], ['á', 'á'], ['x​y', 'xy'], ['x y', 'x y'], ['😀', '😁'], ['ñ', '?']]) {
    for (const kind of ['erase', 'hide', 'unhide']) assert.notDeepEqual(await eraseOf(kind, x), await eraseOf(kind, y), `${kind}: ${x} / ${y}`);
    assert.notDeepEqual(await tokenOf(x), await tokenOf(y), `token: ${x} / ${y}`);
  }
  assert.notDeepEqual(await tokenOf('Crédito Único'), await tokenOf('Crèdito Ùnico'));
  ok('dos propuestas (erase, hide, unhide, token) que difieren en un solo carácter no ASCII nunca se ven igual');

  const refused = (method, args) => assert.equal(unreviewable(txBody('webchain-test', { service: 'root', method, args, from, nonce: 1 })), true, method + ' ' + JSON.stringify(args));
  refused('name_rent', { name: 'p\u0430ypal', days: 30 }); // «а» cirílica
  refused('name_point', { name: 'p\u0430ypal', target: null });
  refused('name_auto', { name: 'café', auto: true });
  refused('domain_rent', { domain: 'ex\u0430mple.org', days: 30 });
  refused('domain_point', { domain: 'ex\u0430mple.org', target: null });
  refused('domain_check', { domain: 'a\u00a0b.org' });
  refused('transfer', { to: '\uff57' + '2'.repeat(64), amount: 1 });
  refused('deploy', { codeHash: 'ab12', size: 1, service: 'señal' });
  refused('store_create', { services: ['sé'] });
  refused('propose', { kind: 'parámetros', data: 1 });
  refused('propose', { kind: 'token', data: { name: 'Centimo', symbol: 'CÉN' } });
  // Dentro de los datos de una propuesta, el texto libre es exactamente: reason; name si es de tipo token; y la
  // clave (key) de cada objetivo si es hide, unhide o erase. Fuera de ahí, o en otro tipo, ASCII exacto.
  refused('propose', { kind: 'params', data: { name: 'Céntimo' } });
  refused('propose', { kind: 'hide', data: { name: 'Céntimo' } });
  refused('propose', { kind: 'token', data: { name: ['Céntimo'], symbol: 'CTM' } });
  refused('propose', { kind: 'token', data: { targets: [{ kind: 'record', id: rec, key: 'ñ' }] } });
  refused('propose', { kind: 'halt', data: { targets: [{ kind: 'record', id: rec, key: 'ñ' }] } });
  refused('propose', { kind: 'hide', data: { targets: [{ kind: 'name', id: 'cançó' }] } });
  refused('propose', { kind: 'hide', data: { targets: [{ kind: 'record', id: rec, key: ['ñ'] }] } });
  refused('propose', { kind: 'hide', data: { targets: [[{ kind: 'record', id: rec, key: 'ñ' }]] } });
  refused('propose', { kind: 'hide', data: { targets: { key: 'ñ' } } });
  refused('propose', { kind: 'hide', data: { key: 'ñ' } });
  refused('propose', { kind: 'hide', data: { other: [{ key: 'ñ' }] } });
  refused('propose', { kind: 'halt', data: { category: 'oth\u0435r', reason: 'x' } });
  refused('propose', { kind: 'hide', data: { targets: [{ reason: 'é' }] } });
  refused('propose', { kind: 'hide', data: { reason: ['é'] } });
  refused('propose', { kind: 'hide', data: ['é'] });
  refused('statement', { text: '' });
  refused('handout_claim', { amount: 1 }); // pedir no lleva argumentos: las reglas tampoco admiten ninguno
  refused('handout_fund', {});
  refused('handout_fund', { amount: 5000000, to: 'w' + '2'.repeat(64) });
  refused('domain_rent', { domain: 'miweb.test', days: 30, target: null }); // null conserva el destino anterior: «None» mentiría
  ok('nombres, dominios, direcciones, servicios y datos que parecen otros (homógrafos) se rechazan: nunca se simplifican');
}

console.log('Lo que construye la web encaja en la tabla');
{
  // Los argumentos de cada llamada tx('root', …) de root/flows.js, con la forma exacta en que los construye.
  const w = 'w' + '2'.repeat(64), node = 'w' + '3'.repeat(64), svc = 's0123456789abcdef01234567', from = 'w' + '1'.repeat(64);
  const reason = 'Suplantación de una tienda: engaña a quien paga. Pedimos retirarla cuanto antes — gracias.';
  const calls = [
    ['transfer', { to: w, amount: 12500000 }],
    ['grant', { to: w, amount: 250000000, days: 30 }], ['grant', { to: w, amount: 250000000, days: 30, stake: true, node }],
    ['grant_accept', { from: w }], ['grant_decline', { from: w }], ['grant_cancel', { to: w }], ['unlock', {}],
    ['stake', { node, amount: 5000000 }], ['unstake', { node, amount: 5000000 }], ['unstake', { node: undefined, amount: 5000000 }],
    ['restake', { from: node, to: w, amount: 7000000 }], ['stake_locked', { node, amount: 5000000 }],
    ['claim', { node }], ['withdraw', {}],
    ['deploy', { codeHash: 'ab'.repeat(32), size: 2048 }], ['deploy', { codeHash: 'ab'.repeat(32), size: 2048, service: svc }],
    ['store_create', { services: [svc] }],
    ['handout_claim', {}], ['handout_fund', { amount: 5000000 }],
    ['name_rent', { name: 'visitas', days: 30, auto: true }], ['name_rent', { name: 'visitas', days: 30 }],
    ['name_point', { name: 'visitas', target: svc }], ['name_point', { name: 'visitas', target: null }], ['name_auto', { name: 'visitas', auto: false }],
    ['domain_rent', { domain: 'miweb.test', days: 30, auto: false }], ['domain_rent', { domain: 'miweb.test', days: 30, auto: true, target: svc }], ['domain_rent', { domain: 'miweb.test', days: 30 }],
    ['domain_point', { domain: 'miweb.test', target: null }], ['domain_auto', { domain: 'miweb.test', auto: true }],
    ['domain_check', { domain: 'miweb.test' }], ['domain_check', { domain: 'miweb.test', wallet: w }],
    ['statement', { text: null }], ['statement', { text: 'Declaración del operador: este nodo opera desde Barcelona.\n\nAvisos: ¡escríbenos!', part: 1, parts: 2 }],
    ['vote', { id: 12, yes: true }], ['close', { id: 12 }],
    ['propose', { kind: 'params', data: { baseFee: 700 } }], ['propose', { kind: 'token', data: { name: 'Peseta', symbol: 'PTA' } }],
    ['propose', { kind: 'token', data: { name: 'Céntimo de 円', symbol: 'CTM' } }],
    ['propose', { kind: 'erase', data: { targets: [{ kind: 'record', id: 'd' + '0'.repeat(24), key: 'canción «nº 1» 😀' }], category: 'illegal', reason } }],
    ['propose', { kind: 'hide', data: { targets: [{ kind: 'record', id: 'd' + '0'.repeat(24), key: 'entrada/año' }], category: 'other', reason } }],
    ['propose', { kind: 'unhide', data: { targets: [{ kind: 'record', id: 'd' + '0'.repeat(24), key: 'entrada/año' }], category: 'other', reason } }],
    ['propose', { kind: 'upgrade', data: { codeHash: 'ab'.repeat(32), size: 2048 } }],
    ['propose', { kind: 'protocol', data: { version: 2, height: 1000, urgent: true } }], ['propose', { kind: 'protocol', data: { cancel: true } }],
    ['propose', { kind: 'protocol', data: { version: 7 } }], ['propose', { kind: 'protocol', data: { version: 7, urgent: true } }], // la forma de la versión 6: sin bloque
    ['propose', { kind: 'params', data: { protocolHours: 0, protocolUrgentHours: 0 } }],
    ['propose', { kind: 'publisher', data: { wallet: w, delayHours: 24 } }], ['propose', { kind: 'publisher', data: { wallet: null, delayHours: 0 } }],
    ['propose', { kind: 'halt', data: { category: 'other', reason } }], ['propose', { kind: 'halt_extend', data: { reason } }],
    ['propose', { kind: 'erase', data: { targets: [{ kind: 'record', id: 'd' + '0'.repeat(24), key: 'entrada-1' }], category: 'illegal', reason } }],
    ['propose', { kind: 'hide', data: { targets: [{ kind: 'name', id: 'visitas' }], category: 'fraud', reason } }],
    ['propose', { kind: 'unhide', data: { targets: [{ kind: 'service', id: svc }], category: 'other', reason } }],
  ];
  for (const [method, args] of calls) {
    assert.equal(unreviewable(txBody('webchain-test', { service: 'root', method, args, from, nonce: 1 })), false, method + ' ' + JSON.stringify(args));
    const r = await review('webchain-test', { service: 'root', method, args, from, nonce: 1 });
    assert.equal(r.blind, false);
    assert.equal(r.fields[1][0], 'Operation');
    assert.ok(r.fields.every(([k, x]) => /^[\x20-\x7e]*$/.test(k + x) && x.length <= 240), method);
  }
  assert.deepEqual([...new Set(calls.map(([m]) => m))].sort(), Object.keys(OPS).sort(), 'falta alguna operación de la tabla entre las llamadas de la web');
  ok(`${calls.length} llamadas de la web, de las ${Object.keys(OPS).length} operaciones: todas con vista legible, ninguna a ciegas`);
}

console.log('Versión de la app');
{
  // La web no opera con una app anterior a la publicada: la comparación es numérica y por partes.
  for (const [x, y, want] of [['0.1.5', '0.1.5', 0], ['0.1.4', '0.1.5', -1], ['0.1.10', '0.1.9', 1], ['0.1.9', '0.1.10', -1], ['0.2.0', '0.1.99', 1], ['1.0.0', '0.99.99', 1], ['0.1', '0.1.0', 0], ['0.1', '0.1.1', -1], ['99.0.0', '0.1.5', 1]]) {
    assert.equal(compareVersions(x, y), want, `${x} frente a ${y}`);
    assert.equal(compareVersions(y, x), -want || 0, `${y} frente a ${x}`);
  }
  for (const bad of ['', 'abc', '0.1.x', '0..1', null, undefined, '1.2.3-beta', ' 0.1.5']) assert.ok(Number.isNaN(compareVersions(bad, '0.1.5')) && Number.isNaN(compareVersions('0.1.5', bad)), String(bad));
  ok('las versiones se comparan número a número (0.1.10 es posterior a 0.1.9); lo que no es una versión no se da por buena ni por mala');
}

console.log(`\ntabla del Ledger: ${n} comprobaciones, TODO CORRECTO`);

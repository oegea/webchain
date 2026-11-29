// Comprueba que los idiomas tienen las mismas claves y que el código no usa ninguna que falte.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import es from '../root/i18n/es.js';
import { PARAMS_META } from '../src/params.js';

const ok = (s) => console.log(`  ✓ ${s}`);
console.log('\n▸ Traducciones');
const keys = Object.keys(es).sort();
// Cada fichero de root/i18n es un idioma: debe estar registrado y tener exactamente las claves y variables del español.
const { LANGS, setLang, t } = await import('../root/i18n.js');
const dir = fileURLToPath(new URL('../root/i18n/', import.meta.url));
const codes0 = fs.readdirSync(dir).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3)).sort();
assert.deepEqual(codes0, Object.keys(LANGS).sort(), 'los ficheros de root/i18n y la lista LANGS deben coincidir');
const vars = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join();
for (const code of codes0) {
  const d = (await import(`../root/i18n/${code}.js`)).default;
  assert.deepEqual(Object.keys(d).sort(), keys, `${code}: debe tener las mismas claves que es`);
  for (const k of keys) {
    assert.ok(typeof d[k] === 'string' && d[k].trim(), `${code}: "${k}" está vacía`);
    assert.equal(vars(d[k]), vars(es[k]), `${code}: variables distintas en "${k}"`);
  }
  if (code !== 'es') assert.ok(keys.filter((k) => d[k] === es[k] && es[k].length > 40).length < 15, `${code}: demasiados textos sin traducir`);
  assert.doesNotMatch(Object.values(d).join(' '), /no soy abogad|not a lawyer|pas avocat|kein Anwalt/i, `${code}: expresión vetada`);
  assert.equal(await setLang(code), code);
  assert.equal(t('nav.home'), d['nav.home']);
}
await setLang('es');
ok(`${keys.length} textos en ${codes0.length} idiomas (${codes0.join(', ')}), con las mismas claves y variables`);

// Toda cadena del código con forma de clave ('grupo.algo') cuyo grupo exista en el diccionario debe existir.
const groups = new Set(keys.map((k) => k.split('.')[0]));
const root = fileURLToPath(new URL('..', import.meta.url));
const files = [...fs.readdirSync(root + 'root').filter((f) => f.endsWith('.js')).map((f) => 'root/' + f), 'bin/webchain.js'];
const missing = new Set();
for (const f of files) {
  for (const m of fs.readFileSync(root + f, 'utf8').matchAll(/'([a-z]+(?:\.[A-Za-z0-9_]+)+)'/g)) {
    const isPrefix = keys.some((k) => k.startsWith(m[1] + '.')); // p. ej. 'welcome.step' + '.1.title'
    if (groups.has(m[1].split('.')[0]) && !(m[1] in es) && !isPrefix && !/\.(js|json|zip|html)$/.test(m[1])) missing.add(`${m[1]} (${f})`);
  }
}
assert.deepEqual([...missing], [], 'claves usadas en el código que no están en el diccionario');
ok('ningún texto del código se queda sin traducción');

// Las ayudas desplegables componen su clave: help('grupo.algo') enseña 'grupo.algo.q' y 'grupo.algo.a'. La
// comprobación de arriba no las ve si el grupo entero falta del diccionario (pasó al retirar las páginas antiguas).
{
  const used = new Set();
  for (const f of files) for (const m of fs.readFileSync(root + f, 'utf8').matchAll(/\bhelp\('([a-z]+(?:\.[A-Za-z0-9_]+)+)'\)/g)) used.add(m[1]);
  assert.ok(used.size >= 7, 'se encuentran las ayudas desplegables del código');
  assert.deepEqual([...used].flatMap((k) => [k + '.q', k + '.a']).filter((k) => !(k in es)), [], 'ayudas desplegables sin texto');
  ok(`las ${used.size} ayudas desplegables tienen pregunta y respuesta`);
}

// Claves que se construyen en tiempo de ejecución.
const logic = fs.readdirSync(root + 'root/logic').map((f) => fs.readFileSync(root + 'root/logic/' + f, 'utf8')).join('\n');
const codes = new Set([...logic.matchAll(/fail\('([a-z_]+)'/g)].map((m) => m[1]));
for (const src of ['src/vm.js', 'src/kernel.js', 'src/node.js', 'src/blobs.js']) {
  for (const m of fs.readFileSync(root + src, 'utf8').matchAll(/(?:fail\(\d+, |invalid\(|none\(|new Error\(|return |error: )'([a-z]+_[a-z_]+)'/g)) codes.add(m[1]);
}
for (const c of codes) assert.ok(`err.${c}` in es, `falta la traducción del error "${c}"`);
ok(`los ${codes.size} códigos de error de la red tienen explicación`);
for (const [k, m] of Object.entries(PARAMS_META)) { assert.ok(`param.${k}` in es && `param.${k}.help` in es, `falta el ajuste ${k}`); assert.ok(`group.${m.group}` in es, `falta el grupo ${m.group}`); }
for (const why of [...logic.matchAll(/'(genesis|transfer|stake|unstake|name|renew|publish|store)'\)/g)].map((m) => m[1]).concat(['reward', 'fee'])) assert.ok(`why.${why}` in es, `falta el concepto ${why}`);
ok('todos los ajustes de red y conceptos del libro tienen nombre');
console.log('');

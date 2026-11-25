// Comprueba que los idiomas tienen las mismas claves y que el código no usa ninguna que falte.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import es from '../root/i18n/es.js';
import en from '../root/i18n/en.js';
import { PARAMS_META } from '../src/params.js';

const ok = (s) => console.log(`  ✓ ${s}`);
console.log('\n▸ Traducciones');
const keys = Object.keys(es).sort();
assert.deepEqual(Object.keys(en).sort(), keys, 'es y en deben tener las mismas claves');
for (const k of keys) {
  const vars = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join();
  assert.equal(vars(en[k]), vars(es[k]), `variables distintas en "${k}"`);
}
ok(`${keys.length} textos en español e inglés, con las mismas claves y variables`);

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

// Claves que se construyen en tiempo de ejecución.
const logic = fs.readdirSync(root + 'root/logic').map((f) => fs.readFileSync(root + 'root/logic/' + f, 'utf8')).join('\n');
const codes = new Set([...logic.matchAll(/fail\('([a-z_]+)'/g)].map((m) => m[1]));
for (const src of ['src/vm.js', 'src/kernel.js', 'src/node.js', 'src/blobs.js']) {
  for (const m of fs.readFileSync(root + src, 'utf8').matchAll(/(?:fail\(\d+, |invalid\(|none\(|new Error\(|return |error: )'([a-z]+_[a-z_]+)'/g)) codes.add(m[1]);
}
for (const c of codes) assert.ok(`err.${c}` in es, `falta la traducción del error "${c}"`);
ok(`los ${codes.size} códigos de error de la red tienen explicación en ambos idiomas`);
for (const [k, m] of Object.entries(PARAMS_META)) { assert.ok(`param.${k}` in es && `param.${k}.help` in es, `falta el ajuste ${k}`); assert.ok(`group.${m.group}` in es, `falta el grupo ${m.group}`); }
for (const why of [...logic.matchAll(/'(genesis|transfer|stake|unstake|name|renew|publish|store)'\)/g)].map((m) => m[1]).concat(['reward', 'fee'])) assert.ok(`why.${why}` in es, `falta el concepto ${why}`);
ok('todos los ajustes de red y conceptos del libro tienen nombre');
console.log('');

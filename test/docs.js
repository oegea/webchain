// La documentación (root/docs): el conversor de Markdown tratado como dato hostil, los marcadores {{…}} con los
// valores de la red, y la coherencia entre el índice, las páginas, sus enlaces y sus idiomas. Sin red.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { render, resolveMarkers, markerValue, safeLink, outline, slug, esc, ROOT_GAS } from '../root/md.js';
import { esc as escWeb } from '../root/ui.js';
import { LANGS } from '../root/i18n.js';
import { K, DEFAULT_PARAMS, PARAMS_META, DEFAULT_TOKEN } from '../src/params.js';
import { Kernel } from '../src/kernel.js';

const ok = (s) => console.log(`  ✓ ${s}`);
const DOCS = fileURLToPath(new URL('../root/docs/', import.meta.url));
// Formatos de prueba, con la misma regla que la web (root/state.js) en español.
const nf = (max) => new Intl.NumberFormat('es-ES', { maximumFractionDigits: max });
const fmt = { num: (n) => nf(0).format(n), dec: (n) => nf(2).format(n), money: (u) => `${nf(Math.abs(u) >= 1000 * 1e6 ? 2 : 6).format(u / 1e6)} CRED` };
const estado = (params = DEFAULT_PARAMS, more = {}) => ({ params, token: DEFAULT_TOKEN, site: 'https://nodo.example', fmt, missing: '[valor no disponible]', ...more });
const E = estado();
const h = (src, opts = {}) => render(src, { estado: E, ...opts }).html;
// Lo que el navegador ejecutaría: una etiqueta de verdad (no escapada) distinta de las que el conversor escribe, un
// atributo de evento o un destino de enlace que no sea de los permitidos.
const TAGS = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'strong', 'em', 'code', 'pre', 'a', 'ul', 'ol', 'li', 'blockquote', 'hr', 'div', 'span', 'button', 'table', 'thead', 'tbody', 'tr', 'th', 'td']);
function hostile(html) {
  const bad = [];
  for (const m of html.matchAll(/<\/?([a-zA-Z][a-zA-Z0-9]*)((?:[^>"]|"[^"]*")*)>/g)) {
    if (!TAGS.has(m[1])) bad.push('etiqueta ' + m[0].slice(0, 40));
    for (const a of m[2].matchAll(/\s([a-zA-Z-]+)(?:="([^"]*)")?/g)) {
      if (/^on/i.test(a[1])) bad.push('atributo ' + a[1]);
      if (!['href', 'target', 'rel', 'class', 'id', 'type', 'scope', 'start', 'tabindex', 'data-act', 'data-value', 'data-land'].includes(a[1])) bad.push('atributo ' + a[1]);
      if (a[1] === 'href' && !/^(https?:\/\/|mailto:|#\/docs\/|\/llms\.txt$)/.test(a[2])) bad.push('enlace ' + a[2]);
    }
  }
  if (/<(?![/a-zA-Z])|<[a-zA-Z/][^>]*$/.test(html.replace(/<\/?[a-zA-Z][a-zA-Z0-9]*(?:[^>"]|"[^"]*")*>/g, ''))) bad.push('un < suelto sin escapar');
  return bad;
}

console.log('\n▸ Markdown de la documentación: lo que entiende');
{
  assert.equal(h('# Título\n\nUn *párrafo* con **negrita**, `código` y\ndos líneas.'), '<h1>Título</h1>\n<p>Un <em>párrafo</em> con <strong>negrita</strong>, <code>código</code> y\ndos líneas.</p>');
  assert.equal(h('## Quién decide\n\n### Más\n\n## Quién decide'), '<h2 id="doc-quien-decide">Quién decide</h2>\n<h3 id="doc-mas">Más</h3>\n<h2 id="doc-quien-decide-2">Quién decide</h2>');
  assert.deepEqual(render('# A\n\n## Uno `x`\n\n### Dos\n\n## Tres {{param:voteDays}}', { estado: E }).heads, [{ id: 'uno-x', text: 'Uno x', level: 2 }, { id: 'dos', text: 'Dos', level: 3 }, { id: 'tres', text: 'Tres 7', level: 2 }], 'el ancla de un título no depende de los valores de la red');
  assert.equal(render('# El *token*\n\ntexto', { estado: E }).title, 'El token');
  assert.match(h('## Uno\n\n## Dos', { anchor: 'dos' }), /<h2 id="doc-dos" data-land>/);
  assert.equal(h('- uno\n- dos **b**\n\n1. a\n2. b'), '<ul><li>uno</li><li>dos <strong>b</strong></li></ul>\n<ol><li>a</li><li>b</li></ol>');
  assert.equal(h('3. tres\n4. cuatro'), '<ol start="3"><li>tres</li><li>cuatro</li></ol>');
  assert.match(h('- uno:\n\n  ```js\n  const a = 1;\n  ```\n\n- dos'), /^<ul><li><p>uno:<\/p>\n<div class="codebox">.*<code>const a = 1;<\/code><\/pre><\/div><\/li><li>dos<\/li><\/ul>$/s, 'un bloque de código sangrado pertenece a su elemento de lista');
  assert.equal(h('> cita\n> sigue'), '<blockquote><p>cita\nsigue</p></blockquote>');
  assert.equal(h('a\n\n---\n\nb'), '<p>a</p>\n<hr>\n<p>b</p>');
  assert.equal(h('**`import * as wc`** y 2 * 3 * 4 y **1. Algo** y *a **b** c*'), '<p><strong><code>import * as wc</code></strong> y 2 * 3 * 4 y <strong>1. Algo</strong> y <em>a <strong>b</strong> c</em></p>');
  assert.equal(h('snake_case_no_es_cursiva y \\*literal\\*'), '<p>snake_case_no_es_cursiva y *literal*</p>');
  const table = h('| A | B |\n| --- | ---: |\n| `a|b` | 2 |\n| solo |\n| x | y | de más |');
  assert.equal(table, '<div class="tablewrap" tabindex="0"><table><thead><tr><th scope="col">A</th><th scope="col" class="right">B</th></tr></thead><tbody><tr><td><code>a|b</code></td><td class="right">2</td></tr><tr><td>solo</td><td class="right"></td></tr><tr><td>x</td><td class="right">y</td></tr></tbody></table></div>');
  const code = h('```js\nconst a = "<b>" && {{param:voteDays}};\n```');
  assert.equal(code, '<div class="codebox"><div class="cbhead"><span>js</span><button type="button" class="ghost small" data-act="copy" data-value="const a = &quot;&lt;b&gt;&quot; &amp;&amp; {{param:voteDays}};">Copiar</button></div><pre class="code"><code>const a = &quot;&lt;b&gt;&quot; &amp;&amp; {{param:voteDays}};</code></pre></div>', 'el código se copia y se ve tal cual: ni HTML ni marcadores');
  ok('títulos con ancla, párrafos, negrita, cursiva, código, listas (con bloques dentro), citas, tablas y bloques de código');
}

console.log('\n▸ Markdown de la documentación: enlaces');
{
  assert.equal(h('[El token](02-el-token.md) y [un apartado](02-el-token.md#quien-decide)'), '<p><a href="#/docs/02-el-token">El token</a> y <a href="#/docs/02-el-token/quien-decide">un apartado</a></p>');
  assert.equal(h('[arriba](#uno)', { page: '01-que-es' }), '<p><a href="#/docs/01-que-es/uno">arriba</a></p>');
  assert.equal(h('[repo](https://github.com/a/b) [correo](mailto:a@b.example) [ia](../llms.txt)'), '<p><a href="https://github.com/a/b" target="_blank" rel="noopener noreferrer">repo</a> <a href="mailto:a@b.example" target="_blank" rel="noopener noreferrer">correo</a> <a href="/llms.txt" target="_blank" rel="noopener noreferrer">ia</a></p>');
  assert.equal(h('[](https://a.example/)'), '<p><a href="https://a.example/" target="_blank" rel="noopener noreferrer">https://a.example/</a></p>', 'un enlace nunca queda sin texto');
  // Todo lo demás no es un enlace: se queda como texto.
  for (const dest of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'data:text/html,<script>alert(1)</script>', 'vbscript:x', 'file:///etc/passwd', '//evil.example/x', '/_/api/status', '../../secreto', 'otra.html', 'x.md?a=1',
    'https://a.example/"onmouseover="alert(1)', "https://a.example/'x", 'https://user:pass@a.example/', 'https://a.example/<script>', 'java\tscript:alert(1)', '#/wallets', 'blob:x', 'ftp://a.example/', 'x.md#a/b', 'X.MD', '.md', '-.md#']) {
    assert.equal(safeLink(dest, '01-que-es'), null, `«${dest}» no es un destino permitido`);
    const out = h(`[pulsa](${dest})`);
    assert.ok(!out.includes('<a '), `«${dest}» no produce un enlace: ${out}`);
    assert.deepEqual(hostile(out), [], `«${dest}» sale como texto escapado: ${out}`);
  }
  assert.equal(h('[pulsa](javascript:alert(1))'), '<p>[pulsa](javascript:alert(1))</p>');
  assert.equal(h('[a [b](javascript:x) c](01-que-es.md)'), '<p><a href="#/docs/01-que-es">a [b](javascript:x) c</a></p>', 'no hay enlaces dentro de enlaces');
  assert.equal(safeLink('#uno'), null, 'un ancla suelta solo vale dentro de una página');
  ok('solo son enlaces https, http, mailto y las páginas de la documentación; javascript:, data:, rutas y comillas quedan como texto');
}

console.log('\n▸ Markdown de la documentación: contenido hostil');
{
  const cases = [
    '<script>alert(1)</script>', '<img src=x onerror=alert(1)>', 'texto <b onclick="x()">negrita</b> & más', '# <svg onload=alert(1)>', '## "><script>alert(1)</script>',
    '- <iframe src="javascript:alert(1)"></iframe>', '> <a href="javascript:alert(1)">x</a>', '| <script>x</script> | b |\n| --- | --- |\n| <img onerror=x> | "\' |',
    '```"><script>alert(1)</script>\ncódigo\n```', '```js\n</code></pre><script>alert(1)</script>', '`</code><script>alert(1)</script>`', '**<u>x</u>** *<i onmouseover=x>y</i>*',
    '[<img src=x onerror=alert(1)>](https://a.example/)', '[x](https://a.example/?q=<script>)', '&lt;script&gt; &amp; &#x3c;script&#x3e;', '{{<script>alert(1)</script>}}', '{{param:<img onerror=x>}}',
    '1. <script>\n2. </li></ol><script>x</script>', '<!-- comentario --> <?php x ?> <![CDATA[x]]>', '\u0000<scr\u0000ipt>alert(1)</script>', '<', '<<<>>>', '`sin cerrar <script>', '**sin cerrar <script>', '[sin cerrar](<script>',
    '| a | b |\n| --- |\n| <script> |', '| a |\n|---|---|\n| <b> |', '|||\n|-|-|\n|<i>||', '```\nsin cerrar <script>alert(1)</script>\n\n# no es título',
    '>'.repeat(40) + ' <script>', '- '.repeat(40) + '<script>', '*'.repeat(500) + '<script>', '['.repeat(300) + '<script>' + ']'.repeat(300) + '(javascript:x)', '`'.repeat(301) + '<script>',
  ];
  for (const src of cases) assert.deepEqual(hostile(h(src)), [], `sale HTML activo de: ${src.slice(0, 60)} → ${h(src).slice(0, 200)}`);
  assert.equal(h('<script>alert(1)</script>'), '<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>', 'el HTML del fichero se ve como texto');
  assert.equal(h('```\nsin cerrar\n# no es título'), '<div class="codebox"><div class="cbhead"><span></span><button type="button" class="ghost small" data-act="copy" data-value="sin cerrar\n# no es título">Copiar</button></div><pre class="code"><code>sin cerrar\n# no es título</code></pre></div>', 'un bloque sin cerrar llega hasta el final como código');
  assert.equal(h('| a | b |\n| --- |\n| c |'), '<p>| a | b |\n| --- |\n| c |</p>', 'una tabla mal formada es un párrafo');
  // Un título no puede ocupar el id de una pieza de la página.
  assert.match(h('## view\n\n## nav'), /id="doc-view".*id="doc-nav"/s);
  // Los textos que pone la interfaz también se escapan.
  assert.deepEqual(hostile(render('```\nx\n```\n\n{{nada}}', { estado: E, copyText: '<img onerror=x>', missingText: '<script>' }).html), []);
  const big = ('texto **negrita** `código` [enlace](01-que-es.md) {{param:voteDays}} '.repeat(40) + '\n\n').repeat(400); // ~1 MB
  const t0 = Date.now();
  render(big, { estado: E });
  assert.ok(Date.now() - t0 < 5000, 'un fichero grande se convierte en un tiempo razonable');
  for (const s of ['&<>"\'', '<script>"x"</script>', "o'clock"]) assert.equal(esc(s), escWeb(s), 'el conversor escapa igual que el resto de la web');
  ok(`${cases.length} textos hostiles (HTML, eventos, tablas rotas, bloques sin cerrar, anidamiento absurdo) salen como texto`);
}

console.log('\n▸ Marcadores: valores vigentes de la red');
{
  const v = (m, st = E) => resolveMarkers(m, st);
  assert.equal(v('{{param:burnPct}} % y {{param:maxZipKb}} KB'), '50 % y 10.240 KB');
  assert.equal(v('{{pct:rewardBps}}'), '3');
  assert.equal(v('{{pct:rewardBps}}', estado({ ...DEFAULT_PARAMS, rewardBps: 250 })), '2,5');
  assert.equal(v('{{tokens:minStake}} · {{tokens:baseFee}} · {{tokens:gasPrice}}'), '10.000 CRED · 0,0001 CRED · 0,000001 CRED');
  assert.equal(v('{{token:name}} ({{token:symbol}}) en {{site:url}}'), 'Crédito (CRED) en https://nodo.example');
  assert.equal(v('{{fee:300}} {{fee:1000}}'), '0,0004 CRED 0,0011 CRED');
  // Los máximos son los del núcleo, operación por operación (con la red ya en el formato de stake vigente).
  // El cálculo del núcleo, sin levantar uno: solo necesita saber si quedan datos de stake en el formato anterior (no).
  const kernel = { gasLimit: Kernel.prototype.gasLimit, kv: new Map(), maxFee(p, service, method) { return Kernel.prototype.maxFee.call(this, p, service, method, K.PROTOCOL); } };
  for (const params of [DEFAULT_PARAMS, { ...DEFAULT_PARAMS, gasLimit: 50_000, gasPrice: 7, baseFee: 3 }]) {
    const st = estado(params, { maxFee: kernel.maxFee(params) });
    for (const [arg, method] of [['transfer', 'transfer'], ['stake', 'stake'], ['vote', 'vote']]) assert.equal(v(`{{maxfee:${arg}}}`, st), fmt.money(kernel.maxFee(params, K.ROOT, method, K.PROTOCOL)), `maxfee:${arg} es el máximo que cobra el núcleo`);
    assert.equal(v('{{maxfee:app}}', st), fmt.money(kernel.maxFee(params, 's' + '0'.repeat(24), 'x', K.PROTOCOL)));
    assert.equal(v('{{maxfee:app}}', estado(params)), v('{{maxfee:app}}', st), 'sin el dato del nodo, se calcula igual');
  }
  assert.deepEqual([ROOT_GAS.transfer, ROOT_GAS.stake, ROOT_GAS.vote], [K.ROOT_GAS, K.ROOT_GAS_V3.stake, K.ROOT_GAS_V3.vote], 'los límites copiados en la web son los del núcleo');
  // Con lo que publica el nodo (`fees`, de kernel.fees()): los máximos son los suyos, operación por operación, y
  // desde la versión 5 del protocolo las comisiones llevan sumado el KB que ocupa una operación corriente.
  for (const protocol of [4, 5]) for (const params of [DEFAULT_PARAMS, { ...DEFAULT_PARAMS, gasLimit: 50_000, gasPrice: 7, baseFee: 3, storagePerKb: 777 }]) {
    const fees = Kernel.prototype.fees.call(kernel, params, protocol);
    const kb = protocol >= 5 ? params.storagePerKb : 0;
    assert.equal(fees.perKb, kb);
    const st = estado(params, { maxFee: kernel.maxFee(params), fees });
    for (const [arg, method] of [['transfer', 'transfer'], ['stake', 'stake'], ['vote', 'vote']]) assert.equal(v(`{{maxfee:${arg}}}`, st), fmt.money(kernel.maxFee(params, K.ROOT, method) + kb), `maxfee:${arg} (versión ${protocol}): comisión máxima + 1 KB`);
    assert.equal(v('{{maxfee:app}}', st), fmt.money(kernel.maxFee(params) + kb));
    assert.equal(v('{{fee:300}}', st), fmt.money(params.baseFee + 300 * params.gasPrice + kb), 'fee: base + cómputo + 1 KB');
    // Durante una migración el núcleo aplica otros límites: la página enseña los que diga el nodo, no los copiados.
    assert.equal(v('{{maxfee:stake}}', estado(params, { fees: { ...fees, methods: { ...fees.methods, stake: 999_999 } } })), fmt.money(999_999 + kb));
    // Un `fees` mal formado no rompe ni se cuela: se calcula como sin él.
    for (const bad of [null, 'x', { perKb: -1, app: 'x', root: null, methods: 7 }, { perKb: 1.5 }]) assert.equal(v('{{maxfee:app}} {{maxfee:stake}} {{fee:300}}', estado(params, { fees: bad })), v('{{maxfee:app}} {{maxfee:stake}} {{fee:300}}', estado(params)));
  }
  // Valor 0: se enseña como dice la especificación, no como «no disponible».
  const zero = estado({ ...DEFAULT_PARAMS, baseFee: 0, gasPrice: 0, unstakeDays: 0, rewardBps: 0, burnPct: 0 });
  assert.equal(v('{{param:unstakeDays}}|{{param:burnPct}}|{{pct:rewardBps}}|{{tokens:baseFee}}|{{fee:300}}|{{maxfee:app}}|{{maxfee:vote}}', zero), '0|0|0|0 CRED|0 CRED|0 CRED|0 CRED');
  // Lo que no existe no se deja en blanco ni rompe: se ve.
  for (const m of ['{{param:noExiste}}', '{{tokens:noExiste}}', '{{pct:noExiste}}', '{{desconocido:x}}', '{{param}}', '{{}}', '{{param:}}', '{{param:constructor}}', '{{param:__proto__}}', '{{tokens:toString}}', '{{token:constructor}}', '{{token:otro}}',
    '{{site:otro}}', '{{fee:abc}}', '{{fee:-1}}', '{{fee:1.5}}', '{{fee:99999999}}', '{{maxfee:otro}}', '{{maxfee:constructor}}', '{{PARAM:burnPct}}', '{{param:burnPct|x}}', '{{param: burnPct extra}}']) {
    assert.equal(v(m), '[valor no disponible]', m);
    assert.equal(markerValue(m.slice(2, -2), E), null, m);
  }
  assert.equal(v('{{param:burnPct}}', { ...E, params: { ...DEFAULT_PARAMS, burnPct: '50' } }), '[valor no disponible]', 'un ajuste que no es un número no se pinta');
  assert.equal(v('{{tokens:baseFee}}', { ...E, token: {} }), '[valor no disponible]', 'sin símbolo no hay importe');
  assert.equal(v('{{param:burnPct}}', { params: DEFAULT_PARAMS }), '[valor no disponible]', 'sin formatos no se inventa uno');
  assert.equal(v('{{param:burnPct}}', { ...E, missing: '[value not available]', params: {} }), '[value not available]', 'el aviso es un texto de la interfaz, traducible');
  // En la página: el valor entra como texto (un nombre de token votado con mala idea no es HTML ni Markdown).
  const evil = estado(DEFAULT_PARAMS, { token: { name: '<img src=x onerror=alert(1)>', symbol: '**X** [a](https://evil.example)' } });
  const out = render('Se llama {{token:name}} ({{token:symbol}}).', { estado: evil }).html;
  assert.equal(out, '<p>Se llama &lt;img src=x onerror=alert(1)&gt; (**X** [a](https://evil.example)).</p>');
  const miss = render('Vale {{param:noExiste}} y **{{tokens:minStake}}**.', { estado: E, missingText: '[valor no disponible]' });
  assert.equal(miss.html, '<p>Vale <span class="md-missing">[valor no disponible]</span> y <strong>10.000 CRED</strong>.</p>');
  assert.deepEqual(miss.missing, ['param:noExiste']);
  ok('parámetros, porcentajes, importes con símbolo, comisiones y máximos; el 0 se enseña; lo desconocido se ve como «[valor no disponible]»');
}

console.log('\n▸ Documentación: índice, páginas, enlaces e idiomas');
{
  const index = JSON.parse(fs.readFileSync(DOCS + 'index.json', 'utf8'));
  const es = (await import('../root/i18n/es.js')).default;
  const pages = index.parts.flatMap((p) => p.pages);
  const files = pages.map((p) => p.file);
  assert.deepEqual(index.parts.map((p) => p.id), ['start', 'project', 'dev'], 'las tres partes, en su orden');
  for (const part of index.parts) assert.ok(`docs.part.${part.id}.t` in es && `docs.part.${part.id}.d` in es && part.pages.length, `la parte ${part.id} tiene título, descripción y páginas`);
  assert.equal(new Set(files).size, files.length, 'ninguna página está dos veces en el índice');
  for (const f of files) assert.match(f, /^[a-z0-9][a-z0-9-]*$/, `nombre de página: ${f}`);
  assert.deepEqual(fs.readdirSync(DOCS + 'es').filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3)).sort(), [...files].sort(), 'toda página del índice existe en español, y todo fichero español está en el índice');
  assert.deepEqual(files, [...files].sort(), 'el orden de lectura es el de los números de las páginas');

  const SPEC = { param: (a) => ['int', 'pct'].includes(PARAMS_META[a]?.kind), tokens: (a) => PARAMS_META[a]?.kind === 'token', pct: (a) => PARAMS_META[a]?.kind === 'bps', token: (a) => ['name', 'symbol'].includes(a),
    site: (a) => a === 'url', fee: (a) => /^[1-9][0-9]{0,6}$/.test(a), maxfee: (a) => ['app', 'transfer', 'stake', 'vote'].includes(a) };
  const langs = fs.readdirSync(DOCS).filter((d) => fs.statSync(DOCS + d).isDirectory()).sort();
  for (const l of langs) assert.ok(LANGS[l], `la carpeta docs/${l} es un idioma de la web`);
  const read = (lang, file) => (fs.existsSync(`${DOCS}${lang}/${file}.md`) ? fs.readFileSync(`${DOCS}${lang}/${file}.md`, 'utf8') : null);
  const info = (lang, file) => { const src = read(lang, file); return src == null ? null : outline(src, file); };
  let markers = 0, links = 0, translated = 0;
  const used = new Set();
  for (const lang of langs) {
    for (const f of fs.readdirSync(DOCS + lang)) assert.ok(f.endsWith('.md') && files.includes(f.slice(0, -3)), `docs/${lang}/${f} no está en el índice`);
    for (const page of pages) {
      const src = read(lang, page.file);
      // El índice dice en qué idiomas está cada página (su título): tiene que coincidir con los ficheros que hay.
      assert.equal(typeof page.title[lang] === 'string', src != null, `${lang}/${page.file}: el índice y los ficheros no coinciden`);
      if (src == null) continue;
      const o = outline(src, page.file);
      assert.equal(o.title, page.title[lang], `${lang}/${page.file}: el título del índice es el «# título» de la página`);
      assert.deepEqual(o.rejected, [], `${lang}/${page.file}: enlaces que no se aceptan`);
      assert.deepEqual(o.codeMarkers, [], `${lang}/${page.file}: hay «{{» dentro de código, donde no se sustituye`);
      for (const m of o.markers) {
        const [, kind, arg] = /^([a-z]+):([A-Za-z0-9]+)$/.exec(m) ?? [];
        assert.ok(kind && Object.hasOwn(SPEC, kind) && SPEC[kind](arg), `${lang}/${page.file}: el marcador {{${m}}} no es de la especificación o su parámetro no existe en src/params.js`);
        used.add(m);
      }
      assert.equal(src.match(/\{\{/g)?.length ?? 0, o.markers.length, `${lang}/${page.file}: hay «{{» que no forman un marcador`);
      for (const link of o.links) {
        assert.ok(files.includes(link.page), `${lang}/${page.file}: enlace a una página que no existe (${link.page})`);
        if (link.anchor) assert.ok((info(lang, link.page) ?? info('es', link.page)).anchors.includes(link.anchor), `${lang}/${page.file}: enlace a un apartado que no existe (${link.page}#${link.anchor})`);
      }
      if (lang !== 'es') {
        const ref = info('es', page.file);
        assert.deepEqual([...o.markers].sort(), [...ref.markers].sort(), `${lang}/${page.file}: marcadores distintos de los de la página española`);
        assert.deepEqual(o.links.map((x) => x.page).sort(), ref.links.map((x) => x.page).sort(), `${lang}/${page.file}: enlaces internos distintos de los de la página española`);
        translated += 1;
      }
      // La página entera, con los valores de una red recién creada: nada activo, ningún marcador sin resolver.
      for (const st of [E, estado({ ...DEFAULT_PARAMS, baseFee: 0, gasPrice: 0, unstakeDays: 0, rewardBps: 0 })]) {
        const r = render(src, { estado: st, page: page.file });
        assert.deepEqual(r.missing, [], `${lang}/${page.file}: marcadores sin resolver`);
        assert.deepEqual(hostile(r.html), [], `${lang}/${page.file}: HTML activo`);
        assert.doesNotMatch(r.html, /<script|\son[a-z]+\s*=|javascript:/i, `${lang}/${page.file}`);
        assert.ok(!r.html.replace(/<pre class="code">.*?<\/pre>|data-value="[^"]*"/gs, '').includes('{{'), `${lang}/${page.file}: queda un «{{» a la vista`);
        assert.equal(r.title, page.title[lang]);
        assert.ok(r.heads.length >= 2 && new Set(r.heads.map((x) => x.id)).size === r.heads.length, `${lang}/${page.file}: apartados con anclas únicas`);
        assert.deepEqual([...r.html.matchAll(/<h([1-6])/g)].map((m) => Number(m[1])).filter((n, i, a) => (i === 0 ? n !== 1 : n > a[i - 1] + 1)), [], `${lang}/${page.file}: los títulos van en orden, sin saltos de nivel`);
      }
      markers += o.markers.length; links += o.links.length;
    }
  }
  // «Qué conviene leer después»: la cadena de páginas no se rompe (cada una enlaza, al menos, a otra).
  for (const page of pages) assert.ok(info('es', page.file).links.length, `${page.file} no enlaza a ninguna otra página`);
  ok(`${pages.length} páginas en ${index.parts.length} partes; ${langs.length} idioma(s) con carpeta (${langs.join(', ')}), ${translated} página(s) traducida(s)`);
  ok(`${markers} marcadores (${used.size} distintos), todos de la especificación y con su parámetro en src/params.js; ${links} enlaces internos, todos a páginas y apartados que existen`);
  const llms = fs.readFileSync(DOCS + 'llms.txt', 'utf8');
  assert.ok(llms.length > 1000 && !llms.includes('{{'), 'llms.txt es texto plano, sin marcadores (nadie los sustituiría)');
  assert.match(fs.readFileSync(DOCS + '../index.html', 'utf8'), /<link rel="alternate" type="text\/plain" href="\/llms\.txt"/);
  assert.equal(slug('¿Qué es? Año 2026 — ñu'), 'que-es-ano-2026-nu');
  ok('llms.txt sin marcadores y anunciado en la página');
}

console.log('\n▸ Vocabulario: «oferta» solo aparece como término de la norma');
{
  // Una cesión con restricción pendiente de aceptar se llamaba «oferta» en la web, y lo que Gobierno propone con un
  // botón, también. Chocaba con la «oferta pública» del Reglamento (UE) 2023/1114, que es otra cosa y de la que
  // hablan la página Legal y «El token y la ley». Decisión del autor: la palabra solo queda en esos dos sitios, con
  // el sentido de la norma. Esta prueba falla si vuelve a aparecer en cualquier otro texto.
  //
  // Una lista de términos por idioma: expresiones regulares (o textos literales, para las lenguas sin separación
  // de palabras). En español: «oferta(s)», «ofertar» y sus formas, «oferente», y «ofrecer… una cesión» (el verbo y, cerca, la cesión). El verbo
  // «ofrecer» en su uso corriente («el nodo no ofrece HTTPS») no está vetado.
  //
  // LOS OTROS 12 IDIOMAS ESTÁN PREPARADOS Y VACÍOS A PROPÓSITO: quien traduzca la pasada 7 pone aquí el término
  // equivalente de su idioma (el que use la versión oficial del Reglamento en esa lengua para «oferta pública» y
  // «oferente», y el que la web usaba para las cesiones pendientes), y la prueba empieza a vigilarlo. Mientras una
  // lista esté vacía, ese idioma no se comprueba, y la prueba lo dice.
  const VETADOS = {
    es: [/(?<!\p{L})ofert\p{L}*/giu, /(?<!\p{L})oferente\p{L}*/giu, /(?<!\p{L})ofre[cz]\p{L}*[^.\n|]{0,45}?cesi(?:ón|ones)/giu],
    ca: [/(?<!\p{L})ofert\p{L}*/giu, /(?<!\p{L})oferent\p{L}*/giu, /(?<!\p{L})ofer\p{L}*[^.\n|]{0,45}?cessi(?:ó|ons)/giu], gl: [/(?<!\p{L})ofert\p{L}*/giu, /(?<!\p{L})oferente\p{L}*/giu, /(?<!\p{L})ofr[eé][cz]\p{L}*[^.\n|]{0,45}?cesi(?:ón|óns)/giu], eu: [/(?<!\p{L})eskaintza\p{L}*/giu, /(?<!\p{L})lagapen\p{L}*[^.\n|]{0,45}?(?<!\p{L})eskain\p{L}*/giu], oc: [/(?<!\p{L})auf[èe]rt\p{L}*/giu, /(?<!\p{L})oferent\p{L}*/giu, /(?<!\p{L})aufr\p{L}*[^.\n|]{0,45}?cession\p{L}*/giu], en: [/(?<!\p{L})(?:an|the|this|your|pending|grant)\s+offer(?!\p{L})/giu, /(?<!\p{L})(?:the|your|pending|grant|no)\s+offers(?!\p{L})/giu, /(?<!\p{L})offers?\s+(?:sent|made|undone|declined|withdrawn|pending|for\s+\{)/giu, /(?<!\p{L})offer\p{L}*[^.\n|]{0,45}?(?<!\p{L})(?:grant|handover)s?(?!\p{L})/giu, /[“"*]offers?[”"*]/giu], fr: [/(?<!\p{L})offres?\s+(?:de\s+cession|en\s+attente|envoyées?|faites?|annulées?|refusées?|retirées?)/giu, /(?<!\p{L})(?:une|cette|ton|son|mon|aucune|chaque)\s+offre(?!\p{L})/giu, /(?<!\p{L})(?:retir|accept|refus|annul|envo)\p{L}*\s+(?:l[’']|les\s+)offres?(?!\p{L})/giu, /(?<!\p{L})(?:offr|offert)\p{L}*[^.\n|]{0,45}?(?<!\p{L})cessions?(?!\p{L})/giu, /«\s*offres?\s*»/giu, /\*\*offres?\*\*/gu], de:[/(?<!\p{L})Angebot\p{L}*/gu, /\p{L}+angebot\p{L}*/gu, /(?<!\p{L})(?:biete\p{L}*|bot|boten|anbiete\p{L}*|anböte\p{L}*|anbot\p{L}*|angeboten\p{L}*|anzubieten)(?!\p{L})[^.\n|]{0,45}?Abtretung/giu, /Abtretung\p{L}*[^.\n|]{0,45}?(?<!\p{L})(?:anbiete\p{L}*|anböte\p{L}*|anbot\p{L}*|angeboten\p{L}*|anzubieten)/giu], it: [/(?<!\p{L})offert[ae](?!\p{L})/giu, /(?<!\p{L})offerent\p{L}*/giu, /(?<!\p{L})off(?:r|ert)\p{L}*[^.\n|]{0,45}?cession[ei]/giu], pt: [/(?<!\p{L})ofert\p{L}*/giu, /(?<!\p{L})oferente\p{L}*/giu, /(?<!\p{L})oferec\p{L}*[^.\n|]{0,45}?ced[êe]ncia\p{L}*/giu], ru: [/(?<!\p{L})оферт\p{L}*/giu, /(?<!\p{L})оферент\p{L}*/giu, /(?<!\p{L})предл(?:ож|аг)\p{L}*[^.\n|]{0,45}?(?<!\p{L})передач\p{L}*/giu, /(?<!\p{L})передач\p{L}*[^.\n|]{0,45}?(?<!\p{L})предл(?:ож|аг)\p{L}*/giu, /(?<!\p{L})ожидающ\p{L}* предложени\p{L}*/giu, /(?<!\p{L})отоз\p{L}* (?:это )?предложени\p{L}*/giu], zh: ['要约', /(?:待处理的|撤回|授予|接受|拒绝)提议/gu, /提议(?:已发出|已撤销|方)/gu, /提出一[项笔]授予/gu], ja: ['オファー', '募集'],
  };
  // Dónde sí puede estar: las claves de la página Legal de la web y la página 15 de la documentación.
  const CLAVE_LEGAL = /^legal\./;
  const PAGINA_LEGAL = '15-el-token-y-la-ley.md';
  // Textos en ese idioma que no están en root/i18n ni en root/docs (rutas desde la raíz del repositorio).
  const ADEMAS = { es: ['README.es.md', 'bin/webchain.js'] };

  const raiz = fileURLToPath(new URL('..', import.meta.url));
  const hallazgos = (texto, terminos) => terminos.flatMap((term) => (typeof term === 'string' ? (texto.includes(term) ? [term] : []) : [...texto.matchAll(term)].map((m) => m[0])));
  assert.deepEqual(Object.keys(VETADOS).sort(), Object.keys(LANGS).sort(), 'la lista de términos vetados tiene una entrada (aunque sea vacía) por cada idioma de la web');
  // La propia lista tiene que morder: lo que se quitó se detecta, y el uso corriente del verbo no.
  for (const malo of ['Ofertas pendientes', 'Retirar la oferta', 'la web lo llama «oferta»', 'quien lo oferta', 'se ofertase', 'como oferente', 'Ofrecer, aceptar, rechazar o anular una cesión', 'te ofrece una cesión', 'ofrecer o aceptar una cesión']) assert.ok(hallazgos(malo, VETADOS.es).length, `la lista española no detecta «${malo}»`);
  for (const bueno of ['el nodo no lo ofrece para dominios', 'Se ofrece tal cual, sin garantías', 'Si alguien te ofrece comprarlos', 'Cesiones pendientes', 'profertas']) assert.deepEqual(hallazgos(bueno, VETADOS.es), [], `la lista española veta de más: «${bueno}»`);

  const vigilados = [], vacios = [];
  let textos = 0;
  for (const lang of Object.keys(VETADOS).sort()) {
    const terminos = VETADOS[lang];
    if (!terminos.length) { vacios.push(lang); continue; }
    vigilados.push(lang);
    const fuera = [];
    const mira = (donde, texto) => { textos += 1; for (const h of hallazgos(texto, terminos)) fuera.push(`${donde}: «${h}»`); };
    const dicc = (await import(`../root/i18n/${lang}.js`)).default;
    for (const [clave, texto] of Object.entries(dicc)) if (!CLAVE_LEGAL.test(clave)) mira(`root/i18n/${lang}.js ${clave}`, texto);
    const dir = `${DOCS}${lang}/`;
    for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter((x) => x.endsWith('.md') && x !== PAGINA_LEGAL).sort() : []) {
      fs.readFileSync(dir + f, 'utf8').split('\n').forEach((linea, i) => mira(`root/docs/${lang}/${f}:${i + 1}`, linea));
    }
    for (const f of ADEMAS[lang] ?? []) fs.readFileSync(raiz + f, 'utf8').split('\n').forEach((linea, i) => mira(`${f}:${i + 1}`, linea));
    assert.deepEqual(fuera, [], `${lang}: el término solo puede aparecer en la página Legal (claves legal.*) y en ${PAGINA_LEGAL}`);
  }
  assert.ok(vigilados.includes('es'), 'el español se vigila siempre');
  ok(`«oferta» y sus formas no aparecen fuera de la página Legal y de «El token y la ley» (${vigilados.join(', ')}: ${textos} textos y líneas)`);
  if (vacios.length) console.log(`  · sin lista de términos todavía (no se comprueban): ${vacios.join(', ')}`);
}
console.log('');

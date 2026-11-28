// Markdown de la documentación → HTML seguro, y los marcadores {{…}} que llevan los valores vigentes de la red.
// Sin dependencias y sin tocar el navegador: funciona igual en Node (pruebas) y en la web.
//
// El texto viaja en el zip de la red y lo sirve cada nodo: aquí se trata como DATO. Por eso:
//   · no hay HTML incrustado: todo lo que no sea una marca de Markdown reconocida sale escapado, como texto;
//   · un enlace solo es enlace si va a https://, http://, mailto: o a otra página de la documentación (x.md);
//     cualquier otro destino (javascript:, data:, rutas sueltas) se queda como texto;
//   · el valor de un marcador se inserta ya como texto: no se vuelve a leer como Markdown ni como HTML;
//   · dentro del código (`…` y bloques ```) nada se interpreta, tampoco los marcadores.
// Subconjunto: títulos #…######, párrafos, **negrita**, *cursiva*, `código`, listas (- y 1.), citas (>), tablas,
// bloques ```, líneas --- y enlaces [texto](destino).

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ── Marcadores ──────────────────────────────────────────────────────────────
// Especificación: docs/documentacion/FUENTES.md, «Tabla exacta de marcadores».
// Límites de cómputo propios de las operaciones del root que la documentación cita (K.ROOT_GAS y K.ROOT_GAS_V3 de
// src/params.js). La web no puede importar el núcleo; test/docs.js comprueba que estas cifras son las del núcleo.
export const ROOT_GAS = { transfer: 25_000, stake: 50_000, vote: 150_000 };
export const MARKER = /\{\{([^{}]*)\}\}/g;

/**
 * Valor de un marcador (lo que va entre {{ y }}) como texto, o null si no se puede dar: marcador desconocido,
 * parámetro que no existe o dato que falta.
 * estado: { params, token: { name, symbol }, maxFee, fees, site, fmt: { num, dec, money } }. Los formatos los pone
 * quien llama (la web pasa los suyos: así un importe se ve igual que en el resto de páginas y en el idioma del usuario).
 *
 * `fees` es lo que publica el nodo (`kernel.fees()`): la comisión máxima de cada operación y el precio por KB de
 * operación (0 mientras la red no cobre el tamaño: versión 5 del protocolo, docs/adr/0050). Las comisiones que
 * enseñan `fee` y `maxfee` son las de una operación de menos de 1 KB, que es lo que ocupa una operación corriente:
 * llevan sumado ese KB. Sin `fees` (un nodo con software anterior) se calculan como antes, sin tamaño.
 */
export function markerValue(body, estado) {
  const m = /^([a-z]+):([A-Za-z0-9]+)$/.exec(String(body).trim());
  const f = estado?.fmt;
  if (!m || !f) return null;
  const [, kind, arg] = m;
  const p = estado.params ?? {};
  const param = (k) => (Object.hasOwn(p, k) && Number.isSafeInteger(p[k]) && p[k] >= 0 ? p[k] : null);
  const text = (v) => (typeof v === 'string' && v ? v : null);
  const money = (units) => (units == null || !Number.isSafeInteger(units) || !text(estado.token?.symbol) ? null : text(f.money(units)));
  const fees = estado.fees && typeof estado.fees === 'object' ? estado.fees : null;
  const kb = fees && Number.isSafeInteger(fees.perKb) && fees.perKb >= 0 ? fees.perKb : 0; // lo que paga 1 KB de operación
  const fee = (gas) => { const base = param('baseFee'), price = param('gasPrice'); return base == null || price == null || gas == null ? null : money(base + gas * price + kb); };
  switch (kind) {
    case 'site': return arg === 'url' ? text(estado.site) : null;
    case 'token': return arg === 'name' || arg === 'symbol' ? text(estado.token?.[arg]) : null;
    case 'param': { const v = param(arg); return v == null ? null : text(f.num(v)); }
    case 'pct': { const v = param(arg); return v == null ? null : text(f.dec(v / 100)); } // puntos básicos → tanto por ciento
    case 'tokens': return money(param(arg));
    case 'fee': return /^[0-9]{1,7}$/.test(arg) ? fee(Number(arg)) : null;
    case 'maxfee': {
      // Lo que dice el nodo, operación por operación (también durante una migración, cuando el núcleo aplica otros
      // límites); si no lo dice, se calcula con los límites copiados arriba.
      const told = !fees ? null : arg === 'app' ? fees.app : arg === 'transfer' ? fees.root : Object.hasOwn(ROOT_GAS, arg) && fees.methods && Object.hasOwn(fees.methods, arg) ? fees.methods[arg] : null;
      if (Number.isSafeInteger(told) && told >= 0) return money(told + kb);
      if (arg === 'app') return Number.isSafeInteger(estado.maxFee) ? money(estado.maxFee + kb) : fee(param('gasLimit'));
      const limit = param('gasLimit');
      return Object.hasOwn(ROOT_GAS, arg) && limit != null ? fee(Math.max(limit, ROOT_GAS.transfer, ROOT_GAS[arg])) : null;
    }
    default: return null;
  }
}

/** Sustituye los marcadores de un texto. Función pura: devuelve TEXTO (quien lo pinte lo escapa como cualquier otro). */
export function resolveMarkers(texto, estado) {
  return String(texto).replace(MARKER, (_, body) => markerValue(body, estado) ?? estado?.missing ?? '[valor no disponible]');
}

// ── Enlaces ─────────────────────────────────────────────────────────────────
const LOCAL = { '../llms.txt': '/llms.txt' }; // ficheros de la documentación que no son páginas
export const slug = (text) => String(text).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');

/** Destino de un enlace de Markdown → { href, external } si es de los permitidos; null si no (se pinta como texto). */
export function safeLink(dest, page = '') {
  const d = String(dest);
  if (!d || /[\s\u0000-\u001f\u007f<>"'`\\]/.test(d)) return null;
  if (/^(https?:\/\/|mailto:)/i.test(d)) {
    let u;
    try { u = new URL(d); } catch { return null; }
    if (!['https:', 'http:', 'mailto:'].includes(u.protocol) || u.username || u.password) return null;
    return { href: u.href, external: true };
  }
  if (Object.hasOwn(LOCAL, d)) return { href: LOCAL[d], external: true };
  const m = /^([a-z0-9][a-z0-9-]*)\.md(?:#([^#/?]+))?$/.exec(d) ?? (page ? /^()#([^#/?]+)$/.exec(d) : null);
  if (!m) return null;
  return { href: `#/docs/${m[1] || page}${m[2] ? '/' + encodeURIComponent(m[2]) : ''}`, external: false, page: m[1] || page, anchor: m[2] ?? '' };
}

// ── Texto en línea ──────────────────────────────────────────────────────────
const PUNCT = /[!-/:-@[-`{-~]/;
/** Fin de un tramo de código que empieza en i (una o más `), o -1 si no se cierra. Devuelve [inicio del contenido, fin del contenido, siguiente]. */
function codeSpan(src, i) {
  let n = 0;
  while (src[i + n] === '`') n += 1;
  let j = i + n;
  while (j < src.length) {
    if (src[j] !== '`') { j += 1; continue; }
    let k = 0;
    while (src[j + k] === '`') k += 1;
    if (k === n) return [i + n, j, j + k];
    j += k;
  }
  return null;
}
/** Posición del cierre (`**` o `*`) a partir de `from`, saltando código, marcadores y escapes; -1 si no hay. */
function closing(src, from, strong) {
  let j = from;
  while (j < src.length) {
    const c = src[j];
    if (c === '\\') { j += 2; continue; }
    if (c === '`') { const s = codeSpan(src, j); j = s ? s[2] : j + 1; continue; }
    if (c === '{' && src[j + 1] === '{') { const e = src.indexOf('}}', j + 2); j = e === -1 ? j + 2 : e + 2; continue; }
    if (c === '*') {
      const two = src[j + 1] === '*';
      if (strong && two && j > from && !/\s/.test(src[j - 1])) return j;
      if (!strong && !two && j > from && !/\s/.test(src[j - 1])) return j;
      if (!strong && two) { const e = closing(src, j + 2, true); j = e === -1 ? j + 2 : e + 2; continue; } // negrita dentro de cursiva
      j += two ? 2 : 1; continue;
    }
    j += 1;
  }
  return -1;
}
/** [texto](destino) que empieza en i → { label, dest, end } o null. */
function linkAt(src, i) {
  let depth = 0, j = i;
  for (; j < src.length; j += 1) {
    const c = src[j];
    if (c === '\\') { j += 1; continue; }
    if (c === '`') { const s = codeSpan(src, j); if (s) j = s[2] - 1; continue; }
    if (c === '[') depth += 1;
    else if (c === ']') { depth -= 1; if (depth === 0) break; }
  }
  if (j >= src.length || src[j + 1] !== '(') return null;
  let k = j + 2, par = 0;
  for (; k < src.length; k += 1) {
    const c = src[k];
    if (/\s/.test(c)) return null;
    if (c === '(') par += 1;
    else if (c === ')') { if (par === 0) break; par -= 1; }
  }
  if (k >= src.length) return null;
  return { label: src.slice(i + 1, j), dest: src.slice(j + 2, k), end: k + 1 };
}

/** Texto en línea → lista de nodos: text, code, strong, em, link, marker. */
function inline(src, ctx, depth = 0, inLink = false) {
  if (depth > 6) return [{ t: 'text', v: src }];
  const out = [];
  let buf = '';
  const flush = () => { if (buf) { out.push({ t: 'text', v: buf }); buf = ''; } };
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === '\\' && i + 1 < src.length && PUNCT.test(src[i + 1])) { buf += src[i + 1]; i += 2; continue; }
    if (c === '`') {
      const s = codeSpan(src, i);
      if (s) { flush(); let v = src.slice(s[0], s[1]); if (/^ .* $/.test(v) && v.trim()) v = v.slice(1, -1); out.push({ t: 'code', v }); i = s[2]; continue; }
      while (src[i] === '`') { buf += '`'; i += 1; }
      continue;
    }
    if (c === '{' && src[i + 1] === '{') {
      const e = src.indexOf('}}', i + 2);
      if (e !== -1 && !src.slice(i + 2, e).includes('{')) { flush(); out.push({ t: 'marker', v: src.slice(i + 2, e) }); i = e + 2; continue; }
    }
    if (c === '[' && !inLink) {
      const l = linkAt(src, i);
      const to = l && safeLink(l.dest, ctx.page);
      if (to) { flush(); out.push({ t: 'link', to, c: inline(l.label, ctx, depth + 1, true) }); i = l.end; continue; }
    }
    if (c === '*') {
      const strong = src[i + 1] === '*';
      const from = i + (strong ? 2 : 1);
      if (from < src.length && !/\s/.test(src[from])) {
        const e = closing(src, from, strong);
        if (e !== -1) { flush(); out.push({ t: strong ? 'strong' : 'em', c: inline(src.slice(from, e), ctx, depth + 1, inLink) }); i = e + (strong ? 2 : 1); continue; }
      }
      buf += strong ? '**' : '*'; i = from; continue;
    }
    buf += c; i += 1;
  }
  flush();
  return out;
}
const marker = (body, ctx) => {
  const v = markerValue(body, ctx.estado);
  if (v == null) ctx.missing.push(body);
  return v;
};
function inlineHtml(nodes, ctx) {
  return nodes.map((n) => {
    switch (n.t) {
      case 'code': return `<code>${esc(n.v)}</code>`;
      case 'strong': return `<strong>${inlineHtml(n.c, ctx)}</strong>`;
      case 'em': return `<em>${inlineHtml(n.c, ctx)}</em>`;
      case 'link': {
        const label = inlineHtml(n.c, ctx);
        return `<a href="${esc(n.to.href)}"${n.to.external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${label.trim() ? label : esc(n.to.href)}</a>`;
      }
      case 'marker': { const v = marker(n.v, ctx); return v == null ? `<span class="md-missing">${esc(ctx.missingText)}</span>` : esc(v); }
      default: return esc(n.v);
    }
  }).join('');
}
/** El mismo texto sin marcas (para índices y anclas). Con `values`, los marcadores llevan su valor; sin él, se omiten. */
const inlineText = (nodes, ctx, values = true) => nodes.map((n) => (n.c ? inlineText(n.c, ctx, values) : n.t === 'marker' ? (values ? markerValue(n.v, ctx.estado) ?? ctx.missingText : '') : n.v)).join('');

// ── Bloques ─────────────────────────────────────────────────────────────────
const FENCE = /^(`{3,})\s*([A-Za-z0-9_+-]*)\s*$/;
const HEAD = /^(#{1,6})\s+(.+?)\s*$/;
const RULE = /^(-{3,}|\*{3,}|_{3,})\s*$/;
const ITEM = /^([-*+]|\d{1,9}[.)])\s+(.*)$/;
const SEP = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;
const isRow = (l) => /^\s*\|/.test(l);
/** Celdas de una fila de tabla. Una | dentro de `código` o escrita \| no separa. */
function cells(line) {
  const out = [];
  let cur = '', i = 0;
  const s = line.trim();
  while (i < s.length) {
    const c = s[i];
    if (c === '\\' && s[i + 1] === '|') { cur += '|'; i += 2; continue; }
    if (c === '`') { const sp = codeSpan(s, i); if (sp) { cur += s.slice(i, sp[2]); i = sp[2]; continue; } }
    if (c === '|') { out.push(cur.trim()); cur = ''; i += 1; continue; }
    cur += c; i += 1;
  }
  out.push(cur.trim());
  if (s.startsWith('|')) out.shift();
  if (s.endsWith('|') && !s.endsWith('\\|')) out.pop();
  return out;
}
const tableAt = (lines, i) => isRow(lines[i]) && i + 1 < lines.length && lines[i + 1].includes('-') && lines[i + 1].includes('|') && SEP.test(lines[i + 1]) && cells(lines[i]).length === cells(lines[i + 1]).length;
const startsBlock = (lines, i) => FENCE.test(lines[i]) || HEAD.test(lines[i]) || RULE.test(lines[i]) || /^>/.test(lines[i]) || ITEM.test(lines[i]) || tableAt(lines, i);

function blocks(lines, depth = 0) {
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i += 1; continue; }
    let m;
    if (depth > 8) { out.push({ t: 'p', text: lines.slice(i).join(' ') }); break; } // anidamiento absurdo: como texto
    if ((m = FENCE.exec(line))) {
      const body = [];
      const close = new RegExp('^`{' + m[1].length + ',}\\s*$');
      i += 1;
      while (i < lines.length && !close.test(lines[i])) { body.push(lines[i]); i += 1; }
      i += 1; // un bloque sin cerrar llega hasta el final: sigue siendo código
      out.push({ t: 'code', lang: m[2], text: body.join('\n') });
      continue;
    }
    if ((m = HEAD.exec(line))) { out.push({ t: 'h', level: m[1].length, text: m[2] }); i += 1; continue; }
    if (RULE.test(line)) { out.push({ t: 'hr' }); i += 1; continue; }
    if (/^>/.test(line)) {
      const body = [];
      while (i < lines.length && /^>/.test(lines[i])) { body.push(lines[i].replace(/^> ?/, '')); i += 1; }
      out.push({ t: 'quote', c: blocks(body, depth + 1) });
      continue;
    }
    if (tableAt(lines, i)) {
      const head = cells(line);
      const align = cells(lines[i + 1]).map((c) => (/^:-+:$/.test(c) ? 'center' : /-+:$/.test(c) ? 'right' : ''));
      const rows = [];
      i += 2;
      while (i < lines.length && isRow(lines[i])) {
        const r = cells(lines[i]).slice(0, head.length); // celdas de más se descartan; las que faltan quedan vacías
        while (r.length < head.length) r.push('');
        rows.push(r); i += 1;
      }
      out.push({ t: 'table', head, align, rows });
      continue;
    }
    if ((m = ITEM.exec(line))) {
      const ordered = /\d/.test(m[1]);
      const items = [];
      while (i < lines.length) {
        const it = ITEM.exec(lines[i]);
        if (!it || /\d/.test(it[1]) !== ordered) break;
        const dedent = new RegExp('^ {0,' + Math.min(4, it[1].length + 1) + '}');
        const body = [it[2]];
        i += 1;
        while (i < lines.length) {
          const l = lines[i];
          if (!l.trim()) { // una línea en blanco solo continúa el elemento si lo que sigue va sangrado
            let j = i;
            while (j < lines.length && !lines[j].trim()) j += 1;
            if (j < lines.length && /^( {2,}|\t)\S/.test(lines[j])) { body.push(''); i = j; continue; }
            break;
          }
          if (/^( {2,}|\t)/.test(l)) { body.push(l.replace(/^\t/, '    ').replace(dedent, '')); i += 1; continue; }
          if (startsBlock(lines, i)) break;
          body.push(l); i += 1;
        }
        items.push(blocks(body, depth + 1));
        let j = i;
        while (j < lines.length && !lines[j].trim()) j += 1;
        const next = j < lines.length ? ITEM.exec(lines[j]) : null;
        if (next && /\d/.test(next[1]) === ordered) i = j; else break;
      }
      out.push({ t: 'list', ordered, start: ordered ? Number.parseInt(m[1], 10) : 1, items });
      continue;
    }
    const par = [line.trim()];
    i += 1;
    while (i < lines.length && lines[i].trim() && !startsBlock(lines, i)) { par.push(lines[i].trim()); i += 1; }
    out.push({ t: 'p', text: par.join('\n') });
  }
  return out;
}

function blocksHtml(list, ctx) {
  const inl = (s) => inlineHtml(inline(s, ctx), ctx);
  return list.map((b) => {
    switch (b.t) {
      case 'h': {
        const nodes = inline(b.text, ctx);
        const text = inlineText(nodes, ctx).trim();
        const base = slug(inlineText(nodes, ctx, false)) || 'apartado'; // el ancla no depende de los valores de la red
        const n = (ctx.ids.get(base) ?? 0) + 1;
        ctx.ids.set(base, n);
        const id = n > 1 ? `${base}-${n}` : base;
        if (b.level === 1 && ctx.title == null) ctx.title = text;
        if (b.level > 1) ctx.heads.push({ id, text, level: b.level });
        // El id lleva prefijo: un título no puede hacerse pasar por un elemento de la página (#view, #nav…).
        return `<h${b.level}${b.level > 1 ? ` id="${esc(ctx.idPrefix + id)}"${id === ctx.anchor ? ' data-land' : ''}` : ''}>${inlineHtml(nodes, ctx)}</h${b.level}>`;
      }
      case 'p': return `<p>${inl(b.text)}</p>`;
      case 'hr': return '<hr>';
      case 'quote': return `<blockquote>${blocksHtml(b.c, ctx)}</blockquote>`;
      case 'code': return `<div class="codebox"><div class="cbhead"><span>${esc(b.lang)}</span><button type="button" class="ghost small" data-act="copy" data-value="${esc(b.text)}">${esc(ctx.copyText)}</button></div><pre class="code"><code>${esc(b.text)}</code></pre></div>`;
      case 'list': {
        const tag = b.ordered ? 'ol' : 'ul';
        const items = b.items.map((it) => `<li>${it.length === 1 && it[0].t === 'p' ? inl(it[0].text) : blocksHtml(it, ctx)}</li>`).join('');
        return `<${tag}${b.ordered && b.start !== 1 && Number.isSafeInteger(b.start) ? ` start="${b.start}"` : ''}>${items}</${tag}>`;
      }
      case 'table': {
        const at = (i) => (b.align[i] ? ` class="${b.align[i]}"` : '');
        return `<div class="tablewrap" tabindex="0"><table><thead><tr>${b.head.map((c, i) => `<th scope="col"${at(i)}>${inl(c)}</th>`).join('')}</tr></thead>`
          + `<tbody>${b.rows.map((r) => `<tr>${r.map((c, i) => `<td${at(i)}>${inl(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      }
      default: return '';
    }
  }).join('\n');
}

/**
 * Markdown → { html, title, heads, missing }.
 *   html     HTML ya escapado, listo para insertar.
 *   title    el texto del primer título de nivel 1.
 *   heads    [{ id, text, level }] de los títulos de nivel 2 en adelante (para «En esta página»).
 *   missing  marcadores que no se pudieron resolver (se ven en la página como `missingText`).
 * opts: { estado, page, anchor, idPrefix, copyText, missingText }
 */
export function render(src, opts = {}) {
  const ctx = {
    estado: opts.estado ?? null, page: opts.page ?? '', anchor: opts.anchor ?? null, idPrefix: opts.idPrefix ?? 'doc-',
    copyText: opts.copyText ?? 'Copiar', missingText: opts.missingText ?? opts.estado?.missing ?? '[valor no disponible]',
    ids: new Map(), heads: [], missing: [], title: null,
  };
  const lines = String(src).replace(/\r\n?/g, '\n').replace(/\u0000/g, '').split('\n');
  const html = blocksHtml(blocks(lines), ctx);
  return { html, title: ctx.title, heads: ctx.heads, missing: ctx.missing };
}

/** Lo que una página usa, para las pruebas: marcadores (fuera del código), enlaces a otras páginas y anclas propias. */
export function outline(src, page = '') {
  const found = { markers: [], links: [], rejected: [], anchors: [], title: null, codeMarkers: [] };
  const ctx = { page };
  const walkInline = (nodes) => {
    for (const n of nodes) {
      if (n.t === 'marker') found.markers.push(n.v);
      if (n.t === 'code' && n.v.includes('{{')) found.codeMarkers.push(n.v);
      if (n.t === 'link' && !n.to.external) found.links.push({ page: n.to.page, anchor: n.to.anchor });
      if (n.c) walkInline(n.c);
    }
  };
  const ids = new Map();
  const walk = (list) => {
    for (const b of list) {
      if (b.t === 'h') {
        const nodes = inline(b.text, ctx);
        walkInline(nodes);
        const text = nodes.map(function plain(n) { return n.c ? n.c.map(plain).join('') : n.t === 'marker' ? '' : n.v; }).join('');
        if (b.level === 1 && found.title == null) found.title = text.trim();
        const base = slug(text) || 'apartado';
        const n = (ids.get(base) ?? 0) + 1;
        ids.set(base, n);
        if (b.level > 1) found.anchors.push(n > 1 ? `${base}-${n}` : base);
      } else if (b.t === 'p') walkInline(inline(b.text, ctx));
      else if (b.t === 'quote') walk(b.c);
      else if (b.t === 'list') b.items.forEach(walk);
      else if (b.t === 'table') [b.head, ...b.rows].flat().forEach((c) => walkInline(inline(c, ctx)));
      else if (b.t === 'code' && b.text.includes('{{')) found.codeMarkers.push(b.text);
    }
  };
  const lines = String(src).replace(/\r\n?/g, '\n').split('\n');
  walk(blocks(lines));
  // Enlaces escritos como tales que NO se aceptan (se pintan como texto): una página real no debe tener ninguno.
  for (const m of String(src).matchAll(/\]\(([^)\s]*)\)/g)) if (!safeLink(m[1], page)) found.rejected.push(m[1]);
  return found;
}

// Documentación: portada por públicos y páginas escritas en Markdown (root/docs/<idioma>/<página>.md).
// El orden y los títulos salen de root/docs/index.json; el texto se convierte con md.js, que lo trata como dato.
import { t, getLang } from './i18n.js';
import { html, raw, icon } from './ui.js';
import { st, num, dec, money, notFound } from './state.js';
import { render } from './md.js';

// Lo ya descargado se reutiliza mientras la web de la red no cambie de versión (su huella va en el estado).
const cache = new Map();
let cachedFor = null;
async function load(path) {
  const code = st.S.root.codeHash;
  if (cachedFor !== code) { cache.clear(); cachedFor = code; }
  if (!cache.has(path)) {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`${path}: ${res.status}`);
    cache.set(path, await res.text());
  }
  return cache.get(path);
}
/** El índice, con solo lo que tiene la forma esperada: partes con sus páginas { file, title: { idioma: texto } }. */
async function index() {
  const data = JSON.parse(await load('/docs/index.json'));
  return (Array.isArray(data.parts) ? data.parts : []).filter((p) => /^[a-z]+$/.test(p?.id ?? '') && Array.isArray(p.pages)).map((p) => ({
    id: p.id,
    pages: p.pages.filter((x) => /^[a-z0-9][a-z0-9-]*$/.test(x?.file ?? '') && typeof x.title?.es === 'string'),
  }));
}
const titleOf = (p) => (typeof p.title[getLang()] === 'string' ? p.title[getLang()] : p.title.es);
// En la navegación, «El token y la ley: por qué…» se queda en «El token y la ley».
const brief = (title) => title.split(/[:：]\s/)[0];
const OLD = [['help/faq', 'help.title', 'help'], ['principles', 'prin.title', 'shield'], ['tech', 'tech.title', 'gear'], ['dev', 'dev.title', 'grid'], ['about', 'about.title', 'users']];

function cover(parts) {
  return html`<div class="dochome">
    <h1>${t('docs.title')}</h1><p class="lead">${t('docs.lead')}</p>
    <div class="docparts">${parts.map((part) => html`<section class="card docpart" id="part-${part.id}">
      <h2>${t(`docs.part.${part.id}.t`)}</h2><p>${t(`docs.part.${part.id}.d`)}</p>
      <ol class="doclist">${part.pages.map((p) => html`<li><a href="#/docs/${p.file}">${titleOf(p)}</a></li>`)}</ol>
      ${part.id === 'dev' ? html`<p class="llms">${icon('file')}<span><a href="/llms.txt" target="_blank" rel="noopener">${t('docs.llms.t')}</a> ${t('docs.llms.d')}</span></p>` : ''}
    </section>`)}</div>
    <h2>${t('docs.more.t')}</h2>
    <div class="options">
      <a class="option" href="#/legal">${icon('shield')}<b>${t('legal.title')}</b><small>${t('docs.more.legal')}</small></a>
      <a class="option" href="#/api">${icon('search')}<b>${t('api.title')}</b><small>${t('docs.more.api')}</small></a>
    </div>
    <h2 id="docs-old">${t('docs.old.t')}</h2><p class="hint">${t('docs.old.d')}</p>
    <div class="options">${OLD.map(([to, key, ic]) => html`<a class="option" href="#/${to}">${icon(ic)}<b>${t(key)}</b></a>`)}</div>
  </div>`;
}

export const views = {
  async docs(file, anchor) {
    const parts = await index();
    if (!file) return cover(parts);
    const all = parts.flatMap((p) => p.pages);
    const at = all.findIndex((p) => p.file === file);
    if (at < 0) return notFound();
    const page = all[at];
    // Si la página no está en el idioma del usuario, se enseña la española y se avisa.
    const lang = typeof page.title[getLang()] === 'string' ? getLang() : 'es';
    const estado = { params: st.S.params, token: st.S.token, maxFee: st.S.maxFee, site: location.origin, fmt: { num, dec, money } };
    const doc = render(await load(`/docs/${lang}/${file}.md`), { estado, page: file, anchor: anchor ?? null, copyText: t('common.copy'), missingText: t('docs.missing') });
    const toc = doc.heads.filter((h) => h.level === 2);
    const prev = all[at - 1], next = all[at + 1];
    return html`<div class="docs">
      <nav class="docside" aria-label="${t('docs.nav')}">
        <button type="button" class="docfold" data-toggle="doctree" aria-expanded="false" aria-controls="doctree">${icon('grid')} ${t('docs.nav')}</button>
        <div class="doctree" id="doctree">
          <a class="top" href="#/docs">${t('docs.title')}</a>
          ${parts.map((part) => html`<p class="part">${t(`docs.part.${part.id}.t`)}</p>
            <ul>${part.pages.map((p) => html`<li><a href="#/docs/${p.file}" ${p === page ? raw('class="on" aria-current="page"') : ''}>${brief(titleOf(p))}</a></li>`)}</ul>`)}
        </div>
      </nav>
      ${toc.length > 1 ? html`<nav class="doctoc" aria-label="${t('docs.toc')}">
        <button type="button" class="docfold" data-toggle="doctoc" aria-expanded="false" aria-controls="doctoc">${icon('file')} ${t('docs.toc')}</button>
        <div class="doctree" id="doctoc"><p class="part">${t('docs.toc')}</p>
          <ul>${toc.map((h) => html`<li><a href="#/docs/${file}/${encodeURIComponent(h.id)}" data-scroll="doc-${h.id}">${h.text}</a></li>`)}</ul></div>
      </nav>` : ''}
      <article class="prose" lang="${lang}" data-page="${file}">
        ${lang !== getLang() ? html`<p class="docnote" role="note" lang="${getLang()}">${icon('globe')}<span>${t('docs.untranslated')}</span></p>` : ''}
        ${raw(doc.html)}
        <nav class="docpager" aria-label="${t('docs.prev')} / ${t('docs.next')}">
          ${prev ? html`<a class="prev" rel="prev" href="#/docs/${prev.file}"><small>${t('docs.prev')}</small><b>${brief(titleOf(prev))}</b></a>` : html`<span></span>`}
          ${next ? html`<a class="next" rel="next" href="#/docs/${next.file}"><small>${t('docs.next')}</small><b>${brief(titleOf(next))}</b></a>` : html`<span></span>`}
        </nav>
      </article>
    </div>`;
  },
};

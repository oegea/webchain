// Buscador de toda la red: apps, nombres, dominios, datos, wallets, operaciones y bloques.
// Cada resultado lleva a su ficha y, cuando procede, permite pedir su retirada.
import { t } from './i18n.js';
import { html, raw, icon, avatar } from './ui.js';
import { node, st, RE, num, short, day, th, appIcon, manifests, directory, labelOf } from './state.js';

const reportBtn = (kind, id) => html`<button type="button" class="ghost small" data-act="report" data-kind="${kind}" data-id="${id}" title="${t('mod.report.title')}">${icon('shield')} <span>${t('find.report')}</span></button>`;
const row = ({ kind, id, ic, title, sub, text, href, open, tags = [], report = true }) => html`<div class="res" data-kind="${kind}" data-name="${`${title} ${text ?? ''} ${id}`.toLowerCase()}">
  <a class="main" href="${href}">${ic}<span class="what"><b>${title}</b><small>${sub}</small></span></a>
  <span class="tags"><span class="tag">${t('mod.kind.' + (kind === 'store' ? 'record' : kind === 'app' ? 'service' : kind))}</span>${tags}</span>
  <span class="acts">${open ? html`<a class="btn small" href="${open}" ${open.startsWith('http') ? raw('target="_blank" rel="noopener"') : ''}>${t('common.open')}</a>` : ''}<a class="btn small" href="${href}">${t('find.record')}</a>${report ? reportBtn(kind === 'app' ? 'service' : kind, id) : ''}</span>
</div>`;
const name = (a) => labelOf(a) ?? short(a); // quién, como texto: la fila entera ya es un enlace
const bubble = (glyph) => html`<span class="ic">${icon(glyph)}</span>`;

export const views = {
  async find(q = '') {
    q = q.trim();
    const low = q.toLowerCase();
    const [apps, doms, gone] = await Promise.all([directory(true), node.list('dom:', 'root', 1000), node.api('hidden').catch(() => ({ voted: [], local: [] }))]);
    const hidden = new Set([...gone.voted.map((h) => h.ref), ...gone.local]);
    const goneTag = (ref) => (hidden.has(ref) ? [html`<span class="tag burn">${t('mod.gone.record')}</span>`] : []);

    // Coincidencias exactas: lo que se ha pegado es una dirección, una operación, un bloque o un identificador.
    const exact = [];
    if (RE.wallet.test(q)) exact.push(html`<div class="res" data-kind="wallet" data-name="${q}"><a class="main" href="#/address/${q}">${avatar(q)}<span class="what"><b>${labelOf(q) ?? short(q)}</b><small class="mono">${q}</small></span></a><span class="tags"><span class="tag">${t('find.kind.wallet')}</span></span><span class="acts"><a class="btn small" href="#/address/${q}">${t('find.record')}</a></span></div>`);
    if (RE.hash.test(q)) {
      const e = await node.api('tx/' + q).catch(() => null);
      if (e && !e.pending) exact.push(row({ kind: 'tx', id: q, ic: bubble('file'), title: t('find.tx', { method: e.tx.method }), sub: t('find.tx.sub', { who: name(e.tx.from), n: num(e.height) }), href: '#/tx/' + q, tags: goneTag('tx:' + q), report: !hidden.has('tx:' + q) }));
    }
    if (/^#?\d+$/.test(q) && Number(q.replace('#', '')) <= st.S.height) { const n = q.replace('#', ''); exact.push(html`<div class="res" data-kind="block" data-name="${n}"><a class="main" href="#/block/${n}">${bubble('grid')}<span class="what"><b>${t('feed.block', { n: num(Number(n)) })}</b><small>${t('find.block.sub')}</small></span></a><span class="tags"><span class="tag">${t('find.kind.block')}</span></span><span class="acts"><a class="btn small" href="#/block/${n}">${t('find.record')}</a></span></div>`); }

    const now = Date.now();
    const rows = [
      ...apps.map((a) => ({ time: a.updated ?? a.created ?? 0, el: row({ kind: 'app', id: a.id, ic: appIcon(a.id, 'lg'), title: a.title ?? a.label, text: `${a.names.join(' ')} ${a.description ?? ''} ${a.owner} ${a.stores.join(' ')}`,
        sub: html`${a.names.length ? `${location.host}/${a.names[0]} · ` : ''}${t('apps.version', { n: a.version })} · ${t('find.by', { who: name(a.owner) })}`, href: '#/app/' + a.id, open: a.hidden ? null : a.path, tags: goneTag('service:' + a.id), report: !a.hidden }) })),
      ...apps.flatMap((a) => (a.hidden ? [] : a.stores.map((d) => ({ time: 0, el: row({ kind: 'store', id: d, ic: bubble('eye'), title: t('find.store', { app: a.title ?? a.label }), text: a.names.join(' '), sub: html`<span class="mono">${d}</span>`, href: '#/store/' + d, report: false }) })))),
      ...apps.names.map((n) => ({ time: 0, el: row({ kind: 'name', id: n.name, ic: bubble('tag'), title: n.name, text: n.owner + ' ' + (n.target ?? ''),
        sub: html`${n.target ? t('find.points', { app: manifests.get(n.target)?.title ?? short(n.target) }) : t('names.unpointed')} · ${t('names.until', { date: day(n.expires) })} · ${t('find.by', { who: name(n.owner) })}`, href: n.target ? '#/app/' + n.target : '#/address/' + n.owner, open: n.target ? `/${n.name}/` : null }) })),
      ...doms.filter((d) => d.value.expires > now || d.value.auto).map((d) => { const i = d.key.lastIndexOf(':'); const host = d.key.slice(4, i); const owner = d.key.slice(i + 1); return { time: 0, el: row({ kind: 'domain', id: host, ic: bubble('globe'), title: host, text: owner + ' ' + (d.value.target ?? ''),
        sub: html`${d.value.target ? t('find.points', { app: manifests.get(d.value.target)?.title ?? short(d.value.target) }) : t('names.unpointed')} · ${t('names.until', { date: day(d.value.expires) })} · ${t('find.by', { who: name(owner) })}`, href: d.value.target ? '#/app/' + d.value.target : '#/address/' + owner, open: `http://${host}/`, tags: goneTag('domain:' + host), report: !hidden.has('domain:' + host) }) }; }),
    ].sort((a, b) => b.time - a.time).map((x) => x.el);
    // Nombres que alguien tuvo y fueron retirados: ya no existen como registro, pero deben poder encontrarse.
    for (const ref of hidden) if (ref.startsWith('name:')) rows.push(row({ kind: 'name', id: ref.slice(5), ic: bubble('tag'), title: ref.slice(5), sub: t('mod.gone.name'), href: '#/network/mod', tags: goneTag(ref), report: false }));

    const kinds = [['', 'find.all'], ['app', 'mod.kind.service'], ['name', 'mod.kind.name'], ['domain', 'mod.kind.domain'], ['store', 'mod.kind.record']];
    return html`
      <h1>${t('find.title')}</h1><p class="lead">${t('find.lead')}</p>
      <form class="search" data-form="search">${icon('search')}<input name="q" id="finder" value="${q}" placeholder="${t('find.placeholder')}" autocomplete="off" autocapitalize="none" spellcheck="false" autofocus><button class="primary small">${t('find.go')}</button></form>
      <div class="chips filter" id="kinds">${kinds.map(([k, label], i) => html`<a class="chip ${i ? '' : 'on'}" href="#/find" data-kindfilter="${k}">${t(label)}</a>`)}</div>
      ${exact.length ? html`<div class="card results">${exact}</div>` : ''}
      <div class="card results" id="results" data-q="${low}">${rows}</div>
      <div class="card empty" id="noresults" hidden>${t('find.none')}</div>
      <p class="hint">${th('find.hint', { ledger: html`<a href="#/ledger/ops">${t('ledger.tab.ops')}</a>`, mod: html`<a href="#/network/mod">${t('network.tab.mod')}</a>` })}</p>`;
  },
};

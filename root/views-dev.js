// Guía para quien quiere publicar una app. Seis páginas: empezar, la web, la lógica, ejemplos completos,
// publicar (también de forma automática) y referencia. El código de los ejemplos vive en dev-examples.js.
import { t } from './i18n.js';
import { html, icon } from './ui.js';
import { st, money, num, th, crumbs, tabs, feeHint, holdFor } from './state.js';
import { LOGIC, CODE } from './dev-examples.js';
import { docTabs } from './views-help.js';

// Un bloque de código, con el nombre del fichero y un botón para copiarlo.
const code = (src, file = '') => html`<div class="codebox"><div class="cbhead"><span>${file}</span><button type="button" class="ghost small" data-act="copy" data-value="${src}">${icon('copy')} ${t('common.copy')}</button></div><pre class="code"><code>${src}</code></pre></div>`;
const ref = (rows) => html`<div class="card flush"><table class="ref">${rows.map(([a, b]) => html`<tr><td><code>${a}</code></td><td class="wrap">${b}</td></tr>`)}</table></div>`;
const c = (s) => html`<code>${s}</code>`;
const p = (key, vars) => html`<p>${th(key, vars)}</p>`;
const ul = (prefix, n, vars) => html`<ul class="list">${Array.from({ length: n }, (_, i) => html`<li>${th(`${prefix}.li${i + 1}`, vars)}</li>`)}</ul>`;
const step = (n, key, body) => html`<div class="step"><span class="n">${n}</span><div><b>${t(key + '.title')}</b><p>${th(key + '.text', { apps: html`<a href="#/apps">${t('nav.apps')}</a>`, names: html`<a href="#/names">${t('nav.names')}</a>` })}</p>${body ?? ''}</div></div>`;
const tip = (key, kind = '') => html`<div class="card tip ${kind}">${icon(kind ? 'shield' : 'spark')}<span>${th(key)}</span></div>`;

const PAGES = ['', 'web', 'logic', 'recipes', 'deploy', 'ref'];

export const views = {
  async dev(page = '') {
    if (!PAGES.includes(page)) page = '';
    const S = st.S;
    let n = 0;
    const toc = [];
    const sec = (id, body) => { n += 1; toc.push(id); return html`<section class="doc" id="dev-${id}"><h2><span class="n">${n}</span>${t(`dev.${id}.title`)}</h2>${body}</section>`; };
    const recipe = (name, web) => sec('r.' + name, html`${p(`dev.r.${name}.text`)}${code(LOGIC[name], 'logic.js')}${web ? code(CODE[web], 'index.html · <script type="module">') : ''}<p class="hint">${t(`dev.r.${name}.learn`)}</p>`);

    const pages = {
      // ── 1 · Empezar ──
      '': () => html`
        ${sec('start', html`${p('dev.start.1')}
          <div class="howto">
            ${step(1, 'dev.start.s1', code(CODE.helloHtml, 'my-app/index.html'))}
            ${step(2, 'dev.start.s2', code(LOGIC.counter, 'my-app/logic.js'))}
            ${step(3, 'dev.start.s3')}
            ${step(4, 'dev.start.s4')}
          </div>
          ${tip('dev.start.done')}`)}
        ${sec('what', html`${p('dev.what.1')}${code(CODE.tree)}${p('dev.what.2', { index: c('index.html'), logic: c('logic.js') })}${p('dev.what.3', { file: c('app.json') })}${code(CODE.card, 'app.json')}
          <div class="facts">
            <div><b>${t('dev.what.f1.title')}</b><span>${t('dev.what.f1.text')}</span></div>
            <div><b>${t('dev.what.f2.title')}</b><span>${t('dev.what.f2.text')}</span></div>
            <div><b>${t('dev.what.f3.title')}</b><span>${t('dev.what.f3.text')}</span></div>
          </div>`)}
        ${sec('local', html`${p('dev.local.1')}${code(CODE.local, 'terminal')}${p('dev.local.2')}`)}
        ${sec('next', html`<div class="apps">${PAGES.slice(1).map((id) => html`<a class="card nextpage" href="#/dev/${id}"><b>${t('dev.tab.' + id)}</b><small>${t(`dev.tab.${id}.d`)}</small></a>`)}</div>`)}`,

      // ── 2 · La web y los datos ──
      web: () => html`
        ${sec('web', html`${p('dev.web.1')}
          <ul class="list"><li>${th('dev.web.li1', { ex: c('./style.css') })}</li><li>${th('dev.web.li2', { ls: c('localStorage') })}</li><li>${t('dev.web.li3')}</li><li>${th('dev.web.li4', { lib: c('/_/client.js') })}</li></ul>`)}
        ${sec('read', html`${p('dev.read.1')}${code(CODE.read)}${p('dev.read.2')}`)}
        ${sec('keys', html`${p('dev.keys.1')}${code(CODE.keys)}${p('dev.keys.2')}`)}
        ${sec('render', html`${p('dev.render.1')}${code(CODE.render)}${p('dev.read.3', { hidden: c('hidden: true'), nul: c('null') })}`)}
        ${sec('live', html`${p('dev.live.1')}${code(CODE.live)}`)}
        ${sec('who', html`${p('dev.who.1')}${code(CODE.account)}${p('dev.who.2')}`)}
        ${sec('ask', html`${p('dev.write.2')}${code(CODE.write)}${p('dev.write.3', { fee: money(feeHint()) })}
          <h3>${t('dev.errors.title')}</h3>
          ${ref([['receipt.ok === false', t('dev.errors.rejected')], ["e.code === 'cancelled'", t('dev.errors.cancelled')], ["e.code === 'popup_blocked'", t('dev.errors.popup')], ["receipt.error === 'insufficient_funds'", t('dev.errors.funds')], ["receipt.error === 'out_of_gas'", t('dev.errors.gas')]])}`)}`,

      // ── 3 · La lógica ──
      logic: () => html`
        ${sec('write', html`${p('dev.write.1', { logic: c('logic.js') })}${code(LOGIC.post, 'logic.js')}
          <ul class="list"><li>${th('dev.write.li1', { x: c('export function') })}</li><li>${th('dev.write.li2', { x: c('ctx.sender') })}</li><li>${th('dev.write.li3', { x: c('fail(...)') })}</li><li>${t('dev.write.li4')}</li></ul>`)}
        ${sec('rules', html`${p('dev.rules.1')}${ul('dev.rules', 5, { time: c('ctx.time'), rnd: c('Math.random()'), fetch: c('fetch') })}`)}
        ${sec('ctx', html`${p('dev.ctx.1')}
          ${ref([['ctx.sender', t('dev.ref.sender')], ['ctx.value', t('dev.ref.value')], ['ctx.owner', t('dev.ref.owner')], ['ctx.time · ctx.height', t('dev.ref.time')], ['ctx.service · ctx.store', t('dev.ctx.service')], ['ctx.tx', t('dev.ctx.tx')],
    ['db.get(key) · db.set(key, value) · db.del(key)', t('dev.ref.db')], ['fail(message)', t('dev.ref.fail')], ['pay(to, amount)', t('dev.ref.pay')], ['balanceOf(account)', t('dev.ref.balanceOf')], ['emit(type, data)', t('dev.ref.emit')]])}`)}
        ${sec('perm', html`${p('dev.perm.1')}${ul('dev.perm', 4, { sender: c('ctx.sender'), owner: c('ctx.owner'), key: c("'note:' + ctx.sender + ':' + id") })}${p('dev.perm.2', { recipes: html`<a href="#/dev/recipes">${t('dev.tab.recipes')}</a>` })}`)}
        ${sec('cost', html`${p('dev.cost.1', { gas: num(S.params.gasLimit) })}
          ${ref([['db.get · db.set · db.del', t('dev.cost.access')], ['db.set(key, value)', t('dev.cost.bytes')], ['pay(...)', t('dev.cost.pay')], ['for · while · …', t('dev.cost.cpu')]])}
          ${p('dev.cost.2', { fee: money(holdFor({ service: 's' + '0'.repeat(24), method: 'x', args: {} })), usual: money(feeHint()) })}
          ${S.fees?.perKb > 0 ? html`<p>${t('costs.how.size', { price: money(S.fees.perKb) })}</p>` : ''}`)}
        ${sec('multi', html`${p('dev.multi.1', { dir: c('logic/') })}${code(CODE.multi)}${p('dev.multi.2', { u: c('_') })}`)}
        ${sec('migrate', html`${p('dev.migrate.1')}${code(CODE.migrate, 'logic.js')}${p('dev.migrate.2')}`)}`,

      // ── 4 · Ejemplos completos ──
      recipes: () => html`
        <p class="lead">${t('dev.recipes.lead')}</p>
        ${recipe('notes', 'notesWeb')}
        ${recipe('poll', 'pollWeb')}
        ${recipe('blog')}
        ${sec('pay', html`${p('dev.pay.1')}${code(LOGIC.club, 'logic.js')}${code(CODE.payWeb, 'index.html · <script type="module">')}
          <ul class="list"><li>${t('dev.pay.li1')}</li><li>${th('dev.pay.li2', { pay: c('pay(to, amount)'), owner: c('ctx.owner') })}</li><li>${t('dev.pay.li3')}</li><li>${t('dev.pay.li4')}</li></ul>
          <div class="card tip">${icon('grid')}<span>${t('dev.pay.example')}</span></div>`)}
        ${recipe('shop', 'shopWeb')}
        ${recipe('raffle')}`,

      // ── 5 · Publicar ──
      deploy: () => html`
        ${sec('publish', html`${p('dev.publish.1', { apps: html`<a href="#/apps">${t('nav.apps')}</a>` })}
          <ul class="list"><li>${t('dev.publish.li1', { price: money(S.params.storagePerKb), max: num(S.params.maxZipKb) })}</li><li>${th('dev.publish.li2', { url: c(`${location.host}/<id>/`) })}</li><li>${t('dev.publish.li3')}</li><li>${th('dev.publish.li4', { cmd: c('webchain deploy ./my-app') })}</li></ul>`)}
        ${sec('cli', html`${p('dev.cli.1')}${code(CODE.cli, 'terminal')}${p('dev.cli.2', { from: c('--from'), update: c('--update') })}`)}
        ${sec('ci', html`${p('dev.ci.1')}
          <div class="howto">
            ${step(1, 'dev.ci.s1')}
            ${step(2, 'dev.ci.s2', code(CODE.key, 'terminal'))}
            ${step(3, 'dev.ci.s3', code(CODE.actions, '.github/workflows/deploy.yml'))}
          </div>
          ${p('dev.ci.build')}${code(CODE.actionsBuild, '.github/workflows/deploy.yml')}
          ${p('dev.ci.gitlab')}${code(CODE.gitlab, '.gitlab-ci.yml')}
          ${tip('dev.ci.safe', 'warn')}`)}
        ${sec('domain', html`${p('dev.domain.1', { names: html`<a href="#/names">${t('nav.names')}</a>` })}${code(CODE.domain, 'terminal · DNS')}${p('dev.domain.2')}`)}`,

      // ── 6 · Referencia ──
      ref: () => html`
        ${sec('ref', html`
          <h3>${th('dev.ref.client', { lib: c('/_/client.js') })}</h3>
          ${ref([['wc.get(key)', t('dev.ref.get')], ['wc.list(prefix, store?, limit?)', t('dev.ref.list')], ['wc.request(op, args, { value })', t('dev.ref.request')], ['wc.account()', t('dev.ref.account')],
    ['wc.tokens(2.5)', t('dev.ref.tokens')], ['wc.balance(account)', t('dev.ref.balance')], ['wc.info()', t('dev.ref.info')], ['wc.status()', t('dev.ref.status')]])}
          <h3>${th('dev.ref.logic', { logic: c('logic.js') })}</h3>
          ${ref([['db.get(key) · db.set(key, value) · db.del(key)', t('dev.ref.db')], ['ctx.sender', t('dev.ref.sender')], ['ctx.value', t('dev.ref.value')], ['ctx.owner', t('dev.ref.owner')],
    ['ctx.time · ctx.height', t('dev.ref.time')], ['fail(message)', t('dev.ref.fail')], ['pay(to, amount)', t('dev.ref.pay')], ['balanceOf(account)', t('dev.ref.balanceOf')], ['emit(type, data)', t('dev.ref.emit')]])}`)}
        ${sec('limits', html`${p('dev.limits.1')}
          ${ref([[num(S.params.gasLimit), t('dev.limits.gas')], ['64 KB', t('dev.limits.value')], ['256', t('dev.limits.key')], ['16 KB', t('dev.limits.result')], ['64 × 1 KB', t('dev.limits.events')], ['32 KB', t('dev.limits.tx')],
    [`${num(S.params.maxZipKb)} KB · 500`, t('dev.limits.zip')], ['200 → 1000', t('dev.limits.list')], ['16', t('dev.limits.pending')]])}`)}
        ${sec('http', html`${p('dev.http.1')}${code(CODE.curl, 'terminal')}${p('dev.http.2', { tech: html`<a href="#/tech">${t('tech.title')}</a>` })}`)}
        ${sec('node', html`${p('dev.node.1')}${code(CODE.node, 'bot.mjs')}`)}
        ${sec('gone', html`${p('dev.gone.1', { mod: html`<a href="#/network/mod">${t('network.tab.mod')}</a>` })}${ul('dev.gone', 3, { hidden: c('hidden: true'), nul: c('null') })}`)}
        ${sec('check', html`${ul('dev.check', 7)}`)}`,
    };
    const body = pages[page]();
    return html`
      ${docTabs('dev')}
      <h1>${t('dev.title')}</h1><p class="lead">${t('dev.lead')}</p>
      ${tabs('dev', page, PAGES.map((id) => [id, t('dev.tab.' + (id || 'start'))]))}
      ${toc.length > 2 ? html`<div class="chips filter">${toc.map((id, i) => html`<a class="chip" href="#/dev/${page}" data-scroll="dev-${id}">${i + 1}. ${t(`dev.${id}.title`)}</a>`)}</div>` : ''}
      ${body}
      <p class="hint">${t('dev.code_note')}</p>`;
  },
};

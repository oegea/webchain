// Ayuda para quien empieza (conceptos y preguntas frecuentes) y explicación técnica para quien quiere
// saber cómo funciona por dentro, con la referencia de la API.
import { t } from './i18n.js';
import { html, icon } from './ui.js';
import { node, st, money, num, pct, th, crumbs, help, feeHint } from './state.js';

const REPO = 'https://github.com/oegea/webchain';
const GLOSS = [['wallet', '#/wallets'], ['phrase', '#/wallets'], ['token', '#/ledger/supply'], ['fee', '#/network/costs'], ['app', '#/apps'], ['name', '#/names'],
  ['domain', '#/names'], ['stake', '#/network'], ['validator', '#/network'], ['block', '#/ledger/blocks'], ['ledger', '#/ledger'], ['gov', '#/network/gov']];
const FAQ = ['free', 'get', 'invest', 'lose', 'safe', 'undo', 'private', 'who', 'author', 'join', 'down'];
const API = [
  ['GET', 'status', 'status'], ['GET', 'supply', 'supply'], ['GET', 'account/<wallet>', 'account'], ['GET', 'store/<id>?prefix=', 'store'], ['GET', 'store/<id>/<clave>', 'key'],
  ['GET', 'resolve/<nombre>', 'resolve'], ['GET', 'domain/<dominio>', 'domain'], ['GET', 'blocks?limit=&before=', 'blocks'], ['GET', 'block/<n>', 'block'],
  ['GET', 'tx/<huella>', 'tx'], ['GET', 'activity?address=|service=', 'activity'], ['GET', 'ledger?account=&before=', 'ledger'], ['POST', 'tx', 'send'],
];
const sec = (n, title, body) => html`<section class="doc"><h2><span class="n">${n}</span>${title}</h2>${body}</section>`;
const li = (prefix, n, vars) => html`<ul class="list">${Array.from({ length: n }, (_, i) => html`<li>${th(`${prefix}.${i + 1}`, vars)}</li>`)}</ul>`;

export const views = {
  async help() {
    const S = st.S;
    return html`
      <h1>${t('help.title')}</h1><p class="lead">${t('help.lead')}</p>
      ${sec(1, t('help.basics'), html`<div class="steps3">${[1, 2, 3].map((n) => html`<div class="card"><span class="n">${n}</span><b>${t(`welcome.step.${n}.title`)}</b><p>${t(`welcome.step.${n}.text`, { n: num(S.validators.length) })}</p></div>`)}</div>`)}
      ${sec(2, t('help.words'), html`<p class="hint">${t('help.words.hint')}</p>
        <div class="terms">${GLOSS.map(([k, href]) => html`<a class="card term" href="${href}"><b>${t(`gloss.${k}.t`)}</b><p>${t(`gloss.${k}.d`, { fee: money(feeHint()), token: S.token.symbol })}</p></a>`)}</div>`)}
      ${sec(3, t('help.faq'), html`${FAQ.map((k) => help('faq.' + k))}`)}
      ${sec(4, t('help.more'), html`<div class="options">
        <a class="option" href="#/about">${icon('users')}<b>${t('about.title')}</b><small>${t('help.more.about')}</small></a>
        <a class="option" href="#/dev">${icon('grid')}<b>${t('dev.title')}</b><small>${t('help.more.dev')}</small></a>
        <a class="option" href="#/tech">${icon('gear')}<b>${t('tech.title')}</b><small>${t('help.more.tech')}</small></a>
        <a class="option" href="#/ledger">${icon('eye')}<b>${t('nav.ledger')}</b><small>${t('help.more.ledger')}</small></a>
      </div>`)}`;
  },

  // Qué es el proyecto, qué no es, quién está detrás y cómo está repartido su gobierno hoy.
  async about() {
    const S = st.S;
    const stakes = await node.list('stakers:', 'root', 1000);
    let byFounder = 0;
    for (const s of stakes) byFounder += s.value[S.founder] ?? 0;
    const author = html`<a href="https://github.com/oegea" target="_blank" rel="noopener">Oriol Egea</a>`;
    return html`
      <h1>${t('about.title')}</h1><p class="lead">${t('about.lead')}</p>
      ${sec(1, t('about.what'), html`<p>${t('about.what.1')}</p><p>${t('about.what.2')}</p>`)}
      ${sec(2, t('about.not'), li('about.not', 3))}
      ${sec(3, t('about.token'), li('about.token', 3))}
      ${sec(4, t('about.who'), html`<p>${th('about.who.1', { author })}</p><p>${t('about.who.2')}</p><p>${t('about.who.3')}</p>
        <div class="card tip">${icon('users')}<span><b>${t('about.now')}.</b> ${t('about.now.text', { pct: pct(byFounder, S.supply.staked), n: num(S.validators.length) })}</span><a class="btn" href="#/network">${t('network.tab.validators')}</a></div>`)}
      ${sec(5, t('about.join'), html`<p>${t('about.join.text')}</p>
        <div class="cta"><a class="btn primary" href="${REPO}/issues" target="_blank" rel="noopener">${t('about.join.cta')}</a><a class="btn" href="${REPO}" target="_blank" rel="noopener">${t('about.code')}</a></div>`)}
      ${sec(6, t('about.notice'), html`<div class="card"><p class="hint" style="margin:0">${t('about.notice.text')}</p></div>`)}`;
  },

  async tech() {
    const S = st.S;
    const adr = (n, label) => html`<a href="${REPO}/blob/main/docs/adr/${n}.md" target="_blank" rel="noopener">${label}</a>`;
    return html`
      ${crumbs([[t('help.title'), '#/help'], [t('tech.title')]])}
      <h1>${t('tech.title')}</h1><p class="lead">${t('tech.lead')}</p>
      ${sec(1, t('tech.parts'), html`<p>${t('tech.parts.1')}</p>
        <div class="card flush"><table class="ref"><tr><td><b>${t('tech.kernel')}</b></td><td class="wrap">${t('tech.kernel.d')}</td></tr>
          <tr><td><b>${t('tech.root')}</b></td><td class="wrap">${th('tech.root.d', { v: S.root.version, link: html`<a href="#/app/root">${t('tech.root.see')}</a>` })}</td></tr>
          <tr><td><b>${t('tech.apps')}</b></td><td class="wrap">${t('tech.apps.d')}</td></tr></table></div>`)}
      ${sec(2, t('tech.life'), html`<ol class="list">${[1, 2, 3, 4, 5, 6].map((i) => html`<li>${t(`tech.life.${i}`, { n: num(S.validators.length) })}</li>`)}</ol>`)}
      ${sec(3, t('tech.same'), html`<p>${t('tech.same.0')}</p>${li('tech.same', 4, { gas: num(S.params.gasLimit) })}`)}
      ${sec(4, t('tech.verify'), li('tech.verify', 4, { ledger: html`<a href="#/ledger/supply">${t('ledger.tab.supply')}</a>` }))}
      ${sec(5, t('tech.api'), html`<p>${th('tech.api.0', { base: html`<code>${location.origin}/_/api/</code>` })}</p>
        <div class="card flush"><table class="ref">${API.map(([verb, path, key]) => html`<tr><td><span class="tag">${verb}</span> ${verb === 'GET' && !path.includes('<') ? html`<a href="/_/api/${path.split('?')[0]}" target="_blank" rel="noopener"><code>${path}</code></a>` : html`<code>${path}</code>`}</td><td class="wrap">${t('tech.api.' + key)}</td></tr>`)}</table></div>
        <p class="hint">${t('tech.api.note')}</p>`)}
      ${sec(6, t('tech.limits'), html`<p>${t('tech.limits.0')}</p>${li('tech.limits', 5)}`)}
      ${sec(7, t('tech.read'), html`<div class="options">
        <a class="option" href="${REPO}/blob/main/docs/adr/README.md" target="_blank" rel="noopener">${icon('file')}<b>${t('tech.read.adr')}</b><small>${t('tech.read.adr.d')}</small></a>
        <a class="option" href="${REPO}/blob/main/docs/adr/0018-riesgos-y-deuda.md" target="_blank" rel="noopener">${icon('shield')}<b>${t('tech.read.risks')}</b><small>${t('tech.read.risks.d')}</small></a>
        <a class="option" href="${REPO}" target="_blank" rel="noopener">${icon('grid')}<b>${t('tech.read.code')}</b><small>${t('tech.read.code.d')}</small></a>
        <a class="option" href="#/dev">${icon('up')}<b>${t('dev.title')}</b><small>${t('help.more.dev')}</small></a>
      </div>
      <p class="hint">${adr('0005-consenso-proof-of-stake', t('tech.adr.consensus'))} · ${adr('0003-interprete-quickjs-wasm', t('tech.adr.vm'))} · ${adr('0007-gobierno-por-stake', t('tech.adr.gov'))} · ${adr('0009-apps-por-ruta-aisladas', t('tech.adr.apps'))}</p>`)}`;
  },
};

// Ayuda para quien empieza (conceptos y preguntas frecuentes) y explicación técnica para quien quiere
// saber cómo funciona por dentro, con la referencia de la API.
import { t, getLang } from './i18n.js';
import { html, icon } from './ui.js';
import { node, st, money, num, pct, day, th, who, crumbs, help, feeHint, statementOf } from './state.js';
import { installer } from './ledger-install.js';
import { environment, uninstallCommand } from './ledger-ui.js';
import { deviceArt } from './ledger-art.js';

const REPO = 'https://github.com/oegea/webchain';
const GLOSS = [['wallet', '#/wallets'], ['phrase', '#/wallets'], ['token', '#/ledger/supply'], ['fee', '#/network/costs'], ['app', '#/apps'], ['name', '#/names'],
  ['domain', '#/names'], ['stake', '#/network'], ['validator', '#/network'], ['block', '#/ledger/blocks'], ['ledger', '#/ledger'], ['gov', '#/network/gov']];
const FAQ = ['free', 'get', 'invest', 'lose', 'safe', 'undo', 'private', 'who', 'author', 'join', 'down'];
const API = [
  ['GET', 'status', 'status'], ['GET', 'supply', 'supply'], ['GET', 'account/<wallet>', 'account'], ['GET', 'store/<id>?prefix=', 'store'], ['GET', 'store/<id>/<clave>', 'key'],
  ['GET', 'resolve/<nombre>', 'resolve'], ['GET', 'domain/<dominio>', 'domain'], ['GET', 'blocks?limit=&before=', 'blocks'], ['GET', 'block/<n>', 'block'],
  ['GET', 'tx/<huella>', 'tx'], ['GET', 'activity?address=|service=', 'activity'], ['GET', 'ledger?account=&before=', 'ledger'], ['POST', 'tx', 'send'],
];
// Las páginas de consulta comparten una barra: ayuda, cómo funciona por dentro, crear una app y la API.
export const docTabs = (cur) => html`<div class="tabs">${[['help', 'help.title'], ['principles', 'prin.title'], ['tech', 'tech.title'], ['dev', 'dev.title'], ['api', 'api.title']].map(([id, key]) => html`<a href="#/${id}" class="${id === cur ? 'on' : ''}">${t(key)}</a>`)}</div>`;
const sec = (n, title, body) => html`<section class="doc"><h2><span class="n">${n}</span>${title}</h2>${body}</section>`;
const ps = (prefix, n, vars) => Array.from({ length: n }, (_, i) => html`<p>${th(`${prefix}.${i + 1}`, vars)}</p>`);
const li = (prefix, n, vars) => html`<ul class="list">${Array.from({ length: n }, (_, i) => html`<li>${th(`${prefix}.${i + 1}`, vars)}</li>`)}</ul>`;

// Usar un Ledger: qué es, qué hace falta, cómo se instala la app, cómo se firma y qué hacer si algo falla.
async function ledgerHelp() {
  const app = await installer.load().catch(() => null);
  const os = environment().os;
  return html`
    ${docTabs('help')}
    ${crumbs([[t('help.title'), '#/help'], [t('hw.help.title')]])}
    <h1>${t('hw.help.title')}</h1><p class="lead">${t('hw.help.lead')}</p>
    <div class="card tip">${deviceArt('nanosp')}<span>${t('hw.help.start')}</span><button class="primary" data-act="ledgerSetup">${icon('ledger')} ${t('hw.opt.use')}</button></div>
    ${sec(1, t('hw.help.what'), ps('hw.help.what', 2))}
    ${sec(2, t('hw.help.need'), li('hw.help.need', 4))}
    ${sec(3, t('hw.help.install'), html`${ps('hw.help.install', 2)}<ul class="list">${['unofficial', 'warnings', 'keys', 'others', 'scope'].map((k) => html`<li><b>${t(`hw.what.${k}.t`)}</b> ${t(`hw.what.${k}.d`)}</li>`)}</ul>`)}
    ${sec(4, t('hw.help.sign'), html`${li('hw.help.sign', 3)}<p>${t('hw.help.blind')}</p>`)}
    ${sec(5, t('hw.help.limits'), li('hw.help.limits', 5, { max: num(16384) }))}
    ${sec(6, t('hw.help.trouble'), li('hw.help.trouble', 4))}
    ${sec(7, t('hw.help.remove'), html`<p>${t('hw.help.remove.1')}</p>${app ? html`<div class="hwcmd"><code>${uninstallCommand(os, app)}</code><button type="button" class="ghost small" data-act="copy" data-value="${uninstallCommand(os, app)}">${icon('copy')} ${t('common.copy')}</button></div>` : ''}`)}`;
}

export const views = {
  async help(topic) {
    const S = st.S;
    if (topic === 'ledger') return ledgerHelp();
    return html`
      ${docTabs('help')}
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
        <a class="option" href="#/help/ledger">${icon('ledger')}<b>${t('hw.help.title')}</b><small>${t('help.more.hw')}</small></a>
      </div>`)}`;
  },

  // Qué es el proyecto, qué no es, quién está detrás y cómo está repartido su gobierno hoy.
  async about() {
    const S = st.S;
    let byFounder = 0;
    for (const each of Object.values((await node.api('stake')).stakers)) byFounder += each[S.founder] ?? 0;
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

  // Marco legal: qué es la red, quién responde de qué, por qué el token no es un producto financiero,
  // qué no se tolera y cómo se retira contenido. Es parte del servicio root: solo cambia por votación.
  async legal() {
    const S = st.S;
    let byFounder = 0;
    for (const each of Object.values((await node.api('stake')).stakers)) byFounder += each[S.founder] ?? 0;
    const share = S.supply.staked ? byFounder / S.supply.staked : 0;
    const author = html`<a href="https://github.com/oegea" target="_blank" rel="noopener">Oriol Egea</a>`;
    const cite = (key) => html`<p class="cite">${t(key)}</p>`;
    const toc = ['what', 'who', 'token', 'trade', 'use', 'takedown', 'resp', 'data', 'warranty', 'changes'];
    const [stmt, wasNode] = await Promise.all([statementOf(S.node), st.active ? node.get('wasnode:' + st.active.address, 'root') : null]);
    const mine = st.active && wasNode ? st.active.address : null; // la wallet activa es la de un nodo: ha propuesto algún bloque
    const myStmt = mine && mine !== S.node ? await statementOf(mine) : stmt;
    const statement = html`${stmt ? html`<section class="card opstmt" id="legal-op">
        <div class="row"><b>${t('legal.op.title')}</b><span class="grow"></span>${who(S.node)}<small>${day(stmt.time)}</small></div>
        <div class="stmt">${stmt.text.split(/\n\s*\n/).map((par) => (par === par.toUpperCase() && /[A-ZÁÉÍÓÚÑ]/.test(par) ? html`<h3>${par.trim()}</h3>` : html`<p>${par.trim()}</p>`))}</div>
        <small class="hint">${t('legal.op.note')}</small></section>` : ''}
      ${mine ? html`<div class="card tip">${icon('edit')}<span>${t(myStmt ? 'legal.op.yours' : 'legal.op.none')}</span><button type="button" class="ghost small" data-act="statement" data-node="${mine}">${t('legal.op.edit')}</button></div>` : html`<details class="hint ophow"><summary>${t('legal.op.how.q')}</summary><p>${t('legal.op.how')}</p></details>`}`;
    return html`<div class="legal">
      <h1>${t('legal.title')}</h1><p class="lead">${t('legal.lead')}</p>
      ${getLang() === 'es' ? '' : html`<p class="cite">${t('legal.lang_note')}</p>`}
      <div class="chips filter">${toc.map((id, i) => html`<a class="chip" href="#/legal" data-scroll="legal-${id}">${i + 1}. ${t(`legal.${id}.title`)}</a>`)}</div>
      ${statement}

      <section class="doc" id="legal-what"><h2><span class="n">1</span>${t('legal.what.title')}</h2>${ps('legal.what', 4)}</section>

      <section class="doc" id="legal-who"><h2><span class="n">2</span>${t('legal.who.title')}</h2><p>${t('legal.who.0')}</p>
        <div class="card flush"><table class="ref">${['author', 'operators', 'stakers', 'publishers', 'users'].map((k) => html`<tr><td><b>${t(`legal.who.${k}`)}</b></td><td class="wrap">${th(`legal.who.${k}.d`, { author })}</td></tr>`)}</table></div></section>

      <section class="doc" id="legal-token"><h2><span class="n">3</span>${t('legal.token.title')}</h2>${ps('legal.token', 2, { token: S.token.name })}
        <h3>${t('legal.token.a.title')}</h3>${ps('legal.token.a', 3)}${cite('legal.token.a.cite')}
        <h3>${t('legal.token.b.title')}</h3>${ps('legal.token.b', 2)}
        <ul class="list">${[1, 2, 3, 4].map((i) => html`<li>${t(`legal.token.b.li${i}`)}</li>`)}</ul><p>${t('legal.token.b.3')}</p>${cite('legal.token.b.cite')}
        <h3>${t('legal.token.c.title')}</h3>${ps('legal.token.c', 2)}</section>

      <section class="doc" id="legal-trade"><h2><span class="n">4</span>${t('legal.trade.title')}</h2>${ps('legal.trade', 4)}</section>

      <section class="doc" id="legal-use"><h2><span class="n">5</span>${t('legal.use.title')}</h2>${ps('legal.use', 2)}
        <ul class="list">${[1, 2, 3, 4, 5, 6].map((i) => html`<li>${t(`legal.use.li${i}`)}</li>`)}</ul><p>${t('legal.use.3')}</p></section>

      <section class="doc" id="legal-takedown"><h2><span class="n">6</span>${t('legal.takedown.title')}</h2>${ps('legal.takedown', 2)}
        <ol class="list">${[1, 2, 3, 4].map((i) => html`<li>${t(`legal.takedown.li${i}`, { deposit: money(S.params.reportDeposit ?? 1000000), days: S.params.flagDays ?? 3 })}</li>`)}</ol>
        ${ps('legal.takedown.more', 3)}
        <h3 id="legal-levels">${t('legal.act.title')}</h3><p>${t('legal.act.0')}</p><p>${th('legal.act.why', { link: html`<a href="#/principles">${t('prin.title')}</a>` })}</p>
        ${[1, 2, 4, 3].map((i, n) => html`<h4>${n + 1}. ${t(`legal.act.${i}.title`)}</h4><p>${t(`legal.act.${i}.text`, { hours: S.params.haltHours ?? 2, extend: S.params.haltExtendHours ?? 24, factor: S.params.haltCooldownFactor ?? 3, days: S.params.flagDays ?? 3 })}</p>`)}
        <p>${t('legal.act.limits')}</p>
        ${cite('legal.takedown.cite')}
        <div class="cta"><a class="btn primary" href="#/network/mod">${t('legal.takedown.cta')}</a><a class="btn" href="${REPO}/issues" target="_blank" rel="noopener">${t('legal.takedown.contact')}</a></div></section>

      <section class="doc" id="legal-resp"><h2><span class="n">7</span>${t('legal.resp.title')}</h2>
        <h3>${t('legal.resp.a.title')}</h3>${ps('legal.resp.a', 3, { author })}
        <h3>${t('legal.resp.b.title')}</h3>${ps('legal.resp.b', 4, { author })}
        <div class="card tip">${icon('users')}<span><b>${t('legal.resp.now')}</b> ${t(share * 3 > 2 ? 'legal.resp.now.yes' : 'legal.resp.now.no', { pct: pct(byFounder, S.supply.staked) })}</span><a class="btn" href="#/network">${t('network.tab.validators')}</a></div>
        <h3>${t('legal.resp.c.title')}</h3>${ps('legal.resp.c', 2)}</section>

      <section class="doc" id="legal-data"><h2><span class="n">8</span>${t('legal.data.title')}</h2><p>${t('legal.gdpr.0')}</p>
        ${[['a', 3], ['b', 3], ['c', 3], ['d', 1], ['e', 3], ['f', 2], ['g', 1]].map(([k, n]) => html`<h3>${t(`legal.gdpr.${k}.title`)}</h3>${ps('legal.gdpr.' + k, n)}`)}
        ${cite('legal.gdpr.cite')}</section>
      <section class="doc" id="legal-warranty"><h2><span class="n">9</span>${t('legal.warranty.title')}</h2>${ps('legal.warranty', 3)}</section>
      <section class="doc" id="legal-changes"><h2><span class="n">10</span>${t('legal.changes.title')}</h2><p>${th('legal.changes.1', { v: S.root.version, gov: html`<a href="#/network/gov">${t('network.tab.gov')}</a>` })}</p></section>
    </div>`;
  },

  // La posición del proyecto sobre la libertad de expresión y sobre sus límites.
  async principles() {
    const S = st.S, p = S.params;
    const vars = { hours: p.haltHours ?? 2, extend: p.haltExtendHours ?? 24, factor: p.haltCooldownFactor ?? 3 };
    return html`
      ${docTabs('principles')}
      <h1>${t('prin.title')}</h1><p class="lead">${t('prin.lead')}</p>
      ${sec(1, t('prin.side'), ps('prin.side', 3))}
      ${sec(2, t('prin.why'), html`<p>${t('prin.why.0')}</p><ol class="list">${[1, 2, 3].map((i) => html`<li>${t(`prin.why.li${i}`)}</li>`)}</ol><p>${t('prin.why.end')}</p>`)}
      ${sec(3, t('prin.never'), ps('prin.never', 2))}
      ${sec(4, t('prin.levels'), html`<p>${t('prin.levels.0')}</p><ol class="list">${[1, 2, 4, 3].map((i) => html`<li><b>${t(`legal.act.${i}.title`)}.</b> ${t(`prin.levels.li${i}`, vars)}</li>`)}</ol>
        <div class="cta"><a class="btn" href="#/legal">${t('prin.levels.more')}</a><a class="btn" href="#/network/mod">${t('legal.takedown.cta')}</a></div>`)}
      ${sec(5, t('prin.laws'), ps('prin.laws', 3))}
      ${sec(6, t('prin.lines'), ps('prin.lines', 2))}
      ${sec(7, t('prin.guard'), html`<p>${t('prin.guard.0')}</p>${li('prin.guard', 5, vars)}`)}`;
  },

  async tech() {
    const S = st.S;
    const adr = (n, label) => html`<a href="${REPO}/blob/main/docs/adr/${n}.md" target="_blank" rel="noopener">${label}</a>`;
    return html`
      ${docTabs('tech')}
      <h1>${t('tech.title')}</h1><p class="lead">${t('tech.lead')}</p>
      ${sec(1, t('tech.parts'), html`<p>${t('tech.parts.1')}</p>
        <div class="card flush"><table class="ref"><tr><td><b>${t('tech.kernel')}</b></td><td class="wrap">${t('tech.kernel.d')}</td></tr>
          <tr><td><b>${t('tech.root')}</b></td><td class="wrap">${th('tech.root.d', { v: S.root.version, link: html`<a href="#/app/root">${t('tech.root.see')}</a>` })}</td></tr>
          <tr><td><b>${t('tech.apps')}</b></td><td class="wrap">${t('tech.apps.d')}</td></tr></table></div>`)}
      ${sec(2, t('tech.life'), html`<ol class="list">${[1, 2, 3, 4, 5, 6].map((i) => html`<li>${t(`tech.life.${i}`, { n: num(S.validators.length) })}</li>`)}</ol>`)}
      ${sec(3, t('tech.same'), html`<p>${t('tech.same.0')}</p>${li('tech.same', 4, { gas: num(S.params.gasLimit) })}`)}
      ${sec(4, t('tech.verify'), li('tech.verify', 4, { ledger: html`<a href="#/ledger/supply">${t('ledger.tab.supply')}</a>` }))}
      ${sec(5, t('tech.erase'), html`${ps('tech.erase', 4)}<p class="hint">${adr('0036-borrado-de-contenido', t('tech.adr.erase'))} · ${adr('0035-parada-de-emergencia', t('tech.adr.halt'))}</p>`)}
      ${sec(6, t('tech.api'), html`<p>${th('tech.api.0', { base: html`<code>${location.origin}/_/api/</code>` })}</p>
        <div class="card flush"><table class="ref">${API.map(([verb, path, key]) => html`<tr><td><span class="tag">${verb}</span> ${verb === 'GET' && !path.includes('<') ? html`<a href="/_/api/${path.split('?')[0]}" target="_blank" rel="noopener"><code>${path}</code></a>` : html`<code>${path}</code>`}</td><td class="wrap">${t('tech.api.' + key)}</td></tr>`)}</table></div>
        <p class="hint">${t('tech.api.note')}</p>`)}
      ${sec(7, t('tech.limits'), html`<p>${t('tech.limits.0')}</p>${li('tech.limits', 5)}`)}
      ${sec(8, t('tech.read'), html`<div class="options">
        <a class="option" href="${REPO}/blob/main/docs/adr/README.md" target="_blank" rel="noopener">${icon('file')}<b>${t('tech.read.adr')}</b><small>${t('tech.read.adr.d')}</small></a>
        <a class="option" href="${REPO}/blob/main/docs/adr/0018-riesgos-y-deuda.md" target="_blank" rel="noopener">${icon('shield')}<b>${t('tech.read.risks')}</b><small>${t('tech.read.risks.d')}</small></a>
        <a class="option" href="${REPO}" target="_blank" rel="noopener">${icon('grid')}<b>${t('tech.read.code')}</b><small>${t('tech.read.code.d')}</small></a>
        <a class="option" href="#/dev">${icon('up')}<b>${t('dev.title')}</b><small>${t('help.more.dev')}</small></a>
      </div>
      <p class="hint">${adr('0005-consenso-proof-of-stake', t('tech.adr.consensus'))} · ${adr('0003-interprete-quickjs-wasm', t('tech.adr.vm'))} · ${adr('0007-gobierno-por-stake', t('tech.adr.gov'))} · ${adr('0009-apps-por-ruta-aisladas', t('tech.adr.apps'))}</p>`)}`;
  },
};

// La ayuda del Ledger y el marco legal. El resto de páginas de consulta es la documentación (views-docs.js).
import { t, getLang } from './i18n.js';
import { html, icon } from './ui.js';
import { node, st, money, num, pct, day, th, who, crumbs, help, notFound, feeHint, statementOf } from './state.js';
import { installer } from './ledger-install.js';
import { environment, uninstallCommand } from './ledger-ui.js';
import { deviceArt } from './ledger-art.js';

const REPO = 'https://github.com/oegea/webchain';
const sec = (n, title, body) => html`<section class="doc"><h2><span class="n">${n}</span>${title}</h2>${body}</section>`;
const ps = (prefix, n, vars) => Array.from({ length: n }, (_, i) => html`<p>${th(`${prefix}.${i + 1}`, vars)}</p>`);
const li = (prefix, n, vars) => html`<ul class="list">${Array.from({ length: n }, (_, i) => html`<li>${th(`${prefix}.${i + 1}`, vars)}</li>`)}</ul>`;

// Usar un Ledger: qué es, qué hace falta, cómo se instala la app, cómo se firma y qué hacer si algo falla.
async function ledgerHelp() {
  const app = await installer.load().catch(() => null);
  const os = environment().os;
  return html`
    ${crumbs([[t('docs.title'), '#/docs'], [t('hw.help.title')]])}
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
  // «#/help» a secas ya no existe (app.js la lleva a la documentación); queda la ayuda del Ledger.
  async help(topic) { return topic === 'ledger' ? ledgerHelp() : notFound(); },

  // Marco legal: qué es la red, quién responde de qué, por qué el token no es un producto financiero,
  // qué no se tolera y cómo se retira contenido. Es parte del servicio root: solo cambia por votación.
  async legal() {
    const S = st.S;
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
        <h3 id="legal-levels">${t('legal.act.title')}</h3><p>${t('legal.act.0')}</p><p>${th('legal.act.why', { link: html`<a href="#/docs/10b-libertades-y-limites">${t('prin.title')}</a>` })}</p>
        ${[1, 2, 4, 3].map((i, n) => html`<h4>${n + 1}. ${t(`legal.act.${i}.title`)}</h4><p>${t(`legal.act.${i}.text`, { hours: S.params.haltHours ?? 2, extend: S.params.haltExtendHours ?? 24, factor: S.params.haltCooldownFactor ?? 3, days: S.params.flagDays ?? 3 })}</p>`)}
        <p>${t('legal.act.limits')}</p>
        ${cite('legal.takedown.cite')}
        <div class="cta"><a class="btn primary" href="#/network/mod">${t('legal.takedown.cta')}</a><a class="btn" href="${REPO}/issues" target="_blank" rel="noopener">${t('legal.takedown.contact')}</a></div></section>

      <section class="doc" id="legal-resp"><h2><span class="n">7</span>${t('legal.resp.title')}</h2>
        <h3>${t('legal.resp.a.title')}</h3>${ps('legal.resp.a', 3, { author })}
        <h3>${t('legal.resp.b.title')}</h3>${ps('legal.resp.b', 4, { author })}
        <h3>${t('legal.resp.c.title')}</h3>${ps('legal.resp.c', 2)}</section>

      <section class="doc" id="legal-data"><h2><span class="n">8</span>${t('legal.data.title')}</h2><p>${t('legal.gdpr.0')}</p>
        ${[['a', 3], ['b', 3], ['c', 3], ['d', 1], ['e', 3], ['f', 2], ['g', 1]].map(([k, n]) => html`<h3>${t(`legal.gdpr.${k}.title`)}</h3>${ps('legal.gdpr.' + k, n)}`)}
        ${cite('legal.gdpr.cite')}</section>
      <section class="doc" id="legal-warranty"><h2><span class="n">9</span>${t('legal.warranty.title')}</h2>${ps('legal.warranty', 3)}</section>
      <section class="doc" id="legal-changes"><h2><span class="n">10</span>${t('legal.changes.title')}</h2><p>${th('legal.changes.1', { v: S.root.version, gov: html`<a href="#/network/gov">${t('network.tab.gov')}</a>` })}</p></section>
    </div>`;
  },
};

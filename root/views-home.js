// Vistas para USAR la red: portada, apps (con publicación arrastrando), nombres y los datos de una app.
import * as V from './vault.js';
import { t } from './i18n.js';
import { html, raw, icon, avatar } from './ui.js';
import { node, st, RE, sym, num, cred, money, pct, short, day, when, feeHint, th, who, labelOf, appLink, appIcon, manifests, feed, appCard, table, notFound, directory, crumbs, help, hwTag } from './state.js';

const steps3 = (prefix, vars = {}) => html`<div class="steps3">${[1, 2, 3].map((n) => html`<div class="card"><span class="n">${n}</span><b>${t(`${prefix}.${n}.title`)}</b><p>${th(`${prefix}.${n}.text`, vars)}</p></div>`)}</div>`;

/** Zona para soltar la carpeta de una app o su .zip. Con "service", publica una versión nueva de esa app. */
export const dropzone = (service) => html`<div class="drop" data-service="${service ?? ''}">
  <span class="ic">${icon('up')}</span>
  <b>${t(service ? 'drop.title_update' : 'drop.title')}</b>
  <small>${t('drop.text')}</small>
  <div class="cta">
    <label class="btn primary">${icon('grid')} ${t('drop.folder')}<input type="file" class="pick" webkitdirectory hidden></label>
    <label class="btn ghost">${t('drop.files')}<input type="file" class="pick" multiple hidden></label>
  </div>
</div>`;

// Un valor guardado por una app, presentado para leerlo: campos con su nombre, fechas y wallets reconocibles.
function showValue(v, depth = 0) {
  if (v === null || v === undefined) return html`<span class="muted">—</span>`;
  if (typeof v === 'boolean') return html`<span class="tag ${v ? 'ok' : ''}">${t(v ? 'store.yes' : 'store.no')}</span>`;
  if (typeof v === 'number') return html`<span class="val num">${Number.isInteger(v) ? num(v) : v}</span>`;
  if (typeof v === 'string') return RE.wallet.test(v) ? who(v) : html`<span class="val">${v}</span>`;
  if (depth > 1) return html`<code class="tiny">${JSON.stringify(v)}</code>`;
  if (Array.isArray(v)) return v.length ? html`<ol class="vlist">${v.slice(0, 50).map((x) => html`<li>${showValue(x, depth + 1)}</li>`)}</ol>` : html`<span class="muted">${t('store.empty_list')}</span>`;
  // Un número con nombre de fecha (time, since, expires…) se muestra como fecha; el valor exacto queda en el JSON.
  const isDate = (k, x) => typeof x === 'number' && x > 1e12 && x < 1e13 && /time|since|created|expires|updated|at$/i.test(k);
  return html`<dl class="fields">${Object.entries(v).map(([k, x]) => html`<dt>${k}</dt><dd>${isDate(k, x) ? html`<span class="val">${when(x)}</span>` : showValue(x, depth + 1)}</dd>`)}</dl>`;
}

// La clave de una entrada: si lleva una wallet dentro (member:w…), se muestra con su nombre en vez de 65 caracteres.
function showKey(key) {
  const m = /^(.*?)(w[0-9a-f]{64})(.*)$/.exec(key);
  return m ? html`<code>${m[1]}</code>${who(m[2])}${m[3] ? html`<code>${m[3]}</code>` : ''}` : html`<code>${key}</code>`;
}

// Nodos a los que se puede apuntar un dominio. Para cada uno, los dos registros posibles, listos para copiar:
// un CNAME hacia el nombre del nodo o, si es el dominio principal (que no admite CNAME), un A hacia su dirección.
const copy = (value) => html`<button type="button" class="ghost small icon" data-act="copy" data-value="${value}" title="${t('common.copy')}">${icon('copy')}</button>`;
export const nodeList = (nodes, domain) => html`<div class="nodelist">${nodes.map((n) => html`<div class="nodeopt">
  <div class="row"><b>${n.host}</b><span class="tag ${n.https ? 'ok' : ''}">${t(n.https ? 'domains.nodes.https' : 'domains.nodes.nohttps')}</span>${n.self ? html`<span class="tag">${t('validators.this')}</span>` : ''}</div>
  <table class="dnsrows"><tr><th>${t('domains.rec.type')}</th><th>${t('domains.rec.name')}</th><th>${t('domains.rec.value')}</th></tr>
    ${/^[a-z0-9-]+\.[a-z]{2,24}$/.test(domain) ? '' : html`<tr><td><code>CNAME</code></td><td><code>${domain}</code></td><td><code>${n.host}</code> ${copy(n.host)}</td></tr>`}
    ${(n.ips ?? []).slice(0, 2).map((ip) => html`<tr><td><code>A</code></td><td><code>${domain}</code></td><td><code>${ip}</code> ${copy(ip)}</td></tr>`)}
  </table></div>`)}<p class="hint">${t('domains.nodes.apex')}</p></div>`;

// ── Lo que hay en una cartera, desglosado ────────────────────────────────────
// Además del saldo libre, una wallet puede tener tokens con condiciones, ofertas a medias, stake repartido entre
// nodos, rendimiento por cobrar y retiradas en espera. Todo eso es de la wallet, así que se muestra junto a su saldo
// (y no en la página Red, que es de la red). Cada bloque sale solo si tiene algo. Las acciones son las de flows.js.
export async function holdings(me, acc) {
  const p = st.S.params, now = Date.now();
  const [sv, queue, moves, locks, offered, offering, misses] = await Promise.all([
    node.api('stake?address=' + me), node.get('unbond:' + me, 'root'), node.get('moved:' + me, 'root'), node.get('locks:' + me, 'root'),
    node.list(`offer:${me}:`, 'root', 50), node.list(`offered:${me}:`, 'root', 50), node.get('misses', 'root')]);
  const stakes = Object.entries(sv.stakers).filter(([, each]) => each[me] > 0).map(([n, each]) => [n, each[me]]).sort((a, b) => b[1] - a[1]);
  const staked = stakes.reduce((sum, [, v]) => sum + v, 0);
  const pending = Object.values(sv.pending).reduce((a, b) => a + b, 0); // rendimiento acumulado y sin cobrar
  const leaving = queue ?? [];
  const moving = (moves ?? []).filter((e) => e.at > now);
  // Aviso de nodo que no rinde: lleva idleBlocks bloques seguidos sin figurar entre las firmas, durante idleHours.
  const idle = (n) => { const m = (misses ?? {})[n]; return m && m.n >= (p.idleBlocks ?? 20) && now - m.since >= (p.idleHours ?? 2) * 3600000; };
  // Tokens recibidos con condiciones: parados, en stake (nodo a nodo) y en la cola de retirada.
  const at = locks?.at ?? {};
  const lockedStaked = Object.values(at).reduce((a, b) => a + b, 0);
  const locked = locks ? locks.bal + lockedStaked + locks.unbonding : 0;
  const grants = (locks?.grants ?? []).filter((g) => g.until > now);
  const expired = locked - grants.reduce((sum, g) => sum + g.amount, 0); // lo que ya no está sujeto a ningún plazo
  // Ofertas de cesión pendientes: las que me han hecho (puedo aceptarlas o rechazarlas) y las que he hecho yo.
  const offersIn = offered.map((x) => ({ from: x.key.slice(x.key.lastIndexOf(':') + 1), ...x.value }));
  const offersOut = (await Promise.all(offering.map(async (x) => { const to = x.key.slice(x.key.lastIndexOf(':') + 1); return { to, ...(await node.get(`offer:${to}:${me}`, 'root')) }; }))).filter((o) => o.amount);
  const terms = (o) => (o.stake ? th('offers.terms.stake', { amount: money(o.amount), days: num(o.days), node: who(o.node) }) : t('offers.terms.hold', { amount: money(o.amount), days: num(o.days) }));
  const nodeLink = (n) => html`<a class="person" href="#/network/node/${n}" title="${n}">${avatar(n)}<span>${labelOf(n) ?? short(n)}</span></a>`;
  const title = (text, amount) => html`<div class="row htitle"><b>${text}</b><span class="grow"></span>${amount === undefined ? '' : html`<b class="num">${money(amount)}</b>`}</div>`;
  const line = (label, amount) => html`<div class="row line"><span class="grow">${label}</span><b class="num">${money(amount)}</b></div>`;

  const parts = [];
  if (locks) parts.push(html`<section class="hold" data-part="locks">
    ${title(t('locks.title'), locked)}
    <p class="hint">${t('locks.help')}</p>
    ${grants.map((g) => html`<div class="grant"><span class="tag">${t(g.stakeUntil > now ? 'grant.stake' : 'grant.hold')}</span> ${th(g.stakeUntil > now ? 'locks.row.stake' : 'locks.row.hold', { amount: money(g.amount), until: day(g.until), stake: day(g.stakeUntil), from: who(g.from) })}</div>`)}
    ${locks.bal > 0 ? line(t('locks.bal'), locks.bal) : ''}${lockedStaked > 0 ? line(t('locks.staked'), lockedStaked) : ''}${locks.unbonding > 0 ? line(t('locks.unbonding'), locks.unbonding) : ''}
    ${locks.bal > 0 || expired > 0 ? html`<div class="cta">${locks.bal > 0 ? html`<button class="primary small" data-act="stakeLocked" data-max="${locks.bal}">${t('locks.stake')}</button>` : ''}${expired > 0 ? html`<button class="ghost small" data-act="unlock">${t('locks.unlock')}</button>` : ''}</div>` : ''}
    <details class="help"><summary>${icon('spark')} ${t('hold.cond.q')}</summary><p>${t('hold.cond.a')}</p><p>${t('locks.rules')}</p></details>
  </section>`);
  if (offersIn.length || offersOut.length) parts.push(html`<section class="hold" data-part="offers">
    ${title(t('hold.offers'))}
    ${offersIn.map((o) => html`<div class="offer in"><span>${th('offers.in', { from: who(o.from) })} ${terms(o)} ${t('offers.in.help')}</span>
      <div class="cta"><button class="primary small" data-act="grantAccept" data-from="${o.from}">${t('offers.accept')}</button><button class="ghost small" data-act="grantDecline" data-from="${o.from}">${t('offers.decline')}</button></div></div>`)}
    ${offersOut.map((o) => html`<div class="offer out"><span>${th('offers.out', { to: who(o.to) })} ${terms(o)} ${t('hold.offers.out.help')}</span>
      <div class="cta"><button class="ghost small" data-act="grantCancel" data-to="${o.to}">${t('offers.cancel')}</button></div></div>`)}
  </section>`);
  if (stakes.length) parts.push(html`<section class="hold" data-part="stake">
    ${title(t('stake.yours'), staked)}
    <p class="hint">${t('stake.yours.help', { rate: p.rewardBps / 100, yearly: money(Math.floor((staked * p.rewardBps) / 10000)), weight: staked / st.S.supply.staked < 0.001 ? '< 0,1 %' : pct(staked, st.S.supply.staked) })}</p>
    ${stakes.map(([n, v]) => html`<div class="row line">${nodeLink(n)}${idle(n) ? html`<span class="tag burn">${t('validators.idle')}</span>` : ''}<span class="grow"></span><b class="num">${money(v)}</b></div>
      ${at[n] ? html`<small class="sub">${t('hold.stake.locked', { amount: money(at[n]) })}</small>` : ''}`)}
    ${stakes.some(([n]) => idle(n)) ? html`<p class="hint neg">${t('hold.stake.idle')}</p>` : ''}
    <a class="hint" href="#/network">${t('hold.stake.manage')}</a>
  </section>`);
  if (pending > 0) parts.push(html`<section class="hold" data-part="pending">
    ${title(t('acct.rewards'), pending)}
    <p class="hint">${t('stake.pending', { amount: money(pending) })}</p>
    <div class="cta"><button class="primary small" data-act="claim">${t('stake.claim')}</button></div>
  </section>`);
  if (leaving.length) parts.push(html`<section class="hold" data-part="leaving">
    ${title(t('validators.leaving'), leaving.reduce((sum, e) => sum + e.amount, 0))}
    <p class="hint">${t('hold.leaving.help', { days: p.unstakeDays ?? 3 })}</p>
    ${leaving.map((e) => html`<div class="row line"><b class="num">${money(e.amount)}</b><span class="grow"></span>${e.at <= now ? html`<span class="tag ok">${t('validators.ready')}</span>` : html`<small>${t('stake.from', { date: when(e.at) })}</small>`}</div>`)}
    ${leaving.some((e) => e.at <= now) ? html`<div class="cta"><button class="primary small" data-act="withdraw">${t('validators.withdraw')}</button></div>` : ''}
  </section>`);
  if (moving.length) parts.push(html`<section class="hold" data-part="moving">
    ${title(t('hold.moving'), moving.reduce((sum, e) => sum + e.amount, 0))}
    <p class="hint">${t('hold.moving.help')}</p>
    ${moving.map((e) => html`<div class="row line"><b class="num">${money(e.amount)}</b><span class="grow"></span><small>${t('hold.moving.until', { date: when(e.at) })}</small></div>
      <div class="row sub">${nodeLink(e.from)} ${icon('arrow')} ${nodeLink(e.to)}</div>`)}
  </section>`);
  // Total: lo libre, lo bloqueado sin aportar, todo el stake (libre o bloqueado) y lo que espera en la cola de retirada.
  const total = acc.balance + (locks?.bal ?? 0) + staked + leaving.reduce((sum, e) => sum + e.amount, 0);
  // Resumen para el inicio: una línea por concepto, y cuántas cosas esperan una decisión (el desglose está en Wallets).
  const brief = [];
  if (locks?.bal > 0) brief.push([t('locks.bal'), locks.bal]); // lo bloqueado que está en stake o en retirada ya cuenta en su línea
  if (staked > 0) brief.push([t('stake.yours'), staked]);
  if (pending > 0) brief.push([t('acct.rewards'), pending]);
  if (leaving.length) brief.push([t('validators.leaving'), leaving.reduce((sum, e) => sum + e.amount, 0)]);
  if (moving.length) brief.push([t('hold.moving'), moving.reduce((sum, e) => sum + e.amount, 0)]);
  const todo = offersIn.length + (pending > 0 ? 1 : 0) + (leaving.some((e) => e.at <= now) ? 1 : 0);
  return { total, brief, todo, card: parts.length ? html`<div class="card holdings" id="holdings">${parts}</div>` : '' };
}

// Pedir tokens (docs/adr/0049): solo existe si la red entrega algo (ajuste mayor que 0). Dice cuánto, y si ahora no
// se puede, por qué: la entrega de este intervalo ya se hizo (y desde cuándo vuelve a poderse), o el fondo está vacío.
function handoutCard() {
  const h = st.S.handout;
  if (!h || !(h.amount > 0)) return '';
  const state = h.pool < h.amount ? 'empty' : h.next > Date.now() ? 'wait' : 'ready';
  return html`<div class="card tip" id="handout" data-state="${state}">${icon('receive')}<span><b>${t('handout.title')}.</b> ${t('handout.text', { amount: money(h.amount), hours: num(h.hours) })}
    ${state === 'wait' ? html`<br><small id="handout-why">${t('handout.wait', { date: when(h.next) })}</small>` : state === 'empty' ? html`<br><small id="handout-why">${t('handout.empty')}</small>` : ''}</span>
    <button class="btn primary" data-act="handoutClaim" ${state === 'ready' ? '' : raw('disabled')}>${t('handout.title')}</button></div>`;
}

export const views = {
  async ''() {
    const S = st.S;
    const apps = await directory();
    const named = apps.filter((a) => a.names.length);
    const search = html`<form class="search" data-form="goto">${icon('search')}<input name="q" id="goto" placeholder="${t('home.search')}" autocomplete="off" autocapitalize="none" spellcheck="false"><button class="primary">${t('home.go')}</button></form>`;
    const appGrid = named.length
      ? html`<div class="apps" id="apps">${named.slice(0, 12).map(appCard)}</div><p class="hint" id="noapps" hidden>${t('home.none_match')} <a href="#/names">${t('home.want_name')}</a></p>`
      : html`<div class="card empty">${t('home.no_apps')} <a href="#/apps">${t('home.publish_first')}</a></div>`;

    // La última noticia del blog de la red, si lo hay (es una app aparte, con el nombre "blog").
    let news = '';
    try {
      const blog = await node.api('resolve/blog');
      if (blog.service && !blog.hidden) {
        const last = (await node.list('post:', blog.store, 1000)).reverse().find((x) => !x.hidden && !x.value.removed);
        if (last) news = html`<a class="card newsline" href="${window.blogHref('#/post/' + Number(last.key.slice(5)))}"><span class="tag">${t('foot.news')}</span><b>${last.value.title}</b><small>${day(last.value.time)}</small>${icon('arrow')}</a>`;
      }
    } catch { /* sin blog */ }

    // Primera vez: bienvenida y guía.
    if (!V.wallets().length) {
      return html`
        ${news}
        <section class="welcome">
          <span class="biglogo" role="img" aria-label="webchain"></span>
          <span class="eyebrow">${t('welcome.eyebrow')}</span>
          <h1>${t('welcome.title')}</h1>
          <p class="lead">${t('welcome.lead')}</p>
          <div class="cta"><button class="primary big" data-act="create">${t('welcome.create')}</button><button class="ghost big" data-act="have">${t('welcome.have')}</button></div>
          <small>${t('welcome.small')} <a href="#/principles">${t('welcome.principles')}</a></small>
        </section>
        <h2>${t('welcome.how')}</h2>${steps3('welcome.step', { n: num(S.validators.length) })}
        <h2>${t('welcome.basis')}</h2>
        <div class="facts">
          <div><b>${t('welcome.fact1.title', { n: num(S.validators.length) })}</b><span>${t('welcome.fact1.text')}</span></div>
          <div><b>${t('welcome.fact2.title')}</b><span>${th('welcome.fact2.text', { ledger: html`<a href="#/ledger">${t('nav.ledger').toLowerCase()}</a>` })}</span></div>
          <div><b>${t('welcome.fact3.title', { fee: money(feeHint()) })}</b><span>${t('welcome.fact3.text')}</span></div>
        </div>
        <h2>${t('welcome.look')}</h2><p class="hint">${t('welcome.look_hint')}</p>${search}${appGrid}
        <p class="hint"><a href="#/help/faq">${t('welcome.help')}</a> · <a href="#/about">${t('about.title')}</a></p>`;
    }

    const me = st.active;
    const acc = me ? await node.account(me.address) : null;
    const act = me ? (await node.api('activity?address=' + me.address)).items.slice(0, 6) : [];
    const mine = me ? apps.filter((a) => a.owner === me.address) : [];
    // Propuestas abiertas en las que esta wallet tiene voto y aún no lo ha dado.
    const votedIds = me && acc.staked > 0 ? (await node.get('voted:' + me.address, 'root')) ?? [] : [];
    const pending = me && acc.staked > 0 ? (await node.list('prop:', 'root', 200)).filter((p) => p.value.status === 'open' && !votedIds.includes(p.value.id) && !(p.value.votes && me.address in p.value.votes)) : [];
    const mineToo = me ? await holdings(me.address, acc) : null; // lo demás que tiene la wallet, además del saldo
    return html`
      <section class="go"><h1>${t('home.where')}</h1>${search}</section>
      ${news}
      ${pending.length ? html`<div class="card tip">${icon('users')}<span>${t('home.pending_votes', { n: pending.length })}</span><a class="btn" href="#/network/gov">${t('home.review')}</a></div>` : ''}
      ${handoutCard()}
      ${me && acc.balance === 0 && !acc.staked && !(S.handout?.amount > 0) ? html`<div class="card tip">${icon('receive')}<span><b>${t('home.empty.title')}</b> ${t('home.empty.text', { token: sym() })}</span><button class="btn" data-act="receive">${t('home.empty.cta')}</button></div>` : ''}
      <div class="split">
        <div><h2>${t('nav.apps')}</h2>${appGrid}<p class="hint"><a href="#/apps">${t('home.all_apps')}</a> · <a href="#/apps">${t('home.publish_yours')}</a></p></div>
        <aside>
          <h2>${t('home.your_wallet')}</h2>
          ${me ? html`<div class="card balance">
            <a class="person" href="#/wallets">${avatar(me.address)}<span>${me.label}</span>${hwTag(me.address)}</a>
            ${mineToo.card ? html`<small>${t('hold.free')}</small>` : ''}
            <div class="big"><span data-count="${acc.balance}">${cred(acc.balance)}</span> <small>${sym()}</small></div>
            <div class="cta"><button class="primary" data-act="send">${icon('send')} ${t('common.send')}</button><button class="ghost" data-act="receive">${icon('receive')} ${t('common.receive')}</button></div>
            ${mineToo.card ? html`<div class="brief" id="brief">
              ${mineToo.brief.map(([label, amount]) => html`<div class="row"><span class="grow">${label}</span><b class="num">${money(amount)}</b></div>`)}
              ${mineToo.brief.length ? html`<div class="row"><span class="grow">${t('home.total')}</span><b class="num">${money(mineToo.total)}</b></div>` : ''}
              ${mineToo.todo ? html`<a class="todo" id="todo" href="#/wallets/detail">${t('home.todo', { n: mineToo.todo })}</a>` : ''}
            </div>` : ''}
            <div class="more">
              ${mineToo.card ? html`<a class="btn ghost small" id="seedetail" href="#/wallets/detail">${t('home.detail')}</a>` : ''}
              <a class="btn ghost small" id="allwallets" href="#/wallets">${icon('wallet')} ${t('home.all_wallets')}</a>
            </div>
            <a class="hint" href="#/address/${me.address}">${t('home.see_moves')}</a>
          </div>` : html`<div class="card balance locked">
            <span class="ic">${icon('lock')}</span><b>${t('home.locked.title')}</b><p class="hint">${t('home.locked.text')}</p>
            <button class="primary" data-act="use" data-address="${V.remembered() ?? V.wallets()[0].address}">${t('pw.unlock')}</button></div>`}
          ${mine.length ? html`<h2>${t('apps.yours')}</h2><div class="apps one">${mine.map(appCard)}</div>` : ''}
        </aside>
      </div>
      ${me ? html`<h2>${t('home.activity')}</h2>${feed(act, t('home.no_activity'), me.address)}` : ''}`;
  },

  async apps() {
    const apps = await directory();
    const mine = st.active ? apps.filter((a) => a.owner === st.active.address) : [];
    return html`
      <div class="head"><div><h1>${t('nav.apps')}</h1><p class="lead">${t('apps.lead')}</p></div><a class="btn" href="#/dev">${icon('file')} ${t('apps.docs')}</a></div>
      <h2>${t('apps.publish')}</h2>
      ${dropzone()}
      <p class="hint">${th('apps.publish_hint', { price: money(st.S.params.storagePerKb), max: num(st.S.params.maxZipKb), docs: html`<a href="#/dev">${t('apps.docs_link')}</a>` })}</p>
      ${mine.length ? html`<h2>${t('apps.yours')}</h2><div class="apps">${mine.map((a) => html`<a class="app solo" href="#/app/${a.id}">${appIcon(a.id, 'lg')}<span class="what"><b>${a.title ?? a.label}</b><small>${t('apps.version', { n: a.version })} · ${a.names.length ? `${location.host}/${a.names[0]}` : t('apps.name_it')}</small></span>${icon('gear')}</a>`)}</div>` : ''}
      ${mine.length ? html`<div class="card tip" id="newstore">${icon('grid')}<span><b>${t('store.create')}</b> ${t('store.create.help', { price: money(st.S.params.storeCreate) })}</span><button type="button" class="ghost" data-act="storeCreate">${icon('plus')} ${t('store.create')}</button></div>` : ''}
      <h2>${t('apps.all')}</h2>
      <p class="hint"><a href="#/find">${icon('search')} ${t('home.find_all')}</a></p>
      ${apps.length ? html`<div class="apps">${apps.map(appCard)}</div>` : html`<div class="card empty">${t('apps.none')}</div>`}`;
  },

  async app(id) {
    const v = RE.service.test(id ?? '') ? await node.get('svc:' + id, 'root') : null;
    if (!v) return notFound();
    const [act, apps, acc, doms] = await Promise.all([node.api('activity?service=' + id), directory(), node.account(id), node.list('dom:', 'root', 1000)]);
    const domains = [...new Set(doms.filter((d) => d.value.target === id && (d.value.expires > Date.now() || d.value.auto)).map((d) => d.key.slice(4, d.key.lastIndexOf(':'))))];
    const names = apps.names.filter((n) => n.target === id).map((n) => n.name);
    const isRoot = id === 'root';
    const mine = st.active?.address === v.owner;
    const path = `/${names[0] ?? id}/`;
    const card = manifests.get(id) ?? {};
    const gone = card.hidden;
    return html`
      ${crumbs([[t('nav.apps'), '#/apps'], [isRoot ? t('app.root') : card.title ?? names[0] ?? short(id)]])}
      <div class="head"><div class="title">${appIcon(id, 'xl')}<div><h1>${isRoot ? t('app.root') : card.title ?? names[0] ?? t('app.unnamed')}</h1><p class="lead">${card.description ?? html`<span class="mono">${id}</span>`}</p></div></div>
        ${isRoot || gone ? '' : html`<a class="btn primary" href="${path}">${t('common.open')} ${icon('arrow')}</a>`}</div>
      ${gone ? html`<div class="card tip warn">${icon('shield')}<span>${t(v.erased ? 'erase.gone.app' : 'mod.gone.app')}</span><a class="btn" href="#/network/mod">${t('mod.see')}</a></div>` : ''}
      ${mine && !card.title && !isRoot ? html`<div class="card tip">${icon('spark')}<span>${th('app.no_card', { file: html`<code>app.json</code>` })}</span><a class="btn" href="#/dev">${t('apps.docs')}</a></div>` : ''}
      ${mine && !names.length ? html`<div class="card tip">${icon('tag')}<span>${th('app.tip', { url: html`<code>${location.host}${path}</code>` })}</span><a class="btn" href="#/names">${t('app.rent_name')}</a></div>` : ''}
      <div class="card"><dl class="kv">
        ${isRoot ? '' : html`<dt>${t('app.address')}</dt><dd>${[...names, id].map((n) => html`<a href="/${n}/">${location.host}/${n}/</a><br>`)}</dd>`}
        ${domains.length ? html`<dt>${t('app.domains')}</dt><dd>${domains.map((d) => html`<a href="#/find/${d}">${d}</a><br>`)}</dd>` : ''}
        <dt>${t('app.by')}</dt><dd>${isRoot ? html`<a href="#/network/gov">${t('app.by_gov')}</a>` : who(v.owner)}</dd>
        <dt>${t('app.version')}</dt><dd>${v.version} · ${num(v.size)} bytes</dd>
        ${isRoot ? '' : html`<dt>${t('app.balance')}</dt><dd>${money(acc.balance)}<small>${t('app.balance.help')}</small></dd>`}
        <dt>${t('app.data')}</dt><dd>${v.stores.map((d) => html`<a class="btn small" href="#/store/${d}">${icon('eye')} ${t('app.see_data')}</a> `)}${mine && !isRoot && !gone ? html`<button type="button" class="ghost small" data-act="storeCreate" data-service="${id}">${icon('plus')} ${t('store.create')}</button><small>${t('store.create.help', { price: money(st.S.params.storeCreate) })}</small>` : ''}</dd>
        <dt>${t('app.code')}</dt><dd class="mono tiny">${v.codeHash}<small>${t('app.code.help')}</small></dd></dl>
      </div>
      ${mine ? html`<h2>${t('app.new_version')}</h2>${dropzone(id)}` : ''}
      ${isRoot || gone ? '' : html`<div class="cta"><button type="button" class="ghost small" data-act="report" data-kind="service" data-id="${id}">${icon('shield')} ${t('mod.report.app')}</button></div>`}
      <h2>${t('common.activity')}</h2>${feed(act.items, t('app.no_activity'))}`;
  },

  async names() {
    const apps = await directory();
    const me = st.active?.address;
    const mine = me ? apps.names.filter((n) => n.owner === me) : [];
    const myApps = me ? apps.filter((a) => a.owner === me) : [];
    const p = st.S.params;
    // Dominios propios de esta wallet, con lo que dice su DNS ahora mismo.
    const myDomains = me ? (await node.list('dom:', 'root', 1000)).filter((d) => d.key.endsWith(':' + me)).map((d) => ({ domain: d.key.slice(4, -(me.length + 1)), ...d.value })).filter((d) => d.expires > Date.now() || d.auto) : [];
    const nodes = myDomains.length ? (await node.api('nodes').catch(() => ({ nodes: [] }))).nodes : [];
    const dnsOf = Object.fromEntries(await Promise.all(myDomains.map(async (d) => [d.domain, await node.api('domain/' + d.domain).catch(() => null)])));
    // A dónde lleva un nombre o un dominio: la app, con su icono y su título, y un botón para elegir otra.
    const targetPick = (what, id, current) => html`<div class="row target">
      ${current ? html`<span class="grow">${t('names.goes_to')} ${appLink(current)}</span>` : html`<span class="grow neg">${t('names.unpointed')}</span>`}
      <button type="button" class="${current ? 'ghost' : 'primary'} small" data-act="pickTarget" data-what="${what}" data-id="${id}" data-current="${current ?? ''}">${t(current ? 'names.change_target' : 'names.choose_target')}</button></div>`;
    return html`
      <h1>${t('nav.names')}</h1><p class="lead">${th('names.lead', { url: html`<code>${location.host}/${t('names.example')}</code>` })}</p>
      <form class="card rent" data-form="rent">
        <div class="search">${icon('tag')}<input name="name" id="name-input" placeholder="${t('names.placeholder')}" autocomplete="off" autocapitalize="none" spellcheck="false" required></div>
        <div class="row">
          <label class="field narrow"><span>${t('names.days')}</span><input name="days" id="name-days" type="number" min="1" max="365" value="30" required></label>
          <label class="check"><input name="auto" type="checkbox" checked><span>${t('names.auto')}</span></label>
          <span class="grow hint" id="name-status">${t('names.rule')}</span>
          <button class="primary">${t('names.rent')}</button>
        </div>
      </form>
      <p class="hint">${t('names.prices', { long: money(p.nameLong), mid: money(p.nameMid), short: money(p.nameShort) })}</p>
      ${help('help.names')}
      ${mine.length ? html`<h2>${t('names.yours')}</h2>${mine.map((n) => html`<div class="card name ${n.target ? '' : 'todo'}">
        <div class="what"><a href="/${n.name}/"><b>${location.host}/${n.name}</b></a><small>${t('names.until', { date: day(n.expires) })} · ${t(n.auto ? 'names.renews' : 'names.no_renew')}${n.target ? '' : html` · <b class="neg">${t('names.unpointed')}</b>`}</small></div>
        ${targetPick('name', n.name, n.target)}
        <div class="row"><button class="ghost small" data-act="auto" data-name="${n.name}" data-auto="${n.auto ? '' : '1'}">${t(n.auto ? 'names.stop_auto' : 'names.start_auto')}</button><button class="ghost small" data-act="renew" data-name="${n.name}">${t('names.add_days')}</button></div>
      </div>`)}${myApps.length ? '' : html`<p class="hint">${t('names.no_apps')} <a href="#/apps">${t('home.publish_first')}</a></p>`}` : ''}
      <h2>${t('domains.title')}</h2>
      <p class="lead">${t('domains.lead')}</p>
      <div class="card tip">${icon('globe')}<span><b>${t('domains.add.title')}</b> ${t('domains.add.how')}</span><button type="button" class="primary" data-act="addDomain">${icon('plus')} ${t('domains.add.title')}</button></div>
      <p class="hint">${t('domains.price', { price: money(p.domainDay ?? 50000) })}</p>
      ${help('help.domains')}
      ${myDomains.map((d) => { const info = dnsOf[d.domain]; const ok = info?.claims.some((c) => c.owner === me && c.verified); const live = ok && d.target; return html`<div class="card domain ${live ? '' : 'todo'}">
        <div class="row"><div class="what"><a href="http://${d.domain}/" target="_blank" rel="noopener"><b>${d.domain}</b></a><small>${t('names.until', { date: day(d.expires) })} · ${t(d.auto ? 'names.renews' : 'names.no_renew')}</small></div>
          <span class="tag ${live ? 'ok' : 'burn'}">${t(live ? 'domains.live' : ok ? 'domains.no_target' : 'domains.pending')}</span></div>
        ${(() => { const served = nodes.find((n) => n.url === info?.pointsTo); return html`<ul class="checks">
          ${(() => {
            // La titularidad consta en el libro: dos nodos consultaron el DNS y anotaron lo que vieron.
            const mineClaim = info?.claims.find((c) => c.owner === me);
            const chk = mineClaim?.check;
            const seen = chk ? [...new Set([...chk.yes, ...chk.no].flatMap((a) => a.seen))] : [];
            const state = ok ? 'ok' : chk?.open ? 'wait' : chk && chk.ok === false ? 'failed' : 'todo';
            return html`<li class="${ok ? 'ok' : 'todo'}">${icon(ok ? 'check' : 'spark')}<span><b>${t('domains.check.txt.' + state, { yes: chk?.yes.length ?? 0, need: chk?.need ?? 2 })}</b>
              ${ok ? html`<small>${th('domains.check.by', { nodes: (mineClaim.verifiedBy ?? []).map((n) => who(n)), date: day(mineClaim.verifiedAt) })}</small>` : html`<small><code>_webchain.${d.domain}</code> TXT <code>webchain=${me}</code> <button type="button" class="ghost small icon" data-act="copy" data-value="webchain=${me}">${icon('copy')}</button></small>
                ${state === 'failed' ? html`<small>${t('domains.check.seen', { txt: seen.join(' · ') || '—' })}</small>` : ''}
                ${state === 'wait' ? '' : html`<small><button type="button" class="primary small" data-act="domainCheck" data-domain="${d.domain}">${t('domains.check.ask', { fee: money(info?.fee ?? p.domainCheckFee ?? 100000) })}</button></small>`}`}</span></li>`;
          })()}
          <li class="${served ? 'ok' : 'todo'}">${icon(served ? 'check' : 'spark')}<span><b>${served ? t('domains.check.point.ok', { node: served.host }) : t('domains.check.point.todo')}</b>${served ? '' : html`<small>${t('domains.nodes.help', { domain: d.domain })}</small>${nodeList(nodes, d.domain)}`}</span></li>
          <li class="${served?.https ? 'ok' : 'todo'}">${icon(served?.https ? 'lock' : 'spark')}<span><b>${t(served?.https ? 'domains.check.https.ok' : served ? 'domains.check.https.no' : 'domains.check.https.wait', { node: served?.host ?? '' })}</b></span></li>
        </ul>`; })()}
        ${targetPick('domain', d.domain, d.target)}
        <div class="row"><button class="ghost small" data-act="dauto" data-domain="${d.domain}" data-auto="${d.auto ? '' : '1'}">${t(d.auto ? 'names.stop_auto' : 'names.start_auto')}</button><button class="ghost small" data-act="drenew" data-domain="${d.domain}">${t('names.add_days')}</button></div>
      </div>`; })}
      <h2>${t('names.all')}</h2>
      ${table([t('col.name'), t('names.goes_to'), t('col.owner'), t('names.col_until')], apps.names.map((n) => [html`<a href="/${n.name}/"><b>${n.name}</b></a>`, n.target ? appLink(n.target) : '—', who(n.owner), html`${day(n.expires)}${n.auto ? ` · ${t('names.renews')}` : ''}`]), t('names.none'))}`;
  },

  // Los datos de una app: agrupados por tipo de clave, con buscador, y cada valor presentado para leerlo.
  async store(id, group) {
    const meta = RE.service.test(id ?? '') || /^d[0-9a-f]{24}$/.test(id ?? '') ? await node.get('store:' + id, 'root') : null;
    if (!meta) return notFound();
    let all;
    try { all = await node.list('', id, 1000); } catch (e) { if (e.code !== 'hidden') throw e; return html`${crumbs([[t('nav.apps'), '#/apps'], [t('store.title')]])}<div class="card tip warn">${icon('shield')}<span>${t('mod.gone.app')}</span><a class="btn" href="#/network/mod">${t('mod.see')}</a></div>`; }
    const groupOf = (key) => (key.includes(':') ? key.split(':')[0] : t('store.loose'));
    const groups = new Map();
    for (const i of all) groups.set(groupOf(i.key), (groups.get(groupOf(i.key)) ?? 0) + 1);
    const items = group ? all.filter((i) => groupOf(i.key) === group) : all;
    const app = meta.services[0];
    return html`
      ${crumbs([[t('nav.apps'), '#/apps'], [short(app), '#/app/' + app], [t('store.title')]])}
      <h1>${t('store.title')}</h1><p class="lead">${t('store.lead')} ${meta.services.map((s) => html`${appLink(s)} `)}</p>
      ${all.length ? html`
        <div class="chips filter">
          <a class="chip ${group ? '' : 'on'}" href="#/store/${id}">${t('store.all')} <small>${num(all.length)}</small></a>
          ${[...groups].sort().map(([g, n]) => html`<a class="chip ${group === g ? 'on' : ''}" href="#/store/${id}/${encodeURIComponent(g)}">${g} <small>${num(n)}</small></a>`)}
        </div>
        <div class="search slim">${icon('search')}<input id="store-filter" placeholder="${t('store.filter')}" autocomplete="off" spellcheck="false"></div>
        <div class="records" id="records">${items.slice(0, 300).map((i) => html`<div class="card record" data-text="${`${i.key} ${JSON.stringify(i.value)}`.toLowerCase()}">
          <div class="rkey">${showKey(i.key)}</div><div class="rval">${i.hidden ? html`<span class="tag burn">${t('mod.gone.record')}</span>` : showValue(i.value)}</div>
          ${i.hidden ? '' : html`<div class="ractions"><details><summary>JSON</summary><pre>${JSON.stringify(i.value, null, 2)}</pre></details>
            <button type="button" class="ghost small" data-act="report" data-kind="record" data-id="${id}" data-key="${i.key}" title="${t('mod.report.record')}">${icon('shield')} ${t('find.report')}</button></div>`}</div>`)}</div>
        <p class="hint" id="no-records" hidden>${t('store.no_match')}</p>
        ${items.length > 300 ? html`<p class="hint">${t('store.first', { n: 300, total: num(items.length) })}</p>` : ''}`
    : html`<div class="card empty">${t('store.empty')}</div>`}
      <p><a class="hint" href="/_/api/store/${id}?limit=1000" target="_blank" rel="noopener">${icon('file')} ${t('ledger.raw')}</a></p>`;
  },
};
// La ficha de un dominio: de quién es, a qué app lleva, hasta cuándo y si ya funciona.
views.domain = async (host) => {
  const info = await node.api(`domain/${encodeURIComponent(host)}?fresh=1`).catch(() => null);
  const claims = (info?.claims ?? []).filter((c) => c.live);
  if (!info || !claims.length) return notFound();
  await directory();
  return html`${crumbs([[t('nav.names'), '#/names'], [host]])}
    <h1>${host}</h1>
    ${info.withdrawn ? html`<div class="card tip warn">${icon('shield')}<span>${t('mod.gone.domain')}</span><a class="btn" href="#/network/mod">${t('mod.see')}</a></div>` : ''}
    ${claims.map((c) => html`<div class="card"><dl class="kv">
      <dt>${t('domain.owner')}</dt><dd>${who(c.owner)}</dd>
      <dt>${t('names.goes_to')}</dt><dd>${c.target ? appLink(c.target) : t('names.unpointed')}</dd>
      <dt>${t('domain.until')}</dt><dd>${day(c.expires)} · ${t(c.auto ? 'names.renews' : 'names.no_renew')}</dd>
      <dt>${t('domain.verified')}</dt><dd><span class="tag ${c.verified ? 'ok' : 'burn'}">${t(c.verified ? 'domain.verified.yes' : 'domain.verified.no')}</span></dd>
      ${c.check ? html`<dt>${t('domain.checks')}</dt><dd>${[...c.check.yes.map((a) => [a, true]), ...c.check.no.map((a) => [a, false])].map(([a, yes]) => html`<div>${who(a.node)} · ${when(a.time)} · <span class="tag ${yes ? 'ok' : 'burn'}">${t(yes ? 'domain.saw.yes' : 'domain.saw.no')}</span> <code class="tiny">${a.seen.join(' · ') || '—'}</code></div>`)}${c.check.open ? html`<div class="hint">${t('domains.check.txt.wait', { yes: c.check.yes.length, need: c.check.need })}</div>` : ''}</dd>` : ''}
      <dt>${t('domain.served')}</dt><dd>${info.pointsTo ? html`<span class="tag ok">${t('domain.served.yes')}</span> <code>${info.pointsTo}</code>` : html`<span class="tag">${t('domain.served.no')}</span>`}</dd></dl>
      ${c.verified && c.target && info.pointsTo ? html`<div class="cta"><a class="btn primary" href="//${host}/" target="_blank" rel="noopener">${t('domain.open', { host })}</a></div>` : ''}</div>`)}
    ${info.withdrawn ? '' : html`<p class="hint">${t('domain.recheck.help', { fee: money(info.fee ?? 100000) })} ${claims.map((c) => html`<button type="button" class="ghost small" data-act="domainCheck" data-domain="${host}" data-wallet="${c.owner}">${t('domain.recheck')}</button>`)}</p>
      <p class="hint"><a href="#/network/mod" data-act="report" data-kind="domain" data-id="${host}">${icon('shield')} ${t('mod.report.domain')}</a></p>`}`;
};
views.service = views.app;

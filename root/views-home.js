// Vistas para USAR la red: portada, apps y nombres.
import * as V from './vault.js';
import { t } from './i18n.js';
import { html, raw, icon, avatar } from './ui.js';
import { node, st, RE, sym, num, cred, money, short, day, feeHint, th, who, appLink, feed, appCard, table, notFound, directory } from './state.js';

const steps3 = (prefix, vars = {}) => html`<div class="steps3">${[1, 2, 3].map((n) => html`<div class="card"><span class="n">${n}</span><b>${t(`${prefix}.${n}.title`)}</b><p>${th(`${prefix}.${n}.text`, vars)}</p></div>`)}</div>`;

export const views = {
  async ''() {
    const S = st.S;
    const apps = await directory();
    const named = apps.filter((a) => a.names.length);
    const search = html`<form class="search" data-form="goto">${icon('search')}<input name="q" id="goto" placeholder="${t('home.search')}" autocomplete="off" autocapitalize="none" spellcheck="false"><button class="primary">${t('home.go')}</button></form>`;
    const appGrid = named.length
      ? html`<div class="apps" id="apps">${named.slice(0, 12).map(appCard)}</div><p class="hint" id="noapps" hidden>${t('home.none_match')} <a href="#/names">${t('home.want_name')}</a></p>`
      : html`<div class="card empty">${t('home.no_apps')} <a href="#/apps">${t('home.publish_first')}</a></div>`;

    // Primera vez: bienvenida y guía.
    if (!V.wallets().length) {
      return html`
        <section class="welcome">
          <span class="eyebrow">${t('welcome.eyebrow')}</span>
          <h1>${t('welcome.title')}</h1>
          <p class="lead">${t('welcome.lead')}</p>
          <div class="cta"><button class="primary big" data-act="create">${t('welcome.create')}</button><button class="ghost big" data-act="have">${t('welcome.have')}</button></div>
          <small>${t('welcome.small')}</small>
        </section>
        <h2>${t('welcome.how')}</h2>${steps3('welcome.step', { n: num(S.validators.length) })}
        <h2>${t('welcome.basis')}</h2>
        <div class="facts">
          <div><b>${t('welcome.fact1.title', { n: num(S.validators.length) })}</b><span>${t('welcome.fact1.text')}</span></div>
          <div><b>${t('welcome.fact2.title')}</b><span>${th('welcome.fact2.text', { ledger: html`<a href="#/ledger">${t('nav.ledger').toLowerCase()}</a>` })}</span></div>
          <div><b>${t('welcome.fact3.title', { fee: money(feeHint()) })}</b><span>${t('welcome.fact3.text')}</span></div>
        </div>
        <h2>${t('welcome.look')}</h2><p class="hint">${t('welcome.look_hint')}</p>${search}${appGrid}`;
    }

    const me = st.active;
    const acc = me ? await node.account(me.address) : null;
    const act = me ? (await node.api('activity?address=' + me.address)).items.slice(0, 6) : [];
    const mine = me ? apps.filter((a) => a.owner === me.address) : [];
    // Propuestas abiertas en las que esta wallet tiene voto y aún no lo ha dado.
    const pending = me && acc.staked > 0 ? (await node.list('prop:', 'root', 200)).filter((p) => p.value.status === 'open' && !(me.address in p.value.votes)) : [];
    return html`
      <section class="go"><h1>${t('home.where')}</h1>${search}</section>
      ${pending.length ? html`<div class="card tip">${icon('users')}<span>${t('home.pending_votes', { n: pending.length })}</span><a class="btn" href="#/network/gov">${t('home.review')}</a></div>` : ''}
      <div class="split">
        <div><h2>${t('nav.apps')}</h2>${appGrid}<p class="hint"><a href="#/apps">${t('home.all_apps')}</a> · <a href="#/apps" data-act="publish">${t('home.publish_yours')}</a></p></div>
        <aside>
          <h2>${t('home.your_wallet')}</h2>
          ${me ? html`<div class="card balance">
            <a class="person" href="#/wallets">${avatar(me.address)}<span>${me.label}</span></a>
            <div class="big"><span data-count="${acc.balance}">${cred(acc.balance)}</span> <small>${sym()}</small></div>
            ${acc.staked ? html`<small>${th('home.staked', { amount: money(acc.staked), link: html`<a href="#/network">${t('home.staked_link')}</a>` })}</small>` : ''}
            <div class="cta"><button class="primary" data-act="send">${icon('send')} ${t('common.send')}</button><button class="ghost" data-act="receive">${icon('receive')} ${t('common.receive')}</button></div>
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
      <div class="head"><div><h1>${t('nav.apps')}</h1><p class="lead">${t('apps.lead')}</p></div><button class="primary" data-act="publish">${icon('plus')} ${t('apps.publish')}</button></div>
      ${mine.length ? html`<h2>${t('apps.yours')}</h2><div class="apps">${mine.map((a) => html`<a class="app" href="#/app/${a.id}">${avatar(a.id, 'sq lg')}<span class="what"><b>${a.label}</b><small>${t('apps.version', { n: a.version })} · ${a.names.length ? `${location.host}/${a.names[0]}` : t('apps.name_it')}</small></span>${icon('gear')}</a>`)}</div>` : ''}
      <h2>${t('apps.all')}</h2>
      ${apps.length ? html`<div class="apps">${apps.map(appCard)}</div>` : html`<div class="card empty">${t('apps.none')}</div>`}
      <h2>${t('apps.how')}</h2>${steps3('apps.step', { price: money(st.S.params.storagePerKb), index: html`<code>index.html</code>`, logic: html`<code>logic.js</code>` })}`;
  },

  async app(id) {
    const v = RE.service.test(id) ? await node.get('svc:' + id, 'root') : null;
    if (!v) return notFound();
    const [act, apps] = await Promise.all([node.api('activity?service=' + id), directory()]);
    const names = apps.names.filter((n) => n.target === id).map((n) => n.name);
    const isRoot = id === 'root';
    const mine = st.active?.address === v.owner;
    const path = `/${names[0] ?? id}/`;
    return html`
      <div class="head"><div class="title">${avatar(id, 'sq xl')}<div><h1>${isRoot ? t('app.root') : names[0] ?? t('app.unnamed')}</h1><p class="lead mono">${id}</p></div></div>
        ${isRoot ? '' : html`<a class="btn primary" href="${path}">${t('common.open')} ${icon('arrow')}</a>`}</div>
      ${mine && !names.length ? html`<div class="card tip">${icon('tag')}<span>${th('app.tip', { url: html`<code>${location.host}${path}</code>` })}</span><a class="btn" href="#/names">${t('app.rent_name')}</a></div>` : ''}
      <div class="card"><dl class="kv">
        ${isRoot ? '' : html`<dt>${t('app.address')}</dt><dd>${[...names, id].map((n) => html`<a href="/${n}/">${location.host}/${n}/</a><br>`)}</dd>`}
        <dt>${t('app.by')}</dt><dd>${isRoot ? html`<a href="#/network/gov">${t('app.by_gov')}</a>` : who(v.owner)}</dd>
        <dt>${t('app.version')}</dt><dd>${v.version} · ${num(v.size)} bytes</dd>
        <dt>${t('app.code')}</dt><dd class="mono tiny">${v.codeHash}</dd>
        <dt>${t('app.data')}</dt><dd>${v.stores.map((d) => html`<a href="#/store/${d}">${t('app.see_data')}</a> `)}</dd></dl>
        ${mine ? html`<div class="cta"><button class="ghost" data-act="publish" data-service="${id}">${icon('up')} ${t('app.new_version')}</button></div>` : ''}
      </div>
      <h2>${t('common.activity')}</h2>${feed(act.items, t('app.no_activity'))}`;
  },

  async names() {
    const apps = await directory();
    const me = st.active?.address;
    const mine = me ? apps.names.filter((n) => n.owner === me) : [];
    const myApps = me ? apps.filter((a) => a.owner === me) : [];
    const p = st.S.params;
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
      ${mine.length ? html`<h2>${t('names.yours')}</h2>${mine.map((n) => html`<div class="card name">
        <div class="what"><a href="/${n.name}/"><b>${location.host}/${n.name}</b></a><small>${t('names.until', { date: day(n.expires) })} · ${t(n.auto ? 'names.renews' : 'names.no_renew')}</small></div>
        <form class="row" data-form="point"><input type="hidden" name="name" value="${n.name}">
          <select name="target" aria-label="${t('names.points_to')}"><option value="">${t('names.no_target')}</option>${myApps.map((a) => html`<option value="${a.id}" ${n.target === a.id ? raw('selected') : ''}>${a.label === n.name ? short(a.id) : a.label}</option>`)}
          ${n.target && !myApps.some((a) => a.id === n.target) ? html`<option value="${n.target}" selected>${short(n.target)}</option>` : ''}</select>
          <button class="ghost small">${t('names.point')}</button></form>
        <div class="row"><button class="ghost small" data-act="auto" data-name="${n.name}" data-auto="${n.auto ? '' : '1'}">${t(n.auto ? 'names.stop_auto' : 'names.start_auto')}</button><button class="ghost small" data-act="renew" data-name="${n.name}">${t('names.add_days')}</button></div>
      </div>`)}${myApps.length ? '' : html`<p class="hint">${t('names.no_apps')} <a href="#/apps">${t('home.publish_first')}</a></p>`}` : ''}
      <h2>${t('names.all')}</h2>
      ${table([t('col.name'), t('names.goes_to'), t('col.owner'), t('names.col_until')], apps.names.map((n) => [html`<a href="/${n.name}/"><b>${n.name}</b></a>`, n.target ? appLink(n.target) : '—', who(n.owner), html`${day(n.expires)}${n.auto ? ` · ${t('names.renews')}` : ''}`]), t('names.none'))}`;
  },

  async store(id, prefix = '') {
    const meta = await node.get('store:' + id, 'root');
    if (!meta) return notFound();
    const items = await node.list(decodeURIComponent(prefix), id, 200);
    return html`
      <h1>${t('store.title')}</h1><p class="lead">${t('store.lead')} ${meta.services.map((s) => html`${appLink(s)} `)}</p>
      <div class="card flush"><table><tr><th>${t('store.key')}</th><th>${t('store.value')}</th></tr>${items.map((i) => html`<tr><td class="mono">${i.key}</td><td class="wrap mono">${JSON.stringify(i.value)}</td></tr>`)}</table>
      ${items.length ? '' : html`<div class="empty">${t('store.empty')}</div>`}</div>
      ${items.length === 200 ? html`<p class="hint">${t('store.first200')}</p>` : ''}`;
  },
};
views.service = views.app;

// Web del servicio root: arranque, navegación, idioma y tema. Todo se ejecuta en el navegador.
//   state.js   datos compartidos y cómo se muestran    flows.js   lo que el usuario puede hacer
//   views-*.js cada pantalla                           i18n/      los textos, por idioma
import * as V from './vault.js';
import { t, getLang, setLang, LANGS } from './i18n.js';
import { $, $$, html, raw, out, icon, avatar, note, closeDialog, copyText, countUp } from './ui.js';
import { when, node, st, RE, sym, num, cred, money, short, feeHint, holdFor, feeQuote, errOf, notFound, manifests, appIcon, hwTag } from './state.js';
import { forms, acts, signAndSend, sendMany, publishFiles, filesFromDrop, filesFromInput, lockIfExpired } from './flows.js';
import { views as home } from './views-home.js';
import { views as ledger } from './views-ledger.js';
import { views as network } from './views-network.js';
import { views as helpViews } from './views-help.js';
import { views as findViews } from './views-find.js';
import { views as apiViews } from './views-api.js';
import { views as docsViews } from './views-docs.js';

const views = { ...home, ...ledger, ...network, ...helpViews, ...findViews, ...apiViews, ...docsViews };
const prefs = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } },
};

// ── Idioma y tema ───────────────────────────────────────────────────────────
{
  const q = new URLSearchParams(location.search);
  if (q.get('lang') && LANGS[q.get('lang')]) prefs.set('wc.lang', q.get('lang'));
  if (['light', 'dark'].includes(q.get('theme'))) prefs.set('wc.theme', q.get('theme'));
  if (q.has('lang') || q.has('theme')) { q.delete('lang'); q.delete('theme'); history.replaceState(null, '', location.pathname + (q.size ? '?' + q : '') + location.hash); }
}
await setLang(prefs.get('wc.lang'), navigator.languages ?? [], navigator.language);
document.documentElement.lang = getLang();
function applyTheme() {
  const theme = prefs.get('wc.theme'); // "light" | "dark" | null (el del sistema)
  if (theme) document.documentElement.dataset.theme = theme; else delete document.documentElement.dataset.theme;
}
applyTheme();
const isDark = () => (prefs.get('wc.theme') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';

// ── Acciones ────────────────────────────────────────────────────────────────
async function run(btn, fn) {
  if (btn) btn.disabled = true;
  let repaint = true;
  try {
    await fn();
  } catch (e) {
    if (e.message === 'keep') repaint = false;
    else if (e.message !== 'cancel') note('bad', e.message);
  } finally {
    closeDialog();
    if (btn?.isConnected) btn.disabled = false;
    if (repaint) await refresh(false);
  }
}
document.addEventListener('submit', (ev) => {
  const f = ev.target.closest('form[data-form]');
  if (!f) return;
  ev.preventDefault();
  run(ev.submitter, () => forms[f.dataset.form](Object.fromEntries(new FormData(f, ev.submitter)), f));
});
document.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-act]');
  if (b) {
    ev.preventDefault();
    // Dentro de un diálogo solo se permite copiar; el resto de acciones se lanzan desde la página.
    if (b.closest('dialog')) { if (b.dataset.act === 'copy') copyText(b.dataset.value, b.dataset.what); return; }
    return run(b.tagName === 'BUTTON' ? b : null, () => acts[b.dataset.act]({ ...b.dataset }));
  }
  const sf = ev.target.closest('[data-statefilter]');
  if (sf) { ev.preventDefault(); for (const c of $$('#states .chip')) c.classList.toggle('on', c === sf); return filterProps(); }
  const kf = ev.target.closest('[data-kindfilter]');
  if (kf) { ev.preventDefault(); for (const c of $$('#kinds .chip')) c.classList.toggle('on', c === kf); return filterResults(); }
  // Idioma: el botón abre la lista; cada idioma aparece con su propio nombre.
  const menu = $('#langmenu');
  const choice = ev.target.closest('[data-lang]');
  if (choice) {
    menu.hidden = true;
    return setLang(choice.dataset.lang).then((code) => { prefs.set('wc.lang', code); document.documentElement.lang = code; return refresh(false); });
  }
  if (ev.target.closest('#lang')) {
    menu.innerHTML = out(html`${Object.entries(LANGS).map(([code, l]) => html`<button type="button" data-lang="${code}" lang="${code}" class="${code === getLang() ? 'on' : ''}"><b>${code.toUpperCase()}</b>${l.name}</button>`)}`);
    menu.setAttribute('aria-label', t('chrome.lang.pick'));
    menu.hidden = !menu.hidden;
    $('#lang').setAttribute('aria-expanded', String(!menu.hidden));
    return;
  }
  if (!menu.hidden) menu.hidden = true;
  if (ev.target.closest('#theme')) { prefs.set('wc.theme', isDark() ? 'light' : 'dark'); applyTheme(); return paintChrome(); }
  // Plegar y desplegar un bloque (la navegación de la documentación en móvil).
  const fold = ev.target.closest('[data-toggle]');
  if (fold) { const open = document.getElementById(fold.dataset.toggle)?.classList.toggle('open'); return fold.setAttribute('aria-expanded', String(!!open)); }
  const jump = ev.target.closest('[data-scroll]');
  if (jump) {
    ev.preventDefault();
    // En la documentación, el apartado queda en la dirección (se puede copiar y compartir) sin repintar la página.
    const href = jump.getAttribute('href') ?? '';
    if (href.startsWith('#/docs/')) { history.replaceState(null, '', href); lastRoute = location.hash; }
    return document.getElementById(jump.dataset.scroll)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  // Filas de actividad: toda la fila abre la operación, salvo que se pulse un enlace de dentro.
  const row = ev.target.closest('[data-href]');
  if (row && !ev.target.closest('a')) location.hash = row.dataset.href;
});

// Publicar soltando una carpeta o un .zip (o eligiéndolos).
document.addEventListener('dragover', (ev) => { const z = ev.target.closest?.('.drop'); if (z) { ev.preventDefault(); z.classList.add('over'); } });
document.addEventListener('dragleave', (ev) => { const z = ev.target.closest?.('.drop'); if (z && !z.contains(ev.relatedTarget)) z.classList.remove('over'); });
document.addEventListener('drop', (ev) => {
  const z = ev.target.closest?.('.drop');
  if (!z) return;
  ev.preventDefault();
  z.classList.remove('over');
  const dt = ev.dataTransfer;
  run(null, async () => publishFiles(await filesFromDrop(dt), z.dataset.service || undefined));
});
document.addEventListener('change', (ev) => {
  if (!ev.target.matches?.('.drop .pick') || !ev.target.files.length) return;
  const list = filesFromInput(ev.target);
  const service = ev.target.closest('.drop').dataset.service || undefined;
  ev.target.value = '';
  run(null, () => publishFiles(list, service));
});

// Filtros al escribir: apps de la portada, disponibilidad de un nombre y datos de una app.
let typing;
// Propuestas: muestra las del estado elegido.
function filterProps() {
  const box = $('#props');
  if (!box) return;
  const state = $('#states .on')?.dataset.statefilter ?? '';
  let shown = 0;
  for (const c of $$('.prop', box)) { const hit = !state || c.dataset.state === state; c.hidden = !hit; if (hit) shown += 1; }
  $('#noprops').hidden = shown > 0;
}
// Buscador de la red: filtra las filas por texto y por tipo sin recargar.
function filterResults() {
  const box = $('#results');
  if (!box) return;
  const q = ($('#finder')?.value ?? '').trim().toLowerCase();
  const kind = $('#kinds .on')?.dataset.kindfilter ?? '';
  let shown = 0;
  for (const r of $$('.res', box)) { const hit = r.dataset.name.includes(q) && (!kind || r.dataset.kind === kind); r.hidden = !hit; if (hit) shown += 1; }
  box.hidden = shown === 0;
  $('#noresults').hidden = shown > 0 || $$('.results').length > 1;
}
document.addEventListener('input', (ev) => {
  if (ev.target.id === 'finder') filterResults();
  if (ev.target.id === 'goto') {
    const q = ev.target.value.trim().toLowerCase();
    let shown = 0;
    for (const a of $$('#apps .app')) { const hit = a.dataset.name.toLowerCase().includes(q); a.hidden = !hit; if (hit) shown += 1; }
    if ($('#noapps')) $('#noapps').hidden = shown > 0 || !q;
  }
  if (ev.target.id === 'store-filter') {
    const q = ev.target.value.trim().toLowerCase();
    let shown = 0;
    for (const r of $$('#records .record')) { const hit = r.dataset.text.includes(q); r.hidden = !hit; if (hit) shown += 1; }
    $('#no-records').hidden = shown > 0;
  }
  if (ev.target.id === 'name-input' || ev.target.id === 'name-days') {
    clearTimeout(typing);
    typing = setTimeout(async () => {
      const name = $('#name-input').value.trim().toLowerCase();
      const days = Number($('#name-days').value) || 0;
      const status = $('#name-status');
      const p = st.S.params;
      if (!name) { status.textContent = t('names.rule'); status.className = 'grow hint'; return; }
      if (!RE.name.test(name)) { status.textContent = t('err.bad_name'); status.className = 'grow hint neg'; return; }
      const rec = await node.get('name:' + name, 'root');
      const taken = rec && (rec.expires > Date.now() || rec.auto) && rec.owner !== st.active?.address;
      const price = days * (name.length <= 4 ? p.nameShort : name.length <= 7 ? p.nameMid : p.nameLong);
      status.textContent = taken ? t('names.taken', { name }) : t('names.free', { name, price: money(price), days });
      status.className = `grow hint ${taken ? 'neg' : 'pos'}`;
    }, 250);
  }
});

// ── Pintado y rutas ─────────────────────────────────────────────────────────
let news; // ¿hay un blog de novedades publicado en esta red?
// El blog es una app aislada y no ve las preferencias guardadas: se le pasan en la dirección.
const blogHref = (hash = '') => `/blog/?lang=${getLang()}${prefs.get('wc.theme') ? '&theme=' + prefs.get('wc.theme') : ''}${hash}`;
window.blogHref = blogHref;
const READING = new Set(['legal', 'help']);
// Las páginas de consulta de antes ya no existen: sus direcciones llevan a la página de la documentación que las
// sustituye (ADR 0048). «#/help/ledger» sigue siendo una página propia.
const MOVED = [[/^#\/help(\/faq)?\/?$/, ''], [/^#\/about\/?$/, '/01-que-es'], [/^#\/principles\/?$/, '/10b-libertades-y-limites'], [/^#\/tech\/?$/, '/11-como-funciona'],
  [/^#\/dev\/logic\/?$/, '/21-la-logica'], [/^#\/dev\/(web|ref|deploy)\/?$/, '/22-la-web-y-la-api'], [/^#\/dev\/recipes\/?$/, '/23-ejemplo-y-buenas-practicas'], [/^#\/dev(\/.*)?$/, '/20-desarrolladores']];
const NAV = { app: 'apps', service: 'apps', store: 'apps', tx: 'ledger', block: 'ledger', address: 'ledger', help: 'docs', api: 'docs' };
const TITLE = { '': 'nav.home', apps: 'nav.apps', names: 'nav.names', ledger: 'nav.ledger', network: 'nav.network', wallets: 'wallets.title', help: 'hw.help.title', domain: 'nav.names', legal: 'legal.title', find: 'find.title', api: 'api.title', docs: 'docs.title', contacts: 'contacts.title' };
function paintChrome(view = paintChrome.view) {
  paintChrome.view = view;
  for (const a of $$('#nav a[data-nav]')) { a.textContent = t('nav.' + (a.dataset.nav || 'home')); a.classList.toggle('on', a.dataset.nav === (NAV[view] ?? view)); }
  // Una página de la documentación lleva su propio título en la pestaña del navegador.
  document.title = `${(view === 'docs' && $('#view .prose h1')?.textContent) || t(TITLE[view] ?? TITLE[NAV[view]] ?? 'nav.home')} · webchain`;
  $('#pulse').innerHTML = out(html`<i></i>${t('chrome.block', { n: num(st.S.height) })}`);
  $('#pulse').title = t('chrome.pulse');
  // Parada de emergencia en curso: se avisa en todas las páginas.
  const halt = st.S.halt && st.S.halt.until > Date.now() ? st.S.halt : null;
  $('#haltbar').hidden = !halt;
  if (halt) $('#haltbar').innerHTML = out(html`${icon('shield')}<span><b>${t('halt.bar.title')}</b> ${t('halt.bar.text', { date: when(halt.until) })} <a href="#/network/gov/${halt.case}">${t('halt.bar.why')}</a></span>`);
  $('#find').innerHTML = out(icon('search'));
  $('#find').title = t('find.title');
  $('#lang').textContent = getLang().toUpperCase();
  $('#lang').title = t('chrome.lang');
  $('#theme').innerHTML = out(icon(isDark() ? 'sun' : 'moon'));
  $('#theme').title = t(isDark() ? 'chrome.light' : 'chrome.dark');
  // El blog de novedades es una app aparte: si existe con el nombre "blog", va en el menú principal, como una sección más.
  $('#navnews')?.remove();
  if (news) $('#nav').insertAdjacentHTML('beforeend', out(html`<a href="${blogHref()}" id="navnews">${t('foot.news')}</a>`));
  if (news === undefined) { news = false; node.api('resolve/blog').then((r) => { news = !!r.service && !r.hidden; if (news) paintChrome(); }).catch(() => {}); }
  $('#foot').innerHTML = out(html`<span>${t('foot.served', { chain: st.S.chain })}</span>
    <a href="#/legal">${t('legal.title')}</a><a href="#/docs">${t('docs.title')}</a><a href="#/api">${t('api.title')}</a><a href="#/app/root" title="${st.S.root.codeHash}">${t('foot.version', { n: st.S.root.version })}</a>`);
  const el = $('#who');
  el.classList.toggle('on', view === 'wallets');
  const me = st.active;
  const list = V.wallets();
  // Bloqueada: un clic la desbloquea. Sin wallets: lleva a crearla.
  if (!me && list.length) { el.dataset.act = 'use'; el.dataset.address = V.remembered() && list.some((w) => w.address === V.remembered()) ? V.remembered() : list[0].address; } else { delete el.dataset.act; }
  if (me) {
    const name = html`<b><i class="lbl">${me.label}</i>${hwTag(me.address)}</b>`;
    el.innerHTML = out(html`${avatar(me.address)}<span>${name}</span>`);
    node.account(me.address).then((acc) => { if (st.active === me) el.innerHTML = out(html`${avatar(me.address)}<span>${name}<small>${cred(acc.balance)} ${sym()}</small></span>`); });
  } else {
    el.innerHTML = out(list.length ? html`${icon('lock')}<span>${t('chrome.unlock')}</span>` : html`${icon('wallet')}<span>${t('chrome.create')}</span>`);
  }
  el.setAttribute('href', list.length ? '#/wallets' : '#/');
}

let painting = 0;
let lastRoute = null;
async function refresh(animate = true) {
  const turn = ++painting;
  const entering = animate && lastRoute !== location.hash;
  if (entering) document.body.classList.add('loading');
  try {
    st.S = await node.status();
    const moved = MOVED.find(([re]) => re.test(location.hash.split('?')[0]));
    if (moved) history.replaceState(null, '', '#/docs' + moved[1]);
    const [, view = '', ...args] = location.hash.replace(/^#/, '').split('?')[0].split('/');
    let content;
    try { content = await (views[view] ?? notFound)(...args.map(decodeURIComponent)); } catch (e) { content = html`<div class="card tip warn">${icon('shield')}<span>${t('common.load_failed')} ${errOf(e)}</span></div>`; }
    if (turn !== painting) return;
    const el = $('#view');
    lastRoute = location.hash;
    el.innerHTML = out(content);
    el.classList.toggle('reading', READING.has(view));
    el.classList.toggle('wide', view === 'docs');
    filterProps(); // páginas de lectura: una sola columna de texto y el índice al lado
    paintChrome(view);
    if (entering) {
      el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter');
      scrollTo(0, 0);
      $('[data-land]', el)?.scrollIntoView({ block: 'start' }); // la dirección apunta a un apartado de la página
      $$('[data-count]', el).forEach((c) => countUp(c, cred));
    }
  } finally {
    if (turn === painting) document.body.classList.remove('loading');
  }
}

// ── Ventana de la wallet: una app pide una firma, un pago o saber quién eres ─
// Las apps corren en un origen aislado y no pueden demostrar quiénes son, así que aquí se muestra
// exactamente QUÉ se va a hacer (app, acción, datos y pago) y con qué wallet.
const MAX_BATCH = 512; // operaciones que una app puede pedir firmar de una vez
function signMode() {
  document.body.classList.add('popup');
  let req = null;
  const reply = (ev, body) => { ev.source.postMessage({ type: 'webchain-result', id: req.id, ...body }, '*'); window.close(); };
  window.addEventListener('message', async (ev) => {
    if (req || ev.source !== window.opener || !['webchain-sign', 'webchain-account'].includes(ev.data?.type)) return;
    const d = ev.data;
    const identify = d.type === 'webchain-account';
    if (typeof d.service !== 'string') return;
    // Una petición lleva una operación, o varias de la misma app para firmarlas de una vez (`batch`, ADR 0054).
    const badOp = (o) => !o || typeof o.method !== 'string' || !o.args || typeof o.args !== 'object' || Array.isArray(o.args) || (o.value !== undefined && (!Number.isSafeInteger(o.value) || o.value <= 0));
    const batch = !identify && d.batch !== undefined ? d.batch : null;
    if (batch ? !Array.isArray(batch) || !batch.length || batch.length > MAX_BATCH || batch.some(badOp) : !identify && badOp(d)) return;
    req = d;
    // Una app no puede pedir la firma de operaciones del servicio root (enviar tokens, stake, nombres, votos…): esas
    // solo se firman desde la web de la red, donde se ve entera lo que se hace. Una app cobra con el pago adjunto
    // («value») a su propio servicio. Se rechaza aquí, en la puerta, antes de mostrar nada que firmar.
    if (!identify && !/^s[0-9a-f]{24}$/.test(d.service)) {
      ev.source.postMessage({ type: 'webchain-result', id: d.id, ok: false, error: 'root_not_allowed' }, '*');
      $('#view').innerHTML = out(html`<div class="card tip warn" id="refused">${icon('shield')}<span><b>${t('sign.refused.title')}</b> ${t('sign.refused.text')}</span></div>
        <div class="actions"><button type="button" class="primary" id="reject">${t('common.done')}</button></div>`);
      $('#reject').onclick = () => window.close();
      return;
    }
    st.S = await node.status();
    // Esta ventana no puede saber qué app la ha abierto: una app aislada no revela su dirección ni su origen. Por eso
    // se muestra siempre a qué servicio va dirigida la operación y qué hace, que es lo que de verdad se firma.
    const names = (await node.list('name:', 'root', 1000)).filter((n) => n.value.target === req.service).map((n) => n.key.slice(5));
    for (const c of (await node.api('apps').catch(() => ({ apps: [] }))).apps) manifests.set(c.id, c);
    // El nombre lo pone quien publicó la app (en su app.json) y puede decir cualquier cosa: se muestra entre comillas,
    // junto al identificador del servicio, que es lo único que no se puede falsear.
    const given = req.service === 'root' ? null : manifests.get(req.service)?.title ?? names[0] ?? null; // nombre puesto por el autor, si lo hay
    const appName = req.service === 'root' ? 'root' : given ?? short(req.service);
    const list = V.wallets();
    const accounts = await Promise.all(list.map((w) => node.account(w.address)));
    // Con varias operaciones, todo lo que sigue (pago, comisión estimada, comisión máxima) es la suma de todas.
    const many = batch ? batch.map((o) => ({ service: req.service, method: o.method, args: o.args, value: o.value ?? 0 })) : null;
    const value = many ? many.reduce((a, o) => a + o.value, 0) : req.value ?? 0;
    // Lo que hay que tener libre para firmarla: el pago, la comisión máxima de esa operación y lo que ocupa en el libro.
    const op = many ? many[0] : { service: req.service, method: req.method, args: req.args, value };
    const hint = many ? many.reduce((a, o) => a + feeHint(o), 0) : feeHint(op);
    const hold = many ? many.reduce((a, o) => a + holdFor(o), 0) : holdFor(op);
    const need = value + hold; // con el número de orden más largo posible: para el aviso general
    const needOf = (i) => (many ? need : value + holdFor({ ...op, from: list[i].address, nonce: accounts[i].next })); // exacto, wallet a wallet
    const pick = list.findIndex((w, i) => (identify || accounts[i].balance >= needOf(i)) && w.address === V.remembered());
    const first = pick >= 0 ? pick : list.findIndex((_, i) => identify || accounts[i].balance >= needOf(i));
    const chooser = html`<div class="choices">${list.map((w, i) => {
      const short_ = !identify && accounts[i].balance < needOf(i);
      return html`<label class="choice ${short_ ? 'off' : ''}"><input type="radio" name="address" value="${w.address}" ${i === first ? raw('checked') : ''} ${short_ ? raw('disabled') : ''} required>
        ${avatar(w.address, 'lg')}<span class="what"><b>${w.label}${hwTag(w.address)}</b><small>${short(w.address)}</small></span>
        <span class="bal"><b>${cred(accounts[i].balance)} ${sym()}</b>${short_ ? html`<small class="neg">${t('sign.not_enough')}</small>` : identify ? '' : html`<small>${t('sign.left', { amount: cred(Math.max(0, accounts[i].balance - value - hint)) })}</small>`}</span></label>`;
    })}</div>`;
    const head = html`<div class="signhead">${appIcon(req.service, 'xl')}<div><small>${t('sign.app')}</small><b>${given ? `«${given}»` : appName}</b><code class="tiny" id="svcid">${req.service}</code>${given ? html`<small class="by">${t('sign.name_by')}</small>` : ''}</div></div>
      <div class="seal"><span>${V.mySeal()}</span><small>${t('seal.hint')}</small></div>`;
    const none = html`<div class="card tip">${icon('wallet')}<span>${t('sign.no_wallet')} <a href="/" target="_blank">${t('sign.create')}</a></span></div>`;

    const signForm = () => (list.length ? html`<form id="sign"><h2>${t('sign.with')}</h2>${chooser}
          ${first < 0 ? html`<div class="card tip warn">${icon('shield')}<span>${t('sign.none_enough', { need: money(need) })}</span></div>` : html`
          <label class="field"><span>${t('pw.master')}</span><input name="password" type="password" autocomplete="current-password" required autofocus></label>
          <p class="hint" id="hw-popup" hidden>${icon('ledger')} ${t('hw.sign.popup')}</p>`}
          <p class="err" hidden></p>
          <div class="actions"><button type="button" class="ghost" id="reject">${t('sign.no')}</button>${first < 0 ? '' : html`<button class="primary">${t(value ? 'sign.yes_pay' : 'sign.yes')}</button>`}</div></form>` : none);
    const payCard = () => (value ? html`<div class="card pay"><small>${t('sign.you_pay')}</small><div class="big">${cred(value)} <small>${sym()}</small></div><small>${t('sign.pay_to', { app: appName })}</small></div>` : '');

    if (many) {
      // Varias operaciones: se enseñan todas, una por línea, y cada una se abre para ver sus datos enteros.
      const kbOf = (o) => Math.ceil(new TextEncoder().encode(JSON.stringify(o.args)).length / 1024);
      $('#view').innerHTML = out(html`${head}<h1>${t('sign.batch.title', { n: num(many.length) })}</h1>
        <p class="lead">${t('sign.batch.lead', { app: appName, n: num(many.length) })}</p>${payCard()}
        <div class="card"><div class="batch">${many.map((o, i) => html`<details data-op="${i}"><summary><b>${i + 1}.</b> <code>${o.method}</code> <small>${num(kbOf(o))} KB</small></summary><pre></pre></details>`)}</div>
          ${feeQuote(many)}</div>
        ${signForm()}`);
      for (const el of $$('#view details[data-op]')) el.ontoggle = () => { if (el.open) el.querySelector('pre').textContent = JSON.stringify(many[Number(el.dataset.op)].args, null, 2); };
    } else if (identify) {
      $('#view').innerHTML = out(html`${head}<h1>${t('signin.title')}</h1><p class="lead">${t('signin.lead', { app: appName })}</p>
        ${list.length ? html`<form id="sign">${chooser}<div class="actions"><button type="button" class="ghost" id="reject">${t('common.cancel')}</button><button class="primary">${t('signin.ok')}</button></div></form>` : none}`);
    } else {
      $('#view').innerHTML = out(html`${head}<h1>${t(value ? 'sign.title_pay' : 'sign.title')}</h1>
        <p class="lead">${t(value ? 'sign.lead_pay' : 'sign.lead', { app: appName })}</p>
        ${payCard()}
        <div class="card"><dl class="kv"><dt>${t('sign.action')}</dt><dd><code>${req.method}</code></dd>
          ${Object.keys(req.args).length ? html`<dt>${t('sign.data')}</dt><dd><pre>${JSON.stringify(req.args, null, 2)}</pre></dd>` : ''}
          <dt>${t('sign.cost')}</dt><dd>${value ? html`${t('sign.cost_pay', { pay: money(value), fee: money(feeHint(op)) })}<br><b>${t('sign.cost_total', { total: money(value + feeHint(op)) })}</b>` : html`<b>${t('common.about', { amount: money(feeHint(op)) })}</b>`}
            <small>${t('sign.cost_max', { max: money(holdFor(op)) })}</small></dd></dl>
          ${feeQuote(op)}</div>
        ${signForm()}`);
    }
    if (!list.length) return;
    $('#reject').onclick = () => reply(ev, { ok: false, error: 'not_signed' });
    // Con una cuenta de Ledger no se pide contraseña: la operación se firma en el aparato.
    const isHw = () => list.find((x) => x.address === $('#sign').elements.address.value)?.origin === 'ledger';
    const pwField = $('#sign [name=password]');
    const sync = () => { if (!pwField) return; pwField.closest('label').hidden = isHw(); pwField.required = !isHw(); $('#hw-popup').hidden = !isHw(); };
    $('#sign').onchange = sync;
    sync();
    $('#sign').onsubmit = async (e) => {
      e.preventDefault();
      const v = Object.fromEntries(new FormData(e.target));
      if (identify) { V.remember(v.address); return reply(ev, { ok: true, address: v.address }); }
      const err = $('#sign .err');
      e.submitter.disabled = true;
      let wallet = list.find((x) => x.address === v.address);
      if (wallet.origin !== 'ledger') {
        try { wallet = (await V.open(v.password)).wallets.find((x) => x.address === v.address); } catch { err.textContent = t('pw.wrong'); err.hidden = false; e.submitter.disabled = false; return; }
      }
      if (many) {
        // Una contraseña, todas las operaciones. Lo que falle a mitad se le dice a la app, con los recibos que haya.
        const sent = await sendMany(wallet, req.service, many.map((o) => ({ method: o.method, args: o.args, value: o.value || undefined })), (i) => note('busy', t('sign.batch.progress', { i: num(i), n: num(many.length) })));
        V.remember(v.address);
        return reply(ev, { ok: true, receipts: sent.receipts, error: sent.error, from: v.address });
      }
      try {
        // La misma puerta que usa la web: con Ledger, el diálogo enseña qué debe verse en el aparato.
        const res = await signAndSend(wallet, req.service, req.method, req.args, undefined, req.value);
        V.remember(v.address);
        reply(ev, { ok: true, receipt: res.receipt, from: v.address });
      } catch (e2) {
        closeDialog();
        if (e2.message === 'cancel') note(null); else note('bad', errOf(e2));
        e.submitter.disabled = false;
      }
    };
  });
  $('#view').innerHTML = out(html`<p class="lead">${t('sign.waiting')}</p>`);
  window.opener?.postMessage({ type: 'webchain-ready' }, '*');
}

if (new URLSearchParams(location.search).has('sign')) {
  signMode();
} else {
  // nodo.com/<wallet>, /<nº de bloque> o /<huella de operación> abren su ficha.
  const seg = location.pathname.slice(1);
  if (seg) history.replaceState(null, '', `/#/${RE.wallet.test(seg) ? 'address' : /^\d+$/.test(seg) ? 'block' : RE.hash.test(seg) ? 'tx' : 'none'}/${seg}`);
  st.active = V.loadSession(); // si esta pestaña la tenía desbloqueada hace poco, sigue así
  // «Se bloquea sola»: con la pestaña abierta, alguien tiene que mirarlo. Si no hay un diálogo abierto, se repinta.
  setInterval(() => { if (lockIfExpired() && !document.querySelector('#dialog')?.open) refresh(); }, 20_000);
  window.addEventListener('hashchange', () => refresh());
  refresh();
  // El indicador de red se actualiza solo; la portada y el libro, también, si no estás escribiendo.
  setInterval(async () => {
    const s = await node.status().catch(() => null);
    if (!s || !st.S || s.height === st.S.height) return;
    const busy = $('#dialog').open || ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
    if (!busy && ['', 'ledger'].includes(paintChrome.view)) refresh(false); else { st.S = s; paintChrome(); }
  }, 4000);
}

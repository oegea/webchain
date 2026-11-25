// Web del servicio root: arranque, navegación, idioma y tema. Todo se ejecuta en el navegador.
//   state.js   datos compartidos y cómo se muestran    flows.js   lo que el usuario puede hacer
//   views-*.js cada pantalla                           i18n/      los textos, por idioma
import * as V from './vault.js';
import { t, getLang, setLang, LANGS } from './i18n.js';
import { $, $$, html, raw, out, icon, avatar, note, closeDialog, copyText, countUp } from './ui.js';
import { node, st, RE, sym, num, cred, money, short, feeHint, errOf, notFound } from './state.js';
import { forms, acts } from './flows.js';
import { views as home } from './views-home.js';
import { views as ledger } from './views-ledger.js';
import { views as network } from './views-network.js';

const views = { ...home, ...ledger, ...network };
const prefs = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } },
};

// ── Idioma y tema ───────────────────────────────────────────────────────────
setLang(prefs.get('wc.lang') ?? navigator.language);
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
    return run(b, () => acts[b.dataset.act](b.dataset));
  }
  if (ev.target.closest('#lang')) {
    const codes = Object.keys(LANGS);
    prefs.set('wc.lang', setLang(codes[(codes.indexOf(getLang()) + 1) % codes.length]));
    document.documentElement.lang = getLang();
    return refresh(false);
  }
  if (ev.target.closest('#theme')) { prefs.set('wc.theme', isDark() ? 'light' : 'dark'); applyTheme(); return paintChrome(); }
  // Filas de actividad: toda la fila abre la operación, salvo que se pulse un enlace de dentro.
  const row = ev.target.closest('[data-href]');
  if (row && !ev.target.closest('a')) location.hash = row.dataset.href;
});
// Buscador de la portada: filtra las apps mientras escribes. Nombres: disponibilidad y precio al vuelo.
let typing;
document.addEventListener('input', (ev) => {
  if (ev.target.id === 'goto') {
    const q = ev.target.value.trim().toLowerCase();
    let shown = 0;
    for (const a of $$('#apps .app')) { const hit = a.dataset.name.toLowerCase().includes(q); a.hidden = !hit; if (hit) shown += 1; }
    if ($('#noapps')) $('#noapps').hidden = shown > 0 || !q;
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
const NAV = { app: 'apps', service: 'apps', store: 'apps', tx: 'ledger', block: 'ledger', address: 'ledger' };
function paintChrome(view = paintChrome.view) {
  paintChrome.view = view;
  for (const a of $$('#nav a')) { a.textContent = t('nav.' + (a.dataset.nav || 'home')); a.classList.toggle('on', a.dataset.nav === (NAV[view] ?? view)); }
  $('#pulse').innerHTML = out(html`<i></i>${t('chrome.block', { n: num(st.S.height) })}`);
  $('#pulse').title = t('chrome.pulse');
  $('#lang').textContent = getLang().toUpperCase();
  $('#lang').title = t('chrome.lang');
  $('#theme').innerHTML = out(icon(isDark() ? 'sun' : 'moon'));
  $('#theme').title = t(isDark() ? 'chrome.light' : 'chrome.dark');
  const el = $('#who');
  el.classList.toggle('on', view === 'wallets');
  const me = st.active;
  if (me) {
    el.innerHTML = out(html`${avatar(me.address)}<span><b>${me.label}</b></span>`);
    node.account(me.address).then((acc) => { if (st.active === me) el.innerHTML = out(html`${avatar(me.address)}<span><b>${me.label}</b><small>${cred(acc.balance)} ${sym()}</small></span>`); });
  } else {
    el.innerHTML = out(V.wallets().length ? html`${icon('lock')}<span>${t('chrome.locked')}</span>` : html`${icon('wallet')}<span>${t('chrome.create')}</span>`);
  }
  el.setAttribute('href', V.wallets().length ? '#/wallets' : '#/');
}

let painting = 0;
let lastRoute = null;
async function refresh(animate = true) {
  const turn = ++painting;
  st.S = await node.status();
  const [, view = '', ...args] = location.hash.replace(/^#/, '').split('?')[0].split('/');
  let content;
  try { content = await (views[view] ?? notFound)(...args.map(decodeURIComponent)); } catch (e) { content = html`<div class="card tip warn">${icon('shield')}<span>${t('common.load_failed')} ${errOf(e)}</span></div>`; }
  if (turn !== painting) return;
  const el = $('#view');
  const entering = animate && lastRoute !== location.hash;
  lastRoute = location.hash;
  el.innerHTML = out(content);
  document.title = `webchain · ${st.S.token.name}`;
  paintChrome(view);
  if (entering) {
    el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter');
    scrollTo(0, 0);
    $$('[data-count]', el).forEach((c) => countUp(c, cred));
  }
}

// ── Modo firma: una app pide que el usuario firme una operación ─────────────
// Las apps corren en un origen aislado y no pueden demostrar quiénes son, así que aquí se muestra
// exactamente QUÉ se firma (app, acción y datos) y se avisa si afecta al servicio root.
function signMode() {
  document.body.classList.add('popup');
  let req = null;
  const reply = (ev, body) => { ev.source.postMessage({ type: 'webchain-result', id: req.id, ...body }, '*'); window.close(); };
  window.addEventListener('message', async (ev) => {
    if (ev.data?.type !== 'webchain-sign' || req || ev.source !== window.opener) return;
    const d = ev.data;
    if (typeof d.service !== 'string' || typeof d.method !== 'string' || !d.args || typeof d.args !== 'object') return;
    req = d;
    st.S = await node.status();
    const names = (await node.list('name:', 'root', 1000)).filter((n) => n.value.target === req.service).map((n) => n.key.slice(5));
    const list = V.wallets();
    $('#view').innerHTML = out(html`
      <h1>${t('sign.title')}</h1>
      <p class="lead">${t('sign.lead', { app: req.service === 'root' ? 'root' : names[0] ?? short(req.service) })}</p>
      ${req.service === 'root' ? html`<div class="card tip warn">${icon('shield')}<span>${t('sign.root_warning', { token: sym() })}</span></div>` : ''}
      <div class="card"><dl class="kv"><dt>${t('sign.app')}</dt><dd>${names.length ? html`<b>${names.join(', ')}</b><br>` : ''}<span class="mono tiny">${req.service}</span></dd><dt>${t('sign.action')}</dt><dd><code>${req.method}</code></dd>
        <dt>${t('sign.data')}</dt><dd><pre>${JSON.stringify(req.args, null, 2)}</pre></dd><dt>${t('common.fee')}</dt><dd>${t('sign.fee', { about: money(feeHint()), max: money(st.S.maxFee) })}</dd></dl></div>
      ${list.length ? html`<form class="card" id="sign">
        <label class="field"><span>${t('sign.with')}</span><select name="address">${list.map((w) => html`<option value="${w.address}" ${V.remembered() === w.address ? raw('selected') : ''}>${w.label} · ${short(w.address)}</option>`)}</select></label>
        <label class="field"><span>${t('pw.master')}</span><input name="password" type="password" autocomplete="current-password" required autofocus></label>
        <p class="err" hidden></p>
        <div class="actions"><button type="button" class="ghost" id="reject">${t('sign.no')}</button><button class="primary">${t('sign.yes')}</button></div></form>`
    : html`<div class="card tip">${icon('wallet')}<span>${t('sign.no_wallet')} <a href="/" target="_blank">${t('sign.create')}</a></span></div>`}`);
    if (!list.length) return;
    $('#reject').onclick = () => reply(ev, { ok: false, error: 'not_signed' });
    $('#sign').onsubmit = async (e) => {
      e.preventDefault();
      const v = Object.fromEntries(new FormData(e.target));
      const err = $('#sign .err');
      e.submitter.disabled = true;
      let vault;
      try { vault = await V.open(v.password); } catch { err.textContent = t('pw.wrong'); err.hidden = false; e.submitter.disabled = false; return; }
      try {
        note('busy', t('tx.confirming'));
        const res = await node.call(vault.wallets.find((x) => x.address === v.address), req.service, req.method, req.args);
        reply(ev, { ok: true, receipt: res.receipt });
      } catch (e2) {
        note('bad', errOf(e2));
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

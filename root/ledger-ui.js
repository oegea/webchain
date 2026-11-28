// Todo lo que el usuario ve del Ledger: el asistente «Usar un Ledger», la firma en el aparato y «Comprobar mi Ledger».
//   ledger.js          protocolo (qué se le dice al aparato y qué contesta)
//   ledger-hid.js      transporte USB (WebHID)
//   ledger-install.js  el paso de instalación, intercambiable
//   ledger-art.js      dibujos
// Aquí no se guarda nada: quien llama (flows.js) presta `authorize` (contraseña maestra) y `activate` (entrar en una wallet).
import { t } from './i18n.js';
import { $, $$, html, out, icon, note } from './ui.js';
import { node, st } from './state.js';
import * as V from './vault.js';
import * as L from './ledger.js';
import * as HID from './ledger-hid.js';
import { installer, udevCommand, UDEV_HELP, command } from './ledger-install.js';
import { deviceArt, screen, buttons } from './ledger-art.js';

const cancelled = () => new Error('cancel');
// El aviso de cierre de un diálogo llega con retraso: si el paso anterior lo cerró y este ya lo ha vuelto a abrir,
// ese aviso es del anterior y no cuenta.
const closed = (d, fn) => () => { if (!d.open) fn(); };
const dialog = () => $('#dialog');
const modelName = (m) => L.MODELS[m]?.name ?? '?';
/** Texto de un fallo del Ledger: qué pasa y qué hacer. */
export function ledgerErr(e) {
  if (ERR_CODES.includes(e?.code)) return t('hw.err.' + e.code, e.detail ?? {});
  return e instanceof L.LedgerError ? t('hw.err.unknown', { sw: e.code }) : String(e?.message ?? e);
}
// Los fallos que tienen su propio texto (hw.err.<código>).
const ERR_CODES = ['no_hid', 'no_device', 'in_use', 'wrong_model', 'locked', 'dashboard', 'other_app', 'wrong_account', 'rejected', 'addr_rejected', 'too_big', 'not_checkable', 'too_deep', 'unexpected',
  'invalid', 'disconnected', 'unknown',
  'install_rejected', 'firmware', 'no_sideload', 'no_space', 'not_dashboard', 'wrong_target', 'channel', 'bad_script'];

/** En qué sistema y navegador estamos, para decidir si se puede seguir y qué orden de instalación dar. */
export function environment() {
  const ua = navigator.userAgent;
  const p = navigator.userAgentData?.platform ?? navigator.platform ?? '';
  return {
    os: /win/i.test(p) ? 'win' : /mac/i.test(p) ? 'mac' : /linux|x11/i.test(p + ' ' + ua) ? 'linux' : 'other',
    secure: window.isSecureContext,
    hid: HID.supported(),
  };
}

/** Las cuentas de Ledger guardadas en este navegador. */
export const ledgerWallets = () => V.wallets().filter((w) => w.origin === 'ledger');
/** Una dirección en grupos de cuatro, para compararla con la del aparato sin perderse. */
const spell = (address) => html`<code class="hwaddr">${address.match(/.{1,4}/g).map((g) => html`<span>${g}</span>`)}</code>`;

// ── Estado del aparato, a la vista ──────────────────────────────────────────
// Pinta en `box` una lista (conectado, desbloqueado, app abierta y, si se pide, cuenta correcta) y vuelve a mirar el
// aparato cada segundo y medio hasta que todo está bien; entonces llama a onReady(transporte, estado) y para.
// Devuelve la función que lo detiene. Mirar no pide nada al usuario en el aparato.
const ROWS = ['usb', 'unlocked', 'app', 'account'];
const BLOCKS = { no_hid: 0, no_device: 0, in_use: 0, wrong_model: 0, disconnected: 0, unknown: 0, locked: 1, dashboard: 2, other_app: 2, wrong_account: 3 };
function deviceWatch(box, { account, address, onReady }) {
  let stopped = false, busy = false, timer;
  const rows = address === undefined ? ROWS.slice(0, 3) : ROWS;
  const paint = (s) => {
    const at = s.stage === 'ready' ? rows.length : BLOCKS[s.stage] ?? 0;
    box.dataset.stage = s.stage;
    box.innerHTML = out(html`${rows.map((r, i) => {
      if (i < at) return html`<li class="ok">${icon('check')}<span><b>${r === 'usb' ? t('hw.check.usb_ok', { model: modelName(s.model) }) : r === 'app' && s.version ? t('hw.check.app_v', { version: s.version }) : t('hw.check.' + r)}</b></span></li>`;
      if (i > at) return html`<li class="wait">${icon('spark')}<span>${t('hw.check.' + r)}</span></li>`;
      return html`<li class="todo"><span class="spin"></span><span><b>${t('hw.check.' + r)}</b><small>${ledgerErr({ code: s.stage, detail: { model: modelName(s.model), app: s.app, ...s.detail } })}</small>
        ${s.stage === 'no_device' ? html`<button type="button" class="primary small" data-connect>${icon('ledger')} ${t('hw.connect')}</button>` : ''}</span></li>`;
    })}`);
  };
  const tick = async (ask = false) => {
    if (stopped || busy) return;
    busy = true;
    clearTimeout(timer);
    let s, transport = null;
    try { transport = await HID.connect({ ask }); s = await L.probe(transport, { account, address }); } catch (e) {
      // Se soltó a mitad (cambio de app, cable): se vuelve a buscar.
      s = e.code === 'disconnected' || e.code === 'cancelled' ? { stage: 'no_device' } : { stage: e.code in BLOCKS ? e.code : 'unknown', detail: e.detail };
    }
    busy = false;
    if (stopped) return;
    paint(s);
    if (s.stage === 'ready') { stopped = true; return onReady(transport, s); }
    timer = setTimeout(tick, 1500);
  };
  // Elegir el aparato en el diálogo del navegador exige un clic del usuario.
  const onClick = (ev) => { if (ev.target.closest('[data-connect]')) tick(true); };
  box.addEventListener('click', onClick);
  paint({ stage: HID.supported() ? 'no_device' : 'no_hid' });
  tick();
  return () => { stopped = true; clearTimeout(timer); box.removeEventListener('click', onClick); };
}

// ── La versión de la app ────────────────────────────────────────────────────
// La web no opera con una app anterior a la que publica la red: cada versión corrige cómo el aparato enseña lo que
// se firma, y firmar con una vieja es firmar con los fallos ya conocidos. Antes de firmar, al comprobar el aparato
// y al añadir una cuenta se compara la versión de la app abierta con la de `/ledger-app/app.json`.
//
// Es una protección de ESTA WEB, no del aparato: la app antigua sigue firmando si se le pide. Un nodo de entrada
// deshonesto puede servir una web que no lo compruebe (o que anuncie una versión vieja como la vigente). Quien
// quiera estar seguro compara la versión que enseña su Ledger con la tabla «Published build» de ledger/README.md.

/**
 * Cómo es la app del aparato (versión `have`) frente a la publicada: { age, have, need, app }.
 *   age: 'old' (anterior: no se opera) · 'same' · 'newer' (se sigue, con un aviso) · 'unknown' (no se ha podido leer
 *   qué publica la red: se sigue, y se dice).
 */
async function appAge(have) {
  let app;
  try { app = await installer.load(); } catch { return { age: 'unknown', have }; }
  const order = L.compareVersions(have, app.version);
  return { age: order < 0 ? 'old' : order > 0 ? 'newer' : order === 0 ? 'same' : 'unknown', have, need: app.version, app };
}
/** La línea que acompaña a una app posterior a la publicada, o cuya versión no se ha podido contrastar. */
const ageNote = (a) => (a.age === 'newer' ? html`<p class="hint" id="hw-newer">${t('hw.ver.newer', a)}</p>` : a.age === 'unknown' ? html`<p class="hint" id="hw-nopub">${t('hw.ver.unknown', a)}</p>` : '');
/**
 * Pinta en `box` que la app es anterior a la publicada y ofrece actualizarla ahí mismo, con el instalador de un
 * botón (instala encima de la anterior). Cuando la app nueva queda instalada llama a `done()`.
 */
function offerUpdate(box, a, done) {
  box.innerHTML = out(html`<div class="card tip warn" id="hw-old">${icon('shield')}<span>${t('hw.ver.old', a)}</span></div>
    <button type="button" class="primary wide" id="hw-update">${icon('ledger')} ${t('hw.ver.update')}</button>`);
  $('#hw-update', box).onclick = async () => {
    await HID.release(); // desde aquí el aparato es del instalador
    // Para instalar hay que estar en la pantalla principal del aparato: se sale de la app antigua a mano.
    box.innerHTML = out(html`<div class="card tip" id="hw-quit">${icon('ledger')}<span>${t('hw.ver.quit')}</span></div>
      <ul class="hwsee"><li>${screen('Quit app')}${buttons('both')}<span>${t('hw.ver.quit.see')}</span></li></ul>
      <div id="hw-install">${installer.view({ app: a.app, os: environment().os })}</div>`);
    installer.mount($('#hw-install', box), { app: a.app, explain: ledgerErr, release: () => HID.release(), installed: done });
  };
}

// ── Firmar en el aparato ────────────────────────────────────────────────────
/**
 * Firma una operación con la cuenta de Ledger `w` y devuelve la operación firmada, lista para enviar a un nodo.
 * El mensaje es exactamente el que firmaría una wallet del navegador (`canonical(txBody)`), con el número de
 * operación que toca. Mientras tanto, un diálogo dice qué está pasando y qué debe verse en la pantalla del aparato.
 * Si el usuario cancela, lanza «cancel».
 */
export function ledgerSign(w, { service, method, args = {}, value }) {
  const chain = st.S.chain;
  const d = dialog();
  return new Promise((resolve, reject) => {
    let stop = () => {};
    let over = false;
    const end = (fn, v) => { if (over) return; over = true; stop(); d.onclose = null; fn(v); };
    d.innerHTML = out(html`<form class="hw" novalidate>
      <h3>${t('hw.sign.title')}</h3><p class="lead">${t('hw.sign.lead', { label: w.label })}</p>
      <div id="hw-body"></div>
      <div class="actions"><button type="button" class="ghost" data-cancel>${t('common.cancel')}</button><button type="button" class="primary" id="hw-retry" hidden>${t('hw.sign.retry')}</button></div>
    </form>`);
    const body = $('#hw-body', d);
    const retry = $('#hw-retry', d);
    $('form', d).onsubmit = (ev) => ev.preventDefault();
    $('[data-cancel]', d).onclick = () => d.close();
    // Cerrar el diálogo suelta el aparato: si estaba esperando la respuesta del usuario, esa petición se abandona.
    d.onclose = closed(d, () => { HID.release(); end(reject, cancelled()); });
    const problem = (e, again = true) => {
      if (over || e.code === 'cancelled') return;
      body.innerHTML = out(html`<div class="card tip warn" id="hw-problem" data-code="${e.code ?? ''}">${icon('shield')}<span>${ledgerErr(e)}</span></div>`);
      retry.hidden = !again;
    };
    const start = () => {
      retry.hidden = true;
      // Lo que el aparato no admitiría se dice antes de pedir nada (con el número de operación real se vuelve a mirar).
      try { L.precheck(chain, { service, method, args, value, from: w.address, nonce: 0 }); } catch (e) { return problem(e, false); }
      body.innerHTML = out(html`<ul class="checks" id="hw-dev"></ul>`);
      stop = deviceWatch($('#hw-dev', d), { account: w.index, address: w.address, onReady: async (transport, dev) => {
        try {
          // Con una app anterior a la publicada no se envía nada a firmar: se ofrece actualizarla, y al terminar
          // (app nueva instalada y abierta) esta misma firma sigue donde estaba.
          const age = await appAge(dev.version);
          if (over) return;
          if (age.age === 'old') return offerUpdate(body, age, start);
          const { next } = await node.api('account/' + w.address);
          const tx = { service, method, args, from: w.address, nonce: next };
          if (value) tx.value = value;
          const message = L.precheck(chain, tx);
          const rv = await L.review(chain, tx);
          // Firma a ciegas: se avisa ANTES de enviar nada, con la huella que habrá que comparar.
          if (rv.blind) {
            body.innerHTML = out(html`<div class="card tip warn" id="hw-blind">${icon('shield')}<span><b>${t('hw.blind.title')}</b> ${t('hw.blind.text')}</span></div>
              ${digestBox(rv.digest)}<button type="button" class="primary wide" id="hw-blind-ok">${t('hw.blind.ok')}</button>`);
            await new Promise((ok) => { $('#hw-blind-ok', d).onclick = ok; });
          }
          body.innerHTML = out(html`<p class="hwlook"><span class="spin"></span><b>${t('hw.sign.look')}</b></p>
            ${rv.blind ? html`<p class="hint">${t('hw.blind.compare')}</p>${digestBox(rv.digest)}` : ''}
            ${rv.fields.some(([name]) => L.isSimplified(name)) ? html`<p class="hint" id="hw-simplified">${t('hw.sign.simplified')}</p>` : ''}
            ${rv.fields.some(([name]) => L.isEscaped(name)) ? html`<p class="hint" id="hw-escaped">${t('hw.sign.escaped')}</p>` : ''}
            ${ageNote(age)}
            <ol class="hwfields" id="hw-fields">${rv.fields.map(([name, v]) => html`<li>${screen(name, v)}</li>`)}</ol>
            <ul class="hwsee"><li>${screen('Sign operation')}${buttons('both')}<span>${t('hw.sign.accept')}</span></li>
              <li>${screen('Reject operation')}${buttons('both')}<span>${t('hw.sign.reject')}</span></li></ul>`);
          const sig = await L.signMessage(transport, w.index, message);
          end(resolve, { ...tx, sig });
        } catch (e) { problem(e, !['too_big', 'not_checkable', 'too_deep', 'unexpected'].includes(e.code)); }
      } });
    };
    retry.onclick = start;
    if (!d.open) d.showModal();
    start();
  });
}
const digestBox = (digest) => html`<div class="hwdigest"><small>${t('hw.blind.hash')}</small><code id="hw-digest">${digest.toUpperCase().match(/.{1,4}/g).join(' ')}</code></div>`;

// ── Comprobar mi Ledger ─────────────────────────────────────────────────────
/** Enseña el estado del aparato para la wallet `w`: conectado, desbloqueado, app abierta, versión y si es su cuenta. */
export function ledgerCheck(w) {
  const d = dialog();
  return new Promise((resolve) => {
    d.innerHTML = out(html`<form class="hw" novalidate><h3>${t('hw.check.title')}</h3><p class="lead">${t('hw.check.lead', { label: w.label })}</p>
      <ul class="checks" id="hw-dev"></ul><p class="hint" id="hw-allok" hidden>${t('hw.check.ok')}</p><div id="hw-ver"></div>
      <div class="addr">${spell(w.address)}</div>
      <div class="actions"><button type="button" class="primary" data-cancel>${t('common.done')}</button></div></form>`);
    let stop = () => {};
    // Todo bien solo si, además, la app no es anterior a la publicada; si lo es, se ofrece actualizarla aquí mismo.
    const watch = () => {
      $('#hw-ver', d).innerHTML = '';
      stop = deviceWatch($('#hw-dev', d), { account: w.index, address: w.address, onReady: async (_, dev) => {
        const age = await appAge(dev.version);
        if (!d.open || !$('#hw-ver', d)) return;
        if (age.age === 'old') return offerUpdate($('#hw-ver', d), age, watch);
        $('#hw-allok', d).hidden = false;
        $('#hw-ver', d).innerHTML = out(ageNote(age));
      } });
    };
    watch();
    $('form', d).onsubmit = (ev) => ev.preventDefault();
    $('[data-cancel]', d).onclick = () => d.close();
    d.onclose = closed(d, () => { stop(); d.onclose = null; HID.release(); resolve(); });
    if (!d.open) d.showModal();
  });
}

// ── El asistente ────────────────────────────────────────────────────────────
const STEPS = 6;
const PICK = ['nanosp', 'nanox', 'stax', 'nanos']; // «stax» representa a Stax y Flex
const pickName = (m) => (m === 'stax' ? 'Stax / Flex' : modelName(m));

/**
 * Asistente «Usar un Ledger», de principio a fin: navegador, modelo, qué es, instalar, comprobar la dirección y listo.
 * No deja pasar de un paso si algo no está bien. `startAt: 5` sirve para añadir otra cuenta de un Ledger ya preparado.
 *   authorize(reason) → { password, vault }   pide la contraseña maestra (o la crea)
 *   activate(wallet)                          entra en la wallet recién añadida
 */
export function ledgerWizard({ startAt = 1, authorize, activate }) {
  const d = dialog();
  const env = environment();
  const s = { step: startAt, model: startAt > 2 ? 'nanosp' : null, connected: false, problem: null, understood: false, app: null, found: null, phase: 'device', account: null, address: null, added: [] };
  let stop = () => {};        // detiene lo que esté mirando el aparato en el paso actual
  let finish;
  const done = new Promise((ok) => { finish = ok; });
  const go = (n) => { stop(); stop = () => {}; s.step = n; s.problem = null; s.phase = s.added.length ? 'added' : 'device'; render(); };

  const head = () => html`<ol class="hwsteps">${Array.from({ length: STEPS }, (_, i) => html`<li class="${i + 1 < s.step ? 'done' : i + 1 === s.step ? 'on' : ''}"><i>${i + 1 < s.step ? icon('check') : i + 1}</i><span>${t('hw.step.' + (i + 1))}</span></li>`)}</ol>`;
  const stopCard = (text, id = 'hw-stop') => html`<div class="card tip warn" id="${id}">${icon('shield')}<span>${text}</span></div>`;

  const views = {
    1: () => ({
      next: env.hid,
      body: html`<h3>${t('hw.browser.title')}</h3>
        <ul class="checks">
          ${env.hid ? html`<li class="ok" id="hw-browser-ok">${icon('check')}<span><b>${t('hw.browser.ok')}</b></span></li>`
            : html`<li class="todo" id="hw-browser-no">${icon('shield')}<span><b>${t('hw.browser.no')}</b><small>${t(env.secure ? 'hw.browser.no.help' : 'hw.browser.insecure')}</small></span></li>`}
          <li class="${env.hid ? 'ok' : 'wait'}">${icon(env.hid ? 'check' : 'spark')}<span>${t('hw.browser.need')}</span></li>
          <li class="${env.hid ? 'ok' : 'wait'}">${icon(env.hid ? 'check' : 'spark')}<span>${t('hw.browser.live')}</span></li>
        </ul>
        ${env.hid && env.os === 'linux' ? html`<div class="card tip" id="hw-udev">${icon('gear')}<span>${t('hw.browser.linux')} <a href="${UDEV_HELP}" target="_blank" rel="noopener">${t('hw.browser.linux.more')}</a>
          <span class="hwcmd"><code>${udevCommand()}</code><button type="button" class="ghost small" data-act="copy" data-value="${udevCommand()}">${icon('copy')} ${t('common.copy')}</button></span></span></div>` : ''}
        ${env.hid ? '' : stopCard(t('hw.browser.stop'))}`,
    }),
    2: () => ({
      next: s.connected,
      body: html`<h3>${t('hw.model.title')}</h3><p class="lead">${t('hw.model.lead')}</p>
        <div class="hwmodels">${PICK.map((m) => html`<button type="button" class="hwmodel ${s.model === m ? 'on' : ''}" data-model="${m}">${deviceArt(m)}<b>${pickName(m)}</b><small>${t(`hw.model.${m}.d`)}</small></button>`)}</div>
        ${!s.model ? '' : s.model !== 'nanosp' ? stopCard(t(`hw.model.${s.model}.no`))
          : s.connected ? html`<ul class="checks"><li class="ok" id="hw-model-ok">${icon('check')}<span><b>${t('hw.check.usb_ok', { model: modelName('nanosp') })}</b></span></li></ul>`
          : html`<div class="card tip" id="hw-plug">${icon('ledger')}<span>${t('hw.model.plug')}</span><button type="button" class="primary" id="hw-connect">${t('hw.connect')}</button></div>
            ${s.problem ? stopCard(s.problem, 'hw-model-problem') : ''}`}`,
      mount() {
        for (const b of $$('[data-model]', d)) b.onclick = () => { s.model = b.dataset.model; s.connected = false; s.problem = null; render(); };
        const c = $('#hw-connect', d);
        if (c) c.onclick = async () => {
          try {
            await HID.release(); // siempre se vuelve a mirar qué hay enchufado
            const transport = await HID.connect({ ask: true });
            if (!transport) throw new L.LedgerError('no_device');
            // El modelo se comprueba por USB: lo que dice el aparato manda sobre lo elegido en pantalla.
            if (transport.model !== 'nanosp') { await HID.release(); throw new L.LedgerError('wrong_model', { model: modelName(transport.model) }); }
            s.connected = true; s.problem = null;
          } catch (e) { s.problem = ledgerErr(e); }
          render();
        };
      },
    }),
    3: () => ({
      next: s.understood,
      body: html`<h3>${t('hw.what.title')}</h3>
        <ul class="hwpoints">${['unofficial', 'warnings', 'keys', 'others', 'scope'].map((k) => html`<li>${icon(k === 'unofficial' || k === 'warnings' ? 'shield' : 'check')}<span><b>${t(`hw.what.${k}.t`)}</b> ${t(`hw.what.${k}.d`)}</span></li>`)}</ul>
        <label class="check"><input type="checkbox" id="hw-understood" ${s.understood ? 'checked' : ''}><span>${t('hw.what.check')}</span></label>`,
      mount() { $('#hw-understood', d).onchange = (ev) => { s.understood = ev.target.checked; $('#hw-next', d).disabled = !s.understood; }; },
    }),
    4: () => ({
      next: !!s.found,
      body: html`<h3>${t('hw.install.title')}</h3><p class="lead">${t('hw.install.lead')}</p>
        <div id="hw-found" ${s.found ? '' : 'hidden'}><ul class="checks"><li class="ok">${icon('check')}<span><b>${t('hw.install.found', { version: s.found ?? '' })}</b></span></li></ul></div>
        <div id="hw-outdated" hidden></div>
        <div id="hw-install">${s.app ? installer.view({ app: s.app, os: env.os }) : html`<div class="skeleton"></div>`}</div>
        <ul class="checks" id="hw-dev" hidden></ul>`,
      async mount() {
        const found = (version) => {
          // Una app anterior a la publicada no vale: se dice, y el instalador de abajo la actualiza (hay que salir
          // antes de ella en el aparato; la nueva se instala encima).
          if (s.app && L.compareVersions(version, s.app.version) < 0) {
            stop(); stop = () => {};
            $('#hw-dev', d).hidden = true;
            const box = $('#hw-outdated', d);
            box.hidden = false;
            box.innerHTML = out(html`<div class="card tip warn" id="hw-old">${icon('shield')}<span>${t('hw.ver.old', { have: version, need: s.app.version })}</span></div>
              <div class="card tip" id="hw-quit">${icon('ledger')}<span>${t('hw.ver.quit')}</span></div>`);
            return HID.release();
          }
          $('#hw-outdated', d).hidden = true;
          s.found = version;
          $('#hw-found', d).hidden = false; $('#hw-found b', d).textContent = t('hw.install.found', { version });
          $('#hw-install', d).hidden = true; $('#hw-dev', d).hidden = true;
          $('#hw-next', d).disabled = false;
          const here = s.step;
          setTimeout(() => { if (s.step === here && d.open) go(5); }, 1200); // se ve un momento que la ha encontrado, y sigue solo
        };
        if (s.found) return;
        // Buscar la app abierta. Solo cuando el instalador ha terminado (o antes de empezar): nunca a la vez.
        const watch = () => {
          stop();
          const box = $('#hw-dev', d);
          box.hidden = false;
          box.scrollIntoView({ block: 'nearest' });
          stop = deviceWatch(box, { onReady: (_, st0) => found(st0.version) });
        };
        try { s.app ??= await installer.load(); } catch (e) { $('#hw-install', d).innerHTML = out(stopCard(e.message)); return; }
        if (s.step !== 4) return;
        $('#hw-install', d).innerHTML = out(installer.view({ app: s.app, os: env.os }));
        installer.mount($('#hw-install', d), { app: s.app, explain: ledgerErr, release: () => { stop(); stop = () => {}; $('#hw-dev', d).hidden = true; return HID.release(); }, installed: watch });
        // Una sola mirada al entrar, por si la app ya está puesta y abierta (el instalador aún no ha empezado).
        // Después se suelta el aparato: mientras el instalador trabaja, la web no lo tiene abierto ni le envía nada.
        try { const st0 = await L.probe(await HID.connect()); if (st0.stage === 'ready' && s.step === 4) return found(st0.version); } catch { /* se verá al buscar */ }
        if (s.step === 4) await HID.release();
      },
    }),
    // Fases: 'device' (se espera al aparato) → 'compare' (dirección en la web y en el aparato) → 'save' (confirmada;
    // falta guardarla) → 'added'. 'problem' si algo falla.
    5: () => ({
      next: s.added.length > 0,
      body: html`<h3>${t('hw.addr.title')}</h3><p class="lead">${t('hw.addr.lead')}</p>
        ${s.added.length ? html`<ul class="checks" id="hw-added">${s.added.map((w) => html`<li class="ok">${icon('check')}<span><b>${t('hw.addr.added', { label: w.label })}</b><small>${w.address}</small></span></li>`)}</ul>` : ''}
        ${s.phase === 'device' ? html`<ul class="checks" id="hw-dev"></ul>`
          : s.phase === 'compare' || s.phase === 'save' ? html`<div id="hw-compare"><small class="hint">${t('hw.addr.account', { n: s.account + 1 })}</small><div class="addr">${spell(s.address)}</div>
            ${s.phase === 'save' ? html`<button type="button" class="primary wide" id="hw-save">${t('hw.addr.save')}</button>`
              : html`<p class="hwlook"><span class="spin"></span><b>${t('hw.addr.compare')}</b></p>
                <ul class="hwsee"><li>${screen('Verify Webchain address')}${buttons('right')}<span>${t('hw.addr.see')}</span></li>
                  <li>${screen('Confirm')}${buttons('both')}<span>${t('hw.addr.confirm')}</span></li></ul>`}</div>`
          : s.phase === 'problem' ? html`${stopCard(s.problem, 'hw-addr-problem')}<button type="button" class="primary" id="hw-again">${t('hw.sign.retry')}</button>`
          : html`<button type="button" class="ghost wide" id="hw-more">${icon('plus')} ${t('hw.addr.more')}</button>`}`,
      mount() {
        const fail = (e) => { if (e.code === 'cancelled' || s.step !== 5) return; s.phase = 'problem'; s.problem = ledgerErr(e); render(); };
        const save = async () => {
          const entry = { label: t('hw.label', { n: s.account + 1 }), address: s.address, index: s.account };
          d.classList.remove('hwwide');
          try {
            const { password, vault } = await authorize(t('hw.addr.pw'));
            const w = V.addLedger(vault, entry);
            await V.save(password, vault);
            activate(w);
            s.added.push(w); s.phase = 'added';
          } catch (e) { if (e.message !== 'cancel') note('bad', e.message === 'duplicate' ? t('wallets.duplicate') : e.message); }
          render(); // si se canceló la contraseña, queda el botón «Guardar» para repetir sin volver al aparato
        };
        // Pide la dirección de la primera cuenta que aún no esté en este navegador y la enseña en el aparato.
        const ask = async (transport) => {
          try {
            const have = new Set(V.wallets().map((w) => w.address));
            let n = 0, address;
            for (; n < 50; n++) { address = await L.getAddress(transport, n); if (!have.has(address)) break; }
            s.account = n; s.address = address; s.phase = 'compare';
            render();
            let seen;
            try { seen = await L.getAddress(transport, n, { display: true }); } catch (e) { throw e.code === 'rejected' ? new L.LedgerError('addr_rejected') : e; }
            if (seen !== address) throw new L.LedgerError('wrong_account');
            if (s.step !== 5) return;
            s.phase = 'save';
            await save();
          } catch (e) { fail(e); }
        };
        const begin = () => { s.phase = 'device'; s.problem = null; render(); };
        if ($('#hw-save', d)) $('#hw-save', d).onclick = save;
        if ($('#hw-again', d)) $('#hw-again', d).onclick = begin;
        if ($('#hw-more', d)) $('#hw-more', d).onclick = begin;
        // No se añade una cuenta con una app anterior a la publicada: se vuelve al paso de instalar, que la actualiza.
        if ($('#hw-dev', d)) stop = deviceWatch($('#hw-dev', d), { onReady: async (transport, dev) => {
          if ((await appAge(dev.version)).age === 'old') { if (s.step === 5) { s.found = null; go(4); } return; }
          if (s.step === 5) ask(transport);
        } });
      },
    }),
    6: () => ({
      next: true, last: true,
      body: html`<div class="done"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="23"/><path d="m15 27 8 8 14-16"/></svg></div>
        <h3>${t('hw.done.title')}</h3>
        <ul class="hwpoints">${[1, 2, 3].map((i) => html`<li>${icon('check')}<span>${t('hw.done.' + i)}</span></li>`)}</ul>
        <p class="hint"><a href="#/help/ledger" id="hw-help">${t('hw.done.help')}</a></p>`,
      mount() { $('#hw-help', d).onclick = () => d.close(); },
    }),
  };

  function render() {
    const v = views[s.step]();
    d.classList.add('hwwide');
    d.innerHTML = out(html`<form class="hw wizard" novalidate data-step="${s.step}">${head()}
      <div class="hwpane">${v.body}</div>
      <div class="actions">
        <button type="button" class="ghost" data-cancel>${t(v.last ? 'common.done' : 'common.cancel')}</button>
        ${s.step > 1 && !v.last ? html`<button type="button" class="ghost" id="hw-back">${t('hw.back')}</button>` : ''}
        ${v.last ? '' : html`<button type="button" class="primary" id="hw-next" ${v.next ? '' : 'disabled'}>${t('common.continue')}</button>`}
      </div></form>`);
    $('form', d).onsubmit = (ev) => ev.preventDefault();
    $('[data-cancel]', d).onclick = () => d.close();
    if ($('#hw-back', d)) $('#hw-back', d).onclick = () => go(s.step - 1);
    if ($('#hw-next', d)) $('#hw-next', d).onclick = () => go(s.step + 1);
    d.onclose = closed(d, () => { stop(); d.onclose = null; d.classList.remove('hwwide'); HID.release(); finish(s.added); });
    if (!d.open) d.showModal();
    v.mount?.();
  }
  render();
  return done;
}

/** La orden para quitar la app del aparato (para la ayuda). */
export const uninstallCommand = (os, app) => command(os, app, 'uninstall');

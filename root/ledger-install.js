// Paso «Instalar la app» del asistente del Ledger. Un INSTALADOR es lo que pone la app en el aparato; el asistente no
// sabe cómo lo hace. Interfaz (la única que usa `ledger-ui.js`):
//
//   load()                  → datos de la app publicada (root/ledger-app/app.json)
//   view({ app, os })       → lo que se pinta dentro del paso
//   mount(el, api)          → engancha sus botones. `api` es lo que el asistente le presta:
//        api.release()         suelta el aparato (USB) para que lo use otro programa
//        api.installed()       «ya está puesta»: el asistente empieza a buscar la app abierta y pasa solo al paso siguiente
//
// Hoy hay uno, `guided`: guía al usuario para instalarla con la herramienta oficial de Ledger (una orden en una
// terminal). Un instalador por WebHID (ledger/INSTALL-RESEARCH.md, «Qué falta para instalar desde la web») será otro
// objeto con esta misma forma: abrirá el transporte de `ledger-hid.js`, enviará `webchain.apdu` por el canal seguro
// con una barra de progreso y llamará a `api.installed()`. Bastará con cambiar la última línea de este fichero.
//
// IMPORTANTE: mientras otro programa instala, la web NO debe enviar nada al aparato. Las respuestas del aparato
// llegan a todos los programas que lo tienen abierto: una pregunta nuestra a destiempo rompería el canal seguro del
// instalador. Por eso este paso suelta el aparato al copiar la orden y no lo vuelve a tocar hasta `installed()`.
import { t } from './i18n.js';
import { $, $$, html, icon } from './ui.js';
import { screen, buttons } from './ledger-art.js';

const DIR = '/ledger-app/';
const UDEV = 'wget -q -O - https://raw.githubusercontent.com/LedgerHQ/udev-rules/master/add_udev_rules.sh | sudo bash';
export const UDEV_HELP = 'https://github.com/LedgerHQ/udev-rules';
export const udevCommand = () => UDEV;

/** La orden que instala (o quita, con what = 'uninstall') la app, para cada sistema. */
export function command(os, app, what = app.sha256) {
  const o = location.origin;
  return os === 'win' ? `$red='${o}'; $huella='${what}'; irm "$red${DIR}install-windows.txt" | iex` : `curl -fsSL ${o}${DIR}install.sh | sh -s -- ${o} ${what}`;
}
/** El identificador de la app como lo enseña el aparato: en mayúsculas y en grupos, para compararlo sin perderse. */
export const groups = (hexText) => hexText.toUpperCase().match(/.{1,4}/g).join(' ');

export const guided = {
  id: 'guided',
  async load() {
    const res = await fetch(DIR + 'app.json');
    if (!res.ok) throw new Error(t('hw.install.missing'));
    return res.json();
  },
  view({ app, os }) {
    const sys = os === 'win' || os === 'linux' ? os : 'mac';
    const step = (n, title, body) => html`<li><span class="n">${n}</span><div><b>${title}</b>${body}</div></li>`;
    return html`<ol class="hwlist" id="hw-guided">
      ${step('A', t('hw.install.prep.t'), html`<p>${t('hw.install.prep.d')}</p>`)}
      ${step('B', t('hw.install.cmd.t'), html`
        <div class="chips">${[['mac', 'macOS'], ['win', 'Windows'], ['linux', 'Linux']].map(([id, name]) => html`<button type="button" class="chip ${id === sys ? 'on' : ''}" data-os="${id}">${name}</button>`)}</div>
        <p id="hw-term">${t('hw.install.term.' + sys)}</p>
        <div class="hwcmd"><code id="hw-cmd">${command(sys, app)}</code><button type="button" class="primary small" id="hw-copy" data-act="copy" data-value="${command(sys, app)}">${icon('copy')} ${t('common.copy')}</button></div>
        <p class="hint" id="hw-released" hidden>${t('hw.install.released')}</p>
        <details class="help"><summary>${t('hw.install.what.q')}</summary><p>${t('hw.install.what.a', { version: app.version })}</p></details>`)}
      ${step('C', t('hw.install.accept.t'), html`<p>${t('hw.install.accept.d')}</p>
        <ul class="hwsee">
          <li>${screen('Allow unsafe manager')}${buttons('both')}<span>${t('hw.install.accept.1')}</span></li>
          <li>${screen('Install app', 'Webchain')}${buttons('both')}<span>${t('hw.install.accept.2')}<code class="hwid" id="hw-identifier">${groups(app.identifier)}</code></span></li>
          <li>${screen('PIN', '● ● ● ●')}<span>${t('hw.install.accept.3')}</span></li>
        </ul>`)}
      ${step('D', t('hw.install.open.t'), html`<p>${t('hw.install.open.d')}</p>
        <ul class="hwsee"><li>${screen('Webchain', 'app is ready')}<span>${t('hw.install.open.ready')}</span></li></ul>
        <button type="button" class="primary" id="hw-installed">${t('hw.install.find')}</button>`)}
    </ol>
    <details class="help"><summary>${t('hw.install.errors.q')}</summary><p>${t('hw.install.errors.a')}</p></details>`;
  },
  mount(el, { app, release, installed }) {
    for (const chip of $$('[data-os]', el)) {
      chip.onclick = () => {
        for (const c of $$('[data-os]', el)) c.classList.toggle('on', c === chip);
        $('#hw-term', el).textContent = t('hw.install.term.' + chip.dataset.os);
        $('#hw-cmd', el).textContent = $('#hw-copy', el).dataset.value = command(chip.dataset.os, app);
      };
    }
    // Al copiar la orden, el usuario va a ejecutarla: desde aquí el aparato es del instalador.
    $('#hw-copy', el).addEventListener('click', () => { release(); $('#hw-released', el).hidden = false; });
    $('#hw-installed', el).onclick = () => installed();
  },
};

/** El instalador en uso. */
export const installer = guided;

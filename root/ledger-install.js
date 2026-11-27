// Paso «Instalar la app» del asistente del Ledger. Un INSTALADOR es lo que pone la app en el aparato; el asistente no
// sabe cómo lo hace. Interfaz (la única que usa `ledger-ui.js`):
//
//   load()                  → datos de la app publicada (root/ledger-app/app.json)
//   view({ app, os })       → lo que se pinta dentro del paso
//   mount(el, api)          → engancha sus botones. `api` es lo que el asistente le presta:
//        api.release()         suelta el aparato (USB) para que lo use otro programa
//        api.installed()       «ya está puesta»: el asistente empieza a buscar la app abierta y pasa solo al paso siguiente
//
// Hay dos:
//   · `web`: instala desde esta misma página, por USB (WebHID), con un botón. Hace lo que la herramienta oficial de
//     Ledger (`ledger-loader.js`); lo que se instala lo confirma el usuario en el aparato. Lleva dentro al otro, plegado,
//     por si el navegador o el aparato no se dejan.
//   · `guided`: guía al usuario para instalarla con la herramienta oficial de Ledger (una orden en una terminal).
//
// IMPORTANTE: mientras otro programa instala, la web NO debe enviar nada al aparato. Las respuestas del aparato
// llegan a todos los programas que lo tienen abierto: una pregunta nuestra a destiempo rompería el canal seguro del
// instalador. Por eso este paso suelta el aparato al copiar la orden y no lo vuelve a tocar hasta `installed()`.
import { t } from './i18n.js';
import { $, $$, html, icon } from './ui.js';
import { screen, buttons } from './ledger-art.js';
import { LedgerError, APP_NAME, MODELS, probe, hex } from './ledger.js';
import * as HID from './ledger-hid.js';
import * as loader from './ledger-loader.js';

const DIR = '/ledger-app/';
const UDEV = 'wget -q -O - https://raw.githubusercontent.com/LedgerHQ/udev-rules/master/add_udev_rules.sh | sudo bash';
export const UDEV_HELP = 'https://github.com/LedgerHQ/udev-rules';
export const udevCommand = () => UDEV;

// La alternativa por terminal son las órdenes de la herramienta oficial, A LA VISTA: nada de «descarga este guion y
// ejecútalo». Un guion servido por el nodo de entrada era darle a ese nodo ejecución en el ordenador del usuario
// (ronda 15). Ahora lo único que viene de la red es el fichero de la app, que solo se le pasa al Ledger.
const LEDGERBLUE = '0.1.58'; // la versión con la que se estudió y se contrastó el proceso
const TARGET = '0x33100004'; // Nano S Plus
/** La orden que instala (o quita, con what = 'uninstall') la app, para cada sistema. */
export function command(os, app, what = 'install') {
  const o = location.origin;
  // Lo que se interpola en una orden de terminal se comprueba antes: el origen de esta página y un nombre de fichero simple.
  if (!/^https?:\/\/(\[[0-9a-f:]+\]|[a-z0-9.-]+)(:\d+)?$/i.test(o) || !/^[\w.-]+$/.test(String(app.file))) throw new LedgerError('bad_script');
  const win = os === 'win';
  const home = win ? '$HOME\\.webchain-ledger' : '~/.webchain-ledger';
  const bin = (tool) => (win ? `& ${home}\\Scripts\\${tool}` : `${home}/bin/${tool}`);
  const file = win ? `${home}\\${app.file}` : `${home}/${app.file}`;
  const steps = [
    `${win ? 'py -3' : 'python3'} -m venv ${home}`,
    `${bin('pip')} install ledgerblue==${LEDGERBLUE}`,
    ...(what === 'uninstall'
      ? [`${bin('python')} -m ledgerblue.deleteApp --targetId ${TARGET} --appName ${APP_NAME}`]
      : [win ? `iwr ${o}${DIR}${app.file} -OutFile ${file}` : `curl -fsSL ${o}${DIR}${app.file} -o ${file}`,
        `${bin('python')} -m ledgerblue.runScript --scp --targetId ${TARGET} --fileName ${file}`]),
  ];
  return steps.join(win ? '; ' : ' && ');
}
/** El identificador de la app como lo enseña el aparato: en mayúsculas y en grupos, para compararlo sin perderse. */
export const groups = (hexText) => hexText.toUpperCase().match(/.{1,4}/g).join(' ');

export const guided = {
  id: 'guided',
  async load() {
    const res = await fetch(DIR + 'app.json');
    if (!res.ok) throw new Error(t('hw.install.missing'));
    const app = await res.json();
    // Lo que se pinta y se usa de este fichero tiene forma fija: versión, nombre de fichero simple y dos huellas.
    const hex64 = (x) => typeof x === 'string' && /^[0-9a-f]{64}$/.test(x);
    if (!/^\d+\.\d+\.\d+$/.test(String(app?.version)) || !/^[\w.-]+$/.test(String(app.file)) || !hex64(app.sha256) || !hex64(app.identifier)) throw new Error(t('hw.install.missing'));
    return app;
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
          <li>${screen('Install app', 'Webchain')}${buttons('both')}<span>${t('hw.install.accept.2')}<code class="hwid" id="hw-identifier">${groups(app.identifier)}</code><small>${t('hw.install.verify')}</small></span></li>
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

// Cuánto se espera a que el aparato responda antes de decirle al usuario que mire su pantalla. Una orden normal tarda
// centésimas; si tarda más, es que el aparato está preguntando algo.
const LOOK_MS = 1500;
// Cuánto se espera a que el usuario acepte abrir la app antes de dejarle que la abra a mano.
const OPEN_MS = 20000;

/** Descarga el guion de carga y comprueba que es el que anuncia `app.json` (misma huella). */
async function fetchScript(app) {
  if (!/^[\w.-]+$/.test(String(app.file))) throw new LedgerError('bad_script');
  const res = await fetch(DIR + app.file, { cache: 'no-store' });
  if (!res.ok) throw new LedgerError('bad_script');
  const bytes = new Uint8Array(await res.arrayBuffer());
  if (hex(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))) !== app.sha256) throw new LedgerError('bad_script');
  return new TextDecoder().decode(bytes);
}

export const web = {
  id: 'web',
  load: guided.load,
  view({ app, os }) {
    return html`<div id="hw-web">
      <ul class="hwpoints"><li>${icon('check')}<span><b>${t('hw.install.prep.t')}.</b> ${t('hw.install.prep.d')}</span></li></ul>
      <button type="button" class="primary wide" id="hw-web-go">${icon('ledger')} ${t('hw.web.go')}</button>
      <div id="hw-web-run" hidden>
        <p class="hwlook"><span class="spin"></span><b id="hw-web-msg"></b></p>
        <progress id="hw-web-bar" max="1" value="0"></progress>
        <ul class="hwsee" id="hw-web-allow" hidden><li>${screen('Allow unsafe manager')}${buttons('both')}<span>${t('hw.install.accept.1')}</span></li></ul>
        <ul class="hwsee" id="hw-web-confirm" hidden>
          <li>${screen('Install app', 'Webchain')}${buttons('both')}<span>${t('hw.install.accept.2')}<code class="hwid" id="hw-web-identifier">${groups(app.identifier)}</code><small>${t('hw.install.verify')}</small></span></li>
          <li>${screen('PIN', '● ● ● ●')}<span>${t('hw.install.accept.3')}</span></li>
        </ul>
        <ul class="hwsee" id="hw-web-open" hidden><li>${screen('Webchain', 'app is ready')}<span>${t('hw.install.open.ready')}</span></li></ul>
      </div>
      <div class="card tip warn" id="hw-web-problem" hidden>${icon('shield')}<span id="hw-web-why"></span></div>
    </div>
    <details class="help" id="hw-other"><summary>${t('hw.web.other')}</summary>${guided.view({ app, os })}</details>`;
  },
  mount(el, api) {
    guided.mount(el, api);
    const { app, installed, explain } = api;
    const go = $('#hw-web-go', el), run = $('#hw-web-run', el), msg = $('#hw-web-msg', el), bar = $('#hw-web-bar', el);
    const part = (id, on) => { $('#hw-web-' + id, el).hidden = !on; };
    let look; // aviso de «mira tu Ledger» si una orden tarda
    const say = (text, { allow = false, confirm = false, open = false } = {}) => { msg.textContent = text; part('allow', allow); part('confirm', confirm); part('open', open); };
    const fail = (e) => {
      clearTimeout(look);
      run.hidden = true; go.hidden = false; go.disabled = false; go.lastChild.textContent = ' ' + t('hw.web.again');
      $('#hw-web-why', el).textContent = explain(e); part('problem', true);
    };
    go.onclick = async () => {
      go.disabled = true; part('problem', false);
      try {
        // 1 · El aparato: el modelo, desbloqueado y en su pantalla principal.
        const transport = await HID.connect({ ask: true });
        if (!transport) throw new LedgerError('no_device');
        const st = await probe(transport);
        if (st.stage === 'wrong_model') throw new LedgerError('wrong_model', { model: MODELS[st.model]?.name ?? '?' });
        if (st.stage === 'locked') throw new LedgerError('locked');
        if (st.stage === 'ready' && st.version === app.version) return installed(); // ya la tiene, y abierta
        if (st.stage !== 'dashboard') throw new LedgerError('not_dashboard');
        go.hidden = true; run.hidden = false; bar.max = 1; bar.value = 0;
        say(t('hw.web.channel'));
        const script = await fetchScript(app);
        // 2 · Canal y carga. El aparato pregunta dos veces; la web lo anuncia cuando toca.
        await loader.install(transport, script, { on: ({ stage, done, total }) => {
          clearTimeout(look);
          if (stage === 'allow') return say(t('hw.web.allow'), { allow: true });
          if (stage !== 'load') return;
          bar.max = total; bar.value = done;
          say(t('hw.web.load', { done, total }));
          if (done < total) look = setTimeout(() => say(t('hw.web.look'), { confirm: true }), LOOK_MS);
        } });
        // 3 · Abrirla. El aparato pregunta; al abrirla se reconecta por USB y esta orden queda sin respuesta: es lo
        // esperado. Si no pregunta o no la abre, el usuario la abre a mano y el asistente la encuentra igual.
        say(t('hw.web.done'), { open: true });
        let timer;
        const waited = new Promise((ok) => { timer = setTimeout(() => ok('late'), OPEN_MS); });
        const late = await Promise.race([loader.requestOpen(transport, APP_NAME).then(() => 'ok', () => 'ok'), waited]);
        clearTimeout(timer);
        if (late === 'late') await HID.release();
        run.hidden = true;
        installed();
      } catch (e) { fail(e); }
    };
  },
};

/** El instalador en uso. */
export const installer = web;

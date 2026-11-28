// Prueba de extremo a extremo de la web con la app Webchain REAL de Ledger, en el emulador oficial (Speculos).
//
//   node test/ledger-emulador.mjs            (necesita Docker, Chrome y la app compilada: ledger/build.sh)
//
// No forma parte de `npm run test:web`: descarga nada, pero arranca un contenedor. Levanta su propia red de tres
// nodos, el emulador con el modelo Nano S Plus y un Chrome sin interfaz. En la página, `navigator.hid` se sustituye
// por el puente de test/ledger-simulado.js: el transporte WebHID de la web trabaja de verdad (informes de 64 bytes)
// y cada orden sale hacia este proceso, que la entrega al emulador. Este guion hace de usuario: pulsa los botones
// del aparato y lee su pantalla.
//
// Comprueba, con la app y sus pantallas reales:
//   · el asistente añade la cuenta 0 del aparato: la dirección que enseña la web es la que enseña el aparato;
//   · un envío: lo que la web anuncia («debe decir esto») es, pantalla a pantalla, lo que enseña el aparato; la
//     firma del aparato la acepta la red (otro nodo ve el saldo);
//   · un rechazo en el aparato no envía nada;
//   · firma a ciegas (app de terceros): la huella SHA-256 que enseña la web es la que enseña el aparato, y la firma
//     es válida;
//   · cada tipo de operación: las pantallas que anuncia la web son las del aparato, títulos incluidos (un valor
//     largo sale por partes con el número delante: «1/3 Args (raw)»; un `data: null` se anuncia «null»);
//   · texto libre (una declaración con tildes, emoji y saltos de línea; el motivo de una retirada, el nombre del
//     token y las claves de registro de una propuesta): la web anuncia
//     el texto simplificado que enseña el aparato, tras la pantalla «Simplified» que lo avisa, con una línea que lo explica, y la
//     firma vale sobre el texto original;
//   · la versión de la app: con la publicada se firma sin avisos; con una posterior, con un aviso; con una anterior
//     la web no envía nada a firmar y ofrece actualizarla;
//   · una operación del root que no está en la tabla, no encaja en su vista o lleva un nombre que no es ASCII exacto
//     (rondas 15A y 16): la web lo dice sin enviar nada al aparato, y el aparato, si se le envía de todos modos, la
//     rechaza sin enseñar nada.
//
// Puertos: red 20260-20262, emulador 20270, Chrome 20280. Solo para y borra lo que arranca.
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openWalletFile } from '../src/keystore.js';
import { canonical, verifyTx } from '../src/crypto.js';
import * as hd from '../root/hd.js';
import { walletFromSecret } from '../src/client.js';
import { fakeLedgerSource, TEST_PHRASE } from './ledger-simulado.js';
process.env.WEBCHAIN_PASSWORD = 'contraseña-de-prueba';

const REPO = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const BIN = path.join(REPO, 'bin', 'webchain.js');
const APP_DIR = path.join(REPO, 'ledger', 'target', 'nanosplus', 'release');
const IMAGE = process.env.LEDGER_IMAGE ?? 'ghcr.io/ledgerhq/ledger-app-builder/ledger-app-dev-tools:latest';
const CHROME = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => p && fs.existsSync(p));
if (!CHROME) { console.log('No se encuentra Chrome. Indica su ruta con la variable CHROME.'); process.exit(0); }
if (!fs.existsSync(path.join(APP_DIR, 'webchain'))) { console.log('Falta la app compilada: ejecuta ledger/build.sh.'); process.exit(1); }

const PORT = 20260, SPECULOS_PORT = 20270, DBG = 20280;
const BASE = `http://localhost:${PORT}`, SPECULOS = `http://127.0.0.1:${SPECULOS_PORT}`, PW = 'correcta-1234';
const NAME = `webchain-ledger-web-${process.pid}`;
const S = fs.mkdtempSync(path.join(os.tmpdir(), 'webchain-ledger-'));
const SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (s) => console.log('✓ ' + s);
const procs = [];
let container = false;

// ── El aparato: REST del emulador (órdenes, botones y pantalla) ──
const dev = async (method, p, body) => { const r = await fetch(SPECULOS + p, { method, ...(body ? { body: JSON.stringify(body), headers: { 'content-type': 'application/json' } } : {}) }); if (!r.ok) throw new Error(`speculos ${p}: HTTP ${r.status}`); return r.json(); };
const press = (button) => dev('POST', `/button/${button}`, { action: 'press-and-release' });
const screenNow = async () => (await dev('GET', '/events?currentscreenonly=true')).events.map((e) => e.text).join('\n');
async function stable() { let prev = await screenNow(); for (let i = 0; i < 100; i++) { await sleep(40); const cur = await screenNow(); if (cur === prev && cur !== '') return cur; prev = cur; } throw new Error('la pantalla del aparato no se estabiliza'); }
async function waitScreen(ok, what) { for (let i = 0; i < 200; i++) { const s = await stable(); if (ok(s)) return s; await sleep(40); } throw new Error('el aparato no llega a: ' + what + ' · pantalla: ' + JSON.stringify(await screenNow())); }
const HOME = /app is ready/;
/** Recorre una revisión en el aparato como un usuario y devuelve lo que ha enseñado: [[título, valor]…]. */
async function walk({ approve = true, blind = false, first = /^Review operation/, last = /^Sign operation/ } = {}) {
  let s = await waitScreen((x) => !HOME.test(x), 'el comienzo de la revisión');
  if (blind) { if (!/^Blind signing ahead/.test(s)) throw new Error('el aparato no avisa de la firma a ciegas: ' + s); await press('both'); s = await waitScreen((x) => x !== s, 'tras el aviso'); }
  if (!first.test(s)) throw new Error('revisión inesperada en el aparato: ' + s);
  const fields = [];
  for (let i = 0; i < 500; i++) {
    const prev = s; await press('right'); s = await waitScreen((x) => x !== prev, 'la pantalla siguiente');
    if (last.test(s)) break;
    const [title, ...lines] = s.split('\n');
    const name = title.replace(/ \(\d+\/\d+\)$/, '');
    const before = fields.at(-1);
    if (before && before[0] === name && /\(\d+\/\d+\)$/.test(title) && !/\(1\/\d+\)$/.test(title)) before[1] += lines.join(''); else fields.push([name, lines.join('')]);
  }
  if (!approve) { const prev = s; await press('right'); s = await waitScreen((x) => x !== prev, 'la pantalla de rechazo'); if (!/^Reject|^Cancel/.test(s)) throw new Error('no hay pantalla de rechazo: ' + s); }
  await press('both');
  await waitScreen((x) => HOME.test(x), 'la pantalla de inicio de la app');
  return fields;
}
// El aparato parte las líneas largas y no enseña los espacios del borde: se compara sin espacios.
const flat = (fields) => fields.map(([k, v]) => `${k}=${String(v).replace(/\s/g, '')}`).join(' | ');

async function main() {
  // ── Red de tres validadores ──
  const dirOf = (n) => `${S}/${n}`;
  const cli = (n, ...args) => execFileSync('node', [BIN, '--dir', dirOf(n), ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const startNode = (n) => procs.push(spawn('node', [BIN, 'start', '--dir', dirOf(n)], { stdio: 'ignore' }));
  const up = async (port) => { for (let i = 0; i < 100; i++) { if (await fetch(`http://localhost:${port}/_/api/status`).then((r) => r.ok, () => false)) return; await sleep(200); } throw new Error('el nodo no arranca en el puerto ' + port); };
  cli('a', 'init', '--port', String(PORT), '--supply', '1001000000', '--stake', '1000000'); startNode('a'); await up(PORT);
  for (const [n, port] of [['b', PORT + 1], ['c', PORT + 2]]) { cli(n, 'join', BASE, '--port', String(port)); startNode(n); await up(port); }
  for (const n of ['b', 'c']) cli('a', 'stake', JSON.parse(fs.readFileSync(`${dirOf(n)}/node.json`)).address, '1000000');
  const api = (p) => fetch(`http://localhost:${PORT + 2}/_/api/${p}`).then((r) => r.json()); // se pregunta a OTRO nodo
  const eventually = async (check, what) => { for (let i = 0; i < 100; i++) { if (await check().catch(() => false)) return; await sleep(150); } throw new Error('timeout (otro nodo): ' + what); };
  const founder = openWalletFile(`${dirOf('a')}/wallets/founder.json`, process.env.WEBCHAIN_PASSWORD).address;
  const chain = (await api('status')).chain;

  // ── Emulador: Nano S Plus con la app compilada y la frase pública de pruebas ──
  execFileSync('docker', ['run', '-d', '--rm', '--name', NAME, '-p', `127.0.0.1:${SPECULOS_PORT}:5000`, '-v', `${APP_DIR}:/webchain-app:ro`, IMAGE,
    'speculos', '--model', 'nanosp', '--display', 'headless', '--seed', TEST_PHRASE, '--api-port', '5000', '--apdu-port', '9999', '/webchain-app/webchain'], { stdio: ['ignore', 'pipe', 'pipe'] });
  container = true;
  for (let i = 0; ; i++) { if (await screenNow().then((s) => HOME.test(s), () => false)) break; if (i > 150) throw new Error('el emulador no arranca'); await sleep(300); }
  const account0 = (await walletFromSecret(await hd.accountSecret(TEST_PHRASE, 0))).address;
  log(`red propia (${chain}) y emulador Speculos (Nano S Plus) en marcha · cuenta 0 de la frase de pruebas: ${account0.slice(0, 14)}…`);

  // ── Chrome, con el puente en lugar de navigator.hid ──
  procs.push(spawn(CHROME, ['--headless=new', `--remote-debugging-port=${DBG}`, `--user-data-dir=${S}/chrome`, '--window-size=1240,1000', '--no-first-run', '--lang=es-ES', 'about:blank'], { stdio: 'ignore' }));
  let target;
  for (let i = 0; i < 60 && !target; i++) { target = (await fetch(`http://localhost:${DBG}/json`).then((r) => r.json()).catch(() => [])).find((x) => x.type === 'page'); if (!target) await sleep(200); }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => { ws.onopen = r; });
  let id = 0; const pending = new Map(); const errors = []; let apdus = 0, signApdus = 0;
  let fakeVersion = null; // para probar el control de versión de la web: lo que el puente contesta a GET_VERSION en lugar del aparato
  const send = (method, params = {}) => new Promise((r) => { pending.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id) { pending.get(d.id)?.(d); pending.delete(d.id); return; }
    if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text);
    // El puente: la orden que la web ha enviado por «USB» llega aquí, va al emulador y su respuesta vuelve a la página.
    if (d.method === 'Runtime.bindingCalled' && d.params.name === 'ledgerBridgeSend') {
      const { id: n, apdu } = JSON.parse(d.params.payload);
      apdus += 1; if (apdu.startsWith('e003')) signApdus += 1;
      dev('POST', '/apdu', { data: apdu }).then((r) => send('Runtime.evaluate', { expression: `window.__ledgerBridgeReply(${n}, ${JSON.stringify(fakeVersion && apdu === 'e001000000' ? fakeVersion + '9000' : r.data)})` }), (e) => errors.push('puente: ' + e.message));
    }
  };
  await send('Runtime.enable'); await send('Page.enable');
  await send('Runtime.addBinding', { name: 'ledgerBridgeSend' });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: fakeLedgerSource({ bridge: true, granted: true }) });
  const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, userGesture: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? 'eval'); return r.result.result.value; };
  const until = async (expr, what, n = 160) => { for (let k = 0; k < n; k++) { if (await ev(expr).catch(() => false)) return; await sleep(150); } throw new Error('timeout en la web: ' + what + ' · diálogo: ' + (await ev(`document.querySelector('#dialog')?.innerText.slice(0, 300)`).catch(() => ''))); };
  const click = (sel) => ev(`document.querySelector(${JSON.stringify(sel)}).click()`);
  const text = (sel) => ev(`document.querySelector(${JSON.stringify(sel)})?.innerText`);
  const shot = async (name) => { if (!SHOTS) return; await sleep(500); const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${SHOTS}/${name}.png`, Buffer.from(r.result.data, 'base64')); };
  const dlgTitle = (t) => until(`document.querySelector('#dialog').open && document.querySelector('#dialog h3').textContent.includes(${JSON.stringify(t)}) && !document.querySelector('#dialog [data-ok]').disabled`, 'diálogo ' + t);
  const dlg = (vals = {}) => ev(`(() => { const d = document.querySelector('#dialog'); for (const [k, v] of Object.entries(${JSON.stringify(vals)})) { const el = d.querySelector('[name=' + k + ']'); if (el.type === 'checkbox') el.checked = !!v; else el.value = v; } d.querySelector('form').requestSubmit(d.querySelector('[data-ok]')); })()`);
  const step = (n) => until(`document.querySelector('#dialog').open && document.querySelector('#dialog form.wizard')?.dataset.step === '${n}'`, 'asistente, paso ' + n);
  const webFields = () => ev(`[...document.querySelectorAll('#hw-fields .hwscreen')].map((s) => [s.querySelector('b').innerText, s.querySelector('span')?.innerText ?? ''])`);

  // 1 · El asistente, desde la bienvenida («Ya tengo una… → Un Ledger»), hasta añadir la cuenta 0.
  await send('Page.navigate', { url: BASE + '/' }); await sleep(900);
  await ev(`localStorage.setItem('wc.lang', 'es')`); await send('Page.navigate', { url: BASE + '/?es=1' });
  await until(`document.querySelector('[data-act=have]')`, 'bienvenida');
  await click('[data-act=have]'); await dlgTitle('¿Cómo la quieres traer?'); await dlg({ how: 'ledgerSetup' });
  await step(1); await until(`!document.querySelector('#hw-next').disabled`, 'navegador válido'); await click('#hw-next');
  await step(2); await click('[data-model=nanosp]'); await until(`document.querySelector('#hw-connect')`, 'conectar'); await click('#hw-connect');
  await until(`document.querySelector('#hw-model-ok')`, 'modelo comprobado'); await click('#hw-next');
  await step(3); await click('#hw-understood'); await click('#hw-next');
  // Paso 4: la app ya está abierta en el emulador. La web lo ve con la orden del sistema (B0 01) y pasa sola.
  await until(`document.querySelector('#hw-found') && !document.querySelector('#hw-found').hidden`, 'app detectada en el aparato real');
  const found = (await text('#hw-found')).trim();
  await step(5);
  await until(`document.querySelector('#hw-compare')`, 'dirección en la web');
  const webAddress = (await text('#hw-compare .hwaddr')).replace(/\s/g, '');
  const shownAddress = await walk({ first: /^Verify Webchain\s*address/, last: /^Confirm/ });
  if (webAddress !== account0 || flat(shownAddress).split('=')[1] !== account0) throw new Error(`direcciones distintas · web ${webAddress} · aparato ${flat(shownAddress)} · frase ${account0}`);
  await dlgTitle('Crea tu contraseña'); await dlg({ a: PW, b: PW });
  await until(`document.querySelector('#hw-added')`, 'cuenta añadida'); await shot('E01-cuenta');
  await click('#hw-next'); await step(6); await click('#dialog [data-cancel]');
  await until(`document.querySelector('#who')?.innerText.includes('Ledger 1')`, 'cuenta del Ledger en uso');
  log(`asistente con el aparato real: «${found}» · la dirección de la web es la que enseña el aparato («${shownAddress[0][0]}») y la de la cuenta 0 de la frase · cuenta añadida`);

  // 2 · Un envío. Lo que la web anuncia tiene que ser, pantalla a pantalla, lo que enseña el aparato.
  cli('a', 'transfer', account0, '40');
  await eventually(async () => (await api('account/' + account0)).balance === 40e6, 'saldo de la cuenta del aparato');
  const send1 = async (amount) => {
    await send('Page.navigate', { url: BASE + '/?n=' + Date.now() + '#/wallets' }); await until(`document.querySelector('.wallet.on [data-act=send]')`, 'wallets');
    await click('.wallet.on [data-act=send]'); await dlgTitle('Enviar'); await dlg({ to: founder, amount }); await dlgTitle('¿Todo correcto?'); await dlg();
    await until(`document.querySelector('#hw-fields')`, 'operación anunciada en la web');
    return webFields();
  };
  const had = (await api('account/' + founder)).balance;
  let announced = await send1('2,5'); await shot('E02-firma');
  let onDevice = await walk();
  if (flat(announced) !== flat(onDevice)) throw new Error(`la web anuncia otra cosa que el aparato\n  web:     ${flat(announced)}\n  aparato: ${flat(onDevice)}`);
  await until(`document.querySelector('#note').classList.contains('show') && document.querySelector('#note').innerText.includes('Hecho')`, 'operación confirmada');
  await eventually(async () => (await api('account/' + founder)).balance === had + 2.5e6, 'envío firmado por el aparato');
  log('envío firmado en el aparato real y aceptado por la red · la web anunció exactamente sus pantallas: ' + onDevice.map(([k, v]) => `${k}: ${v.length > 24 ? v.slice(0, 14) + '…' : v}`).join(' → '));

  // 3 · Rechazo en el aparato: la web lo dice y no llega nada a la red.
  const nonce = (await api('account/' + account0)).next;
  announced = await send1('1');
  onDevice = await walk({ approve: false });
  await until(`document.querySelector('#hw-problem')?.dataset.code === 'rejected'`, 'aviso de rechazo');
  const said = (await text('#hw-problem')).trim();
  await click('#dialog [data-cancel]'); await sleep(1200);
  if ((await api('account/' + account0)).next !== nonce) throw new Error('una operación rechazada en el aparato ha llegado a la red');
  log(`rechazo en el aparato real: «${said}» · nada llega a la red`);

  // 4 · Firma a ciegas (texto con tildes): la huella de la web es la del aparato, y la firma vale.
  const args = { nombre: 'Ledger', texto: 'canción con eñe' };
  const service = 's' + '0123456789abcdef'.repeat(2).slice(0, 24);
  const signing = ev(`import('/ledger-ui.js').then((U) => U.ledgerSign(JSON.parse(localStorage['wc.wallets']).find((w) => w.origin === 'ledger'), { service: ${JSON.stringify(service)}, method: 'guardar', args: ${JSON.stringify(args)}, value: 3250000 }).then((tx) => tx, (e) => ({ error: e.message })))`);
  await until(`document.querySelector('#hw-blind') && document.querySelector('#hw-digest')`, 'aviso de firma a ciegas'); await shot('E03-a-ciegas');
  const digest = (await text('#hw-digest')).replace(/\s/g, '').toLowerCase();
  await click('#hw-blind-ok'); await until(`document.querySelector('#hw-fields')`, 'operación a ciegas anunciada');
  announced = await webFields();
  onDevice = await walk({ blind: true });
  if (flat(announced) !== flat(onDevice)) throw new Error(`a ciegas, la web anuncia otra cosa que el aparato\n  web:     ${flat(announced)}\n  aparato: ${flat(onDevice)}`);
  const deviceDigest = onDevice.find(([k]) => k === 'SHA-256')[1].replace(/\s/g, '').toLowerCase();
  const signed = await signing;
  if (deviceDigest !== digest || signed.error || !verifyTx(chain, signed)) throw new Error('firma a ciegas: huella o firma incorrectas ' + JSON.stringify({ digest, deviceDigest, signed }));
  log(`firma a ciegas con el aparato real: aviso antes de enviar · huella ${digest.slice(0, 16)}… igual en la web y en el aparato · pantallas: ${onDevice.map(([k]) => k).join(', ')} · firma válida para la red (verifyTx)`);

  // 5 · Cada tipo de operación: la lista de pantallas que calcula la web (root/ledger.js, `review`) frente a las
  // que enseña la app de verdad (ledger/src/tx.rs). Si un día divergen, la web anunciaría algo que el aparato no enseña.
  const other = 'w' + '2'.repeat(64), nodeAddr = 'w' + '3'.repeat(64);
  const cases = [
    ['root', 'grant', { to: other, amount: 250000000, days: 30, stake: true, node: nodeAddr }],
    ['root', 'grant', { to: other, amount: 100000001, days: 365 }],
    ['root', 'stake', { amount: 5000000 }],
    ['root', 'unstake', { node: nodeAddr, amount: 1 }],
    ['root', 'restake', { from: nodeAddr, to: other, amount: 7000000 }],
    ['root', 'vote', { id: 12, yes: false }],
    ['root', 'propose', { kind: 'params', data: { baseFee: 700, gasPrice: 2 } }],
    ['root', 'propose', { kind: 'halt', data: null }],                                 // «Data: null», no «None» (ronda 15A, H4)
    ['root', 'name_rent', { name: 'visitas', days: 30, auto: true }],
    ['root', 'domain_rent', { domain: 'miweb.test', days: 30, auto: false, target: service }],
    ['root', 'deploy', { codeHash: 'ab'.repeat(32), size: 2048 }],
    ['root', 'statement', { text: null }],
    ['root', 'statement', { text: 'Declaración del nodo: operamos desde Barcelona — 100 % renovable.\n¿Dudas? Escríbenos, «sin compromiso» 😀', part: 1, parts: 2 }], // texto libre: simplificado
    ['root', 'statement', { text: 'áéíóúñçüß… '.repeat(60) }],                         // simplificado y por partes
    ['root', 'propose', { kind: 'hide', data: { targets: [{ kind: 'name', id: 'visitas' }], category: 'fraud', reason: 'Suplantación de «Tienda»:\nengaña a quien paga' } }],
    ['root', 'propose', { kind: 'halt_extend', data: { reason: 'Sigue el fallo: hace falta más tiempo. Motivo «técnico», con comillas " y barra \\.' } }],
    ['root', 'propose', { kind: 'token', data: { name: 'Céntimo «nuevo» 円', symbol: 'CTM' } }],                // nombre del token: exacto, con \\uXXXX
    ['root', 'propose', { kind: 'erase', data: { targets: [{ kind: 'record', id: 'd' + '0'.repeat(24), key: 'canción/1' }, { kind: 'record', id: 'd' + '0'.repeat(24), key: 'é"},{"id":"x' }], category: 'illegal', reason: 'Engaño' } }], // claves de registro: exactas; motivo: simplificado
    ['root', 'name_point', { name: 'visitas', target: service }],
    ['root', 'name_auto', { name: 'visitas', auto: false }],
    ['root', 'domain_point', { domain: 'miweb.test', target: null }],
    ['root', 'domain_auto', { domain: 'miweb.test', auto: true }],
    ['root', 'domain_check', { domain: 'miweb.test' }],
    ['root', 'domain_check', { domain: 'miweb.test', wallet: other }],
    ['root', 'store_create', { services: [service] }],
    ['root', 'withdraw', {}],
    ['root', 'handout_claim', {}],                                                     // pedir tokens: sin argumentos
    ['root', 'handout_fund', { amount: 5000000 }],                                     // dotar el fondo de entregas
    ['root', 'name_point', { name: 'visitas', target: null }],
    [service, 'buy', { item: 'ticket', list: [1, 2, 3], note: 'a "quoted" word' }, 3250000],
    [service, 'save', { text: 'lorem ipsum dolor sit amet '.repeat(22) }],             // más de 240 caracteres: por partes
  ];
  let titles = [], simplifiedSeen = 0, escapedSeen = 0;
  for (const [svc, method, a, value] of cases) {
    await ev(`(() => { const d = document.querySelector('#dialog'); if (d.open) d.close(); d.innerHTML = ''; })()`); // sin restos de la firma anterior
    const done = ev(`import('/ledger-ui.js').then((U) => U.ledgerSign(JSON.parse(localStorage['wc.wallets']).find((w) => w.origin === 'ledger'), ${JSON.stringify({ service: svc, method, args: a, value })}).then((tx) => tx, (e) => ({ error: e.message })))`);
    await until(`document.querySelector('#hw-fields')`, `${method} anunciada`);
    announced = await webFields();
    // Texto libre que el aparato no puede dibujar: una pantalla lo avisa antes, y la web lo explica (y solo entonces).
    const simplified = announced.some(([k]) => k === 'Simplified');
    const exact = method === 'propose' ? [a.data?.name, ...(a.data?.targets ?? []).map((x) => x.key)].filter((x) => typeof x === 'string') : []; // lo que tiene efecto: exacto
    const lossy = method === 'statement' ? a.text : method === 'propose' ? a.data?.reason : null;                                             // lo que solo se guarda: simplificado
    const expectSimplified = svc === 'root' && typeof lossy === 'string' && /[^\x20-\x7e]/.test(lossy);
    const escapedShown = announced.some(([k]) => k === 'Escaped');
    if (escapedShown !== (svc === 'root' && exact.some((x) => /[^\x20-\x7e]/.test(x))) || escapedShown !== await ev(`!!document.querySelector('#hw-escaped')`)) throw new Error(`${svc}.${method}: aviso de caracteres escapados ${escapedShown ? 'inesperado' : 'ausente'} en la web`);
    if (escapedShown) escapedSeen += 1;
    if (simplified !== expectSimplified || simplified !== await ev(`!!document.querySelector('#hw-simplified')`)) throw new Error(`${svc}.${method}: aviso de texto simplificado ${simplified ? 'inesperado' : 'ausente'} en la web`);
    if (simplified) simplifiedSeen += 1;
    onDevice = await walk();
    if (flat(announced) !== flat(onDevice)) throw new Error(`${svc}.${method}: la web anuncia otra cosa que el aparato\n  web:     ${flat(announced)}\n  aparato: ${flat(onDevice)}`);
    const tx = await done;
    if (tx.error || !verifyTx(chain, tx)) throw new Error(`${svc}.${method}: firma no válida ` + JSON.stringify(tx));
    if (canonical(tx.args) !== canonical(a)) throw new Error(`${svc}.${method}: lo firmado no es el texto original`);
    if (method === 'propose' && a.data === null && !flat(onDevice).includes('Data=null')) throw new Error('propose con data:null: el aparato no enseña «null»: ' + flat(onDevice));
    if (method === 'save') titles = onDevice.map(([k]) => k).filter((k) => k.includes('Args'));
    await ev(`document.querySelector('#dialog').close()`);
  }
  // Un valor largo sale por partes, con el número de parte DELANTE del nombre (ronda 15A, H5).
  if (titles.length < 3 || titles.some((k, i) => k !== `${i + 1}/${titles.length} Args (raw)`)) throw new Error('títulos de las partes inesperados en el aparato: ' + JSON.stringify(titles));
  log(`${cases.length} operaciones más (cesiones, stake, voto, propuestas, nombres, dominio, publicar, declaración, apps con pago, argumentos largos y vistas en bruto): la web anuncia en todas lo mismo que enseña el aparato, y las firmas valen · partes: ${titles.join(', ')} · ${simplifiedSeen} con texto libre simplificado (pantalla «Simplified» en el aparato y aviso en la web) · ${escapedSeen} con nombre de token o claves de registro enseñados exactos (pantalla «Escaped» y aviso en la web), firmadas sobre el texto original`);

  // 5b · Ronda 17: una propuesta puede aplicarse en la misma operación que la hace (si quien firma tiene el umbral).
  // Dos propuestas que difieren en un solo carácter no ASCII tienen que verse DISTINTAS, en la web y en el aparato.
  const rec17 = 'd' + '0'.repeat(24);
  const erase17 = (kind, key) => ({ kind, data: { targets: [{ kind: 'record', id: rec17, key }], category: 'illegal', reason: 'Motivo del borrado, sin tildes' } });
  const token17 = (name) => ({ kind: 'token', data: { name, symbol: 'PTA' } });
  const pairs17 = [[erase17('erase', 'factura-año-2024'), erase17('erase', 'factura-aňo-2024')], [erase17('hide', 'perfil/José'), erase17('hide', 'perfil/Josè')], [token17('中'), token17('文')]];
  for (const pair of pairs17) {
    const seen = [];
    for (const a of pair) {
      await ev(`(() => { const d = document.querySelector('#dialog'); if (d.open) d.close(); d.innerHTML = ''; })()`);
      const done = ev(`import('/ledger-ui.js').then((U) => U.ledgerSign(JSON.parse(localStorage['wc.wallets']).find((w) => w.origin === 'ledger'), ${JSON.stringify({ service: 'root', method: 'propose', args: a })}).then((tx) => tx, (e) => ({ error: e.message })))`);
      await until(`document.querySelector('#hw-fields')`, 'propuesta anunciada');
      announced = await webFields();
      onDevice = await walk();
      if (flat(announced) !== flat(onDevice)) throw new Error(`propose ${a.kind}: la web anuncia otra cosa que el aparato\n  web:     ${flat(announced)}\n  aparato: ${flat(onDevice)}`);
      const tx = await done;
      if (tx.error || !verifyTx(chain, tx) || canonical(tx.args) !== canonical(a)) throw new Error(`propose ${a.kind}: firma no válida ` + JSON.stringify(tx));
      const data = (fields) => fields.filter(([k]) => k.endsWith('Data')).map(([, v]) => v.replace(/\s/g, '')).join('');
      seen.push([data(announced), data(onDevice)]);
      await ev(`document.querySelector('#dialog').close()`);
    }
    if (seen[0][0] === seen[1][0] || seen[0][1] === seen[1][1]) throw new Error('dos propuestas distintas se ven igual: ' + JSON.stringify(seen));
  }
  log(`${pairs17.length} pares de propuestas (erase, hide, token) que difieren en un carácter no ASCII (ñ/ň, é/è, 中/文): pantallas distintas en la web y en el aparato, y cada una es la firmada`);

  // 6 · Una sola presentación por efecto (ronda 15A, H1). Una operación del root con vista legible que lleva algo
  // que esa vista no espera, o texto que la pantalla no enseña, NO se firma: ni en bruto ni a ciegas. La web lo dice
  // antes de enviar nada; y si el mensaje llega al aparato de todos modos, el aparato lo rechaza sin enseñar nada.
  const signRaw = async (message) => { // el mensaje, directo al aparato (cuenta 0), sin pasar por la web
    const payload = Buffer.concat([Buffer.from([0, 0, 0, 0]), message]);
    let r;
    for (let off = 0; off < payload.length; off += 255) {
      const chunk = payload.subarray(off, off + 255);
      r = (await dev('POST', '/apdu', { data: Buffer.from([0xe0, 0x03, off ? 0x80 : 0x00, off + 255 < payload.length ? 0x80 : 0x00, chunk.length, ...chunk]).toString('hex') })).data;
      if (!r.endsWith('9000')) break;
    }
    return r;
  };
  const refusedCases = [
    ['transfer', { to: other, amount: 1000000, memo: 'x' }, 'un argumento de más'],
    ['transfer', { to: other, amount: 1000000, memo: '' }, 'un argumento de más, vacío'],
    ['transfer', { to: other, amount: 1000000, memo: 'é' }, 'un argumento de más con una tilde'],
    ['transfer', { to: other, amount: 1000000, memo: 'Gracias por tu compra. '.repeat(170) }, 'relleno'],
    ['transfer', { to: other, amount: 1000000 }, 'un pago adjunto', 5],
    ['name_rent', { name: 'p\u0430ypal', days: 30 }, 'un nombre con una «а» cirílica'],
    ['domain_rent', { domain: 'año.test', days: 30 }, 'un dominio con eñe'],
    ['domain_rent', { domain: 'miweb.test', days: 30, target: null }, 'un destino null, que las reglas toman por «sin indicar»'],
    ['propose', { kind: 'token', data: { name: 'Centimo', symbol: 'CÉN' } }, 'datos de propuesta con tilde fuera del texto libre'],
    ['propose', { kind: 'hide', data: { targets: [{ kind: 'name', id: 'cançó' }], category: 'other', reason: 'x' } }, 'un objetivo de retirada con un nombre no ASCII'],
    ['report', { a: {}, b: {} }, 'un método que firman los nodos, fuera de la tabla'],
    ['metodo_futuro', { nota: 'ñ' }, 'un método que no está en la tabla, con texto no ASCII'],
    ['restake', { from: nodeAddr, to: other }, 'restake sin importe'],
    ['grant', { to: other, amount: 250000000, days: 30, stake: false, node: nodeAddr }, 'grant sin stake y con nodo'],
  ];
  let saidUnexpected = '';
  for (const [method, a, what, value] of refusedCases) {
    await ev(`(() => { const d = document.querySelector('#dialog'); if (d.open) d.close(); d.innerHTML = ''; })()`);
    const before = signApdus;
    const done = ev(`import('/ledger-ui.js').then((U) => U.ledgerSign(JSON.parse(localStorage['wc.wallets']).find((w) => w.origin === 'ledger'), ${JSON.stringify({ service: 'root', method, args: a, value })}).then(() => 'FIRMADA', (e) => e.message))`);
    await until(`document.querySelector('#hw-problem')?.dataset.code === 'unexpected' && document.querySelector('#hw-retry').hidden`, `aviso de que el Ledger no firma ${method} (${what})`);
    saidUnexpected = (await text('#hw-problem')).trim();
    await click('#dialog [data-cancel]');
    if ((await done) !== 'cancel') throw new Error(`${method} (${what}): la firma no termina cancelada`);
    if (signApdus !== before) throw new Error(`${method} (${what}): la web ha enviado al aparato una operación que este no firma`);
    const from = account0, nonce = (await api('account/' + account0)).next;
    const answer = await signRaw(Buffer.from(canonical({ chain, service: 'root', method, args: a, from, nonce, value })));
    if (answer !== '6a80' || !HOME.test(await stable())) throw new Error(`${method} (${what}): el aparato no rechaza sin pantallas (respuesta ${answer}, pantalla ${JSON.stringify(await screenNow())})`);
  }
  log(`${refusedCases.length} operaciones del root que no están en la tabla, no encajan en su vista legible o llevan un nombre que no es ASCII exacto: la web avisa sin enviar nada («${saidUnexpected}») y el aparato las rechaza (6a80) sin enseñar nada`);

  // 7 · La web no opera con una app anterior a la publicada. La app del emulador ES la publicada (todo lo anterior
  // se ha firmado sin avisos de versión); aquí el puente contesta otra versión a GET_VERSION, y lo demás es real.
  const published = JSON.parse(fs.readFileSync(path.join(REPO, 'root', 'ledger-app', 'app.json'), 'utf8')).version;
  const signWith = (args) => ev(`import('/ledger-ui.js').then((U) => U.ledgerSign(JSON.parse(localStorage['wc.wallets']).find((w) => w.origin === 'ledger'), ${JSON.stringify({ service: 'root', method: 'transfer', args })}).then((tx) => tx, (e) => ({ error: e.message })))`);
  const reset = () => ev(`(() => { const d = document.querySelector('#dialog'); if (d.open) d.close(); d.innerHTML = ''; })()`);
  // Posterior a la publicada: firma, con una línea que lo dice.
  await reset(); fakeVersion = '630000';
  let pendingTx = signWith({ to: founder, amount: 1000000 });
  await until(`document.querySelector('#hw-fields') && document.querySelector('#hw-newer')`, 'firma con aviso de app posterior');
  const newerSaid = (await text('#hw-newer')).trim();
  announced = await webFields(); onDevice = await walk();
  let signedTx = await pendingTx;
  if (flat(announced) !== flat(onDevice) || signedTx.error || !verifyTx(chain, signedTx) || !newerSaid.includes('99.0.0') || !newerSaid.includes(published)) throw new Error('con una app posterior a la publicada no se firma con su aviso: ' + JSON.stringify({ newerSaid, signedTx }));
  // Anterior a la publicada: nada se envía a firmar; se explica y se ofrece actualizar con el instalador.
  await reset(); fakeVersion = '000001';
  const signsSoFar = signApdus;
  pendingTx = signWith({ to: founder, amount: 1000000 });
  await until(`document.querySelector('#hw-old') && document.querySelector('#hw-update')`, 'aviso de app anterior a la publicada');
  const oldSaid = (await text('#hw-old')).trim();
  await sleep(1500);
  if (signApdus !== signsSoFar || !HOME.test(await stable()) || await ev(`!!document.querySelector('#hw-fields')`)) throw new Error('con una app anterior a la publicada la web ha enviado algo a firmar');
  if (!oldSaid.includes('0.0.1') || !oldSaid.includes(published)) throw new Error('el aviso de app anterior no dice las versiones: ' + oldSaid);
  await click('#hw-update');
  await until(`document.querySelector('#hw-quit') && document.querySelector('#hw-web-go')`, 'guía para salir de la app e instalador');
  // (Instalar no se puede probar aquí: el emulador no trae el panel del aparato. Lo prueba test/ledger-web.js con
  // el panel simulado.) Con la versión al día, la misma firma se pide de nuevo y sale bien.
  fakeVersion = null;
  await click('#dialog [data-cancel]');
  if ((await pendingTx).error !== 'cancel') throw new Error('la firma con una app anterior no termina cancelada');
  await reset();
  pendingTx = signWith({ to: founder, amount: 1000000 });
  await until(`document.querySelector('#hw-fields')`, 'firma con la app publicada');
  if (await ev(`!!document.querySelector('#hw-old, #hw-newer, #hw-nopub')`)) throw new Error('con la app publicada, el diálogo de firma avisa de la versión');
  await walk(); signedTx = await pendingTx;
  if (signedTx.error || !verifyTx(chain, signedTx)) throw new Error('firma no válida con la app publicada');
  log(`versión de la app (${published}, la del emulador): firma sin avisos · posterior (99.0.0): firma con «${newerSaid}» · anterior (0.0.1): «${oldSaid.slice(0, 120)}…», nada se envía a firmar y se ofrece «Actualizar la app»`);

  if (errors.length) throw new Error('errores en la página o en el puente:\n' + [...new Set(errors)].join('\n'));
  log(`${apdus} órdenes cruzaron el puente (WebHID de la web → emulador)`);
}

try { await main(); console.log('\nTODO CORRECTO'); } catch (e) { console.log('✗ ' + e.message); process.exitCode = 1; console.log('\nHAY FALLOS'); }
// Solo se para lo que este guion arrancó: su contenedor y sus procesos.
if (container) { try { execFileSync('docker', ['stop', NAME], { stdio: 'ignore' }); } catch { /* ya parado */ } }
for (const p of procs) p.kill();
await sleep(300);
fs.rmSync(S, { recursive: true, force: true });
process.exit(process.exitCode ?? 0);

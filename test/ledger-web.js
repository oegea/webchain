// Pruebas de la web con un Ledger: el asistente «Usar un Ledger» y la firma en el aparato, con el aparato simulado
// de test/ledger-simulado.js (que firma de verdad: la red acepta las operaciones). Las lanza test/browser.js.
import { fakeLedgerSource, TEST_PHRASE, OTHER_PHRASE, PRODUCT } from './ledger-simulado.js';
import * as hd from '../root/hd.js';
import * as wc from '../src/client.js';
import { canonical, sha256 } from '../src/crypto.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * ctx: { p, attach, BASE, PW, REPO, log, api, cli, eventually, useWallet, principal }
 * Al terminar deja en la bóveda dos cuentas de Ledger y vuelve a la wallet que estaba en uso.
 */
export async function ledgerTests({ p, attach, BASE, PW, log, api, cli, eventually, useWallet, principal }) {
  const sim = (code) => p.ev(`(() => { const L = window.__ledger; ${code} })()`);
  const stage = (st, what) => p.until(`document.querySelector('#hw-dev')?.dataset.stage === '${st}'`, what ?? 'estado ' + st);
  const step = (n) => p.until(`document.querySelector('#dialog').open && document.querySelector('#dialog form.wizard')?.dataset.step === '${n}'`, 'asistente, paso ' + n);
  const noRawKeys = async (where) => { const raw = await p.ev(`[...document.querySelectorAll('#dialog *')].filter((e) => !e.children.length && /^(hw|have|common)\\.[a-z0-9_.]+$/i.test(e.textContent.trim())).map((e) => e.textContent.trim())`); if (raw.length) throw new Error(`${where} muestra claves sin texto: ${raw.join(', ')}`); };
  const next = () => p.click('#hw-next');
  const nextOff = () => p.ev(`document.querySelector('#hw-next').disabled`);
  const closeWizard = async () => { await p.click('#dialog [data-cancel]'); await p.until(`!document.querySelector('#dialog').open`, 'asistente cerrado'); await sleep(700); };
  const accountOf = async (phrase, n) => (await wc.walletFromSecret(await hd.accountSecret(phrase, n))).address;
  const [ledger1, ledger2] = [await accountOf(TEST_PHRASE, 0), await accountOf(TEST_PHRASE, 1)];
  const before = await p.ev(`JSON.parse(sessionStorage.getItem('wc.session') ?? 'null')?.w`);

  // El aparato simulado sustituye a navigator.hid en esta pestaña (y en cada recarga).
  const source = fakeLedgerSource({ phrase: TEST_PHRASE });
  await p.send('Page.addScriptToEvaluateOnNewDocument', { source });
  await p.send('Browser.grantPermissions', { origin: BASE, permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] });
  await p.send('Emulation.setFocusEmulationEnabled', { enabled: true }); // sin interfaz, la página no tiene el foco y no podría copiar
  await p.go(BASE + '/?ledger=1#/wallets'); await p.until(`document.querySelector('[data-act=ledgerSetup]') && window.__ledger`, 'opción «Usar un Ledger» en Wallets');

  // A · Navegador sin WebHID: el asistente se detiene en el primer paso y dice qué navegador usar.
  await sim(`L.hid = false`);
  await p.click('[data-act=ledgerSetup]'); await step(1);
  await p.until(`document.querySelector('#hw-browser-no') && document.querySelector('#hw-stop')`, 'parada por navegador sin WebHID'); await p.shot('H01-sin-webhid');
  if (!(await nextOff())) throw new Error('el asistente deja continuar en un navegador sin WebHID');
  log('Ledger · navegador sin WebHID: «' + (await p.text('#hw-browser-no')).replace(/\s+/g, ' ') + '» · «' + (await p.text('#hw-stop')).trim() + '» · Continuar desactivado');
  await noRawKeys('el paso 1');
  await closeWizard();

  // B · Con WebHID: paso 1 en verde. Paso 2: los modelos no soportados detienen; el conectado se comprueba por USB.
  await sim(`L.hid = true; L.app = 'BOLOS'`);
  await p.click('[data-act=ledgerSetup]'); await step(1);
  await p.until(`document.querySelector('#hw-browser-ok') && !document.querySelector('#hw-next').disabled`, 'navegador válido'); await p.shot('H02-navegador');
  await next(); await step(2);
  if (!(await nextOff())) throw new Error('el paso del modelo deja continuar sin elegir');
  const stops = [];
  for (const [model, word] of [['nanox', 'Nano X'], ['stax', 'Stax'], ['nanos', 'Nano S antiguo']]) {
    await p.click(`[data-model=${model}]`); await p.until(`document.querySelector('.hwmodel.on')?.dataset.model === '${model}' && document.querySelector('#hw-stop')?.innerText.includes(${JSON.stringify(word)})`, 'parada con ' + model);
    if (!(await nextOff()) || await p.ev(`!!document.querySelector('#hw-connect')`)) throw new Error('el asistente deja seguir con un ' + model);
    stops.push(`${model}: «${(await p.text('#hw-stop')).trim().slice(0, 60)}…»`);
    if (model === 'nanox') await p.shot('H03-modelo-no-soportado');
  }
  log('Ledger · modelos que detienen el asistente → ' + stops.join(' ‖ '));
  // Elige Nano S Plus pero enchufa un Nano X: lo dice el identificador USB, y no se pasa.
  await sim(`L.productId = ${PRODUCT.nanox}`);
  await p.click('[data-model=nanosp]'); await p.until(`document.querySelector('#hw-connect')`, 'botón de conectar');
  await p.click('#hw-connect'); await p.until(`document.querySelector('#hw-model-problem')?.innerText.includes('Nano X')`, 'modelo conectado distinto del elegido');
  if (!(await nextOff())) throw new Error('el asistente deja seguir con un Nano X conectado');
  log('Ledger · elegido Nano S Plus, conectado un Nano X: «' + (await p.text('#hw-model-problem')).trim() + '»');
  await sim(`L.productId = ${PRODUCT.nanosp}; L.granted = false`);
  await p.click('#hw-connect'); await p.until(`document.querySelector('#hw-model-ok') && !document.querySelector('#hw-next').disabled`, 'Nano S Plus conectado'); await p.shot('H04-modelo');
  await noRawKeys('el paso 2');
  await next(); await step(3);

  // C · Qué es: no se sigue sin marcar «Lo he entendido».
  if (!(await nextOff())) throw new Error('se puede seguir sin aceptar la explicación');
  const points = await p.ev(`[...document.querySelectorAll('.hwpoints li b')].map((b) => b.innerText).join(' · ')`);
  await p.shot('H05-que-es'); await noRawKeys('el paso 3');
  await p.click('#hw-understood'); await p.until(`!document.querySelector('#hw-next').disabled`, 'casilla marcada');
  log('Ledger · explicación honrada antes de instalar: ' + points);
  await next(); await step(4);

  // D · Instalar, la alternativa por terminal: una orden para copiar, el identificador de la app, y la web no toca el
  // aparato mientras se instala.
  await p.until(`document.querySelector('#hw-cmd') && document.querySelector('#hw-identifier')`, 'guía de instalación');
  await p.ev(`document.querySelector('#hw-other').open = true`); // la orden de terminal es ahora la alternativa, plegada
  const app = await fetch(BASE + '/ledger-app/app.json').then((r) => r.json());
  const apdu = Buffer.from(await fetch(BASE + '/ledger-app/' + app.file).then((r) => r.arrayBuffer()));
  if (sha256(apdu) !== app.sha256) throw new Error('la huella publicada no es la del fichero de la app que sirve la red');
  await p.click('[data-os=mac]');
  const unix = await p.text('#hw-cmd');
  // Órdenes de la herramienta oficial, a la vista: lo único que viene de la red es el fichero de la app. Ningún guion.
  const wantUnix = `python3 -m venv ~/.webchain-ledger && ~/.webchain-ledger/bin/pip install ledgerblue==0.1.58 && curl -fsSL ${BASE}/ledger-app/${app.file} -o ~/.webchain-ledger/${app.file} && ~/.webchain-ledger/bin/python -m ledgerblue.runScript --scp --targetId 0x33100004 --fileName ~/.webchain-ledger/${app.file}`;
  if (unix !== wantUnix) throw new Error('orden de instalación inesperada: ' + unix);
  await p.click('[data-os=win]');
  const win = await p.text('#hw-cmd');
  if (!win.includes('ledgerblue.runScript --scp --targetId 0x33100004') || !win.includes(`iwr ${BASE}/ledger-app/${app.file}`) || /\| *(iex|sh)\b/.test(win + unix)) throw new Error('orden de Windows inesperada: ' + win);
  await p.click('[data-os=mac]');
  for (const f of ['install.sh', 'install-windows.txt']) if (await fetch(`${BASE}/ledger-app/${f}`).then((r) => r.ok)) throw new Error('la red sigue sirviendo un guion de instalación: ' + f);
  if ((await p.text('#hw-identifier')).replace(/\s/g, '').toLowerCase() !== app.identifier) throw new Error('el identificador de la app que enseña la web no es el publicado');
  await sleep(600); // la única mirada al entrar ya ha pasado
  await p.click('#hw-copy'); await p.until(`!document.querySelector('#hw-released').hidden`, 'aviso de que se ha soltado el aparato'); await p.shot('H06-instalar');
  const sentBefore = await sim(`return L.sent`);
  await sleep(2600);
  if ((await sim(`return L.sent`)) !== sentBefore || await p.ev(`navigator.hid.getDevices().then((d) => d.some((x) => x.opened))`)) throw new Error('la web sigue usando el aparato mientras trabaja el instalador');
  if ((await p.ev(`navigator.clipboard.readText()`)) !== unix) throw new Error('la orden copiada no es la que se enseña');
  log(`Ledger · instalar: orden «${unix.slice(0, 58)}…» copiada · app ${app.version} (${apdu.length} bytes, huella comprobada), sin guiones remotos · la web suelta el aparato y no le envía nada (${sentBefore} órdenes antes y después)`);
  await noRawKeys('el paso 4');
  // «Ya está instalada»: ahora sí lo mira, dice qué falta en cada momento y pasa sola cuando la app está abierta.
  // D2 · Instalar con un botón, desde la web (el panel del aparato es el simulado de test/bolos-simulado.mjs).
  const webProblem = async (what) => { await p.until(`!document.querySelector('#hw-web-problem').hidden && !document.querySelector('#hw-web-go').disabled`, what); return (await p.text('#hw-web-why')).trim(); };
  const webFails = [];
  await sim(`L.locked = true`); await p.click('#hw-web-go'); webFails.push('bloqueado: «' + (await webProblem('aviso de Ledger bloqueado')) + '»');
  await sim(`L.locked = false; L.app = 'Bitcoin'`); await p.click('#hw-web-go'); webFails.push('app abierta: «' + (await webProblem('aviso de app abierta')) + '»');
  await sim(`L.app = 'BOLOS'; L.approve = 'no'`); await p.click('#hw-web-go'); webFails.push('rechazado en el aparato: «' + (await webProblem('aviso de instalación rechazada')) + '»');
  if (await sim(`return L.bolos.installed.size`)) throw new Error('queda una app instalada tras rechazar en el aparato');
  await noRawKeys('el paso 4 con un fallo');
  log('Ledger · instalar desde la web, lo que puede fallar → ' + webFails.join(' ‖ '));
  // Ahora bien: el aparato pregunta tres cosas y la web anuncia cada una justo cuando toca.
  await sim(`L.approve = 'wait'; L.bolos.received.length = 0`);
  await p.click('#hw-web-go');
  await p.until(`!document.querySelector('#hw-web-allow').hidden && window.__ledger.waiting`, 'aviso de «permitir el instalador»'); await p.shot('H06b-permitir');
  if ((await sim(`return L.seen.at(-1).kind`)) !== 'manager') throw new Error('el aparato no pregunta por el instalador cuando la web lo anuncia');
  await sim(`L.press(true)`);
  await p.until(`!document.querySelector('#hw-web-confirm').hidden && window.__ledger.waiting`, 'aviso de «confirma la app y pon el PIN»'); await p.shot('H06c-confirmar');
  if ((await sim(`return L.seen.at(-1).kind`)) !== 'install') throw new Error('el aparato no pide confirmar la app cuando la web lo anuncia');
  if ((await p.text('#hw-web-identifier')).replace(/\s/g, '').toLowerCase() !== app.identifier) throw new Error('el identificador que enseña la web al instalar no es el publicado');
  const bar = await p.ev(`[document.querySelector('#hw-web-bar').value, document.querySelector('#hw-web-bar').max]`);
  await sim(`L.press(true)`);
  await p.until(`!document.querySelector('#hw-web-open').hidden && window.__ledger.waiting`, 'aviso de «abre la app»'); await p.shot('H06d-abrir');
  // Lo que ha recibido el aparato es, orden por orden, el fichero que publica la red.
  const sentLines = apdu.toString().trim().split('\n').map((l) => l.trim().slice(10));
  const gotLines = await sim(`return L.bolos.received.map((b) => [...b].map((x) => x.toString(16).padStart(2, '0')).join(''))`);
  if (JSON.stringify(gotLines) !== JSON.stringify(sentLines)) throw new Error('el aparato no ha recibido exactamente el guion publicado');
  if ((await sim(`return L.bolos.installed.get('Webchain')`)) !== sentLines.filter((l) => l.startsWith('06')).length) throw new Error('la app no ha quedado instalada entera');
  log(`Ledger · instalar desde la web con un botón: el aparato pregunta «permitir instalador» → «instalar app» (identificador comprobado, barra en ${bar[0]}/${bar[1]}) → «abrir»; recibe las ${sentLines.length} órdenes del guion publicado, idénticas`);
  // El usuario no acepta abrirla desde la web: el asistente pasa a buscarla y dice qué falta en cada momento.
  await sim(`L.press(false)`); await stage('dashboard');
  await sim(`L.locked = true`); await stage('locked');
  const seenStages = ['bloqueado: «' + (await p.text('#hw-dev .todo small')).trim() + '»'];
  await sim(`L.locked = false`); await stage('dashboard'); seenStages.push('en el panel: «' + (await p.text('#hw-dev .todo small')).trim() + '»');
  await sim(`L.app = 'Bitcoin'`); await stage('other_app'); seenStages.push('otra app: «' + (await p.text('#hw-dev .todo small')).trim() + '»');
  // Al abrir la app, el aparato se reconecta y el navegador puede pedir permiso de nuevo: aparece el botón de conectar.
  await sim(`L.app = 'Webchain'; L.replug({ forget: true })`); await stage('no_device');
  await p.until(`document.querySelector('#hw-dev [data-connect]')`, 'botón para volver a dar permiso'); await p.shot('H07-buscando');
  await sim(`L.approve = 'wait'`);
  await p.click('#hw-dev [data-connect]');
  await p.until(`!document.querySelector('#hw-found').hidden`, 'app detectada');
  const found = (await p.text('#hw-found')).trim();
  await step(5);
  log('Ledger · tras instalar, la web sondea → ' + seenStages.join(' ‖ ') + ' ‖ sin permiso: botón «Conectar mi Ledger» ‖ ' + found + ' → pasa sola al paso 5');

  // E · Comprobar la dirección: la de la web es la del aparato; se confirma en él y se guarda sin clave.
  await p.until(`document.querySelector('#hw-compare') && window.__ledger.waiting`, 'dirección en la web y en el aparato'); await p.shot('H08-direccion');
  const shown = (await p.text('#hw-compare .hwaddr')).replace(/\s/g, '');
  const onDevice = await sim(`return L.seen.at(-1)`);
  if (shown !== ledger1 || onDevice.kind !== 'address' || onDevice.address !== ledger1) throw new Error(`la dirección de la web (${shown}) no es la de la cuenta 0 de la frase del aparato (${ledger1})`);
  await noRawKeys('el paso 5');
  await sim(`L.press(true)`);
  await p.dlgTitle('Contraseña maestra'); await p.dlg({ a: PW });
  await p.until(`document.querySelector('#hw-added')?.innerText.includes('Ledger 1')`, 'cuenta 1 añadida');
  // Segunda cuenta: primero se rechaza en el aparato (no se añade nada), luego se acepta.
  await p.click('#hw-more');
  await p.until(`document.querySelector('#hw-compare') && window.__ledger.waiting`, 'segunda dirección');
  await sim(`L.press(false)`);
  await p.until(`document.querySelector('#hw-addr-problem')`, 'rechazo de la dirección en el aparato');
  const refusedAddr = (await p.text('#hw-addr-problem')).trim();
  if ((await p.ev(`JSON.parse(localStorage['wc.wallets']).filter((w) => w.origin === 'ledger').length`)) !== 1) throw new Error('se ha añadido una cuenta cuya dirección se rechazó en el aparato');
  await p.click('#hw-again');
  await p.until(`document.querySelector('#hw-compare') && window.__ledger.waiting`, 'segunda dirección, otra vez');
  await sim(`L.press(true)`);
  await p.dlgTitle('Contraseña maestra'); await p.dlg({ a: PW });
  await p.until(`document.querySelectorAll('#hw-added li').length === 2`, 'cuenta 2 añadida'); await p.shot('H09-cuentas');
  await next(); await step(6); await p.shot('H10-listo'); await noRawKeys('el paso 6');
  await closeWizard();
  await p.until(`document.querySelectorAll('.wallet .tag.hw').length === 2 && document.querySelector('#who .hwtag')`, 'cuentas de Ledger en la página, con su distintivo'); await p.shot('H11-wallets');
  const stored = await p.ev(`JSON.parse(localStorage['wc.wallets']).filter((w) => w.origin === 'ledger')`);
  if (stored.length !== 2 || stored[0].address !== ledger1 || stored[1].address !== ledger2 || stored[0].index !== 0 || stored[1].index !== 1) throw new Error('las cuentas de Ledger guardadas no son las cuentas 0 y 1 del aparato: ' + JSON.stringify(stored));
  // En la bóveda y en una copia de seguridad van como lo que son: sin clave. Al importar una copia NO entran: una
  // copia no puede demostrar que una dirección sea del aparato (una manipulada colaba una ajena como «tu Ledger»).
  const kept = await p.ev(`import('/vault.js').then(async (V) => {
    const v = await V.open(${JSON.stringify(PW)});
    const mine = v.wallets.filter((w) => w.origin === 'ledger');
    const copy = await V.readBackup(await V.backup('copia-ledger-1', v), 'copia-ledger-1');
    const fresh = V.empty();
    const r = await V.merge(fresh, copy);
    const forged = V.empty();
    const f = await V.merge(forged, { wallets: [{ label: 'ajena', address: 'w' + 'e'.repeat(64), origin: 'ledger', index: 0 }, { label: 'con clave', address: mine[0].address, origin: 'ledger', index: 0, secret: 'x' }] });
    return { secrets: mine.filter((w) => 'secret' in w).length, inCopy: copy.wallets.filter((w) => w.origin === 'ledger' && !('secret' in w)).length,
      restored: fresh.wallets.filter((w) => w.origin === 'ledger').length, skipped: r.skipped, forged: forged.wallets.length + ':' + f.added + ':' + f.skipped };
  })`);
  if (kept.secrets || kept.inCopy !== 2 || kept.restored !== 0 || kept.skipped !== 2 || kept.forged !== '0:0:2') throw new Error('las cuentas de Ledger no se guardan bien, o una copia las mete sin preguntar al aparato: ' + JSON.stringify(kept));
  log(`Ledger · dirección comprobada en el aparato y añadida: ${stored.map((w) => `${w.label} (${w.origin} nº${w.index})`).join(', ')} · rechazo en el aparato: «${refusedAddr.slice(0, 70)}…» · en la bóveda y en la copia, sin clave; al importar una copia no entran (hay que añadirlas con el aparato)`);

  // F · Enviar tokens firmando en el aparato. Entrar en la cuenta no pide contraseña.
  cli('a', 'transfer', ledger1, '60');
  await eventually(async () => (await api('account/' + ledger1)).balance === 60e6, 'saldo de la cuenta del Ledger');
  await p.go(BASE + '/?ledger=2#/wallets'); await p.until(`document.querySelector('[data-wallet="${ledger1}"] [data-act=use]')`, 'wallets');
  await sim(`L.granted = true; L.approve = 'wait'`);
  await p.click(`[data-wallet="${ledger1}"] [data-act=use]`);
  await p.until(`document.querySelector('#who').innerText.includes('Ledger 1') && !document.querySelector('#dialog').open`, 'entrar en la cuenta del Ledger sin contraseña');
  const send = async (amount) => { await p.click('.wallet.on [data-act=send]'); await p.dlgTitle('Enviar'); await p.dlg({ to: principal.address, amount }); await p.dlgTitle('¿Todo correcto?'); await p.dlg(); await p.until(`document.querySelector('#dialog h3')?.innerText.includes('Firma en tu Ledger')`, 'diálogo de firma en el Ledger'); };
  const review = () => p.until(`document.querySelector('#hw-fields') && window.__ledger.waiting`, 'operación en la pantalla del aparato');
  const screens = () => p.ev(`[...document.querySelectorAll('#hw-fields .hwscreen')].map((s) => s.querySelector('b').innerText + ': ' + (s.querySelector('span')?.innerText ?? ''))`);
  const chain = (await api('status')).chain;
  const received = async () => (await api('account/' + principal.address)).balance;
  let had = await received();
  await send('12,5'); await review(); await p.shot('H12-firma');
  const expected = [`Network: ${chain}`, 'Operation: Send', `To: ${principal.address}`, 'Amount: 12.5', `Nonce: ${(await api('account/' + ledger1)).next}`];
  if ((await screens()).join(' | ') !== expected.join(' | ')) throw new Error('la web no anuncia lo que enseñará el aparato: ' + (await screens()).join(' | '));
  // Lo que llega al aparato es exactamente el mensaje canónico que firmaría una wallet del navegador.
  const signedText = (await sim(`return L.seen.at(-1)`)).text;
  const same = canonical({ chain, service: 'root', method: 'transfer', args: { to: principal.address, amount: 12_500_000 }, from: ledger1, nonce: (await api('account/' + ledger1)).next });
  if (signedText !== same) throw new Error('el mensaje enviado al aparato no es el canónico: ' + signedText);
  await noRawKeys('el diálogo de firma');
  await sim(`L.press(true)`); await p.noteHas('Hecho');
  await eventually(async () => (await received()) === had + 12.5e6, 'envío firmado en el aparato');
  log('Ledger · envío firmado en el aparato y aceptado por la red (otro nodo ve +12,5) · la web anuncia sus pantallas: ' + expected.map((x) => x.length > 40 ? x.slice(0, 22) + '…' : x).join(' → '));

  // G · Rechazo en el aparato: no se envía nada; se puede reintentar.
  had = await received();
  const nonce = (await api('account/' + ledger1)).next;
  await send('1'); await review(); await sim(`L.press(false)`);
  await p.until(`document.querySelector('#hw-problem')?.dataset.code === 'rejected' && !document.querySelector('#hw-retry').hidden`, 'aviso de rechazo en el aparato'); await p.shot('H13-rechazo');
  const rejected = (await p.text('#hw-problem')).trim();
  await sleep(1200);
  if ((await api('account/' + ledger1)).next !== nonce || (await received()) !== had) throw new Error('una operación rechazada en el aparato ha llegado a la red');
  await p.click('#hw-retry'); await review(); await sim(`L.press(true)`); await p.noteHas('Hecho');
  await eventually(async () => (await received()) === had + 1e6, 'envío tras reintentar');
  log('Ledger · rechazo en el aparato: «' + rejected + '» · nada llega a la red · «Reintentar» vuelve a pedirla y esta vez se firma');

  // H · El aparato no está listo: bloqueado, app sin abrir, otra frase (dirección distinta), desconexión a mitad.
  const states = [];
  await sim(`L.locked = true`);
  await send('1'); await stage('locked'); states.push('bloqueado: «' + (await p.text('#hw-dev .todo small')).trim() + '»');
  await sim(`L.locked = false; L.app = 'BOLOS'`); await stage('dashboard', 'app Webchain no abierta'); await p.shot('H14-app-no-abierta');
  states.push('app sin abrir: «' + (await p.text('#hw-dev .todo small')).trim() + '»');
  await sim(`L.app = 'Webchain'; L.phrase = ${JSON.stringify(OTHER_PHRASE)}`); await stage('wrong_account', 'dirección que no coincide'); await p.shot('H15-otra-frase');
  states.push('otra frase: «' + (await p.text('#hw-dev .todo small')).trim() + '»');
  if (await sim(`return L.waiting || L.seen.at(-1).kind !== 'sign' || L.seen.filter((x) => x.kind === 'sign').length !== 3`)) throw new Error('se ha pedido una firma a un aparato que no es el de la cuenta');
  // Con el aparato correcto sigue sola. Se desenchufa mientras espera la confirmación: se dice, y no se envía nada.
  await sim(`L.phrase = ${JSON.stringify(TEST_PHRASE)}`); await review();
  await sim(`L.unplug()`);
  await p.until(`document.querySelector('#hw-problem')?.dataset.code === 'disconnected'`, 'desconexión a mitad de la firma');
  states.push('desenchufado a mitad: «' + (await p.text('#hw-problem')).trim() + '»');
  await sim(`L.replug()`); await p.click('#hw-retry'); await review();
  await p.click('#dialog [data-cancel]'); await p.until(`!document.querySelector('#dialog').open`, 'firma cancelada desde la web');
  await sleep(500);
  if (await p.ev(`document.querySelector('#note').classList.contains('bad')`)) throw new Error('cancelar la firma desde la web deja un aviso de error');
  await sim(`L.press(false)`);
  log('Ledger · aparato no listo → ' + states.join(' ‖ ') + ' ‖ al volver a enchufar y reintentar, sigue; cancelar desde la web no envía nada');

  // I · Lo que el aparato no admite se dice antes de pedirle nada: demasiado grande, o con números no enteros.
  const refuse = async (args, code) => {
    const done = p.ev(`import('/ledger-ui.js').then((U) => U.ledgerSign(JSON.parse(localStorage['wc.wallets']).find((w) => w.address === '${ledger1}'), { service: 's' + '0'.repeat(24), method: 'guardar', args: ${args} }).then(() => 'FIRMADA', (e) => e.message))`);
    await p.until(`document.querySelector('#hw-problem')?.dataset.code === '${code}' && document.querySelector('#hw-retry').hidden`, 'aviso ' + code);
    const text = (await p.text('#hw-problem')).trim();
    await p.click('#dialog [data-cancel]');
    if ((await done) !== 'cancel') throw new Error('una operación que el aparato no admite no termina cancelada');
    return text;
  };
  const sentSoFar = await sim(`return L.seen.length`);
  const tooBig = await refuse(`{ texto: 'x'.repeat(17000) }`, 'too_big');
  const notInt = await refuse(`{ precio: 1.5 }`, 'not_checkable');
  if ((await sim(`return L.seen.length`)) !== sentSoFar) throw new Error('se ha enviado al aparato una operación que no admite');
  log('Ledger · demasiado grande: «' + tooBig + '» ‖ números no enteros: «' + notInt + '»');

  // I2 · La versión de la app. La web no opera con una app anterior a la que publica la red: no envía nada a firmar,
  // lo explica y ofrece actualizarla ahí mismo; al terminar, la firma pendiente sigue. Con la misma versión, firma;
  // con una posterior (instalada desde otro nodo ya actualizado), firma con un aviso.
  const signs = () => sim(`return L.seen.filter((x) => x.kind === 'sign').length`);
  // Igual que la publicada (el aparato simulado, si no se le dice otra cosa, lleva la versión que publica la red).
  had = await received();
  await sim(`L.version = null; L.approve = 'wait'`);
  await send('1'); await review();
  if (await p.ev(`!!document.querySelector('#hw-old, #hw-newer, #hw-nopub')`)) throw new Error('con la versión publicada, el diálogo de firma avisa de la versión');
  await sim(`L.press(true)`); await p.noteHas('Hecho');
  await eventually(async () => (await received()) === had + 1e6, 'envío con la versión publicada');
  // Posterior: firma, con una línea que lo dice.
  had = await received();
  await sim(`L.version = [99, 0, 0]`);
  await send('1'); await review();
  await p.until(`document.querySelector('#hw-newer')`, 'aviso de app posterior a la publicada'); await p.shot('H15b-version-posterior');
  const newerText = (await p.text('#hw-newer')).trim();
  if (!newerText.includes('99.0.0') || !newerText.includes(app.version)) throw new Error('el aviso de versión posterior no dice las dos versiones: ' + newerText);
  await noRawKeys('la firma con una app posterior');
  await sim(`L.press(true)`); await p.noteHas('Hecho');
  await eventually(async () => (await received()) === had + 1e6, 'envío con una app posterior a la publicada');
  // Anterior: no se envía nada a firmar.
  had = await received();
  const signsBefore = await signs();
  const nonceOld = (await api('account/' + ledger1)).next;
  await sim(`L.version = [0, 0, 1]`);
  await send('1');
  await p.until(`document.querySelector('#hw-old') && document.querySelector('#hw-update')`, 'aviso de app anterior a la publicada, con «Actualizar la app»'); await p.shot('H15c-version-anterior');
  const oldText = (await p.text('#hw-old')).trim();
  if (!oldText.includes('0.0.1') || !oldText.includes(app.version)) throw new Error('el aviso de versión anterior no dice qué versión hay y cuál hace falta: ' + oldText);
  await noRawKeys('la firma con una app anterior');
  await sleep(1500);
  if ((await signs()) !== signsBefore || await sim(`return L.waiting`) || await p.ev(`!!document.querySelector('#hw-fields')`)) throw new Error('con una app anterior a la publicada se ha enviado algo a firmar');
  if ((await api('account/' + ledger1)).next !== nonceOld) throw new Error('con una app anterior a la publicada ha llegado una operación a la red');
  // «Actualizar la app»: guía para salir de la app antigua, y el instalador de un botón.
  await p.click('#hw-update');
  await p.until(`document.querySelector('#hw-quit') && document.querySelector('#hw-web-go')`, 'guía para salir de la app e instalador'); await p.shot('H15d-actualizar');
  await noRawKeys('la actualización de la app');
  // Con la app antigua aún abierta, el instalador lo dice y no instala nada.
  await p.click('#hw-web-go');
  const stillOpen = await webProblem('aviso de que hay que salir de la app antes de instalar');
  // El usuario sale al panel y pulsa otra vez: se instala la publicada (el aparato pregunta y aquí se acepta todo),
  // se abre, y la firma que estaba pendiente sigue sola hasta el final.
  await sim(`L.app = 'BOLOS'; L.approve = 'yes'`);
  await p.click('#hw-web-go');
  await p.until(`window.__ledger.seen.filter((x) => x.kind === 'sign').length === ${signsBefore + 1}`, 'firma pendiente pedida al aparato tras actualizar la app', 300);
  await eventually(async () => (await received()) === had + 1e6, 'envío firmado tras actualizar la app');
  const after = await sim(`return { installed: L.bolos.installed.has('Webchain'), asked: L.seen.slice(-4).map((x) => x.kind).join(','), version: L.version.join('.'), signs: L.seen.filter((x) => x.kind === 'sign').length }`);
  if (!after.installed || after.version !== app.version || after.asked !== 'manager,install,open,sign' || after.signs !== signsBefore + 1) throw new Error('la actualización no ha instalado la app publicada y firmado después una sola vez: ' + JSON.stringify(after));
  log(`Ledger · versión de la app → igual a la publicada (${app.version}): firma sin avisos ‖ posterior: firma con «${newerText}» ‖ anterior: «${oldText.slice(0, 110)}…», nada se envía a firmar; «Actualizar la app» → con la app aún abierta: «${stillOpen.slice(0, 60)}…» → desde el panel instala la ${app.version} (permitir → instalar → abrir) y la firma pendiente sigue sola`);

  // J · Firma a ciegas desde una app de terceros (el puente de la wallet): se avisa ANTES, con la huella a comparar.
  await p.go(BASE + '/visitas/'); await p.until(`document.querySelector('#form')`, 'app de visitas');
  await p.ev(`(() => { const f = document.querySelector('#form'); f.name.value = 'Ledger'; f.msg.value = 'firmado en el aparato: canción y eñe'; f.requestSubmit(); })()`);
  const w = await attach((u) => u.includes('sign=1') && u.startsWith(BASE));
  await w.ev(fakeLedgerSource({ phrase: TEST_PHRASE, granted: true, approve: 'wait' }));
  await w.until(`document.querySelector('#sign') && document.querySelector('.choice .hwtag')`, 'ventana de firma con las cuentas de Ledger marcadas');
  await w.ev(`(() => { const r = document.querySelector('#sign input[value="${ledger1}"]'); r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  await w.until(`document.querySelector('#sign [name=password]').closest('label').hidden && !document.querySelector('#hw-popup').hidden`, 'con Ledger no se pide contraseña'); await w.shot('H16-ventana-firma');
  const service = (await api('resolve/visitas')).service;
  const next0 = (await api('account/' + ledger1)).next;
  await w.ev(`document.querySelector('#sign').requestSubmit(document.querySelector('#sign .primary'))`);
  await w.until(`document.querySelector('#hw-blind') && document.querySelector('#hw-digest')`, 'aviso de firma a ciegas'); await w.shot('H17-firma-a-ciegas');
  if (await w.ev(`window.__ledger.waiting || window.__ledger.seen.length > 0`)) throw new Error('la firma a ciegas se ha enviado al aparato antes de avisar');
  const blindText = (await w.text('#hw-blind')).replace(/\s+/g, ' ').trim();
  const digest = (await w.text('#hw-digest')).replace(/\s/g, '').toLowerCase();
  const message = canonical({ chain, service, method: 'sign', args: { name: 'Ledger', msg: 'firmado en el aparato: canción y eñe' }, from: ledger1, nonce: next0 });
  if (digest !== sha256(message)) throw new Error('la huella que enseña la web no es la SHA-256 del mensaje que se firma');
  await w.click('#hw-blind-ok');
  await w.until(`document.querySelector('#hw-fields') && window.__ledger.waiting`, 'operación a ciegas en el aparato');
  const blindSeen = await w.ev(`window.__ledger.seen.at(-1)`);
  const blindScreens = await w.ev(`[...document.querySelectorAll('#hw-fields .hwscreen b')].map((b) => b.innerText).join(', ')`);
  if (!blindSeen.blind || blindSeen.sha256 !== digest || blindSeen.text !== message || !blindScreens.endsWith('SHA-256')) throw new Error('el aparato no recibe la operación anunciada, o la web no anuncia la huella: ' + blindScreens);
  await w.ev(`window.__ledger.press(true)`);
  await p.until(`document.querySelector('#list').textContent.includes('canción y eñe')`, 'firma a ciegas visible en la app');
  log(`Ledger · app de terceros, firma a ciegas: «${blindText.slice(0, 90)}…» · huella ${digest.slice(0, 16)}… = SHA-256 del mensaje = la del aparato · pantallas: ${blindScreens} · firmado y visible en la app`);

  // K · «Comprobar mi Ledger» y la ayuda.
  await p.go(BASE + '/?ledger=3#/wallets'); await p.until(`document.querySelector('[data-wallet="${ledger2}"] [data-act=ledgerCheck]')`, 'botón de comprobar');
  await sim(`L.granted = true`);
  if (await p.ev(`!!document.querySelector('[data-wallet="${ledger1}"] [data-act=showKey]')`)) throw new Error('una cuenta de Ledger ofrece ver su clave privada');
  // Con una wallet de Ledger en uso, su icono cabe en la cabecera sin partir la línea ni desbordarla.
  if (await p.ev(`!!document.querySelector('#who .hwtag') && (document.querySelector('#who').offsetHeight > 46 || document.querySelector('#who').scrollWidth > document.querySelector('#who').clientWidth + 1 || document.querySelector('#who .hwtag').getBoundingClientRect().right > document.querySelector('#who').getBoundingClientRect().right)`)) throw new Error('el icono del Ledger descuadra la cabecera');
  await p.click(`[data-wallet="${ledger2}"] [data-act=ledgerCheck]`);
  await p.until(`document.querySelector('#hw-dev')?.dataset.stage === 'ready' && !document.querySelector('#hw-allok').hidden`, 'Ledger comprobado'); await p.shot('H18-comprobar');
  const checks = await p.ev(`[...document.querySelectorAll('#hw-dev li.ok')].map((l) => l.innerText.trim()).join(' ✓ ')`);
  await noRawKeys('«Comprobar mi Ledger»');
  if (await p.ev(`!!document.querySelector('#hw-old, #hw-newer, #hw-nopub')`)) throw new Error('«Comprobar mi Ledger» avisa de la versión con la app publicada');
  await p.click('#dialog [data-cancel]'); await p.until(`!document.querySelector('#dialog').open`, 'comprobación cerrada');
  // Con una app anterior a la publicada, «Comprobar mi Ledger» no dice que todo está bien: ofrece actualizarla.
  await sim(`L.version = [0, 0, 1]`);
  // La web atiende una acción cada vez: se vuelve a pulsar hasta que la comprobación anterior ha terminado de cerrarse.
  await p.until(`document.querySelector('#dialog').open || (document.querySelector('[data-wallet="${ledger2}"] [data-act=ledgerCheck]').click(), false)`, 'segunda comprobación abierta');
  await p.until(`document.querySelector('#hw-ver #hw-old') && document.querySelector('#hw-ver #hw-update')`, 'comprobación con una app anterior a la publicada'); await p.shot('H18b-comprobar-version-anterior');
  if (!(await p.ev(`document.querySelector('#hw-allok').hidden`))) throw new Error('«Comprobar mi Ledger» da por bueno un aparato con una app anterior a la publicada');
  await noRawKeys('«Comprobar mi Ledger» con una app anterior');
  await sim(`L.version = null`);
  await p.click('#dialog [data-cancel]'); await p.until(`!document.querySelector('#dialog').open`, 'comprobación cerrada');
  await p.go(BASE + '/#/help/ledger'); await p.until(`document.querySelectorAll('.doc').length === 7 && document.querySelector('[data-act=ledgerSetup]')`, 'ayuda del Ledger'); await p.shot('H19-ayuda');
  if (/\bhw\.[a-z0-9_.]+/.test(await p.text('#view')) || await p.ev(`document.documentElement.scrollWidth > innerWidth + 1`)) throw new Error('la ayuda del Ledger muestra claves sin texto o desborda');
  await p.go(BASE + '/#/help/faq'); await p.until(`document.querySelector('a.option[href="#/help/ledger"]')`, 'entrada del Ledger en la Ayuda');
  log('Ledger · comprobar: ' + checks + ' · ayuda: ' + (await p.ev(`(() => { location.hash = '#/help/ledger'; return 1; })()`), await p.until(`document.querySelectorAll('.doc').length === 7`, 'ayuda'), await p.ev(`[...document.querySelectorAll('.doc > h2')].map((h) => h.innerText.replace(/^\\d+\\s*/, '')).join(' · ')`)));

  // Vuelve a la wallet que estaba en uso: lo que sigue no depende del Ledger.
  if (before) await useWallet(before.address, before.label);
  return { ledger1, ledger2 };
}

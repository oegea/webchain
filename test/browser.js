// Prueba de la web del root en un navegador real: levanta una red local de tres validadores y conduce
// Chrome (sin interfaz, por el protocolo de DevTools) como lo haría una persona.
//   npm run test:web                 ·  CHROME=/ruta/al/chrome npm run test:web
//   SHOTS=./capturas npm run test:web   guarda capturas de cada pantalla
// No forma parte de "npm test" porque necesita Chrome instalado.
import { spawn, execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openWalletFile } from '../src/keystore.js';
import { ledgerTests } from './ledger-web.js';
import { zipSync, unzipSync, strToU8 } from 'fflate';
import { zipDir } from '../src/blobs.js';
import { sha256 } from '../src/crypto.js';
import * as wc from '../src/client.js';
import * as F from '../root/fees.js'; // la cuenta de comisiones de la web, para comprobarla contra la red
process.env.WEBCHAIN_PASSWORD = 'contraseña-de-prueba'; // las claves en disco van cifradas

const REPO = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const BIN = path.join(REPO, 'bin', 'webchain.js');
const CHROME = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => p && fs.existsSync(p));
if (!CHROME) { console.log('No se encuentra Chrome. Indica su ruta con la variable CHROME.'); process.exit(0); }

const S = fs.mkdtempSync(path.join(os.tmpdir(), 'webchain-web-'));
const SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const PORT = Number(process.env.WEB_PORT ?? 9401);
const BASE = `http://localhost:${PORT}`, DBG = PORT + 154, PW = 'correcta-1234';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(`${S}/dl`);

// ── Red de tres validadores ──
const procs = [];
const dirOf = (n) => `${S}/ui/${n}`;
const cli = (n, ...args) => execFileSync('node', [BIN, '--dir', dirOf(n), ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const startNode = (n) => procs.push(spawn('node', [BIN, 'start', '--dir', dirOf(n)], { stdio: 'ignore' }));
const up = async (port) => { for (let i = 0; i < 100; i++) { if (await fetch(`http://localhost:${port}/_/api/status`).then((r) => r.ok, () => false)) return; await sleep(200); } throw new Error('el nodo no arranca en el puerto ' + port); };
cli('a', 'init', '--port', String(PORT), '--supply', '1001000000', '--stake', '1000000'); startNode('a'); await up(PORT);
for (const [n, port] of [['b', PORT + 1], ['c', PORT + 2]]) { cli(n, 'join', BASE, '--port', String(port)); startNode(n); await up(port); }
for (const n of ['b', 'c']) cli('a', 'stake', JSON.parse(fs.readFileSync(`${dirOf(n)}/node.json`)).address, '1000000');

const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${DBG}`, `--user-data-dir=${S}/chrome-profile`, '--window-size=1240,1000', '--no-first-run', '--lang=es-ES', 'about:blank'], { stdio: 'ignore' });
const errors = [];
async function attach(match) {
  for (let i = 0; i < 60; i++) {
    const list = await fetch(`http://localhost:${DBG}/json`).then((r) => r.json()).catch(() => []);
    const t = list.find((x) => x.type === 'page' && match(x.url));
    if (t) {
      const ws = new WebSocket(t.webSocketDebuggerUrl);
      await new Promise((r) => { ws.onopen = r; });
      let id = 0; const pending = new Map();
      const hooks = {}; // avisos del navegador que atiende la prueba (p. ej. una petición detenida para sustituir su respuesta)
      ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pending.get(d.id)?.(d); pending.delete(d.id); } else if (hooks[d.method]) hooks[d.method](d.params); else if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text); else if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') errors.push(d.params.entry.text + ' ' + (d.params.entry.url ?? '')); };
      const send = (method, params = {}) => new Promise((r) => { pending.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
      await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable'); await send('DOM.enable');
      const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, userGesture: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? 'eval'); return r.result.result.value; };
      const until = async (expr, what, n = 120) => { for (let k = 0; k < n; k++) { if (await ev(expr).catch(() => false)) return; await sleep(150); } throw new Error('timeout: ' + what + ' · nota: ' + await ev(`document.querySelector('#note')?.innerText`).catch(() => '') + ' · error diálogo: ' + await ev(`document.querySelector('#dialog .err:not([hidden])')?.innerText`).catch(() => '')); };
      const shot = async (name) => { if (!SHOTS) return; await sleep(700); const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${SHOTS}/${name}.png`, Buffer.from(r.result.data, 'base64')); };
      const go = async (url) => { await send('Page.navigate', { url }); await sleep(900); };
      const dlgTitle = (t) => until(`document.querySelector('#dialog').open && document.querySelector('#dialog h3').textContent.includes(${JSON.stringify(t)}) && !document.querySelector('#dialog [data-ok]').disabled`, 'diálogo ' + t);
      const dlg = (vals = {}) => ev(`(() => { const d = document.querySelector('#dialog'); for (const [k, v] of Object.entries(${JSON.stringify(vals)})) { const el = d.querySelector('[name=' + k + ']'); if (el.type === 'checkbox') el.checked = !!v; else el.value = v; } d.querySelector('form').requestSubmit(d.querySelector('[data-ok]')); })()`);
      const click = (sel) => ev(`document.querySelector(${JSON.stringify(sel)}).click()`);
      const text = (sel) => ev(`document.querySelector(${JSON.stringify(sel)})?.innerText`);
      const noteHas = (t) => until(`document.querySelector('#note').classList.contains('show') && document.querySelector('#note').innerText.includes(${JSON.stringify(t)})`, 'aviso ' + t);
      const setFile = async (sel, file) => { const files = Array.isArray(file) ? file : [file]; const { result: { root } } = await send('DOM.getDocument'); const { result: { nodeId } } = await send('DOM.querySelector', { nodeId: root.nodeId, selector: sel }); await send('DOM.setFileInputFiles', { nodeId, files }); await ev(`document.querySelector(${JSON.stringify(sel)}).dispatchEvent(new Event('change', { bubbles: true }))`); };
      return { send, ev, until, shot, go, dlg, dlgTitle, click, text, noteHas, setFile, on: (method, fn) => { if (fn) hooks[method] = fn; else delete hooks[method]; } };
    }
    await sleep(200);
  }
  throw new Error('sin pestaña');
}
const log = (s) => console.log('✓ ' + s);
const api = (p) => fetch(`http://localhost:${PORT + 2}/_/api/${p}`).then((r) => r.json()); // siempre se pregunta a OTRO nodo
// Espera a que el otro nodo vea lo que se acaba de hacer.
const eventually = async (check, what) => { for (let i = 0; i < 80; i++) { if (await check().catch(() => false)) return; await sleep(150); } throw new Error('timeout (otro nodo): ' + what); };
try {
  const root = openWalletFile(`${S}/ui/a/wallets/founder.json`, process.env.WEBCHAIN_PASSWORD);
  const p = await attach((u) => u.startsWith('about:blank'));
  await p.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: `${S}/dl` });
  // Entra con otra wallet de la bóveda (pide la contraseña maestra).
  const useWallet = async (address, label) => {
    if (await p.ev(`document.querySelector('#who').innerText.includes(${JSON.stringify(label)})`)) return;
    await p.go(BASE + '/#/wallets'); await p.until(`document.querySelector('[data-wallet="${address}"] [data-act=use]')`, 'wallets, para entrar con ' + label);
    await p.click(`[data-wallet="${address}"] [data-act=use]`); await p.dlgTitle('Contraseña maestra'); await p.dlg({ a: PW });
    await p.until(`document.querySelector('#who').innerText.includes(${JSON.stringify(label)})`, label + ' activa');
  };

  // 1 · Primera vez: bienvenida y creación guiada
  await p.go(BASE + '/'); await p.ev(`localStorage.setItem('wc.lang', 'es')`); await p.go(BASE + '/');
  await p.until(`document.querySelector('.welcome h1')`, 'bienvenida'); await p.shot('n01-bienvenida');
  log('bienvenida: "' + await p.text('.eyebrow') + '" · ' + await p.text('.welcome h1'));
  await p.click('[data-act=create]'); await p.dlgTitle('Tu frase de recuperación');
  const words = await p.ev(`[...document.querySelectorAll('#dialog .words li')].map((l) => l.textContent)`);
  await p.shot('n02-frase'); await p.dlg({ ok: true });
  await p.dlgTitle('Comprobemos');
  const asked = await p.ev(`[...document.querySelectorAll('#dialog .field > span')].map((s) => Number(s.textContent.match(/\\d+/)[0]))`);
  await p.dlg({ a: 'equivocada', b: words[asked[1] - 1] });
  await p.until(`document.querySelector('#dialog .err:not([hidden])')?.textContent.includes('No coinciden')`, 'error de comprobación');
  await p.dlg({ a: words[asked[0] - 1], b: words[asked[1] - 1] });
  await p.dlgTitle('Crea tu contraseña'); await p.dlg({ a: PW, b: PW });
  await p.dlgTitle('Tu wallet está lista'); await p.shot('n03-lista'); await p.dlg();
  await p.until(`document.querySelector('.go h1') && document.querySelector('#who').innerText.includes('Principal')`, 'inicio con wallet');
  log(`wallet creada con ${words.length} palabras (comprobación de 2 palabras, con un fallo intencionado detectado)`);
  const stored = await p.ev(`JSON.stringify(localStorage)`);
  log('frase o claves en claro en el navegador: ' + (words.slice(0, 3).every((w) => stored.includes(w)) ? 'SÍ (MAL)' : 'no'));

  // 2 · Añadir la wallet root con su clave privada; cuenta 2 derivada de la frase
  await p.go(BASE + '/#/wallets'); await p.until(`document.querySelector('[data-act=importKey]')`, 'wallets');
  await p.click('[data-act=importKey]'); await p.dlgTitle('Añadir una wallet'); await p.dlg({ label: 'Fundadora', secret: root.secret });
  await p.dlgTitle('Contraseña maestra'); await p.dlg({ a: 'mala-contraseña' });
  await p.until(`document.querySelector('#dialog .err:not([hidden])')?.textContent.includes('no es la contraseña')`, 'contraseña incorrecta');
  await p.dlg({ a: PW }); await p.noteHas('añadida');
  await p.until(`document.querySelectorAll('.wallet').length === 2`, '2 wallets');
  await p.click('[data-act=create]'); await p.dlgTitle('Contraseña maestra'); await p.dlg({ a: PW });
  await p.dlgTitle('Nueva cuenta'); await p.dlg({ label: 'Ahorros' }); await p.noteHas('creada');
  await p.until(`document.querySelectorAll('.wallet').length === 3`, '3 wallets');
  const list = await p.ev(`JSON.parse(localStorage['wc.wallets'])`);
  const [principal, , ahorros] = list;
  log('wallets: ' + list.map((w) => `${w.label} (${w.origin}${w.index !== undefined ? ' nº' + (w.index + 1) : ''})`).join(', '));

  // El desglose de una comisión que haya en pantalla (dentro de `scope`): sus cifras (unidades mínimas, las mismas
  // con que se pintan), si las partes suman el total y si cabe en la pantalla sin desbordar.
  const feeBox = (scope) => `(() => { const b = document.querySelector(${JSON.stringify(scope + ' .feebox')}); if (!b) return null; const nums = (x) => (x ?? '').split(' ').filter(Boolean).map(Number); const parts = nums(b.dataset.parts); const r = b.getBoundingClientRect(); return { kind: b.dataset.fee, total: Number(b.dataset.total), sum: parts.reduce((a, c) => a + c, 0), parts, split: nums(b.dataset.split), rows: b.querySelectorAll('.feerow').length, out: r.right > innerWidth + 1 || r.left < -1 || r.width < 120 || document.documentElement.scrollWidth > innerWidth + 1 || [...b.querySelectorAll('.feerow > b, .feerow > span, small')].some((x) => x.getBoundingClientRect().right > r.right + 1 || x.getBoundingClientRect().left < r.left - 1), bg: getComputedStyle(b).backgroundColor, text: b.innerText.replace(/\\s+/g, ' ') }; })()`;
  const feeOk = (f, what) => { if (!f || f.out || !f.total || f.sum !== f.total || /fee\.|tx\./.test(f.text)) throw new Error(`desglose de la comisión (${what}): ` + JSON.stringify(f)); return f; };
  const money6 = (u) => (u / 1e6).toLocaleString('es-ES', { maximumFractionDigits: 6 });
  // 3 · Entrar en Root (pide contraseña) y enviar a Ahorros, con paso de revisión
  await p.click(`[data-wallet="${list[1].address}"] [data-act=use]`); await p.dlgTitle('Contraseña maestra'); await p.dlg({ a: PW });
  await p.until(`document.querySelector('#who').innerText.includes('Fundadora')`, 'fundadora activa');
  await p.click('.wallet.on [data-act=send]'); await p.dlgTitle('Enviar');
  await p.dlg({ to: 'no-es-una-direccion', amount: '5' });
  await p.until(`document.querySelector('#dialog .err:not([hidden])')?.textContent.includes('no es válida')`, 'dirección inválida');
  await p.dlg({ to: ahorros.address, amount: '1250,5' });
  await p.dlgTitle('¿Todo correcto?'); await p.shot('n04-revision');
  {
    // Antes de firmar: la comisión máxima por partes. Base y tamaño se cobran enteros; el cómputo es un máximo.
    const S0 = await api('status');
    const q = feeOk(await p.ev(feeBox('#dialog')), 'diálogo de envío');
    const want = [S0.params.baseFee, F.maxFeeOf(S0, 'root', 'transfer') - S0.params.baseFee, S0.fees.perKb, 0];
    if (q.kind !== 'quote' || JSON.stringify(q.parts) !== JSON.stringify(want) || q.rows !== 5) throw new Error('el desglose del envío no es base + cómputo máximo + 1 KB: ' + JSON.stringify(q) + ' ≠ ' + want);
    for (const piece of ['Comisión estimada', 'Comisión máxima', 'debes tenerla libre', 'De dónde sale la máxima', 'Base fija', 'se cobra entero', 'Cómputo: hasta', 'es un máximo', 'Lo que ocupa en el libro: 1 KB', money6(q.total), money6(want[1]), 'solo se cobra el que la operación gaste']) if (!q.text.includes(piece)) throw new Error(`al desglose del envío le falta «${piece}»: ${q.text}`);
    await p.shot('F01-envio-desglose');
    log(`diálogo de envío · desglose antes de firmar: ${q.text.slice(0, 260)} · partes ${q.parts.join(' + ')} = ${q.total}`);
  }
  await p.dlg(); await p.noteHas('Hecho');
  {
    // Después de pagar: «Hecho · comisión X = base + cómputo + tamaño», y las cifras son las del recibo.
    await p.noteHas('tamaño');
    const said = (await p.text('#note')).replace(/\s+/g, ' ').trim();
    const S0 = await api('status');
    const last = (await api('blocks?limit=1')).blocks[0];
    const made = await api('tx/' + (await api('block/' + last.height)).txs.at(-1).hash);
    const f = F.paid(S0, made.tx, made.receipt);
    if (!f.exact || f.base + f.gasCost + f.size + f.zip !== made.receipt.fee || f.size !== S0.fees.perKb) throw new Error('el recibo del envío no se desglosa: ' + JSON.stringify(f));
    for (const piece of [money6(made.receipt.fee), 'base ' + money6(f.base), 'cómputo ' + money6(f.gasCost), 'tamaño ' + money6(f.size)]) if (!said.includes(piece)) throw new Error(`al aviso tras pagar le falta «${piece}»: ${said}`);
    if (await p.ev(`(() => { const r = document.querySelector('#note').getBoundingClientRect(); return r.right > innerWidth || r.left < 0; })()`)) throw new Error('el aviso tras pagar no cabe en la pantalla');
    log('aviso tras pagar: ' + said);
  }
  log('envío con revisión: ' + (await p.text('#note')).replace(/\n/g, ' ') + ' · saldo de Ahorros en otro nodo: ' + (await api('account/' + ahorros.address)).balance / 1e6);
  await p.click('.wallet.on [data-act=send]'); await p.dlgTitle('Enviar'); await p.dlg({ to: principal.address, amount: '300' }); await p.dlgTitle('¿Todo correcto?'); await p.dlg(); await p.noteHas('Hecho');
  // La wallet «se bloquea sola»: pasado su plazo, la siguiente acción vuelve a pedir la contraseña AUNQUE la pestaña
  // siga abierta (antes el plazo solo se miraba al cargar la página, y seguía firmando sin contraseña).
  await p.ev(`(() => { const s = JSON.parse(sessionStorage.getItem('wc.session')); s.until = Date.now() - 1000; sessionStorage.setItem('wc.session', JSON.stringify(s)); })()`);
  await p.click('.wallet.on [data-act=send]'); await p.dlgTitle('Contraseña maestra');
  if (await p.ev(`JSON.parse(sessionStorage.getItem('wc.session') ?? 'null') !== null`)) throw new Error('pasado el plazo, la wallet sigue desbloqueada en la pestaña');
  await p.dlg({ a: PW }); await p.dlgTitle('Enviar');
  await p.click('#dialog [data-cancel]'); await p.until(`!document.querySelector('#dialog').open`, 'diálogo de envío cerrado');
  log('pasado el plazo de la wallet desbloqueada, la siguiente acción pide la contraseña maestra con la pestaña abierta');
  await sleep(600); await p.shot('n05-wallets');

  // 3b · «Enviar todo»: lo máximo que la web deja enviar es el saldo menos lo que hay que tener libre para firmar
  // esa transferencia (comisión máxima de una transferencia + lo que ocupa en el libro, docs/adr/0050). Con una
  // unidad más, la web lo dice antes de firmar; con el máximo exacto, la red lo acepta y la wallet queda casi a cero.
  {
    await p.click(`[data-wallet="${ahorros.address}"] [data-act=use]`); await p.dlgTitle('Contraseña maestra'); await p.dlg({ a: PW });
    await p.until(`document.querySelector('#who').innerText.includes('Ahorros')`, 'Ahorros activa');
    const st0 = await api('status'), acc = await api('account/' + ahorros.address);
    if (!(st0.protocol.version >= 5 && st0.fees.perKb === st0.params.storagePerKb && st0.fees.root > st0.maxFee)) throw new Error('el nodo no publica las comisiones de la versión 5: ' + JSON.stringify(st0.fees));
    const max = acc.balance - F.holdFor(st0, { service: 'root', method: 'transfer', args: { to: principal.address, amount: acc.balance }, from: ahorros.address, nonce: acc.next });
    const field = (units) => String(units / 1e6).replace('.', ',');
    await p.click('.wallet.on [data-act=send]'); await p.dlgTitle('Enviar');
    await p.dlg({ to: principal.address, amount: field(acc.balance) });
    await p.until(`document.querySelector('#dialog .err:not([hidden])')?.textContent.includes('No te llega')`, 'todo el saldo, sin dejar para la comisión: la web avisa');
    await p.ev(`document.querySelector('#dialog .err').hidden = true`);
    await p.dlg({ to: principal.address, amount: field(max + 1) });
    await p.until(`document.querySelector('#dialog .err:not([hidden])')?.textContent.includes('No te llega')`, 'una unidad más del máximo enviable: la web avisa');
    await p.dlg({ to: principal.address, amount: field(max) });
    await p.dlgTitle('¿Todo correcto?'); await p.dlg(); await p.noteHas('Hecho');
    const left = (await wc.connect(BASE).account(ahorros.address)).balance;
    if (!(left > 0 && left < st0.fees.root)) throw new Error(`tras enviar todo quedan ${left}: tendría que ser menos de una comisión máxima (${st0.fees.root})`);
    log(`«enviar todo»: de ${acc.balance / 1e6}, la web deja enviar ${max / 1e6} (una unidad más: «No te llega»); enviado, ${(await p.text('#note')).replace(/\n/g, ' ')}, y quedan ${left / 1e6}`);
    await p.click(`[data-wallet="${list[1].address}"] [data-act=use]`); await p.dlgTitle('Contraseña maestra'); await p.dlg({ a: PW });
    await p.until(`document.querySelector('#who').innerText.includes('Fundadora')`, 'fundadora activa de nuevo');
  }

  // 4 · Copia cifrada: exportar, y comprobar que el fichero solo se abre con su contraseña
  await p.click('[data-act=exportBackup]'); await p.dlgTitle('Contraseña maestra'); await p.dlg({ a: PW });
  await p.dlgTitle('Exportar copia'); await p.dlg({ a: 'copia-secreta-1', b: 'copia-secreta-1' }); await p.noteHas('Copia descargada');
  let file; for (let i = 0; i < 40 && !file; i++) { file = fs.readdirSync(`${S}/dl`).find((f) => f.endsWith('.json')); await sleep(150); }
  const backup = fs.readFileSync(`${S}/dl/${file}`, 'utf8');
  log(`copia descargada (${file}); contiene claves o palabras en claro: ` + (backup.includes(root.secret) || backup.includes(words[0] + ' ' + words[1]) ? 'SÍ (MAL)' : 'no'));

  // 5 · Quitar Ahorros y recuperarla con las 24 palabras (tiene saldo, así que se descubre sola)
  await p.click(`[data-wallet="${ahorros.address}"] [data-act=remove]`); await p.dlgTitle('Quitar'); await p.dlg(); await p.dlgTitle('Contraseña maestra'); await p.dlg({ a: PW });
  await p.until(`document.querySelectorAll('.wallet').length === 2`, 'ahorros quitada');
  await p.click('[data-act=restore]'); await p.dlgTitle('Recuperar');
  await p.dlg({ phrase: [words[1], words[0], ...words.slice(2)].join(' ') });
  await p.until(`document.querySelector('#dialog .err:not([hidden])')`, 'frase errónea detectada');
  const bad = await p.text('#dialog .err');
  await p.dlg({ phrase: '  ' + words.join('  ').toUpperCase() + ' ' }); await p.dlgTitle('Contraseña maestra'); await p.dlg({ a: PW }); await p.noteHas('recuperada');
  await p.until(`document.querySelectorAll('.wallet').length === 3 && !!document.querySelector('[data-wallet="${ahorros.address}"]')`, 'ahorros recuperada');
  log(`frase mal escrita rechazada ("${bad}"); con la correcta vuelve la cuenta 2 y su saldo`);

  // 6 · Navegador nuevo (se borra todo): importar la copia con su contraseña
  await p.ev(`localStorage.clear(); localStorage.setItem('wc.lang', 'es')`); await p.go(BASE + '/'); await p.until(`document.querySelector('.welcome')`, 'vuelve la bienvenida');
  await p.click('[data-act=have]'); await p.dlgTitle('¿Cómo la quieres traer?'); await p.dlg({ how: 'importBackup' });
  await p.dlgTitle('Importar una copia'); await p.setFile('#dialog input[type=file]', `${S}/dl/${file}`);
  await p.dlg({ pw: 'otra-contraseña' }); await p.until(`document.querySelector('#dialog .err:not([hidden])')?.textContent.includes('incorrecta')`, 'contraseña de copia incorrecta');
  await p.dlg({ pw: 'copia-secreta-1' }); await p.dlgTitle('Crea tu contraseña'); await p.dlg({ a: PW, b: PW }); await p.noteHas('importadas');
  await p.go(BASE + '/#/wallets'); await p.until(`document.querySelectorAll('.wallet').length === 3`, 'copia importada');
  log('copia importada en un navegador limpio: ' + (await p.ev(`JSON.parse(localStorage['wc.wallets']).map((w) => w.label + ' (' + w.origin + ')').join(', ')`)));
  // Una copia manipulada: la dirección que trae no es la de su clave. Esa entrada se descarta; la correcta entra.
  const forged = await p.ev(`import('/vault.js').then(async (V) => { const v = V.empty(); const n = await V.merge(v, { wallets: [
    { label: 'falsa', address: 'w' + 'a'.repeat(64), secret: ${JSON.stringify(root.secret)}, origin: 'clave' }, { label: 'rota', address: ${JSON.stringify(root.address)}, secret: 'no-es-una-clave', origin: 'clave' },
    { label: 'buena', address: ${JSON.stringify(root.address)}, secret: ${JSON.stringify(root.secret)}, origin: 'clave' }] }); return n.added + ' · ' + v.wallets.map((w) => w.label).join(); })`);
  if (forged !== '1 · buena') throw new Error('importar una copia acepta una dirección que no sale de su clave: ' + forged);
  log('copia con direcciones que no corresponden a su clave: entradas descartadas (entran ' + forged + ')');

  // 7 · Publicar una app desde la web, ponerle nombre y verla en la portada
  if (await p.ev(`!!document.querySelector('[data-wallet="${principal.address}"] [data-act=use]')`)) { await p.click(`[data-wallet="${principal.address}"] [data-act=use]`); await p.dlgTitle('Contraseña maestra'); await p.dlg({ a: PW }); }
  await p.until(`document.querySelector('#who').innerText.includes('Principal')`, 'principal activa');
  await p.go(BASE + '/#/apps');
  await p.until(`document.querySelector('.drop .pick[multiple]')`, 'zona para soltar'); await p.shot('M01-apps');
  await p.setFile('.drop .pick[multiple]', [`${REPO}/examples/guestbook/index.html`, `${REPO}/examples/guestbook/logic.js`]);
  await p.dlgTitle('Publicar una app');
  const checks = await p.ev(`[...document.querySelectorAll('#dialog .checks li')].map((l) => l.innerText.trim()).join(' | ')`);
  const cost = await p.text('#dialog [data-ok]'); await p.shot('M02-revision'); await p.dlg(); await p.noteHas('Hecho');
  await p.until(`location.hash.startsWith('#/app/s') && document.querySelector('.card.tip')`, 'ficha de la app');
  log(`app publicada soltando sus ficheros, sin zip: ${checks} → botón «${cost}» → ${await p.ev(`location.hash`)}`); await p.shot('n06-app');
  await p.go(BASE + '/#/names'); await p.until(`document.querySelector('#name-input')`, 'nombres');
  await p.ev(`(() => { const i = document.querySelector('#name-input'); i.value = 'visitas'; i.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await p.until(`document.querySelector('#name-status').textContent.includes('está libre')`, 'disponibilidad'); const avail = await p.text('#name-status'); await p.shot('n07-nombres');
  await p.ev(`document.querySelector('form[data-form=rent]').requestSubmit()`); await p.noteHas('Hecho');
  await p.until(`!!document.querySelector('.card.name [data-act=pickTarget]')`, 'nombre propio');
  await p.click('.card.name [data-act=pickTarget]'); await p.until(`document.querySelector('#dialog').open && document.querySelectorAll('#dialog .pick').length >= 2`, 'selector de app'); await p.shot('T01-elegir-app');
  log('elegir a qué app lleva un nombre: ' + (await p.ev(`[...document.querySelectorAll('#dialog .pick .what b')].map((b) => b.innerText).join(' | ')`)));
  await p.ev(`(() => { const d = document.querySelector('#dialog'); d.querySelector('.pick input:not([value=""])').checked = true; d.querySelector('form').requestSubmit(d.querySelector('[data-ok]')); })()`);
  await p.until(`!!document.querySelector('.card.name .target .person')`, 'apuntado');
  log('nombre: ' + avail);
  await p.go(BASE + '/#/'); await p.until(`document.querySelector('#apps .app')`, 'portada con apps'); await p.shot('n08-inicio');
  log('portada: "' + await p.text('.go h1') + '" · apps: ' + (await p.text('#apps')).replace(/\n/g, ' '));

  // 8 · Ir a la app desde el buscador y firmar desde ella
  await p.ev(`(() => { const f = document.querySelector('form[data-form=goto]'); f.q.value = 'Visitas'; f.requestSubmit(); })()`);
  await p.until(`location.pathname === '/visitas/' && document.querySelector('#list')?.textContent.includes('Aún no hay firmas')`, 'app abierta desde el buscador');
  log('app abierta: ' + await p.ev(`location.href`) + ' · bóveda desde la app: ' + await p.ev(`(() => { try { return 'ACCESIBLE ' + Object.keys(localStorage); } catch (e) { return 'sin acceso'; } })()`) + ' · internet: ' + await p.ev(`fetch('https://example.com').then(() => 'PERMITIDO', () => 'bloqueado')`));
  await p.ev(`(() => { const f = document.querySelector('#form'); f.name.value = 'Oriol'; f.msg.value = 'hola internet libre'; f.requestSubmit(); })()`);
  const w = await attach((u) => u.includes('sign=1') && u.startsWith(BASE));
  await w.until(`document.querySelector('#sign')`, 'ventana de firma'); await w.shot('M03-firma');
  {
    const S0 = await api('status');
    const q = feeOk(await w.ev(feeBox('#view')), 'ventana de firma de una app');
    if (q.kind !== 'quote' || q.parts[0] !== S0.params.baseFee || q.parts[0] + q.parts[1] !== S0.fees.app || q.parts[2] !== S0.fees.perKb || q.parts[3] !== 0) throw new Error('el desglose de la ventana de firma no es el de una operación de app: ' + JSON.stringify(q));
    if (!q.text.includes(`hasta ${S0.params.gasLimit.toLocaleString('es-ES')} unidades`)) throw new Error('la ventana de firma no dice el cómputo máximo de una app: ' + q.text);
    await w.ev(`document.querySelector('.feebox').scrollIntoView({ block: 'center' })`); await w.shot('F02-firma-desglose');
    log(`ventana de firma de una app · desglose: ${q.text.slice(0, 200)} · partes ${q.parts.join(' + ')} = ${q.total}`);
  }
  log('sello en la ventana de firma: ' + (await w.text('.seal span')));
  // El nombre de la app lo pone su autor: va siempre con el identificador del servicio y con el aviso de quién lo puso.
  const asker = await w.ev(`({ id: document.querySelector('#svcid')?.textContent, by: !!document.querySelector('.signhead .by'), text: document.querySelector('.signhead').innerText.replace(/\\s+/g, ' ') })`);
  if (asker.id !== (await api('resolve/visitas')).service || !asker.by) throw new Error('la ventana de firma no muestra el identificador del servicio junto al nombre: ' + JSON.stringify(asker));
  log('ventana de firma, quién pide: ' + asker.text);
  log('ventana de firma, wallets con su saldo: ' + (await w.ev(`[...document.querySelectorAll('.choice')].map((c) => c.innerText.replace(/\\s+/g, ' ')).join(' ‖ ')`)) + ' · coste: ' + (await w.ev(`[...document.querySelectorAll('.kv dd')].at(-1).innerText.replace(/\\s+/g, ' ')`)));
  await w.ev(`(() => { const f = document.querySelector('#sign'); f.address.value = ${JSON.stringify(principal.address)}; f.password.value = 'mala'; f.requestSubmit(f.querySelector('.primary')); })()`);
  await w.until(`document.querySelector('#sign .err:not([hidden])')`, 'contraseña incorrecta en firma');
  await w.ev(`(() => { const f = document.querySelector('#sign'); f.password.value = ${JSON.stringify(PW)}; f.requestSubmit(f.querySelector('.primary')); })()`);
  await p.until(`document.querySelector('#list').textContent.includes('hola internet libre')`, 'firma visible');
  log('firmado desde la app: ' + (await p.text('#list')).replace(/\n/g, ' '));

  // 8b · Los datos de la app, legibles
  const appId = (await api('resolve/visitas')).service; const storeId = (await api('resolve/visitas')).store;
  await p.go(BASE + '/#/store/' + storeId); await p.until(`document.querySelector('.record')`, 'datos de la app'); await p.shot('M04-datos');
  log('datos de la app: grupos ' + (await p.ev(`[...document.querySelectorAll('.chips.filter .chip')].map((c) => c.innerText.replace(/\\s+/g, ' ')).join(', ')`)) + ' · una entrada: ' + (await p.ev(`document.querySelector('.record[data-text*="entry"]').innerText.replace(/\\s+/g, ' ').slice(0, 150)`)));
  await p.ev(`(() => { const i = document.querySelector('#store-filter'); i.value = 'internet libre'; i.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  log('filtro "internet libre": ' + (await p.ev(`[...document.querySelectorAll('.record')].filter((r) => !r.hidden).length`)) + ' de ' + (await p.ev(`document.querySelectorAll('.record').length`)) + ' entradas');

  // 8c · Guía para developers
  // Las páginas de consulta de antes ya no existen: cada dirección antigua lleva a la página de la documentación que la sustituye.
  for (const [old, now] of [['#/dev', '#/docs/20-desarrolladores'], ['#/dev/logic', '#/docs/21-la-logica'], ['#/dev/web', '#/docs/22-la-web-y-la-api'], ['#/dev/recipes', '#/docs/23-ejemplo-y-buenas-practicas'], ['#/dev/deploy', '#/docs/22-la-web-y-la-api'],
    ['#/help/faq', '#/docs'], ['#/about', '#/docs/01-que-es'], ['#/principles', '#/docs/10b-libertades-y-limites'], ['#/tech', '#/docs/11-como-funciona']]) {
    await p.go(BASE + '/' + old); await p.until(`location.hash === ${JSON.stringify(now)} && document.querySelector(${JSON.stringify(now === '#/docs' ? '.docpart' : '.prose h1')})`, old + ' lleva a ' + now);
  }
  log('direcciones antiguas · llevan a la documentación');

  // Contactos: una página para verlos, añadir a mano, cambiar, quitar, descargar una copia y subirla (sustituye).
  {
    const A1 = 'w' + 'a1'.repeat(32), A2 = 'w' + 'b2'.repeat(32), A3 = 'w' + 'c3'.repeat(32);
    const saved = () => p.ev(`localStorage.getItem('wc.contacts')`).then((x) => JSON.parse(x ?? '{}'));
    const pick = async (file, text) => {
      fs.writeFileSync(`${S}/${file}`, text);
      await p.click('[data-act=contactsImport]'); await p.dlgTitle('Subir copia');
      await p.setFile('#dialog input[type=file]', `${S}/${file}`);
      await p.ev(`(() => { const d = document.querySelector('#dialog'); d.querySelector('form').requestSubmit(d.querySelector('[data-ok]')); })()`);
    };
    await p.ev(`localStorage.removeItem('wc.contacts')`);
    await p.go(BASE + '/#/wallets'); await p.until(`document.querySelector('a.option[href="#/contacts"]')`, 'entrada a Contactos desde Wallets');
    await p.click('a.option[href="#/contacts"]'); await p.until(`location.hash === '#/contacts' && document.querySelector('#contacts .empty') && document.querySelector('.card.tip')?.innerText.includes('solo en este navegador')`, 'página de contactos vacía, con su aviso');
    if (await p.ev(`!!document.querySelector('[data-act=contactsExport]')`)) throw new Error('se ofrece descargar una copia sin contactos');
    await p.click('[data-act=contactAdd]'); await p.dlgTitle('Añadir contacto'); await p.dlg({ label: 'Marta', address: 'no-es-una-wallet' });
    await p.until(`document.querySelector('#dialog .err:not([hidden])')?.textContent.includes('no es una dirección')`, 'dirección inválida rechazada');
    await p.dlg({ label: 'Marta', address: A1.toUpperCase().replace('W', 'w') });
    await p.until(`document.querySelectorAll('#contacts tr').length === 2 && document.querySelector('#contacts').innerText.includes('Marta')`, 'contacto añadido a mano');
    await p.click('[data-act=contactEdit]'); await p.dlgTitle('Editar contacto'); await p.dlg({ label: '<b>Marta 2</b>', address: A2 });
    await p.until(`document.querySelector('#contacts').innerText.includes('<b>Marta 2</b>') && !document.querySelector('#contacts b')`, 'contacto cambiado; el nombre es texto, no HTML');
    assert.deepEqual(await saved(), { [A2]: '<b>Marta 2</b>' }, 'al cambiar la dirección, la anterior desaparece');
    await p.shot('C01-contactos');
    await p.click('[data-act=contactsExport]'); await sleep(600);
    const copia = fs.readdirSync(`${S}/dl`).find((x) => x.startsWith('webchain-contacts-'));
    assert.deepEqual(JSON.parse(fs.readFileSync(`${S}/dl/${copia}`, 'utf8')), { type: 'webchain-contacts', version: 1, contacts: { [A2]: '<b>Marta 2</b>' } }, 'la copia descargada');
    // Una copia mal formada no toca nada: otra cosa, una dirección que no lo es, un nombre que no es texto, una lista.
    for (const mala of ['{}', JSON.stringify({ type: 'webchain-contacts', version: 1, contacts: { hola: 'x' } }), JSON.stringify({ type: 'webchain-contacts', version: 1, contacts: { [A3]: { a: 1 } } }),
      JSON.stringify({ type: 'webchain-contacts', version: 1, contacts: [A3] }), JSON.stringify({ type: 'webchain-contacts', version: 2, contacts: { [A3]: 'x' } }), 'no es json']) {
      await pick('mala.json', mala);
      await p.until(`document.querySelector('#dialog .err:not([hidden])')?.textContent.includes('no es una copia de contactos')`, 'copia mal formada rechazada');
      await p.click('#dialog [data-cancel]'); await p.until(`!document.querySelector('#dialog').open`, 'diálogo cerrado'); await sleep(300);
      assert.deepEqual(await saved(), { [A2]: '<b>Marta 2</b>' }, 'una copia rechazada no cambia los contactos');
    }
    await pick('buena.json', JSON.stringify({ type: 'webchain-contacts', version: 1, contacts: { [A3]: 'Pau', [A1]: 'Ona' } }));
    await p.until(`document.querySelectorAll('#contacts tr').length === 3 && !document.querySelector('#contacts').innerText.includes('Marta')`, 'la copia sustituye a los contactos');
    assert.deepEqual(await saved(), { [A3]: 'Pau', [A1]: 'Ona' });
    await p.click('[data-act=uncontact]'); await p.until(`document.querySelectorAll('#contacts tr').length === 2`, 'contacto quitado');
    await p.ev(`localStorage.removeItem('wc.contacts')`);
    log('contactos · añadir a mano, cambiar, quitar, copia descargada y subida (sustituye); 6 copias mal formadas rechazadas');
  }

  // 8d · App de pago: la wallet enseña el cobro; la red lo verifica y la app desbloquea
  await p.go(BASE + '/#/apps'); await p.until(`document.querySelector('.drop .pick[multiple]')`, 'apps');
  if (await p.ev(`!document.querySelector('#who').innerText.includes('Principal')`)) { await p.click('#who'); await p.dlgTitle('Contraseña maestra'); await p.dlg({ a: PW }); await p.until(`document.querySelector('#who').innerText.includes('Principal')`, 'desbloqueo desde la cabecera'); log('un clic en la cabecera desbloquea la wallet'); }
  await p.setFile('.drop .pick[multiple]', [`${REPO}/examples/club/index.html`, `${REPO}/examples/club/logic.js`]);
  await p.dlgTitle('Publicar una app'); await p.dlg({ service: '' }); await p.noteHas('Hecho');
  await p.until(`location.hash.startsWith('#/app/s') && !location.hash.includes('${appId}')`, 'ficha del club');
  const club = await p.ev(`location.hash.split('/').pop()`);
  const before = (await api('account/' + principal.address)).balance;
  await p.go(BASE + '/' + club + '/'); await p.until(`document.querySelector('#join') && document.querySelector('#count').textContent.includes('0 socios')`, 'club abierto');
  // Aislamiento: la app corre en un origen propio y vacío. No ve el almacenamiento del nodo (donde están las wallets)
  // ni el de otras apps, aunque todas se sirvan desde la misma dirección.
  const iso = await p.ev(`(() => {
    const r = { origin: self.origin };
    try { localStorage.setItem('x', '1'); r.localStorage = 'ACCESIBLE'; } catch { r.localStorage = 'bloqueado'; }
    try { sessionStorage.setItem('x', '1'); r.sessionStorage = 'ACCESIBLE'; } catch { r.sessionStorage = 'bloqueado'; }
    try { document.cookie = 'a=1'; r.cookies = document.cookie ? 'ACCESIBLE' : 'bloqueado'; } catch { r.cookies = 'bloqueado'; }
    try { indexedDB.open('x'); r.indexedDB = 'ACCESIBLE'; } catch { r.indexedDB = 'bloqueado'; }
    try { r.serviceWorker = navigator.serviceWorker ? 'ACCESIBLE' : 'bloqueado'; } catch { r.serviceWorker = 'bloqueado'; }
    return r;
  })()`);
  const outside = await p.ev(`fetch('https://example.com/', { mode: 'no-cors' }).then(() => 'PERMITIDO', () => 'bloqueado')`);
  log('aislamiento de una app: ' + Object.entries(iso).map(([k, v]) => k + ' ' + v).join(' · ') + ' · conexión a otro servidor ' + outside);
  if (iso.origin !== 'null' || /ACCESIBLE|PERMITIDO/.test(JSON.stringify(iso) + outside)) throw new Error('una app no está aislada');
  // Una app pide firmar una operación del root (una transferencia de tokens): el puente la rechaza sin mostrar nada que firmar.
  const refused = p.ev(`import('/_/client.js').then((wc) => wc.request('transfer', { to: ${JSON.stringify(principal.address)}, amount: 999000000 }, { service: 'root' }).then(() => 'ACEPTADA', (e) => e.code))`);
  const px = await attach((u) => u.includes('sign=1') && u.startsWith(BASE));
  await px.until(`document.querySelector('#refused')`, 'rechazo de una operación del root pedida por una app'); await px.shot('M06b-operacion-root');
  const refusal = await refused;
  if (refusal !== 'root_not_allowed' || await px.ev(`!!document.querySelector('#sign, [name=password]')`)) throw new Error('una app puede pedir la firma de una operación del root: ' + refusal);
  log('una app pide firmar una transferencia del root: recibe «' + refusal + '» y la ventana dice: ' + (await px.text('#refused')).replace(/\s+/g, ' ').slice(0, 150));
  await px.click('#reject'); await sleep(600);
  await p.ev(`(() => { document.querySelector('#name').value = 'Oriol'; document.querySelector('#join').click(); })()`);
  const pw = await attach((u) => u.includes('sign=1') && u.startsWith(BASE));
  await pw.until(`document.querySelector('.card.pay')`, 'ventana de pago'); await pw.shot('M06-pago');
  if ((await pw.text('#svcid')) !== club || await pw.ev(`!!document.querySelector('.signhead .by')`)) throw new Error('la ventana de pago de una app sin nombre no muestra solo su identificador');
  log('ventana de pago: ' + (await pw.text('h1')) + ' · ' + (await pw.text('.card.pay')).replace(/\n+/g, ' ') + ' · ' + (await pw.ev(`[...document.querySelectorAll('.kv dd')].at(-1).innerText.replace(/\\s+/g, ' ')`)));
  log('wallet sin saldo suficiente, deshabilitada: ' + (await pw.ev(`[...document.querySelectorAll('.choice.off')].map((c) => c.querySelector('b').innerText + ' (' + c.querySelector('.neg').innerText + ')').join(', ') || 'ninguna'`)));
  await pw.ev(`(() => { const f = document.querySelector('#sign'); f.address.value = ${JSON.stringify(principal.address)}; f.password.value = ${JSON.stringify(PW)}; f.requestSubmit(f.querySelector('.primary')); })()`);
  await p.until(`!document.querySelector('#inside').hidden && document.querySelector('#hello').textContent.includes('socio nº 1')`, 'zona de socios desbloqueada');
  const after = (await api('account/' + principal.address)).balance;
  log(`pago hecho y verificado: la app dice "${await p.text('#hello')}" · la wallet bajó ${((before - after) / 1e6).toFixed(6)} · saldo del titular (la misma wallet) intacto salvo comisión: cobró 2 y pagó 2`);
  await p.go(BASE + '/' + club + '/'); await p.until(`document.querySelector('#login') && document.querySelector('#count').textContent.includes('1 socios')`, 'club recargado');
  await p.click('#login');
  const idw = await attach((u) => u.includes('sign=1') && u.startsWith(BASE));
  await idw.until(`document.querySelector('#sign') && !document.querySelector('[name=password]')`, 'ventana de identidad'); await idw.shot('M07-identidad');
  log('entrar sin firmar: "' + (await idw.text('h1')) + '" (sin contraseña)');
  await idw.ev(`(() => { const f = document.querySelector('#sign'); f.address.value = ${JSON.stringify(principal.address)}; f.requestSubmit(f.querySelector('.primary')); })()`);
  await p.until(`!document.querySelector('#inside').hidden`, 'reconocido como socio');
  log('al volver, la app reconoce al socio leyendo su almacén: ' + await p.text('#hello'));
  // Crear un almacén de datos adicional para una app propia, desde su ficha.
  await p.go(BASE + '/#/app/' + club); await p.until(`document.querySelector('#who') && document.querySelector('h1')`, 'ficha del club');
  if (await p.ev(`!document.querySelector('#who').innerText.includes('Principal')`)) { await p.click('#who'); await p.dlgTitle('Contraseña maestra'); await p.dlg({ a: PW }); }
  await p.until(`document.querySelector('[data-act=storeCreate]')`, 'botón de crear almacén'); await p.shot('V01-ficha-con-almacen');
  await p.click('[data-act=storeCreate]'); await p.dlgTitle('Crear un almacén de datos'); await p.shot('V02-crear-almacen');
  if (!(await p.ev(`document.querySelector('#dialog [name=app_${club}]').checked`))) throw new Error('la app desde la que se crea el almacén no viene marcada');
  await p.ev(`document.querySelectorAll('#dialog input[type=checkbox]').forEach((c) => { c.checked = false; })`); await p.dlg({});
  await p.until(`document.querySelector('#dialog .err:not([hidden])')?.innerText.includes('entre 1 y 8')`, 'un almacén necesita al menos una app');
  await p.dlg({ ['app_' + club]: true }); await p.noteHas('Almacén creado');
  await p.until(`location.hash.startsWith('#/store/d') && document.querySelector('.card.empty')`, 'almacén nuevo abierto');
  const clubStores = (await api('store/root/svc:' + club)).value.stores;
  if (clubStores.length !== 2 || !(await p.ev(`location.hash`)).endsWith(clubStores[1])) throw new Error('el almacén nuevo no consta en la app: ' + JSON.stringify(clubStores));
  log('almacén adicional creado desde la ficha de la app: ' + clubStores[1] + ' · la app tiene ahora ' + clubStores.length + ' almacenes');

  // 8e · Dominio propio, ayuda, página técnica, sesión y sello
  await p.go(BASE + '/#/names'); await p.until(`document.querySelector('[data-act=addDomain]')`, 'dominios');
  await p.click('[data-act=addDomain]'); await p.dlgTitle('Añadir un dominio'); await p.dlg({ domain: 'https://MiWeb.test/' });
  await p.dlgTitle('Demuestra que es tuyo'); await p.shot('N01a-registro-txt');
  log('añadir dominio, paso 2: ' + (await p.ev(`[...document.querySelectorAll('#dialog .dnsrec dd')].map((d) => d.innerText.trim().slice(0, 40)).join(' | ')`)));
  await p.dlg({}); await p.dlgTitle('Alquílalo y elige a dónde lleva'); await p.shot('N01b-alquilar');
  log('paso 3 · nodos a los que apuntar: ' + (await p.ev(`[...document.querySelectorAll('#dialog .nodelist .row')].map((r) => r.innerText.replace(/\\s+/g, ' ').trim()).join(' ‖ ')`)));
  for (const n of ['a', 'b', 'c']) cli('a', 'transfer', JSON.parse(fs.readFileSync(path.join(dirOf(n), 'node.json'), 'utf8')).address, '2'); // los nodos necesitan saldo para anotar su respuesta
  await p.dlg({ days: '30' });
  // El registro TXT aún no existe: el nodo lo consulta, anota que no lo ve y el dominio queda sin comprobar.
  await p.until(`[...document.querySelectorAll('.domain .checks > li b')].some((b) => b.innerText.includes('no encontraron tu wallet'))`, 'comprobación fallida a la vista', 200);
  log('sin el registro en el DNS: ' + (await p.ev(`document.querySelector('.domain .checks > li').innerText.replace(/\\s+/g, ' ').slice(0, 220)`)));
  if ((await api('domain/miweb.test')).service) throw new Error('un dominio sin comprobar se está sirviendo');
  await p.shot('N01c-sin-comprobar');
  // El "DNS" de la prueba: el registro TXT se fija en la configuración del nodo, que lo relee al comprobar.
  for (const n of ['a', 'b', 'c']) {
    const confFile = path.join(dirOf(n), 'config.json');
    fs.writeFileSync(confFile, JSON.stringify({ ...JSON.parse(fs.readFileSync(confFile, 'utf8')), dns: { 'miweb.test': ['webchain=' + principal.address] } }));
  }
  await p.click('.domain [data-act=domainCheck]');
  await p.until(`!!document.querySelector('.domain .tag.ok')`, 'dominio en marcha', 300); await p.shot('N01-dominio');
  log('dominio alquilado: ' + (await p.ev(`document.querySelector('.domain .what').innerText.replace(/\\s+/g, ' ')`)) + ' · comprobaciones: ' + (await p.ev(`[...document.querySelectorAll('.domain .checks > li')].map((li) => (li.classList.contains('ok') ? '✓ ' : '· ') + li.querySelector('b').innerText).join(' ‖ ')`)));
  log('ayuda: ' + (await p.ev(`[...document.querySelectorAll('.doc > h2')].map((h) => h.innerText.replace(/\\s+/g, ' ')).join(' · ')`)) + ' · conceptos: ' + (await p.ev(`document.querySelectorAll('.term').length`)) + ' · preguntas: ' + (await p.ev(`document.querySelectorAll('.doc .help').length`)));
  log('principios: ' + (await p.ev(`[...document.querySelectorAll('.doc h2')].map((h) => h.innerText.replace(/^\\d+\\s*/, '')).join(' ‖ ')`)));
  log('técnico: ' + (await p.ev(`[...document.querySelectorAll('.doc > h2')].map((h) => h.innerText.replace(/\\s+/g, ' ')).join(' · ')`)) + ' · puntos de la API: ' + (await p.ev(`document.querySelectorAll('.doc:nth-of-type(5) table tr').length`)));
  // 9b · Documentación: se entra desde la cabecera; portada por públicos; páginas en Markdown con los valores vigentes
  // de la red, navegación lateral, índice de la página, anterior y siguiente; en móvil no desborda; llms.txt como texto.
  {
    const docIndex = JSON.parse(fs.readFileSync(path.join(REPO, 'root/docs/index.json'), 'utf8'));
    const docPages = docIndex.parts.flatMap((x) => x.pages);
    await p.go(BASE + '/#/'); await p.until(`document.querySelector('#nav a[data-nav=docs]')?.textContent === 'Documentación'`, 'Documentación en la cabecera');
    if (await p.ev(`!!document.querySelector('#helpbtn')`)) throw new Error('sigue el botón de ayuda escondido en la cabecera');
    await p.click('#nav a[data-nav=docs]'); await p.until(`location.hash === '#/docs' && document.querySelectorAll('.docpart').length === 3 && document.querySelector('#nav a[data-nav=docs]').classList.contains('on')`, 'portada de la documentación'); await p.shot('D01-docs-portada');
    const cover = await p.ev(`[...document.querySelectorAll('.docpart')].map((s) => ({ title: s.querySelector('h2').innerText, lead: s.querySelector('h2 + p').innerText.length, pages: [...s.querySelectorAll('.doclist a')].map((a) => a.getAttribute('href')), llms: s.querySelector('.llms a')?.getAttribute('href') ?? null }))`);
    if (JSON.stringify(cover.map((c) => c.pages)) !== JSON.stringify(docIndex.parts.map((x) => x.pages.map((y) => '#/docs/' + y.file)))) throw new Error('la portada no lista las páginas del índice en su orden: ' + JSON.stringify(cover));
    if (cover.some((c) => c.lead < 20) || JSON.stringify(cover.map((c) => c.llms)) !== JSON.stringify([null, null, '/llms.txt'])) throw new Error('la portada no dice para quién es cada parte o no enlaza llms.txt donde toca');
    if (!(await p.ev(`!!document.querySelector('.dochome a[href="#/legal"]') && !!document.querySelector('.dochome a[href="#/api"]')`))) throw new Error('faltan Legal o la API en la portada');
    if (await p.ev(`!!document.querySelector('#docs-old')`)) throw new Error('la portada sigue enseñando las páginas anteriores');
    log('documentación · portada: ' + cover.map((c) => `${c.title} (${c.pages.length})`).join(' ‖ '));

    await p.click('.doclist a[href="#/docs/02-el-token"]'); await p.until(`location.hash === '#/docs/02-el-token' && document.querySelector('.prose h1')?.innerText === 'El token'`, 'página «El token»'); await p.shot('D02-docs-pagina');
    const net = await fetch(BASE + '/_/api/status').then((r) => r.json());
    const stakeText = `${new Intl.NumberFormat('es-ES', { maximumFractionDigits: 6 }).format(net.params.minStake / 1e6)} ${net.token.symbol}`;
    const seen = await p.ev(`(() => { const v = document.querySelector('#view'); return { text: v.innerText, missing: v.querySelectorAll('.md-missing').length, on: [...v.querySelectorAll('.docside a.on')].map((a) => a.getAttribute('href') + '|' + a.getAttribute('aria-current')), toc: v.querySelectorAll('.doctoc a').length, h2: v.querySelectorAll('.prose h2').length, title: document.title, navs: [...v.querySelectorAll('nav')].every((n) => n.getAttribute('aria-label')) }; })()`);
    if (seen.text.includes('{{') || seen.text.includes('}}') || seen.missing) throw new Error('quedan marcadores sin sustituir en «El token»');
    if (!seen.text.includes(`ahora mismo es de ${stakeText}`) || !seen.text.includes(`**${net.token.name}**`.replace(/\*/g, '')) || !seen.text.includes(`(${net.token.symbol})`)) throw new Error(`«El token» no muestra los valores vigentes de la red (${stakeText}, ${net.token.name})`);
    if (JSON.stringify(seen.on) !== JSON.stringify(['#/docs/02-el-token|page'])) throw new Error('la navegación lateral no marca la página actual: ' + seen.on);
    if (seen.toc !== seen.h2 || seen.toc < 3 || !seen.navs || seen.title !== 'El token · webchain') throw new Error('índice de la página, etiquetas de navegación o título de la pestaña: ' + JSON.stringify({ ...seen, text: '' }));
    // «En esta página»: lleva al apartado y lo deja en la dirección; esa dirección, abierta de nuevas, llega al mismo sitio.
    const third = await p.ev(`document.querySelectorAll('.doctoc a')[2].getAttribute('href')`);
    await p.ev(`document.querySelectorAll('.doctoc a')[2].click()`);
    await p.until(`location.hash === ${JSON.stringify(third)} && Math.abs(document.getElementById(document.querySelectorAll('.doctoc a')[2].dataset.scroll).getBoundingClientRect().top) < 140`, 'salto a un apartado');
    await p.go(BASE + '/#/'); await p.go(BASE + '/' + third); await p.until(`document.querySelector('.prose [data-land]') && Math.abs(document.querySelector('.prose [data-land]').getBoundingClientRect().top) < 140 && scrollY > 200`, 'dirección de un apartado');
    await p.click('.docpager a.next'); await p.until(`location.hash === '#/docs/03-como-se-obtienen' && document.querySelector('.prose h1')?.innerText === ${JSON.stringify(docPages[2].title.es)} && scrollY === 0`, '«Siguiente»');
    if ((await p.ev(`document.querySelector('.docpager a.prev').getAttribute('href')`)) !== '#/docs/02-el-token') throw new Error('«Anterior» no vuelve a la página de antes');
    const inner = await p.ev(`(() => { const a = [...document.querySelectorAll('.prose > p a[href^="#/docs/"], .prose li a[href^="#/docs/"]')].find((x) => x.getAttribute('href') !== location.hash); a.click(); return a.getAttribute('href'); })()`);
    await p.until(`location.hash === ${JSON.stringify(inner)} && document.querySelector('.prose')?.dataset.page === ${JSON.stringify(inner.split('/')[2])} && document.querySelector('.docside a.on')?.getAttribute('href') === ${JSON.stringify(inner)}`, 'enlace interno');
    log(`documentación · «El token»: ${seen.h2} apartados, mínimo de stake vigente «${stakeText}», lateral marcado, apartado ${third}, siguiente → 03, enlace interno → ${inner}`);
    // Todas las páginas: ni un marcador a la vista, ni HTML del fichero ejecutado, ni desborde.
    for (const pg of docPages) {
      await p.go(BASE + '/#/docs/' + pg.file); await p.until(`document.querySelector('.prose')?.dataset.page === ${JSON.stringify(pg.file)} && document.querySelector('.prose h1')?.innerText === ${JSON.stringify(pg.title.es)}`, 'página ' + pg.file);
      const bad = await p.ev(`(() => { const v = document.querySelector('.prose'); return [v.innerText.includes('{{') && 'marcador', v.querySelector('.md-missing') && 'valor no disponible', v.querySelector('script, iframe, img, style, [onclick], [onerror], [onload]') && 'HTML activo', document.documentElement.scrollWidth > innerWidth + 1 && 'desborde', [...v.querySelectorAll('a')].some((a) => !a.innerText.trim()) && 'enlace sin texto'].filter(Boolean); })()`);
      if (bad.length) throw new Error(`documentación, ${pg.file}: ${bad.join(', ')}`);
    }
    if (!(await p.ev(`(async () => { location.hash = '#/docs/20-desarrolladores'; await new Promise((r) => setTimeout(r, 800)); return document.querySelectorAll('.prose .codebox [data-act=copy]').length > 3 && [...document.querySelectorAll('.prose .codebox')].every((c) => c.querySelector('[data-act=copy]').dataset.value === c.querySelector('code').textContent); })()`))) throw new Error('los bloques de código no tienen su botón de copiar');
    // Móvil: la página no desborda; las tablas anchas se desplazan dentro de su propia caja; la navegación va plegada arriba.
    await p.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    const narrow = [];
    for (const file of ['', '02-el-token', '11-como-funciona', '22-la-web-y-la-api']) {
      await p.go(BASE + '/#/docs' + (file ? '/' + file : '')); await p.until(file ? `document.querySelector('.prose')?.dataset.page === ${JSON.stringify(file)}` : `document.querySelectorAll('.docpart').length === 3`, 'móvil ' + file); await sleep(300);
      const m = await p.ev(`({ wide: document.documentElement.scrollWidth > innerWidth, out: [...document.querySelectorAll('.tablewrap, .codebox, .prose > p, .docpager, .docpart')].filter((e) => e.getBoundingClientRect().right > innerWidth + 1).length, tables: document.querySelectorAll('.tablewrap').length, scroll: [...document.querySelectorAll('.tablewrap')].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX === 'auto').length })`);
      if (m.wide || m.out) throw new Error('la documentación desborda en móvil: ' + (file || 'portada') + ' ' + JSON.stringify(m));
      narrow.push(`${file || 'portada'}: ${m.tables} tablas, ${m.scroll} con desplazamiento propio`);
      if (file === '11-como-funciona') { await p.shot('D03-docs-movil-tablas'); if (!m.scroll) throw new Error('las tablas anchas de la página 11 no se desplazan dentro de su caja'); }
    }
    if (await p.ev(`document.querySelector('#doctree').offsetParent !== null`)) throw new Error('en móvil, la navegación de la documentación no está plegada');
    await p.click('.docside .docfold');
    if (!(await p.ev(`document.querySelector('#doctree').offsetParent !== null && document.querySelector('.docside .docfold').getAttribute('aria-expanded') === 'true' && document.querySelectorAll('#doctree a').length === ${docPages.length + 1} && document.documentElement.scrollWidth <= innerWidth`))) throw new Error('en móvil, la navegación de la documentación no se despliega');
    await p.shot('D04-docs-movil-menu');
    await p.send('Emulation.clearDeviceMetricsOverride');
    log('documentación · ' + docPages.length + ' páginas sin marcadores a la vista ni desborde · móvil → ' + narrow.join(' ‖ '));
    // Otro idioma: la página se enseña en ese idioma, sin aviso, y con los valores de la red resueltos igual.
    await p.go(BASE + '/?lang=en#/docs/02-el-token'); await p.until(`document.querySelector('.prose h1')?.innerText === 'The token'`, 'la página en inglés');
    const en = (await import('../root/i18n/en.js')).default;
    if ((await p.ev(`!!document.querySelector('.docnote')`)) || (await p.ev(`document.querySelector('.prose').lang`)) !== 'en' || (await p.text('#nav a[data-nav=docs]')) !== en['nav.docs'] || (await p.ev(`document.querySelector('.prose').innerText.includes('{{')`))) throw new Error('la documentación en inglés no se enseña como página traducida');
    await p.go(BASE + '/?lang=es#/help'); await p.until(`location.hash === '#/docs' && document.querySelectorAll('.docpart').length === 3 && !document.querySelector('.docnote')`, '#/help lleva a la documentación');
    // El nodo: llms.txt en la raíz como texto, y las páginas como Markdown.
    const got = async (u) => { const r = await fetch(BASE + u); return { status: r.status, type: r.headers.get('content-type'), sniff: r.headers.get('x-content-type-options'), body: await r.text() }; };
    const [llms, llms2, md, idx] = [await got('/llms.txt'), await got('/docs/llms.txt'), await got('/docs/es/02-el-token.md'), await got('/docs/index.json')];
    if (llms.status !== 200 || llms.type !== 'text/plain; charset=utf-8' || llms2.type !== llms.type || llms.body !== llms2.body || llms.body !== fs.readFileSync(path.join(REPO, 'root/docs/llms.txt'), 'utf8') || llms.sniff !== 'nosniff') throw new Error('/llms.txt no se sirve como texto: ' + llms.status + ' ' + llms.type);
    if (md.type !== 'text/markdown; charset=utf-8' || !md.body.startsWith('# El token') || idx.type !== 'application/json') throw new Error('las páginas de /docs no se sirven como Markdown: ' + md.type);
    if (!(await p.ev(`document.querySelector('link[rel=alternate][type="text/plain"]')?.getAttribute('href') === '/llms.txt'`))) throw new Error('la página no anuncia llms.txt');
    log(`documentación · en inglés se enseña traducida, sin aviso · #/help → #/docs · /llms.txt: ${llms.type}, ${llms.body.length} caracteres · .md: ${md.type}`);
  }
  await p.go(BASE + '/?recarga=1'); await p.until(`document.querySelector('#who')?.innerText.includes('Principal')`, 'sesión tras recargar');
  log('tras recargar la página, la wallet sigue desbloqueada (sesión de pestaña): ' + (await p.text('#who')).replace(/\n/g, ' '));
  await p.go(BASE + '/#/wallets'); await p.until(`document.querySelector('.seal.big span')`, 'sello');
  const mySeal = await p.text('.seal.big span');
  await p.click('[data-act=use]'); await p.dlgTitle('Contraseña maestra');
  log('sello: en la página "' + mySeal + '" · en el diálogo de contraseña "' + (await p.text('#dialog .seal span')) + '" · ' + (await p.text('#dialog .seal small')));
  await p.click('#dialog [data-cancel]'); await sleep(400);

  // 9 · El libro: bloques, una operación, movimientos y suministro
  await p.go(BASE + '/#/ledger'); await p.until(`document.querySelectorAll('table tr').length > 3 && document.querySelector('.tiles')`, 'resumen del libro'); await p.shot('L01-libro');
  log('libro · secciones: ' + (await p.ev(`[...document.querySelectorAll('h2.numbered')].map((h) => h.innerText.replace(/\\s+/g, ' ')).join(' · ')`)) + ' · pestañas: ' + (await p.ev(`[...document.querySelectorAll('.tabs a')].map((a) => a.textContent).join(', ')`)));
  await p.ev(`(() => { const f = document.querySelector('form[data-form=find]'); f.q.value = 'visitas'; f.requestSubmit(); })()`); await p.until(`location.hash.startsWith('#/app/s')`, 'buscador del libro'); log('buscador del libro: "visitas" → ' + await p.ev(`location.hash`));
  await p.go(BASE + '/#/ledger/blocks'); await p.until(`document.querySelectorAll('table tr').length > 3`, 'bloques');
  log('libro · bloques: ' + (await p.text('table tr:nth-child(2)')).replace(/\s+/g, ' '));
  const h = (await api('status')).height;
  await p.go(BASE + '/#/block/' + h); await p.until(`document.querySelector('.kv')`, 'bloque'); await p.shot('L02-bloque');
  log('bloque: ' + (await p.text('.kv')).replace(/\s+/g, ' ').slice(0, 230));
  await p.click('.feed .row'); await p.until(`location.hash.startsWith('#/tx/') && document.querySelector('.sentence')`, 'operación'); await p.shot('L03-operacion');
  {
    const hash = (await p.ev(`location.hash`)).slice('#/tx/'.length);
    const made = await api('tx/' + hash), S0 = await api('status');
    const check = async (what) => {
      const f = feeOk(await p.ev(feeBox('#tx-cost')), what);
      const want = [S0.params.baseFee, made.receipt.gas * S0.params.gasPrice, Math.ceil(F.txBytes(made.tx) / 1024) * S0.fees.perKb, 0];
      if (f.kind !== 'paid' || f.total !== made.receipt.fee || JSON.stringify(f.parts) !== JSON.stringify(want) || f.split[0] !== made.receipt.burned || f.split[1] !== made.receipt.tip || f.split[0] + f.split[1] !== f.total) throw new Error(`${what}: el desglose no es el del recibo: ` + JSON.stringify(f) + ' · recibo ' + JSON.stringify(made.receipt));
      for (const piece of ['Base fija', `Cómputo consumido: ${made.receipt.gas.toLocaleString('es-ES')} unidades`, 'Lo que ocupa en el libro', 'Comisión total', money6(made.receipt.fee), 'se destruyó', 'validador']) if (!f.text.includes(piece)) throw new Error(`${what}: falta «${piece}»: ${f.text}`);
      return f;
    };
    const f = await check('detalle de una operación');
    await p.ev(`document.querySelector('#tx-cost').scrollIntoView({ block: 'center' })`); await p.shot('F03-operacion-desglose');
    // En móvil y con el tema oscuro: mismas cifras, sin desbordar, y con los colores del tema.
    await p.send('Emulation.setDeviceMetricsOverride', { width: 360, height: 760, deviceScaleFactor: 2, mobile: true });
    await p.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
    await p.go(BASE + '/#/tx/' + hash); await p.until(`!!document.querySelector('#tx-cost .feebox')`, 'operación en móvil');
    const m = await check('detalle de una operación, en móvil y oscuro');
    const lum = (rgb) => { const [r, g, b] = rgb.match(/\d+/g).map(Number); return (r + g + b) / 3; };
    if (lum(m.bg) > 80 || lum(f.bg) < 180) throw new Error(`el desglose no sigue el tema: claro ${f.bg}, oscuro ${m.bg}`);
    await p.ev(`document.querySelector('#tx-cost').scrollIntoView({ block: 'center' })`); await p.shot('F04-operacion-desglose-movil-oscuro');
    await p.send('Emulation.setEmulatedMedia', { features: [] });
    await p.send('Emulation.clearDeviceMetricsOverride');
    log(`detalle de una operación · desglose: ${f.text.slice(0, 240)} · partes ${f.parts.join(' + ')} = ${f.total} = recibo · en móvil (360 px) y tema oscuro: sin desborde, fondo ${m.bg}`);
  }
  log('operación: ' + (await p.text('.sentence')).replace(/\s+/g, ' ') + ' | ' + (await p.ev(`[...document.querySelectorAll('.kv dt')].map((d) => d.innerText).join(' · ')`)));
  await p.go(BASE + '/#/block/0'); await p.until(`document.querySelector('table.moves')`, 'génesis'); await p.shot('L04-genesis');
  log('bloque 0: ' + (await p.ev(`[...document.querySelectorAll('table.moves tr')].slice(1).map((r) => r.innerText.replace(/\\s+/g, ' ')).join(' ‖ ')`)));
  await p.go(BASE + '/#/ledger/supply'); await p.until(`document.querySelector('.eqs')`, 'suministro'); await p.shot('L05-suministro');
  log('suministro: ' + (await p.ev(`[...document.querySelectorAll('.eq')].map((r) => r.querySelector('.sign').innerText + ' ' + r.querySelector('b').innerText + ' ' + r.querySelector('.num').innerText).join(' ‖ ')`)));
  await p.go(BASE + '/#/ledger/moves'); await p.until(`document.querySelectorAll('table.moves tr').length > 5`, 'movimientos'); await p.shot('L06-movimientos');
  await p.go(BASE + '/#/network'); await p.until(`document.querySelectorAll('.vnode .tag.ok').length === 3`, 'validadores'); await p.shot('L07-validadores');
  log('validadores, quién aportó el stake: ' + (await p.ev(`[...document.querySelectorAll('.vnode .people')].map((r) => r.innerText.replace(/\\s+/g, ' ')).join(' ‖ ')`)));

  // 9b · Buscar en toda la red y llegar a cualquier registro
  await p.go(BASE + '/#/find'); await p.until(`document.querySelectorAll('#results .res').length >= 4`, 'buscador'); await p.shot('Q01-buscar');
  log('buscador, todo lo que hay: ' + (await p.ev(`[...document.querySelectorAll('#results .res')].map((r) => r.dataset.kind + ':' + r.querySelector('b').innerText).join(', ')`)));
  await p.ev(`(() => { const i = document.querySelector('#finder'); i.value = 'miweb'; i.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  log('al escribir "miweb" quedan: ' + (await p.ev(`[...document.querySelectorAll('#results .res:not([hidden])')].map((r) => r.dataset.kind + ':' + r.querySelector('b').innerText + ' [' + [...r.querySelectorAll('.acts > *')].map((b) => b.innerText.trim()).join('|') + ']').join(', ')`)));
  if ((await p.ev(`document.querySelectorAll('#results .res:not([hidden])').length`)) !== 1) throw new Error('el filtro del buscador no deja solo el dominio');
  await p.click('[data-kindfilter=name]');
  await p.ev(`(() => { const i = document.querySelector('#finder'); i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  log('solo nombres: ' + (await p.ev(`[...document.querySelectorAll('#results .res:not([hidden])')].map((r) => r.querySelector('b').innerText).join(', ')`)));
  await p.go(BASE + '/#/find/' + principal.address); await p.until(`document.querySelector('.res[data-kind=wallet]')`, 'búsqueda de una wallet');
  await p.go(BASE + '/#/'); await p.until(`document.querySelector('#apps .app .info')`, 'tarjetas con acceso a la ficha');
  await p.click('#apps .app .info'); await p.until(`location.hash.startsWith('#/app/s') && document.querySelector('[data-act=report]')`, 'ficha desde la tarjeta');
  log('desde la portada, la tarjeta de una app lleva a su ficha: ' + (await p.text('h1')) + ' · botón: ' + (await p.text('[data-act=report]')).trim());

  // 9c · Aportar stake a un nodo y retirarlo, desde su tarjeta
  await p.go(BASE + '/#/network'); await p.until(`document.querySelectorAll('.vnode').length === 3`, 'tarjetas de nodos'); await p.shot('Q02-nodos');
  const myNode = await p.ev(`document.querySelector('.vnode [data-act=stakeAdd]').dataset.node`);
  await p.click('.vnode [data-act=stakeAdd]'); await p.dlgTitle('Aportar stake'); await p.shot('Q03-aportar');
  {
    const S0 = await api('status');
    const q = feeOk(await p.ev(feeBox('#dialog')), 'diálogo de aportar stake');
    if (q.parts[0] + q.parts[1] !== F.maxFeeOf(S0, 'root', 'stake') || q.parts[2] !== S0.fees.perKb) throw new Error('el desglose de aportar stake no usa el tope de esa operación: ' + JSON.stringify(q));
    log(`diálogo de aportar stake · desglose: partes ${q.parts.join(' + ')} = ${q.total}`);
  }
  log('diálogo de aportar: ' + (await p.ev(`[...document.querySelectorAll('#dialog .facts3 > div')].map((d) => d.innerText.replace(/\\s+/g, ' ')).join(' · ')`)));
  await p.dlg({ amount: '25' }); await p.noteHas('Has aportado');
  await p.until(`document.querySelector('.vnode [data-act=stakeOut]')`, 'mi aportación en la tarjeta del nodo');
  // La página Red es de la red: lo personal ya no está ahí, solo un enlace a la cartera.
  if (await p.ev(`!!document.querySelector('.mystake, #locks, #view [data-act=claim], #view [data-act=withdraw]')`) || !(await p.ev(`document.querySelector('#yours a')?.getAttribute('href') === '#/'`))) throw new Error('la página Red sigue mostrando lo personal, o no enlaza a la cartera');
  log('tras aportar 25, en otro nodo consta: ' + ((await api('stake')).stakers[myNode][principal.address] / 1e6) + ' · Red: «' + (await p.text('#yours')).trim() + '»');
  await p.click('.vnode [data-act=stakeOut]'); await p.dlgTitle('Retirar stake'); await p.dlg({ amount: '10' }); await p.noteHas('Retirada en marcha');
  await eventually(async () => (await api('stake')).stakers[myNode][principal.address] === 15e6, 'retirada de 10');
  if (await p.ev(`[...document.querySelectorAll('.vnode')].some((e) => e.scrollWidth > e.clientWidth + 1)`)) throw new Error('las tarjetas de nodos desbordan');
  // La cartera lo desglosa: cuánto hay en total y cuánto se puede mover, el stake nodo a nodo y lo que espera retirada.
  await p.go(BASE + '/#/wallets'); await p.until(`document.querySelector('#holdings [data-part=stake] .line') && document.querySelector('#holdings [data-part=leaving] .line') && document.querySelector('#summary')`, 'desglose de la cartera'); await p.shot('Q04-cartera');
  log('cartera · resumen: ' + (await p.text('#summary')).trim());
  log('cartera · en stake: ' + (await p.ev(`[...document.querySelectorAll('#holdings [data-part=stake] .line')].map((l) => l.innerText.replace(/\\s+/g, ' ')).join(' ‖ ')`)) + ' · en espera de retirada: ' + (await p.ev(`[...document.querySelectorAll('#holdings [data-part=leaving] .line')].map((l) => l.innerText.replace(/\\s+/g, ' ')).join(' ‖ ')`)));
  if (!(await p.text('#holdings [data-part=stake]')).includes('15') || !(await p.text('#holdings [data-part=leaving]')).includes('10')) throw new Error('el desglose de la cartera no muestra 15 en stake y 10 en espera');
  if (await p.ev(`!!document.querySelector('#holdings [data-act=withdraw]')`)) throw new Error('se ofrece recoger una retirada que aún no ha cumplido su plazo');
  if (await p.ev(`[...document.querySelectorAll('#holdings, #holdings .hold, .balance')].some((e) => e.scrollWidth > e.clientWidth + 1)`)) throw new Error('el desglose de la cartera desborda');
  // Cada nodo del desglose lleva a su tarjeta en la página Red.
  await p.click('#holdings [data-part=stake] .line a'); await p.until(`location.hash === '#/network/node/${myNode}' && document.querySelector('.vnode.focus [data-act=stakeOut]')?.dataset.node === '${myNode}'`, 'del desglose al nodo en Red');
  log('del desglose de la cartera a su nodo en Red: ' + (await p.ev(`location.hash.slice(0, 26)`)) + '… (tarjeta resaltada, la primera)');
  await p.go(BASE + '/#/network/gov'); await p.until(`document.querySelector('.options')`, 'gobierno con poco stake');
  log('con 15 de stake frente a 3.000.000: ' + (await p.ev(`document.querySelector('.options').previousElementSibling.innerText.replace(/\\s+/g, ' ')`)) + ' · opciones desactivadas: ' + (await p.ev(`document.querySelector('.options').classList.contains('off') && document.querySelector('[data-act=proposeToken]').disabled`)));
  if (!(await p.ev(`document.querySelector('.options').classList.contains('off')`))) throw new Error('quien no llega al mínimo puede proponer desde la web');
  await p.go(BASE + '/#/find'); await p.until(`document.querySelector('.res[data-kind=store] .main')`, 'datos en el buscador');
  await p.ev(`location.hash = [...document.querySelectorAll('.res[data-kind=store] .main')].find((a) => a.innerText.includes('visitas')).getAttribute('href')`);
  await p.until(`document.querySelector('.record .ractions [data-act=report]')`, 'botón de retirada en cada dato'); await p.shot('Q05-datos');
  await p.click('.record .ractions [data-act=report]'); await p.dlgTitle('Pedir que se retire');
  log('pedir la retirada de un dato desde «ver lo que guarda»: ' + (await p.ev(`document.querySelector('#dialog .addr').innerText.replace(/\\s+/g, ' ')`)));
  await p.click('#dialog [data-cancel]'); await sleep(400);

  // 10 · Gobierno: sin stake no se puede proponer; con stake, proponer costes y nombre del token
  await p.go(BASE + '/#/network/costs'); await p.until(`document.querySelector('form[data-form=params] [name=rewardBps]')`, 'costes');
  log('costes: ' + (await p.text('.facts')).replace(/\n+/g, ' | ') + ' · editable sin stake: ' + !(await p.ev(`document.querySelector('[name=rewardBps]').disabled`)));
  await p.go(BASE + '/#/wallets'); await p.until(`document.querySelector('[data-act=use]')`, 'wallets');
  const founder = await p.ev(`JSON.parse(localStorage['wc.wallets']).find((w) => w.label === 'Fundadora').address`);
  await p.click(`[data-wallet="${founder}"] [data-act=use]`); await p.dlgTitle('Contraseña maestra'); await p.dlg({ a: PW });
  await p.until(`document.querySelector('#who').innerText.includes('Fundadora')`, 'fundadora activa');
  await p.go(BASE + '/#/network/costs'); await p.until(`document.querySelector('[name=rewardBps]') && !document.querySelector('[name=rewardBps]').disabled`, 'costes editables'); await p.shot('L08-costes');
  await p.ev(`(() => { const f = document.querySelector('form[data-form=params]'); f.rewardBps.value = '6.5'; f.baseFee.value = '0,0002'; f.requestSubmit(f.querySelector('.primary')); })()`);
  await p.noteHas('aprobada');
  await p.until(`location.hash === '#/network/gov' && document.querySelector('.prop')`, 'propuesta visible');
  const st = await api('status');
  log(`propuesta de costes aprobada (${(await p.text('#note')).trim()}) y aplicada en otro nodo: rendimiento ${st.params.rewardBps / 100} % · comisión base ${st.params.baseFee / 1e6}`);
  // Una única interfaz de transferencia. Sin «Aplicar restricciones» es un envío corriente (ya probado arriba, desde
  // Wallets); aquí, desde la cartera: las opciones de la restricción solo aparecen al marcar la casilla.
  await p.go(BASE + '/#/'); await p.until(`document.querySelector('.balance [data-act=send]')`, 'cartera de la fundadora');
  // El inicio lleva a la lista de wallets con un botón a la vista, y la cabecera no crece con el nombre de la wallet.
  if (!(await p.ev(`document.querySelector('#allwallets')?.getAttribute('href') === '#/wallets' && !document.querySelector('#holdings')`))) throw new Error('el inicio no ofrece «Ver todas mis wallets» o sigue mostrando el desglose entero');
  if (await p.ev(`document.querySelector('#who').offsetHeight > 46 || document.querySelector('#who').scrollWidth > document.querySelector('#who').clientWidth + 1`)) throw new Error('la wallet de la cabecera ocupa más de una línea o se desborda');
  if (await p.ev(`!!document.querySelector('[data-act=grant]')`)) throw new Error('sigue habiendo un botón aparte para ceder con condiciones');
  await p.click('.balance [data-act=send]'); await p.dlgTitle('Enviar');
  const shown = () => p.ev(`['kind', 'days', 'node'].filter((n) => !document.querySelector('#dialog [name=' + n + ']').closest('label').hidden).join()`);
  const plainFields = await shown();
  await p.ev(`(() => { const c = document.querySelector('#dialog [name=restrict]'); c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  const holdFields = await shown();
  await p.ev(`(() => { const k = document.querySelector('#dialog [name=kind]'); k.value = 'stake'; k.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  const stakeFields = await shown(); await p.shot('U01-enviar-con-restricciones');
  if (plainFields !== '' || holdFields !== 'kind,days' || stakeFields !== 'kind,days,node') throw new Error(`las opciones de la restricción no aparecen cuando toca: «${plainFields}» · «${holdFields}» · «${stakeFields}»`);
  log(`enviar · sin marcar la casilla no hay opciones; marcada: ${holdFields}; si obliga a stake: ${stakeFields} · nodos a elegir: ` + (await p.ev(`document.querySelectorAll('#dialog [name=node] option').length`)));
  // Con restricciones y a una misma: 150 que la fundadora no podrá transferir en 30 días. No necesita aceptación.
  await p.dlg({ to: founder, amount: '5', restrict: true, kind: 'hold', days: '30' });
  await p.until(`document.querySelector('#dialog .err:not([hidden])')?.innerText.includes('al menos')`, 'un envío con restricciones tiene un mínimo');
  await p.dlg({ to: founder, amount: '150', restrict: true, kind: 'hold', days: '30' });
  await p.dlgTitle('Revisa la cesión'); await p.shot('U02-revisar-cesion');
  {
    const S0 = await api('status');
    const q = feeOk(await p.ev(feeBox('#dialog')), 'revisión de una cesión');
    if (q.parts[0] + q.parts[1] !== F.maxFeeOf(S0, 'root', 'grant') || q.parts[2] !== S0.fees.perKb) throw new Error('el desglose de la cesión no usa el tope de esa operación: ' + JSON.stringify(q));
    await p.send('Emulation.setDeviceMetricsOverride', { width: 360, height: 760, deviceScaleFactor: 2, mobile: true });
    await p.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
    await sleep(400);
    const m = feeOk(await p.ev(feeBox('#dialog')), 'revisión de una cesión, en móvil y oscuro');
    if (m.total !== q.total) throw new Error('el desglose cambia de cifras en móvil');
    await p.ev(`document.querySelector('#dialog .feebox').scrollIntoView({ block: 'center' })`); await p.shot('F05-cesion-desglose-movil-oscuro');
    await p.send('Emulation.setEmulatedMedia', { features: [] });
    await p.send('Emulation.clearDeviceMetricsOverride');
    await sleep(300);
    log(`revisión de una cesión · desglose: partes ${q.parts.join(' + ')} = ${q.total} · en móvil (360 px) y tema oscuro: sin desborde`);
  }
  log('envío con restricciones, antes de firmar: ' + (await p.ev(`[...document.querySelectorAll('#dialog ul.list li')].map((li) => li.innerText).join(' ‖ ')`)));
  await p.dlg({}); await p.noteHas('Hecho');
  await eventually(async () => (await api('store/root/locks:' + founder)).value?.bal === 150e6, 'envío con restricciones a una misma');
  const lk = (await api('store/root/locks:' + founder)).value; // se lo envía a sí misma: no hace falta aceptación
  if (!(lk.bal === 150e6 && lk.grants.length === 1)) throw new Error('el envío con restricciones no quedó como se pidió: ' + JSON.stringify(lk));
  log('hecho: ' + lk.bal / 1e6 + ' bloqueados hasta ' + new Date(lk.grants[0].until).toISOString().slice(0, 10));
  // El desglose de la cartera: las condiciones (cada cesión en su línea), el stake nodo a nodo y el rendimiento por cobrar.
  await p.go(BASE + '/#/wallets'); // el desglose está en la página de wallets
  await p.until(`document.querySelector('#holdings [data-part=locks] .grant') && document.querySelectorAll('#holdings [data-part=stake] .line').length >= 2 && document.querySelector('#holdings [data-part=pending] [data-act=claim]')`, 'desglose de la cartera de la fundadora'); await p.shot('U03-cartera-desglose');
  log('cartera · ' + (await p.text('#summary')).trim() + ' · bloques: ' + (await p.ev(`[...document.querySelectorAll('#holdings .hold')].map((h) => h.dataset.part + ' («' + h.querySelector('.htitle').innerText.replace(/\\s+/g, ' ') + '»)').join(', ')`)));
  log('cartera · con condiciones: ' + (await p.text('#holdings [data-part=locks] .grant')).replace(/\s+/g, ' ') + ' · explicación: ' + (await p.text('#holdings [data-part=locks] .help summary')).trim());
  if (!/Sin transferir/.test(await p.text('#holdings [data-part=locks] .grant')) || !(await p.text('#holdings [data-part=locks]')).includes('150')) throw new Error('el desglose no muestra la cesión con su condición');
  if (await p.ev(`!!document.querySelector('#holdings [data-act=unlock]')`)) throw new Error('se ofrece desbloquear cuando no ha vencido nada');
  if (await p.ev(`[...document.querySelectorAll('#holdings, #holdings .hold, .balance')].some((e) => e.scrollWidth > e.clientWidth + 1)`)) throw new Error('el desglose de la cartera desborda');
  // «Cobrar» el rendimiento acumulado: una operación por nodo, y el saldo sube.
  const owedBefore = Object.values((await api('stake?address=' + founder)).pending).reduce((x, y) => x + y, 0), balBefore = (await api('account/' + founder)).balance;
  await p.click('#holdings [data-act=claim]'); await p.noteHas('Cobrado');
  const claimedNote = (await p.text('#note')).trim();
  await eventually(async () => (await api('account/' + founder)).balance > balBefore, 'el rendimiento cobrado llega al saldo');
  const owedAfter = Object.values((await api('stake?address=' + founder)).pending).reduce((x, y) => x + y, 0);
  if (!(owedBefore > 0 && owedAfter < owedBefore)) throw new Error(`cobrar no ha vaciado el rendimiento pendiente: ${owedBefore} → ${owedAfter}`);
  log(`cobrar el rendimiento: «${claimedNote}» · pendiente ${owedBefore / 1e6} → ${owedAfter / 1e6} · saldo +${(((await api('account/' + founder)).balance - balBefore) / 1e6).toFixed(6)} (ya descontadas las comisiones)`);
  // Dato de red (sin acciones) en la página Red: cuánto hay sujeto a condiciones entre todas las wallets.
  await p.go(BASE + '/#/network'); await p.until(`document.querySelector('#netlocks') && document.querySelectorAll('.vnode').length === 3`, 'resumen de tokens con condiciones en Red');
  if (!(await p.text('#netlocks')).includes('150') || await p.ev(`!!document.querySelector('#netlocks button, #netlocks [data-act]')`)) throw new Error('el resumen de la red no muestra lo bloqueado, o trae acciones');
  log('Red · ' + (await p.text('#netlocks')).replace(/\s+/g, ' '));
  // Con restricciones y a OTRA wallet: es una oferta. Queda a la vista de quien la hizo, que puede retirarla.
  const sendRestricted = async (vals) => {
    await p.go(BASE + '/#/'); await p.until(`document.querySelector('.balance [data-act=send]')`, 'cartera');
    await p.click('.balance [data-act=send]'); await p.dlgTitle('Enviar'); await p.dlg({ restrict: true, ...vals });
    await p.dlgTitle('Revisa la cesión'); const review = (await p.text('#dialog .lead')).trim(); await p.dlg({}); await p.noteHas('Cesión enviada');
    return review;
  };
  const offerNode = Object.keys((await api('stake')).validators)[0];
  const review = await sendRestricted({ to: principal.address, amount: '200', kind: 'stake', days: '10', node: offerNode });
  if (!/acept/.test(review)) throw new Error('la revisión no recuerda que quien recibe tiene que aceptar: ' + review);
  await eventually(async () => !!(await api('store/root/offer:' + principal.address + ':' + founder)).value, 'oferta registrada');
  if ((await api('store/root/locks:' + principal.address)).value) throw new Error('una oferta sin aceptar ha impuesto condiciones a quien la recibe');
  await p.go(BASE + '/#/wallets'); // el desglose está en la página de wallets
  await p.until(`!!document.querySelector('#holdings .offer.out [data-act=grantCancel]')`, 'oferta pendiente a la vista en la cartera'); await p.shot('U04-oferta');
  log('oferta (obligado a stake) pendiente: ' + (await p.ev(`document.querySelector('#holdings .offer.out').innerText.replace(/\\s+/g, ' ').slice(0, 200)`)) + ' · revisión: ' + review.slice(0, 90) + '…');
  await p.click('#holdings .offer.out [data-act=grantCancel]'); await p.noteHas('Hecho');
  await eventually(async () => !(await api('store/root/offer:' + principal.address + ':' + founder)).value, 'oferta retirada');
  await p.until(`!document.querySelector('#holdings .offer')`, 'la oferta retirada desaparece de la cartera');
  log('oferta retirada por quien la hizo: los tokens vuelven a su saldo');
  // Otra oferta, y esta vez quien la recibe la acepta desde su cartera: el plazo empieza a contar entonces.
  await sendRestricted({ to: principal.address, amount: '200', kind: 'hold', days: '10' });
  await eventually(async () => !!(await api('store/root/offer:' + principal.address + ':' + founder)).value, 'segunda oferta registrada');
  await useWallet(principal.address, 'Principal');
  await p.go(BASE + '/#/wallets'); await p.until(`!!document.querySelector('#holdings .offer.in [data-act=grantAccept]') && !!document.querySelector('#holdings .offer.in [data-act=grantDecline]')`, 'oferta recibida a la vista en la cartera'); await p.shot('U05-oferta-recibida');
  log('oferta recibida: ' + (await p.ev(`document.querySelector('#holdings .offer.in span').innerText.replace(/\\s+/g, ' ').slice(0, 220)`)));
  await p.click('#holdings .offer.in [data-act=grantAccept]'); await p.dlgTitle('Aceptar la cesión'); await p.dlg({}); await p.noteHas('Hecho');
  await eventually(async () => (await api('store/root/locks:' + principal.address)).value?.bal === 200e6, 'cesión aceptada');
  await p.until(`document.querySelector('#holdings [data-part=locks] .grant') && !document.querySelector('#holdings .offer') && document.querySelector('#holdings [data-act=stakeLocked]')`, 'la cesión aceptada pasa a «con condiciones»');
  // Lo bloqueado se puede aportar a stake desde la cartera: sigue bloqueado, pero rinde.
  await p.click('#holdings [data-act=stakeLocked]'); await p.dlgTitle('Aportar como stake'); await p.dlg({ amount: '120', node: offerNode }); await p.noteHas('Hecho');
  await eventually(async () => (await api('store/root/locks:' + principal.address)).value?.at?.[offerNode] === 120e6, 'bloqueado aportado a stake');
  await p.until(`document.querySelectorAll('#holdings [data-part=locks] .line').length === 2 && !!document.querySelector('#holdings [data-part=stake] .sub')`, 'bloqueado: parte libre de stake y parte en stake'); await p.shot('U06-cartera-condiciones');
  log('aceptada desde la otra wallet · ' + (await p.ev(`[...document.querySelectorAll('#holdings [data-part=locks] .grant, #holdings [data-part=locks] .line')].map((l) => l.innerText.replace(/\\s+/g, ' ')).join(' ‖ ')`)) + ' · en stake: ' + (await p.ev(`[...document.querySelectorAll('#holdings [data-part=stake] .line, #holdings [data-part=stake] .sub')].map((l) => l.innerText.replace(/\\s+/g, ' ')).join(' ‖ ')`)));
  if (await p.ev(`[...document.querySelectorAll('#holdings, #holdings .hold, .balance')].some((e) => e.scrollWidth > e.clientWidth + 1)`)) throw new Error('el desglose de la cartera desborda');
  await useWallet(founder, 'Fundadora');
  await p.go(BASE + '/#/network/gov'); await p.until(`!!document.querySelector('.prop')`, 'de vuelta en gobierno');
  await p.click('[data-act=proposeToken]'); await p.dlgTitle('Proponer otro nombre'); await p.dlg({ name: 'Libre', symbol: 'lib' }); await p.noteHas('aprobada');
  await p.until(`document.querySelector('#who').innerText.includes('LIB')`, 'símbolo nuevo en la cabecera');
  await sleep(500); await p.shot('L09-gobierno');
  log('token renombrado por votación: ' + JSON.stringify((await api('status')).token) + ' · cabecera: ' + (await p.text('#who')).replace(/\n/g, ' '));
  log('propuestas: ' + (await p.ev(`[...document.querySelectorAll('.prop')].map((c) => c.querySelector('summary').innerText.replace(/\\s+/g, ' ')).join(' ‖ ')`)) + ' · filtros: ' + (await p.ev(`[...document.querySelectorAll('#states .chip')].map((c) => c.innerText.replace(/\\s+/g, ' ')).join(', ')`)));
  // Filtro por estado, y cada propuesta con su propia dirección.
  await p.click('[data-statefilter=closed]');
  if (!(await p.ev(`[...document.querySelectorAll('#props .prop')].every((c) => c.hidden) && !document.querySelector('#noprops').hidden`))) throw new Error('el filtro de propuestas no funciona');
  await p.click('[data-statefilter=passed]');
  if ((await p.ev(`document.querySelectorAll('#props .prop:not([hidden])').length`)) !== 2) throw new Error('el filtro de aprobadas no muestra las dos');
  await p.go(BASE + '/#/network/gov/1'); await p.until(`document.querySelectorAll('.prop').length === 1 && document.querySelector('.prop').open`, 'propuesta con dirección propia'); await p.shot('L09b-propuesta');
  log('una propuesta en su propia dirección: ' + (await p.ev(`document.querySelector('.prop summary').innerText.replace(/\\s+/g, ' ')`)) + ' · ' + (await p.ev(`document.querySelector('.prop .tally').innerText.replace(/\\s+/g, ' ')`)) + ' · ' + (await p.text('.prop .who-voted summary')));
  // Proponer un cambio de versión de las reglas del núcleo, y anular la versión aprobada antes de que entre en vigor.
  await p.go(BASE + '/#/network/gov'); await p.until(`!!document.querySelector('[data-act=proposeProtocol]:not([disabled])')`, 'opción de proponer versión de protocolo');
  const proto = (await api('status')).protocol;
  await p.click('[data-act=proposeProtocol]'); await p.dlgTitle('Proponer una versión nueva de las reglas del núcleo'); await p.shot('W01-proponer-protocolo');
  // Desde la versión 6 el diálogo no pide un bloque: dice el plazo vigente (un ajuste), y la casilla de urgente, el suyo.
  const protoDlg = await p.ev(`({ fields: [...document.querySelectorAll('#dialog [name]')].map((e) => e.name).join(), lead: document.querySelector('#dialog .lead').innerText, urgent: document.querySelector('#dialog [name=urgent]').closest('label').innerText.trim(), version: document.querySelector('#dialog [name=version]').value + (document.querySelector('#dialog [name=version]').readOnly ? ' (fija)' : ''), warn: (document.querySelector('#dialog .tip.warn')?.innerText ?? '—').replace(/\\s+/g, ' ') })`);
  if (protoDlg.fields !== 'version,urgent' || !protoDlg.lead.includes('24 horas después') || !protoDlg.urgent.includes('1 h') || !protoDlg.warn.includes('se detendrá cuando entre en vigor')) throw new Error('el diálogo de proponer protocolo no es el de la versión 6: ' + JSON.stringify(protoDlg));
  log('proponer versión · campos: ' + protoDlg.fields + ' (sin bloque) · versión propuesta: ' + protoDlg.version + ' · casilla: ' + protoDlg.urgent + ' · aviso: ' + protoDlg.warn.slice(0, 110));
  await p.dlg({}); await p.noteHas('aprobada');
  await eventually(async () => { const st = await api('status'); const n = st.protocol.next; return n?.version === proto.version + 1 && n.height === st.height + 1 && n.notBefore - st.time === 24 * 3_600_000; }, 'versión de protocolo aprobada, con un día de plazo');
  const protoNext = (await api('status')).protocol.next;
  await p.until(`!!document.querySelector('[data-act=proposeProtocolCancel]:not([disabled])') && !document.querySelector('[data-act=proposeProtocol]')`, 'con una versión pendiente, la opción es anularla');
  // El aviso dice qué falta exactamente: solo la hora (y cuál es), no bloques.
  await p.until(`document.querySelector('#protocol-pending')?.dataset.state === 'time'`, 'aviso de versión aprobada y pendiente');
  const pendText = (await p.text('#protocol-pending')).replace(/\s+/g, ' ');
  if (!pendText.includes(`La versión ${proto.version + 1}`) || !pendText.includes('rige desde') || !pendText.includes('el primer bloque a partir de esa hora ya la aplica') || /bloque \d/.test(pendText) || !pendText.includes(String(new Date(protoNext.notBefore).getFullYear()))) throw new Error('el aviso de versión pendiente no dice qué falta: ' + pendText);
  await p.ev(`document.querySelector('#protocol-pending').scrollIntoView({ block: 'center' })`); await p.shot('W02-protocolo-pendiente');
  log(`versión ${proto.version + 1} de las reglas aprobada (vigente: ${proto.version}) · aviso: ${pendText} · propuesta: ` + (await p.ev(`[...document.querySelectorAll('.prop .ptitle b')].find((b) => b.innerText.includes('Versión ${proto.version + 1}'))?.innerText`)) + ' · ' + (await p.ev(`[...document.querySelectorAll('.prop')].find((x) => x.querySelector('.ptitle b').innerText.includes('Versión ${proto.version + 1}')).querySelector('.changes').innerText.replace(/\\s+/g, ' ')`)) + ' · opción ahora: ' + (await p.text('[data-act=proposeProtocolCancel] b')) + ' — ' + (await p.text('[data-act=proposeProtocolCancel] small')));
  {
    // El caso visto en uso real (regla anterior a la versión 6): aprobada para un bloque que la red, en reposo, no
    // alcanza. Se le sirve a la página ese estado (el nodo de esta prueba no puede estar en él) y se mira qué dice:
    // qué bloque falta y cuántos, que hacen falta operaciones, y por qué el botón de reglas y web está apagado.
    const real = await api('status');
    const fake = { ...real, protocol: { version: 5, supported: 6, next: { version: 6, height: real.height + 31, notBefore: Date.now() - 3_600_000, case: 1 } }, publisher: { wallet: 'w' + 'ab'.repeat(32), delayHours: 0, since: 1 }, release: { by: 'w' + 'ab'.repeat(32), time: 2, version: '9.9.9', service: 's' + 'ab'.repeat(12), codeHash: 'cd'.repeat(32), root: { codeHash: 'ef'.repeat(32), size: 1234 } } };
    await p.ev(`(() => { const real = window.fetch; window.__fetch = real; window.fetch = async (u, o) => { if (String(u).endsWith('/_/api/status') && !o) return new Response(${JSON.stringify(JSON.stringify(fake))}, { headers: { 'content-type': 'application/json' } }); return real(u, o); }; })()`);
    await p.ev(`location.hash = '#/network'`); await sleep(300); await p.ev(`location.hash = '#/network/gov'`);
    await p.until(`document.querySelector('#protocol-pending')?.dataset.state === 'blocks' && !!document.querySelector('#root-offer-why')`, 'aviso con la regla anterior: faltan bloques');
    const old = await p.ev(`({ pend: document.querySelector('#protocol-pending').innerText.replace(/\\s+/g, ' '), why: document.querySelector('#root-offer-why').innerText.replace(/\\s+/g, ' '), off: document.querySelector('#root-offer [data-act=proposeReleaseRoot]').disabled, wide: document.documentElement.scrollWidth > innerWidth })`);
    for (const piece of [`bloque ${(real.height + 31).toLocaleString('es-ES')}`, `va por el ${real.height.toLocaleString('es-ES')}: faltan 30`, 'solo produce bloques cuando hay operaciones', 'hasta que alguien las envíe']) if (!old.pend.includes(piece)) throw new Error(`al aviso de versión pendiente (regla anterior) le falta «${piece}»: ${old.pend}`);
    if (!old.off || !old.why.includes('Este botón está apagado') || !old.why.includes('protocolo 6') || !old.why.includes('aprobado pero aún no rige') || old.wide) throw new Error('el botón de reglas y web no explica por qué está apagado: ' + JSON.stringify(old));
    await p.ev(`document.querySelector('#protocol-pending').scrollIntoView({ block: 'start' })`); await p.shot('W02b-protocolo-pendiente-faltan-bloques');
    await p.ev(`(() => { window.fetch = window.__fetch; })()`);
    await p.ev(`location.hash = '#/network'`); await sleep(300); await p.ev(`location.hash = '#/network/gov'`);
    await p.until(`document.querySelector('#protocol-pending')?.dataset.state === 'time' && !document.querySelector('#root-offer')`, 'de vuelta al estado real');
    log(`(estado servido a la página: versión 5, la 6 aprobada para un bloque a 31 de distancia, red en reposo) aviso: ${old.pend} · botón de reglas y web: apagado — ${old.why}`);
  }
  await sleep(4000); // que se vaya el aviso anterior: el siguiente dice lo mismo («aprobada»)
  await p.click('[data-act=proposeProtocolCancel]'); await p.dlgTitle('Anular la versión'); await p.dlg({}); await p.noteHas('aprobada');
  await eventually(async () => (await api('status')).protocol.next === null, 'versión pendiente anulada');
  await p.until(`!!document.querySelector('[data-act=proposeProtocol]:not([disabled])')`, 'anulada: se puede volver a proponer');
  log('versión pendiente anulada por votación: la red sigue con la ' + (await api('status')).protocol.version);

  // Reglas y web de la versión publicada (docs/adr/0047): la cartera publicadora solo anota su huella; quien tiene
  // stake las propone con un botón, y el navegador solo propone los bytes que tienen exactamente esa huella.
  {
    const via = wc.connect(BASE);
    const pubW = await wc.newWallet();
    cli('a', 'transfer', pubW.address, '1000');
    const rootNow = (await api('status')).root.codeHash;
    await p.go(BASE + '/#/network/gov'); await p.until(`!!document.querySelector('[data-act=proposeProtocol]')`, 'gobierno, antes de publicar nada');
    if (await p.ev(`!!document.querySelector('#root-offer') || !!document.querySelector('#protocol-offer')`)) throw new Error('sin versión publicada ni protocolo nuevo, la web ofrece proponer algo');
    // Una «versión» con reglas y web distintas: las de verdad más un fichero. Viajan dentro del zip, como root.zip.
    const newRoot = Buffer.from(zipSync({ ...unzipSync(new Uint8Array(zipDir(path.join(REPO, 'root')))), 'nota-web.txt': strToU8('reglas y web nuevas, propuestas con el botón\n') }, { level: 6 }));
    const appZip = Buffer.from(zipSync({ 'index.html': strToU8('<p>versión de prueba</p>'), 'root.zip': new Uint8Array(newRoot) }, { level: 0 }));
    const dep = await via.call(pubW, 'root', 'deploy', { codeHash: sha256(appZip), size: appZip.length }, appZip.toString('base64'));
    if (!dep.receipt.ok) throw new Error('no se pudo publicar el zip de la versión: ' + dep.receipt.error);
    const noted = { service: dep.receipt.result.service, version: '9000.0.1', tree: 'ab'.repeat(32), root: { codeHash: sha256(newRoot), size: newRoot.length } };
    // Publicada por una cartera que NO es la autorizada no hay versión; y con la cartera autorizada después de publicar, tampoco se ofrece.
    if ((await via.call(pubW, 'root', 'release', noted)).receipt.error !== 'not_publisher') throw new Error('una cartera sin autorizar ha publicado una versión');
    cli('a', 'propose', 'publisher', pubW.address, '--delay-hours', '720'); // con plazo: los nodos de esta prueba no intentan instalarla
    const rel = await via.call(pubW, 'root', 'release', noted);
    if (!rel.receipt.ok) throw new Error('release: ' + rel.receipt.error);
    await eventually(async () => (await api('status')).release?.root?.codeHash === noted.root.codeHash, 'versión publicada con su huella de reglas y web');
    await p.go(BASE + '/#/network'); await p.go(BASE + '/#/network/gov');
    await p.until(`!!document.querySelector('#root-offer [data-act=proposeReleaseRoot]:not([disabled])')`, 'botón de proponer las reglas y la web de la versión publicada'); await p.shot('W03-reglas-de-la-version');
    if (await p.ev(`!!document.querySelector('#protocol-offer')`)) throw new Error('se ofrece un protocolo que el software no trae');
    log('versión publicada con reglas y web distintas · la web ofrece: «' + (await p.text('#root-offer button')) + '» · huella: ' + (await p.ev(`document.querySelector('#root-offer code').innerText`)).slice(0, 16) + '… · aviso de protocolo: no');
    // Un nodo (o un proxy) que sirve OTROS bytes: se intercepta la respuesta y el botón se niega.
    const propsNow = async () => (await api('store/root?prefix=prop:&limit=1000')).items.length;
    const before = await propsNow();
    const tampered = Buffer.from(newRoot); tampered[tampered.length >> 1] ^= 1; // mismo tamaño, un bit distinto
    for (const [what, body] of [['un bit cambiado', tampered], ['otro zip válido (el root vigente)', zipDir(path.join(REPO, 'root'))]]) {
      let seen = 0;
      p.on('Fetch.requestPaused', (e) => { seen += 1; p.send('Fetch.fulfillRequest', { requestId: e.requestId, responseCode: 200, responseHeaders: [{ name: 'content-type', value: 'application/zip' }], body: body.toString('base64') }); });
      await p.send('Fetch.enable', { patterns: [{ urlPattern: '*/root.zip' }] });
      await p.click('[data-act=proposeReleaseRoot]'); await p.dlgTitle('Proponer las reglas y la web de la versión publicada');
      if (!(await p.ev(`document.querySelector('#dialog').innerText.includes(${JSON.stringify(noted.root.codeHash)})`))) throw new Error('el diálogo no enseña la huella que se va a proponer');
      await p.dlg({}); await p.noteHas('no es el que anotó la wallet publicadora');
      await p.send('Fetch.disable'); p.on('Fetch.requestPaused', null);
      if (seen !== 1) throw new Error(`la respuesta interceptada no se ha usado (${what}): ${seen}`);
      if ((await propsNow()) !== before || (await api('status')).root.codeHash !== rootNow) throw new Error(`con ${what} se ha propuesto algo`);
      await sleep(4000); // que se vaya el aviso
    }
    log('un nodo o proxy que sirve otros bytes (un bit cambiado; otro zip válido): el botón se niega, «' + 'no es el que anotó la wallet publicadora' + '», y no se propone nada');
    // Con los bytes de verdad: se propone con la wallet activa (que tiene stake) y, aprobada, rige en la red.
    await p.click('[data-act=proposeReleaseRoot]'); await p.dlgTitle('Proponer las reglas y la web de la versión publicada'); await p.dlg({}); await p.noteHas('aprobada');
    await eventually(async () => (await api('status')).root.codeHash === noted.root.codeHash, 'reglas y web nuevas en otro nodo');
    for (const port of [PORT, PORT + 1, PORT + 2]) { const r = await fetch(`http://localhost:${port}/nota-web.txt`); if (r.status !== 200 || !(await r.text()).includes('propuestas con el botón')) throw new Error('el nodo ' + port + ' no sirve la web nueva'); }
    await p.go(BASE + '/#/network'); await p.go(BASE + '/#/network/gov');
    await p.until(`!!document.querySelector('[data-act=proposeProtocol]') && !document.querySelector('#root-offer')`, 'aplicadas las reglas, el botón desaparece');
    // La propuesta hecha con el botón lleva, en la lista y en su ficha, la etiqueta de que coincide con la versión publicada.
    // (textContent, no innerText: una propuesta ya cerrada sale plegada en la lista y su contenido no está pintado)
    const relTag = `(() => { const c = [...document.querySelectorAll('.prop')].filter((d) => d.textContent.includes(${JSON.stringify(noted.root.codeHash)})); const g = c[0]?.querySelector('summary .tag.rel'); return c.length === 1 && g ? JSON.stringify({ id: c[0].querySelector('.pid').textContent.slice(1), state: g.dataset.release, text: g.textContent, title: g.title, help: c[0].querySelector('.relhelp')?.textContent ?? '' }) : ''; })()`;
    await p.until(`!!${relTag}`, 'la propuesta de las reglas publicadas, con su etiqueta, en la lista');
    const tagList = JSON.parse(await p.ev(relTag));
    if (tagList.state !== 'match' || tagList.text !== 'Coincide con la versión publicada ' + noted.version || !tagList.title.includes('wallet publicadora') || tagList.help !== tagList.title) throw new Error('la propuesta hecha con el botón no lleva la etiqueta de que coincide con la versión publicada: ' + JSON.stringify(tagList));
    const others = await p.ev(`[...document.querySelectorAll('.prop')].filter((d) => !d.textContent.includes(${JSON.stringify(noted.root.codeHash)}) && d.querySelector('.tag.rel')).length`);
    if (others) throw new Error('propuestas que no son de reglas llevan la etiqueta de versión publicada: ' + others);
    await p.go(BASE + '/#/network/gov/' + tagList.id); await p.until(`document.querySelectorAll('.prop').length === 1 && !!${relTag}`, 'la etiqueta, en la ficha de la propuesta'); await p.shot('W03b-propuesta-coincide');
    const tagOne = JSON.parse(await p.ev(relTag));
    if (tagOne.state !== 'match' || tagOne.text !== tagList.text) throw new Error('la ficha de la propuesta no lleva la misma etiqueta que la lista: ' + JSON.stringify(tagOne));
    log(`propuesta #${tagList.id} (hecha con el botón, ya aprobada): «${tagList.text}» en la lista y en su ficha · ayuda: ${tagList.help.slice(0, 90)}…`);
    await p.go(BASE + '/#/network/gov'); await p.until(`!!document.querySelector('[data-act=proposeProtocol]')`, 'de vuelta en gobierno');
    await p.ev(`document.querySelector('#software').scrollIntoView()`); await p.shot('W04-software-de-los-nodos');
    log('con los bytes de verdad: propuesta con el botón, aprobada, y las reglas y la web nuevas rigen en los tres nodos · el botón desaparece · bloque «Software de los nodos»: ' + (await p.ev(`document.querySelector('#software').innerText.replace(/\\s+/g, ' ').slice(0, 260)`)));
    await sleep(4000);
  }
  await p.go(BASE + '/' + founder); await p.until(`location.hash.startsWith('#/address/') && document.querySelector('table.moves')`, 'ficha de wallet'); await p.shot('L10-wallet');
  log('wallet fundadora, sus movimientos: ' + (await p.ev(`[...document.querySelectorAll('table.moves tr')].slice(1, 5).map((r) => r.innerText.replace(/\\s+/g, ' ')).join(' ‖ ')`)));

  // 10b · Legal y retirada de contenido (con la wallet fundadora, que tiene stake)
  await p.go(BASE + '/#/legal'); await p.until(`document.querySelectorAll('.legal .doc').length === 10`, 'página legal'); await p.shot('P01-legal');
  log('legal: ' + (await p.ev(`[...document.querySelectorAll('.legal .doc > h2')].map((h) => h.innerText.replace(/\\s+/g, ' ')).join(' · ')`)));
  if (await p.ev(`!!document.querySelector('.legal .tip')`)) throw new Error('la página legal vuelve a resumir cuánto stake tiene la wallet fundadora');
  if (/no soy abogad/i.test(await p.text('.legal'))) throw new Error('la página legal usa una expresión vetada');
  await p.go(BASE + '/#/app/' + club); await p.until(`document.querySelector('[data-act=report]')`, 'ficha del club');
  await p.click('[data-act=report]'); await p.dlgTitle('Pedir que se retire'); await p.shot('P02-pedir-retirada');
  await p.dlg({ category: 'fraud', reason: 'Prueba: esta app suplanta a otra para engañar.' });
  await p.noteHas('aprobada');
  await p.until(`location.hash === '#/network/mod' && document.querySelector('.prop') && document.querySelectorAll('table tr').length >= 2`, 'retirada visible'); await p.shot('P03-retiradas');
  log('retirada: ' + (await p.ev(`document.querySelector('.prop summary').innerText.replace(/\\s+/g, ' ')`)) + ' · ' + (await p.ev(`document.querySelector('.prop .reason').textContent.trim()`)) + ' · ya no se sirve: ' + (await p.ev(`[...document.querySelectorAll('table tr')].slice(1).map((r) => r.innerText.replace(/\\s+/g, ' ')).join(' ‖ ')`)));
  const gone = await fetch(BASE + '/' + club + '/');
  log('la app retirada responde ' + gone.status + ' en el nodo y ' + (await fetch(`http://localhost:${PORT + 1}/${club}/`)).status + ' en otro');
  if (gone.status !== 451) throw new Error('la app retirada se sigue sirviendo');
  // La página de contenido retirado: explica y enlaza a la documentación, sin guiones ni nada de fuera, y sin nada del contenido.
  const goneHtml = await gone.text();
  for (const link of ['/#/network/mod', '/#/docs/10-valores', '/#/docs/10b-libertades-y-limites', '/#/docs/16-datos-personales', '/#/legal']) if (!goneHtml.includes(`href="${BASE}${link}"`)) throw new Error('la página de contenido retirado no enlaza a ' + link);
  if (/<script|<img|<link|<iframe|\son\w+=/i.test(goneHtml) || goneHtml.includes(club) || !/default-src 'none'/.test(gone.headers.get('content-security-policy') ?? '')) throw new Error('la página de contenido retirado lleva guiones, recursos de fuera o datos del contenido, o no declara su política');
  await p.go(BASE + '/' + club + '/'); await sleep(400); await p.shot('P03b-pagina-retirada');
  await p.go(BASE + '/#/apps'); await sleep(900);
  log('directorio tras la retirada: ' + (await p.ev(`[...document.querySelectorAll('.app b, .appcard b')].map((b) => b.innerText).join(', ')`)));
  await p.go(BASE + '/#/app/' + club); await p.until(`document.querySelector('.tip.warn')`, 'aviso de app retirada'); await p.shot('P04-app-retirada');
  await p.go(BASE + '/#/network/mod'); await p.until(`document.querySelector('[data-undo]')`, 'botón de revertir');
  await p.click('[data-undo]'); await p.dlgTitle('Pedir que se vuelva a mostrar'); await p.dlg({ reason: 'Fin de la prueba: era legítima.' }); await p.noteHas('aprobada');
  await p.until(`!document.querySelector('[data-undo]')`, 'retirada revertida');
  if ((await fetch(BASE + '/' + club + '/')).status !== 200) throw new Error('la app no volvió a servirse');
  log('revertida por el mismo procedimiento: la app vuelve a responder 200');

  // 10c · El blog de novedades: una app aparte, enlazada desde el root, donde se propone, se vota y se comenta
  const blogDir = fileURLToPath(new URL('../examples/blog', import.meta.url));
  const blogId = /s[0-9a-f]{24}/.exec(cli('a', 'deploy', blogDir))[0];
  cli('a', 'name', 'rent', 'blog', '--days', '30'); cli('a', 'name', 'point', 'blog', blogId);
  // Firma en la ventana de la wallet con la cuenta indicada.
  const signAs = async (address) => {
    const w = await attach((u) => u.includes('sign=1') && u.startsWith(BASE));
    await w.until(`document.querySelector('#sign')`, 'ventana de firma del blog');
    await w.ev(`(() => { const f = document.querySelector('#sign'); f.address.value = ${JSON.stringify(address)}; if (f.password) f.password.value = ${JSON.stringify(PW)}; f.requestSubmit(f.querySelector('.primary')); })()`);
  };
  await p.go(BASE + '/?blog=1'); await p.until(`document.querySelector('#nav #navnews')`, 'Novedades en el menú principal del root');
  log('el root enlaza el blog desde su menú: ' + (await p.ev(`[...document.querySelectorAll('#nav a')].map((a) => a.innerText).join(', ')`)));
  // Se entra desde el menú de la web: el enlace lleva el idioma y el tema elegidos allí.
  await p.click('#navnews'); await p.until(`location.pathname === '/blog/' && document.querySelector('#tabs a.on') && document.querySelector('.lead')`, 'blog abierto'); await p.shot('R01-blog-vacio');
  log('blog recién publicado: ' + (await p.text('#title')) + ' · ' + (await p.text('.lead')) + ' · ' + (await p.text('#view .empty')) + ' · dirección: ' + (await p.ev(`location.pathname + location.search`)));
  // Misma cabecera y mismo diseño que la web de la red.
  const look = await p.ev(`(() => { const c = getComputedStyle(document.body); return { css: [...document.styleSheets].some((x) => (x.href ?? '').endsWith('/style.css')), menu: [...document.querySelectorAll('#nav a')].map((a) => a.innerText).join(', '), bloque: document.querySelector('#pulse').innerText.trim(), herramientas: ['#find', '#lang', '#theme', '#who'].every((q) => document.querySelector(q)?.childNodes.length), marca: !!document.querySelector('.top .brand .logo') }; })()`);
  log('cabecera del blog: ' + JSON.stringify(look));
  if (!look.css || !look.marca || !look.herramientas) throw new Error('el blog no usa el diseño de la red');
  if (/independ|stake|wallet/i.test(await p.text('#view'))) throw new Error('la portada del blog muestra explicaciones técnicas');
  // Tema e idioma se pueden cambiar aquí, y vuelven a la web al salir.
  const bg0 = await p.ev(`getComputedStyle(document.body).backgroundColor`);
  await p.click('#theme'); await sleep(300);
  log('tema en el blog: ' + bg0 + ' → ' + (await p.ev(`getComputedStyle(document.body).backgroundColor`)) + ' (' + (await p.ev(`document.documentElement.dataset.theme`)) + ')');
  if ((await p.ev(`getComputedStyle(document.body).backgroundColor`)) === bg0) throw new Error('el botón de tema del blog no hace nada');
  await p.click('#lang'); await p.until(`document.querySelectorAll('#langmenu [data-lang]').length === 13`, 'los 13 idiomas en el blog');
  const blogLangs = [];
  for (const code of ['de', 'ja', 'eu']) {
    await p.click('#lang'); await p.ev(`document.querySelector('#langmenu').hidden || document.querySelector('#lang').click()`); await p.click('#lang');
    await p.click(`#langmenu [data-lang=${code}]`); await p.until(`document.documentElement.lang === '${code}' && document.querySelector('#title')`, 'blog en ' + code);
    blogLangs.push(code + ': ' + (await p.text('#title')) + ' — ' + (await p.text('.lead')) + ' — ' + (await p.ev(`[...document.querySelectorAll('#tabs a')].map((a) => a.innerText).join('/')`)));
  }
  log('blog en otros idiomas: ' + blogLangs.join(' ‖ '));
  await p.shot('R01b-blog-eu-oscuro');
  await p.click('#nav a'); await p.until(`location.pathname === '/' && document.documentElement.lang === 'eu' && document.documentElement.dataset.theme === 'dark'`, 'las preferencias vuelven a la web');
  log('al volver a la web: idioma ' + (await p.ev(`document.documentElement.lang`)) + ', tema ' + (await p.ev(`document.documentElement.dataset.theme`)) + ', dirección limpia: ' + (await p.ev(`location.search === ''`)));
  await p.click('#lang'); await p.click('#langmenu [data-lang=es]'); await p.until(`document.querySelector('#nav a').textContent === 'Inicio'`, 'español'); await p.click('#theme'); await sleep(300);
  await p.click('#navnews'); await p.until(`location.pathname === '/blog/' && document.querySelector('#tabs')`, 'blog de nuevo');
  await p.ev(`location.hash = '#/props'`); await p.until(`document.querySelector('#login')`, 'pestaña de propuestas');
  await p.click('#login'); await signAs(founder);
  await p.until(`document.querySelector('#me').innerText.includes('puedes proponer') && document.querySelector('#newpost textarea')`, 'identificada como fundadora');
  log('en el blog: ' + (await p.text('#me')).trim() + ' · chip: ' + (await p.text('#who')).replace(/\s+/g, ' '));
  await p.ev(`(() => { document.querySelector('#newpost input').value = 'La red ya tiene blog'; document.querySelector('#newpost textarea').value = 'Primera entrada.\\n\\n# Para qué sirve\\n\\nPara contar las novedades de la red, <b>sin</b> depender de nadie.'; document.querySelector('#newpost button').click(); })()`);
  await signAs(founder);
  await p.until(`document.querySelector('.prop .tag.ok')`, 'entrada aprobada'); await p.shot('R02-blog-propuestas');
  log('propuesta de entrada: ' + (await p.ev(`document.querySelector('.prop summary').innerText.replace(/\\s+/g, ' ')`)) + ' · ' + (await p.ev(`[...document.querySelectorAll('.prop .tally span')].map((x) => x.textContent.trim()).filter(Boolean).join(' · ')`)));
  await p.ev(`location.hash = '#/'`); await p.until(`document.querySelector('#posts article.post .excerpt')`, 'entrada publicada'); await p.shot('R03-blog-portada');
  log('portada del blog: ' + (await p.ev(`[...document.querySelectorAll('#posts article.post')].map((a) => a.querySelector('h2').innerText + ' — «' + a.querySelector('.excerpt').innerText.slice(0, 70) + '…» [' + a.querySelector('.btn').innerText.trim() + ']').join(' ‖ ')`)));
  if (/<b>|# Para qué/.test(await p.text('#posts'))) { /* el extracto es texto: las marcas se muestran tal cual, nunca se ejecutan */ }
  await p.click('#posts .post-title a'); await p.until(`document.querySelector('article .body') && document.querySelector('#view textarea')`, 'entrada abierta'); await p.shot('R03-blog-entrada');
  log('entrada publicada: ' + (await p.text('article h1')) + ' · subtítulo: ' + (await p.text('article h3')) + ' · HTML ejecutado: ' + (await p.ev(`!!document.querySelector('article .body b')`)) + ' · botón: ' + (await p.text('#comment')));
  if (await p.ev(`!!document.querySelector('article .body b')`)) throw new Error('el blog ejecuta HTML escrito por terceros');
  // El registro de la noticia: quién la propuso, quién votó, y dónde está cada cosa en el libro.
  await p.until(`document.querySelector('#record .kv')`, 'registro de la noticia');
  log('registro de la noticia: ' + (await p.ev(`[...document.querySelectorAll('#record .kv dt')].map((dt) => dt.innerText + ' → ' + dt.nextElementSibling.innerText.replace(/\\s+/g, ' ').slice(0, 95)).join(' ‖ ')`)));
  const recLinks = await p.ev(`[...document.querySelectorAll('#record a')].map((a) => a.getAttribute('href').replace(/^[^#]*/, '').replace(/[0-9a-f]{20,}/, '…'))`);
  log('enlaces del registro: ' + [...new Set(recLinks)].join(' · '));
  if (/https?:\/\//.test(await p.text('#record'))) throw new Error('el registro muestra direcciones en bruto en vez de enlaces');
  for (const need of ['#/address/', '#/tx/', '#/store/']) if (!recLinks.some((h) => h.startsWith(need))) throw new Error('al registro de la noticia le falta un enlace a ' + need);
  const authorBefore = (await api('account/' + founder)).balance;
  await p.ev(`(() => { document.querySelector('#view textarea').value = 'Enhorabuena por el blog.'; document.querySelector('#comment').click(); })()`);
  await signAs(principal.address);
  await p.until(`document.querySelectorAll('.comment').length === 1`, 'comentario publicado'); await p.shot('R04-blog-comentario');
  log('operaciones en el registro tras comentar: ' + (await p.ev(`[...document.querySelectorAll('#record .kv dt')].at(-1).nextElementSibling.innerText.replace(/\\s+/g, ' ')`)));
  log('comentario: ' + (await p.text('.comment')).replace(/\s+/g, ' ') + ' · quien escribió la entrada recibió ' + (((await api('account/' + founder)).balance - authorBefore) / 1e6).toFixed(6));
  await p.ev(`location.hash = '#/config'`); await p.until(`document.querySelectorAll('#cfg input').length === 6`, 'configuración del blog'); await p.shot('R05-blog-config');
  log('configuración del blog: ' + (await p.ev(`[...document.querySelectorAll('#cfg .cfgrow')].map((r) => r.firstChild.innerText + ' = ' + r.querySelector('input').value).join(' ‖ ')`)));
  for (const view of ['#/', '#/props', '#/config', '#/post/1']) { await p.ev(`location.hash = '${view}'`); await sleep(500); if (await p.ev(`document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('.card')].some((e) => e.scrollWidth > e.clientWidth + 1)`)) throw new Error('el blog desborda en ' + view); }
  if (await p.ev(`document.documentElement.scrollWidth > innerWidth + 1`)) throw new Error('el blog desborda');
  await p.go(BASE + '/#/'); await p.until(`document.querySelector('a.newsline')`, 'última noticia en la portada'); await p.shot('R06-portada-con-noticia');
  await p.go(BASE + '/#/apps'); await p.until(`document.querySelector('a.app.solo')`, 'tus apps');
  const pad = await p.ev(`(() => { const c = document.querySelector('a.app.solo'); const r = c.getBoundingClientRect(), i = c.querySelector('.av, .appicon, span').getBoundingClientRect(); return Math.round(i.left - r.left); })()`);
  log('tarjeta de «tus apps»: ' + pad + ' px de margen interior');
  if (pad < 10) throw new Error('la tarjeta de tus apps no tiene relleno');
  await p.go(BASE + '/#/');
  log('portada del root, última noticia: ' + (await p.text('a.newsline')).replace(/\s+/g, ' ') + ' → ' + (await p.ev(`document.querySelector('a.newsline').getAttribute('href')`)));

  // 10d · Pie reducido, documentación en el pie y en la cabecera, explorador de la API y declaración del operador en la página legal
  await p.go(BASE + '/#/'); await p.until(`document.querySelector('#foot a') && document.querySelector('#nav a[data-nav=docs]')`, 'pie y documentación');
  log('pie: ' + (await p.ev(`[...document.querySelectorAll('#foot a')].map((a) => a.innerText).join(' · ')`)) + ' · documentación en la cabecera: ' + (await p.ev(`document.querySelector('#nav a[data-nav=docs]').getAttribute('href')`)));
  if ((await p.ev(`document.querySelectorAll('#foot a').length`)) !== 4 || (await p.ev(`[...document.querySelectorAll('#foot a')].slice(0, 2).map((a) => a.getAttribute('href')).join()`)) !== '#/legal,#/docs') throw new Error('el pie no empieza por Legal o tiene enlaces de más');
  await p.click('#foot a[href="#/docs"]'); await p.until(`location.hash === '#/docs' && document.querySelector('.dochome')`, 'documentación desde el pie');
  await p.go(BASE + '/#/api'); await p.until(`document.querySelectorAll('#endpoints .ep').length >= 16 && document.querySelector('.crumbs a')?.getAttribute('href') === '#/docs' && !document.querySelector('#view .tabs')`, 'explorador de la API, con vuelta a la documentación'); await p.shot('S01-api');
  await p.ev(`(() => { const ep = [...document.querySelectorAll('#endpoints .ep')].find((e) => e.dataset.path === 'account/{wallet}'); ep.open = true; ep.querySelector('[data-act=tryApi]').click(); })()`);
  await p.until(`[...document.querySelectorAll('.epout')].some((o) => !o.hidden && o.textContent.includes('"balance"'))`, 'respuesta de la API'); await p.shot('S02-api-respuesta');
  log('API: ' + (await p.ev(`document.querySelectorAll('#endpoints .ep').length`)) + ' peticiones · al probar account: ' + (await p.ev(`[...document.querySelectorAll('.epout')].find((o) => !o.hidden).textContent.split('\\n')[0]`)) + ' · ' + (await p.ev(`[...document.querySelectorAll('.epurl')].find((o) => o.textContent).textContent.replace(/w[0-9a-f]{60,}/, 'w…')`)));
  // El operador del nodo publica su declaración (con la wallet del nodo, desde la terminal) y aparece lo primero en Legal.
  cli('a', 'transfer', JSON.parse(fs.readFileSync(`${dirOf('a')}/node.json`)).address, '1');
  cli('a', 'statement', `${REPO}/docs/legal/declaracion-operador-es.txt`);
  await p.go(BASE + '/#/legal'); await p.until(`document.querySelector('#legal-op .stmt p')`, 'declaración del operador en Legal'); await p.shot('S03-legal-operador');
  log('declaración del operador: ' + (await p.ev(`document.querySelector('#legal-op .row').innerText.replace(/\\s+/g, ' ')`)) + ' · ' + (await p.ev(`document.querySelectorAll('#legal-op .stmt p').length`)) + ' párrafos · empieza: ' + (await p.ev(`document.querySelector('#legal-op .stmt p:nth-child(2)').innerText.slice(0, 90)`)) + ' · va antes del apartado 1: ' + (await p.ev(`!!(document.querySelector('#legal-op').compareDocumentPosition(document.querySelector('#legal-what')) & 4)`)));
  if (await p.ev(`document.documentElement.scrollWidth > innerWidth + 1`)) throw new Error('la página legal desborda con la declaración');
  log('apartado sobre el RGPD: ' + (await p.ev(`[...document.querySelectorAll('#legal-data h3')].map((h) => h.innerText).join(' · ')`)) + ' · ' + (await p.ev(`document.querySelectorAll('#legal-data p').length`)) + ' párrafos · cita: ' + (await p.ev(`document.querySelector('#legal-data .cite').innerText.match(/C-\\d+\\/\\d+( P)?/g).join(', ')`)));
  if ((await p.ev(`document.querySelectorAll('#legal-data h3').length`)) !== 7) throw new Error('al apartado sobre el RGPD le faltan partes');
  if (/legal\.gdpr\./.test(await p.text('#legal-data'))) throw new Error('el apartado sobre el RGPD muestra claves sin texto');

  // 10f · Pedir tokens: con el ajuste a 0 el botón no existe; se dota el fondo y se vota el ajuste desde la web; quien
  // llega de nuevas crea su wallet y recibe su entrega sin saldo ni comisión; el registro queda a la vista.
  {
    const SYM = (await api('status')).token.symbol; // la prueba ya ha cambiado el token por votación
    await useWallet(founder, 'Fundadora');
    await p.go(BASE + '/#/'); await p.until(`document.querySelector('.go h1') && document.querySelector('.balance')`, 'inicio, antes de activar las entregas');
    if ((await api('status')).handout.amount !== 0) throw new Error('la red de la prueba debería nacer con las entregas desactivadas');
    if (await p.ev(`!!document.querySelector('#handout') || !!document.querySelector('[data-act=handoutClaim]')`)) throw new Error('con el ajuste a 0 aparece el botón de pedir tokens');
    // El registro del fondo está siempre a la vista; desde ahí se dota, con revisión como en un envío.
    await p.go(BASE + '/#/ledger/supply'); await p.until(`document.querySelector('#handout-record') && document.querySelector('[data-act=handoutFund]')`, 'registro del fondo de entregas');
    const rateOff = await p.text('#handout-rate');
    if (!/no entrega nada/.test(rateOff)) throw new Error('con el ajuste a 0 el registro no dice que no se entrega nada: ' + rateOff);
    await p.click('[data-act=handoutFund]'); await p.dlgTitle('Dotar el fondo de entregas'); await p.dlg({ amount: 'mucho' });
    await p.until(`document.querySelector('#dialog .err:not([hidden])')`, 'importe de dotación inválido');
    await p.dlg({ amount: '10' }); await p.dlgTitle('Revisa la dotación'); await p.shot('H01-dotar');
    const review = (await p.text('#dialog .review')).replace(/\s+/g, ' ');
    await p.dlg(); await p.noteHas('Has dotado');
    await eventually(async () => (await api('status')).handout.pool === 10e6, 'fondo dotado, visto desde otro nodo');
    log('con el ajuste a 0 no hay botón de pedir tokens · registro: ' + rateOff + ' · dotar el fondo con revisión: ' + review);
    // Los dos ajustes están en la página de ajustes, con nombre y ayuda, y se votan como los demás.
    await p.go(BASE + '/#/network/costs'); await p.until(`document.querySelector('[name=handoutAmount]') && !document.querySelector('[name=handoutAmount]').disabled`, 'ajustes de pedir tokens');
    const protoLabels = await p.ev(`['protocolHours', 'protocolUrgentHours', 'storagePerKb'].map((k) => document.querySelector('[name=' + k + ']').closest('label').innerText.replace(/\\s+/g, ' ') + ' [' + document.querySelector('[name=' + k + ']').value + ', ' + document.querySelector('[name=' + k + ']').min + '–' + document.querySelector('[name=' + k + ']').max + ']').join(' | ')`);
    if (!/Plazo de una versión de protocolo .*Con 0 rige desde el bloque siguiente.*\[24, 0–720\]/.test(protoLabels) || !/Plazo de una versión de protocolo urgente .*80 %.*\[1, 0–720\]/.test(protoLabels) || !/Guardar en el libro, por KB/.test(protoLabels) || /Publicar, por KB/.test(protoLabels)) throw new Error('los ajustes de plazo de protocolo (o el nombre del precio por KB) no están como deben: ' + protoLabels);
    log('ajustes · ' + protoLabels.slice(0, 420));
    const labels = await p.ev(`['handoutAmount', 'handoutHours'].map((k) => document.querySelector('[name=' + k + ']').closest('label').innerText.replace(/\\s+/g, ' ')).join(' | ')`);
    if (!/Entrega al pedir tokens/.test(labels) || !/Horas entre entregas/.test(labels) || /param\.|group\./.test(labels + await p.text('#view'))) throw new Error('los ajustes de pedir tokens no tienen nombre y ayuda: ' + labels);
    await p.ev(`(() => { const f = document.querySelector('form[data-form=params]'); f.handoutAmount.value = '3'; f.handoutHours.value = '1'; f.requestSubmit(f.querySelector('.primary')); })()`);
    await p.noteHas('aprobada');
    await eventually(async () => { const h = (await api('status')).handout; return h.amount === 3e6 && h.hours === 1; }, 'ajustes de entregas votados');
    log('ajustes votables: ' + labels.slice(0, 160) + '…');
    // Una persona nueva (navegador sin nada): crea su primera wallet y la bienvenida le ofrece pedir tokens.
    const saved = await p.ev(`JSON.stringify([Object.entries(localStorage), Object.entries(sessionStorage)])`);
    await p.ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wc.lang', 'es')`); await p.go(BASE + '/'); await p.until(`document.querySelector('.welcome')`, 'bienvenida de quien llega de nuevas');
    if (await p.ev(`!!document.querySelector('[data-act=handoutClaim]')`)) throw new Error('sin wallet no hay a quién entregar: el botón no debería estar');
    await p.click('[data-act=create]'); await p.dlgTitle('Tu frase de recuperación');
    const w2 = await p.ev(`[...document.querySelectorAll('#dialog .words li')].map((l) => l.textContent)`);
    await p.dlg({ ok: true }); await p.dlgTitle('Comprobemos');
    const asked2 = await p.ev(`[...document.querySelectorAll('#dialog .field > span')].map((s) => Number(s.textContent.match(/\\d+/)[0]))`);
    await p.dlg({ a: w2[asked2[0] - 1], b: w2[asked2[1] - 1] });
    await p.dlgTitle('Crea tu contraseña'); await p.dlg({ a: PW, b: PW });
    await p.dlgTitle('Tu wallet está lista'); await p.until(`document.querySelector('#dialog #handout-offer')`, 'oferta de pedir tokens en la bienvenida'); await p.shot('H02-bienvenida');
    const offer = (await p.text('#dialog #handout-offer')).replace(/\s+/g, ' ');
    const okText = await p.text('#dialog [data-ok]');
    if (okText !== 'Pedir tokens' || !/gratis/.test(offer) || !offer.includes('3 ' + SYM) || /faucet|airdrop|grifo|regal/i.test(offer)) throw new Error('la bienvenida no ofrece pedir tokens como debe: ' + okText + ' · ' + offer);
    const fresh = await p.ev(`JSON.parse(localStorage['wc.wallets'])[0].address`);
    const acc0 = await api('account/' + fresh);
    if (acc0.balance !== 0 || acc0.nonce !== 0) throw new Error('la wallet recién creada debería estar vacía');
    await p.dlg(); await p.noteHas('Has recibido');
    await eventually(async () => (await api('account/' + fresh)).balance === 3e6, 'entrega vista desde otro nodo');
    const got = (await api('activity?address=' + fresh)).items[0];
    if (got.tx.method !== 'handout_claim' || !got.receipt.ok || got.receipt.fee !== 0 || (await api('account/' + fresh)).nonce !== 1) throw new Error('la entrega no es una petición gratuita: ' + JSON.stringify(got.receipt));
    await p.until(`document.querySelector('#handout')?.dataset.state === 'wait' && document.querySelector('#handout [data-act=handoutClaim]').disabled && document.querySelector('.balance .big').innerText.includes('3')`, 'saldo recibido y botón en espera'); await p.shot('H03-recibido');
    log('persona nueva: «' + okText + '» en la bienvenida (' + offer.slice(0, 90) + '…) → saldo ' + (await p.text('.balance .big')).replace(/\s+/g, ' ') + ', comisión 0 · después: ' + (await p.text('#handout-why')));
    // El registro: saldo del fondo, total entregado, número de entregas y la última; y cada movimiento, con su nombre.
    await p.go(BASE + '/#/ledger/supply'); await p.until(`document.querySelector('#handout-record .tile')`, 'registro tras la entrega'); await p.shot('H04-registro');
    const record = (await p.text('#handout-record')).replace(/\s+/g, ' ');
    if (!record.includes(`7 ${SYM} En el fondo`) || !record.includes(`3 ${SYM} Entregado en total`) || !/1 Entregas/.test(record) || /Ninguna todavía/.test(record)) throw new Error('el registro del fondo no cuadra: ' + record);
    await p.go(BASE + '/#/ledger/moves/handout'); await p.until(`document.querySelectorAll('table.moves tr').length === 3`, 'movimientos del fondo');
    const moved = (await p.text('table.moves')).replace(/\s+/g, ' ');
    if (!/Entrega a quien pidió tokens/.test(moved) || !/Dotación del fondo de entregas/.test(moved) || /why\./.test(moved)) throw new Error('los movimientos del fondo no están identificados: ' + moved);
    await p.go(BASE + '/#/tx/' + got.hash); await p.until(`document.querySelector('.sentence')`, 'ficha de la entrega');
    log('registro: ' + record + ' · ' + (await p.text('.sentence')).replace(/\s+/g, ' ') + ' · rótulo de la tasa: ' + (await api('status')).handout.hours + ' h');
    // De vuelta al navegador de antes: sus wallets ven el botón en espera; y al bajar el ajuste a 0, desaparece.
    await p.ev(`(() => { const [l, s] = ${saved}; localStorage.clear(); sessionStorage.clear(); for (const [k, v] of l) localStorage.setItem(k, v); for (const [k, v] of s) sessionStorage.setItem(k, v); })()`);
    await p.go(BASE + '/'); await p.until(`document.querySelector('#handout')?.dataset.state === 'wait' && document.querySelector('#handout [data-act=handoutClaim]').disabled`, 'botón en espera para otra wallet');
    await useWallet(founder, 'Fundadora');
    await p.go(BASE + '/#/network/costs'); await p.until(`document.querySelector('[name=handoutAmount]') && !document.querySelector('[name=handoutAmount]').disabled`, 'ajustes, para desactivar');
    await p.ev(`(() => { const f = document.querySelector('form[data-form=params]'); f.handoutAmount.value = '0'; f.requestSubmit(f.querySelector('.primary')); })()`);
    await p.noteHas('aprobada');
    await p.go(BASE + '/#/'); await p.until(`document.querySelector('.go h1') && document.querySelector('.balance') && !document.querySelector('#handout')`, 'sin botón al bajar a 0');
    log('antes de que pase el intervalo el botón está en espera, diciendo desde cuándo; con el ajuste otra vez a 0, el botón desaparece');
  }

  // 10e · Ledger: el asistente «Usar un Ledger» y la firma en el aparato, con un aparato simulado (test/ledger-web.js)
  await ledgerTests({ p, attach, BASE, PW, log, api, cli, eventually, useWallet, principal });

  // 11 · Idioma y tema
  await p.go(BASE + '/#/'); await p.until(`document.querySelector('.go h1')`, 'inicio');
  await p.click('#lang'); await p.until(`document.querySelectorAll('#langmenu [data-lang]').length >= 2`, 'lista de idiomas'); await p.shot('L11a-idiomas');
  const langs = await p.ev(`[...document.querySelectorAll('#langmenu [data-lang]')].map((b) => b.dataset.lang)`);
  await p.click('#langmenu [data-lang=en]'); await p.until(`document.querySelector('#nav a').textContent === 'Home'`, 'inglés'); await p.shot('L11-english');
  log('en inglés: ' + (await p.text('.go h1')) + ' · menú: ' + (await p.ev(`[...document.querySelectorAll('#nav a')].map((a) => a.textContent).join(', ')`)) + ' · wallet: ' + (await p.text('.balance')).split('\n').filter(Boolean).slice(0, 2).join(' / '));
  // Cada idioma: se carga, cambia el menú, no deja claves sin traducir a la vista y no desborda la cabecera.
  const seen = [];
  for (const code of langs.filter((c) => c !== 'en' && c !== 'es')) {
    await p.click('#lang'); await p.click(`#langmenu [data-lang=${code}]`);
    const home = (await import(`../root/i18n/${code}.js`)).default['nav.home'];
    await p.until(`document.documentElement.lang === '${code}' && document.querySelector('#nav a').textContent === ${JSON.stringify(home)} && document.querySelector('.go h1')`, 'idioma ' + code);
    const wide = await p.ev(`document.documentElement.scrollWidth > innerWidth + 1`);
    if (wide) throw new Error('la portada desborda en ' + code);
    seen.push(code + ': ' + (await p.text('#nav')).replace(/\s+/g, ' ').trim());
    if (['zh', 'ru', 'eu'].includes(code)) { await p.go(BASE + '/#/legal'); await p.until(`document.querySelectorAll('.legal .doc').length === 10`, 'legal en ' + code); await p.shot('L11-legal-' + code); await p.go(BASE + '/#/'); await p.until(`document.querySelector('.go h1')`, 'inicio'); }
  }
  log(`${langs.length} idiomas en la lista · ` + seen.join(' ‖ '));
  await p.click('#lang'); await p.click('#langmenu [data-lang=es]'); await p.until(`document.querySelector('#nav a').textContent === 'Inicio'`, 'español');
  const bgBefore = await p.ev(`getComputedStyle(document.body).backgroundColor`);
  await p.click('#theme'); await sleep(500); await p.shot('L12-oscuro');
  log(`tema: ${bgBefore} → ${await p.ev(`getComputedStyle(document.body).backgroundColor`)} (data-theme=${await p.ev(`document.documentElement.dataset.theme`)}); se recuerda: ${await p.ev(`localStorage['wc.theme']`)}`);
  // Desbordes: ningún número se sale de su caja en las pantallas con cifras grandes.
  const overflow = [];
  for (const route of ['#/', '#/wallets', '#/ledger/supply', '#/network', '#/network/mod', '#/find', '#/legal', '#/ledger', '#/address/' + founder]) {
    await p.go(BASE + '/' + route); await sleep(700);
    const bad = await p.ev(`[...document.querySelectorAll('.tile, .card, .who, .eq, .big')].filter((e) => e.scrollWidth > e.clientWidth + 1 && !e.classList.contains('flush')).map((e) => e.className + ': ' + e.innerText.slice(0, 30).replace(/\\s+/g, ' '))`);
    if (bad.length) overflow.push(route + ' → ' + bad.join(' | '));
  }
  const cards = [];
  for (const width of [1240, 1000, 820, 700]) {
    await p.send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
    await p.go(BASE + '/#/wallets'); await sleep(600);
    const bad = await p.ev(`[...document.querySelectorAll('.wallet')].filter((c) => { const r = c.getBoundingClientRect(); return [...c.querySelectorAll('button, a, .big, code')].some((b) => { const x = b.getBoundingClientRect(); return x.right > r.right + 1 || x.bottom > r.bottom + 1; }); }).length`);
    cards.push(`${width}px: ${bad}`);
    if (width === 1000) await p.shot('M08-wallets');
  }
  await p.send('Emulation.clearDeviceMetricsOverride');
  log('tarjetas de wallet con algo fuera de su recuadro, por ancho de ventana → ' + cards.join(' · '));
  log('números que se salen de su caja (escritorio): ' + (overflow.length ? overflow.join(' ‖ ') : 'ninguno'));

  // En el buscador, un dominio abre su propia ficha (no la de la wallet que lo alquila).
  await p.go(BASE + '/#/find'); await p.until(`!!document.querySelector('.res')`, 'buscador');
  const domHref = await p.ev(`document.querySelector('.res[data-kind=domain] .main')?.getAttribute('href') ?? ''`);
  if (domHref) {
    if (!domHref.startsWith('#/domain/')) throw new Error('un dominio del buscador no lleva a su ficha: ' + domHref);
    await p.ev(`location.hash = ${JSON.stringify(domHref)}`); await p.until(`!!document.querySelector('dl.kv') && document.querySelector('h1').innerText.includes('.')`, 'ficha del dominio'); await p.shot('T03-dominio');
    log('ficha de dominio: ' + (await p.ev(`document.querySelector('h1').innerText + ' → ' + document.querySelector('dl.kv').innerText.replace(/\\s+/g, ' ').slice(0, 200)`)));
  } else log('ficha de dominio: no hay dominios en esta prueba');

  // Parada de emergencia, desde la web. Va casi al final: a partir de aquí la red no admite operaciones.
  if (!(await p.ev(`document.querySelector('#who').innerText.includes('Fundadora')`))) {
    await p.go(BASE + '/#/wallets'); await p.until(`document.querySelector('[data-act=use]')`, 'wallets');
    const f = await p.ev(`JSON.parse(localStorage['wc.wallets']).find((w) => w.label === 'Fundadora').address`);
    await p.click(`[data-wallet="${f}"] [data-act=use]`); await p.dlgTitle('Contraseña maestra'); await p.dlg({ a: PW });
    await p.until(`document.querySelector('#who').innerText.includes('Fundadora')`, 'fundadora activa');
  }
  await p.go(BASE + '/#/network/gov'); await p.until(`!!document.querySelector('#halt.off [data-act=proposeHalt]:not([disabled])')`, 'parada disponible'); await p.shot('S01-parada-disponible');
  await p.click('[data-act=proposeHalt]'); await p.dlgTitle('Proponer una parada de emergencia');
  await p.dlg({ reason: 'demasiado corto' }); await p.until(`document.querySelector('#dialog').innerText.includes('entre 80 y 1.200')`, 'una parada exige un motivo desarrollado');
  await p.shot('S02-parada-motivo');
  await p.dlg({ reason: 'Una app publicada en la red está difundiendo material gravemente lesivo. Se propone detener la actividad mientras se vota su retirada.' });
  await p.noteHas('aprobada');
  await p.until(`!document.querySelector('#haltbar').hidden && !!document.querySelector('#halt.on')`, 'la web avisa de la parada'); await p.shot('S03-parada-en-curso');
  log('parada de emergencia: «' + (await p.text('#haltbar')).replace(/\s+/g, ' ').trim() + '» · ' + (await p.ev(`document.querySelector('#halt b').innerText`)) + ' · se puede prorrogar: ' + (await p.ev(`!!document.querySelector('[data-act=proposeHaltExtend]')`)));
  // Borrado (no depende de la parada; aquí se vota mientras dura): un dato guardado por una app desaparece de la red.
  const doomed = (await api('store/' + storeId)).items[0].key;
  await p.click('[data-act=proposeErase]'); await p.dlgTitle('Proponer el borrado de un contenido'); await p.shot('S03b-borrado');
  await p.dlg({ kind: 'record', id: storeId, key: doomed, reason: 'El dato contiene información personal de un tercero publicada sin su consentimiento, y debe eliminarse de todos los nodos.' });
  await p.noteHas('aprobada');
  const left = (await api('store/' + storeId)).items.map((x) => x.key);
  if (left.includes(doomed)) throw new Error('el dato sigue en la red tras el borrado');
  await p.until(`[...document.querySelectorAll('.prop .ptitle b')].some((b) => b.innerText.includes('Borrar contenido'))`, 'la orden de borrado queda en el libro');
  log(`borrado desde la web: el dato «${doomed}» ya no existe en la red · queda constancia: ` + (await p.ev(`[...document.querySelectorAll('.prop .ptitle b')].find((b) => b.innerText.includes('Borrar contenido')).innerText`)));
  const halted = await api('status');
  if (!(halted.halt?.until > Date.now())) throw new Error('el otro nodo no ve la parada');
  await p.go(BASE + '/#/legal'); await p.until(`!!document.querySelector('#legal-levels')`, 'niveles de actuación en la página legal');
  await p.ev(`document.querySelector('#legal-levels').scrollIntoView()`); await p.shot('S04-legal-niveles');
  log('legal · niveles de actuación: ' + (await p.ev(`[...document.querySelectorAll('#legal-takedown h4')].map((h) => h.innerText).join(' ‖ ')`)));

  // 10 · Móvil
  await p.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  const small = [];
  for (const route of ['#/', '#/wallets', '#/apps', '#/find', '#/docs', '#/docs/20-desarrolladores', '#/api', '#/ledger', '#/ledger/supply', '#/network', '#/network/gov', '#/store/' + storeId]) {
    await p.go(BASE + '/' + route); await sleep(700);
    if (!(await p.ev(`document.documentElement.scrollWidth <= innerWidth`))) small.push(route);
    const bad = await p.ev(`[...document.querySelectorAll('.tile, .who, .eq, .big, .wallet, .record, .drop')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.className)`);
    if (bad.length) small.push(route + ' → ' + bad.join(','));
  }
  // El asistente del Ledger cabe en un móvil (aunque allí se detiene: un móvil no tiene WebHID).
  await p.go(BASE + '/#/wallets'); await p.until(`document.querySelector('[data-act=ledgerSetup]')`, 'wallets en móvil');
  await p.click('[data-act=ledgerSetup]'); await p.until(`document.querySelector('#dialog form.wizard')`, 'asistente en móvil'); await p.shot('H20-asistente-movil');
  if (await p.ev(`(() => { const d = document.querySelector('#dialog'); return d.scrollWidth > d.clientWidth + 1 || d.getBoundingClientRect().right > innerWidth; })()`)) small.push('asistente del Ledger');
  await p.click('#dialog [data-cancel]');
  log('móvil, páginas o cajas desbordadas: ' + (small.length ? small.join(' ‖ ') : 'ninguna'));
  await p.go(BASE + '/#/wallets'); await p.until(`document.querySelector('.wallet')`, 'móvil'); await p.shot('L13-movil');
  log('móvil sin desbordar: ' + await p.ev(`document.documentElement.scrollWidth <= innerWidth`));
} catch (e) { console.log('✗ ' + e.message); process.exitCode = 1; }
// El intento de salir a internet es parte de la prueba, y abrir la página de un contenido retirado da, a propósito, un 451.
const real = [...new Set(errors)].filter((e) => !e.includes('example.com') && !/status of 451 /.test(e));
console.log(real.length ? 'ERRORES DE CONSOLA:\n' + real.join('\n') : 'sin errores de consola');
if (real.length) process.exitCode = 1;
console.log(process.exitCode ? '\nHAY FALLOS' : '\nTODO CORRECTO');
chrome.kill();
for (const p of procs) p.kill();
await sleep(300);
fs.rmSync(S, { recursive: true, force: true });

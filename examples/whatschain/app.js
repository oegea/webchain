// WhatsChain · la página. Aquí se cifra y se descifra todo: la red solo ve y guarda datos cifrados.
//
// Reglas que este fichero cumple siempre:
//  1. La clave de un perfil nace en este navegador y solo sale de él cifrada con la contraseña del perfil.
//     Abierta, vive en la memoria de esta pestaña y en ningún otro sitio: al recargar hay que volver a entrar.
//  2. Un mensaje se cifra aquí, para la clave del otro perfil, antes de pedir la firma. La wallet firma datos cifrados.
//  3. Nada que haya escrito otra persona entra como HTML: todo va por textContent (función h).
//  4. Una foto de perfil no se muestra tal cual: se comprueba su cabecera, se le fija un tipo de una lista corta
//     y el navegador tiene que conseguir abrirla como imagen. Y la que se sube la vuelve a dibujar el navegador.
import * as wc from '/_/client.js';

// ── Textos ──────────────────────────────────────────────────────────────────
const ES = {
  'gate.title': 'Mensajes que solo lee quien los recibe', 'gate.lead': 'WhatsChain se aloja en la red webchain: no tiene servidor propio ni cuentas. Cada mensaje se cifra en tu navegador para la clave del otro perfil y se guarda, cifrado, en el libro público de la red.',
  'gate.enter': 'Entrar con mi wallet', 'gate.create': 'Crear un perfil', 'gate.import': 'Importar una copia', 'gate.need': 'Hace falta una wallet de webchain: es la que firma y paga cada mensaje. La contraseña del perfil es aparte: abre tus mensajes.',
  'gate.net': 'Abrir la web de la red', 'gate.doc': 'Qué es público y qué no',
  'pick.title': 'Elige un perfil', 'pick.none': 'Esta wallet no tiene ningún perfil todavía.', 'pick.pw': 'Contraseña del perfil', 'pick.open': 'Entrar', 'pick.bad': 'Esa no es la contraseña de este perfil.', 'pick.opening': 'Abriendo…',
  'new.title': 'Crear un perfil', 'new.lead': 'Se genera una clave nueva, solo para tus mensajes. No sale de ninguna wallet.', 'f.nick': 'Nombre', 'f.about': 'Info', 'f.about.ph': 'Disponible', 'f.photo': 'Foto', 'f.photo.pick': 'Elegir foto', 'f.photo.none': 'Quitar foto',
  'f.pw': 'Contraseña del perfil', 'f.pw2': 'Repítela', 'f.pw.hint': 'Mínimo 12 caracteres. Protege tu clave, que se guarda cifrada en el libro público: una contraseña floja se puede adivinar probando. Si la olvidas, nadie puede recuperar tus mensajes.',
  'f.who': 'Quién puede escribirte', 'f.open': 'Cualquiera', 'f.closed': 'Solo mi lista', 'f.price': 'Precio por mensaje para quien no esté en tu lista (opcional)', 'f.price.hint': 'En {sym}, con decimales. 0 = gratis. Se acumula en la app y lo cobras cuando quieras.',
  'new.ok': 'Crear y firmar', 'new.saved': 'Perfil creado. Se ha descargado una copia: guárdala.', 'err.pw_short': 'La contraseña necesita al menos 12 caracteres.', 'err.pw_diff': 'Las dos contraseñas no coinciden.', 'err.no_nick': 'Ponte un nombre.', 'err.bad_price_in': 'Ese precio no es un número válido.',
  'imp.title': 'Importar una copia', 'imp.lead': 'Crea en la red un perfil con la clave que hay en la copia. Lo firma la wallet que será su dueña.', 'imp.file': 'Fichero de copia', 'imp.pw': 'Contraseña de ese perfil', 'imp.ok': 'Importar y firmar', 'imp.bad': 'El fichero no es una copia de perfil de WhatsChain.',
  'nav.chats': 'Chats', 'nav.me': 'Mi perfil', 'nav.out': 'Salir', 'list.search': 'Buscar', 'list.new': 'Nuevo chat', 'list.empty': 'Aún no tienes conversaciones.', 'list.empty.sub': 'Pulsa «Nuevo chat» y pega la dirección de una wallet.', 'chip.all': 'Todos', 'chip.mine': 'Mi lista', 'chip.new': 'Nuevos',
  'main.empty': 'WhatsChain', 'main.empty.sub': 'Elige una conversación o empieza una nueva.', 'main.lock': 'Cifrado en tu navegador. Lo que guarda la red no se puede leer sin la clave de uno de los dos perfiles.',
  'chat.type': 'Escribe un mensaje', 'chat.send': 'Enviar', 'chat.cost': 'Enviar cuesta unos {fee}.', 'chat.price': 'Este perfil cobra {price} por mensaje a quien no está en su lista.', 'chat.closed': 'Este perfil solo acepta mensajes de su lista.', 'chat.first': 'Aún no hay mensajes. El primero lo escribes tú.',
  'chat.gone': 'Este perfil está cerrado.', 'chat.older': 'Ver mensajes anteriores', 'msg.hidden': 'Mensaje retirado de la red', 'msg.unreadable': 'No se puede leer (se cifró para otra clave)', 'msg.op': 'Ver la operación en el libro', 'chat.sending': 'Esperando la firma…', 'chat.long': 'El mensaje es demasiado largo.',
  'first.title': 'Antes de tu primer mensaje', 'first.1': 'Solo puede leerlo el perfil al que escribes (y tú): se cifra en tu navegador exclusivamente para su clave.', 'first.2': 'El dato cifrado se guarda en el libro público de la red, y el libro es en general inmutable: no se puede borrar un mensaje enviado.',
  'first.3': 'Queda a la vista quién escribe a quién, cuándo y cuánto ocupa. El contenido, no.', 'first.4': 'Si algún día alguien consigue la contraseña de uno de los dos perfiles, podrá leer la conversación.', 'first.ok': 'Entendido, enviar',
  'info.title': 'Datos del perfil', 'info.id': 'Perfil n.º {n}', 'info.owner': 'Wallet dueña', 'info.policy.open': 'Acepta mensajes de cualquiera', 'info.policy.price': 'Acepta mensajes de cualquiera; cobra {price} a quien no está en su lista', 'info.policy.closed': 'Solo acepta mensajes de su lista',
  'info.allow': 'Añadir a mi lista', 'info.unallow': 'Quitar de mi lista', 'info.allowed': 'Está en tu lista: puede escribirte siempre, sin pagar.', 'info.notallowed': 'No está en tu lista.', 'info.link': 'Copiar enlace para escribirle', 'info.see': 'Ver la wallet en el libro',
  'me.title': 'Mi perfil', 'me.save': 'Guardar cambios', 'me.saved': 'Perfil guardado', 'me.earned': 'Cobrado por mensajes, sin retirar', 'me.withdraw': 'Enviar a mi wallet', 'me.withdrawn': 'Enviado a tu wallet: {amount}', 'me.list': 'Mi lista', 'me.list.empty': 'Nadie todavía. Añade perfiles desde sus datos, en un chat.',
  'me.export': 'Descargar copia del perfil', 'me.export.hint': 'La copia lleva tu clave cifrada con la contraseña del perfil. Sirve para importarlo con otra wallet.', 'me.link': 'Copiar mi enlace', 'me.nochange': 'No has cambiado nada.',
  'nc.title': 'Nuevo chat', 'nc.lead': 'Pega la dirección de una wallet, o el número de un perfil.', 'nc.ph': 'w… o n.º de perfil', 'nc.go': 'Buscar', 'nc.none': 'Esa wallet no tiene ningún perfil en WhatsChain. Pásale el enlace de la app para que cree uno.', 'nc.bad': 'Eso no es una dirección de wallet ni un número de perfil.', 'nc.self': 'Ese perfil eres tú.',
  'common.cancel': 'Cancelar', 'common.close': 'Cerrar', 'common.back': 'Volver', 'copied': 'Copiado', 'loading': 'Cargando…', 'you': 'Tú',
  'err.cancelled': 'Has cerrado la ventana de la wallet: no se ha enviado nada.', 'err.popup_blocked': 'El navegador ha bloqueado la ventana de la wallet. Permite las ventanas emergentes de esta página.', 'err.not_yours': 'Ese perfil es de otra wallet: firma con su wallet dueña.', 'err.no_profile': 'Ese perfil no existe o está cerrado.',
  'err.closed': 'Ese perfil solo acepta mensajes de su lista.', 'err.wrong_payment': 'El precio de ese perfil ha cambiado. Vuelve a intentarlo.', 'err.nothing': 'No hay nada que retirar.', 'err.bad_photo': 'Esa foto no vale.', 'err.not_image': 'Ese fichero no es una imagen.', 'err.bad_nick': 'Ese nombre no vale (máximo 30 caracteres).',
  'err.bad_about': 'Ese texto no vale (máximo 140 caracteres).', 'err.insufficient_funds': 'La wallet no tiene saldo suficiente.', 'err.generic': 'No se ha podido: {e}', 'err.nocrypto': 'Este navegador no puede cifrar (hace falta una versión reciente y una conexión segura).',
};
const EN = {
  'gate.title': 'Messages only the recipient can read', 'gate.lead': 'WhatsChain is hosted on the webchain network: it has no server of its own and no accounts. Every message is encrypted in your browser for the other profile’s key and stored, encrypted, in the network’s public ledger.',
  'gate.enter': 'Enter with my wallet', 'gate.create': 'Create a profile', 'gate.import': 'Import a copy', 'gate.need': 'You need a webchain wallet: it signs and pays for each message. The profile password is separate: it opens your messages.',
  'gate.net': 'Open the network’s website', 'gate.doc': 'What is public and what is not',
  'pick.title': 'Choose a profile', 'pick.none': 'This wallet has no profile yet.', 'pick.pw': 'Profile password', 'pick.open': 'Enter', 'pick.bad': 'That is not this profile’s password.', 'pick.opening': 'Opening…',
  'new.title': 'Create a profile', 'new.lead': 'A new key is generated, just for your messages. It does not come from any wallet.', 'f.nick': 'Name', 'f.about': 'About', 'f.about.ph': 'Available', 'f.photo': 'Photo', 'f.photo.pick': 'Choose photo', 'f.photo.none': 'Remove photo',
  'f.pw': 'Profile password', 'f.pw2': 'Repeat it', 'f.pw.hint': 'At least 12 characters. It protects your key, which is stored encrypted in the public ledger: a weak password can be guessed by trying. If you forget it, nobody can recover your messages.',
  'f.who': 'Who can write to you', 'f.open': 'Anyone', 'f.closed': 'Only my list', 'f.price': 'Price per message for those not on your list (optional)', 'f.price.hint': 'In {sym}, decimals allowed. 0 = free. It accumulates in the app and you collect it whenever you want.',
  'new.ok': 'Create and sign', 'new.saved': 'Profile created. A copy has been downloaded: keep it.', 'err.pw_short': 'The password needs at least 12 characters.', 'err.pw_diff': 'The two passwords do not match.', 'err.no_nick': 'Choose a name.', 'err.bad_price_in': 'That price is not a valid number.',
  'imp.title': 'Import a copy', 'imp.lead': 'Creates a profile on the network with the key in the copy. The wallet that signs becomes its owner.', 'imp.file': 'Copy file', 'imp.pw': 'That profile’s password', 'imp.ok': 'Import and sign', 'imp.bad': 'The file is not a WhatsChain profile copy.',
  'nav.chats': 'Chats', 'nav.me': 'My profile', 'nav.out': 'Leave', 'list.search': 'Search', 'list.new': 'New chat', 'list.empty': 'You have no conversations yet.', 'list.empty.sub': 'Press “New chat” and paste a wallet address.', 'chip.all': 'All', 'chip.mine': 'My list', 'chip.new': 'New',
  'main.empty': 'WhatsChain', 'main.empty.sub': 'Choose a conversation or start a new one.', 'main.lock': 'Encrypted in your browser. What the network stores cannot be read without the key of one of the two profiles.',
  'chat.type': 'Type a message', 'chat.send': 'Send', 'chat.cost': 'Sending costs about {fee}.', 'chat.price': 'This profile charges {price} per message to those not on its list.', 'chat.closed': 'This profile only accepts messages from its list.', 'chat.first': 'No messages yet. You write the first one.',
  'chat.gone': 'This profile is closed.', 'chat.older': 'See earlier messages', 'msg.hidden': 'Message withdrawn from the network', 'msg.unreadable': 'Cannot be read (it was encrypted for another key)', 'msg.op': 'See the operation in the ledger', 'chat.sending': 'Waiting for the signature…', 'chat.long': 'The message is too long.',
  'first.title': 'Before your first message', 'first.1': 'Only the profile you write to (and you) can read it: it is encrypted in your browser exclusively for its key.', 'first.2': 'The encrypted data is stored in the network’s public ledger, and the ledger is in general immutable: a sent message cannot be deleted.',
  'first.3': 'Who writes to whom, when and how much it takes up stays visible. The content does not.', 'first.4': 'If someone ever gets the password of one of the two profiles, they will be able to read the conversation.', 'first.ok': 'Understood, send',
  'info.title': 'Profile details', 'info.id': 'Profile no. {n}', 'info.owner': 'Owner wallet', 'info.policy.open': 'Accepts messages from anyone', 'info.policy.price': 'Accepts messages from anyone; charges {price} to those not on its list', 'info.policy.closed': 'Only accepts messages from its list',
  'info.allow': 'Add to my list', 'info.unallow': 'Remove from my list', 'info.allowed': 'On your list: can always write to you, free.', 'info.notallowed': 'Not on your list.', 'info.link': 'Copy link to write to them', 'info.see': 'See the wallet in the ledger',
  'me.title': 'My profile', 'me.save': 'Save changes', 'me.saved': 'Profile saved', 'me.earned': 'Collected from messages, not withdrawn', 'me.withdraw': 'Send to my wallet', 'me.withdrawn': 'Sent to your wallet: {amount}', 'me.list': 'My list', 'me.list.empty': 'Nobody yet. Add profiles from their details, in a chat.',
  'me.export': 'Download a copy of the profile', 'me.export.hint': 'The copy carries your key encrypted with the profile password. Use it to import the profile with another wallet.', 'me.link': 'Copy my link', 'me.nochange': 'You have not changed anything.',
  'nc.title': 'New chat', 'nc.lead': 'Paste a wallet address, or a profile number.', 'nc.ph': 'w… or profile no.', 'nc.go': 'Find', 'nc.none': 'That wallet has no profile on WhatsChain. Send them the app’s link so they can create one.', 'nc.bad': 'That is neither a wallet address nor a profile number.', 'nc.self': 'That profile is you.',
  'common.cancel': 'Cancel', 'common.close': 'Close', 'common.back': 'Back', 'copied': 'Copied', 'loading': 'Loading…', 'you': 'You',
  'err.cancelled': 'You closed the wallet window: nothing was sent.', 'err.popup_blocked': 'The browser blocked the wallet window. Allow pop-ups for this page.', 'err.not_yours': 'That profile belongs to another wallet: sign with its owner wallet.', 'err.no_profile': 'That profile does not exist or is closed.',
  'err.closed': 'That profile only accepts messages from its list.', 'err.wrong_payment': 'That profile’s price has changed. Try again.', 'err.nothing': 'There is nothing to withdraw.', 'err.bad_photo': 'That photo will not do.', 'err.not_image': 'That file is not an image.', 'err.bad_nick': 'That name will not do (30 characters at most).',
  'err.bad_about': 'That text will not do (140 characters at most).', 'err.insufficient_funds': 'The wallet does not have enough balance.', 'err.generic': 'It could not be done: {e}', 'err.nocrypto': 'This browser cannot encrypt (it needs a recent version and a secure connection).',
};
const LANG = (new URLSearchParams(location.search).get('lang') ?? navigator.language ?? 'es').slice(0, 2).toLowerCase();
const TEXT = ['es', 'ca', 'gl', 'eu', 'oc'].includes(LANG) ? ES : EN;
const t = (k, vars = {}) => (TEXT[k] ?? k).replace(/\{(\w+)\}/g, (_, v) => vars[v] ?? '');
document.documentElement.lang = TEXT === ES ? 'es' : 'en';

// ── Utilidades ──────────────────────────────────────────────────────────────
const $ = (s) => document.querySelector(s);
/** Crea un elemento. Los textos entran siempre como texto, nunca como HTML. */
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k in el && k !== 'list' && k !== 'form') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) if (kid !== null && kid !== undefined && kid !== false) el.append(kid);
  return el;
}
// Iconos propios, dibujados aquí: trazos fijos del código, nunca datos de nadie.
const ICONS = {
  chats: '<path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/>', plus: '<path d="M12 5v14M5 12h14"/>', out: '<path d="M10 5H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4M15 8l4 4-4 4M19 12H9"/>',
  send: '<path d="M4 12l16-8-6 16-3-7z"/>', back: '<path d="M15 5l-7 7 7 7"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', search: '<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>', link: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
};
function icon(name) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ic'); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = ICONS[name];
  return s;
}
const node = wc.connect();
const pad = (n) => String(n).padStart(8, '0');
const isWallet = (s) => /^w[0-9a-f]{64}$/.test(s ?? '');
const short = (a) => (a ? a.slice(0, 8) + '…' + a.slice(-4) : '');
let S = null; // estado de la red: ajustes vigentes y símbolo del token
const sym = () => S?.token?.symbol ?? '';
const amount = (units) => `${(units / wc.UNIT).toLocaleString(LANG, { maximumFractionDigits: 6 })} ${sym()}`.trim();
const clock = (ms) => new Date(ms).toLocaleTimeString(LANG, { hour: '2-digit', minute: '2-digit' });
const dayOf = (ms) => new Date(ms).toLocaleDateString(LANG, { weekday: 'long', day: 'numeric', month: 'long' });
const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();
const stamp = (ms) => (sameDay(ms, Date.now()) ? clock(ms) : new Date(ms).toLocaleDateString(LANG, { day: 'numeric', month: 'short' }));
let toastTimer;
function toast(msg, bad = false) {
  const el = $('#toast');
  el.textContent = msg; el.className = bad ? 'on bad' : 'on';
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.className = ''; }, 4600);
}
// Un error trae un código de la red o de esta página (se traduce) o ya es una frase escrita aquí (se enseña tal cual).
const explain = (e) => { const m = String(e?.code ?? e?.message ?? e), k = 'err.' + m; return TEXT[k] ? t(k) : m.includes(' ') ? m : t('err.generic', { e: m.slice(0, 120) }); };
async function copy(text) {
  try { await navigator.clipboard.writeText(text); } catch {
    const ta = h('textarea', { value: text }); document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove();
  }
  toast(t('copied'));
}
function download(name, text) {
  const a = h('a', { href: URL.createObjectURL(new Blob([text], { type: 'application/json' })), download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
/** Lo que costará, aproximado, una operación con estos datos. */
function feeOf(method, args) {
  const p = S.params;
  const bytes = new TextEncoder().encode(JSON.stringify({ args, method })).length + 330;
  return p.baseFee + 700 * p.gasPrice + Math.ceil(bytes / 1024) * (S.fees?.perKb ?? 0);
}

// ── Ventanas ────────────────────────────────────────────────────────────────
function closeModal() { const m = $('#modal'); m.hidden = true; m.replaceChildren(); }
function modal(title, ...body) {
  const m = $('#modal');
  m.replaceChildren(h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true' },
    h('header', {}, h('h2', {}, title), h('button', { type: 'button', class: 'iconbtn', title: t('common.close'), 'aria-label': t('common.close'), onclick: closeModal }, icon('x'))), ...body));
  m.hidden = false;
  m.onclick = (ev) => { if (ev.target === m) closeModal(); };
  m.querySelector('input:not([type=file]), textarea')?.focus();
}
const field = (label, control, hint) => h('label', { class: 'field' }, h('span', {}, label), control, hint ? h('small', {}, hint) : null);
const errLine = () => h('p', { class: 'err', hidden: true });
const fail = (el, msg) => { el.textContent = msg; el.hidden = false; };
/** Ejecuta una acción de un botón: lo desactiva mientras dura y enseña el error, si lo hay, en `err`. */
async function run(btn, err, fn) {
  if (err) err.hidden = true;
  btn.disabled = true;
  try { await fn(); } catch (e) { if (err) fail(err, explain(e)); else toast(explain(e), true); } finally { btn.disabled = false; }
}

// ── Cifrado ─────────────────────────────────────────────────────────────────
// Clave del perfil: un par ECDH sobre P-256. La privada se guarda (en la red) cifrada con AES-GCM, con una clave
// sacada de la contraseña por PBKDF2. Entre dos perfiles, la clave de la conversación sale de ECDH + HKDF: la pueden
// calcular los dos y nadie más. Cada mensaje va con AES-GCM y un número de un solo uso aleatorio.
const subtle = globalThis.crypto?.subtle;
const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const b64u = (bytes) => b64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => unb64(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4));
const ROUNDS = 600_000;
const PUB = /^B[A-Za-z0-9+/]{86}=$/, BOX = /^[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]{150,400}$/;
async function passKey(password, salt) {
  const base = await subtle.importKey('raw', enc.encode(password.normalize('NFKC')), 'PBKDF2', false, ['deriveKey']);
  return subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ROUNDS }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
/** Genera la clave de un perfil. Devuelve lo público (`pub`), la caja cifrada (`box`) y la clave abierta. */
async function newKey(password) {
  const pair = await subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const pkcs8 = new Uint8Array(await subtle.exportKey('pkcs8', pair.privateKey));
  const ct = new Uint8Array(await subtle.encrypt({ name: 'AES-GCM', iv }, await passKey(password, salt), pkcs8));
  return { pub: b64(new Uint8Array(await subtle.exportKey('raw', pair.publicKey))), box: `${b64u(salt)}.${b64u(iv)}.${b64u(ct)}`, key: await importPriv(pkcs8) };
}
const importPriv = (pkcs8) => subtle.importKey('pkcs8', pkcs8, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']);
/** Abre la caja con la contraseña. Lanza 'bad_password' si no es esa. */
async function openBox(box, password) {
  const [salt, iv, ct] = box.split('.').map(unb64u);
  let pkcs8;
  try { pkcs8 = await subtle.decrypt({ name: 'AES-GCM', iv }, await passKey(password, salt), ct); } catch { throw new Error('bad_password'); }
  return importPriv(pkcs8);
}
const convKeys = new Map();
/** La clave de la conversación con otro perfil (depende de su clave pública: si la cambia, es otra). */
function convKey(peerId, peerPub) {
  const id = peerId + '|' + peerPub;
  if (!convKeys.has(id)) convKeys.set(id, (async () => {
    const pub = await subtle.importKey('raw', unb64(peerPub), { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    const bits = await subtle.deriveBits({ name: 'ECDH', public: pub }, me.key, 256);
    const base = await subtle.importKey('raw', bits, 'HKDF', false, ['deriveKey']);
    const [lo, hi] = [me.id, peerId].sort((a, b) => a - b);
    return subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode('whatschain v1'), info: enc.encode(`${lo}:${hi}`) }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  })());
  return convKeys.get(id);
}
// El sentido (de quién a quién) va atado al cifrado: un mensaje no se puede hacer pasar por uno en sentido contrario.
async function seal(peer, text) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(`${me.id}>${peer.id}`) }, await convKey(peer.id, peer.pub), enc.encode(JSON.stringify({ t: text })));
  return `${b64u(iv)}.${b64u(new Uint8Array(ct))}`;
}
async function unseal(peer, from, data) {
  const to = from === me.id ? peer.id : me.id;
  const [iv, ct] = data.split('.').map(unb64u);
  const plain = await subtle.decrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(`${from}>${to}`) }, await convKey(peer.id, peer.pub), ct);
  const j = JSON.parse(dec.decode(plain));
  if (typeof j?.t !== 'string') throw new Error('bad');
  return j.t;
}

// ── Datos de la red ─────────────────────────────────────────────────────────
let me = null; // { id, p, key, password? } el perfil abierto en esta pestaña
const profiles = new Map(); // n.º → promesa de su ficha
function profileOf(id, fresh = false) {
  if (fresh || !profiles.has(id)) profiles.set(id, wc.get('p:' + pad(id)).then((p) => (p && typeof p === 'object' ? { ...p, id } : null)).catch(() => null));
  return profiles.get(id);
}
const usable = (p) => p && !p.gone && PUB.test(p.pub ?? '');
const ops = new Map();
const opOf = (hash) => { if (!ops.has(hash)) ops.set(hash, node.api('tx/' + hash).catch(() => { ops.delete(hash); return null; })); return ops.get(hash); };
const profilesOfWallet = async (wallet) => (await Promise.all((await wc.list(`w:${wallet}:`, undefined, 100)).map((r) => profileOf(Number(r.key.slice(-8)), true)))).filter(usable);

// ── Fotos de perfil ─────────────────────────────────────────────────────────
const MAGIC = { 'image/jpeg': (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff, 'image/webp': (b) => dec.decode(b.subarray(0, 4)) === 'RIFF' && dec.decode(b.subarray(8, 12)) === 'WEBP', 'image/png': (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 };
const sniff = (bytes) => Object.keys(MAGIC).find((m) => bytes.length > 12 && MAGIC[m](bytes)) ?? null;
const faces = new Map(); // huella de la operación → promesa de la dirección de la imagen (o null)
/** La foto de un perfil, solo si de verdad es una imagen de las admitidas. Nunca lanza. */
function faceOf(hash) {
  if (!faces.has(hash)) faces.set(hash, (async () => {
    try {
      const a = (await opOf(hash))?.tx?.args;
      if (!a || !['image/webp', 'image/jpeg'].includes(a.mime) || typeof a.photo !== 'string' || a.photo.length > 30000) return null;
      const bytes = unb64(a.photo);
      if (sniff(bytes) !== a.mime) return null;
      const blob = new Blob([bytes], { type: a.mime });
      (await createImageBitmap(blob)).close();
      return URL.createObjectURL(blob);
    } catch { return null; }
  })());
  return faces.get(hash);
}
const HUES = [248, 200, 168, 24, 330, 280, 140, 44];
function avatar(p, cls = '') {
  const el = h('span', { class: 'av ' + cls, style: `--hue:${HUES[(p?.id ?? 0) % HUES.length]}` }, (p?.nick ?? '?').trim().slice(0, 1).toUpperCase() || '?');
  if (p?.photo) faceOf(p.photo).then((url) => { if (url) el.replaceChildren(h('img', { src: url, alt: '' })); });
  return el;
}
/** Abre la imagen elegida, la recorta en cuadrado y la vuelve a codificar pequeña. Del fichero original no viaja nada. */
async function prepareFace(file) {
  const first = new Uint8Array(await file.slice(0, 64).arrayBuffer());
  if (!sniff(first)) throw new Error('not_image');
  let img;
  try { img = await createImageBitmap(file); } catch { throw new Error('not_image'); }
  const canvas = h('canvas', { width: 320, height: 320 });
  const side = Math.min(img.width, img.height), c = canvas.getContext('2d');
  c.fillStyle = '#fff'; c.fillRect(0, 0, 320, 320);
  c.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 320, 320);
  for (const [type, q] of [['image/webp', 0.8], ['image/webp', 0.55], ['image/jpeg', 0.7], ['image/jpeg', 0.45]]) {
    const blob = await new Promise((res) => canvas.toBlob(res, type, q));
    if (!blob || blob.type !== type || blob.size > 21000) continue;
    const bytes = new Uint8Array(await blob.arrayBuffer());
    if (sniff(bytes) === type) return { photo: b64(bytes), mime: type, url: URL.createObjectURL(blob) };
  }
  throw new Error('bad_photo');
}
/** Selector de foto para un formulario. `value()` devuelve undefined (sin cambios), false (quitar) o { photo, mime }. */
function facePicker(current) {
  let value;
  const show = h('span', { class: 'facepick' }, avatar(current, 'lg'));
  const input = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', hidden: true, onchange: async () => {
    const file = input.files[0]; input.value = '';
    if (!file) return;
    try { value = await prepareFace(file); show.replaceChildren(h('span', { class: 'av lg' }, h('img', { src: value.url, alt: '' }))); } catch (e) { toast(explain(e), true); }
  } });
  const el = h('div', { class: 'facerow' }, show, input, h('button', { type: 'button', onclick: () => input.click() }, t('f.photo.pick')),
    current?.photo ? h('button', { type: 'button', class: 'ghost', onclick: () => { value = false; show.replaceChildren(avatar({ ...current, photo: null }, 'lg')); } }, t('f.photo.none')) : null);
  return { el, value: () => value };
}

// ── Entrar: elegir perfil, crearlo o importarlo ─────────────────────────────
function policyFields(p) {
  const open = h('select', {}, h('option', { value: '1' }, t('f.open')), h('option', { value: '0' }, t('f.closed')));
  open.value = p?.open === false ? '0' : '1';
  const price = h('input', { type: 'text', inputMode: 'decimal', value: p?.price ? String(p.price / wc.UNIT) : '', placeholder: '0' });
  const priceField = field(t('f.price'), price, t('f.price.hint', { sym: sym() }));
  const sync = () => { priceField.hidden = open.value !== '1'; };
  open.onchange = sync; sync();
  return { els: [field(t('f.who'), open), priceField], read() {
    const raw = price.value.trim().replace(',', '.');
    const units = raw === '' ? 0 : Math.round(Number(raw) * wc.UNIT);
    if (!/^\d*\.?\d*$/.test(raw) || !Number.isSafeInteger(units) || units < 0) throw new Error('bad_price_in');
    return { open: open.value === '1', price: open.value === '1' ? units : 0 };
  } };
}
const backupOf = (p) => JSON.stringify({ type: 'whatschain-profile', version: 1, nick: p.nick, about: p.about ?? '', pub: p.pub, box: p.box }, null, 2);
async function enterAs(id, key) {
  me = { id, p: await profileOf(id, true), key };
  convKeys.clear();
  closeModal();
  await start();
}
function createFlow() {
  const nick = h('input', { type: 'text', maxLength: 30, autocomplete: 'off' }), about = h('input', { type: 'text', maxLength: 140, placeholder: t('f.about.ph') });
  const pw = h('input', { type: 'password', autocomplete: 'new-password' }), pw2 = h('input', { type: 'password', autocomplete: 'new-password' });
  const face = facePicker(null), policy = policyFields(null), err = errLine();
  const ok = h('button', { type: 'submit', class: 'primary' }, t('new.ok'));
  modal(t('new.title'), h('form', { class: 'form', onsubmit: (ev) => { ev.preventDefault(); run(ok, err, async () => {
    if (!nick.value.trim()) throw new Error('no_nick');
    if (pw.value.length < 12) throw new Error('pw_short');
    if (pw.value !== pw2.value) throw new Error('pw_diff');
    const pol = policy.read(), f = face.value();
    const k = await newKey(pw.value);
    const args = { pub: k.pub, box: k.box, nick: nick.value.trim(), about: about.value.trim(), ...pol, ...(f ? { photo: f.photo, mime: f.mime } : {}) };
    const r = await wc.request('profile', args);
    download(`whatschain-${args.nick.replace(/[^\w-]+/g, '_')}.json`, backupOf(args));
    toast(t('new.saved'));
    await enterAs(r.result.id, k.key);
  }); } },
  h('p', { class: 'fine' }, t('new.lead')), h('div', { class: 'field' }, h('span', {}, t('f.photo')), face.el), field(t('f.nick'), nick), field(t('f.about'), about),
  field(t('f.pw'), pw, t('f.pw.hint')), field(t('f.pw2'), pw2), policy.els, err, h('div', { class: 'actions' }, h('button', { type: 'button', onclick: closeModal }, t('common.cancel')), ok)));
}
function importFlow() {
  const file = h('input', { type: 'file', accept: '.json,application/json' }), pw = h('input', { type: 'password', autocomplete: 'current-password' }), err = errLine();
  const ok = h('button', { type: 'submit', class: 'primary' }, t('imp.ok'));
  modal(t('imp.title'), h('form', { class: 'form', onsubmit: (ev) => { ev.preventDefault(); run(ok, err, async () => {
    // Un fichero ajeno es un dato: se exige en su forma exacta, y la contraseña tiene que abrir de verdad la clave.
    let j;
    try { const f = file.files[0]; if (!f || f.size > 20000) throw 0; j = JSON.parse(await f.text()); } catch { throw new Error('imp_bad'); }
    if (j?.type !== 'whatschain-profile' || j.version !== 1 || !PUB.test(j.pub ?? '') || !BOX.test(j.box ?? '') || typeof j.nick !== 'string' || !j.nick.trim() || j.nick.length > 30 || typeof (j.about ?? '') !== 'string' || (j.about ?? '').length > 140) throw new Error('imp_bad');
    const key = await openBox(j.box, pw.value);
    const r = await wc.request('profile', { pub: j.pub, box: j.box, nick: j.nick.trim(), about: (j.about ?? '').trim() });
    await enterAs(r.result.id, key);
  }); } },
  h('p', { class: 'fine' }, t('imp.lead')), field(t('imp.file'), file), field(t('imp.pw'), pw), err, h('div', { class: 'actions' }, h('button', { type: 'button', onclick: closeModal }, t('common.cancel')), ok)));
}
TEXT['err.imp_bad'] = t('imp.bad'); TEXT['err.bad_password'] = t('pick.bad');
function pickFlow(list) {
  if (!list.length) return modal(t('pick.title'), h('p', {}, t('pick.none')), h('div', { class: 'actions' }, h('button', { type: 'button', class: 'primary', onclick: createFlow }, t('gate.create'))));
  let chosen = list[0];
  const pw = h('input', { type: 'password', autocomplete: 'current-password' }), err = errLine();
  const ok = h('button', { type: 'submit', class: 'primary' }, t('pick.open'));
  const rows = h('div', { class: 'pick' });
  const paint = () => rows.replaceChildren(...list.map((p) => h('button', { type: 'button', class: 'row' + (p === chosen ? ' on' : ''), onclick: () => { chosen = p; paint(); pw.focus(); } }, avatar(p), h('span', { class: 'grow' }, h('b', {}, p.nick), h('small', {}, p.about || t('info.id', { n: p.id }))))));
  paint();
  modal(t('pick.title'), h('form', { class: 'form', onsubmit: (ev) => { ev.preventDefault(); run(ok, err, async () => { ok.textContent = t('pick.opening'); try { await enterAs(chosen.id, await openBox(chosen.box, pw.value)); } finally { ok.textContent = t('pick.open'); } }); } },
    rows, field(t('pick.pw'), pw), err, h('div', { class: 'actions' }, h('button', { type: 'button', onclick: closeModal }, t('common.cancel')), ok)));
}
function gate() {
  const enter = h('button', { type: 'button', class: 'primary big', onclick: () => run(enter, null, async () => pickFlow(await profilesOfWallet((await wc.account()).address))) }, t('gate.enter'));
  $('#app').className = 'gate';
  $('#app').replaceChildren(h('main', { class: 'welcome' },
    h('img', { src: './icon.svg', alt: '', width: 72, height: 72 }), h('h1', {}, t('gate.title')), h('p', { class: 'lead' }, t('gate.lead')),
    h('div', { class: 'cta' }, enter, h('button', { type: 'button', class: 'big', onclick: createFlow }, t('gate.create')), h('button', { type: 'button', class: 'ghost', onclick: importFlow }, t('gate.import'))),
    h('p', { class: 'fine' }, t('gate.need')),
    h('p', { class: 'fine links' }, h('a', { href: wc.walletOrigin + '/', target: '_blank', rel: 'noopener' }, t('gate.net')), ' · ', h('a', { href: wc.walletOrigin + '/#/docs/16-datos-personales', target: '_blank', rel: 'noopener' }, t('gate.doc')))));
}

// ── La app: lista de chats y conversación ───────────────────────────────────
let convs = [];           // [{ id, n, time }] mis conversaciones, la más reciente primero
let mine = new Set();     // perfiles de mi lista
const seen = new Map();   // n.º de perfil → cuántos mensajes había la última vez que miré (solo en esta pestaña)
let open = null;          // n.º del perfil con el que estoy hablando
let filter = 'all', query = '', warned = false, timer = null;
const routeChat = () => { const m = /^#\/c\/(\d{1,8})$/.exec(location.hash); return m ? Number(m[1]) : null; };
const go = (hash) => { if (location.hash === hash) route(); else location.hash = hash; };

async function refreshLists() {
  const [c, a] = await Promise.all([wc.list(`c:${pad(me.id)}:`, undefined, 500), wc.list(`a:${pad(me.id)}:`, undefined, 500)]);
  convs = c.filter((r) => r.value && Number.isSafeInteger(r.value.n)).map((r) => ({ id: Number(r.key.slice(-8)), n: r.value.n, time: r.value.time })).sort((x, y) => y.time - x.time);
  mine = new Set(a.map((r) => Number(r.key.slice(-8))));
  for (const cv of convs) if (!seen.has(cv.id)) seen.set(cv.id, cv.n); // lo que ya había al entrar no cuenta como nuevo
}
const convKeyOf = (peerId) => { const [lo, hi] = [me.id, peerId].sort((a, b) => a - b); return `m:${pad(lo)}:${pad(hi)}:`; };
/** Los mensajes n.º `from`…`to` de una conversación, con su texto ya descifrado. */
async function loadMsgs(peer, from, to) {
  const base = convKeyOf(peer.id), blocks = new Set();
  for (let n = from; n <= to; n++) blocks.add(pad(n).slice(0, 6));
  const cards = (await Promise.all([...blocks].map((b) => wc.list(base + b, undefined, 100)))).flat().map((r) => ({ n: Number(r.key.slice(-8)), ...(r.value ?? {}), hidden: r.hidden })).filter((m) => m.n >= from && m.n <= to).sort((x, y) => x.n - y.n);
  return Promise.all(cards.map(async (m) => {
    if (m.hidden || typeof m.tx !== 'string') return { ...m, state: 'hidden' };
    const op = await opOf(m.tx);
    if (!op || op.hidden || typeof op.tx?.args?.data !== 'string') return { ...m, state: 'hidden' };
    try { return { ...m, text: await unseal(peer, m.from, op.tx.args.data) }; } catch { return { ...m, state: 'unreadable' }; }
  }));
}

function shell() {
  $('#app').className = 'shell';
  $('#app').replaceChildren(
    h('nav', { class: 'rail' }, h('button', { type: 'button', class: 'iconbtn on', title: t('nav.chats'), 'aria-label': t('nav.chats'), onclick: () => go('#/') }, icon('chats')),
      h('span', { class: 'grow' }), h('button', { type: 'button', class: 'iconbtn', title: t('nav.out'), 'aria-label': t('nav.out'), onclick: leave }, icon('out')),
      h('button', { type: 'button', class: 'mebtn', id: 'mebtn', title: t('nav.me'), 'aria-label': t('nav.me'), onclick: meFlow }, avatar(me.p))),
    h('aside', { class: 'side' },
      h('header', {}, h('h1', {}, t('nav.chats')), h('button', { type: 'button', class: 'iconbtn', title: t('list.new'), 'aria-label': t('list.new'), onclick: newChatFlow }, icon('plus')),
        h('button', { type: 'button', class: 'mebtn mobile', title: t('nav.me'), 'aria-label': t('nav.me'), onclick: meFlow }, avatar(me.p))),
      h('label', { class: 'search' }, icon('search'), h('input', { type: 'search', placeholder: t('list.search'), oninput: (ev) => { query = ev.target.value.trim().toLowerCase(); paintList(); } })),
      h('div', { class: 'chips', id: 'chips' }), h('div', { class: 'list', id: 'list' })),
    h('section', { class: 'main', id: 'main' }));
}
function leave() { clearInterval(timer); me = null; open = null; chat = null; warned = false; document.body.classList.remove('inchat'); convs = []; seen.clear(); convKeys.clear(); history.replaceState(null, '', location.pathname + location.search); gate(); }
async function paintList() {
  const chips = [['all', t('chip.all')], ['new', t('chip.new')], ['mine', t('chip.mine')]];
  $('#chips').replaceChildren(...chips.map(([id, label]) => h('button', { type: 'button', class: 'chipbtn' + (filter === id ? ' on' : ''), onclick: () => { filter = id; paintList(); } }, label)));
  const turn = (paintList.turn = (paintList.turn ?? 0) + 1);
  const rows = await Promise.all(convs.map(async (cv) => ({ cv, p: await profileOf(cv.id) })));
  if (turn !== paintList.turn) return;
  const shown = rows.filter(({ cv, p }) => p && (!query || p.nick.toLowerCase().includes(query)) && (filter === 'all' || (filter === 'mine' ? mine.has(cv.id) : cv.n > (seen.get(cv.id) ?? 0))));
  if (!convs.length) return $('#list').replaceChildren(h('div', { class: 'empty' }, h('b', {}, t('list.empty')), h('span', {}, t('list.empty.sub')), h('button', { type: 'button', class: 'primary', onclick: newChatFlow }, t('list.new'))));
  $('#list').replaceChildren(...shown.map(({ cv, p }) => {
    const fresh = cv.n - (seen.get(cv.id) ?? 0);
    const last = h('small', { class: 'last' }, p.about || '');
    if (usable(p)) loadMsgs(p, cv.n, cv.n).then(([m]) => { if (m) last.textContent = (m.from === me.id ? t('you') + ': ' : '') + (m.text ?? t(m.state === 'hidden' ? 'msg.hidden' : 'msg.unreadable')); }).catch(() => {});
    return h('a', { class: 'row' + (cv.id === open ? ' on' : ''), href: '#/c/' + cv.id }, avatar(p), h('span', { class: 'grow' }, h('b', {}, p.nick), last),
      h('span', { class: 'meta' }, h('small', {}, stamp(cv.time)), fresh > 0 && cv.id !== open ? h('i', { class: 'badge' }, String(fresh)) : null));
  }));
}

let chat = null; // { peer, msgs, first, total } la conversación abierta
function paintEmpty() {
  $('#main').replaceChildren(h('div', { class: 'blank' }, h('img', { src: './icon.svg', alt: '', width: 84, height: 84 }), h('h2', {}, t('main.empty')), h('p', {}, t('main.empty.sub')), h('p', { class: 'fine lockline' }, icon('lock'), t('main.lock'))));
}
const bubble = (m) => h('div', { class: 'msg ' + (m.from === me.id ? 'out' : 'in') + (m.state ? ' off' : '') },
  h('span', { class: 'text' }, m.text ?? t(m.state === 'hidden' ? 'msg.hidden' : 'msg.unreadable')),
  h('a', { class: 'time', href: `${wc.walletOrigin}/#/tx/${m.tx}`, target: '_blank', rel: 'noopener', title: t('msg.op') }, clock(m.time)));
function paintMsgs(stick = true) {
  const box = $('#msgs');
  if (!box) return;
  const kids = [];
  if (chat.first > 1) kids.push(h('button', { type: 'button', class: 'older', onclick: (ev) => run(ev.target, null, async () => { const from = Math.max(1, chat.first - 40); chat.msgs = [...await loadMsgs(chat.peer, from, chat.first - 1), ...chat.msgs]; chat.first = from; paintMsgs(false); }) }, t('chat.older')));
  if (!chat.msgs.length) kids.push(h('p', { class: 'note' }, t('chat.first')));
  chat.msgs.forEach((m, i) => { if (!i || !sameDay(chat.msgs[i - 1].time, m.time)) kids.push(h('p', { class: 'day' }, sameDay(m.time, Date.now()) ? clock(m.time) : dayOf(m.time))); kids.push(bubble(m)); });
  box.replaceChildren(...kids);
  if (stick) box.scrollTop = box.scrollHeight;
}
async function openChat(id) {
  open = id;
  const peer = await profileOf(id, true);
  if (open !== id) return;
  if (!peer || id === me.id) { open = null; history.replaceState(null, '', '#/'); return paintEmpty(); }
  const total = convs.find((c) => c.id === id)?.n ?? 0;
  chat = { peer, msgs: [], first: Math.max(1, total - 39), total };
  seen.set(id, total);
  document.body.classList.add('inchat');
  const admitted = (await wc.get(`a:${pad(id)}:${pad(me.id)}`).catch(() => null)) === 1; // ¿estoy en su lista?
  if (open !== id) return;
  const due = admitted ? 0 : peer.price ?? 0, blocked = !usable(peer) || (!peer.open && !admitted);
  const input = h('textarea', { rows: 1, placeholder: t('chat.type'), maxLength: 4000, disabled: blocked });
  const sendBtn = h('button', { type: 'submit', class: 'sendbtn', title: t('chat.send'), 'aria-label': t('chat.send'), disabled: blocked }, icon('send'));
  const grow = () => { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 140) + 'px'; };
  input.oninput = grow;
  input.onkeydown = (ev) => { if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing && matchMedia('(hover: hover)').matches) { ev.preventDefault(); form.requestSubmit(); } };
  const hint = h('p', { class: 'fine hint' }, blocked ? t(usable(peer) ? 'chat.closed' : 'chat.gone') : [due ? t('chat.price', { price: amount(due) }) + ' ' : '', t('chat.cost', { fee: amount(feeOf('send', { from: me.id, to: id, data: 'x'.repeat(120) })) })]);
  const doSend = async () => {
    const text = input.value.trim();
    if (!text) return;
    const data = await seal(peer, text);
    if (data.length > 28000) throw new Error(t('chat.long'));
    hint.dataset.was = hint.textContent; hint.textContent = t('chat.sending');
    try {
      await wc.request('send', { from: me.id, to: id, data }, due ? { value: due } : {});
      input.value = ''; grow();
      await tick(true);
    } finally { hint.textContent = hint.dataset.was; }
  };
  const form = h('form', { class: 'composer', onsubmit: (ev) => {
    ev.preventDefault();
    if (!input.value.trim()) return;
    if (warned) return run(sendBtn, null, doSend);
    // La primera vez, se explica qué es privado y qué queda a la vista. El botón del aviso es el que envía.
    const ok = h('button', { type: 'button', class: 'primary', onclick: () => { warned = true; closeModal(); run(sendBtn, null, doSend); } }, t('first.ok'));
    modal(t('first.title'), h('ul', { class: 'points' }, ['first.1', 'first.2', 'first.3', 'first.4'].map((k) => h('li', {}, t(k)))),
      h('p', { class: 'fine' }, h('a', { href: wc.walletOrigin + '/#/docs/16-datos-personales', target: '_blank', rel: 'noopener' }, t('gate.doc'))), h('div', { class: 'actions' }, h('button', { type: 'button', onclick: closeModal }, t('common.cancel')), ok));
  } }, input, sendBtn);
  $('#main').replaceChildren(
    h('header', { class: 'chathead' }, h('button', { type: 'button', class: 'iconbtn backbtn', title: t('common.back'), 'aria-label': t('common.back'), onclick: () => go('#/') }, icon('back')),
      h('button', { type: 'button', class: 'who', onclick: () => infoFlow(peer) }, avatar(peer), h('span', { class: 'grow' }, h('b', {}, peer.nick), h('small', {}, peer.about || t('info.id', { n: peer.id })))),
      h('button', { type: 'button', class: 'iconbtn', title: t('info.title'), 'aria-label': t('info.title'), onclick: () => infoFlow(peer) }, icon('info'))),
    h('div', { class: 'msgs', id: 'msgs' }, h('p', { class: 'note' }, t('loading'))), h('footer', {}, form, hint));
  paintList();
  if (usable(peer) && total) chat.msgs = await loadMsgs(peer, chat.first, total);
  if (open !== id) return;
  paintMsgs();
  if (!blocked && matchMedia('(hover: hover)').matches) input.focus();
}
/** Mira si hay algo nuevo: en la lista y en la conversación abierta. */
async function tick(force = false) {
  if (!me || (document.hidden && !force)) return;
  const before = JSON.stringify(convs);
  await refreshLists().catch(() => {});
  if (!me) return;
  if (open !== null && chat?.peer.id === open) {
    const total = convs.find((c) => c.id === open)?.n ?? 0;
    if (total > chat.total) {
      const box = $('#msgs'), atEnd = box ? box.scrollHeight - box.scrollTop - box.clientHeight < 80 : true;
      const more = await loadMsgs(chat.peer, chat.total + 1, total).catch(() => null);
      if (more && chat?.peer.id === open) { chat.msgs.push(...more); chat.total = total; paintMsgs(atEnd || force); }
    }
    seen.set(open, total);
  }
  if (force || before !== JSON.stringify(convs)) paintList();
}
function route() {
  if (!me) return;
  const id = routeChat();
  if (id === null) { open = null; chat = null; document.body.classList.remove('inchat'); paintEmpty(); paintList(); } else if (id !== open) openChat(id);
}
async function start() {
  shell();
  await refreshLists();
  clearInterval(timer); timer = setInterval(() => tick().catch(() => {}), 5000);
  route();
}

// ── Nuevo chat, datos de un perfil y mi perfil ──────────────────────────────
function newChatFlow() {
  const input = h('input', { type: 'text', placeholder: t('nc.ph'), autocomplete: 'off', spellcheck: false }), err = errLine(), found = h('div', { class: 'pick' });
  const ok = h('button', { type: 'submit', class: 'primary' }, t('nc.go'));
  modal(t('nc.title'), h('form', { class: 'form', onsubmit: (ev) => { ev.preventDefault(); run(ok, err, async () => {
    const v = input.value.trim().toLowerCase().replace(/^#/, '');
    found.replaceChildren();
    let list;
    if (isWallet(v)) list = await profilesOfWallet(v);
    else if (/^\d{1,8}$/.test(v) && Number(v) > 0) list = [await profileOf(Number(v), true)].filter(usable);
    else throw new Error(t('nc.bad'));
    list = list.filter((p) => p.id !== me.id);
    if (!list.length) throw new Error(t(isWallet(v) ? 'nc.none' : /^\d+$/.test(v) && Number(v) === me.id ? 'nc.self' : 'err.no_profile'));
    if (list.length === 1) { closeModal(); return go('#/c/' + list[0].id); }
    found.replaceChildren(...list.map((p) => h('button', { type: 'button', class: 'row', onclick: () => { closeModal(); go('#/c/' + p.id); } }, avatar(p), h('span', { class: 'grow' }, h('b', {}, p.nick), h('small', {}, p.about || t('info.id', { n: p.id }))))));
  }); } }, h('p', { class: 'fine' }, t('nc.lead')), input, err, found, h('div', { class: 'actions' }, h('button', { type: 'button', onclick: closeModal }, t('common.cancel')), ok)));
}
const linkTo = (id) => `${location.origin}${location.pathname}#/c/${id}`;
function infoFlow(peer) {
  const inList = mine.has(peer.id);
  const toggle = h('button', { type: 'button', class: inList ? '' : 'primary', onclick: () => run(toggle, null, async () => { await wc.request('allow', { id: me.id, who: peer.id, on: !inList }); await refreshLists(); infoFlow(peer); paintList(); }) }, t(inList ? 'info.unallow' : 'info.allow'));
  modal(t('info.title'),
    h('div', { class: 'card-profile' }, avatar(peer, 'xl'), h('h3', {}, peer.nick), peer.about ? h('p', { class: 'about' }, peer.about) : null, h('p', { class: 'fine' }, t('info.id', { n: peer.id }))),
    h('dl', { class: 'facts' },
      h('dt', {}, t('info.owner')), h('dd', {}, h('button', { type: 'button', class: 'ghost mono', onclick: () => copy(peer.owner) }, short(peer.owner)), ' · ', h('a', { href: `${wc.walletOrigin}/#/address/${peer.owner}`, target: '_blank', rel: 'noopener' }, t('info.see'))),
      h('dt', {}, t('f.who')), h('dd', {}, !usable(peer) ? t('chat.gone') : !peer.open ? t('info.policy.closed') : peer.price ? t('info.policy.price', { price: amount(peer.price) }) : t('info.policy.open'))),
    h('p', { class: 'fine' }, t(inList ? 'info.allowed' : 'info.notallowed')),
    h('div', { class: 'actions' }, h('button', { type: 'button', onclick: () => copy(linkTo(peer.id)) }, icon('link'), ' ', t('info.link')), toggle));
}
async function meFlow() {
  const p = me.p;
  const nick = h('input', { type: 'text', maxLength: 30, value: p.nick }), about = h('input', { type: 'text', maxLength: 140, value: p.about ?? '', placeholder: t('f.about.ph') });
  const face = facePicker(p), policy = policyFields(p), err = errLine();
  const save = h('button', { type: 'submit', class: 'primary' }, t('me.save'));
  const earned = h('b', {}, '…'), listBox = h('div', { class: 'pick' }, h('p', { class: 'fine' }, t('loading')));
  const cash = h('button', { type: 'button', disabled: true, onclick: () => run(cash, null, async () => { const r = await wc.request('withdraw', { id: me.id }); toast(t('me.withdrawn', { amount: amount(r.result.amount) })); meFlow(); }) }, t('me.withdraw'));
  modal(t('me.title'), h('form', { class: 'form', onsubmit: (ev) => { ev.preventDefault(); run(save, err, async () => {
    const pol = policy.read(), f = face.value(), args = { id: me.id };
    if (nick.value.trim() !== p.nick) args.nick = nick.value.trim();
    if (about.value.trim() !== (p.about ?? '')) args.about = about.value.trim();
    if (pol.open !== p.open) args.open = pol.open;
    if (pol.price !== (p.price ?? 0)) args.price = pol.price;
    if (f === false) args.photo = false; else if (f) { args.photo = f.photo; args.mime = f.mime; }
    if (Object.keys(args).length === 1) throw new Error(t('me.nochange'));
    await wc.request('profile', args);
    me.p = await profileOf(me.id, true);
    for (const b of document.querySelectorAll('.mebtn')) b.replaceChildren(avatar(me.p));
    toast(t('me.saved')); closeModal();
  }); } },
  h('div', { class: 'field' }, h('span', {}, t('f.photo')), face.el), field(t('f.nick'), nick), field(t('f.about'), about), policy.els, err, h('div', { class: 'actions' }, save)),
  h('div', { class: 'block' }, h('p', {}, t('me.earned') + ': ', earned), cash),
  h('div', { class: 'block col' }, h('h3', {}, t('me.list')), listBox),
  h('div', { class: 'block col' }, h('p', { class: 'fine' }, t('info.id', { n: me.id }) + ' · ' + t('info.owner') + ': ' + short(p.owner)), h('p', { class: 'fine' }, t('me.export.hint')),
    h('div', { class: 'actions start' }, h('button', { type: 'button', onclick: () => download(`whatschain-${p.nick.replace(/[^\w-]+/g, '_')}.json`, backupOf(p)) }, t('me.export')), h('button', { type: 'button', onclick: () => copy(linkTo(me.id)) }, icon('link'), ' ', t('me.link')),
      h('button', { type: 'button', class: 'ghost mobile', onclick: () => { closeModal(); leave(); } }, t('nav.out')))));
  wc.get('e:' + pad(me.id)).catch(() => 0).then((e) => { earned.textContent = amount(e ?? 0); cash.disabled = !e; });
  const people = (await Promise.all([...mine].map((id) => profileOf(id)))).filter(Boolean);
  listBox.replaceChildren(...(people.length ? people.map((q) => h('div', { class: 'row' }, avatar(q), h('span', { class: 'grow' }, h('b', {}, q.nick), h('small', {}, t('info.id', { n: q.id }))),
    h('button', { type: 'button', class: 'ghost', onclick: (ev) => run(ev.target, null, async () => { await wc.request('allow', { id: me.id, who: q.id, on: false }); await refreshLists(); meFlow(); }) }, t('info.unallow')))) : [h('p', { class: 'fine' }, t('me.list.empty'))]));
}

// ── Arranque ────────────────────────────────────────────────────────────────
window.addEventListener('hashchange', route);
document.addEventListener('visibilitychange', () => { if (!document.hidden) tick().catch(() => {}); });
document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !$('#modal').hidden) closeModal(); });
S = await wc.status();
if (!subtle) { $('#app').replaceChildren(h('main', { class: 'welcome' }, h('h1', {}, 'WhatsChain'), h('p', { class: 'lead' }, t('err.nocrypto')))); } else gate();

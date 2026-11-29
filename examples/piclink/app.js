// PicLink · la página. Casi toda la aplicación vive aquí: la lógica de la red (logic.js) solo anota fichas.
//
// Tres reglas que este fichero cumple siempre:
//  1. Nada que haya escrito otra persona entra como HTML: todo va por textContent (función h).
//  2. Una foto no se sube tal cual: el navegador la abre, la redibuja y la vuelve a codificar. Lo que se envía es
//     siempre una imagen nueva, sin los metadatos del fichero original (ubicación, cámara…).
//  3. Una foto no se muestra tal cual: se comprueba su cabecera, se le fija un tipo de imagen de una lista corta y
//     el navegador tiene que conseguir abrirla. Si no, no se enseña. Una etiqueta <img> nunca ejecuta nada.
import * as wc from '/_/client.js';

// ── Textos ──────────────────────────────────────────────────────────────────
const ES = {
  'nav.mine': 'Mis cosas', 'who.in': 'Entrar con mi wallet', 'who.out': 'Salir',
  'foot.hosted': 'PicLink se aloja en la red webchain: no tiene servidor propio.', 'foot.net': 'Abrir la web de la red', 'foot.doc': 'Qué es público y qué no',
  'home.title': 'Sube una foto. Acorta un enlace.', 'home.lead': 'PicLink se aloja en la red webchain. No hay cuentas ni contraseñas: cada subida la firmas con tu wallet y queda guardada en la red, a la vista de cualquiera.',
  'photo.h': 'Foto', 'photo.drop': 'Suelta aquí una imagen, pégala o', 'photo.pick': 'elige un fichero', 'photo.hint': 'JPEG, PNG, WebP o GIF. Por defecto se reduce a unos {kb} KB, y es lo más barato; si quieres más calidad, elígela: se firma igual, una sola vez.',
  'photo.quality': 'Calidad', 'photo.q0': 'Ligera · hasta {kb} KB', 'photo.q1': 'Buena · hasta {kb} KB', 'photo.q2': 'Alta · hasta {kb} KB', 'photo.q3': 'Muy alta · hasta {kb} KB', 'photo.q4': 'Máxima · hasta {kb} KB', 'photo.signs': '{n} operaciones, una sola firma',
  'v.partial': 'Subida incompleta: {have} de {total} partes.', 'd.ops': '{n} operaciones', 'd.parts': 'Las {n} operaciones de esta foto', 'd.parts.sub': 'Una foto grande ocupa varias operaciones. La retirada se pide operación a operación; sin la primera de la lista, la imagen ya no se puede mostrar.',
  'err.bad_part': 'Esa parte no corresponde a esta foto.', 'err.already_there': 'Esa parte ya estaba subida.', 'err.missing_part': 'No llegaron todas las partes de la foto. Vuelve a subirla.', 'err.pending': 'La red tarda en confirmar. Mira en «Mis cosas» dentro de un momento.', 'err.not_signed': 'Cancelado.',
  'photo.working': 'Preparando la imagen…', 'photo.ready': 'Lista para subir', 'photo.was': 'Original: {w}×{h}, {kb} KB', 'photo.now': 'Se sube: {w}×{h}, {kb} KB',
  'photo.title': 'Título (opcional)', 'photo.change': 'Elegir otra', 'photo.send': 'Firmar y subir',
  'link.h': 'Enlace corto', 'link.url': 'Pega aquí una dirección larga', 'link.title': 'Nota (opcional)', 'link.send': 'Firmar y acortar', 'link.hint': 'Solo direcciones http y https. Quien abra el enlace corto verá a dónde lleva antes de salir.',
  'warn.h': 'Antes de firmar', 'warn.public': 'Lo que subes es público y, con carácter general, no se puede borrar: queda en el libro de la red, copiado en los nodos de personas distintas.',
  'warn.people': 'No subas fotos en las que salgan personas, ni nada con datos personales (caras, matrículas, documentos, direcciones, capturas con nombres), tuyos o de otros.',
  'warn.illegal': 'PicLink no admite contenido ilegal ni pornografía. Cualquiera puede pedir a la red que retire una subida, y tu wallet queda unida a ella.',
  'warn.more': 'Leer más: datos personales en la red', 'warn.ok': 'Lo he leído y lo que subo lo cumple.',
  'cost.est': 'Coste estimado', 'cost.max': 'Debes tener libres', 'cost.need': 'Hace falta una wallet con tokens.', 'cost.get': 'Crear una wallet o pedir tokens',
  'how.h': 'Cómo funciona', 'how.1h': 'Sin servidor', 'how.1': 'La página y los datos los sirven los nodos de la red. Nadie puede apagar PicLink por su cuenta.',
  'how.2h': 'Con tu wallet', 'how.2': 'Ver es libre. Subir consume una comisión pequeña en tokens, que paga la wallet que firma.',
  'how.3h': 'Público y permanente', 'how.3': 'No hay nada privado. Cada subida muestra qué wallet la firmó, cuánto costó y cómo pedir su retirada.',
  'wait.sign': 'Confirma en la ventana de tu wallet…', 'done.photo': 'Foto subida.', 'done.link': 'Enlace creado.', 'copied': 'Copiado.',
  'err.popup_blocked': 'El navegador ha bloqueado la ventana de la wallet. Permite las ventanas emergentes para este sitio.', 'err.cancelled': 'Cancelado.',
  'err.not_image': 'Ese fichero no es una imagen que se pueda abrir.', 'err.svg': 'No se admiten imágenes SVG.', 'err.cant_fit': 'No se ha podido reducir la imagen lo suficiente.',
  'err.bad_url': 'Eso no es una dirección web válida (tiene que empezar por http:// o https://).', 'err.too_long': 'La dirección es demasiado larga.', 'err.generic': 'No se pudo completar: {e}',
  'err.too_big': 'La imagen pesa demasiado.', 'err.not_yours': 'Solo puede quitarla quien la subió.', 'err.cannot_pay_fee': 'Esa wallet no tiene tokens libres suficientes.',
  'v.loading': 'Cargando…', 'v.none': 'Aquí no hay nada.', 'v.none.sub': 'Ese código no existe, o todavía no ha llegado a este nodo.', 'v.home': 'Ir al inicio',
  'v.gone': 'Quitado de las listas por quien lo subió.', 'v.hidden': 'Retirado por la red.', 'v.hidden.sub': 'Los nodos han dejado de mostrar este contenido.', 'v.bad': 'Esto no es una imagen válida y no se muestra.',
  'd.link': 'Dirección corta', 'd.copy': 'Copiar', 'd.by': 'Subido por', 'd.when': 'Cuándo', 'd.block': 'Bloque', 'd.size': 'Tamaño', 'd.weight': 'Peso', 'd.op': 'Operación', 'd.kb': '{n} KB',
  'd.cost': 'Cuánto costó', 'd.base': 'Base fija', 'd.gas': 'Cómputo ({n} unidades)', 'd.space': 'Espacio en el libro ({n} KB)', 'd.total': 'Total pagado', 'd.split': 'Destruido {b} · al nodo que propuso el bloque {t}',
  'd.download': 'Descargar', 'd.report': 'Pedir la retirada', 'd.report.sub': 'Abre la ficha de esta operación en la web de la red, donde se pide y se vota.', 'd.ledger': 'Ver en el libro', 'd.all': 'Todo lo de esta wallet', 'd.remove': 'Quitar de las listas', 'd.remove.sub': 'No lo borra del libro.',
  'l.leads': 'Este enlace corto lleva a', 'l.go': 'Continuar a {host}', 'l.care': 'PicLink no revisa los destinos. Comprueba la dirección antes de continuar.', 'l.bad': 'El destino guardado no es una dirección web válida y no se abre.',
  'm.h': 'Mis cosas', 'm.ask': 'Indica con qué wallet estás para ver lo que has subido. No se firma nada ni cuesta nada.', 'm.none': 'Esta wallet aún no ha subido nada.',
  'a.h': 'Todo lo subido', 'a.lead': 'Vista de revisión: todo lo que se ha subido, lo más reciente primero. Los datos son públicos; esta página solo los ordena.', 'a.photos': 'Fotos ({n})', 'a.links': 'Enlaces ({n})', 'a.wallet': 'Filtrar por wallet (w…)', 'a.filter': 'Filtrar', 'a.clear': 'Quitar filtro', 'a.more': 'Cargar más', 'a.badw': 'Eso no es una dirección de wallet.',
};
const EN = {
  'nav.mine': 'My stuff', 'who.in': 'Sign in with my wallet', 'who.out': 'Sign out',
  'foot.hosted': 'PicLink is hosted on the webchain network: it has no server of its own.', 'foot.net': 'Open the network site', 'foot.doc': 'What is public and what is not',
  'home.title': 'Upload a photo. Shorten a link.', 'home.lead': 'PicLink is hosted on the webchain network. No accounts, no passwords: you sign each upload with your wallet and it is stored on the network, visible to anyone.',
  'photo.h': 'Photo', 'photo.drop': 'Drop an image here, paste it, or', 'photo.pick': 'choose a file', 'photo.hint': 'JPEG, PNG, WebP or GIF. By default it is shrunk to about {kb} KB, the cheapest option; pick a higher quality if you want: it is still signed once.',
  'photo.quality': 'Quality', 'photo.q0': 'Light · up to {kb} KB', 'photo.q1': 'Good · up to {kb} KB', 'photo.q2': 'High · up to {kb} KB', 'photo.q3': 'Very high · up to {kb} KB', 'photo.q4': 'Maximum · up to {kb} KB', 'photo.signs': '{n} operations, a single signature',
  'v.partial': 'Incomplete upload: {have} of {total} parts.', 'd.ops': '{n} operations', 'd.parts': 'The {n} operations of this photo', 'd.parts.sub': 'A large photo takes several operations. Withdrawal is requested operation by operation; without the first one in the list the image can no longer be shown.',
  'err.bad_part': 'That part does not belong to this photo.', 'err.already_there': 'That part was already uploaded.', 'err.missing_part': 'Not every part of the photo arrived. Upload it again.', 'err.pending': 'The network is slow to confirm. Check “My stuff” in a moment.', 'err.not_signed': 'Cancelled.',
  'photo.working': 'Preparing the image…', 'photo.ready': 'Ready to upload', 'photo.was': 'Original: {w}×{h}, {kb} KB', 'photo.now': 'Uploading: {w}×{h}, {kb} KB',
  'photo.title': 'Title (optional)', 'photo.change': 'Choose another', 'photo.send': 'Sign and upload',
  'link.h': 'Short link', 'link.url': 'Paste a long address here', 'link.title': 'Note (optional)', 'link.send': 'Sign and shorten', 'link.hint': 'Only http and https addresses. Whoever opens the short link sees where it leads before leaving.',
  'warn.h': 'Before you sign', 'warn.public': 'What you upload is public and, as a general rule, cannot be deleted: it stays in the network ledger, copied on nodes run by different people.',
  'warn.people': 'Do not upload photos showing people, or anything with personal data (faces, number plates, documents, addresses, screenshots with names), yours or anyone else\'s.',
  'warn.illegal': 'PicLink does not accept illegal content or pornography. Anyone can ask the network to withdraw an upload, and your wallet stays linked to it.',
  'warn.more': 'Read more: personal data on the network', 'warn.ok': 'I have read this and my upload complies.',
  'cost.est': 'Estimated cost', 'cost.max': 'You need available', 'cost.need': 'You need a wallet with tokens.', 'cost.get': 'Create a wallet or ask for tokens',
  'how.h': 'How it works', 'how.1h': 'No server', 'how.1': 'The page and the data are served by the network nodes. Nobody can switch PicLink off on their own.',
  'how.2h': 'With your wallet', 'how.2': 'Viewing is free. Uploading uses a small fee in tokens, paid by the wallet that signs.',
  'how.3h': 'Public and permanent', 'how.3': 'Nothing is private. Every upload shows which wallet signed it, what it cost and how to ask for its withdrawal.',
  'wait.sign': 'Confirm in your wallet window…', 'done.photo': 'Photo uploaded.', 'done.link': 'Link created.', 'copied': 'Copied.',
  'err.popup_blocked': 'The browser blocked the wallet window. Allow pop-ups for this site.', 'err.cancelled': 'Cancelled.',
  'err.not_image': 'That file is not an image that can be opened.', 'err.svg': 'SVG images are not accepted.', 'err.cant_fit': 'The image could not be shrunk enough.',
  'err.bad_url': 'That is not a valid web address (it must start with http:// or https://).', 'err.too_long': 'The address is too long.', 'err.generic': 'Could not complete: {e}',
  'err.too_big': 'The image is too heavy.', 'err.not_yours': 'Only whoever uploaded it can remove it.', 'err.cannot_pay_fee': 'That wallet does not have enough available tokens.',
  'v.loading': 'Loading…', 'v.none': 'Nothing here.', 'v.none.sub': 'That code does not exist, or has not reached this node yet.', 'v.home': 'Go to the start',
  'v.gone': 'Removed from the lists by its uploader.', 'v.hidden': 'Withdrawn by the network.', 'v.hidden.sub': 'The nodes no longer show this content.', 'v.bad': 'This is not a valid image and is not shown.',
  'd.link': 'Short address', 'd.copy': 'Copy', 'd.by': 'Uploaded by', 'd.when': 'When', 'd.block': 'Block', 'd.size': 'Size', 'd.weight': 'Weight', 'd.op': 'Operation', 'd.kb': '{n} KB',
  'd.cost': 'What it cost', 'd.base': 'Fixed base', 'd.gas': 'Computation ({n} units)', 'd.space': 'Space in the ledger ({n} KB)', 'd.total': 'Total paid', 'd.split': 'Destroyed {b} · to the node that proposed the block {t}',
  'd.download': 'Download', 'd.report': 'Ask for withdrawal', 'd.report.sub': 'Opens this operation on the network site, where withdrawals are requested and voted.', 'd.ledger': 'See in the ledger', 'd.all': 'Everything from this wallet', 'd.remove': 'Remove from the lists', 'd.remove.sub': 'It is not deleted from the ledger.',
  'l.leads': 'This short link leads to', 'l.go': 'Continue to {host}', 'l.care': 'PicLink does not review destinations. Check the address before continuing.', 'l.bad': 'The stored destination is not a valid web address and is not opened.',
  'm.h': 'My stuff', 'm.ask': 'Tell us which wallet you are using to see what you have uploaded. Nothing is signed and it costs nothing.', 'm.none': 'This wallet has not uploaded anything yet.',
  'a.h': 'Everything uploaded', 'a.lead': 'Review view: everything uploaded, newest first. The data is public; this page only sorts it.', 'a.photos': 'Photos ({n})', 'a.links': 'Links ({n})', 'a.wallet': 'Filter by wallet (w…)', 'a.filter': 'Filter', 'a.clear': 'Clear filter', 'a.more': 'Load more', 'a.badw': 'That is not a wallet address.',
};
const LANG = /^(es|ca|gl|eu|oc)\b/i.test(navigator.language ?? '') ? 'es' : 'en';
const TEXT = LANG === 'es' ? ES : EN;
const t = (k, v = {}) => (TEXT[k] ?? k).replace(/\{(\w+)\}/g, (_, n) => v[n] ?? '');
document.documentElement.lang = LANG;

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
const node = wc.connect();
const pad = (n) => String(n).padStart(8, '0');
const isWallet = (s) => /^w[0-9a-f]{64}$/.test(s ?? '');
const short = (a) => (a ? a.slice(0, 8) + '…' + a.slice(-4) : '');
const kb = (bytes) => (bytes / 1024).toLocaleString(LANG, { maximumFractionDigits: 1 });
const when = (ms) => new Date(ms).toLocaleString(LANG, { dateStyle: 'medium', timeStyle: 'short' });
let S = null; // estado de la red: ajustes vigentes y símbolo del token
const amount = (units) => `${(units / wc.UNIT).toLocaleString(LANG, { maximumFractionDigits: 6 })} ${S?.token?.symbol ?? ''}`.trim();
let toastTimer;
function toast(msg, bad = false) {
  const el = $('#toast');
  el.textContent = msg; el.className = bad ? 'on bad' : 'on';
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.className = ''; }, 4200);
}
const explain = (e) => { const k = 'err.' + (e?.code ?? e?.message ?? e); return TEXT[k] ? t(k) : t('err.generic', { e: String(e?.message ?? e).slice(0, 120) }); };
async function copy(text) {
  try { await navigator.clipboard.writeText(text); } catch {
    const ta = h('textarea', { value: text }); document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove();
  }
  toast(t('copied'));
}

// ── Rutas: un solo nivel (…/piclink/p1z), para que ./style.css siga resolviendo bien ──
let BASE = '/';
const codeOf = (kind, n) => kind + n.toString(36);
const parseCode = (code) => { const m = /^([pl])([0-9a-z]{1,10})$/.exec(code); const n = m ? parseInt(m[2], 36) : 0; return m && n > 0 && Number.isSafeInteger(n) ? { kind: m[1], n } : null; };
const urlOf = (route) => location.origin + BASE + route;
const rootUrl = (hash) => wc.walletOrigin + '/' + hash;
function go(route, replace = false) {
  // Safari no deja a una página aislada (las apps lo están) cambiar la ruta sin recargar: se navega de verdad.
  try { history[replace ? 'replaceState' : 'pushState'](null, '', BASE + route); }
  catch { location[replace ? 'replace' : 'assign'](BASE + route); return; }
  render();
}
document.addEventListener('click', (ev) => {
  const a = ev.target.closest?.('a[data-go]');
  if (!a || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
  ev.preventDefault(); go(a.dataset.go);
});
window.addEventListener('popstate', () => render());
const link = (route, props, ...kids) => h('a', { href: BASE + route, 'data-go': route, ...props }, ...kids);

// ── Quién soy (solo para personalizar la vista: no demuestra nada) ───────────
let me = null;
function paintWho() {
  const b = $('#who');
  b.textContent = me ? short(me) : t('who.in');
  b.title = me ? t('who.out') : '';
  b.classList.toggle('in', !!me);
}
$('#who').onclick = async () => {
  if (me) { me = null; paintWho(); return render(); }
  try { me = (await wc.account()).address; paintWho(); render(); } catch (e) { if (e.code !== 'cancelled') toast(explain(e), true); }
};

// ── Imágenes: preparar para subir ───────────────────────────────────────────
const MAX_CHARS = 30000;                       // lo mismo que exige logic.js
const MAX_BYTES = Math.floor(MAX_CHARS / 4) * 3; // lo que cabe en ese base64
const MAGIC = {
  'image/jpeg': (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  'image/png': (b) => [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((v, i) => b[i] === v),
  'image/webp': (b) => b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50,
  'image/gif': (b) => b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38,
};
const sniff = (bytes) => Object.keys(MAGIC).find((m) => bytes.length > 12 && MAGIC[m](bytes)) ?? null;
const toB64 = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s); };
const encode = (canvas, type, q) => new Promise((res) => canvas.toBlob(res, type, q));

/**
 * Abre el fichero elegido, comprueba que es una imagen de verdad y devuelve una versión nueva que cabe en una
 * operación. Lo que sale de aquí lo ha codificado el navegador: del fichero original no viaja ni un byte.
 */
async function prepare(file, maxParts = 1) {
  const first = new Uint8Array(await file.slice(0, 64).arrayBuffer());
  if (/svg/i.test(file.type) || /<svg|<\?xml/i.test(new TextDecoder().decode(first))) throw new Error('svg');
  if (!sniff(first)) throw new Error('not_image'); // la cabecera manda, no la extensión ni el tipo que diga el fichero
  let img;
  try { img = await createImageBitmap(file); } catch { throw new Error('not_image'); }
  if (!img.width || !img.height) throw new Error('not_image');
  const canvas = document.createElement('canvas');
  const draw = (side) => {
    const k = Math.min(1, side / Math.max(img.width, img.height));
    canvas.width = Math.max(1, Math.round(img.width * k)); canvas.height = Math.max(1, Math.round(img.height * k));
    const c = canvas.getContext('2d');
    c.imageSmoothingQuality = 'high';
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.drawImage(img, 0, 0, canvas.width, canvas.height);
  };
  // WebP si el navegador sabe escribirlo; si no, JPEG (sobre blanco, porque no tiene transparencia).
  draw(64);
  const webp = (await encode(canvas, 'image/webp', 0.5))?.type === 'image/webp';
  const type = webp ? 'image/webp' : 'image/jpeg';
  // Cuanto más se está dispuesto a firmar, más grande se intenta. Se queda con lo primero que cabe.
  const budget = maxParts * MAX_BYTES, big = Math.max(img.width, img.height);
  const start = maxParts === 1 ? 1280 : maxParts <= 4 ? 1920 : maxParts <= 12 ? 2560 : 4096;
  const sides = [...new Set([4096, 2560, 1920, 1600, 1280, 1024, 800, 640, 512, 400, 320, 240, 160].filter((x) => x <= start).map((x) => Math.min(x, big)))];
  for (const side of sides) {
    draw(side);
    if (!webp) { const c = canvas.getContext('2d'); c.globalCompositeOperation = 'destination-over'; c.fillStyle = '#fff'; c.fillRect(0, 0, canvas.width, canvas.height); c.globalCompositeOperation = 'source-over'; }
    for (const q of maxParts === 1 ? [0.8, 0.62, 0.45] : [0.92, 0.8, 0.62, 0.45]) {
      const blob = await encode(canvas, type, q);
      if (blob && blob.type === type && blob.size <= budget) {
        const bytes = new Uint8Array(await blob.arrayBuffer());
        if (sniff(bytes) !== type) continue;
        const chunks = []; // cada trozo, en base64 por separado: cada operación lleva uno
        for (let i = 0; i < bytes.length; i += MAX_BYTES) chunks.push(toB64(bytes.subarray(i, i + MAX_BYTES)));
        return { chunks, mime: type, w: canvas.width, h: canvas.height, bytes: bytes.length, blob, from: { w: img.width, h: img.height, bytes: file.size } };
      }
    }
  }
  throw new Error('cant_fit');
}

// ── Imágenes: mostrar lo que subió un desconocido ───────────────────────────
const SHOWN = ['image/webp', 'image/jpeg', 'image/png'];
const ops = new Map();
const opOf = (hash) => { if (!ops.has(hash)) ops.set(hash, node.api('tx/' + hash).catch(() => null)); return ops.get(hash); };
const shots = new Map(); // huella de la primera operación → promesa de lo que hay
/**
 * Reúne las operaciones de una foto (una, o varias si es grande) y devuelve { ops, url, blob } si de verdad es una
 * imagen. Si no, { ops, why }: 'hidden' (retirada), 'partial' (faltan partes) o 'bad' (no es una imagen). Nunca lanza.
 */
function picture(card, n) {
  if (shots.has(card.tx)) return shots.get(card.tx);
  const p = (async () => {
    let list = [];
    try {
      const total = card.parts ?? 1;
      const rest = total > 1 ? await wc.list(`c:${card.by}:${card.up}:`, undefined, 1000) : [];
      list = await Promise.all([card.tx, ...rest.map((r) => r.value)].map((hash) => (typeof hash === 'string' ? opOf(hash) : null)));
      if (rest.some((r) => r.hidden) || list.some((op) => op?.hidden)) return { ops: list, why: 'hidden' };
      if (list.length < total) return { ops: list, why: 'partial', have: list.length, total };
      if (!SHOWN.includes(card.mime) || list.length > total || list.some((op) => typeof op?.tx?.args?.data !== 'string' || op.tx.args.data.length > MAX_CHARS)) return { ops: list, why: 'bad' };
      const pieces = list.map((op) => Uint8Array.from(atob(op.tx.args.data), (c) => c.charCodeAt(0)));
      if (sniff(pieces[0]) !== card.mime) return { ops: list, why: 'bad' };  // la cabecera tiene que ser la del tipo que dice ser
      const blob = new Blob(pieces, { type: card.mime });                    // el tipo lo fija esta página, de una lista cerrada
      (await createImageBitmap(blob)).close();                               // y el navegador tiene que poder abrirla como imagen
      return { ops: list, url: URL.createObjectURL(blob), blob };
    } catch { return { ops: list, why: 'bad' }; }
  })();
  shots.set(card.tx, p);
  return p;
}
const whyText = (shot) => (shot.why === 'hidden' ? t('v.hidden') : shot.why === 'partial' ? t('v.partial', { have: shot.have, total: shot.total }) : t('v.bad'));

// ── Costes ──────────────────────────────────────────────────────────────────
/** Lo que costará, aproximado, una operación con estos datos (ver «Límites y costes» en la guía de la red). */
function quote(method, args, times = 1) {
  const p = S.params;
  const bytes = new TextEncoder().encode(JSON.stringify({ args, method })).length + 330; // + servicio, wallet, número de orden y firma
  const size = Math.ceil(bytes / 1024) * (S.fees?.perKb ?? 0);
  return { est: (p.baseFee + 950 * p.gasPrice + size) * times, max: ((S.fees?.app ?? S.maxFee) + size) * times };
}
const quoteBox = (q) => h('p', { class: 'quote' }, h('span', {}, t('cost.est') + ' ', h('b', {}, amount(q.est))), h('span', {}, t('cost.max') + ' ', h('b', {}, amount(q.max))));

/** Desglose de lo que costó de verdad una operación ya hecha, a partir de su recibo. */
function costTable(list) {
  const p = S.params, sum = (f) => list.reduce((a, op) => a + (f(op.receipt) ?? 0), 0);
  const r = { gas: sum((x) => x.gas), fee: sum((x) => x.fee), burned: sum((x) => x.burned), tip: sum((x) => x.tip) };
  const base = p.baseFee * list.length, gas = r.gas * p.gasPrice, space = r.fee - base - gas;
  const rows = [];
  if (space >= 0 && S.fees?.perKb) rows.push([t('d.base'), base], [t('d.gas', { n: r.gas }), gas], [t('d.space', { n: Math.round(space / S.fees.perKb) }), space]);
  return h('div', { class: 'cost' }, h('h3', {}, t('d.cost') + (list.length > 1 ? ' · ' + t('d.ops', { n: list.length }) : '')),
    h('dl', {}, rows.map(([k, v]) => [h('dt', {}, k), h('dd', {}, amount(v))]), h('dt', { class: 'sum' }, t('d.total')), h('dd', { class: 'sum' }, amount(r.fee))),
    h('p', { class: 'fine' }, t('d.split', { b: amount(r.burned ?? 0), t: amount(r.tip ?? 0) })));
}

// ── Aviso previo a firmar ───────────────────────────────────────────────────
function warning(onChange) {
  const box = h('input', { type: 'checkbox', onchange: () => onChange(box.checked) });
  return h('div', { class: 'warn' }, h('h3', {}, t('warn.h')),
    h('ul', {}, h('li', {}, t('warn.public')), h('li', {}, t('warn.people')), h('li', {}, t('warn.illegal'))),
    h('a', { href: rootUrl('#/docs/16-datos-personales'), target: '_blank', rel: 'noopener' }, t('warn.more')),
    h('label', { class: 'check' }, box, h('span', {}, t('warn.ok'))));
}

async function sign(method, args, okText) {
  toast(t('wait.sign'));
  try {
    const receipt = await wc.request(method, args); // se llama directamente desde el clic: abre la ventana de la wallet
    if (!receipt.ok) { toast(explain({ code: receipt.error, message: receipt.error }), true); return null; }
    me = receipt.from; paintWho();
    toast(okText);
    return receipt;
  } catch (e) { toast(explain(e), e.code !== 'cancelled'); return null; }
}

// ── Inicio ──────────────────────────────────────────────────────────────────
function home() {
  // Foto
  const photoCard = h('section', { class: 'card tool' });
  const input = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp,image/gif', hidden: true, onchange: () => input.files[0] && take(input.files[0]) });
  const empty = () => {
    const drop = h('div', { class: 'drop', tabIndex: 0,
      ondragover: (e) => { e.preventDefault(); drop.classList.add('over'); }, ondragleave: () => drop.classList.remove('over'),
      ondrop: (e) => { e.preventDefault(); drop.classList.remove('over'); const f = e.dataTransfer.files[0]; if (f) take(f); },
      onclick: () => input.click(), onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } } },
    h('span', { class: 'glyph' }, '↑'), h('span', {}, t('photo.drop') + ' ', h('u', {}, t('photo.pick'))));
    photoCard.replaceChildren(h('h2', {}, t('photo.h')), drop, input, h('p', { class: 'fine' }, t('photo.hint', { kb: Math.round(MAX_BYTES / 1024) })));
  };
  const LEVELS = [1, 4, 12, 40, 400]; // hasta cuántas operaciones puede ocupar la foto: a más, mejor calidad y más coste
  async function take(file, level = 1, keepTitle = '') {
    photoCard.replaceChildren(h('h2', {}, t('photo.h')), h('p', { class: 'busy' }, t('photo.working')));
    let ready;
    try { ready = await prepare(file, level); } catch (e) { toast(explain(e), true); return empty(); }
    const total = ready.chunks.length;
    const title = h('input', { type: 'text', maxLength: 80, placeholder: t('photo.title'), value: keepTitle });
    // Una foto grande son varias operaciones: primero las partes 2…N y al final la ficha, que lleva la parte 1.
    const up = [...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, '0')).join('');
    const first = () => ({ data: ready.chunks[0], mime: ready.mime, w: ready.w, h: ready.h, ...(total > 1 ? { parts: total, up } : {}), ...(title.value.trim() ? { title: title.value.trim() } : {}) });
    const quality = h('select', { onchange: () => take(file, Number(quality.value), title.value) },
      LEVELS.map((v, i) => h('option', { value: String(v), selected: v === level }, t('photo.q' + i, { kb: kb(v * MAX_BYTES) }))));
    const again = h('button', { type: 'button', class: 'ghost', onclick: empty }, t('photo.change'));
    const send = h('button', { type: 'button', class: 'primary', disabled: true }, t('photo.send'));
    send.onclick = async () => {
      send.disabled = true;
      let receipt = null;
      if (total === 1) receipt = await sign('photo', first(), t('done.photo'));
      else {
        toast(t('wait.sign'));
        try { // una sola ventana y una sola contraseña para todas
          const out = await wc.requestAll([...ready.chunks.slice(1).map((data, k) => ({ method: 'part', args: { up, i: k + 2, data } })), { method: 'photo', args: first() }]);
          me = out.from; paintWho();
          const last = out.receipts.at(-1);
          if (last?.ok) { receipt = last; toast(t('done.photo')); } else toast(explain({ code: last?.error ?? out.error ?? 'pending' }), true);
        } catch (e) { toast(explain(e), e.code !== 'cancelled'); }
      }
      if (receipt) return go(codeOf('p', receipt.result.n));
      send.disabled = false;
    };
    photoCard.replaceChildren(h('h2', {}, t('photo.h')),
      h('div', { class: 'preview' }, h('img', { src: URL.createObjectURL(ready.blob), alt: '' }),
        h('div', {}, h('b', {}, t('photo.ready')), h('span', { class: 'fine' }, t('photo.was', { w: ready.from.w, h: ready.from.h, kb: kb(ready.from.bytes) })), h('span', { class: 'fine' }, t('photo.now', { w: ready.w, h: ready.h, kb: kb(ready.bytes) })), total > 1 ? h('span', { class: 'fine' }, t('photo.signs', { n: total })) : null, again)),
      h('label', { class: 'field' }, h('span', { class: 'fine' }, t('photo.quality')), quality),
      title, warning((ok) => { send.disabled = !ok; }), quoteBox(quote('photo', first(), total)), send);
  }
  empty();
  document.onpaste = (e) => { const f = [...(e.clipboardData?.files ?? [])].find((x) => x.type.startsWith('image/')); if (f && route() === '') { e.preventDefault(); take(f); } };

  // Enlace
  const url = h('input', { type: 'url', placeholder: t('link.url'), maxLength: 2000, required: true, autocomplete: 'off', spellcheck: false });
  const note = h('input', { type: 'text', maxLength: 80, placeholder: t('link.title') });
  const more = h('div', { class: 'more', hidden: true });
  const sendLink = h('button', { type: 'button', class: 'primary', disabled: true }, t('link.send'));
  let accepted = false;
  const clean = () => { const v = url.value.trim(); try { const u = new URL(v); return /^https?:$/.test(u.protocol) && !/\s/.test(v) && u.hostname ? v : null; } catch { return null; } };
  const linkArgs = () => ({ url: clean(), ...(note.value.trim() ? { title: note.value.trim() } : {}) });
  const refresh = () => {
    const ok = !!clean();
    if (ok && more.hidden) { more.hidden = false; more.replaceChildren(note, warning((v) => { accepted = v; refresh(); }), h('div', { id: 'lq' })); }
    if (ok) more.querySelector('#lq').replaceChildren(quoteBox(quote('link', linkArgs())));
    sendLink.disabled = !(ok && accepted);
  };
  url.oninput = refresh;
  url.onchange = () => { if (url.value.trim() && !clean()) toast(t('err.bad_url'), true); };
  sendLink.onclick = async () => {
    sendLink.disabled = true;
    const receipt = await sign('link', linkArgs(), t('done.link'));
    if (receipt) return go(codeOf('l', receipt.result.n));
    refresh();
  };
  const linkCard = h('section', { class: 'card tool' }, h('h2', {}, t('link.h')), url, more, sendLink, h('p', { class: 'fine' }, t('link.hint')));

  return h('div', {},
    h('section', { class: 'hero' }, h('h1', {}, t('home.title')), h('p', {}, t('home.lead')),
      h('p', { class: 'fine' }, t('cost.need') + ' ', h('a', { href: rootUrl(''), target: '_blank', rel: 'noopener' }, t('cost.get')))),
    h('div', { class: 'tools' }, photoCard, linkCard),
    h('section', { class: 'how' }, h('h2', {}, t('how.h')),
      h('div', { class: 'cols' }, [1, 2, 3].map((i) => h('div', {}, h('b', {}, t(`how.${i}h`)), h('p', {}, t(`how.${i}`)))))));
}

// ── Ficha de una foto o de un enlace ────────────────────────────────────────
const state = (title, sub) => h('section', { class: 'state' }, h('h1', {}, title), sub ? h('p', {}, sub) : null, link('', { class: 'btn' }, t('v.home')));

function facts(kind, n, card, list) {
  const op = list[0];
  const address = urlOf(codeOf(kind, n));
  return h('div', { class: 'facts' },
    h('div', { class: 'share' }, h('label', {}, t('d.link')), h('div', { class: 'row' }, h('input', { type: 'text', readOnly: true, value: address, onfocus: (e) => e.target.select() }), h('button', { type: 'button', class: 'primary', onclick: () => copy(address) }, t('d.copy')))),
    h('dl', {},
      h('dt', {}, t('d.by')), h('dd', {}, link('admin?w=' + card.by, { class: 'mono', title: card.by }, short(card.by))),
      h('dt', {}, t('d.when')), h('dd', {}, when(card.time)),
      op ? [h('dt', {}, t('d.block')), h('dd', {}, String(op.height))] : null,
      kind === 'p' && card.w ? [h('dt', {}, t('d.size')), h('dd', {}, `${card.w}×${card.h}`), h('dt', {}, t('d.weight')), h('dd', {}, t('d.kb', { n: kb(list.reduce((a, o) => a + Math.floor((o?.tx?.args?.data?.length ?? 0) / 4) * 3, 0)) }))] : null,
      h('dt', {}, t('d.op')), h('dd', {}, h('a', { class: 'mono', href: rootUrl('#/tx/' + card.tx), target: '_blank', rel: 'noopener', title: card.tx }, card.tx.slice(0, 12) + '…'))),
    list.length > 1 ? h('details', { class: 'parts' }, h('summary', {}, t('d.parts', { n: list.length })), h('p', { class: 'fine' }, t('d.parts.sub')),
      h('ol', {}, list.map((o) => h('li', {}, o ? h('a', { class: 'mono', href: rootUrl('#/tx/' + o.hash), target: '_blank', rel: 'noopener' }, String(o.hash).slice(0, 20) + '…') : '—')))) : null,
    list.length && list.every((o) => o?.receipt) ? costTable(list) : null);
}
function actions(kind, n, card, extra = []) {
  return h('div', { class: 'acts' }, extra,
    h('a', { class: 'btn danger', href: rootUrl('#/tx/' + card.tx), target: '_blank', rel: 'noopener', title: t('d.report.sub') }, t('d.report')),
    me && me === card.by ? h('button', { type: 'button', class: 'ghost', title: t('d.remove.sub'), onclick: async () => { if (await sign('remove', { kind, n }, t('v.gone'))) render(); } }, t('d.remove')) : null,
    h('p', { class: 'fine' }, t('d.report.sub')));
}

async function item({ kind, n }) {
  const entry = await node.api(`store/${(await wc.info()).store}/${kind}:${pad(n)}`);
  if (entry.hidden) return state(t('v.hidden'), t('v.hidden.sub'));
  const card = entry.value;
  if (!card) return state(t('v.none'), t('v.none.sub'));
  if (card.gone) return state(t('v.gone'));
  if (kind === 'l') {
    const op = await opOf(card.tx);
    let target = null;
    try { const u = new URL(card.url); if (/^https?:$/.test(u.protocol)) target = u; } catch { /* no es una dirección */ }
    const hiddenOp = op?.hidden;
    return h('section', { class: 'sheet link' },
      h('div', { class: 'card out' }, h('p', { class: 'fine' }, t('l.leads')),
        hiddenOp ? h('p', { class: 'dest' }, t('v.hidden')) : target ? h('p', { class: 'dest' }, target.protocol + '//', h('b', {}, target.host), target.pathname + target.search + target.hash) : h('p', { class: 'dest' }, t('l.bad')),
        card.title ? h('p', { class: 'note' }, card.title) : null,
        target && !hiddenOp ? h('a', { class: 'btn primary big', href: target.href, rel: 'noopener noreferrer nofollow' }, t('l.go', { host: target.host })) : null,
        h('p', { class: 'fine' }, t('l.care'))),
      h('div', { class: 'card' }, facts(kind, n, card, [op]), actions(kind, n, card)));
  }
  const shot = await picture(card, n);
  if (shot.why === 'hidden') return state(t('v.hidden'), t('v.hidden.sub'));
  const name = `piclink-${codeOf('p', n)}.${card.mime === 'image/jpeg' ? 'jpg' : String(card.mime).split('/')[1]}`;
  return h('section', { class: 'sheet photo' },
    h('figure', { class: 'card stage' }, shot.url ? h('img', { src: shot.url, alt: card.title || '', width: card.w, height: card.h }) : h('p', { class: 'bad' }, whyText(shot)), card.title ? h('figcaption', {}, card.title) : null),
    h('div', { class: 'card' }, facts(kind, n, card, shot.ops), actions(kind, n, card, shot.url ? [h('a', { class: 'btn', href: shot.url, download: name }, t('d.download'))] : [])));
}

// ── Listas: «Mis cosas» y la vista de revisión ──────────────────────────────
const lazy = new IntersectionObserver((seen) => { for (const e of seen) if (e.isIntersecting) { lazy.unobserve(e.target); e.target.load(); } }, { rootMargin: '300px' });
function thumb(n, card, hidden) {
  const a = link(codeOf('p', n), { class: 'thumb' });
  if (hidden || !card || card.gone) { a.append(h('span', { class: 'off' }, t(hidden ? 'v.hidden' : 'v.gone'))); return a; }
  a.title = `${card.title || codeOf('p', n)} · ${short(card.by)} · ${when(card.time)}`;
  a.load = async () => {
    const shot = await picture(card, n);
    a.prepend(shot.url ? h('img', { src: shot.url, alt: '', loading: 'lazy' }) : h('span', { class: 'off' }, whyText(shot)));
  };
  a.append(h('span', { class: 'cap' }, short(card.by)));
  lazy.observe(a);
  return a;
}
function linkRow(n, card, hidden) {
  if (hidden || !card || card.gone) return h('li', { class: 'off' }, link(codeOf('l', n), {}, codeOf('l', n)), h('span', {}, t(hidden ? 'v.hidden' : 'v.gone')));
  return h('li', {}, link(codeOf('l', n), { class: 'code' }, codeOf('l', n)), h('span', { class: 'to', title: card.url }, card.url), h('span', { class: 'fine' }, `${short(card.by)} · ${when(card.time)}`));
}
const numOf = (key) => Number(key.slice(-8));
/** Lista las fichas de un tipo, lo más reciente primero. Con wallet, solo las suyas. */
function feed(kind, wallet) {
  const box = h(kind === 'p' ? 'div' : 'ul', { class: kind === 'p' ? 'grid' : 'links' });
  const moreBtn = h('button', { type: 'button', class: 'ghost more-btn', hidden: true }, t('a.more'));
  const empty = h('p', { class: 'fine', hidden: true }, wallet ? t('m.none') : t('v.none'));
  const add = (items) => { for (const { key, value, hidden } of items) box.append(kind === 'p' ? thumb(numOf(key), value, hidden) : linkRow(numOf(key), value, hidden)); };
  (async () => {
    if (wallet) { // las claves de una wallet salen de menor a mayor: se piden todas (hasta 1.000) y se dan la vuelta
      const items = (await wc.list(`u:${wallet}:${kind}:`, undefined, 1000)).reverse();
      add(items); empty.hidden = items.length > 0;
      return;
    }
    // Todas: de cien en cien, usando como prefijo los seis primeros dígitos del número de orden.
    let block = Math.floor(((await wc.get('n:' + kind)) ?? 0) / 100);
    const page = async () => {
      moreBtn.hidden = true;
      let got = 0;
      while (block >= 0 && got < 60) { const items = (await wc.list(`${kind}:${String(block).padStart(6, '0')}`, undefined, 100)).reverse(); add(items); got += items.length; block--; }
      moreBtn.hidden = block < 0;
      empty.hidden = box.childElementCount > 0;
    };
    moreBtn.onclick = page;
    await page();
  })().catch((e) => toast(explain(e), true));
  return h('div', {}, box, empty, moreBtn);
}

function mine() {
  if (!me) return h('section', { class: 'state' }, h('h1', {}, t('m.h')), h('p', {}, t('m.ask')), h('button', { type: 'button', class: 'primary', onclick: () => $('#who').click() }, t('who.in')));
  return h('section', { class: 'lists' }, h('h1', {}, t('m.h')), h('p', { class: 'fine mono' }, me),
    h('h2', {}, t('photo.h')), feed('p', me), h('h2', {}, t('link.h')), feed('l', me));
}

async function admin() {
  const w = new URLSearchParams(location.search).get('w');
  const wallet = isWallet(w) ? w : null;
  const [np, nl] = await Promise.all([wc.get('n:p'), wc.get('n:l')]);
  const field = h('input', { type: 'search', placeholder: t('a.wallet'), value: wallet ?? '', spellcheck: false, class: 'mono' });
  const form = h('form', { class: 'filter', onsubmit: (e) => { e.preventDefault(); const v = field.value.trim(); if (v && !isWallet(v)) return toast(t('a.badw'), true); go(v ? 'admin?w=' + v : 'admin'); } },
    field, h('button', { class: 'primary' }, t('a.filter')), wallet ? link('admin', { class: 'btn' }, t('a.clear')) : null);
  return h('section', { class: 'lists' }, h('h1', {}, t('a.h')), h('p', { class: 'fine' }, t('a.lead')), form,
    h('h2', {}, wallet ? t('photo.h') : t('a.photos', { n: np ?? 0 })), feed('p', wallet),
    h('h2', {}, wallet ? t('link.h') : t('a.links', { n: nl ?? 0 })), feed('l', wallet));
}

// ── Arranque ────────────────────────────────────────────────────────────────
const route = () => decodeURIComponent(location.pathname.slice(BASE.length)).replace(/\/+$/, '');
let turn = 0;
async function render() {
  const mineTurn = ++turn;
  const r = route();
  document.onpaste = null;
  const code = parseCode(r);
  let view;
  try {
    if (r === '') view = home();
    else if (r === 'mio') view = mine();
    else {
      $('#view').replaceChildren(h('p', { class: 'busy' }, t('v.loading')));
      view = r === 'admin' ? await admin() : code ? await item(code) : state(t('v.none'), t('v.none.sub'));
    }
  } catch (e) { view = e.code === 'hidden' ? state(t('v.hidden'), t('v.hidden.sub')) : state(t('v.none'), explain(e)); }
  if (mineTurn !== turn) return; // se ha navegado a otra parte mientras cargaba
  $('#view').replaceChildren(view);
  document.querySelectorAll('nav a[data-go]').forEach((a) => a.classList.toggle('on', a.dataset.go === r));
  window.scrollTo(0, 0);
}

const info = await wc.info();
// Con dominio propio la app está en la raíz; si no, dentro de la ruta del nodo (…/piclink/ o …/s1f…/).
BASE = info.name === location.host ? '/' : '/' + location.pathname.split('/')[1] + '/';
S = await wc.status();
for (const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
$('#foot-net').href = rootUrl('');
$('#foot-doc').href = rootUrl('#/docs/16-datos-personales');
for (const a of document.querySelectorAll('a[data-go]')) a.href = BASE + a.dataset.go;
paintWho();
render();

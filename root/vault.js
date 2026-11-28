// Bóveda de wallets: vive cifrada en este navegador con la contraseña maestra (PBKDF2 + AES-GCM).
// Contiene la frase de 24 palabras (de la que se derivan cuentas) y las wallets importadas con su clave.
// Una wallet de Ledger (origin: 'ledger') solo tiene dirección, número de cuenta y etiqueta: su clave está en el
// aparato y nunca pasa por aquí.
import * as wc from '/_/client.js';
import * as hd from './hd.js';

const KEY = 'wc.vault';
const LIST = 'wc.wallets';
const ACTIVE = 'wc.active';
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } },
};
const b64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

/** Lista pública (sin claves) de las wallets guardadas: se puede mostrar sin contraseña. */
export const wallets = () => store.get(LIST, []);
export const exists = () => !!store.get(KEY);
export const remembered = () => store.get(ACTIVE, null);
export const remember = (address) => store.set(ACTIVE, address);
export const empty = () => ({ phrase: null, next: 0, wallets: [] });

async function keyFrom(password, salt) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 310_000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function seal(password, obj) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyFrom(password, salt), new TextEncoder().encode(JSON.stringify(obj)));
  return { salt: b64(salt), iv: b64(iv), data: b64(data) };
}
async function unseal(password, box) {
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, await keyFrom(password, unb64(box.salt)), unb64(box.data));
  return JSON.parse(new TextDecoder().decode(plain));
}

/** Abre la bóveda. Lanza si la contraseña no es correcta. */
export async function open(password) {
  const box = store.get(KEY);
  if (!box) return empty();
  const v = await unseal(password, box);
  // Formato antiguo: una lista de wallets sin frase.
  return Array.isArray(v) ? { phrase: null, next: 0, wallets: v.map((w) => ({ ...w, origin: 'clave' })) } : v;
}

export async function save(password, v) {
  store.set(KEY, { v: 2, ...(await seal(password, v)) });
  store.set(LIST, v.wallets.map(({ label, address, origin, index }) => ({ label, address, origin, index })));
}

function add(v, w) {
  if (v.wallets.some((x) => x.address === w.address)) throw new Error('duplicate');
  v.wallets.push(w);
  return w;
}

/** Nueva cuenta derivada de la frase de la bóveda. */
export async function deriveNext(v, label) {
  const w = await wc.walletFromSecret(await hd.accountSecret(v.phrase, v.next));
  const entry = add(v, { label, ...w, origin: 'frase', index: v.next });
  v.next += 1;
  return entry;
}

/** Cuenta de un Ledger: se guarda su dirección y su número de cuenta (m/44'/7765'/index'/0'), sin clave. */
export function addLedger(v, { label, address, index }) {
  if (!ADDRESS.test(address) || !Number.isInteger(index) || index < 0 || index > 0x7fffffff) throw new Error('bad_ledger');
  return add(v, { label, address, origin: 'ledger', index });
}
const ADDRESS = /^w[0-9a-f]{64}$/;

/** Wallet suelta, a partir de su clave privada. */
export async function addKey(v, label, secret) {
  return add(v, { label, ...(await wc.walletFromSecret(secret)), origin: 'clave' });
}

/**
 * Recupera las cuentas de una frase: la primera siempre, y las siguientes mientras tengan actividad en la red.
 * Si la bóveda no tenía frase, esta pasa a ser la suya; si ya tenía otra, las cuentas entran como wallets sueltas.
 */
export async function restore(v, phrase, inUse, labelFor = (n) => `${n}`) {
  phrase = hd.normalize(phrase);
  const adopt = !v.phrase || v.phrase === phrase;
  const added = [];
  for (let n = 0; n < 20; n++) {
    const w = await wc.walletFromSecret(await hd.accountSecret(phrase, n));
    if (n > 0 && !(await inUse(w.address))) break;
    if (!v.wallets.some((x) => x.address === w.address)) {
      added.push(add(v, { label: labelFor(n + 1), ...w, origin: adopt ? 'frase' : 'clave', ...(adopt ? { index: n } : {}) }));
    }
    if (adopt) v.next = Math.max(v.next, n + 1);
  }
  if (adopt) v.phrase = phrase;
  return added;
}

// ── Copia de seguridad: un fichero JSON cifrado con una contraseña de exportación ──
export async function backup(exportPassword, v) {
  return JSON.stringify({ webchain: 'backup', version: 1, created: new Date().toISOString(), wallets: v.wallets.length, ...(await seal(exportPassword, v)) }, null, 2);
}

export async function readBackup(text, exportPassword) {
  let box;
  try { box = JSON.parse(text); } catch { throw new Error('not_backup'); }
  if (box?.webchain !== 'backup' || !box.data) throw new Error('not_backup');
  try { return await unseal(exportPassword, box); } catch { throw new Error('bad_password'); }
}

/**
 * Incorpora a la bóveda lo que trae una copia. Devuelve { added: wallets nuevas, skipped: cuentas de Ledger que traía }.
 * La dirección de cada wallet se recalcula SIEMPRE desde su clave: la que trae el fichero no se da por buena. Si no
 * coincide con la que sale de la clave, o la clave no vale, esa entrada se descarta (una copia manipulada podía
 * mostrar una dirección y firmar con la clave de otra).
 */
export async function merge(v, incoming) {
  const samePhrase = !v.phrase || v.phrase === incoming.phrase;
  if (samePhrase && incoming.phrase) { v.phrase = incoming.phrase; v.next = Math.max(v.next, incoming.next ?? 0); }
  let added = 0, skipped = 0;
  for (const w of Array.isArray(incoming.wallets) ? incoming.wallets : []) {
    // Una cuenta de Ledger no trae clave con la que recalcular su dirección, así que una copia no puede demostrar
    // que esa dirección sea del aparato: una copia manipulada colaba una dirección ajena como «tu Ledger» (y se
    // habría dado para recibir). No se copian: se vuelven a añadir con el asistente, que pregunta al aparato.
    if (w?.origin === 'ledger') { skipped += 1; continue; }
    let real;
    try { real = await wc.walletFromSecret(w.secret); } catch { continue; }
    if (real.address !== w.address || v.wallets.some((x) => x.address === real.address)) continue;
    const fromPhrase = w.origin === 'frase' && samePhrase && Number.isSafeInteger(w.index);
    v.wallets.push({ label: String(w.label ?? '').slice(0, 30) || 'Wallet', address: real.address, secret: real.secret, origin: fromPhrase ? 'frase' : 'clave', ...(fromPhrase ? { index: w.index } : {}) });
    added += 1;
  }
  return { added, skipped };
}

// ── Sello personal ──────────────────────────────────────────────────────────
// Tres símbolos que solo la web real del nodo puede mostrar (las apps corren aisladas y no pueden leerlos).
// Aparecen cada vez que se pide la contraseña maestra: si no están, o son otros, es una pantalla falsa.
const SEALS = ['🦊', '🌵', '🚀', '🍋', '🐙', '🌙', '🎈', '🍄', '🦉', '⚓', '🌻', '🧩', '🥝', '🪁', '🐢', '🔔', '🍉', '🦜', '⛵', '🎲', '🧭', '🪴', '🐝', '🍒'];
export function newSeal() {
  const pick = new Set();
  while (pick.size < 3) pick.add(SEALS[crypto.getRandomValues(new Uint8Array(1))[0] % SEALS.length]);
  const seal = [...pick].join(' ');
  store.set('wc.seal', seal);
  return seal;
}
export const mySeal = () => store.get('wc.seal', null) ?? newSeal();

// ── Sesión ──────────────────────────────────────────────────────────────────
// La wallet en uso sigue desbloqueada en esta pestaña durante un rato sin usarla, para no pedir la contraseña en
// cada operación ni en cada recarga. Se guarda solo en la pestaña (sessionStorage) y se borra al bloquear o cerrarla.
// El plazo se hace cumplir en dos sitios, no solo al cargar la página: cada vez que se va a usar la wallet
// (`ensureActive`) y con un temporizador mientras la pestaña sigue abierta (`app.js`). Antes solo se miraba al
// cargar: con la pestaña abierta, la wallet seguía firmando sin contraseña indefinidamente.
const SESSION = 'wc.session';
export const SESSION_MINUTES = 15;
export function saveSession(w) {
  try {
    if (w) sessionStorage.setItem(SESSION, JSON.stringify({ w, until: Date.now() + SESSION_MINUTES * 60_000 }));
    else sessionStorage.removeItem(SESSION);
  } catch { /* sin almacenamiento de sesión */ }
}
/** ¿Ha pasado el plazo de la wallet desbloqueada en esta pestaña? (También si no hay ninguna.) */
export function sessionExpired() {
  try { const s = JSON.parse(sessionStorage.getItem(SESSION)); return !s || s.until < Date.now(); } catch { return true; }
}
export function loadSession() {
  try {
    const s = JSON.parse(sessionStorage.getItem(SESSION));
    if (!s || s.until < Date.now() || !wallets().some((x) => x.address === s.w.address)) { sessionStorage.removeItem(SESSION); return null; }
    saveSession(s.w); // usarla renueva el plazo
    return s.w;
  } catch { return null; }
}

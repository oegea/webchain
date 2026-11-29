// Librería cliente de webchain. Cada nodo la sirve en /_/client.js; funciona en navegador y en Node.
//   import * as wc from '/_/client.js'
//   await wc.list('prefijo')                 → lee del almacén del servicio (gratis)
//   await wc.request('metodo', { ... })      → pide a la wallet del usuario que firme una escritura
const inBrowser = typeof location !== 'undefined';
const HOSTED = typeof __WC__ !== 'undefined' ? __WC__ : null; // lo inyecta el nodo cuando la app se sirve en un dominio propio
// De dónde se leen los datos: el sitio que sirve esta librería (la página de una app corre en un origen aislado,
// así que no vale location.origin).
export const rootOrigin = inBrowser ? new URL(import.meta.url).origin : '';
// Dónde vive la wallet del usuario: el nodo. Coincide con lo anterior salvo en un dominio propio.
export const walletOrigin = HOSTED ? HOSTED.wallet : rootOrigin;
const enc = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const unhex = (s) => new Uint8Array(s.match(/../g).map((b) => parseInt(b, 16)));
const b64u = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

export function canonical(v) {
  if (Array.isArray(v)) return '[' + v.map(canonical).join(',') + ']';
  if (v && typeof v === 'object') {
    return '{' + Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => JSON.stringify(k) + ':' + canonical(v[k])).join(',') + '}';
  }
  return JSON.stringify(v ?? null);
}

export async function sha256(data) {
  return hex(await crypto.subtle.digest('SHA-256', typeof data === 'string' ? enc.encode(data) : data));
}

export function toBase64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

// ── Wallets (ed25519) ───────────────────────────────────────────────────────

export async function newWallet() {
  const pair = await crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify']);
  const jwk = await crypto.subtle.exportKey('jwk', pair.privateKey);
  return { address: 'w' + hex(unb64u(jwk.x)), secret: jwk.d };
}

/** Reconstruye una wallet a partir de su clave privada. */
export async function walletFromSecret(secret) {
  const seed = unb64u(secret.trim());
  if (seed.length !== 32) throw new Error('bad_secret');
  const pkcs8 = new Uint8Array([...unhex('302e020100300506032b657004220420'), ...seed]);
  const key = await crypto.subtle.importKey('pkcs8', pkcs8, { name: 'Ed25519' }, true, ['sign']);
  const jwk = await crypto.subtle.exportKey('jwk', key);
  return { address: 'w' + hex(unb64u(jwk.x)), secret: b64u(seed) };
}

export async function signTx(chain, { service, method, args = {}, nonce, blob, value }, wallet) {
  const key = await crypto.subtle.importKey('jwk', { kty: 'OKP', crv: 'Ed25519', x: b64u(unhex(wallet.address.slice(1))), d: wallet.secret }, { name: 'Ed25519' }, false, ['sign']);
  const body = { chain, service, method, args, from: wallet.address, nonce, value: value || undefined };
  const sig = hex(await crypto.subtle.sign({ name: 'Ed25519' }, key, enc.encode(canonical(body))));
  const tx = { service, method, args, from: wallet.address, nonce, sig };
  if (value) tx.value = value; // pago adjunto, en unidades mínimas
  if (blob) tx.blob = blob;
  return tx;
}

// ── API del nodo ────────────────────────────────────────────────────────────

export function connect(base = rootOrigin) {
  const api = async (path, body) => {
    const res = await fetch(`${base}/_/api/${path}`, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : undefined);
    const data = await res.json();
    // Los errores de la red son códigos estables (data.error) con datos (data.detail); quien llama los traduce.
    if (!res.ok) throw Object.assign(new Error(data.error ?? `HTTP ${res.status}`), { code: data.error, detail: data.detail });
    return data;
  };
  let chain;
  return {
    api,
    status: () => api('status'),
    account: (address) => api('account/' + address),
    get: async (key, s) => (await api(`store/${s ?? (await info()).store}/${encodeURIComponent(key)}`)).value,
    list: async (prefix = '', s, limit = 200) => (await api(`store/${s ?? (await info()).store}?prefix=${encodeURIComponent(prefix)}&limit=${limit}`)).items,
    /** Firma y envía una llamada a la lógica de un servicio. Devuelve el recibo cuando el bloque es definitivo. */
    async call(wallet, svc, method, args = {}, blob, value) {
      chain ??= (await api('status')).chain;
      const { next } = await api('account/' + wallet.address);
      const out = await api('tx', { tx: await signTx(chain, { service: svc, method, args, nonce: next, blob, value }, wallet) });
      if (out.pending) throw Object.assign(new Error('pending'), { code: 'pending' });
      return out;
    },
  };
}

const node = connect();

// Qué servicio es esta página: el primer tramo de la ruta (nodo/<nombre>/...). Sin tramo, el root.
let self;
export function info() {
  self ??= (async () => {
    if (HOSTED) return { service: HOSTED.service, store: HOSTED.store, name: location.host };
    const seg = inBrowser ? location.pathname.split('/')[1] : '';
    const r = seg ? await node.api('resolve/' + encodeURIComponent(seg)) : null;
    return r?.service ? { service: r.service, store: r.store, name: seg } : { service: 'root', store: 'root', name: '' };
  })();
  return self;
}

export const get = (key, s) => node.get(key, s);
export const list = (prefix, s, limit) => node.list(prefix, s, limit);
export const status = () => node.status();

// ── Para apps: hablar con la wallet del usuario (una ventana del servicio root) ──

/** Unidades mínimas por token, y conversión: tokens(2.5) → 2500000. Los importes viajan siempre en unidades. */
export const UNIT = 1_000_000;
export const tokens = (n) => Math.round(Number(n) * UNIT);
export const balance = async (account) => (await node.account(account ?? (await info()).service)).balance;

// Abre la ventana de la wallet, le envía una petición y espera su respuesta. Debe invocarse desde un clic.
function askWallet(build) {
  const popup = window.open(`${walletOrigin}/?sign=1`, 'webchain-wallet', 'width=480,height=720');
  return new Promise((resolve, reject) => {
    if (!popup) return reject(Object.assign(new Error('popup_blocked'), { code: 'popup_blocked' }));
    const id = crypto.randomUUID();
    const onMessage = async (ev) => {
      if (ev.source !== popup || ev.origin !== walletOrigin) return;
      if (ev.data?.type === 'webchain-ready') popup.postMessage({ id, ...(await build()) }, walletOrigin);
      if (ev.data?.type === 'webchain-result' && ev.data.id === id) {
        cleanup();
        if (ev.data.ok) resolve(ev.data); else reject(Object.assign(new Error(ev.data.error), { code: ev.data.error }));
      }
    };
    const watch = setInterval(() => { if (popup.closed) { cleanup(); reject(Object.assign(new Error('cancelled'), { code: 'cancelled' })); } }, 500);
    const cleanup = () => { clearInterval(watch); window.removeEventListener('message', onMessage); };
    window.addEventListener('message', onMessage);
  });
}

/**
 * Pide al usuario que firme una operación de la lógica de este servicio.
 *   await wc.request('sign', { msg })                              → guarda algo
 *   await wc.request('join', {}, { value: wc.tokens(2) })          → con un pago adjunto de 2 tokens
 * Devuelve el recibo, con "from": la wallet que firmó.
 */
export async function request(method, args = {}, opts = {}) {
  if (typeof opts === 'string') opts = { service: opts };
  const r = await askWallet(async () => ({ type: 'webchain-sign', service: opts.service ?? (await info()).service, method, args, value: opts.value || undefined }));
  return { ...r.receipt, from: r.from };
}

/**
 * Pide al usuario que firme varias operaciones de una vez: una sola ventana y una sola contraseña (ADR 0054).
 *   await wc.requestAll([{ method: 'part', args: { … } }, { method: 'photo', args: { … } }])
 * La ventana enseña todas, con lo que consumen en total. Se envían en el orden dado. Devuelve
 * { from, receipts, error }: los recibos de las que llegaron a confirmarse (en su posición) y, si se paró antes
 * de acabar, el código del motivo. Una operación que la lógica rechaza no detiene las que ya estaban enviadas.
 */
export async function requestAll(ops, opts = {}) {
  if (typeof opts === 'string') opts = { service: opts };
  const r = await askWallet(async () => ({ type: 'webchain-sign', service: opts.service ?? (await info()).service, batch: ops.map((o) => ({ method: o.method, args: o.args ?? {}, value: o.value || undefined })) }));
  return { from: r.from, receipts: r.receipts, error: r.error ?? null };
}

/** Pide al usuario que diga con qué wallet está. Devuelve { address }. No firma ni cuesta nada. */
export async function account() {
  const r = await askWallet(async () => ({ type: 'webchain-account', service: (await info()).service }));
  return { address: r.address };
}

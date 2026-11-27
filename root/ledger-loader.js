// Instalar una app en un Ledger desde la web: el «canal seguro» del panel del aparato y el envío del guion de carga.
//
// Hace lo mismo que la herramienta oficial de Ledger (`python -m ledgerblue.runScript --scp`, versión 0.1.58), orden
// por orden; está escrito a partir de su código (`deployed.py`, `hexLoader.py`, `runScript.py`) y de
// ledger/INSTALL-RESEARCH.md, sección 2. No usa ningún secreto de Ledger ni de la red:
//
//   1. La web crea dos claves al azar (una «maestra» y una efímera) y se las presenta al aparato. Como la maestra no
//      es de Ledger, EL APARATO PREGUNTA AL USUARIO si permite este instalador («Allow unsafe manager»).
//   2. El aparato responde con su clave efímera; con ella y la nuestra, ambos calculan el mismo secreto (ECDH).
//   3. Cada línea del guion (`webchain.apdu`: borrar la versión anterior, crear la app, cargar el código a trozos,
//      confirmar) viaja cifrada y autenticada con claves que salen de ese secreto.
//   4. Al confirmar, EL APARATO ENSEÑA la app y su identificador y PIDE EL PIN. Nada se instala sin eso.
//
// Lo que protege al usuario no es este canal (la app es pública) sino lo que el aparato le enseña y le pide.
// Este módulo no comprueba que el aparato sea un Ledger auténtico: la herramienta oficial tampoco lo hace.
//
// Trabaja sobre un «transporte» ({ exchange(apdu) → respuesta con los 2 bytes de estado }), como `ledger.js`.
// Se prueba contra un panel simulado (test/bolos-simulado.mjs) al que también se conecta la herramienta oficial.
import { LedgerError, hex } from './ledger.js';
import * as k1 from './secp256k1.js';

/** Identificador de cada modelo para el cargador. Solo el Nano S Plus tiene app. */
export const TARGET_ID = { nanosp: 0x33100004 };
const CLA = 0xe0;
const MAC_LEN = 14;
const ORDER = 0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141n;

const concat = (...parts) => { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out; };
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const sha256 = async (bytes) => new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
const u32 = (n) => new Uint8Array([n >>> 24, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff]);

// Qué significa cada estado del panel al instalar (los de `ledgerblue/comm.py` y los del sistema del aparato).
const STATUS = {
  0x5515: 'locked',
  0x6985: 'install_rejected', 0x5501: 'install_rejected',
  0x511f: 'firmware',
  0x5120: 'no_sideload',
  0x6a84: 'no_space', 0x6a85: 'no_space', 0x5102: 'no_space',
  0x6d00: 'not_dashboard', 0x6e00: 'not_dashboard', 0x6d02: 'not_dashboard',
  0x6484: 'wrong_target', 0x6814: 'wrong_target',
};
const failure = (sw) => new LedgerError(STATUS[sw] ?? 'unknown', { sw: sw.toString(16).padStart(4, '0') });

/** Envía una orden al panel. Devuelve los datos; lanza LedgerError si el estado no es 0x9000. */
async function send(transport, ins, p1, data = new Uint8Array(0), cla = CLA) {
  if (data.length > 255) throw new LedgerError('channel', { why: 'length' });
  const out = await transport.exchange(concat([cla, ins, p1, 0, data.length], data));
  if (out.length < 2) throw new LedgerError('unknown', { sw: '----' });
  const sw = (out[out.length - 2] << 8) | out[out.length - 1];
  if (sw !== 0x9000) throw failure(sw);
  return out.slice(0, -2);
}

// ── El guion ────────────────────────────────────────────────────────────────
/**
 * Lee el guion de carga (texto, una orden en hexadecimal por línea, como lo genera `ledgerblue.loadApp --offline`)
 * y devuelve los datos de cada orden. Solo admite lo que un guion de carga lleva: órdenes `E0 00 00 00 Lc datos`.
 */
export function parseScript(text) {
  const lines = [];
  for (const raw of String(text).split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (!/^([0-9a-f]{2})+$/i.test(line)) throw new LedgerError('bad_script');
    const b = new Uint8Array(line.match(/../g).map((x) => parseInt(x, 16)));
    if (b.length < 6 || b[0] !== CLA || b[1] || b[2] || b[3] || b[4] !== b.length - 5) throw new LedgerError('bad_script');
    lines.push(b.slice(5));
  }
  if (!lines.length) throw new LedgerError('bad_script');
  return lines;
}

// ── El panel, sin canal ─────────────────────────────────────────────────────
/** Modelo exacto y firmware, con la orden `E0 01` del panel (no pide nada al usuario). Solo vale en el panel. */
export async function deviceInfo(transport) {
  const d = await send(transport, 0x01, 0);
  if (d.length < 5) throw new LedgerError('unknown', { sw: 'fmt' });
  const targetId = ((d[0] << 24) | (d[1] << 16) | (d[2] << 8) | d[3]) >>> 0;
  return { targetId, firmware: String.fromCharCode(...d.slice(5, 5 + d[4])) };
}

/**
 * Pide al panel que abra una app por su nombre (`E0 D8`). El aparato pregunta al usuario; al abrirla se reconecta
 * por USB, así que lo normal es que esta orden termine con «disconnected».
 */
export const requestOpen = (transport, name) => send(transport, 0xd8, 0, new TextEncoder().encode(name));

// ── El canal seguro ─────────────────────────────────────────────────────────
// AES-CBC sin relleno con WebCrypto, que siempre añade el suyo: al cifrar se descarta el bloque de más; al descifrar
// se le da ese bloque ya cifrado para que lo acepte.
const aesKey = (bytes) => crypto.subtle.importKey('raw', bytes, 'AES-CBC', false, ['encrypt', 'decrypt']);
async function cbcEncrypt(key, iv, data) {
  return new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-CBC', iv }, key, data)).slice(0, data.length);
}
async function cbcDecrypt(key, iv, data) {
  const pad = await cbcEncrypt(key, data.slice(-16), new Uint8Array(16).fill(16));
  return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-CBC', iv }, key, concat(data, pad)));
}

/** Clave i del canal: SHA-256 de la clave pública de d = SHA-256(i || reintento || secreto); sus 16 primeros bytes. */
async function deriveKey(secret, index) {
  for (let retry = 0; retry < 256; retry++) {
    const d = await sha256(concat(u32(index), [retry], secret));
    if (BigInt('0x' + hex(d)) < ORDER && k1.validKey(d)) return (await sha256(k1.publicKey(d))).slice(0, 16);
  }
  throw new LedgerError('channel', { why: 'key' });
}

/**
 * La capa de registros del canal: cifra lo que sale y comprueba y descifra lo que entra. Cada sentido encadena su
 * vector de una orden a la siguiente, así que las órdenes no se pueden reordenar ni repetir.
 * `secret` es el secreto ECDH (32 bytes). Se exporta para compararla con la herramienta oficial en las pruebas.
 */
export async function records(secret) {
  const enc = await aesKey(await deriveKey(secret, 0)), mac = await aesKey(await deriveKey(secret, 1));
  let encIv = new Uint8Array(16), macIv = new Uint8Array(16);
  return {
    async wrap(data) {
      const padded = new Uint8Array((Math.floor(data.length / 16) + 1) * 16);
      padded.set(data); padded[data.length] = 0x80;
      const c = await cbcEncrypt(enc, encIv, padded);
      encIv = c.slice(-16);
      macIv = (await cbcEncrypt(mac, macIv, c)).slice(-16);
      return concat(c, macIv.slice(-MAC_LEN));
    },
    async unwrap(data) {
      if (data.length === 0) return data; // respuesta sin datos: no hay nada que comprobar
      if (data.length < 16 + MAC_LEN || (data.length - MAC_LEN) % 16) throw new LedgerError('channel', { why: 'length' });
      const c = data.slice(0, -MAC_LEN);
      macIv = (await cbcEncrypt(mac, macIv, c)).slice(-16);
      if (!same(macIv.slice(-MAC_LEN), data.slice(-MAC_LEN))) throw new LedgerError('channel', { why: 'mac' });
      const plain = await cbcDecrypt(enc, encIv, c);
      encIv = c.slice(-16);
      let end = plain.length - 1;
      while (end >= 0 && plain[end] !== 0x80) end--;
      if (end < 0) throw new LedgerError('channel', { why: 'padding' });
      return plain.slice(0, end);
    },
  };
}

// Certificado que entiende el aparato: [longitud][clave pública][longitud][firma].
const certificate = (pub, sig) => concat([pub.length], pub, [sig.length], sig);
// Certificado que da el aparato: [longitud][cabecera][longitud][clave pública][longitud][firma].
function readCertificate(c) {
  const parts = [];
  for (let at = 0; parts.length < 3; ) {
    const len = c[at];
    if (len === undefined || at + 1 + len > c.length) throw new LedgerError('channel', { why: 'certificate' });
    parts.push(c.slice(at + 1, at + 1 + len));
    at += 1 + len;
  }
  return { header: parts[0], publicKey: parts[1], signature: parts[2] };
}

/**
 * Abre el canal seguro con el panel del aparato (`getDeployedSecretV2` de ledgerblue). Devuelve la capa de registros.
 * `onAsk()` se llama justo antes de la orden en la que el aparato pregunta al usuario si permite el instalador.
 */
export async function openChannel(transport, targetId, { onAsk } = {}) {
  await send(transport, 0x04, 0, u32(targetId));
  const nonce = crypto.getRandomValues(new Uint8Array(8));
  const auth = await send(transport, 0x50, 0, nonce);
  if (auth.length < 12) throw new LedgerError('channel', { why: 'nonce' });
  const deviceNonce = auth.slice(4, 12);

  // La clave «maestra» se firma a sí misma; con ella se firma la efímera, atada a los dos números al azar.
  const master = k1.randomKey(), masterPub = k1.publicKey(master);
  await send(transport, 0x51, 0x00, certificate(masterPub, await k1.sign(master, concat([0x01], masterPub))));
  const ephemeral = k1.randomKey(), ephemeralPub = k1.publicKey(ephemeral);
  onAsk?.();
  await send(transport, 0x51, 0x80, certificate(ephemeralPub, await k1.sign(master, concat([0x11], nonce, deviceNonce, ephemeralPub))));

  // El aparato da dos certificados: el de su clave y el de su clave efímera, firmado con la anterior y atado a los
  // mismos números. El primero lo firma el fabricante; no se comprueba (ver la cabecera de este fichero).
  const device = readCertificate(await send(transport, 0x52, 0x00));
  const session = readCertificate(await send(transport, 0x52, 0x80));
  let ok = false;
  try { ok = await k1.verify(device.publicKey, concat([0x12], deviceNonce, nonce, session.publicKey), session.signature); } catch { ok = false; }
  if (!ok) throw new LedgerError('channel', { why: 'certificate' });
  await send(transport, 0x53, 0);
  let secret;
  try { secret = await k1.ecdh(ephemeral, session.publicKey); } catch { throw new LedgerError('channel', { why: 'certificate' }); }
  return records(secret);
}

/**
 * Envía el guion por el canal, una orden tras otra. `onStep(hechas, total)` avisa antes de cada una: alguna espera
 * a que el usuario responda en el aparato (confirmar la app, PIN) y tarda lo que él tarde.
 */
export async function runScript(transport, channel, lines, { onStep } = {}) {
  for (let i = 0; i < lines.length; i++) {
    onStep?.(i, lines.length);
    await channel.unwrap(await send(transport, 0x00, 0, await channel.wrap(lines[i])));
  }
  onStep?.(lines.length, lines.length);
}

/**
 * Instala en el aparato la app que describe `script` (el texto de `webchain.apdu`).
 * `on` recibe { stage: 'channel' | 'allow' | 'load', done, total } para pintar el avance.
 */
export async function install(transport, script, { targetId = TARGET_ID.nanosp, on = () => {} } = {}) {
  const lines = parseScript(script);
  on({ stage: 'channel', done: 0, total: lines.length });
  const channel = await openChannel(transport, targetId, { onAsk: () => on({ stage: 'allow', done: 0, total: lines.length }) });
  await runScript(transport, channel, lines, { onStep: (done, total) => on({ stage: 'load', done, total }) });
}

/** Quita del aparato la app de ese nombre (lo mismo que `ledgerblue.deleteApp`). */
export async function remove(transport, name, { targetId = TARGET_ID.nanosp, on = () => {} } = {}) {
  const bytes = new TextEncoder().encode(name);
  on({ stage: 'channel', done: 0, total: 1 });
  const channel = await openChannel(transport, targetId, { onAsk: () => on({ stage: 'allow', done: 0, total: 1 }) });
  await runScript(transport, channel, [concat([0x0c, bytes.length], bytes)], { onStep: (done, total) => on({ stage: 'load', done, total }) });
}

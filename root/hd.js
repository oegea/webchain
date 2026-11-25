// Frase de recuperación de 24 palabras (BIP-39) y derivación de cuentas ed25519 (SLIP-0010),
// el mismo esquema que usan Ledger y las wallets de Solana. De una sola frase salen todas las cuentas:
//   cuenta n  →  m/44'/7765'/n'/0'
import { WORDS } from './wordlist.js';

const enc = new TextEncoder();
const COIN = 7765;
const bits = (bytes) => [...bytes].map((b) => b.toString(2).padStart(8, '0')).join('');
const b64u = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export const normalize = (phrase) => phrase.normalize('NFKD').toLowerCase().trim().split(/\s+/).join(' ');

async function toMnemonic(entropy) {
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', entropy));
  const all = bits(entropy) + bits(hash).slice(0, entropy.length / 4);
  return all.match(/.{11}/g).map((b) => WORDS[parseInt(b, 2)]).join(' ');
}

export const newMnemonic = () => toMnemonic(crypto.getRandomValues(new Uint8Array(32)));

/** Devuelve null si la frase es válida, o { code, … } con el motivo (la interfaz lo traduce). */
export async function checkMnemonic(phrase) {
  const words = normalize(phrase).split(' ');
  if (![12, 15, 18, 21, 24].includes(words.length)) return { code: 'length', n: words.length };
  const unknown = words.find((w) => !WORDS.includes(w));
  if (unknown) return { code: 'unknown', word: unknown };
  const all = words.map((w) => WORDS.indexOf(w).toString(2).padStart(11, '0')).join('');
  const entropyBits = (words.length * 11 * 32) / 33;
  const entropy = new Uint8Array(all.slice(0, entropyBits).match(/.{8}/g).map((b) => parseInt(b, 2)));
  return (await toMnemonic(entropy)) === words.join(' ') ? null : { code: 'checksum' };
}

export async function mnemonicToSeed(phrase) {
  const key = await crypto.subtle.importKey('raw', enc.encode(normalize(phrase)), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode('mnemonic'), iterations: 2048, hash: 'SHA-512' }, key, 512));
}

async function hmac512(key, data) {
  const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-512' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, data));
}

/** Clave privada (32 bytes) de una ruta de índices endurecidos. */
export async function derivePath(seed, path) {
  let I = await hmac512(enc.encode('ed25519 seed'), seed);
  for (const index of path) {
    const data = new Uint8Array(37);
    data.set(I.slice(0, 32), 1);
    new DataView(data.buffer).setUint32(33, (index + 0x80000000) >>> 0);
    I = await hmac512(I.slice(32), data);
  }
  return I.slice(0, 32);
}

/** Clave privada de la cuenta n de una frase, en el formato de las wallets de webchain. */
export async function accountSecret(phrase, n) {
  return b64u(await derivePath(await mnemonicToSeed(phrase), [44, COIN, n, 0]));
}

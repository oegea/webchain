// Las claves que la CLI guarda en disco (la de cada nodo y las wallets de `wallets/`), cifradas con una contraseña.
//
// En el fichero quedan a la vista la dirección (es pública) y los parámetros del cifrado; la clave privada va
// cifrada con AES-256-GCM, con una clave derivada de la contraseña con scrypt. La dirección entra como dato
// autenticado: no se puede cambiar la dirección de un fichero sin que deje de abrirse.
//
// Con esto, quien consiga el disco o una copia de seguridad no tiene las claves: hace falta la contraseña, que solo
// está en la memoria del proceso mientras se usa.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './files.js';

const KDF = { N: 1 << 15, r: 8, p: 1 }; // ~100 ms y 32 MB por intento: caro de probar a millones
const derive = (password, salt, { N, r, p }) => crypto.scryptSync(password.normalize('NFKC'), salt, 32, { N, r, p, maxmem: 256 * 1024 * 1024 });

export const isSealed = (w) => !!w && typeof w === 'object' && !!w.sealed;

/** { address, secret } → { address, sealed }: lo que se guarda en disco. */
export function seal(wallet, password) {
  const salt = crypto.randomBytes(16), iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', derive(password, salt, KDF), iv);
  cipher.setAAD(Buffer.from(wallet.address, 'utf8'));
  const data = Buffer.concat([cipher.update(wallet.secret, 'utf8'), cipher.final()]);
  return { address: wallet.address, sealed: { v: 1, kdf: 'scrypt', ...KDF, salt: salt.toString('base64'), iv: iv.toString('base64'), tag: cipher.getAuthTag().toString('base64'), data: data.toString('base64') } };
}

// Lo que se admite de un fichero cifrado: exactamente lo que escribe `seal`, con el coste de scrypt dentro de un
// margen. El fichero es un dato que viene de disco: sin esto, uno manipulado podía pedir horas de cálculo al abrirlo.
const B64 = /^[A-Za-z0-9+/]{1,8192}={0,2}$/;
function wellFormed(stored) {
  const s = stored.sealed;
  const cost = Number.isInteger(s.N) && s.N >= 1 << 14 && s.N <= 1 << 17 && (s.N & (s.N - 1)) === 0 && s.r === 8 && s.p === 1;
  return typeof stored.address === 'string' && s.v === 1 && s.kdf === 'scrypt' && cost && [s.salt, s.iv, s.tag, s.data].every((x) => typeof x === 'string' && B64.test(x));
}

/**
 * { address, sealed } → { address, secret }. Lanza Error('bad_password') si la contraseña no es la suya y
 * Error('bad_format') si el fichero no es uno de los que escribe `seal`.
 */
export function unseal(stored, password) {
  if (!isSealed(stored)) return stored; // fichero anterior a este cifrado: ya está en claro
  const s = stored.sealed;
  if (!wellFormed(stored)) throw new Error('bad_format');
  try {
    const decipher = crypto.createDecipheriv('aes-256-gcm', derive(password, Buffer.from(s.salt, 'base64'), { N: s.N, r: s.r, p: s.p }), Buffer.from(s.iv, 'base64'));
    decipher.setAAD(Buffer.from(stored.address, 'utf8'));
    decipher.setAuthTag(Buffer.from(s.tag, 'base64'));
    return { address: stored.address, secret: Buffer.concat([decipher.update(Buffer.from(s.data, 'base64')), decipher.final()]).toString('utf8') };
  } catch { throw new Error('bad_password'); }
}

/** Lee una wallet de un fichero y la abre (para pruebas y herramientas). */
export const openWalletFile = (file, password) => unseal(JSON.parse(fs.readFileSync(file, 'utf8')), password);

// ── Cambiar la contraseña de varias claves: todas o ninguna ───────────────────
// Recifrar es escribir un fichero por clave. Si el proceso muere a mitad, no puede quedar una parte con la
// contraseña nueva y otra con la vieja. Se hace en dos tiempos:
//   1. se escribe cada clave recifrada junto a la suya, como `<fichero>.rekey` (la original no se toca);
//   2. se escribe `rekey.commit` con la lista: desde ese instante el cambio está decidido;
//   3. cada `.rekey` sustituye a su original, y se borra `rekey.commit`.
// Si se interrumpe antes del paso 2, quedan las claves de antes (los `.rekey` sueltos se tiran). Si se interrumpe
// después, el paso 3 se termina la próxima vez que se use el directorio (`finishRekey`). El camino normal y el de
// recuperación son el mismo código.
const COMMIT = 'rekey.commit';
const keyFile = (rel) => rel === 'node.json' || /^wallets\/[^/\\]+\.json$/.test(rel);

/** Deja decidido el cambio: `entries` es [{ file (relativo al directorio), stored }]. Falta `finishRekey`. */
export function prepareRekey(dir, entries) {
  if (!entries.every((e) => keyFile(e.file))) throw new Error('bad key file name');
  for (const e of entries) writeAtomic(path.join(dir, e.file + '.rekey'), JSON.stringify(e.stored, null, 2));
  writeAtomic(path.join(dir, COMMIT), JSON.stringify(entries.map((e) => e.file)));
}

/** Termina un cambio de contraseña decidido, o tira los restos de uno que no llegó a decidirse. Se puede repetir. */
export function finishRekey(dir) {
  const commit = path.join(dir, COMMIT);
  if (fs.existsSync(commit)) {
    const list = JSON.parse(fs.readFileSync(commit, 'utf8'));
    if (!Array.isArray(list) || !list.every((f) => typeof f === 'string' && keyFile(f))) throw new Error('bad rekey.commit');
    for (const f of list) if (fs.existsSync(path.join(dir, f + '.rekey'))) fs.renameSync(path.join(dir, f + '.rekey'), path.join(dir, f));
    fs.unlinkSync(commit);
    return list.length;
  }
  const stray = [path.join(dir, 'node.json.rekey')];
  try { for (const f of fs.readdirSync(path.join(dir, 'wallets'))) if (f.endsWith('.json.rekey')) stray.push(path.join(dir, 'wallets', f)); } catch { /* sin wallets */ }
  for (const f of stray) try { fs.unlinkSync(f); } catch { /* no estaba */ }
  return 0;
}

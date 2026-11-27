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
//   1. se escribe cada clave recifrada junto a la suya, como `<fichero>.rekey.<id>` (la original no se toca);
//      `<id>` es de este cambio y de ningún otro;
//   2. se crea `rekey.commit` con ese id y la lista: desde ese instante el cambio está decidido. Solo puede haber
//      uno: si ya existe, hay otro cambio decidido sin terminar y este no empieza;
//   3. cada `.rekey.<id>` sustituye a su original, y se borra `rekey.commit`.
// Si se interrumpe antes del paso 2, quedan las claves de antes. Si se interrumpe después, el paso 3 se termina la
// próxima vez que se use el directorio (`finishRekey`). El camino normal y el de recuperación son el mismo código.
//
// Nadie borra los `.rekey.<id>` de un cambio que no es el suyo: otra orden de la CLI a la vez no puede saber si son
// restos o un cambio en curso (ronda 16: los borraba, y el cambio quedaba a medias diciendo «Hecho»). Los de un
// cambio que murió antes de decidirse se quedan en disco: son claves cifradas con una contraseña que no llegó a
// usarse. No se retiran solos (PENDIENTES.md).
const COMMIT = 'rekey.commit';
const keyFile = (rel) => rel === 'node.json' || /^wallets\/[^/\\]+\.json$/.test(rel);
const ID = /^[0-9a-f]{16}$/;

/** Deja decidido el cambio: `entries` es [{ file (relativo al directorio), stored }]. Falta `finishRekey`. */
export function prepareRekey(dir, entries) {
  if (!entries.every((e) => keyFile(e.file))) throw new Error('bad key file name');
  finishRekey(dir); // uno decidido antes y sin terminar va primero
  const id = crypto.randomBytes(8).toString('hex');
  for (const e of entries) writeAtomic(path.join(dir, `${e.file}.rekey.${id}`), JSON.stringify(e.stored, null, 2));
  // Decidir es CREAR el fichero, entero y sin sustituir a otro: de dos cambios a la vez, solo uno se decide.
  const commit = path.join(dir, COMMIT), tmp = `${commit}.${id}`;
  writeAtomic(tmp, JSON.stringify({ id, files: entries.map((e) => e.file) }));
  try { fs.linkSync(tmp, commit); } catch (e) { throw e.code === 'EEXIST' ? new Error('rekey_in_progress') : e; } finally { fs.unlinkSync(tmp); }
}

/** Termina un cambio de contraseña ya decidido, si lo hay. Se puede repetir, y pueden hacerlo dos procesos a la vez. */
export function finishRekey(dir) {
  const commit = path.join(dir, COMMIT);
  let text;
  try { text = fs.readFileSync(commit, 'utf8'); } catch (e) { if (e.code === 'ENOENT') return 0; throw e; }
  const c = JSON.parse(text);
  if (!ID.test(String(c?.id)) || !Array.isArray(c.files) || !c.files.every((f) => typeof f === 'string' && keyFile(f))) throw new Error('bad rekey.commit');
  // Sustituir es renombrar: si el recifrado ya no está, es que ya se sustituyó (aquí antes, o en otro proceso ahora).
  for (const f of c.files) try { fs.renameSync(path.join(dir, `${f}.rekey.${c.id}`), path.join(dir, f)); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  try { fs.unlinkSync(commit); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  return c.files.length;
}

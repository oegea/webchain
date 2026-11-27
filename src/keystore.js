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

/** { address, sealed } → { address, secret }. Lanza Error('bad_password') si la contraseña no es la suya. */
export function unseal(stored, password) {
  if (!isSealed(stored)) return stored; // fichero anterior a este cifrado: ya está en claro
  const s = stored.sealed;
  if (s.v !== 1 || s.kdf !== 'scrypt') throw new Error('formato de clave cifrada desconocido');
  try {
    const decipher = crypto.createDecipheriv('aes-256-gcm', derive(password, Buffer.from(s.salt, 'base64'), { N: s.N, r: s.r, p: s.p }), Buffer.from(s.iv, 'base64'));
    decipher.setAAD(Buffer.from(stored.address, 'utf8'));
    decipher.setAuthTag(Buffer.from(s.tag, 'base64'));
    return { address: stored.address, secret: Buffer.concat([decipher.update(Buffer.from(s.data, 'base64')), decipher.final()]).toString('utf8') };
  } catch { throw new Error('bad_password'); }
}

/** Lee una wallet de un fichero y la abre (para pruebas y herramientas). */
export const openWalletFile = (file, password) => unseal(JSON.parse(fs.readFileSync(file, 'utf8')), password);

import crypto from 'node:crypto';

export const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');

// JSON canónico (claves ordenadas) para que firma y hash sean reproducibles en cualquier nodo y en el navegador.
function canonicalRec(v) {
  if (Array.isArray(v)) return '[' + v.map(canonicalRec).join(',') + ']';
  if (v && typeof v === 'object') {
    return '{' + Object.keys(v).filter((k) => v[k] !== undefined).sort()
      .map((k) => JSON.stringify(k) + ':' + canonicalRec(v[k])).join(',') + '}';
  }
  return JSON.stringify(v ?? null);
}
// Lo mismo sin recursión, para datos tan anidados que la versión recursiva agotaría la pila. Que un dato así
// llegue o no a desbordar dependía de la máquina y de cuánto llevase encendido el proceso: una operación con miles
// de listas anidadas podía entrar en un bloque en un nodo y hacer imposible leer ese bloque en otro.
function canonicalFlat(root) {
  const out = [];
  const stack = [[root]]; // [valor] por escribir, o un texto ya escrito
  while (stack.length) {
    const it = stack.pop();
    if (typeof it === 'string') { out.push(it); continue; }
    const v = it[0];
    if (Array.isArray(v)) {
      stack.push(']');
      for (let i = v.length - 1; i >= 0; i--) { stack.push([v[i]]); if (i > 0) stack.push(','); }
      stack.push('[');
    } else if (v && typeof v === 'object') {
      const keys = Object.keys(v).filter((k) => v[k] !== undefined).sort();
      stack.push('}');
      for (let i = keys.length - 1; i >= 0; i--) { stack.push([v[keys[i]]]); stack.push((i > 0 ? ',' : '') + JSON.stringify(keys[i]) + ':'); }
      stack.push('{');
    } else out.push(JSON.stringify(v ?? null));
  }
  return out.join('');
}
export function canonical(v) {
  try { return canonicalRec(v); } catch (e) { if (e instanceof RangeError) return canonicalFlat(v); throw e; }
}
/** ¿Tiene el valor más niveles de listas u objetos anidados que `max`? (Sin recursión.) */
export function tooDeep(root, max) {
  const stack = [[root, 1]];
  while (stack.length) {
    const [v, d] = stack.pop();
    if (!v || typeof v !== 'object') continue;
    if (d > max) return true;
    for (const x of Array.isArray(v) ? v : Object.values(v)) if (x && typeof x === 'object') stack.push([x, d + 1]);
  }
  return false;
}

/**
 * Lee JSON que viene de fuera (una petición, la respuesta de otro nodo). Antes de interpretarlo comprueba, sobre el
 * propio texto, que no anida listas u objetos más allá de `maxDepth`. TODO dato externo entra por aquí: así ningún
 * `JSON.stringify` posterior (guardar un bloque, reenviarlo, medirlo) puede agotar la pila, lleve el dato en el
 * campo que lo lleve.
 */
export function parseJson(text, maxDepth = 96) {
  let depth = 0, inString = false;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if (inString) { if (c === 92) i++; else if (c === 34) inString = false; continue; }
    if (c === 34) inString = true;
    else if (c === 91 || c === 123) { if (++depth > maxDepth) throw Object.assign(new Error('too_deep'), { status: 400, code: 'bad_request' }); }
    else if (c === 93 || c === 125) depth--;
  }
  return JSON.parse(text);
}
/** JSON de un dato sin riesgo de agotar la pila (mismo texto que JSON.stringify para datos JSON, salvo el orden de claves si hay que recurrir a la forma sin recursión). */
export function jsonSize(v) {
  try { return JSON.stringify(v).length; } catch (e) { if (e instanceof RangeError) return canonical(v).length; throw e; }
}
/**
 * Bytes que ocupa un dato al guardarlo en el libro: los de su JSON en UTF-8, que es como se escribe cada línea
 * (src/book.js). No es lo mismo que `jsonSize`, que cuenta caracteres: una letra no latina es un carácter y hasta
 * tres bytes. Lo que se cobra por ocupar el libro se mide con esta, sobre lo que de verdad se guarda (ronda 13:
 * «o se exige la forma canónica, o se mide exactamente lo que se guarda»).
 */
export function jsonBytes(v) {
  let text;
  try { text = JSON.stringify(v); } catch (e) { if (e instanceof RangeError) text = canonical(v); else throw e; }
  return Buffer.byteLength(text, 'utf8');
}
// Los campos de una operación que alguien envía. Cualquier otro no forma parte de ella. (`erased` y `hash` solo
// existen en una operación ya borrada que un nodo lee de su libro; en una que llega de fuera no son suyos: aceptarlos
// hacía que el bloque que la llevase solo pudiera comprobarse con un acta que una propuesta no trae, y paraba la red.)
export const TX_FIELDS = ['service', 'method', 'args', 'from', 'nonce', 'value', 'sig', 'blob'];
/** ¿Lleva la operación algún campo que no es suyo? */
export const extraFields = (tx) => Object.keys(tx).some((k) => !TX_FIELDS.includes(k));
/** La operación, solo con sus campos (los demás no están firmados: se descartan al recibirla). */
export const cleanTx = (tx) => (tx && typeof tx === 'object' && !Array.isArray(tx) && extraFields(tx) ? Object.fromEntries(TX_FIELDS.filter((k) => tx[k] !== undefined).map((k) => [k, tx[k]])) : tx);

const pubX = (address) => Buffer.from(address.slice(1), 'hex').toString('base64url');

export function newWallet() {
  const { privateKey } = crypto.generateKeyPairSync('ed25519');
  const jwk = privateKey.export({ format: 'jwk' });
  return { address: 'w' + Buffer.from(jwk.x, 'base64url').toString('hex'), secret: jwk.d };
}

export function sign(obj, wallet) {
  const key = crypto.createPrivateKey({
    key: { kty: 'OKP', crv: 'Ed25519', x: pubX(wallet.address), d: wallet.secret }, format: 'jwk',
  });
  return crypto.sign(null, Buffer.from(canonical(obj)), key).toString('hex');
}

/**
 * Una firma tiene UNA forma: 64 bytes en hexadecimal, en minúsculas (128 caracteres). Ni más larga, ni con
 * mayúsculas, ni con nada detrás. Node, al leer hexadecimal, se para en el primer carácter que no lo es y da por
 * bueno lo anterior: una firma seguida de texto arbitrario «verificaba», y ese texto entraba en el libro con la
 * operación (ronda 19: relleno gratis en una operación sin comisión; y la misma firma en mayúsculas daba otra huella
 * de operación). Lo que va firmado o encadenado se exige en su forma exacta, no se interpreta con manga ancha: la
 * misma lección que el base64 de los adjuntos (ronda 13).
 */
export const isSig = (sig) => typeof sig === 'string' && /^[0-9a-f]{128}$/.test(sig);

/**
 * ¿Firmó `address` este objeto? La firma debe venir en su forma exacta. `lenient` solo es para reejecutar bloques
 * anteriores a la versión 4 del protocolo, donde la forma no se exigía y no puede cambiarse su validez.
 */
export function verify(obj, sig, address, lenient = false) {
  if (lenient ? typeof sig !== 'string' : !isSig(sig)) return false;
  try {
    const key = crypto.createPublicKey({ key: { kty: 'OKP', crv: 'Ed25519', x: pubX(address) }, format: 'jwk' });
    return crypto.verify(null, Buffer.from(canonical(obj)), key, Buffer.from(sig, 'hex'));
  } catch {
    return false;
  }
}

// Una transacción es siempre lo mismo: una wallet llama a un método de la lógica de un servicio.
// "value" es un pago adjunto a la operación (opcional): va firmado, así que nadie puede cambiarlo.
const txBody = (chain, tx) => ({ chain, service: tx.service, method: tx.method, args: tx.args, from: tx.from, nonce: tx.nonce, value: tx.value });

export function signTx(chain, tx, wallet) {
  const t = { service: tx.service, method: tx.method, args: tx.args ?? {}, from: wallet.address, nonce: tx.nonce };
  if (tx.value) t.value = tx.value;
  const signed = { ...t, sig: sign(txBody(chain, t), wallet) };
  if (tx.blob) signed.blob = tx.blob;
  return signed;
}
export const verifyTx = (chain, tx, lenient = false) => verify(txBody(chain, tx), tx.sig, tx.from, lenient);
export const txHash = (tx) => sha256(canonical({ service: tx.service, method: tx.method, args: tx.args, from: tx.from, nonce: tx.nonce, value: tx.value, sig: tx.sig }));

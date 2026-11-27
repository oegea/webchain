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

export function verify(obj, sig, address) {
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
export const verifyTx = (chain, tx) => typeof tx.sig === 'string' && verify(txBody(chain, tx), tx.sig, tx.from);
export const txHash = (tx) => sha256(canonical({ service: tx.service, method: tx.method, args: tx.args, from: tx.from, nonce: tx.nonce, value: tx.value, sig: tx.sig }));

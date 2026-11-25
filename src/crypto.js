import crypto from 'node:crypto';

export const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');

// JSON canónico (claves ordenadas) para que firma y hash sean reproducibles en cualquier nodo y en el navegador.
export function canonical(v) {
  if (Array.isArray(v)) return '[' + v.map(canonical).join(',') + ']';
  if (v && typeof v === 'object') {
    return '{' + Object.keys(v).filter((k) => v[k] !== undefined).sort()
      .map((k) => JSON.stringify(k) + ':' + canonical(v[k])).join(',') + '}';
  }
  return JSON.stringify(v ?? null);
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

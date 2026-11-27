// Curva secp256k1, lo justo para abrir el canal seguro con el que un Ledger acepta instalar una app
// (`ledger-loader.js`): clave pública, secreto compartido (ECDH) y firma/verificación ECDSA con SHA-256.
// Los navegadores no traen esta curva en WebCrypto, y la web no carga código de fuera: por eso está aquí.
//
// Para qué NO sirve: no guarda ni firma nada del usuario. Las claves que pasan por aquí se crean al azar para una
// instalación y se tiran al acabar; la app que viaja por el canal es pública. Por eso no hace falta (ni se intenta)
// que las operaciones tarden lo mismo con cualquier clave. No se usa para wallets: esas son Ed25519.
//
// Se compara con la implementación de Node en test/unit.js.

const P = 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2fn;
const N = 0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141n;
const G = [0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798n, 0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8n];

const mod = (a, m = P) => { const r = a % m; return r >= 0n ? r : r + m; };
/** Inverso modular (m primo; a ≠ 0). */
function inv(a, m = P) {
  let [r0, r1, s0, s1] = [mod(a, m), m, 1n, 0n];
  while (r1 !== 0n) { const q = r0 / r1; [r0, r1, s0, s1] = [r1, r0 - q * r1, s1, s0 - q * s1]; }
  if (r0 !== 1n) throw new Error('secp256k1: no inverse');
  return mod(s0, m);
}

// Puntos en coordenadas jacobianas [X, Y, Z]; el punto del infinito es Z = 0.
const ZERO = [0n, 1n, 0n];
function double([X, Y, Z]) {
  if (Z === 0n || Y === 0n) return ZERO;
  const A = mod(X * X), B = mod(Y * Y), C = mod(B * B);
  const D = mod(2n * (mod((X + B) * (X + B)) - A - C)), E = mod(3n * A);
  const X3 = mod(E * E - 2n * D);
  return [X3, mod(E * (D - X3) - 8n * C), mod(2n * Y * Z)];
}
function add(p, q) {
  if (p[2] === 0n) return q;
  if (q[2] === 0n) return p;
  const [X1, Y1, Z1] = p, [X2, Y2, Z2] = q;
  const Z1Z1 = mod(Z1 * Z1), Z2Z2 = mod(Z2 * Z2);
  const U1 = mod(X1 * Z2Z2), U2 = mod(X2 * Z1Z1), S1 = mod(Y1 * Z2 * Z2Z2), S2 = mod(Y2 * Z1 * Z1Z1);
  if (U1 === U2) return S1 === S2 ? double(p) : ZERO;
  const H = mod(U2 - U1), R = mod(S2 - S1), HH = mod(H * H), HHH = mod(H * HH), V = mod(U1 * HH);
  const X3 = mod(R * R - HHH - 2n * V);
  return [X3, mod(R * (V - X3) - S1 * HHH), mod(H * Z1 * Z2)];
}
function mul(k, point) {
  let acc = ZERO, base = [point[0], point[1], 1n];
  for (; k > 0n; k >>= 1n) { if (k & 1n) acc = add(acc, base); base = double(base); }
  return acc;
}
function affine([X, Y, Z]) {
  if (Z === 0n) throw new Error('secp256k1: point at infinity');
  const zi = inv(Z), zi2 = mod(zi * zi);
  return [mod(X * zi2), mod(Y * zi2 * zi)];
}

const toBig = (bytes) => { let n = 0n; for (const b of bytes) n = (n << 8n) | BigInt(b); return n; };
const toBytes = (n, len = 32) => { const out = new Uint8Array(len); for (let i = len - 1; i >= 0; i--) { out[i] = Number(n & 0xffn); n >>= 8n; } return out; };
const concat = (...parts) => { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out; };
const sha256 = async (bytes) => new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));

function scalar(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length !== 32) throw new Error('secp256k1: bad private key');
  const d = toBig(bytes);
  if (d === 0n || d >= N) throw new Error('secp256k1: bad private key');
  return d;
}
/** Lee una clave pública sin comprimir (65 bytes: 04 || X || Y) y comprueba que está en la curva. */
function point(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length !== 65 || bytes[0] !== 4) throw new Error('secp256k1: bad public key');
  const x = toBig(bytes.subarray(1, 33)), y = toBig(bytes.subarray(33));
  if (x >= P || y >= P || mod(y * y - x * x * x - 7n) !== 0n) throw new Error('secp256k1: point not on curve');
  return [x, y];
}
const encode = ([x, y]) => concat([4], toBytes(x), toBytes(y));

/** ¿Vale este número (32 bytes) como clave privada? */
export const validKey = (bytes) => { try { scalar(bytes); return true; } catch { return false; } };
/** Una clave privada al azar (32 bytes). */
export function randomKey() {
  for (;;) { const k = crypto.getRandomValues(new Uint8Array(32)); if (validKey(k)) return k; }
}
/** Clave pública sin comprimir (65 bytes) de una clave privada. */
export const publicKey = (priv) => encode(affine(mul(scalar(priv), G)));

/** Secreto compartido como lo calcula libsecp256k1 (y el Ledger): SHA-256 del punto comprimido (02|03 || X). */
export async function ecdh(priv, pub) {
  const [x, y] = affine(mul(scalar(priv), point(pub)));
  return sha256(concat([y & 1n ? 3 : 2], toBytes(x)));
}

// Firma en DER: SEQUENCE { INTEGER r, INTEGER s }.
const derInt = (n) => { let b = toBytes(n); let i = 0; while (i < 31 && b[i] === 0) i++; b = b.subarray(i); return b[0] & 0x80 ? concat([2, b.length + 1, 0], b) : concat([2, b.length], b); };
function derRead(sig) {
  if (!(sig instanceof Uint8Array) || sig.length < 8 || sig.length > 72 || sig[0] !== 0x30 || sig[1] !== sig.length - 2) return null;
  const int = (at) => {
    if (sig[at] !== 2) return null;
    const len = sig[at + 1];
    if (len < 1 || len > 33 || at + 2 + len > sig.length) return null;
    // DER estricto: un entero positivo, escrito con los bytes justos (sin signo negativo ni ceros de más).
    if (sig[at + 2] & 0x80 || (len > 1 && sig[at + 2] === 0 && !(sig[at + 3] & 0x80))) return null;
    return { n: toBig(sig.subarray(at + 2, at + 2 + len)), end: at + 2 + len };
  };
  const r = int(2); if (!r) return null;
  const s = int(r.end); if (!s || s.end !== sig.length) return null;
  return [r.n, s.n];
}

/** Firma ECDSA de SHA-256(mensaje), en DER y con «s» baja. */
export async function sign(priv, message) {
  const d = scalar(priv), z = toBig(await sha256(message));
  for (;;) {
    // El número de un solo uso sale del azar del sistema mezclado con la clave y el mensaje.
    const k = toBig(await sha256(concat(priv, toBytes(z), crypto.getRandomValues(new Uint8Array(32)))));
    if (k === 0n || k >= N) continue;
    const r = mod(affine(mul(k, G))[0], N);
    if (r === 0n) continue;
    let s = mod(inv(k, N) * (z + r * d), N);
    if (s === 0n) continue;
    if (s > N >> 1n) s = N - s;
    const body = concat(derInt(r), derInt(s));
    return concat([0x30, body.length], body);
  }
}

/** ¿Es `sig` (DER) una firma ECDSA de SHA-256(mensaje) hecha con la clave pública `pub`? */
export async function verify(pub, message, sig) {
  let q;
  try { q = point(pub); } catch { return false; }
  const rs = derRead(sig);
  if (!rs) return false;
  const [r, s] = rs;
  if (r <= 0n || r >= N || s <= 0n || s >= N) return false;
  const z = toBig(await sha256(message)), w = inv(s, N);
  const sum = add(mul(mod(z * w, N), G), mul(mod(r * w, N), q));
  if (sum[2] === 0n) return false;
  return mod(affine(sum)[0], N) === r;
}

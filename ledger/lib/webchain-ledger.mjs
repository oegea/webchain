// Host side of the Webchain Ledger app protocol (see ../PROTOCOL.md). No dependencies.
//
// Everything here works on top of a `transport`: any object with
//     exchange(apdu: Uint8Array) -> Promise<Uint8Array>   (response data followed by the 2-byte status word)
// `speculosTransport` talks to the Speculos emulator; in a browser the same functions work with a WebHID
// transport that implements `exchange`.

export const CLA = 0xe0;
export const INS = { GET_VERSION: 0x01, GET_ADDRESS: 0x02, SIGN: 0x03 };
export const SW = {
  OK: 0x9000,
  WRONG_LENGTH: 0x6700, // wrong data length, or message longer than the device can hold
  DENIED: 0x6985, // rejected by the user on the device
  INVALID_DATA: 0x6a80, // malformed / non-canonical JSON, not an operation, `from` is not the signing account, known root operation that does not fit its readable view
  WRONG_P1P2: 0x6a86,
  INS_NOT_SUPPORTED: 0x6d00,
  CLA_NOT_SUPPORTED: 0x6e00,
  BUSY: 0x6901, // a screen is waiting for the user, or a result is being shown; retry
  INTERNAL: 0x6f00,
  BAD_STATE: 0xb007,
  CRYPTO_FAIL: 0xb008,
};
/** Longest message the app signs (bytes of the canonical JSON). */
export const MAX_MESSAGE_LEN = 16384;
/** Data bytes per APDU. */
const CHUNK = 255;

const hex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
const unhex = (s) => new Uint8Array((s.match(/../g) ?? []).map((b) => parseInt(b, 16)));

export class DeviceError extends Error {
  constructor(sw) {
    const name = Object.entries(SW).find(([, v]) => v === sw)?.[0] ?? 'UNKNOWN';
    super(`device answered 0x${sw.toString(16).padStart(4, '0')} (${name})`);
    this.sw = sw;
    this.code = name;
  }
}

/** Same serialization as `canonical` in webchain's src/crypto.js: sorted keys, no spaces, `undefined` omitted. */
export function canonical(v) {
  if (Array.isArray(v)) return '[' + v.map(canonical).join(',') + ']';
  if (v && typeof v === 'object') {
    return '{' + Object.keys(v).filter((k) => v[k] !== undefined).sort()
      .map((k) => JSON.stringify(k) + ':' + canonical(v[k])).join(',') + '}';
  }
  return JSON.stringify(v ?? null);
}

/** The exact bytes a wallet signs for an operation (`txBody` in src/crypto.js). */
export function txMessage(chain, tx) {
  const body = { chain, service: tx.service, method: tx.method, args: tx.args ?? {}, from: tx.from, nonce: tx.nonce, value: tx.value || undefined };
  return new TextEncoder().encode(canonical(body));
}

/** Sends one command and returns its response data; throws DeviceError unless the status is 0x9000. */
export async function send(transport, ins, p1, p2, data = new Uint8Array(0)) {
  if (data.length > CHUNK) throw new Error('APDU data too long');
  const apdu = new Uint8Array([CLA, ins, p1, p2, data.length, ...data]);
  let out, sw;
  // 0x6901: the device is busy showing something (for instance "Transaction signed", for about three
  // seconds after a signature). Nothing was executed: try again shortly.
  for (let attempt = 0; attempt < 40; attempt++) {
    out = await transport.exchange(apdu);
    sw = (out[out.length - 2] << 8) | out[out.length - 1];
    if (sw !== SW.BUSY) break;
    await new Promise((r) => setTimeout(r, 250));
  }
  if (sw !== SW.OK) throw new DeviceError(sw);
  return out.slice(0, -2);
}

const accountBytes = (account) => {
  if (!Number.isInteger(account) || account < 0 || account > 0x7fffffff) throw new Error('bad account number');
  return new Uint8Array([account >>> 24, (account >>> 16) & 0xff, (account >>> 8) & 0xff, account & 0xff]);
};

export async function getVersion(transport) {
  const [major, minor, patch] = await send(transport, INS.GET_VERSION, 0, 0);
  return `${major}.${minor}.${patch}`;
}

/**
 * Address and public key of account `account` (m/44'/7765'/account'/0').
 * With `display`, the device shows the address and waits for the user to confirm it.
 */
export async function getAddress(transport, account, { display = false } = {}) {
  const publicKey = await send(transport, INS.GET_ADDRESS, display ? 1 : 0, 0, accountBytes(account));
  if (publicKey.length !== 32) throw new Error('unexpected response');
  return { address: 'w' + hex(publicKey), publicKey };
}

/**
 * Asks the device to sign `message` (the bytes of `canonical(txBody)`) with account `account`.
 * Resolves with the 64-byte signature once the user has approved on the device.
 */
export async function signMessage(transport, account, message) {
  const payload = new Uint8Array([...accountBytes(account), ...message]);
  let sig;
  for (let off = 0; off === 0 || off < payload.length; off += CHUNK) {
    const last = off + CHUNK >= payload.length;
    sig = await send(transport, INS.SIGN, off === 0 ? 0x00 : 0x80, last ? 0x00 : 0x80, payload.slice(off, off + CHUNK));
  }
  if (sig.length !== 64) throw new Error('unexpected response');
  return sig;
}

/**
 * Signs an operation the way `signTx` of src/crypto.js does, with the key held by the device.
 * `tx` is { service, method, args, nonce, value? }; returns the operation ready to be sent to a node.
 */
export async function signTx(transport, account, chain, tx) {
  const { address } = await getAddress(transport, account);
  const t = { service: tx.service, method: tx.method, args: tx.args ?? {}, from: address, nonce: tx.nonce };
  if (tx.value) t.value = tx.value;
  const sig = await signMessage(transport, account, txMessage(chain, t));
  return { ...t, sig: hex(sig) };
}

/**
 * Transport for the Speculos emulator's REST API (default http://127.0.0.1:5000).
 * Also exposes what a test needs to drive the device: buttons and the text on screen.
 */
export function speculosTransport(base = 'http://127.0.0.1:5000') {
  const call = async (method, path, body) => {
    const res = await fetch(base + path, { method, ...(body ? { body: JSON.stringify(body), headers: { 'content-type': 'application/json' } } : {}) });
    if (!res.ok) throw new Error(`speculos ${method} ${path}: HTTP ${res.status}`);
    return res.json();
  };
  return {
    async exchange(apdu) { return unhex((await call('POST', '/apdu', { data: hex(apdu) })).data); },
    /** Presses 'left', 'right' or 'both'. */
    press: (button) => call('POST', `/button/${button}`, { action: 'press-and-release' }),
    /** Text currently on screen, lines joined with '\n'. */
    async screen() { return (await call('GET', '/events?currentscreenonly=true')).events.map((e) => e.text).join('\n'); },
  };
}

export { hex, unhex };

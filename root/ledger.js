// Protocolo de la app Webchain para Ledger, visto desde la web. Sin dependencias.
//
// Sale de `ledger/lib/webchain-ledger.mjs` (el cliente de referencia, descrito en `ledger/PROTOCOL.md`), adaptado a
// la web: errores con código (la interfaz los traduce), órdenes del sistema del aparato para saber qué tiene abierto
// y la lista de pantallas que el aparato enseñará al firmar (las reglas de `ledger/src/tx.rs`).
//
// Todo trabaja sobre un «transporte»: cualquier objeto con
//     exchange(apdu: Uint8Array) → Promise<Uint8Array>     (datos de la respuesta y, al final, los 2 bytes de estado)
// El transporte real (USB, por WebHID) está en `ledger-hid.js`. Aquí no se toca el navegador.

export const CLA = 0xe0;
export const INS = { GET_VERSION: 0x01, GET_ADDRESS: 0x02, SIGN: 0x03 };
export const SW = { OK: 0x9000, WRONG_LENGTH: 0x6700, BUSY: 0x6901, DENIED: 0x6985, INVALID_DATA: 0x6a80, LOCKED: 0x5515 };
/** Mensaje más largo que firma la app (bytes del JSON canónico). */
export const MAX_MESSAGE_LEN = 16384;
export const MAX_DEPTH = 32;
export const APP_NAME = 'Webchain';
const CHUNK = 255;

/**
 * Modelos de Ledger, por el identificador de producto USB (su byte alto, o el identificador entero en aparatos
 * antiguos). Fuente: `ledger/INSTALL-RESEARCH.md`, sección 4. Solo el Nano S Plus tiene app.
 */
export const MODELS = {
  nanosp: { name: 'Nano S Plus', usb: [0x50, 0x0005], supported: true },
  nanox: { name: 'Nano X', usb: [0x40, 0x0004] },
  stax: { name: 'Stax', usb: [0x60, 0x0006] },
  flex: { name: 'Flex', usb: [0x70, 0x0007] },
  nanos: { name: 'Nano S', usb: [0x10, 0x0001] },
  apex: { name: 'Nano Gen5', usb: [0x80, 0x0008] },
};
export const VENDOR_ID = 0x2c97;
export const modelOf = (productId) => Object.keys(MODELS).find((m) => MODELS[m].usb[0] === productId >> 8 || MODELS[m].usb[1] === productId) ?? null;

/** Un fallo con código: `code` es la clave que traduce la interfaz (`hw.err.<code>`), `detail` sus datos. */
export class LedgerError extends Error {
  constructor(code, detail = {}) { super(code); this.code = code; this.detail = detail; }
}

export const hex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
const ascii = (bytes) => String.fromCharCode(...bytes);

/** La misma serialización que `canonical` de src/crypto.js: claves ordenadas, sin espacios, `undefined` omitido. */
export function canonical(v) {
  if (Array.isArray(v)) return '[' + v.map(canonical).join(',') + ']';
  if (v && typeof v === 'object') {
    return '{' + Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => JSON.stringify(k) + ':' + canonical(v[k])).join(',') + '}';
  }
  return JSON.stringify(v ?? null);
}

/** El cuerpo que firma una wallet (`txBody` de src/crypto.js) y sus bytes exactos. */
export const txBody = (chain, tx) => ({ chain, service: tx.service, method: tx.method, args: tx.args ?? {}, from: tx.from, nonce: tx.nonce, value: tx.value || undefined });
export const txMessage = (chain, tx) => new TextEncoder().encode(canonical(txBody(chain, tx)));

// ── Órdenes ─────────────────────────────────────────────────────────────────
/** Envía una orden y devuelve { data, sw } tal cual responde el aparato. */
async function raw(transport, cla, ins, p1, p2, data = new Uint8Array(0)) {
  if (data.length > CHUNK) throw new Error('APDU data too long');
  const out = await transport.exchange(new Uint8Array([cla, ins, p1, p2, data.length, ...data]));
  if (out.length < 2) throw new LedgerError('unknown', { sw: '----' });
  return { data: out.slice(0, -2), sw: (out[out.length - 2] << 8) | out[out.length - 1] };
}

// Qué significa cada estado que no es «bien». Lo que no se conoce se enseña con su código.
function fail(sw) {
  if (sw === SW.LOCKED) return new LedgerError('locked');
  if (sw === SW.DENIED) return new LedgerError('rejected');
  if (sw === SW.WRONG_LENGTH) return new LedgerError('too_big', { max: MAX_MESSAGE_LEN });
  if (sw === SW.INVALID_DATA) return new LedgerError('invalid'); // lo previsible se dice antes, en `precheck`
  return new LedgerError('unknown', { sw: sw.toString(16).padStart(4, '0') });
}

/** Orden de la app Webchain. Devuelve los datos; lanza LedgerError si el estado no es 0x9000. */
async function send(transport, ins, p1, p2, data) {
  let r;
  // 0x6901: el aparato está enseñando algo (p. ej. «Transaction signed», unos tres segundos). No se ha ejecutado
  // nada: se reintenta enseguida.
  for (let attempt = 0; attempt < 40; attempt++) {
    r = await raw(transport, CLA, ins, p1, p2, data);
    if (r.sw !== SW.BUSY) break;
    await new Promise((ok) => setTimeout(ok, 250));
  }
  if (r.sw !== SW.OK) throw fail(r.sw);
  return r.data;
}

const accountBytes = (account) => {
  if (!Number.isInteger(account) || account < 0 || account > 0x7fffffff) throw new Error('bad account number');
  return new Uint8Array([account >>> 24, (account >>> 16) & 0xff, (account >>> 8) & 0xff, account & 0xff]);
};

export async function getVersion(transport) {
  const [major, minor, patch] = await send(transport, INS.GET_VERSION, 0, 0);
  return `${major}.${minor}.${patch}`;
}

/** Dirección de la cuenta `account` (m/44'/7765'/account'/0'). Con `display`, el aparato la enseña y espera al usuario. */
export async function getAddress(transport, account, { display = false } = {}) {
  const publicKey = await send(transport, INS.GET_ADDRESS, display ? 1 : 0, 0, accountBytes(account));
  if (publicKey.length !== 32) throw new LedgerError('unknown', { sw: 'len' });
  return 'w' + hex(publicKey);
}

/** Pide firmar `message` (los bytes de `canonical(txBody)`) con la cuenta `account`. Devuelve la firma en hex. */
export async function signMessage(transport, account, message) {
  const payload = new Uint8Array([...accountBytes(account), ...message]);
  let sig;
  for (let off = 0; off === 0 || off < payload.length; off += CHUNK) {
    const last = off + CHUNK >= payload.length;
    sig = await send(transport, INS.SIGN, off === 0 ? 0x00 : 0x80, last ? 0x00 : 0x80, payload.slice(off, off + CHUNK));
  }
  if (sig.length !== 64) throw new LedgerError('unknown', { sw: 'len' });
  return hex(sig);
}

/**
 * Qué hay abierto en el aparato, con la orden del sistema `B0 01` (no pide nada al usuario).
 * Devuelve { name, version }: en el panel el nombre es «BOLOS» y la versión, la del firmware.
 * Se pregunta siempre esto primero: `E0 01` significa cosas distintas en el panel y dentro de la app.
 */
export async function openApp(transport) {
  const r = await raw(transport, 0xb0, 0x01, 0, 0);
  if (r.sw !== SW.OK) throw fail(r.sw);
  const d = r.data;
  if (d[0] !== 1) throw new LedgerError('unknown', { sw: 'fmt' });
  const name = ascii(d.slice(2, 2 + d[1]));
  const at = 2 + d[1];
  return { name, version: ascii(d.slice(at + 1, at + 1 + d[at])) };
}
const isDashboard = (name) => name === 'BOLOS' || name === 'OLOS\0'; // el segundo: firmwares antiguos (lo trae la librería de Ledger)

/**
 * En qué punto está el aparato, sin pedir nada al usuario. `transport` es null si no hay ninguno conectado.
 *   stage: 'no_device' | 'wrong_model' | 'locked' | 'dashboard' | 'other_app' | 'ready'
 * Con `account` y `address`, 'ready' exige además que la cuenta del aparato sea esa dirección ('wrong_account' si no).
 */
export async function probe(transport, { model = 'nanosp', account, address } = {}) {
  if (!transport) return { stage: 'no_device' };
  const s = { model: transport.model };
  if (model && transport.model && transport.model !== model) return { ...s, stage: 'wrong_model' };
  let app;
  try { app = await openApp(transport); } catch (e) {
    if (e.code === 'locked') return { ...s, stage: 'locked' };
    throw e;
  }
  if (isDashboard(app.name)) return { ...s, stage: 'dashboard', firmware: app.version };
  if (app.name !== APP_NAME) return { ...s, stage: 'other_app', app: app.name };
  s.version = await getVersion(transport);
  if (address !== undefined) {
    s.address = await getAddress(transport, account);
    if (s.address !== address) return { ...s, stage: 'wrong_account' };
  }
  return { ...s, stage: 'ready' };
}

// ── Antes de enviar: lo que el aparato no admitirá, y lo que enseñará ────────
/** Recorre un valor JSON: profundidad máxima y si lleva algún número que no sea un entero seguro. */
function shape(v, depth = 0) {
  if (typeof v === 'number') return { depth, badNumber: !Number.isSafeInteger(v) };
  if (!v || typeof v !== 'object') return { depth, badNumber: false };
  let out = { depth: depth + 1, badNumber: false };
  for (const x of Array.isArray(v) ? v : Object.values(v)) {
    if (x === undefined) continue;
    const s = shape(x, depth + 1);
    out = { depth: Math.max(out.depth, s.depth), badNumber: out.badNumber || s.badNumber };
  }
  return out;
}

/**
 * Lanza si el aparato rechazaría la operación sin enseñar nada: demasiado larga, con números que no puede comprobar,
 * o una operación de la red (root) con vista legible que no encaja en ella o no se puede enseñar (`unexpected`).
 */
export function precheck(chain, tx) {
  const message = txMessage(chain, tx);
  if (message.length > MAX_MESSAGE_LEN) throw new LedgerError('too_big', { size: message.length, max: MAX_MESSAGE_LEN });
  const body = txBody(chain, tx);
  const s = shape(body);
  if (s.badNumber) throw new LedgerError('not_checkable');
  if (s.depth > MAX_DEPTH) throw new LedgerError('too_deep', { max: MAX_DEPTH });
  if (unreviewable(body)) throw new LedgerError('unexpected');
  return message;
}

// Texto que la pantalla enseña tal cual: ASCII imprimible. `plain` además sin nada que JSON escape (\ y ").
const printable = (s) => /^[\x20-\x7e]*$/.test(s);
const plain = (s) => typeof s === 'string' && printable(s) && !/[\\"]/.test(s);
const label = (s) => plain(s) && s !== '';
const isWallet = (s) => typeof s === 'string' && /^w[0-9a-f]{64}$/.test(s);
const isUint = (n) => Number.isSafeInteger(n) && n >= 0;
/** Importe en tokens como lo escribe el aparato: 12500000 → «12.5». */
export function deviceAmount(units) {
  const s = String(units).padStart(7, '0');
  const frac = s.slice(-6).replace(/0+$/, '');
  return s.slice(0, -6) + (frac ? '.' + frac : '');
}

// Operaciones del servicio root que el aparato enseña de forma legible (tabla OPS de ledger/src/tx.rs).
// Cada argumento: [clave, título en pantalla, tipo, ¿obligatorio?].
const NODE_AMOUNT = [['node', 'Node', 'wallet', false], ['amount', 'Amount', 'amount', true]];
const OPS = {
  transfer: ['Send', [['to', 'To', 'wallet', true], ['amount', 'Amount', 'amount', true]]],
  stake: ['Stake', NODE_AMOUNT, 'own'],
  unstake: ['Unstake', NODE_AMOUNT, 'own'],
  restake: ['Move stake', [['from', 'From node', 'wallet', true], ['to', 'To node', 'wallet', true], ['amount', 'Amount', 'amount', true]]],
  claim: ['Claim rewards', [['node', 'Node', 'wallet', true]]],
  withdraw: ['Withdraw unstaked', []],
  grant: ['Grant with lock', [['to', 'To', 'wallet', true], ['amount', 'Amount', 'amount', true], ['days', 'Locked days', 'uint', true], ['stake', '', 'bool', false], ['node', '', 'wallet', false]], 'grant'],
  grant_accept: ['Accept grant', [['from', 'From', 'wallet', true]]],
  grant_decline: ['Decline grant', [['from', 'From', 'wallet', true]]],
  grant_cancel: ['Cancel grant', [['to', 'To', 'wallet', true]]],
  unlock: ['Unlock expired', []],
  stake_locked: ['Stake locked', [['node', 'Node', 'wallet', true], ['amount', 'Amount', 'amount', true]]],
  vote: ['Vote', [['id', 'Proposal', 'uint', true], ['yes', 'Vote', 'bool', true]]],
  close: ['Close proposal', [['id', 'Proposal', 'uint', true]]],
  propose: ['Propose', [['kind', 'Type', 'text', true], ['data', 'Data', 'raw', true]]],
  name_rent: ['Rent name', [['name', 'Name', 'text', true], ['days', 'Days', 'uint', true], ['auto', 'Auto-renew', 'bool', false]]],
  domain_rent: ['Rent domain', [['domain', 'Domain', 'text', true], ['days', 'Days', 'uint', true], ['auto', 'Auto-renew', 'bool', false], ['target', 'Target', 'textnull', false]]],
  deploy: ['Deploy app', [['codeHash', 'Code hash', 'text', true], ['size', 'Size (bytes)', 'uint', true], ['service', 'Service', 'text', false]]],
  statement: ['Node statement', [['text', 'Text', 'textnull', true], ['part', 'Part', 'uint', false], ['parts', 'Of parts', 'uint', false]]],
};
const fits = (type, v) => ({
  wallet: isWallet(v), amount: isUint(v) && v > 0, uint: isUint(v), bool: typeof v === 'boolean',
  text: label(v), textnull: v === null || label(v), raw: true,
}[type]);

// Una sola presentación por efecto (ronda 15A, las mismas tres reglas que `root_op`, `fits` e `is_displayable` de
// ledger/src/tx.rs). Las reglas de la red ignoran los argumentos que no conocen: si lo inesperado se enseñara «en
// bruto» o se firmara a ciegas, quien prepara la operación elegiría cómo se ve una transferencia. Por eso una
// operación del root con vista legible, o encaja exactamente en ella y se puede enseñar, o el aparato no la firma.

/** La operación del root con vista legible que nombra `body` (por servicio y método), o null. */
const rootOp = (body) => (body.service === 'root' && typeof body.method === 'string' && Object.hasOwn(OPS, body.method) ? OPS[body.method] : null);

/** ¿Es `body` exactamente lo que enseña la vista legible de `op`? Sin pago, sin argumentos de más, de menos o de otro tipo. */
function fitsOp(body, op) {
  const a = body.args;
  if (body.value !== undefined || !a || typeof a !== 'object' || Array.isArray(a)) return false;
  const keys = Object.keys(a).filter((k) => a[k] !== undefined);
  for (const k of keys) { const arg = op[1].find((x) => x[0] === k); if (!arg || !fits(arg[2], a[k])) return false; }
  if (op[1].some((x) => x[3] && !keys.includes(x[0]))) return false;
  if (op[2] === 'grant' && (a.stake === true) !== keys.includes('node')) return false;
  return true;
}

/** ¿Puede la pantalla enseñar todo lo firmado? Red, servicio y método legibles, y argumentos sin nada que no sea ASCII. */
const displayable = (body) => label(body.chain) && label(body.service) && label(body.method) && printable(canonical(body.args));

/**
 * ¿Rechazará el aparato esta operación (0x6A80, sin pantallas) por ser del root, tener vista legible y no encajar
 * en ella o no poder enseñarse? `body` es el cuerpo firmado (`txBody`). La usan `precheck`, `review` y el aparato
 * simulado de las pruebas.
 */
export function unreviewable(body) {
  const op = rootOp(body);
  return !!op && !(fitsOp(body, op) && displayable(body));
}

/**
 * Lo que el aparato enseñará al firmar esta operación, pantalla a pantalla, con los mismos textos (en inglés, como
 * los escribe la app). Devuelve { blind, fields: [[título, valor]…], digest }.
 * `blind`: lleva texto que la pantalla no puede mostrar; el aparato avisa y enseña la huella SHA-256 del mensaje.
 * Solo pasa con apps de terceros y con métodos del root sin vista legible: para los demás, lanza `unexpected`
 * (el aparato no enseñará nada: no firma).
 * Un valor de más de 240 caracteres sale en varias partes («1/3 Args (raw)»…, el número delante para que el recorte
 * del título no se lo coma), igual que en el aparato.
 */
export async function review(chain, tx) {
  const body = txBody(chain, tx);
  if (unreviewable(body)) throw new LedgerError('unexpected');
  const message = txMessage(chain, tx);
  const digest = hex(new Uint8Array(await crypto.subtle.digest('SHA-256', message)));
  const rawArgs = canonical(body.args);
  const fields = [];
  const emit = (name, value) => {
    if (value.length <= 240) return fields.push([name, value]);
    const parts = Math.ceil(value.length / 240);
    for (let i = 0; i < parts; i++) fields.push([`${i + 1}/${parts} ${name}`, value.slice(i * 240, (i + 1) * 240)]);
  };
  const HIDDEN = '(cannot be displayed)';
  const payment = () => { if (body.value !== undefined) emit('PAYMENT', deviceAmount(body.value)); };
  if (!displayable(body)) {
    for (const [name, v] of [['Network', body.chain], ['Service', body.service], ['Method', body.method]]) emit(name, label(v) ? v : HIDDEN);
    payment();
    emit('Args (raw)', printable(rawArgs) ? rawArgs : HIDDEN);
    emit('Nonce', String(body.nonce));
    emit('SHA-256', digest);
    return { blind: true, fields, digest };
  }
  emit('Network', body.chain);
  const op = rootOp(body); // si la hay, encaja y se puede enseñar: lo contrario ya se ha rechazado arriba
  if (op) {
    const a = body.args;
    emit('Operation', op[0]);
    for (const [key, title, type] of op[1]) {
      if (op[2] === 'grant' && (key === 'stake' || key === 'node')) continue;
      const v = a[key];
      if (v === undefined) { if (op[2] === 'own' && key === 'node') emit('Own node', body.from); continue; }
      emit(title, type === 'amount' ? deviceAmount(v) : type === 'bool' ? (v ? 'Yes' : 'No') : type === 'raw' ? canonical(v) : v === null ? 'None' : String(v));
    }
    if (op[2] === 'grant') emit('Condition', a.node !== undefined ? 'must stay staked on ' + a.node : 'non-transferable');
  } else {
    emit('Service', body.service);
    emit('Method', body.method);
    payment();
    emit('Args (raw)', rawArgs);
  }
  emit('Nonce', String(body.nonce));
  return { blind: false, fields, digest };
}

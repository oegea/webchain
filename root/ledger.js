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
 * Compara dos versiones «a.b.c» número a número: -1 si `a` es anterior a `b`, 0 si son la misma, 1 si es posterior
 * («0.1.10» es posterior a «0.1.9»). NaN si alguna no es una lista de números.
 */
export function compareVersions(a, b) {
  const parts = (v) => (/^\d+(\.\d+)*$/.test(String(v)) ? String(v).split('.').map(Number) : null);
  const [x, y] = [parts(a), parts(b)];
  if (!x || !y) return NaN;
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] ?? 0) - (y[i] ?? 0);
    if (d) return d < 0 ? -1 : 1;
  }
  return 0;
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

// ── Texto libre: se firma tal cual y el aparato lo enseña simplificado ───────
// La pantalla solo dibuja ASCII imprimible. El texto libre (la declaración de un nodo, el motivo de una propuesta)
// no cambia lo que hacen las reglas de la red, así que puede ir en cualquier idioma: se firma el original y el
// aparato lo enseña simplificado, tras una pantalla que lo dice («Simplified»). Es la misma función que
// `Simplified` de ledger/src/tx.rs, y está descrita en ledger/PROTOCOL.md.

// Qué enseña el aparato por cada carácter de U+00A0 a U+017F (Latin-1 y Latin Extended-A): la letra base de una
// letra con diacrítico, un equivalente ASCII para unos pocos signos y «?» para el resto. Misma tabla, en el mismo
// orden, que `LATIN` de ledger/src/tx.rs.
const LATIN = ' ,!,?,?,?,?,?,?,?,?,a,",?,?,?,?,?,?,?,?,?,?,?,.,?,?,o,",?,?,?,?,A,A,A,A,A,A,AE,C,E,E,E,E,I,I,I,I,D,N,O,O,O,O,O,x,O,U,U,U,U,Y,Th,ss,a,a,a,a,a,a,ae,c,e,e,e,e,i,i,i,i,d,n,o,o,o,o,o,/,o,u,u,u,u,y,th,y,A,a,A,a,A,a,C,c,C,c,C,c,C,c,D,d,D,d,E,e,E,e,E,e,E,e,E,e,G,g,G,g,G,g,G,g,H,h,H,h,I,i,I,i,I,i,I,i,I,i,IJ,ij,J,j,K,k,k,L,l,L,l,L,l,L,l,L,l,N,n,N,n,N,n,n,N,n,O,o,O,o,O,o,OE,oe,R,r,R,r,R,r,S,s,S,s,S,s,S,s,T,t,T,t,T,t,U,u,U,u,U,u,U,u,U,u,U,u,W,w,Y,y,Y,Z,z,Z,z,Z,z,s'.split(',');
const PUNCT = { 0x2018: "'", 0x2019: "'", 0x201a: "'", 0x201c: '"', 0x201d: '"', 0x201e: '"', 0x2013: '-', 0x2014: '-', 0x2026: '...' };
/**
 * Un texto tal como lo enseña el aparato: el ASCII imprimible, igual; un carácter de control (salto de línea,
 * tabulador…), un espacio; las letras latinas con diacríticos, su letra base (á→a, ñ→n, ß→ss); comillas y rayas
 * tipográficas, las de ASCII; y cualquier otro carácter (emoji, cirílico, chino…), un «?» cada uno: nunca se borra.
 */
export function simplify(text) {
  let out = '';
  for (const ch of text) { // por puntos de código: un emoji es un solo «?», y medio par suelto, también
    const c = ch.codePointAt(0);
    out += c >= 0x20 && c <= 0x7e ? ch : c < 0x20 ? ' ' : c >= 0xa0 && c <= 0x17f ? LATIN[c - 0xa0] : PUNCT[c] ?? '?';
  }
  return out;
}
// La pantalla que el aparato enseña antes de un campo cuyo texto sale simplificado (si no ha cambiado nada, no
// la hay). Es una pantalla propia y no una marca en el título del campo: el aparato recorta por el medio los
// títulos que no caben junto a su contador de páginas («Text (simplified) (1/2)» se veía «Text (s...ed) (1/2)»).
const SIMPLIFIED = ['Simplified', 'Free text below is shown without accents, with ? where a symbol cannot be drawn. You sign the original text.'];
/** ¿Es este campo (un título de `review`) el aviso de que hay texto libre simplificado? */
export const isSimplified = (title) => title === SIMPLIFIED[0];

// Lo que tiene efecto no se enseña con pérdida (ronda 17). El nombre del token y la clave de un registro, en una
// propuesta, pueden llevar cualquier carácter, y una propuesta puede aplicarse en la misma operación que la hace
// (si quien la firma tiene él solo el umbral): se enseñan exactos, con cada carácter que la pantalla no dibuja como
// su escape JSON \uXXXX. Dos valores distintos nunca se ven igual. Otra pantalla lo avisa antes.
const ESCAPED = ['Escaped', 'Below, each character the screen cannot draw is shown as its exact code, \\uXXXX.'];
/** ¿Es este campo (un título de `review`) el aviso de que hay caracteres enseñados como su código \uXXXX? */
export const isEscaped = (title) => title === ESCAPED[0];
/**
 * Un texto escrito como cadena JSON en ASCII imprimible, sin perder nada: como lo escribe `canonical`, y además cada
 * carácter fuera del ASCII imprimible como \uXXXX en minúsculas (dos, un par subrogado, si pasa de U+FFFF). Igual que
 * `Escaped` de ledger/src/tx.rs. Una barra literal ya va escrita «\\\\»: no se confunde con un escape.
 */
export const escaped = (text) => JSON.stringify(text).replace(/[\u007f-\uffff]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));

// Operaciones del servicio root, las únicas de ese servicio que el aparato firma (tabla OPS de ledger/src/tx.rs).
// Cada argumento: [clave, título en pantalla, tipo, ¿obligatorio?, título si falta y vale «la cuenta que firma»].
// Tipos: wallet, amount, uint, bool, text (ASCII exacto), textnull, raw (JSON en ASCII), y los dos de texto libre:
//   freenull   texto en cualquier idioma, o null: se enseña simplificado. Solo para texto que las reglas guardan
//              sin mirarlo; nunca para algo que comparan, buscan o ejecutan (un nombre, un dominio, una dirección);
//   proposal   los datos de una propuesta: como raw, salvo los textos que enumera `proposalText`.
const NODE_AMOUNT = [['node', 'Node', 'wallet', false, 'Own node'], ['amount', 'Amount', 'amount', true]];
export const OPS = {
  transfer: ['Send', [['to', 'To', 'wallet', true], ['amount', 'Amount', 'amount', true]]],
  stake: ['Stake', NODE_AMOUNT],
  unstake: ['Unstake', NODE_AMOUNT],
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
  propose: ['Propose', [['kind', 'Type', 'text', true], ['data', 'Data', 'proposal', true]]],
  name_rent: ['Rent name', [['name', 'Name', 'text', true], ['days', 'Days', 'uint', true], ['auto', 'Auto-renew', 'bool', false]]],
  domain_rent: ['Rent domain', [['domain', 'Domain', 'text', true], ['days', 'Days', 'uint', true], ['auto', 'Auto-renew', 'bool', false], ['target', 'Target', 'text', false]]], // target nunca null: las reglas lo toman por «sin indicar» (conserva el destino), y «None» diría que se quita
  deploy: ['Deploy app', [['codeHash', 'Code hash', 'text', true], ['size', 'Size (bytes)', 'uint', true], ['service', 'Service', 'text', false]]],
  statement: ['Node statement', [['text', 'Text', 'freenull', true], ['part', 'Part', 'uint', false], ['parts', 'Of parts', 'uint', false]]],
  name_point: ['Point name', [['name', 'Name', 'text', true], ['target', 'Target', 'textnull', true]]],
  name_auto: ['Name auto-renew', [['name', 'Name', 'text', true], ['auto', 'Auto-renew', 'bool', true]]],
  domain_point: ['Point domain', [['domain', 'Domain', 'text', true], ['target', 'Target', 'textnull', true]]],
  domain_auto: ['Domain auto-renew', [['domain', 'Domain', 'text', true], ['auto', 'Auto-renew', 'bool', true]]],
  domain_check: ['Check domain', [['domain', 'Domain', 'text', true], ['wallet', 'Wallet', 'wallet', false, 'Own wallet']]],
  store_create: ['Create data store', [['services', 'Services', 'raw', true]]],
  // Pedir tokens (protocolo 4): pedir no lleva argumentos; dotar el fondo mueve el importe del saldo de quien firma.
  handout_claim: ['Request tokens', []],
  handout_fund: ['Fund handouts', [['amount', 'Amount', 'amount', true]]],
};
const isObject = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
/**
 * El texto JSON de los datos de una propuesta de tipo `kind`, con sus claves ordenadas como en `canonical`, en el
 * que los únicos textos que pueden llevar algo que no sea ASCII imprimible se escriben con `reason(texto)` o con
 * `exact(texto)` (cada una devuelve la cadena JSON, con sus comillas). Misma lista que `FreeSpans` de
 * ledger/src/tx.rs; exactamente estos, y nada más de los datos:
 *   · `reason`, en el primer nivel, en cualquier tipo de propuesta: las reglas solo miran su longitud y lo guardan.
 *     Es texto libre: se enseña simplificado;
 *   · `name`, en el primer nivel, en el tipo `token` (el nombre visible del token), y `key` de cada objeto de la
 *     lista `targets` del primer nivel, en `hide`, `unhide` y `erase` (la clave de un registro de una app). Tienen
 *     efecto, y puede ser inmediato: se enseñan exactos (`escaped`), nunca simplificados.
 * Como la estructura se escribe aquí y cada texto va como cadena JSON, ninguno puede fingir otro miembro.
 */
function proposalText(kind, data, reason, exact) {
  if (!isObject(data)) return canonical(data);
  const object = (o, value) => '{' + Object.keys(o).filter((k) => o[k] !== undefined).sort().map((k) => JSON.stringify(k) + ':' + value(k, o[k])).join(',') + '}';
  const keys = ['hide', 'unhide', 'erase'].includes(kind);
  return object(data, (k, x) => {
    if (k === 'reason' && typeof x === 'string') return reason(x);
    if (k === 'name' && kind === 'token' && typeof x === 'string') return exact(x);
    if (k === 'targets' && keys && Array.isArray(x)) {
      return '[' + x.map((t) => (isObject(t) ? object(t, (tk, tx) => (tk === 'key' && typeof tx === 'string' ? exact(tx) : canonical(tx))) : canonical(t))).join(',') + ']';
    }
    return canonical(x);
  });
}
/** ¿Encaja `v` en el tipo `type`? `args` son los argumentos a los que pertenece (el texto libre de una propuesta depende de su tipo). */
const fits = (type, v, args) => ({
  wallet: () => isWallet(v), amount: () => isUint(v) && v > 0, uint: () => isUint(v), bool: () => typeof v === 'boolean',
  text: () => label(v), textnull: () => v === null || label(v),
  freenull: () => v === null || (typeof v === 'string' && v !== ''),
  raw: () => printable(canonical(v)),
  // Todo imprimible menos los textos libres: las claves y los demás valores.
  proposal: () => printable(proposalText(args.kind, v, () => '""', () => '""')),
}[type]());

// Una sola presentación por efecto y lista cerrada (rondas 15A y 16; las mismas reglas que `is_root`, `root_op`,
// `fits` e `is_displayable` de ledger/src/tx.rs). Las reglas de la red ignoran los argumentos que no conocen: si lo
// inesperado se enseñara «en bruto» o se firmara a ciegas, quien prepara la operación elegiría cómo se ve una
// transferencia. Por eso una operación del root, o es de la tabla, encaja exactamente en su vista y se puede enseñar,
// o el aparato no la firma. La vista en bruto y la firma a ciegas quedan solo para los demás servicios.

/** La operación del root que nombra `body` (por servicio y método), o null. */
const rootOp = (body) => (body.service === 'root' && typeof body.method === 'string' && Object.hasOwn(OPS, body.method) ? OPS[body.method] : null);

/** ¿Es `body` exactamente lo que enseña la vista legible de `op`? Sin pago, sin argumentos de más, de menos o de otro tipo. */
function fitsOp(body, op) {
  const a = body.args;
  if (body.value !== undefined || !a || typeof a !== 'object' || Array.isArray(a)) return false;
  const keys = Object.keys(a).filter((k) => a[k] !== undefined);
  for (const k of keys) { const arg = op[1].find((x) => x[0] === k); if (!arg || !fits(arg[2], a[k], a)) return false; }
  if (op[1].some((x) => x[3] && !keys.includes(x[0]))) return false;
  if (op[2] === 'grant' && (a.stake === true) !== keys.includes('node')) return false;
  return true;
}

/**
 * ¿Puede el aparato enseñar todo lo firmado? Una operación del root: es de la tabla, encaja en su vista (lo que exige
 * ASCII exacto en todo menos en el texto libre) y el nombre de la red es legible. De otro servicio: red, servicio y
 * método legibles, y argumentos sin nada que no sea ASCII (si no, solo cabe firmarla a ciegas).
 */
function displayable(body) {
  if (body.service === 'root') { const op = rootOp(body); return label(body.chain) && !!op && fitsOp(body, op); }
  return label(body.chain) && label(body.service) && label(body.method) && printable(canonical(body.args));
}

/**
 * ¿Rechazará el aparato esta operación (0x6A80, sin pantallas)? Lo hace con toda operación del root que no pueda
 * enseñar entera con su vista legible: un método que no está en la tabla, un argumento de más, de menos o de otro
 * tipo, un pago, o texto que no es ASCII fuera del texto libre. `body` es el cuerpo firmado (`txBody`). La usan
 * `precheck`, `review` y el aparato simulado de las pruebas.
 */
export const unreviewable = (body) => body.service === 'root' && !displayable(body);

/**
 * Lo que el aparato enseñará al firmar esta operación, pantalla a pantalla, con los mismos textos (en inglés, como
 * los escribe la app). Devuelve { blind, fields: [[título, valor]…], digest }.
 * `blind`: lleva texto que la pantalla no puede mostrar; el aparato avisa y enseña la huella SHA-256 del mensaje.
 * Solo pasa con apps de terceros. Una operación del root que el aparato no puede enseñar entera lanza `unexpected`
 * (el aparato no enseñará nada: no firma).
 * El texto libre sale simplificado, tras una pantalla que lo dice («Simplified», ver `isSimplified`); el nombre del
 * token y las claves de registro de una propuesta, exactos, con \uXXXX donde haga falta («Escaped», ver `isEscaped`).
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
  const op = rootOp(body); // si es del root, la hay y encaja: lo contrario ya se ha rechazado arriba
  if (op) {
    const a = body.args;
    emit('Operation', op[0]);
    for (const [key, title, type, , own] of op[1]) {
      if (op[2] === 'grant' && (key === 'stake' || key === 'node')) continue;
      const v = a[key];
      if (v === undefined) { if (own) emit(own, body.from); continue; }
      if (type === 'amount') emit(title, deviceAmount(v));
      else if (type === 'bool') emit(title, v ? 'Yes' : 'No');
      else if (type === 'raw') emit(title, canonical(v));
      else if (type === 'proposal') {
        // El JSON tal como se firma, salvo: el motivo, simplificado si no se puede dibujar; y el nombre del token y
        // las claves de registro, con sus caracteres no dibujables como \uXXXX. Cada cosa, con su aviso delante.
        let simplified = false, hasEscapes = false;
        const shown = proposalText(a.kind, v,
          (x) => { simplified ||= simplify(x) !== x; return JSON.stringify(simplify(x)); },
          (x) => { hasEscapes ||= !printable(x); return escaped(x); });
        if (simplified) fields.push(SIMPLIFIED);
        if (hasEscapes) fields.push(ESCAPED);
        emit(title, shown);
      } else if (v === null) emit(title, 'None');
      else if (type === 'freenull') { if (simplify(v) !== v) fields.push(SIMPLIFIED); emit(title, simplify(v)); }
      else emit(title, String(v));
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

// Núcleo: estado de la red y transición de estado. Es la parte mínima que no vive en el servicio root:
// firmas, cobro del cómputo, ejecución de lógica y validación de bloques.
import { runApp } from './vmhost.js';
import { K, DEFAULT_PARAMS, DEFAULT_TOKEN, PARAMS_META, RE } from './params.js';
import { sha256, canonical, verify, verifyTx, isSig, txHash, tooDeep, jsonSize, jsonBytes, extraFields, TX_FIELDS } from './crypto.js';
import { parseBlob } from './blobs.js';
import { runLogic } from './vm.js';

const ROOT = K.ROOT;
const invalid = (code, detail) => Object.assign(new Error(code), { invalidTx: true, code, detail });

export const voteBody = (chain, v) => ({ chain, t: v.t, height: v.height, round: v.round, block: v.block });

export function blockHash(b) {
  return sha256(canonical({
    chain: b.chain, height: b.height, prev: b.prev, time: b.time, proposer: b.proposer, results: b.results,
    txs: b.txs.map((t) => txId(t) + (t.blob ? ':' + sha256(t.blob) : t.blobHash ? ':' + t.blobHash : '')),
    lastCommit: b.lastCommit,
  }));
}

/**
 * La forma ÚNICA de un bloque: estas claves, en este orden, y ninguna más. Es lo que escribe `build`, lo que un nodo
 * guarda en su libro, lo que sirve a otros y lo que reenvía; todo pasa por aquí (docs/adr/0051, revisión de la ronda
 * 22). La huella de un bloque es canónica —no depende del orden de sus claves ni de claves de más—, así que el
 * consenso acepta el mismo bloque escrito de muchas maneras; si cada nodo guardase la que recibió, la forma de lo
 * guardado la elegiría quien propone. Un campo que no está en esta lista no forma parte del bloque (no va en su
 * huella): no se guarda ni se reenvía. `lastCommit` y `txs` van tal cual: de ellos sí responde la huella.
 */
export const BLOCK_KEYS = ['chain', 'height', 'prev', 'time', 'proposer', 'lastCommit', 'txs', 'results', 'hash'];
export const blockForm = (b) => ({ chain: b.chain, height: b.height, prev: b.prev, time: b.time, proposer: b.proposer, lastCommit: b.lastCommit, txs: b.txs, results: b.results, hash: b.hash });

// ── Borrado de contenido ────────────────────────────────────────────────────
// El libro distingue dos cosas en cada operación. La parte CONTABLE (quién firmó, qué pagó, qué tokens movió y
// todo lo que guarda el root: saldos, stake, gobierno) se conserva y se comprueba siempre. El CONTENIDO (lo que
// una app guarda, los argumentos que recibió, lo que respondió, el zip de su código) puede borrarse por orden de
// los stakers, y de él queda solo su huella.
//
// Para que eso sea posible, el resultado que firma cada bloque no encadena los valores, sino sus huellas:
//   results = sha256(anterior + { writes: [[clave, huella del valor]], receipts: [parte contable + huella del
//             contenido], rewards, events })
// Así un nodo puede comprobar un bloque del que falta un contenido: la huella sigue ahí, firmada por 2/3 del stake.
//
// Cada nodo guarda junto al bloque su ACTA (fx): las escrituras, los recibos, el rendimiento y los eventos.
const TOMB = '\u0000'; // en el estado, un valor borrado es "\0" + su huella
export const isTomb = (v) => typeof v === 'string' && v[0] === TOMB;
/** Claves que nunca se pueden borrar: todo lo del root (saldos, stake, gobierno, nombres) y lo del núcleo. */
export const protectedKey = (k) => k.startsWith(ROOT + '/') || k.startsWith('k/');
export const txId = (t) => (t.erased ? t.hash : txHash(t));
const isMove = (e) => e?.type === 'move';
const contentHash = (r) => sha256(canonical({ result: r.result ?? null, events: (r.events ?? []).filter((e) => !isMove(e)), error: r.error ?? null, detail: r.detail ?? null }));
// `op` (desde la versión 7): de quién es la operación. Va en la parte contable: se firma y no se borra nunca.
const accounting = (r) => ({ tx: r.tx, ok: r.ok, gas: r.gas, fee: r.fee, burned: r.burned, tip: r.tip, w: r.w ?? [], ...(r.op !== undefined ? { op: r.op } : {}) });
const OP_KEYS = ['from', 'service', 'method', 'nonce', 'value'];
/** Lo que el recibo dice de su operación: quién la envió, a qué servicio y método, con qué número y qué pago adjunto. */
const opOf = (tx) => ({ from: tx.from, service: tx.service, method: tx.method, nonce: tx.nonce, ...(tx.value !== undefined ? { value: tx.value } : {}) });
/** Lo que el bloque firma de un recibo: su parte contable, sus movimientos de tokens y la huella de lo demás. */
export const receiptCommit = (r) => ({ ...accounting(r), moves: r.erased ? r.moves : (r.events ?? []).filter(isMove), c: r.erased ? r.c : contentHash(r) });
/** Un recibo sin su contenido: conserva la contabilidad y los movimientos. */
export const redactReceipt = (r) => (r.erased ? r : { ...accounting(r), moves: (r.events ?? []).filter(isMove), c: contentHash(r), erased: true });
/**
 * Una operación sin su contenido: quién la firmó, a qué servicio y su huella. Si traía un zip, queda la huella del zip:
 * la del bloque la incluye (`blockForm`), y sin ella el bloque limpiado dejaría de ser el que se firmó (ronda 28;
 * solo una operación de app anterior a la versión 3 podía traer un zip).
 */
export const redactTx = (t) => (t.erased ? t : { from: t.from, service: t.service, method: t.method, nonce: t.nonce, ...(t.value ? { value: t.value } : {}), hash: txHash(t), erased: true,
  ...(t.blob ? { blobHash: sha256(t.blob) } : t.blobHash ? { blobHash: t.blobHash } : {}) });
/**
 * ¿Tiene un bloque RECIBIDO, que va a aplicarse por su acta, algún campo que el propio nodo no escribiría? Devuelve
 * cuál, o null. Un bloque que se vuelve a ejecutar produce él mismo sus recibos y pasa cada operación por la puerta
 * de siempre; uno que se aplica por su acta se guarda con lo que trajo, y lo que trajo solo está cubierto por firmas
 * en parte: la huella del bloque y el resultado firmado no miran los campos de más. Un par sin stake los usaba para
 * hacer guardar y servir a otro nodo datos que nadie firmó, o un libro cuarenta veces mayor (ronda 29). Aquí se
 * exige la forma exacta: la de una operación tal como se firmó (más la huella de su zip, si se le quitó), la de una
 * operación borrada, y las dos de un recibo. Lo que queda dentro de esas formas sí lo cubren las huellas firmadas.
 */
const BLOCK_KEY_SET = new Set(BLOCK_KEYS);
const TX_KEYS = new Set([...TX_FIELDS, 'blobHash']);
const TX_ERASED_KEYS = new Set(['from', 'service', 'method', 'nonce', 'value', 'hash', 'erased', 'blobHash']);
const FX_KEYS = new Set(['writes', 'receipts', 'rewards', 'events']);
const RECEIPT_KEYS = new Set(['tx', 'ok', 'gas', 'fee', 'burned', 'tip', 'w', 'op', 'result', 'events', 'error', 'detail']);
const RECEIPT_ERASED_KEYS = new Set(['tx', 'ok', 'gas', 'fee', 'burned', 'tip', 'w', 'op', 'moves', 'c', 'erased']);
/**
 * ¿Tiene una operación BORRADA exactamente la forma que escribe `redactTx`? Devuelve qué le sobra o le falla, o null.
 * De una operación borrada la huella del bloque solo cubre `hash` (y `blobHash`): los demás campos no los firma
 * nadie, así que lo único que se puede exigir de ellos aquí es su forma exacta, la misma que tuvieron que cumplir
 * para entrar en un bloque. Sin esto, un par sin stake servía una operación borrada con 5 MB en `method` y el nodo
 * que sincronizaba lo guardaba y lo volvía a servir (ronda 31). Que además digan la verdad lo comprueba `#replay`.
 */
export function erasedForm(t) {
  const k = Object.keys(t).find((key) => !TX_ERASED_KEYS.has(key));
  if (k !== undefined) return `trae un campo que no es suyo (${String(k).slice(0, 40)})`;
  if (t.erased !== true) return 'trae la marca de borrada con un valor que no es el suyo';
  if (typeof t.hash !== 'string' || !RE.hash.test(t.hash)) return 'no trae su huella';
  if (typeof t.from !== 'string' || !RE.wallet.test(t.from)) return 'su remitente no es una wallet';
  if (typeof t.service !== 'string' || !RE.service.test(t.service)) return 'su servicio no es un servicio';
  if (typeof t.method !== 'string' || !RE.method.test(t.method)) return 'su método no es un nombre de método';
  if (!Number.isSafeInteger(t.nonce) || t.nonce < 1) return 'su número de operación no es un número';
  if (t.value !== undefined && (!Number.isSafeInteger(t.value) || t.value <= 0)) return 'su pago no es un importe';
  return null;
}
export function strangeForm(block, fx, oldTx = false) {
  const extra = (o, allowed) => Object.keys(o).find((k) => !allowed.has(k));
  let k = extra(block, BLOCK_KEY_SET);
  if (k !== undefined) return `el bloque trae un campo que no es suyo (${String(k).slice(0, 40)})`;
  for (const t of block.txs) {
    if (t.erased !== undefined && t.erased !== true) return 'una operación trae la marca de borrada con un valor que no es el suyo';
    if (t.blob !== undefined && typeof t.blob !== 'string') return 'una operación trae un zip que no es texto';
    k = oldTx && !t.erased ? undefined : extra(t, t.erased ? TX_ERASED_KEYS : TX_KEYS);
    if (k !== undefined) return `una operación trae un campo que no es suyo (${String(k).slice(0, 40)})`;
  }
  if (!fx || typeof fx !== 'object' || !Array.isArray(fx.receipts)) return null; // sin acta, o mal formada: lo dice #replay
  k = extra(fx, FX_KEYS);
  if (k !== undefined) return `el acta trae un campo que no es suyo (${String(k).slice(0, 40)})`;
  for (const [i, r] of fx.receipts.entries()) {
    if (!r || typeof r !== 'object' || Array.isArray(r)) return 'el acta trae un recibo que no lo es';
    // Un recibo solo va sin su contenido si su operación también: se limpian juntos, por la misma orden (`scrub`).
    if (!!r.erased !== !!block.txs[i]?.erased) return 'un recibo y su operación no coinciden en si están borrados';
    if (r.erased !== undefined && r.erased !== true) return 'un recibo trae la marca de borrado con un valor que no es el suyo';
    k = extra(r, r.erased ? RECEIPT_ERASED_KEYS : RECEIPT_KEYS);
    if (k !== undefined) return `un recibo trae un campo que no es suyo (${String(k).slice(0, 40)})`;
  }
  return null;
}
export const resultsOf = (prev, fx) => sha256(prev + canonical({
  writes: fx.writes.map(([k, v]) => [k, v === null ? null : typeof v === 'string' ? sha256(v) : v.h]),
  receipts: fx.receipts.map(receiptCommit), rewards: fx.rewards, events: fx.events,
}));
/**
 * Las escrituras de un bloque, con marcha atrás por operación: `begin()` empieza a apuntar el valor anterior de cada
 * clave que se toque, y `undo()` las devuelve todas a ese valor. Todo lo que escribe en el bloque pasa por `set`.
 */
class Journal extends Map {
  #before = null;
  begin() { this.#before = new Map(); }
  set(k, v) {
    if (this.#before && !this.#before.has(k)) this.#before.set(k, super.has(k) ? [super.get(k)] : null);
    return super.set(k, v);
  }
  undo() {
    for (const [k, old] of this.#before) { if (old) super.set(k, old[0]); else super.delete(k); }
    this.#before = new Map();
  }
}
const needRecord = () => Object.assign(new Error('falta contenido para volver a ejecutar el bloque'), { needRecord: true });

// ── Lo que cuesta ocupar el libro ───────────────────────────────────────────
// Una sola regla para todo lo que una operación deja en el libro: se paga por KB, redondeando hacia arriba, al precio
// del ajuste `storagePerKb`. Es la fórmula con la que las reglas cobran el zip de una app al publicarla
// (root/logic/apps.js, `deploy`), la que usa el núcleo para el zip en los demás casos (blobCost) y, desde la versión
// 5, para la propia operación (sizeCost). El redondeo hacia arriba hace que nada que ocupe algo pague 0 mientras el
// precio no sea 0.
const storageFee = (bytes, p) => Math.ceil(bytes / 1024) * p.storagePerKb;
/** Bytes que ocupa una operación en el libro, sin su zip: los de su JSON tal como se guarda (con su firma). */
export const txBytes = (tx) => jsonBytes({ ...tx, blob: undefined });
// ¿Tiene el objeto exactamente esos campos, ni uno más ni uno menos?
const hasOnly = (o, keys) => !!o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).length === keys.length && keys.every((k) => Object.hasOwn(o, k));
const VOTE_FIELDS = ['t', 'height', 'round', 'block', 'from', 'sig'];

const VAL = `${K.ROOT}/val:`;
const STK = `${K.ROOT}/stk:`;

export class Kernel {
  constructor(genesis, from = null) {
    // Copia de un núcleo en marcha (ver fork): comparte lo inmutable y duplica el estado.
    if (from) { Object.assign(this, from); this.kv = new Map(from.kv); this.blobs = new Map(from.blobs); this.prio = new Map(from.prio); this.valIdx = new Set(from.valIdx); this.stkIdx = new Map([...from.stkIdx].map(([n, s]) => [n, new Set(s)])); return; }
    this.slowApps = new Map(); // app → hasta cuándo este nodo no propone operaciones suyas (defensa local, no regla de la red)
    this.sigOk = new Set(); // huellas de operaciones cuya firma ya se comprobó (la huella incluye la firma)
    this.genesis = genesis;
    this.chain = genesis.chain;
    this.kv = new Map(); // "<almacén>/<clave>" → JSON
    // Índices de los registros de stake (uno por nodo y uno por aportación), para no tener que buscarlos entre todo
    // el estado: qué nodos tienen stake y quién lo aportó a cada uno. Se mantienen con cada escritura (#note).
    this.valIdx = new Set();
    this.stkIdx = new Map();
    this.blobs = new Map(); // codeHash → { files, logic }
    this.height = 0;
    this.time = genesis.time;
    this.genesisHash = sha256(canonical({ chain: genesis.chain, time: genesis.time, founder: genesis.founder, root: sha256(genesis.rootBlob) }));
    this.lastHash = this.genesisHash;
    this.results = this.lastHash;
    this.lastCommit = null;

    const blob = Buffer.from(genesis.rootBlob, 'base64');
    const codeHash = sha256(blob);
    this.blobs.set(codeHash, parseBlob(blob));
    // El servicio root no tiene dueño: solo lo cambia una votación de los stakers.
    this.kv.set(`${ROOT}/svc:${ROOT}`, JSON.stringify({ owner: 'governance', codeHash, size: blob.length, version: 1, stores: [ROOT], created: genesis.time }));
    this.kv.set(`${ROOT}/store:${ROOT}`, JSON.stringify({ owner: 'governance', services: [ROOT] }));
    const r = this.#call((k) => this.kv.get(k), {
      list: () => [],
      service: ROOT, method: '_genesis', system: true, gasLimit: K.SYSTEM_GAS,
      args: {
        // Los ajustes iniciales son parte del génesis: una red ya creada no cambia aunque el código añada ajustes.
        founder: genesis.founder, alloc: genesis.alloc, validators: genesis.validators, params: genesis.params ?? DEFAULT_PARAMS, meta: genesis.meta ?? PARAMS_META,
        ...(genesis.protocol > 1 ? { protocol: genesis.protocol } : {}), // las redes anteriores no llevan este dato: nacieron en la 1
        token: { ...DEFAULT_TOKEN, ...genesis.token, decimals: K.DECIMALS },
      },
      ctx: { sender: null, time: genesis.time, height: 0, proposer: null, tx: this.lastHash, seed: this.lastHash },
    });
    if (!r.ok) throw new Error('génesis inválido: ' + r.error);
    for (const [k, v] of r.writes) { this.kv.set(k, v); this.#note(k, v); }
    this.genesisEvents = r.events; // los movimientos con los que nace la red
    this.validators = this.#validators();
    this.prevValidators = this.validators;
    this.prio = new Map(); // prioridad acumulada de cada validador para el turno de proponer (versión 2)
  }

  /** Una copia independiente del estado actual, para comprobar bloques sin comprometerse a ellos. */
  fork() { return new Kernel(this.genesis, this); }
  /** Anota que la firma de una operación ya se comprobó, para no repetirlo al ejecutar el bloque. */
  trustSig(hash) { if (this.sigOk.size > 200_000) this.sigOk.clear(); this.sigOk.add(hash); }

  // ── Lecturas ──────────────────────────────────────────────────────────────

  get(store, key) {
    const v = this.kv.get(`${store}/${key}`);
    return v === undefined || isTomb(v) ? undefined : JSON.parse(v);
  }

  list(store, prefix = '', limit = 200) {
    const p = `${store}/${prefix}`;
    const keys = [];
    for (const [k, v] of this.kv) if (k.startsWith(p) && !isTomb(v)) keys.push(k);
    return keys.sort().slice(0, limit).map((k) => ({ key: k.slice(store.length + 1), value: JSON.parse(this.kv.get(k)) }));
  }

  params(read = (k) => this.kv.get(k)) {
    let stored = {};
    try { stored = JSON.parse(read(`${ROOT}/params`) ?? '{}'); } catch { /* se usan los valores por defecto */ }
    const p = {};
    for (const [k, m] of Object.entries(PARAMS_META)) p[k] = Number.isSafeInteger(stored[k]) && stored[k] >= m.min && stored[k] <= m.max ? stored[k] : m.def;
    return p;
  }

  /** Valores borrados que siguen en el estado. Con el libro completo y al día, tiene que ser cero. */
  tombs() { let n = 0; for (const v of this.kv.values()) if (isTomb(v)) n += 1; return n; }
  /** Versión de protocolo que rige en una altura: la vigente, o la siguiente si ya ha llegado su bloque. */
  protocolAt(height = this.height + 1, read = (k) => this.kv.get(k), time = Date.now()) {
    const j = (k) => { const v = read(k); try { return v === undefined || isTomb(v) ? null : JSON.parse(v); } catch { return null; } };
    const cur = j(`${ROOT}/protocol`)?.version ?? 1;
    const next = j(`${ROOT}/protocol_next`);
    // Entra en vigor en el primer bloque que alcanza su altura Y su hora. Las dos las anotan las reglas al aprobarla
    // (root/logic/governance.js). Hasta la versión 5: una altura votada, con 20 bloques de margen, y un día (o una
    // hora, si es urgente). Desde la 6 manda solo la hora: las reglas anotan como altura la del bloque siguiente al
    // que la aprueba, que se cumple siempre, y como hora la del bloque que la aprueba más el plazo de su ajuste
    // (docs/adr/0053). Esta comprobación es la misma para todas las versiones: un libro anterior da lo mismo.
    return next && Number.isSafeInteger(next.version) && height >= next.height && time >= (next.notBefore ?? 0) ? Math.max(cur, next.version) : cur;
  }
  token() { return this.get(ROOT, 'token') ?? { ...DEFAULT_TOKEN, decimals: K.DECIMALS }; }
  nonce(address) { return this.get('k', 'nonce:' + address) ?? 0; }
  balance(address) { return this.get(ROOT, 'bal:' + address) ?? 0; }
  /** Cómputo máximo de una operación: el del ajuste, salvo las dirigidas al root, que tienen el suyo. */
  gasLimit(service, p = this.params(), method, protocol = this.protocolAt(this.height + 1, undefined, this.time)) {
    if (service !== ROOT) return p.gasLimit;
    const pick = (table) => (Object.hasOwn(table, method ?? '') ? table[method] : 0);
    // Mientras la red conserve datos de stake en el formato anterior (root sin actualizar, o migración en curso), las
    // operaciones siguen reescribiendo listas enteras y necesitan el límite de la versión 2.
    const own = Math.max(protocol >= 3 ? pick(K.ROOT_GAS_V3) : 0, protocol === 2 || (protocol >= 3 && this.kv.has(`${ROOT}/validators`)) ? pick(K.ROOT_GAS_BY_METHOD) : 0);
    return Math.max(p.gasLimit, K.ROOT_GAS, own);
  }
  maxFee(p = this.params(), service, method, protocol) { return p.baseFee + this.gasLimit(service, p, method, protocol) * p.gasPrice; }

  #note(k, v) {
    if (k.startsWith(VAL)) { if (v === null) this.valIdx.delete(k.slice(VAL.length)); else this.valIdx.add(k.slice(VAL.length)); return; }
    if (!k.startsWith(STK)) return;
    const node = k.slice(STK.length, STK.length + 65);
    const staker = k.slice(STK.length + 66);
    const set = this.stkIdx.get(node);
    if (v === null) { if (set) { set.delete(staker); if (!set.size) this.stkIdx.delete(node); } } else if (set) set.add(staker); else this.stkIdx.set(node, new Set([staker]));
  }
  /**
   * El stake, resumido para mostrarlo: { validators: { nodo: total }, stakers: { nodo: { staker: importe } } } y, si
   * se indica una wallet, pending: { nodo: rendimiento que tiene acumulado y sin cobrar ahí }.
   */
  stakeView(who) {
    const validators = { ...(this.get(ROOT, 'validators') ?? {}) };
    const stakers = {};
    for (const n of Object.keys(validators)) { const old = this.get(ROOT, 'stakers:' + n); if (old) stakers[n] = old; } // formato anterior a la versión 3
    for (const n of this.valIdx) validators[n] = this.get(ROOT, 'val:' + n);
    for (const [n, set] of this.stkIdx) {
      const each = (stakers[n] = {});
      for (const w of set) { const a = this.get(ROOT, `stk:${n}:${w}`).a; if (a > 0) each[w] = a; }
    }
    return { validators, stakers, pending: who ? this.pendingOf(who) : {} };
  }
  /** Rendimiento acumulado y sin cobrar de una wallet, por nodo. */
  pendingOf(who) {
    const pending = {};
    for (const [n, set] of this.stkIdx) {
      if (!set.has(who)) continue;
      const pos = this.get(ROOT, `stk:${n}:${who}`);
      const due = (BigInt(pos.a) * BigInt(this.get(ROOT, 'acc:' + n) ?? '0') - BigInt(pos.d)) / K.ACC_SCALE;
      if (due > 0n) pending[n] = Number(due);
    }
    return pending;
  }
  /** Rehace los índices de stake a partir del estado (tras cargar o alterar el estado sin pasar por commit). */
  reindex() { this.valIdx = new Set(); this.stkIdx = new Map(); for (const [k, v] of this.kv) this.#note(k, v); this.validators = this.#validators(); }
  /** Claves de los registros de stake con ese prefijo ('root/val:' o 'root/stk:<nodo>:'), según el estado aplicado. */
  #keys(prefix) {
    if (prefix === VAL) return [...this.valIdx].map((n) => VAL + n);
    return [...(this.stkIdx.get(prefix.slice(STK.length, STK.length + 65)) ?? [])].map((s) => prefix + s);
  }

  #validators() {
    // El stake de cada nodo: un registro por nodo (val:<nodo>). Las redes anteriores a la versión 3 lo guardaban todo
    // en un solo registro (validators), que se sigue leyendo mientras exista.
    const stakes = { ...(this.get(ROOT, 'validators') ?? {}) };
    for (const n of this.valIdx) stakes[n] = this.get(ROOT, 'val:' + n);
    const min = this.params().minStake;
    const active = Object.entries(stakes).filter(([a, s]) => RE.wallet.test(a) && Number.isSafeInteger(s) && s >= min).sort(([a], [b]) => (a < b ? -1 : 1));
    return active.length ? new Map(active) : this.validators; // la red nunca se queda sin validadores
  }

  get totalStake() { let t = 0; for (const s of this.validators.values()) t += s; return t; }

  /**
   * A quién le toca proponer en una ronda.
   *
   * Versión 1: sorteo ponderado por stake cuya semilla era la huella del bloque anterior. Quien proponía ese bloque
   * elegía su hora y, con ella, la huella: podía repetirse el turno indefinidamente.
   *
   * Versión 2: no hay sorteo. Es un turno rotatorio ponderado (el de Tendermint): cada validador acumula en cada
   * turno una prioridad igual a su stake; propone el de mayor prioridad, y al proponer se le descuenta el stake
   * total. A la larga cada uno propone en proporción exacta a su stake, y no hay nada que amañar: ni la hora del
   * bloque, ni unas unidades de stake de más o de menos, ni una dirección elegida a propósito cambian el reparto.
   * Un validador nuevo empieza al final de la cola. El orden es público, que es el precio de que no sea manipulable.
   */
  proposer(round) {
    if (this.protocolAt(this.height + 1, undefined, this.time) < 2) {
      let x = BigInt('0x' + sha256(`${this.lastHash}:${round}`)) % BigInt(this.totalStake);
      for (const [addr, s] of this.validators) {
        if (x < BigInt(s)) return addr;
        x -= BigInt(s);
      }
    }
    const prio = new Map(this.prio);
    let who;
    for (let i = 0; i <= round; i++) who = Kernel.turn(prio, this.validators);
    return who;
  }

  /** Un turno: todos suman su stake; propone el de mayor prioridad (a igualdad, la dirección menor) y se le descuenta el total. */
  static turn(prio, validators) {
    let total = 0, best = null;
    for (const [a, s] of validators) {
      total += s;
      const p = (prio.get(a) ?? 0) + s;
      prio.set(a, p);
      if (best === null || p > prio.get(best) || (p === prio.get(best) && a < best)) best = a;
    }
    prio.set(best, prio.get(best) - total);
    return best;
  }

  /** ¿Firman este bloque validadores con más de 2/3 del stake? */
  // `lenient`: sin exigir la forma exacta de cada firma. Quien solo adelanta trabajo (el nodo al sincronizar) no puede
  // ser más estricto que la regla; la regla la pone `validate`, que la exige desde la versión 4 del protocolo.
  verifyCommit(hash, height, commit, validators, lenient = true) {
    if (!commit || !Number.isInteger(commit.round) || !Array.isArray(commit.sigs)) return false;
    const seen = new Set();
    let power = 0;
    let total = 0;
    for (const s of validators.values()) total += s;
    for (const { from, sig } of commit.sigs) {
      if (seen.has(from) || !validators.has(from)) return false;
      if (!verify(voteBody(this.chain, { t: 'precommit', height, round: commit.round, block: hash }), sig, from, lenient)) return false;
      seen.add(from);
      power += validators.get(from);
    }
    return power * 3 > total * 2;
  }

  // ── Ejecución ─────────────────────────────────────────────────────────────

  #freeReport(tx, read = (k) => this.kv.get(k), lenient = false, exact = false) {
    if (tx.service !== ROOT || tx.method !== 'report' || !this.#checkEvidence(tx.args, lenient)) return false;
    // Desde la versión 5, lo que no paga por lo que ocupa tiene que tener el tamaño acotado por su forma: una denuncia
    // es gratis solo si es EXACTAMENTE { a, b }, y cada voto exactamente sus seis campos (las reglas y la comprobación
    // de la prueba ignoran lo demás, y un argumento de más era relleno gratis: hasta 32 KB por denuncia). Una
    // denuncia con algo de más sigue siendo válida, pero es una operación corriente: paga comisión y tamaño.
    if (exact && !Kernel.exactReport(tx)) return false;
    // Y solo si hay castigo. La denuncia es gratis para que una doble firma no quede impune porque nadie tenga saldo;
    // con la penalización a 0 (lo puede votar el stake) no hay nada que garantizar, y un validador podría firmar dos
    // veces en tantas rondas como quisiera para que cualquiera escribiese gratis 1 KB por cada una.
    if (exact && !(this.params(read).slashPct > 0)) return false;
    const a = tx.args.a;
    // Solo si de verdad penaliza a alguien: el denunciado es (o acaba de ser) validador y tiene stake. Una «prueba»
    // firmada por una wallet cualquiera es válida como firma, pero no es gratis: si no, cualquiera fabricaba
    // denuncias sin fin y sin coste.
    if (!this.validators.has(a.from) && !this.prevValidators.has(a.from)) return false;
    const stake = read(`${ROOT}/val:${a.from}`);
    if (stake === undefined || !(JSON.parse(stake) > 0)) return false;
    return read(`${ROOT}/slashed:${a.from}:${a.height}:${a.round}:${a.t}`) === undefined;
  }
  /** ¿Tiene la denuncia la forma exacta, sin nada de más? (lo que firma un nodo al ver una doble firma: src/node.js) */
  static exactReport(tx) {
    return tx.value === undefined && tx.blob === undefined && hasOnly(tx.args, ['a', 'b']) && hasOnly(tx.args.a, VOTE_FIELDS) && hasOnly(tx.args.b, VOTE_FIELDS);
  }
  /** ¿Es una denuncia de doble firma que no paga comisión? (para la cola del nodo) */
  freeReport(tx) { try { const protocol = this.nextProtocol(); return protocol >= 3 && this.#freeReport(tx, undefined, false, protocol >= 5); } catch { return false; } }
  /** Versión de protocolo que regiría en un bloque construido ahora por este nodo (misma hora que le pondría `build`). */
  nextProtocol(now = Date.now()) { return this.protocolAt(this.height + 1, undefined, Math.max(now, this.time + 1)); }

  // ── Pedir tokens (versión 4, docs/adr/0049) ─────────────────────────────────
  // `root.handout_claim` es la segunda operación que no paga comisión, y la primera que puede firmar una wallet sin
  // saldo. Lo que la hace segura no es un límite, sino su definición: SOLO ES VÁLIDA SI PROSPERA. Una petición que no
  // entregaría nada (ajuste a 0, intervalo sin cumplir, fondo corto, red parada, un argumento, un pago o un zip de
  // más, reglas que no la conocen) no es una operación fallida: no es una operación. El nodo no la admite en su
  // cola, quien propone no la incluye, y un bloque que la lleve no es válido. Así no hay forma de escribir en el
  // libro gratis: cada petición que entra entrega, y las reglas entregan una por intervalo.
  //
  // Si prospera o no lo deciden las reglas (root/logic/handout.js), ejecutadas aquí UNA vez, sobre el estado en ese
  // punto del bloque: no hay una segunda copia de sus condiciones en el núcleo que pueda discrepar. Lo que el
  // núcleo añade es lo que no depende de las reglas: la forma exacta de la operación, una sola por bloque y un
  // tope de cómputo propio.
  static isClaim(tx) { return tx?.service === ROOT && tx?.method === 'handout_claim'; }
  /** ¿Rige ya esa regla en el bloque siguiente? (para la cola del nodo; antes de la versión 4 es una operación corriente) */
  claimsFree(now = Date.now()) { try { return this.nextProtocol(now) >= 4; } catch { return false; } }
  /**
   * Ejecuta una petición de tokens contra `read` sin aplicar nada. Devuelve el resultado de las reglas si prospera;
   * si no, lanza el motivo como operación inválida. Solo la llama #execute: es el único sitio donde se decide.
   */
  #claim(tx, read, list, ctx, hash, prev, fresh) {
    // Lo que se firma es exactamente { service, method, args: {}, from, nonce }: sin argumentos, sin pago y sin zip.
    if (tx.value !== undefined || tx.blob !== undefined || Array.isArray(tx.args) || Object.keys(tx.args).length) throw invalid('bad_tx');
    const halt = JSON.parse(read(`${ROOT}/halt`) ?? 'null');
    if (halt && halt.until > ctx.time) throw invalid('halted', { until: halt.until });
    const r = this.#call(read, { list, fresh, service: ROOT, method: tx.method, args: tx.args, gasLimit: K.HANDOUT_GAS, v5: ctx.protocol >= 5, ctx: { ...ctx, sender: tx.from, tx: hash, seed: sha256(prev + hash), value: 0 } });
    if (r.ok && tooDeep([r.result, r.events], K.MAX_DEPTH + 2)) throw invalid('value_too_big');
    if (!r.ok) throw invalid(typeof r.error === 'string' && /^[a-z][a-z0-9_]{0,63}$/.test(r.error) ? r.error : 'handout_failed', r.detail);
    return r;
  }
  /**
   * Para la cola del nodo: null si esta petición de tokens prosperaría en el siguiente bloque; si no, { code, detail }.
   * No es otra comprobación: es EXACTAMENTE la que hará quien valide ese bloque. Se ejecuta, sin aplicar nada, un
   * bloque que llevase solo esta operación, por el mismo camino por el que se validan los bloques propuestos
   * (#execute en modo estricto): forma, tamaño, firma, nonce y resultado de las reglas. `now` es la hora que tendría
   * ese bloque en este nodo (la misma regla que build).
   */
  claimProblem(tx, now = Date.now()) {
    if (!Kernel.isClaim(tx)) return { code: 'bad_tx' };
    const block = { chain: this.chain, height: this.height + 1, prev: this.lastHash, time: Math.max(now, this.time + 1), proposer: this.validators.keys().next().value, lastCommit: this.lastCommit };
    try {
      if (this.protocolAt(block.height, undefined, block.time) < 4) return { code: 'no_method' };
      this.#execute(block, [tx], true);
      return null;
    } catch (e) {
      if (e.invalidTx) return { code: e.code, ...(e.detail ? { detail: e.detail } : {}) };
      return { code: 'handout_failed' }; // el motor falló, o este software no conoce la versión vigente: este nodo no la admite
    }
  }

  #call(read, { service, method, args, ctx, gasLimit, system, list, hard, v5, budgetMs, fresh }) {
    const none = (error) => ({ ok: false, error, gas: 0, writes: new Map(), events: [] });
    const raw = read(`${ROOT}/svc:${service}`);
    if (raw === undefined) return none('no_service');
    const svc = JSON.parse(raw);
    if (svc.erased) return none('erased'); // su código se borró por orden de los stakers
    const blob = fresh?.get(svc.codeHash) ?? this.blobs.get(svc.codeHash); // `fresh`: los zips que trae este mismo bloque
    if (!blob) { this.need = true; return none('no_logic'); } // el zip ya no está: este bloque no se puede re-ejecutar
    const code = blob.logic;
    if (!code) return none('no_logic');
    const job = {
      code, method, args, gasLimit, system, stores: svc.stores, hard: !!hard && service !== ROOT, v5: !!v5, // v5: lo que sale del sandbox paga cómputo por sus bytes (vm.js)
      ctx: { value: 0, ...ctx, service, owner: svc.owner, store: svc.stores[0], stores: svc.stores },
    };
    // La lógica de una app corre siempre en el hilo del motor, con o sin límite de tiempo (vmhost.js). El root, que
    // es el código de la propia red, aquí mismo.
    if (service !== ROOT) return runApp(job, read, budgetMs);
    return runLogic({ ...job, read, list });
  }

  // Publicar un servicio, o proponer una versión nueva del root, lleva el zip adjunto: se comprueba antes de ejecutar.
  #blobSpec(tx) {
    if (tx.service !== ROOT) return null;
    if (tx.method === 'deploy') return tx.args;
    if (tx.method === 'propose' && tx.args?.kind === 'upgrade') return tx.args.data ?? {};
    return null;
  }

  // Prueba de doble firma: dos votos del mismo validador, para la misma altura, ronda y fase, por bloques
  // distintos, ambos con firma válida. La lógica del root no puede verificar firmas; lo hace el núcleo.
  #checkEvidence(args, lenient = false) {
    const { a, b } = args ?? {};
    const ok = (v) => v && typeof v === 'object' && ['prevote', 'precommit'].includes(v.t) && Number.isSafeInteger(v.height) && v.height >= 1 && v.height <= this.height + 1
      && Number.isSafeInteger(v.round) && v.round >= 0 && RE.wallet.test(v.from) && typeof v.sig === 'string' && (v.block === null || RE.hash.test(v.block));
    if (!ok(a) || !ok(b)) return false;
    if (a.from !== b.from || a.t !== b.t || a.height !== b.height || a.round !== b.round || a.block === b.block) return false;
    return verify(voteBody(this.chain, a), a.sig, a.from, lenient) && verify(voteBody(this.chain, b), b.sig, b.from, lenient);
  }

  #checkBlob(tx, spec, p, staged, exact = true, fresh) {
    const { codeHash, size } = spec;
    if (typeof tx.blob !== 'string') return 'blob_missing';
    if (!RE.hash.test(codeHash) || !Number.isSafeInteger(size)) return 'blob_mismatch';
    const buf = Buffer.from(tx.blob, 'base64');
    if (buf.length !== size || sha256(buf) !== codeHash) return 'blob_mismatch';
    // Lo que se guarda en el libro es el TEXTO del adjunto, no los bytes que salen de leerlo; y leer base64 ignora
    // todo lo que no es base64. Un zip de 131 bytes podía viajar dentro de 14 MB de relleno y cobrarse como 1 KB.
    // El texto tiene que ser exactamente la forma canónica de sus bytes: así lo guardado es lo firmado y lo cobrado.
    if (exact && buf.toString('base64') !== tx.blob) return 'blob_mismatch';
    if (size > p.maxZipKb * 1024) return 'blob_too_big';
    if (this.blobs.has(codeHash) || fresh?.has(codeHash)) return null;
    // El zip se abre para comprobarlo, pero NO se guarda todavía: solo si la operación que lo trae sale bien (ver
    // #execute). Antes se guardaba aquí, y una operación que fallaba dejaba su zip en la memoria de cada nodo.
    try { staged.set(codeHash, parseBlob(buf)); } catch (e) { return /^[a-z_]+$/.test(e.message) ? e.message : 'bad_zip'; }
    return null;
  }
  /** Lo que cuesta guardar en el libro el zip que trae una operación (0 si no trae). */
  blobCost(tx, p = this.params()) {
    const spec = typeof tx.blob === 'string' ? this.#blobSpec(tx) : null;
    return spec && Number.isSafeInteger(spec.size) && spec.size > 0 ? storageFee(spec.size, p) : 0;
  }
  /**
   * Lo que cuesta guardar en el libro la propia operación (versión 5; antes, 0): sus bytes, sin el zip, al mismo
   * precio y con el mismo redondeo que el zip. Es un cargo FIJO: depende solo de la operación tal como se firmó y del
   * ajuste vigente, se conoce antes de ejecutarla, no consume cómputo ni reduce el presupuesto de la lógica, y se
   * cobra prospere o no. No lo pagan las dos operaciones gratuitas (lo decide #execute), cuyo tamaño está acotado
   * por su forma exacta.
   */
  // `bytes`: si quien llama ya midió esa misma operación (la cola del nodo, que la tiene guardada y no la cambia).
  sizeCost(tx, p = this.params(), protocol = this.nextProtocol(), bytes) {
    return protocol >= 5 ? storageFee(bytes ?? txBytes(tx), p) : 0;
  }
  /**
   * Lo que una wallet tiene que poder pagar para que esta operación entre en el siguiente bloque, sin contar el pago
   * adjunto: comisión máxima + tamaño + zip. Es la suma que exige #execute a una operación que paga (las dos
   * gratuitas no pasan por aquí: `freeReport`, `claimProblem`). La cola del nodo la toma de aquí, para no llevar
   * otra copia de la cuenta; test/root.js compara esta cifra con la que exige un bloque, operación por operación.
   */
  due(tx, p = this.params(), protocol = this.nextProtocol()) {
    return this.maxFee(p, tx.service, tx.method, protocol) + this.sizeCost(tx, p, protocol) + (protocol >= 3 ? this.blobCost(tx, p) : 0);
  }
  /**
   * Lo que el nodo publica para que la web y la CLI calculen lo mismo sin copiar tablas del núcleo: la comisión
   * máxima (base + cómputo máximo) de una operación de app, de una del root y de cada operación del root con límite
   * propio, y el precio por KB de operación (0 mientras no rija la versión 5).
   */
  fees(p = this.params(), protocol = this.nextProtocol()) {
    const methods = {};
    for (const m of new Set([...Object.keys(K.ROOT_GAS_BY_METHOD), ...Object.keys(K.ROOT_GAS_V3)])) methods[m] = this.maxFee(p, ROOT, m, protocol);
    return { perKb: protocol >= 5 ? p.storagePerKb : 0, app: this.maxFee(p, undefined, undefined, protocol), root: this.maxFee(p, ROOT, undefined, protocol), methods };
  }
  /** ¿Ocupa la operación (sin su zip) más de lo que admite un bloque? Para la cola del nodo: la misma medida que #execute. */
  tooBig(tx, protocol = this.nextProtocol()) { return (protocol >= 5 ? txBytes(tx) : jsonSize({ ...tx, blob: undefined })) > K.MAX_TX_BYTES; }
  /** ¿Puede esta operación llevar un zip, y es el que dice llevar? (para la cola del nodo; null si está bien) */
  blobProblem(tx, p = this.params()) {
    if (tx.blob === undefined) return null;
    const spec = typeof tx.blob === 'string' ? this.#blobSpec(tx) : null;
    if (!spec) return 'bad_tx';
    const e = this.#checkBlob(tx, spec, p, new Map());
    return e === 'blob_mismatch' || e === 'blob_too_big' ? e : null;
  }

  /**
   * Ejecuta un bloque sobre el estado actual SIN aplicarlo. Devuelve las escrituras, los recibos de cada
   * operación, las recompensas emitidas y los eventos del mantenimiento.
   * strict=true (validar): cualquier tx inválida invalida el bloque. strict=false (proponer): se omite.
   */
  // budgetMs: tiempo real máximo por operación de app. Solo al proponer y al votar una propuesta; nunca al aplicar
  // un bloque ya decidido (sincronizar, recargar), donde el resultado tiene que ser el mismo en todos los nodos.
  #execute(block, txs, strict, budgetMs = 0, blockBudgetMs = 0) {
    let appMs = 0; // tiempo real gastado en operaciones de apps en este bloque
    // Las escrituras del bloque. Lo que escribe una operación se apunta aparte mientras se ejecuta (`begin`), para
    // poder deshacerlo entero (`undo`) si al final no entra en el bloque: ver el `catch` del bucle de operaciones.
    const W = new Journal();
    // Los zips que trae este bloque. Como las escrituras, NO entran en el núcleo al ejecutar sino al confirmar
    // (`commit`): ejecutar un bloque es también lo que hace un nodo para votar una propuesta, y una propuesta que no
    // llega a confirmarse no puede dejar nada. Antes se guardaban aquí mismo, y el zip de cada propuesta válida y
    // nunca confirmada (hasta 10 MB, gratis para un validador con poco stake) se quedaba en memoria para siempre
    // (ronda 31). Lo que el propio bloque publica y usa a continuación lo encuentra aquí.
    const fresh = new Map();
    this.need = false; // se activa si la ejecución toca un contenido borrado: entonces no vale re-ejecutar
    const read = (k) => {
      const v = W.has(k) ? W.get(k) ?? undefined : this.kv.get(k);
      if (isTomb(v)) { this.need = true; return undefined; }
      return v;
    };
    const getJ = (k) => { const v = read(k); return v === undefined ? undefined : JSON.parse(v); };
    const setJ = (k, v) => W.set(k, JSON.stringify(v));
    const bal = (a) => getJ(`${ROOT}/bal:${a}`) ?? 0;
    const addBal = (a, n) => setJ(`${ROOT}/bal:${a}`, bal(a) + n);
    const merge = (r) => { for (const [k, v] of r.writes) W.set(k, v); };
    // Los registros de stake con un prefijo, contando lo ya escrito en este bloque.
    const list = (prefix) => {
      const keys = new Set(this.#keys(prefix));
      for (const [k, v] of W) if (k.startsWith(prefix)) { if (v === null) keys.delete(k); else keys.add(k); }
      return keys;
    };
    const p = this.params(read);
    // Versión de protocolo en vigor en este bloque. Una red nace en la 1. Los stakers pueden votar pasar a la
    // siguiente a partir de un bloque dado (root/protocol_next); desde ese bloque, las reglas nuevas del núcleo se
    // aplican en todos los nodos a la vez. Un nodo cuyo software no conoce esa versión se detiene: seguir con las
    // reglas viejas le haría calcular otro resultado y quedarse en una cadena distinta sin saberlo.
    const protocol = this.protocolAt(block.height, read, block.time);
    if (protocol > K.PROTOCOL) throw Object.assign(new Error(`este nodo aplica la versión ${K.PROTOCOL} de las reglas y la red usa la ${protocol} desde el bloque ${block.height}: hay que actualizar el software del nodo`), { unsupportedProtocol: true });
    // (En la versión 1 el contexto que ve la lógica es exactamente el de siempre: así los libros ya escritos se
    // recalculan igual. La versión solo se le pasa a partir de la 2.)
    const ctx = { time: block.time, height: block.height, proposer: block.proposer, ...(protocol > 1 ? { protocol } : {}) };

    // 1) Rendimiento del stake: por cada nodo que firmó el bloque anterior se emite un porcentaje anual de su
    //    stake, proporcional al tiempo transcurrido, y se reparte entre QUIENES PUSIERON ese stake.
    //    El operador del nodo cobra las comisiones de los bloques que propone, no este rendimiento.
    //    No depende del número de bloques, así que fabricar bloques no da nada.
    const rewards = [];
    if (block.lastCommit && p.rewardBps > 0) {
      // Lo que se emite corresponde al tiempo pasado desde el bloque anterior, con un tope: en una red con poca
      // actividad pueden pasar días entre dos bloques. Desde la versión 2 el tope es un ajuste (rewardMaxDays).
      const cap = protocol >= 2 ? (p.rewardMaxDays ?? 1) * K.DAY_MS : K.DAY_MS;
      const dt = BigInt(Math.min(block.time - this.time, cap));
      let minted = 0;
      for (const { from } of block.lastCommit.sigs) {
        let amount = (BigInt(this.prevValidators.get(from)) * BigInt(p.rewardBps) * dt) / (10_000n * BigInt(K.YEAR_MS));
        const stakers = getJ(`${ROOT}/stakers:${from}`);
        if (stakers === undefined) {
          // Un registro por aportación: no se escribe el saldo de cada una en cada bloque. Se suma a lo que ha rendido
          // cada unidad de stake de ese nodo, y cada aportación cobra la diferencia cuando se toca (root: stake.js).
          // Se emite sobre el stake que el nodo tiene AHORA, si es menos que el que tenía al firmar: lo que ya salió
          // hacia la cola de retirada no rinde, ni su parte va a quien se quedó.
          const all = getJ(`${ROOT}/val:${from}`) ?? 0;
          const had = this.prevValidators.get(from);
          if (all < had) amount = (BigInt(all) * BigInt(p.rewardBps) * dt) / (10_000n * BigInt(K.YEAR_MS));
          if (amount <= 0n || all <= 0) continue;
          setJ(`${ROOT}/acc:${from}`, String(BigInt(getJ(`${ROOT}/acc:${from}`) ?? '0') + (amount * K.ACC_SCALE) / BigInt(all)));
          setJ(`${ROOT}/rewards_pool`, (getJ(`${ROOT}/rewards_pool`) ?? 0) + Number(amount));
          minted += Number(amount);
          rewards.push({ to: 'rewards', amount: Number(amount), node: from });
          continue;
        }
        const total = Object.values(stakers).reduce((a, b) => a + b, 0);
        if (amount <= 0n || total <= 0) continue;
        for (const staker of Object.keys(stakers).sort()) {
          const share = Number((amount * BigInt(stakers[staker])) / BigInt(total));
          if (share > 0) { addBal(staker, share); minted += share; rewards.push({ to: staker, amount: share, node: from }); }
        }
      }
      if (minted) setJ(`${ROOT}/supply`, (getJ(`${ROOT}/supply`) ?? 0) + minted);
    }

    // 2) Mantenimiento del root (renovaciones). Si falla, no bloquea la red.
    // Desde la versión 2, el mantenimiento sabe quién firmó el bloque anterior y quién debía: con eso aparta a los
    // nodos que llevan muchos bloques sin firmar.
    const tickArgs = protocol >= 2 && block.lastCommit ? { signers: block.lastCommit.sigs.map((x) => x.from), validators: [...this.prevValidators.keys()] } : {};
    const tick = this.#call(read, { list, fresh, service: ROOT, method: '_tick', args: tickArgs, system: true, gasLimit: K.SYSTEM_GAS, ctx: { ...ctx, sender: null, tx: block.prev, seed: block.prev } });
    if (tick.ok) merge(tick);

    // 3) Operaciones
    const receipts = [];
    const included = [];
    const rejected = [];
    const deferred = [];
    let claims = 0; // peticiones de tokens que han entrado en este bloque (versión 4): una como mucho
    for (const tx of txs) {
      W.begin();
      try {
        if (!tx || typeof tx !== 'object' || !RE.wallet.test(tx.from) || !RE.method.test(tx.method) || typeof tx.service !== 'string' || !tx.args || typeof tx.args !== 'object') throw invalid('bad_tx');
        // Desde la versión 3, una operación con argumentos anidados sin medida, o con campos que no son suyos (no van
        // firmados), no es válida.
        if (protocol >= 3 && (extraFields(tx) || tooDeep(tx, K.MAX_DEPTH + 1) || Array.isArray(tx.args))) throw invalid('bad_tx'); // lo mismo que exige la cola de un nodo
        // En cualquier versión: una operación marcada como borrada no se ejecuta (solo se reproduce desde su acta).
        if (tx.erased !== undefined || tx.hash !== undefined || tx.blobHash !== undefined) throw invalid('bad_tx');
        // Desde la versión 7 el servicio tiene que tener forma de servicio. Antes bastaba que fuera texto (hasta 32 KB,
        // y la operación fallaba con «no_service»); desde la 7 el recibo lo repite, y lo que va al recibo no lo cobra nadie.
        if (protocol >= 7 && !RE.service.test(tx.service)) throw invalid('bad_tx');
        if (!strict && included.length >= K.MAX_BLOCK_TXS) break; // el resto, al siguiente bloque
        // Al proponer: agotado el tiempo del bloque para apps, las que quedan esperan al siguiente (siguen en la cola).
        if (!strict && blockBudgetMs && appMs >= blockBudgetMs && tx.service !== ROOT) { deferred.push(tx); continue; }
        // Al proponer, este nodo no incluye operaciones de una app que acaba de resultar demasiado lenta aquí.
        if (!strict && (this.slowApps.get(tx.service) ?? 0) > Date.now()) throw invalid('too_slow');
        const hash = txHash(tx);
        // Desde la versión 5 el límite de tamaño y el cobro usan la misma medida: los bytes que se guardan. Antes el
        // límite contaba caracteres, y una operación «de 32 KB» con letras de tres bytes ocupaba 96.
        const bytes = protocol >= 5 ? txBytes(tx) : undefined;
        if ((bytes ?? jsonSize({ ...tx, blob: undefined })) > K.MAX_TX_BYTES) throw invalid('tx_too_big');
        if (tx.value !== undefined && (!Number.isSafeInteger(tx.value) || tx.value <= 0 || tx.service === ROOT)) throw invalid('bad_tx');
        // Desde la versión 4 la firma se exige en su forma exacta (crypto.js, `isSig`); antes no, y un bloque antiguo
        // tiene que seguir dando lo mismo. Lo que ya comprobó la entrada del nodo (`sigOk`) se comprobó en forma exacta.
        if (protocol >= 4 ? !isSig(tx.sig) || (!this.sigOk.has(hash) && !verifyTx(this.chain, tx)) : !this.sigOk.has(hash) && !verifyTx(this.chain, tx, true)) throw invalid('bad_signature');
        const nonce = getJ(`k/nonce:${tx.from}`) ?? 0;
        if (tx.nonce !== nonce + 1) throw invalid('bad_nonce', { expected: nonce + 1 });
        // Desde la versión 3, denunciar una doble firma con una prueba válida y aún no presentada no paga comisión:
        // si no, bastaba que ningún nodo honrado tuviera saldo libre para que la trampa quedase impune. No se puede
        // abusar: la prueba son dos firmas reales de un validador, y cada una se denuncia una sola vez.
        const freeReport = protocol >= 3 && this.#freeReport(tx, read, protocol < 4, protocol >= 5);
        // Desde la versión 4, pedir tokens: la operación solo es válida si en este punto del bloque prospera (ver
        // #claim), y entonces no paga comisión ni necesita saldo. Se ejecuta AQUÍ, antes de anotar nada (ni el nonce):
        // si no prospera, se rechaza sin haber dejado rastro; si prospera, su resultado es el que se aplica abajo, sin
        // volver a ejecutarla. Una sola por bloque, digan lo que digan las reglas.
        let claimed = null;
        if (protocol >= 4 && Kernel.isClaim(tx)) {
          if (claims > 0) throw invalid('handout_taken');
          // (Un fallo del motor no es un resultado: al proponer, la petición no entra; al validar, sigue hacia arriba.)
          try { claimed = this.#claim(tx, read, list, ctx, hash, block.prev, fresh); } catch (e) { if (e.invalidTx || strict || !e.hostFailure) throw e; throw invalid('too_slow'); }
        }
        const free = freeReport || !!claimed;
        const maxFee = free ? 0 : this.maxFee(p, tx.service, tx.method, protocol);
        // Desde la versión 5, cada operación paga además por los bytes que ocupa en el libro (sizeCost). Es un cargo
        // aparte del cómputo: se aparta entero AHORA, junto a la comisión máxima y antes de ejecutar nada, y se cobra
        // entero al final, prospere o no. La lógica dispone del mismo cómputo que antes (gasLimit no cambia) y no
        // puede gastar lo apartado. Antes de la versión 5 vale 0 y todo da lo mismo que daba.
        const size = free ? 0 : this.sizeCost(tx, p, protocol, bytes);
        if (bal(tx.from) < maxFee + size) throw invalid('cannot_pay_fee', { need: maxFee + size });

        const spec = this.#blobSpec(tx);
        // Un zip adjunto no va firmado por sí mismo: lo que se firma es su huella y su tamaño, dentro de los
        // argumentos de las dos únicas operaciones que lo usan (publicar una app, proponer un root nuevo). Desde la
        // versión 3, un adjunto en cualquier otra operación, o que no es el que la operación dice, la invalida: no
        // entra en el bloque. (Antes entraba como operación fallida, con sus megas, pagando solo la comisión mínima.)
        const staged = new Map();
        let pre = spec ? this.#checkBlob(tx, spec, p, staged, protocol >= 3, fresh) : null;
        if (protocol >= 3 && tx.blob !== undefined && (!spec || pre === 'blob_mismatch' || pre === 'blob_too_big')) throw invalid(spec ? pre : 'bad_tx');
        // Y cada byte que entra en el libro lo paga quien lo firma, salga bien la operación o no: hay que poder
        // pagar el alojamiento del zip además de la comisión.
        const storage = protocol >= 3 ? this.blobCost(tx, p) : 0;
        if (storage && bal(tx.from) < maxFee + size + storage) throw invalid('cannot_pay_fee', { need: maxFee + size + storage });

        // A partir de aquí la operación entra en el bloque y paga, tenga éxito o no.
        setJ(`k/nonce:${tx.from}`, nonce + 1);
        addBal(tx.from, -(maxFee + size));
        // Pago adjunto: pasa de quien firma al saldo del servicio ANTES de ejecutar su lógica, que lo ve en
        // ctx.value. Si la lógica rechaza la operación, el pago no llega a hacerse.
        const isReport = tx.service === ROOT && tx.method === 'report';
        const evidence = isReport && this.#checkEvidence(tx.args, protocol < 4);
        if (isReport && !evidence) pre = 'bad_evidence';
        // Parada de emergencia (la decide el stake, ver root/logic/governance.js): mientras dura, la red solo admite
        // proponer, votar y cerrar propuestas, y denunciar una doble firma (parar la red no debe dar impunidad a un
        // validador). Todo lo demás se rechaza, en cualquier servicio.
        const halt = JSON.parse(read(`${ROOT}/halt`) ?? 'null');
        if (!pre && halt && halt.until > block.time && !(tx.service === ROOT && ['propose', 'vote', 'close', 'report'].includes(tx.method))) pre = { error: 'halted', detail: { until: halt.until } };
        const value = tx.value ?? 0;
        const paid = new Map();
        if (!pre && value) {
          if (read(`${ROOT}/svc:${tx.service}`) === undefined) pre = { error: 'no_service' };
          else if (bal(tx.from) < value) pre = { error: 'insufficient_funds', detail: { missing: value - bal(tx.from) } };
          else {
            paid.set(`${ROOT}/bal:${tx.from}`, JSON.stringify(bal(tx.from) - value));
            paid.set(`${ROOT}/bal:${tx.service}`, JSON.stringify(bal(tx.service) + value));
          }
        }
        const t0 = budgetMs && tx.service !== ROOT ? performance.now() : 0;
        let r;
        try {
          r = claimed ?? (pre
          ? { ok: false, gas: 0, ...(typeof pre === 'string' ? { error: pre } : pre) }
          : this.#call((k) => (paid.has(k) ? paid.get(k) : read(k)), { list, fresh, hard: protocol >= 3, v5: protocol >= 5, budgetMs, service: tx.service, method: tx.method, args: tx.args, gasLimit: this.gasLimit(tx.service, p, tx.method, protocol), ctx: { ...ctx, sender: tx.from, tx: hash, seed: sha256(block.prev + hash), value, ...(evidence ? { evidence: true } : {}) } }));
        } catch (e) {
          // El motor falló (no la operación). Al proponer, esa operación no entra y la app queda apartada; al votar
          // o al aplicar, el error sigue hacia arriba: este nodo no vota ese bloque, o se detiene antes de anotar
          // un resultado que no puede garantizar.
          if (!e.hostFailure || strict) throw e;
          r = { slow: true };
        }
        if (r.heavy && budgetMs) r = { slow: true }; // antes de la versión 3: demasiada memoria, este nodo ni la propone ni la vota
        if (t0) appMs += performance.now() - t0;
        if (strict && blockBudgetMs && appMs > blockBudgetMs) throw new Error('la propuesta tarda demasiado en comprobarse'); // este nodo no la vota
        if (r.slow) {
          this.slowApps.set(tx.service, Date.now() + K.SLOW_APP_MS);
          if (strict) throw new Error('la propuesta lleva una operación demasiado lenta'); // este nodo no la vota
          throw invalid('too_slow'); // al proponer: no entra en el bloque
        }
        if (r.ok && protocol >= 3 && tooDeep([r.result, r.events], K.MAX_DEPTH + 2)) { r.ok = false; r.error = 'value_too_big'; r.writes = new Map(); r.events = []; delete r.result; }
        if (r.ok) {
          for (const [k, v] of paid) W.set(k, v);
          merge(r);
          if (value) r.events = [{ type: 'move', from: tx.from, to: tx.service, amount: value, why: 'app' }, ...r.events];
          // Orden de borrado aprobada por los stakers (solo la emite el root): los datos señalados salen del estado.
          // Nunca alcanza a lo del root ni a lo del núcleo.
          if (tx.service === ROOT) for (const e of r.events) if (e?.type === 'erase' && Array.isArray(e.targets)) for (const t of e.targets) {
            if (!t || typeof t.id !== 'string' || !['record', 'store'].includes(t.kind) || protectedKey(t.id + '/')) continue;
            const hit = t.kind === 'record' ? (k) => k === `${t.id}/${t.key}` : (k) => k.startsWith(t.id + '/');
            for (const k of [...this.kv.keys(), ...W.keys()]) if (hit(k) && (W.has(k) ? W.get(k) !== null : true)) W.set(k, null);
          }
        }

        // Comisión: una parte se destruye y el resto va a quien propone el bloque.
        if (r.ok) for (const [h, parsed] of staged) fresh.set(h, parsed); // el zip se conserva solo si su operación salió bien (y el bloque se confirma: ver `fresh`)
        // Publicar una app ya cobra su alojamiento dentro de las reglas. En los demás casos en que un zip queda en el
        // libro (la operación falló, o era una propuesta de root nuevo) el alojamiento se cobra aquí, con la comisión.
        const hosting = storage && !(r.ok && tx.method === 'deploy') ? Math.min(storage, bal(tx.from)) : 0;
        // El tamaño va con la comisión y tiene su mismo destino, que es también el del alojamiento del zip: una parte
        // se destruye y el resto va a quien propone.
        const fee = free ? 0 : p.baseFee + r.gas * p.gasPrice + hosting + size;
        const burned = Math.floor((fee * p.burnPct) / 100);
        addBal(tx.from, maxFee + size - fee);
        addBal(block.proposer, fee - burned);
        setJ(`${ROOT}/burned`, (getJ(`${ROOT}/burned`) ?? 0) + burned);
        setJ(`${ROOT}/supply`, (getJ(`${ROOT}/supply`) ?? 0) - burned);
        receipts.push({
          tx: hash, ok: r.ok,
          ...(r.ok ? { result: r.result, events: r.events } : { error: r.error, ...(r.detail ? { detail: r.detail } : {}) }),
          gas: r.gas, fee, burned, tip: fee - burned,
          w: r.ok ? [...r.writes.keys()].filter((k) => !protectedKey(k)).sort() : [], // qué datos de apps escribió
          ...(protocol >= 7 ? { op: opOf(tx) } : {}), // de quién es: firmado con el resultado del bloque
        });
        included.push(tx);
        if (claimed) claims += 1;
      } catch (e) {
        if (strict || !e.invalidTx) throw e;
        // Una operación que no entra en el bloque no deja NADA en él. Casi todos los rechazos ocurren antes de anotar
        // nada, pero uno no: la operación de app que resulta demasiado lenta al proponer se descubre al ejecutarla,
        // cuando ya se han anotado su número de operación y la comisión apartada. Antes se quedaban escritos, y el
        // bloque propuesto llevaba un resultado que ningún nodo (ni el que lo proponía) obtenía al validarlo: esa
        // ronda se perdía. La regla no es «deshacer esos dos apuntes»: es que el rechazo deshace todo lo escrito
        // desde que empezó la operación, sea lo que sea.
        W.undo();
        rejected.push(tx);
      }
    }
    W.begin(); // lo que quede por escribir ya no es de ninguna operación
    const events = tick.ok ? tick.events : [];
    if (this.need) throw needRecord();
    const fx = { writes: [...W].sort(([a], [b]) => (a < b ? -1 : 1)), receipts, rewards, events };
    return { W, receipts, included, rejected, results: resultsOf(this.results, fx), rewards, events, fx, blobs: fresh };
  }

  /**
   * Aplica un bloque a partir de su acta, sin volver a ejecutarlo. Se usa cuando falta un contenido borrado.
   * No se fía del acta: la contrasta con el resultado que firmó el bloque, huella a huella, y exige que todo lo
   * contable esté presente. Lo único que puede faltar es contenido de apps.
   */
  #replay(block, fx) {
    const bad = (why) => new Error(`bloque ${block.height}: ${why}`);
    if (!fx || !Array.isArray(fx.writes) || !Array.isArray(fx.receipts) || !Array.isArray(fx.rewards) || !Array.isArray(fx.events)) throw bad('falta contenido y no hay acta con la que comprobarlo');
    if (fx.receipts.length !== block.txs.length) throw bad('el acta no corresponde a sus operaciones');
    const W = new Map();
    for (const w of fx.writes) {
      const [k, v] = Array.isArray(w) ? w : [];
      if (typeof k !== 'string') throw bad('acta mal formada');
      if (v === null || typeof v === 'string') W.set(k, v);
      else if (v && RE.hash.test(v.h) && !protectedKey(k)) W.set(k, TOMB + v.h);
      else throw bad('falta un valor que no se puede borrar: ' + k);
    }
    block.txs.forEach((tx, i) => {
      const r = fx.receipts[i];
      if (!r || r.tx !== txId(tx)) throw bad('el acta no corresponde a sus operaciones');
      if ((tx.erased || r.erased) && tx.service === ROOT) throw bad('falta una operación que no se puede borrar');
      if (tx.erased && !r.erased) throw bad('acta incoherente');
    });
    if (resultsOf(this.results, fx) !== block.results) throw bad('el acta no coincide con el resultado firmado');
    // Quién envió cada operación y con qué número. De una operación entera lo dice su huella; de una borrada, no (ver
    // `erasedForm`). Pero el acta, ya contrastada con lo firmado, lleva el número de operación con que queda cada
    // remitente (`k/nonce:<wallet>`, que no se puede borrar), y el estado, el que tenía: las operaciones del bloque
    // tienen que ser exactamente las que llevan de uno a otro, en orden. Así nadie puede atribuir una operación
    // borrada a una wallet que no operó en ese bloque, ni quitársela a la que sí. (Desde la versión 7 el recibo
    // firmado lleva además el servicio, el método y el pago: ver `receiptCommit`.)
    // Desde la versión 7 lo dice, entero, el recibo firmado: cada operación del bloque, borrada o no, tiene que ser
    // la de su recibo en sus cinco campos. Un bloque de la 7 sin eso en un recibo, o uno anterior que lo traiga, no
    // es lo que firmó la red (el acta ya se ha contrastado: esto solo puede fallar en lo que la operación dice de sí).
    const signedOp = this.protocolAt(block.height, undefined, block.time) >= 7;
    block.txs.forEach((tx, i) => {
      const op = fx.receipts[i].op;
      if (!signedOp) { if (op !== undefined) throw bad('acta incoherente'); return; }
      if (!op || typeof op !== 'object' || Object.keys(op).some((key) => !OP_KEYS.includes(key))) throw bad('acta incoherente');
      for (const key of OP_KEYS) if (op[key] !== tx[key]) throw bad(`una operación no es la de su recibo firmado (${key})`);
    });
    const nonces = new Map();
    for (const tx of block.txs) {
      if (typeof tx.from !== 'string') throw bad('operación sin remitente');
      const next = (nonces.get(tx.from) ?? JSON.parse(this.kv.get(`k/nonce:${tx.from}`) ?? '0')) + 1;
      if (tx.nonce !== next) throw bad('una operación no lleva el número que le toca a su remitente');
      nonces.set(tx.from, next);
    }
    let counted = 0;
    for (const [k, v] of W) if (k.startsWith('k/nonce:')) { counted += 1; if (v !== JSON.stringify(nonces.get(k.slice(8)))) throw bad('los remitentes de las operaciones no son los que dice el acta'); }
    if (counted !== nonces.size) throw bad('los remitentes de las operaciones no son los que dice el acta');
    // Los zips que sí siguen en el bloque se cargan igual que al ejecutarlo (y entran, igual, al confirmarlo).
    const fresh = new Map();
    for (const [i, tx] of block.txs.entries()) {
      if (!fx.receipts[i]?.ok) continue; // el zip de una operación que falló no se conserva
      const spec = typeof tx.blob === 'string' && !tx.erased ? this.#blobSpec(tx) : null;
      if (!spec || this.blobs.has(spec.codeHash) || fresh.has(spec.codeHash)) continue;
      const buf = Buffer.from(tx.blob, 'base64');
      if (sha256(buf) === spec.codeHash) try { fresh.set(spec.codeHash, parseBlob(buf)); } catch { /* zip inválido: la operación ya falló en su día */ }
    }
    const receipts = fx.receipts.map((r) => (r.erased ? { ...r, events: r.moves } : r));
    return { W, receipts, included: block.txs, rejected: [], results: block.results, rewards: fx.rewards, events: fx.events, fx, replayed: true, blobs: fresh };
  }

  /** Construye un bloque con las operaciones válidas de la cola. */
  build(txs, proposer, now = Date.now()) {
    const picked = [];
    let blobBytes = 0;
    // Se recorre toda la cola, no solo las primeras: si las de delante no caben (el tiempo del bloque para apps se
    // agotó, una app está apartada), las de detrás no tienen por qué esperar. El tope de operaciones por bloque se
    // aplica a las que entran (en #execute).
    for (const tx of txs) {
      blobBytes += tx.blob?.length ?? 0;
      if (blobBytes > 8 * 1024 * 1024 && picked.length) break;
      picked.push(tx);
    }
    const draft = { chain: this.chain, height: this.height + 1, prev: this.lastHash, time: Math.max(now, this.time + 1), proposer, lastCommit: this.lastCommit };
    const exec = this.#execute(draft, picked, false, K.SLOW_TX_MS, K.SLOW_BLOCK_MS);
    const block = blockForm({ ...draft, txs: exec.included, results: exec.results }); // la forma única (arriba)
    block.hash = blockHash(block);
    return { block, exec };
  }

  /** Valida un bloque re-ejecutándolo. Lanza si no es exactamente lo que este nodo habría calculado. */
  // `received`: el bloque llega de otro nodo (sincronización), no del libro propio: si hay que aplicarlo por su acta, se
  // le exige además la forma exacta (`strangeForm`).
  validate(block, { checkTime = true, fx, budgetMs = 0, blockBudgetMs = 0, received = false } = {}) {
    if (!block || block.chain !== this.chain) throw new Error('bloque de otra red');
    if (block.height !== this.height + 1 || block.prev !== this.lastHash) throw new Error('el bloque no encadena');
    if (!Number.isSafeInteger(block.time) || block.time <= this.time) throw new Error('hora de bloque inválida');
    if (checkTime && block.time > Date.now() + K.MAX_CLOCK_DRIFT) throw new Error('bloque con hora futura');
    // Ni atrasada: fechar un bloque justo después del anterior, tras días sin actividad, dejaría sin rendimiento a
    // quienes firmaron antes del hueco y se lo daría entero a quienes firmen este.
    if (checkTime && block.time < Date.now() - K.MAX_BLOCK_AGE) throw new Error('bloque con hora atrasada');
    if (!this.validators.has(block.proposer)) throw new Error('el proponente no es validador');
    if (!Array.isArray(block.txs) || block.txs.length > K.MAX_BLOCK_TXS) throw new Error('lista de operaciones inválida');
    // Una operación trae su zip (`blob`) o, si ya no lo tiene, su huella (`blobHash`): nunca las dos cosas, ni un zip
    // en una operación borrada. La huella del bloque solo cubre una de las dos, así que un bloque servido con ambas
    // pasaba por auténtico y dejaba en el libro de quien lo recibía un campo que nadie había firmado (ronda 27).
    for (const t of block.txs) {
      if (!t || typeof t !== 'object') throw new Error('lista de operaciones inválida');
      if (t.blobHash !== undefined && (typeof t.blobHash !== 'string' || !RE.hash.test(t.blobHash))) throw new Error('operación con una huella de zip mal formada');
      if (t.blob !== undefined && (t.blobHash !== undefined || t.erased !== undefined)) throw new Error('operación con un zip y, a la vez, con la marca de que no lo tiene');
      if (t.erased !== undefined) { const odd = erasedForm(t); if (odd) throw new Error(`operación borrada mal formada: ${odd}`); }
    }
    const oldForm = this.protocolAt(block.height, undefined, block.time) < 4; // antes de la versión 4 no se exigía la forma exacta de las firmas
    if (block.height === 1 ? block.lastCommit !== null : !this.verifyCommit(this.lastHash, this.height, block.lastCommit, this.prevValidators, oldForm)) {
      throw new Error('firmas del bloque anterior inválidas');
    }
    if (blockHash(block) !== block.hash) throw new Error('hash de bloque inválido');
    if (this.protocolAt(block.height, undefined, block.time) > K.PROTOCOL) throw Object.assign(new Error(`la red usa una versión de las reglas que este nodo no conoce desde el bloque ${block.height}: hay que actualizar el software del nodo`), { unsupportedProtocol: true });
    // Mientras se pueda, el bloque se vuelve a ejecutar entero: es la comprobación más fuerte. Solo si le falta un
    // contenido borrado, o lee uno, se recurre a su acta.
    if (block.txs.every((t) => !t.erased && !t.blobHash)) {
      this.need = false;
      try {
        const exec = this.#execute(block, block.txs, true, budgetMs, blockBudgetMs);
        if (exec.results !== block.results) throw new Error('el resultado de ejecutar el bloque no coincide');
        return exec;
      } catch (e) {
        // Si la ejecución tocó un contenido que falta (`need`), CUALQUIER fallo suyo puede venir de esa falta, no solo
        // el aviso del final: una entrega de tokens con las reglas de entonces retiradas falla con «no_logic», y una
        // operación que solo podía pagar gracias a otra cuya app ya no está, con «cannot_pay_fee». Antes solo se
        // recurría al acta con el aviso del final, y esos bloques dejaban al nodo sin arrancar (ronda 30). El acta
        // no es un atajo: se contrasta, huella a huella, con el resultado que firmó el bloque.
        if (!e.needRecord && !this.need) throw e;
      }
    }
    const acta = typeof fx === 'function' ? fx() : fx; // quien sincroniza trae el acta sin interpretar: solo se lee si hace falta
    // Antes de la versión 3 una operación podía llevar campos de más y era válida: a esos bloques no se les exige.
    if (received) { const odd = strangeForm(block, acta, this.protocolAt(block.height, undefined, block.time) < 3); if (odd) throw new Error(`bloque ${block.height}: ${odd}`); }
    return this.#replay(block, acta);
  }

  /** Aplica un bloque ya validado y firmado por más de 2/3 del stake. */
  commit(block, exec, commit) {
    for (const [k, v] of exec.W) { if (v === null) this.kv.delete(k); else this.kv.set(k, v); this.#note(k, v); }
    for (const [h, parsed] of exec.blobs ?? []) this.blobs.set(h, parsed);
    this.height = block.height;
    this.time = block.time;
    this.lastHash = block.hash;
    this.results = exec.results;
    this.lastCommit = commit;
    // El turno de proponer avanza tantos pasos como rondas hicieron falta para este bloque, con el conjunto que
    // validaba; después se ajusta al conjunto nuevo: quien sale pierde su sitio y quien entra empieza al final.
    // Hasta la versión 2 se usaba la ronda de las firmas con que ESTE nodo vio decidirse el bloque, que no forma
    // parte del bloque: dos nodos podían verlo decidirse en rondas distintas y discrepar para siempre de a quién le
    // toca. Desde la 3 se usa un dato que todos tienen igual: un paso por bloque, más la ronda de las firmas del
    // bloque anterior, que este bloque lleva dentro.
    const steps = this.protocolAt(block.height, undefined, block.time) >= 3 ? 1 + (Number.isSafeInteger(block.lastCommit?.round) ? block.lastCommit.round : 0) : (commit?.round ?? 0) + 1;
    for (let i = 0; i < steps; i++) Kernel.turn(this.prio, this.validators);
    this.prevValidators = this.validators;
    this.validators = this.#validators();
    let total = 0;
    for (const v of this.validators.values()) total += v;
    for (const a of [...this.prio.keys()]) if (!this.validators.has(a)) this.prio.delete(a);
    for (const a of this.validators.keys()) if (!this.prio.has(a)) this.prio.set(a, -total);
    // Se centran en torno a cero para que no crezcan sin límite.
    let sum = 0;
    for (const v of this.prio.values()) sum += v;
    const shift = this.prio.size ? Math.trunc(sum / this.prio.size) : 0;
    if (shift) for (const [a, v] of this.prio) this.prio.set(a, v - shift);
  }
}

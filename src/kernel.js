// Núcleo: estado de la red y transición de estado. Es la parte mínima que no vive en el servicio root:
// firmas, cobro del cómputo, ejecución de lógica y validación de bloques.
import { K, DEFAULT_PARAMS, DEFAULT_TOKEN, PARAMS_META, RE } from './params.js';
import { sha256, canonical, verify, verifyTx, txHash } from './crypto.js';
import { parseBlob } from './blobs.js';
import { runLogic } from './vm.js';

const ROOT = K.ROOT;
const invalid = (code, detail) => Object.assign(new Error(code), { invalidTx: true, code, detail });

export const voteBody = (chain, v) => ({ chain, t: v.t, height: v.height, round: v.round, block: v.block });

export function blockHash(b) {
  return sha256(canonical({
    chain: b.chain, height: b.height, prev: b.prev, time: b.time, proposer: b.proposer, results: b.results,
    txs: b.txs.map((t) => txHash(t) + (t.blob ? ':' + sha256(t.blob) : '')),
    lastCommit: b.lastCommit,
  }));
}

export class Kernel {
  constructor(genesis) {
    this.genesis = genesis;
    this.chain = genesis.chain;
    this.kv = new Map(); // "<almacén>/<clave>" → JSON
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
      service: ROOT, method: '_genesis', system: true, gasLimit: K.SYSTEM_GAS,
      args: {
        // Los ajustes iniciales son parte del génesis: una red ya creada no cambia aunque el código añada ajustes.
        founder: genesis.founder, alloc: genesis.alloc, validators: genesis.validators, params: genesis.params ?? DEFAULT_PARAMS, meta: genesis.meta ?? PARAMS_META,
        token: { ...DEFAULT_TOKEN, ...genesis.token, decimals: K.DECIMALS },
      },
      ctx: { sender: null, time: genesis.time, height: 0, proposer: null, tx: this.lastHash, seed: this.lastHash },
    });
    if (!r.ok) throw new Error('génesis inválido: ' + r.error);
    for (const [k, v] of r.writes) this.kv.set(k, v);
    this.genesisEvents = r.events; // los movimientos con los que nace la red
    this.validators = this.#validators();
    this.prevValidators = this.validators;
  }

  // ── Lecturas ──────────────────────────────────────────────────────────────

  get(store, key) {
    const v = this.kv.get(`${store}/${key}`);
    return v === undefined ? undefined : JSON.parse(v);
  }

  list(store, prefix = '', limit = 200) {
    const p = `${store}/${prefix}`;
    const keys = [];
    for (const k of this.kv.keys()) if (k.startsWith(p)) keys.push(k);
    return keys.sort().slice(0, limit).map((k) => ({ key: k.slice(store.length + 1), value: JSON.parse(this.kv.get(k)) }));
  }

  params(read = (k) => this.kv.get(k)) {
    let stored = {};
    try { stored = JSON.parse(read(`${ROOT}/params`) ?? '{}'); } catch { /* se usan los valores por defecto */ }
    const p = {};
    for (const [k, m] of Object.entries(PARAMS_META)) p[k] = Number.isSafeInteger(stored[k]) && stored[k] >= m.min && stored[k] <= m.max ? stored[k] : m.def;
    return p;
  }

  token() { return this.get(ROOT, 'token') ?? { ...DEFAULT_TOKEN, decimals: K.DECIMALS }; }
  nonce(address) { return this.get('k', 'nonce:' + address) ?? 0; }
  balance(address) { return this.get(ROOT, 'bal:' + address) ?? 0; }
  maxFee(p = this.params()) { return p.baseFee + p.gasLimit * p.gasPrice; }

  #validators() {
    const stakes = this.get(ROOT, 'validators') ?? {};
    const min = this.params().minStake;
    const active = Object.entries(stakes).filter(([a, s]) => RE.wallet.test(a) && Number.isSafeInteger(s) && s >= min).sort(([a], [b]) => (a < b ? -1 : 1));
    return active.length ? new Map(active) : this.validators; // la red nunca se queda sin validadores
  }

  get totalStake() { let t = 0; for (const s of this.validators.values()) t += s; return t; }

  /** Proponente de una ronda: sorteo determinista ponderado por stake. */
  proposer(round) {
    let x = BigInt('0x' + sha256(`${this.lastHash}:${round}`)) % BigInt(this.totalStake);
    for (const [addr, s] of this.validators) {
      if (x < BigInt(s)) return addr;
      x -= BigInt(s);
    }
  }

  /** ¿Firman este bloque validadores con más de 2/3 del stake? */
  verifyCommit(hash, height, commit, validators) {
    if (!commit || !Number.isInteger(commit.round) || !Array.isArray(commit.sigs)) return false;
    const seen = new Set();
    let power = 0;
    let total = 0;
    for (const s of validators.values()) total += s;
    for (const { from, sig } of commit.sigs) {
      if (seen.has(from) || !validators.has(from)) return false;
      if (!verify(voteBody(this.chain, { t: 'precommit', height, round: commit.round, block: hash }), sig, from)) return false;
      seen.add(from);
      power += validators.get(from);
    }
    return power * 3 > total * 2;
  }

  // ── Ejecución ─────────────────────────────────────────────────────────────

  #call(read, { service, method, args, ctx, gasLimit, system }) {
    const none = (error) => ({ ok: false, error, gas: 0, writes: new Map(), events: [] });
    const raw = read(`${ROOT}/svc:${service}`);
    if (raw === undefined) return none('no_service');
    const svc = JSON.parse(raw);
    const code = this.blobs.get(svc.codeHash)?.logic;
    if (!code) return none('no_logic');
    return runLogic({
      code, method, args, read, gasLimit, system, stores: svc.stores,
      ctx: { value: 0, ...ctx, service, owner: svc.owner, store: svc.stores[0], stores: svc.stores },
    });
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
  #checkEvidence(args) {
    const { a, b } = args ?? {};
    const ok = (v) => v && typeof v === 'object' && ['prevote', 'precommit'].includes(v.t) && Number.isSafeInteger(v.height) && v.height >= 1 && v.height <= this.height + 1
      && Number.isSafeInteger(v.round) && v.round >= 0 && RE.wallet.test(v.from) && typeof v.sig === 'string' && (v.block === null || RE.hash.test(v.block));
    if (!ok(a) || !ok(b)) return false;
    if (a.from !== b.from || a.t !== b.t || a.height !== b.height || a.round !== b.round || a.block === b.block) return false;
    return verify(voteBody(this.chain, a), a.sig, a.from) && verify(voteBody(this.chain, b), b.sig, b.from);
  }

  #checkBlob(tx, spec, p) {
    const { codeHash, size } = spec;
    if (typeof tx.blob !== 'string') return 'blob_missing';
    if (!RE.hash.test(codeHash) || !Number.isSafeInteger(size)) return 'blob_mismatch';
    const buf = Buffer.from(tx.blob, 'base64');
    if (buf.length !== size || sha256(buf) !== codeHash) return 'blob_mismatch';
    if (size > p.maxZipKb * 1024) return 'blob_too_big';
    if (this.blobs.has(codeHash)) return null;
    try { this.blobs.set(codeHash, parseBlob(buf)); } catch (e) { return /^[a-z_]+$/.test(e.message) ? e.message : 'bad_zip'; }
    return null;
  }

  /**
   * Ejecuta un bloque sobre el estado actual SIN aplicarlo. Devuelve las escrituras, los recibos de cada
   * operación, las recompensas emitidas y los eventos del mantenimiento.
   * strict=true (validar): cualquier tx inválida invalida el bloque. strict=false (proponer): se omite.
   */
  #execute(block, txs, strict) {
    const W = new Map();
    const read = (k) => (W.has(k) ? W.get(k) ?? undefined : this.kv.get(k));
    const getJ = (k) => { const v = read(k); return v === undefined ? undefined : JSON.parse(v); };
    const setJ = (k, v) => W.set(k, JSON.stringify(v));
    const bal = (a) => getJ(`${ROOT}/bal:${a}`) ?? 0;
    const addBal = (a, n) => setJ(`${ROOT}/bal:${a}`, bal(a) + n);
    const merge = (r) => { for (const [k, v] of r.writes) W.set(k, v); };
    const p = this.params(read);
    const ctx = { time: block.time, height: block.height, proposer: block.proposer };

    // 1) Rendimiento del stake: por cada nodo que firmó el bloque anterior se emite un porcentaje anual de su
    //    stake, proporcional al tiempo transcurrido, y se reparte entre QUIENES PUSIERON ese stake.
    //    El operador del nodo cobra las comisiones de los bloques que propone, no este rendimiento.
    //    No depende del número de bloques, así que fabricar bloques no da nada.
    const rewards = [];
    if (block.lastCommit && p.rewardBps > 0) {
      const dt = BigInt(Math.min(block.time - this.time, K.DAY_MS));
      let minted = 0;
      for (const { from } of block.lastCommit.sigs) {
        const amount = (BigInt(this.prevValidators.get(from)) * BigInt(p.rewardBps) * dt) / (10_000n * BigInt(K.YEAR_MS));
        const stakers = getJ(`${ROOT}/stakers:${from}`) ?? {};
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
    const tick = this.#call(read, { service: ROOT, method: '_tick', args: {}, system: true, gasLimit: K.SYSTEM_GAS, ctx: { ...ctx, sender: null, tx: block.prev, seed: block.prev } });
    if (tick.ok) merge(tick);

    // 3) Operaciones
    const receipts = [];
    const included = [];
    const rejected = [];
    for (const tx of txs) {
      try {
        if (!tx || typeof tx !== 'object' || !RE.wallet.test(tx.from) || !RE.method.test(tx.method) || typeof tx.service !== 'string' || !tx.args || typeof tx.args !== 'object') throw invalid('bad_tx');
        const hash = txHash(tx);
        if (JSON.stringify({ ...tx, blob: undefined }).length > K.MAX_TX_BYTES) throw invalid('tx_too_big');
        if (tx.value !== undefined && (!Number.isSafeInteger(tx.value) || tx.value <= 0 || tx.service === ROOT)) throw invalid('bad_tx');
        if (!verifyTx(this.chain, tx)) throw invalid('bad_signature');
        const nonce = getJ(`k/nonce:${tx.from}`) ?? 0;
        if (tx.nonce !== nonce + 1) throw invalid('bad_nonce', { expected: nonce + 1 });
        const maxFee = this.maxFee(p);
        if (bal(tx.from) < maxFee) throw invalid('cannot_pay_fee', { need: maxFee });

        // A partir de aquí la operación entra en el bloque y paga, tenga éxito o no.
        setJ(`k/nonce:${tx.from}`, nonce + 1);
        addBal(tx.from, -maxFee);
        const spec = this.#blobSpec(tx);
        let pre = spec ? this.#checkBlob(tx, spec, p) : null;
        // Pago adjunto: pasa de quien firma al saldo del servicio ANTES de ejecutar su lógica, que lo ve en
        // ctx.value. Si la lógica rechaza la operación, el pago no llega a hacerse.
        const isReport = tx.service === ROOT && tx.method === 'report';
        const evidence = isReport && this.#checkEvidence(tx.args);
        if (isReport && !evidence) pre = 'bad_evidence';
        // Parada de emergencia (la decide el stake, ver root/logic/governance.js): mientras dura, la red solo admite
        // proponer, votar y cerrar propuestas. Todo lo demás se rechaza, en cualquier servicio.
        const halt = JSON.parse(read(`${ROOT}/halt`) ?? 'null');
        if (!pre && halt && halt.until > block.time && !(tx.service === ROOT && ['propose', 'vote', 'close'].includes(tx.method))) pre = { error: 'halted', detail: { until: halt.until } };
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
        const r = pre
          ? { ok: false, gas: 0, ...(typeof pre === 'string' ? { error: pre } : pre) }
          : this.#call((k) => (paid.has(k) ? paid.get(k) : read(k)), { service: tx.service, method: tx.method, args: tx.args, gasLimit: p.gasLimit, ctx: { ...ctx, sender: tx.from, tx: hash, seed: sha256(block.prev + hash), value, ...(evidence ? { evidence: true } : {}) } });
        if (r.ok) {
          for (const [k, v] of paid) W.set(k, v);
          merge(r);
          if (value) r.events = [{ type: 'move', from: tx.from, to: tx.service, amount: value, why: 'app' }, ...r.events];
        }

        // Comisión: una parte se destruye y el resto va a quien propone el bloque.
        const fee = p.baseFee + r.gas * p.gasPrice;
        const burned = Math.floor((fee * p.burnPct) / 100);
        addBal(tx.from, maxFee - fee);
        addBal(block.proposer, fee - burned);
        setJ(`${ROOT}/burned`, (getJ(`${ROOT}/burned`) ?? 0) + burned);
        setJ(`${ROOT}/supply`, (getJ(`${ROOT}/supply`) ?? 0) - burned);
        receipts.push({
          tx: hash, ok: r.ok,
          ...(r.ok ? { result: r.result, events: r.events } : { error: r.error, ...(r.detail ? { detail: r.detail } : {}) }),
          gas: r.gas, fee, burned, tip: fee - burned,
        });
        included.push(tx);
      } catch (e) {
        if (strict || !e.invalidTx) throw e;
        rejected.push(tx);
      }
    }
    const events = tick.ok ? tick.events : [];
    const results = sha256(this.results + canonical({ writes: [...W].sort(([a], [b]) => (a < b ? -1 : 1)), receipts, rewards, events }));
    return { W, receipts, included, rejected, results, rewards, events };
  }

  /** Construye un bloque con las operaciones válidas de la cola. */
  build(txs, proposer, now = Date.now()) {
    const picked = [];
    let blobBytes = 0;
    for (const tx of txs) {
      if (picked.length >= K.MAX_BLOCK_TXS) break;
      blobBytes += tx.blob?.length ?? 0;
      if (blobBytes > 8 * 1024 * 1024 && picked.length) break;
      picked.push(tx);
    }
    const block = { chain: this.chain, height: this.height + 1, prev: this.lastHash, time: Math.max(now, this.time + 1), proposer, lastCommit: this.lastCommit };
    const exec = this.#execute(block, picked, false);
    block.txs = exec.included;
    block.results = exec.results;
    block.hash = blockHash(block);
    return { block, exec };
  }

  /** Valida un bloque re-ejecutándolo. Lanza si no es exactamente lo que este nodo habría calculado. */
  validate(block, { checkTime = true } = {}) {
    if (!block || block.chain !== this.chain) throw new Error('bloque de otra red');
    if (block.height !== this.height + 1 || block.prev !== this.lastHash) throw new Error('el bloque no encadena');
    if (!Number.isSafeInteger(block.time) || block.time <= this.time) throw new Error('hora de bloque inválida');
    if (checkTime && block.time > Date.now() + K.MAX_CLOCK_DRIFT) throw new Error('bloque con hora futura');
    if (!this.validators.has(block.proposer)) throw new Error('el proponente no es validador');
    if (!Array.isArray(block.txs) || block.txs.length > K.MAX_BLOCK_TXS) throw new Error('lista de operaciones inválida');
    if (block.height === 1 ? block.lastCommit !== null : !this.verifyCommit(this.lastHash, this.height, block.lastCommit, this.prevValidators)) {
      throw new Error('firmas del bloque anterior inválidas');
    }
    if (blockHash(block) !== block.hash) throw new Error('hash de bloque inválido');
    const exec = this.#execute(block, block.txs, true);
    if (exec.results !== block.results) throw new Error('el resultado de ejecutar el bloque no coincide');
    return exec;
  }

  /** Aplica un bloque ya validado y firmado por más de 2/3 del stake. */
  commit(block, exec, commit) {
    for (const [k, v] of exec.W) { if (v === null) this.kv.delete(k); else this.kv.set(k, v); }
    this.height = block.height;
    this.time = block.time;
    this.lastHash = block.hash;
    this.results = exec.results;
    this.lastCommit = commit;
    this.prevValidators = this.validators;
    this.validators = this.#validators();
  }
}

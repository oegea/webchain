// Consenso BFT por stake (algoritmo de Tendermint): por cada altura hay rondas con un proponente
// sorteado por stake; los validadores votan en dos fases (prevoto y precompromiso) y un bloque es
// definitivo cuando lo precompromete más de 2/3 del stake. Tolera hasta 1/3 de stake caído o malicioso.
import { K } from './params.js';
import { sign, verify } from './crypto.js';
import { blockHash, blockForm, voteBody } from './kernel.js';

/**
 * Memoria de lo que este nodo ya ha firmado en la altura en curso. Se guarda en disco antes de firmar, para que
 * un reinicio a mitad de bloque no le lleve a firmar dos cosas distintas en la misma ronda (lo que la red
 * penaliza como doble firma, aunque sea un despiste).
 */
export class VoteLog {
  constructor(load = () => null, save = () => {}) {
    this.save = save;
    this.state = load() ?? { height: 0, signed: {} };
  }
  /** Lo que se puede firmar para esa altura, fase y ronda: lo ya firmado si lo hubo; si no, lo nuevo (y se anota). */
  guard(height, t, round, block) {
    if (this.state.height !== height) this.state = { height, signed: {} };
    const key = `${t}:${round}`;
    if (key in this.state.signed) return this.state.signed[key];
    this.state.signed[key] = block;
    this.save(this.state);
    return block;
  }
  /** Alturas en las que este nodo no firma nada: las que tuvo que reparar (ya firmó en ellas otro bloque). */
  muted(height) { return height <= (this.mute ?? 0); }
  has(height, t, round) { return this.state.height === height && `${t}:${round}` in this.state.signed; }
}

/**
 * La forma única de un mensaje de consenso: sus campos, en su orden, y ninguno más. Un nodo guarda y reenvía los
 * mensajes en esta forma, no como le llegaron: lo que no va firmado (un campo de más, el orden de las claves) no
 * viaja de nodo en nodo. El bloque de una propuesta, en la forma única de un bloque (src/kernel.js).
 */
export function messageForm(msg) {
  if (!msg || typeof msg !== 'object' || Array.isArray(msg)) return msg;
  const { t, height, round, block, validRound, from, sig } = msg;
  if (t === 'proposal') return { t, height, round, block: block && typeof block === 'object' && !Array.isArray(block) ? blockForm(block) : block, validRound, from, sig };
  if (t === 'prevote' || t === 'precommit') return { t, height, round, block, from, sig };
  return msg;
}

export class Consensus {
  constructor({ kernel, wallet, mempool, send, commit, onEvidence = () => {}, votes = new VoteLog(), log = () => {} }) {
    Object.assign(this, { kernel, wallet, mempool, send, commit, onEvidence, votes, log });
    this.me = wallet.address;
    this.timers = [];
    this.checking = false;
    setInterval(() => this.#regossip(), 1000).unref();
    this.reset();
  }

  /** Empieza la altura siguiente a la última confirmada. */
  reset() {
    this.resetAt = Date.now(); // cuándo se confirmó el último bloque
    for (const t of this.timers) clearTimeout(t);
    this.timers = [];
    this.armed = new Set();
    this.h = this.kernel.height + 1;
    this.locked = null; this.lockedRound = -1; // bloque al que estoy comprometido
    this.valid = null; this.validRound = -1; // último bloque que vi con 2/3 de prevotos
    this.proposals = new Map(); // ronda → mensaje de propuesta
    this.ballots = new Map(); // "tipo:ronda" → Map(validador → voto)
    this.checked = new Map(); // hash → resultado de validar (o false)
    this.timely = new Map(); // hash → ¿llegó con una hora razonable la primera vez que se propuso?
    this.mine = [];
    this.seen = false;
    this.#startRound(0);
  }

  // Proponer se aplaza al final de la vuelta en curso: las operaciones que llegan juntas entran en un mismo bloque,
  // en vez de una por bloque. No añade espera: es el mismo instante, después de leer lo que ya había llegado.
  onTx() {
    if (this.txSoon) return;
    this.txSoon = true;
    setImmediate(() => { this.txSoon = false; this.#tryPropose(); this.#arm('propose'); });
  }

  #startRound(r) {
    this.round = r;
    this.step = 'propose';
    this.#tryPropose();
    this.#arm('propose');
  }

  // Sin transacciones pendientes ni actividad no se producen bloques (no hay bloques vacíos en reposo).
  #active() { return this.mempool.size > 0 || this.seen || this.round > 0; }

  #tryPropose() {
    if (this.step !== 'propose' || this.proposals.has(this.round) || !this.kernel.validators.has(this.me) || this.votes.muted(this.h)) return;
    if (this.kernel.proposer(this.round) !== this.me) return;
    if (this.votes.has(this.h, 'proposal', this.round)) return; // ya propuse en esta ronda antes de un reinicio
    let block = this.valid;
    if (!block) {
      if (!this.#active()) return;
      let built;
      try { built = this.kernel.build(this.mempool.list(), this.me); } catch (e) {
        // La red ha pasado a una versión de las reglas que este software no conoce: el nodo no propone (ni firmará).
        if (!e.unsupportedProtocol) throw e;
        if (!this.outdated) { this.outdated = true; this.log(`NODO DETENIDO: ${e.message}`); }
        return;
      }
      this.mempool.drop(built.exec.rejected);
      if (built.block.txs.length === 0 && this.round === 0 && !this.seen) return;
      block = built.block;
      this.checked.set(block.hash, built.exec);
    }
    this.votes.guard(this.h, 'proposal', this.round, block.hash);
    const msg = messageForm({ t: 'proposal', height: this.h, round: this.round, block, validRound: this.validRound, from: this.me, sig: '' });
    msg.sig = sign({ chain: this.kernel.chain, t: 'proposal', height: msg.height, round: msg.round, hash: block.hash, validRound: msg.validRound }, this.wallet);
    this.#emit(msg);
  }

  #vote(t, block) {
    if (!this.kernel.validators.has(this.me) || this.votes.muted(this.h)) return;
    if (this.ballots.get(`${t}:${this.round}`)?.has(this.me)) return;
    block = this.votes.guard(this.h, t, this.round, block); // nunca dos votos distintos en la misma ronda
    const msg = { t, height: this.h, round: this.round, block, from: this.me };
    msg.sig = sign(voteBody(this.kernel.chain, msg), this.wallet);
    this.#emit(msg);
  }

  #emit(msg) {
    this.mine.push(msg);
    this.handle(msg);
    this.send(msg);
  }

  // Reenvío periódico de mis mensajes de la altura en curso: la red es "mejor esfuerzo".
  #regossip() {
    if (this.seen) for (const m of this.mine) this.send(m);
  }

  #arm(kind) {
    const key = `${this.round}:${kind}`;
    if (this.armed.has(key) || (kind === 'propose' && !this.#active())) return;
    this.armed.add(key);
    const { h, round } = this;
    const ms = (kind === 'propose' ? K.TIMEOUT_PROPOSE : K.TIMEOUT_VOTE) + round * K.TIMEOUT_STEP;
    this.timers.push(setTimeout(() => {
      if (this.h !== h || this.round !== round) return;
      if (kind === 'propose' && this.step === 'propose') { this.step = 'prevote'; this.#vote('prevote', null); }
      else if (kind === 'prevote' && this.step === 'prevote') { this.step = 'precommit'; this.#vote('precommit', null); }
      else if (kind === 'precommit') this.#startRound(round + 1);
      this.check();
    }, ms));
  }

  /**
   * ¿Espera este nodo una propuesta con ese sobre? Es todo lo que se puede comprobar de una propuesta SIN mirar su
   * bloque: que es para la altura en curso y una ronda razonable, que aún no hay propuesta en esa ronda, que la firma
   * quien tiene el turno en ella, y que su firma cubre esa huella de bloque. El nodo lo pregunta con el sobre leído
   * de los bytes del mensaje, antes de interpretar el bloque (src/wire.js); `handle` lo vuelve a exigir con el
   * mensaje ya interpretado. Es la misma función: no hay dos criterios.
   */
  expects({ height, round, validRound, from, sig, hash }) {
    if (height !== this.h) return false;
    if (!Number.isInteger(round) || round < 0 || round > this.round + 100) return false;
    if (!this.kernel.validators.has(from) || typeof sig !== 'string') return false;
    if (this.proposals.has(round) || from !== this.kernel.proposer(round)) return false;
    if (!Number.isInteger(validRound) || typeof hash !== 'string') return false;
    return verify({ chain: this.kernel.chain, t: 'proposal', height, round, hash, validRound }, sig, from);
  }

  /** Procesa un mensaje de consenso. Devuelve true si era nuevo y válido (para reenviarlo). */
  handle(msg) {
    msg = messageForm(msg); // lo que se guarda (y lo que este nodo vuelve a proponer) va en la forma única
    // Firma tardía: un nodo confirma un bloque en cuanto reúne dos tercios y guarda las firmas que tenía en ese
    // instante. Las de los nodos más lentos llegan un momento después. Se añaden a las firmas del bloque recién
    // confirmado (que viajan en el siguiente): así quien firmó cobra su rendimiento y no consta como ausente.
    if (msg && msg.t === 'precommit' && msg.height === this.kernel.height && this.kernel.lastCommit) {
      if (Date.now() - (this.resetAt ?? 0) > K.LATE_SIG_MS) return false; // solo las que llegan enseguida: no vale firmar a toro pasado
      const lc = this.kernel.lastCommit;
      if (msg.block !== this.kernel.lastHash || msg.round !== lc.round || typeof msg.sig !== 'string') return false;
      if (!this.kernel.prevValidators.has(msg.from) || lc.sigs.some((s) => s.from === msg.from)) return false;
      if (!verify(voteBody(this.kernel.chain, msg), msg.sig, msg.from)) return false;
      // Objeto nuevo, no se modifica el anterior: un bloque ya propuesto conserva las firmas con que se propuso.
      this.kernel.lastCommit = { round: lc.round, sigs: [...lc.sigs, { from: msg.from, sig: msg.sig }] };
      return true;
    }
    if (!msg || msg.height !== this.h) return false;
    if (!Number.isInteger(msg.round) || msg.round < 0 || msg.round > this.round + 100) return false;
    if (!this.kernel.validators.has(msg.from) || typeof msg.sig !== 'string') return false;
    const chain = this.kernel.chain;
    if (msg.t === 'proposal') {
      const b = msg.block;
      if (!b || typeof b !== 'object' || !Array.isArray(b.txs)) return false;
      // Primero quién la firma (barato y sobre datos pequeños); después la huella del bloque, que recorre todas sus
      // operaciones y sus zips. Al revés, cualquiera hacía calcular huellas de megas con una propuesta sin firma.
      if (!this.expects({ height: msg.height, round: msg.round, validRound: msg.validRound, from: msg.from, sig: msg.sig, hash: b.hash })) return false;
      if (blockHash(b) !== b.hash) return false;
      this.proposals.set(msg.round, msg);
    } else if (msg.t === 'prevote' || msg.t === 'precommit') {
      if (msg.block !== null && typeof msg.block !== 'string') return false;
      const key = `${msg.t}:${msg.round}`;
      const m = this.ballots.get(key) ?? new Map();
      if (m.has(msg.from)) {
        // Un segundo voto distinto del mismo validador, con firma válida, es una doble firma: se denuncia.
        const first = m.get(msg.from);
        if (first.block !== msg.block && verify(voteBody(chain, msg), msg.sig, msg.from)) this.onEvidence(first, msg);
        return false; // un voto por validador, tipo y ronda
      }
      if (!verify(voteBody(chain, msg), msg.sig, msg.from)) return false;
      m.set(msg.from, msg);
      this.ballots.set(key, m);
    } else {
      return false;
    }
    this.seen = true;
    this.#tryPropose();
    this.#arm('propose');
    this.check();
    return true;
  }

  #power(t, round, hash, any = false) {
    let p = 0;
    for (const [from, v] of this.ballots.get(`${t}:${round}`) ?? []) if (any || v.block === hash) p += this.kernel.validators.get(from) ?? 0;
    return p;
  }

  #valid(p) {
    const hash = p.block.hash;
    if (!this.checked.has(hash)) {
      try {
        // La hora del bloque no se mira aquí: no es parte de si el bloque es correcto (ver #timely).
        this.checked.set(hash, this.kernel.validate(p.block, { checkTime: false, budgetMs: K.SLOW_VOTE_MS, blockBudgetMs: K.SLOW_VOTE_BLOCK_MS }));
      } catch (e) {
        this.log(`propuesta rechazada (altura ${this.h}, ronda ${p.round}): ${e.message}`);
        this.checked.set(hash, false);
      }
    }
    return this.checked.get(hash);
  }

  // ¿Se puede votar esta propuesta por su hora? La hora de un bloque no puede estar en el futuro ni muy atrás, para
  // que nadie feche un bloque a su conveniencia. Pero eso depende del reloj de quien mira, así que NO es una
  // propiedad del bloque: se juzga una sola vez, cuando se propone por primera vez (validRound -1). Un bloque que se
  // vuelve a proponer porque ya reunió 2/3 de los votos en una ronda anterior no se rechaza por viejo (alguien lo
  // encontró puntual entonces), y uno que la red ya ha decidido se aplica siempre. Antes la hora formaba parte de
  // «validar»: tras un corte de más de dos minutos a media votación, los nodos comprometidos con un bloque lo
  // reproponían, los demás lo rechazaban por atrasado, y la red no volvía a avanzar.
  #timely(p) {
    if (p.validRound !== -1) return true;
    const hash = p.block.hash;
    if (!this.timely.has(hash)) { const now = Date.now(); this.timely.set(hash, p.block.time <= now + K.MAX_CLOCK_DRIFT && p.block.time >= now - K.MAX_BLOCK_AGE); }
    return this.timely.get(hash);
  }

  check() {
    if (this.checking) { this.dirty = true; return; }
    this.checking = true;
    try {
      do { this.dirty = false; this.#rules(); } while (this.dirty);
    } finally {
      this.checking = false;
    }
  }

  #rules() {
    const total = this.kernel.totalStake;
    const q = (power) => power * 3 > total * 2;

    // Si más de 1/3 del stake ya está en una ronda posterior, salto a ella.
    const ahead = new Map();
    const note = (r, from) => { if (r > this.round) ahead.set(r, (ahead.get(r) ?? new Set()).add(from)); };
    for (const [key, m] of this.ballots) for (const from of m.keys()) note(Number(key.split(':')[1]), from);
    for (const [r, p] of this.proposals) note(r, p.from);
    for (const [r, set] of [...ahead].sort((a, b) => b[0] - a[0])) {
      let power = 0;
      for (const from of set) power += this.kernel.validators.get(from) ?? 0;
      if (power * 3 > total) { this.#startRound(r); break; }
    }

    // Decisión: una propuesta con más de 2/3 de precompromisos es definitiva.
    for (const [r, p] of this.proposals) {
      if (!q(this.#power('precommit', r, p.block.hash))) continue;
      const exec = this.#valid(p);
      if (!exec) continue;
      const sigs = [...this.ballots.get(`precommit:${r}`).values()].filter((v) => v.block === p.block.hash).map(({ from, sig }) => ({ from, sig }));
      this.commit(p.block, exec, { round: r, sigs });
      this.reset();
      return;
    }

    const r = this.round;
    const p = this.proposals.get(r);
    const hash = p?.block.hash;
    const exec = p ? this.#valid(p) : null;

    if (this.step === 'propose' && p) {
      const vr = p.validRound;
      if (vr === -1) {
        this.step = 'prevote';
        this.#vote('prevote', exec && this.#timely(p) && (this.lockedRound === -1 || this.locked === hash) ? hash : null);
      } else if (vr >= 0 && vr < r && q(this.#power('prevote', vr, hash))) {
        this.step = 'prevote';
        this.#vote('prevote', exec && (this.lockedRound <= vr || this.locked === hash) ? hash : null);
      }
    }
    if (p && exec && q(this.#power('prevote', r, hash))) {
      if (this.step === 'prevote') {
        this.locked = hash; this.lockedRound = r;
        this.step = 'precommit';
        this.#vote('precommit', hash);
      }
      if (this.step !== 'propose') { this.valid = p.block; this.validRound = r; }
    }
    if (this.step === 'prevote') {
      if (q(this.#power('prevote', r, null))) { this.step = 'precommit'; this.#vote('precommit', null); }
      else if (q(this.#power('prevote', r, null, true))) this.#arm('prevote');
    }
    if (q(this.#power('precommit', r, null, true))) this.#arm('precommit');
  }
}

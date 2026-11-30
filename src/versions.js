// Qué zips siguen haciendo falta y cuáles ya no (ADR 0055, «poda de versiones superadas»).
//
// El libro guarda, dentro de la operación que lo publicó, el zip de cada versión de cada app, de las reglas y web de
// la red (root) y del programa del nodo. De cada servicio solo se usan los de su versión vigente; aquí se decide
// cuáles se conservan: los de las DOS últimas versiones de cada servicio (contadas por bloque: ver `note`) y los de las propuestas de versión del root
// que siguen abiertas (si se aprueban, harán falta). Los demás se pueden quitar: en su operación queda la huella.
//
// La decisión sale solo de lo que el propio libro dice: las escrituras de `root/svc:<id>` (la ficha de cada servicio,
// con su versión y la huella de su zip) y de `root/prop:<n>` (las propuestas). Son claves del root: nunca pueden
// faltar de un acta. Por eso hay UN solo camino para decidirlo: lo usa el nodo al podar y lo usa, con una instancia
// nueva alimentada con el libro entero, al comprobar que cada hueco de una copia está justificado.
import { K, RE } from './params.js';

export const PRUNE_FROM = 7; // la versión de protocolo desde la que los nodos podan (ADR 0056)
const KEEP = 2; // versiones de cada servicio cuyo zip se conserva: la vigente y la inmediatamente anterior

/** La huella del zip que una operación dice traer (publicar una app, o proponer una versión del root); null si no es de esas. */
export function declaredZip(tx) {
  if (!tx || tx.service !== K.ROOT) return null;
  const h = tx.method === 'deploy' ? tx.args?.codeHash : tx.method === 'propose' && tx.args?.kind === 'upgrade' ? tx.args?.data?.codeHash : null;
  return typeof h === 'string' && RE.hash.test(h) ? h : null;
}

export class Versions {
  /** `rootHash`: la huella del zip del root con el que nació la red (su versión 1, que no está en ninguna operación). */
  constructor(rootHash) {
    this.hist = new Map(); // servicio → sus últimas versiones [{ v, h }]
    this.open = new Map(); // quien más necesita un zip → su huella: cada propuesta de versión del root aún abierta, y la versión publicada del programa
    this.refs = new Map(); // huella → cuántas veces hace falta (para responder sin recorrer todos los servicios)
    this.gone = new Set(); // apps borradas por orden: nada suyo vuelve a hacer falta, lo pida quien lo pida
    this.relSvc = null;    // la app de la que sale la versión publicada del programa
    this.hist.set(K.ROOT, [{ v: 1, h: rootHash }]);
    this.#add(rootHash);
  }

  #add(h) { this.refs.set(h, (this.refs.get(h) ?? 0) + 1); }
  #del(h, out) { const n = (this.refs.get(h) ?? 0) - 1; if (n > 0) this.refs.set(h, n); else this.refs.delete(h); out.add(h); }
  #slot(id, h, out) {
    const old = this.open.get(id);
    if (old === h) return;
    if (old !== undefined) this.#del(old, out);
    if (h) { this.open.set(id, h); this.#add(h); } else this.open.delete(id);
  }

  /**
   * Anota las escrituras de un bloque (`fx.writes`). Devuelve las huellas que con este bloque han dejado de hacer
   * falta. El acta trae el valor FINAL de cada ficha en el bloque: si una app publica varias versiones en un mismo
   * bloque, cuenta la última. «Las dos últimas versiones» son, con precisión, la vigente y la que lo era al acabar
   * el último bloque anterior en que cambió. Todos los nodos lo cuentan igual, que es lo que importa. Nunca lanza (se llama al confirmar cada bloque): una ficha que no se entiende no mueve nada, que es lo
   * prudente: lo que ya se conservaba se sigue conservando.
   */
  note(writes) {
    const out = new Set();
    const hash = (h) => (typeof h === 'string' && RE.hash.test(h) ? h : null);
    const read = (text) => { try { const j = JSON.parse(text); return j && typeof j === 'object' ? j : undefined; } catch { return undefined; } };
    for (const w of writes) {
      const [k, v] = w;
      if (typeof k !== 'string' || !k.startsWith(K.ROOT + '/')) continue;
      const name = k.slice(K.ROOT.length + 1);
      if (name.startsWith('svc:')) {
        const id = name.slice(4);
        const rec = typeof v === 'string' ? read(v) : null;
        if (rec === undefined) continue;
        const arr = this.hist.get(id) ?? [];
        if (!rec || rec.erased) {
          // Sin ficha o borrada por orden: nada que conservar. Una orden de borrado manda sobre todo lo demás: si la
          // versión publicada del programa salía de esta app, su zip tampoco se conserva. Antes ese hueco no se
          // enteraba, y el zip borrado seguía en el disco de los nodos que ya estaban y faltaba en los nuevos (ronda 31).
          for (const e of arr) this.#del(e.h, out);
          this.hist.delete(id);
          if (rec?.erased) { this.gone.add(id); if (this.relSvc === id) { this.#slot('release', null, out); this.relSvc = null; } }
          continue;
        }
        if (!Number.isSafeInteger(rec.version) || !hash(rec.codeHash)) continue;
        const last = arr.at(-1);
        if (!last || last.v !== rec.version) { arr.push({ v: rec.version, h: rec.codeHash }); this.#add(rec.codeHash); }
        else if (last.h !== rec.codeHash) { this.#del(last.h, out); last.h = rec.codeHash; this.#add(rec.codeHash); }
        while (arr.length > KEEP) this.#del(arr.shift().h, out);
        this.hist.set(id, arr);
      } else if (name.startsWith('prop:')) {
        const rec = typeof v === 'string' ? read(v) : null;
        if (rec === undefined) continue;
        this.#slot(name, rec?.kind === 'upgrade' && rec.status === 'open' ? hash(rec.data?.codeHash) : null, out);
      } else if (name === 'release') {
        // La versión del programa que los nodos instalan: su zip hace falta aunque la app que lo trae siga publicando.
        const rec = typeof v === 'string' ? read(v) : null;
        if (rec === undefined) continue;
        const from = typeof rec?.service === 'string' ? rec.service : null;
        const dead = from !== null && this.gone.has(from); // publicada desde una app ya borrada por orden: no se conserva
        this.#slot(name, dead ? null : hash(rec?.codeHash), out);
        this.relSvc = dead ? null : from;
      }
    }
    return [...out].filter((h) => !this.live(h)); // se mira al final: en un mismo bloque una huella puede salir de un sitio y entrar en otro
  }

  /** ¿Hace falta todavía el zip de esta huella? */
  live(h) { return this.refs.has(h); }

  clone() {
    const c = new Versions('');
    c.hist = new Map([...this.hist].map(([id, arr]) => [id, arr.map((e) => ({ ...e }))]));
    c.open = new Map(this.open);
    c.refs = new Map(this.refs);
    c.gone = new Set(this.gone);
    c.relSvc = this.relSvc;
    return c;
  }
}

/**
 * La cuenta de los zips de UN libro: qué huellas hacen falta en cada momento y qué huecos (operaciones aceptadas a
 * las que les falta su zip) siguen sin justificar. Se alimenta con CADA bloque del libro, en orden y una sola vez
 * (`feed`). Es la única cuenta: con ella poda el nodo y con ella se decide si una copia vale. No hay filtro previo ni
 * segunda lectura: lo que se decide al podar y lo que se exige al comprobar salen de los mismos bloques, anotados por
 * el mismo sitio (la ronda 26 rompió la versión que releía el libro buscando texto).
 *
 * Un hueco queda justificado cuando su huella deja de hacer falta en ese bloque o en uno posterior. Es un hecho del
 * pasado: una vez cierto, lo es para siempre.
 */
export class Zips {
  /** `since`: la altura desde la que esta red está en la versión en que se poda, si nació en ella (0); si no, null. */
  constructor(rootHash, since = null) {
    this.versions = new Versions(rootHash);
    // Desde qué bloque se poda en este libro: el primero ejecutado con la versión 7 o posterior (ADR 0056). Se anota
    // UNA vez, al verlo pasar, y no vuelve a cambiar: es un hecho del pasado. No se lee de `root/protocol`, que dice
    // cuándo empezó la versión VIGENTE: con una versión 8, ese registro dejaría de decir cuándo empezó la poda, y un
    // libro honrado y podado se rechazaba mientras el primer bloque de la 8 fuese el último (ronda 33).
    this.since = since;
    this.waiting = new Map(); // huella → huecos suyos que aún no han dejado de hacer falta: [{ height, service }]
    this.odd = [];            // huecos de operaciones aceptadas cuyo zip no es de publicar ni de proponer versión
    this.pruned = [];         // huecos que solo explica la poda: el zip de una operación fallida, o el de una versión superada
  }

  live(h) { return this.versions.live(h); }

  /** Anota un bloque con su acta. Devuelve las huellas que con él han dejado de hacer falta. */
  feed(block, fx) {
    if (this.since === null) for (const [k, v] of fx.writes) if (k === `${K.ROOT}/protocol` && typeof v === 'string') { try { if (JSON.parse(v)?.version >= PRUNE_FROM) this.since = block.height; } catch { /* no se entiende: no mueve nada */ } }
    const dead = this.versions.note(fx.writes);
    // También lo que este mismo bloque trajo y no hace falta al acabar (dos versiones de una app en un bloque: el
    // acta solo dice la última, y la de en medio nunca «sale» de ningún sitio).
    for (const tx of block.txs) {
      const h = tx.blob !== undefined || tx.blobHash !== undefined ? declaredZip(tx) : null;
      if (h && !this.versions.live(h) && !dead.includes(h)) dead.push(h);
    }
    for (const h of dead) { for (const hole of this.waiting.get(h) ?? []) this.pruned.push(hole); this.waiting.delete(h); }
    block.txs.forEach((tx, i) => {
      const r = fx.receipts[i];
      // Una operación borrada por orden ya se justifica por esa orden (la comprueba `unjustified`, en el nodo): aquí
      // no cuenta. El zip de una operación que falló no es versión de nada: puede faltar, pero solo por la poda.
      if (tx.blobHash === undefined || tx.erased) return;
      if (!r?.ok) { this.pruned.push({ height: block.height }); return; }
      const h = declaredZip(tx), hole = { height: block.height, service: r.result?.service };
      if (!h) this.odd.push(hole);
      else if (this.versions.live(h)) { const l = this.waiting.get(h); if (l) l.push(hole); else this.waiting.set(h, [hole]); }
      else this.pruned.push(hole);
    });
    return dead;
  }

  /**
   * El primer hueco sin justificar, dicho en una frase, o null si todos lo están. `erased(servicio)`: ¿hay una orden
   * de borrado de esa app? (la otra justificación de un zip que falta, ADR 0036).
   */
  // `pruning`: ¿está ya esta copia en la versión en que los nodos podan (la 7, ADR 0056)? Si no, un hueco que solo
  // explica la poda no vale: antes de la 7 ningún nodo honrado quita un zip, así que una copia que lo trae la ha
  // recortado quien la sirve. Sin esto, un par sin stake dejaba a un nodo con un libro que el programa anterior no
  // sabe leer ANTES de que la red hubiera votado nada, y la vuelta atrás del lanzador dejaba de funcionar (ronda 32).
  /** ¿Hay en este libro un bloque de la versión en que se poda con `margin` + 1 bloques encima, contando hasta `height`? */
  prunes(height, margin = 0) { return this.since !== null && this.since < height - margin; }

  verdict(erased, pruning = true) {
    if (!pruning) for (const hole of this.pruned) if (!erased(hole.service)) return `bloque ${hole.height}: falta un zip que solo la poda de versiones superadas justificaría, y esta red aún no ha llegado a la versión en que se poda`;
    for (const hole of this.odd) if (!erased(hole.service)) return `bloque ${hole.height}: falta un zip que no es de ninguna versión, sin orden de borrado`;
    for (const list of this.waiting.values()) for (const hole of list) if (!erased(hole.service)) return `bloque ${hole.height}: falta el zip de una versión que sigue haciendo falta, sin orden de borrado`;
    return null;
  }

  clone() {
    const c = new Zips('');
    c.versions = this.versions.clone();
    c.waiting = new Map([...this.waiting].map(([h, l]) => [h, [...l]]));
    c.odd = [...this.odd];
    c.pruned = [...this.pruned];
    c.since = this.since;
    return c;
  }
}

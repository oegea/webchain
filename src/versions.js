// Qué zips siguen haciendo falta y cuáles ya no (ADR 0055, «poda de versiones superadas»).
//
// El libro guarda, dentro de la operación que lo publicó, el zip de cada versión de cada app, de las reglas y web de
// la red (root) y del programa del nodo. De cada servicio solo se usan los de su versión vigente; aquí se decide
// cuáles se conservan: los de las DOS últimas versiones de cada servicio y los de las propuestas de versión del root
// que siguen abiertas (si se aprueban, harán falta). Los demás se pueden quitar: en su operación queda la huella.
//
// La decisión sale solo de lo que el propio libro dice: las escrituras de `root/svc:<id>` (la ficha de cada servicio,
// con su versión y la huella de su zip) y de `root/prop:<n>` (las propuestas). Son claves del root: nunca pueden
// faltar de un acta. Por eso hay UN solo camino para decidirlo: lo usa el nodo al podar y lo usa, con una instancia
// nueva alimentada con el libro entero, al comprobar que cada hueco de una copia está justificado.
import { K, RE } from './params.js';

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
    this.hist = new Map([[K.ROOT, [{ v: 1, h: rootHash }]]]); // servicio → sus últimas versiones [{ v, h }]
    this.open = new Map(); // propuesta de versión del root aún abierta → huella de su zip
  }

  /**
   * Anota las escrituras de un bloque (`fx.writes`). Devuelve las huellas que con este bloque han dejado de hacer
   * falta. Una ficha que no se entiende lanza: las escribe el root, y con una rota no se puede decidir nada.
   */
  note(writes) {
    const out = new Set();
    for (const w of writes) {
      const [k, v] = w;
      if (typeof k !== 'string' || !k.startsWith(K.ROOT + '/')) continue;
      const name = k.slice(K.ROOT.length + 1);
      if (name.startsWith('svc:')) {
        const id = name.slice(4);
        const rec = typeof v === 'string' ? JSON.parse(v) : null;
        const arr = this.hist.get(id) ?? [];
        if (!rec || rec.erased) { for (const e of arr) out.add(e.h); this.hist.delete(id); continue; } // sin ficha o borrada por orden: nada que conservar
        if (!Number.isSafeInteger(rec.version) || typeof rec.codeHash !== 'string' || !RE.hash.test(rec.codeHash)) throw new Error(`la ficha del servicio ${id} no tiene versión o huella`);
        const last = arr.at(-1);
        if (!last || last.v !== rec.version) arr.push({ v: rec.version, h: rec.codeHash });
        else if (last.h !== rec.codeHash) { out.add(last.h); last.h = rec.codeHash; }
        while (arr.length > KEEP) out.add(arr.shift().h);
        this.hist.set(id, arr);
      } else if (name.startsWith('prop:')) {
        const id = name.slice(5);
        const rec = typeof v === 'string' ? JSON.parse(v) : null;
        const h = rec?.kind === 'upgrade' && rec.status === 'open' && typeof rec.data?.codeHash === 'string' && RE.hash.test(rec.data.codeHash) ? rec.data.codeHash : null;
        if (this.open.has(id) && this.open.get(id) !== h) out.add(this.open.get(id));
        if (h) this.open.set(id, h); else this.open.delete(id);
      }
    }
    return [...out].filter((h) => !this.live(h)); // se mira al final: en un mismo bloque una huella puede salir de un sitio y entrar en otro
  }

  /** ¿Hace falta todavía el zip de esta huella? */
  live(h) {
    for (const arr of this.hist.values()) for (const e of arr) if (e.h === h) return true;
    for (const x of this.open.values()) if (x === h) return true;
    return false;
  }
}

// El libro en disco y los ficheros de las apps, fuera de la memoria.
//
// Un nodo guarda una línea por bloque (el bloque, sus firmas y su acta). Tenerlas todas en memoria costaba la mitad
// de lo que consumía un nodo; aquí solo se recuerda dónde empieza cada una y se leen del fichero cuando hacen falta
// (al servir bloques a otro nodo, al limpiar un borrado, al comprobar la copia).
import fs from 'node:fs';
import { writeAll } from './files.js';
import path from 'node:path';
import crypto from 'node:crypto';
import { parseBlob } from './blobs.js';

const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

export class Book {
  constructor(file) {
    this.file = file;
    this.off = []; // dónde empieza cada línea
    this.len = []; // cuánto ocupa, sin el salto de línea
    this.size = 0;
    this.fd = null;
  }

  get length() { return this.off.length; }

  /** Recorre el fichero existente, línea a línea y por partes, llamando a fn(texto) con cada bloque. */
  load(fn) {
    // Un resto de una reescritura que no terminó (apagón): nunca es el libro, y ocupa hasta lo que él.
    fs.rmSync(this.file + '.tmp', { force: true });
    if (!fs.existsSync(this.file)) return;
    const fd = fs.openSync(this.file, 'r');
    const chunk = Buffer.alloc(4 * 1024 * 1024);
    let pending = [];
    let pendingBytes = 0;
    let pos = 0; // posición en el fichero del primer byte aún no entregado
    const take = (buf) => {
      const start = pos;
      pos += buf.length + 1;
      this.size = pos;
      const text = buf.toString('utf8');
      if (!text.trim()) return;
      this.off.push(start);
      this.len.push(buf.length);
      fn(text);
    };
    try {
      for (let n; (n = fs.readSync(fd, chunk, 0, chunk.length, null)) > 0;) {
        let from = 0;
        for (let i = chunk.indexOf(10, 0); i !== -1 && i < n; i = chunk.indexOf(10, from)) {
          pending.push(Buffer.from(chunk.subarray(from, i)));
          take(pending.length === 1 ? pending[0] : Buffer.concat(pending));
          pending = [];
          pendingBytes = 0;
          from = i + 1;
        }
        if (from < n) { pending.push(Buffer.from(chunk.subarray(from, n))); pendingBytes += n - from; }
      }
      // Una última línea sin salto final (escritura interrumpida) se completa, para que lo siguiente no se le pegue.
      if (pendingBytes) {
        const last = Buffer.concat(pending);
        let whole = true;
        try { JSON.parse(last.toString('utf8')); } catch { whole = false; }
        if (whole) { take(last); fs.appendFileSync(this.file, '\n'); }
        else fs.truncateSync(this.file, pos); // el nodo se apagó mientras escribía ese bloque: no llegó a guardarse
      }
    } finally { fs.closeSync(fd); }
  }

  append(line) {
    const buf = Buffer.from(line + '\n', 'utf8');
    // El fichero se abre una vez y se deja abierto: guardar un bloque no puede depender de que al proceso le
    // quede un descriptor libre en ese momento (se los puede haber agotado el tráfico de fuera).
    if (this.wfd == null) this.wfd = fs.openSync(this.file, 'a');
    // Entera o lanza (`writeAll`): quien guarda un bloque se detiene, y una última línea a medias se descarta al
    // volver a cargar.
    writeAll(this.wfd, buf);
    this.off.push(this.size);
    this.len.push(buf.length - 1);
    this.size += buf.length;
  }

  /** Quita la última línea del fichero (tras haberlo recorrido con load). */
  dropLast() { this.cut(this.off.length - 1); }

  /** Deja el fichero en sus primeras `n` líneas (tras haberlo recorrido con load). Si no tiene más, no hace nada. */
  cut(n) {
    if (!Number.isSafeInteger(n) || n < 0 || n >= this.off.length) return;
    this.close();
    fs.truncateSync(this.file, this.off[n]);
    this.size = this.off[n];
    this.off.length = n;
    this.len.length = n;
  }

  /**
   * Abre el fichero para leer y para añadir, y lo deja abierto. Se llama al arrancar, tras cargar: desde entonces
   * guardar un bloque no abre nada. Antes se abría al añadir la primera línea, y un nodo recién arrancado al que le
   * agotaban los descriptores desde fuera no podía guardar su primer bloque (ronda 36).
   */
  open() {
    if (this.wfd == null) this.wfd = fs.openSync(this.file, 'a');
    if (this.fd === null) this.fd = fs.openSync(this.file, 'r');
  }

  /** Asegura en disco lo añadido con `append` (que no lo hace en cada línea). */
  flush() { if (this.wfd != null) fs.fsyncSync(this.wfd); }

  close() {
    if (this.fd !== null) { fs.closeSync(this.fd); this.fd = null; }
    if (this.wfd != null) { fs.closeSync(this.wfd); this.wfd = null; }
  }

  get(i) {
    if (i < 0 || i >= this.off.length) return undefined;
    if (this.fd === null) this.fd = fs.openSync(this.file, 'r');
    const buf = Buffer.allocUnsafe(this.len[i]);
    let got = 0;
    while (got < buf.length) {
      const n = fs.readSync(this.fd, buf, got, buf.length - got, this.off[i] + got);
      if (n <= 0) throw new Error('el fichero del libro está truncado');
      got += n;
    }
    return buf.toString('utf8');
  }

  * [Symbol.iterator]() { for (let i = 0; i < this.off.length; i++) yield this.get(i); }

  /**
   * Reescribe el fichero sustituyendo algunas líneas: fn(i) devuelve el texto nuevo, o undefined para dejarla igual.
   * Escribe en un fichero aparte y lo cambia de una vez, para que un apagón no deje el libro a medias.
   */
  rewrite(fn) {
    const tmp = this.file + '.tmp';
    const out = fs.openSync(tmp, 'w');
    const off = [];
    const len = [];
    let size = 0;
    try {
      for (let i = 0; i < this.off.length; i++) {
        const buf = Buffer.from((fn(i) ?? this.get(i)) + '\n', 'utf8');
        writeAll(out, buf);
        off.push(size);
        len.push(buf.length - 1);
        size += buf.length;
      }
      fs.fsyncSync(out);
    } catch (e) {
      // Si no se ha podido escribir entero (disco lleno), el fichero a medias no se queda: ocuparía justo el sitio
      // que falta, y el libro de verdad no se ha tocado.
      try { fs.closeSync(out); } catch { /* ya cerrado */ }
      fs.rmSync(tmp, { force: true });
      throw e;
    }
    // El fichero nuevo queda ABIERTO, para leer y para seguir añadiendo, con descriptores que se toman ahora: si no
    // hay ninguno libre, falla la reescritura (que se reintenta), no el siguiente bloque. Antes se cerraba todo y el
    // libro se volvía a abrir al añadir la línea siguiente: guardar un bloque dependía de que quedase un descriptor
    // libre en ese momento, y dejar a un nodo sin descriptores se puede hacer desde fuera (ronda 35).
    // (El de añadir se abre en modo «añadir», como siempre: escribe al final del fichero pase lo que pase.)
    let rd = null, ap = null;
    try { rd = fs.openSync(tmp, 'r'); ap = fs.openSync(tmp, 'a'); fs.closeSync(out); fs.renameSync(tmp, this.file); } catch (e) {
      for (const fd of [rd, ap]) if (fd !== null) try { fs.closeSync(fd); } catch { /* ya cerrado */ }
      try { fs.closeSync(out); } catch { /* ya cerrado */ }
      fs.rmSync(tmp, { force: true });
      throw e;
    }
    if (this.fd !== null) fs.closeSync(this.fd);
    if (this.wfd != null) fs.closeSync(this.wfd);
    this.fd = rd;
    this.wfd = ap;
    this.off = off;
    this.len = len;
    this.size = size;
  }
}

// ── Ficheros de las apps ─────────────────────────────────────────────────────
// El zip de cada versión de cada app se guarda en disco, por su huella. En memoria queda la lista de nombres y, de
// las apps que se están visitando, sus ficheros abiertos, hasta un tope: los que llevan más tiempo sin usarse salen.
const CACHE_BYTES = 96 * 1024 * 1024;
const open = new Map(); // ruta del zip → { files, bytes } (el orden de inserción es el de uso)
let openBytes = 0;

function filesOf(zipPath, codeHash) {
  const hit = open.get(zipPath);
  if (hit) { open.delete(zipPath); open.set(zipPath, hit); return hit.files; }
  // Lo que hay en disco se comprueba cada vez que se abre: si no tiene la huella de la app, no se sirve.
  let buf = null;
  try { buf = fs.readFileSync(zipPath); } catch { /* no está */ }
  if (!buf || sha256(buf) !== codeHash) { if (buf) fs.rmSync(zipPath, { force: true }); return new Map(); }
  const { files } = parseBlob(buf);
  let bytes = 0;
  for (const data of files.values()) bytes += data.length;
  open.set(zipPath, { files, bytes });
  openBytes += bytes;
  for (const [p, e] of open) {
    if (openBytes <= CACHE_BYTES || p === zipPath) break;
    open.delete(p);
    openBytes -= e.bytes;
  }
  return files;
}

/** Lo mismo que el Map de ficheros de una app (has, get, keys), pero leyendo del zip en disco cuando hace falta. */
export class LazyFiles {
  constructor(zipPath, codeHash, names) { this.zipPath = zipPath; this.codeHash = codeHash; this.names = new Set(names); }
  has(name) { return this.names.has(name); }
  keys() { return this.names.values(); }
  get(name) { return this.names.has(name) ? filesOf(this.zipPath, this.codeHash).get(name) : undefined; }
}

export class BlobStore {
  constructor(dir) { this.dir = dir; }
  path(codeHash) { return path.join(this.dir, codeHash + '.zip'); }
  /** Pasa a disco los ficheros de una app ya abierta en el núcleo. zip(): devuelve los bytes del zip. */
  offload(blob, codeHash, zip) {
    if (!blob || !(blob.files instanceof Map)) return false;
    // Los bytes tienen que ser exactamente los de esa huella. Si no lo son (una operación que adjunta otro zip y
    // dice una huella ajena), no se guarda nada y los ficheros siguen en memoria tal como los abrió el núcleo.
    const buf = zip();
    if (!Buffer.isBuffer(buf) || sha256(buf) !== codeHash) return false;
    const file = this.path(codeHash);
    let have = null;
    try { have = fs.readFileSync(file); } catch { /* aún no está */ }
    if (!have || sha256(have) !== codeHash) {
      fs.mkdirSync(this.dir, { recursive: true, mode: 0o700 });
      const tmp = file + '.tmp';
      try { fs.writeFileSync(tmp, buf); fs.renameSync(tmp, file); } catch (e) { fs.rmSync(tmp, { force: true }); throw e; } // sin dejar el temporal
    }
    blob.files = new LazyFiles(file, codeHash, blob.files.keys());
    return true;
  }
  /** Elimina del disco y de la memoria el zip de una app borrada. */
  drop(codeHash) {
    const file = this.path(codeHash);
    const e = open.get(file);
    if (e) { open.delete(file); openBytes -= e.bytes; }
    fs.rmSync(file, { force: true });
  }
}

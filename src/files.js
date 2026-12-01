// Escribir ficheros del nodo sin poder dejarlos a medias. Una sola función para todo lo que no se puede perder
// (claves, configuración, registro de firmas): la usan el nodo y la CLI.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/**
 * ¿Es este error que el SISTEMA no deja escribir o abrir (sin sitio, sin descriptores, disco de solo lectura o que
 * falla)? Entonces no es un fallo del programa ni de esta versión suya: el nodo se detiene diciéndolo y sale con 0
 * («ha parado porque ha querido»), para que el lanzador ni lo relance en bucle ni dé la versión por rota. Vale lo
 * mismo en marcha (`halt`, en node.js) que al arrancar (bin/webchain.js): es una sola clasificación, puesta donde el
 * lanzador la lee, que es el código de salida del proceso.
 */
const ENVIRONMENT = new Set(['ENOSPC', 'EDQUOT', 'EMFILE', 'ENFILE', 'EROFS', 'EIO']);
export const environmentFailure = (e) => typeof e?.code === 'string' && ENVIRONMENT.has(e.code);
export const environmentHint = (e) => (e?.code === 'EMFILE' || e?.code === 'ENFILE' ? 'Al proceso no le quedan ficheros que abrir: sube su límite (ulimit -n) y vuelve a arrancarlo'
  : 'Comprueba que el disco tiene sitio y se puede escribir en él, y vuelve a arrancarlo');

/**
 * Escribe TODO en un fichero abierto, o lanza. `fs.writeSync` puede escribir menos de lo que se le pide SIN lanzar
 * (con el disco casi lleno escribe lo que cabe y devuelve cuánto): quien se fiaba de que no lanzó daba por guardada
 * media línea. Pasó en el libro (ronda 34) y se arregló allí; seguía pasando en el registro de firmas, donde media
 * línea es un voto enviado que el nodo no recuerda al reiniciar: doble firma (ronda 35). Por eso es UNA función, y la
 * usa todo lo que no puede quedar a medias: el libro, sus reescrituras, el registro de firmas y `writeAtomic`.
 */
export function writeAll(fd, data) {
  const buf = Buffer.isBuffer(data) ? data : Buffer.from(String(data), 'utf8');
  for (let done = 0, stalls = 0; done < buf.length;) {
    const n = fs.writeSync(fd, buf, done, buf.length - done);
    if (n > 0) { done += n; stalls = 0; } else if (++stalls > 8) throw Object.assign(new Error('ENOSPC: la escritura no avanza (¿disco lleno?)'), { code: 'ENOSPC' });
  }
}

/**
 * Escribe un fichero de una vez: a uno temporal, asegurado en disco, y renombrado encima del anterior. Si el
 * proceso muere o la escritura falla a mitad, queda el anterior entero, nunca uno vacío o cortado.
 * El fichero queda legible solo por su dueño (0600), también si el anterior tenía otros permisos.
 */
export function writeAtomic(file, text) {
  // El temporal es de esta escritura y de ninguna otra: con un nombre compartido, dos escritores del mismo fichero
  // (el nodo y la CLI sobre `config.json`) se pisaban el temporal y uno de los dos renombraba un fichero a medias.
  const tmp = `${file}.tmp.${process.pid}.${crypto.randomBytes(6).toString('hex')}`;
  let fd;
  try {
    fd = fs.openSync(tmp, 'wx', 0o600);
    writeAll(fd, text);
    fs.fsyncSync(fd);
    fs.closeSync(fd); fd = undefined;
    fs.renameSync(tmp, file);
  } catch (e) {
    if (fd !== undefined) try { fs.closeSync(fd); } catch { /* ya estaba cerrado */ }
    try { fs.unlinkSync(tmp); } catch { /* no llegó a crearse */ }
    throw e;
  }
}

/** Guarda un valor como JSON, de una vez, creando el directorio (solo para su dueño) si falta. */
export function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  writeAtomic(file, JSON.stringify(value, null, 2));
}

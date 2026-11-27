// Escribir ficheros del nodo sin poder dejarlos a medias. Una sola función para todo lo que no se puede perder
// (claves, configuración, registro de firmas): la usan el nodo y la CLI.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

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
    fs.writeSync(fd, text);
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

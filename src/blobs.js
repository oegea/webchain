import fs from 'node:fs';
import path from 'node:path';
import { unzipSync, zipSync } from 'fflate';
import { K } from './params.js';

/**
 * Abre el .zip de un servicio: ficheros estáticos (la web) y, opcionalmente, logic.js (la lógica validada).
 * Lanza si supera los límites o no trae ni index.html ni logic.js.
 */
export function parseBlob(buf) {
  let total = 0;
  let count = 0;
  const raw = unzipSync(new Uint8Array(buf), {
    filter: (f) => {
      if (f.name.endsWith('/')) return false;
      count += 1;
      total += f.originalSize;
      if (count > K.MAX_FILES || total > K.MAX_UNZIPPED || total > buf.length * K.MAX_RATIO + 1024 * 1024) throw new Error('zip_too_big');
      return true;
    },
  });
  const files = new Map();
  for (const [name, data] of Object.entries(raw)) {
    const clean = name.replace(/^\.\//, '');
    if (clean.split('/').includes('..') || clean.startsWith('/')) throw new Error('bad_zip_path');
    files.set(clean, data);
  }
  // La lógica es logic.js y/o los ficheros de la carpeta logic/, unidos por orden alfabético.
  const parts = [...files.keys()].filter((f) => f === 'logic.js' || /^logic\/[^/]+\.js$/.test(f)).sort();
  if (!files.has('index.html') && !parts.length) throw new Error('missing_entry');
  const logic = parts.length ? parts.map((f) => Buffer.from(files.get(f)).toString('utf8')).join('\n') : null;
  return { files, logic };
}

/** Empaqueta un directorio de forma reproducible (mismo contenido → mismo hash). */
export function zipDir(dir) { return zipFiles(dirEntries(dir), false); }

/** Los ficheros que `zipDir` mete en el zip de una carpeta, en su orden: { ruta: bytes }. */
export function dirEntries(dir) {
  const entries = {};
  const walk = (rel) => {
    for (const name of fs.readdirSync(path.join(dir, rel)).sort()) {
      if (name.startsWith('.') || name === 'node_modules') continue;
      const p = path.join(rel, name);
      if (fs.statSync(path.join(dir, p)).isDirectory()) walk(p);
      else entries[p.split(path.sep).join('/')] = new Uint8Array(fs.readFileSync(path.join(dir, p)));
    }
  };
  walk('');
  return entries;
}

/**
 * Empaqueta ficheros dados como { ruta: bytes } de forma reproducible: mismos ficheros → mismos bytes, se den en el
 * orden que se den (`sorted`; `zipDir` conserva el suyo, que es el de siempre, para no cambiar ninguna huella).
 */
export function zipFiles(entries, sorted = true) {
  const input = sorted ? Object.fromEntries(Object.keys(entries).sort().map((k) => [k, new Uint8Array(entries[k])])) : entries;
  return Buffer.from(zipSync(input, { level: 9, mtime: new Date(2020, 0, 1, 12, 0, 0) }));
}

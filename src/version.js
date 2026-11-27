// La versión del software del nodo: `mayor.menor.N` (docs/adr/0047).
//
// Nadie numera versiones a mano. `mayor.menor` salen de `package.json` y `N` es el número de commits de la rama:
// siempre crece. Hay dos formas de tener el programa y las dos dan la versión igual:
//
//   · una versión INSTALADA (un zip del registro desempaquetado en `<dir>/software/<huella>/`): su `package.json`
//     ya lleva la versión sellada, y es esa;
//   · una COPIA DE GIT: `mayor.menor` de `package.json` y `N` = `git rev-list --count HEAD`. Así una actualización
//     hecha a mano (`git pull`) no queda por detrás de una instalada automáticamente.
//
// Solo se pregunta a git si la raíz del programa ES una copia de git (tiene su `.git`). Una versión instalada vive
// dentro del directorio del nodo, que puede estar dentro de un repositorio ajeno: preguntar a git desde ahí daría
// el número de commits de ese otro repositorio.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/** La raíz del programa en marcha (la carpeta que contiene `bin/`, `src/` y `package.json`). */
export const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));

// Forma canónica: tres números sin ceros a la izquierda. Es la que admiten las reglas de la red (`release`).
const VERSION = /^(0|[1-9]\d{0,3})\.(0|[1-9]\d{0,3})\.(0|[1-9]\d{0,8})$/;

/** Las tres partes de una versión, como números; null si no tiene la forma `mayor.menor.N`. */
export function parseVersion(v) {
  return typeof v === 'string' && VERSION.test(v) ? v.split('.').map(Number) : null;
}

/** Comparación numérica por partes: -1, 0 o 1. Lanza si alguna no es una versión (no se adivina un orden). */
export function compareVersions(a, b) {
  const x = parseVersion(a), y = parseVersion(b);
  if (!x || !y) throw new Error(`versión no válida: ${x ? b : a}`);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1;
  return 0;
}

/** ¿Es `a` ESTRICTAMENTE mayor que `b`? Falso si alguna de las dos no es una versión: ante la duda, no es más nueva. */
export function isNewer(a, b) {
  return !!parseVersion(a) && !!parseVersion(b) && compareVersions(a, b) > 0;
}

/** ¿Es `root` la raíz de una copia de git (y no una carpeta cualquiera dentro de una)? */
export const isGitCopy = (root = ROOT) => fs.existsSync(path.join(root, '.git'));

/** Ejecuta git en `root`, sin que el entorno pueda llevarlo a otro repositorio. Devuelve su salida (Buffer). */
export function git(root, args, opts = {}) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
  return execFileSync('git', ['-C', root, ...args], { env, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 256 * 1024 * 1024, timeout: 30_000, ...opts });
}

const known = new Map(); // raíz → versión: la del programa en marcha es la que tenía al arrancar, aunque después cambie la carpeta
/** La versión del programa que hay en `root` (por defecto, el que está en marcha). `fresh`: se vuelve a mirar. */
export function softwareVersion(root = ROOT, fresh = false) {
  if (!fresh && known.has(root)) return known.get(root);
  const declared = String(JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version);
  let version = declared;
  if (isGitCopy(root)) {
    try {
      const n = git(root, ['rev-list', '--count', 'HEAD']).toString().trim();
      const [major, minor] = declared.split('.');
      if (/^\d{1,9}$/.test(n) && parseVersion(`${major}.${minor}.${Number(n)}`)) version = `${major}.${minor}.${Number(n)}`;
    } catch { /* sin git, o no responde: la de package.json tal cual */ }
  }
  known.set(root, version);
  return version;
}

// Arma el zip de una versión del software a partir de la copia de git (docs/adr/0047). Lo usa `webchain release`.
//
// La versión `mayor.menor.N` la define el commit (N es el número de commits), así que el zip sale del COMMIT, no de
// lo que haya en la carpeta: se leen los ficheros tal como están en HEAD. Mismo commit → mismos bytes → misma
// huella, lo ejecute quien lo ejecute y tenga o no cambios sin confirmar.
//
// Qué lleva: el programa (lo que hay en el repositorio), con `package.json` ya sellado con la versión y el
// `package-lock.json` que fija cada dependencia con su huella. Qué no lleva: dependencias, pruebas, documentación,
// la app del Ledger, nada que empiece por punto y nada que parezca un fichero de claves.
import crypto from 'node:crypto';
import { zipFiles } from './blobs.js';
import { ROOT, softwareVersion, parseVersion, isGitCopy, git } from './version.js';

const problem = (key, vars = {}) => Object.assign(new Error(key), { key, vars }); // `key`: el texto que enseña la CLI

/** ¿Se queda fuera del zip este fichero del repositorio? */
export function excluded(file) {
  const parts = file.split('/');
  const name = parts.at(-1);
  return parts.some((s) => s.startsWith('.')) // .github, .gitignore, .env, .webchain…
    || ['ledger', 'docs', 'test', 'node_modules'].includes(parts[0])
    || /\.md$/i.test(name)
    || name === 'node.json' || parts.includes('wallets') || /\.(pem|key|p12|pfx)$/i.test(name); // claves
}

/** Los ficheros corrientes del commit HEAD: [{ file, sha }] (sin enlaces ni submódulos). */
function tracked(root) {
  return git(root, ['ls-tree', '-r', '-z', 'HEAD']).toString('utf8').split('\0').filter(Boolean).map((line) => {
    const [meta, file] = [line.slice(0, line.indexOf('\t')), line.slice(line.indexOf('\t') + 1)];
    const [mode, type, sha] = meta.split(' ');
    return { file, sha, plain: type === 'blob' && (mode === '100644' || mode === '100755') };
  }).filter((e) => e.plain);
}

/** El contenido de varios objetos de git, en una sola llamada: Map sha → Buffer. */
function contents(root, shas) {
  const out = git(root, ['cat-file', '--batch'], { input: shas.join('\n') + '\n', stdio: ['pipe', 'pipe', 'ignore'] });
  const map = new Map();
  let at = 0;
  for (const sha of shas) {
    const eol = out.indexOf(10, at);
    const [got, type, size] = out.subarray(at, eol).toString('utf8').split(' ');
    if (got !== sha || type !== 'blob' || !/^\d+$/.test(size)) throw problem('cli.release.not_git');
    map.set(sha, out.subarray(eol + 1, eol + 1 + Number(size)));
    at = eol + 1 + Number(size) + 1;
  }
  return map;
}

/**
 * El zip de la versión que hay en el commit HEAD de `root`: { version, zip, codeHash, files, dirty }.
 * `dirty`: hay cambios sin confirmar en la carpeta (que NO van en el zip). Lanza un error con `key` si no se puede.
 */
export function buildRelease(root = ROOT) {
  if (!isGitCopy(root)) throw problem('cli.release.not_git');
  let list;
  try { list = tracked(root).filter((e) => !excluded(e.file)); } catch { throw problem('cli.release.not_git'); }
  const version = softwareVersion(root, true); // la del commit de AHORA
  if (!parseVersion(version)) throw problem('cli.release.bad_version', { version });
  const names = list.map((e) => e.file);
  if (!names.includes('package.json') || !names.includes('bin/webchain.js')) throw problem('cli.release.not_git');
  if (!names.includes('package-lock.json')) throw problem('cli.release.no_lock');
  // El zip se publica como una app: un `logic.js` (o una carpeta `logic/`) en su raíz se ejecutaría como su lógica.
  if (names.some((f) => f === 'logic.js' || /^logic\/[^/]+\.js$/.test(f))) throw problem('cli.release.logic');
  const blobs = contents(root, list.map((e) => e.sha));
  const entries = {};
  for (const e of list) entries[e.file] = blobs.get(e.sha);
  const pkg = JSON.parse(entries['package.json'].toString('utf8'));
  entries['package.json'] = Buffer.from(JSON.stringify({ ...pkg, version }, null, 2) + '\n'); // la versión, sellada
  // Toda app necesita una portada. Si el repositorio no trae una, esta: dice qué es el paquete.
  entries['index.html'] ??= Buffer.from(`<!doctype html><meta charset="utf-8"><title>webchain ${version}</title><body style="font:16px system-ui;max-width:560px;margin:80px auto;padding:0 16px"><h1>webchain ${version}</h1><p>Software del nodo, versión ${version}. Los nodos con la actualización automática encendida lo instalan desde aquí.</p><p>Node software, version ${version}. Nodes with automatic updates turned on install it from here.</p>\n`);
  const zip = zipFiles(entries);
  let dirty = false;
  try { dirty = git(root, ['status', '--porcelain', '--untracked-files=no']).length > 0; } catch { /* no se sabe: no se avisa */ }
  return { version, zip, codeHash: crypto.createHash('sha256').update(zip).digest('hex'), files: Object.keys(entries).length, dirty };
}

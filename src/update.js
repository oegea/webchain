// El nodo instala solo las versiones del software que publica la cartera autorizada por el stake (docs/adr/0047).
//
// Qué decide instalar, y de dónde lo lee. De su PROPIO estado, el que ha validado bloque a bloque; nunca de lo que
// le diga otro nodo. Las condiciones están en una sola función (`updateVerdict`) y son todas necesarias:
//   · hay una versión publicada (`release`) y quien la firmó es HOY la cartera autorizada (`publisher`);
//   · es estrictamente mayor que la que este nodo ejecuta (nunca se retrocede);
//   · ha pasado el plazo desde que se publicó, medido con la hora de los bloques (no con el reloj de la máquina);
//   · este nodo no la ha marcado como fallida (`software/bad.json`, que escribe el lanzador).
//
// Cómo la instala. Nunca se toca el programa en marcha ni la copia desde la que se arrancó: cada versión va a su
// carpeta, `<dir>/software/<huella>/`. El trabajo (abrir el zip, dependencias, comprobar que arranca) lo hace un
// PROCESO APARTE, para que el nodo siga en el consenso mientras tanto:
//   1. lee el zip del almacén del nodo y comprueba su huella contra la del estado;
//   2. lo desempaqueta en `<huella>.tmp-<azar>/`, con ficheros normales, rechazando toda ruta que salga de ahí;
//   3. dependencias: si el `package-lock.json` es byte a byte el de la versión en marcha, COPIA su `node_modules`;
//      si no, `npm ci --omit=dev --ignore-scripts` (cada paquete contra su huella, sin guiones de instalación);
//   4. comprueba que la versión nueva arranca lo mínimo: su `--version` termina bien y dice la versión publicada;
//   5. renombra la carpeta a `<huella>/`. Una carpeta con ese nombre SOLO aparece así: entera y comprobada.
// Después el nodo apunta la versión como vigente (`software/current.json`, escrito de una vez, recordando la
// anterior), espera un tiempo al azar (para que no reinicien todos los nodos a la vez) y termina con el código 76,
// que para el lanzador (src/launcher.js) significa «arranca la versión nueva».
//
// Copiar y no enlazar las dependencias: una versión instalada tiene que valer por sí sola. Con un enlace dependería
// de la carpeta de otra versión, que se borra al llegar la siguiente, o de la copia de git del operador, que cambia
// cuando él la actualiza. Cuesta disco (se guardan dos versiones: la vigente y la anterior), no corrección.
//
// Qué pasa si algo falla. El nodo sigue con la versión que tiene. Hay dos clases de fallo y no se tratan igual:
//   · el CONTENIDO no vale (rutas que se salen, `package.json` con otra versión, no arranca): reintentar no lo
//     arregla. No se vuelve a intentar mientras este proceso viva;
//   · el ENTORNO falló (el zip aún no está, `npm` no responde, disco): se reintenta más tarde, con espera creciente.
// Ninguna de las dos marca la versión como fallida: eso solo lo hace el lanzador, cuando una versión instalada no
// arranca. Así `bad.json` tiene un único escritor.
//
// Una sola instalación a la vez: en un directorio hay un solo nodo (src/control.js) y el nodo lleva un único
// indicador de «instalando». Los restos de una instalación interrumpida (`*.tmp-*`) se retiran antes de empezar otra.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { K } from './params.js';
import { parseBlob } from './blobs.js';
import { writeJson } from './files.js';
import { ROOT, softwareVersion, parseVersion, isNewer } from './version.js';

/** Código de salida con el que el nodo pide al lanzador que arranque la versión recién instalada. */
export const EXIT_UPDATE = 76;
const HOUR = 3_600_000;
const HASH = /^[0-9a-f]{64}$/;
const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

export const softwareDir = (dir) => path.join(dir, 'software');
export const versionDir = (dir, codeHash) => path.join(softwareDir(dir), codeHash);
const currentFile = (dir) => path.join(softwareDir(dir), 'current.json');
const badFile = (dir) => path.join(softwareDir(dir), 'bad.json');

/**
 * La versión instalada vigente: { codeHash, version, previous } o null si no hay ninguna (o el fichero no tiene
 * exactamente esa forma: es un dato que viene de disco, y ante la duda vale el programa desde el que se arranca).
 */
export function readCurrent(dir) {
  let c;
  try { c = JSON.parse(fs.readFileSync(currentFile(dir), 'utf8')); } catch { return null; }
  if (!c || typeof c !== 'object' || !HASH.test(c.codeHash) || !parseVersion(c.version) || !(c.previous === null || HASH.test(c.previous))) return null;
  return { codeHash: c.codeHash, version: c.version, previous: c.previous };
}
export const writeCurrent = (dir, current) => (current ? writeJson(currentFile(dir), current) : fs.rmSync(currentFile(dir), { force: true }));

/**
 * Las huellas de las versiones que este nodo marcó como fallidas. Si no hay fichero, ninguna. Si lo hay y no se
 * puede leer, null: quien pregunta no instala ni arranca nada instalado hasta que el operador lo mire.
 */
export function readBad(dir) {
  let text;
  try { text = fs.readFileSync(badFile(dir), 'utf8'); } catch (e) { return e.code === 'ENOENT' ? [] : null; }
  try { const list = JSON.parse(text); return Array.isArray(list) && list.every((h) => HASH.test(h)) ? list : null; } catch { return null; }
}
export const writeBad = (dir, list) => writeJson(badFile(dir), list);
export function addBad(dir, codeHash) {
  const list = readBad(dir) ?? [];
  if (!list.includes(codeHash)) writeBad(dir, [...list, codeHash]);
}

/**
 * ¿Debe este nodo instalar la versión publicada? Devuelve null si SÍ, o el motivo (texto) por el que no.
 *   release, publisher: lo que dice el estado propio · running: la versión en marcha
 *   blockTime: la hora del último bloque · bad: huellas marcadas como fallidas (null: no se han podido leer)
 */
export function updateVerdict({ release, publisher, running, blockTime, bad }) {
  if (!release || typeof release !== 'object') return 'no hay ninguna versión publicada';
  if (!HASH.test(release.codeHash) || !parseVersion(release.version) || !Number.isSafeInteger(release.time) || typeof release.by !== 'string') return 'la versión publicada no tiene la forma esperada';
  if (!publisher || typeof publisher !== 'object' || typeof publisher.wallet !== 'string' || release.by !== publisher.wallet) return 'quien la publicó no es hoy la cartera autorizada';
  // Lo publicado vale bajo la autorización con la que se publicó. Si el stake retira la autorización y más tarde se la
  // devuelve a la misma cartera, lo que esta publicó antes sigue cancelado: sin esto, volver a autorizarla «resucitaba»
  // una versión que el stake había querido parar.
  if (!Number.isSafeInteger(publisher.since) || release.time < publisher.since) return 'se publicó antes de la autorización vigente';
  if (!parseVersion(running)) return `la versión en marcha (${running}) no tiene la forma mayor.menor.N: no se puede comparar`;
  if (!isNewer(release.version, running)) return 'no es más nueva que la versión en marcha';
  if (!Number.isSafeInteger(publisher.delayHours) || publisher.delayHours < 0) return 'el plazo de instalación no es válido';
  if (!Number.isSafeInteger(blockTime) || release.time + publisher.delayHours * HOUR > blockTime) return 'aún no ha pasado el plazo de instalación';
  if (!Array.isArray(bad)) return 'no se puede leer la lista de versiones fallidas de este nodo (software/bad.json)';
  if (bad.includes(release.codeHash)) return 'este nodo la marcó como fallida';
  return null;
}

/** La huella de la versión instalada desde la que corre `root`, o null si corre desde otra parte (una copia de git). */
export function installedHash(dir, root = ROOT) {
  try {
    const rel = path.relative(fs.realpathSync(softwareDir(dir)), fs.realpathSync(root));
    return HASH.test(rel) ? rel : null;
  } catch { return null; }
}

// Lo que no debe llegar a ningún proceso que lance la actualización: contraseñas y claves que pudiera haber en el entorno.
const SECRET_ENV = ['WEBCHAIN_PASSWORD', 'WEBCHAIN_NEW_PASSWORD', 'WEBCHAIN_PASSWORD_FD', 'WEBCHAIN_KEY', 'WEBCHAIN_IMPORT_KEY', 'WEBCHAIN_LAUNCHER_FD'];
export const cleanEnv = (extra = {}) => ({ ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !SECRET_ENV.includes(k))), ...extra });

// ── El trabajo de instalar (se ejecuta en un proceso aparte) ─────────────────
class Rejected extends Error {} // el contenido de la versión no vale: reintentar no lo arregla

let child = null; // la orden que este proceso tiene en marcha (npm, o la comprobación), para no dejarla viva al morir
function run(cmd, args, { cwd, timeout, env }) {
  return new Promise((resolve) => {
    let out = '', err = '', timer = null;
    const p = spawn(cmd, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] });
    child = p;
    const done = (r) => { if (timer) clearTimeout(timer); if (child === p) child = null; resolve({ out, err, ...r }); };
    timer = setTimeout(() => { p.kill('SIGKILL'); done({ code: null, why: 'tiempo agotado' }); }, timeout);
    p.stdout.on('data', (c) => { if (out.length < 65536) out += c; });
    p.stderr.on('data', (c) => { if (err.length < 65536) err += c; });
    p.on('error', (e) => done({ code: null, why: e.message }));
    p.on('close', (code, signal) => done({ code, why: signal ? `señal ${signal}` : `código ${code}` }));
  });
}

/** Dónde se escribe un fichero del zip dentro de `base`. Lanza si la ruta no es una ruta relativa corriente. */
function inside(base, name) {
  const parts = name.split('/');
  if (!name || name.includes('\\') || name.includes('\0') || path.isAbsolute(name) || /^[A-Za-z]:/.test(name)
    || parts.some((s) => s === '' || s === '.' || s === '..') || parts[0] === 'node_modules') throw new Rejected(`el zip trae una ruta que no se admite: ${JSON.stringify(name).slice(0, 120)}`);
  const dest = path.resolve(base, ...parts);
  if (!dest.startsWith(base + path.sep)) throw new Rejected(`el zip trae una ruta que sale de su carpeta: ${JSON.stringify(name).slice(0, 120)}`);
  return dest;
}

/** ¿Arranca lo mínimo el programa de `root` y dice ser la versión `version`? */
async function starts(root, version) {
  const r = await run(process.execPath, [path.join(root, 'bin', 'webchain.js'), '--version'], { cwd: root, timeout: 60_000, env: cleanEnv() });
  return r.code === 0 && r.out.trim() === version;
}

/**
 * Instala la versión de `job` = { zip, codeHash, version, target, runningRoot, npmTimeoutMs } en `job.target`.
 * Lanza Rejected si el contenido no vale y Error si falló el entorno. No toca nada fuera de `target` y su temporal.
 */
export async function installVersion(job) {
  const { zip, codeHash, version, target, runningRoot } = job;
  if (!HASH.test(codeHash) || !parseVersion(version) || path.basename(target) !== codeHash) throw new Error('encargo de instalación mal formado');
  fs.mkdirSync(path.dirname(target), { recursive: true, mode: 0o700 });
  // Una carpeta con el nombre definitivo solo existe si una instalación anterior llegó hasta el final (se muere
  // entre renombrar y apuntarla como vigente). Se vuelve a comprobar; si no pasa, se retira y se instala de nuevo.
  if (fs.existsSync(target)) {
    if (await starts(target, version)) return 'ya estaba instalada';
    fs.rmSync(target, { recursive: true, force: true });
  }
  const buf = fs.readFileSync(zip);
  if (sha256(buf) !== codeHash) throw new Error('el zip que hay en el almacén de este nodo no tiene la huella publicada');
  let files;
  try { ({ files } = parseBlob(buf)); } catch (e) { throw new Rejected(`el zip no se puede abrir (${e.message})`); }
  const tmp = `${target}.tmp-${crypto.randomBytes(8).toString('hex')}`;
  fs.mkdirSync(tmp, { mode: 0o755 }); // falla si existe: la carpeta es de esta instalación y de ninguna otra
  try {
    for (const [name, data] of files) {
      const dest = inside(tmp, name);
      try {
        fs.mkdirSync(path.dirname(dest), { recursive: true, mode: 0o755 });
        fs.writeFileSync(dest, data, { flag: 'wx', mode: 0o644 }); // nunca encima de algo que ya esté
      } catch (e) {
        if (['EEXIST', 'ENOTDIR', 'EISDIR'].includes(e.code)) throw new Rejected(`el zip trae rutas que chocan entre sí: ${JSON.stringify(name).slice(0, 120)}`);
        throw e;
      }
    }
    let declared;
    try { declared = JSON.parse(fs.readFileSync(path.join(tmp, 'package.json'), 'utf8')).version; } catch { throw new Rejected('el zip no trae un package.json legible'); }
    if (declared !== version) throw new Rejected(`el package.json del zip dice la versión ${JSON.stringify(declared)} y la publicada es ${version}`);
    const lock = path.join(tmp, 'package-lock.json');
    if (!fs.existsSync(lock)) throw new Rejected('el zip no trae package-lock.json: sus dependencias no están fijadas');
    const mine = path.join(runningRoot, 'package-lock.json'), modules = path.join(runningRoot, 'node_modules');
    let same = false;
    try { same = fs.statSync(modules).isDirectory() && fs.readFileSync(mine).equals(fs.readFileSync(lock)); } catch { /* la versión en marcha no tiene con qué comparar */ }
    if (same) {
      // Mismas dependencias, fijadas por el mismo fichero: se copian las de la versión en marcha (enlaces incluidos, tal cual).
      fs.cpSync(modules, path.join(tmp, 'node_modules'), { recursive: true, verbatimSymlinks: true });
    } else {
      // `npm` se busca en el PATH del nodo y, al final, junto al propio `node` (un servicio del sistema no siempre lo tiene en el PATH).
      const env = cleanEnv({ PATH: `${process.env.PATH ?? ''}${path.delimiter}${path.dirname(process.execPath)}` });
      const r = await run('npm', ['ci', '--omit=dev', '--ignore-scripts'], { cwd: tmp, timeout: job.npmTimeoutMs ?? 600_000, env });
      if (r.code !== 0) throw new Error(`no se han podido instalar las dependencias con npm (${r.why}): ${(r.err || r.out).trim().split('\n').slice(-3).join(' · ').slice(0, 400)}`);
    }
    if (!await starts(tmp, version)) throw new Rejected('la versión nueva no arranca: su «--version» no termina bien o no dice la versión publicada');
    try { fs.renameSync(tmp, target); } catch (e) {
      // Otra instalación de la misma versión ha terminado antes (los restos de un nodo que murió): vale la suya.
      if (!['ENOTEMPTY', 'EEXIST'].includes(e.code)) throw e;
      fs.rmSync(tmp, { recursive: true, force: true });
      return 'ya estaba instalada';
    }
    return 'instalada';
  } catch (e) {
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* se retira en la siguiente */ }
    throw e;
  }
}

// Este mismo fichero, ejecutado como programa, es el proceso que instala: `node update.js install '<encargo en JSON>'`.
// Termina con 0 (instalada), 3 (el contenido no vale) o 1 (falló el entorno), y dice el motivo en una línea.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url) && process.argv[2] === 'install') {
  // Si el nodo muere, su extremo de la tubería se cierra: este proceso no sigue instalando por su cuenta.
  const orphan = () => { try { child?.kill('SIGKILL'); } catch { /* ya no está */ } process.exit(1); };
  process.stdin.on('end', orphan).on('close', orphan).on('error', orphan).resume();
  installVersion(JSON.parse(process.argv[3])).then(
    (how) => { process.stdout.write(how + '\n'); process.exit(0); },
    (e) => { process.stderr.write(String(e.message).replace(/\s+/g, ' ') + '\n'); process.exit(e instanceof Rejected ? 3 : 1); },
  );
}

// ── En el nodo ───────────────────────────────────────────────────────────────
/**
 * El actualizador de un nodo. `check()` se puede llamar cuantas veces se quiera (tras cada bloque, con un
 * temporizador): es barata, nunca bloquea y nunca lanza; como mucho hay una instalación en marcha.
 *   dir, kernel, blobStore: los del nodo · enabled(): ¿está encendido el ajuste `autoUpdate`? · settings(): la
 *   configuración (updateJitterSeconds, updateRetrySeconds) · exit(código): cómo termina el nodo.
 */
export function createUpdater({ dir, kernel, blobStore, enabled, settings = () => ({}), log, exit = (code) => process.exit(code), running = softwareVersion(), root = ROOT, launcher = process.ppid }) {
  let busy = null; // la instalación en marcha (una promesa), si la hay
  let restarting = false;
  const rejected = new Set(); // versiones cuyo contenido no vale: no se reintentan en este proceso
  let retryAt = 0, retryDelay = 0;
  let said = ''; // el último motivo anunciado, para no repetirlo en cada bloque
  const say = (text) => { if (text !== said) { said = text; log(text); } };

  const verdict = () => {
    const release = kernel.get(K.ROOT, 'release');
    const publisher = kernel.get(K.ROOT, 'publisher');
    // Lo barato primero: leer `bad.json` solo tiene sentido si lo demás se cumple.
    // Una versión publicada desde una app que después se borró por orden de los stakers ya no se instala: su zip no
    // se conserva en ningún nodo (src/versions.js), y lo borrado por orden no vuelve a usarse.
    if (typeof release?.service === 'string' && kernel.get(K.ROOT, 'svc:' + release.service)?.erased) return { release, why: 'la app de la que salía fue borrada por orden de los stakers' };
    const first = updateVerdict({ release, publisher, running, blockTime: kernel.time, bad: [] });
    return { release, why: first ?? updateVerdict({ release, publisher, running, blockTime: kernel.time, bad: readBad(dir) }) };
  };

  // Deja en `software/` solo las versiones de `keep` y retira los restos de instalaciones interrumpidas.
  async function tidy(keep) {
    let names = [];
    try { names = await fs.promises.readdir(softwareDir(dir)); } catch { return; }
    for (const name of names) {
      const old = HASH.test(name) && keep !== null && !keep.includes(name);
      if (old || /^[0-9a-f]{64}\.tmp-[0-9a-f]+$/.test(name)) await fs.promises.rm(path.join(softwareDir(dir), name), { recursive: true, force: true }).catch(() => {});
    }
  }

  function work(job) {
    return new Promise((resolve) => {
      let err = '', done = false;
      const p = spawn(process.execPath, [fileURLToPath(import.meta.url), 'install', JSON.stringify(job)], { stdio: ['pipe', 'ignore', 'pipe'], env: cleanEnv() });
      const end = (r) => { if (done) return; done = true; clearTimeout(timer); resolve(r); };
      const timer = setTimeout(() => { p.kill('SIGKILL'); end({ code: 1, why: 'la instalación no ha terminado a tiempo' }); }, (job.npmTimeoutMs ?? 600_000) + 300_000);
      p.stdin.on('error', () => {}); // no se le escribe nada: solo sirve para que note que el nodo ha muerto
      p.stderr.on('data', (c) => { if (err.length < 4096) err += c; });
      p.on('error', (e) => end({ code: 1, why: e.message }));
      p.on('close', (code) => end({ code: code ?? 1, why: err.trim().split('\n').pop() || `código ${code}` }));
    });
  }

  async function install(release) {
    const { codeHash, version } = release;
    const conf = settings();
    await tidy(null); // restos de una instalación interrumpida: ya no hay nadie instalando en este directorio
    log(`actualización: instalando la versión ${version} (${codeHash.slice(0, 12)}…) en ${versionDir(dir, codeHash)}`);
    const r = await work({ zip: blobStore.path(codeHash), codeHash, version, target: versionDir(dir, codeHash), runningRoot: root, ...(conf.updateNpmTimeoutSeconds ? { npmTimeoutMs: conf.updateNpmTimeoutSeconds * 1000 } : {}) });
    if (r.code === 3) {
      rejected.add(codeHash);
      log(`actualización: la versión ${version} NO se instala: ${r.why}. El nodo sigue con la ${running}.`);
      return;
    }
    if (r.code !== 0) {
      const base = (conf.updateRetrySeconds ?? 60) * 1000;
      retryDelay = Math.min(retryDelay ? retryDelay * 2 : base, Math.max(base, HOUR));
      retryAt = Date.now() + retryDelay;
      log(`actualización: no se ha podido instalar la versión ${version}: ${r.why}. El nodo sigue con la ${running}; se reintenta en ${Math.round(retryDelay / 1000)} s.`);
      return;
    }
    retryDelay = 0;
    // Instalar puede llevar minutos: lo que se apunta como vigente es lo que el estado dice AHORA, no al empezar.
    const now = verdict();
    if (now.why || now.release.codeHash !== codeHash) { log(`actualización: la versión ${version} ya no es la que toca instalar (${now.why ?? 'hay otra publicada'}); no se arranca.`); return; }
    const previous = installedHash(dir, root);
    writeCurrent(dir, { codeHash, version, previous });
    await tidy([codeHash, previous].filter(Boolean));
    restarting = true;
    const wait = Math.floor(Math.random() * Math.max(0, Number(conf.updateJitterSeconds ?? 120)) * 1000);
    log(`actualización: versión ${version} instalada. El nodo reinicia con ella en ${Math.round(wait / 1000)} s.`);
    setTimeout(() => {
      // Sin lanzador no hay quien arranque la versión nueva: el nodo no se para solo.
      if (process.ppid !== launcher) { log(`actualización: la versión ${version} está instalada, pero el lanzador de este nodo ya no existe. Reinícialo con «webchain restart» para usarla.`); return; }
      exit(EXIT_UPDATE);
    }, wait);
  }

  function check() {
    try {
      if (busy || restarting || !enabled()) return;
      const { release, why } = verdict();
      if (why) {
        // Solo se cuenta lo que el operador querría saber: hay una versión más nueva y algo la retiene.
        if (release && parseVersion(release.version) && isNewer(release.version, running)) say(`actualización: la versión ${release.version} está publicada y no se instala: ${why}.`);
        return;
      }
      if (rejected.has(release.codeHash) || Date.now() < retryAt) return;
      busy = install(release).catch((e) => {
        retryDelay = Math.max(retryDelay, (settings().updateRetrySeconds ?? 60) * 1000);
        retryAt = Date.now() + retryDelay; // tampoco un fallo imprevisto se reintenta en cada bloque
        log(`actualización: fallo inesperado (${e.message}). El nodo sigue con la versión ${running}.`);
      }).finally(() => { busy = null; });
    } catch (e) { log(`actualización: no se ha podido comprobar (${e.message})`); }
  }

  return { check, idle: () => busy ?? Promise.resolve(), get restarting() { return restarting; } };
}

// El lanzador: lo que ejecuta `webchain start`. No es el nodo; es quien lo arranca como proceso hijo y lo vuelve a
// arrancar cuando el nodo lo pide (docs/adr/0047).
//
// Hace cuatro cosas y ninguna más (no es un supervisor general: si el nodo muere por su cuenta, el lanzador termina
// con su mismo código, como hacía `webchain start` cuando él mismo era el nodo):
//
//   1. ELIGE qué programa arrancar: la versión instalada vigente (`<dir>/software/current.json`) si existe, está
//      entera, no está marcada como fallida y es MÁS NUEVA que el programa desde el que corre este lanzador; si no,
//      este mismo programa. Así una actualización hecha a mano nunca queda tapada por una instalada más antigua.
//   2. Le PASA LA CONTRASEÑA de las claves por una tubería (descriptor 3) en cada arranque. La tiene en memoria; no
//      va en el entorno ni en los argumentos de ninguno de los dos procesos.
//   3. Lo RELANZA cuando termina con 76 («hay una versión nueva instalada»: se vuelve a elegir) o con 75 («me he
//      reparado una rama»: la misma). Si termina con 0, o se le pidió parar, el lanzador termina.
//   4. VUELVE ATRÁS: si una versión INSTALADA muere tres veces seguidas antes de llevar un minuto en marcha, la
//      apunta como fallida (`software/bad.json`), deja como vigente la anterior y sigue. El nodo no reinstala una
//      versión apuntada ahí.
//      «Muere al arrancar» no demuestra que la culpa sea de la versión: lo mismo pasa con el puerto ocupado, el
//      disco lleno, el libro dañado u otro nodo en el directorio. La prueba es la versión ANTERIOR: si arranca donde
//      la nueva no, la nueva es la fallida. Si la anterior tampoco arranca, el fallo es del entorno: se retira la
//      marca, se deja todo como estaba y el lanzador termina con el error, para que lo mire el operador. (Sin esto,
//      un puerto ocupado dejaba marcada para siempre una versión buena.)
//
// Es la única pieza que no se actualiza sola: cambia cuando el operador actualiza a mano. Por eso es pequeña, y por
// eso lo que le pide a cualquier versión futura del nodo es poco y no puede cambiar:
//     node <raíz>/bin/webchain.js start --dir <dir> --child      (contraseña en el descriptor WEBCHAIN_PASSWORD_FD)
//     códigos de salida: 0 parada · 76 versión nueva · 75 reparación · cualquier otro, fallo
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { ROOT, softwareVersion, parseVersion, isNewer } from './version.js';
import { EXIT_UPDATE, readCurrent, writeCurrent, readBad, addBad, writeBad, versionDir } from './update.js';

export const EXIT_REPAIR = 75; // el de src/node.js cuando anota una reparación de rama y se detiene
const EARLY_MS = 60_000; // «a poco de arrancar»
const MAX_FAILS = 3;
const sleep = (ms) => new Promise((r) => { setTimeout(r, ms); });

/** La versión declarada por el programa instalado en `root`, o null si la carpeta no está o no es un programa entero. */
function declaredVersion(root) {
  try {
    const v = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version;
    return parseVersion(v) && fs.existsSync(path.join(root, 'bin', 'webchain.js')) ? v : null;
  } catch { return null; }
}

/** Qué programa se arranca: { root, version, codeHash } (codeHash null si es el propio, `own`). */
export function chooseVersion(dir, own = { root: ROOT, version: softwareVersion() }) {
  const mine = { root: own.root, version: own.version, codeHash: null };
  const cur = readCurrent(dir);
  if (!cur) return mine;
  const bad = readBad(dir);
  if (!bad || bad.includes(cur.codeHash)) return mine; // fallida, o no se sabe: el programa propio
  const root = versionDir(dir, cur.codeHash);
  if (declaredVersion(root) !== cur.version || !isNewer(cur.version, own.version)) return mine;
  return { root, version: cur.version, codeHash: cur.codeHash };
}

/**
 * Marca `codeHash` como fallida y deja como vigente la anterior (o ninguna, si no hay o ya no está entera).
 * Devuelve lo que había, para poder deshacerlo con `undoRollBack` si resulta que la versión no tenía la culpa.
 */
export function rollBack(dir, codeHash) {
  const cur = readCurrent(dir);
  const was = { codeHash, current: cur, marked: !(readBad(dir) ?? []).includes(codeHash) };
  addBad(dir, codeHash);
  if (!cur || cur.codeHash !== codeHash) return was;
  const before = cur.previous && declaredVersion(versionDir(dir, cur.previous));
  writeCurrent(dir, before ? { codeHash: cur.previous, version: before, previous: null } : null);
  return was;
}
/** Deshace una vuelta atrás: quita la marca (si la puso ella) y deja como vigente la que lo era. */
export function undoRollBack(dir, was) {
  if (was.marked) { const list = (readBad(dir) ?? []).filter((h) => h !== was.codeHash); writeBad(dir, list); }
  if (was.current) writeCurrent(dir, was.current);
}

/**
 * Arranca el nodo de `dir` y lo acompaña hasta que termina. Devuelve el código con el que debe salir el lanzador.
 *   password: la de las claves, ya comprobada (null si están en claro) · args: argumentos de más para el nodo
 *   reportFd: descriptor donde anotar el número de proceso de cada hijo (lo lee `start --detach`)
 */
export async function runLauncher({ dir, password = null, args = [], log = console.log, reportFd = null, own = { root: ROOT, version: softwareVersion() } }) {
  let child = null, stopping = false;
  const onSignal = (sig) => { stopping = true; try { child?.kill(sig); } catch { /* ya ha terminado */ } };
  const handlers = ['SIGINT', 'SIGTERM'].map((sig) => { const h = () => onSignal(sig); process.on(sig, h); return [sig, h]; });

  const launch = (v) => new Promise((resolve) => {
    const { WEBCHAIN_PASSWORD: _pw, WEBCHAIN_NEW_PASSWORD: _new, WEBCHAIN_PASSWORD_FD: _fd, WEBCHAIN_LAUNCHER_FD: _report, ...env } = process.env;
    const p = spawn(process.execPath, [path.join(v.root, 'bin', 'webchain.js'), 'start', '--dir', dir, '--child', ...args], {
      stdio: ['ignore', 'inherit', 'inherit', 'pipe'], env: { ...env, ...(password !== null ? { WEBCHAIN_PASSWORD_FD: '3' } : {}) },
    });
    child = p;
    p.stdio[3].on('error', () => {});
    p.stdio[3].end(password ?? '');
    if (reportFd !== null && p.pid) { try { fs.writeSync(reportFd, `${p.pid}\n`); } catch { reportFd = null; /* quien lo leía ya se ha ido */ } }
    let done = false;
    const end = (r) => { if (done) return; done = true; child = null; resolve(r); };
    p.on('error', (e) => end({ code: 1, error: e.message }));
    p.on('exit', (code, signal) => end({ code, signal }));
  });

  try {
    let same = null; // la versión que hay que volver a arrancar tal cual (reparación, o reintento de una instalada)
    let fails = 0, failing = null; // muertes tempranas seguidas de una versión instalada
    let quick = 0; // relanzamientos seguidos de un hijo que apenas ha vivido: si algo va mal, que no sea un bucle sin fin
    let blamed = null; // una vuelta atrás recién hecha, pendiente de que la versión anterior demuestre que arranca
    for (;;) {
      const v = same ?? chooseVersion(dir, own);
      same = null;
      if (v.codeHash !== failing) { fails = 0; failing = v.codeHash; }
      if (v.codeHash) log(`lanzador: arranca la versión instalada ${v.version} (${v.codeHash.slice(0, 12)}…)`);
      const started = Date.now();
      const { code, signal, error } = await launch(v);
      const lived = Date.now() - started;
      if (stopping) return code ?? 0;
      const asked = code === 0 || code === EXIT_UPDATE || code === EXIT_REPAIR; // ha terminado porque ha querido
      if (blamed && !asked && lived < EARLY_MS) {
        // La versión a la que se volvió tampoco arranca: no era la nueva. Todo queda como estaba antes de marcarla.
        undoRollBack(dir, blamed);
        log(`lanzador: la versión anterior tampoco arranca (${error ?? (signal ? `señal ${signal}` : `código ${code}`)}): el fallo no es de la versión nueva, que deja de estar marcada como fallida. Revisa el nodo (puerto, disco, libro) y vuelve a arrancarlo.`);
        return code ?? 1;
      }
      blamed = null; // ha arrancado (o no venía de una vuelta atrás): la marca, si la hay, se queda
      if (code === 0) return 0;
      if (code === EXIT_UPDATE || code === EXIT_REPAIR) {
        quick = lived < 10_000 ? quick + 1 : 0;
        if (quick > 5) {
          // Pide reiniciar una y otra vez nada más arrancar: tampoco eso es arrancar. Si es una versión instalada, cuenta como fallida.
          log('lanzador: el nodo pide reiniciar una y otra vez nada más arrancar.');
          if (!v.codeHash) return 1;
          blamed = rollBack(dir, v.codeHash); quick = 0;
          log(`lanzador: la versión ${v.version} queda marcada como fallida en este nodo. Se vuelve a la anterior.`);
        } else if (code === EXIT_REPAIR) same = v;
        fails = 0;
      } else if (v.codeHash && lived < EARLY_MS) {
        fails += 1;
        log(`lanzador: la versión instalada ${v.version} ha terminado mal a poco de arrancar (${error ?? (signal ? `señal ${signal}` : `código ${code}`)}; ${fails} de ${MAX_FAILS}).`);
        if (fails >= MAX_FAILS) {
          blamed = rollBack(dir, v.codeHash);
          log(`lanzador: la versión ${v.version} queda marcada como fallida en este nodo y no se volverá a instalar. Se vuelve a la anterior.`);
        } else same = v;
      } else return code ?? 1; // el programa propio, o una versión que ya llevaba un rato: como siempre, el lanzador no insiste
      await sleep(1000);
      if (stopping) return 0;
    }
  } finally {
    for (const [sig, h] of handlers) process.off(sig, h);
  }
}

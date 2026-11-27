// Un solo nodo por directorio, saber si está vivo, y pedirle que pare. Una sola respuesta a «¿hay nodo aquí?» para el
// arranque del nodo y para la CLI (`start --detach`, `stop`, `restart`).
//
// Tres reglas, cada una aprendida de un fallo (docs/seguridad-lecciones.md, rondas 15 y 16):
//
//   1. NO SE MATA A UN NÚMERO. Un fichero con un número de proceso sobrevive al proceso, y el sistema reutiliza los
//      números. Al nodo se le PIDE que pare, por un canal que solo existe mientras él vive (un puerto en 127.0.0.1
//      elegido por el sistema). El número de proceso solo se usa para NEGARSE a arrancar: ante la duda no se
//      arranca, que es lo seguro (dos nodos con la misma clave firmarían dos bloques a la misma altura).
//
//   2. NO SE BORRA NI SE SUSTITUYE LO QUE SE JUZGA. «Leer el fichero, decidir que es un resto y borrarlo» son tres
//      pasos: entre el primero y el último otro arranque puede haber puesto ya el suyo, y se le borra. Por eso los
//      ficheros van NUMERADOS (`lock.1`, `lock.2`…) y solo cuenta el de número más alto:
//        · tomar el directorio es CREAR el siguiente número, con su contenido ya dentro, en una sola operación que
//          falla si existe. De dos arranques a la vez, uno la gana y el otro se encuentra con un dueño vivo;
//        · solo se crea el siguiente si el dueño del más alto ya no existe; nunca se toca ese fichero para decidirlo;
//        · quien crea su número COMPRUEBA DESPUÉS que es el más alto. Si no lo es (llegó tarde, con una foto antigua
//          del directorio), se retira: marca el suyo como liberado y vuelve a mirar. Sin esto, un arranque rezagado
//          podía crear un número que otro ya había usado y retirado, y entrar con un nodo vivo (ronda 17);
//        · el número más alto del directorio nunca baja: solo se retiran ficheros por debajo del que se acaba de
//          juzgar, nunca ese ni el propio.
//      Un nodo que sale ordenadamente no borra su fichero: lo marca como «liberado» (es suyo y de nadie más).
//
//   3. EL CANAL AUTENTICA A LOS DOS LADOS SIN ENVIAR EL SECRETO. El puerto, como el número de proceso, sobrevive al
//      nodo y puede ocuparlo otro programa. El secreto (`token`, en el fichero, 0600) nunca viaja: cada lado
//      demuestra que lo tiene firmando con él los números al azar de esa conversación. Quien escuche en un puerto
//      antiguo no puede hacerse pasar por nodo ni aprende nada.
import crypto from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';

// Un solo sitio decide qué nombres son bloqueos y cuál se crea: un fichero que se crea y luego no se reconoce sería
// un bloqueo invisible. `lock` a secas es el de versiones anteriores y cuenta como número 0.
const NAME = /^lock(?:\.([1-9]\d{0,14}))?$/;
const MAX_N = 999_999_999_999_998; // el siguiente a este aún cabe en lo que NAME reconoce
const lockName = (n) => `lock.${n}`;

function parse(text) {
  // Versiones anteriores: solo el número de proceso.
  if (/^\d{1,15}$/.test(text.trim())) { const pid = Number(text); return pid > 0 ? { pid, legacy: true } : null; }
  try {
    const l = JSON.parse(text);
    if (!Number.isSafeInteger(l?.pid) || l.pid <= 0) return null;
    if (l.released === true) return { pid: l.pid, released: true };
    // Formato de la ronda 15 (el secreto viajaba): se trata como «de versión anterior», sin hablarle.
    if (l.v !== 2) return { pid: l.pid, legacy: true };
    const ok = Number.isSafeInteger(l.port) && l.port > 0 && l.port < 65536 && typeof l.token === 'string' && /^[0-9a-f]{64}$/.test(l.token);
    return ok ? { pid: l.pid, port: l.port, token: l.token } : null;
  } catch { return null; }
}

const isLink = (file) => { try { return fs.lstatSync(file).isSymbolicLink(); } catch { return false; } };
/** Los ficheros de bloqueo del directorio, de mayor a menor número: [{ n, file, text, lock }]. */
function locks(dir) {
  let names;
  try { names = fs.readdirSync(dir); } catch { return []; }
  const out = [];
  for (const name of names) {
    const m = NAME.exec(name);
    if (!m) continue;
    const file = path.join(dir, name);
    // Lo que no se puede leer (un directorio, un enlace roto) cuenta igual: ocupa su número y no es de nadie vivo.
    let text = '';
    try { text = fs.readFileSync(file, 'utf8'); } catch (e) { if (e.code === 'ENOENT' && !fs.existsSync(file) && !isLink(file)) continue; } // lo acaban de retirar
    out.push({ n: m[1] === undefined ? 0 : Number(m[1]), file, text, lock: parse(text) });
  }
  return out.sort((a, b) => b.n - a.n);
}

/** Lo que dice el bloqueo vigente (el de número más alto): { pid, port, token } | { pid, legacy } | { pid, released } | null. */
export const readLock = (dir) => locks(dir)[0]?.lock ?? null;

const processExists = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const mac = (token, ...parts) => crypto.createHmac('sha256', Buffer.from(token, 'hex')).update(parts.join(' ')).digest('hex');
const sameText = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };

/**
 * Envía una orden ('ping' | 'stop') al canal de control. Devuelve true solo si quien contesta demuestra tener el
 * secreto de ese fichero. Conversación (una línea por mensaje):
 *   nodo    → númeroNodo
 *   cliente → númeroCliente orden HMAC(token, 'c' númeroNodo númeroCliente orden)
 *   nodo    → HMAC(token, 's' númeroNodo númeroCliente orden)
 */
function ask(lock, command, timeoutMs = 3000) {
  return new Promise((resolve) => {
    let buf = '', serverNonce = null, done = false;
    const mine = crypto.randomBytes(16).toString('hex');
    const socket = net.connect({ host: '127.0.0.1', port: lock.port });
    const end = (ok) => { if (done) return; done = true; socket.destroy(); resolve(ok); };
    socket.setTimeout(timeoutMs, () => end(false));
    socket.on('error', () => end(false));
    socket.on('close', () => end(false));
    socket.on('data', (chunk) => {
      buf += chunk;
      if (buf.length > 200) return end(false);
      for (let at; (at = buf.indexOf('\n')) >= 0; ) {
        const line = buf.slice(0, at); buf = buf.slice(at + 1);
        if (serverNonce === null) {
          if (!/^[0-9a-f]{32}$/.test(line)) return end(false);
          serverNonce = line;
          socket.write(`${mine} ${command} ${mac(lock.token, 'c', serverNonce, mine, command)}\n`);
        } else return end(sameText(line, mac(lock.token, 's', serverNonce, mine, command)));
      }
    });
  });
}

async function judge(lock) {
  if (!lock || lock.released) return { state: 'none' };
  if (!lock.legacy && await ask(lock, 'ping')) return { state: 'running', pid: lock.pid };
  return processExists(lock.pid) ? { state: 'unknown', pid: lock.pid } : { state: 'none' };
}

/**
 * ¿Hay un nodo en este directorio?
 *   { state: 'none' }                 no: no hay bloqueo, está liberado, o es un resto de un proceso que ya no existe
 *   { state: 'running', pid }         sí, y lo demuestra por su canal de control
 *   { state: 'unknown', pid }         existe un proceso con ese número pero no contesta como nodo: puede ser un nodo
 *                                     ocupado o de una versión anterior, o un programa ajeno que heredó el número
 */
export const nodeState = (dir) => judge(readLock(dir));

/** Pide al nodo de este directorio que pare. Devuelve el estado de antes: solo 'running' significa que se le ha pedido. */
export async function requestStop(dir) {
  const lock = readLock(dir);
  const before = await judge(lock);
  if (before.state === 'running') await ask(lock, 'stop');
  return before;
}

/** Crea `file` con `text` dentro, de una vez; false si ya existe. (Un fichero creado y luego escrito se vería vacío.) */
function createWhole(file, text) {
  const tmp = `${file}.new.${process.pid}.${crypto.randomBytes(6).toString('hex')}`;
  fs.writeFileSync(tmp, text, { mode: 0o600, flag: 'wx' });
  try { fs.linkSync(tmp, file); return true; } catch (e) { if (e.code === 'EEXIST') return false; throw e; } finally { fs.unlinkSync(tmp); }
}

/**
 * Lo llama el nodo al arrancar: se asegura de ser el único en el directorio, abre su canal de control y deja su
 * bloqueo. `onStop` se llama cuando alguien que tiene el secreto pide parar. Lanza si ya hay (o puede haber) otro.
 */
export async function holdDirectory(dir, { onStop }) {
  const token = crypto.randomBytes(32).toString('hex');
  const server = net.createServer((socket) => {
    const nonce = crypto.randomBytes(16).toString('hex');
    let line = '';
    socket.setTimeout(3000, () => socket.destroy());
    socket.on('error', () => {});
    socket.on('data', (chunk) => {
      line += chunk;
      if (line.length > 200) return socket.destroy();
      if (!line.includes('\n')) return;
      const [theirs, command, proof] = line.slice(0, line.indexOf('\n')).split(' ');
      if (!/^[0-9a-f]{32}$/.test(String(theirs)) || (command !== 'ping' && command !== 'stop') || !sameText(proof, mac(token, 'c', nonce, theirs, command))) return socket.destroy();
      socket.end(mac(token, 's', nonce, theirs, command) + '\n', () => { if (command === 'stop') onStop(); });
    });
    socket.write(nonce + '\n');
  });
  server.maxConnections = 16; // el canal es para la CLI de este directorio: no compite por descriptores con la red
  await new Promise((ok, no) => { server.once('error', no); server.listen(0, '127.0.0.1', ok); });
  server.unref(); // el canal no mantiene vivo al proceso
  const body = { v: 2, pid: process.pid, port: server.address().port, token };
  const mine = JSON.stringify(body);
  let file = null;
  try {
    for (let attempt = 0; file === null; attempt++) {
      const all = locks(dir);
      const top = all[0];
      const other = await judge(top?.lock ?? null);
      if (other.state !== 'none') {
        throw new Error(other.state === 'running'
          ? `ya hay un nodo en marcha con este directorio (proceso ${other.pid}).`
          : `el proceso ${other.pid} podría ser un nodo en marcha con este directorio, y no responde como tal. Si estás seguro de que no lo es, borra ${top.file}.`);
      }
      if ((top?.n ?? 0) > MAX_N) throw new Error(`el bloqueo ${top.file} tiene un número imposible. Bórralo si estás seguro de que no hay ningún nodo en marcha.`);
      const next = path.join(dir, lockName((top?.n ?? 0) + 1));
      if (!createWhole(next, mine)) {
        // Otro arranque ha creado ese número antes. Se vuelve a mirar: ahora el más alto es el suyo.
        if (attempt > 20) throw new Error('no se ha podido tomar el directorio del nodo: hay otros arranques a la vez.');
        continue;
      }
      // Creado. ¿Es el más alto? Si entre la foto y la creación otros han avanzado, este número llega tarde: no da
      // derecho a nada. Se libera y se vuelve a juzgar al que ahora manda.
      const now = locks(dir);
      if (now[0]?.file !== next) {
        release(next, mine);
        if (attempt > 20) throw new Error('no se ha podido tomar el directorio del nodo: hay otros arranques a la vez.');
        continue;
      }
      file = next;
      // Se retiran los que quedan por debajo del que se acaba de juzgar. Ese se queda: mientras exista, su número
      // y los menores no pueden volver a crearse sin que quien lo haga vea uno más alto.
      for (const old of all) if (old !== top) try { fs.unlinkSync(old.file); } catch { /* otro ya lo retiró, o no es un fichero */ }
    }
  } catch (e) { server.close(); throw e; }
  // Al salir, el fichero no se borra: se marca como liberado. Es de este proceso y de nadie más (su número no se
  // reutiliza), así que sustituirlo no puede pisar el de otro.
  process.on('exit', () => release(file, mine));
}

/** Marca como liberado un bloqueo propio (solo si sigue siendo el que este proceso escribió). */
function release(file, mine) {
  try {
    if (fs.readFileSync(file, 'utf8') !== mine) return;
    const tmp = `${file}.new.${process.pid}.x`;
    fs.writeFileSync(tmp, JSON.stringify({ pid: process.pid, released: true }), { mode: 0o600 });
    fs.renameSync(tmp, file);
  } catch { /* ya no está */ }
}

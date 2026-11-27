// Saber si hay un nodo vivo en un directorio, y pedirle que pare. Una sola respuesta a «¿hay nodo aquí?» para el
// arranque del nodo y para la CLI (`start --detach`, `stop`, `restart`).
//
// Por qué no basta un número de proceso en un fichero: el fichero sobrevive al proceso (apagón, `kill -9`), y el
// sistema reutiliza los números. Parar «el proceso que diga el fichero» puede parar otro programa. Por eso:
//
//   · El nodo abre un canal de control que solo existe mientras él vive: un puerto en 127.0.0.1 elegido por el
//     sistema, con una contraseña al azar. Puerto y contraseña quedan en el fichero `lock` del directorio (0600).
//   · `stop` no mata a nadie: le PIDE al nodo que pare, por ese canal. Si nadie contesta con esa contraseña, es que
//     el nodo no está, diga lo que diga el fichero.
//   · El número de proceso solo se usa para NEGARSE a arrancar un segundo nodo (dos nodos con la misma clave
//     podrían firmar dos bloques distintos): ante la duda no se arranca, que es lo seguro. Nunca para matar.
import crypto from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';

const lockPath = (dir) => path.join(dir, 'lock');

/** Lo que dice el fichero `lock`: { pid, port, token }, { pid } si es de una versión anterior (solo un número), o null. */
export function readLock(dir) {
  let text;
  try { text = fs.readFileSync(lockPath(dir), 'utf8'); } catch { return null; }
  if (/^\d+$/.test(text.trim())) { const pid = Number(text); return Number.isSafeInteger(pid) && pid > 0 ? { pid, legacy: true } : null; }
  try {
    const l = JSON.parse(text);
    const ok = Number.isSafeInteger(l?.pid) && l.pid > 0 && Number.isSafeInteger(l.port) && l.port > 0 && l.port < 65536 && typeof l.token === 'string' && /^[0-9a-f]{64}$/.test(l.token);
    return ok ? { pid: l.pid, port: l.port, token: l.token } : null;
  } catch { return null; }
}

const processExists = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };

/** Envía una orden ('ping' | 'stop') al canal de control. Devuelve true si el nodo la reconoce. */
function ask(lock, command, timeoutMs = 3000) {
  return new Promise((resolve) => {
    let answer = '';
    const socket = net.connect({ host: '127.0.0.1', port: lock.port });
    const done = (ok) => { socket.destroy(); resolve(ok); };
    socket.setTimeout(timeoutMs, () => done(false));
    socket.on('error', () => done(false));
    socket.on('connect', () => socket.write(`${lock.token} ${command}\n`));
    socket.on('data', (chunk) => { answer += chunk; if (answer.length > 16) done(false); else if (answer.includes('\n')) done(answer === 'ok\n'); });
    socket.on('close', () => resolve(false));
  });
}

/**
 * ¿Hay un nodo en este directorio?
 *   { state: 'none' }                 no: no hay fichero, o es un resto de un proceso que ya no existe
 *   { state: 'running', pid }         sí, y contesta por su canal de control
 *   { state: 'unknown', pid }         existe un proceso con ese número pero no contesta como nodo: puede ser un nodo
 *                                     ocupado o de una versión anterior, o un programa ajeno que heredó el número
 */
export async function nodeState(dir) {
  const lock = readLock(dir);
  if (!lock) return { state: 'none' };
  if (!lock.legacy && await ask(lock, 'ping')) return { state: 'running', pid: lock.pid };
  return processExists(lock.pid) ? { state: 'unknown', pid: lock.pid } : { state: 'none' };
}

/** Pide al nodo de este directorio que pare. Devuelve el estado de antes: solo 'running' significa que se le ha pedido. */
export async function requestStop(dir) {
  const before = await nodeState(dir);
  if (before.state === 'running') await ask(readLock(dir), 'stop');
  return before;
}

/**
 * Lo llama el nodo al arrancar: se asegura de ser el único en el directorio, abre su canal de control y deja el
 * fichero `lock`. `onStop` se llama cuando alguien con la contraseña pide parar. Lanza si ya hay (o puede haber) otro.
 */
export async function holdDirectory(dir, { onStop }) {
  const token = crypto.randomBytes(32).toString('hex');
  const expected = Buffer.from(token);
  const server = net.createServer((socket) => {
    let line = '';
    socket.setTimeout(3000, () => socket.destroy());
    socket.on('error', () => {});
    socket.on('data', (chunk) => {
      line += chunk;
      if (line.length > 80) return socket.destroy();
      if (!line.includes('\n')) return;
      const [given, command] = line.trimEnd().split(' ');
      const got = Buffer.from(String(given));
      if (got.length !== expected.length || !crypto.timingSafeEqual(got, expected) || (command !== 'ping' && command !== 'stop')) return socket.destroy();
      socket.end('ok\n', () => { if (command === 'stop') onStop(); });
    });
  });
  await new Promise((ok, no) => { server.once('error', no); server.listen(0, '127.0.0.1', ok); });
  server.unref(); // el canal no mantiene vivo al proceso
  const file = lockPath(dir);
  const mine = JSON.stringify({ pid: process.pid, port: server.address().port, token });
  for (let attempt = 0; ; attempt++) {
    try { fs.writeFileSync(file, mine, { mode: 0o600, flag: 'wx' }); break; } catch (e) { if (e.code !== 'EEXIST' || attempt > 2) { server.close(); throw e; } }
    const other = await nodeState(dir);
    if (other.state !== 'none' && other.pid !== process.pid) {
      server.close();
      throw new Error(other.state === 'running'
        ? `ya hay un nodo en marcha con este directorio (proceso ${other.pid}).`
        : `el proceso ${other.pid} podría ser un nodo en marcha con este directorio, y no responde como tal. Si no lo es, borra ${file}.`);
    }
    try { fs.unlinkSync(file); } catch { /* otro arranque se adelantó: se reintenta */ }
  }
  process.on('exit', () => { try { if (fs.readFileSync(file, 'utf8') === mine) fs.unlinkSync(file); } catch { /* ya no está */ } });
}

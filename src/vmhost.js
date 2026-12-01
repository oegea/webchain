// Dónde se ejecuta la lógica de las apps: SIEMPRE en un hilo aparte, el mismo entorno al proponer un bloque, al
// votar la propuesta de otro y al aplicar un bloque ya decidido. Así una operación da el mismo resultado en los tres
// casos (ver vmworker.js), y además el hilo se puede parar desde fuera.
//
// Límite de tiempo real. El contador de cómputo cuenta instrucciones, y una instrucción puede hacer dentro del motor
// un trabajo proporcional a todo lo que quepa en memoria: ni el cómputo ni un reloj mirado «entre instrucciones»
// acotan el tiempo. Lo único que corta siempre es matar el hilo. Ese límite NO es una regla de la red: se aplica
// al proponer y al votar (budgetMs > 0); un bloque ya decidido se aplica sin reloj (budgetMs = 0), para que todos
// los nodos calculen lo mismo.
//
// La espera es síncrona (el núcleo lo es): este hilo queda dormido sobre una posición de memoria compartida, y se
// despierta cuando el otro termina o cuando necesita leer un dato del estado, que se le sirve desde aquí.
import { Worker } from 'node:worker_threads';

const S = { BOOT: 0, RUN: 1, ASK: 2, ANSWER: 3, DONE: 4, IDLE: 5 };
const DATA_BYTES = 8 * 1024 * 1024;
let worker = null, ctl = null, data = null;

function start() {
  const c = new SharedArrayBuffer(8), d = new SharedArrayBuffer(DATA_BYTES);
  ctl = new Int32Array(c);
  data = Buffer.from(d);
  worker = new Worker(new URL('./vmworker.js', import.meta.url), { workerData: { ctl: c, data: d }, resourceLimits: { stackSizeMb: 256 } });
  worker.unref();
  worker.on('error', () => {}); // si muere, la espera vence y se crea otro
}
function kill() {
  const w = worker;
  worker = null;
  if (w) w.terminate().catch(() => {});
}
const slowResult = () => ({ ok: false, error: 'too_slow', slow: true, gas: 0, writes: new Map(), events: [] });

/**
 * Ejecuta la lógica de una app. Devuelve su resultado, o { slow: true } si no acabó en budgetMs (0 = sin límite), o
 * lanza un error con hostFailure si el motor falló (eso no es un resultado: ver vm.js).
 */
export function runApp(job, read, budgetMs = 0) {
  if (!worker) start();
  // El arranque del hilo (cargar el motor) no cuenta en el tiempo de la operación.
  for (let waited = 0; Atomics.load(ctl, 0) === S.BOOT; waited += 1) {
    // El hilo no arranca (al proceso no le quedan descriptores, o memoria). Eso NO es «la operación es lenta»: es un
    // fallo del motor, y se dice así. Antes se devolvía «demasiado lenta», y el nodo dejaba de votar ese bloque y
    // apartaba la app por algo que no tenía que ver con ella (ronda 36).
    if (waited > 300) { kill(); throw Object.assign(new Error('el hilo del motor no arranca'), { hostFailure: true }); }
    Atomics.wait(ctl, 0, S.BOOT, 100);
  }
  Atomics.store(ctl, 0, S.RUN);
  worker.postMessage(job);
  const deadline = budgetMs > 0 ? performance.now() + budgetMs : Infinity;
  for (;;) {
    const state = Atomics.load(ctl, 0);
    if (state === S.DONE) {
      const out = JSON.parse(data.toString('utf8', 0, Atomics.load(ctl, 1)));
      Atomics.store(ctl, 0, S.IDLE);
      if (out.crashed) { kill(); throw Object.assign(new Error('el motor falló al ejecutar una operación: ' + out.crashed), { hostFailure: true }); }
      return { ...out, writes: new Map(out.writes) };
    }
    if (state === S.ASK) {
      const v = read(data.toString('utf8', 0, Atomics.load(ctl, 1)));
      if (v == null) Atomics.store(ctl, 1, -1); else Atomics.store(ctl, 1, data.write(v, 0, 'utf8'));
      Atomics.store(ctl, 0, S.ANSWER);
      Atomics.notify(ctl, 0);
      continue;
    }
    const left = deadline - performance.now();
    if (left <= 0) { kill(); return slowResult(); }
    Atomics.wait(ctl, 0, state, Number.isFinite(left) ? left : 60_000); // RUN o ANSWER: el otro hilo está trabajando
    if (deadline === Infinity && !worker) throw Object.assign(new Error('el hilo del motor se ha parado'), { hostFailure: true });
  }
}

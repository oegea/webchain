// Ejecutar la lógica de una app con un límite de TIEMPO REAL que se cumple de verdad.
//
// El contador de cómputo del sandbox cuenta instrucciones, y una instrucción puede hacer dentro del motor un
// trabajo proporcional a todo lo que quepa en memoria (repetir un texto, copiar una lista, comparar dos textos):
// ni el cómputo ni un reloj mirado «entre instrucciones» acotan el tiempo. Lo único que corta siempre es poder
// parar el motor desde fuera. Por eso, cuando hay límite de tiempo, la lógica corre en otro hilo: este espera el
// resultado y, si no llega a tiempo, mata el hilo.
//
// La espera es síncrona (el núcleo lo es): este hilo queda dormido sobre una posición de memoria compartida, y se
// despierta cuando el otro termina o cuando necesita leer un dato del estado, que se le sirve desde aquí.
//
// Esto NO es una regla de la red. Se usa al proponer un bloque y al votar la propuesta de otro; un bloque ya
// decidido se aplica sin reloj, en este mismo hilo, para que todos los nodos calculen lo mismo.
import { Worker } from 'node:worker_threads';

const S = { BOOT: 0, RUN: 1, ASK: 2, ANSWER: 3, DONE: 4, IDLE: 5 };
const DATA_BYTES = 8 * 1024 * 1024;
let worker = null, ctl = null, data = null;

function start() {
  const c = new SharedArrayBuffer(8), d = new SharedArrayBuffer(DATA_BYTES);
  ctl = new Int32Array(c);
  data = Buffer.from(d);
  worker = new Worker(new URL('./vmworker.js', import.meta.url), { workerData: { ctl: c, data: d } });
  worker.unref();
  worker.on('error', () => {}); // si muere, la espera vence y se crea otro
}
function kill() {
  const w = worker;
  worker = null;
  if (w) w.terminate().catch(() => {});
}
const slowResult = () => ({ ok: false, error: 'too_slow', slow: true, gas: 0, writes: new Map(), events: [] });

/** Como runLogic({ ...job, read }), pero cortado a los budgetMs de tiempo real: entonces devuelve { slow: true }. */
export function runTimed(job, read, budgetMs) {
  if (!worker) start();
  // El arranque del hilo (cargar el motor) no cuenta en el tiempo de la operación.
  for (let waited = 0; Atomics.load(ctl, 0) === S.BOOT; waited += 1) {
    if (waited > 300) { kill(); return slowResult(); }
    Atomics.wait(ctl, 0, S.BOOT, 100);
  }
  Atomics.store(ctl, 0, S.RUN);
  worker.postMessage(job);
  const deadline = performance.now() + budgetMs;
  for (;;) {
    const state = Atomics.load(ctl, 0);
    if (state === S.DONE) {
      const out = JSON.parse(data.toString('utf8', 0, Atomics.load(ctl, 1)));
      Atomics.store(ctl, 0, S.IDLE);
      if (out.crashed) { kill(); return slowResult(); }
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
    Atomics.wait(ctl, 0, state, left); // RUN o ANSWER: el otro hilo está trabajando
  }
}

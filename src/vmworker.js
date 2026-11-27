// Hilo en el que se ejecuta SIEMPRE la lógica de las apps (ver vmhost.js): al proponer, al votar y al aplicar.
// Un solo entorno, para que una operación dé el mismo resultado se ejecute cuando se ejecute:
//  · pila del hilo muy grande, para que el límite que salte sea siempre el del motor (que es exacto) y nunca el de
//    la máquina (que depende del proceso);
//  · un motor recién creado para cada operación: lo que hizo una no puede alterar la siguiente, y su memoria se mide.
// Cada lectura del estado se la pide al hilo principal, que está esperando: aquí no hay ningún dato de la red.
import { parentPort, workerData } from 'node:worker_threads';
import { newQuickJSWASMModule } from 'quickjs-emscripten';
import { runLogic } from './vm.js';
import { K } from './params.js';

const ctl = new Int32Array(workerData.ctl); // [0] estado · [1] longitud del dato (-1: no existe)
const data = Buffer.from(workerData.data);
const S = { BOOT: 0, RUN: 1, ASK: 2, ANSWER: 3, DONE: 4, IDLE: 5 };
const put = (text) => { const n = Buffer.byteLength(text); if (n > data.length) throw new Error('value_too_big'); data.write(text, 0, 'utf8'); Atomics.store(ctl, 1, n); };

const read = (key) => {
  put(key);
  Atomics.store(ctl, 0, S.ASK);
  Atomics.notify(ctl, 0);
  Atomics.wait(ctl, 0, S.ASK);
  const n = Atomics.load(ctl, 1);
  const v = n < 0 ? undefined : data.toString('utf8', 0, n);
  Atomics.store(ctl, 0, S.RUN);
  return v;
};

parentPort.on('message', async (job) => {
  let out;
  try {
    const engine = await newQuickJSWASMModule();
    const r = runLogic({ ...job, read, engine });
    const mem = engine.module?.HEAPU8?.byteLength ?? 0;
    // Regla de la red desde la versión 3 (hard): demasiada memoria es un fallo de la operación, igual para todos,
    // porque el motor nace siempre igual y crece igual. Antes de la 3 solo se avisa (heavy) y cada nodo decide.
    if (mem > K.APP_MEM_BYTES && job.hard) out = { ok: false, error: 'out_of_memory', gas: r.gas, writes: [], events: [] };
    else out = { ...r, writes: [...r.writes], ...(mem > K.APP_MEM_BYTES ? { heavy: true } : {}) };
  } catch (e) {
    out = { crashed: String(e?.message ?? e) };
  }
  try { put(JSON.stringify(out)); } catch { put(JSON.stringify({ crashed: 'resultado demasiado grande' })); }
  Atomics.store(ctl, 0, S.DONE);
  Atomics.notify(ctl, 0);
});

Atomics.store(ctl, 0, S.IDLE);
Atomics.notify(ctl, 0);

// Hilo en el que se ejecuta la lógica de una app cuando hay un límite de tiempo real (ver vmhost.js).
// Recibe un trabajo por mensaje, lo ejecuta de una vez y deja el resultado en la memoria compartida. Cada lectura
// del estado se la pide al hilo principal, que está esperando: aquí no hay ningún dato de la red.
import { parentPort, workerData } from 'node:worker_threads';
import { runLogic } from './vm.js';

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

parentPort.on('message', (job) => {
  let out;
  try {
    const r = runLogic({ ...job, read });
    out = { ...r, writes: [...r.writes] };
  } catch (e) {
    out = { ok: false, error: 'vm_error', gas: 0, writes: [], events: [], crashed: String(e?.message ?? e) };
  }
  try { put(JSON.stringify(out)); } catch { put(JSON.stringify({ ok: false, error: 'value_too_big', gas: out.gas ?? 0, writes: [], events: [] })); }
  Atomics.store(ctl, 0, S.DONE);
  Atomics.notify(ctl, 0);
});

Atomics.store(ctl, 0, S.IDLE);
Atomics.notify(ctl, 0);

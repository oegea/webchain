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

// El motor pide la hora y la zona horaria a quien lo aloja. En este hilo, que solo existe para ejecutar apps, la
// respuesta no depende de la máquina: «ahora» es la hora del bloque de la operación en curso y la zona es siempre
// UTC. Sin esto, una app que leyese la hora local daba un resultado distinto en cada nodo (y, usado adrede, un
// bloque que nadie podía volver a cargar).
let blockTime = 0;
{
  const Real = Date;
  class FixedDate extends Real {
    constructor(...a) { if (a.length === 0) super(blockTime); else if (a.length > 1) super(Real.UTC(...a)); else super(a[0]); }
    static now() { return blockTime; }
    getTimezoneOffset() { return 0; }
    toString() { return this.toUTCString(); }
    toDateString() { return this.toUTCString().slice(0, 16); }
    toTimeString() { return this.toISOString().slice(11, 19) + ' GMT+0000 (UTC)'; }
    toLocaleString() { return this.toISOString(); }
    toLocaleDateString() { return this.toISOString().slice(0, 10); }
    toLocaleTimeString() { return this.toISOString().slice(11, 19); }
  }
  for (const part of ['FullYear', 'Month', 'Date', 'Day', 'Hours', 'Minutes', 'Seconds', 'Milliseconds']) {
    FixedDate.prototype['get' + part] = function get() { return this['getUTC' + part](); };
    if (part !== 'Day') FixedDate.prototype['set' + part] = function set(...a) { return this['setUTC' + part](...a); };
  }
  globalThis.Date = FixedDate;
  try { globalThis.performance.now = () => 0; } catch { /* sin reloj fino que fijar */ }
}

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
    blockTime = Number.isSafeInteger(job.ctx?.time) ? job.ctx.time : 0;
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

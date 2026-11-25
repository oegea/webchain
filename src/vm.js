// Ejecutor de lógica: un intérprete de JavaScript compilado a WebAssembly (QuickJS).
// El código no tiene acceso a nada salvo lo que se le pasa: sin ficheros, sin red, sin reloj real, sin azar real.
// Mismas entradas → mismo resultado y mismo coste en todos los validadores.
import { getQuickJS } from 'quickjs-emscripten';
import { K } from './params.js';

const QuickJS = await getQuickJS();

const PRELUDE = `
const ctx = Object.freeze(JSON.parse(__ctx));
const db = Object.freeze({
  get(key, store) { const v = __get(store ?? ctx.store, String(key)); return v === undefined ? undefined : JSON.parse(v); },
  set(key, value, store) { __set(store ?? ctx.store, String(key), JSON.stringify(value)); },
  del(key, store) { __set(store ?? ctx.store, String(key)); },
});
// Rechaza la operación. "code" es un identificador estable; "detail", datos para explicarlo.
function fail(code, detail) { throw new Error(detail === undefined ? String(code) : String(code) + ' ' + JSON.stringify(detail)); }
// Deja constancia pública de algo que ha pasado (queda en el recibo de la operación).
function emit(type, data) { __emit(JSON.stringify({ type: String(type), ...data })); }
{
  // Reloj y azar deterministas: la hora es la del bloque y el azar sale de una semilla del bloque.
  let s = (parseInt(ctx.seed.slice(0, 8), 16) | 0) || 1;
  Math.random = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
  const RealDate = Date;
  globalThis.Date = class Date extends RealDate {
    constructor(...a) { if (a.length) super(...a); else super(ctx.time); }
    static now() { return ctx.time; }
  };
}
function __run(fn) {
  const r = fn(JSON.parse(__args));
  if (r && typeof r.then === 'function') fail('async_logic');
  return JSON.stringify(r ?? null);
}
`;

/** Operaciones públicas de una lógica: sus "export function nombre(...)". */
export function exportsOf(code) {
  return new Set([...code.matchAll(/^export\s+function\s+([A-Za-z_$][\w$]*)/gm)].map((m) => m[1]));
}

// "codigo {json}" → { error, detail }. Un texto libre (una app que lanza su propio mensaje) se deja tal cual.
function parseError(message) {
  const m = /^([a-z][a-z0-9_]*)(?: (\{.*\}))?$/s.exec(message);
  if (!m) return { error: message.slice(0, 300) };
  try { return m[2] ? { error: m[1], detail: JSON.parse(m[2]) } : { error: m[1] }; } catch { return { error: m[1] }; }
}

/**
 * Ejecuta una operación de la lógica de un servicio.
 * read(clave) lee el estado; las escrituras y los eventos se devuelven sin aplicar.
 */
export function runLogic({ code, method, args, ctx, stores, read, gasLimit, system = false }) {
  const writes = new Map();
  const events = [];
  const done = (ok, extra, gas) => ({ ok, ...extra, gas: Math.min(gas, gasLimit), writes: ok ? writes : new Map(), events: ok ? events : [] });
  const exported = exportsOf(code);
  if (!exported.has(method) || (method.startsWith('_') && !system)) return done(false, { error: 'no_method', detail: { method } }, 0);

  let gas = 0;
  const spend = (n) => { gas += n; if (gas > gasLimit) throw new Error('out_of_gas'); };
  const rt = QuickJS.newRuntime();
  rt.setMemoryLimit(K.VM_MEMORY);
  rt.setMaxStackSize(K.VM_STACK);
  rt.setInterruptHandler(() => { gas += K.GAS_TICK; return gas > gasLimit; }); // corte no capturable
  const vm = rt.newContext();
  try {
    const keyOf = (s, k) => {
      const store = vm.getString(s);
      const key = vm.getString(k);
      if (!stores.includes(store)) throw new Error('foreign_store');
      if (key.length === 0 || key.length > K.MAX_KEY) throw new Error('bad_key');
      return `${store}/${key}`;
    };
    const define = (name, fn) => vm.newFunction(name, fn).consume((f) => vm.setProp(vm.global, name, f));
    define('__get', (s, k) => {
      spend(K.GAS_CALL);
      const full = keyOf(s, k);
      const v = writes.has(full) ? writes.get(full) : read(full);
      return v == null ? vm.undefined : vm.newString(v);
    });
    define('__set', (s, k, v) => {
      const full = keyOf(s, k);
      if (v === undefined || vm.typeof(v) === 'undefined') { spend(K.GAS_CALL); writes.set(full, null); return vm.undefined; }
      const value = vm.getString(v);
      if (value.length > K.MAX_VALUE) throw new Error('value_too_big');
      spend(K.GAS_CALL + full.length + value.length); // escribir se paga por tamaño
      writes.set(full, value);
      return vm.undefined;
    });
    define('__emit', (e) => {
      const text = vm.getString(e);
      if (events.length >= K.MAX_EVENTS || text.length > K.MAX_EVENT) throw new Error('too_many_events');
      spend(K.GAS_CALL + text.length);
      events.push(JSON.parse(text));
      return vm.undefined;
    });
    vm.newString(JSON.stringify(ctx)).consume((h) => vm.setProp(vm.global, '__ctx', h));
    vm.newString(JSON.stringify(args ?? {})).consume((h) => vm.setProp(vm.global, '__args', h));

    const evalOrThrow = (src, file) => {
      const r = vm.evalCode(src, file);
      if (r.error) {
        const e = vm.dump(r.error);
        r.error.dispose();
        throw new Error(gas > gasLimit ? 'out_of_gas' : String(e?.message ?? e));
      }
      const v = vm.dump(r.value);
      r.value.dispose();
      return v;
    };
    evalOrThrow(PRELUDE, 'prelude.js');
    evalOrThrow(code.replace(/^export\s+(?=function\s)/gm, ''), 'logic.js');
    const out = evalOrThrow(`__run(${method})`, 'call.js');
    if (gas > gasLimit) throw new Error('out_of_gas');
    if (typeof out !== 'string' || out.length > K.MAX_RESULT) throw new Error('bad_result');
    return done(true, { result: JSON.parse(out) }, gas);
  } catch (e) {
    return done(false, parseError(String(e.message)), gas);
  } finally {
    try { vm.dispose(); rt.dispose(); } catch { /* el runtime se descarta igualmente */ }
  }
}

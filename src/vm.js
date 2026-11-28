// Ejecutor de lógica: un intérprete de JavaScript compilado a WebAssembly (QuickJS).
// El código no tiene acceso a nada salvo lo que se le pasa: sin ficheros, sin red, sin reloj real, sin azar real.
// Mismas entradas → mismo resultado y mismo coste en todos los validadores.
import { getQuickJS } from 'quickjs-emscripten';
import { K } from './params.js';
import { tooDeep, jsonBytes } from './crypto.js';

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
// Envía tokens del saldo del servicio a una wallet o a otro servicio.
function pay(to, amount) { __pay(String(to), amount); }
// Saldo de cualquier cuenta (por defecto, el de este servicio).
function balanceOf(account) { return __bal(String(account ?? ctx.service)); }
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

// Versión 3, apps: las funciones de búsqueda en texto cobran por el trabajo que van a hacer.
const HARDEN = `(() => {
  const charge = __charge;
  for (const name of ['indexOf', 'lastIndexOf', 'includes', 'split', 'replace', 'replaceAll', 'search', 'match', 'matchAll', 'startsWith', 'endsWith', 'localeCompare', 'normalize']) {
    const f = String.prototype[name];
    if (typeof f !== 'function') continue;
    Object.defineProperty(String.prototype, name, { writable: false, configurable: false, value: function (a, b) {
      const s = String(this); // el texto sobre el que de verdad se va a buscar (lo que no es texto se convierte aquí, una vez)
      charge(s.length, typeof a === 'string' ? a.length : 1);
      return arguments.length > 1 ? f.call(s, a, b) : f.call(s, a);
    } });
  }
})();`;

// "codigo {json}" → { error, detail }. Un texto libre (una app que lanza su propio mensaje) se deja tal cual.
function parseError(message) {
  const m = /^([a-z][a-z0-9_]*)(?: (\{.*\}))?$/s.exec(message);
  if (!m || m[1].length > 64) return { error: message.slice(0, 300) }; // un «código» es corto; lo demás es texto libre, recortado
  if (m[2] && m[2].length > K.MAX_RESULT) return { error: m[1] }; // un detalle desmedido no llega al recibo
  try { return m[2] ? { error: m[1], detail: JSON.parse(m[2]) } : { error: m[1] }; } catch { return { error: m[1] }; }
}

/**
 * Ejecuta una operación de la lógica de un servicio.
 * read(clave) lee el estado; las escrituras y los eventos se devuelven sin aplicar.
 */
export function runLogic({ code, method, args, ctx, stores, read, list, gasLimit, system = false, hard = false, v5 = false, engine = QuickJS }) {
  const writes = new Map();
  const events = [];
  // ÚNICA salida del sandbox. Todo lo que una operación deja en su recibo (resultado, o código y detalle del error)
  // lo escribe el código de la app, y acaba en el acta del bloque que todos los nodos guardan y se envían. Aquí se
  // le pone medida de tamaño Y de forma, en éxito y en fallo: un detalle de error con miles de niveles anidados
  // pasaba la validación y tumbaba a todos los nodos al guardar el bloque.
  const done = (ok, extra, gas) => {
    if (tooDeep([extra.result, extra.detail], K.MAX_DEPTH + 1)) { ok = false; extra = { error: 'value_too_big' }; }
    if (extra.error !== undefined) extra = { ...extra, error: String(extra.error).slice(0, 300) }; // TODO lo que sale lleva medida: también el código
    // Versión 5: lo que sale se PAGA, además de medirse. Todo lo demás que la lógica deja en el libro ya consumía
    // cómputo por su tamaño (lo que escribe, los avisos que emite); el resultado y el error no, y una operación de
    // 300 bytes dejaba 48 KB en el acta por la comisión mínima. Se cobra aquí, en la única salida, en éxito y en
    // fallo, una unidad de cómputo por BYTE de lo que va al recibo tal como se guarda (JSON en UTF-8). Si no queda
    // cómputo para pagarlo, la operación falla como cualquier otra que lo agota: con un error fijo, sin detalle, que
    // no puede llevar a su vez texto de la app.
    if (v5) {
      // El texto del error se mide como queda escrito en el recibo (su JSON, sin las comillas), igual que el resultado
      // y el detalle: un carácter de control ocupa seis bytes escrito, y contado en crudo pagaba uno (ronda 21).
      gas += ok ? jsonBytes(extra.result ?? null) : (jsonBytes(String(extra.error ?? '')) - 2) + (extra.detail === undefined ? 0 : jsonBytes(extra.detail));
      if (gas > gasLimit) { ok = false; extra = { error: 'out_of_gas' }; }
    }
    return { ok, ...extra, gas: Math.min(gas, gasLimit), writes: ok ? writes : new Map(), events: ok ? events : [] };
  };
  const exported = exportsOf(code);
  if (!exported.has(method) || (method.startsWith('_') && !system)) return done(false, { error: 'no_method', detail: { method } }, 0);

  let gas = 0;
  const spend = (n) => { gas += n; if (gas > gasLimit) throw fromLogic('out_of_gas'); };
  // Un error que no viene de la lógica ejecutada sino del propio motor o de la máquina (pila del proceso agotada,
  // fallo interno) NO es el resultado de la operación: depende de la máquina, y convertirlo en recibo haría que
  // unos nodos anotasen una cosa y otros otra. Se lanza tal cual (hostFailure) y quien llama decide.
  const fromLogic = (message) => Object.assign(new Error(message), { fromLogic: true });
  let rt, vm;
  try { rt = engine.newRuntime(); } catch (e) { throw Object.assign(e, { hostFailure: true }); }
  rt.setMemoryLimit(hard ? K.VM_MEMORY_APP : K.VM_MEMORY);
  rt.setMaxStackSize(K.VM_STACK);
  rt.setInterruptHandler(() => { gas += K.GAS_TICK; return gas > gasLimit; }); // corte no capturable (el de tiempo real está en vmhost.js)
  try {
    vm = rt.newContext();
    // Una app escribe solo en sus almacenes. Leer, puede leer además el almacén del root, que es el estado público
    // de la red (quién tiene stake, los ajustes, los nombres): así una app puede, por ejemplo, dejar votar según el stake.
    const keyOf = (s, k, write = true) => {
      const store = vm.getString(s);
      const key = vm.getString(k);
      if (!stores.includes(store) && (write || store !== K.ROOT)) throw new Error('foreign_store');
      if (key.length === 0 || key.length > K.MAX_KEY) throw new Error('bad_key');
      return `${store}/${key}`;
    };
    const define = (name, fn) => vm.newFunction(name, fn).consume((f) => vm.setProp(vm.global, name, f));
    define('__get', (s, k) => {
      spend(K.GAS_CALL);
      const full = keyOf(s, k, false);
      const v = writes.has(full) ? writes.get(full) : read(full);
      return v == null ? vm.undefined : vm.newString(v);
    });
    define('__set', (s, k, v) => {
      const full = keyOf(s, k);
      // Borrar también deja la clave en el acta del bloque (en las escrituras y en la lista de claves tocadas), exista
      // o no el dato. Costaba 5 unidades fuese cual fuese la clave: 900 borrados de claves largas en una operación
      // dejaban 1,4 MB en el libro por 0,006 tokens. Desde la versión 5 paga la clave, como al escribir.
      if (v === undefined || vm.typeof(v) === 'undefined') { spend(K.GAS_CALL + (v5 ? full.length : 0)); writes.set(full, null); return vm.undefined; }
      const value = vm.getString(v);
      if (value.length > K.MAX_VALUE) throw new Error('value_too_big');
      spend(K.GAS_CALL + full.length + value.length); // escribir se paga por tamaño
      writes.set(full, value);
      return vm.undefined;
    });
    // Solo para el root: los registros de stake de un nodo, o los totales de todos los nodos. No es una búsqueda
    // libre: son las dos únicas familias de registros que las reglas necesitan recorrer, y las dos tienen un máximo
    // (stakers por nodo, nodos). Se paga por cada byte leído.
    if (ctx.service === 'root' && list) {
      define('__list', (p) => {
        const prefix = vm.getString(p);
        if (!/^(val:|stk:w[0-9a-f]{64}:)$/.test(prefix)) throw new Error('bad_key');
        const full = 'root/' + prefix;
        const keys = new Set(list(full));
        for (const [k, v] of writes) if (k.startsWith(full)) { if (v === null) keys.delete(k); else keys.add(k); }
        const out = [];
        spend(K.GAS_CALL);
        for (const k of [...keys].sort()) {
          const v = writes.has(k) ? writes.get(k) : read(k);
          if (v == null) continue;
          spend(K.GAS_CALL + k.length + v.length);
          out.push([k.slice(5), JSON.parse(v)]);
        }
        return vm.newString(JSON.stringify(out));
      });
    }
    define('__emit', (e) => {
      const text = vm.getString(e);
      // El mantenimiento del núcleo procesa muchas entradas por bloque y necesita más margen que una operación.
      if (events.length >= (system ? K.MAX_EVENTS * 16 : K.MAX_EVENTS) || text.length > K.MAX_EVENT) throw new Error('too_many_events');
      spend(K.GAS_CALL + text.length);
      const event = JSON.parse(text);
      // Los movimientos de tokens solo los anota el root o el propio núcleo: una app no puede inventárselos.
      if (event.type === 'move' && ctx.service !== 'root') throw new Error('reserved_event');
      events.push(event);
      return vm.undefined;
    });
    // Saldos: viven en el almacén del root, y una app solo llega a ellos a través de estas dos funciones.
    const balKey = (a) => `root/bal:${a}`;
    const balOf = (a) => { const k = balKey(a); const v = writes.has(k) ? writes.get(k) : read(k); return v == null ? 0 : JSON.parse(v); };
    define('__bal', (a) => {
      spend(K.GAS_CALL);
      const account = vm.getString(a);
      if (!/^(w[0-9a-f]{64}|s[0-9a-f]{24})$/.test(account)) throw new Error('bad_recipient');
      return vm.newNumber(balOf(account));
    });
    if (ctx.service !== 'root') {
      define('__pay', (toH, amountH) => {
        const to = vm.getString(toH);
        const amount = vm.getNumber(amountH);
        if (!Number.isSafeInteger(amount) || amount <= 0) throw new Error('bad_amount');
        if (!/^(w[0-9a-f]{64}|s[0-9a-f]{24})$/.test(to)) throw new Error('bad_recipient');
        spend(K.GAS_PAY);
        const have = balOf(ctx.service);
        if (have < amount) throw new Error('insufficient_funds ' + JSON.stringify({ missing: amount - have }));
        writes.set(balKey(ctx.service), JSON.stringify(have - amount));
        writes.set(balKey(to), JSON.stringify(balOf(to) + amount));
        events.push({ type: 'move', from: ctx.service, to, amount, why: 'app' });
        return vm.undefined;
      });
    }
    vm.newString(JSON.stringify(ctx)).consume((h) => vm.setProp(vm.global, '__ctx', h));
    vm.newString(JSON.stringify(args ?? {})).consume((h) => vm.setProp(vm.global, '__args', h));

    const evalOrThrow = (src, file) => {
      const r = vm.evalCode(src, file);
      if (r.error) {
        const e = vm.dump(r.error);
        r.error.dispose();
        throw fromLogic(gas > gasLimit ? 'out_of_gas' : String(e?.message ?? e));
      }
      const v = vm.dump(r.value);
      r.value.dispose();
      return v;
    };
    if (hard) {
      // Las búsquedas en texto las hace el motor de una vez, sin pasar por el contador, y su coste crece con el
      // producto de los dos tamaños. Se cobran antes de hacerlas.
      define('__charge', (a, b) => { spend(Math.ceil((Math.max(1, vm.getNumber(a)) * Math.max(1, vm.getNumber(b))) / K.NATIVE_UNIT)); return vm.undefined; });
      evalOrThrow(HARDEN, 'harden.js');
    }
    evalOrThrow(PRELUDE, 'prelude.js');
    evalOrThrow(code.replace(/^export\s+(?=function\s)/gm, ''), 'logic.js');
    const out = evalOrThrow(`__run(${method})`, 'call.js');
    if (gas > gasLimit) throw fromLogic('out_of_gas');
    if (typeof out !== 'string' || out.length > K.MAX_RESULT) throw fromLogic('bad_result');
    return done(true, { result: JSON.parse(out) }, gas);
  } catch (e) {
    if (!e?.fromLogic) throw Object.assign(e instanceof Error ? e : new Error(String(e)), { hostFailure: true });
    return done(false, parseError(String(e.message)), gas);
  } finally {
    try { vm?.dispose(); rt.dispose(); } catch { /* el runtime se descarta igualmente */ }
  }
}

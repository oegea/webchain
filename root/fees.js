// Cuánto hay que tener libre para firmar una operación, y cuánto costará más o menos. Sin tocar el navegador:
// funciona igual en Node (test/unit.js compara estas cuentas con las del núcleo, operación por operación).
//
// Para entrar en un bloque, quien firma tiene que poder pagar la comisión MÁXIMA de esa operación (base + todo el
// cómputo que podría gastar) y, desde la versión 5 del protocolo, lo que la operación ocupa en el libro: sus bytes,
// por KB y redondeando hacia arriba, al precio del ajuste `storagePerKb` (docs/adr/0050). Lo primero es un tope del
// que se devuelve lo no gastado; lo segundo es fijo y se cobra entero. La web no copia las tablas del núcleo: los
// máximos y el precio por KB los publica el nodo en `/_/api/status` (`fees`, que sale de `kernel.fees()`).
//
// `S` es el estado de la red tal como lo da el nodo. Un nodo con software anterior no publica `fees`: entonces vale
// lo que había (su `maxFee` para todo, y nada por tamaño; ese nodo no puede estar en una red que lo cobre).

const SIG = 'f'.repeat(128); // una firma ocupa siempre lo mismo
const FROM = 'w' + 'f'.repeat(64); // y una dirección
const utf8 = (text) => new TextEncoder().encode(text).length;

/**
 * Bytes que ocupará la operación en el libro: los de su JSON, con su firma (lo mismo que mide el núcleo, `txBytes`).
 * op: { service, method, args, value, from, nonce }. Si no se sabe aún quién firma o con qué número de orden, se
 * cuenta el más largo posible: la cifra puede pasarse en unos bytes, nunca quedarse corta.
 */
export function opBytes({ service, method, args, value, from, nonce }) {
  return utf8(JSON.stringify({ service, method, args: args ?? {}, from: from ?? FROM, nonce: nonce ?? Number.MAX_SAFE_INTEGER, ...(value ? { value } : {}), sig: SIG }));
}
/** Lo que se paga por ocupar esos bytes (0 mientras la red no esté en la versión 5). Misma fórmula que el zip de una app. */
export const sizeFee = (S, bytes) => Math.ceil(bytes / 1024) * (S.fees?.perKb ?? 0);
/** La comisión máxima (base + cómputo máximo) de una operación: la del servicio de la red depende de cuál sea. */
export function maxFeeOf(S, service, method) {
  const f = S.fees;
  if (!f) return S.maxFee;
  if (service !== 'root') return f.app;
  return typeof method === 'string' && Object.hasOwn(f.methods ?? {}, method) ? f.methods[method] : f.root;
}
/** Lo que hay que tener libre para firmar la operación, sin contar el pago adjunto ni el zip: comisión máxima + tamaño. */
export const holdFor = (S, op) => maxFeeOf(S, op.service, op.method) + sizeFee(S, opBytes(op));
/** Lo que cuesta, más o menos, una operación corriente (300 unidades de cómputo). Sin `op`, una de menos de 1 KB. */
// Cómputo que suele gastar cada operación de la red (medido con el núcleo, redondeado hacia arriba): la comisión
// «estimada» que se enseña sale de aquí. Es una orientación, no una regla: lo que se cobra lo dice el recibo.
const USUAL_GAS = { transfer: 700, handout_fund: 600, claim: 850, stake: 1500, unstake: 1600, restake: 1600, withdraw: 1000, stake_locked: 1500, unlock: 800,
  grant: 1200, grant_accept: 1200, name_rent: 1300, name_renew: 1300, name_point: 800, propose: 1800, vote: 1800, deploy: 900 };
// Sin operación concreta («una operación corriente cuesta unos…»), 300, como siempre.
const usualGas = (op) => (!op ? 300 : op.service === 'root' ? USUAL_GAS[op.method] ?? 1000 : 400);
/** Lo que previsiblemente costará la operación: base + cómputo habitual + lo que ocupa (+ zip). Nunca más que el máximo. */
export const feeHint = (S, op, zipBytes = 0) => {
  const est = S.params.baseFee + usualGas(op) * S.params.gasPrice + sizeFee(S, op ? opBytes(op) : 1) + Math.ceil(zipBytes / 1024) * S.params.storagePerKb;
  return op?.method ? Math.min(est, quote(S, op, zipBytes).total) : est;
};

// ── El desglose, para enseñarlo ─────────────────────────────────────────────
// La comisión de una operación tiene hasta cuatro partes (src/kernel.js, #execute):
//   base     fija, el ajuste `baseFee`;
//   cómputo  las unidades que gasta su lógica, al precio `gasPrice`. Antes de firmar solo se conoce el MÁXIMO (se
//            aparta entero y se devuelve lo no gastado); después, lo consumido, que viene en el recibo (`gas`);
//   tamaño   lo que ocupa la operación en el libro, por KB y redondeando hacia arriba (desde la versión 5). Entero;
//   zip      si lleva un .zip, lo que ocupa, con la misma cuenta. Entero.
const KB = (bytes) => Math.ceil(bytes / 1024);
const TX_FIELDS = ['service', 'method', 'args', 'from', 'nonce', 'value', 'sig'];

/** Bytes que ocupa en el libro una operación YA firmada, tal como la sirve el nodo (sin el zip ni lo que el nodo añade al servirla). */
export function txBytes(tx) {
  const o = {};
  for (const k of Object.keys(tx)) if (TX_FIELDS.includes(k)) o[k] = tx[k];
  return utf8(JSON.stringify(o));
}

/**
 * Antes de firmar: lo máximo que puede costar la operación, por partes. `zipBytes`: lo que ocupa el .zip que lleva.
 *   → { base, gasMax, gasUnits, gasPrice, bytes, kb, perKb, size, zipKb, zipPerKb, zip, fixed, total }
 * `fixed` (base + tamaño + zip) se cobra entero, salga bien o no; `gasMax` es un tope del que se devuelve lo no
 * gastado; `total` = fixed + gasMax es lo que hay que tener libre (más el pago adjunto, si lo hay). `gasUnits` es null
 * si el cómputo no tiene precio (no se puede deducir de lo que publica el nodo).
 */
export function quote(S, op, zipBytes = 0) {
  const p = S.params, max = maxFeeOf(S, op.service, op.method);
  const base = Math.min(p.baseFee, max), gasMax = max - base;
  const bytes = opBytes(op), perKb = S.fees?.perKb ?? 0, size = sizeFee(S, bytes);
  const zipKb = KB(zipBytes), zip = zipKb * p.storagePerKb;
  return { base, gasMax, gasUnits: p.gasPrice > 0 ? Math.round(gasMax / p.gasPrice) : null, gasPrice: p.gasPrice, bytes, kb: KB(bytes), perKb, size, zipKb, zipPerKb: p.storagePerKb, zip, fixed: base + size + zip, total: max + size + zip };
}

/**
 * Después: en qué se fue la comisión de una operación hecha. `tx` es la operación tal como la sirve el nodo y
 * `receipt` su recibo ({ fee, gas, burned, tip }). El recibo guarda el total y el cómputo, no las demás partes: se
 * calculan aquí con los ajustes de AHORA y solo se dan por buenas si suman exactamente la comisión del recibo.
 *   → { free: true, total: 0 }                                                  no pagó comisión
 *   → { exact: true, total, base, gas, gasPrice, gasCost, bytes, kb, perKb, size, zipKb, zipPerKb, zip, burned, tip }
 *   → { exact: false, total, gas, burned, tip }     los ajustes han cambiado desde entonces: no se puede desglosar
 * `size` es 0 (y no se enseña) en una operación anterior al cobro por tamaño; `zip`, 0 si no llevaba o si se cobró
 * aparte (publicar una app lo paga dentro de las reglas, como un movimiento).
 */
export function paid(S, tx, receipt) {
  const p = S.params, total = receipt.fee ?? 0, gas = receipt.gas ?? 0;
  const tail = { burned: receipt.burned ?? 0, tip: receipt.tip ?? 0 };
  if (!total) return { free: true, total: 0 };
  const base = p.baseFee, gasCost = gas * p.gasPrice;
  const bytes = txBytes(tx), kb = KB(bytes), perKb = S.fees?.perKb ?? 0, size = kb * perKb;
  // El tamaño del zip es el que la operación firma en sus argumentos (publicar: `size`; proponer reglas: `data.size`),
  // que es el que cobra el núcleo; `blobBytes`, lo que el nodo dice que llevaba adjunto, solo indica que lo llevaba.
  const zipBytes = !tx.blobBytes ? 0 : Number.isSafeInteger(tx.args?.size) ? tx.args.size : Number.isSafeInteger(tx.args?.data?.size) ? tx.args.data.size : tx.blobBytes;
  const zipKb = KB(zipBytes), zipFull = zipKb * p.storagePerKb;
  const rest = total - base - gasCost;
  for (const [s, z] of [[size, 0], [0, 0], [size, zipFull], [0, zipFull]]) {
    if (rest === s + z) return { exact: true, total, base, gas, gasPrice: p.gasPrice, gasCost, bytes, kb, perKb, size: s, zipKb, zipPerKb: p.storagePerKb, zip: z, ...tail };
  }
  return { exact: false, total, gas, ...tail };
}

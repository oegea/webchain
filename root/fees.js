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
export const feeHint = (S, op) => S.params.baseFee + 300 * S.params.gasPrice + sizeFee(S, op ? opBytes(op) : 1);

// Lo que la web ofrece proponer a quien tiene stake cuando hay software nuevo (docs/adr/0047): las reglas y la web que
// trae la última versión publicada, y el paso al protocolo que ya entiende el software de este nodo.
//
// La cartera publicadora solo PUBLICA: no propone ni aplica nada. Aquí se decide, mirando el estado de la red, si hay
// algo que proponer; y se comprueba, antes de proponerlo, que el paquete que sirve el nodo es exactamente el que esa
// cartera anotó. Proponer y votar siguen siendo lo de siempre: una propuesta `upgrade` o `protocol` de una wallet con
// stake.
//
// Este fichero no depende de nada (ni del navegador ni del resto de la web): las pruebas lo ejecutan también desde Node.
const HEX64 = /^[0-9a-f]{64}$/;
const SERVICE = /^s[0-9a-f]{24}$/;
// Una propuesta que aún se puede votar (una caducada que nadie ha cerrado ya no cuenta).
const live = (p, now) => !!p && p.status === 'open' && now <= p.expires;

/**
 * La última versión publicada, si vale HOY: la publicó la cartera que está autorizada ahora, y bajo la autorización
 * vigente (no antes). Son las mismas dos condiciones que mira cada nodo antes de instalarla (src/update.js). Solo
 * cuenta la última publicación: una anterior no se ofrece nunca.
 */
export function releaseInForce(S) {
  const r = S?.release, pub = S?.publisher;
  return r && pub && typeof pub.wallet === 'string' && r.by === pub.wallet && Number.isSafeInteger(pub.since) && Number.isSafeInteger(r.time) && r.time >= pub.since ? r : null;
}

/**
 * ¿Hay reglas y web que proponer? Sí, si la versión vigente anota la huella de su zip de reglas y web, esa huella no
 * es la del root que ya rige en la red y no hay una propuesta `upgrade` abierta con ella.
 *   → { codeHash, size, service, version, protocolFirst } o null
 * `protocolFirst`: el software de este nodo entiende un protocolo mayor que el que rige (ese número); las reglas
 * nuevas pueden necesitarlo, así que primero va el protocolo (lo mismo que exige `webchain propose upgrade`).
 */
export function rootOffer(S, proposals, now = Date.now()) {
  const r = releaseInForce(S);
  const root = r?.root;
  if (!root || typeof root !== 'object' || typeof root.codeHash !== 'string' || !HEX64.test(root.codeHash) || !Number.isSafeInteger(root.size) || root.size < 1) return null;
  if (typeof r.service !== 'string' || !SERVICE.test(r.service)) return null;
  if (typeof S.root?.codeHash !== 'string' || root.codeHash === S.root.codeHash) return null;
  if ((proposals ?? []).some((p) => p?.kind === 'upgrade' && live(p, now) && p.data?.codeHash === root.codeHash)) return null;
  const pr = S.protocol;
  return { codeHash: root.codeHash, size: root.size, service: r.service, version: r.version, protocolFirst: pr && pr.supported > pr.version ? pr.supported : null };
}

/**
 * Una propuesta `upgrade`, ¿lleva la huella de la versión publicada vigente? Cualquiera con stake puede proponer otras
 * reglas, a mano: la web lo dice junto a cada propuesta para que quien vota sepa cuál de las dos cosas tiene delante.
 *   → { published: true, version }   su huella es la que anotó la cartera publicadora en la versión vigente
 *   → { published: false }           hay versión vigente con otra huella (o sin huella), o no hay ninguna vigente
 *   → null                           no es una propuesta `upgrade`: no aplica
 * Se compara con la ÚLTIMA publicación y solo si vale hoy (`releaseInForce`): el estado no guarda las anteriores, así
 * que una propuesta antigua que coincidió con una versión ya sustituida sale como «no es la publicada».
 */
export function upgradeMatch(S, p) {
  if (p?.kind !== 'upgrade') return null;
  const r = releaseInForce(S);
  const root = r?.root, hash = p.data?.codeHash;
  const same = !!root && typeof root === 'object' && typeof hash === 'string' && HEX64.test(hash) && root.codeHash === hash;
  return same ? { published: true, version: typeof r.version === 'string' ? r.version : '' } : { published: false };
}

/**
 * ¿Hay un protocolo que proponer? Sí, si el software de este nodo entiende uno mayor que el que rige y que el ya
 * aprobado y pendiente, y no hay una propuesta `protocol` abierta para la versión siguiente (van de una en una).
 *   → { version, supported, current } o null
 */
export function protocolOffer(S, proposals, now = Date.now()) {
  const pr = S?.protocol;
  if (!pr || !Number.isSafeInteger(pr.version) || !Number.isSafeInteger(pr.supported)) return null;
  if (pr.next || pr.supported <= pr.version) return null; // con una aprobada pendiente no se puede proponer otra
  const version = pr.version + 1;
  if ((proposals ?? []).some((p) => p?.kind === 'protocol' && live(p, now) && p.data?.cancel !== true && p.data?.version === version)) return null;
  return { version, supported: pr.supported, current: pr.version };
}

/** Dónde sirve el nodo el zip de reglas y web de una versión: un fichero de la app que lleva las versiones. */
export const releaseRootPath = (offer) => `/${offer.service}/root.zip`;

/**
 * Los bytes del zip de reglas y web de la oferta, SOLO si son exactamente los que anotó la cartera publicadora:
 * mismo tamaño y misma huella SHA-256 que dice el estado de la red. Si el nodo (o lo que haya entre el nodo y el
 * navegador) sirve otra cosa, lanza un error con `code: 'mismatch'`; si no sirve nada, `code: 'unavailable'`. Quien
 * llama no debe proponer nada que no haya salido de aquí.
 *   fetchBytes(ruta) → Uint8Array   ·   sha256(bytes) → hex
 */
export async function releaseRootBytes(offer, fetchBytes, sha256) {
  const coded = (code) => Object.assign(new Error('release_root_' + code), { code });
  let bytes;
  try { bytes = await fetchBytes(releaseRootPath(offer)); } catch { throw coded('unavailable'); }
  if (!(bytes instanceof Uint8Array) || bytes.length === 0) throw coded('unavailable');
  if (bytes.length !== offer.size || (await sha256(bytes)) !== offer.codeHash) throw coded('mismatch');
  return bytes;
}

/**
 * ¿Con qué regla se propone hoy un cambio de protocolo? Desde la versión 6, con las reglas que la conocen (las que
 * traen el ajuste `protocolHours`), solo cuenta la hora y la propuesta no lleva altura: 'time'. Antes, o con unas
 * reglas anteriores, la propuesta fija un bloque: 'height'. `meta` es el registro `params_meta` de la red.
 */
export function protocolRule(S, meta) {
  return (S?.protocol?.version ?? 1) >= 6 && !!meta && typeof meta === 'object' && !!meta.protocolHours ? 'time' : 'height';
}

/**
 * La versión de protocolo aprobada que aún no consta como vigente en el libro, y qué le falta EXACTAMENTE para regir.
 * El núcleo la aplica en el primer bloque que alcanza su altura Y su hora (`protocol_next`: height, notBefore).
 *   → null                       no hay ninguna pendiente
 *   → { version, height, notBefore, blocksLeft, timeLeft, ready }
 * `blocksLeft`: bloques que faltan para que el SIGUIENTE bloque alcance la altura (0 con la regla de la versión 6, que
 * anota el bloque siguiente; con la anterior, la red tiene que producirlos, y en reposo no produce ninguno).
 * `timeLeft`: milisegundos hasta su hora (0 si ya ha pasado). `ready`: no falta nada; el próximo bloque ya la aplica
 * (y el nodo ya la da por vigente en `protocol.version`), aunque no quede anotada hasta que ese bloque exista.
 */
export function protocolPending(S, now = Date.now()) {
  const next = S?.protocol?.next;
  if (!next || !Number.isSafeInteger(next.version) || !Number.isSafeInteger(next.height) || !Number.isSafeInteger(S.height)) return null;
  const notBefore = Number.isSafeInteger(next.notBefore) ? next.notBefore : 0;
  const blocksLeft = Math.max(0, next.height - (S.height + 1));
  const timeLeft = Math.max(0, notBefore - now);
  return { version: next.version, height: next.height, notBefore, blocksLeft, timeLeft, ready: blocksLeft === 0 && timeLeft === 0 };
}

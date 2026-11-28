// Frontera de red: lo que llega de fuera se MIDE sobre sus bytes antes de interpretarlo (docs/adr/0051).
//
// Por qué existe. Las entradas del nodo admiten cuerpos de megas porque una operación puede traer el zip de una app, y
// lo interpretaban entero (`JSON.parse`) antes de aplicar la regla más barata que lo rechazaría. Interpretar JSON de
// forma libre cuesta por pieza (cada clave, cada coma), no por byte: 25 MB de claves cortas eran 4,4 s de CPU en el
// hilo del consenso, sin firma, sin saldo y sin stake (ronda 21). El cupo por origen contaba peticiones, no trabajo.
//
// La regla. Ninguna entrada interpreta datos de forma libre mayores que lo que las reglas permiten a ese dato:
//
//  · Lo único grande y legítimo que puede enviar cualquiera es el zip de una operación, que es un texto opaco: aquí
//    se APARTA del cuerpo sin interpretarlo (`readTxBody`), y lo que queda —la operación— tiene que caber en
//    `TX_WIRE` bytes o no se interpreta. El zip se contrasta después, con la huella y el tamaño que la operación firma.
//  · Lo grande que solo puede enviar quien tiene con qué autenticarlo (un bloque: 2/3 de firmas, o la firma de quien
//    propone) se autentica ANTES de interpretarlo, sobre un sobre de forma exacta que se lee de los bytes
//    (`proposalEnvelope`, `blockReader`), y aun entonces su estructura se mide (`valueEnd`) contra lo que cabe en un
//    bloque.
//
// Lo que NO hace este fichero: decidir si algo es válido. Solo acota el trabajo que se hace antes de saberlo.
import crypto from 'node:crypto';
import { K, PARAMS_META } from './params.js';

// `junk`: lo que llegó no es algo que un nodo honrado enviaría (src/node.js lo usa al sincronizar).
const fail = (status, code) => Object.assign(new Error(code), { status, code, junk: true });
const QUOTE = 34, BACKSLASH = 92, COLON = 58;
const isSpace = (c) => c === 32 || c === 10 || c === 13 || c === 9;

// ── Medidas ───────────────────────────────────────────────────────────────────
// Salen todas de las reglas (src/params.js); ninguna es un ajuste de rendimiento.
const SIGNERS = PARAMS_META.maxValidators.max; // nadie puede votar más validadores que estos
export const WIRE = {
  // Un cuerpo con UNA operación: su sobre ({"tx":…} o {"t":"tx","tx":…}), la operación en cualquier escritura
  // (K.MAX_TX_WIRE) y, como mucho, un zip tan pequeño que no se aparta (ver CUT).
  TX: K.MAX_TX_WIRE + K.MAX_TX_BYTES + 1024,
  // Un zip se aparta si su texto ocupa más que una operación entera: así nunca se aparta nada que pueda formar parte
  // de una operación válida (un argumento llamado «blob» cabe, como todos, en K.MAX_TX_BYTES).
  CUT: K.MAX_TX_BYTES,
  VOTE: K.MAX_VOTE_WIRE,
  // Pasos (ver valueEnd: como mucho uno por carácter) de las firmas de un bloque y de un bloque entero. Una firma
  // con su dirección son unos 150; una operación, tal como la escribe un nodo (sin espacios), mide como mucho
  // K.MAX_TX_BYTES caracteres en cualquier versión del protocolo; y un bloque son sus operaciones, las firmas del
  // bloque anterior y una cabecera.
  COMMIT_STEPS: SIGNERS * 256 + 64,
  BLOCK_STEPS: K.MAX_BLOCK_TXS * (K.MAX_TX_BYTES + 64) + SIGNERS * 256 + 4096,
};

/**
 * Dónde termina el valor JSON que empieza en `pos`, SIN interpretarlo, y midiendo lo que costaría hacerlo.
 *
 * Lo que le cuesta a `JSON.parse` son las piezas (cada clave, cada coma, cada número), no los bytes de un texto
 * largo. Aquí se cuentan «pasos»: uno por cada carácter fuera de una cadena y por cada carácter de una cadena corta;
 * una cadena larga (el zip de una app) se salta de una vez buscando su comilla de cierre, que es una operación nativa
 * (22 MB en menos de un milisegundo), y cuenta lo que una corta. Un valor de N pasos tiene como mucho N caracteres
 * de estructura. Si pasa de `maxSteps` pasos o de `maxDepth` niveles, se rechaza sin haber interpretado nada.
 *
 * No valida la gramática (eso lo hace `JSON.parse` después, y si falla, falla habiendo trabajado como mucho lo que
 * aquí se midió). Lo único que tiene que coincidir con `JSON.parse` es dónde empieza y acaba una cadena, y esa regla
 * no tiene variantes: de comilla a comilla, saltando lo que va detrás de una barra.
 */
const NEAR = 64; // hasta aquí una cadena se recorre byte a byte (llamar a la búsqueda nativa por cada clave corta sale más caro)
export function valueEnd(buf, pos, maxSteps, maxDepth = 96) {
  const n = buf.length;
  const over = () => fail(413, 'body_too_big');
  let depth = 0, steps = 0, i = pos;
  while (i < n && isSpace(buf[i])) i++;
  for (; i < n; i++) {
    if (++steps > maxSteps) throw over();
    const c = buf[i];
    if (c === QUOTE) {
      let e = i + 1, closed = false;
      for (const near = Math.min(n, e + NEAR); e < near; e++) {
        const d = buf[e];
        if (d === QUOTE) { closed = true; break; }
        if (d === BACKSLASH) e++; // lo que sigue a una barra va escapado: no cierra nada
        if ((d & 0xC0) !== 0x80 && ++steps > maxSteps) throw over(); // un carácter, ocupe los bytes que ocupe
      }
      while (!closed) { // cadena larga: de comilla en comilla, mirando si la barra de delante la escapa
        const q = buf.indexOf(QUOTE, e);
        if (q === -1) throw fail(400, 'bad_json');
        let b = q - 1;
        while (b >= e && buf[b] === BACKSLASH) b--;
        steps += q - b;
        if (steps > maxSteps) throw over();
        closed = ((q - 1 - b) & 1) === 0; // número par de barras delante: la comilla cierra la cadena
        e = closed ? q : q + 1;
      }
      i = e;
      if (depth === 0) return i + 1;
    } else if (c === 123 || c === 91) {
      if (++depth > maxDepth) throw fail(400, 'bad_request');
    } else if (c === 125 || c === 93) {
      if (--depth === 0) return i + 1;
      if (depth < 0) throw fail(400, 'bad_json');
    } else if (depth === 0) { // un número, true, false o null sueltos: hasta el siguiente separador
      while (i < n && !isSpace(buf[i]) && buf[i] !== 44 && buf[i] !== 125 && buf[i] !== 93) { i++; if (++steps > maxSteps) throw over(); }
      return i;
    }
  }
  throw fail(400, 'bad_json');
}

/** Interpreta `buf[from, to)` como JSON después de medirlo: como mucho `maxSteps` pasos y `maxDepth` niveles. */
export function readMeasured(buf, maxSteps, { from = 0, to = buf.length, maxDepth = 96 } = {}) {
  const part = from === 0 && to === buf.length ? buf : buf.subarray(from, to);
  valueEnd(part, 0, maxSteps, maxDepth); // lo que sobre detrás lo rechaza JSON.parse al llegar, sin interpretarlo
  return JSON.parse(part.toString('utf8'));
}

// ── Una operación, con o sin zip ─────────────────────────────────────────────
const BLOB_KEY = Buffer.from('"blob"');

/**
 * Lee un cuerpo que trae una operación —`{"tx":{…}}` (API) o `{"t":"tx","tx":{…}}` (entre nodos)— apartando antes
 * su zip. Devuelve el cuerpo interpretado, con `tx.blob` en su sitio.
 *
 * El zip es el valor de la clave `"blob"`: un texto base64 que, tal como lo escribe `JSON.stringify`, no lleva ni
 * comillas ni barras. Se localiza en los bytes, se sustituye por una marca corta y lo que queda tiene que caber en
 * `WIRE.TX` bytes; solo entonces se interpreta. Así `JSON.parse` no ve nunca más de `WIRE.TX` bytes, pese lo que pese
 * el cuerpo y esté como esté escrito: la garantía no depende de que esta búsqueda acierte. Si se equivoca de sitio
 * (un cuerpo retorcido adrede), lo único que cambia es qué operación ha conseguido enviar quien lo escribió, que
 * después tiene que llevar su firma y su huella como cualquier otra.
 *
 * Un zip escrito con escapes (`\/`, `A`) no se aparta: decodificar megas de escapes es justo el trabajo que no
 * se hace antes de autenticar. Ese cuerpo se rechaza por tamaño.
 */
export function readTxBody(buf) {
  const mark = '@zip:' + crypto.randomBytes(8).toString('hex'); // irrepetible: quien envía no puede escribirla
  let cut = null;
  // Solo hay que buscar donde aún podría caber: si la clave no aparece en los primeros WIRE.TX bytes, el cuerpo sin
  // zip ya no cabe. (Buscar en 25 MB de relleno una clave que no está eran 40 ms.)
  const window = buf.subarray(0, WIRE.TX + BLOB_KEY.length);
  for (let at = 0; at < window.length;) {
    const k = window.indexOf(BLOB_KEY, at);
    if (k === -1) break;
    let i = k + BLOB_KEY.length;
    at = i;
    while (i < buf.length && isSpace(buf[i])) i++;
    if (buf[i] !== COLON || buf[at - BLOB_KEY.length - 1] === BACKSLASH) continue;
    i++;
    while (i < buf.length && isSpace(buf[i])) i++;
    if (buf[i] !== QUOTE) continue;
    const start = i + 1;
    const end = buf.indexOf(QUOTE, start);
    if (end === -1) break;
    at = end + 1;
    if (end - start <= WIRE.CUT) continue; // cabe con la operación: se queda donde está
    const slash = buf.indexOf(BACKSLASH, start);
    if (slash !== -1 && slash < end) continue; // con escapes: no se aparta (y entonces no cabrá)
    cut = { start, end };
    break;
  }
  const rest = cut ? Buffer.concat([buf.subarray(0, cut.start), Buffer.from(mark), buf.subarray(cut.end)]) : buf;
  if (rest.length > WIRE.TX + (cut ? mark.length : 0)) throw fail(413, 'body_too_big');
  const body = readMeasured(rest, WIRE.TX);
  if (cut) {
    // La marca tiene que haber quedado donde va el zip de una operación. En cualquier otro sitio no era un zip.
    if (!body || typeof body !== 'object' || !body.tx || typeof body.tx !== 'object' || body.tx.blob !== mark) throw fail(400, 'bad_request');
    body.tx.blob = buf.toString('utf8', cut.start, cut.end);
  }
  return body;
}

// ── Mensajes entre nodos ─────────────────────────────────────────────────────
const TX_HEAD = Buffer.from('{"t":"tx",');
const PROPOSAL_HEAD = Buffer.from('{"t":"proposal",');
const starts = (buf, head) => buf.length >= head.length && buf.compare(head, 0, head.length, 0, head.length) === 0;
/** Qué clase de mensaje es, por cómo empieza (los nodos lo escriben siempre con `t` delante): 'tx', 'proposal' u 'other'. */
export const messageKind = (buf) => (starts(buf, TX_HEAD) ? 'tx' : starts(buf, PROPOSAL_HEAD) ? 'proposal' : 'other');

const ENV_HEAD = /^\{"t":"proposal","height":(\d{1,15}),"round":(\d{1,9}),"block":\{/;
const ENV_TAIL = /"hash":"([0-9a-f]{64})"\},"validRound":(-1|\d{1,9}),"from":"(w[0-9a-f]{64})","sig":"([0-9a-f]{128})"\}$/;
/**
 * El sobre de una propuesta de bloque, leído de los bytes sin interpretar el bloque: lo que firma quien propone
 * (altura, ronda, huella del bloque, ronda válida) y su firma. Null si el mensaje no tiene exactamente la forma en
 * que los nodos lo escriben: `{"t":"proposal","height":…,"round":…,"block":{…,"hash":"…"},"validRound":…,"from":"…",
 * "sig":"…"}`. Lo firmado se exige en su forma exacta, no se interpreta con manga ancha: con esto se comprueba que
 * la propuesta es de quien le toca ANTES de interpretar un bloque que puede traer megas.
 *
 * Los dos extremos están anclados al principio y al final del cuerpo: lo que haya en medio no puede moverlos.
 */
export function proposalEnvelope(buf) {
  const head = ENV_HEAD.exec(buf.toString('latin1', 0, 96));
  const tail = ENV_TAIL.exec(buf.toString('latin1', Math.max(0, buf.length - 400)));
  if (!head || !tail) return null;
  return { t: 'proposal', height: Number(head[1]), round: Number(head[2]), hash: tail[1], validRound: Number(tail[2]), from: tail[3], sig: tail[4] };
}
/** El mensaje de una propuesta ya autenticada por su sobre: se mide contra lo que cabe en un bloque y se interpreta. */
export const readProposal = (buf) => readMeasured(buf, WIRE.BLOCK_STEPS + 256);

// ── Bloques que sirve otro nodo ──────────────────────────────────────────────
const LINE_HEAD = Buffer.from('{"block":');
const COMMIT_KEY = Buffer.from(',"commit":');
const FX_KEY = Buffer.from(',"fx":');
const WRITES_KEY = Buffer.from('{"writes":');
const HOLE = Buffer.from('",{"h":"');
const at = (buf, pos, key) => buf.length >= pos + key.length && buf.compare(key, 0, key.length, pos, pos + key.length) === 0;
const BLOCK_HEAD = /^\{"chain":"(?:[^"\\]|\\.)*","height":(\d{1,15}),"prev":"([0-9a-f]{64})",/;
const BLOCK_TAIL = /"hash":"([0-9a-f]{64})"\}$/;
const bad = () => Object.assign(new Error('respuesta mal formada'), { junk: true });

/**
 * Recorre la respuesta de `/_/p2p/blocks` (`[línea, línea, …]`, cada línea `{"block":…,"commit":…,"fx":…}` tal como
 * está en el libro del otro nodo) de una en una y sin interpretar nada por adelantado.
 *
 * De cada línea se obtiene primero, leyendo solo bytes: su altura, el bloque del que parte, su huella y sus firmas.
 * Con eso quien sincroniza comprueba que el bloque lo firman más de 2/3 del stake, y solo entonces lo interpreta
 * (`block()`). El acta (`fx()`) solo se interpreta si hace falta: un bloque completo se vuelve a ejecutar y su acta
 * no se usa. Así, un servidor cualquiera que se presente como nodo y ofrezca megas de datos inventados le cuesta a
 * este nodo medir un bloque, no interpretarlo.
 *
 * `next()` devuelve la línea siguiente, o null si no hay más. Cada línea: { height, prev, hash, commit(), block(),
 * fx(), holes() } (`holes`: ¿le falta contenido borrado a su acta?).
 */
export function blockReader(buf) {
  let pos = 0, first = true, last = null;
  while (pos < buf.length && isSpace(buf[pos])) pos++;
  if (buf[pos] !== 91) throw bad();
  pos++;
  return {
    next() {
      if (last) pos = last.end(); // la anterior, hasta su final
      while (pos < buf.length && isSpace(buf[pos])) pos++;
      if (buf[pos] === 93) return null;
      if (!first) { if (buf[pos] !== 44) throw bad(); pos++; }
      first = false;
      if (!at(buf, pos, LINE_HEAD)) throw bad();
      const b0 = pos + LINE_HEAD.length;
      const b1 = valueEnd(buf, b0, WIRE.BLOCK_STEPS);
      if (!at(buf, b1, COMMIT_KEY)) throw bad();
      const c0 = b1 + COMMIT_KEY.length;
      const c1 = valueEnd(buf, c0, WIRE.COMMIT_STEPS);
      if (!at(buf, c1, FX_KEY)) throw bad();
      const f0 = c1 + FX_KEY.length;
      const head = BLOCK_HEAD.exec(buf.toString('latin1', b0, Math.min(b1, b0 + 1024)));
      const tail = BLOCK_TAIL.exec(buf.toString('latin1', Math.max(b0, b1 - 80), b1));
      if (!head || !tail) throw bad();
      let f1 = -1, block, fx;
      const fxEnd = () => (f1 === -1 ? (f1 = valueEnd(buf, f0, Infinity)) : f1);
      last = {
        height: Number(head[1]), prev: head[2], hash: tail[1],
        commit: () => readMeasured(buf, WIRE.COMMIT_STEPS, { from: c0, to: c1 }),
        block: () => (block ??= readMeasured(buf, WIRE.BLOCK_STEPS, { from: b0, to: b1 })),
        fx: () => (fx ??= readMeasured(buf, Infinity, { from: f0, to: fxEnd() })),
        // Un valor borrado es, en la lista de escrituras del acta, `["clave",{"h":"…"}]`. Dentro de esa lista todo lo
        // demás son cadenas (con sus comillas escapadas) o null, así que esos bytes solo aparecen si hay un hueco.
        holes: () => { if (!at(buf, f0, WRITES_KEY)) return true; const w0 = f0 + WRITES_KEY.length; const w1 = valueEnd(buf, w0, Infinity); return buf.subarray(w0, w1).indexOf(HOLE) !== -1; },
        end: () => { let e = fxEnd(); while (e < buf.length && isSpace(buf[e])) e++; if (buf[e] !== 125) throw bad(); return e + 1; },
      };
      return last;
    },
  };
}

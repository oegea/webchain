// Nodo: servidor HTTP (web del root, apps, API), cola de operaciones y red entre nodos.
import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import crypto from 'node:crypto';
import dns from 'node:dns/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { K, RE } from './params.js';
import { Kernel, blockHash, protectedKey, redactReceipt, redactTx, resultsOf, txBytes } from './kernel.js';
import { Consensus, VoteLog, messageForm } from './consensus.js';
import { startHttps } from './https.js';
import { sha256, txHash, verifyTx, signTx, tooDeep, parseJson, cleanTx } from './crypto.js';
import { writeAtomic, writeAll, environmentFailure, environmentHint } from './files.js';
import { holdDirectory } from './control.js';
import { Book, BlobStore } from './book.js';
import { repairVerdict, readRepair, writeRepair } from './repair.js';
import { createUpdater } from './update.js';
import { softwareVersion } from './version.js';
import { Zips, declaredZip, PRUNE_FROM } from './versions.js';
import { WIRE, readMeasured, readTxBody, messageKind, proposalEnvelope, readProposal, blockReader, writeLine, inLineForm } from './wire.js';
import zlib from 'node:zlib';
import { execSync } from 'node:child_process';

const CLIENT_JS = fs.readFileSync(fileURLToPath(new URL('./client.js', import.meta.url)), 'utf8');
const TYPES = {
  html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8',
  json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp',
  ico: 'image/x-icon', wasm: 'application/wasm', txt: 'text/plain; charset=utf-8', md: 'text/markdown; charset=utf-8', woff2: 'font/woff2', map: 'application/json',
};
// Direcciones convencionales en la raíz del sitio que sirven un fichero de la web de la red guardado en otra carpeta.
const ROOT_ALIAS = { '/llms.txt': '/docs/llms.txt' };
// Las apps se sirven por ruta (nodo/<nombre>/) en el mismo dominio que la wallet. Para que aun así no puedan
// tocarla, el navegador las ejecuta en un origen aislado (sandbox): sin acceso al almacenamiento ni a las
// páginas del nodo. Tampoco ven el exterior: solo pueden hablar con la propia red.
//
// WebKit (Safari, y todo navegador de iOS) no da por bueno 'self' en una página aislada: su origen es opaco y para
// él 'self' no coincide con nada, así que bloqueaba las peticiones de la app a su propio nodo y ninguna app
// funcionaba allí. Por eso, además de 'self', se nombra el propio servidor tal como lo ha pedido el navegador
// (cabecera Host). No abre nada: es el mismo origen que 'self' ya significa en los demás navegadores. El Host es un
// dato ajeno que acaba dentro de una cabecera: solo se usa si es exactamente un nombre de servidor con puerto
// opcional; si no, la política queda como estaba.
// Se comprueba el dato tal como llegó y solo después se pasa a minúsculas: hay letras que no son ASCII y que
// `toLowerCase()` convierte en una que sí lo es (el signo Kelvin en «k»).
const HOST_RE = /^(?=.{1,253}(?::\d{1,5})?$)[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*(?::\d{1,5})?$/;
const SANDBOX = 'sandbox allow-scripts allow-forms allow-modals allow-downloads allow-popups allow-popups-to-escape-sandbox';
export function cspApp(hostHeader) {
  const host = typeof hostHeader === 'string' && HOST_RE.test(hostHeader) ? hostHeader.toLowerCase() : '';
  const own = host ? ` http://${host} https://${host}` : '';
  return `default-src 'self'${own} 'unsafe-inline' 'unsafe-eval' data: blob:; connect-src 'self'${own}; frame-ancestors 'none'; ${SANDBOX}`;
}
const CSP_ROOT = "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'";

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const push = (map, key, v) => { const l = map.get(key); if (l) l.push(v); else map.set(key, [v]); };
// Los errores de la API son códigos estables (más datos); cada interfaz los traduce a su idioma.
const fail = (status, code, detail) => Object.assign(new Error(code), { status, code, detail });

function readBody(req, max) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => { size += c.length; if (size <= max) chunks.push(c); });
    req.on('end', () => (size > max ? reject(fail(413, 'body_too_big')) : resolve(Buffer.concat(chunks))));
    req.on('error', reject);
  });
}

// Rangos que no son internet: la propia máquina, redes privadas, enlace local, CGNAT, multidifusión.
export function privateAddress(ip) {
  const v4 = ip.startsWith('::ffff:') ? ip.slice(7) : ip;
  if (net.isIPv4(v4)) {
    const [a, b] = v4.split('.').map(Number);
    return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  const x = ip.toLowerCase();
  return x === '::' || x === '::1' || x.startsWith('fc') || x.startsWith('fd') || /^fe[89ab]/.test(x) || x.startsWith('ff');
}
/** ¿Lleva esta dirección a una máquina de internet (y no a la red interna de quien hace la petición)? */
export async function isPublicUrl(url) {
  try {
    const u = new URL(url);
    if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password) return false;
    const host = u.hostname.replace(/^\[|\]$/g, '');
    const addrs = net.isIP(host) ? [{ address: host }] : await dns.lookup(host, { all: true });
    return addrs.length > 0 && addrs.every((a) => !privateAddress(a.address));
  } catch { return false; }
}

/**
 * GET de un JSON a una dirección de internet, resolviendo el nombre UNA vez y conectando a esa misma dirección.
 * Así el nombre no puede apuntar a una máquina pública al comprobarlo y a una interna al conectar.
 */
async function fetchPublicJson(url, timeout = 3000, maxBytes = 256 * 1024) {
  const u = new URL(url);
  if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password) throw new Error('dirección no válida');
  const host = u.hostname.replace(/^\[|\]$/g, '');
  const addrs = net.isIP(host) ? [{ address: host, family: net.isIP(host) }] : await dns.lookup(host, { all: true });
  if (!addrs.length || addrs.some((a) => privateAddress(a.address))) throw new Error('la dirección no es de internet');
  const pin = addrs[0];
  return new Promise((resolve, reject) => {
    const req = (u.protocol === 'https:' ? https : http).get(u, {
      timeout, headers: { accept: 'application/json' },
      lookup: (h, opts, cb) => (opts?.all ? cb(null, [{ address: pin.address, family: pin.family }]) : cb(null, pin.address, pin.family)),
    }, (res) => {
      if (res.statusCode !== 200) { res.resume(); return reject(new Error(`HTTP ${res.statusCode}`)); } // tampoco sigue redirecciones
      const parts = [];
      let size = 0;
      res.on('data', (c) => { size += c.length; if (size > maxBytes) req.destroy(new Error('respuesta demasiado grande')); else parts.push(c); });
      res.on('end', () => { try { resolve(parseJson(Buffer.concat(parts).toString('utf8'))); } catch (e) { reject(e); } });
      res.on('error', reject);
    });
    req.on('timeout', () => req.destroy(new Error('tiempo agotado')));
    req.on('error', reject);
  });
}

// Lo que este nodo PIDE a otro también es una entrada: quien responde puede ser cualquiera que se haya presentado como
// nodo. Toda respuesta tiene un tope de bytes que se aplica MIENTRAS llega (antes se leía entera a memoria y se medía
// después, y sin tamaño declarado no había tope), y lo que no se va a usar no se lee.
const tooLong = () => Object.assign(new Error('respuesta demasiado grande'), { junk: true });
// Y lo que este nodo ABRE hacia otros también ocupa descriptores. Un par que no contesta retiene cada conexión hasta
// que vence su plazo; antes no había tope, y quien se presentaba como muchos pares que no contestan y enviaba
// operaciones (cada una se reenvía a cada par) dejaba al nodo sin descriptores por este lado (ronda 36). La regla: a
// un mismo nodo, como mucho DOS peticiones en curso de cada clase (pedirle algo, reenviarle algo). Así un par lento
// no puede costar más que eso, y como los pares son 64 a lo sumo, el total queda acotado; además hay un tope de
// todas, que fija el nodo al arrancar según sus descriptores. Una PETICIÓN que no cabe falla, y quien la hacía la
// repite en su siguiente vuelta. Lo que se REENVÍA no se puede tratar así: va por `relay`, más abajo.
export const outbound = {
  inFlight: new Map(), total: 0, cap: 256, perPeer: 2,
  take(key) {
    const n = this.inFlight.get(key) ?? 0;
    if (n >= this.perPeer || this.total >= this.cap) return null;
    this.inFlight.set(key, n + 1); this.total += 1;
    let done = false;
    return () => { if (done) return; done = true; this.total -= 1; const m = this.inFlight.get(key) - 1; if (m > 0) this.inFlight.set(key, m); else this.inFlight.delete(key); };
  },
};
async function fetchBytes(url, opts) {
  let origin = url; try { origin = new URL(url).origin; } catch { /* lo dirá fetch */ }
  const release = outbound.take(`${opts.lane ?? 'ask'} ${origin}`);
  if (!release) throw new Error('ese nodo aún no ha contestado a lo anterior');
  try { return await fetchNow(url, opts); } finally { release(); }
}
// Lo que este nodo reenvía a sus pares (operaciones y mensajes del consenso) espera su turno en una cola por par.
// La primera versión del tope de arriba DESCARTABA lo que no cabía, contando con que «se volverá a anunciar». Pero
// quien vuelve a anunciar lo hace en ráfaga: el consenso repite cada segundo todos sus mensajes de la altura en
// curso, y de una ráfaga solo salían los dos primeros; el tercero (el precommit de quien propone) no se repetía
// nunca, y de las 50 operaciones pendientes que repite el latido salían dos. Lo que faltaba no era un tope mayor,
// sino orden: cada cosa una vez (por su firma), y a cada par a su ritmo. Los mensajes del consenso y las operaciones
// van por carriles distintos, cada uno con sus dos en curso: una operación de megas no hace esperar a un voto. Lo que al llegarle el turno ya no sirve (`live`) no se envía; y la cola de operaciones tiene un cupo,
// porque esas sí se vuelven a anunciar de 50 en 50. Los mensajes del consenso no lo necesitan: son los de la
// altura en curso, y al cerrarse un bloque dejan de servir.
export function relay({ send, width = 2, room = 256 }) {
  const lanes = new Map(); // par → { first: Map, rest: Map, out: Set (en curso), flying }
  const pump = (peer) => {
    const q = lanes.get(peer);
    if (!q) return;
    for (const first of [true, false]) {
      const from = first ? q.first : q.rest, n = first ? 0 : 1;
      while (q.busy[n] < width) {
        const next = from.entries().next().value;
        if (!next) break;
        from.delete(next[0]);
        if (!next[1].live()) continue;
        q.busy[n] += 1; q.flying += 1; q.out.add(next[0]);
        Promise.resolve().then(() => send(peer, next[1].body, first)).catch(() => {}).finally(() => { q.busy[n] -= 1; q.flying -= 1; q.out.delete(next[0]); if (lanes.get(peer) === q) pump(peer); });
      }
    }
    if (!q.flying && !q.first.size && !q.rest.size) lanes.delete(peer);
  };
  return {
    /** Encola para un par. `first`: mensaje del consenso. Devuelve false si no ha entrado (ya esperaba o está saliendo, o no hay cupo). */
    put(peer, key, body, { first = false, live = () => true } = {}) {
      let q = lanes.get(peer);
      if (!q) lanes.set(peer, q = { first: new Map(), rest: new Map(), out: new Set(), busy: [0, 0], flying: 0 });
      const into = first ? q.first : q.rest;
      if (q.first.has(key) || q.rest.has(key) || q.out.has(key) || (!first && into.size >= room)) { pump(peer); return false; }
      into.set(key, { body, live });
      pump(peer);
      return true;
    },
    /** Retira lo que ya no sirve y lo de los pares que ya no lo son: no se guarda nada por si acaso. */
    sweep(isPeer = () => true) {
      for (const [peer, q] of lanes) {
        if (!isPeer(peer)) { q.first.clear(); q.rest.clear(); if (!q.flying) lanes.delete(peer); continue; }
        for (const m of [q.first, q.rest]) for (const [k, e] of m) if (!e.live()) m.delete(k);
      }
    },
    waiting: (peer) => { const q = lanes.get(peer); return q ? q.first.size + q.rest.size : 0; },
  };
}
async function fetchNow(url, { body, timeout = 4000, maxBytes, discard = false }) {
  const res = await fetch(url, {
    redirect: 'error', // un nodo no sigue redirecciones: no se le puede llevar a otro destino
    signal: AbortSignal.timeout(timeout),
    ...(body !== undefined ? { method: 'POST', headers: { 'content-type': 'application/json' }, body } : {}),
  });
  const drop = () => { res.body?.cancel().catch(() => {}); };
  if (discard) { drop(); return null; }
  if (!res.ok) { drop(); throw new Error(`HTTP ${res.status}`); }
  if (Number(res.headers.get('content-length') ?? 0) > maxBytes) { drop(); throw tooLong(); }
  const parts = [];
  let size = 0;
  for await (const chunk of res.body ?? []) {
    size += chunk.length;
    if (size > maxBytes) throw tooLong(); // salir del bucle cancela la descarga
    parts.push(chunk);
  }
  return Buffer.concat(parts);
}
// Una respuesta pequeña en JSON (un saludo, el estado de un nodo). El tope por defecto es el de la mayor de ellas.
const SMALL_REPLY = 256 * 1024;
async function fetchJson(url, body, timeout = 4000, maxBytes = SMALL_REPLY, maxDepth = 16) {
  const buf = await fetchBytes(url, { body: body ? JSON.stringify(body) : undefined, timeout, maxBytes });
  return parseJson(buf.toString('utf8'), maxDepth);
}
// La respuesta a «dame bloques desde tal altura»: hasta 8 MB de líneas, o una sola línea si pasa de eso (un bloque
// con el zip mayor que admite el ajuste, 16 MB, que en base64 son 22).
const SYNC_REPLY = 64 * 1024 * 1024;
const SMALL_BODY = 256 * 1024; // un mensaje entre nodos sin zip: lo que cabe sin tamaño declarado

// `supervised`: a este nodo lo ha arrancado el lanzador (src/launcher.js), que lo relanzará si termina pidiendo la
// versión nueva. Solo entonces se actualiza solo: sin lanzador, terminar sería quedarse parado.
export async function startNode({ dir, log = console.log, wallet: opened, supervised = false }) {
  // Un solo proceso por directorio de nodo: dos a la vez compartirían la identidad del validador y podrían firmar
  // dos bloques distintos en la misma altura.
  // (src/control.js: quién es «el nodo de este directorio» y cómo se le pide que pare, sin fiarse de un número de proceso.)
  await holdDirectory(dir, { onStop: () => process.exit(0) });
  for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => process.exit(0));
  const config = readJson(path.join(dir, 'config.json'));
  // La clave del nodo llega ya abierta desde quien arranca (la CLI pide la contraseña); en disco está cifrada.
  const wallet = opened ?? readJson(path.join(dir, 'node.json'));
  if (!wallet.secret) throw new Error('la clave de este nodo está cifrada: arráncalo con «webchain start», que pide la contraseña');
  const kernel = new Kernel(readJson(path.join(dir, 'genesis.json')));
  const myUrl = config.url.replace(/\/$/, '');
  const peers = new Set((config.peers ?? []).map((p) => p.replace(/\/$/, '')).filter((p) => p !== myUrl));
  const blocksFile = path.join(dir, 'blocks.jsonl');

  // ── Historial e índices ───────────────────────────────────────────────────
  // No forman parte del consenso: se reconstruyen a partir de los bloques y sirven para leer el libro.
  // Dominios comprobados: dominio → wallets. Se construye una vez al arrancar y se mantiene bloque a bloque, para
  // que servir un dominio propio no obligue a recorrer todo el estado en cada visita.
  const DOMOK = `${K.ROOT}/domok:`;
  const domokIndex = new Map();
  function noteDomok(rest, present) {
    const i = rest.lastIndexOf(':');
    const host = rest.slice(0, i), who = rest.slice(i + 1);
    if (present) { if (!domokIndex.has(host)) domokIndex.set(host, new Set()); domokIndex.get(host).add(who); }
    else { domokIndex.get(host)?.delete(who); if (domokIndex.get(host)?.size === 0) domokIndex.delete(host); }
  }
  let repair = readRepair(dir); // { floor } y, si la hay, una reparación pendiente
  // Sincronizar un tramo con contenido borrado (ver `takeStretch`): dónde se deja lo descargado mientras se comprueba,
  // y la marca de que se está incorporando al libro: { keep: bloques que había, upTo: hasta cuál llega el tramo }.
  const stretchFile = blocksFile + '.tramo';
  const stretchMark = path.join(dir, 'tramo.json');
  function readStretch() {
    let text;
    try { text = fs.readFileSync(stretchMark, 'utf8'); } catch (e) { if (e.code === 'ENOENT') return null; throw e; }
    let m = null;
    try { m = JSON.parse(text); } catch { /* se comprueba abajo */ }
    if (!m || !Number.isSafeInteger(m.keep) || !Number.isSafeInteger(m.upTo) || m.keep < 0 || m.upTo <= m.keep) throw new Error(`${stretchMark} no es válido (dice hasta dónde llegaba una sincronización que quedó a medias). No se arranca sin saberlo: si el libro de este nodo no arranca tampoco sin ese fichero, sigue las instrucciones que dé entonces.`);
    return m;
  }
  const lines = new Book(blocksFile); // bloque + firmas + acta, una línea por altura: en disco, no en memoria
  const blobStore = new BlobStore(path.join(dir, 'blobs')); // los zips de las apps, por su huella
  const index = {
    txs: new Map(), // hash → operación con su recibo
    blocks: [], // por altura (0 = génesis)
    recent: [], byAddr: new Map(), bySvc: new Map(),
    byTx: new Map(), byHeight: new Map(), // movimientos de cada operación y de cada bloque
    ledger: [], // todos los movimientos de tokens, en orden
    byAccount: new Map(), // cuenta → posiciones en el libro
    totals: { genesis: 0, rewards: 0, feesBurned: 0, servicesBurned: 0 },
  };
  const waiters = new Map();
  const pool = new Map(); // cola de operaciones pendientes
  let poolProtocol = null; // la versión de las reglas con la que se revisó la cola por última vez (ver `poolGate`)
  let claimNo = null; // último «no» de las reglas a una petición de tokens: { height, until, code, detail } (ver claimRefused)
  let consensus;
  let updater = null; // instala las versiones nuevas del software, si a este nodo lo lleva un lanzador

  // Anota un movimiento en el libro. Cuentas: wallet, "mint" (emisión), "burn" (destrucción), "stake:<nodo>".
  function post(height, time, tx, { from, to, amount, why, node }) {
    const e = { i: index.ledger.length, height, time, tx, from, to, amount, why, ...(node ? { node } : {}) };
    index.ledger.push(e);
    for (const a of new Set([from, to])) push(index.byAccount, a, e.i);
    if (tx) push(index.byTx, tx, e.i);
    push(index.byHeight, height, e.i);
    if (from === 'mint') index.totals[why === 'reward' ? 'rewards' : 'genesis'] += amount;
    if (to === 'burn') index.totals[why === 'fee' ? 'feesBurned' : 'servicesBurned'] += amount;
    return e;
  }
  const isMove = (e) => e?.type === 'move' && typeof e.from === 'string' && typeof e.to === 'string' && Number.isSafeInteger(e.amount);

  // Bloque 0: los movimientos con los que nace la red.
  {
    const moves = kernel.genesisEvents.filter(isMove).map((m) => post(0, kernel.genesis.time, null, m));
    index.blocks.push({
      height: 0, hash: kernel.genesisHash, time: kernel.genesis.time, proposer: null, round: 0, signers: [], validators: 0, txs: [],
      summary: { fees: 0, burned: 0, tips: 0, rewards: 0, minted: moves.filter((m) => m.from === 'mint').reduce((t, m) => t + m.amount, 0), moves: moves.length },
    });
  }

  function indexBlock(block, exec, cm) {
    const before = index.ledger.length;
    const sum = { fees: 0, burned: 0, tips: 0, rewards: 0, minted: 0, moves: 0 };
    for (const r of exec.rewards) { post(block.height, block.time, null, { from: 'mint', to: r.to, amount: r.amount, why: 'reward', node: r.node }); sum.rewards += r.amount; sum.minted += r.amount; }
    for (const e of exec.events.filter(isMove)) { post(block.height, block.time, null, e); if (e.to === 'burn') sum.burned += e.amount; }
    block.txs.forEach((tx, i) => {
      const receipt = exec.receipts[i];
      const { blob, ...slim } = tx;
      if (blob) slim.blobBytes = Math.floor((blob.length * 3) / 4);
      index.txs.set(receipt.tx, { hash: receipt.tx, height: block.height, time: block.time, proposer: block.proposer, tx: slim, receipt });
      index.recent.push(receipt.tx);
      // La comisión también es un movimiento: parte se destruye, parte va a quien propone el bloque.
      post(block.height, block.time, receipt.tx, { from: tx.from, to: 'burn', amount: receipt.burned, why: 'fee' });
      post(block.height, block.time, receipt.tx, { from: tx.from, to: block.proposer, amount: receipt.tip, why: 'fee' });
      sum.fees += receipt.fee; sum.burned += receipt.burned; sum.tips += receipt.tip;
      const touched = new Set([tx.from, tx.args?.to, tx.args?.node]); // una operación borrada ya no tiene argumentos
      const apps = new Set();
      for (const e of (receipt.events ?? []).filter(isMove)) {
        post(block.height, block.time, receipt.tx, e);
        if (e.to === 'burn') sum.burned += e.amount;
        touched.add(e.from).add(e.to);
        for (const a of [e.from, e.to]) if (/^s[0-9a-f]{24}$/.test(a)) apps.add(a);
      }
      for (const a of touched) if (RE.wallet.test(a)) push(index.byAddr, a, receipt.tx);
      for (const s of new Set([tx.service, tx.args?.service, tx.args?.target, receipt.result?.service, ...apps])) if (typeof s === 'string' && RE.service.test(s)) push(index.bySvc, s, receipt.tx);
    });
    sum.moves = index.ledger.length - before;
    index.blocks.push({
      height: block.height, hash: block.hash, prev: block.prev, time: block.time, proposer: block.proposer, round: cm.round,
      signers: cm.sigs.map((s) => s.from), validators: kernel.prevValidators.size, txs: exec.receipts.map((r) => r.tx), summary: sum,
    });
  }

  // Lo que paga por su tamaño una operación que espera en la cola. Sus bytes se miden una vez: la cola guarda cada
  // operación tal como se admitió y no la cambia, y medir tras cada bloque una cola llena de operaciones de 32 KB
  // eran décimas de segundo por bloque. (El precio y la versión sí se leen cada vez: los puede cambiar una votación.)
  const queuedBytes = new WeakMap();
  function sizeCostOf(tx) {
    let bytes = queuedBytes.get(tx);
    if (bytes === undefined) queuedBytes.set(tx, bytes = txBytes(tx));
    return kernel.sizeCost(tx, undefined, undefined, bytes);
  }

  function prune(block) {
    for (const tx of block.txs) pool.delete(txHash(tx));
    poolGate(true);
  }
  // Lo que tiene que cumplir la cola POR REMITENTE: números de operación seguidos desde el que toca, y saldo para
  // todas. Va siempre detrás de la puerta de forma (`poolGate`): quitar una operación deja sin sitio a las que esa
  // wallet tenía detrás.
  function settlePool() {
    // Peticiones de tokens (versión 4): una petición solo existe mientras pueda prosperar. Tras cada bloque se vuelve
    // a comprobar la que haya en espera; si ya no prosperaría (otra entró antes, cambió un ajuste, se vació el fondo)
    // se descarta sin más: no deja rastro en el libro ni le cuesta nada a nadie.
    const free = kernel.claimsFree();
    if (free) for (const [hash, tx] of pool) if (Kernel.isClaim(tx)) { const why = claimVerdict(tx); if (why) dropClaim(hash, why); }
    const bySender = new Map();
    for (const [hash, tx] of pool) push(bySender, tx.from, [hash, tx]);
    for (const [from, list] of bySender) {
      let expected = kernel.nonce(from) + 1;
      let funds = kernel.balance(from);
      for (const [hash, tx] of list.sort((a, b) => a[1].nonce - b[1].nonce)) {
        if (free && Kernel.isClaim(tx)) { if (tx.nonce === expected) expected += 1; else dropClaim(hash, { code: 'bad_nonce' }); continue; } // no paga comisión
        funds -= kernel.maxFee() + sizeCostOf(tx); // el tamaño se cobra entero (versión 5); la comisión máxima es una estimación
        if (tx.nonce === expected && funds >= 0) expected += 1; else pool.delete(hash);
      }
    }
  }

  // ── Poda de versiones superadas (ADR 0055) ────────────────────────────────
  // De cada servicio (apps, reglas y web de la red, programa del nodo) se conservan los zips de sus dos últimas
  // versiones y los de las propuestas de versión aún abiertas (src/versions.js). Los demás se quitan de este nodo: de
  // la memoria y de la carpeta de zips en cuanto dejan de hacer falta (es barato), y del fichero del libro cuando toca
  // (`compact`: al arrancar, tras sincronizar un tramo y una vez al día), porque reescribir el libro cuesta lo que
  // ocupa y no puede pagarse con cada publicación. En la operación queda la huella del zip (`blobHash`), con la que
  // el bloque se sigue comprobando por su acta, igual que tras un borrado ordenado.
  const genesisZip = sha256(Buffer.from(kernel.genesis.rootBlob, 'base64'));
  // Quitar el zip de una operación: el ÚNICO sitio que lo hace (lo usan la poda y el borrado ordenado). Un zip vacío
  // no se toca: la huella del bloque lo trata como «sin zip», y cambiarlo por su huella cambiaría la del bloque.
  const hasZip = (tx) => typeof tx.blob === 'string' && tx.blob !== '' && !tx.erased && tx.blobHash === undefined;
  const withoutZip = (tx) => { const { blob, ...rest } = tx; return { ...rest, blobHash: sha256(blob) }; };
  // Y la comprobación que acompaña a toda reescritura de una línea: el bloque tiene que seguir teniendo su huella.
  const sameBlock = (block) => blockHash(block) === block.hash;
  const zips = new Zips(genesisZip, (kernel.genesis.protocol ?? 1) >= PRUNE_FROM ? 0 : null); // la cuenta de ESTE libro: se alimenta con cada bloque que se confirma, y con nada más
  const carriers = new Map(); // huella de zip → líneas del libro con una operación aceptada que aún lo trae
  const spare = new Set();    // líneas del libro con algún zip que ya se puede quitar
  const diedAt = new Map();   // huella → altura del bloque en el que dejó de hacer falta por última vez
  // Podar es irreversible: lo quitado no vuelve, y un programa anterior no sabe leer un libro podado. Por eso no
  // empieza cuando un nodo instala un programa, sino cuando la red pasa a la versión 7 por votación: todos a la vez
  // y con un programa que ya lleva tiempo en marcha (docs/adr/0056). Hasta entonces la cuenta se lleva igual, y lo
  // que deja de hacer falta se apunta (`dead`, `spare`) sin quitar nada.
  // «En la 7» quiere decir que ya hay un bloque ejecutado con ella y OTRO encima: el último bloque es el único que
  // un nodo puede llegar a descartar (repair.js), y nada irreversible se apoya en él. Cuál fue ese bloque lo anota la
  // cuenta de los zips al verlo pasar (`Zips.since`), no un registro del estado que una versión posterior reescribe.
  // Para QUITAR se exige un bloque más de margen que para ACEPTAR una copia ya podada: así, si este nodo descarta su
  // último bloque, lo que ya quitó sigue siendo aceptable para él mismo.
  const pruning = () => zips.prunes(kernel.height, 1);
  const dead = new Set(); // huellas que dejaron de hacer falta y cuyo zip aún puede estar en memoria y en la carpeta de zips
  function sweep() {
    for (const h of dead) if (!zips.live(h) && h !== genesisZip) { kernel.blobs.delete(h); try { blobStore.drop(h); } catch { /* quitar el fichero es ahorro: si no se puede, se queda */ } } // el del génesis no está en el libro: vuelve a cargarse al arrancar
    dead.clear();
  }
  function noteZips(block, exec) {
    const at = block.height - 1; // la línea del libro de este bloque
    block.txs.forEach((tx, i) => {
      if (!hasZip(tx)) return;
      const h = declaredZip(tx);
      // El zip de una operación que falló no es versión de nada: sobra desde el principio. Una operación aceptada con
      // un zip que no es de publicar ni de proponer versión (solo posible antes de la versión 3) no se toca nunca.
      if (!exec.receipts[i]?.ok) spare.add(at); else if (h) push(carriers, h, at);
    });
    for (const h of zips.feed(block, exec.fx)) {
      diedAt.set(h, block.height);
      for (const line of carriers.get(h) ?? []) spare.add(line);
      carriers.delete(h);
      dead.add(h);
    }
    if (pruning()) sweep();
  }
  /**
   * Quita del fichero del libro los zips que ya no hacen falta. Lo que hace falta se decide de nuevo, aquí, al quitar.
   * Nunca se apoya en el último bloque: es el único que este nodo puede llegar a descartar (repair.js), y un zip
   * quitado por algo que ese bloque decía dejaría, sin él, un hueco que nada justifica (ronda 26). Lo que dependa de
   * la punta se queda para la siguiente pasada.
   */
  function compact(announce) {
    if (loading || stretching || !pruning()) return;
    sweep();
    if (!spare.size) return;
    const tip = kernel.height;
    const changes = new Map(), later = [];
    let bytes = 0;
    for (const at of spare) {
      if (at >= lines.length) continue;
      if (at + 1 >= tip) { later.push(at); continue; } // el propio bloque de la punta
      const rec = JSON.parse(lines.get(at));
      let dirty = false;
      rec.block.txs = rec.block.txs.map((tx, j) => {
        if (!hasZip(tx)) return tx;
        const h = declaredZip(tx), accepted = !!rec.fx.receipts[j]?.ok;
        if (accepted && !h) return tx; // ver noteZips
        if (accepted && zips.live(h)) { push(carriers, h, at); return tx; } // ha vuelto a hacer falta
        if (accepted && !(diedAt.get(h) < tip)) { later.push(at); return tx; } // dejó de hacer falta en la punta: aún no
        dirty = true; bytes += tx.blob.length;
        return withoutZip(tx);
      });
      if (!dirty) continue;
      if (!sameBlock(rec.block)) { log(`libro: no se retira nada del bloque ${rec.block.height}: al quitarle un zip dejaría de tener su huella`); continue; }
      changes.set(at, writeLine(rec.block, rec.commit, rec.fx));
    }
    spare.clear();
    for (const at of later) spare.add(at);
    if (!changes.size) return;
    lines.rewrite((i) => changes.get(i));
    if (announce) log(`libro: retirados los zips de versiones superadas de ${changes.size} bloque(s) (${Math.round(bytes / 1024)} KB); queda su huella`);
  }

  // ── Borrado: limpiar el disco ─────────────────────────────────────────────
  // Cuando los stakers ordenan borrar un contenido, el núcleo lo saca del estado. Aquí se elimina de todo lo demás
  // que guarda este nodo: de las actas de los bloques anteriores, de las operaciones que lo escribieron y, si es
  // una app, de sus zips. De cada cosa borrada queda su huella, con la que el bloque sigue pudiendo comprobarse.
  // Solo alcanza a contenido de apps (protectedKey): la contabilidad no se toca nunca.
  let loading = false; // mientras se carga el libro, los borrados se apuntan y se limpian juntos al terminar
  let stretching = false; // y mientras se incorpora un tramo sincronizado (ver `takeStretch`), lo mismo
  const pendingScrubs = [];
  let scrubRetryAt = 0; // no antes de cuándo se reintenta una limpieza que falló
  // Limpia lo que haya pendiente. Una orden de borrado es una obligación: si no se puede cumplir ahora (reescribir el
  // libro necesita sitio para una copia), NO se pierde: sigue apuntada y se reintenta. Entretanto el contenido ya no
  // está en el estado ni lo sirve la API; lo que falta es quitarlo del fichero de este nodo, y se dice.
  function runScrubs(announce) {
    if (!pendingScrubs.length) return;
    try { scrub([...pendingScrubs], announce); pendingScrubs.length = 0; } catch (e) {
      scrubRetryAt = Date.now() + 60_000;
      log(`borrado: NO se ha podido limpiar de este nodo un contenido que los stakers ordenaron borrar (${e.message}). Sigue en el fichero del libro; se reintentará cada minuto y al arrancar. Comprueba que el disco tiene sitio.`);
    }
  }
  // batch: [{ targets, upTo, pos }]. Una orden alcanza a lo escrito ANTES de ella, y nada más: los bloques anteriores
  // al suyo enteros (`upTo` es el número de bloques hasta el suyo incluido) y, dentro del suyo, solo las operaciones
  // que van delante (`pos` es el lugar de la orden en su bloque). Lo que se escribe después de la orden, aunque sea en
  // su mismo bloque y sobre el mismo dato, es contenido nuevo y vivo: el núcleo no lo saca del estado, y este nodo no
  // puede quitarlo de su libro. Antes se limpiaba el bloque de la orden entero: una operación que escribía sobre el
  // dato señalado detrás de la orden, en su mismo bloque, quedaba limpiada en el libro y viva en el estado, y el nodo
  // no volvía a arrancar («hay datos borrados sin una orden que lo justifique»). Cualquiera podía provocarlo
  // enviando una escritura mientras la orden se votaba (lo encontró test/acta.js).
  function scrub(batch, announce) {
    const jobs = batch.map(({ targets, upTo, pos }) => {
      const keys = new Set(), stores = [], services = new Set();
      for (const t of targets) {
        if (t.kind === 'record') keys.add(`${t.id}/${t.key}`); else if (t.kind === 'store') stores.push(t.id + '/'); else if (t.kind === 'service') services.add(t.id);
      }
      return { upTo, pos, services, ids: [...new Set(targets.map((t) => t.id))], hit: (k) => !protectedKey(k) && (keys.has(k) || stores.some((x) => k.startsWith(x))) };
    });
    const top = Math.min(lines.length, Math.max(0, ...jobs.map((j) => j.upTo)));
    const changes = new Map();
    const gone = new Set();
    for (let i = 0; i < top; i++) {
      const line = lines.get(i);
      const act = jobs.filter((j) => i < j.upTo && j.ids.some((id) => line.includes(id)));
      if (!act.length) continue;
      // Las órdenes que alcanzan a este bloque entero (es anterior al suyo) y las que solo alcanzan a su principio.
      const whole = act.filter((j) => i < j.upTo - 1);
      const hitWrite = (k) => whole.some((j) => j.hit(k));
      const reaches = (j, at) => i < j.upTo - 1 || at < j.pos;
      const rec = JSON.parse(line);
      let dirty = false;
      // El acta lleva el valor FINAL de cada dato en el bloque. En el bloque de la propia orden, un dato señalado que
      // acaba con valor lo recibió después de ella (la orden lo dejó sin ninguno): no se toca.
      rec.fx.writes = rec.fx.writes.map(([k, v]) => (typeof v === 'string' && hitWrite(k) ? (dirty = true, [k, { h: sha256(v) }]) : [k, v]));
      rec.block.txs = rec.block.txs.map((tx, j) => {
        const r = rec.fx.receipts[j];
        const hit = (k) => act.some((job) => reaches(job, j) && job.hit(k));
        if (!tx.erased && tx.service !== K.ROOT && (r.w ?? []).some(hit)) {
          dirty = true;
          rec.fx.receipts[j] = redactReceipt(r);
          const seen = index.txs.get(r.tx);
          if (seen) { seen.tx = redactTx(tx); seen.receipt = { ...rec.fx.receipts[j], events: rec.fx.receipts[j].moves }; }
          return redactTx(tx);
        }
        if (hasZip(tx) && tx.service === K.ROOT && tx.method === 'deploy' && act.some((j2) => reaches(j2, j) && j2.services.has(r.result?.service))) {
          dirty = true;
          gone.add(tx.args.codeHash);
          return withoutZip(tx);
        }
        return tx;
      });
      // Esto corre al confirmar un bloque: no puede detener el nodo. Si una línea dejara de tener su huella al
      // limpiarla, se deja como está y se avisa: es preferible un contenido sin limpiar a un libro que no cuadra.
      if (dirty && !sameBlock(rec.block)) { log(`borrado: NO se ha podido limpiar el bloque ${rec.block.height} de este nodo (al limpiarlo dejaría de tener su huella); su contenido sigue en el fichero del libro`); continue; }
      if (dirty) changes.set(i, writeLine(rec.block, rec.commit, rec.fx));
    }
    // Un zip solo desaparece si ya no hace falta: lo decide lo mismo que decide la poda (ADR 0055), que cuenta la
    // versión vigente y la anterior de cada app y las propuestas abiertas. Antes se miraba aquí solo la vigente.
    for (const h of gone) if (!zips.live(h)) { kernel.blobs.delete(h); blobStore.drop(h); }
    if (changes.size) {
      lines.rewrite((i) => changes.get(i));
      if (announce) log(`borrado: contenido eliminado de este nodo por orden de los stakers (${changes.size} bloque(s) limpiados)`);
    }
  }
  const eraseOrders = (block, exec) => exec.receipts.flatMap((r, i) => (r.ok && block.txs[i].service === K.ROOT ? (r.events ?? []).filter((e) => e?.type === 'erase' && Array.isArray(e.targets)).map((e) => ({ targets: e.targets, pos: i })) : []));

  // Lo que falta en la copia de este nodo tiene que estar justificado por una orden de borrado. Si no lo está, la
  // copia está incompleta o manipulada, y el nodo no la da por buena.
  function unjustified(k = kernel, recs = lines, audit = zips) {
    if (k.tombs() > 0) return 'hay datos borrados sin una orden que lo justifique';
    // Un hueco lo justifica una orden POSTERIOR a él, la misma regla con la que se limpia (`scrub`): una orden alcanza
    // a lo escrito antes de ella y a nada más. Antes bastaba con que existiera una orden sobre ese dato, de cuando
    // fuera: tras una orden, una copia a la que le faltara contenido escrito DESPUÉS pasaba por buena. La orden deja
    // anotada su hora, que es la de su bloque (root: `erased:…` = { case, time }); dos bloques nunca tienen la misma.
    const orderTime = (key) => {
      const i = key.indexOf('/'); const store = key.slice(0, i);
      const times = [k.get(K.ROOT, `erased:record:${store}:${key.slice(i + 1)}`), k.get(K.ROOT, `erased:store:${store}`)].map((f) => f?.time).filter(Number.isSafeInteger);
      return times.length ? Math.max(...times) : -1;
    };
    // En el bloque de la propia orden: el lugar de la última operación que ordena borrar ese dato (-1 si ninguna).
    const orderPos = (block, fx, key) => {
      const i = key.indexOf('/'); const store = key.slice(0, i), rest = key.slice(i + 1);
      let pos = -1;
      fx.receipts.forEach((r, j) => { if (r?.ok && block.txs[j]?.service === K.ROOT) for (const e of r.events ?? []) if (e?.type === 'erase' && Array.isArray(e.targets) && e.targets.some((t) => t?.id === store && (t.kind === 'store' || (t.kind === 'record' && t.key === rest)))) pos = j; });
      return pos;
    };
    for (const line of recs) {
      if (!line.includes('"erased":true') && !line.includes('{"h":"')) continue;
      const { block, fx } = JSON.parse(line);
      // El valor final de un dato en un bloque: en el de la propia orden, si acaba con valor es que se escribió después.
      for (const [key, v] of fx.writes) if (v && typeof v === 'object' && !(block.time < orderTime(key))) return `bloque ${block.height}: falta el dato ${key} sin una orden de borrado posterior`;
      for (let j = 0; j < block.txs.length; j++) {
        const tx = block.txs[j], r = fx.receipts[j];
        if (tx.erased && !(r.w ?? []).some((key) => { const t = orderTime(key); return block.time < t || (block.time === t && j < orderPos(block, fx, key)); })) return `bloque ${block.height}: falta una operación sin una orden de borrado posterior`;
      }
    }
    // Los zips que faltan (ADR 0055) no se buscan aquí releyendo el libro: los lleva contados `audit`, que se alimentó
    // con cada bloque de ESTA copia al validarlo (`Zips.feed`). Un zip puede faltar si hay orden de borrado de su
    // app, si su operación falló, o si su huella dejó de hacer falta en ese bloque o después.
    return audit.verdict((service) => typeof service === 'string' && !!k.get(K.ROOT, `erased:service:${service}`), audit.prunes(k.height));
  }

  // Guardar un bloque no puede quedarse a medias. Son varios pasos (el libro, el estado, los índices, los zips), y si
  // uno falla —el disco sin sitio— el proceso ya no sabe en qué punto está: lo único seguro es detenerse, SIEMPRE y
  // por un solo sitio, lo llame quien lo llame. Al arrancar todo se rehace desde el libro. Antes el fallo subía a
  // quien había llamado, y quien atiende los mensajes de otros nodos lo tomaba por «mensaje mal formado» y seguía: el
  // consenso confirmaba otra vez el mismo bloque, la línea se escribía dos veces y el nodo dejaba de firmar sin
  // avisar y no volvía a arrancar (ronda 34). Limpiar un borrado y podar NO son parte de guardar: reescriben el
  // fichero entero, pueden fallar sin que el bloque valga menos, y se reintentan (`runScrubs`, `compact`).
  function halt(what, e) {
    log(`NODO DETENIDO: ${what} (${e?.message ?? e}). El nodo se para en vez de seguir con algo a medias. ${environmentHint(e)}: retomará desde su libro.`);
    // Sale con 0: «ha parado porque ha querido». El lanzador entonces ni lo relanza (sería un bucle contra un disco
    // lleno) ni culpa a la versión del programa. Con cualquier otro código, a poco de arrancar, el lanzador daba la
    // versión por rota y volvía a la anterior, que con el disco lleno no se detiene: se estropea (ronda 35). El
    // lanzador en marcha es el del programa con que se instaló el nodo y no se actualiza solo: la parada tiene que
    // decirse con un código que ese ya entienda.
    process.exit(0);
  }
  function commit(block, exec, cm, persist = true) {
    try { store(block, exec, cm, persist); } catch (e) { halt(`no se ha podido guardar el bloque ${block.height}`, e); }
  }
  function store(block, exec, cm, persist) {
    // El libro antes que el estado: si la línea no se puede escribir, en memoria no ha cambiado nada.
    // Lo que se guarda no es lo que llegó, sino el bloque ya validado, escrito por este nodo en la forma única de una
    // línea (src/wire.js, `writeLine`): ni el orden de las claves ni un campo de más los elige quien lo propuso.
    if (persist) lines.append(writeLine(block, cm, exec.fx)); // al cargar, la línea ya está en el fichero
    kernel.commit(block, exec, cm);
    indexBlock(block, exec, cm);
    // Los zips de las apps publicadas en este bloque pasan a disco: en memoria queda solo su lógica.
    // Solo los de una publicación o una propuesta de versión (las únicas operaciones cuyo zip valida el núcleo), y
    // solo si los bytes adjuntos tienen exactamente esa huella: offload lo comprueba antes de escribir nada.
    for (const tx of block.txs) {
      if (typeof tx.blob !== 'string' || tx.erased || tx.service !== K.ROOT) continue;
      const codeHash = tx.method === 'deploy' ? tx.args?.codeHash : tx.method === 'propose' && tx.args?.kind === 'upgrade' ? tx.args?.data?.codeHash : null;
      // No es parte de guardar el bloque: el zip ya está en la línea del libro, y esto es su copia en la carpeta de
      // zips. Si no se puede escribir (sin sitio, sin descriptores libres: lo segundo se provoca desde fuera), se
      // queda en memoria y se pasa a disco al arrancar; el nodo no se detiene por ello.
      if (typeof codeHash === 'string' && RE.hash.test(codeHash)) try { blobStore.offload(kernel.blobs.get(codeHash), codeHash, () => Buffer.from(tx.blob, 'base64')); } catch (e) { log(`zips: no se ha podido pasar a disco el de ${codeHash.slice(0, 12)}… (${e.message}); se queda en memoria`); }
    }
    // Índice de dominios comprobados: se actualiza con lo que este bloque escribe.
    if (!loading) for (const [k, v] of exec.W) if (k.startsWith(DOMOK)) noteDomok(k.slice(DOMOK.length), v !== null && !(typeof v === 'string' && v.startsWith('\u0000')));
    // Comprobaciones de dominio pedidas en este bloque (solo en vivo: no al cargar ni al ponerse al día).
    if (persist && Date.now() - block.time < 600_000) {
      exec.receipts.forEach((r, i) => { if (r.ok && block.txs[i].service === K.ROOT) for (const e of r.events ?? []) if (e?.type === 'domcheck' && typeof e.domain === 'string') onDomainCheck(e.domain, e.wallet); });
    }
    noteZips(block, exec);
    const orders = eraseOrders(block, exec);
    for (const { targets, pos } of orders) pendingScrubs.push({ targets, pos, upTo: lines.length });
    if (orders.length && !loading && !stretching) runScrubs(true); // al cargar y al incorporar un tramo, todas juntas al terminar
    prune(block);
    for (const r of exec.receipts) { waiters.get(r.tx)?.forEach((fn) => fn()); waiters.delete(r.tx); }
    if (persist) log(`bloque #${block.height} · ${block.txs.length} op · ronda ${cm.round} · ${cm.sigs.length}/${kernel.prevValidators.size} firmas`);
    // ¿Hay una versión del software que instalar? Solo en vivo: ni al cargar el libro ni mientras se pone al día
    // (ahí el estado es antiguo; al terminar lo mira el temporizador). La comprobación no bloquea ni lanza.
    if (persist && !syncing) updater?.check();
  }

  {
    const rootZip = Buffer.from(kernel.genesis.rootBlob, 'base64');
    blobStore.offload(kernel.blobs.get(sha256(rootZip)), sha256(rootZip), () => rootZip);
    let droppedTip = false; // en este arranque se ha descartado el último bloque del libro (reparación)
    // Reparación anotada antes de apagarse (ver repair.js): se quita del libro el último bloque, si sigue siendo
    // ese, antes de cargar nada. El tope (`floor`) se conserva para siempre.
    if (repair.drop) {
      const probe = new Book(blocksFile);
      let lastLine = null;
      probe.load((text) => { lastLine = text; });
      let last = null;
      try { last = JSON.parse(lastLine).block; } catch { /* libro vacío o ilegible: lo dirá la carga normal */ }
      if (last && last.height === repair.drop && last.hash === repair.hash) {
        droppedTip = true;
        probe.dropLast();
        log(`reparación: descartado el bloque ${repair.drop} de este nodo, que la red no siguió; se vuelve a sincronizar`);
      }
      repair = { floor: repair.floor };
      writeRepair(dir, repair);
    }
    // Un tramo que quedó a medio incorporar (ver `takeStretch`): el proceso murió entre guardar sus primeros bloques y
    // los últimos. Esos bloques pueden tener huecos cuya orden de borrado venía más adelante, en lo que no llegó a
    // guardarse; se quitan y se vuelven a pedir a la red. Solo si de verdad quedó a medias: con el tramo entero en el
    // libro no se toca nada.
    const half = readStretch();
    if (half) {
      const probe = new Book(blocksFile);
      probe.load(() => {});
      if (probe.length > half.keep && probe.length < half.upTo) {
        log(`sincronización: el nodo se apagó mientras incorporaba los bloques ${half.keep + 1} a ${half.upTo} (guardó hasta el ${probe.length}); se descartan los de ese tramo y se vuelven a pedir`);
        probe.cut(half.keep);
      }
      probe.close();
      fs.rmSync(stretchMark, { force: true });
    }
    fs.rmSync(stretchFile, { force: true }); // lo descargado y aún no comprobado no vale nada tras un reinicio
    loading = true;
    let lineNo = 0;
    const reformed = new Map(); // líneas que no estaban en la forma única (un libro escrito por una versión anterior)
    let healed = 0;             // y, de ellas, las que traían un acta que no era la de su bloque
    lines.load((text) => {
      lineNo += 1;
      let rec;
      try { rec = JSON.parse(text); } catch { throw new Error(`el libro de este nodo (${blocksFile}) tiene la línea ${lineNo} ilegible. No se arranca con un libro dañado: restaura una copia o borra el fichero para volver a sincronizar desde la red.`); }
      const { block, commit: cm, fx } = rec;
      const before = kernel.results;
      const exec = kernel.validate(block, { checkTime: false, fx });
      commit(block, exec, cm, false);
      // El acta guardada de un bloque que se ha vuelto a ejecutar no la ha mirado nadie: lo comprobado es la
      // ejecución. Pero el día que a ese bloque se le quite algo (un borrado, la poda), esa acta será lo único con
      // que comprobarlo. Se contrasta ahora, mientras este nodo aún sabe calcular la buena: si no es la que firmó el
      // bloque (disco dañado, o escrita por una versión con un fallo), se sustituye por la recién calculada.
      let sound = true;
      if (!exec.replayed) try { sound = resultsOf(before, fx) === block.results; } catch { sound = false; }
      if (!sound) healed += 1;
      // Ya validada: si la escribió una versión que guardaba los bloques como los recibía y no está en la forma
      // única, se reescribe. Así lo que este nodo sirve a otros está siempre en esa forma.
      if (!sound || !inLineForm(rec)) reformed.set(lineNo - 1, writeLine(block, cm, sound ? fx : exec.fx));
    });
    loading = false;
    lines.open(); // abierto desde ahora y para siempre: guardar un bloque no abre nada
    if (reformed.size) { lines.rewrite((i) => reformed.get(i)); log(healed ? `libro: ${healed} bloque(s) tenían guardada un acta que no era la suya; se ha sustituido por la que este nodo acaba de calcular al volver a ejecutarlos` : `libro: ${reformed.size} bloque(s) reescritos en la forma única (los guardó una versión anterior tal como le llegaron)`); }
    runScrubs(false); // también termina un borrado que quedó a medias
    for (const { key } of kernel.list(K.ROOT, 'domok:', 1e9)) noteDomok(key.slice(6), true); // un solo recorrido, al arrancar
    const why = unjustified();
    // Si en este arranque se descartó el último bloque (reparación) y ahora la copia no vale, es que este nodo quitó
    // algo apoyándose en ese bloque: un borrado ordenado que venía en él, o un zip que con él dejaba de hacer falta
    // (ronda 27). Lo quitado no se puede rehacer aquí, pero la red lo tiene: hay un bloque distinto en esa altura,
    // firmado por más de dos tercios y con otro encima, que es por lo que se reparó. Se aparta el fichero, sin
    // borrarlo, y se vuelve a pedir el libro entero: lo mismo que el mensaje de abajo le pide al operador.
    if (why && droppedTip) {
      const aside = `${blocksFile}.apartado-${Date.now()}`;
      lines.close();
      fs.renameSync(blocksFile, aside);
      log(`reparación: tras descartar el último bloque, la copia de este nodo ya no es válida (${why}). Se aparta en ${aside}, sin borrarla, y se vuelve a pedir el libro entero a la red.`);
      process.exit(75);
    }
    // No se arranca con ella y no se borra: es del operador. Se dice exactamente qué hacer.
    if (why) throw new Error(`la copia del libro de este nodo no es válida: ${why}. A ${blocksFile} le falta contenido que ninguna orden de borrado de la red justifica (se sincronizó de un nodo que la servía recortada, con una versión del programa anterior a la que lo impide, o el fichero se ha tocado). El nodo no arranca con esa copia y no borra nada. Para recuperarlo, con el nodo parado: 1) aparta el fichero, sin borrarlo:  mv "${blocksFile}" "${blocksFile}.apartado"  2) arranca el nodo: volverá a pedir el libro entero a sus pares («peers» en config.json) y lo comprobará bloque a bloque. Hazlo solo si otros nodos de la red tienen el libro; si este fuera el único, restaura una copia de seguridad. Cuando esté al día, puedes borrar el fichero apartado.`);
    // La poda, ya con la copia dada por buena: lo que quedara por quitar. Si no se puede (disco lleno: reescribir
    // necesita sitio para una copia), el nodo arranca igual: podar es ahorrar, no una condición para funcionar.
    try { compact(true); } catch (e) { log(`libro: no se pudieron retirar los zips de versiones superadas (${e.message}); se reintentará`); }
  }

  let stakeCache = { height: -1, view: null };
  // ── Cola de operaciones ───────────────────────────────────────────────────
  // La FORMA que tiene que tener una operación para estar en la cola: lo que depende solo de ella y de la versión de
  // las reglas que regirá en el bloque siguiente. Devuelve el código del rechazo, o null. Es una sola puerta, y la
  // cola la vuelve a pasar entera cuando esa versión cambia (`poolGate`).
  function shape(tx) {
    if (!tx || typeof tx !== 'object' || !RE.wallet.test(tx.from) || !RE.method.test(tx.method) || typeof tx.service !== 'string' || !tx.args || typeof tx.args !== 'object' || Array.isArray(tx.args)) return 'bad_tx';
    if (tx.blob !== undefined && typeof tx.blob !== 'string') return 'bad_tx';
    if (kernel.nextProtocol() >= 7 && !RE.service.test(tx.service)) return 'bad_tx'; // desde la 7, lo mismo que exige el núcleo para entrar en un bloque
    if (tooDeep(tx.args, K.MAX_DEPTH)) return 'bad_tx'; // este nodo no admite ni difunde operaciones anidadas sin medida
    if (tx.value !== undefined && (!Number.isSafeInteger(tx.value) || tx.value <= 0 || tx.service === K.ROOT)) return 'bad_tx';
    return null;
  }
  // Una versión nueva de las reglas puede dejar sin validez operaciones que ya estaban admitidas (la 7: un servicio
  // sin forma de servicio). El nodo que propone las descarta al intentar meterlas en un bloque; los demás no proponen
  // y se las quedaban para siempre: quien enviaba muchas justo antes de la hora llenaba su cola sin pagar nada, y el
  // nodo dejaba de admitir operaciones hasta reiniciar (ronda 33). La cola vuelve a pasar por su puerta cada vez que
  // cambia la versión que regirá en el bloque siguiente; se mira tras cada bloque, en cada latido (la versión
  // cambia por hora, también con la red en reposo) y al admitir.
  // Es UNA revisión, con sus dos partes (forma y, por remitente, números y saldo), y se hace siempre entera: antes la
  // forma se revisaba aquí y lo demás solo tras un bloque, y al quitar una operación las que esa wallet tenía detrás
  // se quedaban sin poder entrar hasta el bloque siguiente (ronda 34). `always`: tras un bloque se revisa aunque la
  // versión no haya cambiado, porque han cambiado números y saldos.
  function poolGate(always = false) {
    const p = kernel.nextProtocol();
    const changed = p !== poolProtocol;
    poolProtocol = p;
    if (changed) for (const [hash, tx] of pool) if (shape(tx) || kernel.tooBig(tx)) pool.delete(hash);
    if (changed || always) settlePool();
  }
  function admit(tx) {
    tx = cleanTx(tx); // los campos que no son de la operación no van firmados: no se guardan ni se difunden
    poolGate();
    const odd = shape(tx);
    if (odd) throw fail(400, odd);
    // El orden es: forma (arriba) → MEDIDA → huella → firma → lo demás. La medida va antes que cualquier trabajo que
    // crezca con el tamaño: calcular la huella ordena todas las claves de la operación, y hacerlo antes de medirla
    // eran segundos de CPU por una petición sin firma (ronda 21). Lo que llega de la red ya viene acotado por la
    // frontera (src/wire.js: no se interpreta más que una operación); aquí se aplica la regla exacta, que pone el
    // núcleo: bytes desde la versión 5, caracteres antes. A partir de aquí todo trabaja sobre 32 KB como mucho.
    if (kernel.tooBig(tx)) throw fail(400, 'tx_too_big');
    if ((tx.blob?.length ?? 0) > kernel.params().maxZipKb * 1024 * 1.4) throw fail(400, 'blob_too_big');
    if ((kernel.slowApps.get(tx.service) ?? 0) > Date.now()) throw fail(429, 'too_slow'); // esa app acaba de resultar demasiado lenta en este nodo
    // La huella antes que la firma: incluye la firma, así que una operación con la misma huella que una ya admitida
    // es esa misma operación, ya comprobada, y no hay que volver a verificarla (los nodos se reenvían lo pendiente).
    const hash = txHash(tx);
    if (pool.has(hash) || index.txs.has(hash)) return { hash, isNew: false };
    // Pedir tokens (versión 4): la única operación que puede firmar una wallet sin saldo. Lo que no cuesta nada a
    // quien lo envía tiene su límite en la entrada: en la cola de este nodo cabe UNA petición, y solo si prosperaría
    // en el bloque siguiente. Lo barato se mira antes que la firma: si ya hay una esperando, o si este nodo ya sabe
    // que en esta altura ninguna prospera, se rechaza sin más trabajo.
    const claim = Kernel.isClaim(tx) && kernel.claimsFree();
    if (claim) {
      const known = claimRefused();
      if (known) throw fail(400, known.code, known.detail);
      for (const t of pool.values()) if (Kernel.isClaim(t)) throw fail(400, 'handout_taken');
    }
    if (!verifyTx(kernel.chain, tx)) throw fail(400, 'bad_signature');
    kernel.trustSig(hash);
    let pending = 0;
    for (const t of pool.values()) if (t.from === tx.from) pending += 1;
    if (pending >= K.MAX_PENDING_PER_WALLET) throw fail(429, 'too_many_pending');
    const expected = kernel.nonce(tx.from) + pending + 1;
    if (tx.nonce !== expected) throw fail(400, 'bad_nonce', { expected });
    if (claim) { const why = claimVerdict(tx); if (why) throw fail(400, why.code, why.detail); } // prospera: no paga comisión ni necesita saldo
    else if (!kernel.freeReport(tx)) {
      // Lo que hay que poder pagar lo dice el núcleo (`due`: comisión máxima + tamaño + zip, lo mismo que exigirá el
      // bloque), más el pago adjunto y lo que ya tiene esa wallet esperando en esta cola: de cada operación en
      // espera, una comisión corriente y su tamaño, que se cobra entero.
      let need = kernel.due(tx) + (tx.value ?? 0);
      for (const t of pool.values()) if (t.from === tx.from) need += kernel.maxFee() + sizeCostOf(t);
      if (kernel.balance(tx.from) < need) throw fail(400, 'cannot_pay_fee', { need });
    }
    if (pool.size >= K.MAX_MEMPOOL) throw fail(503, 'queue_full');
    // Un zip adjunto: solo en las operaciones que lo usan, tiene que ser el que la operación firma, y la cola —que
    // vive en memoria— tiene tope de bytes además de tope de operaciones (uno en espera por wallet).
    if (tx.blob !== undefined) {
      let waiting = 0;
      for (const t of pool.values()) if (t.blob) { if (t.from === tx.from) throw fail(429, 'too_many_pending'); waiting += t.blob.length; }
      if (waiting + tx.blob.length > K.MAX_MEMPOOL_BLOB_BYTES) throw fail(503, 'queue_full');
      const problem = kernel.blobProblem(tx);
      if (problem) throw fail(400, problem);
    }
    pool.set(hash, tx);
    return { hash, isNew: true };
  }
  // ¿Prosperaría esta petición de tokens en el bloque siguiente? Lo dicen las reglas, ejecutadas por el núcleo
  // (kernel.claimProblem): null si sí; si no, { code, detail }. Ejecutarlas cuesta unos milisegundos, y pedir es
  // gratis: para que nadie pueda hacer trabajar al nodo a base de peticiones que no van a prosperar, un «no» que no
  // depende de quién pide (ajuste a 0, intervalo sin cumplir, fondo corto, red parada) se recuerda mientras no cambie
  // el estado (misma altura) ni llegue la hora en que dejaría de ser cierto. Es una caché de la respuesta de las
  // reglas en la cola de ESTE nodo, no otra copia de las reglas: la validez en un bloque la decide siempre el núcleo.
  const CLAIM_NO = ['handout_off', 'handout_wait', 'handout_empty', 'halted', 'no_method']; // los «no» que dan las reglas o el núcleo sin mirar quién pide
  function claimRefused() {
    if (!claimNo || claimNo.height !== kernel.height) return null;
    if (claimNo.until !== undefined && Math.max(Date.now(), kernel.time + 1) >= claimNo.until) return null;
    return { code: claimNo.code, ...(claimNo.detail ? { detail: claimNo.detail } : {}) };
  }
  function claimVerdict(tx) {
    const why = kernel.claimProblem(tx);
    if (why && CLAIM_NO.includes(why.code)) claimNo = { height: kernel.height, until: Number.isSafeInteger(why.detail?.until) ? why.detail.until : undefined, code: why.code, detail: why.detail };
    return why;
  }
  // Una petición que deja la cola sin haber entrado en un bloque: quien espera la respuesta la recibe ya, con el motivo.
  function dropClaim(hash, why) {
    pool.delete(hash);
    waiters.get(hash)?.forEach((fn) => fn(why));
    waiters.delete(hash);
  }
  const mempool = {
    get size() { return pool.size; },
    list: () => [...pool.values()],
    drop: (txs) => { for (const tx of txs) { const hash = txHash(tx); if (Kernel.isClaim(tx) && kernel.claimsFree()) dropClaim(hash, claimVerdict(tx) ?? { code: 'handout_taken' }); else pool.delete(hash); } },
  };

  // ── Red entre nodos (HTTP, mejor esfuerzo) ────────────────────────────────
  // El mensaje se escribe una vez para todos los pares, y su respuesta no se lee: no dice nada que haga falta.
  // Cada par tiene su cola (`relay`): el mismo mensaje no espera dos veces, y lo que ya no sirve no se envía (una
  // operación que ya no está pendiente; un mensaje del consenso de una altura ya cerrada).
  const relays = relay({ send: (p, body, vote) => fetchBytes(`${p}/_/p2p/msg`, { body, discard: true, lane: vote ? 'vote' : 'push' }) });
  const gossip = (msg, hash) => {
    if (!peers.size) return;
    const body = JSON.stringify(msg);
    const isTx = msg.t === 'tx';
    const key = (isTx ? hash ?? msg.tx?.sig : msg.sig) ?? body;
    const live = isTx ? (hash ? () => pool.has(hash) : undefined) : () => !(msg.height <= kernel.height);
    for (const p of peers) relays.put(p, key, body, { first: !isTx, live });
  };

  let syncing = false;
  const junk = (why) => Object.assign(new Error(why), { junk: true }); // datos que un nodo honrado no serviría
  const askBlocks = async (peer, from) => blockReader(await fetchBytes(`${peer}/_/p2p/blocks?from=${from}`, { timeout: 15_000, maxBytes: SYNC_REPLY }));
  // Autentica una línea ANTES de interpretar su bloque. De sus bytes ya se han leído la huella que dice tener y sus
  // firmas (src/wire.js); aquí se exige que más de 2/3 del stake firmen esa huella y, solo entonces, se interpreta el
  // bloque y se comprueba que su huella es esa. Quien no tiene esas firmas no consigue que se interprete nada.
  function authentic(line, k, validators = k.validators) {
    let cm, signed = false;
    try { cm = line.commit(); signed = k.verifyCommit(line.hash, line.height, cm, validators); } catch { /* firmas mal formadas */ }
    if (!signed) throw junk(`bloque ${line.height} sin firmas válidas`);
    const block = line.block();
    // Lo leído de los bytes (con lo que se han comprobado las firmas) y lo interpretado tienen que decir lo mismo: no
    // se autentica un valor y se usa otro. Y la huella de lo interpretado tiene que ser esa.
    let same = false;
    try { same = block.hash === line.hash && block.height === line.height && block.prev === line.prev && blockHash(block) === line.hash; } catch { /* bloque mal formado */ }
    if (!same) throw junk(`bloque ${line.height} sin firmas válidas`);
    return { block, commit: cm };
  }
  // Un tramo con contenido que falta. Cuando un bloque no se puede volver a ejecutar (le falta contenido borrado, o lo
  // lee) se aplica desde el acta del otro nodo: es el ÚNICO caso en que se toma de él algo que este nodo no ha
  // calculado. Un hueco solo es legítimo si más adelante hay una orden de borrado que lo ampare, y eso no se sabe hasta
  // ver el resto. Así que desde ese bloque NO se guarda nada en el libro: todo lo que ofrece ese nodo se comprueba
  // SEGÚN LLEGA sobre un núcleo aparte (cada bloque, firmado por más de 2/3 del stake antes de interpretarlo) y se
  // deja, ya en la forma en que se guardaría, en un fichero aparte. Al acabar se mira si cada hueco tiene su orden
  // —sobre ESE fichero—, y solo entonces se incorpora al libro ESE fichero, entero.
  //
  // Lo que se comprueba es exactamente lo que se guarda (ADR 0052). Antes, la comprobación VOLVÍA A PEDIR los bloques
  // al mismo nodo y miraba esa segunda descarga, mientras al libro iba la primera: un servidor sin stake que respondía
  // recortado a una petición y entero a la otra dejaba a este nodo con una copia sin su contenido (ronda 23). Dos
  // lecturas de algo ajeno son dos cosas distintas. Aquí no hay segunda lectura: cada altura se pide UNA vez, los bytes
  // recibidos son los que se comprueban, y lo anterior al tramo se lee del libro propio.
  //
  // Incorporar el tramo es de una vez también ante un apagón: se anota antes en disco (`tramo.json`) qué bloques se van
  // a añadir; si el proceso muere a medias, al arrancar se quitan los que llegó a escribir (un hueco sin su orden
  // dejaría un libro que este nodo rechaza) y se vuelven a pedir. Los borrados que ordene el tramo se aplican al
  // terminar, no por el camino: así lo que había antes del tramo no cambia hasta que el tramo está entero en disco.
  async function takeStretch(peer, batch, first) {
    const base = kernel.height;
    const k = kernel.fork();
    const audit = zips.clone(); // la cuenta de los zips: la del libro propio, y encima cada bloque del tramo
    fs.rmSync(stretchFile, { force: true });
    const staged = new Book(stretchFile);
    try {
      for (let reader = batch, line = first; ;) {
        let got = false;
        for (; line && line.height === k.height + 1; line = reader.next()) {
          if (line.prev !== k.lastHash) throw junk(`su bloque ${line.height} no continúa su propio bloque ${line.height - 1}`);
          const { block, commit: cm } = authentic(line, k);
          const exec = k.validate(block, { checkTime: false, fx: line.fx, received: true });
          k.commit(block, exec, cm);
          audit.feed(block, exec.fx);
          staged.append(writeLine(block, cm, exec.fx));
          got = true;
        }
        if (!got) break;
        reader = await askBlocks(peer, k.height + 1); // lo que sigue: alturas que aún no se le han pedido
        line = reader.next();
      }
      const why = unjustified(k, (function* all() { yield* lines; yield* staged; })(), audit);
      if (why) { peers.delete(peer); throw new Error(`su copia tiene huecos sin orden de borrado (${why}); se descarta y se deja de sincronizar con él`); }
      // Mientras llegaba el resto, el consenso puede haber confirmado un bloque: lo comprobado ya no parte de donde
      // está este nodo. No se incorpora nada; el latido siguiente vuelve a empezar.
      if (kernel.height !== base || lines.length !== base) throw new Error('mientras se comprobaba su copia este nodo ha avanzado; se vuelve a intentar');
      writeAtomic(stretchMark, JSON.stringify({ keep: base, upTo: k.height }));
      stretching = true;
      try {
        // Sin pausas: nada más puede pasar en este nodo entre el primer bloque del tramo y el último.
        for (const text of staged) {
          const { block, commit: cm, fx } = JSON.parse(text);
          commit(block, kernel.validate(block, { checkTime: false, fx }), cm);
        }
        lines.flush();
      } catch (e) {
        // No debería pasar (son los mismos bloques, ya validados sobre el mismo estado). Si pasa, este proceso tiene en
        // memoria medio tramo: se detiene, y al arrancar lo deshará con la marca que dejó en disco.
        log(`NODO DETENIDO: no se pudo incorporar un tramo ya comprobado (${e.message}). Al arrancar de nuevo descartará lo que quedó a medias y volverá a sincronizar.`);
        process.exit(75);
      } finally { stretching = false; }
      // El tramo ya está en el libro: el consenso se pone en la altura nueva ANTES de nada que toque el disco (quitar
      // la marca, limpiar, podar). Si algo de eso fallaba antes, un validador se quedaba en marcha, al día y sin
      // firmar (ronda 35). La marca, si no se puede quitar, la retira el siguiente arranque, que ve el tramo entero.
      consensus.reset();
      try { fs.rmSync(stretchMark, { force: true }); } catch { /* ver arriba */ }
      runScrubs(true);
      try { compact(true); } catch (e) { log(`libro: no se pudieron retirar los zips de versiones superadas (${e.message}); se reintentará`); }
      log(`sincronización: incorporados los bloques ${base + 1} a ${kernel.height}, a los que les falta contenido (borrado por orden de los stakers, o zips de versiones superadas), tras comprobar que cada hueco está justificado`);
    } finally {
      staged.close();
      fs.rmSync(stretchFile, { force: true });
    }
  }
  // El otro nodo va por una rama que no continúa el último bloque de este. Si cumple las condiciones de repair.js,
  // se anota la reparación y el nodo se detiene: al arrancar quitará ese bloque y seguirá a la red.
  async function considerRepair(peer) {
    const tip = kernel.height;
    if (tip < 1) return;
    const offered = await askBlocks(peer, tip);
    const mine = JSON.parse(lines.get(tip - 1)).block;
    // Quién validaba la altura del último bloque: el conjunto con que este nodo aceptó el suyo.
    const signed = (hash, height, cm) => { try { return kernel.verifyCommit(hash, height, cm, kernel.prevValidators); } catch { return false; } };
    // Lo que ofrece para esa altura y la siguiente, cada bloque autenticado antes de interpretarlo (igual que al
    // sincronizar): sin las firmas de 2/3 de quienes validaban, no hay alternativa que mirar.
    const take = (h) => { const line = offered.next(); return line && line.height === h ? authentic(line, kernel, kernel.prevValidators) : undefined; };
    const a = take(tip);
    // Dice tener, en la altura de este nodo, el mismo bloque que este nodo… y a continuación uno que no parte de él.
    // Eso no es otra rama: es una respuesta que un nodo honrado no daría (y se trata como tal: ver syncFrom).
    if (a && a.block.hash === mine.hash) throw junk(`su bloque ${tip + 1} no continúa su propio bloque ${tip}`);
    const b = a && take(tip + 1);
    const why = repairVerdict({ mine, tip, floor: repair.floor, a, b, hashOf: blockHash, signed });
    if (why) { log(`el nodo ${peer} va por otra rama y no se le sigue: ${why}`); return; }
    repair = { floor: tip, drop: tip, hash: mine.hash, at: Date.now() };
    writeRepair(dir, repair);
    log(`NODO DETENIDO PARA REPARARSE: su bloque ${tip} no es el que siguió la red (hay otro con firmas de más de 2/3 y un bloque encima). Al arrancar de nuevo lo descartará y volverá a sincronizar.`);
    process.exit(75);
  }
  async function syncFrom(peer) {
    if (syncing) return;
    syncing = true;
    try {
      for (;;) {
        const asked = kernel.height + 1;
        const ask = () => askBlocks(peer, asked);
        const batch = await ask().catch((e) => { if (e.junk) throw e; return ask(); }); // aplicar un lote lleva segundos y la conexión puede haber caducado
        let progressed = false;
        for (let line; (line = batch.next());) {
          // Lo que se pidió es el bloque siguiente al último de este nodo. Si mientras llegaba la respuesta el consenso
          // ha confirmado uno, se vuelve a pedir; en cualquier otro caso, una línea que no toca termina el lote. (No
          // se salta: saltar una línea es recorrerla, y aún no se sabe de quién es.)
          if (line.height !== kernel.height + 1) { progressed = kernel.height + 1 !== asked; break; }
          if (line.prev !== kernel.lastHash) { await considerRepair(peer); throw new Error(`su bloque ${line.height} no continúa el último de este nodo`); }
          const { block, commit: cm } = authentic(line, kernel);
          const exec = kernel.validate(block, { checkTime: false, fx: line.fx, received: true });
          // No se ha podido volver a ejecutar: desde aquí es un tramo que se comprueba entero antes de guardar nada de
          // él (`takeStretch`), con estos mismos bytes y lo que siga. Después se continúa pidiendo desde donde quede.
          if (exec.replayed) { await takeStretch(peer, batch, line); progressed = true; break; }
          commit(block, exec, cm);
          consensus.reset();
          progressed = true;
        }
        if (!progressed) break;
      }

    } catch (e) {
      log(`sincronización con ${peer} fallida: ${e.message}`);
      // Lo que sirvió no era un libro (mal formado, desmedido o sin las firmas que dice): a ese nodo no se le vuelve
      // a pedir en un minuto. Medir su respuesta es poco trabajo, pero no hay por qué repetirlo en cada latido. Un
      // corte de red o un nodo que va por otra rama no cuentan: eso le pasa también a un nodo honrado.
      if (e.junk || e instanceof SyntaxError) { if (distrust.size > 256) distrust.clear(); distrust.set(peer, Date.now() + 60_000); }
      // La red va por una versión de las reglas que este programa no conoce: volver a pedir no lo arregla (solo
      // actualizar el programa), y cada intento descarga y comprueba el mismo tramo. Se espera diez minutos.
      if (e.unsupportedProtocol) { if (distrust.size > 256) distrust.clear(); distrust.set(peer, Date.now() + 10 * 60_000); }
    } finally {
      syncing = false;
    }
  }
  const distrust = new Map(); // par → hasta cuándo no se sincroniza con él

  let localNet = false; // este nodo vive en una red local (pruebas): entonces sus pares también pueden
  // Un nodo es su servidor (protocolo, máquina y puerto), no una dirección completa: si no, un solo servidor ocupaba
  // todas las plazas de la lista con rutas distintas. Y de una misma máquina se aceptan como mucho dos (salvo en una
  // red local de pruebas, donde todos los nodos están en la misma).
  const peerId = (u) => (localNet || u.pathname === '/' ? u.origin + u.pathname.replace(/\/$/, '') : u.origin);
  const roomFor = (u) => localNet || [...peers].filter((p) => { try { return new URL(p).hostname === u.hostname; } catch { return false; } }).length < 2;
  const misses = new Map(); // par → latidos seguidos sin respuesta
  function addPeer(url) {
    try {
      const u = new URL(url);
      const clean = peerId(u);
      if (peers.size >= 64 && !peers.has(clean)) {
        // Lista llena: el par que más tiempo lleva sin responder (al menos 30 latidos) deja su plaza al nuevo.
        const [silent, n] = [...misses].sort((x, y) => y[1] - x[1])[0] ?? [];
        if (n >= 30) { peers.delete(silent); misses.delete(silent); }
      }
      if (/^https?:$/.test(u.protocol) && clean !== myUrl && peers.size < 64 && !peers.has(clean) && roomFor(u)) {
        peers.add(clean);
        // Se recuerdan entre reinicios: un nodo que vuelve a arrancar no debe esperar a que lo encuentren.
        // Sobre lo que hay AHORA en disco, cambiando solo los pares: el operador puede haber tocado otro ajuste con la
        // CLI mientras el nodo corre (`webchain autoupdate off`), y reescribir la copia de memoria se lo deshacía.
        try { writeAtomic(path.join(dir, 'config.json'), JSON.stringify({ ...readJson(path.join(dir, 'config.json')), peers: [...peers] }, null, 2)); } catch { /* no es crítico */ }
      }
    } catch { /* URL inválida */ }
  }

  // Antes de aceptar un par se comprueba que responde y que es de esta misma red: así nadie puede hacer que
  // este nodo envíe mensajes a direcciones arbitrarias con solo anunciarlas.
  const checking = new Set();
  const tried = new Map(); // dirección → cuándo se comprobó por última vez
  let probes = 0, probeWindow = 0;
  isPublicUrl(myUrl).then((pub) => { localNet = !pub || !!config.localPeers; });
  async function verifyPeer(url) {
    let clean;
    try { const u = new URL(url); clean = peerId(u); if (!roomFor(u)) return; } catch { return; }
    if (clean === myUrl || peers.has(clean) || checking.has(clean) || (peers.size >= 64 && ![...misses.values()].some((n) => n >= 30)) || checking.size >= 16) return;
    // Cualquiera puede decirle a este nodo «soy un nodo, estoy en tal dirección». Para que eso no sirva para sondear
    // redes internas ni para generar tráfico contra terceros: solo se comprueban direcciones de internet (salvo que
    // este mismo nodo sea local, como en pruebas), cada dirección una vez cada diez minutos, y con un cupo por minuto.
    const now = Date.now();
    if (now - (tried.get(clean) ?? 0) < 600_000) return;
    if (now - probeWindow > 60_000) { probeWindow = now; probes = 0; }
    if (probes >= 30) return;
    probes += 1;
    if (tried.size > 5000) tried.clear();
    tried.set(clean, now);
    checking.add(clean);
    try {
      const st = localNet ? await fetchJson(`${clean}/_/api/status`, null, 3000, 256 * 1024) : await fetchPublicJson(`${clean}/_/api/status`);
      if (st.chain === kernel.chain) addPeer(clean);
    } catch { /* no responde o no es de esta red */ } finally { checking.delete(clean); }
  }

  // Un latido cada vez, y como mucho uno cada dos segundos cuando lo provoca un mensaje ajeno: cualquiera podía
  // provocar uno por mensaje, sin firma, y dejar al nodo ocupado preguntando a sus pares.
  let beating = false;
  let lastBeat = 0;
  async function heartbeat(nudged = false) {
    if (beating || (nudged && Date.now() - lastBeat < 2000)) return;
    beating = true;
    lastBeat = Date.now();
    try {
      poolGate();
      // Un borrado ordenado que no se pudo limpiar (el disco no dejó reescribir el libro) se reintenta, sin prisa.
      if (pendingScrubs.length && !loading && !stretching && Date.now() >= scrubRetryAt) runScrubs(true);
      await beat();
    } finally { beating = false; }
  }
  async function beat() {
    for (const p of [...peers]) {
      try {
        // El saludo de otro nodo: su altura y los pares que conoce (64 como mucho). No cabe más que eso.
        const r = await fetchJson(`${p}/_/p2p/hello`, { url: myUrl }, 4000, 16 * 1024, 8);
        for (const other of (r.peers ?? []).slice(0, 65)) if (typeof other === 'string') verifyPeer(other);
        misses.delete(p);
        if (Number.isSafeInteger(r.height) && r.height > kernel.height && !(distrust.get(p) > Date.now())) await syncFrom(p);
      } catch {
        // Par caído: se reintenta en el siguiente latido; si lleva muchos seguidos sin responder, deja su plaza (los
        // que el operador puso a mano en la configuración se conservan).
        // Se lleva la cuenta, pero NO se le olvida: un corte de red de un par de minutos entre nodos que siguen
        // encendidos hacía que todos se borrasen entre sí y la red no volviera a juntarse sola. Un par callado solo
        // cede su plaza si la lista está llena y llega uno nuevo (addPeer).
        misses.set(p, (misses.get(p) ?? 0) + 1);
      }
    }
    // Lo que siga pendiente se vuelve a anunciar: la entrega entre nodos no está garantizada, y una operación
    // recibida cuando aún no se conocía a nadie se quedaría esperando a que este nodo fuese proponente.
    let n = 0;
    relays.sweep((p) => peers.has(p));
    for (const [hash, tx] of pool) { if (n++ >= 50) break; gossip({ t: 'tx', tx }, hash); }
  }

  // Si este nodo ve una doble firma, presenta la prueba a la red con una operación firmada por él.
  const reported = new Set();
  function onEvidence(a, b) {
    const key = `${a.from}:${a.height}:${a.round}:${a.t}`;
    if (reported.has(key)) return;
    reported.add(key);
    const vote = ({ t, height, round, block, from, sig }) => ({ t, height, round, block, from, sig });
    let pending = 0;
    for (const x of pool.values()) if (x.from === wallet.address) pending += 1;
    try {
      const tx = signTx(kernel.chain, { service: K.ROOT, method: 'report', args: { a: vote(a), b: vote(b) }, nonce: kernel.nonce(wallet.address) + pending + 1 }, wallet);
      const got = admit(tx); if (got.isNew) { gossip({ t: 'tx', tx }, got.hash); consensus.onTx(); }
      log(`doble firma de ${a.from.slice(0, 12)}… en la altura ${a.height}: denunciada`);
    } catch (e) {
      log(`doble firma de ${a.from.slice(0, 12)}… detectada, pero no se pudo denunciar: ${e.code ?? e.message}`);
    }
  }

  const votesFile = path.join(dir, 'votes.json'); // formato anterior: un solo estado, reescrito cada vez
  const votesLog = path.join(dir, 'votes.log');
  function loadVotes() {
    const unreadable = (f, why) => new Error(`no se puede leer ${f} (el registro de lo que este nodo ha firmado): ${why}. No lo borres sin saber hasta qué altura firmó este nodo.`);
    if (fs.existsSync(votesLog)) {
      const lines = fs.readFileSync(votesLog, 'utf8').split('\n').filter(Boolean);
      for (let i = lines.length - 1; i >= 0; i--) { try { return JSON.parse(lines[i]); } catch { /* una última línea a medias: vale la anterior */ } }
      if (lines.length) throw unreadable(votesLog, 'ninguna línea legible');
    }
    if (!fs.existsSync(votesFile)) return null;
    try { return readJson(votesFile); } catch (e) { throw unreadable(votesFile, e.message); }
  }
  // Al arrancar se deja solo el último estado, y el fichero queda abierto para el resto de la vida del proceso.
  { const last = loadVotes(); writeAtomic(votesLog, last ? JSON.stringify(last) + '\n' : ''); }
  const votesFd = fs.openSync(votesLog, 'a');
  const votes = new VoteLog(
    // Lo que este nodo ya ha firmado. Si el fichero existe y no se puede leer, el nodo NO arranca: empezar de cero
    // sería arriesgarse a firmar dos bloques distintos en la misma altura, que se penaliza.
    loadVotes,
    // Se añade una línea a un fichero que ya está abierto y se asegura en disco: firmar no puede depender de que
    // quede un descriptor libre (ver Book.append). Lo vigente es la última línea completa.
    // Guardar ANTES de actuar: el voto no sale de este nodo hasta que su línea está escrita entera y asegurada en
    // disco. Si no se puede, no sale, y el nodo se detiene: un validador parado, en el peor caso, detiene la red; uno
    // que firma sin poder recordarlo puede firmar dos cosas distintas (ronda 35).
    (state) => { try { writeAll(votesFd, JSON.stringify(state) + '\n'); fs.fsyncSync(votesFd); } catch (e) { halt('no se ha podido apuntar en disco lo que este nodo iba a firmar', e); } },
  );
  votes.mute = repair.floor; // en una altura que tuvo que reparar ya firmó otro bloque: ahí no vuelve a firmar
  consensus = new Consensus({ kernel, wallet, mempool, send: gossip, commit, onEvidence, votes, log });

  // ── Actualización automática del software (src/update.js, docs/adr/0047) ──
  // El ajuste `autoUpdate` se lee del disco cada vez (como mucho una vez por segundo): `webchain autoupdate off`
  // vale para un nodo en marcha, sin reiniciarlo. Si no se puede leer, no se actualiza.
  let updateConf = { at: 0, value: config };
  const liveConfig = () => {
    if (Date.now() - updateConf.at > 1000) { let value = null; try { value = readJson(path.join(dir, 'config.json')); } catch { /* a medio escribir o dañado */ } updateConf = { at: Date.now(), value }; }
    return updateConf.value;
  };
  updater = supervised ? createUpdater({ dir, kernel, blobStore, log, enabled: () => { const c = liveConfig(); return !!c && c.autoUpdate !== false; }, settings: () => liveConfig() ?? {} }) : null;
  if (updater) setInterval(() => { if (!syncing) updater.check(); }, 5000).unref();

  // ── HTTP ──────────────────────────────────────────────────────────────────
  const json = (res, code, v) => { res.writeHead(code, { 'content-type': 'application/json', 'access-control-allow-origin': '*' }); res.end(JSON.stringify(v)); };

  // ── Contenido retirado ────────────────────────────────────────────────────
  // Nada se borra de la cadena, pero un nodo deja de servir (1) lo que los stakers han votado retirar, anotado
  // en el almacén del root, y (2) lo que su operador ha bloqueado por su cuenta en config.json ("block"), por
  // ejemplo para cumplir la ley de su país. Formato: "service:<id>", "record:<almacén>:<clave>", "name:<n>",
  // "domain:<d>", "tx:<huella>".
  const blocked = new Set(config.block ?? []);
  const isHidden = (kind, id, key) => {
    const ref = `${kind}:${id}${key === undefined ? '' : ':' + key}`;
    return blocked.has(ref) || kernel.get(K.ROOT, 'hidden:' + ref) !== undefined;
  };
  const storeHidden = (storeId) => (kernel.get(K.ROOT, 'store:' + storeId)?.services ?? []).some((s) => isHidden('service', s));
  // La página que ve quien abre un contenido retirado (HTTP 451). Es fija: no lleva ningún dato del contenido ni de
  // la petición, solo la dirección de este nodo (de su propia configuración, y aun así escapada), y ni guiones ni
  // recursos externos. Dice qué ha pasado y enlaza a quién lo decide, a las peticiones y a por qué la red lo permite.
  const GONE_PAGE = (() => {
    const home = myUrl.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
    const block = (lang, title, lead, who, links) => `<section lang="${lang}"><h1>${title}</h1><p class="lead">${lead}</p><p>${who}</p><ul>${links.map(([href, text]) => `<li><a href="${home}/#/${href}">${text}</a></li>`).join('')}</ul></section>`;
    return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>451 · Contenido retirado · Content withdrawn</title><style>
:root{color-scheme:light dark;--bg:#f4f3f8;--card:#fff;--fg:#17151f;--muted:#5d596b;--line:#dcd9e6;--accent:#6d4aff;--warn:#b42318;--warn-soft:#fdecea}
@media(prefers-color-scheme:dark){:root{--bg:#121019;--card:#1b1825;--fg:#f1eff8;--muted:#a7a2b8;--line:#2f2b3d;--accent:#a08bff;--warn:#ff8a7a;--warn-soft:#3a1d1b}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:24px 16px}
main{width:100%;max-width:640px;background:var(--card);border:1px solid var(--line);border-top:6px solid var(--warn);border-radius:16px;overflow:hidden}
header{display:flex;align-items:center;gap:14px;padding:22px 26px;background:var(--warn-soft)}
.sign{flex:none;width:52px;height:52px;border-radius:50%;border:5px solid var(--warn);position:relative}
.sign::after{content:"";position:absolute;left:6px;right:6px;top:50%;height:5px;margin-top:-2.5px;background:var(--warn);transform:rotate(-45deg)}
.code{font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--warn);font-weight:700}.code b{display:block;font-size:30px;letter-spacing:0;line-height:1.1}
section{padding:22px 26px}section+section{border-top:1px solid var(--line)}
h1{font-size:22px;line-height:1.25;margin:0 0 8px}p{margin:0 0 10px;color:var(--muted)}.lead{color:var(--fg)}
ul{margin:12px 0 0;padding:0;list-style:none;display:grid;gap:6px}a{color:var(--accent);text-decoration:none;font-weight:600}a:hover{text-decoration:underline}li::before{content:"→ ";color:var(--muted)}
footer{padding:14px 26px;border-top:1px solid var(--line);font-size:13px;color:var(--muted)}
</style></head><body><main><header><div class="sign" aria-hidden="true"></div><div class="code"><b>451</b>webchain</div></header>${
      block('es', 'Este contenido se ha retirado', 'Ya no se sirve desde este nodo.', 'Lo ha retirado quien tiene stake en la red, por votación, o quien mantiene este nodo, en su propio nodo. No es una decisión de una empresa ni de un tribunal: es una decisión de la red o de este nodo, y las de la red quedan a la vista de cualquiera, con su motivo y sus votos.', [['network/mod', 'Ver las retiradas y sus motivos'], ['docs/10-valores', 'Cuándo y cómo se retira o se borra un contenido'], ['docs/10b-libertades-y-limites', 'Libertades y límites: por qué la red puede hacerlo'], ['docs/16-datos-personales', 'Datos personales: cómo pedir que algo se retire'], ['legal', 'Legal y contacto de quien mantiene este nodo']])}${
      block('en', 'This content has been withdrawn', 'It is no longer served from this node.', 'It was withdrawn by those who hold stake in the network, by vote, or by whoever runs this node, on their own node. This is not a decision by a company or a court: it is a decision of the network or of this node, and the network’s decisions are open for anyone to read, with their reason and their votes.', [['network/mod', 'See the withdrawals and their reasons'], ['docs/10-valores', 'When and how content is withdrawn or erased'], ['docs/10b-libertades-y-limites', 'Freedoms and limits: why the network can do this'], ['docs/16-datos-personales', 'Personal data: how to ask for something to be withdrawn'], ['legal', 'Legal notice and contact for this node’s operator']])
    }<footer>HTTP 451 · ${home}</footer></main></body></html>`;
  })();
  const GONE = (res) => { res.writeHead(451, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" }); res.end(GONE_PAGE); };

  function resolveService(label) {
    if (RE.service.test(label)) return kernel.get(K.ROOT, 'svc:' + label) ? label : null;
    if (isHidden('name', label)) return null;
    const n = kernel.get(K.ROOT, 'name:' + label);
    return n && n.target && (n.expires > Date.now() || n.auto) && kernel.get(K.ROOT, 'svc:' + n.target) ? n.target : null;
  }

  // ── Dominios propios ──────────────────────────────────────────────────────
  // Un dominio lleva a una app si (1) alguien lo ha alquilado en la red y (2) su DNS publica, en el registro
  // TXT _webchain.<dominio>, la wallet que lo alquiló:  webchain=w…  La consulta al DNS es local de cada nodo
  // (no forma parte del consenso) y se recuerda unos minutos.
  const HOST = /^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/;
  const base = new URL(myUrl);
  const dnsCache = new Map(); // dominio → { at, wallets }
  // Los nombres propios del nodo: el de su dirección y los adicionales de su configuración (p. ej. con y sin «www»).
  // Para todos ellos sirve la web de la red y pide certificado.
  const ownHosts = new Set([base.hostname, ...(Array.isArray(config.aliases) ? config.aliases : []).map((h) => String(h).toLowerCase())]);
  const isCustomHost = (host) => !ownHosts.has(host) && host !== 'localhost' && !net.isIP(host) && HOST.test(host);

  // Lo que publica el DNS de un dominio sobre quién lo reclama: los registros TXT de _webchain.<dominio>.
  // Solo se consulta cuando la red lo pide con una comprobación pagada (ver más abajo): nunca a petición de un
  // visitante, para que el nodo no pueda usarse para generar consultas contra terceros.
  async function lookupTxt(host) {
    try { config.dns = readJson(path.join(dir, 'config.json')).dns; } catch { /* se queda como estaba */ }
    let found = config.dns?.[host]; // registros fijados a mano en config.json, para pruebas en local
    if (!found) { try { found = (await dns.resolveTxt('_webchain.' + host)).map((r) => r.join('')); } catch { found = []; } }
    return found.map((l) => String(l).trim()).filter(Boolean).slice(0, 8);
  }
  const txtWallets = (found) => found.map((l) => /^webchain=(w[0-9a-f]{64})$/.exec(l)?.[1]).filter(Boolean);
  /** Wallets cuya reclamación de un dominio consta como comprobada en el libro (del índice: sin recorrer el estado). */
  const verifiedWallets = (host) => [...(domokIndex.get(host) ?? [])].sort();
  // Lo que cada nodo conocido dice de sí mismo (se recuerda un minuto).
  let nodesCache = { at: 0, list: [] };
  async function knownNodes() {
    if (Date.now() - nodesCache.at < 60_000) return nodesCache.list;
    const me = { url: myUrl, host: base.hostname, address: wallet.address, https: !!config.https, validator: kernel.validators.has(wallet.address), self: true };
    const others = await Promise.all([...peers].slice(0, 64).map(async (u) => {
      try { const s = await fetchJson(`${u}/_/api/status`, null, 2500); return { url: u, host: new URL(u).hostname, address: s.node, https: !!s.https, validator: kernel.validators.has(s.node) }; } catch { return null; }
    }));
    const list = [me, ...others.filter(Boolean)];
    for (const n of list) { try { n.ips = net.isIP(n.host) ? [n.host] : (await dns.lookup(n.host, { all: true, family: 4 })).map((x) => x.address); } catch { n.ips = []; } }
    nodesCache = { at: Date.now(), list };
    return nodesCache.list;
  }
  // A qué nodo conocido apunta un dominio, según su DNS: por nombre (CNAME) o por dirección (A/AAAA).
  const pointCache = new Map();
  async function pointsTo(host, fresh = false) {
    const hit = pointCache.get(host);
    if (hit && Date.now() - hit.at < (fresh ? 5000 : 300_000)) return hit.url;
    const lookup = async (h) => { try { return (await dns.lookup(h, { all: true })).map((x) => x.address); } catch { return []; } };
    let url = null;
    const fixed = config.points?.[host]; // fijado a mano en config.json, para pruebas en local
    if (fixed) url = fixed;
    else {
      let names = [];
      try { names = (await dns.resolveCname(host)).map((n) => n.toLowerCase().replace(/\.$/, '')); } catch { /* sin CNAME */ }
      const nodes = await knownNodes();
      url = nodes.find((n) => names.includes(n.host))?.url ?? null;
      if (!url) {
        const mine = await lookup(host);
        if (mine.length) for (const n of nodes) { if (!net.isIP(n.host) && n.host !== 'localhost' && (await lookup(n.host)).some((ip) => mine.includes(ip))) { url = n.url; break; } }
      }
    }
    if (pointCache.size > 5000) pointCache.clear();
    pointCache.set(host, { at: Date.now(), url });
    return url;
  }
  const liveClaim = (rec) => rec && (rec.expires > Date.now() || rec.auto);
  /** Servicio al que lleva un dominio, o null si no está alquilado, no apunta a nada o no está comprobado. */
  function domainService(host) {
    if (isHidden('domain', host)) return null;
    for (const w of verifiedWallets(host)) {
      const rec = kernel.get(K.ROOT, `dom:${host}:${w}`);
      if (liveClaim(rec) && rec.target && kernel.get(K.ROOT, 'svc:' + rec.target)) return rec.target;
    }
    return null;
  }

  // Comprobaciones de dominio pedidas en el libro. Si este nodo valida, consulta el DNS y anota lo que ve con una
  // operación firmada por él. Varias a la vez se atienden en fila, y cada dominio como mucho una vez cada 10 s.
  const lastLookup = new Map();
  const attestQueue = [];
  let attesting = false;
  function onDomainCheck(domain, who) {
    if (!kernel.validators.has(wallet.address) || attestQueue.length >= 200) return;
    attestQueue.push([domain, who]);
    if (!attesting) runAttests();
  }
  async function runAttests() {
    attesting = true;
    try {
      while (attestQueue.length) {
        const [domain, who] = attestQueue.shift();
        await new Promise((r) => { setTimeout(r, 200 + Math.floor(Math.random() * 800)); });
        const req = kernel.get(K.ROOT, `domchk:${domain}:${who}`);
        if (!req?.open || [...req.yes, ...req.no].some((a) => a.node === wallet.address)) continue;
        const gap = 10_000 - (Date.now() - (lastLookup.get(domain) ?? 0)); // como mucho una consulta por dominio cada 10 s
        if (gap > 0) await new Promise((r) => { setTimeout(r, gap); });
        if (lastLookup.size > 5000) lastLookup.clear();
        lastLookup.set(domain, Date.now());
        const seen = await lookupTxt(domain);
        const again = kernel.get(K.ROOT, `domchk:${domain}:${who}`);
        if (!again?.open) continue; // otros nodos ya lo han decidido
        let pending = 0;
        for (const x of pool.values()) if (x.from === wallet.address) pending += 1;
        try {
          const tx = signTx(kernel.chain, { service: K.ROOT, method: 'domain_attest', args: { domain, wallet: who, ok: txtWallets(seen).includes(who), seen }, nonce: kernel.nonce(wallet.address) + pending + 1 }, wallet);
          const got = admit(tx); if (got.isNew) { gossip({ t: 'tx', tx }, got.hash); consensus.onTx(); }
        } catch (e) {
          log(`comprobación de ${domain}: no se pudo anotar el resultado (${e.code ?? e.message}). La wallet del nodo necesita algo de saldo para firmar.`);
        }
      }
    } finally { attesting = false; }
  }

  function serveFile(res, id, pathname, csp, isApp = false) {
    const svc = kernel.get(K.ROOT, 'svc:' + id);
    const files = kernel.blobs.get(svc.codeHash)?.files;
    let name = decodeURIComponent(pathname).replace(/^\/+/, '') || 'index.html';
    if (!files?.has(name) && !/\.[a-z0-9]+$/i.test(name)) name = 'index.html'; // rutas de SPA
    const data = files?.get(name);
    if (!data) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); return res.end('404'); }
    const ext = name.split('.').pop().toLowerCase();
    // La huella del código más el nombre identifican el contenido: si el navegador ya lo tiene, no se le reenvía.
    const etag = `"${svc.codeHash.slice(0, 20)}-${sha256(name).slice(0, 12)}"`;
    const head = {
      'content-type': TYPES[ext] ?? 'application/octet-stream',
      'content-security-policy': csp, 'x-content-type-options': 'nosniff', 'cache-control': 'no-cache', etag, vary: 'accept-encoding',
      'x-webchain-service': id, 'x-webchain-code': svc.codeHash,
      'access-control-allow-origin': '*', // ficheros públicos: el origen aislado de una app carga sus módulos, y puede reutilizar los del root
    };
    const reqHead = res.req?.headers ?? {};
    if (reqHead['if-none-match'] === etag) { res.writeHead(304, head); return res.end(); }
    // Texto comprimido una vez y guardado; lo ya comprimido (imágenes, fuentes) se envía tal cual.
    if (COMPRESSIBLE.has(ext) && data.length > 1024 && /\bbr\b/.test(String(reqHead['accept-encoding'] ?? ''))) {
      let small = packed.get(etag);
      if (!small) {
        small = zlib.brotliCompressSync(Buffer.from(data), { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: data.length } });
        packedBytes += small.length;
        packed.set(etag, small);
        for (const [k, v] of packed) { if (packedBytes <= 48 * 1024 * 1024 || k === etag) break; packed.delete(k); packedBytes -= v.length; }
      }
      res.writeHead(200, { ...head, 'content-encoding': 'br' });
      return res.end(small);
    }
    res.writeHead(200, head);
    res.end(Buffer.from(data));
  }
  const COMPRESSIBLE = new Set(['html', 'js', 'mjs', 'css', 'json', 'svg', 'txt', 'md', 'xml', 'map', 'wasm']);
  const packed = new Map(); // huella → fichero comprimido
  let packedBytes = 0;

  // Ficha de presentación de una app: un app.json opcional en su .zip con título, descripción, icono y color.
  const manifests = new Map(); // huella del código → ficha
  function manifestOf(svc) {
    if (manifests.has(svc.codeHash)) return manifests.get(svc.codeHash);
    const m = {};
    try {
      const files = kernel.blobs.get(svc.codeHash)?.files;
      const raw = files?.get('app.json');
      if (raw && raw.length <= 4096) {
        const j = parseJson(Buffer.from(raw).toString('utf8'), 8);
        const text = (v, max) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : undefined);
        m.title = text(j.title, 40);
        m.description = text(j.description, 160);
        const icon = typeof j.icon === 'string' ? j.icon.replace(/^\.\//, '') : '';
        if (/^[\w./-]+\.(svg|png|jpe?g|webp|ico)$/i.test(icon) && !icon.includes('..') && files.has(icon)) m.icon = icon;
        if (typeof j.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(j.color)) m.color = j.color;
      }
    } catch { /* app.json mal formado: la app se muestra sin ficha */ }
    manifests.set(svc.codeHash, m);
    return m;
  }

  // Una operación retirada sigue en el libro (quién, cuándo, cuánto costó), pero sin su contenido.
  const txView = (hash) => {
    const e = index.txs.get(hash);
    if (e?.tx.erased) return { ...e, erased: true, hidden: true, tx: { ...e.tx, args: {} }, receipt: { ...e.receipt, result: undefined } };
    if (!e || !isHidden('tx', hash)) return e;
    return { ...e, hidden: true, tx: { ...e.tx, args: {} }, receipt: { ...e.receipt, result: undefined, events: (e.receipt.events ?? []).filter(isMove) } };
  };
  const page = (list, url, max = 50) => {
    const limit = Math.min(200, Math.max(1, Number(url.searchParams.get('limit')) || max));
    const before = url.searchParams.has('before') ? Number(url.searchParams.get('before')) : Infinity;
    const out = [];
    for (let i = list.length - 1; i >= 0 && out.length < limit; i--) if (list[i] < before) out.push(list[i]);
    return out;
  };

  async function system(req, res, url, hostApp = null) {
    const [, , area, a, b, c] = url.pathname.split('/');

    if (area === 'client.js') {
      res.writeHead(200, { 'content-type': TYPES.js, 'access-control-allow-origin': '*', 'cache-control': 'no-cache' });
      // En un dominio propio la app ocupa todo el dominio: la librería necesita saber qué app es y dónde está la wallet.
      const cfg = hostApp ? `const __WC__ = ${JSON.stringify({ wallet: myUrl, service: hostApp, store: kernel.get(K.ROOT, 'svc:' + hostApp).stores[0] })};\n` : '';
      return res.end(cfg + CLIENT_JS);
    }

    if (area === 'p2p') {
      if (a === 'genesis') return json(res, 200, kernel.genesis);
      if (a === 'hello' && req.method === 'POST') {
        const body = parseJson((await readBody(req, 4096)).toString(), 8);
        if (typeof body.url === 'string') verifyPeer(body.url);
        return json(res, 200, { height: kernel.height, peers: [...peers, myUrl] });
      }
      if (a === 'blocks') {
        const from = Math.max(1, Number(url.searchParams.get('from')) || 1);
        const out = [];
        let bytes = 0;
        for (let i = from - 1; i < lines.length && out.length < 50; i++) {
          const line = lines.get(i);
          bytes += line.length;
          if (bytes > 8 * 1024 * 1024 && out.length) break;
          out.push(line);
        }
        res.writeHead(200, { 'content-type': 'application/json' });
        return res.end(`[${out.join(',')}]`);
      }
      if (a === 'msg' && req.method === 'POST') {
        // Un bloque propuesto puede llevar el zip de una app, así que el cuerpo puede ser grande; pero cada origen
        // tiene un cupo de bytes cada 10 s, y sin tamaño declarado solo se admite un mensaje pequeño.
        // El cupo de bytes es para los cuerpos GRANDES (los que traen zips). Los mensajes pequeños —votos, propuestas
        // corrientes, operaciones— no lo gastan ni dependen de él (tienen el cupo de peticiones): si no, quien
        // comparte origen con un validador (otro proceso de la misma máquina, o todos en una red de pruebas) agotaba
        // el cupo con cuatro cuerpos de 25 MB y los votos de ese validador dejaban de entrar hasta la ventana siguiente.
        const declared = Number(req.headers['content-length']);
        const cap = Number.isFinite(declared) && declared > 0 ? Math.min(declared, 32 * 1024 * 1024) : SMALL_BODY;
        if (cap > SMALL_BODY && overBytes(req, cap)) return json(res, 429, { error: 'slow_down' });
        // Quien envía muchas operaciones inválidas (comprobar cada firma cuesta) deja de ser atendido un rato.
        // Solo cuentan las mal formadas o mal firmadas (un nodo honrado nunca las reenvía; una que aquí no cabe por
        // saldo o por orden sí puede venir de uno honrado), y solo se dejan de atender sus operaciones: los mensajes
        // de consenso de ese origen siguen entrando, para que esto no sirva para aislar a un nodo.
        const strikes = sourceKey(req) + 'bad';
        const buf = await readBody(req, cap);
        // Qué es el mensaje se decide por cómo empieza, sin interpretarlo, y cada clase tiene su medida (src/wire.js):
        //  · una operación: se aparta su zip y lo demás tiene que caber en lo que ocupa una operación;
        //  · una propuesta de bloque: primero su sobre, con la firma de quien tiene el turno; sin eso no se interpreta;
        //  · cualquier otra cosa (un voto): es pequeña, o no es nada.
        const kind = messageKind(buf);
        if (kind === 'tx') {
          if ((hits.get(strikes) ?? 0) > 200) return json(res, 429, { error: 'slow_down' }); // antes de interpretar nada
          try { const tx = readTxBody(buf)?.tx; const got = admit(tx); if (got.isNew) { gossip({ t: 'tx', tx: cleanTx(tx) }, got.hash); consensus.onTx(); } } catch (e) { if (e instanceof SyntaxError || ['bad_tx', 'bad_signature', 'tx_too_big', 'blob_too_big', 'body_too_big', 'bad_request', 'bad_json'].includes(e?.code)) hits.set(strikes, (hits.get(strikes) ?? 0) + 1); }
        } else {
          let msg = null, height;
          if (kind === 'proposal') {
            const envelope = proposalEnvelope(buf);
            height = envelope?.height;
            try { if (envelope && consensus.expects(envelope)) msg = readProposal(buf); } catch { /* bloque mal formado o desmedido */ }
          } else {
            if (buf.length > WIRE.VOTE) throw fail(413, 'body_too_big');
            msg = readMeasured(buf, WIRE.VOTE);
            height = msg?.height;
          }
          let fresh = false;
          msg = messageForm(msg); // lo que se reenvía va en la forma única, no como llegó
          // Un mensaje mal formado se ignora. Un fallo del sistema al atenderlo (no poder escribir lo que este nodo
          // firma) no es un mensaje mal formado: el nodo se detiene, por la misma salida que al guardar un bloque.
          try { fresh = msg ? consensus.handle(msg) : false; } catch (e) { if (typeof e?.code === 'string' && /^E[A-Z0-9]+$/.test(e.code)) halt('no se ha podido escribir en disco al atender un mensaje del consenso', e); }
          if (fresh) gossip(msg);
          else if (Number.isSafeInteger(height) && height > kernel.height + 1) heartbeat(true);
        }
        return json(res, 200, { ok: true });
      }
      throw fail(404, 'not_found');
    }

    if (area !== 'api') throw fail(404, 'not_found');
    if (req.method === 'OPTIONS') {
      res.writeHead(204, { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'GET, POST' });
      return res.end();
    }

    const supply = () => {
      const total = kernel.get(K.ROOT, 'supply') ?? 0;
      const staked = kernel.get(K.ROOT, 'staked_total') ?? 0;
      return { total, staked, circulating: total - staked, handout: kernel.get(K.ROOT, 'handout')?.pool ?? 0, burned: kernel.get(K.ROOT, 'burned') ?? 0, minted: { genesis: index.totals.genesis, rewards: index.totals.rewards }, burnedBy: { fees: index.totals.feesBurned, services: index.totals.servicesBurned } };
    };

    // Pedir tokens (docs/adr/0049): los dos ajustes vigentes, el registro del fondo y desde cuándo se puede volver a
    // pedir. `amount` es 0 mientras la red no esté en la versión 4 del protocolo, aunque el ajuste diga otra cosa.
    const handout = () => {
      const p = kernel.params(), h = kernel.get(K.ROOT, 'handout') ?? { pool: 0, given: 0, count: 0, last: 0 };
      return { amount: kernel.claimsFree() ? p.handoutAmount : 0, hours: p.handoutHours, pool: h.pool, given: h.given, count: h.count, last: h.count ? h.last : null, next: h.count ? h.last + p.handoutHours * 3_600_000 : 0 };
    };

    if (a === 'status') {
      return json(res, 200, {
        chain: kernel.chain, token: kernel.token(), height: kernel.height, time: kernel.time, head: kernel.lastHash, results: kernel.results,
        genesisTime: kernel.genesis.time, founder: kernel.genesis.founder,
        node: wallet.address, url: myUrl, https: !!config.https, peers: [...peers], pending: pool.size,
        validators: [...kernel.validators].map(([address, stake]) => ({ address, stake })), totalStake: kernel.totalStake,
        protocol: { version: kernel.protocolAt(), supported: K.PROTOCOL, next: kernel.get(K.ROOT, 'protocol_next') ?? null },
        // El programa de este nodo y lo que la red dice de sus versiones (docs/adr/0047).
        software: softwareVersion(), autoUpdate: !!updater && liveConfig()?.autoUpdate !== false,
        publisher: kernel.get(K.ROOT, 'publisher') ?? null, release: kernel.get(K.ROOT, 'release') ?? null,
        halt: kernel.get(K.ROOT, 'halt') ?? null, handout: handout(), supply: supply(), counts: { ops: index.recent.length, moves: index.ledger.length },
        // Lo que ocupa en disco el fichero del libro de este nodo: un número que ya se lleva en memoria, no se mide nada.
        book: { bytes: lines.size }, params: kernel.params(), maxFee: kernel.maxFee(), fees: kernel.fees(), root: kernel.get(K.ROOT, 'svc:root'),
      });
    }
    if (a === 'supply') return json(res, 200, supply());
    if (a === 'stake') {
      // El resumen se calcula una vez por bloque; lo pendiente de una wallet, aparte (es barato).
      if (stakeCache.height !== kernel.height) stakeCache = { height: kernel.height, view: kernel.stakeView() };
      const who = url.searchParams.get('address');
      return json(res, 200, { ...stakeCache.view, pending: RE.wallet.test(who) ? kernel.pendingOf(who) : {} });
    }
    if (a === 'apps') {
      return json(res, 200, { apps: kernel.list(K.ROOT, 'svc:', 1000).filter((s) => s.key !== 'svc:root').map(({ key, value }) => {
        const id = key.slice(4);
        return isHidden('service', id) ? { id, owner: value.owner, version: value.version, size: value.size, hidden: true } : { id, owner: value.owner, version: value.version, size: value.size, ...manifestOf(value) };
      }) });
    }
    // Lo retirado: por votación (queda en la cadena) y por decisión local de este nodo.
    if (a === 'hidden') return json(res, 200, { voted: kernel.list(K.ROOT, 'hidden:', 1000).map(({ key, value }) => ({ ref: key.slice(7), ...value })), local: [...blocked] });
    if (a === 'account') {
      let pending = 0;
      for (const t of pool.values()) if (t.from === b) pending += 1;
      const nonce = kernel.nonce(b);
      return json(res, 200, { address: b, balance: kernel.balance(b), staked: kernel.get(K.ROOT, 'staked:' + b) ?? 0, nonce, next: nonce + pending + 1 });
    }
    if (a === 'store' && RE.store.test(b ?? '')) {
      if (b !== K.ROOT && storeHidden(b)) throw fail(451, 'hidden');
      if (c !== undefined) {
        const key = decodeURIComponent(c);
        return isHidden('record', b, key) ? json(res, 200, { value: null, hidden: true }) : json(res, 200, { value: kernel.get(b, key) ?? null });
      }
      const limit = Math.min(1000, Math.max(1, Number(url.searchParams.get('limit')) || 200));
      // Una entrada retirada conserva su clave, para que las apps sepan que existe, pero no su contenido.
      return json(res, 200, { items: kernel.list(b, url.searchParams.get('prefix') ?? '', limit).map((i) => (isHidden('record', b, i.key) ? { key: i.key, value: null, hidden: true } : i)) });
    }
    // Estado de un dominio: qué wallets publica su DNS y quién lo ha alquilado en la red.
    if (a === 'domain' && HOST.test(b ?? '')) {
      // Todo sale del libro: quién reclama el dominio, si su reclamación está comprobada (y por qué nodos) y cómo
      // va la comprobación en curso. Aquí no se consulta el DNS del TXT.
      const claims = kernel.list(K.ROOT, `dom:${b}:`, 50).map(({ key, value }) => {
        const owner = key.slice(key.lastIndexOf(':') + 1);
        const okRec = kernel.get(K.ROOT, `domok:${b}:${owner}`);
        return { owner, ...value, live: !!liveClaim(value), verified: !!okRec, ...(okRec ? { verifiedAt: okRec.time, verifiedBy: okRec.nodes } : {}), check: kernel.get(K.ROOT, `domchk:${b}:${owner}`) ?? null };
      });
      return json(res, 200, { domain: b, record: `_webchain.${b}`, claims, service: domainService(b), node: base.host, https: !!config.https, withdrawn: isHidden('domain', b), fee: kernel.params().domainCheckFee, pointsTo: claims.some((c) => c.live) ? await pointsTo(b) : null });
    }
    // Para que un proxy con certificados automáticos sepa si debe pedir uno para ese dominio.
    // Los nodos que este conoce, con lo que cada uno dice de sí mismo. Sirve para elegir a cuál apuntar un dominio.
    if (a === 'nodes') return json(res, 200, { nodes: await knownNodes() });
    if (a === 'tls') {
      const asked = String(url.searchParams.get('domain') ?? '').toLowerCase();
      return ownHosts.has(asked) || (await domainService(asked)) ? json(res, 200, { ok: true }) : json(res, 404, { error: 'not_found' });
    }
    if (a === 'resolve') {
      const service = resolveService(b ?? '');
      return json(res, 200, { service, store: service ? kernel.get(K.ROOT, 'svc:' + service).stores[0] : null, ...(service && isHidden('service', service) ? { hidden: true } : {}) });
    }
    if (a === 'tx' && req.method === 'POST') {
      // El cuerpo puede pesar megas porque una operación puede traer el zip de una app (16 MB como mucho, 22 en
      // base64). El zip se aparta sin interpretarlo; lo demás tiene que caber en lo que ocupa una operación, o no se
      // interpreta (src/wire.js).
      const tx = readTxBody(await readBody(req, 24 * 1024 * 1024))?.tx;
      const { hash, isNew } = admit(tx);
      if (isNew) { gossip({ t: 'tx', tx: cleanTx(tx) }, hash); consensus.onTx(); }
      if (!index.txs.has(hash)) {
        const dropped = await new Promise((resolve) => {
          push(waiters, hash, resolve);
          setTimeout(resolve, 20_000);
        });
        // Una petición de tokens que salió de la cola sin entrar en un bloque (otra llegó antes): se dice ya, y por qué.
        if (dropped?.code && !index.txs.has(hash)) throw fail(400, dropped.code, dropped.detail);
      }
      return json(res, 200, txView(hash) ?? { hash, pending: true });
    }
    if (a === 'tx') {
      const e = txView(b);
      if (!e) throw fail(404, 'not_found');
      return json(res, 200, { ...e, moves: (index.byTx.get(b) ?? []).map((i) => index.ledger[i]) });
    }
    if (a === 'blocks') {
      const heights = page(index.blocks.map((x) => x.height), url, 20);
      return json(res, 200, { blocks: heights.map((h) => index.blocks[h]) });
    }
    if (a === 'block') {
      const blk = index.blocks[Number(b)];
      if (!blk) throw fail(404, 'not_found');
      return json(res, 200, { ...blk, txs: blk.txs.map(txView), moves: (index.byHeight.get(blk.height) ?? []).map((i) => index.ledger[i]), last: kernel.height });
    }
    if (a === 'activity') {
      const src = url.searchParams.has('address') ? index.byAddr.get(url.searchParams.get('address')) : url.searchParams.has('service') ? index.bySvc.get(url.searchParams.get('service')) : index.recent;
      const seen = new Set();
      const items = [];
      for (let i = (src ?? []).length - 1; i >= 0 && items.length < 50; i--) if (!seen.has(src[i])) { seen.add(src[i]); items.push(txView(src[i])); }
      return json(res, 200, { items });
    }
    // El libro: todos los movimientos de tokens, o los de una cuenta.
    if (a === 'ledger') {
      const account = url.searchParams.get('account');
      // Sin cuenta, las posiciones son 0..n-1: no hace falta construir la lista entera para paginar desde el final.
      const all = { length: index.ledger.length };
      const positions = account ? index.byAccount.get(account) ?? [] : new Proxy(all, { get: (t, k) => (k === 'length' ? t.length : Number(k)) });
      const items = page(positions, url).map((i) => index.ledger[i]);
      return json(res, 200, { items, total: positions.length, next: items.length && items.at(-1).i > 0 ? items.at(-1).i : null });
    }
    throw fail(404, 'not_found');
  }

  // Capa de enrutado: decide si la petición va al sistema, a una app o al root.
  //   Host = dominio propio   la app a la que ese dominio apunta
  //   /_/...               API, librería cliente y red entre nodos
  //   /<nombre|id>/...     la app de ese servicio
  //   todo lo demás        el servicio root
  async function handle(req, res) {
    const url = new URL(req.url, 'http://node');
    // La autoridad de certificación comprueba por HTTP que este nodo controla el nombre para el que pide certificado.
    if (url.pathname.startsWith('/.well-known/acme-challenge/')) {
      const answer = secure?.challenge(url.pathname.slice(28));
      res.writeHead(answer ? 200 : 404, { 'content-type': 'text/plain' });
      return res.end(answer ?? '');
    }
    // Con HTTPS activo, lo que llega por HTTP a un nombre público se envía a la versión segura. Las peticiones
    // locales (el CLI, las pruebas) siguen por HTTP.
    const plainHost = (req.headers.host ?? '').replace(/:\d+$/, '').toLowerCase();
    if (secure && !req.socket.encrypted && plainHost && plainHost !== 'localhost' && !net.isIP(plainHost) && !/^(::1|::ffff:127\.|127\.)/.test(req.socket.remoteAddress ?? '')) {
      const port = config.httpsPort && config.httpsPort !== 443 ? ':' + config.httpsPort : '';
      res.writeHead(308, { location: `https://${plainHost}${port}${req.url}` });
      return res.end();
    }
    // Un dominio propio verificado lleva directamente a su app, que ocupa todo el dominio.
    const host = (req.headers.host ?? '').replace(/:\d+$/, '').toLowerCase();
    if (isCustomHost(host)) {
      const app = await domainService(host);
      if (app) return url.pathname.startsWith('/_/') ? system(req, res, url, app) : isHidden('service', app) ? GONE(res) : serveFile(res, app, url.pathname, cspApp(req.headers.host), true);
    }
    if (url.pathname.startsWith('/_/')) return system(req, res, url);
    const [, seg, ...rest] = url.pathname.split('/');
    // Los ficheros de la web de la red tienen prioridad sobre cualquier nombre alquilado. Si no, quien alquilase un
    // nombre igual a una carpeta de esa web (p. ej. "i18n") serviría en su lugar código que el navegador ejecuta
    // con acceso a las wallets. Vale para el fichero exacto y para todo lo que cuelgue de una carpeta del root.
    const rootFiles = kernel.blobs.get(kernel.get(K.ROOT, 'svc:' + K.ROOT).codeHash)?.files;
    let own = false;
    if (rootFiles && seg) {
      let wanted = '';
      try { wanted = decodeURIComponent(url.pathname).replace(/^\/+/, ''); } catch { /* ruta mal codificada: no es del root */ }
      own = rootFiles.has(wanted);
      if (!own) for (const f of rootFiles.keys()) if (f.startsWith(seg + '/')) { own = true; break; }
    }
    const app = seg && seg !== K.ROOT && !own ? resolveService(seg) : null;
    if (!app) return serveFile(res, K.ROOT, Object.hasOwn(ROOT_ALIAS, url.pathname) ? ROOT_ALIAS[url.pathname] : url.pathname, CSP_ROOT);
    if (isHidden('service', app)) return GONE(res);
    if (rest.length === 0) { res.writeHead(308, { location: `/${seg}/${url.search}` }); return res.end(); }
    return serveFile(res, app, '/' + rest.join('/'), cspApp(req.headers.host), true);
  }

  // Límite de peticiones por dirección de origen, en ventanas de 10 segundos. Evita que una sola máquina sature
  // el nodo. Los mensajes entre nodos tienen un margen mucho mayor que las peticiones de usuarios.
  // Quién hace la petición. Si el operador ha puesto delante un proxy que da HTTPS ("proxy": true en config.json,
  // lo hace `webchain https`), todas llegan desde esta misma máquina y la dirección real viene en una cabecera.
  // Solo se confía en esa cabecera cuando la conexión viene de la propia máquina.
  const clientOf = (req) => {
    const direct = req.socket.remoteAddress ?? '';
    if (!config.proxy || !/^(::1|::ffff:127\.|127\.)/.test(direct)) return direct;
    return String(req.headers['x-forwarded-for'] ?? '').split(',').pop().trim() || direct;
  };
  let secure = null; // servidor HTTPS con certificados automáticos, si el operador lo ha activado
  const hits = new Map();
  // El nodo no guarda direcciones IP: ni en disco ni en sus registros. Para limitar abusos necesita distinguir un
  // origen de otro durante unos segundos; lo hace con un resumen de la dirección mezclado con una clave aleatoria
  // que se renueva (y se olvida) en cada ventana, de modo que ni siquiera en memoria queda la dirección.
  let salt = crypto.randomBytes(16);
  setInterval(() => { hits.clear(); salt = crypto.randomBytes(16); }, 10_000).unref();
  const sourceKey = (req) => crypto.createHash('sha256').update(salt).update(clientOf(req)).digest('base64').slice(0, 16);
  function overBytes(req, n) {
    const key = sourceKey(req) + 'bytes';
    const total = (hits.get(key) ?? 0) + n;
    hits.set(key, total);
    return total > (config.rate?.p2pBytes ?? 96 * 1024 * 1024);
  }
  function limited(req) {
    const path = req.url ?? '';
    const kind = path.startsWith('/_/p2p/') ? 'p2p' : path === '/_/api/tx' && req.method === 'POST' ? 'tx' : 'web';
    const key = sourceKey(req) + kind;
    const n = (hits.get(key) ?? 0) + 1;
    hits.set(key, n);
    return n > (config.rate?.[kind] ?? K.RATE[kind]); // el operador puede ajustar sus límites en config.json ("rate")
  }

  const onRequest = (req, res) => {
    if (limited(req)) { res.writeHead(429, { 'content-type': 'application/json', 'retry-after': '10', 'access-control-allow-origin': '*' }); return res.end('{"error":"slow_down"}'); }
    handle(req, res).catch((e) => {
      if (res.headersSent) return res.end();
      json(res, e.status ?? (e instanceof SyntaxError || e instanceof URIError ? 400 : 500), { error: e.code ?? (e instanceof SyntaxError || e instanceof URIError ? 'bad_json' : 'internal'), ...(e.detail ? { detail: e.detail } : {}), ...(e.code ? {} : { message: e.message }) });
    });
  };
  // Conexiones: quien no ha enviado nada todavía no ha pasado por ningún cupo, así que el límite tiene que estar en
  // la propia entrada. Un nodo no acepta más conexiones que las que su sistema le deja atender con holgura (la
  // mitad de los descriptores que tiene), ni muchas de un mismo origen, y cierra las que no dicen nada. Sin esto,
  // abrir conexiones vacías bastaba para dejar al nodo sin descriptores y pararlo.
  const fdLimit = (() => { try { const n = Number(execSync('ulimit -n', { shell: '/bin/sh', stdio: ['ignore', 'pipe', 'ignore'] }).toString()); return Number.isFinite(n) && n > 0 ? n : 1024; } catch { return 256; } })();
  // El tope es de TODAS las conexiones del nodo, no de cada servidor: con HTTPS propio hay dos (HTTP y HTTPS), y con
  // «la mitad de los descriptores» cada uno, entre los dos se los llevaban todos (ronda 35).
  const servers = config.https && !config.proxy ? 2 : 1;
  // (Lo que el operador ponga a mano no puede pasar de eso: un tope mayor que los descriptores no protege de nada.)
  const half = Math.max(32, Math.floor(Math.min(fdLimit, 8192) / 2));
  const maxConnections = Math.max(16, Math.floor(Math.min(config.maxConnections ?? half, half) / servers));
  outbound.cap = Math.max(16, Math.floor(Math.min(fdLimit, 8192) / 4)); // las salientes: como mucho, otro cuarto
  const perOrigin = Math.max(8, Math.floor(maxConnections / 8));
  const openFrom = new Map(); // origen → conexiones abiertas
  function bound(srv) {
    srv.maxConnections = maxConnections;
    srv.headersTimeout = 10_000; // la cabecera de una petición tiene que llegar pronto
    srv.requestTimeout = 120_000;
    srv.keepAliveTimeout = 5_000;
    srv.on('connection', (sock) => {
      const from = sock.remoteAddress ?? '';
      const n = (openFrom.get(from) ?? 0) + 1;
      if (n > perOrigin && !localNet) { sock.destroy(); return; } // en una red local de pruebas todos comparten origen
      openFrom.set(from, n);
      sock.once('close', () => { const m = (openFrom.get(from) ?? 1) - 1; if (m > 0) openFrom.set(from, m); else openFrom.delete(from); });
      sock.setTimeout(30_000, () => sock.destroy()); // medio minuto sin enviar ni recibir nada: fuera
    });
    return srv;
  }
  const server = bound(http.createServer(onRequest));
  await new Promise((resolve, reject) => server.once('error', reject).listen(config.port, resolve));
  // HTTPS automático: el nodo pide y renueva sus certificados. Solo para su propio nombre y para los dominios
  // verificados que apuntan a una app (la misma regla que /_/api/tls).
  if (config.https && !config.proxy) {
    secure = startHttps({ dir, config, log, handler: onRequest, allowed: async (h) => ownHosts.has(h) || !!(await domainService(h)) });
    bound(secure.server);
    await secure.listen(config.httpsPort ?? 443);
    log(`HTTPS: puerto ${config.httpsPort ?? 443}, certificados automáticos`);
  }
  log(`webchain · red ${kernel.chain} · nodo ${wallet.address.slice(0, 12)}… · altura ${kernel.height}`);
  log(`Web:   ${myUrl}/`);
  log(`Apps:  ${myUrl}/<nombre>/`);
  heartbeat();
  setInterval(heartbeat, 3000).unref();
  // La poda del fichero del libro, una vez al día si hay algo que quitar (ADR 0055).
  setInterval(() => { try { compact(true); } catch (e) { log(`libro: no se pudieron retirar los zips de versiones superadas (${e.message}); se reintentará`); } }, 24 * 3600_000).unref();
  return { kernel, server, wallet, secure };
}

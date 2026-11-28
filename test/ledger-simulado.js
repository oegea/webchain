// Un Ledger simulado para las pruebas de la web. Se inyecta en la página y sustituye a `navigator.hid` por un
// aparato falso que habla como uno de verdad: informes HID de 64 bytes con el entramado de Ledger, y detrás la app
// Webchain tal como la describe ledger/PROTOCOL.md (versión, dirección, firma por trozos y sus códigos de error).
// Firma DE VERDAD, con la clave de la cuenta m/44'/7765'/n'/0' de una frase de prueba (derivada con root/hd.js),
// así que la red acepta las operaciones. La web no sabe que es falso: se prueba su transporte WebHID real.
//
// Dos usos:
//   · aparato simulado (por defecto): contesta este fichero;
//   · puente (`bridge: true`): cada orden se pasa a Node por `window.ledgerBridgeSend` y Node la lleva a otro sitio
//     (el emulador Speculos, en test/ledger-emulador.mjs).
//
// Desde la prueba se maneja con `window.__ledger`:
//   hid, plugged, granted, productId, locked, app, phrase   estado del navegador y del aparato
//   version: [a, b, c] | null          versión de la app Webchain del aparato; null = la que publica la red
//                                      (/ledger-app/app.json), que es también la que queda tras instalar desde la web
//   approve: 'yes' | 'no' | 'wait'     qué hace «el usuario» cuando el aparato le pregunta; con 'wait', espera a press()
//   press(true|false)                  pulsa aceptar o rechazar            waiting: ¿hay una pregunta en pantalla?
//   unplug() / replug({ forget })      desenchufa / el aparato se reconecta (forget: el navegador olvida el permiso)
//   seen: [...]                        lo que ha «enseñado» el aparato      sent: nº de órdenes recibidas
//   bolos                              el panel simulado (instalar apps): bolos.received, bolos.installed

/** Frase de prueba: la pública de Speculos, el emulador de Ledger. Nunca para fondos reales. */
export const TEST_PHRASE = 'glory promote mansion idle axis finger extra february uncover one trip resource lawn turtle enact monster seven myth punch hobby comfort wild raise skin';
export const OTHER_PHRASE = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';
import { makeBolos } from './bolos-simulado.mjs';
export const PRODUCT = { nanosp: 0x5011, nanox: 0x4011 };

/** Código que se evalúa en la página (o se registra para cada documento nuevo). */
export const fakeLedgerSource = (cfg = {}) => `(${install.toString()})(${JSON.stringify(cfg)}, ${makeBolos.toString()})`;

function install(cfg, makeBolos) {
  if (window.__ledger) { Object.assign(window.__ledger, cfg); return; }
  const sim = window.__ledger = {
    hid: true, plugged: true, granted: false, productId: 0x5011, locked: false, app: 'Webchain', version: null, phrase: '',
    approve: 'yes', waiting: false, seen: [], sent: 0, asked: 0, bridge: false, ...cfg,
  };
  const enc = new TextEncoder();
  const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  const unhex = (s) => new Uint8Array((s.match(/../g) ?? []).map((x) => parseInt(x, 16)));
  const b64u = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const sw = (n) => [n >> 8, n & 0xff];
  const canonical = (v) => (Array.isArray(v) ? '[' + v.map(canonical).join(',') + ']'
    : v && typeof v === 'object' ? '{' + Object.keys(v).sort().map((k) => JSON.stringify(k) + ':' + canonical(v[k])).join(',') + '}' : JSON.stringify(v));

  // ── La app Webchain (PROTOCOL.md) ──
  const keys = new Map();
  async function account(n) {
    const id = sim.phrase + '#' + n;
    if (!keys.has(id)) {
      const [hd, wc] = await Promise.all([import('/hd.js'), import('/_/client.js')]);
      const w = await wc.walletFromSecret(await hd.accountSecret(sim.phrase, n));
      const pub = unhex(w.address.slice(1));
      const key = await crypto.subtle.importKey('jwk', { kty: 'OKP', crv: 'Ed25519', x: b64u(pub), d: w.secret }, { name: 'Ed25519' }, false, ['sign']);
      keys.set(id, { address: w.address, pub, key });
    }
    return keys.get(id);
  }
  let resolveAsk = null;
  const ask = (what) => {
    sim.seen.push(what);
    if (sim.approve !== 'wait') return new Promise((ok) => setTimeout(() => ok(sim.approve === 'yes'), 150));
    sim.waiting = true;
    return new Promise((ok) => { resolveAsk = ok; });
  };
  sim.press = (yes) => { const r = resolveAsk; resolveAsk = null; sim.waiting = false; r?.(yes); };
  const integersOnly = (v) => (typeof v === 'number' ? Number.isSafeInteger(v) : !v || typeof v !== 'object' || Object.values(v).every(integersOnly));
  // La versión de la app: la que diga la prueba o, si no dice nada, la publicada por la red (así el aparato simulado
  // está «al día» sin tener que tocar este fichero con cada versión).
  const appVersion = async () => (sim.version ??= await fetch('/ledger-app/app.json').then((r) => r.json()).then((a) => a.version.split('.').map(Number)).catch(() => [0, 0, 0]));
  let msg = null; // firma por trozos en curso: { n, bytes }
  async function app(a) {
    const [cla, ins, p1, p2, lc] = a;
    const data = a.slice(5, 5 + lc);
    if (sim.locked) return sw(0x5515);
    if (cla === 0xb0 && ins === 0x01) { // orden del sistema: qué hay abierto
      const name = enc.encode(sim.app), ver = enc.encode(sim.app === 'Webchain' ? (await appVersion()).join('.') : '1.1.2');
      return [1, name.length, ...name, ver.length, ...ver, 1, 0, ...sw(0x9000)];
    }
    // En el panel, las órdenes del cargador (instalar una app) las atiende el panel simulado de test/bolos-simulado.mjs.
    if (sim.app === 'BOLOS' && cla === 0xe0) {
      if (!sim.bolos) {
        const [k1, loader] = await Promise.all([import('/secp256k1.js'), import('/ledger-loader.js')]);
        sim.bolos = makeBolos({ k1, records: loader.records }, { approve: (q) => ask(q) });
        // Al abrir una app el aparato se reconecta por USB: la orden de abrir se queda sin respuesta.
        // (La app que se abre desde el panel es la recién instalada: la publicada.)
        sim.bolos.onOpen = (name) => { sim.app = name; sim.version = null; sim.replug({ forget: !!sim.forgetOnOpen }); };
      }
      return [...(await sim.bolos.exchange(a))];
    }
    if (sim.app !== 'Webchain') return sw(0x6d00); // otra app: no entiende nuestras órdenes
    if (cla !== 0xe0) return sw(0x6e00);
    if (ins !== 0x03) msg = null; // cualquier otra orden descarta el mensaje a medias
    if (ins === 0x01) return p1 || p2 ? sw(0x6a86) : [...(await appVersion()), ...sw(0x9000)];
    if (ins === 0x02) {
      if (p1 > 1 || p2) return sw(0x6a86);
      if (lc !== 4) return sw(0x6700);
      if (data[0] & 0x80) return sw(0x6a80);
      const acc = await account(new DataView(data.buffer, data.byteOffset).getUint32(0));
      if (p1 === 1 && !(await ask({ kind: 'address', address: acc.address }))) return sw(0x6985);
      return [...acc.pub, ...sw(0x9000)];
    }
    if (ins === 0x03) {
      if ((p1 !== 0x00 && p1 !== 0x80) || (p2 !== 0x00 && p2 !== 0x80)) return sw(0x6a86);
      if (p1 === 0x00) {
        if (lc < 4) { msg = null; return sw(0x6700); }
        msg = { n: new DataView(data.buffer, data.byteOffset).getUint32(0), bytes: [...data.slice(4)] };
      } else {
        if (!msg) return sw(0xb007);
        msg.bytes.push(...data);
      }
      if (msg.bytes.length > 16384) { msg = null; return sw(0x6700); }
      if (p2 === 0x80) return sw(0x9000);
      const m = msg; msg = null;
      if (m.n & 0x80000000) return sw(0x6a80);
      const acc = await account(m.n);
      const bytes = new Uint8Array(m.bytes);
      let text, tx;
      try { text = new TextDecoder('utf-8', { fatal: true }).decode(bytes); tx = JSON.parse(text); } catch { return sw(0x6a80); }
      // Exactamente canónico, con los campos de una operación, solo enteros, y firmado por la cuenta pedida.
      const fields = Object.keys(tx ?? {}).sort().join();
      if (canonical(tx) !== text || !['args,chain,from,method,nonce,service', 'args,chain,from,method,nonce,service,value'].includes(fields) || !integersOnly(tx) || tx.from !== acc.address) return sw(0x6a80);
      // Una operación del root, o está en la tabla de la app, encaja en su vista legible y se puede enseñar, o no se
      // firma (ni en bruto ni a ciegas). La regla es la de la app (ledger/src/tx.rs); aquí se toma de su espejo en
      // la web, que test/ledger-emulador.mjs y test/ledger-tabla.js comparan con la app de verdad.
      if ((await import('/ledger.js')).unreviewable(tx)) return sw(0x6a80);
      // A ciegas, solo otros servicios: el texto libre de una operación del root se enseña simplificado.
      const blind = tx.service !== 'root' && (/[^\x20-\x7e]/.test(text) || [tx.chain, tx.service, tx.method].some((s) => typeof s !== 'string' || !s || /[\\"]/.test(s)));
      if (!(await ask({ kind: 'sign', account: m.n, text, blind, sha256: hex(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))) }))) return sw(0x6985);
      return [...new Uint8Array(await crypto.subtle.sign({ name: 'Ed25519' }, acc.key, bytes)), ...sw(0x9000)];
    }
    return sw(0x6d00);
  }

  // ── Puente: la orden sale de la página y la contesta Node ──
  const replies = new Map();
  let serial = 0;
  window.__ledgerBridgeReply = (id, answer) => { replies.get(id)?.(unhex(answer)); replies.delete(id); };
  const bridged = (a) => new Promise((ok) => { const id = ++serial; replies.set(id, ok); window.ledgerBridgeSend(JSON.stringify({ id, apdu: hex(a) })); });

  // ── El aparato USB: informes de 64 bytes, canal 0x0101, etiqueta 0x05 ──
  class Device extends EventTarget {
    vendorId = 0x2c97; productName = 'Ledger'; collections = [{ usagePage: 0xffa0, usage: 1 }]; opened = false;
    get productId() { return sim.productId; }
    async open() { if (!sim.plugged) throw new DOMException('Failed to open the device.', 'NotAllowedError'); this.opened = true; }
    async close() { this.opened = false; }
    async sendReport(_id, report) {
      if (!sim.plugged || !this.opened) throw new DOMException('Failed to write the report.', 'NotAllowedError');
      const p = new Uint8Array(report.buffer ?? report, report.byteOffset ?? 0, report.byteLength);
      const seq = (p[3] << 8) | p[4];
      if (seq === 0) { this.want = (p[5] << 8) | p[6]; this.got = [...p.slice(7)]; } else this.got.push(...p.slice(5));
      if (this.got.length < this.want) return;
      const apdu = new Uint8Array(this.got.slice(0, this.want));
      sim.sent += 1;
      const generation = this.generation;
      // La respuesta llega cuando llegue (puede esperar al usuario): no bloquea el envío, como en un aparato real.
      Promise.resolve(sim.bridge ? bridged(apdu) : app(apdu)).then((answer) => {
        if (!sim.plugged || generation !== this.generation) return; // se desenchufó: no hay respuesta
        const body = new Uint8Array([answer.length >> 8, answer.length & 0xff, ...answer]);
        for (let off = 0, n = 0; off < body.length; off += 59, n++) {
          const out = new Uint8Array(64);
          out.set([0x01, 0x01, 0x05, n >> 8, n & 0xff]);
          out.set(body.subarray(off, off + 59), 5);
          this.dispatchEvent(Object.assign(new Event('inputreport'), { data: new DataView(out.buffer), device: this, reportId: 0 }));
        }
      });
    }
    generation = 0;
  }
  const device = new Device();
  const hid = new (class extends EventTarget {
    async getDevices() { return sim.plugged && sim.granted ? [device] : []; }
    async requestDevice() { sim.asked += 1; if (!sim.plugged) return []; sim.granted = true; return [device]; }
  })();
  const gone = () => { device.opened = false; device.generation += 1; resolveAsk = null; sim.waiting = false; msg = null; hid.dispatchEvent(Object.assign(new Event('disconnect'), { device })); };
  sim.unplug = () => { sim.plugged = false; gone(); };
  sim.replug = ({ forget = false } = {}) => { gone(); sim.plugged = true; if (forget) sim.granted = false; };
  Object.defineProperty(Navigator.prototype, 'hid', { configurable: true, get: () => (sim.hid ? hid : undefined) });
}

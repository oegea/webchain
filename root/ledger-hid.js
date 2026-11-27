// Transporte USB de un Ledger por WebHID (Chrome, Edge, Brave y Opera de escritorio).
// Solo lleva y trae bytes: el protocolo de la app está en `ledger.js`, que trabaja con cualquier transporte.
//
// Entramado HID de Ledger (ledger/PROTOCOL.md, «Transport and framing»): informes de 64 bytes con canal 0x0101,
// etiqueta 0x05 y número de secuencia; el primero lleva además la longitud total.
import { LedgerError, VENDOR_ID, modelOf } from './ledger.js';

const PACKET = 64;
const HEAD = [0x01, 0x01, 0x05];

/** Trocea una orden en informes de 64 bytes. */
export function frame(apdu) {
  const body = new Uint8Array(2 + apdu.length);
  body[0] = apdu.length >> 8; body[1] = apdu.length & 0xff;
  body.set(apdu, 2);
  const out = [];
  for (let off = 0, seq = 0; off < body.length; off += PACKET - 5, seq++) {
    const p = new Uint8Array(PACKET);
    p.set([...HEAD, seq >> 8, seq & 0xff]);
    p.set(body.subarray(off, off + PACKET - 5), 5);
    out.push(p);
  }
  return out;
}

/** Junta los informes de una respuesta. `push(informe)` devuelve la respuesta completa, o null si faltan trozos. */
export function reader() {
  let want = 0, got = [], seq = 0;
  return (p) => {
    if (p[0] !== HEAD[0] || p[1] !== HEAD[1] || p[2] !== HEAD[2] || ((p[3] << 8) | p[4]) !== seq) return null; // de otro canal, o fuera de orden
    let data = p.subarray(5);
    if (seq === 0) { want = (data[0] << 8) | data[1]; data = data.subarray(2); }
    seq += 1;
    got.push(...data);
    if (got.length < want) return null;
    const full = new Uint8Array(got.slice(0, want));
    want = 0; got = []; seq = 0;
    return full;
  };
}

const hid = () => (typeof navigator !== 'undefined' ? navigator.hid : undefined);
/** ¿Puede este navegador hablar con un Ledger? */
export const supported = () => !!hid();

// La interfaz buena de un Ledger es la de uso 0xffa0; algunas apps exponen además otra (FIDO).
const pick = (devices) => {
  const ours = devices.filter((d) => d.vendorId === VENDOR_ID);
  return ours.find((d) => d.collections?.some((c) => c.usagePage === 0xffa0)) ?? ours[0] ?? null;
};

let current = null; // el transporte abierto: solo uno a la vez

function wrap(device) {
  const push = reader();
  let waiting = null;  // { ok, no } de la orden en curso
  let queue = Promise.resolve();
  let closed = false;
  const abort = (err) => { const w = waiting; waiting = null; w?.no(err); };
  const onReport = (ev) => {
    const full = push(new Uint8Array(ev.data.buffer, ev.data.byteOffset, ev.data.byteLength));
    if (full && waiting) { const w = waiting; waiting = null; w.ok(full); }
  };
  // Se desenchufa, se apaga o cambia de app (el aparato se reconecta): la orden en curso ya no tendrá respuesta.
  const onGone = (ev) => { if (ev.device === device) { closed = true; abort(new LedgerError('disconnected')); if (current === transport) current = null; } };
  device.addEventListener('inputreport', onReport);
  hid().addEventListener('disconnect', onGone);
  const transport = {
    model: modelOf(device.productId),
    productId: device.productId,
    get open() { return !closed && device.opened; },
    /** Envía una orden y espera su respuesta. Las órdenes van de una en una. */
    exchange(apdu) {
      const run = async () => {
        if (closed || !device.opened) throw new LedgerError('disconnected');
        const answer = new Promise((ok, no) => { waiting = { ok, no }; });
        answer.catch(() => {}); // si falla el envío, el fallo que cuenta es ese
        try { for (const p of frame(apdu)) await device.sendReport(0, p); } catch { waiting = null; throw new LedgerError('disconnected'); }
        return answer;
      };
      const next = queue.then(run, run);
      queue = next.catch(() => {});
      return next;
    },
    /** Suelta el aparato. Una orden a medias (el usuario aún no ha respondido) termina con «cancelled». */
    async close() {
      if (closed) return;
      closed = true;
      abort(new LedgerError('cancelled'));
      device.removeEventListener('inputreport', onReport);
      hid().removeEventListener('disconnect', onGone);
      if (current === transport) current = null;
      try { await device.close(); } catch { /* ya estaba cerrado */ }
    },
  };
  return transport;
}

/**
 * El transporte del Ledger conectado, o null si no hay ninguno con permiso.
 * Con `ask`, si no lo hay se abre el diálogo del navegador para elegirlo: solo funciona dentro de un clic.
 */
export async function connect({ ask = false } = {}) {
  if (!supported()) throw new LedgerError('no_hid');
  if (current?.open) return current;
  current = null;
  let device = pick(await hid().getDevices());
  if (!device && ask) {
    try { device = pick(await hid().requestDevice({ filters: [{ vendorId: VENDOR_ID }] })); } catch { device = null; }
  }
  if (!device) return null;
  // Si otro programa lo tiene ocupado (Ledger Live abierto), el navegador no puede abrirlo.
  if (!device.opened) { try { await device.open(); } catch { throw new LedgerError('in_use'); } }
  current = wrap(device);
  return current;
}

/** Suelta el aparato (para que lo use otro programa, o al terminar). */
export async function release() { await current?.close(); current = null; }

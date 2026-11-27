// Un panel de Ledger («BOLOS») simulado: la parte del aparato que acepta instalar apps. Para probar el instalador de
// la web (root/ledger-loader.js) sin un aparato, porque el emulador de Ledger (Speculos) no trae el panel.
//
// Hace de APARATO en el canal seguro, escrito a partir del código de la herramienta oficial (ledgerblue 0.1.58):
// comprueba los certificados del instalador, pregunta «al usuario», da los suyos, y después comprueba y descifra
// cada orden. Guarda las órdenes descifradas en `received`: lo que una prueba compara con el guion enviado.
//
// Es un MODELO, no el firmware: demuestra que el instalador de la web habla igual que la herramienta oficial (que
// también se conecta a este simulador, en test/ledger-oficial.mjs), no que un aparato real se comporte así.
//
// `makeBolos` no usa nada de fuera de sí misma (recibe la curva y la capa de registros): así su mismo código se
// inyecta también en la página de las pruebas de navegador (test/ledger-simulado.js).
import { createServer } from 'node:net';
import * as k1 from '../root/secp256k1.js';
import { records } from '../root/ledger-loader.js';

/**
 * Opciones: targetId, firmware, locked, app (nombre de lo que hay abierto; 'BOLOS' = el panel),
 *   approve(pregunta) → true | false   lo que responde «el usuario» ({ kind: 'manager' | 'install' | 'delete' | 'open', … })
 *   failAt: { n, sw }                  responde ese estado en la orden n del guion (511F, 6A84…)
 *   tamper: 'reply'                    estropea una respuesta cifrada (para probar que la web lo nota)
 */
export function makeBolos({ k1, records }, opts = {}) {
  const concat = (...parts) => { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out; };
  const sw = (n, data = []) => new Uint8Array([...data, n >> 8, n & 0xff]);
  const enc = new TextEncoder();
  const dev = {
    targetId: 0x33100004, firmware: '1.3.1', locked: false, app: 'BOLOS', approve: async () => true, failAt: null, tamper: null,
    ...opts,
    seen: [],        // lo que ha preguntado al usuario
    received: [],    // órdenes del guion, ya descifradas
    installed: new Map(), // apps puestas: nombre → nº de trozos de código
    apdus: 0,
  };
  let s = {}; // sesión del canal
  const deviceKey = k1.randomKey(), devicePub = k1.publicKey(deviceKey);
  const cert = (header, pub, sig) => concat([header.length], header, [pub.length], pub, [sig.length], sig);
  const readCert = (d) => { const pub = d.slice(1, 1 + d[0]); const at = 1 + d[0]; return { pub, sig: d.slice(at + 1, at + 1 + d[at]) }; };
  const ask = async (what) => { dev.seen.push(what); return dev.approve(what); };

  async function command(plain) {
    const n = dev.received.length;
    dev.received.push(plain);
    if (dev.failAt && dev.failAt.n === n) return sw(dev.failAt.sw);
    const name = () => new TextDecoder().decode(plain.slice(2, 2 + plain[1]));
    if (plain[0] === 0x0c) { // borrar por nombre: si no está, no pasa nada
      if (dev.installed.has(name()) && s.script === undefined && !(await ask({ kind: 'delete', name: name() }))) return sw(0x5501);
      dev.installed.delete(name());
      s.name = name();
    } else if (plain[0] === 0x0b) { // crear: nivel de API y tamaños. El nombre va dentro del código; aquí se toma el del borrado previo
      s.creating = { name: s.name ?? '?', apiLevel: plain[1], chunks: 0 };
    } else if (plain[0] === 0x06) {
      if (!s.creating) return sw(0x6985);
      s.creating.chunks += 1;
    } else if (plain[0] === 0x09) { // confirmar: el aparato enseña la app y pide el PIN
      if (!s.creating) return sw(0x6985);
      if (!(await ask({ kind: 'install', name: s.creating.name }))) return sw(0x5501);
      dev.installed.set(s.creating.name, s.creating.chunks);
      s.creating = null;
    }
    s.script = true;
    return sw(0x9000);
  }

  /** Una orden entra, una respuesta sale (con los 2 bytes de estado). */
  dev.exchange = async (a) => {
    a = new Uint8Array(a);
    dev.apdus += 1;
    const [cla, ins, p1, , lc] = a;
    const data = a.slice(5, 5 + (lc ?? 0));
    if (dev.locked) return sw(0x5515);
    if (cla === 0xb0 && ins === 0x01) {
      const name = enc.encode(dev.app), ver = enc.encode(dev.app === 'BOLOS' ? dev.firmware : '0.1.3');
      return sw(0x9000, [1, name.length, ...name, ver.length, ...ver, 1, 0]);
    }
    if (dev.app !== 'BOLOS') return sw(cla === 0xe0 ? 0x6d00 : 0x6e00); // hay una app abierta: el panel no contesta
    if (cla !== 0xe0) return sw(0x6e00);
    if (ins === 0x01) { const v = enc.encode(dev.firmware); return sw(0x9000, [dev.targetId >>> 24, (dev.targetId >>> 16) & 0xff, (dev.targetId >>> 8) & 0xff, dev.targetId & 0xff, v.length, ...v, 4, 0, 0, 0, 0]); }
    if (ins === 0xd8) {
      const name = new TextDecoder().decode(data);
      if (!dev.installed.has(name)) return sw(0x6807);
      if (!(await ask({ kind: 'open', name }))) return sw(0x5501);
      dev.app = name; dev.onOpen?.(name);
      return sw(0x9000);
    }
    if (ins === 0x04) {
      s = {};
      const id = ((data[0] << 24) | (data[1] << 16) | (data[2] << 8) | data[3]) >>> 0;
      return sw(id === dev.targetId ? 0x9000 : 0x6484);
    }
    if (ins === 0x50) {
      if (data.length !== 8) return sw(0x6700);
      s = { nonce: data, deviceNonce: crypto.getRandomValues(new Uint8Array(8)) };
      return sw(0x9000, [0, 0, 0, 1, ...s.deviceNonce]);
    }
    if (ins === 0x51 && p1 === 0x00) {
      if (!s.nonce) return sw(0x6985);
      const c = readCert(data);
      if (!(await k1.verify(c.pub, concat([0x01], c.pub), c.sig))) return sw(0x6982);
      s.master = c.pub;
      return sw(0x9000);
    }
    if (ins === 0x51 && p1 === 0x80) {
      if (!s.master) return sw(0x6985);
      const c = readCert(data);
      if (!(await k1.verify(s.master, concat([0x11], s.nonce, s.deviceNonce, c.pub), c.sig))) return sw(0x6982);
      // La clave maestra no es de Ledger: el aparato pregunta.
      if (!(await ask({ kind: 'manager' }))) { s = {}; return sw(0x5501); }
      s.hostEphemeral = c.pub;
      return sw(0x9000);
    }
    if (ins === 0x52 && p1 === 0x00) {
      if (!s.hostEphemeral) return sw(0x6985);
      // Certificado del aparato: lo firmaría el fabricante. Aquí va una firma cualquiera; el instalador no la comprueba.
      const header = new Uint8Array([0x02, 0x01, 0x02, 0x03, 0x04]);
      return sw(0x9000, cert(header, devicePub, await k1.sign(k1.randomKey(), concat([0x02], header, devicePub))));
    }
    if (ins === 0x52 && p1 === 0x80) {
      if (!s.hostEphemeral) return sw(0x6985);
      s.ephemeral = k1.randomKey();
      const pub = k1.publicKey(s.ephemeral);
      return sw(0x9000, cert(new Uint8Array(0), pub, await k1.sign(deviceKey, concat([0x12], s.deviceNonce, s.nonce, pub))));
    }
    if (ins === 0x53) {
      if (!s.ephemeral) return sw(0x6985);
      const secret = await k1.ecdh(s.ephemeral, s.hostEphemeral);
      s.rx = await records(secret); s.tx = await records(secret);
      return sw(0x9000);
    }
    if (ins === 0x00) {
      if (!s.rx) return sw(0x6985);
      let plain;
      try { plain = await s.rx.unwrap(data); } catch { s = {}; return sw(0x6982); } // orden manipulada: se cierra el canal
      const out = await command(plain);
      if (dev.tamper === 'reply' && dev.received.length === 3) { const r = await s.tx.wrap(new Uint8Array([1, 2, 3])); r[0] ^= 1; return sw(0x9000, r); }
      return out;
    }
    return sw(0x6d00);
  };

  return dev;
}

/** El panel simulado en Node. `listen(puerto)` lo sirve por TCP con el entramado del emulador de Ledger, que es al que sabe conectarse la herramienta oficial. */
export function bolos(opts = {}) {
  const dev = makeBolos({ k1, records }, opts);
  dev.listen = (port) => new Promise((ok, no) => {
    const server = createServer((socket) => {
      let buf = Buffer.alloc(0), queue = Promise.resolve();
      socket.on('error', () => {});
      socket.on('data', (chunk) => {
        buf = Buffer.concat([buf, chunk]);
        while (buf.length >= 4 && buf.length >= 4 + buf.readUInt32BE(0)) {
          const len = buf.readUInt32BE(0), apdu = buf.subarray(4, 4 + len);
          buf = buf.subarray(4 + len);
          queue = queue.then(async () => {
            const r = await dev.exchange(apdu);
            const head = Buffer.alloc(4); head.writeUInt32BE(r.length - 2);
            socket.write(Buffer.concat([head, Buffer.from(r)]));
          });
        }
      });
    });
    server.once('error', no);
    server.listen(port, '0.0.0.0', () => ok(server));
  });
  return dev;
}

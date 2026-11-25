// Leer y crear ficheros .zip en el navegador, sin librerías. Sirve para publicar una app arrastrando
// su carpeta: se empaqueta aquí mismo y la red recibe un .zip normal.
const enc = new TextEncoder();
const dec = new TextDecoder();

/** Lista de ficheros de un .zip: [{ name, size }]. Lanza 'bad_zip' si no lo es. */
export function inspect(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let p = bytes.length - 22;
  while (p >= 0 && v.getUint32(p, true) !== 0x06054b50) p -= 1; // fin del directorio central
  if (p < 0) throw new Error('bad_zip');
  const count = v.getUint16(p + 10, true);
  let o = v.getUint32(p + 16, true);
  const out = [];
  for (let i = 0; i < count; i++) {
    if (o + 46 > bytes.length || v.getUint32(o, true) !== 0x02014b50) throw new Error('bad_zip');
    const nameLen = v.getUint16(o + 28, true);
    const name = dec.decode(bytes.subarray(o + 46, o + 46 + nameLen)).replace(/^\.\//, '');
    if (!name.endsWith('/')) out.push({ name, size: v.getUint32(o + 24, true) });
    o += 46 + nameLen + v.getUint16(o + 30, true) + v.getUint16(o + 32, true);
  }
  return out;
}

const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  return t;
})();
function crc32(b) {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
async function deflate(bytes) {
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
}

/** Crea un .zip a partir de [{ path, bytes }]. */
export async function pack(files) {
  const parts = [];
  const central = [];
  let offset = 0;
  for (const f of [...files].sort((a, b) => (a.path < b.path ? -1 : 1))) {
    const name = enc.encode(f.path);
    const data = await deflate(f.bytes);
    const crc = crc32(f.bytes);
    const fill = (view, at) => { // campos comunes a la cabecera local y a la del directorio
      view.setUint16(at, 20, true); view.setUint16(at + 2, 0x0800, true); view.setUint16(at + 4, 8, true);
      view.setUint16(at + 6, 0, true); view.setUint16(at + 8, 0x21, true);
      view.setUint32(at + 10, crc, true); view.setUint32(at + 14, data.length, true); view.setUint32(at + 18, f.bytes.length, true);
      view.setUint16(at + 22, name.length, true);
    };
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true); fill(local, 4);
    const dir = new DataView(new ArrayBuffer(46));
    dir.setUint32(0, 0x02014b50, true); dir.setUint16(4, 20, true); fill(dir, 6); dir.setUint32(42, offset, true);
    parts.push(new Uint8Array(local.buffer), name, data);
    central.push(new Uint8Array(dir.buffer), name);
    offset += 30 + name.length + data.length;
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, central.reduce((t, c) => t + c.length, 0), true); end.setUint32(16, offset, true);
  const all = [...parts, ...central, new Uint8Array(end.buffer)];
  const out = new Uint8Array(all.reduce((t, c) => t + c.length, 0));
  let at = 0;
  for (const c of all) { out.set(c, at); at += c.length; }
  return out;
}

// Atajo · fotos y enlaces cortos. La ejecutan todos los validadores con cada operación.
//
// Idea central: lo grande (los bytes de la foto) NO se escribe en el almacén. Viaja en los datos de la operación,
// que la red guarda en el libro de todos modos y cobra por tamaño. Aquí solo se anota una ficha pequeña que dice
// en qué operación está (ctx.tx). La página lee la ficha y luego la operación (`/_/api/tx/<huella>`).
// Una operación no pasa de 32 KB, así que una foto ligera es UNA firma y una foto grande se reparte en varias
// operaciones («partes»), cada una con su firma y su comisión. Pedir la retirada de una operación retira justo ese
// bloque de datos.
//
// Claves del almacén:
//   n:p, n:l                 cuántas fotos y cuántos enlaces hay (el siguiente número de orden)
//   p:00000042               ficha de la foto 42          l:00000042   ficha del enlace 42
//   u:<wallet>:p:00000042    la misma ficha, para listar «lo mío» con un prefijo (lo mismo con :l:)
//   c:00000042:0002          en qué operación está la parte 2 de la foto 42 (la parte 1 va en la propia ficha)
//
// Lo que esta lógica NO puede hacer: comprobar que los bytes son de verdad una imagen (no hay con qué abrirla, y
// recorrerlos costaría más cómputo del que hay). Solo mira la cabecera. La página valida al subir y al mostrar.

const MAX_PHOTO = 30000; // caracteres de base64 por operación: unos 22 KB de imagen. Una operación entera no pasa de 32 KB
const MAX_PARTS = 400;   // partes de una foto: unos 9 MB. Quien sube paga cada una
const MAX_URL = 2000;
const MAX_NOTE = 80;
// Cabecera de cada formato admitido, tal como empieza en base64.
const HEAD = { 'image/webp': 'UklGR', 'image/jpeg': '/9j/', 'image/png': 'iVBORw0KGgo' };

const pad = (n) => String(n).padStart(8, '0');
const note = (v) => (typeof v === 'string' ? v.trim().slice(0, MAX_NOTE) : '');

function next(kind) {
  const n = (db.get('n:' + kind) ?? 0) + 1;
  db.set('n:' + kind, n);
  return n;
}

function save(kind, n, card) {
  db.set(kind + ':' + pad(n), card);
  db.set('u:' + ctx.sender + ':' + kind + ':' + pad(n), card);
}

export function photo({ data, mime, w, h, title, parts }) {
  if (typeof data !== 'string' || !data) fail('no_photo');
  if (data.length > MAX_PHOTO) fail('too_big', { max: MAX_PHOTO });
  const head = HEAD[mime];
  if (!head) fail('bad_format');
  if (data.slice(0, head.length) !== head) fail('not_an_image');
  if (!Number.isInteger(w) || !Number.isInteger(h) || w < 1 || h < 1 || w > 8192 || h > 8192) fail('bad_size');
  if (parts === undefined) parts = 1;
  if (!Number.isInteger(parts) || parts < 1 || parts > MAX_PARTS) fail('bad_parts', { max: MAX_PARTS });
  const n = next('p');
  save('p', n, { tx: ctx.tx, by: ctx.sender, time: ctx.time, mime, w, h, chars: data.length, parts, title: note(title) });
  return { n };
}

// Una parte más de una foto grande. Solo la añade quien empezó la foto, solo las partes que anunció, y cada una
// una sola vez: nadie puede cambiar ni completar la foto de otro, ni sustituir una parte ya subida.
export function part({ n, i, data }) {
  if (!Number.isInteger(n) || n < 1 || !Number.isInteger(i)) fail('bad_number');
  if (typeof data !== 'string' || !data) fail('no_photo');
  if (data.length > MAX_PHOTO) fail('too_big', { max: MAX_PHOTO });
  const card = db.get('p:' + pad(n));
  if (!card || card.gone) fail('not_found');
  if (card.by !== ctx.sender) fail('not_yours');
  if (i < 2 || i > (card.parts ?? 1)) fail('bad_part');
  const key = 'c:' + pad(n) + ':' + String(i).padStart(4, '0');
  if (db.get(key)) fail('already_there');
  db.set(key, ctx.tx);
  return { n, i };
}

export function link({ url, title }) {
  if (typeof url !== 'string') fail('no_url');
  if (url.length > MAX_URL) fail('too_long', { max: MAX_URL });
  // Solo direcciones web: nada de javascript:, data: ni otros esquemas. Sin espacios ni caracteres de control.
  const low = url.slice(0, 8).toLowerCase();
  if (low.slice(0, 7) !== 'http://' && low !== 'https://') fail('bad_url');
  for (let i = 0; i < url.length; i++) { const c = url.charCodeAt(i); if (c <= 32 || c === 127) fail('bad_url'); }
  if (url.length - (low === 'https://' ? 8 : 7) < 3) fail('bad_url');
  const n = next('l');
  save('l', n, { tx: ctx.tx, by: ctx.sender, time: ctx.time, url, title: note(title) });
  return { n };
}

// Quita una ficha de las listas. Puede hacerlo quien la subió o quien publicó la app.
// No borra nada del libro: la operación original sigue ahí. Para eso está la retirada de la red.
export function remove({ kind, n }) {
  if (kind !== 'p' && kind !== 'l') fail('bad_kind');
  if (!Number.isInteger(n) || n < 1) fail('bad_number');
  const card = db.get(kind + ':' + pad(n));
  if (!card || card.gone) fail('not_found');
  if (ctx.sender !== card.by && ctx.sender !== ctx.owner) fail('not_yours');
  db.set(kind + ':' + pad(n), { gone: true, by: card.by, time: card.time, removed: ctx.time });
  db.del('u:' + card.by + ':' + kind + ':' + pad(n));
  return { n };
}

// WhatsChain · mensajes cifrados entre perfiles. La ejecutan todos los validadores con cada operación.
//
// Qué hace esta lógica y qué no:
//  · NO lee ni puede leer ningún mensaje. Lo que llega en `data` ya viene cifrado desde el navegador de quien escribe,
//    para la clave del perfil destinatario. Aquí solo se anota en qué operación está (ctx.tx), quién lo envía y cuándo.
//  · SÍ decide quién puede escribir a quién: comprueba que quien firma es la wallet dueña del perfil remitente
//    (nadie puede escribir en nombre de otro), que el destinatario lo admite y que se paga el precio que haya puesto.
//
// Un perfil tiene una clave propia, que no sale de ninguna wallet: la genera el navegador, y se guarda aquí cifrada
// con la contraseña del perfil (`box`). Quien no tenga la contraseña no puede abrirla. La wallet solo firma y paga.
//
// Lo grande (el mensaje cifrado, la foto del perfil) NO se escribe en el almacén: viaja en los datos de la operación,
// que la red guarda en el libro de todos modos. Aquí va una ficha pequeña que dice en qué operación está.
//
// Claves del almacén (los números de perfil van con 8 cifras para que se ordenen bien):
//   n                              cuántos perfiles hay
//   p:<perfil>                     ficha del perfil
//   w:<wallet>:<perfil>            los perfiles de una wallet (para listarlos con un prefijo)
//   a:<perfil>:<otro>              <perfil> admite mensajes de <otro>: un registro por permiso, no una lista
//   c:<perfil>:<otro>              conversación de <perfil> con <otro>: cuántos mensajes lleva y cuándo fue el último
//   m:<menor>:<mayor>:<n>          mensaje n de la conversación entre esos dos perfiles
//   e:<perfil>                     lo cobrado por mensajes y aún no retirado, en unidades

const MAX_DATA = 28000;  // caracteres del mensaje cifrado: una operación entera no pasa de 32 KB
const MAX_PHOTO = 30000; // caracteres de base64 de la foto del perfil (unos 22 KB)
const MAX_PRICE = 1_000_000_000_000;
// Formas exactas de lo que se guarda. La clave pública es un punto de la curva P-256 sin comprimir (65 bytes).
const PUB = /^B[A-Za-z0-9+/]{86}=$/;
const BOX = /^[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]{150,400}$/;
const HEAD = { 'image/webp': 'UklGR', 'image/jpeg': '/9j/' };

const pad = (n) => String(n).padStart(8, '0');
const isId = (n) => Number.isSafeInteger(n) && n > 0 && n < 100_000_000;
// Un texto corto de una línea: sin caracteres de control, recortado.
function line(v, max, code) {
  if (typeof v !== 'string') fail(code);
  const s = v.trim();
  if (s.length > max) fail(code);
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); if (c < 32 || c === 127) fail(code); }
  return s;
}
function own(id) {
  if (!isId(id)) fail('bad_profile');
  const p = db.get('p:' + pad(id));
  if (!p || p.gone) fail('no_profile');
  if (p.owner !== ctx.sender) fail('not_yours');
  return p;
}
function other(id) {
  if (!isId(id)) fail('bad_profile');
  const p = db.get('p:' + pad(id));
  if (!p || p.gone) fail('no_profile');
  return p;
}

/**
 * Crea un perfil (sin `id`) o cambia uno propio (con `id`). Lo que no se envía al cambiar se queda como estaba.
 * `photo`: la imagen en base64 con su tipo en `mime`; `false` la quita.
 */
export function profile({ id, pub, box, nick, about, photo, mime, open, price }) {
  const fresh = id === undefined;
  const p = fresh ? { owner: ctx.sender, time: ctx.time, about: '', photo: null, open: true, price: 0 } : own(id);
  if (fresh || pub !== undefined || box !== undefined) {
    // La clave y su caja cifrada van siempre juntas: cambiar una sin la otra dejaría el perfil sin poder abrirse.
    if (typeof pub !== 'string' || !PUB.test(pub)) fail('bad_profile_key');
    if (typeof box !== 'string' || !BOX.test(box)) fail('bad_profile_key');
    p.pub = pub; p.box = box;
  }
  if (fresh || nick !== undefined) { p.nick = line(nick, 30, 'bad_nick'); if (!p.nick) fail('bad_nick'); }
  if (about !== undefined) p.about = line(about, 140, 'bad_about');
  if (open !== undefined) { if (typeof open !== 'boolean') fail('bad_settings'); p.open = open; }
  if (price !== undefined) { if (!Number.isSafeInteger(price) || price < 0 || price > MAX_PRICE) fail('bad_price'); p.price = price; }
  if (photo === false) p.photo = null;
  else if (photo !== undefined) {
    const head = HEAD[mime];
    if (typeof photo !== 'string' || !head || photo.length > MAX_PHOTO || photo.slice(0, head.length) !== head) fail('bad_photo');
    p.photo = ctx.tx; // la imagen está en los datos de esta operación
  }
  let n = id;
  if (fresh) {
    n = (db.get('n') ?? 0) + 1;
    if (!isId(n)) fail('full');
    db.set('n', n);
    db.set('w:' + ctx.sender + ':' + pad(n), 1);
  }
  db.set('p:' + pad(n), p);
  return { id: n };
}

/** Admite (o deja de admitir) los mensajes de otro perfil. A quien se admite no se le cobra. */
export function allow({ id, who, on }) {
  own(id);
  other(who);
  if (who === id || typeof on !== 'boolean') fail('bad_settings');
  const key = 'a:' + pad(id) + ':' + pad(who);
  if (on) db.set(key, 1); else db.del(key);
  return { ok: true };
}

/**
 * Envía un mensaje del perfil `from` (propio) al perfil `to`. `data` es el mensaje ya cifrado.
 * Si `to` tiene la lista cerrada, solo pasa quien esté admitido. Si la tiene abierta y ha puesto precio, quien no
 * esté admitido tiene que adjuntar exactamente ese pago; se queda en la app, anotado a nombre de `to`.
 */
export function send({ from, to, data }) {
  own(from);
  const dest = other(to);
  if (from === to) fail('bad_profile');
  if (typeof data !== 'string' || !data || data.length > MAX_DATA) fail('bad_message');
  const admitted = db.get('a:' + pad(to) + ':' + pad(from)) === 1;
  if (!dest.open && !admitted) fail('closed');
  const due = admitted ? 0 : dest.price;
  if (ctx.value !== due) fail('wrong_payment', { price: due }); // ni de menos ni de más: lo que sobrara no tendría dueño
  if (due) db.set('e:' + pad(to), (db.get('e:' + pad(to)) ?? 0) + due);
  const a = pad(from), b = pad(to);
  const n = (db.get('c:' + a + ':' + b)?.n ?? 0) + 1;
  db.set('m:' + (from < to ? a + ':' + b : b + ':' + a) + ':' + pad(n), { tx: ctx.tx, from, time: ctx.time });
  db.set('c:' + a + ':' + b, { n, time: ctx.time });
  db.set('c:' + b + ':' + a, { n, time: ctx.time });
  return { n };
}

/** Envía a la wallet dueña lo cobrado por mensajes a ese perfil. */
export function withdraw({ id }) {
  own(id);
  const key = 'e:' + pad(id);
  const amount = db.get(key) ?? 0;
  if (!amount) fail('nothing');
  db.del(key);
  pay(ctx.sender, amount);
  return { amount };
}

/** Cierra un perfil propio: deja de recibir y su clave cifrada se quita del almacén (el libro conserva la historia). */
export function close({ id }) {
  const p = own(id);
  db.set('p:' + pad(id), { owner: p.owner, nick: p.nick, time: p.time, gone: true });
  db.del('w:' + ctx.sender + ':' + pad(id));
  return { ok: true };
}

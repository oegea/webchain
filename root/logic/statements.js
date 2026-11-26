// Declaración del operador de un nodo. Quien mantiene un nodo puede publicar un texto en su nombre: bajo qué
// jurisdicción opera, a qué se compromete, cómo avisarle de un contenido. La página legal de la web muestra, antes
// que nada, la declaración del nodo que la está sirviendo.
//
// Un texto legal bien explicado no cabe en una sola operación, así que se publica por partes:
//
//   stmt:<nodo>:<n>   el texto de la parte n (hasta 3.500 caracteres)
//   stmt:<nodo>       { parts, time }   cuántas partes tiene la declaración vigente; se escribe con la última
//                     (mientras se publican las partes, durante unos segundos puede verse una mezcla)
//
// (Las primeras declaraciones guardaban { text, time } directamente en stmt:<nodo>; se siguen leyendo.)
// Solo puede publicarla, y solo la suya, la wallet de un nodo del que hay constancia: una que haya propuesto al
// menos un bloque (wasnode:<wallet>, que anota _tick). No basta con que alguien haya aportado stake a una dirección:
// eso no prueba que haya una máquina detrás. Y no se pierde al quedarse sin stake: quien fue nodo puede seguir
// corrigiendo su declaración. Retirarla puede siempre quien tenga una publicada.
const MAX_PARTS = 8;

export function statement({ text, part = 1, parts = 1 }) {
  const key = 'stmt:' + ctx.sender;
  const removing = text === null || text === '';
  if (db.get('wasnode:' + ctx.sender) === undefined && !(removing && db.get(key) !== undefined)) fail('not_node');
  if (removing) {
    for (let i = 1; i <= MAX_PARTS; i++) if (db.get(`${key}:${i}`) !== undefined) db.del(`${key}:${i}`);
    db.del(key);
    return { removed: true };
  }
  if (!Number.isInteger(parts) || parts < 1 || parts > MAX_PARTS || !Number.isInteger(part) || part < 1 || part > parts) fail('bad_statement');
  if (typeof text !== 'string' || text.trim().length < 40 || text.length > 3500) fail('bad_statement');
  db.set(`${key}:${part}`, text);
  if (part < parts) return { node: ctx.sender, part, parts };
  // Última parte: la declaración nueva pasa a ser la vigente, y se limpia lo que sobre de una anterior más larga.
  for (let i = parts + 1; i <= MAX_PARTS; i++) if (db.get(`${key}:${i}`) !== undefined) db.del(`${key}:${i}`);
  db.set(key, { parts, time: ctx.time });
  return { node: ctx.sender, parts };
}

// Declaración del operador de un nodo. Quien mantiene un nodo puede publicar un texto en su nombre: bajo qué
// jurisdicción opera, a qué se compromete, cómo avisarle de un contenido. La página legal de la web muestra, antes
// que nada, la declaración del nodo que la está sirviendo.
//
//   stmt:<nodo>   { text, time }
//
// Solo puede publicarla la wallet de un nodo que tenga stake (la red no conoce otros nodos), y solo la suya.
export function statement({ text }) {
  if (!(ctx.sender in (db.get('validators') ?? {}))) fail('not_node');
  if (text === null || text === '') { db.del('stmt:' + ctx.sender); return { removed: true }; }
  if (typeof text !== 'string' || text.trim().length < 40 || text.length > 3500) fail('bad_statement');
  db.set('stmt:' + ctx.sender, { text: text.trim(), time: ctx.time });
  return { node: ctx.sender };
}

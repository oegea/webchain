// Blog de novedades de la red. Es una app independiente: no forma parte del servicio root ni tiene privilegios.
// Se gobierna sola, con el stake de la red como censo:
//
//   · Publicar una entrada, cambiar la configuración o retirar algo se propone y se vota AQUÍ, en esta app.
//   · Propone una entrada o un cambio de configuración quien puede proponer cambios de gobierno en la red
//     (mismo mínimo de stake). Pide retirar una entrada o un comentario cualquiera que tenga stake.
//   · Cada wallet vota con el peso de su stake en la red, que esta lógica lee del almacén público del root.
//   · Comentar puede hacerlo cualquiera, pagando lo que marque la configuración. El pago va a quien escribió
//     la entrada comentada.
//
// Lo que guarda:
//   config                       { approvePct, removePct, configPct, voteDays, commentFee, commentMax }
//   props, posts                 contadores
//   prop:<nº>                    una propuesta: { id, kind, by, tx, data, created, expires, status, votes, yes, no, total }
//                                (tx: la operación del libro que la abrió)
//   body:<nº de propuesta>       el texto de una entrada propuesta (se guarda una sola vez)
//   post:<nº>                    una entrada publicada: { title, body: <nº de propuesta>, by, time, tx, comments }
//                                (tx: la operación cuyo voto la aprobó)
//   comment:<entrada>:<nº>       un comentario: { text, by, time, paid }

const DAY = 86400000;
const DEFAULTS = { approvePct: 50, removePct: 34, configPct: 67, voteDays: 7, commentFee: 5000, commentMax: 500 };
// Límites de cada ajuste: [mínimo, máximo]. commentFee va en unidades mínimas (1 token = 1.000.000).
const LIMITS = { approvePct: [1, 100], removePct: [1, 100], configPct: [34, 100], voteDays: [1, 30], commentFee: [0, 100000000], commentMax: [50, 1000] };
const MAX_VOTERS = 40; // cada voto reescribe la propuesta: con más votantes no cabría en el cómputo de una operación
const pad = (n) => String(n).padStart(8, '0');
const config = () => ({ ...DEFAULTS, ...(db.get('config') ?? {}) });

// ── El censo: el stake de la red, leído del root ──
const root = (key) => db.get(key, 'root');
const power = (wallet) => root('staked:' + wallet) ?? 0;
const totalStake = () => root('staked_total') ?? 0;
// El mismo mínimo que la red pide para proponer cambios de gobierno: un porcentaje de lo que tiene un staker típico.
function proposeNeed() {
  const share = (root('params') ?? {}).proposeShare ?? 10;
  const total = totalStake();
  if (!share || !total) return 0;
  return Number((BigInt(share) * BigInt(root('staked_sq') ?? '0')) / (100n * BigInt(total)));
}

const text = (v, min, max, what) => { if (typeof v !== 'string' || v.trim().length < min || v.length > max) fail(what); return v.trim(); };
const whole = (v, what) => { if (!Number.isSafeInteger(v) || v < 1) fail(what); return v; };

function checkConfig(changes) {
  if (!changes || typeof changes !== 'object' || Array.isArray(changes) || !Object.keys(changes).length) fail('Indica qué ajustes quieres cambiar.');
  const out = {};
  for (const [k, v] of Object.entries(changes)) {
    if (!LIMITS[k]) fail('No existe el ajuste ' + k + '.');
    if (!Number.isSafeInteger(v) || v < LIMITS[k][0] || v > LIMITS[k][1]) fail('El ajuste ' + k + ' debe estar entre ' + LIMITS[k][0] + ' y ' + LIMITS[k][1] + '.');
    out[k] = v;
  }
  return out;
}

// ── Proponer ──
//   kind "post"    { title, body }             publicar una entrada
//        "remove"  { post, comment?, reason }  retirar una entrada o uno de sus comentarios
//        "config"  { changes }                 cambiar la configuración del blog
export function propose({ kind, title, body, post, comment, reason, changes }) {
  const mine = power(ctx.sender);
  if (mine <= 0) fail('Para proponer hay que tener stake en la red.');
  let data;
  const id = (db.get('props') ?? 0) + 1;
  if (kind === 'post' || kind === 'config') {
    const need = proposeNeed();
    if (mine < need) fail('Para proponer esto hace falta el mismo stake que para proponer cambios de gobierno: ' + need / 1000000 + ' tokens.');
    if (kind === 'post') {
      data = { title: text(title, 3, 140, 'El título debe tener entre 3 y 140 caracteres.') };
      db.set('body:' + id, text(body, 20, 3500, 'El texto debe tener entre 20 y 3500 caracteres.'));
    } else data = { changes: checkConfig(changes), before: Object.fromEntries(Object.keys(changes).map((k) => [k, config()[k]])) };
  } else if (kind === 'remove') {
    const p = db.get('post:' + pad(whole(post, 'Indica la entrada.')));
    if (!p || p.removed) fail('Esa entrada no existe.');
    if (comment !== undefined && !db.get('comment:' + pad(post) + ':' + pad(whole(comment, 'Indica el comentario.')))) fail('Ese comentario no existe.');
    data = { post, ...(comment === undefined ? {} : { comment }), reason: text(reason, 10, 300, 'Explica el motivo (de 10 a 300 caracteres).') };
  } else fail('Tipo de propuesta desconocido.');
  db.set('props', id);
  const p = { id, kind, by: ctx.sender, tx: ctx.tx, data, created: ctx.time, expires: ctx.time + config().voteDays * DAY, status: 'open', votes: {}, yes: 0, no: 0, total: 0 };
  return cast(p, true); // quien propone, vota a favor
}

export function vote({ id, yes }) {
  const p = db.get('prop:' + pad(whole(id, 'Indica la propuesta.')));
  if (!p) fail('Esa propuesta no existe.');
  if (p.status !== 'open') fail('Esa propuesta ya está cerrada.');
  if (power(ctx.sender) <= 0) fail('Solo vota quien tiene stake en la red.');
  if (ctx.time > p.expires) { p.status = 'expired'; db.set('prop:' + pad(p.id), p); return { id: p.id, status: p.status }; }
  return cast(p, !!yes);
}

// Cierra una propuesta cuyo plazo ha pasado sin decidirse. Puede hacerlo cualquiera.
export function close({ id }) {
  const p = db.get('prop:' + pad(whole(id, 'Indica la propuesta.')));
  if (!p || p.status !== 'open') fail('Esa propuesta no está abierta.');
  if (ctx.time <= p.expires) fail('Su plazo aún no ha terminado.');
  p.status = 'expired';
  db.set('prop:' + pad(p.id), p);
  return { id: p.id, status: p.status };
}

// Anota el voto y recuenta con el stake que cada votante tiene AHORA: quien retira su stake pierde su peso.
function cast(p, yes) {
  if (!(ctx.sender in p.votes) && Object.keys(p.votes).length >= MAX_VOTERS) fail('Esta propuesta ya tiene el máximo de votantes.');
  p.votes[ctx.sender] = yes;
  p.yes = 0;
  p.no = 0;
  for (const [wallet, v] of Object.entries(p.votes)) { if (v) p.yes += power(wallet); else p.no += power(wallet); }
  p.total = totalStake();
  const pct = config()[p.kind === 'post' ? 'approvePct' : p.kind === 'remove' ? 'removePct' : 'configPct'];
  p.needs = pct;
  if (p.yes * 100 >= pct * p.total) { p.status = 'passed'; apply(p); } // se aprueba al alcanzar el porcentaje
  else if (p.no * 100 > (100 - pct) * p.total) p.status = 'rejected'; // ya no puede alcanzarlo
  db.set('prop:' + pad(p.id), p);
  emit('blog', { id: p.id, kind: p.kind, status: p.status });
  return { id: p.id, status: p.status, yes: p.yes, no: p.no, total: p.total, post: p.post };
}

function apply(p) {
  if (p.kind === 'post') {
    const n = (db.get('posts') ?? 0) + 1;
    db.set('posts', n);
    db.set('post:' + pad(n), { title: p.data.title, body: p.id, by: p.by, time: ctx.time, tx: ctx.tx, comments: 0 });
    p.post = n;
  } else if (p.kind === 'config') db.set('config', { ...config(), ...p.data.changes });
  else if (p.data.comment !== undefined) db.del('comment:' + pad(p.data.post) + ':' + pad(p.data.comment));
  else {
    const post = db.get('post:' + pad(p.data.post));
    if (post) { db.del('body:' + post.body); db.set('post:' + pad(p.data.post), { removed: true, by: post.by, time: post.time, comments: post.comments }); }
  }
}

// ── Comentar ──
// Además de la comisión de la red, quien comenta adjunta el pago que marque la configuración. Ese pago va a quien
// escribió la entrada. Sirve de freno: llenar el blog de comentarios cuesta.
export function comment({ post, text: body }) {
  const key = 'post:' + pad(whole(post, 'Indica la entrada.'));
  const p = db.get(key);
  if (!p || p.removed) fail('Esa entrada no existe.');
  const c = config();
  const clean = text(body, 1, c.commentMax, 'El comentario debe tener entre 1 y ' + c.commentMax + ' caracteres.');
  if (ctx.value < c.commentFee) fail('Comentar cuesta ' + c.commentFee / 1000000 + ' tokens.');
  if (ctx.value > 0) pay(p.by, ctx.value);
  p.comments += 1;
  db.set(key, p);
  db.set('comment:' + pad(post) + ':' + pad(p.comments), { text: clean, by: ctx.sender, time: ctx.time, paid: ctx.value });
  return { comment: p.comments };
}

// Quien escribió un comentario puede borrarlo.
export function erase({ post, comment: n }) {
  const key = 'comment:' + pad(whole(post, 'Indica la entrada.')) + ':' + pad(whole(n, 'Indica el comentario.'));
  const c = db.get(key);
  if (!c) fail('Ese comentario no existe.');
  if (c.by !== ctx.sender) fail('Solo puede borrarlo quien lo escribió.');
  db.del(key);
}

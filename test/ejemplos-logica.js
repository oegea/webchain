// Lógicas de ejemplo (las que enseñaba la guía antigua de la web). Se ejecutan en test/root.js contra las reglas
// reales: si una deja de funcionar, la batería falla.

/** Lógica de cada ejemplo: nombre → logic.js completo. */
export const LOGIC = {
  counter: `// logic.js — runs on every validator. Same input, same result, everywhere.
export function add({ by }) {
  if (!Number.isInteger(by) || by < 1 || by > 10) fail('Pick a number from 1 to 10.');
  const total = (db.get('total') ?? 0) + by;
  db.set('total', total);
  db.set('last', { wallet: ctx.sender, by, time: ctx.time });
  return { total };                       // comes back to your page in the receipt
}`,

  post: `// logic.js
export function post({ text }) {
  if (typeof text !== 'string' || !text.trim()) fail('Write something.');   // rejected: nothing is saved
  if (text.length > 500) fail('Too long (max 500).');
  const n = (db.get('posts') ?? 0) + 1;
  db.set('posts', n);
  db.set('post:' + String(n).padStart(8, '0'), { text: text.trim(), by: ctx.sender, time: ctx.time });
  return { n };
}`,

  notes: `// logic.js — each wallet keeps its own notes; nobody else can change them.
const MAX = 50;
const key = (wallet, id) => 'note:' + wallet + ':' + String(id).padStart(6, '0');

export function save({ id, text }) {
  if (typeof text !== 'string' || !text.trim() || text.length > 1000) fail('A note needs 1 to 1000 characters.');
  const me = ctx.sender;
  if (id === undefined) {                                   // new note
    const count = db.get('count:' + me) ?? 0;
    if (count >= MAX) fail('You already have ' + MAX + ' notes.');
    id = (db.get('next:' + me) ?? 0) + 1;
    db.set('next:' + me, id);
    db.set('count:' + me, count + 1);
  } else if (!db.get(key(me, id))) fail('That note does not exist.');   // the key includes the wallet: you can only reach yours
  db.set(key(me, id), { text: text.trim(), updated: ctx.time });
  return { id };
}

export function remove({ id }) {
  const me = ctx.sender;
  if (!db.get(key(me, id))) fail('That note does not exist.');
  db.del(key(me, id));
  db.set('count:' + me, db.get('count:' + me) - 1);
}`,

  poll: `// logic.js — one wallet, one vote, until the deadline. Only the publisher opens polls.
export function open({ question, options, days }) {
  if (ctx.sender !== ctx.owner) fail('Only the publisher can open a poll.');
  if (typeof question !== 'string' || question.length < 5 || question.length > 200) fail('Write a question (5 to 200 characters).');
  if (!Array.isArray(options) || options.length < 2 || options.length > 8 || options.some((o) => typeof o !== 'string' || !o.trim())) fail('Give 2 to 8 options.');
  if (!Number.isInteger(days) || days < 1 || days > 90) fail('Between 1 and 90 days.');
  const id = (db.get('polls') ?? 0) + 1;
  db.set('polls', id);
  db.set('poll:' + id, { question, options, closes: ctx.time + days * 86400000, votes: options.map(() => 0), voters: 0 });
  return { id };
}

export function vote({ id, option }) {
  const poll = db.get('poll:' + id);
  if (!poll) fail('That poll does not exist.');
  if (ctx.time > poll.closes) fail('This poll is closed.');           // ctx.time: the block's time, the same on every node
  if (!Number.isInteger(option) || option < 0 || option >= poll.options.length) fail('Pick one of the options.');
  const mine = 'vote:' + id + ':' + ctx.sender;
  if (db.get(mine) !== undefined) fail('You have already voted.');
  db.set(mine, option);
  poll.votes[option] += 1;
  poll.voters += 1;
  db.set('poll:' + id, poll);
  return { votes: poll.votes };
}`,

  blog: `// logic.js — the publisher writes posts; anyone comments; author or publisher can delete a comment.
const pad = (n) => String(n).padStart(8, '0');

export function publish({ title, body }) {
  if (ctx.sender !== ctx.owner) fail('Only the publisher can post.');
  if (typeof title !== 'string' || !title.trim() || title.length > 120) fail('Title: 1 to 120 characters.');
  if (typeof body !== 'string' || !body.trim() || body.length > 3000) fail('Body: 1 to 3000 characters.');
  const n = (db.get('posts') ?? 0) + 1;
  db.set('posts', n);
  db.set('post:' + pad(n), { title: title.trim(), body, time: ctx.time, comments: 0 });
  return { post: n };
}

export function comment({ post, text }) {
  const p = db.get('post:' + pad(post));
  if (!p) fail('That post does not exist.');
  if (typeof text !== 'string' || !text.trim() || text.length > 1000) fail('Comment: 1 to 1000 characters.');
  const last = db.get('last:' + ctx.sender) ?? 0;
  if (ctx.time - last < 30000) fail('Wait a few seconds before commenting again.');   // simple anti-spam
  db.set('last:' + ctx.sender, ctx.time);
  p.comments += 1;
  db.set('post:' + pad(post), p);
  db.set('comment:' + pad(post) + ':' + pad(p.comments), { text: text.trim(), by: ctx.sender, time: ctx.time });
  return { comment: p.comments };
}

export function erase({ post, comment }) {
  const key = 'comment:' + pad(post) + ':' + pad(comment);
  const c = db.get(key);
  if (!c) fail('That comment does not exist.');
  if (ctx.sender !== c.by && ctx.sender !== ctx.owner) fail('Only its author or the publisher can delete it.');
  db.del(key);
}`,

  club: `// logic.js — a paid membership. The network checks the payment; you never see a card or a key.
const PRICE = 2_000_000;                                  // 2 tokens (1 token = 1,000,000 units)

export function join({ name }) {
  if (db.get('member:' + ctx.sender)) fail('You are already a member.');
  if (ctx.value < PRICE) fail('The fee is 2 tokens.');    // ctx.value: what the user attached to this call
  pay(ctx.owner, ctx.value);                              // forward it to whoever published the app
  db.set('member:' + ctx.sender, { name: String(name ?? '').slice(0, 40), since: ctx.time });
}`,

  shop: `// logic.js — orders that the seller confirms or refunds. Money waits in the app's own balance meanwhile.
export function setItem({ id, title, price, stock }) {
  if (ctx.sender !== ctx.owner) fail('Only the seller can edit the catalogue.');
  if (!/^[a-z0-9-]{1,32}$/.test(id)) fail('Item id: lowercase letters, digits and hyphens.');
  if (!Number.isInteger(price) || price <= 0) fail('Price must be a positive amount, in units.');
  if (!Number.isInteger(stock) || stock < 0) fail('Stock cannot be negative.');
  db.set('item:' + id, { title: String(title).slice(0, 80), price, stock });
}

export function buy({ item, note }) {
  const it = db.get('item:' + item);
  if (!it) fail('That item does not exist.');
  if (it.stock < 1) fail('Sold out.');
  if (ctx.value !== it.price) fail('The price is ' + it.price / 1000000 + ' tokens.');   // the payment stays in the app
  const n = (db.get('orders') ?? 0) + 1;
  db.set('orders', n);
  db.set('item:' + item, { ...it, stock: it.stock - 1 });
  db.set('order:' + String(n).padStart(8, '0'), { item, buyer: ctx.sender, paid: ctx.value, note: String(note ?? '').slice(0, 200), status: 'paid', time: ctx.time });
  return { order: n };
}

// The seller ships and collects, or cancels and the buyer gets everything back.
export function settle({ order, ship }) {
  if (ctx.sender !== ctx.owner) fail('Only the seller can settle an order.');
  const key = 'order:' + String(order).padStart(8, '0');
  const o = db.get(key);
  if (!o || o.status !== 'paid') fail('That order is not waiting.');
  if (ship) pay(ctx.owner, o.paid);
  else {
    pay(o.buyer, o.paid);
    const it = db.get('item:' + o.item);
    db.set('item:' + o.item, { ...it, stock: it.stock + 1 });
  }
  db.set(key, { ...o, status: ship ? 'shipped' : 'refunded' });
}`,

  raffle: `// logic.js — a raffle. Tickets cost 1 token; the winner takes the pot.
const TICKET = 1_000_000;

export function enter() {
  if (db.get('winner')) fail('This raffle is over.');
  if (ctx.value !== TICKET) fail('A ticket costs 1 token.');
  if (db.get('in:' + ctx.sender)) fail('One ticket per wallet.');
  const n = db.get('players') ?? 0;
  db.set('player:' + n, ctx.sender);
  db.set('in:' + ctx.sender, true);
  db.set('players', n + 1);
  return { ticket: n };
}

export function draw() {
  if (ctx.sender !== ctx.owner) fail('Only the publisher can draw.');
  const n = db.get('players') ?? 0;
  if (n < 2) fail('At least two players are needed.');
  if (db.get('winner')) fail('Already drawn.');
  // Math.random() is seeded by the block: every validator gets the same number. Fine for a game among friends;
  // the validator proposing the block can influence it, so do not use it where real value is at stake.
  const winner = db.get('player:' + Math.floor(Math.random() * n));
  db.set('winner', winner);
  pay(winner, balanceOf());                               // balanceOf(): what this app holds
  emit('winner', { wallet: winner });
  return { winner };
}`,
};

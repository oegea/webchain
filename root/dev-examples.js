// Ejemplos de código de la guía para desarrolladores. Van en inglés, como es costumbre en el código, y son los
// mismos en todos los idiomas. Los que son lógica (LOGIC) se ejecutan en las pruebas: si un ejemplo deja de
// funcionar, la batería falla.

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

/** El resto de fragmentos: web, ficheros, terminal y automatización. */
export const CODE = {
  tree: `my-app/
  index.html      ← the page
  logic.js        ← the rules (optional)
  app.json        ← title, description, icon and colour (optional)
  app.js, style.css, logo.svg ...`,

  card: `{
  "title": "My shop",
  "description": "Hand-made T-shirts.",
  "icon": "icon.svg",
  "color": "#4f46e5"
}`,

  helloHtml: `<!-- index.html — a complete app: a counter that anyone can raise -->
<!doctype html>
<meta charset="utf-8">
<title>Counter</title>
<h1 id="total">…</h1>
<button id="plus">+1</button>
<p id="msg"></p>

<script type="module">
  import * as wc from '/_/client.js';                     // every node serves this library

  const show = async () => { total.textContent = (await wc.get('total')) ?? 0; };   // reading is free
  show();

  plus.onclick = async () => {
    try {
      const receipt = await wc.request('add', { by: 1 }); // opens the user's wallet to sign
      msg.textContent = receipt.ok ? 'Saved by ' + receipt.from.slice(0, 8) : receipt.error;
      show();
    } catch (e) {
      msg.textContent = e.code === 'cancelled' ? 'Cancelled.' : 'Could not open the wallet.';
    }
  };
</script>`,

  local: `git clone https://github.com/oegea/webchain && cd webchain && npm install

node bin/webchain.js init --port 8080      # a brand-new network on your machine; you hold all its tokens
node bin/webchain.js start                 # open http://localhost:8080

# in another terminal: publish your folder and give it a name
node bin/webchain.js deploy ../my-app
node bin/webchain.js name rent my-app --days 30
node bin/webchain.js name point my-app s1f…   # the id that deploy printed
# → http://localhost:8080/my-app/`,

  read: `import * as wc from '/_/client.js';

const total = await wc.get('total');          // one value (undefined → null if it does not exist)
const posts = await wc.list('post:');         // [{ key, value }, ...] every key starting with "post:", in key order
const some  = await wc.list('post:', undefined, 20);   // at most 20 (default 200, maximum 1000)`,

  render: `// What you read was written by strangers: never put it in innerHTML.
const posts = await wc.list('post:');
list.replaceChildren(...posts.reverse().map(({ key, value, hidden }) => {
  const li = document.createElement('li');
  if (hidden) li.textContent = '(withdrawn by the validators)';   // see "Withdrawn entries"
  else li.textContent = value.text;                               // textContent: no HTML is ever executed
  return li;
}));`,

  keys: `count                       a single value
post:00000042               zero-padded numbers keep the list in order
comment:00000042:00000003   nested: wc.list('comment:00000042:') → the comments of post 42
member:w3f9a…               one entry per wallet: wc.get('member:' + address)
vote:7:w3f9a…               "has this wallet already done it?" in a single read`,

  live: `// Refresh when the network moves: a new block means something may have changed.
let seen = 0;
setInterval(async () => {
  const { height } = await wc.status();
  if (height !== seen) { seen = height; render(); }
}, 4000);`,

  write: `button.onclick = async () => {                   // must start from a click: it opens a window
  try {
    const receipt = await wc.request('post', { text: field.value });
    if (!receipt.ok) return alert(receipt.error);       // your logic said no: fail('...') text arrives here
    console.log(receipt.result.n, receipt.from);        // what your function returned, and who signed
  } catch (e) {
    if (e.code === 'cancelled') return;                 // the user closed the window
    if (e.code === 'popup_blocked') alert('Allow pop-ups for this site.');
  }
};`,

  account: `const { address } = await wc.account();                  // the user picks a wallet; nothing is signed
const member = await wc.get('member:' + address);         // what does your app know about that wallet?`,

  payWeb: `button.onclick = async () => {
  const receipt = await wc.request('join', { name: field.value }, { value: wc.tokens(2) });
  if (!receipt.ok) return alert(receipt.error);           // rejected → nothing was charged
  showMembersArea(receipt.from);
};

// Later, to know whether a visitor has already paid:
const { address } = await wc.account();
if (await wc.get('member:' + address)) showMembersArea(address);`,

  notesWeb: `const { address } = await wc.account();
const mine = await wc.list('note:' + address + ':');     // only this wallet's notes

save.onclick = async () => {
  const receipt = await wc.request('save', { text: field.value });        // new note
  // to edit one: wc.request('save', { id: 3, text: '...' })   ·   to delete: wc.request('remove', { id: 3 })
};`,

  pollWeb: `const poll = await wc.get('poll:1');
poll.options.forEach((label, i) => {
  const b = document.createElement('button');
  b.textContent = label + ' · ' + poll.votes[i];
  b.onclick = () => wc.request('vote', { id: 1, option: i });
  options.append(b);
});`,

  shopWeb: `const items = await wc.list('item:');
buy.onclick = async () => {
  const item = items[0];                                   // { key: 'item:tee', value: { title, price, stock } }
  const receipt = await wc.request('buy', { item: item.key.slice(5), note: 'Size M' }, { value: item.value.price });
  if (receipt.ok) status.textContent = 'Order #' + receipt.result.order + ' paid. Waiting for the seller.';
};`,

  multi: `my-app/
  logic/
    00-helpers.js     ← files are joined in alphabetical order
    orders.js
    catalogue.js`,

  migrate: `// A new version keeps the same data. Read old shapes and write the new one as you go.
export function rename({ name }) {
  const me = db.get('member:' + ctx.sender);
  if (!me) fail('You are not a member.');
  const v2 = typeof me === 'number' ? { since: me, name: '' } : me;      // version 1 stored just a date
  db.set('member:' + ctx.sender, { ...v2, name: String(name).slice(0, 40) });
}`,

  cli: `# Any machine with Node 22.7 or later
npm install -g github:oegea/webchain

webchain wallet new deploy                 # a wallet just for publishing; prints its address
#   send it a few tokens from your own wallet, then:
webchain deploy ./my-app --from deploy --node https://your-node.example
#   → prints the app id (s1f…). Keep it.
webchain deploy ./my-app --from deploy --node https://your-node.example --update s1f…   # a new version`,

  key: `webchain wallet export deploy              # prints the wallet's private key
#   GitHub → your repo → Settings → Secrets and variables → Actions
#     Secret    WEBCHAIN_KEY   = that private key
#     Variable  WEBCHAIN_NODE  = https://your-node.example
#     Variable  WEBCHAIN_APP   = s1f…   (the id from your first deploy)`,

  actions: `# .github/workflows/deploy.yml — every push to main publishes a new version of your app
name: Deploy to webchain
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22

      # If your app has a build step, run it here and deploy its output folder instead of "."
      # - run: npm ci && npm run build

      - run: npm install -g github:oegea/webchain
      - run: webchain deploy . --update "$WEBCHAIN_APP" --node "$WEBCHAIN_NODE"
        env:
          WEBCHAIN_KEY: \${{ secrets.WEBCHAIN_KEY }}
          WEBCHAIN_NODE: \${{ vars.WEBCHAIN_NODE }}
          WEBCHAIN_APP: \${{ vars.WEBCHAIN_APP }}`,

  actionsBuild: `      - run: npm ci && npm run build        # Vite, Astro, Eleventy… anything that outputs static files
      - run: cp logic.js app.json dist/      # the rules and the card travel with the page
      - run: webchain deploy dist --update "$WEBCHAIN_APP" --node "$WEBCHAIN_NODE"`,

  gitlab: `# .gitlab-ci.yml
deploy:
  image: node:22
  only: [main]
  script:
    - npm install -g github:oegea/webchain
    - webchain deploy . --update "$WEBCHAIN_APP" --node "$WEBCHAIN_NODE"   # WEBCHAIN_KEY as a masked CI variable`,

  domain: `# 1. Rent it and point it at your app
webchain domain rent shop.example.com --days 30 --auto --target s1f… --from deploy

# 2. In your DNS provider
_webchain.shop.example.com   TXT     webchain=w3f9a…        (the wallet that rented it)
shop.example.com             CNAME   your-node.example

# 3. Check
webchain domain check shop.example.com`,

  curl: `curl https://your-node.example/_/api/status                         # the network right now
curl https://your-node.example/_/api/resolve/my-app                 # name → { service, store }
curl "https://your-node.example/_/api/store/d1f…?prefix=post:&limit=20"
curl https://your-node.example/_/api/store/d1f…/total               # one value
curl https://your-node.example/_/api/account/w3f9a…                 # balance, stake, next nonce
curl https://your-node.example/_/api/tx/9c1e…                       # an operation and its receipt
curl "https://your-node.example/_/api/activity?service=s1f…"        # the latest operations of an app`,

  node: `// From Node (a bot, a script, a server): the same library, signing with a key you hold.
import * as wc from 'webchain/src/client.js';

const node = wc.connect('https://your-node.example');
const wallet = await wc.walletFromSecret(process.env.WEBCHAIN_KEY);
const out = await node.call(wallet, 's1f…', 'post', { text: 'Hello from a script' });
console.log(out.receipt.ok, out.receipt.result);`,
};

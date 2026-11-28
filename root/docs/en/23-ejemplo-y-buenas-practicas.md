# A complete example, common mistakes and a checklist

**Who this is for:** those who have already read how an application works and want to see one whole, from start to finish, before writing their own.

**What to read first:** [The model](20-desarrolladores.md), [The logic](21-la-logica.md) and [The web, signing and the API](22-la-web-y-la-api.md).

## A guest book, in full

It is the repository’s `examples/guestbook` application, as it stands. The project’s test suite publishes it on a real network of four nodes, gives it a name and checks that all the nodes serve it identically.

It does one single thing: each wallet can leave a signature, once only.

### `app.json`

```json
{
  "title": "Libro de visitas",
  "description": "Deja tu firma. Una por wallet, y queda para siempre.",
  "icon": "icon.svg",
  "color": "#4f46e5"
}
```

It is the card with which the application appears in the directory and in the signing window. `icon.svg` is one more file in the folder.

A note on the description: “queda para siempre” (“it stays for ever”) is what this example says, but it is not exact. Those who have stake can withdraw or erase an entry. When you write your own, do not promise permanence.

### `logic.js`

```js
// Guest book logic. All the validators execute it with every signature;
// if it throws an error, nothing is written. ctx.sender is the wallet that signs.
export function sign({ name, msg }) {
  if (typeof msg !== 'string' || !msg.trim()) fail('el mensaje no puede estar vacío');
  if (msg.length > 280) fail('mensaje demasiado largo (máx. 280)');
  if (db.get('by:' + ctx.sender)) fail('esta wallet ya ha firmado el libro');
  const n = (db.get('count') ?? 0) + 1;
  db.set('count', n);
  db.set('entry:' + String(n).padStart(8, '0'), { name: String(name ?? 'anónimo').slice(0, 40), msg: msg.trim(), wallet: ctx.sender, time: ctx.time });
  db.set('by:' + ctx.sender, n);
  return { entry: n };
}
```

Line by line:

- **The first two checks** validate the type and size of what arrives. The data comes from outside and can be anything; the page also limits the length, but anyone can modify the page. The real barrier is this one.
- **`db.get('by:' + ctx.sender)`** answers “has this wallet already signed?” with a single read, because the wallet is part of the key. There is nothing to go through.
- **`count`** is the counter. Since the logic cannot list keys, it keeps the count in a separate key.
- **`'entry:' + String(n).padStart(8, '0')`** pads the number with zeros so that the list comes out in order: `entry:00000001`, `entry:00000002`…
- **`String(name ?? 'anónimo').slice(0, 40)`** accepts that no name may come and truncates it.
- **`time: ctx.time`** stores the block’s time. There is no other clock.
- **`return { entry: n }`** reaches the page in `receipt.result`.

In total it writes three small keys: far below the computation limit.

### `index.html`

```html
<!doctype html>
<html lang="es">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Libro de visitas</title>
<link rel="icon" href="data:,">
<style>
  body { font: 16px/1.5 system-ui, sans-serif; max-width: 560px; margin: 48px auto; padding: 0 16px; color: #16181d; background: #f6f7f9; }
  form { display: flex; gap: 8px; flex-wrap: wrap; }
  input { flex: 1; min-width: 140px; padding: 10px 12px; border: 1px solid #d0d5dd; border-radius: 8px; font: inherit; }
  button { padding: 10px 16px; border: 0; border-radius: 8px; background: #4f46e5; color: #fff; font: inherit; cursor: pointer; }
  ul { list-style: none; padding: 0; }
  li { background: #fff; border: 1px solid #e4e7ec; border-radius: 8px; padding: 10px 12px; margin: 8px 0; }
  small { color: #667085; display: block; }
  #status { color: #667085; min-height: 1.5em; }
</style>
<h1>Libro de visitas</h1>
<p>Esta web se ejecuta en tu navegador, aislada de tu wallet. Cada firma es una escritura validada por la red: una por wallet.</p>
<form id="form">
  <input name="name" placeholder="Tu nombre" maxlength="40">
  <input name="msg" placeholder="Mensaje" maxlength="280" required>
  <button>Firmar</button>
</form>
<p id="status"></p>
<ul id="list"></ul>
<script type="module">
  import * as wc from '/_/client.js';

  const $ = (id) => document.getElementById(id);

  async function load() {
    const items = await wc.list('entry:');
    $('list').replaceChildren(...items.reverse().map(({ value }) => {
      const li = document.createElement('li');
      const who = document.createElement('small');
      li.textContent = value.msg;
      who.textContent = `${value.name} · ${new Date(value.time).toLocaleString('es-ES')} · ${value.wallet.slice(0, 10)}…`;
      li.append(who);
      return li;
    }));
    if (!items.length) $('list').innerHTML = '<li>Aún no hay firmas.</li>';
  }

  $('form').onsubmit = async (ev) => {
    ev.preventDefault();
    const data = Object.fromEntries(new FormData(ev.target));
    $('status').textContent = 'Confirma la firma en la ventana de tu wallet…';
    try {
      const receipt = await wc.request('sign', data); // the logic (logic.js) decides whether it is accepted
      if (!receipt.ok) throw new Error(receipt.error);
      ev.target.reset();
      $('status').textContent = 'Firmado.';
      load();
    } catch (e) {
      $('status').textContent = 'No se pudo firmar: ' + e.message;
    }
  };

  load();
</script>
</html>
```

What to look at:

- **Everything is in one file**: styles and script are inside. They could go in separate files in the same folder; what the page cannot do is load anything from outside the network.
- **`import * as wc from '/_/client.js'`** is the only path beginning with `/`: it is the library the node serves.
- **`load()`** reads with `wc.list('entry:')`. It is free and works without a wallet.
- **The data is inserted with `textContent`**, never as HTML. The only `innerHTML` is a fixed text written by the author.
- **`wc.request('sign', data)`** is called directly from the form’s submission, which is a user action: that way the browser allows the window to open.
- **`if (!receipt.ok) throw new Error(receipt.error)`**: the text the logic passed to `fail` arrives in `receipt.error`.
- **The `catch`** also covers the person closing the window or the browser blocking it.

**The repository’s example fails one point of the checklist at the end: it does not handle withdrawn entries.** If you copy the example, replace `load()` with this version, which does. It is a correction written for this guide: it is not in the repository or in its tests.

```js
  async function load() {
    const items = await wc.list('entry:');
    $('list').replaceChildren(...items.reverse().map(({ value, hidden }) => {
      const li = document.createElement('li');
      if (hidden || !value) { li.textContent = '(retirado)'; return li; }
      const who = document.createElement('small');
      li.textContent = value.msg;
      who.textContent = `${value.name} · ${new Date(value.time).toLocaleString('es-ES')} · ${value.wallet.slice(0, 10)}…`;
      li.append(who);
      return li;
    }));
    if (!items.length) $('list').innerHTML = '<li>Aún no hay firmas.</li>';
  }
```

**Two other things the original example does not do:**

- **It does not handle withdrawn entries.** If those who have stake withdraw a signature, it will arrive with `value: null` and `value.msg` will give an error. The right thing is to check `hidden` first, as explained in [The web, signing and the API](22-la-web-y-la-api.md).
- **It only reads the first 200 entries** (the default limit of `wc.list`). With more signatures you would have to ask for more or paginate with prefixes.

### Publishing it

```sh
webchain deploy examples/guestbook
webchain name rent guestbook --days 30 --auto
webchain name point guestbook s1f…        # the identifier that deploy printed
```

And it opens at `nodo/guestbook/`.

## Common mistakes

Sending errors (`bad_tx`, `cannot_pay_fee`, `bad_nonce`…) are seen by the person in the wallet window if you use `wc.request`; your page only receives the receipt, `cancelled`, `not_signed`, `popup_blocked` or `root_not_allowed`. They reach you as an exception if you use the API, `node.call` or the terminal.

**The wallet window does not open (`popup_blocked`).** `wc.request` was not called directly from a click. It usually happens when another operation is awaited first (an `await` of something else). Call `wc.request` first and do the rest afterwards.

**All operations fail with `unsupported keyword: export`** (or another syntax error). There is in the logic an `export` that is not `export function nombre(…)` at the start of a line and without indentation (`export const`, `export async function`, `export default`), or an `import`. Publishing does not detect it: the zip is published and charged for, and afterwards everything fails. Always test an operation after publishing.

**`no_method`.** The logic has no `export function` with that name.

**`bad_tx` on requesting an operation.** The operation’s name does not begin with a lowercase letter, or begins with `_`: the node rejects it before executing it.

**`async_logic`.** The function returned a promise. The logic is synchronous.

**`out_of_gas`.** The operation stores too much at once, or goes through or rewrites a long list. The most usual cause is a list that grows inside a single key: each operation rewrites it whole and it costs more each time. Use one key per element. It also happens if the operation returns a lot: from protocol version 5, the result uses one unit of computation per byte.

**The list comes out in the wrong order.** The numbers in the keys are not padded with zeros.

**A path does not load.** It begins with `/` and points to the node instead of to your application. Use relative paths.

**An external image, font or script does not load.** The page can only talk to the node. Put it in the folder.

**`localStorage` fails.** It is not available: the page runs isolated. Keep in the network’s store what must last, and in memory the rest.

**“I have charged and not delivered”.** It cannot happen within one operation: charging and delivering are the same operation, and if the logic rejects, the payment is not made. What can happen is that your logic accepts the payment and **forgets to send it on** with `pay`: then it stays in the application’s balance. Write an operation so that the holder can take it out.

**The person presses “Do not sign” or closes the window.** `wc.request` rejects with `not_signed` or with `cancelled`. It almost always means that nothing has happened on the network, and the normal thing is to show no error. There is one exception: if the person signed and the node did not confirm within 20 seconds, the window shows the error and stays open; on closing it your page receives `cancelled`, but the operation has already been sent and may be confirmed later. After a `cancelled`, read the data again before taking anything as not done.

**`cannot_pay_fee` with a “sufficient” balance.** A balance is needed for the worst case of the fee (with the size of the operation), plus the attached payment, even though less is charged afterwards. `detail.need` says how much.

**`bad_nonce`.** Two operations of the same wallet have crossed. Retry.

**The data I wrote does not appear.** Look at `receipt.ok`. A failed operation also returns a receipt.

**My new logic does not understand the old data.** Publishing a version migrates nothing. Read the old shapes and convert them when you touch them.

## Good security practices

**In the logic:**

- **Validate everything that comes in**: type, size and range, in each function. It is the only barrier nobody can get round.
- **Permissions, with `ctx.sender`.** Never with a piece of data sent by the page.
- **Put the wallet in the key** when a piece of data belongs to a person. It is harder to get wrong than checking afterwards.
- **Nothing secret in the store.** It is public, and so is the data of each operation.
- **Bound everything that grows.** A maximum number of elements per wallet, a maximum size per text. Whatever one person can make grow without limit, someone will use to leave everyone else’s operations without computation. Never loop over a collection whose size someone else decides.
- **If you charge, check `ctx.value`** against the price inside the logic, and decide what happens if too much arrives.
- **Do not use `Math.random()` where something is at stake.** Whoever signs the operation can calculate the result before sending it.
- **Put a brake on what can be repeated.** The fee already acts as a brake, but today it is small. A minimum attached payment or a waiting time per wallet help.
- **Give the holder a way of removing content from their application.** It is the best way of not depending on a vote of the network.

**On the page:**

- **Always insert as text** (`textContent`), never as HTML. What you read was written by strangers.
- **Tolerate entries with `hidden: true` and `value: null`.**
- **Do not ask for the 24 words or the password.** Your page does not need them for anything: signing happens in the wallet window. An application that asks for them is trying to steal them.
- **Check the obvious before asking for the signature**, so as not to make someone pay a fee for an operation that is going to fail.

**When publishing:**

- **Use a dedicated wallet** for publishing, with a small balance, different from the one that keeps your tokens.
- **Keep its key safe.** Whoever has it can publish a new version of your application, with different logic, and move whatever balance the application holds.
- **Remember that your users trust you.** The code is public and anyone can read it, but you can change it whenever you like. Say so if your application handles payments.

## Checklist before publishing

- Each function checks the type and size of all the data it receives.
- Every permission is checked in the logic with `ctx.sender`.
- Nothing secret or personal is stored.
- The page inserts data as text and tolerates withdrawn entries.
- No operation stores a lot, and no list grows inside a single key.
- If the application charges, you have tested the case in which the logic rejects and have seen that the payment is not made.
- There are no network setting figures written by hand: they are read from `wc.status()`.
- It comes with an `app.json` with title, description and icon.
- You have tested it on a local network before publishing it on the running network.

**Next:** [Installing and maintaining a node](24-operar-un-nodo.md)

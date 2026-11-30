# The web, signing and the API

**Who this is for:** those who are going to write an application’s page, publish it, or talk to a node from a program.

**What to read first:** [The model](20-desarrolladores.md) and [The logic](21-la-logica.md).

## The environment your page runs in

The page is written like any other, by hand or with whichever framework you prefer, provided the result is static files. What changes is the environment: the network restricts it on purpose so that an application cannot harm whoever visits it or the other applications.

- **It is served inside a path** (`nodo/tu-app/`), not at the root. Link your files with relative paths (`./style.css`). A path beginning with `/` points to the node, not to your application.
- **The browser runs it isolated**, as if it came from a different origin. That is why **it has no `localStorage` or cookies**: it is what prevents one application from reading the wallets or the data of another. Whatever must be remembered between visits goes in the network’s store.
- **It can only make requests to the node that serves it.** It cannot load scripts, fonts or images from other servers, or make requests to them. Put everything you use in the folder. A `fetch` to a file of yours that does not exist does not give a 404: it rejects with `TypeError`. What the isolation does **not** prevent: linking to or opening another website, or submitting a form to it (and passing data to it that way). It is therefore not a guarantee that an application cannot take data outside.
- **It cannot be embedded in a frame** of another page.
- A path without an extension that does not exist as a file returns `index.html`, so single-page applications with their own routes work. Mind Safari: because the page runs isolated, it does not allow changing the **path** with `history.pushState` or `replaceState` (it throws `SecurityError`); changing only the `#fragment` or the `?…` parameters does work. Use `#` routes, or catch the error and navigate for real with `location.assign(path)`.

## The client library

Each node serves a small library at `/_/client.js`. There is no need to include it in your folder.

```js
import * as wc from '/_/client.js';
```

| Call | What it does |
| --- | --- |
| `wc.get(key, store?)` | Reads a key from your application’s store. Returns the value, or `null` if it does not exist. |
| `wc.list(prefix, store?, limit?)` | Returns `[{ key, value }]` with the entries whose key begins with the prefix, in alphabetical order. 200 by default; at most 1,000. |
| `wc.request(method, args, { value })` | Asks the visitor’s wallet to sign an operation of your logic, with an optional payment attached. Returns the receipt. |
| `wc.requestAll(ops)` | Asks to sign several operations at once: a single window and a single password, with all of them shown and what they use in total (up to 512). `ops` is a list of `{ method, args, value }`; they are sent in that order. Returns `{ from, receipts, error }`: the receipts of the confirmed ones, in their position, and the reason if it stopped before finishing. |
| `wc.account()` | Asks the person to indicate which wallet they use. Returns `{ address }`. It signs nothing and costs nothing. |
| `wc.tokens(2.5)` | Converts tokens to minimal units: `2500000`. |
| `wc.UNIT` | `1000000`: units per token. |
| `wc.balance(account?)` | The balance, in units, of a wallet or of an application. With no argument, that of your application. |
| `wc.info()` | `{ service, store, name }`: your application’s identifier, its store’s and the name it was opened with. |
| `wc.status()` | The network’s state: height, token, settings in force (`params`), maximum fee of an application operation not counting its size (`maxFee`) and the maximum fees and the price per KB that the node applies (`fees`). |

To read another store, pass it as the second argument. The network’s own is called `'root'`: `wc.get('params', 'root')`.

### Reading

```js
import * as wc from '/_/client.js';

const total = await wc.get('total');          // one value (undefined → null if it does not exist)
const posts = await wc.list('post:');         // [{ key, value }, ...] every key starting with "post:", in key order
const some  = await wc.list('post:', undefined, 20);   // at most 20 (default 200, maximum 1000)
```

Reading does not go through the validators: the page asks the node that serves it and the node answers with what it has. It is immediate, uses no tokens and needs no wallet.

`wc.get` returns `null` both if the key does not exist and if the entry is withdrawn. Reading the store of a withdrawn application throws an error with `code: 'hidden'`.

**What you read was written by strangers: never put it into `innerHTML`.** Use `textContent`.

**The network does not notify you when a piece of data changes.** There are no open connections or subscriptions. The simple way to keep the view up to date is to ask every few seconds for the network’s height and read again only when it advances:

```js
let seen = 0;
setInterval(async () => {
  const { height } = await wc.status();
  if (height !== seen) { seen = height; render(); }
}, 4000);
```

## How an application asks for a signature

```js
button.onclick = async () => {                   // must start from a click: it opens a window
  try {
    const receipt = await wc.request('post', { text: field.value });
    if (!receipt.ok) return alert(receipt.error);       // your logic said no: fail('...') text arrives here
    console.log(receipt.result.n, receipt.from);        // what your function returned, and who signed
  } catch (e) {
    if (e.code === 'cancelled') return;                 // the user closed the window
    if (e.code === 'popup_blocked') alert('Allow pop-ups for this site.');
  }
};
```

What happens inside:

1. `wc.request` opens a **wallet window**. That window belongs to the node, not to your application: your page cannot see or touch what is inside.
2. The window shows **which application** the operation **goes to** (with its identifier, which cannot be faked; it cannot know which page opened it), which operation it is, with what data, the attached payment if there is one, and the approximate and maximum fee of that operation, with its size included.
3. The person chooses which wallet to sign with and types their password; in this window it is always asked for (with a Ledger wallet, they confirm on the device). Your page never sees the key.
4. The operation is sent. When the block is final, the window closes and `wc.request` returns the receipt.

Four things to bear in mind:

- **It has to be called from a click.** Browsers block windows that open by themselves. If you wait for something else before calling `wc.request`, it may fail with `popup_blocked`.
- **An application can only request operations of applications**, not of the network itself. It cannot ask someone to send tokens, stake or vote: the window rejects it with `root_not_allowed`. If you want to charge, ask for a payment attached to your own application.
- **You can request an operation of another application** with `wc.request(method, args, { service: 's…' })`. The window will show that other application as the destination.
- **Your application’s name in that window** comes from your `app.json` (or, if it has no title, from a name that points to it), and is shown in quotation marks next to the identifier.

### The receipt

`wc.request` returns the operation’s receipt, plus `from` (the wallet that signed):

| Field | What it is |
| --- | --- |
| `ok` | `true` if the logic accepted the operation |
| `result` | What your function returned (only if `ok`) |
| `events` | The notices emitted and the token movements (only if `ok`) |
| `error`, `detail` | The reason for the rejection (only if not `ok`) |
| `gas`, `fee`, `burned`, `tip` | The computation used, the fee charged, the part destroyed and the part that went to the proposer |
| `op` | From protocol version 7: whose operation it is (`from`, `service`, `method`, `nonce` and, if any, `value`). It is signed with the block and kept even if the operation is erased |
| `from` | The address that signed |

### With a payment attached

```js
const receipt = await wc.request('join', { name: field.value }, { value: wc.tokens(2) });
if (!receipt.ok) return alert(receipt.error);           // rejected → nothing was charged
```

“Nothing was charged” refers to the payment: if the logic rejects, the payment is not made. The operation’s fee is charged.

`value` has to be a positive integer, in units. Check it before calling: with `NaN` the library discards it and the request goes out **without a payment**; with a decimal, the wallet window ignores the request. Use `wc.tokens(…)`.

### Knowing who the visitor is

```js
const { address } = await wc.account();                  // the user picks a wallet; nothing is signed
const member = await wc.get('member:' + address);         // what does your app know about that wallet?
```

It serves to personalise the view. It proves nothing: anyone can say they are another wallet.

### More than 1,000 entries

`wc.list` returns at most 1,000 entries per call and has no “next page”. To go through more, ask for stretches with longer prefixes: with keys such as `post:00001234`, the prefix `post:00001` brings entries 1000 to 1999. It is another reason to pad numbers with zeros.

## Withdrawn or erased content

Those who have stake can vote for something to stop being served, and in serious cases for it to be erased. A node’s operator can also block content on their node. Your application has to reckon with this:

- **A withdrawn entry still comes up in lists** with its key, with `hidden: true` and with the value set to `null`. If your code assumes that every value exists, it will fail.

  ```js
  const posts = await wc.list('post:');
  list.replaceChildren(...posts.reverse().map(({ key, value, hidden }) => {
    const li = document.createElement('li');
    if (hidden) li.textContent = '(withdrawn by the validators)';
    else li.textContent = value.text;                               // textContent: no HTML is ever executed
    return li;
  }));
  ```

- **Withdrawal affects what the nodes serve, not what your logic sees.** For the logic the data still exists: counts and rules of the “you have already voted” kind behave the same. Erasure does remove it.
- **If the whole application is withdrawn**, the nodes stop serving its page and its store (they respond with HTTP code 451).
- **An erased application cannot be published again**, and its operations fail with `erased`. The tokens it held return to whoever published it.

The best prevention is for whoever administers the application to be able to delete what should not be there, and for there to be a visible way of notifying them.

## Publishing and updating

**From the web.** With your wallet open, under **Apps**, drag the folder in (or a `.zip`). The browser packages it and, before asking you for the signature, shows which files it contains, whether it includes logic and how much it will use. For a new version, drop the folder on the application’s page.

**From the terminal.**

```sh
# Any machine with Node 22.7 or later
npm install -g github:oegea/webchain

webchain wallet new deploy                 # a wallet just for publishing; prints its address
#   send it a few tokens from your own wallet, then:
webchain deploy ./my-app --from deploy --node https://your-node.example
#   → prints the app id (s1f…). Keep it.
webchain deploy ./my-app --from deploy --node https://your-node.example --update s1f…   # a new version
```

To automate it (for example, in a continuous integration system), the key can arrive in the `WEBCHAIN_KEY` environment variable instead of being in a file. Use a dedicated wallet with a small balance for that: a secret in an external service is as secure as that service.

What you need to know:

- **Publishing is an operation** (`deploy`), signed by your wallet, which remains as holder. Only it can publish new versions.
- **The cost depends on the compressed size**: right now, {{tokens:storagePerKb}} per KB, with a maximum of {{param:maxZipKb}} KB. Each new version is paid for in full.
- **The identifier** of the application begins with `s` and comes from the operation that created it. Its main store begins with `d`.
- As soon as the block is final, the application responds at `nodo/<identificador>/` on all nodes.
- A new version replaces page and logic. **The store, the identifier, the names and the balance are kept.**
- When packaging a folder from the terminal, files and folders whose name begins with a dot, and `node_modules`, are left out.

## Names and domains

**A name** is a short address: `nodo/mi-app/` instead of `nodo/s1f…/`.

- Under the current rules, from 3 to 32 characters: lowercase letters, numbers and hyphens, beginning with a letter. There are reserved names (`root`, `www`, `api`, `admin`, `wallet`…).
- It is rented by the day (under the current rules, up to 365 at a time), with optional automatic renewal. If renewal is turned on and there is a balance, it renews by itself for the same period; if there is no balance, renewal is turned off and the name expires.
- The price per day depends on the length. Today: {{tokens:nameShort}} for those of 3 or 4 characters, {{tokens:nameMid}} for those of 5 to 7 and {{tokens:nameLong}} for those of 8 or more.
- An expired name becomes free, and another person can rent it and point it at another application. Yours remains accessible by its identifier.

```sh
webchain name rent my-app --days 30 --auto
webchain name point my-app s1f…
```

**A custom domain** (`shop.example.com`) can open your application directly. There are three steps:

```sh
# 1. Rent it and point it at your app
webchain domain rent shop.example.com --days 30 --auto --target s1f… --from deploy

# 2. In your DNS provider
_webchain.shop.example.com   TXT     webchain=w3f9a…        (the wallet that rented it)
shop.example.com             CNAME   your-node.example

# 3. Check
webchain domain check shop.example.com
```

- The TXT record in the DNS proves that the domain is yours. On asking for the check (it costs, right now, {{tokens:domainCheckFee}}), two validators query the DNS and record in the ledger what they saw; with two in agreement, it is checked. Under the current rules two are needed so that neither can falsify it alone (one, if the network has only one validator).
- The CNAME directs visitors to a node. **The domain depends on the node you point it at**; the path on the network works on all of them.
- The rent costs, right now, {{tokens:domainDay}} per day.
- Your application needs no changes: the library detects that it is on a custom domain and knows where to open the wallet.

## The node’s HTTP API

Everything the web shows comes from here, in JSON and without authentication. The base is `https://<nodo>/_/api/`. Amounts are always in minimal units. Errors are stable codes (`{ "error": "codigo", "detail": {…} }`), not sentences.

### Reading (GET)

| Path | Returns |
| --- | --- |
| `status` | The network’s state: identifier (`chain`), token, height, validators, protocol version, supply, **settings in force (`params`)**, maximum fee of an application operation not counting its size (`maxFee`), fees (`fees`: `perKb`, what each KB of operation pays, 0 before protocol version 5; `app` and `root`, the maximum fee without size of an application operation and of one of the network’s; `methods`, that of each operation of the network that has its own limit), the last halt (`halt`; it is in progress if `halt.until` is later than the current time), node software. |
| `supply` | How much exists, how much is staked, how much was created and how much was destroyed. |
| `account/<dirección>` | `{ address, balance, staked, nonce, next }`. `next` is the number the next operation of that wallet must carry. It does not validate the address: with any text it responds 200 with zeros. |
| `stake?address=<dirección>` | The stake per node, who added it and, for that address, the yield pending collection. |
| `apps` | The published applications, with their details. |
| `resolve/<nombre o identificador>` | `{ service, store }`: which application a name leads to. |
| `store/<almacén>?prefix=…&limit=…` | `{ items: [{ key, value }] }`. Default limit 200, maximum 1,000. If that store’s application is withdrawn, it responds HTTP 451 with the error `hidden`. |
| `store/<almacén>/<clave>` | `{ value }`; `{ value: null }` if it does not exist; `{ value: null, hidden: true }` if it is a withdrawn entry. |
| `tx/<huella>` | An operation with its receipt and the tokens it moved. |
| `block/<altura>` | A block: who proposed it, its operations and movements. |
| `blocks?limit=…&before=…` | List of blocks, from the most recent to the oldest. |
| `activity`, `activity?address=…`, `activity?service=…` | The latest operations: of the whole network, of a wallet or of an application. At most 50, with no pagination. |
| `ledger?account=…&limit=…&before=…` | Token movements, of the whole network or of an account. |
| `domain/<dominio>` | Who has rented a domain and whether it is checked. |
| `nodes` | The nodes this one knows. |
| `hidden` | What has been withdrawn: by vote and by decision of this node. |

```sh
curl https://your-node.example/_/api/status                         # the network right now
curl https://your-node.example/_/api/resolve/my-app                 # name → { service, store }
curl "https://your-node.example/_/api/store/d1f…?prefix=post:&limit=20"
curl https://your-node.example/_/api/store/d1f…/total               # one value
curl https://your-node.example/_/api/account/w3f9a…                 # balance, stake, next nonce
curl https://your-node.example/_/api/tx/9c1e…                       # an operation and its receipt
curl "https://your-node.example/_/api/activity?service=s1f…"        # the latest operations of an app
```

### Writing (POST)

There is only one write route: `POST /_/api/tx` with the body `{ "tx": { … } }`. It responds when the block is final, with the operation and its receipt. If 20 seconds pass without confirmation it responds `{ hash, pending: true }`, and you can query `tx/<huella>` afterwards. Resending the same signed operation does not duplicate it.

An operation has this form:

```json
{
  "service": "s1f…",
  "method": "post",
  "args": { "text": "Hello" },
  "from": "w3f9a…",
  "nonce": 7,
  "sig": "…",
  "value": 2000000
}
```

- `from` is the address: a `w` followed by the public key (ed25519) in hexadecimal.
- `nonce` is the `next` value returned by `account/<dirección>`. It prevents an operation from being repeated.
- `value` is optional: the attached payment, in units.
- `sig` is the ed25519 signature, in hexadecimal, of the canonical text of `{ chain, service, method, args, from, nonce, value }`, where `chain` is the network’s identifier returned by `status`. “Canonical” means JSON with each object’s keys in alphabetical order and without spaces.

There is no need to implement it by hand. The same library works in Node:

```js
// From Node (a bot, a script, a server): the same library, signing with a key you hold.
import * as wc from 'webchain/src/client.js';

const node = wc.connect('https://your-node.example');
const wallet = await wc.walletFromSecret(process.env.WEBCHAIN_KEY);
const out = await node.call(wallet, 's1f…', 'post', { text: 'Hello from a script' });
console.log(out.receipt.ok, out.receipt.result);
```

(This fragment is the one from the web’s guide. It is not part of the automated tests as it stands; the project’s suite uses those same functions.)

From Node, always pass the store to `node.get` and `node.list`: without it they read the `root` store, not your application’s.

From the terminal, `webchain call <identificador> <operación> '<json>'` does the same.

### Errors on sending

These are returned by the node without the operation ever going into a block (nothing is charged):

| Code | What it means |
| --- | --- |
| `bad_tx` | The operation is malformed: for example, the operation’s name does not begin with a lowercase letter. (Fields that do not belong to it are discarded.) |
| `bad_json` | The body of the request is not valid JSON. |
| `blob_too_big`, `blob_mismatch` | The zip exceeds the maximum size, or does not match the signed fingerprint and size. |
| `bad_signature` | The signature does not match. |
| `bad_nonce` | It arrived out of order. Read `next` again and retry. |
| `cannot_pay_fee` | There is no free balance for what the operation may come to use. `detail.need` is everything you need to have: the worst case of the fee, the size of the operation, the hosting of the zip if it carries one, the attached payment and what your other operations waiting on that node need. |
| `tx_too_big` | The operation, with its data and its signature, exceeds the maximum: 32,768 bytes not counting the zip (before protocol version 5, 32,768 characters). |
| `too_many_pending` | That wallet has too many operations waiting (HTTP 429). |
| `too_slow` | An earlier operation of that application took too long on this node; the following ones wait a few minutes (HTTP 429). (The slow operation does not receive this error: it stays in `pending`.) |
| `queue_full` | The node’s queue is full (HTTP 503). |
| `body_too_big` (HTTP 413), `bad_request`, `not_found` (404) | The request is too big, is badly constructed or asks for something that does not exist. |
| `slow_down` | Too many requests in a row from your connection (HTTP 429). Wait a few seconds. |

And these arrive in the receipt, with `ok: false` (the operation went into a block and paid its fee):

| Code | What it means |
| --- | --- |
| the text or code of your `fail(...)` | Your logic rejected it. |
| `out_of_gas` | It exhausted the computation: through what it did, what it stored or, from protocol version 5, what it was trying to return (the result, or the detail of an error, also use it up). Spread the work over smaller operations and return less. |
| `out_of_memory`, or the text `out of memory` | It used too much memory (the interpreter grew beyond 64 MB, or a single allocation exceeded 1 MB). |
| `unsupported keyword: export` (or another syntax error) | There is in the logic an `export` that is not `export function` at the start of a line, or an `import`. All operations fail. |
| `no_method` | Your logic does not have that operation (or it is not exported as `export function`). |
| `no_service`, `no_logic` | The application does not exist, or has no logic. |
| `insufficient_funds` | Your application tried to pay more than it has (or, rarely, the balance for the attached payment was spent earlier in the same block). |
| `value_too_big`, `bad_key`, `bad_result`, `too_many_events` | A value, a key, the result or the notices are outside the limits. |
| `foreign_store` | Your logic tried to write to a store that is not its own, or to read one that is neither its own nor `root`. |
| `reserved_event`, `bad_amount`, `bad_recipient` | A notice of type `move`, or a `pay` with an invalid amount or destination. |
| `async_logic` | The function returned a promise. |
| `halted` | The network is in an emergency halt and for the moment does not admit operations. |
| `erased` | The application was erased by vote. |

**Next:** [A complete example, common mistakes and a checklist](23-ejemplo-y-buenas-practicas.md)

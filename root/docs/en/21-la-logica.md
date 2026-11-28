# The logic: the code validators run

**Who this is for:** those who are going to write an application’s `logic.js`.

**What to read first:** [The model](20-desarrolladores.md).

Almost all the rules on this page come from a single requirement: **all the validators have to obtain exactly the same result separately**. That is why the logic runs in a sealed interpreter, with no network, no clock of its own and no real randomness. The “Determinism” section gives the detail.

## What an operation of your logic is

Each `export function` in your `logic.js` is an operation that can be requested from outside by its name.

```js
// logic.js
export function post({ text }) {
  if (typeof text !== 'string' || !text.trim()) fail('Write something.');   // rejected: nothing is saved
  if (text.length > 500) fail('Too long (max 500).');
  const n = (db.get('posts') ?? 0) + 1;
  db.set('posts', n);
  db.set('post:' + String(n).padStart(8, '0'), { text: text.trim(), by: ctx.sender, time: ctx.time });
  return { n };
}
```

(This example is from the web’s guide and is executed in the project’s tests.)

The rules of form, which the software fixes:

- It has to be a **declaration** `export function nombre(...)` at the start of a line, with no indentation.
- The name begins with a **lowercase** letter and contains only letters, numbers and `_` (up to 64 characters). An operation whose name does not meet that (or begins with `_`) cannot be requested from outside: the node rejects the request with `bad_tx`.
- It receives **a single argument**: the data object sent by whoever signs. It is always an object, never a list.
- What it returns travels back in the receipt and stays in the ledger. It has to be writable as JSON and take up at most 16 KB; and from protocol version 5 it uses computation, one unit per byte, so no more bytes fit than the units of computation the operation has left (the limit is, right now, {{param:gasLimit}}). Return identifiers and figures, and let the page read the data.
- It is **synchronous**. If it returns a promise, the operation fails with `async_logic`. There is nothing to wait for: everything the function can consult is already available.
- Functions without `export` are helpers.
- With a `logic/` folder, the files are joined one after another in alphabetical order and share everything.
- Code outside the functions is executed in full on every operation: do not keep anything there that must last. Between one operation and the next only the store persists.

**Warning: a misplaced `export` breaks the whole application, and publishing gives no warning.** The only `export` accepted is `export function nombre(…)` at the start of a line. With `export const`, `export async function`, `export default` or an indented `export function`, **all** operations fail with `unsupported keyword: export`; with an `import`, with `could not load module`. With `export { a }` or `export function* a()` the operation gives `no_method`. And a line `export function x` inside a block comment or a string is registered as an operation that does not exist (requesting it fails with `'x' is not defined`). The zip is published without error and is charged for. **Always test an operation after publishing.**

**Do not declare at the top level anything called `ctx`, `db`, `fail`, `pay`, `balanceOf` or `emit`.** Depending on the case, it silently replaces what the network provides or breaks every operation (`redeclaration of 'ctx'`).

## What you have to hand

Inside the logic nothing is imported. The interpreter gives you a `ctx` object, a `db` object and four functions.

### `ctx`: the operation’s data

| Field | What it is |
| --- | --- |
| `ctx.sender` | The address of the wallet that signed. The network calculates it from the signature: it cannot be faked. |
| `ctx.value` | The payment attached to the operation, in minimal units. `0` if there is no payment. |
| `ctx.owner` | The address of the wallet that published the application. |
| `ctx.time` | The block’s time, in milliseconds. The same on all validators. |
| `ctx.height` | The block’s number. |
| `ctx.tx` | The operation’s fingerprint: 64 characters, unique. It serves as an identifier if you do not want to keep a counter. |
| `ctx.service` | Your application’s identifier (it begins with `s`). |
| `ctx.store` | The identifier of its main store (it begins with `d`). |
| `ctx.stores` | All the stores your application can write to. |
| `ctx.proposer` | The address of the validator that proposed the block. |
| `ctx.seed` | The seed of `Math.random()` for this operation. |
| `ctx.protocol` | The protocol version in force. |

`ctx` is read-only.

Amounts are **always in minimal units**: 1 token = 1,000,000 units. It is part of the mechanism.

### `db`: the store

```js
db.get(key)          // the stored value, or undefined if it does not exist
db.set(key, value)   // stores a value (anything that can be written as JSON)
db.del(key)          // deletes the key
```

- A key is a text of 1 to 256 characters.
- A value takes up at most 64 KB, once written as JSON (in practice the computation limit bites first).
- **There is no way of listing keys from the logic.** Whatever you need to go through, store it with a counter (`post:00000001`, `post:00000002`…) and keep the count in another key.
- All three accept an optional last argument with the identifier of another store: `db.get(key, store)`. You can only read your own stores and `'root'`; another application’s gives `foreign_store`.

- `db.set(clave, undefined)` deletes the key; `db.set(clave, null)` stores `null`. If the store argument arrives as `undefined`, it is written to the main store without error.

### How to debug

- **There is no `console.log`** or any output of its own: the interpreter offers nothing beyond what is on this page.
- **An error that is not a `fail`** (a variable that does not exist, a syntax error) also rejects the operation, and its text arrives in `receipt.error`. It is the first clue.
- **To see an intermediate value**, return it in the result or leave it in a notice with `emit('debug', { … })`: both arrive in the receipt **if the operation ends well**. If it fails, the receipt only carries the error: to get a value out of an operation that fails, pass it in the failure itself, `fail('debug', { valor })`, and it arrives in `receipt.detail` (if it is small: from protocol version 5 the error and its detail also use computation, and if there is not enough left the operation fails with `out_of_gas` and the detail is lost).
- **To call an operation without a page**: `webchain call <identificador> <operación> '<datos en JSON>'` prints the result, or only the error code if the operation is rejected (not the `detail`, nor the notices: those can be seen in the Ledger or at the API’s `tx/<huella>` route). You have to publish first; there is no way of running the logic without publishing it. `webchain call` cannot attach a payment: `ctx.value` can only be tested from the page or from a script.
- **Each operation stays in the web’s Ledger**, with its receipt.

### `fail(mensaje)`

Rejects the operation. The function stops, **nothing it had written is stored**, and the text reaches the page in `receipt.error`.

`fail` is an ordinary JavaScript exception. If you wrap it in a `try { … } catch {}`, the operation carries on and may end well. The same happens with the `foreign_store` and `bad_key` errors. Do not catch what you do not intend to handle.

```js
if (db.get('by:' + ctx.sender)) fail('esta wallet ya ha firmado el libro');
```

You can pass a sentence, as above, or a stable code with data: `fail('too_long', { max: 500 })`. If the first argument is a lowercase identifier (letters, numbers and `_`), it arrives as `receipt.error` and the data, which has to be an object, as `receipt.detail`; that way your page can translate it. A message of more than 300 characters is truncated.

### `pay(to, amount)`

Sends tokens **from the application’s balance** to a wallet or to another application. `amount` is in units and has to be a positive integer. It fails if the application does not have enough.

`pay` only checks the form of the destination, not that the application exists: a payment to a mis-copied identifier is lost. It accepts the amount as text (`"5"`). And an application only receives tokens through an attached payment or through another application’s `pay`: an ordinary transfer to an application is rejected with `bad_recipient`.

### `balanceOf(account)`

The balance, in units, of a wallet or of an application. With no argument, that of your application.

### `emit(type, data)`

Leaves a public notice in the operation’s receipt. It does not modify the store. It serves so that whoever consults the ledger can see what happened. An operation can emit up to 64 notices of up to 1,024 characters each. Exceeding either of the two limits gives the same error, `too_many_events`. If `data` carries a `type` field, it overrides the first argument. The `move` type is reserved for the network.

## Data stores

Each application is born with a store of its own: a list of key–value pairs kept by all the nodes. Anyone can read it; only your logic can write to it.

**It is not a database with queries.** From the page you can only ask for an exact key, or for all the keys that begin with the same prefix, in alphabetical order. That is why the questions your page will need to ask are decided when choosing the names of the keys:

```
count                       a single value
post:00000042               zero-padded numbers, so that the list comes out in order
comment:00000042:00000003   nested: the comments on entry 42 begin with "comment:00000042:"
member:w3f9a…               one entry per wallet
vote:7:w3f9a…               “has this wallet already done it?” in a single read
```

Two practical rules. Since the order is alphabetical, pad numbers with zeros: otherwise “10” comes before “9”. And if you need to reach the same data by two paths, store two keys in the same operation.

**Additional stores.** You can create stores shared among several applications of yours (under the current rules, up to 8 applications per store and 8 stores per application) with the `store_create` operation; from the terminal, `webchain store-create <app> [<app>…]`. It is paid for separately from the fee: right now, {{tokens:storeCreate}}. They appear in `ctx.stores`.

**Reading the network’s state.** Your logic can **read** (not write) the store of the network itself, passing `'root'` as the store. In this way an application can, for example, let people vote according to stake. The repository’s news blog (`examples/blog`) does it like this:

```js
const root = (key) => db.get(key, 'root');
const power = (wallet) => root('staked:' + wallet) ?? 0;   // what that wallet has staked
const totalStake = () => root('staked_total') ?? 0;
```

Bear in mind that the names of those keys are an internal detail of the network’s rules, and new rules could change them.

## Identity and permissions

A traditional website decides who can do what on the basis of a session. Here the network guarantees a single fact, absolutely: which wallet signed. All permissions come from comparing that piece of data with others your logic knows.

- **Whose each thing is:** store `ctx.sender` alongside each piece of data someone creates.
- **Administrator actions:** compare `ctx.sender` with `ctx.owner`.

  ```js
  if (ctx.sender !== ctx.owner) fail('Only the publisher can open a poll.');
  ```

- **Each person touching only what is theirs:** the most robust way is for the wallet to be part of the key. There is nothing to check: nobody can construct someone else’s key.

  ```js
  const key = (wallet, id) => 'note:' + wallet + ':' + String(id).padStart(6, '0');
  db.set(key(ctx.sender, id), { text: text.trim(), updated: ctx.time });
  ```

- **Nothing secret.** The store is public. Do not store passwords, keys or personal data. On personal data, see [Personal data](16-datos-personales.md).

The page can ask the visitor which wallet they use (`wc.account()`), but that is what the person says, not something they have proven. It serves to personalise the view, not to protect anything. Real permissions are checked in the logic.

## Payments

An operation can carry tokens attached. The order is this:

1. Whoever signs sees the amount in their wallet’s window, highlighted, before signing.
2. The network moves that amount to your application’s balance **before** executing your logic.
3. Your logic sees it in `ctx.value` and decides.
4. If your logic rejects the operation (or fails for any reason), **the payment is not made**. There is no such thing as “charged but not delivered”.
5. If it accepts it, the payment stays in the application’s balance until your logic sends it with `pay`.

A club with a joining fee (it is `examples/club/logic.js`, which is tested on the project’s multi-node network):

```js
const PRICE = 2_000_000; // 2 tokens, in minimal units

export function join({ name }) {
  if (db.get('member:' + ctx.sender)) fail('Ya eres socio.');
  if (ctx.value < PRICE) fail('La cuota son 2 tokens.');
  pay(ctx.owner, ctx.value); // the fee goes to the wallet of whoever published the app
  const n = (db.get('count') ?? 0) + 1;
  db.set('count', n);
  db.set('member:' + ctx.sender, { n, name: String(name ?? '').slice(0, 30) || 'socio', since: ctx.time });
  return { member: n };
}
```

Whatever you do not send with `pay` stays in the application. That may be exactly what you want: a shop that holds the payment until the seller confirms dispatch, or returns it.

A payment from one application to another only credits it with balance: it executes nothing in the other.

## Determinism: what cannot be used

All the validators have to obtain exactly the same result separately. To guarantee this, your logic runs in a sealed JavaScript interpreter, identical on all nodes, from which everything that could give a different result on each machine has been removed.

- **There is no network.** `fetch` does not exist. If you need a piece of data from outside (a price, a result), someone has to write it to the store with a signed operation.
- **There are no files, timers or modules.**

- **Things a browser does have are missing:** there is no `Intl`, `TextEncoder`, `crypto`, `URL` or `atob`. `toLocaleString()` exists, but without locale data: it returns the number unformatted.
- **There is no clock of its own.** `Date.now()` and `new Date()` return the block’s time, the same as `ctx.time`. It advances from block to block, not continuously. The time zone is always UTC.
- **There is no real randomness.** `Math.random()` works, but its seed comes from the block: all the validators obtain the same sequence. Worse: the seed is calculated from the previous block and from the operation itself, so **whoever sends the operation can calculate the result in advance** and choose when and how to send it; whoever proposes the block can moreover delay it. It is fine for a game with nothing at stake; it is not when someone has an interest in the result.
- **An operation is applied in full or not at all.** If the function calls `fail`, throws an error or exhausts its computation, none of its changes is stored and no payment takes place.

## Limits and costs

There are two kinds of limit. Those that are **network settings** appear here with today’s value and can change by vote. The rest are fixed by the software.

### Computation

Each operation has a maximum of computation units available (right now, {{param:gasLimit}}). If it exhausts them, it fails with `out_of_gas`. How they are used up is fixed by the software:

| What | Units |
| --- | --- |
| `db.get`, `balanceOf` | 5 each |
| `db.del` | 5, plus one for each character of the full key (from protocol version 5; before that, 5) |
| `db.set` | 5, plus one for each character of the full key (it includes the store’s identifier) and of the value written as JSON |
| `emit` | 5, plus one for each character of the notice |
| `pay` | 200 |
| The interpreter’s work | 250 for each stretch of processing (a few thousand instructions) |
| Searching in texts (`indexOf`, `includes`, `split`, `replace`, `match`…) | In addition, according to the size of the text and of what is searched for |
| `return …`, `fail(código, detalle)` | One for each byte of what is left in the receipt (from protocol version 5; before that, nothing). If there is no computation left to pay for it, the operation fails with `out_of_gas` and the detail is lost |

The design consequence is clear: **store and return little in each operation**. An operation cannot write, all told, more characters than the limit has units (right now, {{param:gasLimit}}), minus what it spends on everything else. Do not accumulate a list inside a single key (rewriting it would cost more each time) and spread large things over several operations.

### The fee paid by whoever signs

```
fee  = base fee + computation used × price of computation + size
size = KB the operation takes up (rounded up) × price per KB
```

Today: the base is {{tokens:baseFee}}, each unit of computation costs {{tokens:gasPrice}} and each KB of operation, {{tokens:storagePerKb}} (from protocol version 5; the same price as the zip). The size is that of the whole operation as it is signed: the name of the function, the data you pass to it and the signature, in bytes. It does not depend on what your logic does, nor does it come out of its computation limit. All of it is charged **also when your logic rejects** the operation, because the validators did the work and the operation stayed in the ledger. That is why it is worth checking the obvious on the page (empty fields, long texts) before asking for the signature, and not sending more data in each operation than is needed.

Whoever signs needs the balance for the worst case (the base, the whole computation limit and the size), even though of the computation they only pay for what is used.

### Other limits fixed by the software

| Limit | Value |
| --- | --- |
| Length of a key | 256 characters |
| Size of a value | 64 KB |
| Size of a function’s result | 16 KB (and whatever the computation allows: from protocol version 5, one unit per byte) |
| Notices per operation | 64, of 1,024 characters |
| A whole operation, with its data and its signature (not counting the zip) | 32 KB (32,768 bytes from protocol version 5; before that, characters) |
| Levels of nesting in the input data and in the result | 32 |
| Memory | A single allocation of more than 1 MB fails with the text `out of memory`; if the interpreter grows beyond 64 MB, the operation fails with `out_of_memory` (such an operation is usually too slow as well: see the time defence, below) |
| Operations of one wallet awaiting confirmation | 16 |
| Operations per block | 100 |

There is also a defence that is not a rule of the network but of each node: if an operation of your application takes too much real time to execute, the proposing node does not include it and sets your application aside for a few minutes. That operation never gets confirmed (whoever sent it receives `pending`), and the following ones of your application receive `too_slow` on that node during that time.

## Logic in several files

```
my-app/
  logic/
    00-helpers.js     ← they are joined in alphabetical order
    orders.js
    catalogue.js
```

Only the `.js` files directly in `logic/` count, not those in subfolders. If there is also a `logic.js` at the root, it is joined with them.

## Publishing a new version of the logic

A new version replaces the page and the logic and **leaves the store untouched**. There is no migration step: what the previous version stored is still there in the shape it had, and the new logic has to know how to read it. The usual pattern is to convert each piece of data the first time it is touched. (This fragment comes from the web’s guide; unlike the previous ones, it is not part of the project’s automated tests.)

```js
// A new version keeps the same data. Read old shapes and write the new one as you go.
export function rename({ name }) {
  const me = db.get('member:' + ctx.sender);
  if (!me) fail('You are not a member.');
  const v2 = typeof me === 'number' ? { since: me, name: '' } : me;      // version 1 stored just a date
  db.set('member:' + ctx.sender, { ...v2, name: String(name).slice(0, 40) });
}
```

A known limit that affects whoever uses your application: an operation does not pin the version of the code it goes to. An application’s holder can change the code between someone preparing an operation and its being executed.

**Next:** [The web, signing and the API](22-la-web-y-la-api.md)

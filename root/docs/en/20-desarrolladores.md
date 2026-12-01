# Developer guide: the model

**Who this is for:** those who know how to make a web page with HTML and JavaScript and want to publish an application on the network.

**What to read first:** [What webchain is](01-que-es.md). If you are interested in the reasons behind the costs, [How the network works](11-como-funciona.md).

The guide has four pages:

1. **The model** (this one): what an application is here, what it contains and how to test it.
2. [The logic](21-la-logica.md): the code validators run.
3. [The web, signing and the API](22-la-web-y-la-api.md): the page, how it asks for a signature, the HTTP API, names, domains and publishing.
4. [A complete example, common mistakes and a checklist](23-ejemplo-y-buenas-practicas.md).

There is also a compact summary in English, meant for AI agents: [`llms.txt`](../llms.txt).

The examples taken from the web’s guide are in English; those from the repository’s `examples/` folder (the club, the guest book) are in Spanish, as they are there. On these pages “application” and “service” are the same thing, as are “operation” and “method”.

## Five words before starting

| Word | What it is |
| --- | --- |
| **Store** | The list of key–value pairs where an application keeps its data. It is public. |
| **Identifier** | An application’s begins with `s`; its store’s, with `d`. |
| **Holder** | The wallet that published the application. |
| **Receipt** | What the network returns after executing an operation: whether it went well, the result, and how much it cost. |
| **Minimal units** | Amounts are always integers: 1 token = 1,000,000 units. |

## The mental model

If you come from making websites with a server behind them, three ideas have to change.

**There is no server of yours.** An application is a zip file that is stored in the network’s ledger. Inside it are two things:

- **Pages**: HTML, CSS, JavaScript, images. The nodes deliver them as they are to the visitor’s browser. They execute nothing from your page.
- **Logic** (optional): a JavaScript file with your application’s rules. This one the nodes do execute, but inside a sealed box: no network, no files, no clock of its own. The only thing it can do is read and write in your application’s data store and move the tokens the application holds.

**There are no sessions or user accounts.** Whoever uses your application identifies themselves with their wallet, which is the same in every application. You store no passwords or emails. The only thing the network guarantees you is **which wallet signed each operation**, and everything else is built on that.

**Reading and writing are very different things.**

| | Reading | Writing |
| --- | --- | --- |
| Who does it | Your page, asking the node | Your logic, executed by all the validators |
| It costs | Nothing | A fee, paid by whoever signs |
| It takes | As long as a web request | Until the block is final |
| A wallet is needed | No | Yes |

Your page cannot write to the store. It can only ask, on behalf of whoever signs, for a function of your logic to be executed. That function decides.

This is what makes the data reliable: anyone can modify your page in their browser, but nobody can modify the logic the validators execute, except its holder, and only by publishing a new version, which remains in plain view.

**Everything is public.** Anyone can read the store. Do not keep anything secret or personal in it.

## What the zip contains

```
my-app/
  index.html      ← the page
  logic.js        ← the rules (optional)
  app.json        ← title, description, icon and colour (optional)
  app.js, style.css, logo.svg ...
```

- **`index.html`** is what is delivered to whoever opens the application. It can come with all the files it needs.
- **`logic.js`** contains the functions that can be requested from outside. Instead of a single file you can use a `logic/` folder with several `.js` files: they are joined in alphabetical order of name.
- **`app.json`** only serves to present it. It accepts `title` (up to 40 characters), `description` (up to 160), `icon` (an image file from the zip itself) and `color` (`#rrggbb`). Everything is optional.

The zip has to contain `index.html`, logic, or both. An application can be page only (a static website) or logic only (a service used by other websites or programs).

Limits of the zip: at most 500 files; the maximum compressed size is a network setting (right now, {{param:maxZipKb}} KB); and it cannot unpack to more than twenty times its compressed size (plus 1 MB), or to more than 64 MB in total.

## The smallest application

A counter that anyone can increase. It is two files. This example is the one in the guide that comes with the web itself, and its logic is executed in the project’s test suite.

`my-app/index.html`:

```html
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
</script>
```

`my-app/logic.js`:

```js
// logic.js — runs on every validator. Same input, same result, everywhere.
export function add({ by }) {
  if (!Number.isInteger(by) || by < 1 || by > 10) fail('Pick a number from 1 to 10.');
  const total = (db.get('total') ?? 0) + by;
  db.set('total', total);
  db.set('last', { wallet: ctx.sender, by, time: ctx.time });
  return { total };                       // comes back to your page in the receipt
}
```

What happens when someone presses the button:

1. The page calls `wc.request('add', { by: 1 })`.
2. A wallet window opens, which belongs to the node and not to your application. The person sees what is being asked of them and signs.
3. The operation travels to the network. A validator puts it in a block; all of them execute `add({ by: 1 })` and check that they get the same result.
4. When the block is final, `wc.request` returns the **receipt**: whether it went well, what your function returned and who signed.
5. The page reads the total again.

## Testing it on your machine

There is no need to spend tokens of the real network in order to develop. You can bring up on your computer a complete single-node network, all of whose tokens are yours.

Requirement: Node.js 22.7 or later.

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain init            # a new network on your machine; it asks you to choose a password
webchain start           # opens http://localhost:8080
```

Then, in this order:

**1. Publish your folder.** Open another terminal, go into the `webchain` folder and repeat the `alias` line (it only holds in the terminal where it was typed). The commands that sign ask you for the password you chose in `init`. The application already responds at `http://localhost:8080/<identificador>/`; giving it a name is optional. You can also publish without a terminal: at `http://localhost:8080`, under **Apps**, drag the folder in.

```sh
webchain deploy ../my-app                # prints the application's identifier (it begins with s)
webchain name rent my-app --days 30
webchain name point my-app s1f…          # the identifier that deploy printed
```

The commands sign with that local network’s founding wallet unless you indicate another with `--from`.

**2. Have a wallet with a balance in the browser.** Without this, on pressing your application’s button the signing window opens and there is nothing to sign with. In the terminal, `webchain wallet export founder` shows the private key of the founding wallet. At `http://localhost:8080`, press **I already have one → A private key** and paste it. (If that browser already has wallets: press your wallet, at the top, to open **Your wallets**, and use **Add with a private key**.)

**3. Open the application**: `http://localhost:8080/my-app/`, and press the button.

**4. Change and publish again.** Each change, including to the page or the styles, is a new publication:

```sh
webchain deploy ../my-app --update s1f…
```

And you reload. The data the application had already stored is kept between versions.

You cannot open `index.html` directly from disk to test it: the page imports `/_/client.js`, which only exists when served by a node. To work on the layout without publishing each time, work with test data and leave the import for the end.

## Your users need tokens

It is the first question of anyone who comes from making ordinary websites, and the answer shapes the design:

- **Reading is free.** Whoever visits your application sees all of it without a wallet and without tokens.
- **Writing is paid for by whoever signs.** The fee always comes out of the wallet that signs the operation. Your application cannot pay it for its users.
- **Whoever has no wallet** and presses a button that asks for a signature sees the network’s window telling them they do not have a wallet yet, with a link to create one.
- **Where they get the tokens from:** from someone who sends them. You yourself can send them, and your logic can pay a wallet with `pay` from the application’s balance. The token is not sold: it is given for free to whoever asks for it in order to try out the network ([First steps](05-primeros-pasos.md)).

Design on the assumption that most of your visitors will only read.

**How much it uses on the running network, with today’s settings:** publishing costs {{tokens:storagePerKb}} for each KB of the zip (the counter above takes up less than 1 KB); a name of 5 to 7 characters, {{tokens:nameMid}} per day; and each press of the button, in the order of {{fee:300}}, with {{maxfee:app}} free. To publish you must also have {{maxfee:transfer}} free. Those figures are those of an operation of less than 1 KB; from protocol version 5, if your application sends a lot of data in one operation, each additional KB uses up {{tokens:storagePerKb}} more.

**If you use a bundler** (Vite and the like), mark `/_/client.js` as external: the node serves it and it must not go into your bundle.

## What is worth knowing before going on

- **The code of a published application is public** and stays in the ledger with its fingerprint. Anyone can check exactly which code the network executes.
- **Only the wallet that published an application can publish a new version.**
- **There is no operation for unpublishing.** You can publish a new version empty of content and stop pointing its name at it, but the earlier versions remain in the ledger. Nodes keep the zip of the current version and of the one before it; of older ones they keep only the hash. Do not take that as a deletion: whoever copied the ledger earlier may still have them.
- **The network can withdraw or erase content.** Those who have stake can vote for an application or an entry of its data to stop being served, and in serious cases for it to be erased. Your application has to tolerate this; it is explained in [The web, signing and the API](22-la-web-y-la-api.md). The reason is in [Why it exists and what it stands for](10-valores.md).
- **The network’s settings change.** Fees, prices and several limits can be changed by a vote. Do not write them by hand in your code: read them from the node (`wc.status()` returns the ones in force in `params`).
- **It is experimental software.** Do not build on it anything you cannot afford to lose.

**Next:** [The logic](21-la-logica.md)

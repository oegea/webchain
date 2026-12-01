# 网页、签名与 API

**适合谁读：**要为应用编写页面、发布应用，或者用程序与节点通信的人。

**建议先读：**[模型](20-desarrolladores.md)和[逻辑](21-la-logica.md)。

## 你的页面运行的环境

页面的写法和其他任何页面一样，手写或者用你喜欢的框架都行，只要结果是静态文件。变的是环境：网络有意对它加以限制，使应用无法损害访问它的人，也无法损害其他应用。

- **它在一个路径下提供**（`nodo/tu-app/`），而不是在根路径。用相对路径链接你的文件（`./style.css`）。以 `/` 开头的路径指向的是节点，而不是你的应用。
- **浏览器隔离地执行它**，就好像它来自另一个源。所以它**没有 `localStorage`，也没有 cookie**：正是这一点使一个应用无法读取钱包或其他应用的数据。需要在多次访问之间记住的东西，要放进网络的存储。
- **它只能向提供它的那个节点发请求。**它不能从其他服务器加载脚本、字体或图片，也不能向它们发请求。把你用到的一切都放进文件夹。对你自己的一个不存在的文件做 `fetch`，得到的不是 404：它会以 `TypeError` 拒绝。隔离**不**阻止的事：链接到或打开别的网站，或者向它提交表单（并借此把数据传给它）。因此，这并不保证应用无法把数据带到外面去。
- **它不能被嵌入**其他页面的框架里。
- 不带扩展名、又不作为文件存在的路径会返回 `index.html`，所以带有自己路由的单页应用可以正常工作。 注意 Safari：页面是隔离运行的，所以它不允许用 `history.pushState` 或 `replaceState` 改变**路径**（会抛出 `SecurityError`）；只改 `#片段` 或 `?…` 参数则可以。请使用带 `#` 的路由，或者捕获这个错误并用 `location.assign(路径)` 真正跳转。

## 客户端库

每个节点都在 `/_/client.js` 提供一个小型的库。不必把它放进你的文件夹。

```js
import * as wc from '/_/client.js';
```

| 调用 | 做什么 |
| --- | --- |
| `wc.get(key, store?)` | 从你的应用的存储中读取一个键。返回它的值；如果不存在则返回 `null`。 |
| `wc.list(prefix, store?, limit?)` | 返回 `[{ key, value }]`，即键以该前缀开头的各个条目，按字母顺序排列。默认 200 条；最多 1,000 条。 |
| `wc.request(method, args, { value })` | 请访问者的钱包签署你逻辑中的一笔操作，可以附带一笔付款。返回回执。 |
| `wc.requestAll(ops)` | 请求一次签署多项操作：只有一个窗口和一次密码，全部操作及其总消耗都会显示（最多 512 项）。`ops` 是 `{ method, args, value }` 的列表，按该顺序发送。返回 `{ from, receipts, error }`：已确认操作的回执（位于各自的位置），以及提前停止时的原因。 |
| `wc.account()` | 请对方说明他用的是哪个钱包。返回 `{ address }`。不签署任何东西，也不花费任何东西。 |
| `wc.tokens(2.5)` | 把代币换算成最小单位：`2500000`。 |
| `wc.UNIT` | `1000000`：每个代币的单位数。 |
| `wc.balance(account?)` | 某个钱包或某个应用的余额，以单位表示。不带参数时，是你的应用的余额。 |
| `wc.info()` | `{ service, store, name }`：你的应用的标识符、它的存储的标识符，以及打开它时所用的名称。 |
| `wc.status()` | 网络的状态：高度、代币、当前有效的设置（`params`）、应用操作不计其大小的最高手续费（`maxFee`），以及节点适用的各项最高手续费和每 KB 价格（`fees`）。 |

要读取另一个存储，把它作为第二个参数传入。网络本身的存储叫作 `'root'`：`wc.get('params', 'root')`。

### 读取

```js
import * as wc from '/_/client.js';

const total = await wc.get('total');          // one value (undefined → null if it does not exist)
const posts = await wc.list('post:');         // [{ key, value }, ...] every key starting with "post:", in key order
const some  = await wc.list('post:', undefined, 20);   // at most 20 (default 200, maximum 1000)
```

读取不经过验证者：页面向提供它的节点查询，节点用自己手头的数据回答。它是即时的，不消耗代币，也不需要钱包。

无论是键不存在还是数据已被下架，`wc.get` 都返回 `null`。读取已被下架的应用的存储会抛出带有 `code: 'hidden'` 的错误。

**你读到的东西是陌生人写的：绝不要把它放进 `innerHTML`。**要用 `textContent`。

**数据变化时网络不会通知。**没有保持打开的连接，也没有订阅。让视图保持最新的简单办法，是每隔几秒查询一次网络的高度，只有在它前进时才重新读取：

```js
let seen = 0;
setInterval(async () => {
  const { height } = await wc.status();
  if (height !== seen) { seen = height; render(); }
}, 4000);
```

## 应用如何请求签名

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

内部发生的事：

1. `wc.request` 打开一个**钱包窗口**。这个窗口属于节点，不属于你的应用：你的页面既看不到也碰不到里面的东西。
2. 窗口显示这笔操作**发往哪个应用**（带有它的标识符，无法伪造；它无从知道是哪个页面打开了它）、是什么操作、带什么数据、附带的付款（如果有），以及这笔操作大致的和最高的手续费，其中已包含它的大小。
3. 对方选择用哪个钱包签名，并输入密码；在这个窗口里每次都会要求输入（使用 Ledger 钱包时，在设备上确认）。你的页面永远看不到密钥。
4. 操作被发送出去。区块最终确定后，窗口关闭，`wc.request` 返回回执。

要注意四件事：

- **必须从一次点击中调用。**浏览器会拦截自行打开的窗口。如果在调用 `wc.request` 之前你先等待了别的东西，它可能以 `popup_blocked` 失败。
- **应用只能请求应用的操作**，不能请求网络本身的操作。它不能请求某人发送代币、质押或投票：窗口会以 `root_not_allowed` 拒绝。如果你想收费，就向你自己的应用请求一笔附带付款。
- **你可以请求另一个应用的操作**，用 `wc.request(method, args, { service: 's…' })`。窗口会把那另一个应用显示为目标。
- **你的应用在那个窗口里的名称**来自你的 `app.json`（如果没有标题，则来自某个指向它的名称），并加引号显示在标识符旁边。

### 回执

`wc.request` 返回操作的回执，外加 `from`（签名的钱包）：

| 字段 | 含义 |
| --- | --- |
| `ok` | 如果逻辑接受了操作，则为 `true` |
| `result` | 你的函数返回的东西（仅当 `ok` 时） |
| `events` | 发出的通知和代币的变动（仅当 `ok` 时） |
| `error`, `detail` | 被拒绝的原因（仅当不 `ok` 时） |
| `gas`, `fee`, `burned`, `tip` | 所用的计算量、收取的手续费、被销毁的部分，以及归提议者的部分 |
| `op` | 自协议第 7 版起：该操作属于谁（`from`、`service`、`method`、`nonce`，如有则含 `value`）。它随区块一同签名，即使操作被删除也会保留 |
| `from` | 签名的地址 |

### 附带付款

```js
const receipt = await wc.request('join', { name: field.value }, { value: wc.tokens(2) });
if (!receipt.ok) return alert(receipt.error);           // rejected → nothing was charged
```

“Nothing was charged”说的是付款：如果逻辑拒绝，付款就不会发生。操作的手续费则照样收取。

`value` 必须是正整数，以单位表示。调用之前要检查：遇到 `NaN`，库会把它丢弃，请求就**不带付款**发出去；遇到小数，钱包窗口会忽略这项请求。请使用 `wc.tokens(…)`。

### 知道访问者是谁

```js
const { address } = await wc.account();                  // the user picks a wallet; nothing is signed
const member = await wc.get('member:' + address);         // what does your app know about that wallet?
```

它可以用来个性化视图。它什么也证明不了：任何人都可以说自己是另一个钱包。

### 超过 1,000 条

`wc.list` 每次调用最多返回 1,000 条，并且没有“下一页”。要遍历更多，就用更长的前缀分段请求：对于 `post:00001234` 这样的键，前缀 `post:00001` 取回的是第 1000 到 1999 条。这是用零给数字补位的又一个理由。

## 被下架或被抹除的内容

持有质押的人可以投票让某样东西停止提供，情节严重时还可以让它被抹除。节点的运营者还可以在自己的节点上屏蔽内容。你的应用必须把这一点考虑在内：

- **被下架的条目仍然会出现在列表里**，带有它的键，带有 `hidden: true`，值为 `null`。如果你的代码想当然地认为每个值都存在，它就会出错。

  ```js
  const posts = await wc.list('post:');
  list.replaceChildren(...posts.reverse().map(({ key, value, hidden }) => {
    const li = document.createElement('li');
    if (hidden) li.textContent = '(withdrawn by the validators)';
    else li.textContent = value.text;                               // textContent: no HTML is ever executed
    return li;
  }));
  ```

- **下架影响的是节点提供的东西，而不是你的逻辑看到的东西。**对逻辑来说，那条数据仍然存在：计数以及“你已经投过票了”之类的规则表现如常。抹除则会真的把它清除。
- **如果整个应用被下架**，节点就停止提供它的页面和它的存储（以 HTTP 451 状态码响应）。
- **被抹除的应用不能重新发布**，它的操作会以 `erased` 失败。它持有的代币会回到发布者手里。

最好的预防办法，是让应用的管理者能够删掉不该存在的东西，并且有一个显眼的方式可以通知他。

## 发布和更新

**从网页。**在钱包已打开的情况下，在**应用**里把文件夹（或一个 `.zip`）拖进去。浏览器会把它打包，并在请你签名之前，显示它包含哪些文件、是否包含逻辑以及将消耗多少。要发布新版本，把文件夹放到该应用的详情页上。

**从终端。**

```sh
# Any machine with Node 22.7 or later
npm install -g github:oegea/webchain

webchain wallet new deploy                 # a wallet just for publishing; prints its address
#   send it a few tokens from your own wallet, then:
webchain deploy ./my-app --from deploy --node https://your-node.example
#   → prints the app id (s1f…). Keep it.
webchain deploy ./my-app --from deploy --node https://your-node.example --update s1f…   # a new version
```

要把它自动化（例如在持续集成系统里），密钥可以通过环境变量 `WEBCHAIN_KEY` 传入，而不必放在文件里。为此请使用一个余额很少的专用钱包：放在外部服务里的秘密，其安全程度与那项服务相同。

需要知道的事：

- **发布是一笔操作**（`deploy`），由你的钱包签名，这个钱包就成为发布者。只有它能发布新版本。
- **费用取决于压缩后的大小**：目前每 KB 为 {{tokens:storagePerKb}}，最大 {{param:maxZipKb}} KB。每个新版本都要全额付费。
- 应用的**标识符**以 `s` 开头，来自创建它的那笔操作。它的主存储以 `d` 开头。
- 区块一经最终确定，应用就在所有节点的 `nodo/<identificador>/` 上可以访问。
- 新版本会替换页面和逻辑。**存储、标识符、名称和余额都保留。**
- 从终端打包文件夹时，名称以点开头的文件和文件夹以及 `node_modules` 会被忽略。

## 名称和域名

**名称**是一个简短的地址：`nodo/mi-app/`，而不是 `nodo/s1f…/`。

- 按照当前规则，长 3 到 32 个字符：小写字母、数字和连字符，以字母开头。有一些保留的名称（`root`、`www`、`api`、`admin`、`wallet`……）。
- 它按天租用（按照当前规则，一次最多 365 天），可以选择自动续期。如果开启了续期并且有余额，它会自动按相同的期限续期；如果没有余额，续期会被关闭，名称随之过期。
- 每天的价格取决于长度。今天：3 或 4 个字符的为 {{tokens:nameShort}}，5 至 7 个字符的为 {{tokens:nameMid}}，8 个或更多字符的为 {{tokens:nameLong}}。
- 过期的名称会空出来，别人可以租用它并把它指向另一个应用。你的应用仍然可以通过它的标识符访问。

```sh
webchain name rent my-app --days 30 --auto
webchain name point my-app s1f…
```

**自有域名**（`shop.example.com`）可以直接打开你的应用。共三步：

```sh
# 1. Rent it and point it at your app
webchain domain rent shop.example.com --days 30 --auto --target s1f… --from deploy

# 2. In your DNS provider
_webchain.shop.example.com   TXT     webchain=w3f9a…        (the wallet that rented it)
shop.example.com             CNAME   your-node.example

# 3. Check
webchain domain check shop.example.com
```

- DNS 的 TXT 记录证明这个域名是你的。请求验证时（目前需要 {{tokens:domainCheckFee}}），两个验证者会查询 DNS，并把它们看到的结果记入账本；两者一致，即告验证通过。按照当前规则需要两个，是为了让任何一个都无法独自作假（如果网络只有一个验证者，则一个即可）。
- CNAME 把访问者引向某个节点。**域名依赖于你把它指向的那个节点**；网络中的路径则在所有节点上都有效。
- 租金目前为每天 {{tokens:domainDay}}。
- 你的应用不需要改动：库会检测到自己处于自有域名下，并知道该在哪里打开钱包。

## 节点的 HTTP API

网页显示的一切都出自这里，采用 JSON 格式，无须身份验证。基础地址是 `https://<nodo>/_/api/`。金额始终以最小单位表示。错误是稳定的代码（`{ "error": "codigo", "detail": {…} }`），而不是句子。

### 读取（GET）

| 路径 | 返回 |
| --- | --- |
| `status` | 网络的状态：标识符（`chain`）、代币、高度、验证者、协议版本、供应量、**当前有效的设置（`params`）**、应用操作不计其大小的最高手续费（`maxFee`）、手续费（`fees`：`perKb`，操作每 KB 所付的金额，协议第 5 版之前为 0；`app` 和 `root`，应用操作和网络操作不含大小的最高手续费；`methods`，网络中每种有自己上限的操作的最高手续费）、最近一次暂停（`halt`；如果 `halt.until` 晚于当前时间，说明暂停正在进行）、节点的软件。 |
| `supply` | 现存多少、多少在质押中、创建了多少、销毁了多少。 |
| `account/<dirección>` | `{ address, balance, staked, nonce, next }`。`next` 是该钱包下一笔操作应带的编号。它不验证地址：对任何文本都以 200 和全零响应。 |
| `stake?address=<dirección>` | 各节点的质押、由谁质押，以及对该地址而言待领取的收益。 |
| `apps` | 已发布的应用及其详情。 |
| `resolve/<nombre o identificador>` | `{ service, store }`：一个名称指向哪个应用。 |
| `store/<almacén>?prefix=…&limit=…` | `{ items: [{ key, value }] }`。默认上限 200，最大 1,000。如果该存储所属的应用已被下架，则以 HTTP 451 响应，错误为 `hidden`。 |
| `store/<almacén>/<clave>` | `{ value }`；如果不存在，则为 `{ value: null }`；如果是被下架的条目，则为 `{ value: null, hidden: true }`。 |
| `tx/<huella>` | 一笔操作及其回执和它转移的代币。 |
| `block/<altura>` | 一个区块：谁提议的、它的操作和变动。 |
| `blocks?limit=…&before=…` | 区块列表，从最新到最旧。 |
| `activity`, `activity?address=…`, `activity?service=…` | 最近的操作：整个网络的、某个钱包的或某个应用的。最多 50 条，不分页。 |
| `ledger?account=…&limit=…&before=…` | 代币的变动，整个网络的或某个账户的。 |
| `domain/<dominio>` | 谁租用了某个域名，以及它是否已验证。 |
| `nodes` | 本节点所知道的节点。 |
| `hidden` | 被下架的内容：通过投票下架的，以及由本节点决定下架的。 |

```sh
curl https://your-node.example/_/api/status                         # the network right now
curl https://your-node.example/_/api/resolve/my-app                 # name → { service, store }
curl "https://your-node.example/_/api/store/d1f…?prefix=post:&limit=20"
curl https://your-node.example/_/api/store/d1f…/total               # one value
curl https://your-node.example/_/api/account/w3f9a…                 # balance, stake, next nonce
curl https://your-node.example/_/api/tx/9c1e…                       # an operation and its receipt
curl "https://your-node.example/_/api/activity?service=s1f…"        # the latest operations of an app
```

### 写入（POST）

写入的路径只有一个：`POST /_/api/tx`，请求体为 `{ "tx": { … } }`。它在区块最终确定后响应，带有该操作及其回执。如果过了 20 秒仍未确认，它会以 `{ hash, pending: true }` 响应，之后你可以查询 `tx/<huella>`。重新发送同一笔已签名的操作不会使它重复。

一笔操作的形式如下：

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

- `from` 是地址：一个 `w` 后面跟着十六进制的公钥（ed25519）。
- `nonce` 是 `account/<dirección>` 返回的 `next` 值。它防止一笔操作被重复执行。
- `value` 是可选的：附带的付款，以单位表示。
- `sig` 是对 `{ chain, service, method, args, from, nonce, value }` 的规范文本所作的 ed25519 签名，以十六进制表示，其中 `chain` 是 `status` 返回的网络标识符。“规范”指的是每个对象的键按字母顺序排列、不带空格的 JSON。

不必手动实现它。同一个库在 Node 里也能用：

```js
// From Node (a bot, a script, a server): the same library, signing with a key you hold.
import * as wc from 'webchain/src/client.js';

const node = wc.connect('https://your-node.example');
const wallet = await wc.walletFromSecret(process.env.WEBCHAIN_KEY);
const out = await node.call(wallet, 's1f…', 'post', { text: 'Hello from a script' });
console.log(out.receipt.ok, out.receipt.result);
```

（这段代码就是网页指南里的那段。它本身不属于自动化测试；项目的测试套件使用的是这些相同的函数。）

在 Node 里，务必把存储传给 `node.get` 和 `node.list`：不传的话，它们读取的是 `root` 存储，而不是你的应用的存储。

在终端里，`webchain call <identificador> <operación> '<json>'` 做的是同样的事。

### 发送时的错误

下面这些由节点返回，操作不会进入区块（不收取任何费用）：

| 代码 | 含义 |
| --- | --- |
| `bad_tx` | 操作的格式有误：例如，操作的名称不以小写字母开头。（不属于它的字段会被丢弃。） |
| `bad_json` | 请求体不是有效的 JSON。 |
| `blob_too_big`, `blob_mismatch` | zip 超过了最大大小，或者与签名的哈希和大小不符。 |
| `bad_signature` | 签名不对应。 |
| `bad_nonce` | 它到达的顺序不对。重新读取 `next` 并重试。 |
| `cannot_pay_fee` | 没有足够的自由余额应付这笔操作可能消耗的金额。`detail.need` 是需要拥有的全部金额：手续费的最坏情况、操作的大小、zip 的托管费（如果带有 zip）、附带的付款，以及你在该节点上其他等待中的操作所需的金额。 |
| `tx_too_big` | 操作连同它的数据和签名超过了上限：不含 zip 为 32,768 字节（协议第 5 版之前为 32,768 个字符）。 |
| `too_many_pending` | 该钱包等待中的操作太多（HTTP 429）。 |
| `too_slow` | 该应用此前的一笔操作在这个节点上耗时太长；随后的操作要等几分钟（HTTP 429）。（那笔慢的操作不会收到这个错误：它停留在 `pending`。） |
| `queue_full` | 节点的队列已满（HTTP 503）。 |
| `body_too_big` (HTTP 413), `bad_request`, `not_found` (404) | 请求太大、构造有误，或者请求了不存在的东西。 |
| `slow_down` | 来自你的连接的请求过于频繁（HTTP 429）。等几秒钟。 |

下面这些则出现在回执里，带有 `ok: false`（操作进入了区块，并付了手续费）：

| 代码 | 含义 |
| --- | --- |
| 你的 `fail(...)` 的文本或代码 | 你的逻辑拒绝了它。 |
| `out_of_gas` | 它用尽了计算量：因为它所做的事、它保存的东西，或者自协议第 5 版起，因为它试图返回的东西（结果或错误的详情也消耗计算量）。把工作分摊到更小的操作里，并少返回一些。 |
| `out_of_memory`，或文本 `out of memory` | 它用了太多内存（解释器增长到 64 MB 以上，或者单次分配超过 1 MB）。 |
| `unsupported keyword: export`（或其他语法错误） | 逻辑里有一个不是位于行首的 `export function` 的 `export`，或者有一个 `import`。所有操作都会失败。 |
| `no_method` | 你的逻辑没有这笔操作（或者它没有以 `export function` 的形式导出）。 |
| `no_service`, `no_logic` | 应用不存在，或者没有逻辑。 |
| `insufficient_funds` | 你的应用想付的钱超过了它拥有的（或者，在极少数情况下，用于附带付款的余额在同一个区块里先被花掉了）。 |
| `value_too_big`, `bad_key`, `bad_result`, `too_many_events` | 某个值、某个键、结果或通知超出了限制。 |
| `foreign_store` | 你的逻辑想写入一个不属于它的存储，或者想读取一个既不属于它、也不是 `root` 的存储。 |
| `reserved_event`, `bad_amount`, `bad_recipient` | 一条 `move` 类型的通知，或者一次金额或收款方无效的 `pay`。 |
| `async_logic` | 函数返回了一个 promise。 |
| `halted` | 网络处于紧急暂停中，暂时不接受操作。 |
| `erased` | 应用已通过投票被抹除。 |

**下一页：**[完整示例、常见错误与检查清单](23-ejemplo-y-buenas-practicas.md)

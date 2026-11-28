# 开发者指南：模型

**适合谁读：**会用 HTML 和 JavaScript 做网页，并想在网络中发布应用的人。

**建议先读：**[什么是 webchain](01-que-es.md)。如果你对各项费用的来由感兴趣，再读[网络如何运作](11-como-funciona.md)。

本指南共四页：

1. **模型**（本页）：在这里应用是什么，里面有什么，怎样测试它。
2. [逻辑](21-la-logica.md)：验证者执行的代码。
3. [网页、签名与 API](22-la-web-y-la-api.md)：页面、它如何请求签名、HTTP API、名称、域名和发布。
4. [完整示例、常见错误与检查清单](23-ejemplo-y-buenas-practicas.md)。

另有一份为 AI 代理准备的英文精简摘要：[`llms.txt`](../llms.txt)。

取自网页指南的示例用英文；仓库 `examples/` 文件夹里的示例（俱乐部、留言簿）用西班牙文，保持它们在那里的原样。在这几页中，“应用”和“服务”是一回事，“操作”和“方法”也是一回事。

## 开始之前的五个词

| 词 | 含义 |
| --- | --- |
| **存储** | 应用保存数据用的键值对列表。它是公开的。 |
| **标识符** | 应用的标识符以 `s` 开头；它的存储的标识符以 `d` 开头。 |
| **发布者** | 发布该应用的钱包。 |
| **回执** | 网络执行一笔操作后返回的东西：是否成功、结果，以及花了多少。 |
| **最小单位** | 金额始终用整数表示：1 个代币 = 1,000,000 个单位。 |

## 思维模型

如果你一直做的是背后有服务器的网站，有三个观念需要改变。

**没有属于你的服务器。**应用是一个保存在网络账本里的 zip 文件。里面有两样东西：

- **页面**：HTML、CSS、JavaScript、图片。节点把它们原样交给访问者的浏览器。它们不执行你页面里的任何东西。
- **逻辑**（可选）：一个 JavaScript 文件，里面是你的应用的规则。这个文件节点是会执行的，但是在一个封闭的盒子里：没有网络，没有文件，没有自己的时钟。它唯一能做的，是读写你的应用的数据存储，以及动用应用持有的代币。

**没有会话，也没有用户账户。**使用你的应用的人用自己的钱包表明身份，这个钱包在所有应用里都是同一个。你不保存密码，也不保存邮箱。网络向你保证的只有一件事：**每笔操作是哪个钱包签名的**，其余的一切都由此构建。

**读和写是截然不同的两件事。**

| | 读 | 写 |
| --- | --- | --- |
| 谁来做 | 你的页面，向节点查询 | 你的逻辑，由所有验证者执行 |
| 花费 | 无 | 一笔手续费，由签名者支付 |
| 耗时 | 一次网页请求的时间 | 直到区块最终确定 |
| 需要钱包吗 | 不需要 | 需要 |

你的页面不能写入存储。它只能以签名者的名义，请求执行你逻辑中的某个函数。由那个函数来决定。

正是这一点使数据可信：任何人都可以在自己的浏览器里修改你的页面，但没有人能修改验证者执行的逻辑，除了它的发布者，而且只能通过发布一个新版本，而新版本是摆在明处的。

**一切都是公开的。**存储任何人都能读。不要保存任何秘密的或个人的东西。

## zip 里有什么

```
my-app/
  index.html      ← 页面
  logic.js        ← 规则（可选）
  app.json        ← 标题、描述、图标和颜色（可选）
  app.js, style.css, logo.svg ...
```

- **`index.html`** 是交给打开应用的人的东西。它可以附带所需的任何文件。
- **`logic.js`** 包含可以从外部请求的函数。你也可以不用单个文件，而用一个包含多个 `.js` 的 `logic/` 文件夹：它们按文件名的字母顺序拼接。
- **`app.json`** 只用于展示应用。它接受 `title`（最多 40 个字符）、`description`（最多 160 个）、`icon`（zip 自身里的一个图片文件）和 `color`（`#rrggbb`）。全部都是可选的。

zip 里必须有 `index.html`、逻辑，或者两者都有。应用可以只有页面（一个静态网站），也可以只有逻辑（一个供其他网站或程序使用的服务）。

zip 的限制：最多 500 个文件；压缩后的最大大小是网络的一项设置（目前为 {{param:maxZipKb}} KB）；解压后不能超过压缩大小的二十倍（外加 1 MB），总计也不能超过 64 MB。

## 最小的应用

一个任何人都可以往上加的计数器。它有两个文件。这个示例就是网页自带的指南里的那个，它的逻辑在项目的测试套件中运行。

`my-app/index.html`：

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

`my-app/logic.js`：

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

有人按下按钮时发生的事：

1. 页面调用 `wc.request('add', { by: 1 })`。
2. 打开一个钱包窗口，它属于节点，不属于你的应用。对方看到被请求的内容并签名。
3. 操作传到网络。某个验证者把它放进一个区块；所有验证者都执行 `add({ by: 1 })`，并核对各自得到的结果相同。
4. 区块最终确定后，`wc.request` 返回**回执**：是否成功、你的函数返回了什么，以及谁签的名。
5. 页面重新读取总数。

## 在你的机器上测试

开发时不必花费真实网络的代币。你可以在自己的计算机上启动一个只有一个节点的完整网络，其中的代币全都是你的。

要求：Node.js 22.7 或更高版本。

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain init            # 在你的机器上新建一个网络；它会让你选一个密码
webchain start           # 打开 http://localhost:8080
```

之后，按以下顺序：

**1. 发布你的文件夹。**打开另一个终端，进入 `webchain` 文件夹，把带 `alias` 的那一行再输一遍（它只在输入它的那个终端里有效）。需要签名的命令会向你要你在 `init` 时选的密码。应用已经可以在 `http://localhost:8080/<identificador>/` 访问；给它起名称是可选的。你也可以不用终端发布：在 `http://localhost:8080` 的**应用**里，把文件夹拖进去。

```sh
webchain deploy ../my-app                # 打印应用的标识符（以 s 开头）
webchain name rent my-app --days 30
webchain name point my-app s1f…          # deploy 打印的那个标识符
```

如果你不用 `--from` 另行指定，这些命令会用那个本地网络的创始钱包签名。

**2. 在浏览器里准备一个有余额的钱包。**没有它，按下你应用的按钮时会打开签名窗口，却没有东西可用来签名。在终端里，`webchain wallet export founder` 会显示创始钱包的私钥。在 `http://localhost:8080`，点**我已经有了 → 一个私钥**，把它粘贴进去。（如果那个浏览器里已经有钱包：点上方你的钱包，打开**你的钱包**，然后用**用私钥添加**。）

**3. 打开应用**：`http://localhost:8080/my-app/`，然后按下按钮。

**4. 修改并重新发布。**每次改动，包括页面或样式的改动，都是一次新的发布：

```sh
webchain deploy ../my-app --update s1f…
```

然后刷新页面。应用已经保存的数据在各版本之间保留。

你不能直接从磁盘打开 `index.html` 来测试：页面导入了 `/_/client.js`，它只有在由节点提供时才存在。要想不必每次发布就能排版，就先用测试数据工作，把导入留到最后。

## 你的用户需要代币

这是做惯了普通网站的人问的第一个问题，而答案决定了设计：

- **读取是自由的。**访问你应用的人不需要钱包和代币就能看到全部内容。
- **写入由签名者付费。**手续费始终从签署这笔操作的钱包里扣。你的应用不能替用户支付。
- **没有钱包的人**按下需要签名的按钮时，会看到网络的窗口告诉他还没有钱包，并附有一个创建钱包的链接。
- **他们从哪里得到代币：**从某个发给他们的人那里。你自己可以发给他们，你的逻辑也可以用 `pay` 从应用的余额向某个钱包付款。代币不出售：免费给索要它来试用网络的人（[入门](05-primeros-pasos.md)）。

设计时要想到，你的大多数访问者只会读。

**在运行中的网络上，按今天的设置要消耗多少：**发布按 zip 的每 KB 收取 {{tokens:storagePerKb}}（上面的计数器不到 1 KB）；5 至 7 个字符的名称每天 {{tokens:nameMid}}；每按一次按钮大约 {{fee:300}}，并须有 {{maxfee:app}} 处于自由状态。要发布，还须另有 {{maxfee:transfer}} 处于自由状态。这些数字是不到 1 KB 的操作的数字；自协议第 5 版起，如果你的应用在一笔操作中发送很多数据，每多 1 KB 就多消耗 {{tokens:storagePerKb}}。

**如果你使用打包工具**（Vite 之类），把 `/_/client.js` 标记为外部依赖：它由节点提供，不应进入你的包。

## 继续之前应当知道的事

- **已发布应用的代码是公开的**，并连同其哈希留在账本上。任何人都可以核实网络执行的确切是什么代码。
- **只有发布应用的那个钱包才能发布新版本。**
- **不存在撤销发布的操作。**你可以发布一个内容为空的新版本，并不再把名称指向它，但之前的版本仍然留在账本上。
- **网络可以下架或抹除内容。**持有质押的人可以投票让某个应用或它的某条数据停止提供，情节严重时还可以让它被抹除。你的应用必须能够承受这一点；说明见[网页、签名与 API](22-la-web-y-la-api.md)。原因见[它为什么存在，又坚持什么](10-valores.md)。
- **网络的设置会变。**手续费、价格和若干限制都可以通过投票修改。不要把它们手写进你的代码：从节点读取（`wc.status()` 在 `params` 里返回当前有效的值）。
- **这是实验性软件。**不要在它上面构建任何你承受不起损失的东西。

**下一页：**[逻辑](21-la-logica.md)

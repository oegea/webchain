# 完整示例、常见错误与检查清单

**适合谁读：**已经读过应用如何运作，并想在动手写自己的应用之前，从头到尾看一个完整应用的人。

**建议先读：**[模型](20-desarrolladores.md)、[逻辑](21-la-logica.md)和[网页、签名与 API](22-la-web-y-la-api.md)。

## 一个完整的留言簿

它是仓库里的 `examples/guestbook` 应用，原样照搬。项目的测试套件会把它发布到一个由四个节点组成的真实网络上，给它起一个名称，并核实所有节点提供的内容相同。

它只做一件事：每个钱包可以留下一条签名，只能一次。

### `app.json`

```json
{
  "title": "Libro de visitas",
  "description": "Deja tu firma. Una por wallet, y queda para siempre.",
  "icon": "icon.svg",
  "color": "#4f46e5"
}
```

这是应用在目录和签名窗口中显示时所用的资料。`icon.svg` 是文件夹里的又一个文件。

关于描述要说明一点：“queda para siempre”（永远保留）是这个示例里的说法，但并不准确。持有质押的人可以下架或抹除一条数据。你写自己的描述时，不要承诺永久保存。

### `logic.js`

```js
// 留言簿的逻辑。每有一条签名，所有验证者都会执行它；
// 如果它抛出错误，就什么也不会写入。ctx.sender 是签名的钱包。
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

逐行说明：

- **前两项检查**验证传入内容的类型和大小。数据来自外部，可能是任何东西；页面也限制了长度，但页面谁都可以修改。真正的屏障是这里。
- **`db.get('by:' + ctx.sender)`** 用一次读取就回答了“这个钱包签过名了吗？”，因为钱包是键的一部分。不需要遍历任何东西。
- **`count`** 是计数器。由于逻辑无法列出键，它在一个单独的键里记数。
- **`'entry:' + String(n).padStart(8, '0')`** 用零给数字补位，使列表按顺序排列：`entry:00000001`、`entry:00000002`……
- **`String(name ?? 'anónimo').slice(0, 40)`** 允许不带名字，并把它截短。
- **`time: ctx.time`** 保存区块的时间。没有别的时钟。
- **`return { entry: n }`** 会在 `receipt.result` 里传到页面。

它总共写入三个很小的键：远低于计算上限。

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
      const receipt = await wc.request('sign', data); // 由逻辑（logic.js）决定是否接受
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

需要留意的地方：

- **一切都在一个文件里**：样式和脚本都写在里面。它们也可以放在同一个文件夹的单独文件里；页面不能做的，是加载网络之外的任何东西。
- **`import * as wc from '/_/client.js'`** 是唯一以 `/` 开头的路径：它是节点提供的库。
- **`load()`** 用 `wc.list('entry:')` 读取。这是免费的，没有钱包也能用。
- **数据是用 `textContent` 插入的**，绝不当作 HTML。唯一的 `innerHTML` 是作者写的一段固定文本。
- **`wc.request('sign', data)`** 是直接在表单提交时调用的，而提交是用户的一个动作：这样浏览器才允许打开窗口。
- **`if (!receipt.ok) throw new Error(receipt.error)`**：逻辑传给 `fail` 的文本会出现在 `receipt.error` 里。
- **`catch`** 也会接住对方关闭窗口或浏览器拦截窗口的情况。

**仓库里的这个示例不符合文末检查清单中的一项：它没有处理被下架的条目。**如果你复制这个示例，请把 `load()` 换成下面这个版本，它处理了这一点。这是为本指南写的一处修正：它不在仓库里，也不在仓库的测试里。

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

**原始示例没有做的另外两件事：**

- **它没有处理被下架的条目。**如果持有质押的人下架了一条签名，它到达时会带有 `value: null`，而 `value.msg` 会报错。正确的做法是先检查 `hidden`，如[网页、签名与 API](22-la-web-y-la-api.md)所述。
- **它只读取前 200 条**（`wc.list` 的默认上限）。签名更多时，就得请求更多，或者用前缀分页。

### 发布它

```sh
webchain deploy examples/guestbook
webchain name rent guestbook --days 30 --auto
webchain name point guestbook s1f…        # deploy 打印的那个标识符
```

然后它就可以在 `nodo/guestbook/` 打开。

## 常见错误

如果你用的是 `wc.request`，发送时的错误（`bad_tx`、`cannot_pay_fee`、`bad_nonce`……）由对方在钱包窗口里看到；你的页面只会收到回执、`cancelled`、`not_signed`、`popup_blocked` 或 `root_not_allowed`。如果你用的是 API、`node.call` 或终端，它们会以异常的形式到达你这里。

**钱包窗口打不开（`popup_blocked`）。**`wc.request` 不是直接从一次点击中调用的。这通常发生在之前等待了另一笔操作（对别的东西用了 `await`）的时候。先调用 `wc.request`，其余的之后再做。

**所有操作都因 `unsupported keyword: export` 而失败**（或因其他语法错误）。逻辑里有一个不是位于行首且不带缩进的 `export function nombre(…)` 的 `export`（`export const`、`export async function`、`export default`），或者有一个 `import`。发布时检测不出来：zip 会发布出去并收费，之后一切都失败。发布之后务必测试一笔操作。

**`no_method`。**逻辑里没有叫这个名称的 `export function`。

**请求操作时出现 `bad_tx`。**操作的名称不以小写字母开头，或者以 `_` 开头：节点在执行之前就拒绝了它。

**`async_logic`。**函数返回了一个 promise。逻辑是同步的。

**`out_of_gas`。**操作一次保存得太多，或者遍历或重写了一个很长的列表。最常见的情况是一个在单独一个键里不断增长的列表：每笔操作都要把它整个重写，花费一次比一次高。每个元素用一个键。操作返回得多时也会发生：自协议第 5 版起，结果每字节消耗 1 个计算单位。

**列表顺序是乱的。**键里的数字没有用零补位。

**某个路径加载不了。**它以 `/` 开头，指向的是节点而不是你的应用。用相对路径。

**外部的图片、字体或脚本加载不了。**页面只能与节点通信。把它放进文件夹。

**`localStorage` 出错。**它不可用：页面是隔离运行的。需要持久的东西保存到网络的存储里，其余的放在内存里。

**“我收了钱却没有交付”。**这在一笔操作内部不可能发生：收款和交付是同一笔操作，如果逻辑拒绝，付款就不会发生。可能发生的是你的逻辑接受了付款，却**忘了把它发出去**（用 `pay`）：这样它就留在应用的余额里。写一笔操作，让发布者能够把它取出来。

**对方按了“不签名”或关闭了窗口。**`wc.request` 会以 `not_signed` 或 `cancelled` 拒绝。这几乎总是意味着网络中没有发生任何事，通常的做法是不显示任何错误。有一个例外：如果对方签了名，而节点在 20 秒内没有确认，窗口会显示错误并保持打开；关闭它时你的页面会收到 `cancelled`，但操作已经发送出去，之后可能得到确认。收到 `cancelled` 之后，先重新读取数据，再认定什么事没有做成。

**余额“足够”却出现 `cannot_pay_fee`。**需要有应付手续费最坏情况（包含操作的大小）的余额，再加上附带的付款，尽管之后实际收取的更少。`detail.need` 会给出具体数额。

**`bad_nonce`。**同一个钱包的两笔操作撞在了一起。重试。

**我写入的数据没有出现。**看看 `receipt.ok`。失败的操作也会返回回执。

**我的新逻辑读不懂旧数据。**发布一个版本不会迁移任何东西。读取旧的形状，并在碰到它们时转换过来。

## 安全方面的良好做法

**在逻辑里：**

- **验证所有传入的东西**：类型、大小和范围，在每个函数里都要做。这是唯一谁也绕不过去的屏障。
- **权限要用 `ctx.sender` 来判断。**绝不要用页面发送的数据。
- 当一条数据属于某个人时，**把钱包放进键里**。这比事后检查更不容易出错。
- **存储里不放任何秘密。**它是公开的，每笔操作的数据也是公开的。
- **给一切会增长的东西设限。**每个钱包的元素数量上限，每段文本的大小上限。凡是一个人可以让它无限增长的东西，总会有人用它来让别人的操作耗尽计算量。绝不要对一个大小由别人决定的集合做循环。
- **如果你收费，要检查 `ctx.value`**，在逻辑里拿它与价格对照，并决定多付了怎么办。
- **在有利害关系的地方不要用 `Math.random()`。**签署操作的人可以在发送之前算出结果。
- **给可以重复的事加上限制。**手续费已经起到限制作用，但它今天很低。一笔最低的附带付款或每个钱包的等待时间会有帮助。
- **给发布者一个从自己的应用里去掉内容的办法。**这是不依赖网络投票的最好方式。

**在页面里：**

- **始终作为文本插入**（`textContent`），绝不当作 HTML。你读到的东西是陌生人写的。
- **要能承受带有 `hidden: true` 和 `value: null` 的条目。**
- **不要索要 24 个单词和密码。**你的页面完全用不着它们：签名在钱包窗口里进行。索要它们的应用是在试图窃取它们。
- **在请求签名之前检查显而易见的问题**，以免让人为一笔注定失败的操作支付手续费。

**发布时：**

- **使用专用的钱包**来发布，余额要少，并且不同于存放你代币的那个钱包。
- **保管好它的密钥。**拿到它的人可以用另一套逻辑发布你的应用的新版本，并动用应用持有的余额。
- **记住你的用户信任你。**代码是公开的，任何人都可以阅读，但你可以随时更改它。如果你的应用处理付款，请把这一点说明白。

## 发布前的检查清单

- 每个函数都检查了它收到的所有数据的类型和大小。
- 所有权限都在逻辑里用 `ctx.sender` 检查。
- 没有保存任何秘密的或个人的东西。
- 页面把数据作为文本插入，并能承受被下架的条目。
- 没有哪笔操作保存得很多，也没有哪个列表在单独一个键里增长。
- 如果应用收费，你已经测试过逻辑拒绝的情况，并看到付款没有发生。
- 没有手写的网络设置数字：它们从 `wc.status()` 读取。
- 带有一个包含标题、描述和图标的 `app.json`。
- 在把它发布到运行中的网络之前，你已经在本地网络里测试过它。

**下一页：**[安装并维护节点](24-operar-un-nodo.md)

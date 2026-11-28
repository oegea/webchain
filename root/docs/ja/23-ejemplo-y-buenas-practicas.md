# 完全な例、よくあるエラー、チェックリスト

**対象となる読者:** アプリのしくみをすでに読み、自分のものを書く前に、最初から最後まで通して 1 つ見ておきたい方。

**先に読んでおくとよいもの:** [モデル](20-desarrolladores.md)、[ロジック](21-la-logica.md)、[ウェブ、署名、API](22-la-web-y-la-api.md)。

## ゲストブック、まるごと

リポジトリの `examples/guestbook` のアプリを、そのまま載せています。プロジェクトのテスト一式は、これを 4 つのノードからなる実際のネットワークに公開し、名前を付け、すべてのノードが同じように配信することを確かめています。

することは 1 つだけです。各ウォレットが、一度だけ、署名を 1 つ残せます。

### `app.json`

```json
{
  "title": "Libro de visitas",
  "description": "Deja tu firma. Una por wallet, y queda para siempre.",
  "icon": "icon.svg",
  "color": "#4f46e5"
}
```

アプリが一覧と署名ウィンドウに表示されるときの紹介情報です。`icon.svg` は、フォルダーの中のファイルの 1 つです。

説明文についてひとこと。「queda para siempre」(いつまでも残ります)は、この例が言っていることですが、正確ではありません。ステークを持つ人たちは、データを配信停止にしたり消去したりできます。自分の説明文を書くときは、永続性を約束しないでください。

### `logic.js`

```js
// ゲストブックのロジック。署名のたびに、すべてのバリデーターが実行します。
// エラーを投げると、何も書き込まれません。ctx.sender は署名するウォレットです。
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

1 行ずつ見ていきます。

- **最初の 2 つのチェック**は、届いたものの型とサイズを検証します。データは外から来るので、どんなものでもありえます。ページも長さを制限していますが、ページは誰でも書き換えられます。本当の防壁は、こちらです。
- **`db.get('by:' + ctx.sender)`** は、「このウォレットはもう署名したか」に、1 回の読み取りで答えます。ウォレットがキーの一部だからです。何もたどる必要はありません。
- **`count`** はカウンターです。ロジックはキーを一覧できないので、別のキーで数を管理します。
- **`'entry:' + String(n).padStart(8, '0')`** は、一覧が順番どおりに並ぶように、数字をゼロで埋めます: `entry:00000001`、`entry:00000002`…
- **`String(name ?? 'anónimo').slice(0, 40)`** は、名前が届かない場合を受け入れ、長さを切り詰めます。
- **`time: ctx.time`** は、ブロックの時刻を保存します。ほかに時計はありません。
- **`return { entry: n }`** は、`receipt.result` に入ってページに届きます。

全部で、小さなキーを 3 つ書き込みます。計算量の上限をはるかに下回ります。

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
      const receipt = await wc.request('sign', data); // 受け入れるかどうかは、ロジック(logic.js)が決めます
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

見るべきところ:

- **すべてが 1 つのファイルに入っています**: スタイルもスクリプトも中にあります。同じフォルダーの別のファイルに分けることもできます。ページにできないのは、ネットワークの外から何かを読み込むことです。
- **`import * as wc from '/_/client.js'`** は、`/` で始まる唯一のパスです。ノードが配信するライブラリです。
- **`load()`** は、`wc.list('entry:')` で読みます。無料で、ウォレットなしで動きます。
- **データは `textContent` で挿入します**。決して HTML としては挿入しません。唯一の `innerHTML` は、作者が書いた固定の文です。
- **`wc.request('sign', data)`** は、フォームの送信から直接呼び出されます。これはユーザーの操作なので、ブラウザーはウィンドウを開かせてくれます。
- **`if (!receipt.ok) throw new Error(receipt.error)`**: ロジックが `fail` に渡した文面が、`receipt.error` に入って届きます。
- **`catch`** は、その人がウィンドウを閉じた場合や、ブラウザーがブロックした場合も受け止めます。

**リポジトリの例は、最後のチェックリストの 1 項目を満たしていません。配信停止になったエントリーを扱っていないのです。** この例をコピーするなら、`load()` を、それを扱う次のバージョンに置き換えてください。このガイドのために書いた修正です。リポジトリにも、そのテストにもありません。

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

**元の例がしていないことが、ほかに 2 つあります。**

- **配信停止になったエントリーを扱いません。** ステークを持つ人たちが署名を配信停止にすると、それは `value: null` で届き、`value.msg` はエラーになります。正しいのは、[ウェブ、署名、API](22-la-web-y-la-api.md)で説明しているとおり、先に `hidden` を確かめることです。
- **最初の 200 件のエントリーしか読みません**(`wc.list` の既定の件数です)。署名がそれより多い場合は、もっと多く求めるか、プレフィックスでページ分けする必要があります。

### 公開する

```sh
webchain deploy examples/guestbook
webchain name rent guestbook --days 30 --auto
webchain name point guestbook s1f…        # deploy が表示した識別子
```

これで、`nodo/guestbook/` で開けます。

## よくあるエラー

送信時のエラー(`bad_tx`、`cannot_pay_fee`、`bad_nonce`…)は、`wc.request` を使っていれば、その人がウォレットのウィンドウで見ることになります。あなたのページが受け取るのは、レシート、`cancelled`、`not_signed`、`popup_blocked`、`root_not_allowed` だけです。API、`node.call`、ターミナルを使う場合は、例外として届きます。

**ウォレットのウィンドウが開かない(`popup_blocked`)。** `wc.request` が、クリックから直接呼び出されていません。よくあるのは、その前に別の操作を待っている場合です(ほかの何かの `await`)。先に `wc.request` を呼び出し、残りはあとで行ってください。

**すべての操作が `unsupported keyword: export` で失敗する**(またはほかの構文エラー)。ロジックの中に、行の先頭にインデントなしで書かれた `export function nombre(…)` ではない `export`(`export const`、`export async function`、`export default`)か、`import` があります。公開の時点では検出されません。zip は公開され、料金がかかり、そのあとですべてが失敗します。公開したあとは、必ず操作を 1 つ試してください。

**`no_method`。** ロジックに、その名前の `export function` がありません。

**操作を求めると `bad_tx` になる。** 操作の名前が小文字で始まっていないか、`_` で始まっています。ノードは、実行する前に拒否します。

**`async_logic`。** 関数がプロミスを返しました。ロジックは同期的です。

**`out_of_gas`。** 操作が一度に保存しすぎているか、長いリストをたどったり書き直したりしています。いちばんよくあるのは、1 つのキーの中で大きくなっていくリストです。操作のたびに全体を書き直すので、コストが毎回大きくなります。要素ごとに 1 つのキーを使ってください。操作がたくさん返す場合にも起こります。プロトコルのバージョン 5 からは、結果は 1 バイトにつき計算量 1 単位を消費します。

**一覧の順序がばらばらになる。** キーの数字が、ゼロで埋められていません。

**パスが読み込まれない。** `/` で始まっていて、あなたのアプリではなくノードを指しています。相対パスを使ってください。

**外部の画像、フォント、スクリプトが読み込まれない。** ページがやりとりできるのは、ノードだけです。フォルダーに入れてください。

**`localStorage` が失敗する。** 使えません。ページは隔離されて動きます。残しておくべきものはネットワークのデータストアに、それ以外はメモリに保存してください。

**「受け取ったのに、渡していない」。** 1 つの操作の中では起こりえません。受け取りと引き渡しは同じ操作であり、ロジックが拒否すれば、支払いは行われません。起こりうるのは、あなたのロジックが支払いを受け入れて、`pay` で**送るのを忘れる**ことです。その場合、支払いはアプリの残高に残ります。所有者が引き出せるように、操作を 1 つ書いてください。

**その人が「署名しない」を押す、またはウィンドウを閉じる。** `wc.request` は、`not_signed` または `cancelled` で拒否します。ほとんどの場合、ネットワークでは何も起きていないことを意味し、ふつうは、エラーを何も表示しません。例外が 1 つあります。その人が署名したのに、ノードが 20 秒以内に確定しなかった場合、ウィンドウはエラーを表示して開いたままになります。それを閉じると、あなたのページは `cancelled` を受け取りますが、操作はすでに送られていて、あとで確定することがあります。`cancelled` のあとは、何かを行われなかったものと決めつける前に、データを読み直してください。

**残高が「足りている」のに `cannot_pay_fee` になる。** あとで徴収される額が少なくても、手数料の最悪の場合(操作のサイズを含みます)に、添えた支払いを加えた額をまかなう残高が必要です。`detail.need` がその額を示します。

**`bad_nonce`。** 同じウォレットの 2 つの操作がかち合いました。再試行してください。

**書き込んだデータが表示されない。** `receipt.ok` を見てください。失敗した操作も、レシートを返します。

**新しいロジックが、古いデータを理解しない。** バージョンを公開しても、何も移行されません。古い形を読み、触れたときに変換してください。

## セキュリティのよい習慣

**ロジックで:**

- **入ってくるものはすべて検証する**: 型、サイズ、範囲を、関数ごとに。誰にも飛び越えられない、唯一の防壁です。
- **権限は `ctx.sender` で。** ページが送ってくるデータでは、決して判断しません。
- データが 1 人の人のものであるときは、**ウォレットをキーに入れる**。あとから確かめるよりも、間違えにくくなります。
- **データストアに秘密のものを置かない。** 公開されていて、各操作のデータも公開されています。
- **大きくなるものには、すべて上限を付ける。** ウォレットあたりの要素数の上限、文章 1 つあたりの最大サイズ。1 人の人が際限なく大きくできるものは、誰かが、ほかの人たちの操作の計算量を尽きさせるために使います。他人がサイズを決める集まりに対して、決してループを回さないでください。
- **料金を受け取るなら、`ctx.value` を確かめる**。ロジックの中で価格と比べ、多く届いた場合にどうするかを決めておきます。
- **何かが賭かっているところで `Math.random()` を使わない。** 操作に署名する人は、送る前に結果を計算できます。
- **繰り返せることには歯止めをかける。** 手数料がすでに歯止めになっていますが、いまは小さな額です。最低限の支払いを添えさせることや、ウォレットごとの待ち時間が役に立ちます。
- **所有者に、自分のアプリからコンテンツを取り除く手段を持たせる。** ネットワークの投票に頼らずに済む、いちばんよい方法です。

**ページで:**

- **常にテキストとして挿入する**(`textContent`)。決して HTML としては挿入しません。読んだものは、見知らぬ人たちが書いたものです。
- **`hidden: true` と `value: null` のエントリーに耐えられるようにする。**
- **24 個の単語もパスワードも求めない。** あなたのページは、それらを何にも必要としません。署名は、ウォレットのウィンドウで行われます。それらを求めるアプリは、盗もうとしています。
- **署名を求める前に、明らかなことを確かめる**。失敗するとわかっている操作に、手数料を支払わせないためです。

**公開するとき:**

- 公開には、**専用のウォレットを使う**。残高は少なくし、トークンを保管しているものとは別にします。
- **その鍵をしっかり保管する。** それを持つ人は、別のロジックを入れた、あなたのアプリの新しいバージョンを公開でき、アプリが持っている残高を動かせます。
- **ユーザーがあなたを信頼していることを忘れない。** コードは公開されていて誰でも読めますが、あなたは好きなときに変えられます。アプリが支払いを扱うなら、そのことを伝えてください。

## 公開する前のチェックリスト

- 各関数が、受け取るすべてのデータの型とサイズを確かめている。
- すべての権限を、ロジックの中で `ctx.sender` を使って確かめている。
- 秘密のものも個人的なものも、何も保存していない。
- ページは、データをテキストとして挿入し、配信停止になったエントリーに耐えられる。
- どの操作も多くを保存せず、どのリストも 1 つのキーの中で大きくならない。
- アプリが料金を受け取る場合、ロジックが拒否する場合を試し、支払いが行われないことを確かめた。
- ネットワークの設定の数字を、手で書き込んでいない。`wc.status()` から読んでいる。
- タイトル、説明、アイコンを入れた `app.json` がある。
- 動いているネットワークに公開する前に、ローカルのネットワークで試した。

**次へ:** [ノードのインストールと維持](24-operar-un-nodo.md)

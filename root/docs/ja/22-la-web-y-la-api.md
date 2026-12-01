# ウェブ、署名、API

**対象となる読者:** アプリのページを書く方、公開する方、またはプログラムからノードとやりとりする方。

**先に読んでおくとよいもの:** [モデル](20-desarrolladores.md)と[ロジック](21-la-logica.md)。

## ページが動く環境

ページは、結果が静的なファイルになるかぎり、手書きでも、好きなフレームワークでも、ほかのページと同じように書けます。変わるのは環境です。アプリが、訪れる人やほかのアプリに害を与えられないように、ネットワークは環境を意図的に制限しています。

- **パスの下で配信されます**(`nodo/tu-app/`)。ルートではありません。ファイルへのリンクは相対パスにしてください(`./style.css`)。`/` で始まるパスは、あなたのアプリではなく、ノードを指します。
- **ブラウザーは、ページを隔離して実行します**。別のオリジンから来たかのように扱います。そのため、**`localStorage` も cookie もありません**。これが、アプリがほかのアプリのウォレットやデータを読むのを防いでいます。次の訪問まで覚えておくべきことは、ネットワークのデータストアに保存します。
- **リクエストを送れるのは、ページを配信しているノードだけです。** ほかのサーバーからスクリプト、フォント、画像を読み込むことも、そこにリクエストを送ることもできません。使うものはすべてフォルダーに入れてください。存在しない自分のファイルへの `fetch` は、404 にはなりません。`TypeError` で拒否されます。隔離が**防がない**こと: ほかのウェブにリンクする、ほかのウェブを開く、そこにフォームを送信する(そしてそれによってデータを渡す)こと。したがって、アプリがデータを外に持ち出せないという保証ではありません。
- ほかのページの**フレームに埋め込むことはできません**。
- 拡張子のないパスで、ファイルとして存在しないものは、`index.html` を返します。そのため、独自のルーティングを持つシングルページアプリも動きます。 Safari に注意: ページは隔離されて動くため、`history.pushState` や `replaceState` で**パス**を変えることはできません（`SecurityError` が投げられます）。`#フラグメント` や `?…` パラメータだけの変更は動きます。`#` を使ったルートにするか、エラーを捕まえて `location.assign(パス)` で実際に移動してください。

## クライアントライブラリ

各ノードは、`/_/client.js` で小さなライブラリを配信しています。フォルダーに含める必要はありません。

```js
import * as wc from '/_/client.js';
```

| 呼び出し | 何をするか |
| --- | --- |
| `wc.get(key, store?)` | あなたのアプリのデータストアからキーを 1 つ読みます。値を返し、存在しなければ `null` を返します。 |
| `wc.list(prefix, store?, limit?)` | キーがそのプレフィックスで始まるエントリーを、アルファベット順に `[{ key, value }]` で返します。既定では 200 件、最大 1,000 件。 |
| `wc.request(method, args, { value })` | 訪れた人のウォレットに、あなたのロジックの操作への署名を求めます。任意で支払いを添えられます。レシートを返します。 |
| `wc.requestAll(ops)` | 複数の操作をまとめて署名するよう求めます。ウィンドウは 1 つ、パスワードも 1 回で、すべての操作と合計の消費量が表示されます（最大 512 件）。`ops` は `{ method, args, value }` のリストで、その順に送信されます。`{ from, receipts, error }` を返します。確認済みの操作のレシート（それぞれの位置）と、途中で止まった場合はその理由です。 |
| `wc.account()` | どのウォレットを使っているかを示すよう、その人に求めます。`{ address }` を返します。何にも署名せず、コストもかかりません。 |
| `wc.tokens(2.5)` | トークンを最小単位に変換します: `2500000`。 |
| `wc.UNIT` | `1000000`: 1 トークンあたりの単位数。 |
| `wc.balance(account?)` | ウォレットまたはアプリの残高を、単位で返します。引数がなければ、あなたのアプリの残高です。 |
| `wc.info()` | `{ service, store, name }`: あなたのアプリの識別子、そのデータストアの識別子、アプリを開くのに使われた名前。 |
| `wc.status()` | ネットワークの状態: 高さ、トークン、有効な設定(`params`)、アプリの操作の、サイズを除いた最大手数料(`maxFee`)、ノードが適用する最大手数料と 1 KB あたりの単価(`fees`)。 |

別のデータストアを読むには、2 番目の引数として渡します。ネットワークそのもののデータストアは `'root'` という名前です: `wc.get('params', 'root')`。

### 読む

```js
import * as wc from '/_/client.js';

const total = await wc.get('total');          // one value (undefined → null if it does not exist)
const posts = await wc.list('post:');         // [{ key, value }, ...] every key starting with "post:", in key order
const some  = await wc.list('post:', undefined, 20);   // at most 20 (default 200, maximum 1000)
```

読み取りは、バリデーターを通りません。ページが、自分を配信しているノードに問い合わせ、ノードが手元にあるもので答えます。即座に返り、トークンを消費せず、ウォレットも必要ありません。

`wc.get` は、キーが存在しない場合も、データが配信停止になっている場合も、`null` を返します。配信停止になったアプリのデータストアを読むと、`code: 'hidden'` のエラーが投げられます。

**読んだものは、見知らぬ人たちが書いたものです。決して `innerHTML` に入れないでください。** `textContent` を使ってください。

**ネットワークは、データが変わっても知らせてくれません。** 開いたままの接続も、購読もありません。表示を最新に保つ簡単な方法は、数秒ごとにネットワークの高さを問い合わせ、進んだときにだけ読み直すことです。

```js
let seen = 0;
setInterval(async () => {
  const { height } = await wc.status();
  if (height !== seen) { seen = height; render(); }
}, 4000);
```

## アプリはどうやって署名を求めるか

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

内部で起こることは、次のとおりです。

1. `wc.request` が**ウォレットのウィンドウ**を開きます。このウィンドウはノードのもので、あなたのアプリのものではありません。あなたのページは、その中にあるものを見ることも、触れることもできません。
2. ウィンドウは、操作が**どのアプリに向かうか**(偽ることのできない識別子とともに表示します。どのページがウィンドウを開いたかは、知りようがありません)、どの操作か、どんなデータか、添えられた支払いがあればその額、そしてその操作のおおよその手数料と最大の手数料(サイズの分を含みます)を表示します。
3. その人は、どのウォレットで署名するかを選び、パスワードを入力します。このウィンドウでは、パスワードは毎回求められます(Ledger のウォレットの場合は、機器で承認します)。あなたのページが鍵を見ることは決してありません。
4. 操作が送られます。ブロックが最終的なものになると、ウィンドウが閉じ、`wc.request` がレシートを返します。

気をつけることが 4 つあります。

- **クリックから呼び出さなければなりません。** ブラウザーは、ひとりでに開くウィンドウをブロックします。`wc.request` を呼ぶ前にほかの何かを待つと、`popup_blocked` で失敗することがあります。
- **アプリが求められるのは、アプリの操作だけです**。ネットワークそのものの操作は求められません。誰かにトークンを送らせること、ステークさせること、投票させることはできません。ウィンドウが `root_not_allowed` で拒否します。料金を受け取りたいなら、あなた自身のアプリへの支払いを添えるよう求めてください。
- `wc.request(method, args, { service: 's…' })` で、**ほかのアプリの操作を求めることができます**。ウィンドウは、そのほかのアプリを宛先として表示します。
- **そのウィンドウでのあなたのアプリの名前**は、`app.json` から取られ(タイトルがなければ、そのアプリを指している名前から取られ)、識別子の横に、かぎかっこ付きで表示されます。

### レシート

`wc.request` は、操作のレシートに `from`(署名したウォレット)を加えたものを返します。

| フィールド | 意味 |
| --- | --- |
| `ok` | ロジックが操作を受け入れた場合に `true` |
| `result` | あなたの関数が返したもの(`ok` の場合のみ) |
| `events` | 発行された通知と、トークンの動き(`ok` の場合のみ) |
| `error`, `detail` | 拒否の理由(`ok` でない場合のみ) |
| `gas`, `fee`, `burned`, `tip` | 使った計算量、徴収された手数料、バーンされた分、提案者に渡った分 |
| `op` | プロトコルのバージョン 7 以降：その操作が誰のものか（`from`、`service`、`method`、`nonce`、あれば `value`）。ブロックとともに署名され、操作が消去されても保持されます |
| `from` | 署名したアドレス |

### 支払いを添える場合

```js
const receipt = await wc.request('join', { name: field.value }, { value: wc.tokens(2) });
if (!receipt.ok) return alert(receipt.error);           // rejected → nothing was charged
```

「Nothing was charged」は、支払いのことを指しています。ロジックが拒否すれば、支払いは行われません。操作の手数料は徴収されます。

`value` は、単位で表した正の整数でなければなりません。呼び出す前に確かめてください。`NaN` の場合、ライブラリはそれを捨て、リクエストは**支払いなしで**送られます。小数の場合、ウォレットのウィンドウはリクエストを無視します。`wc.tokens(…)` を使ってください。

### 訪問者が誰かを知る

```js
const { address } = await wc.account();                  // the user picks a wallet; nothing is signed
const member = await wc.get('member:' + address);         // what does your app know about that wallet?
```

表示を個人向けにするのに役立ちます。何も証明しません。誰でも、自分は別のウォレットだと言えます。

### 1,000 件を超えるエントリー

`wc.list` は、1 回の呼び出しで最大 1,000 件のエントリーを返し、「次のページ」はありません。それ以上をたどるには、より長いプレフィックスで、区切って求めます。`post:00001234` のようなキーなら、プレフィックス `post:00001` で、1000 番から 1999 番のエントリーが得られます。数字をゼロで埋める、もう 1 つの理由です。

## 配信停止になったコンテンツ、消去されたコンテンツ

ステークを持つ人たちは、何かの配信をやめること、重大な場合には消去することを、投票で決められます。ノードの運営者は、さらに、自分のノードでコンテンツをブロックできます。あなたのアプリは、それを見込んでおかなければなりません。

- **配信停止になったエントリーは、一覧には引き続き現れます**。キーと、`hidden: true` と、`null` になった値とともにです。すべての値が存在すると決めてかかったコードは、失敗します。

  ```js
  const posts = await wc.list('post:');
  list.replaceChildren(...posts.reverse().map(({ key, value, hidden }) => {
    const li = document.createElement('li');
    if (hidden) li.textContent = '(withdrawn by the validators)';
    else li.textContent = value.text;                               // textContent: no HTML is ever executed
    return li;
  }));
  ```

- **配信停止が影響するのは、ノードが配信するものであって、あなたのロジックに見えるものではありません。** ロジックにとっては、データは存在し続けます。集計や、「もう投票済みです」のようなルールは、同じように振る舞います。消去は、データを実際に取り除きます。
- **アプリ全体が配信停止になると**、ノードは、そのページとデータストアの配信をやめます(HTTP のコード 451 で応答します)。
- **消去されたアプリは、もう一度公開することはできず**、その操作は `erased` で失敗します。アプリが持っていたトークンは、公開した人に戻ります。

いちばんの予防策は、アプリを管理する人が、あるべきでないものを削除できるようにしておくこと、そしてその人に知らせる方法を見えるところに用意しておくことです。

## 公開と更新

**ウェブから。** ウォレットを開いた状態で、**アプリ**にフォルダー(または `.zip`)をドラッグします。ブラウザーがそれをパッケージにし、署名を求める前に、どんなファイルが入っているか、ロジックを含むかどうか、どれだけ消費するかを表示します。新しいバージョンの場合は、アプリの詳細ページにフォルダーをドロップします。

**ターミナルから。**

```sh
# Any machine with Node 22.7 or later
npm install -g github:oegea/webchain

webchain wallet new deploy                 # a wallet just for publishing; prints its address
#   send it a few tokens from your own wallet, then:
webchain deploy ./my-app --from deploy --node https://your-node.example
#   → prints the app id (s1f…). Keep it.
webchain deploy ./my-app --from deploy --node https://your-node.example --update s1f…   # a new version
```

自動化する場合(たとえば継続的インテグレーションのシステムで)、鍵は、ファイルに置く代わりに、環境変数 `WEBCHAIN_KEY` で渡せます。それには、残高の少ない専用のウォレットを使ってください。外部のサービスに置いた秘密の安全性は、そのサービスしだいです。

知っておくべきこと:

- **公開は操作です**(`deploy`)。あなたのウォレットが署名し、そのウォレットが所有者になります。新しいバージョンを公開できるのは、そのウォレットだけです。
- **コストは、圧縮後のサイズによります**。現在は 1 KB あたり {{tokens:storagePerKb}} で、最大 {{param:maxZipKb}} KB です。新しいバージョンは、そのたびに全額を支払います。
- アプリの**識別子**は `s` で始まり、それを作った操作から決まります。そのメインのデータストアは `d` で始まります。
- ブロックが最終的なものになるとすぐに、アプリは、すべてのノードの `nodo/<identificador>/` で応答します。
- 新しいバージョンは、ページとロジックを入れ替えます。**データストア、識別子、名前、残高は保たれます。**
- ターミナルからフォルダーをパッケージにするときは、名前がピリオドで始まるファイルとフォルダー、そして `node_modules` は除かれます。

## 名前とドメイン

**名前**は、短いアドレスです。`nodo/s1f…/` の代わりに `nodo/mi-app/` になります。

- 現在のルールでは、3 文字から 32 文字。小文字の英字、数字、ハイフンで、英字で始まります。予約された名前があります(`root`、`www`、`api`、`admin`、`wallet`…)。
- 日単位でレンタルします(現在のルールでは、一度に最長 365 日)。任意で自動更新を付けられます。更新が有効で残高があれば、同じ期間で自動的に更新されます。残高がなければ、更新は無効になり、名前は期限切れになります。
- 1 日あたりの価格は、長さによります。現在は、3 文字または 4 文字のものが {{tokens:nameShort}}、5 文字から 7 文字のものが {{tokens:nameMid}}、8 文字以上のものが {{tokens:nameLong}} です。
- 期限切れになった名前は空きになり、ほかの人がレンタルして、別のアプリに向けることができます。あなたのアプリは、識別子で引き続きアクセスできます。

```sh
webchain name rent my-app --days 30 --auto
webchain name point my-app s1f…
```

**独自ドメイン**(`shop.example.com`)で、あなたのアプリを直接開くことができます。手順は 3 つです。

```sh
# 1. Rent it and point it at your app
webchain domain rent shop.example.com --days 30 --auto --target s1f… --from deploy

# 2. In your DNS provider
_webchain.shop.example.com   TXT     webchain=w3f9a…        (the wallet that rented it)
shop.example.com             CNAME   your-node.example

# 3. Check
webchain domain check shop.example.com
```

- DNS の TXT レコードは、そのドメインがあなたのものであることを証明します。確認を求めると(現在は {{tokens:domainCheckFee}} かかります)、2 つのバリデーターが DNS を調べ、見たものを台帳に記載します。2 つが一致すれば、確認済みになります。現在のルールでは、どれか 1 つだけでは偽れないように、2 つが必要です(ネットワークにバリデーターが 1 つしかない場合は、1 つ)。
- CNAME は、訪問者をノードへ導きます。**ドメインは、向けた先のノードに依存します**。ネットワーク内のパスは、すべてのノードで動きます。
- レンタルには、現在、1 日あたり {{tokens:domainDay}} かかります。
- あなたのアプリに変更は必要ありません。ライブラリが、独自ドメインにいることを検出し、どこでウォレットを開けばよいかを判断します。

## ノードの HTTP API

ウェブが表示するものはすべて、ここから、JSON で、認証なしに得られます。ベースは `https://<nodo>/_/api/` です。金額は常に最小単位で表します。エラーは、文ではなく、安定したコードです(`{ "error": "codigo", "detail": {…} }`)。

### 読み取り(GET)

| パス | 返すもの |
| --- | --- |
| `status` | ネットワークの状態: 識別子(`chain`)、トークン、高さ、バリデーター、プロトコルのバージョン、供給量、**有効な設定(`params`)**、アプリの操作の、サイズを除いた最大手数料(`maxFee`)、手数料(`fees`: `perKb` は操作の 1 KB ごとに支払う額で、プロトコルのバージョン 5 より前は 0。`app` と `root` は、アプリの操作とネットワークの操作の、サイズを除いた最大手数料。`methods` は、独自の上限を持つネットワークの各操作の最大手数料)、最後の停止(`halt`。`halt.until` が現在時刻よりあとなら、進行中です)、ノードのソフトウェア。 |
| `supply` | いくら存在するか、いくらステークされているか、いくら作られ、いくらバーンされたか。 |
| `account/<dirección>` | `{ address, balance, staked, nonce, next }`。`next` は、そのウォレットの次の操作に付けるべき番号です。アドレスは検証しません。どんな文字列でも、ゼロの値とともに 200 で応答します。 |
| `stake?address=<dirección>` | ノードごとのステーク、誰がステークしたか、そしてそのアドレスについて、未受取の報酬。 |
| `apps` | 公開されているアプリと、その詳細。 |
| `resolve/<nombre o identificador>` | `{ service, store }`: 名前がどのアプリにつながるか。 |
| `store/<almacén>?prefix=…&limit=…` | `{ items: [{ key, value }] }`。既定の件数は 200、最大 1,000。そのデータストアのアプリが配信停止になっている場合は、エラー `hidden` とともに HTTP 451 で応答します。 |
| `store/<almacén>/<clave>` | `{ value }`。存在しなければ `{ value: null }`。配信停止になったエントリーなら `{ value: null, hidden: true }`。 |
| `tx/<huella>` | 1 つの操作と、そのレシート、動かしたトークン。 |
| `block/<altura>` | 1 つのブロック: 誰が提案したか、その操作と動き。 |
| `blocks?limit=…&before=…` | ブロックの一覧。新しいものから古いものへ。 |
| `activity`, `activity?address=…`, `activity?service=…` | 最近の操作: ネットワーク全体、1 つのウォレット、または 1 つのアプリのもの。最大 50 件で、ページ分けはありません。 |
| `ledger?account=…&limit=…&before=…` | トークンの動き。ネットワーク全体、または 1 つのアカウントのもの。 |
| `domain/<dominio>` | 誰がドメインをレンタルしたか、確認済みかどうか。 |
| `nodes` | このノードが知っているノード。 |
| `hidden` | 配信停止になったもの: 投票によるものと、このノードの決定によるもの。 |

```sh
curl https://your-node.example/_/api/status                         # the network right now
curl https://your-node.example/_/api/resolve/my-app                 # name → { service, store }
curl "https://your-node.example/_/api/store/d1f…?prefix=post:&limit=20"
curl https://your-node.example/_/api/store/d1f…/total               # one value
curl https://your-node.example/_/api/account/w3f9a…                 # balance, stake, next nonce
curl https://your-node.example/_/api/tx/9c1e…                       # an operation and its receipt
curl "https://your-node.example/_/api/activity?service=s1f…"        # the latest operations of an app
```

### 書き込み(POST)

書き込みのパスは 1 つだけです。`POST /_/api/tx` に、本文 `{ "tx": { … } }` を送ります。ブロックが最終的なものになると、操作とそのレシートを返します。確定しないまま 20 秒が過ぎると `{ hash, pending: true }` を返し、あとで `tx/<huella>` を調べることができます。署名済みの同じ操作を送り直しても、重複はしません。

操作は、次の形をしています。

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

- `from` はアドレスです。`w` のあとに、公開鍵(ed25519)を 16 進数で続けたものです。
- `nonce` は、`account/<dirección>` が返す `next` の値です。操作が繰り返されるのを防ぎます。
- `value` は任意です。添える支払いを、単位で表します。
- `sig` は、`{ chain, service, method, args, from, nonce, value }` の正規形の文字列に対する ed25519 署名を、16 進数で表したものです。`chain` は、`status` が返すネットワークの識別子です。「正規形」とは、各オブジェクトのキーをアルファベット順に並べ、空白を入れない JSON のことです。

これを手で実装する必要はありません。同じライブラリが Node でも動きます。

```js
// From Node (a bot, a script, a server): the same library, signing with a key you hold.
import * as wc from 'webchain/src/client.js';

const node = wc.connect('https://your-node.example');
const wallet = await wc.walletFromSecret(process.env.WEBCHAIN_KEY);
const out = await node.call(wallet, 's1f…', 'post', { text: 'Hello from a script' });
console.log(out.receipt.ok, out.receipt.result);
```

(この断片は、ウェブのガイドのものです。このままの形では自動テストに含まれていません。プロジェクトのテスト一式は、これと同じ関数を使っています。)

Node からは、`node.get` と `node.list` に必ずデータストアを渡してください。渡さないと、あなたのアプリのデータストアではなく、`root` のデータストアを読みます。

ターミナルからは、`webchain call <identificador> <operación> '<json>'` で同じことができます。

### 送信時のエラー

次のものは、操作がブロックに入る前に、ノードが返します(何も徴収されません)。

| コード | 意味 |
| --- | --- |
| `bad_tx` | 操作の形式が正しくありません。たとえば、操作の名前が小文字で始まっていません。(操作のものではないフィールドは捨てられます。) |
| `bad_json` | リクエストの本文が有効な JSON ではありません。 |
| `blob_too_big`, `blob_mismatch` | zip が最大サイズを超えているか、署名されたハッシュおよびサイズと一致しません。 |
| `bad_signature` | 署名が合いません。 |
| `bad_nonce` | 順序が合わない状態で届きました。`next` を読み直して、再試行してください。 |
| `cannot_pay_fee` | その操作が消費しうる額をまかなう自由な残高がありません。`detail.need` は、持っている必要のある額の全部です。手数料の最悪の場合、操作のサイズ、zip を伴う場合はそのホスト料、添えた支払い、そしてそのノードで待機中のあなたのほかの操作に必要な額です。 |
| `tx_too_big` | データと署名を含む操作が最大を超えています。zip を除いて 32,768 バイトです(プロトコルのバージョン 5 より前は 32,768 文字)。 |
| `too_many_pending` | そのウォレットには、待機中の操作が多すぎます(HTTP 429)。 |
| `too_slow` | そのアプリの以前の操作が、このノードで時間がかかりすぎました。続く操作は数分待つことになります(HTTP 429)。(遅かった操作そのものは、このエラーを受け取りません。`pending` のままになります。) |
| `queue_full` | ノードのキューがいっぱいです(HTTP 503)。 |
| `body_too_big` (HTTP 413), `bad_request`, `not_found` (404) | リクエストが大きすぎる、形式が正しくない、または存在しないものを求めています。 |
| `slow_down` | あなたの接続からの連続したリクエストが多すぎます(HTTP 429)。数秒待ってください。 |

次のものは、`ok: false` とともに、レシートに入って届きます(操作はブロックに入り、手数料を支払いました)。

| コード | 意味 |
| --- | --- |
| あなたの `fail(...)` の文面またはコード | あなたのロジックが拒否しました。 |
| `out_of_gas` | 計算量を使い切りました。行ったこと、保存したもの、あるいはプロトコルのバージョン 5 からは、返そうとしたものによってです(結果も、エラーの詳細も、計算量を消費します)。仕事を、より小さな操作に分け、返すものを減らしてください。 |
| `out_of_memory`、または `out of memory` という文面 | メモリを使いすぎました(インタープリターが 64 MB を超えて大きくなったか、1 回の確保が 1 MB を超えました)。 |
| `unsupported keyword: export`(またはほかの構文エラー) | ロジックの中に、行の先頭の `export function` ではない `export` か、`import` があります。すべての操作が失敗します。 |
| `no_method` | あなたのロジックに、その操作がありません(または `export function` としてエクスポートされていません)。 |
| `no_service`, `no_logic` | アプリが存在しないか、ロジックがありません。 |
| `insufficient_funds` | あなたのアプリが、持っている以上に支払おうとしました(または、まれに、添えた支払いのための残高が、同じブロックの中で先に使われました)。 |
| `value_too_big`, `bad_key`, `bad_result`, `too_many_events` | 値、キー、結果、または通知が、制限を超えています。 |
| `foreign_store` | あなたのロジックが、自分のものではないデータストアに書き込もうとしたか、自分のものでも `root` でもないデータストアを読もうとしました。 |
| `reserved_event`, `bad_amount`, `bad_recipient` | `move` という種類の通知、または、金額や宛先が有効でない `pay`。 |
| `async_logic` | 関数がプロミスを返しました。 |
| `halted` | ネットワークは緊急停止中で、いまは操作を受け付けません。 |
| `erased` | アプリは、投票によって消去されました。 |

**次へ:** [完全な例、よくあるエラー、チェックリスト](23-ejemplo-y-buenas-practicas.md)

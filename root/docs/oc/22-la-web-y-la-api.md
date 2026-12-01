# Era web, era signatura e era API

**Entà qui ei:** entà qui va a escríuer era pagina d’ua aplicacion, a publicar-la, o a parlar damb un nòde des d’un programa.

**Qué conven auer liejut abans:** [Eth modèl](20-desarrolladores.md) e [Era logica](21-la-logica.md).

## Er entorn que i cor era tua pagina

Era pagina s’escriu coma quinsevolha auta, a man o damb eth framework que t’estimes mès, tostemp qu’eth resultat siguen fichèrs estatics. Çò que cambie ei er entorn: er hilat lo restrenh de bon voler entà qu’ua aplicacion non pogue perjudicar a qui la visite ne as autes.

- **Se servís laguens d’ua rota** (`nodo/tu-app/`), non ena arraïtz. Liga es tòns fichèrs damb rotes relatiues (`./style.css`). Ua rota que comence per `/` apunte ath nòde, non ara tua aplicacion.
- **Eth navegador l’execute isolada**, coma se venguesse d’un origen diferent. Per aquerò **non a `localStorage` ne cookies**: ei çò qu’empedís qu’ua aplicacion lieja es wallets o es donades d’ua auta. Çò que s’age de rebrembar entre visites va entath magasèm der hilat.
- **Sonque pòt hèr peticions ath nòde que la servís.** Non pòt cargar scripts, hònts ne imatges d’auti servidors, ne hèr-les peticions. Met ena carpeta tot çò qu’utilizes. Un `fetch` a un fichèr tòn que non existís non da un 404: refuse damb `TypeError`. Çò qu’er isolament **non** empedís: ligar o daurir ua auta web, o enviar-li un formulari (e passar-li donades damb aquerò). Non ei, donc, ua garantia de qu’ua aplicacion non pogue trèir donades entà dehòra.
- **Non se pòt incrustar en un marc** d’ua auta pagina.
- Ua rota sense extension que non existisque coma fichèr torne `index.html`, atau qu’es aplicacions d’ua soleta pagina damb rotes pròpries foncionen. Atencion damb Safari: coma era pagina cor isolada, non dèishe cambiar era **rota** damb `history.pushState` o `replaceState` (lance `SecurityError`); cambiar sonque eth `#fragment` o es paramètres `?…` òc que foncione. Utiliza rotes damb `#`, o captura er error e navèga de vertat damb `location.assign(rota)`.

## Era libreria client

Cada nòde servís ua libreria petita en `/_/client.js`. Non cau includir-la ena tua carpeta.

```js
import * as wc from '/_/client.js';
```

| Crida | Qué hè |
| --- | --- |
| `wc.get(key, store?)` | Lieg ua clau deth magasèm dera tua aplicacion. Torne era valor, o `null` se non existís. |
| `wc.list(prefix, store?, limit?)` | Torne `[{ key, value }]` damb es entrades qu’era sua clau comence peth prefix, en orde alfabetic. Per defècte 200; coma maxim 1.000. |
| `wc.request(method, args, { value })` | Demane ara wallet de qui visite que signe ua operacion dera tua logica, damb un pagament adjunt opcionau. Torne eth recebut. |
| `wc.requestAll(ops)` | Demane de signar diuèrses operacions d’un còp: ua soleta hièstra e un solet senhau, damb totes ara vista e çò que consumissen en totau (enquia 512). `ops` ei ua lista de `{ method, args, value }`; s’envien en aguest orde. Torne `{ from, receipts, error }`: es recebuts des confirmades, ena sua posicion, e eth motiu se s’arturèc abans d’acabar. |
| `wc.account()` | Demane ara persona qu’indique quina wallet utilize. Torne `{ address }`. Non signe arren ne còste arren. |
| `wc.tokens(2.5)` | Convertís tokens a unitats minimes: `2500000`. |
| `wc.UNIT` | `1000000`: unitats per token. |
| `wc.balance(account?)` | Eth sòlde, en unitats, d’ua wallet o d’ua aplicacion. Sense argument, eth dera tua aplicacion. |
| `wc.info()` | `{ service, store, name }`: er identificador dera tua aplicacion, eth deth sòn magasèm e eth nòm que damb eth s’a dubèrt. |
| `wc.status()` | Er estat der hilat: nautada, token, ajustaments vigents (`params`), comission maxima d’ua operacion d’aplicacion sense compdar era sua mesura (`maxFee`) e es comissions maximes e eth prètz per KB qu’aplique eth nòde (`fees`). |

Entà liéger un aute magasèm, passa-lo coma dusau argument. Eth deth pròpri hilat se ditz `'root'`: `wc.get('params', 'root')`.

### Liéger

```js
import * as wc from '/_/client.js';

const total = await wc.get('total');          // one value (undefined → null if it does not exist)
const posts = await wc.list('post:');         // [{ key, value }, ...] every key starting with "post:", in key order
const some  = await wc.list('post:', undefined, 20);   // at most 20 (default 200, maximum 1000)
```

Liéger non passe pes validadors: era pagina pregunte ath nòde que la servís e aguest respon damb çò qu’a. Ei immediat, non consumís tokens e non cau wallet.

`wc.get` torne `null` tant s’era clau non existís coma s’era donada ei retirada. Liéger eth magasèm d’ua aplicacion retirada lance un error damb `code: 'hidden'`.

**Çò que lieges ac escriueren desconeishudi: non ac metes jamès en `innerHTML`.** Utiliza `textContent`.

**Er hilat non avise quan cambie ua donada.** Non i a connexions dubèrtes ne soscripcions. Era manèra simpla de mantier era vista ath dia ei preguntar cada pòqui segons pera nautada der hilat e tornar a liéger sonque quan auance:

```js
let seen = 0;
setInterval(async () => {
  const { height } = await wc.status();
  if (height !== seen) { seen = height; render(); }
}, 4000);
```

## Com demane signar ua aplicacion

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

Çò que se passe per laguens:

1. `wc.request` daurís ua **hièstra dera wallet**. Aquera hièstra ei deth nòde, non dera tua aplicacion: era tua pagina non pòt veir ne tocar çò que i a laguens.
2. Era hièstra mòstre **entà quina aplicacion va** era operacion (damb eth sòn identificador, que non se pòt faussar; non pòt saber quina pagina l’a dubèrta), quina operacion ei, damb quines donades, eth pagament adjunt se n’i a, e era comission aproximada e maxima d’aguesta operacion, damb era sua mesura includida.
3. Era persona causís damb quina wallet signe e escriu era sua contrasenha; en aguesta hièstra se demane tostemp (damb ua wallet de Ledger, confirme en aparelh). Era tua pagina non ve jamès era clau.
4. Era operacion s’envie. Quan eth blòc ei definitiu, era hièstra se barre e `wc.request` torne eth recebut.

Quate causes a tier en compde:

- **S’a de cridar des d’un clic.** Es navegadors bloquen es hièstres que se daurissen soletes. Se abans de cridar `wc.request` demores ua auta causa, pòt falhir damb `popup_blocked`.
- **Ua aplicacion sonque pòt demanar operacions d’aplicacions**, non deth pròpri hilat. Non pòt demanar que quauqu’un envie tokens, mete stake o vòte: era hièstra ac refuse damb `root_not_allowed`. Se vòs cobrar, demana un pagament adjunt ara tua pròpria aplicacion.
- **Pòs demanar ua operacion d’ua auta aplicacion** damb `wc.request(method, args, { service: 's…' })`. Era hièstra mostrarà aquera auta aplicacion coma destin.
- **Eth nòm dera tua aplicacion en aquera hièstra** ges deth tòn `app.json` (o, se non a títol, d’un nòm que i apunte), e se mòstre entre cometes ath costat der identificador.

### Eth recebut

`wc.request` torne eth recebut dera operacion, mès `from` (era wallet que signèc):

| Camp | Qué ei |
| --- | --- |
| `ok` | `true` s’era logica acceptèc era operacion |
| `result` | Çò que tornèc era tua foncion (sonque se `ok`) |
| `events` | Es avisi emetudi e es movements de tokens (sonque se `ok`) |
| `error`, `detail` | Eth motiu deth refús (sonque se non `ok`) |
| `gas`, `fee`, `burned`, `tip` | Eth calcul utilizat, era comission cobrada, era part destruïda e era qu’anèc entath proponent |
| `op` | Dempuèi la version 7 del protocòl: de qual es l'operacion (`from`, `service`, `method`, `nonce` e, se n'i aguèt, `value`). Es signat amb lo blòt e se consèrva quitament se l'operacion s'escafa |
| `from` | Era adreça que signèc |

### Damb un pagament adjunt

```js
const receipt = await wc.request('join', { name: field.value }, { value: wc.tokens(2) });
if (!receipt.ok) return alert(receipt.error);           // rejected → nothing was charged
```

«Nothing was charged» se referís ath pagament: s’era logica refuse, eth pagament non se hè. Era comission dera operacion òc que se crube.

`value` a d’èster un entièr positiu, en unitats. Compròva-lo abans de cridar: damb `NaN` era libreria lo descarte e era peticion ges **sense pagament**; damb un decimau, era hièstra dera wallet ignòre era peticion. Utiliza `wc.tokens(…)`.

### Saber qui ei eth visitant

```js
const { address } = await wc.account();                  // the user picks a wallet; nothing is signed
const member = await wc.get('member:' + address);         // what does your app know about that wallet?
```

Servís entà personalizar era vista. Non demòstre arren: quinsevolh pòt díder qu’ei ua auta wallet.

### Mès de 1.000 entrades

`wc.list` torne coma maxim 1.000 entrades per crida e non a «pagina seguenta». Entà recórrer-ne mès, demana trams damb prefixi mès longs: damb claus coma `post:00001234`, eth prefix `post:00001` pòrte es entrades 1000 a 1999. Ei ua auta rason entà aumplir es numèros damb zèros.

## Contengut retirat o esfaçat

Es qu’an stake pòden votar que quauquarren se dèishe de servir, e en casi grèus que s’esface. Er operador d’un nòde pòt ath delà blocar contengut en sòn nòde. Era tua aplicacion i a de compdar:

- **Ua entrada retirada contunhe de gésser enes listes** damb era sua clau, damb `hidden: true` e damb era valor a `null`. S’eth tòn còdi da per hèt que tota valor existís, falhirà.

  ```js
  const posts = await wc.list('post:');
  list.replaceChildren(...posts.reverse().map(({ key, value, hidden }) => {
    const li = document.createElement('li');
    if (hidden) li.textContent = '(withdrawn by the validators)';
    else li.textContent = value.text;                               // textContent: no HTML is ever executed
    return li;
  }));
  ```

- **Era retirada afècte a çò qu’es nòdes servissen, non a çò qu’era tua logica ve.** Entara logica era donada contunhe d’existir: es recompdes e es règles deth tipe «ja as votat» se compòrten parièr. Er esfaçament òc que l’elimine.
- **Se se retire era aplicacion sancera**, es nòdes dèishen de servir era sua pagina e eth sòn magasèm (responen damb eth còdi HTTP 451).
- **Ua aplicacion esfaçada non se pòt tornar a publicar**, e es sues operacions falhen damb `erased`. Es tokens qu’auesse tornen a qui la publiquèc.

Era mielhor prevencion ei que qui administre era aplicacion pogue esfaçar çò que non i age d’èster, e que i age ua manèra visibla d’avisar-lo.

## Publicar e actualizar

**Des dera web.** Damb era tua wallet dubèrta, en **Apps**, arrossega era carpeta (o un `.zip`). Eth navegador l’empaquete e, abans de demanar-te era signatura, mòstre quini fichèrs conten, se includís logica e guaire consumirà. Entà ua version naua, dèisha anar era carpeta ena ficha dera aplicacion.

**Des dera terminau.**

```sh
# Any machine with Node 22.7 or later
npm install -g github:oegea/webchain

webchain wallet new deploy                 # a wallet just for publishing; prints its address
#   send it a few tokens from your own wallet, then:
webchain deploy ./my-app --from deploy --node https://your-node.example
#   → prints the app id (s1f…). Keep it.
webchain deploy ./my-app --from deploy --node https://your-node.example --update s1f…   # a new version
```

Entà automatizar-ac (per exemple, en un sistèma d’integracion contunha), era clau pòt arribar ena variabla d’entorn `WEBCHAIN_KEY` en lòc d’èster en un fichèr. Utiliza entad aquerò ua wallet dedicada damb pòc sòlde: un secrèt en un servici extèrn ei tan segur coma aqueth servici.

Çò que cau saber:

- **Publicar ei ua operacion** (`deploy`), signada pera tua wallet, que demore coma titulara. Sonque era pòt publicar versions naues.
- **Eth còst depen dera mesura comprimida**: ara madeish, {{tokens:storagePerKb}} per KB, damb un maxim de {{param:maxZipKb}} KB. Cada version naua se pague sancera.
- **Er identificador** dera aplicacion comence per `s` e ges dera operacion que la creèc. Eth sòn magasèm principau comence per `d`.
- Tanlèu eth blòc ei definitiu, era aplicacion respon en `nodo/<identificador>/` en toti es nòdes.
- Ua version naua remplace pagina e logica. **Eth magasèm, er identificador, es nòms e eth sòlde se consèrven.**
- En empaquetar ua carpeta des dera terminau s’ometen es fichèrs e carpetes qu’eth sòn nòm comence per punt, e `node_modules`.

## Nòms e domenis

**Un nòm** ei ua adreça cuerta: `nodo/mi-app/` en lòc de `nodo/s1f…/`.

- Segons es règles actuaus, de 3 a 32 caractèrs: letres minuscules, numèros e guionets, en tot començar per letra. I a nòms reservadi (`root`, `www`, `api`, `admin`, `wallet`…).
- Se lògue per dies (segons es règles actuaus, enquia 365 d’un còp), damb renauiment automatic opcionau. S’eth renauiment ei activat e i a sòlde, se renauís solet peth madeish periòde; se non i a sòlde, eth renauiment se desactive e eth nòm caduque.
- Eth prètz per dia depen dera longor. Aué: {{tokens:nameShort}} es de 3 o 4 caractèrs, {{tokens:nameMid}} es de 5 a 7 e {{tokens:nameLong}} es de 8 o mès.
- Un nòm caducat demore liure, e ua auta persona lo pòt logar e apuntar-lo entà ua auta aplicacion. Era tua contunhe accessibla peth sòn identificador.

```sh
webchain name rent my-app --days 30 --auto
webchain name point my-app s1f…
```

**Un domeni pròpri** (`shop.example.com`) pòt daurir dirèctament era tua aplicacion. Son tres passi:

```sh
# 1. Rent it and point it at your app
webchain domain rent shop.example.com --days 30 --auto --target s1f… --from deploy

# 2. In your DNS provider
_webchain.shop.example.com   TXT     webchain=w3f9a…        (the wallet that rented it)
shop.example.com             CNAME   your-node.example

# 3. Check
webchain domain check shop.example.com
```

- Era entrada TXT deth DNS pròve qu’eth domeni ei tòn. En demanar era comprovacion (còste, ara madeish, {{tokens:domainCheckFee}}), dus validadors consulten eth DNS e anòten en libre çò que vederen; damb dus d’acòrd, demore comprovat. Segons es règles actuaus ne calen dus entà que cap lo pogue faussar solet (un, s’er hilat sonque a un validador).
- Eth CNAME dirigís es visitants de cap a un nòde. **Eth domeni depen deth nòde que i l’apuntes**; era rota en hilat foncione en toti.
- Eth loguèr còste, ara madeish, {{tokens:domainDay}} per dia.
- Era tua aplicacion non a besonh de cambis: era libreria detècte qu’ei en un domeni pròpri e sap a on daurir era wallet.

## Era API HTTP deth nòde

Tot çò que mòstre era web ges d’aciu, en JSON e sense autentificacion. Era basa ei `https://<nodo>/_/api/`. Es impòrts van tostemp en unitats minimes. Es errors son còdis estables (`{ "error": "codigo", "detail": {…} }`), non frases.

### Lectura (GET)

| Rota | Torne |
| --- | --- |
| `status` | Er estat der hilat: identificador (`chain`), token, nautada, validadors, version de protocòl, provediment, **ajustaments vigents (`params`)**, comission maxima d’ua operacion d’aplicacion sense compdar era sua mesura (`maxFee`), comissions (`fees`: `perKb`, çò que pague cada KB d’operacion, 0 abans dera version 5 deth protocòl; `app` e `root`, era comission maxima sense mesura d’ua operacion d’aplicacion e d’ua der hilat; `methods`, era de cada operacion der hilat qu’a limit pròpri), era darrèra arturada (`halt`; ei en cors se `halt.until` ei posterior ara ora actuau), logiciau deth nòde. |
| `supply` | Guaire n’existís, guaire n’i a en stake, guaire se’n creèc e guaire se’n destruïc. |
| `account/<dirección>` | `{ address, balance, staked, nonce, next }`. `next` ei eth numèro qu’a de portar era operacion seguenta d’aquera wallet. Non valide era adreça: damb quinsevolh tèxte respon 200 damb zèros. |
| `stake?address=<dirección>` | Er stake per nòde, qui lo metec e, entad aquera adreça, eth rendiment pendent de cobrar. |
| `apps` | Es aplicacions publicades, damb era sua ficha. |
| `resolve/<nombre o identificador>` | `{ service, store }`: entà quina aplicacion amie un nòm. |
| `store/<almacén>?prefix=…&limit=…` | `{ items: [{ key, value }] }`. Limit per defècte 200, maxim 1.000. S’era aplicacion d’aqueth magasèm ei retirada, respon HTTP 451 damb er error `hidden`. |
| `store/<almacén>/<clave>` | `{ value }`; `{ value: null }` se non existís; `{ value: null, hidden: true }` s’ei ua entrada retirada. |
| `tx/<huella>` | Ua operacion damb eth sòn recebut e es tokens que moiguec. |
| `block/<altura>` | Un blòc: qui lo prepausèc, es sues operacions e movements. |
| `blocks?limit=…&before=…` | Lista de blòcs, deth mès recent ath mès antic. |
| `activity`, `activity?address=…`, `activity?service=…` | Es darrères operacions: de tot er hilat, d’ua wallet o d’ua aplicacion. Coma maxim 50, sense paginacion. |
| `ledger?account=…&limit=…&before=…` | Movements de tokens, de tot er hilat o d’un compde. |
| `domain/<dominio>` | Qui a logat un domeni e s’ei comprovat. |
| `nodes` | Es nòdes qu’aguest coneish. |
| `hidden` | Çò de retirat: per votacion e per decision d’aguest nòde. |

```sh
curl https://your-node.example/_/api/status                         # the network right now
curl https://your-node.example/_/api/resolve/my-app                 # name → { service, store }
curl "https://your-node.example/_/api/store/d1f…?prefix=post:&limit=20"
curl https://your-node.example/_/api/store/d1f…/total               # one value
curl https://your-node.example/_/api/account/w3f9a…                 # balance, stake, next nonce
curl https://your-node.example/_/api/tx/9c1e…                       # an operation and its receipt
curl "https://your-node.example/_/api/activity?service=s1f…"        # the latest operations of an app
```

### Escritura (POST)

Sonque i a ua rota d’escritura: `POST /_/api/tx` damb eth còs `{ "tx": { … } }`. Respon quan eth blòc ei definitiu, damb era operacion e eth sòn recebut. Se passen 20 segons sense confirmar-se respon `{ hash, pending: true }`, e pòs consultar dempús `tx/<huella>`. Reenviar era madeisha operacion signada non la duplique.

Ua operacion a aguesta forma:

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

- `from` ei era adreça: ua `w` seguida dera clau publica (ed25519) en hexadecimau.
- `nonce` ei era valor `next` que torne `account/<dirección>`. Evite qu’ua operacion se pogue repetir.
- `value` ei opcionau: eth pagament adjunt, en unitats.
- `sig` ei era signatura ed25519, en hexadecimau, deth tèxte canonic de `{ chain, service, method, args, from, nonce, value }`, a on `chain` ei er identificador der hilat que torne `status`. «Canonic» vò díder JSON damb es claus de cada objècte en orde alfabetic e sense espacis.

Non cau implementar-ac a man. Era madeisha libreria foncione en Node:

```js
// From Node (a bot, a script, a server): the same library, signing with a key you hold.
import * as wc from 'webchain/src/client.js';

const node = wc.connect('https://your-node.example');
const wallet = await wc.walletFromSecret(process.env.WEBCHAIN_KEY);
const out = await node.call(wallet, 's1f…', 'post', { text: 'Hello from a script' });
console.log(out.receipt.ok, out.receipt.result);
```

(Aguest fragment ei eth dera guida dera web. Non hè part des pròves automatiques tau quau; era bateria deth projècte utilize aqueres madeishes foncions.)

Des de Node, passa tostemp eth magasèm a `node.get` e `node.list`: sense eth liegen eth magasèm `root`, non eth dera tua aplicacion.

Des dera terminau, `webchain call <identificador> <operación> '<json>'` hè çò de madeish.

### Errors en enviar

Aguesti les torne eth nòde sense qu’era operacion arribe a entrar en un blòc (non se crube arren):

| Còdi | Qué vò díder |
| --- | --- |
| `bad_tx` | Era operacion ei mau formada: per exemple, eth nòm dera operacion non comence per minuscula. (Es camps que non son sòns se descarten.) |
| `bad_json` | Eth còs dera peticion non ei JSON valid. |
| `blob_too_big`, `blob_mismatch` | Eth zip depasse era mesura maxima, o non coincidís damb era emprenta e era mesura signades. |
| `bad_signature` | Era signatura non correspon. |
| `bad_nonce` | Arribèc dehòra d’orde. Torna a liéger `next` e torna-ac a sajar. |
| `cannot_pay_fee` | Non i a sòlde liure entà çò qu’era operacion pòt arribar a consumir. `detail.need` ei tot çò que cau auer: eth cas pejor dera comission, era mesura dera operacion, er aubergament deth zip se lo pòrte, eth pagament adjunt e çò qu’an de besonh es tues autes operacions en espèra en aguest nòde. |
| `tx_too_big` | Era operacion, damb es sues donades e era sua signatura, depasse eth maxim: 32.768 bytes sense compdar eth zip (abans dera version 5 deth protocòl, 32.768 caractèrs). |
| `too_many_pending` | Aquera wallet a massa operacions en espèra (HTTP 429). |
| `too_slow` | Ua operacion anteriora d’aquera aplicacion tardèc massa en aguest nòde; es seguentes demoren ues menutes (HTTP 429). (Era operacion lenta non recep aguest error: se demore en `pending`.) |
| `queue_full` | Era coa deth nòde ei plia (HTTP 503). |
| `body_too_big` (HTTP 413), `bad_request`, `not_found` (404) | Era peticion ei massa grana, ei mau bastida o demane quauquarren que non existís. |
| `slow_down` | Massa peticions seguides des dera tua connexion (HTTP 429). Demora uns segons. |

E aguesti arriben en recebut, damb `ok: false` (era operacion entrèc en un blòc e paguèc era sua comission):

| Còdi | Qué vò díder |
| --- | --- |
| eth tèxte o còdi deth tòn `fail(...)` | Era tua logica la refusèc. |
| `out_of_gas` | Agotèc eth calcul: per çò que hec, per çò que sauvèc o, des dera version 5 deth protocòl, per çò que sajaue de tornar (eth resultat, o eth detalh d’un error, tanben consumissen). Repartís eth trabalh en operacions mès petites e torna mens. |
| `out_of_memory`, o eth tèxte `out of memory` | Utilizèc massa memòria (er interprèt creishec per dessús de 64 MB, o ua soleta resèrva passèc d’1 MB). |
| `unsupported keyword: export` (o un aute error de sintaxi) | I a ena logica un `export` que non ei `export function` ath començament de linha, o un `import`. Falhen totes es operacions. |
| `no_method` | Era tua logica non a aquera operacion (o non ei exportada coma `export function`). |
| `no_service`, `no_logic` | Era aplicacion non existís, o non a logica. |
| `insufficient_funds` | Era tua aplicacion volec pagar mès de çò qu’a (o, rarament, eth sòlde entath pagament adjunt se despenec abans en madeish blòc). |
| `value_too_big`, `bad_key`, `bad_result`, `too_many_events` | Ua valor, ua clau, eth resultat o es avisi gessen des limits. |
| `foreign_store` | Era tua logica volec escríuer en un magasèm que non ei sòn, o liéger-ne un que non ei sòn ne `root`. |
| `reserved_event`, `bad_amount`, `bad_recipient` | Un avís de tipe `move`, o un `pay` damb un impòrt o un destin non valids. |
| `async_logic` | Era foncion tornèc ua promesa. |
| `halted` | Er hilat ei en ua arturada d’emergéncia e de moment non admet operacions. |
| `erased` | Era aplicacion siguec esfaçada per votacion. |

**Seguent:** [Un exemple complet, errors frequents e lista de comprovacion](23-ejemplo-y-buenas-practicas.md)

# A web, a sinatura e a API

**Para quen é:** para quen vai escribir a páxina dunha aplicación, publicala, ou falar cun nodo desde un programa.

**Que convén ter lido antes:** [O modelo](20-desarrolladores.md) e [A lóxica](21-la-logica.md).

## O contorno en que corre a túa páxina

A páxina escríbese como calquera outra, á man ou co framework que prefiras, sempre que o resultado sexan ficheiros estáticos. O que cambia é o contorno: a rede restrínxeo adrede para que unha aplicación non poida prexudicar a quen a visita nin ás demais.

- **Sérvese dentro dunha ruta** (`nodo/tu-app/`), non na raíz. Enlaza os teus ficheiros con rutas relativas (`./style.css`). Unha ruta que empece por `/` apunta ao nodo, non á túa aplicación.
- **O navegador execútaa illada**, como se viñese dunha orixe distinta. Por iso **non ten `localStorage` nin cookies**: é o que impide que unha aplicación lea as wallets ou os datos doutra. O que deba lembrarse entre visitas vai ao almacén da rede.
- **Só pode facer peticións ao nodo que a serve.** Non pode cargar scripts, fontes nin imaxes doutros servidores, nin facerlles peticións. Mete no cartafol todo o que uses. Un `fetch` a un ficheiro teu que non existe non dá un 404: rexeita con `TypeError`. O que o illamento **non** impide: enlazar ou abrir outra web, ou enviarlle un formulario (e pasarlle datos con iso). Non é, por tanto, unha garantía de que unha aplicación non poida sacar datos fóra.
- **Non pode incrustarse nun marco** doutra páxina.
- Unha ruta sen extensión que non exista como ficheiro devolve `index.html`, así que as aplicacións dunha soa páxina con rutas propias funcionan. Ollo con Safari: como a páxina corre illada, non deixa cambiar a **ruta** con `history.pushState` ou `replaceState` (lanza `SecurityError`); cambiar só o `#fragmento` ou os parámetros `?…` si funciona. Usa rutas con `#`, ou captura o erro e navega de verdade con `location.assign(ruta)`.

## A libraría cliente

Cada nodo serve unha libraría pequena en `/_/client.js`. Non hai que incluíla no teu cartafol.

```js
import * as wc from '/_/client.js';
```

| Chamada | Que fai |
| --- | --- |
| `wc.get(key, store?)` | Le unha chave do almacén da túa aplicación. Devolve o valor, ou `null` se non existe. |
| `wc.list(prefix, store?, limit?)` | Devolve `[{ key, value }]` coas entradas cuxa chave empeza polo prefixo, en orde alfabética. Por defecto 200; como moito 1.000. |
| `wc.request(method, args, { value })` | Pídelle á wallet de quen visita que asine unha operación da túa lóxica, cun pagamento adxunto opcional. Devolve o recibo. |
| `wc.requestAll(ops)` | Pide asinar varias operacións dunha vez: unha soa xanela e un só contrasinal, con todas á vista e o que consomen en total (ata 512). `ops` é unha lista de `{ method, args, value }`; envíanse nesa orde. Devolve `{ from, receipts, error }`: os recibos das confirmadas, na súa posición, e o motivo se se parou antes de rematar. |
| `wc.account()` | Pídelle á persoa que indique que wallet usa. Devolve `{ address }`. Non asina nada nin custa nada. |
| `wc.tokens(2.5)` | Converte tokens a unidades mínimas: `2500000`. |
| `wc.UNIT` | `1000000`: unidades por token. |
| `wc.balance(account?)` | O saldo, en unidades, dunha wallet ou dunha aplicación. Sen argumento, o da túa aplicación. |
| `wc.info()` | `{ service, store, name }`: o identificador da túa aplicación, o do seu almacén e o nome con que se abriu. |
| `wc.status()` | O estado da rede: altura, token, axustes vixentes (`params`), comisión máxima dunha operación de aplicación sen contar o seu tamaño (`maxFee`) e as comisións máximas e o prezo por KB que aplica o nodo (`fees`). |

Para ler outro almacén, pásao como segundo argumento. O da propia rede chámase `'root'`: `wc.get('params', 'root')`.

### Ler

```js
import * as wc from '/_/client.js';

const total = await wc.get('total');          // one value (undefined → null if it does not exist)
const posts = await wc.list('post:');         // [{ key, value }, ...] every key starting with "post:", in key order
const some  = await wc.list('post:', undefined, 20);   // at most 20 (default 200, maximum 1000)
```

Ler non pasa polos validadores: a páxina pregúntalle ao nodo que a serve e este responde co que ten. É inmediato, non consome tokens e non fai falta wallet.

`wc.get` devolve `null` tanto se a chave non existe como se o dato está retirado. Ler o almacén dunha aplicación retirada lanza un erro con `code: 'hidden'`.

**O que les escribírono descoñecidos: nunca o metas en `innerHTML`.** Usa `textContent`.

**A rede non avisa cando cambia un dato.** Non hai conexións abertas nin subscricións. A forma sinxela de manter a vista ao día é preguntar cada poucos segundos pola altura da rede e volver ler só cando avanza:

```js
let seen = 0;
setInterval(async () => {
  const { height } = await wc.status();
  if (height !== seen) { seen = height; render(); }
}, 4000);
```

## Como pide asinar unha aplicación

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

O que ocorre por dentro:

1. `wc.request` abre unha **xanela da wallet**. Esa xanela é do nodo, non da túa aplicación: a túa páxina non pode ver nin tocar o que hai dentro.
2. A xanela mostra **a que aplicación vai** a operación (co seu identificador, que non se pode falsear; non pode saber que páxina a abriu), que operación é, con que datos, o pagamento adxunto se o hai, e a comisión aproximada e máxima desa operación, co seu tamaño incluído.
3. A persoa escolle con que wallet asina e escribe o seu contrasinal; nesta xanela pídese sempre (cunha wallet de Ledger, confirma no aparello). A túa páxina nunca ve a chave.
4. A operación envíase. Cando o bloque é definitivo, a xanela péchase e `wc.request` devolve o recibo.

Catro cousas a ter en conta:

- **Ten que chamarse desde un clic.** Os navegadores bloquean as xanelas que se abren soas. Se antes de chamar a `wc.request` agardas por outra cousa, pode fallar con `popup_blocked`.
- **Unha aplicación só pode pedir operacións de aplicacións**, non da propia rede. Non pode pedir que alguén envíe tokens, achegue stake ou vote: a xanela rexéitao con `root_not_allowed`. Se queres cobrar, pide un pagamento adxunto á túa propia aplicación.
- **Podes pedir unha operación doutra aplicación** con `wc.request(method, args, { service: 's…' })`. A xanela mostrará esa outra aplicación como destino.
- **O nome da túa aplicación nesa xanela** sae do teu `app.json` (ou, se non ten título, dun nome que apunte a ela), e móstrase entre comiñas xunto ao identificador.

### O recibo

`wc.request` devolve o recibo da operación, máis `from` (a wallet que asinou):

| Campo | Que é |
| --- | --- |
| `ok` | `true` se a lóxica aceptou a operación |
| `result` | O que devolveu a túa función (só se `ok`) |
| `events` | Os avisos emitidos e os movementos de tokens (só se `ok`) |
| `error`, `detail` | O motivo do rexeitamento (só se non `ok`) |
| `gas`, `fee`, `burned`, `tip` | O cómputo usado, a comisión cobrada, a parte destruída e a que foi ao propoñente |
| `op` | Desde a versión 7 do protocolo: de quen é a operación (`from`, `service`, `method`, `nonce` e, se o houbo, `value`). Vai asinado co bloque e consérvase aínda que a operación se borre |
| `from` | O enderezo que asinou |

### Cun pagamento adxunto

```js
const receipt = await wc.request('join', { name: field.value }, { value: wc.tokens(2) });
if (!receipt.ok) return alert(receipt.error);           // rejected → nothing was charged
```

«Nothing was charged» refírese ao pagamento: se a lóxica rexeita, o pagamento non se fai. A comisión da operación si se cobra.

`value` ten que ser un enteiro positivo, en unidades. Compróbao antes de chamar: con `NaN` a libraría descártao e a petición sae **sen pagamento**; cun decimal, a xanela da wallet ignora a petición. Usa `wc.tokens(…)`.

### Saber quen é o visitante

```js
const { address } = await wc.account();                  // the user picks a wallet; nothing is signed
const member = await wc.get('member:' + address);         // what does your app know about that wallet?
```

Serve para personalizar a vista. Non demostra nada: calquera pode dicir que é outra wallet.

### Máis de 1.000 entradas

`wc.list` devolve como moito 1.000 entradas por chamada e non ten «páxina seguinte». Para percorrer máis, pide tramos con prefixos máis longos: con chaves como `post:00001234`, o prefixo `post:00001` trae as entradas 1000 a 1999. É outra razón para encher os números con ceros.

## Contido retirado ou borrado

Os que teñen stake poden votar que algo deixe de servirse, e en casos graves que se borre. O operador dun nodo pode ademais bloquear contido no seu nodo. A túa aplicación ten que contar con iso:

- **Unha entrada retirada segue saíndo nas listas** coa súa chave, con `hidden: true` e co valor a `null`. Se o teu código dá por feito que todo valor existe, fallará.

  ```js
  const posts = await wc.list('post:');
  list.replaceChildren(...posts.reverse().map(({ key, value, hidden }) => {
    const li = document.createElement('li');
    if (hidden) li.textContent = '(withdrawn by the validators)';
    else li.textContent = value.text;                               // textContent: no HTML is ever executed
    return li;
  }));
  ```

- **A retirada afecta ao que os nodos serven, non ao que a túa lóxica ve.** Para a lóxica o dato segue existindo: os recontos e as regras do tipo «xa votaches» compórtanse igual. O borrado si o elimina.
- **Se se retira a aplicación enteira**, os nodos deixan de servir a súa páxina e o seu almacén (responden co código HTTP 451).
- **Unha aplicación borrada non pode volver publicarse**, e as súas operacións fallan con `erased`. Os tokens que tivese volven a quen a publicou.

A mellor prevención é que quen administra a aplicación poida borrar o que non deba estar, e que haxa unha forma visible de avisalo.

## Publicar e actualizar

**Desde a web.** Coa túa wallet aberta, en **Apps**, arrastra o cartafol (ou un `.zip`). O navegador empaquétao e, antes de pedirche a sinatura, mostra que ficheiros contén, se inclúe lóxica e canto consumirá. Para unha versión nova, solta o cartafol na ficha da aplicación.

**Desde o terminal.**

```sh
# Any machine with Node 22.7 or later
npm install -g github:oegea/webchain

webchain wallet new deploy                 # a wallet just for publishing; prints its address
#   send it a few tokens from your own wallet, then:
webchain deploy ./my-app --from deploy --node https://your-node.example
#   → prints the app id (s1f…). Keep it.
webchain deploy ./my-app --from deploy --node https://your-node.example --update s1f…   # a new version
```

Para automatizalo (por exemplo, nun sistema de integración continua), a chave pode chegar na variable de contorno `WEBCHAIN_KEY` en vez de estar nun ficheiro. Usa para iso unha wallet dedicada con pouco saldo: un segredo nun servizo externo é tan seguro como ese servizo.

O que hai que saber:

- **Publicar é unha operación** (`deploy`), asinada pola túa wallet, que queda como titular. Só ela pode publicar versións novas.
- **O custo depende do tamaño comprimido**: agora mesmo, {{tokens:storagePerKb}} por KB, cun máximo de {{param:maxZipKb}} KB. Cada versión nova págase enteira.
- **O identificador** da aplicación empeza por `s` e sae da operación que a creou. O seu almacén principal empeza por `d`.
- En canto o bloque é definitivo, a aplicación responde en `nodo/<identificador>/` en todos os nodos.
- Unha versión nova substitúe páxina e lóxica. **O almacén, o identificador, os nomes e o saldo consérvanse.**
- Ao empaquetar un cartafol desde o terminal omítense os ficheiros e cartafoles cuxo nome empeza por punto, e `node_modules`.

## Nomes e dominios

**Un nome** é un enderezo curto: `nodo/mi-app/` en vez de `nodo/s1f…/`.

- Segundo as regras actuais, de 3 a 32 caracteres: letras minúsculas, números e guións, empezando por letra. Hai nomes reservados (`root`, `www`, `api`, `admin`, `wallet`…).
- Alúgase por días (segundo as regras actuais, ata 365 dunha vez), con renovación automática opcional. Se a renovación está activada e hai saldo, renóvase só polo mesmo período; se non hai saldo, a renovación desactívase e o nome caduca.
- O prezo por día depende da lonxitude. Hoxe: {{tokens:nameShort}} os de 3 ou 4 caracteres, {{tokens:nameMid}} os de 5 a 7 e {{tokens:nameLong}} os de 8 ou máis.
- Un nome caducado queda libre, e outra persoa pode alugalo e apuntalo a outra aplicación. A túa segue accesible polo seu identificador.

```sh
webchain name rent my-app --days 30 --auto
webchain name point my-app s1f…
```

**Un dominio propio** (`shop.example.com`) pode abrir directamente a túa aplicación. Son tres pasos:

```sh
# 1. Rent it and point it at your app
webchain domain rent shop.example.com --days 30 --auto --target s1f… --from deploy

# 2. In your DNS provider
_webchain.shop.example.com   TXT     webchain=w3f9a…        (the wallet that rented it)
shop.example.com             CNAME   your-node.example

# 3. Check
webchain domain check shop.example.com
```

- A entrada TXT do DNS proba que o dominio é teu. Ao pedir a comprobación (custa, agora mesmo, {{tokens:domainCheckFee}}), dous validadores consultan o DNS e anotan no libro o que viron; con dous de acordo, queda comprobado. Segundo as regras actuais fan falta dous para que ningún poida falsealo só (un, se a rede só ten un validador).
- O CNAME dirixe os visitantes cara a un nodo. **O dominio depende do nodo ao que o apuntes**; a ruta na rede funciona en todos.
- O alugueiro custa, agora mesmo, {{tokens:domainDay}} por día.
- A túa aplicación non precisa cambios: a libraría detecta que está nun dominio propio e sabe onde abrir a wallet.

## A API HTTP do nodo

Todo o que mostra a web sae de aquí, en JSON e sen autenticación. A base é `https://<nodo>/_/api/`. Os importes van sempre en unidades mínimas. Os erros son códigos estables (`{ "error": "codigo", "detail": {…} }`), non frases.

### Lectura (GET)

| Ruta | Devolve |
| --- | --- |
| `status` | O estado da rede: identificador (`chain`), token, altura, validadores, versión de protocolo, subministración, **axustes vixentes (`params`)**, comisión máxima dunha operación de aplicación sen contar o seu tamaño (`maxFee`), comisións (`fees`: `perKb`, o que paga cada KB de operación, 0 antes da versión 5 do protocolo; `app` e `root`, a comisión máxima sen tamaño dunha operación de aplicación e dunha da rede; `methods`, a de cada operación da rede que ten tope propio), a última parada (`halt`; está en curso se `halt.until` é posterior á hora actual), software do nodo. |
| `supply` | Canto existe, canto está en stake, canto se creou e canto se destruíu. |
| `account/<dirección>` | `{ address, balance, staked, nonce, next }`. `next` é o número que debe levar a seguinte operación desa wallet. Non valida o enderezo: con calquera texto responde 200 con ceros. |
| `stake?address=<dirección>` | O stake por nodo, quen o achegou e, para ese enderezo, o rendemento pendente de cobrar. |
| `apps` | As aplicacións publicadas, coa súa ficha. |
| `resolve/<nombre o identificador>` | `{ service, store }`: a que aplicación leva un nome. |
| `store/<almacén>?prefix=…&limit=…` | `{ items: [{ key, value }] }`. Límite por defecto 200, máximo 1.000. Se a aplicación dese almacén está retirada, responde HTTP 451 co erro `hidden`. |
| `store/<almacén>/<clave>` | `{ value }`; `{ value: null }` se non existe; `{ value: null, hidden: true }` se é unha entrada retirada. |
| `tx/<huella>` | Unha operación co seu recibo e os tokens que moveu. |
| `block/<altura>` | Un bloque: quen o propuxo, as súas operacións e movementos. |
| `blocks?limit=…&before=…` | Lista de bloques, do máis recente ao máis antigo. |
| `activity`, `activity?address=…`, `activity?service=…` | As últimas operacións: de toda a rede, dunha wallet ou dunha aplicación. Como moito 50, sen paxinación. |
| `ledger?account=…&limit=…&before=…` | Movementos de tokens, de toda a rede ou dunha conta. |
| `domain/<dominio>` | Quen alugou un dominio e se está comprobado. |
| `nodes` | Os nodos que este coñece. |
| `hidden` | O retirado: por votación e por decisión deste nodo. |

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

Só hai unha ruta de escritura: `POST /_/api/tx` co corpo `{ "tx": { … } }`. Responde cando o bloque é definitivo, coa operación e o seu recibo. Se pasan 20 segundos sen confirmarse responde `{ hash, pending: true }`, e podes consultar despois `tx/<huella>`. Reenviar a mesma operación asinada non a duplica.

Unha operación ten esta forma:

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

- `from` é o enderezo: unha `w` seguida da chave pública (ed25519) en hexadecimal.
- `nonce` é o valor `next` que devolve `account/<dirección>`. Evita que unha operación poida repetirse.
- `value` é opcional: o pagamento adxunto, en unidades.
- `sig` é a sinatura ed25519, en hexadecimal, do texto canónico de `{ chain, service, method, args, from, nonce, value }`, onde `chain` é o identificador da rede que devolve `status`. «Canónico» significa JSON coas chaves de cada obxecto en orde alfabética e sen espazos.

Non fai falta implementalo á man. A mesma libraría funciona en Node:

```js
// From Node (a bot, a script, a server): the same library, signing with a key you hold.
import * as wc from 'webchain/src/client.js';

const node = wc.connect('https://your-node.example');
const wallet = await wc.walletFromSecret(process.env.WEBCHAIN_KEY);
const out = await node.call(wallet, 's1f…', 'post', { text: 'Hello from a script' });
console.log(out.receipt.ok, out.receipt.result);
```

(Este fragmento é o da guía da web. Non forma parte das probas automáticas tal cal; a batería do proxecto usa esas mesmas funcións.)

Desde Node, pásalles sempre o almacén a `node.get` e `node.list`: sen el len o almacén `root`, non o da túa aplicación.

Desde o terminal, `webchain call <identificador> <operación> '<json>'` fai o mesmo.

### Erros ao enviar

Estes devólveos o nodo sen que a operación chegue a entrar nun bloque (non se cobra nada):

| Código | Que significa |
| --- | --- |
| `bad_tx` | A operación está mal formada: por exemplo, o nome da operación non empeza por minúscula. (Os campos que non son seus descártanse.) |
| `bad_json` | O corpo da petición non é JSON válido. |
| `blob_too_big`, `blob_mismatch` | O zip supera o tamaño máximo, ou non coincide coa pegada e o tamaño asinados. |
| `bad_signature` | A sinatura non corresponde. |
| `bad_nonce` | Chegou fóra de orde. Volve ler `next` e reintenta. |
| `cannot_pay_fee` | Non hai saldo libre para o que a operación pode chegar a consumir. `detail.need` é todo o que fai falta ter: o caso peor da comisión, o tamaño da operación, o aloxamento do zip se o trae, o pagamento adxunto e o que precisan as túas outras operacións en espera nese nodo. |
| `tx_too_big` | A operación, cos seus datos e a súa sinatura, supera o máximo: 32.768 bytes sen contar o zip (antes da versión 5 do protocolo, 32.768 caracteres). |
| `too_many_pending` | Esa wallet ten demasiadas operacións en espera (HTTP 429). |
| `too_slow` | Unha operación anterior desa aplicación tardou demasiado neste nodo; as seguintes agardan uns minutos (HTTP 429). (A operación lenta non recibe este erro: queda en `pending`.) |
| `queue_full` | A cola do nodo está chea (HTTP 503). |
| `body_too_big` (HTTP 413), `bad_request`, `not_found` (404) | A petición é demasiado grande, está mal construída ou pide algo que non existe. |
| `slow_down` | Demasiadas peticións seguidas desde a túa conexión (HTTP 429). Agarda uns segundos. |

E estes chegan no recibo, con `ok: false` (a operación entrou nun bloque e pagou a súa comisión):

| Código | Que significa |
| --- | --- |
| o texto ou código do teu `fail(...)` | A túa lóxica rexeitouna. |
| `out_of_gas` | Esgotou o cómputo: polo que fixo, polo que gardou ou, desde a versión 5 do protocolo, polo que intentaba devolver (o resultado, ou o detalle dun erro, tamén consomen). Reparte o traballo en operacións máis pequenas e devolve menos. |
| `out_of_memory`, ou o texto `out of memory` | Usou demasiada memoria (o intérprete medrou por riba de 64 MB, ou unha soa reserva pasou de 1 MB). |
| `unsupported keyword: export` (ou outro erro de sintaxe) | Hai na lóxica un `export` que non é `export function` ao principio de liña, ou un `import`. Fallan todas as operacións. |
| `no_method` | A túa lóxica non ten esa operación (ou non está exportada como `export function`). |
| `no_service`, `no_logic` | A aplicación non existe, ou non ten lóxica. |
| `insufficient_funds` | A túa aplicación quixo pagar máis do que ten (ou, rara vez, o saldo para o pagamento adxunto gastouse antes no mesmo bloque). |
| `value_too_big`, `bad_key`, `bad_result`, `too_many_events` | Un valor, unha chave, o resultado ou os avisos saen dos límites. |
| `foreign_store` | A túa lóxica quixo escribir nun almacén que non é seu, ou ler un que non é seu nin `root`. |
| `reserved_event`, `bad_amount`, `bad_recipient` | Un aviso de tipo `move`, ou un `pay` cun importe ou un destino non válidos. |
| `async_logic` | A función devolveu unha promesa. |
| `halted` | A rede está nunha parada de emerxencia e de momento non admite operacións. |
| `erased` | A aplicación foi borrada por votación. |

**Seguinte:** [Un exemplo completo, erros frecuentes e lista de comprobación](23-ejemplo-y-buenas-practicas.md)

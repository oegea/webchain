# La web, la signatura i l’API

**Per a qui és:** per a qui ha d’escriure la pàgina d’una aplicació, publicar-la, o parlar amb un node des d’un programa.

**Què convé haver llegit abans:** [El model](20-desarrolladores.md) i [La lògica](21-la-logica.md).

## L’entorn en què corre la teva pàgina

La pàgina s’escriu com qualsevol altra, a mà o amb el framework que prefereixis, sempre que el resultat siguin fitxers estàtics. El que canvia és l’entorn: la xarxa el restringeix a propòsit perquè una aplicació no pugui perjudicar qui la visita ni les altres.

- **Se serveix dins d’una ruta** (`nodo/tu-app/`), no a l’arrel. Enllaça els teus fitxers amb rutes relatives (`./style.css`). Una ruta que comenci per `/` apunta al node, no a la teva aplicació.
- **El navegador l’executa aïllada**, com si vingués d’un origen diferent. Per això **no té `localStorage` ni galetes**: és el que impedeix que una aplicació llegeixi les wallets o les dades d’una altra. El que s’hagi de recordar entre visites va al magatzem de la xarxa.
- **Només pot fer peticions al node que la serveix.** No pot carregar scripts, fonts ni imatges d’altres servidors, ni fer-los peticions. Posa a la carpeta tot el que facis servir. Un `fetch` a un fitxer teu que no existeix no dona un 404: rebutja amb `TypeError`. El que l’aïllament **no** impedeix: enllaçar o obrir una altra web, o enviar-li un formulari (i passar-li dades amb això). No és, per tant, una garantia que una aplicació no pugui treure dades a fora.
- **No es pot incrustar en un marc** d’una altra pàgina.
- Una ruta sense extensió que no existeixi com a fitxer retorna `index.html`, de manera que les aplicacions d’una sola pàgina amb rutes pròpies funcionen. Compte amb Safari: com que la pàgina corre aïllada, no deixa canviar la **ruta** amb `history.pushState` o `replaceState` (llança `SecurityError`); canviar només el `#fragment` o els paràmetres `?…` sí que funciona. Fes servir rutes amb `#`, o captura l’error i navega de debò amb `location.assign(ruta)`.

## La llibreria client

Cada node serveix una llibreria petita a `/_/client.js`. No cal incloure-la a la teva carpeta.

```js
import * as wc from '/_/client.js';
```

| Crida | Què fa |
| --- | --- |
| `wc.get(key, store?)` | Llegeix una clau del magatzem de la teva aplicació. Retorna el valor, o `null` si no existeix. |
| `wc.list(prefix, store?, limit?)` | Retorna `[{ key, value }]` amb les entrades la clau de les quals comença pel prefix, en ordre alfabètic. Per defecte 200; com a molt 1.000. |
| `wc.request(method, args, { value })` | Demana a la wallet de qui visita que signi una operació de la teva lògica, amb un pagament adjunt opcional. Retorna el rebut. |
| `wc.requestAll(ops)` | Demana signar diverses operacions d’un cop: una sola finestra i una sola contrasenya, amb totes a la vista i el que consumeixen en total (fins a 512). `ops` és una llista de `{ method, args, value }`; s’envien en aquest ordre. Retorna `{ from, receipts, error }`: els rebuts de les confirmades, a la seva posició, i el motiu si es va aturar abans d’acabar. |
| `wc.account()` | Demana a la persona que indiqui quina wallet fa servir. Retorna `{ address }`. No signa res ni costa res. |
| `wc.tokens(2.5)` | Converteix tokens a unitats mínimes: `2500000`. |
| `wc.UNIT` | `1000000`: unitats per token. |
| `wc.balance(account?)` | El saldo, en unitats, d’una wallet o d’una aplicació. Sense argument, el de la teva aplicació. |
| `wc.info()` | `{ service, store, name }`: l’identificador de la teva aplicació, el del seu magatzem i el nom amb què s’ha obert. |
| `wc.status()` | L’estat de la xarxa: altura, token, ajustos vigents (`params`), comissió màxima d’una operació d’aplicació sense comptar-ne la mida (`maxFee`) i les comissions màximes i el preu per KB que aplica el node (`fees`). |

Per llegir un altre magatzem, passa’l com a segon argument. El de la mateixa xarxa es diu `'root'`: `wc.get('params', 'root')`.

### Llegir

```js
import * as wc from '/_/client.js';

const total = await wc.get('total');          // one value (undefined → null if it does not exist)
const posts = await wc.list('post:');         // [{ key, value }, ...] every key starting with "post:", in key order
const some  = await wc.list('post:', undefined, 20);   // at most 20 (default 200, maximum 1000)
```

Llegir no passa pels validadors: la pàgina pregunta al node que la serveix i aquest respon amb el que té. És immediat, no consumeix tokens i no cal wallet.

`wc.get` retorna `null` tant si la clau no existeix com si la dada està retirada. Llegir el magatzem d’una aplicació retirada llança un error amb `code: 'hidden'`.

**El que llegeixes ho han escrit desconeguts: no ho posis mai a `innerHTML`.** Fes servir `textContent`.

**La xarxa no avisa quan canvia una dada.** No hi ha connexions obertes ni subscripcions. La manera senzilla de mantenir la vista al dia és preguntar cada pocs segons per l’altura de la xarxa i tornar a llegir només quan avança:

```js
let seen = 0;
setInterval(async () => {
  const { height } = await wc.status();
  if (height !== seen) { seen = height; render(); }
}, 4000);
```

## Com demana signar una aplicació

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

El que passa per dins:

1. `wc.request` obre una **finestra de la wallet**. Aquesta finestra és del node, no de la teva aplicació: la teva pàgina no pot veure ni tocar el que hi ha a dins.
2. La finestra mostra **a quina aplicació va** l’operació (amb el seu identificador, que no es pot falsejar; no pot saber quina pàgina l’ha oberta), quina operació és, amb quines dades, el pagament adjunt si n’hi ha, i la comissió aproximada i màxima d’aquesta operació, amb la mida inclosa.
3. La persona tria amb quina wallet signa i escriu la seva contrasenya; en aquesta finestra es demana sempre (amb una wallet de Ledger, confirma a l’aparell). La teva pàgina no veu mai la clau.
4. L’operació s’envia. Quan el bloc és definitiu, la finestra es tanca i `wc.request` retorna el rebut.

Quatre coses a tenir en compte:

- **S’ha de cridar des d’un clic.** Els navegadors bloquegen les finestres que s’obren soles. Si abans de cridar `wc.request` esperes una altra cosa, pot fallar amb `popup_blocked`.
- **Una aplicació només pot demanar operacions d’aplicacions**, no de la mateixa xarxa. No pot demanar que algú enviï tokens, aporti stake o voti: la finestra ho rebutja amb `root_not_allowed`. Si vols cobrar, demana un pagament adjunt a la teva pròpia aplicació.
- **Pots demanar una operació d’una altra aplicació** amb `wc.request(method, args, { service: 's…' })`. La finestra ensenyarà aquesta altra aplicació com a destinació.
- **El nom de la teva aplicació en aquesta finestra** surt del teu `app.json` (o, si no té títol, d’un nom que hi apunti), i es mostra entre cometes al costat de l’identificador.

### El rebut

`wc.request` retorna el rebut de l’operació, més `from` (la wallet que ha signat):

| Camp | Què és |
| --- | --- |
| `ok` | `true` si la lògica ha acceptat l’operació |
| `result` | El que ha retornat la teva funció (només si `ok`) |
| `events` | Els avisos emesos i els moviments de tokens (només si `ok`) |
| `error`, `detail` | El motiu del rebuig (només si no `ok`) |
| `gas`, `fee`, `burned`, `tip` | El còmput usat, la comissió cobrada, la part destruïda i la que ha anat al proposant |
| `op` | Des de la versió 7 del protocol: de qui és l'operació (`from`, `service`, `method`, `nonce` i, si n'hi va haver, `value`). Va signat amb el bloc i es conserva encara que l'operació s'esborri |
| `from` | L’adreça que ha signat |

### Amb un pagament adjunt

```js
const receipt = await wc.request('join', { name: field.value }, { value: wc.tokens(2) });
if (!receipt.ok) return alert(receipt.error);           // rejected → nothing was charged
```

«Nothing was charged» es refereix al pagament: si la lògica rebutja, el pagament no es fa. La comissió de l’operació sí que es cobra.

`value` ha de ser un enter positiu, en unitats. Comprova-ho abans de cridar: amb `NaN` la llibreria el descarta i la petició surt **sense pagament**; amb un decimal, la finestra de la wallet ignora la petició. Fes servir `wc.tokens(…)`.

### Saber qui és el visitant

```js
const { address } = await wc.account();                  // the user picks a wallet; nothing is signed
const member = await wc.get('member:' + address);         // what does your app know about that wallet?
```

Serveix per personalitzar la vista. No demostra res: qualsevol pot dir que és una altra wallet.

### Més de 1.000 entrades

`wc.list` retorna com a molt 1.000 entrades per crida i no té «pàgina següent». Per recórrer-ne més, demana trams amb prefixos més llargs: amb claus com `post:00001234`, el prefix `post:00001` porta les entrades 1000 a 1999. És una altra raó per emplenar els números amb zeros.

## Contingut retirat o esborrat

Els qui tenen stake poden votar que alguna cosa es deixi de servir, i en casos greus que s’esborri. L’operador d’un node pot a més bloquejar contingut al seu node. La teva aplicació hi ha de comptar:

- **Una entrada retirada continua sortint a les llistes** amb la seva clau, amb `hidden: true` i amb el valor a `null`. Si el teu codi dona per fet que tot valor existeix, fallarà.

  ```js
  const posts = await wc.list('post:');
  list.replaceChildren(...posts.reverse().map(({ key, value, hidden }) => {
    const li = document.createElement('li');
    if (hidden) li.textContent = '(withdrawn by the validators)';
    else li.textContent = value.text;                               // textContent: no HTML is ever executed
    return li;
  }));
  ```

- **La retirada afecta el que els nodes serveixen, no el que la teva lògica veu.** Per a la lògica la dada continua existint: els recomptes i les regles del tipus «ja has votat» es comporten igual. L’esborrat sí que l’elimina.
- **Si es retira l’aplicació sencera**, els nodes deixen de servir la seva pàgina i el seu magatzem (responen amb el codi HTTP 451).
- **Una aplicació esborrada no es pot tornar a publicar**, i les seves operacions fallen amb `erased`. Els tokens que tingués tornen a qui la va publicar.

La millor prevenció és que qui administra l’aplicació pugui esborrar el que no hi hagi de ser, i que hi hagi una manera visible d’avisar-lo.

## Publicar i actualitzar

**Des de la web.** Amb la teva wallet oberta, a **Apps**, arrossega-hi la carpeta (o un `.zip`). El navegador l’empaqueta i, abans de demanar-te la signatura, mostra quins fitxers conté, si inclou lògica i quant consumirà. Per a una versió nova, deixa anar la carpeta a la fitxa de l’aplicació.

**Des del terminal.**

```sh
# Any machine with Node 22.7 or later
npm install -g github:oegea/webchain

webchain wallet new deploy                 # a wallet just for publishing; prints its address
#   send it a few tokens from your own wallet, then:
webchain deploy ./my-app --from deploy --node https://your-node.example
#   → prints the app id (s1f…). Keep it.
webchain deploy ./my-app --from deploy --node https://your-node.example --update s1f…   # a new version
```

Per automatitzar-ho (per exemple, en un sistema d’integració contínua), la clau pot arribar a la variable d’entorn `WEBCHAIN_KEY` en comptes d’estar en un fitxer. Fes servir per a això una wallet dedicada amb poc saldo: un secret en un servei extern és tan segur com aquest servei.

El que cal saber:

- **Publicar és una operació** (`deploy`), signada per la teva wallet, que en queda com a titular. Només ella pot publicar versions noves.
- **El cost depèn de la mida comprimida**: ara mateix, {{tokens:storagePerKb}} per KB, amb un màxim de {{param:maxZipKb}} KB. Cada versió nova es paga sencera.
- **L’identificador** de l’aplicació comença per `s` i surt de l’operació que la va crear. El seu magatzem principal comença per `d`.
- Tan bon punt el bloc és definitiu, l’aplicació respon a `nodo/<identificador>/` a tots els nodes.
- Una versió nova substitueix pàgina i lògica. **El magatzem, l’identificador, els noms i el saldo es conserven.**
- En empaquetar una carpeta des del terminal s’ometen els fitxers i carpetes el nom dels quals comença per punt, i `node_modules`.

## Noms i dominis

**Un nom** és una adreça curta: `nodo/mi-app/` en comptes de `nodo/s1f…/`.

- Segons les regles actuals, de 3 a 32 caràcters: lletres minúscules, números i guions, començant per lletra. Hi ha noms reservats (`root`, `www`, `api`, `admin`, `wallet`…).
- Es lloga per dies (segons les regles actuals, fins a 365 d’un cop), amb renovació automàtica opcional. Si la renovació està activada i hi ha saldo, es renova sol pel mateix període; si no hi ha saldo, la renovació es desactiva i el nom caduca.
- El preu per dia depèn de la longitud. Avui: {{tokens:nameShort}} els de 3 o 4 caràcters, {{tokens:nameMid}} els de 5 a 7 i {{tokens:nameLong}} els de 8 o més.
- Un nom caducat queda lliure, i una altra persona el pot llogar i apuntar-lo a una altra aplicació. La teva continua accessible pel seu identificador.

```sh
webchain name rent my-app --days 30 --auto
webchain name point my-app s1f…
```

**Un domini propi** (`shop.example.com`) pot obrir directament la teva aplicació. Són tres passos:

```sh
# 1. Rent it and point it at your app
webchain domain rent shop.example.com --days 30 --auto --target s1f… --from deploy

# 2. In your DNS provider
_webchain.shop.example.com   TXT     webchain=w3f9a…        (the wallet that rented it)
shop.example.com             CNAME   your-node.example

# 3. Check
webchain domain check shop.example.com
```

- L’entrada TXT del DNS prova que el domini és teu. En demanar la comprovació (costa, ara mateix, {{tokens:domainCheckFee}}), dos validadors consulten el DNS i anoten al llibre el que han vist; amb dos d’acord, queda comprovat. Segons les regles actuals en calen dos perquè cap d’ells no el pugui falsejar tot sol (un, si la xarxa només té un validador).
- El CNAME dirigeix els visitants cap a un node. **El domini depèn del node al qual l’apuntis**; la ruta a la xarxa funciona a tots.
- El lloguer costa, ara mateix, {{tokens:domainDay}} per dia.
- La teva aplicació no necessita canvis: la llibreria detecta que és en un domini propi i sap on obrir la wallet.

## L’API HTTP del node

Tot el que mostra la web surt d’aquí, en JSON i sense autenticació. La base és `https://<nodo>/_/api/`. Els imports van sempre en unitats mínimes. Els errors són codis estables (`{ "error": "codigo", "detail": {…} }`), no frases.

### Lectura (GET)

| Ruta | Retorna |
| --- | --- |
| `status` | L’estat de la xarxa: identificador (`chain`), token, altura, validadors, versió de protocol, subministrament, **ajustos vigents (`params`)**, comissió màxima d’una operació d’aplicació sense comptar-ne la mida (`maxFee`), comissions (`fees`: `perKb`, el que paga cada KB d’operació, 0 abans de la versió 5 del protocol; `app` i `root`, la comissió màxima sense mida d’una operació d’aplicació i d’una de la xarxa; `methods`, la de cada operació de la xarxa que té topall propi), l’última aturada (`halt`; està en curs si `halt.until` és posterior a l’hora actual), programari del node. |
| `supply` | Quant n’existeix, quant és en stake, quant se’n va crear i quant se’n va destruir. |
| `account/<dirección>` | `{ address, balance, staked, nonce, next }`. `next` és el número que ha de portar l’operació següent d’aquesta wallet. No valida l’adreça: amb qualsevol text respon 200 amb zeros. |
| `stake?address=<dirección>` | L’stake per node, qui el va aportar i, per a aquesta adreça, el rendiment pendent de cobrar. |
| `apps` | Les aplicacions publicades, amb la seva fitxa. |
| `resolve/<nombre o identificador>` | `{ service, store }`: a quina aplicació porta un nom. |
| `store/<almacén>?prefix=…&limit=…` | `{ items: [{ key, value }] }`. Límit per defecte 200, màxim 1.000. Si l’aplicació d’aquest magatzem està retirada, respon HTTP 451 amb l’error `hidden`. |
| `store/<almacén>/<clave>` | `{ value }`; `{ value: null }` si no existeix; `{ value: null, hidden: true }` si és una entrada retirada. |
| `tx/<huella>` | Una operació amb el seu rebut i els tokens que va moure. |
| `block/<altura>` | Un bloc: qui el va proposar, les seves operacions i moviments. |
| `blocks?limit=…&before=…` | Llista de blocs, del més recent al més antic. |
| `activity`, `activity?address=…`, `activity?service=…` | Les últimes operacions: de tota la xarxa, d’una wallet o d’una aplicació. Com a molt 50, sense paginació. |
| `ledger?account=…&limit=…&before=…` | Moviments de tokens, de tota la xarxa o d’un compte. |
| `domain/<dominio>` | Qui ha llogat un domini i si està comprovat. |
| `nodes` | Els nodes que aquest coneix. |
| `hidden` | El que s’ha retirat: per votació i per decisió d’aquest node. |

```sh
curl https://your-node.example/_/api/status                         # the network right now
curl https://your-node.example/_/api/resolve/my-app                 # name → { service, store }
curl "https://your-node.example/_/api/store/d1f…?prefix=post:&limit=20"
curl https://your-node.example/_/api/store/d1f…/total               # one value
curl https://your-node.example/_/api/account/w3f9a…                 # balance, stake, next nonce
curl https://your-node.example/_/api/tx/9c1e…                       # an operation and its receipt
curl "https://your-node.example/_/api/activity?service=s1f…"        # the latest operations of an app
```

### Escriptura (POST)

Només hi ha una ruta d’escriptura: `POST /_/api/tx` amb el cos `{ "tx": { … } }`. Respon quan el bloc és definitiu, amb l’operació i el seu rebut. Si passen 20 segons sense confirmar-se respon `{ hash, pending: true }`, i després pots consultar `tx/<huella>`. Reenviar la mateixa operació signada no la duplica.

Una operació té aquesta forma:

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

- `from` és l’adreça: una `w` seguida de la clau pública (ed25519) en hexadecimal.
- `nonce` és el valor `next` que retorna `account/<dirección>`. Evita que una operació es pugui repetir.
- `value` és opcional: el pagament adjunt, en unitats.
- `sig` és la signatura ed25519, en hexadecimal, del text canònic de `{ chain, service, method, args, from, nonce, value }`, on `chain` és l’identificador de la xarxa que retorna `status`. «Canònic» vol dir JSON amb les claus de cada objecte en ordre alfabètic i sense espais.

No cal implementar-ho a mà. La mateixa llibreria funciona a Node:

```js
// From Node (a bot, a script, a server): the same library, signing with a key you hold.
import * as wc from 'webchain/src/client.js';

const node = wc.connect('https://your-node.example');
const wallet = await wc.walletFromSecret(process.env.WEBCHAIN_KEY);
const out = await node.call(wallet, 's1f…', 'post', { text: 'Hello from a script' });
console.log(out.receipt.ok, out.receipt.result);
```

(Aquest fragment és el de la guia de la web. No forma part de les proves automàtiques tal qual; la bateria del projecte fa servir aquestes mateixes funcions.)

Des de Node, passa sempre el magatzem a `node.get` i `node.list`: sense ell llegeixen el magatzem `root`, no el de la teva aplicació.

Des del terminal, `webchain call <identificador> <operación> '<json>'` fa el mateix.

### Errors en enviar

Aquests els retorna el node sense que l’operació arribi a entrar en un bloc (no es cobra res):

| Codi | Què vol dir |
| --- | --- |
| `bad_tx` | L’operació està mal formada: per exemple, el nom de l’operació no comença per minúscula. (Els camps que no són seus es descarten.) |
| `bad_json` | El cos de la petició no és JSON vàlid. |
| `blob_too_big`, `blob_mismatch` | El zip supera la mida màxima, o no coincideix amb l’empremta i la mida signades. |
| `bad_signature` | La signatura no correspon. |
| `bad_nonce` | Ha arribat fora d’ordre. Torna a llegir `next` i reintenta-ho. |
| `cannot_pay_fee` | No hi ha saldo lliure per al que l’operació pot arribar a consumir. `detail.need` és tot el que cal tenir: el cas pitjor de la comissió, la mida de l’operació, l’allotjament del zip si el porta, el pagament adjunt i el que necessiten les teves altres operacions en espera en aquest node. |
| `tx_too_big` | L’operació, amb les seves dades i la seva signatura, supera el màxim: 32.768 bytes sense comptar el zip (abans de la versió 5 del protocol, 32.768 caràcters). |
| `too_many_pending` | Aquesta wallet té massa operacions en espera (HTTP 429). |
| `too_slow` | Una operació anterior d’aquesta aplicació va trigar massa en aquest node; les següents esperen uns minuts (HTTP 429). (L’operació lenta no rep aquest error: es queda en `pending`.) |
| `queue_full` | La cua del node és plena (HTTP 503). |
| `body_too_big` (HTTP 413), `bad_request`, `not_found` (404) | La petició és massa gran, està mal construïda o demana una cosa que no existeix. |
| `slow_down` | Massa peticions seguides des de la teva connexió (HTTP 429). Espera uns segons. |

I aquests arriben al rebut, amb `ok: false` (l’operació ha entrat en un bloc i ha pagat la seva comissió):

| Codi | Què vol dir |
| --- | --- |
| el text o codi del teu `fail(...)` | La teva lògica l’ha rebutjada. |
| `out_of_gas` | Ha esgotat el còmput: pel que ha fet, pel que ha desat o, des de la versió 5 del protocol, pel que intentava retornar (el resultat, o el detall d’un error, també consumeixen). Reparteix la feina en operacions més petites i retorna menys. |
| `out_of_memory`, o el text `out of memory` | Ha fet servir massa memòria (l’intèrpret ha crescut per sobre de 64 MB, o una sola reserva ha passat d’1 MB). |
| `unsupported keyword: export` (o un altre error de sintaxi) | Hi ha a la lògica un `export` que no és `export function` al principi de línia, o un `import`. Fallen totes les operacions. |
| `no_method` | La teva lògica no té aquesta operació (o no està exportada com a `export function`). |
| `no_service`, `no_logic` | L’aplicació no existeix, o no té lògica. |
| `insufficient_funds` | La teva aplicació ha volgut pagar més del que té (o, rarament, el saldo per al pagament adjunt s’ha gastat abans en el mateix bloc). |
| `value_too_big`, `bad_key`, `bad_result`, `too_many_events` | Un valor, una clau, el resultat o els avisos surten dels límits. |
| `foreign_store` | La teva lògica ha volgut escriure en un magatzem que no és seu, o llegir-ne un que no és seu ni `root`. |
| `reserved_event`, `bad_amount`, `bad_recipient` | Un avís de tipus `move`, o un `pay` amb un import o una destinació no vàlids. |
| `async_logic` | La funció ha retornat una promesa. |
| `halted` | La xarxa està en una aturada d’emergència i de moment no admet operacions. |
| `erased` | L’aplicació ha estat esborrada per votació. |

**Següent:** [Un exemple complet, errors freqüents i llista de comprovació](23-ejemplo-y-buenas-practicas.md)

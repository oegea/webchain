# Weba, sinadura eta APIa

**Norentzat da:** aplikazio baten orria idatziko duenarentzat, hura argitaratuko duenarentzat, edo programa batetik nodo batekin hitz egingo duenarentzat.

**Zer komeni den aurretik irakurrita izatea:** [Eredua](20-desarrolladores.md) eta [Logika](21-la-logica.md).

## Zure orria dabilen ingurunea

Orria beste edozein bezala idazten da, eskuz edo nahiago duzun frameworkarekin, betiere emaitza fitxategi estatikoak badira. Aldatzen dena ingurunea da: sareak nahita murrizten du, aplikazio batek ezin diezaion kalterik egin bisitatzen duenari, ezta gainerako aplikazioei ere.

- **Bide baten barruan zerbitzatzen da** (`nodo/tu-app/`), ez erroan. Estekatu zure fitxategiak bide erlatiboekin (`./style.css`). `/` karaktereaz hasten den bide batek nodora apuntatzen du, ez zure aplikaziora.
- **Nabigatzaileak isolatuta exekutatzen du**, beste jatorri batetik baletor bezala. Horregatik **ez du `localStorage`-ik, ezta cookierik ere**: horrek eragozten du aplikazio batek beste baten zorroak edo datuak irakurtzea. Bisita batetik bestera gogoratu behar dena sarearen biltegira doa.
- **Zerbitzatzen duen nodoari bakarrik egin diezazkioke eskaerak.** Ezin du beste zerbitzari batzuetatik scriptik, letra-tiporik edo irudirik kargatu, ezta haiei eskaerarik egin ere. Sartu karpetan erabiltzen duzun guztia. Existitzen ez den zure fitxategi bati egindako `fetch` batek ez du 404 bat ematen: `TypeError` batekin baztertzen du. Isolamenduak eragozten **ez** duena: beste web bat estekatzea edo irekitzea, edo hari formulario bat bidaltzea (eta horrekin datuak pasatzea). Ez da, beraz, aplikazio batek datuak kanpora atera ezin dituelako bermea.
- **Ezin da marko batean txertatu**, beste orri baten barruan.
- Fitxategi gisa existitzen ez den luzapenik gabeko bide batek `index.html` itzultzen du; beraz, bide propioak dituzten orri bakarreko aplikazioak badabiltza. Kontuz Safarirekin: orria isolatuta dabilenez, ez du uzten **bidea** `history.pushState` edo `replaceState` bidez aldatzen (`SecurityError` jaurtitzen du); `#zatia` edo `?…` parametroak bakarrik aldatzea, ordea, badabil. Erabili `#` duten bideak, edo harrapatu errorea eta nabigatu benetan `location.assign(bidea)` erabiliz.

## Bezero-liburutegia

Nodo bakoitzak liburutegi txiki bat zerbitzatzen du `/_/client.js` bidean. Ez dago zure karpetan sartu beharrik.

```js
import * as wc from '/_/client.js';
```

| Deia | Zer egiten duen |
| --- | --- |
| `wc.get(key, store?)` | Zure aplikazioaren biltegiko gako bat irakurtzen du. Balioa itzultzen du, edo `null` existitzen ez bada. |
| `wc.list(prefix, store?, limit?)` | `[{ key, value }]` itzultzen du, gakoa aurrizkiaz hasten duten sarrerekin, ordena alfabetikoan. Berez 200; gehienez 1.000. |
| `wc.request(method, args, { value })` | Bisitatzen duenaren zorroari eskatzen dio zure logikako eragiketa bat sina dezan, aukerako ordainketa bat erantsita. Ordezkagiria itzultzen du. |
| `wc.requestAll(ops)` | Hainbat eragiketa batera sinatzeko eskatzen du: leiho bakarra eta pasahitz bakarra, denak agerian eta guztira kontsumitzen dutena (512 arte). `ops` `{ method, args, value }` zerrenda bat da; ordena horretan bidaltzen dira. `{ from, receipts, error }` itzultzen du: baieztatutakoen ordainagiriak, bere posizioan, eta arrazoia amaitu aurretik gelditu bada. |
| `wc.account()` | Pertsonari eskatzen dio zer zorro erabiltzen duen adieraz dezan. `{ address }` itzultzen du. Ez du ezer sinatzen, eta ez du ezer kostatzen. |
| `wc.tokens(2.5)` | Tokenak gutxieneko unitate bihurtzen ditu: `2500000`. |
| `wc.UNIT` | `1000000`: unitateak token bakoitzeko. |
| `wc.balance(account?)` | Zorro baten edo aplikazio baten saldoa, unitatetan. Argumenturik gabe, zure aplikazioarena. |
| `wc.info()` | `{ service, store, name }`: zure aplikazioaren identifikatzailea, haren biltegiarena eta ireki den izena. |
| `wc.status()` | Sarearen egoera: altuera, tokena, indarrean dauden ezarpenak (`params`), aplikazio-eragiketa baten gehieneko komisioa, haren tamaina kontuan hartu gabe (`maxFee`), eta nodoak aplikatzen dituen gehieneko komisioak eta KB bakoitzeko prezioa (`fees`). |

Beste biltegi bat irakurtzeko, pasa ezazu bigarren argumentu gisa. Sarearen berarena `'root'` deitzen da: `wc.get('params', 'root')`.

### Irakurtzea

```js
import * as wc from '/_/client.js';

const total = await wc.get('total');          // one value (undefined → null if it does not exist)
const posts = await wc.list('post:');         // [{ key, value }, ...] every key starting with "post:", in key order
const some  = await wc.list('post:', undefined, 20);   // at most 20 (default 200, maximum 1000)
```

Irakurtzea ez da balidatzaileetatik pasatzen: orriak zerbitzatzen duen nodoari galdetzen dio, eta hark daukanarekin erantzuten du. Berehalakoa da, ez du tokenik kontsumitzen eta ez da zorrorik behar.

`wc.get` deiak `null` itzultzen du bai gakoa existitzen ez denean, bai datua kenduta dagoenean. Kendutako aplikazio baten biltegia irakurtzeak errore bat jaurtitzen du, `code: 'hidden'` duena.

**Irakurtzen duzuna ezezagunek idatzi zuten: ez sartu inoiz `innerHTML`-n.** Erabili `textContent`.

**Sareak ez du abisatzen datu bat aldatzen denean.** Ez dago konexio irekirik, ezta harpidetzarik ere. Bista egunean edukitzeko modu erraza da segundo gutxiro sarearen altueraz galdetzea, eta aurrera egiten duenean bakarrik berriro irakurtzea:

```js
let seen = 0;
setInterval(async () => {
  const { height } = await wc.status();
  if (height !== seen) { seen = height; render(); }
}, 4000);
```

## Nola eskatzen duen aplikazio batek sinatzeko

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

Barrutik gertatzen dena:

1. `wc.request` deiak **zorroaren leiho bat** irekitzen du. Leiho hori nodoarena da, ez zure aplikazioarena: zure orriak ezin du barruan dagoena ikusi, ezta ukitu ere.
2. Leihoak erakusten du eragiketa **zer aplikaziotara doan** (haren identifikatzailearekin, ezin baita faltsutu; ezin du jakin zer orrik ireki duen), zer eragiketa den, zer daturekin, erantsitako ordainketa halakorik bada, eta eragiketa horren gutxi gorabeherako eta gehieneko komisioa, haren tamaina barne.
3. Pertsonak zer zorrorekin sinatzen duen aukeratzen du, eta bere pasahitza idazten du; leiho honetan beti eskatzen da (Ledger-eko zorro batekin, gailuan berresten du). Zure orriak ez du inoiz gakoa ikusten.
4. Eragiketa bidali egiten da. Blokea behin betikoa denean, leihoa itxi egiten da eta `wc.request` deiak ordezkagiria itzultzen du.

Kontuan izan beharreko lau gauza:

- **Klik batetik deitu behar zaio.** Nabigatzaileek blokeatu egiten dituzte beren kabuz irekitzen diren leihoak. `wc.request` deitu aurretik beste zerbaiten zain bazaude, `popup_blocked` errorearekin huts egin dezake.
- **Aplikazio batek aplikazioen eragiketak bakarrik eska ditzake**, ez sarearen berarenak. Ezin du eskatu norbaitek tokenak bidal ditzan, stake-a jar dezan edo bozka dezan: leihoak `root_not_allowed` erantzunez baztertzen du. Kobratu nahi baduzu, eskatu zure aplikazioari berari erantsitako ordainketa bat.
- **Beste aplikazio baten eragiketa bat eska dezakezu** `wc.request(method, args, { service: 's…' })` erabiliz. Leihoak beste aplikazio hori erakutsiko du helmuga gisa.
- **Zure aplikazioak leiho horretan duen izena** zure `app.json` fitxategitik ateratzen da (edo, titulurik ez badu, hara apuntatzen duen izen batetik), eta komatxo artean erakusten da identifikatzailearen ondoan.

### Ordezkagiria

`wc.request` deiak eragiketaren ordezkagiria itzultzen du, gehi `from` (sinatu zuen zorroa):

| Eremua | Zer den |
| --- | --- |
| `ok` | `true`, logikak eragiketa onartu badu |
| `result` | Zure funtzioak itzuli zuena (`ok` bada bakarrik) |
| `events` | Igorritako oharrak eta token-mugimenduak (`ok` bada bakarrik) |
| `error`, `detail` | Baztertzearen arrazoia (`ok` ez bada bakarrik) |
| `gas`, `fee`, `burned`, `tip` | Erabilitako konputazioa, kobratutako komisioa, suntsitutako zatia eta proposatzailearentzat izan zena |
| `op` | Protokoloaren 7. bertsiotik aurrera: eragiketa norena den (`from`, `service`, `method`, `nonce` eta, egon bazen, `value`). Blokearekin sinatuta doa eta eragiketa ezabatu arren gordetzen da |
| `from` | Sinatu zuen helbidea |

### Erantsitako ordainketa batekin

```js
const receipt = await wc.request('join', { name: field.value }, { value: wc.tokens(2) });
if (!receipt.ok) return alert(receipt.error);           // rejected → nothing was charged
```

«Nothing was charged» ordainketari dagokio: logikak baztertzen badu, ordainketa ez da egiten. Eragiketaren komisioa bai, kobratu egiten da.

`value` zenbaki oso positibo bat izan behar da, unitatetan. Egiaztatu deitu aurretik: `NaN` batekin liburutegiak baztertu egiten du eta eskaera **ordainketarik gabe** ateratzen da; hamartar batekin, zorroaren leihoak eskaerari ez ikusiarena egiten dio. Erabili `wc.tokens(…)`.

### Bisitaria nor den jakitea

```js
const { address } = await wc.account();                  // the user picks a wallet; nothing is signed
const member = await wc.get('member:' + address);         // what does your app know about that wallet?
```

Bista pertsonalizatzeko balio du. Ez du ezer frogatzen: edonork esan dezake beste zorro bat dela.

### 1.000 sarrera baino gehiago

`wc.list` deiak gehienez 1.000 sarrera itzultzen ditu dei bakoitzeko, eta ez du «hurrengo orririk». Gehiago zeharkatzeko, eskatu tarteak aurrizki luzeagoekin: `post:00001234` bezalako gakoekin, `post:00001` aurrizkiak 1000tik 1999ra bitarteko sarrerak dakartza. Zenbakiak zeroekin betetzeko beste arrazoi bat da.

## Kendutako edo ezabatutako edukia

Stake-a dutenek bozka dezakete zerbait zerbitzatzeari uztea, eta kasu larrietan ezabatzea. Nodo baten operadoreak, gainera, edukia blokea dezake bere nodoan. Zure aplikazioak hori kontuan izan behar du:

- **Kendutako sarrera batek zerrendetan agertzen jarraitzen du** bere gakoarekin, `hidden: true` eremuarekin eta balioa `null` duela. Zure kodeak balio oro existitzen dela jakintzat ematen badu, huts egingo du.

  ```js
  const posts = await wc.list('post:');
  list.replaceChildren(...posts.reverse().map(({ key, value, hidden }) => {
    const li = document.createElement('li');
    if (hidden) li.textContent = '(withdrawn by the validators)';
    else li.textContent = value.text;                               // textContent: no HTML is ever executed
    return li;
  }));
  ```

- **Kentzeak nodoek zerbitzatzen dutenari eragiten dio, ez zure logikak ikusten duenari.** Logikarentzat datuak existitzen jarraitzen du: zenbaketak eta «dagoeneko bozkatu duzu» motako arauak berdin portatzen dira. Ezabatzeak bai, desagerrarazi egiten du.
- **Aplikazio osoa kentzen bada**, nodoek haren orria eta biltegia zerbitzatzeari uzten diote (HTTP 451 kodearekin erantzuten dute).
- **Ezabatutako aplikazio bat ezin da berriro argitaratu**, eta haren eragiketek `erased` errorearekin huts egiten dute. Zituen tokenak argitaratu zuenarengana itzultzen dira.

Prebentziorik onena da aplikazioa administratzen duenak egon behar ez lukeena ezabatu ahal izatea, eta hari abisatzeko modu ikusgarri bat egotea.

## Argitaratzea eta eguneratzea

**Webetik.** Zure zorroa irekita duzula, **Appak** atalean, arrastatu karpeta (edo `.zip` bat). Nabigatzaileak paketatu egiten du eta, sinadura eskatu aurretik, erakusten du zer fitxategi dituen, logikarik baduen eta zenbat kontsumituko duen. Bertsio berri baterako, askatu karpeta aplikazioaren fitxan.

**Terminaletik.**

```sh
# Any machine with Node 22.7 or later
npm install -g github:oegea/webchain

webchain wallet new deploy                 # a wallet just for publishing; prints its address
#   send it a few tokens from your own wallet, then:
webchain deploy ./my-app --from deploy --node https://your-node.example
#   → prints the app id (s1f…). Keep it.
webchain deploy ./my-app --from deploy --node https://your-node.example --update s1f…   # a new version
```

Automatizatzeko (adibidez, integrazio jarraituko sistema batean), gakoa `WEBCHAIN_KEY` ingurune-aldagaian irits daiteke, fitxategi batean egon beharrean. Erabili horretarako saldo txikiko zorro dedikatu bat: kanpoko zerbitzu batean dagoen sekretu bat zerbitzu hori bezain segurua da.

Jakin beharrekoa:

- **Argitaratzea eragiketa bat da** (`deploy`), zure zorroak sinatua, eta zorro hori geratzen da titular gisa. Hark bakarrik argitara ditzake bertsio berriak.
- **Kostua tamaina konprimituaren araberakoa da**: une honetan, {{tokens:storagePerKb}} KB bakoitzeko, gehienez {{param:maxZipKb}} KB. Bertsio berri bakoitza osorik ordaintzen da.
- Aplikazioaren **identifikatzailea** `s` letraz hasten da, eta sortu zuen eragiketatik ateratzen da. Haren biltegi nagusia `d` letraz hasten da.
- Blokea behin betikoa den bezain laster, aplikazioak `nodo/<identificador>/` bidean erantzuten du nodo guztietan.
- Bertsio berri batek orria eta logika ordezkatzen ditu. **Biltegia, identifikatzailea, izenak eta saldoa mantendu egiten dira.**
- Terminaletik karpeta bat paketatzean, izena puntuz hasten duten fitxategiak eta karpetak baztertzen dira, bai eta `node_modules` ere.

## Izenak eta domeinuak

**Izen bat** helbide labur bat da: `nodo/mi-app/`, `nodo/s1f…/` ordez.

- Egungo arauen arabera, 3 eta 32 karaktere artekoa: letra xeheak, zenbakiak eta marratxoak, letra batez hasita. Badira izen erreserbatuak (`root`, `www`, `api`, `admin`, `wallet`…).
- Egunka alokatzen da (egungo arauen arabera, 365 arte aldi bakarrean), aukerako berritze automatikoarekin. Berritzea aktibatuta badago eta saldoa badago, bere kabuz berritzen da epe bererako; saldorik ez badago, berritzea desaktibatu egiten da eta izena iraungi egiten da.
- Eguneko prezioa luzeraren araberakoa da. Gaur: {{tokens:nameShort}} 3 edo 4 karakterekoek, {{tokens:nameMid}} 5 eta 7 artekoek, eta {{tokens:nameLong}} 8 edo gehiagokoek.
- Iraungitako izen bat libre geratzen da, eta beste pertsona batek aloka dezake eta beste aplikazio batera apuntatu. Zureak bere identifikatzailearen bidez eskuragarri jarraitzen du.

```sh
webchain name rent my-app --days 30 --auto
webchain name point my-app s1f…
```

**Domeinu propio batek** (`shop.example.com`) zuzenean ireki dezake zure aplikazioa. Hiru urrats dira:

```sh
# 1. Rent it and point it at your app
webchain domain rent shop.example.com --days 30 --auto --target s1f… --from deploy

# 2. In your DNS provider
_webchain.shop.example.com   TXT     webchain=w3f9a…        (the wallet that rented it)
shop.example.com             CNAME   your-node.example

# 3. Check
webchain domain check shop.example.com
```

- DNSko TXT sarrerak frogatzen du domeinua zurea dela. Egiaztapena eskatzean (une honetan, {{tokens:domainCheckFee}} balio du), bi balidatzailek DNSa kontsultatzen dute eta ikusi zutena liburuan idazten dute; bi ados daudela, egiaztatuta geratzen da. Egungo arauen arabera bi behar dira, bakar batek ere ezin dezan bere kabuz faltsutu (bat, sareak balidatzaile bakarra badu).
- CNAMEak bisitariak nodo batera bideratzen ditu. **Domeinua apuntatzen duzun nodoaren mende dago**; sareko bidea guztietan dabil.
- Alokairuak, une honetan, {{tokens:domainDay}} balio du eguneko.
- Zure aplikazioak ez du aldaketarik behar: liburutegiak antzematen du domeinu propio batean dagoela, eta badaki zorroa non ireki.

## Nodoaren HTTP APIa

Webak erakusten duen guztia hemendik ateratzen da, JSON formatuan eta autentifikaziorik gabe. Oinarria `https://<nodo>/_/api/` da. Zenbatekoak beti gutxieneko unitateetan doaz. Erroreak kode egonkorrak dira (`{ "error": "codigo", "detail": {…} }`), ez esaldiak.

### Irakurketa (GET)

| Bidea | Zer itzultzen duen |
| --- | --- |
| `status` | Sarearen egoera: identifikatzailea (`chain`), tokena, altuera, balidatzaileak, protokolo-bertsioa, hornidura, **indarrean dauden ezarpenak (`params`)**, aplikazio-eragiketa baten gehieneko komisioa, haren tamaina kontuan hartu gabe (`maxFee`), komisioak (`fees`: `perKb`, eragiketaren KB bakoitzak ordaintzen duena, 0 protokoloaren 5. bertsioa baino lehen; `app` eta `root`, aplikazio-eragiketa baten eta sarearen eragiketa baten gehieneko komisioa, tamainarik gabe; `methods`, muga propioa duen sarearen eragiketa bakoitzarena), azken geldialdia (`halt`; abian da `halt.until` uneko ordua baino geroagokoa bada), nodoaren softwarea. |
| `supply` | Zenbat dagoen, zenbat dagoen stake-an, zenbat sortu zen eta zenbat suntsitu zen. |
| `account/<dirección>` | `{ address, balance, staked, nonce, next }`. `next` zorro horren hurrengo eragiketak eraman behar duen zenbakia da. Ez du helbidea balidatzen: edozein testurekin 200 erantzuten du, zeroekin. |
| `stake?address=<dirección>` | Stake-a nodoka, nork jarri zuen eta, helbide horretarako, kobratzeko dagoen etekina. |
| `apps` | Argitaratutako aplikazioak, beren fitxarekin. |
| `resolve/<nombre o identificador>` | `{ service, store }`: izen batek zer aplikaziotara daraman. |
| `store/<almacén>?prefix=…&limit=…` | `{ items: [{ key, value }] }`. Muga berez 200, gehienez 1.000. Biltegi horren aplikazioa kenduta badago, HTTP 451 erantzuten du `hidden` errorearekin. |
| `store/<almacén>/<clave>` | `{ value }`; `{ value: null }` existitzen ez bada; `{ value: null, hidden: true }` kendutako sarrera bat bada. |
| `tx/<huella>` | Eragiketa bat, bere ordezkagiriarekin eta mugitu zituen tokenekin. |
| `block/<altura>` | Bloke bat: nork proposatu zuen, haren eragiketak eta mugimenduak. |
| `blocks?limit=…&before=…` | Blokeen zerrenda, berrienetik zaharrenera. |
| `activity`, `activity?address=…`, `activity?service=…` | Azken eragiketak: sare osoarenak, zorro batenak edo aplikazio batenak. Gehienez 50, orrikatzerik gabe. |
| `ledger?account=…&limit=…&before=…` | Token-mugimenduak, sare osoarenak edo kontu batenak. |
| `domain/<dominio>` | Nork alokatu duen domeinu bat, eta egiaztatuta dagoen. |
| `nodes` | Nodo honek ezagutzen dituen nodoak. |
| `hidden` | Kendutakoa: bozketa bidez eta nodo honen erabakiz. |

```sh
curl https://your-node.example/_/api/status                         # the network right now
curl https://your-node.example/_/api/resolve/my-app                 # name → { service, store }
curl "https://your-node.example/_/api/store/d1f…?prefix=post:&limit=20"
curl https://your-node.example/_/api/store/d1f…/total               # one value
curl https://your-node.example/_/api/account/w3f9a…                 # balance, stake, next nonce
curl https://your-node.example/_/api/tx/9c1e…                       # an operation and its receipt
curl "https://your-node.example/_/api/activity?service=s1f…"        # the latest operations of an app
```

### Idazketa (POST)

Idazteko bide bakarra dago: `POST /_/api/tx`, `{ "tx": { … } }` gorputzarekin. Blokea behin betikoa denean erantzuten du, eragiketarekin eta haren ordezkagiriarekin. 20 segundo berretsi gabe igarotzen badira, `{ hash, pending: true }` erantzuten du, eta gero `tx/<huella>` kontsulta dezakezu. Sinatutako eragiketa bera berriro bidaltzeak ez du bikoizten.

Eragiketa batek forma hau du:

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

- `from` helbidea da: `w` bat, eta ondoren gako publikoa (ed25519) hamaseitarrean.
- `nonce` balioa `account/<dirección>` bideak itzultzen duen `next` balioa da. Eragiketa bat errepikatu ahal izatea eragozten du.
- `value` aukerakoa da: erantsitako ordainketa, unitatetan.
- `sig` ed25519 sinadura da, hamaseitarrean, `{ chain, service, method, args, from, nonce, value }` objektuaren testu kanonikoarena; hor `chain` sarearen identifikatzailea da, `status` bideak itzultzen duena. «Kanoniko» hitzak esan nahi du JSON bat dela, objektu bakoitzaren gakoak ordena alfabetikoan dituena eta zuriunerik gabea.

Ez dago eskuz inplementatu beharrik. Liburutegi bera badabil Node-n:

```js
// From Node (a bot, a script, a server): the same library, signing with a key you hold.
import * as wc from 'webchain/src/client.js';

const node = wc.connect('https://your-node.example');
const wallet = await wc.walletFromSecret(process.env.WEBCHAIN_KEY);
const out = await node.call(wallet, 's1f…', 'post', { text: 'Hello from a script' });
console.log(out.receipt.ok, out.receipt.result);
```

(Zati hau webeko gidakoa da. Ez da bere horretan proba automatikoen parte; proiektuaren proba-sortak funtzio horiek berak erabiltzen ditu.)

Node-tik, pasa beti biltegia `node.get` eta `node.list` deiei: hura gabe `root` biltegia irakurtzen dute, ez zure aplikazioarena.

Terminaletik, `webchain call <identificador> <operación> '<json>'` aginduak gauza bera egiten du.

### Erroreak bidaltzean

Hauek nodoak itzultzen ditu, eragiketa bloke batean sartzera iritsi gabe (ez da ezer kobratzen):

| Kodea | Zer esan nahi duen |
| --- | --- |
| `bad_tx` | Eragiketa gaizki osatuta dago: adibidez, eragiketaren izena ez da letra xehez hasten. (Berea ez diren eremuak baztertu egiten dira.) |
| `bad_json` | Eskaeraren gorputza ez da baliozko JSON bat. |
| `blob_too_big`, `blob_mismatch` | Zipak gehieneko tamaina gainditzen du, edo ez dator bat sinatutako hatz-markarekin eta tamainarekin. |
| `bad_signature` | Sinadura ez dagokio. |
| `bad_nonce` | Ordenatik kanpo iritsi zen. Irakurri berriro `next` eta saiatu berriro. |
| `cannot_pay_fee` | Ez dago saldo librerik eragiketak gehienez kontsumi dezakeenerako. `detail.need` eduki behar den guztia da: komisioaren kasurik txarrena, eragiketaren tamaina, ziparen ostatatzea halakorik badakar, erantsitako ordainketa eta nodo horretan zain dauden zure beste eragiketek behar dutena. |
| `tx_too_big` | Eragiketak, bere datuekin eta sinadurarekin, gehienekoa gainditzen du: 32.768 byte, zipa kontuan hartu gabe (protokoloaren 5. bertsioa baino lehen, 32.768 karaktere). |
| `too_many_pending` | Zorro horrek eragiketa gehiegi ditu zain (HTTP 429). |
| `too_slow` | Aplikazio horren aurreko eragiketa batek gehiegi behar izan zuen nodo honetan; hurrengoek minutu batzuk itxaroten dute (HTTP 429). (Eragiketa motelak ez du errore hau jasotzen: `pending` egoeran geratzen da.) |
| `queue_full` | Nodoaren ilara beteta dago (HTTP 503). |
| `body_too_big` (HTTP 413), `bad_request`, `not_found` (404) | Eskaera handiegia da, gaizki eraikita dago edo existitzen ez den zerbait eskatzen du. |
| `slow_down` | Eskaera gehiegi jarraian zure konexiotik (HTTP 429). Itxaron segundo batzuk. |

Eta hauek ordezkagirian iristen dira, `ok: false` dutela (eragiketa bloke batean sartu zen eta bere komisioa ordaindu zuen):

| Kodea | Zer esan nahi duen |
| --- | --- |
| zure `fail(...)` deiaren testua edo kodea | Zure logikak baztertu zuen. |
| `out_of_gas` | Konputazioa agortu zuen: egin zuenagatik, gorde zuenagatik edo, protokoloaren 5. bertsiotik aurrera, itzultzen saiatzen zenagatik (emaitzak, edo errore baten xehetasunak, ere kontsumitzen dute). Banatu lana eragiketa txikiagotan, eta itzuli gutxiago. |
| `out_of_memory`, edo `out of memory` testua | Memoria gehiegi erabili zuen (interpretea 64 MB-tik gora hazi zen, edo erreserba bakar bat 1 MB-tik pasatu zen). |
| `unsupported keyword: export` (edo beste sintaxi-errore bat) | Logikan bada lerro-hasierako `export function` ez den `export` bat, edo `import` bat. Eragiketa guztiek huts egiten dute. |
| `no_method` | Zure logikak ez du eragiketa hori (edo ez dago `export function` gisa esportatuta). |
| `no_service`, `no_logic` | Aplikazioa ez da existitzen, edo ez du logikarik. |
| `insufficient_funds` | Zure aplikazioak daukana baino gehiago ordaindu nahi izan zuen (edo, gutxitan, erantsitako ordainketarako saldoa lehenago gastatu zen bloke berean). |
| `value_too_big`, `bad_key`, `bad_result`, `too_many_events` | Balio bat, gako bat, emaitza edo oharrak mugetatik ateratzen dira. |
| `foreign_store` | Zure logikak berea ez den biltegi batean idatzi nahi izan zuen, edo berea ez den eta `root` ere ez den bat irakurri. |
| `reserved_event`, `bad_amount`, `bad_recipient` | `move` motako ohar bat, edo baliozkoa ez den zenbateko edo helmuga bat duen `pay` bat. |
| `async_logic` | Funtzioak promesa bat itzuli zuen. |
| `halted` | Sarea larrialdiko geldialdi batean dago, eta oraingoz ez du eragiketarik onartzen. |
| `erased` | Aplikazioa bozketa bidez ezabatu zen. |

**Hurrengoa:** [Adibide oso bat, ohiko akatsak eta egiaztapen-zerrenda](23-ejemplo-y-buenas-practicas.md)

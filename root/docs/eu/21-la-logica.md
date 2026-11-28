# Logika: balidatzaileek exekutatzen duten kodea

**Norentzat da:** aplikazio baten `logic.js` idatziko duenarentzat.

**Zer komeni den aurretik irakurrita izatea:** [Eredua](20-desarrolladores.md).

Orri honetako ia arau guztiak eskakizun bakar batetik datoz: **balidatzaile guztiek emaitza zehatz-mehatz bera lortu behar dute, bakoitzak bere aldetik**. Horregatik dabil logika interprete itxi batean, sarerik gabe, erloju propiorik gabe eta benetako zoririk gabe. «Determinismoa» atalak xehatzen du.

## Zer da zure logikaren eragiketa bat

Zure `logic.js` fitxategiko `export function` bakoitza kanpotik bere izenaz eska daitekeen eragiketa bat da.

```js
// logic.js
export function post({ text }) {
  if (typeof text !== 'string' || !text.trim()) fail('Write something.');   // rejected: nothing is saved
  if (text.length > 500) fail('Too long (max 500).');
  const n = (db.get('posts') ?? 0) + 1;
  db.set('posts', n);
  db.set('post:' + String(n).padStart(8, '0'), { text: text.trim(), by: ctx.sender, time: ctx.time });
  return { n };
}
```

(Adibide hau webeko gidakoa da, eta proiektuaren probetan exekutatzen da.)

Formari buruzko arauak, programak finkatzen dituenak:

- **Deklarazio** bat izan behar du, `export function nombre(...)`, lerro baten hasieran, koskarik gabe.
- Izena letra **xehe** batez hasten da, eta letrak, zenbakiak eta `_` baino ez ditu (64 karaktere gehienez). Izenak hori betetzen ez badu (edo `_` karaktereaz hasten bada), eragiketa ezin da kanpotik eskatu: nodoak `bad_tx` erantzunez baztertzen du eskaera.
- **Argumentu bakarra** jasotzen du: sinatzen duenak bidali zuen datu-objektua. Beti da objektu bat, inoiz ez zerrenda bat.
- Itzultzen duena ordezkagirian itzultzen da, eta liburuan geratzen da. JSON gisa idatzi ahal izan behar da, eta gehienez 16 KB hartu; eta protokoloaren 5. bertsiotik aurrera konputazioa kontsumitzen du, unitate bat byte bakoitzeko, eta, beraz, ez da sartzen eragiketari geratzen zaizkion konputazio-unitateak baino byte gehiago (muga, une honetan, {{param:gasLimit}} da). Itzuli identifikatzaileak eta zifrak, eta utzi orriari datuak irakurtzen.
- **Sinkronoa** da. Promesa bat itzultzen badu, eragiketak `async_logic` errorearekin huts egiten du. Ez dago ezeren zain egon beharrik: funtzioak kontsulta dezakeen guztia eskuragarri dago jada.
- `export` gabeko funtzioak laguntzaileak dira.
- `logic/` karpeta batekin, fitxategiak bata bestearen atzetik batzen dira ordena alfabetikoan, eta dena partekatzen dute.
- Funtzioetatik kanpo dagoen kodea oso-osorik exekutatzen da eragiketa bakoitzean: ez gorde hor iraun behar duen ezer. Eragiketa batetik hurrengora biltegiak bakarrik irauten du.

**Oharra: gaizki jarritako `export` batek aplikazio osoa hausten du, eta argitaratzeak ez du abisatzen.** Onartzen den `export` bakarra `export function nombre(…)` da, lerro baten hasieran. `export const`, `export async function`, `export default` edo koska duen `export function` batekin, eragiketa **guztiek** huts egiten dute `unsupported keyword: export` errorearekin; `import` batekin, `could not load module` errorearekin. `export { a }` edo `export function* a()` erabiliz gero, eragiketak `no_method` ematen du. Eta bloke-iruzkin baten edo testu baten barruan dagoen `export function x` lerro bat existitzen ez den eragiketa gisa erregistratzen da (eskatzean `'x' is not defined` errorearekin huts egiten du). Zipa errorerik gabe argitaratzen da, eta kobratu egiten da. **Probatu beti eragiketa bat argitaratu ondoren.**

**Ez deklaratu goi-mailan `ctx`, `db`, `fail`, `pay`, `balanceOf` edo `emit` izeneko ezer.** Kasuaren arabera, sareak ematen duena isilean ordezkatzen du, edo eragiketa guztiak hausten ditu (`redeclaration of 'ctx'`).

## Eskura duzuna

Logikaren barruan ez da ezer inportatzen. Interpreteak `ctx` objektu bat, `db` objektu bat eta lau funtzio ematen dizkizu.

### `ctx`: eragiketaren datuak

| Eremua | Zer den |
| --- | --- |
| `ctx.sender` | Sinatu zuen zorroaren helbidea. Sareak kalkulatzen du sinaduratik abiatuta: ezin da faltsutu. |
| `ctx.value` | Eragiketari erantsitako ordainketa, gutxieneko unitateetan. `0`, ordainketarik ez badago. |
| `ctx.owner` | Aplikazioa argitaratu zuen zorroaren helbidea. |
| `ctx.time` | Blokearen ordua, milisegundotan. Berdina balidatzaile guztietan. |
| `ctx.height` | Blokearen zenbakia. |
| `ctx.tx` | Eragiketaren hatz-marka: 64 karaktere, bakarra. Identifikatzaile gisa balio du, kontagailurik eraman nahi ez baduzu. |
| `ctx.service` | Zure aplikazioaren identifikatzailea (`s` letraz hasten da). |
| `ctx.store` | Haren biltegi nagusiaren identifikatzailea (`d` letraz hasten da). |
| `ctx.stores` | Zure aplikazioak idatz dezakeen biltegi guztiak. |
| `ctx.proposer` | Blokea proposatu zuen balidatzailearen helbidea. |
| `ctx.seed` | `Math.random()` funtzioaren hazia eragiketa honetarako. |
| `ctx.protocol` | Indarrean dagoen protokolo-bertsioa. |

`ctx` irakurtzeko soilik da.

Zenbatekoak **beti gutxieneko unitateetan** doaz: 1 token = 1.000.000 unitate. Mekanismoaren parte da.

### `db`: biltegia

```js
db.get(key)          // gordetako balioa, edo undefined existitzen ez bada
db.set(key, value)   // balio bat gordetzen du (JSON gisa idatz daitekeen edozer)
db.del(key)          // gakoa ezabatzen du
```

- Gako bat 1 eta 256 karaktere arteko testu bat da.
- Balio batek gehienez 64 KB hartzen du, JSON gisa idatzita (praktikan, konputazio-mugak agintzen du lehenago).
- **Logikatik ez dago gakoak zerrendatzeko modurik.** Zeharkatu behar duzuna, gorde kontagailu batekin (`post:00000001`, `post:00000002`…), eta eraman kontua beste gako batean.
- Hirurek onartzen dute aukerako azken argumentu bat, beste biltegi baten identifikatzailearekin: `db.get(key, store)`. Zure biltegiak eta `'root'` bakarrik irakur ditzakezu; beste aplikazio batenak `foreign_store` ematen du.

- `db.set(clave, undefined)` deiak gakoa ezabatzen du; `db.set(clave, null)` deiak `null` gordetzen du. Biltegiaren argumentua `undefined` gisa iristen bada, biltegi nagusian idazten da, errorerik gabe.

### Nola araztu

- **Ez dago `console.log`-ik**, ezta irteera propiorik ere: interpreteak ez du orri honetakoa besterik eskaintzen.
- **`fail` ez den errore batek** (existitzen ez den aldagai bat, sintaxi-akats bat) eragiketa baztertzen du hark ere, eta haren testua `receipt.error` eremuan iristen da. Lehen arrastoa da.
- **Tarteko balio bat ikusteko**, itzuli emaitzan, edo utzi ohar batean `emit('debug', { … })` erabiliz: biak ordezkagirian iristen dira, **eragiketa ondo amaitzen bada**. Huts egiten badu, ordezkagiriak errorea bakarrik dakar: huts egiten duen eragiketa batetik balio bat ateratzeko, pasa ezazu hutsegitean bertan, `fail('debug', { valor })`, eta `receipt.detail` eremuan iristen da (txikia bada: protokoloaren 5. bertsiotik aurrera erroreak eta haren xehetasunak ere konputazioa kontsumitzen dute, eta nahikoa geratzen ez bada eragiketak `out_of_gas` errorearekin huts egiten du eta xehetasuna galdu egiten da).
- **Eragiketa bati orririk gabe deitzeko**: `webchain call <identificador> <operación> '<datos en JSON>'` aginduak emaitza inprimatzen du, edo errorearen kodea bakarrik eragiketa baztertzen bada (ez `detail` eremua, ezta oharrak ere: horiek Liburuan edo APIaren `tx/<huella>` bidean ikusten dira). Lehenik argitaratu egin behar da; ez dago logika argitaratu gabe exekutatzeko modurik. `webchain call` aginduak ezin du ordainketarik erantsi: `ctx.value` orritik edo gidoi batetik bakarrik probatzen da.
- **Eragiketa bakoitza webeko Liburuan geratzen da**, bere ordezkagiriarekin.

### `fail(mensaje)`

Eragiketa baztertzen du. Funtzioa gelditu egiten da, **idatzita zeukan ezer ez da gordetzen**, eta testua orrira iristen da `receipt.error` eremuan.

`fail` JavaScripteko salbuespen arrunt bat da. `try { … } catch {}` batean biltzen baduzu, eragiketak aurrera jarraitzen du eta ondo amai daiteke. Gauza bera gertatzen da `foreign_store` eta `bad_key` erroreekin. Ez harrapatu tratatzeko asmorik ez duzuna.

```js
if (db.get('by:' + ctx.sender)) fail('esta wallet ya ha firmado el libro');
```

Esaldi bat pasa dezakezu, goian bezala, edo kode egonkor bat datuekin: `fail('too_long', { max: 500 })`. Lehen argumentua letra xehezko identifikatzaile bat bada (letrak, zenbakiak eta `_`), `receipt.error` gisa iristen da, eta datuak, objektu bat izan behar dutenak, `receipt.detail` gisa; horrela zure orriak itzuli egin dezake. 300 karaktere baino gehiagoko mezu bat moztu egiten da.

### `pay(to, amount)`

Tokenak bidaltzen ditu **aplikazioaren saldotik** zorro batera edo beste aplikazio batera. `amount` unitatetan doa, eta zenbaki oso positibo bat izan behar du. Huts egiten du aplikazioak nahikoa ez badu.

`pay` funtzioak helburuaren forma bakarrik egiaztatzen du, ez aplikazio hori existitzen den: gaizki kopiatutako identifikatzaile bati egindako ordainketa galdu egiten da. Zenbatekoa testu gisa onartzen du (`"5"`). Eta aplikazio batek erantsitako ordainketa baten bidez edo beste aplikazio baten `pay` bidez bakarrik jasotzen ditu tokenak: aplikazio bati egindako bidalketa arrunt bat `bad_recipient` errorearekin baztertzen da.

### `balanceOf(account)`

Zorro baten edo aplikazio baten saldoa, unitatetan. Argumenturik gabe, zure aplikazioarena.

### `emit(type, data)`

Ohar publiko bat uzten du eragiketaren ordezkagirian. Ez du biltegia aldatzen. Liburua kontsultatzen duenak zer gertatu zen ikus dezan balio du. Eragiketa batek 64 ohar igor ditzake gehienez, bakoitza 1.024 karaktere artekoa. Bi mugetako edozein gainditzeak errore bera ematen du, `too_many_events`. `data` argumentuak `type` eremu bat badu, lehen argumentua zapaltzen du. `move` mota sarearentzat gordeta dago.

## Datu-biltegiak

Aplikazio bakoitza biltegi propio batekin jaiotzen da: nodo guztiek gordetzen duten gako–balio bikoteen zerrenda bat. Edonork irakur dezake; zure logikak bakarrik idatz dezake bertan.

**Ez da kontsultak dituen datu-base bat.** Orritik gako zehatz bat baino ezin da eskatu, edo aurrizki beraz hasten diren gako guztiak, ordena alfabetikoan. Horregatik, zure orriak egin beharko dituen galderak gakoen izenak aukeratzean erabakitzen dira:

```
count                       balio solte bat
post:00000042               zeroz betetako zenbakiak, zerrenda ordenan atera dadin
comment:00000042:00000003   habiaratua: 42. sarreraren iruzkinak "comment:00000042:" aurrizkiarekin hasten dira
member:w3f9a…               sarrera bat zorro bakoitzeko
vote:7:w3f9a…               «zorro honek egin al du dagoeneko?» irakurketa bakarrean
```

Bi arau praktiko. Ordena alfabetikoa denez, bete zenbakiak zeroekin: bestela, «10» «9» baino lehenago geratzen da. Eta datu berera bi bidetatik iritsi behar baduzu, gorde bi gako eragiketa berean.

**Biltegi gehigarriak.** Zure hainbat aplikazioren artean partekatutako biltegiak sor ditzakezu (egungo arauen arabera, 8 aplikazio gehienez biltegi bakoitzeko eta 8 biltegi aplikazio bakoitzeko) `store_create` eragiketarekin; terminaletik, `webchain store-create <app> [<app>…]`. Komisioaz aparte ordaintzen da: une honetan, {{tokens:storeCreate}}. `ctx.stores` eremuan agertzen dira.

**Sarearen egoera irakurtzea.** Zure logikak sarearen beraren biltegia **irakur** dezake (ez idatzi), `'root'` biltegi gisa pasatuz. Horrela, aplikazio batek, adibidez, stake-aren arabera bozkatzen utz dezake. Repositorioko berrien blogak (`examples/blog`) horrela egiten du:

```js
const root = (key) => db.get(key, 'root');
const power = (wallet) => root('staked:' + wallet) ?? 0;   // zorro horrek stake-an duena
const totalStake = () => root('staked_total') ?? 0;
```

Gogoan izan gako horien izenak sarearen arauen barne-xehetasun bat direla, eta arau berri batzuek alda litzaketela.

## Nortasuna eta baimenak

Web tradizional batek saio batetik abiatuta erabakitzen du nork zer egin dezakeen. Hemen sareak egitate bakar bat bermatzen du, modu absolutuan: zer zorrok sinatu zuen. Baimen guztiak datu hori zure logikak ezagutzen dituen beste batzuekin alderatzetik ateratzen dira.

- **Gauza bakoitza norena den:** gorde `ctx.sender` norbaitek sortzen duen datu bakoitzaren ondoan.
- **Administratzailearen ekintzak:** alderatu `ctx.sender` eta `ctx.owner`.

  ```js
  if (ctx.sender !== ctx.owner) fail('Only the publisher can open a poll.');
  ```

- **Bakoitzak berea bakarrik uki dezan:** sendoena da zorroa gakoaren parte izatea. Ez dago ezer egiaztatu beharrik: inork ezin du beste baten gakoa eraiki.

  ```js
  const key = (wallet, id) => 'note:' + wallet + ':' + String(id).padStart(6, '0');
  db.set(key(ctx.sender, id), { text: text.trim(), updated: ctx.time });
  ```

- **Ezer sekreturik ez.** Biltegia publikoa da. Ez gorde pasahitzik, gakorik, ezta datu pertsonalik ere. Datu pertsonalei buruz, ikus [Datu pertsonalak](16-datos-personales.md).

Orriak bisitariari galde diezaioke zer zorro erabiltzen duen (`wc.account()`), baina hori pertsonak dioena da, ez frogatu duen zerbait. Bista pertsonalizatzeko balio du, ez ezer babesteko. Benetako baimenak logikan egiaztatzen dira.

## Ordainketak

Eragiketa batek tokenak eraman ditzake erantsita. Ordena hau da:

1. Sinatzen duenak zenbatekoa bere zorroaren leihoan ikusten du, nabarmenduta, sinatu aurretik.
2. Sareak zenbateko hori zure aplikazioaren saldora mugitzen du zure logika exekutatu **aurretik**.
3. Zure logikak `ctx.value` eremuan ikusten du, eta erabaki egiten du.
4. Zure logikak eragiketa baztertzen badu (edo edozein arrazoirengatik huts egiten badu), **ordainketa ez da egiten**. Ez dago «kobratuta baina entregatu gabe» egoerarik.
5. Onartzen badu, ordainketa aplikazioaren saldoan geratzen da, zure logikak `pay` bidez bidaltzen duen arte.

Sarrera-kuota duen klub bat (`examples/club/logic.js` da, proiektuaren hainbat nodoko sarean probatzen dena):

```js
const PRICE = 2_000_000; // 2 token, gutxieneko unitateetan

export function join({ name }) {
  if (db.get('member:' + ctx.sender)) fail('Ya eres socio.');
  if (ctx.value < PRICE) fail('La cuota son 2 tokens.');
  pay(ctx.owner, ctx.value); // kuota appa argitaratu zuenaren zorrora doa
  const n = (db.get('count') ?? 0) + 1;
  db.set('count', n);
  db.set('member:' + ctx.sender, { n, name: String(name ?? '').slice(0, 30) || 'socio', since: ctx.time });
  return { member: n };
}
```

`pay` bidez bidaltzen ez duzuna aplikazioan geratzen da. Hori izan daiteke, hain zuzen, nahi duzuna: ordainketa saltzaileak bidalketa berretsi arte atxikitzen duen denda bat, edo itzultzen duena.

Aplikazio batetik besterako ordainketa batek saldoa ordaintzen dio, besterik ez: ez du bestean ezer exekutatzen.

## Determinismoa: erabili ezin dena

Balidatzaile guztiek emaitza zehatz-mehatz bera lortu behar dute, bakoitzak bere aldetik. Hori bermatzeko, zure logika JavaScript interprete itxi batean dabil, nodo guztietan berdin-berdina, eta makina bakoitzean emaitza desberdina eman lezakeen guztia kendu zaio.

- **Ez dago sarerik.** Ez dago `fetch`-ik. Kanpoko datu bat behar baduzu (prezio bat, emaitza bat), norbaitek biltegian idatzi behar du sinatutako eragiketa batekin.
- **Ez dago fitxategirik, tenporizadorerik, ezta modulurik ere.**

- **Nabigatzaile batek bai baina hemen falta diren gauzak:** ez dago `Intl`, `TextEncoder`, `crypto`, `URL` ez `atob`. `toLocaleString()` badago, baina hizkuntza-daturik gabe: zenbakia formaturik gabe itzultzen du.
- **Ez dago erloju propiorik.** `Date.now()` eta `new Date()` deiek blokearen ordua itzultzen dute, `ctx.time` bera. Blokez bloke egiten du aurrera, ez etengabe. Ordu-eremua beti UTC da.
- **Ez dago benetako zoririk.** `Math.random()` badabil, baina haren hazia bloketik ateratzen da: balidatzaile guztiek sekuentzia bera lortzen dute. Okerrago: hazia aurreko bloketik eta eragiketatik beretik abiatuta kalkulatzen da; beraz, **eragiketa bidaltzen duenak aldez aurretik kalkula dezake emaitza**, eta noiz eta nola bidali aukeratu; blokea proposatzen duenak, gainera, atzeratu egin dezake. Balio du jokoan ezer ez duen joko baterako; ez du balio norbaitek emaitzan interesa duenean.
- **Eragiketa bat osorik aplikatzen da, edo ez da aplikatzen.** Funtzioak `fail` deitzen badu, errore bat jaurtitzen badu edo bere konputazioa agortzen badu, haren aldaketetako bat ere ez da gordetzen, eta ez da ordainketarik gertatzen.

## Mugak eta kostuak

Bi muga mota daude. **Sarearen ezarpenak** direnak gaurko balioarekin agertzen dira hemen, eta bozketa bidez alda daitezke. Gainerakoak programak finkatzen ditu.

### Konputazioa

Eragiketa bakoitzak konputazio-unitateen gehieneko bat du eskura (une honetan, {{param:gasLimit}}). Agortzen baditu, `out_of_gas` errorearekin huts egiten du. Nola kontsumitzen diren programak finkatzen du:

| Zer | Unitateak |
| --- | --- |
| `db.get`, `balanceOf` | 5 bakoitzak |
| `db.del` | 5, gehi bat gako osoaren karaktere bakoitzeko (protokoloaren 5. bertsiotik aurrera; lehen, 5) |
| `db.set` | 5, gehi bat gako osoaren (biltegiaren identifikatzailea barne) eta JSON gisa idatzitako balioaren karaktere bakoitzeko |
| `emit` | 5, gehi bat oharraren karaktere bakoitzeko |
| `pay` | 200 |
| Interpretearen lana | 250 prozesu-tarte bakoitzeko (milaka batzuk instrukzio) |
| Testuetan bilatzea (`indexOf`, `includes`, `split`, `replace`, `match`…) | Horrez gain, testuaren eta bilatzen denaren tamainaren arabera |
| `return …`, `fail(código, detalle)` | Bat ordezkagirian geratzen denaren byte bakoitzeko (protokoloaren 5. bertsiotik aurrera; lehen, ezer ez). Hori ordaintzeko konputaziorik geratzen ez bada, eragiketak `out_of_gas` errorearekin huts egiten du eta xehetasuna galdu egiten da |

Diseinurako ondorioa argia da: **gorde eta itzuli gutxi eragiketa bakoitzean**. Eragiketa batek ezin du idatzi, guztira, mugak dituen unitateak baino karaktere gehiago (une honetan, {{param:gasLimit}}), ken gainerakoan gastatzen duena. Ez metatu zerrenda bat gako bakar baten barruan (gero eta gehiago kostatuko litzateke berridaztea), eta banatu handia dena hainbat eragiketatan.

### Sinatzen duenak ordaintzen duen komisioa

```
komisioa = oinarrizko komisioa + erabilitako konputazioa × konputazioaren prezioa + tamaina
tamaina  = eragiketak hartzen dituen KBak (gorantz biribilduta) × KB bakoitzeko prezioa
```

Gaur: oinarria {{tokens:baseFee}} da, konputazio-unitate bakoitzak {{tokens:gasPrice}} balio du, eta eragiketaren KB bakoitzak, {{tokens:storagePerKb}} (protokoloaren 5. bertsiotik aurrera; ziparen prezio bera). Tamaina eragiketa osoarena da, sinatzen den bezala: funtzioaren izena, pasatzen dizkiozun datuak eta sinadura, bytetan. Ez dago zure logikak egiten duenaren mende, eta ez da haren konputazio-mugatik ateratzen. Dena kobratzen da **zure logikak eragiketa baztertzen duenean ere**, balidatzaileek lana egin zutelako eta eragiketa liburuan geratu zelako. Horregatik komeni da agerikoa dena orrian egiaztatzea (eremu hutsak, testu luzeak) sinadura eskatu aurretik, eta eragiketa bakoitzean behar direnak baino datu gehiago ez bidaltzea.

Sinatzen duenak kasurik txarrenerako saldoa behar du (oinarria, konputazio-muga osoa eta tamaina), konputaziotik erabilitakoa bakarrik ordaintzen badu ere.

### Programak finkatzen dituen beste muga batzuk

| Muga | Balioa |
| --- | --- |
| Gako baten luzera | 256 karaktere |
| Balio baten tamaina | 64 KB |
| Funtzio baten emaitzaren tamaina | 16 KB (eta konputazioak uzten duena: protokoloaren 5. bertsiotik aurrera, unitate bat byte bakoitzeko) |
| Oharrak eragiketa bakoitzeko | 64, 1.024 karakterekoak |
| Eragiketa oso bat, bere datuekin eta sinadurarekin (zipa kontuan hartu gabe) | 32 KB (32.768 byte protokoloaren 5. bertsiotik aurrera; lehen, karaktere) |
| Habiaratze-mailak sarrerako datuetan eta emaitzan | 32 |
| Memoria | 1 MB baino gehiagoko erreserba bakar batek `out of memory` testuarekin huts egiten du; interpretea 64 MB-tik gora hazten bada, eragiketak `out_of_memory` errorearekin huts egiten du (horrelako eragiketa bat, gainera, motelegia izan ohi da: ikus denboraren defentsa, behean) |
| Zorro beraren eragiketak berrespenaren zain | 16 |
| Eragiketak bloke bakoitzeko | 100 |

Bada, gainera, sarearen araua ez den defentsa bat, nodo bakoitzarena baizik: zure aplikazioaren eragiketa batek benetako denbora gehiegi behar badu exekutatzeko, proposatzen duen nodoak ez du sartzen, eta zure aplikazioa minutu batzuez baztertzen du. Eragiketa hori ez da berrestera iristen (bidali zuenak `pending` jasotzen du), eta zure aplikazioaren hurrengoek `too_slow` jasotzen dute nodo horretan tarte horretan.

## Logika hainbat fitxategitan

```
my-app/
  logic/
    00-helpers.js     ← ordena alfabetikoan batzen dira
    orders.js
    catalogue.js
```

Zuzenean `logic/` karpetan dauden `.js` fitxategiak bakarrik hartzen dira kontuan, ez azpikarpetetakoak. Erroan `logic.js` bat ere badago, haiekin batzen da.

## Logikaren bertsio berri bat argitaratzea

Bertsio berri batek orria eta logika ordezkatzen ditu, eta **biltegia ukitu gabe uzten du**. Ez dago migrazio-urratsik: aurreko bertsioak gorde zuenak hor jarraitzen du, zeukan formarekin, eta logika berriak hura irakurtzen jakin behar du. Ohiko eredua datu bakoitza ukitzen den lehen aldian bihurtzea da. (Zati hau webeko gidatik dator; aurrekoak ez bezala, ez da proiektuaren proba automatikoen parte.)

```js
// A new version keeps the same data. Read old shapes and write the new one as you go.
export function rename({ name }) {
  const me = db.get('member:' + ctx.sender);
  if (!me) fail('You are not a member.');
  const v2 = typeof me === 'number' ? { since: me, name: '' } : me;      // version 1 stored just a date
  db.set('member:' + ctx.sender, { ...v2, name: String(name).slice(0, 40) });
}
```

Zure aplikazioa erabiltzen duenari eragiten dion muga ezagun bat: eragiketa batek ez du finkatzen zein kode-bertsiotara doan. Aplikazio baten titularrak kodea alda dezake norbaitek eragiketa bat prestatzen duenetik hura exekutatzen den arte.

**Hurrengoa:** [Weba, sinadura eta APIa](22-la-web-y-la-api.md)

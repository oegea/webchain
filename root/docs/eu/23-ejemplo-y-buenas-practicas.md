# Adibide oso bat, ohiko akatsak eta egiaztapen-zerrenda

**Norentzat da:** aplikazio bat nola dabilen irakurri duenarentzat, berea idatzi aurretik oso-osorik ikusi nahi badu, hasieratik amaierara.

**Zer komeni den aurretik irakurrita izatea:** [Eredua](20-desarrolladores.md), [Logika](21-la-logica.md) eta [Weba, sinadura eta APIa](22-la-web-y-la-api.md).

## Bisita-liburu bat, osorik

Repositorioko `examples/guestbook` aplikazioa da, bere horretan. Proiektuaren proba-sortak lau nodoko benetako sare batean argitaratzen du, izen bat jartzen dio eta nodo guztiek berdin zerbitzatzen dutela egiaztatzen du.

Gauza bakarra egiten du: zorro bakoitzak sinadura bat utz dezake, behin bakarrik.

### `app.json`

```json
{
  "title": "Libro de visitas",
  "description": "Deja tu firma. Una por wallet, y queda para siempre.",
  "icon": "icon.svg",
  "color": "#4f46e5"
}
```

Aplikazioa direktorioan eta sinatzeko leihoan agertzen den fitxa da. `icon.svg` karpetako beste fitxategi bat da.

Ohar bat deskribapenari buruz: «queda para siempre» (betiko geratzen da) dio adibide honek, baina ez da zehatza. Stake-a dutenek datu bat kendu edo ezaba dezakete. Zurea idazten duzunean, ez agindu iraunkortasunik.

### `logic.js`

```js
// Bisita-liburuaren logika. Balidatzaile guztiek exekutatzen dute sinadura bakoitzarekin;
// errore bat jaurtitzen badu, ez da ezer idazten. ctx.sender sinatzen duen zorroa da.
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

Lerroz lerro:

- **Lehen bi egiaztapenek** iristen denaren mota eta tamaina balidatzen dituzte. Datuak kanpotik datoz, eta edozer izan daitezke; orriak ere mugatzen du luzera, baina orria edonork alda dezake. Benetako hesia hau da.
- **`db.get('by:' + ctx.sender)`** deiak «zorro honek sinatu du dagoeneko?» galderari irakurketa bakar batekin erantzuten dio, zorroa gakoaren parte delako. Ez dago ezer zeharkatu beharrik.
- **`count`** kontagailua da. Logikak ezin dituenez gakoak zerrendatu, kontua aparteko gako batean darama.
- **`'entry:' + String(n).padStart(8, '0')`** adierazpenak zenbakia zeroekin betetzen du, zerrenda ordenan atera dadin: `entry:00000001`, `entry:00000002`…
- **`String(name ?? 'anónimo').slice(0, 40)`** adierazpenak onartzen du izenik ez etortzea, eta moztu egiten du.
- **`time: ctx.time`** blokearen ordua gordetzen du. Ez dago beste erlojurik.
- **`return { entry: n }`** orrira iristen da `receipt.result` eremuan.

Guztira hiru gako txiki idazten ditu: konputazio-mugatik oso behera.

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
      const receipt = await wc.request('sign', data); // logikak (logic.js) erabakitzen du onartzen den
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

Begiratu beharrekoa:

- **Dena fitxategi batean dago**: estiloak eta scripta barruan doaz. Karpeta bereko aparteko fitxategietan joan litezke; orriak ezin duena da saretik kanpoko ezer kargatu.
- **`import * as wc from '/_/client.js'`** da `/` karaktereaz hasten den bide bakarra: nodoak zerbitzatzen duen liburutegia da.
- **`load()`** funtzioak `wc.list('entry:')` bidez irakurtzen du. Doakoa da, eta zorrorik gabe badabil.
- **Datuak `textContent` bidez txertatzen dira**, inoiz ez HTML gisa. `innerHTML` bakarra egileak idatzitako testu finko bat da.
- **`wc.request('sign', data)`** zuzenean deitzen da formularioaren bidalketatik, erabiltzailearen ekintza bat baita: horrela nabigatzaileak leihoa irekitzen uzten du.
- **`if (!receipt.ok) throw new Error(receipt.error)`**: logikak `fail` deiari pasatu zion testua `receipt.error` eremuan iristen da.
- **`catch` blokeak** jasotzen du, halaber, pertsonak leihoa ixtea edo nabigatzaileak blokeatzea.

**Repositorioko adibideak ez du betetzen amaierako egiaztapen-zerrendako puntu bat: ez ditu kendutako sarrerak tratatzen.** Adibidea kopiatzen baduzu, ordezkatu `load()` bertsio honekin, honek bai egiten baitu. Gida honetarako idatzitako zuzenketa bat da: ez dago repositorioan, ezta haren probetan ere.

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

**Jatorrizko adibideak egiten ez dituen beste bi gauza:**

- **Ez ditu kendutako sarrerak tratatzen.** Stake-a dutenek sinadura bat kentzen badute, `value: null` duela iritsiko da, eta `value.msg` adierazpenak errore bat emango du. Zuzena `hidden` aurretik egiaztatzea da, [Weba, sinadura eta APIa](22-la-web-y-la-api.md) orrian azaltzen den bezala.
- **Lehen 200 sarrerak bakarrik irakurtzen ditu** (`wc.list` deiaren berezko muga). Sinadura gehiagorekin, gehiago eskatu beharko litzateke, edo aurrizkiekin orrikatu.

### Argitaratzea

```sh
webchain deploy examples/guestbook
webchain name rent guestbook --days 30 --auto
webchain name point guestbook s1f…        # deploy aginduak inprimatu zuen identifikatzailea
```

Eta `nodo/guestbook/` bidean irekitzen da.

## Ohiko akatsak

Bidalketa-erroreak (`bad_tx`, `cannot_pay_fee`, `bad_nonce`…) pertsonak zorroaren leihoan ikusten ditu `wc.request` erabiltzen baduzu; zure orriak ordezkagiria, `cancelled`, `not_signed`, `popup_blocked` edo `root_not_allowed` baino ez du jasotzen. Salbuespen gisa iristen zaizkizu APIa, `node.call` edo terminala erabiltzen baduzu.

**Zorroaren leihoa ez da irekitzen (`popup_blocked`).** `wc.request` ez zen zuzenean klik batetik deitu. Lehenago beste eragiketa baten zain egoten denean gertatu ohi da (beste zerbaiten `await`). Deitu lehenik `wc.request`, eta egin gainerakoa ondoren.

**Eragiketa guztiek `unsupported keyword: export` errorearekin huts egiten dute** (edo beste sintaxi-errore batekin). Logikan bada lerro baten hasieran eta koskarik gabe dagoen `export function nombre(…)` ez den `export` bat (`export const`, `export async function`, `export default`), edo `import` bat. Argitaratzeak ez du hautematen: zipa argitaratu eta kobratu egiten da, eta gero denak huts egiten du. Probatu beti eragiketa bat argitaratu ondoren.

**`no_method`.** Logikak ez du izen hori duen `export function`-ik.

**`bad_tx` eragiketa bat eskatzean.** Eragiketaren izena ez da letra xehez hasten, edo `_` karaktereaz hasten da: nodoak exekutatu aurretik baztertzen du.

**`async_logic`.** Funtzioak promesa bat itzuli zuen. Logika sinkronoa da.

**`out_of_gas`.** Eragiketak gehiegi gordetzen du aldi berean, edo zerrenda luze bat zeharkatzen edo berridazten du. Ohikoena gako bakar baten barruan hazten den zerrenda bat da: eragiketa bakoitzak oso-osorik berridazten du, eta gero eta gehiago kostatzen da. Erabili gako bat elementu bakoitzeko. Eragiketak asko itzultzen badu ere gertatzen da: protokoloaren 5. bertsiotik aurrera, emaitzak konputazio-unitate bat kontsumitzen du byte bakoitzeko.

**Zerrenda desordenatuta ateratzen da.** Gakoetako zenbakiak ez daude zeroekin beteta.

**Bide bat ez da kargatzen.** `/` karaktereaz hasten da, eta nodora apuntatzen du zure aplikaziora beharrean. Erabili bide erlatiboak.

**Kanpoko irudi bat, letra-tipo bat edo script bat ez da kargatzen.** Orriak nodoarekin bakarrik hitz egin dezake. Sartu karpetan.

**`localStorage`-k huts egiten du.** Ez dago eskuragarri: orria isolatuta dabil. Gorde sarearen biltegian iraun behar duena, eta memorian gainerakoa.

**«Kobratu dut eta ez dut entregatu».** Ezin da eragiketa baten barruan gertatu: kobratzea eta entregatzea eragiketa bera dira, eta logikak baztertzen badu, ordainketa ez da egiten. Gerta daitekeena da zure logikak ordainketa onartzea eta `pay` bidez **bidaltzea ahaztea**: orduan aplikazioaren saldoan geratzen da. Idatzi eragiketa bat titularrak atera ahal izan dezan.

**Pertsonak «Ez sinatu» sakatzen du edo leihoa ixten du.** `wc.request` deiak `not_signed` edo `cancelled` kodearekin baztertzen du. Ia beti esan nahi du ez dela ezer gertatu sarean, eta ohikoena errorerik ez erakustea da. Salbuespen bat dago: pertsonak sinatu bazuen eta nodoak 20 segundoan berretsi ez bazuen, leihoak errorea erakusten du eta irekita jarraitzen du; ixtean zure orriak `cancelled` jasotzen du, baina eragiketa bidalita dago jada, eta geroago berretsi daiteke. `cancelled` baten ondoren, irakurri berriro datuak ezer egin gabekotzat jo aurretik.

**`cannot_pay_fee` saldo «nahikoarekin».** Saldoa behar da komisioaren kasurik txarrenerako (eragiketaren tamaina barne), gehi erantsitako ordainketarako, gero gutxiago kobratzen bada ere. `detail.need` eremuak esaten du zenbat.

**`bad_nonce`.** Zorro beraren bi eragiketa gurutzatu egin dira. Saiatu berriro.

**Idatzi nuen datua ez da agertzen.** Begiratu `receipt.ok`. Huts egindako eragiketa batek ere ordezkagiri bat itzultzen du.

**Nire logika berriak ez ditu datu zaharrak ulertzen.** Bertsio bat argitaratzeak ez du ezer migratzen. Irakurri forma zaharrak, eta bihurtu ukitzean.

## Segurtasuneko jardunbide egokiak

**Logikan:**

- **Balidatu sartzen den guztia**: mota, tamaina eta tartea, funtzio bakoitzean. Inork saltatu ezin duen hesi bakarra da.
- **Baimenak, `ctx.sender` erabiliz.** Inoiz ez orriak bidaltzen duen datu batekin.
- **Sartu zorroa gakoan** datu bat pertsona batena denean. Zailagoa da horrela oker egitea, ondoren egiaztatuz baino.
- **Ezer sekreturik ez biltegian.** Publikoa da, eta publikoak dira eragiketa bakoitzaren datuak ere.
- **Mugatu hazten den guztia.** Elementuen gehieneko bat zorro bakoitzeko, gehieneko tamaina bat testu bakoitzeko. Pertsona batek mugarik gabe haz dezakeena norbaitek erabiliko du gainerakoen eragiketak konputaziorik gabe gera daitezen. Ez egin inoiz begizta bat beste batek tamaina erabakitzen duen bilduma baten gainean.
- **Kobratzen baduzu, egiaztatu `ctx.value`** prezioaren aurka logikaren barruan, eta erabaki zer gertatzen den gehiegi iristen bada.
- **Ez erabili `Math.random()` zerbait jokoan dagoen lekuan.** Eragiketa sinatzen duenak emaitza kalkula dezake bidali aurretik.
- **Jarri galga errepika daitekeenari.** Komisioak galgatzen du jada, baina gaur txikia da. Erantsitako gutxieneko ordainketa batek edo zorro bakoitzeko itxaronaldi batek laguntzen dute.
- **Eman titularrari bere aplikazioko edukia kentzeko modu bat.** Sarearen bozketa baten mende ez egoteko modurik onena da.

**Orrian:**

- **Txertatu beti testu gisa** (`textContent`), inoiz ez HTML gisa. Irakurtzen duzuna ezezagunek idatzi zuten.
- **Onartu `hidden: true` eta `value: null` duten sarrerak.**
- **Ez eskatu 24 hitzak, ezta pasahitza ere.** Zure orriak ez ditu ezertarako behar: sinadura zorroaren leihoan gertatzen da. Haiek eskatzen dituen aplikazio bat lapurtu nahian dabil.
- **Egiaztatu agerikoa dena sinadura eskatu aurretik**, huts egingo duen eragiketa batengatik komisiorik ordainarazi ez dadin.

**Argitaratzean:**

- **Erabili zorro dedikatu bat** argitaratzeko, saldo txikikoa, zure tokenak gordetzen dituenaz bestelakoa.
- **Gorde ondo haren gakoa.** Hura daukanak zure aplikazioaren bertsio berri bat argitara dezake, beste logika batekin, eta aplikazioak duen saldoa mugitu.
- **Gogoan izan zure erabiltzaileak zutaz fidatzen direla.** Kodea publikoa da eta edonork irakur dezake, baina nahi duzunean alda dezakezu. Esan ezazu, zure aplikazioak ordainketak kudeatzen baditu.

## Argitaratu aurreko egiaztapen-zerrenda

- Funtzio bakoitzak jasotzen dituen datu guztien mota eta tamaina egiaztatzen ditu.
- Baimen oro logikan egiaztatzen da `ctx.sender` erabiliz.
- Ez da ezer sekreturik edo pertsonalik gordetzen.
- Orriak datuak testu gisa txertatzen ditu, eta kendutako sarrerak onartzen ditu.
- Eragiketa batek ere ez du asko gordetzen, eta zerrenda bat ere ez da hazten gako bakar baten barruan.
- Aplikazioak kobratzen badu, probatu duzu logikak baztertzen duen kasua, eta ikusi duzu ordainketa ez dela egiten.
- Ez dago sarearen ezarpenen zifrarik eskuz idatzita: `wc.status()` deitik irakurtzen dira.
- `app.json` bat dakar, tituluarekin, deskribapenarekin eta ikonoarekin.
- Sare lokal batean probatu duzu, martxan dagoen sarean argitaratu aurretik.

**Hurrengoa:** [Nodo bat instalatzea eta mantentzea](24-operar-un-nodo.md)

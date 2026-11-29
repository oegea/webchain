# Garatzaileentzako gida: eredua

**Norentzat da:** HTML eta JavaScript erabiliz web orri bat egiten dakienarentzat, sarean aplikazio bat argitaratu nahi badu.

**Zer komeni den aurretik irakurrita izatea:** [Zer da webchain](01-que-es.md). Kostuen zergatia interesatzen bazaizu, [Nola dabilen sarea](11-como-funciona.md).

Gidak lau orri ditu:

1. **Eredua** (hau): zer den hemen aplikazio bat, zer daraman barruan eta nola probatu.
2. [Logika](21-la-logica.md): balidatzaileek exekutatzen duten kodea.
3. [Weba, sinadura eta APIa](22-la-web-y-la-api.md): orria, nola eskatzen duen sinatzeko, HTTP APIa, izenak, domeinuak eta argitaratzea.
4. [Adibide oso bat, ohiko akatsak eta egiaztapen-zerrenda](23-ejemplo-y-buenas-practicas.md).

Horrez gain, bada laburpen trinko bat ingelesez, AAko agenteentzat pentsatua: [`llms.txt`](../llms.txt).

Webeko gidatik hartutako adibideak ingelesez daude; repositorioko `examples/` karpetakoak (kluba, bisita-liburua), gaztelaniaz, han dauden bezala. Orri hauetan «aplikazioa» eta «zerbitzua» gauza bera dira, «eragiketa» eta «metodoa» bezalaxe.

## Bost hitz hasi aurretik

| Hitza | Zer den |
| --- | --- |
| **Biltegia** | Aplikazio batek bere datuak gordetzen dituen gako–balio bikoteen zerrenda. Publikoa da. |
| **Identifikatzailea** | Aplikazio batena `s` letraz hasten da; haren biltegiarena, `d` letraz. |
| **Titularra** | Aplikazioa argitaratu zuen zorroa. |
| **Ordezkagiria** | Sareak eragiketa bat exekutatu ondoren itzultzen duena: ondo joan zen, emaitza, eta zenbat kostatu zen. |
| **Gutxieneko unitateak** | Zenbatekoak beti zenbaki osotan doaz: 1 token = 1.000.000 unitate. |

## Eredu mentala

Atzean zerbitzari bat duten webak egitetik bazatoz, hiru ideia aldatu behar dira.

**Ez dago zure zerbitzaririk.** Aplikazio bat sarearen liburuan gordetzen den zip fitxategi bat da. Barruan bi gauza daramatza:

- **Orriak**: HTML, CSS, JavaScript, irudiak. Nodoek bere horretan ematen dizkiote bisitatzen duenaren nabigatzaileari. Ez dute zure orriko ezer exekutatzen.
- **Logika** (aukerakoa): zure aplikazioaren arauak dituen JavaScript fitxategi bat. Hau bai, nodoek exekutatzen dute, baina kutxa itxi baten barruan: sarerik gabe, fitxategirik gabe, erloju propiorik gabe. Egin dezakeen gauza bakarra zure aplikazioaren datu-biltegian irakurtzea eta idaztea da, eta aplikazioak dituen tokenak mugitzea.

**Ez dago saiorik, ezta erabiltzaile-konturik ere.** Zure aplikazioa erabiltzen duena bere zorroarekin identifikatzen da, eta zorro hori bera da aplikazio guztietan. Ez duzu pasahitzik edo helbide elektronikorik gordetzen. Sareak bermatzen dizun gauza bakarra da **zer zorrok sinatu zuen eragiketa bakoitza**, eta horrekin eraikitzen da gainerako guztia.

**Irakurtzea eta idaztea oso gauza desberdinak dira.**

| | Irakurri | Idatzi |
| --- | --- | --- |
| Nork egiten du | Zure orriak, nodoari galdetuz | Zure logikak, balidatzaile guztiek exekutatuta |
| Kostua | Ezer ez | Komisio bat, sinatzen duenak ordaintzen duena |
| Zenbat behar du | Web eskaera batek adina | Blokea behin betikoa izan arte |
| Zorroa behar da | Ez | Bai |

Zure orriak ezin du biltegian idatzi. Sinatzen duenaren izenean, zure logikako funtzio bat exekuta dadin eskatu baino ezin du egin. Funtzio horrek erabakitzen du.

Horrek egiten ditu datuak fidagarri: edonork alda dezake zure orria bere nabigatzailean, baina inork ezin du aldatu balidatzaileek exekutatzen duten logika, haren titularrak izan ezik, eta hark ere bertsio berri bat argitaratuz bakarrik, bistan geratzen dena.

**Dena da publikoa.** Biltegia edonork irakur dezake. Ez gorde ezer sekreturik, ezta pertsonalik ere.

## Zer daraman zipak

```
my-app/
  index.html      ← orria
  logic.js        ← arauak (aukerakoa)
  app.json        ← izenburua, deskribapena, ikonoa eta kolorea (aukerakoa)
  app.js, style.css, logo.svg ...
```

- **`index.html`** aplikazioa irekitzen duenari ematen zaiona da. Behar dituen fitxategi guztiak eraman ditzake berarekin.
- **`logic.js`** fitxategiak kanpotik eska daitezkeen funtzioak ditu. Fitxategi bakar baten ordez, `logic/` karpeta bat erabil dezakezu hainbat `.js` fitxategirekin: izenaren ordena alfabetikoan batzen dira.
- **`app.json`** aurkezteko bakarrik da. Hauek onartzen ditu: `title` (40 karaktere gehienez), `description` (160 gehienez), `icon` (zip bereko irudi-fitxategi bat) eta `color` (`#rrggbb`). Dena da aukerakoa.

Zipak `index.html`, logika edo biak ekarri behar ditu. Aplikazio bat orria soilik izan daiteke (web estatiko bat) edo logika soilik (beste web edo programa batzuek erabiltzen duten zerbitzu bat).

Ziparen mugak: gehienez 500 fitxategi; gehieneko tamaina konprimitua sarearen ezarpen bat da (une honetan, {{param:maxZipKb}} KB); eta ezin da ireki bere tamaina konprimituaren hogei halako baino gehiagora (gehi 1 MB), ezta guztira 64 MB baino gehiagora ere.

## Aplikaziorik txikiena

Edonork igo dezakeen kontagailu bat. Bi fitxategi dira. Adibide hau webak berak dakarren gidakoa da, eta haren logika proiektuaren proba-sortan exekutatzen da.

`my-app/index.html`:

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

`my-app/logic.js`:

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

Zer gertatzen den norbaitek botoia sakatzen duenean:

1. Orriak `wc.request('add', { by: 1 })` deitzen du.
2. Zorroaren leiho bat irekitzen da; nodoarena da, ez zure aplikazioarena. Pertsonak zer eskatzen zaion ikusten du, eta sinatu egiten du.
3. Eragiketa sarera doa. Balidatzaile batek bloke batean sartzen du; guztiek `add({ by: 1 })` exekutatzen dute, eta emaitza bera ematen diela egiaztatzen dute.
4. Blokea behin betikoa denean, `wc.request` deiak **ordezkagiria** itzultzen du: ondo joan zen, zure funtzioak zer itzuli zuen eta nork sinatu zuen.
5. Orriak berriro irakurtzen du guztizkoa.

## Zure makinan probatzea

Garatzeko ez dago benetako sareko tokenik gastatu beharrik. Nodo bakarreko sare oso bat altxa dezakezu zure ordenagailuan, eta hango token guztiak zureak dira.

Baldintza: Node.js 22.7 edo berriagoa.

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain init            # sare berri bat zure makinan; pasahitz bat aukeratzeko eskatzen dizu
webchain start           # http://localhost:8080 irekitzen du
```

Ondoren, ordena honetan:

**1. Argitaratu zure karpeta.** Ireki beste terminal bat, sartu `webchain` karpetan eta errepikatu `alias` lerroa (idatzi zen terminalean bakarrik balio du). Sinatzen duten aginduek `init` egitean aukeratu zenuen pasahitza eskatzen dizute. Aplikazioak berehala erantzuten du `http://localhost:8080/<identificador>/` helbidean; izen bat jartzea aukerakoa da. Terminalik gabe ere argitara dezakezu: `http://localhost:8080` helbidean, **Appak** atalean, arrastatu karpeta.

```sh
webchain deploy ../my-app                # aplikazioaren identifikatzailea inprimatzen du (s letraz hasten da)
webchain name rent my-app --days 30
webchain name point my-app s1f…          # deploy aginduak inprimatu zuen identifikatzailea
```

Aginduek sare lokal horretako zorro sortzailearekin sinatzen dute, `--from` bidez besterik adierazten ez baduzu.

**2. Izan saldoa duen zorro bat nabigatzailean.** Hori gabe, zure aplikazioko botoia sakatzean sinatzeko leihoa irekitzen da, eta ez dago zerekin sinatu. Terminalean, `webchain wallet export founder` aginduak zorro sortzailearen gako pribatua erakusten du. `http://localhost:8080` helbidean, sakatu **Badaukat bat → Gako pribatu bat** eta itsatsi. (Nabigatzaile horrek dagoeneko zorroak baditu: sakatu zure zorroa, goian, **Zure zorroak** irekitzeko, eta erabili **Gehitu gako pribatuarekin**.)

**3. Ireki aplikazioa**: `http://localhost:8080/my-app/`, eta sakatu botoia.

**4. Aldatu eta argitaratu berriro.** Aldaketa bakoitza, orriarena edo estiloena ere bai, argitalpen berri bat da:

```sh
webchain deploy ../my-app --update s1f…
```

Eta birkargatu. Aplikazioak ordurako gordeta zituen datuak mantendu egiten dira bertsio batetik bestera.

Ezin duzu `index.html` zuzenean diskotik ireki probatzeko: orriak `/_/client.js` inportatzen du, eta hori nodo batek zerbitzatuta bakarrik existitzen da. Aldi bakoitzean argitaratu gabe maketatzeko, lan egin probako datuekin eta utzi inportazioa amaierarako.

## Zure erabiltzaileek tokenak behar dituzte

Web arruntak egitetik datorrenaren lehen galdera da, eta erantzunak diseinua baldintzatzen du:

- **Irakurtzea librea da.** Zure aplikazioa bisitatzen duenak oso-osorik ikusten du, zorrorik eta tokenik gabe.
- **Idaztea sinatzen duenak ordaintzen du.** Komisioa beti eragiketa sinatzen duen zorrotik ateratzen da. Zure aplikazioak ezin du bere erabiltzaileen ordez ordaindu.
- **Zorrorik ez duenak**, sinadura eskatzen duen botoi bat sakatzen badu, sarearen leihoa ikusten du, oraindik zorrorik ez duela esanez, hura sortzeko esteka batekin.
- **Nondik ateratzen dituzten tokenak:** bidaltzen dizkien norbaitengandik. Zuk zeuk bidal diezazkiekezu, eta zure logikak zorro bati ordain diezaioke `pay` bidez aplikazioaren saldotik. Tokena ez da saltzen: doan ematen zaio sarea probatzeko eskatzen duenari ([Lehen urratsak](05-primeros-pasos.md)).

Diseinatu pentsatuz zure bisitari gehienek irakurri besterik ez dutela egingo.

**Zenbat kontsumitzen duen martxan dagoen sarean, gaurko ezarpenekin:** argitaratzeak {{tokens:storagePerKb}} balio du ziparen KB bakoitzeko (goiko kontagailuak 1 KB baino gutxiago hartzen du); 5 eta 7 karaktere arteko izen batek, {{tokens:nameMid}} eguneko; eta botoiaren sakatze bakoitzak, {{fee:300}} inguru, {{maxfee:app}} libre izanda. Argitaratzeko, gainera, {{maxfee:transfer}} izan behar dira libre. Zifra horiek 1 KB baino gutxiagoko eragiketa batenak dira; protokoloaren 5. bertsiotik aurrera, zure aplikazioak datu asko bidaltzen baditu eragiketa batean, KB gehigarri bakoitzak {{tokens:storagePerKb}} gehiago kontsumitzen du.

**Paketatzaile bat erabiltzen baduzu** (Vite eta antzekoak), markatu `/_/client.js` kanpoko gisa: nodoak zerbitzatzen du, eta ez du zure paketean sartu behar.

## Aurrera jarraitu aurretik jakitea komeni dena

- **Argitaratutako aplikazio baten kodea publikoa da**, eta liburuan geratzen da bere hatz-markarekin. Edonork egiazta dezake sareak zehazki zer kode exekutatzen duen.
- **Aplikazio bat argitaratu zuen zorroak bakarrik argitara dezake bertsio berri bat.**
- **Ez dago argitalpena kentzeko eragiketarik.** Edukirik gabeko bertsio berri bat argitara dezakezu, eta haren izena hara apuntatzeari utzi, baina aurreko bertsioek liburuan jarraitzen dute. Nodoek indarrean dagoen bertsioaren zipa eta aurrekoarena gordetzen dituzte; zaharragoenetatik aztarna bakarrik. Ez hartu ezabatzetzat: liburua lehenago kopiatu zuenak gorde ditzake.
- **Sareak edukia kendu edo ezaba dezake.** Stake-a dutenek bozka dezakete aplikazio bat edo haren datu bat zerbitzatzeari uztea, eta kasu larrietan ezabatzea. Zure aplikazioak hori jasan behar du; [Weba, sinadura eta APIa](22-la-web-y-la-api.md) orrian azaltzen da. Zergatia [Zergatik existitzen den eta zer defendatzen duen](10-valores.md) orrian dago.
- **Sarearen ezarpenak aldatu egiten dira.** Komisioak, prezioak eta hainbat muga bozketa batek alda ditzake. Ez idatzi eskuz zure kodean: irakurri nodotik (`wc.status()` deiak indarrean daudenak itzultzen ditu `params` eremuan).
- **Software esperimentala da.** Ez eraiki haren gainean galtzea onartu ezin duzun ezer.

**Hurrengoa:** [Logika](21-la-logica.md)

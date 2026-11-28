# Nodo bat instalatzea eta mantentzea

**Norentzat da:** nodo bat makina batean instalatu eta martxan mantenduko duenarentzat: agindu zehatzak, diskoan zer geratzen den eta zerbait aldatzen denean zer egin.

**Zer komeni den aurretik irakurrita izatea:** [Balidatzaile izatea](13-ser-validador.md); hark azaltzen du zer den balidatzea, zer jasotzen den eta zer arriskatzen den. Orri honek ez du hori errepikatzen: alde praktikoa da. Nodoak barrutik zer egiten duen ulertzeko, [Nola dabilen sarea](11-como-funciona.md).

Jarraian datorren guztia `webchain` programarekin egiten da, terminal batetik. `webchain --help` aginduak agindu guztiak erakusten ditu, eta `--lang` aukerak mezuen hizkuntza aldatzen du.

## Zer behar den

- **Modu egonkorrean piztuta dagoen makina bat**, Interneteko konexioarekin. Proiektuak ez du memoriari edo diskoari buruzko zifrarik argitaratu. Abiatzean, nodoak liburu osoa exekutatzen du berriro; beraz, beharrak sarearen erabilerarekin batera hazten dira.
- **Node.js 22.7 edo berriagoa**, `npm` barne.
- **`git`**, programa deskargatzeko eta eskuz eguneratzeko.
- **Gainerakoak iristeko moduko ataka bat.** Berez, nodoak 8080 atakan entzuten du.
- **Domeinu bat**, konexio segurua (HTTPS) nahi baduzu. Orduan nodoak 80 eta 443 atakak erabiltzen ditu.
- **Nodoarentzat bakarrik den sistemako erabiltzaile bat.** Ez da nahitaezkoa, baina zuhurrena da: programa bere kabuz eguneratzen da (beherago), eta instalatzen duena erabiltzaile horren baimenekin exekutatzen da.

## Programa eskuratzea

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain --version
```

Deskargatu repositorio osoa, `--depth` gabe. Git kopia baten bertsioa repositorioaren aldaketa kopuruarekin kalkulatzen da, eta kopia moztu batek gutxiago zenbatzen ditu.

Hasieratik jakitea komeni den bi gauza:

- **Nodoaren direktorioa.** Nodoak gordetzen duen guztia (gakoak, konfigurazioa, liburua) direktorio batean dago. Berez `.webchain` da, agindua exekutatzen duzun karpetaren barruan. Beste leku batean nahi baduzu, gehitu `--dir <ruta>` agindu **guztiei**. Orri honetan ez da idazten.
- **Goiko `alias` horrek** programaren karpetaren barruan eta terminalaren saio horretan bakarrik balio du.

## Lehendik dagoen sare batera batzea

```sh
webchain join https://a-node-of-the-network.example --url https://your-node.example
```

`join` aginduak sarearen hasierako datuak eskatzen dizkio nodo horri, zure nodoaren gakoa sortzen du eta direktorioa prest uzten du. Ez du ezer abiarazten. Amaitzean **nodoaren helbidea** erakusten du (`w` letraz hasten da): haren nortasuna da, eta helbide horretan jartzen da stake-a.

| Aukera | Zertarako |
| --- | --- |
| `--url <dirección>` | Gainerakoak zure nodora iristeko erabiliko duten helbide publikoa. Ematen ez baduzu, `http://localhost:<puerto>` geratzen da, eta horrek makina berean probak egiteko bakarrik balio du. |
| `--port <número>` | Zein atakan entzuten duen. Berez, 8080. |
| `--dir <ruta>` | Nodoaren direktorioa. Berez, `.webchain`. |

## Sare berri bat sortzea

Soilik **zurea** den sare bat nahi baduzu, bereizia, adibidez probak egiteko. Sare propio bat sortzeak ez du beste inongo sareren tokenik edo stake-rik ematen.

```sh
webchain init --token "Credit" --symbol CRED
```

`init` aginduak sarearen hasiera, lehen nodoa (dagoeneko balidatzen duena) eta **zorro sortzailea** sortzen ditu; zorro hori token guztiekin jaiotzen da.

| Aukera | Zertarako |
| --- | --- |
| `--token "<nombre>"` | Tokenaren izena. |
| `--symbol <SÍMBOLO>` | Haren ikurra: 2tik 8ra letra edo zifra. |
| `--supply <cantidad>` | Zenbat tokenekin jaiotzen den sarea. Berez, 100000000. |
| `--stake <cantidad>` | Horietatik zenbat jaiotzen diren stake-an lehen nodoan. Berez, sarea jaiotzean balidatzeko ezarrita duen gutxienekoa. |
| `--port`, `--url`, `--dir` | `join` aginduan bezala. |

Hasieran zorro sortzaileak bakarrik erabakitzen du: hasierako stake guztia berea da. Sarea abiatu ondoren, nodoak ez du haren beharrik. Gorde haren gakoa makinatik kanpo (`webchain wallet export founder`) eta kendu makinatik `wallets/founder.json` fitxategia.

## Zer geratzen den nodoaren direktorioan

| Fitxategia edo karpeta | Zer den |
| --- | --- |
| `node.json` | Nodoaren gakoa, zure pasahitzarekin zifratuta. Harekin sinatzen ditu blokeak. |
| `wallets/` | Direktorio honetan gordetako beste zorro batzuk, modu berean zifratuta. `init` erabiliz gero, hemen dago `founder.json`. |
| `config.json` | Nodo **honen** konfigurazioa: ataka, helbidea, ezagutzen dituen nodoak, eguneratze automatikoa, HTTPS eta blokeo-zerrenda lokala. |
| `genesis.json` | Sarearen hasiera. Berdina da sare bereko nodo guztietan. |
| `blocks.jsonl` | Liburua: bloke bat lerroko, bere sinadurekin. |
| `blobs/` | Argitaratutako aplikazioen fitxategiak. |
| `votes.log` | Nodo honek sinatu duena. Gauza bera bi aldiz sinatzea eragozten dio. |
| `lock.<n>` | Direktorio honekin nodo bat martxan dagoela adierazten du. Programak kudeatzen du. |
| `node.log` | Nodoaren erregistroa, atzeko planoan dabilenean. |
| `software/` | Eguneratze automatikoak instalatutako bertsioak. |
| `certs/` | HTTPS ziurtagiriak, aktibatzen baduzu. |
| `repair.json` | Soilik nodoak bere burua konpondu behar izan badu, adar batean bakarrik geratu ondoren. |

Gakoak, konfigurazioa eta liburua nodoa exekutatzen duen erabiltzaileak bakarrik irakurtzeko moduan sortzen dira.

## Gakoen pasahitza

Direktorio batean gako bat sortzen duzun lehen aldian (`init`, `join` edo `wallet new`), programak **pasahitz bat aukeratzeko** eskatzen dizu: bi aldiz, teklatzen duzuna erakutsi gabe, eta 8 karaktere edo gehiagokoa. Harekin zifratzen dira direktorio horretako gako pribatu guztiak. Diskoan helbidea bakarrik geratzen da irakurgarri.

Gako bat behar den bakoitzean eskatzen da berriro: nodoa abiarazteko, eragiketa bat sinatzeko eta gako bat esportatzeko. Nodoak martxan dagoen bitartean bakarrik dauka bere gakoa memorian.

**Ahaztutako pasahitz bat ezin da berreskuratu.** Gorde leku seguru batean, makinatik kanpo.

Programak ordena honetan bilatzen du:

1. `--password-file <fichero>` aukerarekin adierazten duzun fitxategian;
2. `WEBCHAIN_PASSWORD` ingurune-aldagaian;
3. terminalean galdetuz.

```sh
webchain start --password-file /etc/webchain/password.txt
```

**Inor aurrean egon gabe abiatzea.** Bere kabuz abiatzen den nodo batek (makina berrabiarazi ondoren, adibidez) nonbaitetik behar du pasahitza, eta bi modu horiek besterik ez daude: fitxategia edo aldagaia. Orduan gakoak leku hori bezain seguruak dira. Nodoaren erabiltzaileak edo administratzaileak bakarrik irakurri ahal izan dezala, eta hobe zure sistemaren sekretu-biltegia gakoen ondoko fitxategi bat baino.

**Aldatzea:**

```sh
webchain password
```

Oraingoa eta berria eskatzen ditu (berria bi aldiz). Direktorioko gako guztiak zifratzen ditu berriro, denak edo bat ere ez: eteten bada, hurrengo aginduak amaitzen du aldaketa, edo guztiak aurreko pasahitzarekin uzten ditu. Terminalik gabe egiteko, berria `WEBCHAIN_NEW_PASSWORD` aldagaian pasatzen da. Martxan dagoen nodo batek funtzionatzen jarraitzen du; pasahitz berria abiatzen den hurrengo aldian beharko da, beraz aldatu abiatzerako gordeta daukazun lekuan ere.

## Abiaraztea, gelditzea eta begiratzea

```sh
webchain start               # foreground: stops with Ctrl+C or when you close the terminal
webchain start --detach      # background: asks for the password, starts the node and returns
webchain stop                # asks the background node to stop
webchain restart             # stops it and starts it again in the background
webchain logs                # the last 40 lines of <dir>/node.log
webchain logs --lines 200
webchain status              # chain, last block, validators, known nodes, token
```

- **`start`** aginduak nodoa aurreko planoan uzten du, eta idazten joaten dena terminalean erakusten du. `--port` edo `--url` aukerekin ataka edo helbidea aldatzen du, eta aldaketa gordeta geratzen da.
- **`start --detach`** aginduak atzeko planoan uzten du. Pasahitza memorian pasatzen zaio nodoari: ez da diskoan idazten. Idazten joaten dena `node.log` fitxategira doa.
- **`stop` eta `restart` aginduek gelditzeko eskatzen diote nodoari**; ez dute prozesurik hiltzen. Direktorioan nodoa izan litekeen prozesu bat badago baina nodo gisa erantzuten ez badu, ez dute ezer gelditzen, ez dute ezer abiarazten, eta hala esaten dizute. `restart` aginduak pasahitza egiaztatzen du gelditu aurretik, eta nodoa martxan ez bazegoen, abiarazi egiten du.
- **`status`** aginduak direktorio honetako nodoari galdetzen dio. `--node <dirección>` aukerarekin beste bati galdetzen dio.
- **Liburua berriro kargatzen ari den bitartean, nodoak ez du oraindik erantzuten.** Abiatu eta berehala, `status` aginduak konexiorik ez dagoela esan dezake, eta `stop` aginduak prozesuak ez duela erantzuten. Itxaron eta saiatu berriro.

Direktorio bakoitzeko nodo bakarra egon daiteke martxan. Bigarren abiatze bat ukatu egiten da, eta programak hala esaten du.

### Zer da abiarazlea

`webchain start` ez da nodoa: **abiarazle** txiki bat da, nodoa prozesu ume gisa abiarazten duena. Lau gauza egiten ditu:

1. Zein programa abiarazi aukeratzen du: eguneratze automatikoak instalatutako bertsioa, abiarazlea jaurtitzen duzun programa baino berriagoa bada; bestela, programa hori bera.
2. Pasahitza pasatzen dio nodoari abiatze bakoitzean, diskoan utzi gabe eta beste prozesuen bistan jarri gabe.
3. Berriro abiarazten du nodoa hala eskatuz amaitzen denean: bertsio berri bat instalatu duelako, edo adar batean bakarrik geratu ondoren bere burua konpondu duelako.
4. Aurreko bertsiora itzultzen da instalatutako bertsio bat abiatzen ez bada (beherago).

**Ez da gainbegirale bat.** Nodoa bere kabuz hiltzen bada, abiarazlea harekin batera amaitzen da, eta inork ez du berriro abiarazten.

### Etenaldi baten edo makina berrabiarazi ondoren

Eskuz abiarazitako nodo bat (`start` edo `start --detach`) **ez da bere kabuz itzultzen**. Berriro abiarazi eta pasahitza eman behar da.

Abiatzean, nodoak diskoan daukan liburua exekutatzen du berriro, falta zaizkion blokeak eskatzen dizkie gainerakoei, eta aurrera jarraitzen du. Lehendik sinatu zuena `votes.log` fitxategian dago, eta ez du bi aldiz sinatzen. `votes.log` existitzen bada eta ezin bada irakurri, nodoa ez da abiatzen: ez ezabatu zein bloketaraino sinatu zuen jakin gabe.

Kasu bakan bat: argindar-eten baten ondoren, baliteke sistemak hildako nodoaren prozesu-zenbakia beste programa bati eman izana. Nodoa, zalantza izanez gero, ez da abiatzen, eta zein `lock.<n>` fitxategi ezabatu behar den esaten dizu. Ezabatu soilik ziur bazaude direktorio horrekin ez dagoela nodorik martxan.

Nodoa nahita ere gelditzen da kasu batzuetan, eta idatziz jasotzen du: diskoan idatzi ezin badu, edo sarea zure programak ezagutzen ez duen protokolo-bertsio batera pasatu bada (orduan proposatzeari eta sinatzeari uzten dio, eguneratzen duzun arte).

### Sistemak abiaraz dezala

Nodo egonkor baterako, utzi sistemak abiaraz eta zain dezan. systemd-rekin:

```ini
# /etc/systemd/system/webchain.service
[Unit]
Description=webchain node
After=network-online.target

[Service]
User=webchain
WorkingDirectory=/home/webchain/webchain
ExecStart=/usr/bin/node bin/webchain.js start --dir /home/webchain/.webchain
EnvironmentFile=/etc/webchain/password.env
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

```sh
sudo systemctl enable --now webchain     # start now and at every boot
sudo systemctl restart webchain
sudo systemctl stop webchain
journalctl -u webchain -f                # follow the log
```

`/etc/webchain/password.env` fitxategiak lerro bakarra du, `WEBCHAIN_PASSWORD=…`, eta administratzaileak bakarrik irakurri ahal izan behar du (`chmod 600`).

Direktorio bererako, erabili systemd **edo** `--detach`, ez biak. systemd-rekin, gelditzeko eta berrabiarazteko erabili `systemctl`, eta erregistroa irakurtzeko, `journalctl`.

## HTTPS

```sh
webchain https your-node.example
webchain restart
```

Lehen aginduak konfigurazioa besterik ez du aldatzen; hurrengo abiatzetik aurrera balio du. Hortik aurrera nodoak 80 atakan (HTTP) eta 443 atakan (HTTPS) entzuten du, haren helbidea `https://your-node.example` izatera pasatzen da, eta ziurtagiriak bere kabuz eskatzen eta berritzen dizkio Let’s Encrypt-i. Aktibatzean Let’s Encrypt-en baldintzak onartzen dituzu.

Zer behar den **aurretik**:

- **DNS.** Domeinuak nodoaren makinara apuntatu behar du. Ziurtagiri-agintaritzak izena egiaztatzen du nodora 80 atakatik iritsiz.
- **Atakak.** 80 eta 443 atakek irekita egon behar dute Internetetik. Sistema gehienetan, 1024tik beherako atakek baimen bereziak eskatzen dituzte: kontuan izan nodoa erabiltzaile dedikatu batekin badabil.

Aldaerak:

```sh
webchain https www.example.com example.com             # several names: the first is the main address
webchain https your-node.example --email you@example.com   # contact address for the certificate authority
webchain https your-node.example --proxy               # keep the node on its port, behind a reverse proxy (Caddy)
```

- Izen bat baino gehiago izanez gero, guztiek makinara apuntatu behar dute. Agindua errepikatzeak zerrenda ordezkatzen du.
- `--proxy` aukerarekin nodoak ez du ziurtagiririk eskatzen: aginduak `Caddyfile` fitxategi bat idazten du nodoaren direktorioan, eta Caddy da, aurrean jarrita, 80 eta 443 atakak artatzen dituena.

Horrez gain, nodoak norbaitek sarean alokatu duen domeinu propio bakoitzaren ziurtagiria eskatzen du, domeinua egiaztatuta badago eta DNS bidez zure nodora apuntatzen badu. Ez duzu horretarako ezer egin behar.

## Balidatzea

Zure nodoak abiatzen den unetik zerbitzatzen du sarea. Gainera **balida dezan**, haren helbideak gutxieneko stake-a bildu behar du: une honetan, {{tokens:minStake}}.

Stake-a jartzea **tokenak dituenak** sinatzen duen eragiketa bat da, ez nodoak. Webetik egiten da, edo terminal batetik, direktorio horretan gordetako zorro batekin:

```sh
webchain stake <node-address> <amount> --from <alias>
webchain transfer <node-address> <amount> --from <alias>     # a small free balance for the node's own fees
```

Bigarren aginduak saldo librea bidaltzen du nodoaren zorrora. Bere kabuz sinatzen duenerako behar du (domeinu baten egiaztapen bakoitzak {{maxfee:transfer}} libre behar ditu) eta bere adierazpena argitaratzeko.

Balidatzaile bat mantentzen duenak gogoan izan behar dituen hiru gauza. Xehetasuna [Balidatzaile izatea](13-ser-validador.md) orrian dago:

- **Nodoak sinatzen ez badu**, ez dago zigorrik, eta inork ez du baztertzen. Baina haren stake-ak ez du etekinik ematen, ez du blokerik proposatzen, eta behar diren bi herenetarako zenbatzen jarraitzen du: eroritako nodo asko izanez gero, sarea gelditu egiten da. Webak **Sarea** atalean erakusten du, eta ohartarazten die stake-a jarri ziotenei.
- **Sinadura bikoitza zigortu egiten da**: nodoaren stake-aren zati bat suntsitzen da (une honetan, % {{param:slashPct}}), baita beste batzuek jarritakoarena ere. Ia beti arduragabekeria bat da, eta bi dira saihestu beharrekoak:
  - **Inoiz ez bi nodo gako berarekin.** Ez abiarazi direktorioaren kopia bat beste makina batean, jatorrizkoa martxan dagoen bitartean. Nodo bat lekuz aldatzeko: gelditu zaharra, kopiatu direktorio osoa, egiaztatu zaharra ez dela bere kabuz berriro abiatuko, eta abiarazi berria.
  - **Ez leheneratu inoiz `votes.log` zahar bat** balidatzaile batean. Nodoak dagoeneko sinatu zuen zerbait berriro sina lezake.
- **Nodoaren gakoa makinan dago**, harekin sinatzen duelako. Babestu makina eta pasahitza.

## Eguneratzeak

### Automatikoa

`init` eta `join` aginduek **piztuta** uzten dute. Nodoak bere kabuz instalatzen ditu stake-ak bozketa bidez baimendu duen zorroak argitaratzen dituen bertsioak. Sareak bat ere baimendu ez badu, inork ezin du argitaratu, eta nodo bakoitza eskuz eguneratzen da.

```sh
webchain autoupdate status     # the setting, the running version, the authorised wallet, the latest release
webchain autoupdate off        # this node is updated by hand from now on
webchain autoupdate on
```

`on` eta `off` berehala indarrean daude, baita nodoa martxan dagoela ere, berrabiarazi gabe. Zure nodoaren ezarpen bat da: beste inork ez du erabakitzen.

Nola gertatzen den:

1. Nodoak berea baino bertsio berriago bat ikusten du liburuan, baimendutako zorroak sinatuta, eta sareak finkatu duen epea itxaroten du.
2. Karpeta propio batean instalatzen du, `software/<huella>/`, nodoaren direktorioaren barruan. Ez du ukitzen martxan dagoen programa, ezta zure git kopia ere.
3. Bertsio berria gutxienekoa abiatzen dela egiaztatzen du, ausazko denbora bat itxaroten du (nodo guztiak aldi berean berrabiaraz ez daitezen) eta amaitzen da. Abiarazleak berria abiarazten du.

Makinak zer behar duen:

- **Nodoa `webchain start` aginduarekin abiarazi izana** (zuzenean, `--detach` aukerarekin edo systemd-tik): abiarazlea da bertsio berria abiarazten duena.
- **`npm` eta pakete-erregistrorako sarbidea**, bertsio batek bere mendekotasunak aldatzen dituenean.
- **Diskoan lekua** bi bertsiorentzat: indarrean dagoena eta aurrekoa gordetzen dira, eta zaharragoak ezabatu egiten dira.

**Piztuta utzi aurretik**, irakurri arriskua [Nola dabilen sarea](11-como-funciona.md) eta [Balidatzaile izatea](13-ser-validador.md) orrietan: baimendutako zorroa kontrolatzen duenak kodea exekutatzen du zure makinan, nodoaren erabiltzailearen baimenekin.

### Atzera egitea

Automatikoa da, eta kasu bakarra hartzen du: bertsio berria **ez abiatzea**. Instalatutako bertsio bat hiru aldiz jarraian hiltzen bada minutu bat martxan eman aurretik, abiarazleak huts egindakotzat jasotzen du (`software/bad.json`), aurrekora itzultzen da eta aurrera jarraitzen du. Nodo horrek ez du berriro instalatzen.

Aurrekoa ere abiatzen ez bada, akatsa ez da bertsioarena (ataka bat okupatuta, diskoa beteta): abiarazleak marka kentzen du, idatziz jasotzen du eta amaitu egiten da, zuk begira dezazun.

Ez du hartzen abiatu eta gaizki portatzen den bertsio bat. Eta `autoupdate off` aginduak bertsio berriak instalatzea eragozten du, baina ez du desinstalatzen dagoeneko dagoena: hura izango da abiatzen dena, zure programaren kopia baino berriagoa den bitartean.

### Eskuz

```sh
git pull && npm ci
webchain restart                 # or: sudo systemctl restart webchain
```

Nodo bat baino gehiago mantentzen badituzu, eguneratu banan-banan. Abiarazlea da bere kabuz eguneratzen ez den pieza bakarra: eskuz eguneratzen duzunean aldatzen da.

### Protokolo-bertsioek data dute

Sareak protokolo-bertsio berri bat onartzen duenean, onarpenetik epe bat igarota sartzen da indarrean: oraintxe bertan, {{param:protocolHours}} ordu, edo {{param:protocolUrgentHours}} premiazko gisa onartu bazen. Sarearen doikuntzak dira eta 0 izan daitezke; orduan hurrengo bloketik aurrera dago indarrean. Data zehatza **Sarea → Gobernua** atalean ikusten da. Zure nodoak lehenago egon behar du eguneratuta. Bestela, proposatzeari eta sinatzeari uzten dio eguneratzen duzun arte, eta bere erregistroan jasotzen du.

## Zure adierazpena

Nodo bat mantentzen duenak bere makinatik ematen du sareak ostatatzen duena. Adierazpena zure testu bat da, publikoa, eta hau esaten du: **zer legeren pean diharduzun, zertara konprometitzen zaren eta eduki baten berri nola eman behar zaizun**. Legez kontrako zerbait aurkitzen duenak nori idatzi jakin dezan balio du.

Testu-fitxategi batean idazten da, paragrafoak lerro zuri batez bereizita, eta honela argitaratzen da:

```sh
webchain statement statement.txt
webchain statement --remove          # withdraws it
```

- Nodoaren zorroak sinatzen du, eta komisioa ordaintzen du: saldo librea behar du.
- Gutxienez bloke bat proposatu duen nodo batek bakarrik argitara dezake.
- Egungo arauekin, testuak gutxienez 40 karaktere izan behar ditu. Testu luze bat hainbat eragiketatan argitaratzen da, 8 gehienez, eta bakoitzak bere komisioa ordaintzen du, testu-zati horrek hartzen duen lekua barne.
- Berriro argitaratzeak aurrekoa ordezkatzen du.

Webetik ere argitara daiteke, **Legezko oharra** orrian, nodoaren zorroarekin.

**Non ikusten den:** **Legezko oharra** orriaren hasieran, zure nodotik sartzen denarentzat.

## Eduki bat zure nodoan bakarrik kentzea

**Zure** nodoak eduki jakin bat zerbitzatzeari utz diezaion egin dezakezu, zuk bakarrik eta inongo bozketaren zain egon gabe: agintaritza batek eskatzen dizulako, norbaitek abisatu dizulako edo zuk zeuk ikusi duzulako. Noiz dagokion eta bide hau zergatik existitzen den [Zergatik existitzen den eta zer defendatzen duen](10-valores.md) eta [Askatasunak eta mugak](10b-libertades-y-limites.md) orrietan dago.

**Nola gehitzen den.** Editatu `config.json`, nodoaren direktorioan, eta gehitu `block` zerrenda:

```json
"block": [
  "service:<app id>",
  "record:<store id>:<key>",
  "name:<name>",
  "domain:<domain>",
  "tx:<operation hash>"
]
```

Sarrera bakoitzak bost forma horietako bat du: aplikazio bat, biltegi bateko datu bat, izen bat, domeinu bat edo eragiketa baten edukia. Jarri behar dituzunak bakarrik. Fitxategiak JSON baliozkoa izaten jarraitu behar du: hala ez bada, nodoa ez da abiatzen, eta zergatik jasotzen du idatziz.

**Berrabiarazi egin behar da.** Nodoak abiatzean irakurtzen du zerrenda:

```sh
webchain restart
curl http://localhost:8080/_/api/hidden      # "local" lists what this node blocks on its own
```

**Noraino iristen den:**

- Zure nodoak eduki hori zerbitzatzeari uzten dio webean eta kontsulta arruntetan. Blokeatutako aplikazio batek kendu egin dela dioen orri batekin erantzuten du; blokeatutako datu bat baliorik gabe iristen da.
- Publikoa da: zerrenda **Sarea → Kentzeak** atalean ikusten da, zure nodoan, nodo horretan bakarrik blokeatuta dagoen gisa.

**Noraino ez den iristen:**

- **Gainerako nodoek zerbitzatzen jarraitzen dute.** Sare osotik kentzeko bozketa bat behar da.
- **Ez du ezer ezabatzen.** Edukiak zure liburuaren kopian jarraitzen du, eta kopia hori osorik ematen zaio egunean jartzeko eskatzen duen edozein nodori.
- **Programak ez du edukia zure ordez zaintzen.** Norbaitek abisatzen dizulako edo agintaritza batek eskatzen dizulako jakiten duzu.

Kendu beharrekoa datu pertsonalak badira, ezabatzearen mugak [Datu pertsonalak](16-datos-personales.md) orrian daude.

## Segurtasun-kopiak

**Zer gorde:**

| Zer | Zergatik |
| --- | --- |
| `node.json` eta pasahitza (bereiz) | Nodoaren nortasuna da. Hura gabe, helbide horretan jarritako stake-a sinatu ezin duen nodo batean geratzen da. |
| `wallets/` | Direktorioko gainerako gakoak. |
| `config.json` | Zure konfigurazioa: helbidea, HTTPS, blokeo-zerrenda. |
| `genesis.json` | Sarearen hasiera. Beste nodo bati ere eska dakioke berriro, `join` aginduarekin. |

Liburua (`blocks.jsonl`, `blobs/`) gainerako nodoetatik deskarga daiteke berriro, halakorik badago. Nodo bakarreko sare batean, kopia bakarra zurea da. `certs/`, `software/`, `node.log` eta `lock.<n>` ez dago gorde beharrik.

**Zer ez egin:**

- **Ez kopiatu direktorioa nodoa martxan dagoela.** Liburua eta `votes.log` idazten ari dira, eta kopia erdizka gera daiteke. Gelditu nodoa, kopiatu eta abiarazi.
- **Ez leheneratu `votes.log` zahar bat** balidatzaile batean, eta ez abiarazi kopia jatorrizkoa martxan dagoen bitartean. Bi gauzek sinadura bikoitzera daramate.
- **Ez gorde pasahitza kopiarekin batera.** Gakoak zifratuta doaz: kopia pasahitzik gabe lortzen duenak ez dauzka.

## Nodoaren zorroak

Nodoaren direktorioak zorro gehiago gorde ditzake, nodoarenaz gain. Terminaletik eragiketak sinatzeko balio dute, `--from <alias>` aukerarekin.

```sh
webchain wallet new <alias>          # creates a wallet and prints its address
webchain wallet list                 # every wallet in this directory, with balance and stake
webchain wallet export <alias>       # prints the private key (asks for the password)
webchain wallet export node          # this node's key
webchain wallet import <alias>       # stores an existing private key, read from standard input
```

- Aliasak letrak, zifrak, `-` eta `_` onartzen ditu.
- `wallet import` aginduak ez du inoiz gakoa argumentu gisa jasotzen: bistan geratuko litzateke historian eta prozesuen zerrendan. Sarrera estandarretik edo `WEBCHAIN_IMPORT_KEY` aldagaitik irakurtzen du.
- `wallet export` aginduak gakoa pantailan erakusten du. Gakoa duenak zorroa kontrolatzen du. Egin ezazu konfiantzazko makina batean, eta garbitu terminala ondoren.
- `--from` adierazten ez baduzu, sinatzen duten aginduek `founder` zorroa erabiltzen dute, eta hori sarea sortu zen direktorioan bakarrik dago.
- `wallet list` aginduak nodoa martxan egotea behar du, saldoak hari galdetzen dizkiolako.

Ez utzi zerbitzarian nodoak behar dituenak baino gako gehiago.

## Agindu erabilgarriak

| Agindua | Zertarako |
| --- | --- |
| `webchain join <url>` | Nodo bat lehendik dagoen sare baterako prestatzea. |
| `webchain init` | Sare berri bat sortzea. |
| `webchain start` | Nodoa aurreko planoan abiaraztea. |
| `webchain start --detach` | Atzeko planoan abiaraztea. |
| `webchain stop` | Gelditzeko eskatzea. |
| `webchain restart` | Gelditzea eta berriro atzeko planoan abiaraztea. |
| `webchain logs --lines 200` | Erregistroaren azken lerroak ikustea. |
| `webchain status` | Azken blokea eta zenbat balidatzaile eta nodo ezagun dauden ikustea. |
| `webchain password` | Gakoen pasahitza aldatzea. |
| `webchain https <dominio>` | HTTPS aktibatzea, ziurtagiri automatikoekin. |
| `webchain stake <nodo> <cantidad>` | Nodo batean stake-a jartzea. |
| `webchain transfer <dirección> <cantidad>` | Tokenak bidaltzea, adibidez saldo librea nodoari. |
| `webchain autoupdate status` | Martxan dagoen bertsioa eta eguneratze automatikoa piztuta dagoen ikustea. |
| `webchain autoupdate on` / `off` | Nodo honetan piztea edo itzaltzea. |
| `webchain statement <fichero>` | Zure adierazpena argitaratzea. |
| `webchain wallet new` / `list` / `export` / `import` | Direktorioko zorroak kudeatzea. |
| `webchain --version` | Programaren bertsioa ikustea. |
| `webchain --help` | Agindu guztiak ikustea. |

**Hurrengoa:** [`llms.txt`](../llms.txt), AAko agenteentzako ingelesezko laburpen trinkoa. Eta hasierara itzuli nahi baduzu: [Zer da webchain](01-que-es.md).

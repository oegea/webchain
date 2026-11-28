# Nola dabilen sarea

**Norentzat da:** mekanismo osoa kodea irakurri gabe ulertu nahi duenarentzat: nola erabakitzen den bloke bat, zenbat kostatzen den gauza bakoitza, nola gobernatzen den eta non dauden mugak.

**Zer komeni den aurretik irakurrita izatea:** lehen zatiko orriak, eta [Zergatik existitzen den eta zer defendatzen duen](10-valores.md).

Orri honetan, zifra bat sarearen **doikuntza** bat denean (bozketa batek alda dezakeen zerbait), gaurko balioarekin agertzen da. Zerbait **mekanismoaren** parte denean (programak finkatzen du; aldatzeko programa berri bat onartu behar da), hala esaten da.

## Piezak

[Zer da webchain](01-que-es.md) orrian modu desberdinean aldatzen diren hiru geruza aurkeztu ziren. Hemen beren izen teknikoarekin doaz:

| Geruza | Zer den | Nola aldatzen den |
| --- | --- | --- |
| **Doikuntzak** | Sarearen zenbakiak (komisioak, epeak, prezioak). | 2/3 baino gehiagoko bozketa bat. Berehala aplikatzen dira. |
| **Arauak eta weba** (**root** zerbitzua) | Nork zenbat duen, stake-a, izenak, gobernua, eta weba bera. Sarean gordeta daude, beste aplikazio bat bezala, jaberik gabe. | 2/3 baino gehiagoko bozketa batek osorik ordezkatzen ditu. Berehala aplikatzen dira. |
| **Nodoaren programa** (**nukleoa**) | Makina bakoitzean instalatuta dagoena: sinadurak egiaztatzen ditu, blokeak osatzen eta balidatzen ditu, gainerakoekin ados jartzen da, arauak eta aplikazioen logika exekutatzen ditu, eta komisioak kobratzen ditu. | Nodo bakoitzak programa berria instalatzen du, eta bozketa batek onartzen du haren arau berriak indarrean egotea («protokolo-bertsioa»), epe bat igarota. |

Gainean daude jendeak argitaratzen dituen **aplikazioak**.

## Nodoak eta balidatzaileak

Edozein nodok liburuaren kopia oso bat gordetzen du, eta hartatik sartzen denari zerbitzatzen dio. Nodo bat, gainera, **balidatzailea** da bere izenean jarritako stake-a gutxienekora iristen denean (oraintxe bertan, {{tokens:minStake}}). Balidatzaileen multzoa bloke bakoitzarekin birkalkulatzen da.

Balidatzaile baten pisua bere stake-a da. Orri honek aipatzen dituen gehiengo guztiak **stake**-gehiengoak dira, ez nodo kopuruarenak. Bloke bat berresteko, balidatzaileen stake-ak balio du; gobernuko bozketa baterako, sareko stake osoak.

## Nola erabakitzen den bloke bat

Sareak prozedura ezagun bat erabiltzen du (Tendermint-ena), propietate baliotsu bat duena: berretsitako bloke bat behin betikoa da. Ez dago elkarrekin lehian dabiltzan liburuaren bertsio alternatiborik.

Bloke bakoitzerako:

1. **Proposamena.** Balidatzaile bati proposatzea egokitzen zaio. Txanda errotatiboa eta haztatua da: epe luzera, balidatzaile bakoitzak bere stake-aren proportzioan proposatzen du, eta ordena publikoa da. Proposatzaileak bere nodoan txandaren zain dauden eragiketetatik hartzen ditu, exekutatu egiten ditu eta blokea emaitzarekin zabaltzen du.
2. **Lehen txanda (aurreboto).** Balidatzaile bakoitzak bere kabuz exekutatzen du blokea. Zehazki emaitza bera lortzen badu eta blokeak arauak betetzen baditu, bai bat sinatzen du; bestela, «bat ere ez» sinatzen du. (Hau ez da gobernuko bozketa; hori beste gauza bat da, eta beherago azaltzen da.)
3. **Bigarren txanda (aurrekonpromiso).** Balidatzaile batek ikusten badu balidatzen duen stake-aren bi heren baino gehiagok bai esan ziotela bloke horri lehen txandan, harekin konprometitzen da eta berriro sinatzen du.
4. **Berrespena.** Stake-aren bi heren baino gehiago konprometitu direnean, blokea behin betikoa da. Nodo guztiek haren emaitza aplikatzen dute.

Zergatik bi txanda eta ez bat? Bigarrenak eragozten duelako bi bloke desberdinek aldi berean gehiengoa lortzea: bloke batekin konprometitu denak ez du beste baten alde bozkatzen liburuaren leku horretan bertan, geroagoko saiakera batean gehiengo berri bat ikusten ez badu.

**Proposatzailea agertzen ez bada**, gainerakoek denbora batez itxaroten dute eta hurrengo saiakerara pasatzen dira, beste proposatzaile batekin. Itxarote-denborak hazi egiten dira saiakera bakoitzean.

**Nodo bat erortzen bada**, sareak aurrera jarraitzen du stake-aren bi heren baino gehiago linean geratzen den bitartean. Gutxiagorekin, **gelditu egiten da**: ez du ezer berresten, baina ez da bitan zatitzen ere. Stake nahikoa itzultzen denean, jarraitu egiten du. Hemendik ondorio bat ateratzen da: balidatzen duen stake-aren heren bat edo gehiago batzen duten balidatzaileak mantentzen dituenak sarea geldi dezake, ezer faltsutu ezin badu ere.

**Eragiketarik ez badago**, ez da blokerik sortzen. Liburua ez da hazten geldirik dagoenean.

## Eragiketa motak

| Familia | Zer egiten duen | Nork egin dezakeen |
| --- | --- | --- |
| Transferitu | Tokenak beste helbide batera bidaltzen ditu | Saldoa duen edozein zorrok |
| Stake-a | Jarri, berreskuratu, berreskuratutakoa jaso, beste nodo batera eraman, etekina kobratu | Edozein zorrok |
| Sinadura bikoitzaren salaketa | Balidatzaile baten bi sinadura kontraesankor aurkezten ditu | Edonork; praktikan, nodoek beren kabuz egiten dute |
| Murrizketadun lagapenak | Lagapen bat bidali, onartu, baztertu edo baliogabetu; blokeatutakoa stake gisa jarri; mugaeguneratutakoa askatu | Lagatzen duenak eta jasotzen duenak |
| Tokenak eskatu | Emateen funtsa hornitu; tarteko ematea eskatu | Hornitzeko, saldoa duen edozein zorrok; eskatzeko, edozein zorrok, saldorik gabe ere bai |
| Izenak | Izen bat egunka alokatu, aplikazio batera zuzendu, berritzea aktibatu | Edozein zorrok |
| Domeinuak | Domeinu propio bat alokatu, zuzendu, egiazta dadin eskatu | Edozein zorrok; egiaztapena balidatzaileek idazten dute |
| Aplikazioak argitaratu | Aplikazio bat edo bertsio berri bat argitaratu; biltegi gehigarri bat sortu | Edozein zorrok; bertsio berri bat, haren titularrak bakarrik |
| Aplikazio baten eragiketak | Aplikazio bakoitzaren logikak ahalbidetzen duena | Logika horrek erabakitzen duenaren arabera |
| Gobernua | Proposatu, bozkatu, iraungitako proposamen bat itxi | Proposatu eta bozkatu, stake-a duenak; eduki bat kentzea eskatu, edonork |
| Operadorearen adierazpena (operadorea nodo bat mantentzen duena da) | Nodo baten lege-testua argitaratu | Blokeren bat proposatu duen nodo baten zorroak |
| Programaren bertsioa | Nodoaren programaren bertsio berri bat seinalatu | Baimendutako zorro argitaratzaileak bakarrik (beherago azaltzen da) |

## Nola erabakitzen den eragiketa batek zenbat kostatzen duen

### Komisioa

Eragiketa orok hiru zati dituen komisio bat kontsumitzen du: oinarri finko bat, gastatzen duen konputazioa eta liburuan hartzen duen lekua. Horregatik eragiketa handi batek txiki batek baino gehiago balio du. Bi salbuespen daude, egungo programaren arabera doakoak direnak: aurrera ateratzen den token-eskaera eta sinadura bikoitz baten baliozko salaketa (protokoloaren 5. bertsiotik aurrera, soberan ezer ez badarama eta zigorra zeroan ez badago bakarrik).

```
komisioa = oinarrizko komisioa + erabilitako konputazioa × konputazioaren prezioa + tamaina
tamaina  = eragiketak liburuan hartzen dituen KBak (gorantz biribilduta) × KB bakoitzeko prezioa
```

- **Oinarrizko komisioa** beti ordaintzen da. Oraintxe bertan {{tokens:baseFee}} da.
- **Konputazioak** eragiketak balidatzaileei ematen dien lana neurtzen du, unitatetan. Berdin zenbatzen da nodo guztietan. Oraintxe bertan unitate bakoitzak {{tokens:gasPrice}} balio du.
- **Tamaina** eragiketak liburuan hartzen duen lekua da: haren testu osoa, bere datuekin eta sinadurarekin, bytetan neurtuta (aplikazio baten zipa aparte doa: beherago azaltzen da). KB bakoitzeko ordaintzen da, gorantz biribilduta, zip horren prezio berean: oraintxe bertan, {{tokens:storagePerKb}} KB bakoitzeko. Eragiketa arrunt batek 1 KB baino gutxiago hartzen du, eta 1 KB ordaintzen du. Mekanismoaren parte da protokoloaren 5. bertsiotik aurrera; lehen, tamaina ez zen kobratzen.

Konputazioa nola zenbatzen den mekanismoaren parte da (programak finkatzen du):

| Zer | Unitateak |
| --- | --- |
| Biltegiko irakurketa bakoitza | 5 |
| Biltegiko idazketa bakoitza | 5, gehi bat gako osoaren (biltegiaren identifikatzailea aurretik duela) eta balioaren, gordetzen den bezala, karaktere bakoitzeko |
| Biltegiko ezabatze bakoitza | 5, gehi bat gako osoaren karaktere bakoitzeko (protokoloaren 5. bertsiotik aurrera; lehen, 5) |
| Eragiketak igortzen duen abisu publiko bakoitza | 5, gehi bat karaktere bakoitzeko |
| Aplikazio baten logikak egiten duen ordainketa bakoitza | 200 |
| Logika exekutatzeko lana | 250 prozesu-zati bakoitzeko (milaka instrukzio batzuk) |
| Testu baten barruan bilatzea, aplikazio baten logikan | Gainera, testuaren eta bilatutakoaren tamainaren arabera |
| Eragiketak itzultzen duena, edo errorea eta haren xehetasuna huts egiten badu | Bat ordezkagirian geratzen denaren byte bakoitzeko (protokoloaren 5. bertsiotik aurrera; lehen, ezer ez) |

Horregatik **tamainak axola du**: asko gordetzeak asko balio du. Asko itzultzeak ere bai: eragiketa batek erantzuten duena liburuan geratzen da, gordetzen duena bezalaxe. Eta eragiketarekin doana KB bakoitzeko ordaintzen da, logikak erabili ala ez.

Eragiketa bakoitzak **konputazio-muga** bat du: gehienez erabil dezakeena. Aplikazioen eragiketetarako doikuntza bat da (oraintxe bertan, {{param:gasLimit}} unitate). Sarearen beraren eragiketek programak finkatutako gutxieneko muga bat dute:

| Eragiketak | Gutxieneko muga |
| --- | --- |
| Bidali, izenak, domeinuak, argitaratu, lagapen bat baztertu edo baliogabetu, emateen funtsa hornitu | 25.000 unitate |
| Stake-arenak; lagapen bat bidali edo onartu | 50.000 unitate |
| Proposamen bat proposatu, bozkatu eta itxi | 150.000 unitate |
| Sinadura bikoitz bat salatu | 400.000 unitate |

Doikuntza orokorra errenkadako muga baino handiagoa balitz, doikuntzak balio du. Tokenak eskatzea aparte doa: haren muga finkoa da, 5.000 unitatekoa, eta ez dago inongo doikuntzaren mende, ez baitu komisiorik ordaintzen.

**Zenbat saldo libre behar den.** Eragiketa bat sinatu ahal izateko, gehienez kontsumi lezakeena eduki behar duzu libre (haren komisioaren «kasurik txarrena»):

```
kasurik txarrena = oinarrizko komisioa + eragiketa horren konputazio-muga × konputazioaren prezioa + tamaina
```

Kopuru hori bereizten zaizu eta eragiketa exekutatzen da. Konputaziotik erabili ez dena itzultzen zaizu, ia dena izan ohi dena. Tamaina ez da itzultzen: finkoa da, eta exekutatu aurretik jakiten da. Kasurik txarrena libre izan gabe, eragiketa ez da sartu ere egiten. Eragiketak aplikazio baten zipa badakar, zip horrek balio duena ere libre eduki behar da.

**Gaurko doikuntzekin:**

| Eragiketa | Erabili ohi dituen unitateak | Kontsumitzen duena | Libre eduki behar dena |
| --- | --- | --- | --- |
| Aplikazio baten eragiketa arrunt bat (webak erabiltzen duen estimazioa) | 300 | {{fee:300}} | {{maxfee:app}} |
| Stake-a jarri (proba batean neurtuta: 1.146) | 1.200 inguru | {{fee:1200}} | {{maxfee:stake}} |
| Etekina kobratu (neurtuta: 735) | 800 inguru | {{fee:800}} | {{maxfee:stake}} |
| Tokenak bidali (neurtu gabe; ordena berekoa) | — | — | {{maxfee:transfer}} |
| Proposatu edo bozkatu | — | — | {{maxfee:vote}} |

Taulako zifrak 1 KB baino gutxiagoko eragiketa batenak dira, hori baita ohikoena. Protokoloaren 5. bertsiotik aurrera, datu asko dituen eragiketa batek {{tokens:storagePerKb}} gehiago kontsumitzen du, eta libre behar du, KB gehigarri bakoitzeko.

Aplikazio baten sinadura-leihoak gehienekoa erakusten du («inoiz ez … baino gehiago»). Webaren beraren eragiketetan gutxi gorabeherako komisioa bakarrik ikusten da.


### Nora doan

Komisio bakoitzetik doikuntza batek finkatzen duen zatia suntsitzen da (oraintxe bertan, % {{param:burnPct}}; ezer ez edo dena izan daiteke), eta gainerakoa blokea proposatu zuen nodoaren zorrora doa.

### Aplikazio bat ostatatzea

Aplikazio bat argitaratzea haren fitxategi konprimatua (zip bat) nodo guztien liburuan gordetzea da. Tamainaren arabera ordaintzen da: oraintxe bertan, {{tokens:storagePerKb}} KB bakoitzeko, aplikazio bakoitzeko gehienez {{param:maxZipKb}} KB. Bertsio berri bat osorik ordaintzen da berriro. Edozein eragiketaren tamainak ordaintzen duen KB bakoitzeko prezio bera da. Datu-biltegi gehigarri bat sortzeak, oraintxe bertan, {{tokens:storeCreate}} balio du.

### Izenak eta domeinuak

Egunka alokatzen dira (gehienez 365 aldi bakoitzean, egungo arauen arabera). Gaurko prezioak, eguneko:

| Zer | Eguneko prezioa |
| --- | --- |
| 3 edo 4 karaktereko izena | {{tokens:nameShort}} |
| 5 eta 7 karaktere arteko izena | {{tokens:nameMid}} |
| 8 karaktere edo gehiagoko izena | {{tokens:nameLong}} |
| Domeinu propioa | {{tokens:domainDay}} |
| Domeinu bat egiazta dadin eskatzea | {{tokens:domainCheckFee}} (behin; erantzuten duten nodoen artean banatzen da) |

Alokairuak komisio bat bezala banatzen dira: doikuntza horrek finkatzen duen zatia suntsitzen da, eta gainerakoa blokea proposatzen duen nodoarentzat da.

### Aplikazio bati egindako ordainketak

Aplikazio bati zuzendutako eragiketa batek ordainketa erantsi bat eraman dezake. Ordainketa hori ez da komisio bat: aplikazioaren saldora doa, eta haren logikak erabakitzen du zer egin harekin ([garatzaileentzako gidak](20-desarrolladores.md) azaltzen du).

## Zer gertatzen den eragiketa batek huts egiten badu edo bere konputazio-muga agortzen badu

Eragiketa batek hiru arrazoirengatik huts egin dezake: arauek baztertzen dutelako (ez duzu saldorik, izena hartuta dago), aplikazio baten logikak baztertzen duelako, edo **bere konputazio-muga agortzen duelako**.

Hiru kasuetan gauza bera gertatzen da:

- **Osorik desegiten da.** Idatziko zukeenetik ez da ezer gordetzen. Egingo zituzkeen ordainketak ez dira gertatzen. Ordainketa erantsi bat bazeraman, ez da egitera iristen. Inoiz ez da erdizkako egoerarik geratzen.
- **Komisioa hala ere kobratzen da**: oinarrizkoa, erabiltzera iritsi zen konputazioa eta tamaina osoa. Balidatzaileek hura exekutatzeko lana egin zuten, eta eragiketa liburuan idatzita geratu zen.
- **Zip bat bazekarren** (aplikazio bat argitaratzea), zip horren ostatatzea hala ere kobratzen da, zipak dagoeneko bidaiatu zuelako eta blokean idatzita geratu zelako.
- Liburuan huts egindako gisa idatzita geratzen da, arrazoiarekin.

**Aplikazio bat erabiltzen duenaren ikuspegitik.** Eragiketa batek bere konputazio-muga agortzen badu, huts egindako gisa agertzen da, arrazoi horrekin. Ez du balio errepikatzeak: berriro agortuko luke. Ia beti aplikazioaren akats bat da, gehiegi egiten saiatzen baita aldi bakarrean, eta ez zuk gaizki egin duzun zerbait.

Beste kontu bat da eragiketa **baliogabe** bat: gaizki sinatua, kasurik txarrenerako saldorik gabea, edo ordenaz kanpokoa (zorro baten eragiketak zenbakituta doaz, eta egokitzen ez den zenbaki batekin iristen dena baztertu egiten da). Hori ez da inongo bloketan sartzen, eta ez du ezer kobratzen.

## Tokenak eskatu

Sarea probatzeko token gutxi batzuk behar dira. Sareak bere kabuz ematen dizkio eskatzen dituenari, **emateen funts** batetik. Bi eragiketa dira.

**Funtsa hornitu** (`handout_fund`). Funtsa arauek gordetzen duten saldo bat da, ez inoren zorroa. Edonork pasa diezazkioke tokenak bere saldo libretik eragiketa arrunt batekin, bere komisioa ordaintzen duena. Egungo arauen arabera ez dago hornitutakoa ateratzen duen eragiketarik: emanez bakarrik ateratzen da.

**Eskatu** (`handout_claim`). Sinatzen duenari doikuntza batek finkatzen duen kopurua ematen dio (`handoutAmount`; oraintxe, {{tokens:handoutAmount}}), hiru baldintza betetzen badira:

- doikuntza hori 0 baino handiagoa da;
- azken ematetik igaro dira beste doikuntza batek finkatzen dituen orduak (`handoutHours`; oraintxe, {{param:handoutHours}}), blokeen orduarekin neurtuta;
- funtsak gutxienez kopuru hori du.

**Emate bat tarte bakoitzeko, sare osoan.** Muga ez da zorro bakoitzekoa, zorroak sortzeak ez duelako ezer kostatzen eta halako muga batek ez lukeelako ezer mugatuko: emate bat da sare osorako tarte bakoitzean, eta iristen den lehen eskaerak eramaten du. Funtsetik ez da kopuru hori baino gehiago ateratzen tarte bakoitzeko, eskatzen duena eskatzen duela. Arauek ez dute begiratzen nork eskatzen duen.

**Eskatzea doakoa da, eta aurrera atera ezin den eskaera bat ez da existitzen.** Hau mekanismoaren parte da (programak finkatzen du, protokoloaren 4. bertsiotik aurrera). Eskaera bat baliozkoa da soilik blokearen puntu horretan aurrera ateratzen bada; orduan ez du komisiorik ordaintzen eta ez du saldorik behar, eta, beraz, sortu berri den zorro batek sina dezake. Aurrera aterako ez balitz (doikuntza 0n dago, tartea ez da igaro, funtsak ez du nahikorik, sarea larrialdiko geldialdian dago), ez da huts egindako eragiketa bat: nodoak ez du onartzen, ez da inongo bloketan sartzen eta ez du ezer idatzita uzten. Horrela, inork ezin du liburuan kosturik gabe idatzi. Gainera, bloke batean gehienez eskaera bat sartzen da, argumenturik, ordainketarik eta fitxategirik ez daramana, eta haren konputazioak muga finko bat du.

**Doikuntzak.** Aipatutako biak dira, eta gainerakoak bezala bozkatzen dira. Programak 0tik 1.000 tokenera arteko kopurua eta 1etik 8.760 ordura arteko tartea onartzen ditu. Kopurua 0n dagoela ezin da eskatu, eta webak ez du **Tokenak eskatu** botoia erakusten.

**Agerian.** Hornidura bakoitza eta emate bakoitza liburuko mugimendu bat da. Webean, **Liburua → Hornidura** atalak erakusten ditu funtsean dagoena, guztira emandakoa, emate-kopurua eta azkena, eta **Emateen funtsa hornitu** botoia du.

Protokoloaren 4. bertsioa baino lehen bi eragiketa hauek ez dira existitzen.

## Gobernua

### Nork proposa dezakeen

Arau-aldaketa bat proposatzeak stake-a izatea eskatzen du, eta gutxieneko bat. Gutxienekoa igo egiten da stake-a zenbat eta kontzentratuago egon. Bi adibide: hamar pertsonak gauza bera badute, nahikoa da batek duenaren % {{param:proposeShare}}; pertsona batek ia dena badu, hark duenaren % {{param:proposeShare}} behar da. Webak **Sarea → Gobernua** atalean esaten dizu zenbat behar den eta zenbat duzun.

Eduki bat kentzea eskatzeak ez du stake-rik eskatzen: edonork egin dezake, gordailu bat utzita.

### Proposamen motak, gehiengoak eta epeak

Gehiengoak **sareko stake osoaren** gainean kalkulatzen dira, ez emandako botoen gainean: ez bozkatzea ez babestearen baliokidea da. Gehiengoak egungo arauek finkatzen dituzte; aldatzeko, arau berriak onartu behar dira. Gaurko balioa daramaten epeak doikuntzak dira.

| Proposamena | Zer erabakitzen duen | Gehiengoa | Bozkatzeko epea |
| --- | --- | --- | --- |
| Doikuntzak | Sarearen doikuntza bat edo batzuk aldatzen ditu | 2/3 baino gehiago | {{param:voteDays}} egun |
| Tokenaren izena | Izena eta sinboloa aldatzen ditu | 2/3 baino gehiago | {{param:voteDays}} egun |
| Arauak eta weba | root zerbitzua bertsio berri batekin ordezkatzen du | 2/3 baino gehiago | {{param:voteDays}} egun |
| Protokolo-bertsioa | Nukleoaren arauen hurrengo bertsiora igarotzea onartzen du; bertsio hori epe bat igarota sartzen da indarrean | 2/3 baino gehiago (% 80 premiazkoa bada) | {{param:voteDays}} egun |
| Zorro argitaratzailea | Nodoaren programa argitaratzen duen zorroa baimentzen du, edo baimentzeari uzten dio | 2/3 baino gehiago | {{param:voteDays}} egun |
| Eduki bat kendu / berriro erakutsi | Nodoek zerbitzatzeari uzten diote, edo berriro egiten dute | 2/3 baino gehiago | {{param:flagDays}} egun |
| Eduki bat ezabatu | Nodoek beren diskotik kentzen dute | % 80 | {{param:flagDays}} egun |
| Larrialdiko geldialdia | Sarea {{param:haltHours}} orduz gelditzen du | Erdia edo gehiago | Egun 1 |
| Geldialdiaren luzapena | {{param:haltExtendHours}} ordu luzatzen du, behin bakarrik | 2/3 baino gehiago | Geldialdiak dirauen bitartean |

### Nola doan bozketa bat

- **Proposatzea alde bozkatzea da.** Stake-arekin proposatzen duenak alde bozkatzen du eragiketa berean.
- **Berehala aplikatzen da.** Aldeko botoak gehiengora iristen diren bezain laster, aldaketa indarrean sartzen da bloke horretan bertan, nodo guztietan (protokolo-bertsio bat izan ezik, bere epearen zain egoten baita). Ez da epearen amaierara arte itxaroten.
- Bi gauzetatik batera ondorio garrantzitsu bat ateratzen da: **proposatzen duenak bere kabuz behar den gehiengoa badu, proposamena aurkezten duen unean bertan onartzen eta aplikatzen da**, beste inork bozkatu gabe. Egileak gehiengo hori duen bitartean, hori gertatzen da haren proposamenekin; une bakoitzean nola dagoen **Sarea** atalean ikusten da.
- **Berehala baztertzen da** aurkako botoek gehiengora iristea ezinezko egiten dutenean (heren bat edo gehiago aurka, kasu orokorrean).
- **Botoa alda daiteke** proposamena irekita dagoen bitartean.
- **Botoak stake-ari jarraitzen dio.** Proposamen bat irekita dagoela stake-a berreskuratzen baduzu, hartan duzun botoa neurri berean jaisten da.
- Epea erabakirik gabe amaitzen bada, proposamena iraungi egiten da.
- Egungo arauek 8ra mugatzen dituzte zorro batek aldi berean botoa izan dezakeen proposamen irekiak.

Zein eduki ken edo ezaba daitekeen, eta zergatik, [Zergatik existitzen den eta zer defendatzen duen](10-valores.md) orrian dago.

### Larrialdiko geldialdia

Ustiatzen ari den akats baten edo abian den eraso baten aurrean, stake-aren erdiak edo gehiagok sarea geldi dezake. Irauten duen bitartean (oraintxe bertan, {{param:haltHours}} ordu), gobernuko eragiketak eta sinadura bikoitzaren salaketak bakarrik onartzen dira; dagoeneko argitaratutakoa irakurtzen jarrai daiteke. Bere kabuz altxatzen da. Behin bakarrik luza daiteke (oraintxe bertan, {{param:haltExtendHours}} ordu gehiago), eta horretarako bi heren baino gehiago behar dira. Amaitzean, ezin da beste bat aktibatu iraun zuenaren proportziozko denbora bat igaro arte (oraintxe bertan, {{param:haltCooldownFactor}} aldiz). Muga horiek existitzen dira geldialdiak sarea blokeatzeko balio ez dezan. Ez du inongo edukiren gainean jarduten.

## Protokolo-bertsioak

**Nukleoaren** arauak (konputazioa nola kalkulatzen den, zerk egiten duen bloke bat baliozko) ezin dira kolpetik aldatu: nodo guztiek berak aplikatu behar dituzte bloke bakoitzean, eta bloke zahar batek emaitza bera ematen jarraitu behar du berriro exekutatzean. Horregatik zenbakituta doaz. Gaur indarrean dagoen bertsioa, eta sartzen zaren nodoaren programak zeinera arte ulertzen duen, webean ikusten dira, **Sarea → Gobernua** atalean. Egungo programak 6. bertsiora arte ulertzen du. 4.ak doako token-eskaera erantsi zuen, eta sinadura oro forma zehatz bakar batean etortzea eskatzen du; 5.ak eragiketa bakoitzari liburuan hartzen duen lekua eta bere ordezkagirian uzten duena kobratzen dizkio, eta haren gehieneko tamaina bytetan neurtzen du; 6.ak bertsio berri baterako urratsa orduaren mende bakarrik jartzen du, sarearen doikuntza bat den epe batekin.

Bertsioz aldatzeak honela funtzionatzen du:

1. Programa berri bat argitaratzen da, arau berriak dakartzana baina betikoak aplikatzen jarraitzen duena.
2. Operadoreek beren nodoak eguneratzen dituzte.
3. Stake-a duenak hurrengo bertsiorako urratsa bozkatzen du. Bertsioak banan-banan doaz.
4. Onartuta, indarrean sartzen da onarpenetik epe bat igarotzean (oraintxe bertan, {{param:protocolHours}} ordu): epe hori betetzen duen ordua daukan lehen blokean. Bitartean bada tartea erreakzionatzeko, eta beste bozketa batekin baliogabetzeko. Ez da beharrezkoa sareak jarduera izatea: geldirik badago, bertsio berria ordu horretatik aurrera dagoen lehen blokeari aplikatzen zaio.
5. Bloke horretatik aurrera, nodo guztiek arau berriak aplikatzen dituzte aldi berean. **Eguneratu ez den nodo bat bere kabuz gelditzen da**, arau zaharrekin jarraitu eta jakin gabe beste liburu batean geratu beharrean.

Itxaron ezin duen konponketa baterako **premiazko** aldaera dago: epe propioa du (oraintxe bertan, {{param:protocolUrgentHours}} ordu), baina stake-aren % 80 eskatzen du.

Bi epeak sarearen doikuntzak dira eta bozketa bidez aldatzen dira. Aldatzeak ez dio eragiten dagoeneko onartutako bertsio bati: haren ordua onartzean geratu zen finkatuta.

**Bi epeak 0 izan daitezke.** Orduan bertsioa onartzen duen blokearen hurrengotik aurrera dago indarrean: ez dago baliogabetzeko astirik, eta programa berria dagoeneko ez duen nodoa berehala gelditzen da. Arrisku hori hartzeak sarea txikia den eta bere nodoak aldi berean eguneratzen diren bitartean bakarrik du zentzua.

**5. bertsiora arte** desberdina zen. Proposamenak bloke bat ere finkatzen zuen, gutxienez 20ko tartearekin, eta epea finkoa zen: egun bat, edo ordubete premiazkoa bazen. Bertsioa bi baldintzak betetzean sartzen zen indarrean; sareak geldirik dagoen bitartean blokerik sortzen ez duenez, gerta zitekeen bloke hori ez iristea norbaitek eragiketak bidali arte. 5. bertsiotik 6.erako urratsa oraindik horrela egiten da.

## Programaren eguneratze automatikoa

Nodoaren programa bere kabuz egunera daiteke. Erosoa da, eta **proiektuan dagoen ahalmenik handiena** ere bada; beraz, komeni da osorik ulertzea.

**Nola dabilen.**

- Stake-ak ez du bertsio bakoitza bozkatzen. **Zorro argitaratzaile bat** baimentzen du: gobernuko proposamen batek, bi heren baino gehiagok onartuta, zorro bat izendatzen du, eta zenbat ordu itxaroten duten nodoek hark argitaratzen duena instalatu aurretik (egungo arauen arabera, 0tik 720ra; adierazten ez bada, 0). Baimendutako zorrorik gabe ez dago eguneratze automatikorik.
- **Nork kontrolatzen duen.** Zorro argitaratzailea egileak jartzen du. Stake-a duenak baimentzen du, eta nahi duenean ken dezake: hasieran, berak. Une bakoitzean zein den eta zein eperekin, webean ikusten da, **Sarea → Gobernua** atalean, **Nodoen softwarea** sailean.
- Bertsio bat liburuan gordetako zip bat da, gehi hura seinalatzen duen eragiketa bat. Arauek baimendutako zorroarengandik bakarrik onartzen dute eragiketa hori, eta aurrekoa baino bertsio-zenbaki handiago batekin bakarrik.
- **Nodo bakoitzak bere kabuz erabakitzen du.** Aukera aktibatuta duen nodo batek bertsio bat instalatzen du baldin eta, berak balidatu duen liburuaren arabera, argitaratu zuena baimendutako zorroa bada oraindik, bertsioa berea baino berriagoa bada eta epea igaro bada. Operadoreak nahi duenean desaktiba dezake (`webchain autoupdate off`). Nodo berriak aukera **aktibatuta** dutela jaiotzen dira.
- Zorro argitaratzaileak programa bakarrik argitaratzen du. Ez du ezer proposatzen, ezta aplikatzen ere: sarearen arauek eta protokolo-bertsioek bozketa bat eskatzen jarraitzen dute.
- Instalatutako bertsio bat abiaraztera iristen ez bada (hiru aldiz jarraian hiltzen da bere lehen minutuan), nodoa aurrekora itzultzen da.

**Arriskuak.**

- **Zorro argitaratzailea kontrolatzen duenak kodea exekutatzen du beren kabuz eguneratzen diren nodo guztietan**, nodoa exekutatzen duen erabiltzailearen baimenekin, eta, beraz, nodo horren gakoa irakur dezake. Stake-ak ematen duenaz bestelako ahalmena da: stake-aren bi herenek sarearen arauak alda ditzakete, baina ezin dute programa bat exekutatu nodo bat mantentzen duenaren makinan. Zorro argitaratzaileak bai.
- **Ahalmen hori gako bakar baten mende dago.** Argitalpena automatizatzen bada (programaren aldaketa bakoitza bere kabuz argitara dadila), gako hori hori egiten duen kanpoko zerbitzuan gordeta egon behar da, eta zerbitzu hori bezain segurua da.
- **Zero epearekin, argitaratzen dena berehala instalatzen da**, tarteko berrikuspenik gabe. Akats bat, edo argitaratzera iristen den aldaketa maltzur bat, beste edozein bertsio bezala instalatzen da. Baimena kentzeak ez du dagoeneko instalatutakoa desinstalatzen; zero baino epe handiago batekin, garaiz kentzeak bai baliogabetzen du bertsio bat.
- **Nodo guztiek bertsio bera exekutatzen dute aldi berean.** Atzera egiteak «ez da abiarazten» kasua estaltzen du; ez du estaltzen «abiarazten da eta gaizki jokatzen du» kasua.
- Programaren mendekotasunak ez doaz zipean: haien edukia finkatuta dago, baina haiek instalatzeko kanpoko pakete-zerbitzu bat behar da.
- **Pieza berriena eta gutxien erabilia da.** Bi eraso-txandak (zer diren [Proiektuaren segurtasuna](14-seguridad-del-proyecto.md) orrian azaltzen da) berrikusi zuten, ezer larririk aurkitu gabe; haietako batek, neurri handi batean kodea irakurriz, eta hori ez da berrespen bat. Hala ere, erabaki hori jasotzen duen dokumentuak txanda propio bat eskatzen du egilea baino operadore gehiago dituen sare batean erabili aurretik, geroago gehitutakoaren zati batek ez du txandarik izan, eta biltegitik egiten den argitalpen automatikoa ez da inoiz exekutatu.

Programak inposatu ezin duena eta operadore bakoitzak erabakitzen duena: nodoa sistemaren erabiltzaile dedikatu batekin exekutatzea, zero baino epe handiagoa eskatzea egilea baino operadore gehiago dauden bezain laster, eta eguneratze automatikoa desaktibatzea bertsio bakoitza berrikusi nahiago badu.

## Muga ezagunak

Proiektuak berak konpondu gabekotzat idatzita daukanaren laburpena. Zerrenda horren arabera, diseinu-arazo ezagunetako batek ere ez dio uzten stake-gehiengorik gabeko norbaiti tokenak sortzen, lapurtzen edo izozten.

**Diseinukoak, hurrengo bertsio handirako atzeratuak:**

- **Nodo-plazak, iritsi ahalako ordenan.** Sareak nodo kopuru mugatu batean onartzen du stake-a (oraintxe bertan, {{param:maxValidators}}), eta stake-a duen edozein helbide zenbatzen du, balidatu ala ez. Norbaitek plazak oso gutxirekin bete litzake balidatzaile berriak sar ez daitezen, bozketa batek gehienekoa igo arte.
- **Gehienez 100 zorro stake-arekin nodo bakoitzeko.** Gutxirekin bete daitezke beste baten nodoaren plazak.
- **Konputazioak instrukzioak zenbatzen ditu, ez denbora.** Badira beren konputazioak iradokitzen duena baino gehiago behar duten eragiketak. Nodo bakoitzak benetako denbora-mugekin defendatzen du bere burua proposatzean eta bozkatzean, baina ez da neurri zehatza.
- **Nodo bat abiarazteak liburu osoa berriro exekutatzen du**, eta historia memorian gordetzen da: liburu luze batekin, denbora behar du eta lekua hartzen du.
- **Balidatzaile guztien aldibereko itzalaldi batek**, bloke bat berresteko unean bertan, liburua bitan banatuta utz dezake. Kaltetutako nodoa bere kabuz konpontzen da berrabiaraztean, baina banaketa gerta daiteke. Horregatik komeni da balidatzaileak makina eta hornitzaile desberdinetan egotea.
- **Gaizki egindako arau berri batzuek**, akatsez onartuta, sareko eragiketa guztiak huts egiten utz litzakete, haiek konponduko lituzkeen bozketa barne. Gaur ez dago kasu horretarako sarearen beraren barruko irteerarik aurreikusita.
- **Aplikazio batek bere kodea alda dezake** norbaitek eragiketa bat prestatzen duenetik hura exekutatzen den arte.

**Konfiantzakoak:**

- **Zure nabigatzailea sartzen zaren nodoarengan fidatzen da.** Nodo zintzogabe batek manipulatutako web bat zerbitza diezazuke (ikus [Segurtasun praktikoa](04-seguridad-practica.md)).
- **Ez erabili gako bera beste sare batean.** Honen identifikatzaile berarekin sortutako sare batek sinadura berak onartzen ditu.
- **Sinadura bikoitza bakarrik zigortzen da.** Parte hartzen ez duen balidatzaile batek ez du ezer galtzen, irabazteari uzten diona izan ezik.

**Probatu gabea:**

- Mota desberdineko makinak liburu bera exekutatzen: ia dena makina bakar batean probatu da.
- Balidatzaileak bi erditan banatzen dituzten sare-etenak; benetan beteta dagoen disko bat; HTTPS ziurtagirien benetako jaulkipena.
- Benetako erabilera pertsona askorekin.

Zerrenda osoa, puntu bakoitzerako aurreikusitako sakoneko konponketarekin, biltegiko `PENDIENTES.md` fitxategian dago.

**Hurrengoa:** [Banaketa eta gobernua](12-reparto-y-gobierno.md)

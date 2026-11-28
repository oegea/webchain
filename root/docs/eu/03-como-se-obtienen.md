# Nola lortzen, sortzen eta suntsitzen diren tokenak

**Norentzat da:** jakin nahi duenarentzat tokenak nondik ateratzen diren, nola irits daitekeen haiek edukitzera eta nora joaten diren.

**Zer komeni den aurretik irakurrita izatea:** [Zer da webchain](01-que-es.md) eta [Tokena](02-el-token.md).

Orri honetan badira **sarearen doikuntzak** diren zifrak: stake-a duenak bozketa bidez alda ditzake. Webak irakurtzen duzun unean indarrean dagoen balioarekin jartzen ditu, eta «oraintxe bertan» edo «gaur» hitzekin batera doaz. Testuak «egungo arauen arabera» dioenean, arau berriak onartzen badira bakarrik aldatzen den zerbaitez ari da.

## 1. Nola lortzen diren

Tokenik ez baduzu, bi modu daude lehenak lortzeko: **sareari eskatzea**, **Tokenak eskatu** botoiarekin, edo **norbaitek bidal diezazkizula** (biak, 1.1 atalean). Dagoeneko badituzunean, bi modu daude gehiago jasotzeko: nodo bati **stake gisa jartzea** (1.2) edo **balidatzen duen nodo bat zuk zeuk mantentzea** (1.3). Bat ere ez da haiek erostea.

### 1.1 Sareari eskatzea, edo beste pertsona batengandik jasotzea

**Sareari eskatzea.** Sarea probatu nahi duenak **Tokenak eskatu** sakatzen du webean, eta berehala jasotzen du kopuru txiki bat, berdina eskatzen duen edonorentzat. Oraintxe, sareak {{tokens:handoutAmount}} ematen ditu, eta gehienez emate bat egiten du {{param:handoutHours}} orduro sare osorako; kopurua 0 bada, ez du ematen eta botoia ez da agertzen. Doan da, eta baldintzarik gabe: eskatzeak ez du komisiorik kostatzen, ez da inolako daturik eskatzen, eta ez da trukean ezer espero. Nahi duenak hornitzen duen emateen funts batetik ateratzen dira. Nola funtzionatzen duen [Tokena](02-el-token.md) orrian dago, «Sarea probatzen duenarentzako tokenak» atalean.

**Beste pertsona batengandik jasotzea.** Edonork bidal diezazkizuke tokenak zure helbidera. Bi era daude:

- **Bidalketa arrunt bat.** Zure saldora iristen da, eta berehala erabil dezakezu. Ez duzu ezer egin behar.
- **Murrizketadun bidalketa bat** («ezin da transferitu» edo «stake-an nahitaez», data batera arte). Onartzeko zain geratzen da: ez da zurea onartzen duzun arte. Webean ikusiko duzu, **Zain dauden lagapenak** atalean, **Onartu** eta **Baztertu** botoiekin. [Tokena](02-el-token.md) orriak azaltzen du.

### 1.2 Zure stake-a nodo bati jartzea

Zure tokenak stake gisa jar diezazkiokezu beste pertsona baten nodoari.

**Zer esan nahi du.** Jendaurrean esatea da: «nodo hau kopuru honekin babesten dut». Tokenak zure saldotik ateratzen dira, eta nodo horren babes gisa apuntatuta geratzen dira, zure izenean. Bi gauza garrantzitsu:

- **Zureak dira oraindik.** Nodoa mantentzen duenak ezin ditu gastatu, mugitu, ezta zure ordez berreskuratu ere. Zure ordez ere ez du bozkatzen: stake horren botoa zurea da.
- **Hor dauden bitartean ezin dituzu gastatu.** Berriro erabiltzeko berreskuratu egin behar dituzu, eta horrek epe bat behar du.

**Zergatik sortzen duen sareak etekin bat.** Babesten duzun nodoak balidatzen eta sinatzen duen bitartean, sareak token berriak sortzen ditu zuretzat. Horrela jasotzen ditu sareari eusten dionak (sinatzen duen nodo bat mantenduz, edo hori egiten duena babestuz) sarea erabiltzen jarraitzeko eta beste batzuei emateko tokenak. Gaurko doikuntzekin, lasai ematen du hura erabiltzeko (amaierako adibideak kalkulatzen du). Stake-a jartzen ez duenak ez du jasotzen.

**Ez da interes bat.** Inork ez dizu bere irabaziekin ordaintzen: lehen existitzen ez ziren tokenak dira, eta sinatzen duten nodoetan stake-a duten guztientzat sortzen dira, ehuneko berean. Pentsa ezazu muturreko kasuan: mundu guztiak bere token guztiak stake-an balitu, denek gauza bera jasoko lukete proportzioan, eta inork ez luke ezer irabaziko inoren aldean. Etekinak aldatzen duena jartzen duenaren eta jartzen ez duenaren arteko banaketa da: tokenak solte uzten dituenak urtero guztizkoaren zati pixka bat txikiagoa du. Eta bakoitzak daukanaren proportzioan ematen duenez, **stake gehiago duenak gehiago jasotzen du**. Ia stake guztia egilearena den bitartean, ia etekin guztia harentzat da, eta ia komisio guztiak stake hori biltzen duen nodoarentzat, berak mantentzen duenarentzat; une bakoitzean nola dagoen **Sarea** atalean ikusten da.

**Konparazio bat, eta non uzten dion balio izateari.** Erkidegoko kontuak daramatzana abalatzeko fidantza bat uztearen antzekoa da. Ondo egiten duen bitartean, zure fidantza ukitu gabe dago, eta erkidegoak zerbait aitortzen dizu hura jarri izanagatik. Tranpa egiten badu, zigorrak finkatzen duen zatia galtzen duzu: horregatik komeni zaizu nor abalatzen duzun ondo aukeratzea. Bi puntutan uzten dio balio izateari:

- **Ez da banku bateko gordailu bat.** Inork ez du ezer bermatzen, ez dago estaliko zaituen funtsik, eta ez dago nori erreklamatu.
- **Ez dago dirurik.** Tokena ez da saltzen, eta ez du preziorik. Token gehiago edukitzea boto gehiago eta sarea erabiltzeko tarte handiagoa edukitzea da.

**Gutxienekoa.** Egungo arauen arabera, jartze bakoitza gutxienez token 1ekoa da, eta nodo batek gehienez 100 zorro desberdinen stake-a onartzen du; beteta badago, zure eragiketak huts egiten du (eta bere komisioa ordaintzen du). Sareak nodo kopuru mugatu batean onartzen du stake-a (oraintxe bertan, {{param:maxValidators}}). Stake-a jartzen diozun nodoak balidatzeko gutxienekoa biltzen ez badu, zure stake-ak bozkatzen du, baina ez du etekinik ematen.

**Etekina kobratu egin behar da.** Ez da bere kabuz agertzen zure saldoan: zure izenean metatuz doa. Zure saldora pasatzen da webean **Kobratu** sakatzen duzunean, edo automatikoki jartze hori aldatzen duzun bakoitzean. Kobratzen ez duzun bitartean zurea da oraindik, baina ez du berak etekinik ematen. Hainbat nodotan stake-a baduzu, **Kobratu** botoiak eragiketa bat sinatzen du bakoitzeko.

**Ez jarri zure saldo osoa.** Etekina kobratzea, zure stake-a berreskuratzea eta berreskuratutakoa jasotzea eragiketak dira, eta eragiketa bat sinatzeko, eragiketa horrek gehienez kontsumi lezakeena libre eduki behar da, nahiz eta gero askoz gutxiago kontsumitu eta aldea itzuli. Oraintxe bertan gehieneko hori {{maxfee:stake}} da stake-eragiketetarako; benetan kontsumitzen dutena {{fee:1000}} ingurukoa da. Dena jartzen duenak ezin du bere etekina kobratu ere egin, beste zerbait jaso arte. Nola kalkulatzen den [Nola dabilen](11-como-funciona.md) orrian dago.

**Zure stake-a berreskuratzeak epe bat du.** (Webean botoiak **Atera** du izena.) Bi gauza desberdin gertatzen dira:

1. Berehala, kopuru horrek **zenbatzeari uzten dio**: ez du bozkatzen, ez du etekinik ematen eta ez du balidatzen laguntzen.
2. Itxaronaldi bat dago, gaur {{param:unstakeDays}} egunekoa. Zero baino handiagoa bada, tokenak ez dira bere kabuz itzultzen amaitzean: **Jaso erabilgarri dagoena** botoiarekin jaso behar dituzu.

Epea existitzen da tranpa egiten duenak bere stake-a atera ez dezan zigortu baino lehen. Berreskuratzea eskatzen duzun unean indarrean dagoenak balio du: geroagoko bozketa batek ez du luzatzen dagoeneko hasitako itxaronaldi bat.

Zure stake-a berreskuratu edo mugi dezakezu nodo hori itzalita egon arren: eragiketa gainerakoek artatzen dute. Bi salbuespen daude. Nodo horrek hainbeste pisu badu, non hura gabe sarea gelditu egiten den, zure eragiketak hura itzuli arte itxaroten du. Eta ezin duzu geratzen den azken balidatzailearen stake-a atera: sarea ez da balidatzailerik gabe uzten.

**Stake-a beste nodo batera eramatea.** Zure stake-a nodo batetik bestera eraman dezakezu atera gabe: bozkatzen jarraitzen du eta, nodo berriak balidatzen badu, etekina ematen. Mugitzen duzuna «bidean» geratzen da epe berean: denbora horretan ezin duzu berreskuratu, ezta berriro mugitu ere, eta utzi zenuen nodoaren balizko tranpa baten erantzule izaten jarraitzen du.

#### Zer arrisku duzun

**Nodoak tranpa egiten badu.** Sareak zigortzen duen tranpa bakarra **sinadura bikoitza** da: balidatzaile batek, saiakera berean, bloke beraren bi bertsio desberdin sinatzea. 57. orri desberdin bi sinatzea bezala da: biak zirkulatzen badute, inork ez daki zeinek balio duen. Bi sinadurak dira froga, eta edonork aurkez dezake. Aurkezten denean:

- nodo horren stake-aren zati bat suntsitzen da (oraintxe bertan, % {{param:slashPct}}), **jartze bakoitzetik, zuretik ere bai**;
- froga aurkezten den unean nodo horretatik zain edo bidean dagoen stake-ak ere jasaten du;
- egungo arauen arabera, froga aurkezten duenak zigortutakoaren hamarren bat jasotzen du, token 1eko mugarekin; gainerakoa suntsitu egiten da.

Ehuneko hori doikuntza bat da: bozketa batek alda dezake zure stake-a barruan dagoen bitartean, eta froga aurkezten denean indarrean dagoena aplikatzen da.

Sinadura bikoitz bat fede txarretik etor daiteke, edo nodoa mantentzen duenaren akats batetik (adibidez, nodo bera bi aldiz abiaraztetik). Zuri gauza bera kostatzen zaizu. Horregatik, nodo bati stake-a jartzea hura mantentzen duenarengan fidatzea da.

**Nodoak sinatzen ez badu** (itzalita dago, motel dabil edo konexioa galdu du). Sareak ez du zigortzen, ez du nodoa baztertzen eta ez du zure stake-a ukitzen. Gertatzen dena sinpleagoa da: etekina sinatzen duten nodoentzat bakarrik sortzen da; beraz, babesten duzun nodoak sinatzen ez duen bitartean, hartan duzun stake-ak ez du etekinik ematen. Webak abisatzen dizu bi baldintza aldi berean betetzen direnean (oraintxe bertan, {{param:idleBlocks}} bloke jarraian sinatu gabe eta {{param:idleHours}} ordu horrela). Zer egin zuk erabakitzen duzu: itxaron, edo zure stake-a beste nodo batera eraman.

Sareak sinadura bikoitza zigortzen du, hori delako edonork egiazta dezakeen froga batekin frogatu daitekeen gauza bakarra. Gainerako guztirako (nodo motel, itzali edo utzi bat) ez du zigortzen: abisatu egiten du, eta zuk erabakitzen duzu.

**Zertarako balio du zigorrak, dirurik ez badago.** Tranpa liburuan frogatuta gera dadin, eta egiten duenari, eta hura babestu zuenari, erabakitzeko balio duen hori bera kosta dakion: bere pisua. Ez da balazta bat tokena erosi eta saltzen den sare batean bezain sendoa. Hasieran nodo bakar batek balidatzen du, egilearenak, eta sareak horri eusten dio: erabiltzen duena harengan fidatzen dela.

### 1.3 Balidatzen duen nodo bat mantentzea

Nodo bat sarearen programa duen ordenagailu bat da, piztuta eta konektatuta. Edonork munta dezake bat, eta lehen unetik erakusten dizkio weba eta datuak hartatik sartzen denari.

Gainera **balida** dezan, nodoak gutxieneko stake bat bildu behar du bere izenean: oraintxe bertan, {{tokens:minStake}}. Mantentzen duenak jar dezake, beste pertsona batzuek, edo bien nahasketa batek. Gutxienekora iristen den blokearen hurrengotik aurrera hasten da balidatzen, eta hartatik behera jaisten bada utzi egiten dio (sareak ez du uzten balidatzailerik gabe geratzen).

**Zer jasotzen du nodoa mantentzen duenak.** Blokeak, txandaka, balidatzaileetako batek idazten ditu («proposatu» egiten du), eta bakoitzari bere stake-aren proportzioan egokitzen zaio. Bloke bat proposatzen duenak, nodoaren zorroan, bloke horretako komisioetatik suntsitzen ez dena jasotzen du. Nodo bat mantentzen duenak **ez** du kobratzen, hura mantentzeagatik, beste batzuek jarri dioten stake-aren etekina: etekin hori jarri zuenarena da. Bere stake-a jarri badu, zati horren etekina kobratzen du, edonork bezala.

Gaurko doikuntzekin, kopuru txikiak dira. Inork ez du nodo bat mantentzen jasotzen duenagatik: sareari eusteagatik eta hartan pisua izateagatik egiten da. Ez da balidatzailerik bilatzen: balidatzen duten nodoak egilearenak dira eta hark ezagutzen dituen pertsonenak. Xehetasuna [Balidatzaile izatea](13-ser-validador.md) orrian dago.

## 2. Nola sortzen diren

**Token berriak stake-aren etekin gisa bakarrik sortzen dira.** Ez dago beste iturririk egungo arauekin eta programarekin. Bozkatzeak ez du tokenik sortzen. Blokeak proposatzeak ez du tokenik sortzen (lehendik existitzen ziren komisioak banatzen ditu). Aplikazioak argitaratzeak ere ez.

Nola dabilen:

- Bloke bakoitzak barruan daramatza aurreko blokea ontzat eman zuten balidatzaileen sinadurak.
- Sinatu zuen nodo bakoitzeko, programak token berriak sortzen ditu: nodo horren stake-aren urteko ehuneko bat, aurreko bloketik **igarotako denboraren proportzioan**. Ehunekoa doikuntza bat da: oraintxe bertan, urtean % {{pct:rewardBps}}. Bozketa batek zeroan jarriko balu, ez litzateke tokenik sortuko.
- Sortutakoa nodo horri stake-a **jarri ziotenen** artean banatzen da, bakoitzak jarri zuenaren arabera.
- Denboraren araberakoa da, ez bloke kopuruaren araberakoa: bloke asko fabrikatzeak ez du gehiago ematen.
- Eragiketarik ez dagoenean ez da blokerik sortzen. Bi blokeren artean denbora asko igarotzen bada, denbora horren zati batek bakarrik balio du: gehieneko bat dago, oraintxe bertan {{param:rewardMaxDays}} egunekoa.

Kasu berezi bat, tokenik sortzen ez duena: eduki bat saretik ken dadin eskatzen duenak ([Zergatik existitzen den eta zer defendatzen duen](10-valores.md) orriak azaltzen du; ez du zerikusirik stake-a berreskuratzearekin) gordailu bat uzten du, eta gordailu hori bere eskaera bozkatzen duten lehenen artean banatzen da (eskaera egin zuena ere bai, stake-a badu). Lehendik existitzen ziren tokenak dira, eskuz aldatzen direnak. Gauza bera gertatzen da **Tokenak eskatu** botoiarekin: ez du ezer sortzen; norbaitek lehenago emateen funtsean jarri zituen tokenak ematen ditu.

## 3. Noiz suntsitzen diren

Token bat suntsitzea («erretzea» ere esaten da) existitzeari uztea da: sarearen guztizkoa jaitsi egiten da.

**Komisio bakoitzean.** Eragiketa bakoitzaren komisiotik doikuntza batek finkatzen duen zatia suntsitzen da (oraintxe bertan, % {{param:burnPct}}; bozketa batek ezerezean edo osotasunean utz dezake), eta gainerakoa blokea proposatu zuen nodoarentzat da. Gauza bera gertatzen da aplikazio bat argitaratzeagatik, izen bat edo domeinu bat alokatzeagatik edo datu-biltegi gehigarri bat sortzeagatik ordaintzen denarekin.

**Zigorretan.** Nodo batek sinadura bikoitz batengatik galtzen duena suntsitu egiten da, froga aurkeztu zuenak jasotzen duen zati txikia izan ezik.

**Hondar txikiagoetan.** Inork bozkatzen ez duen edukia kentzeko eskaera baten gordailua suntsitu egiten da, banatzean soberan geratzen diren frakzioak bezala.

**Zergatik ez den guztizkoa mugarik gabe hazten.** Etekinak tokenak sortzen ditu; komisioek tokenak suntsitzen dituzte. Sarea zenbat eta gehiago erabili, orduan eta gehiago suntsitzen da. Guztizkoa igotzea edo jaistea une bakoitzean bi gauzetatik zeinek pisu handiagoa duen araberakoa da, eta hori, era berean, bozkatzen diren bi doikuntzaren araberakoa: etekinaren ehunekoa eta komisioetatik suntsitzen den zatia. Webak kontua bistan darama, **Liburua** atalean: sortutakoa ken suntsitutakoa da existitzen dena.

## Adibide bat zenbakiekin

Adibide honek **asmatutako zifrak** erabiltzen ditu, kontua erraza izan dadin aukeratuak. Ez dira sarekoak: gaur indarrean daudenak gorago «oraintxe bertan» hitzekin agertzen direnak dira.

*Demagun* etekina urtean % 4koa dela, komisio bakoitzetik % 40 suntsitzen dela eta sinadura bikoitzagatiko zigorra % 10ekoa dela.

**Etekina.** 1.000 token jartzen dizkiozu urte oso batean bloke guztiak balidatzen eta sinatzen dituen nodo bati.

```
1.000 token × % 4 = 40 token urtean
40 token ÷ 365 egun ≈ 0,11 token egunean
```

Urtearen buruan 40 token inguru izango zenituzke metatuta, eta zure saldora pasatzen dira kobratzen dituzunean. Nodoak hilabete oso bat sinatu gabe emango balu, hilabete horrek ez luke etekinik emango: 36,7 inguru, 40ren ordez.

**Komisioa.** Norbaiti tokenak bidaltzen dizkiozu eta, *demagun*, eragiketak 0,001 token kontsumitzen ditu.

```
0,001 token × % 40 = 0,0004 suntsitu egiten dira
0,001 − 0,0004     = 0,0006 blokea proposatu zuen balidatzailearentzat dira
```

Eskalaz jabetzeko: komisio horrekin, urteko 40 tokenek 40.000 eragiketa ingururako ematen dute. Zifra horiekin, lasai ematen du sarea erabiltzeko eta beste batzuei emateko.

**Zigorra.** Zure 1.000 tokenak dauzkazun nodoak bloke beraren bi bertsio sinatzen ditu saiakera berean, eta norbaitek froga aurkezten du.

```
1.000 token × % 10 = 100 token galtzen dituzu
```

900 geratzen zaizkizu stake-an. Etekinetik lehendik metatuta zenuena zurea da oraindik.

**Hurrengoa:** [Segurtasun praktikoa](04-seguridad-practica.md)

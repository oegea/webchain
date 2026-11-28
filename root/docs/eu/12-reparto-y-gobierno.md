# Banaketa eta gobernua: nola igaroko litzatekeen sarea beste esku batzuetara

**Norentzat da:** zehatz jakin nahi duenarentzat nork erabakitzen duen, zer gertatu beharko litzatekeen hori alda dadin eta zer gertatzen den urrats bakoitzean.

**Zer komeni den aurretik irakurrita izatea:** [Tokena](02-el-token.md). Hemen aipatzen diren larrialdiko geldialdia eta zorro argitaratzailea [Nola dabilen sarea](11-como-funciona.md) orrian azalduta daude.

**Egileak stake-aren bi heren baino gehiago dituen bitartean, hark erabakitzen du.** Horrela hasten da sarea. Orri honek azaltzen du stake-aren zati bakoitzak zer ahalbidetzen duen eta zer aldatuko litzatekeen banatuko balitz. Ez du iragartzen gertatuko denik: ez dago datadun planik.

## Stake-ak balio du, ez tokenek

Zenbat token dauden eskala bat besterik ez da. Erabakitzen duena da **zenbat stake dagoen eta norena den**. Zorro batean solte dauden tokenek ez dute bozkatzen.

Egungo arauen arabera, hau da stake-aren zati bakoitzak ahalbidetzen duena. Bozketetan sareko stake osoaren gainean neurtzen da:

| Stake-aren zatia | Zer ahalbidetzen duen |
| --- | --- |
| Heren bat edo gehiago | **Blokeatzea**: zu gabe ezin da onartu bi heren baino gehiago eskatzen duen ezer. |
| Erdia edo gehiago | **Larrialdiko geldialdi** bat aktibatzea. |
| Bi heren baino gehiago | **Erabakitzea**: doikuntzak, arauak, protokolo-bertsioak, zorro argitaratzailea, edukia kentzea. |
| % 80 edo gehiago | Edukia **ezabatzea** eta premiazko protokolo-bertsio bat onartzea. |

Frakzio hauek arauen parte dira, ez doikuntzak. Aldatzeko arau berriak onartu behar dira, eta horrek, era berean, bi heren baino gehiago eskatzen ditu.

Gehiengo horrek erabakitzen dituen doikuntzen artean daude **Tokenak eskatu** botoiaren biak: sareak zenbat ematen dion eskatzen duenari eta zenbat ordutan behin (oraintxe, {{tokens:handoutAmount}} {{param:handoutHours}} orduro; kopurua 0n dagoela, sareak ez du ematen). Emateen funtsean dagoena ezin da atera: egungo arauen arabera, emanez bakarrik ateratzen da. Mekanismoa [Nola dabilen sarea](11-como-funciona.md) orrian dago.

Bada bigarren atalase bat, bestelakoa: blokeak berresteko, **balidatzaileen** stake-aren bi heren baino gehiago behar dira. Stake horren heren bat edo gehiago batzen duten balidatzaileak mantentzen dituenak blokeen berrespena geldi dezake sinatzeari utzita. Ahalmen hori nodoak mantentzen dituenarena da, ez stake-a jarri zuenarena.

## Zer egin dezakeen bi heren baino gehiago dituenak

Edozein arau aldatu. Arau berriak kode berria dira, eta edozer alda dezakete hortik aurrera: doikuntzak, gehiengoak, tokenak nola sortzen diren, eta baita zorro baten saldoa edo dagoeneko onartutako lagapen bat ere. Ez dago hori eragozten duen ezintasun teknikorik.

Ezin duena da ezkutuan egin, ezta dagoeneko gertatutakoa aldatu ere: proposamena, arauen kodea eta botoak liburuan geratzen dira, eta liburuaren iragana ez da berridazten.

Gainerakoak, beraz, bi gauzak babesten ditu: gehiengo hori behar izateak, eta aldaketa oro idatzita eta bistan geratzeak. Falta den babesa stake-a banatuta egotea da, eta hasieran ez dago.

## Nola hasten den

Sare bat bere token guztiak sortzen duenaren zorroan dituela jaiotzen da. Programak, besterik adierazten ez bazaio, lehen nodoak balida dezan behar den gutxienekoa bakarrik jartzen du stake-an, eta gainerakoa libre uzten du. Stake-a hain gutxi den bitartean, nahikoa litzateke beste pertsona batek bikoitza baino pixka bat gehiago jartzea hark erabakitzeko: horregatik, sare bat sortzen duenak berea jarri behar du banatu aurretik.

Hortik aurrera ez dago plan itxirik. Proiektu pertsonala da. Ez da balidatzailerik bilatzen: ez dago deialdirik, ezta argitaratutako baldintzarik ere. Balidatzen duten nodoak egilearenak dira eta hark pertsonalki ezagutzen dituen pertsonenak; pertsona horiek proiektuaren parte dira, eta egileak haiekin hitz egin du horretaz. Protokoloa irekia da: edonork munta dezake nodo bat programarekin, librea baita. Sarearen gobernua banatzea helburu bat da oraindik, eta bide horretatik egiten da: egileak ezagutzen dituen pertsonei stake-a lagata.

## Aurrekontua eta kontrolerako ekarriko lukeena

Aurrekontua [Tokena](02-el-token.md) orrian dago, bere taularekin eta kalkulu osoarekin. Egilearen abiapuntuko orientazioa da: ez da arau bat, ezta konpromiso bat ere, ezta datadun plan bat ere. Ehunekoak token guztien gainekoak dira: % 60 egilearentzat stake-an, % 10 erreserba, % 3 sarea probatzeko tokenak ateratzen diren funtserako eta % 2 libre egilearentzat. Egileak ezagutzen dituen pertsonentzako stake-ak ez du zifrarik.

Laburbilduz: egileak **bakarrik erabakitzen jarraitzen du** stake-aren bi heren baino gehiago dituen bitartean, hau da, gainerako pertsona guztien stake-a, batera, harenaren erdira iristen ez den bitartean. Bere 60 milioi stake-an daudela, gainerakoek 30 milioi bildu beharko lituzkete.

Kalkulu horretan pisua duten hiru gauza:

- **Erreserba egilearena da, eta berak kudeatzen du.** Haren tokenek «ezin da transferitu» murrizketa daramate urte batzuetan: ezin ditu garaia baino lehen gastatu, ezta bidali ere. Murrizketa horrek ez du eragozten stake gisa jartzea, eta orduan harekin bozkatzen dute: 70 milioi stake-an daudela, gainerako pertsonek 35 bildu beharko lituzkete.
- **Etekina.** Balidatzen duen nodo bateko stake-ak token berriak sortzen ditu jartzen duenarentzat, doikuntza batek finkatzen duen ehunekoan (oraintxe bertan, urtean % {{pct:rewardBps}}), eta etekin hori librea da. Stake gehiago duenak gehiago jasotzen du. Berriro jartzen badu, bere zatia ez da jaisten denborarekin.
- **Komisioak.** Blokeak balidatzaile bakoitzaren stake-aren proportzioan proposatzen dira; beraz, komisioetatik suntsitzen ez dena, batez ere, stake gehien duten nodoetara doa.

**Beste pertsona batzuei lagatzen zaien stake-a.** Egileak pertsonalki ezagutzen dituen eta proiektuaren parte diren pertsonei lagatzen zaie, haiekin hitz eginda. Ez dago deialdirik, ezta argitaratutako baldintzarik edo kopururik ere. Jasotzen duenak ez du trukean ezer ematen, eta berak erabakitzen du harekin zer egin. Lagatako tokenak murrizketa tekniko bat eraman dezake («ezin da transferitu», edo «stake-an nahitaez» epe batez): token horien propietate bat da.

## Nola igaroko litzatekeen gobernua beste esku batzuetara

Ez dago eskualdatze-egintzarik. Mekanismoa betikoa da:

1. Egileak tokenak lagatzen dizkio beste pertsona bati, normalean «stake-an nahitaez» gisa data batera arte, eta data desberdinak dituzten hainbat bidalketatan.
2. Pertsona horrek lagapen bakoitza onartzen du. Une horretatik, token horiek bereak dira, stake-an daude eta harekin bozkatzen dute.
3. Liburuak islatu egiten du: edonork ikus dezake helbide bakoitzak zenbat stake duen eta zein epek lotzen duten.

Egungo arauen bi propietatek ematen diote pisua honi:

- **Ez dago onartutako lagapen bat desegiten duen eragiketarik.** Norbaitek bi heren baino gehiago biltzen dituen bitartean, arau horiek alda ditzake; stake-a zenbat eta banatuago egon, orduan eta adostasun handiagoa beharko da horretarako.
- **Egileak murrizketa bera jar diezaieke** bere token libreei, eta hala stake-an sartzen dira data batera arte. (Dagoeneko stake-an duena lehenago berreskuratu beharko luke, eta epea itxaron.) Ez du botorik galtzen, baina jada ezin ditu stake-tik atera. Kostu bat du: murrizketa duena ezin du laga ere egin mugaeguneratu arte. Horregatik hitz egiten du aurrekontuak urteko mugaegunez: urtero libre geratzen da laga daitekeen zati bat.

Murrizketak ez dira kontrola betiko atxikitzeko modu bat: zatiek libre uzten dituzte tokenak pixkanaka, eta stake-a lagatzea da, hain zuzen, gobernua besteen eskuetara igarotzeko modua. Beste zertarako balio duten [Tokena](02-el-token.md) orrian dago.

## Zer gertatuko litzatekeen egileak bi heren baino gehiago izateari utziko balio

**Bozketetan:**

- Jada ezingo luke bakarrik onartu bi heren baino gehiago eskatzen duen proposamenik: ez doikuntzarik, ez arau berririk, ez eduki-kentzerik, ezta zorro argitaratzailea aldatzerik ere. Beste batzuek alde bozkatzea beharko luke.
- Haren proposamenak aurkezten dituen unean aplikatzeari utziko liokete.
- Heren bat edo gehiago gordeko lukeen bitartean, **ezer ez litzateke onartuko hura gabe**: blokeatzen jarraitu ahalko luke.
- Erdia edo gehiago gordeko lukeen bitartean, larrialdiko geldialdi bat bakarrik aktibatu ahalko luke.
- Heren batetik behera jaistean bakarrik erabaki ahalko lukete gainerakoek hura kontuan hartu gabe, haien artean bi heren baino gehiago biltzen badituzte.

Bada, beraz, tarteko zati bat, bi herenen eta heren baten artean, non inork ez duen bakarrik erabakitzen eta egileak betoa gordetzen duen. Kalkulutik ateratzen dena da.

**Stake-aren mende ez dagoenean:**

- **Zorro argitaratzailea.** Hura kontrolatzen duenak eguneratze automatikoa duten nodoek instalatzen duten programa argitaratzen du (ikus [Nola dabilen](11-como-funciona.md)). Egileak jartzen du. Stake-a duenak baimentzen du, eta nahi duenean ken dezake: egileak bakarrik erabakitzen duen bitartean, berak; gero, bi heren baino gehiago biltzen dituenak. Nodo bat mantentzen duen pertsona bakoitzak eguneratze automatikoa desaktiba dezake berean.
- **Biltegia.** Kodea irekia da eta edonork kopia dezake, baina erreferentziazko biltegia egileak mantentzen du.

**Egilearen jarreran.** Webeko **Legezko oharra** orriak dio egileak bi heren baino gehiago izateari uzten dionean ez duela sareak erabakitzen duenaz erantzungo, jada ezingo duelako ezer inposatu, ezta eragotzi ere. Bigarrena ez da zehatza: heren batekin edo gehiagorekin oraindik eragotzi dezake, eta zorro argitaratzailea kontrolatzen duen bitartean beste ahalmen hori gordetzen du. Egileak tokenari eta Europako arauari buruz duen jarrera [Tokena eta legea](15-el-token-y-la-ley.md) orrian dago.

**Eta sareak beste norabide bat har lezake.** Hipotesi bat da, ez plan bat: gobernua banatuta, beste batzuek egileak erabakiko ez lituzkeen gauzak erabaki litzakete, tokenarekin egiten dena barne. [Tokena](02-el-token.md).

## Orri honek ziurtatu ezin duena

- Banaketa aurrekontukoa izango denik. Abiapuntuko orientazio bat da.
- Noiz gurutzatuko litzatekeen atalase bakoitza, edo gurutzatuko den. Ez dago egutegirik: ez da balidatzailerik bilatzen, eta ikusiz joango denaren mende dago.
- Gobernua banatzera iritsiko denik. Sarea txiki gera daiteke.

Banaketa une bakoitzean nola dagoen bai ikus daiteke: **Sarea** eta **Liburua** ataletan.

**Hurrengoa:** [Balidatzaile izatea](13-ser-validador.md)

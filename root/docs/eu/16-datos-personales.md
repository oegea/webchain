# Datu pertsonalak: zer den publikoa, zer ez idatzi eta nola eskatu zerbait ken dadin

**Norentzat da:** sarea erabiltzen duen edo bertan aplikazio bat argitaratzen duen edonorentzat, eta sarean egon behar ez lukeen bere datu bat aurkitu duenarentzat.

**Zer komeni den aurretik irakurrita izatea:** [Zer da webchain](01-que-es.md) eta [Segurtasun praktikoa](04-seguridad-practica.md). Webeko **Legezko oharra** orriak (orri guztien oinean) azaltzen du, bere aipuekin, egileak nola ulertzen duen sarea Datuak Babesteko Erregelamendu Orokorrean (DBEO; gaztelaniaz, RGPD) nola kokatzen den.

## Lehenik: sarean idazten duzuna publikoa da

Sarean gordetzen den guztia edonork irakur dezake, eta pertsona desberdinen nodoetan kopiatzen da. Ez dago mezu pribaturik, ezta «nire kontaktuentzat soilik» diren daturik ere.

Horregatik, orri honetako eskaerarik garrantzitsuena:

- **Ez idatzi datu pertsonalik (datos personales) sarean**: ez publiko ikusi nahi ez dituzun zureak, ez beste pertsona batzuenak. Izen-abizenak, telefono bat, helbide bat, agiri bat, norbaiten argazki bat, osasun-datuak: horietako ezer ez litzateke sartu behar.
- **Aplikazio bat argitaratzen baduzu, ez diseinatu jendeak bertan datu pertsonalak idatz ditzan.** Egilearen ustez, datu pertsonal bat sarean idaztea erabakitzen duena da hura argitaratu izanaren erantzulea.

Beste pertsona baten datuak haren baimenik gabe argitaratzea ez da zure kontu pribatu bat: legeak, oro har, zu erantzule zaren datu-tratamendutzat hartzen du.

Eskaera hau da babesten duen neurria. Beherago ikusten den bezala, dagoeneko idatzitako datu batekin gero egin daitekeena mugatua da.

## Zer gordetzen duen sareak eta zer ez

| | Gordetzen da? | Nork ikusten du? |
| --- | --- | --- |
| Zure gakoak eta zure 24 hitzak | Sareak ez ditu jasotzen, ezta gordetzen ere: zure nabigatzailean daude, zure pasahitzarekin zifratuta zorroa blokeatuta dagoen bitartean | Beste inork ez, sartzen zaren nodoa zintzoa bada ([Segurtasun praktikoa](04-seguridad-practica.md)) |
| Zure izena, posta elektronikoa edo telefonoa | Sareak ez ditu eskatzen, ezta gordetzen ere | — |
| Jarraipen-cookieak edo analitika | Ez dira erabiltzen | — |
| Konektatzen zaren sare-helbidea (IP) | Nodoaren programak ez du diskoan gordetzen, eta ez du bisiten erregistrorik eramaten; memorian dauka zure konexioak dirauen bitartean eta, gehiegikeriak mugatzeko, segundo batzuez eta eraldatuta. Nodoa mantentzen duenaren makinak edo hornitzaileak egiten duena ez dago programaren esku | Sartzen zaren nodoak ezagutzen du zuri erantzuten dizun bitartean, edozein webgunek bezala |
| Zorroen helbideak eta token-mugimenduak | Bai, beti | Edonork |
| Izenak, domeinuak eta sarearen beraren eragiketetako testuak (eskaera baten arrazoia, proposamen bat, nodo bat mantentzen duenaren adierazpena) | Bai. Kendu egin daitezke, baina ez ezabatu | Edonork, kentzen ez diren bitartean |
| Aplikazioak eta haietan idazten dena | Bai, sareak ezabatzen ez duen bitartean | Edonork, kentzen ez den bitartean |

Zorro-helbide batek ez du esaten nor zaren. Baina harekin egiten duzun guztia helbide horri lotuta eta bistan geratzen da: hura zurekin lotzera iristen denak haren jarduera osoa ikusi ahal izango du. Ezagutzen zaituzten bide batetik eskatzen badituzu tokenak, zeu ari zara lotura hori egiten bidaltzen dizkizunaren aurrean.

Ostatatutako aplikazioak zure zorrotik isolatuta dabiltza, baina isolamendu horrek ez du eragozten aplikazio batek beste web batera eramatea edo kanpoko formulario bat irekitzea: [Segurtasun praktikoa](04-seguridad-practica.md) orriak azaltzen du.

## Sarean egon behar ez lukeen zure datu bat badago

Erakusteari uzteko eska dezakezu. Hiru bide daude. Bat bera ere ez dago enpresa baten mende. **Hasieran, hirurak pertsona baten mende daude praktikan, egilearen mende**, hark mantentzen baitu lehen nodoa eta hark baitu ia stake osoa ([Zergatik existitzen den eta zer defendatzen duen](10-valores.md)).

**1. Datua ikusi duzun nodoa mantentzen duenari idaztea.** Bere nodoak eduki bat erakusteari utz diezaion egin dezake, inoren zain egon gabe (zerrenda batean gehitu eta nodoa berrabiarazi behar du). Bere adierazpena argitaratu badu, nodo horren **Legezko oharra** orriaren hasieran dago, eta harekin nola jarri harremanetan esaten du. Bestela, idatzi egileari. **Hau da bidea zorrorik eta tokenik ez baduzu.**

**2. Sare osoari kentzeko eskatzea.** Edukiaren fitxatik egiten da: bilatu (**Sarea → Kentzeak** atalean, **Eskatu zerbait ken dadin** botoiak bilatzailera darama), ireki haren fitxa eta sakatu **Eskatu app hau ken dadin** (edo **datu hau**, edo **eragiketa honen edukia**, edo **domeinu hau**). Hauek behar dira:

- zorro bat;
- tokenak gordailurako (une honetan, {{tokens:reportDeposit}}) eta eragiketaren komisiorako;
- arrazoi bat aukeratzea («Datu pertsonalak» da bat) eta idatziz azaltzea. **Azalpen hori denen bistan geratzen da betiko: ez errepikatu bertan kendu nahi duzun datua.**

Eskaerak **Sarea → Kentzeak** atalean ikusten eta bozkatzen dira. Stake-a duenak onartzen badu, bi heren baino gehiagorekin, nodo guztiek eduki hori erakusteari uzten diote.

**3. Ezabatzea.** Kasu larrietarako, arauek aukera ematen dute aplikazio batek gordetzen duena nodo guztien diskotik desagerrarazteko, stake-aren % 80rekin. Proposatzeko stake nahikoa duenak bakarrik proposa dezake.

Bakoitza nola dabilen, haien gehiengoak eta epeak [Zergatik existitzen den eta zer defendatzen duen](10-valores.md) eta [Nola dabilen sarea](11-como-funciona.md) orrietan daude.

## Gauza bakoitza benetan noraino iristen den

Komeni da sarea erabili aurretik jakitea, ez ondoren.

**Kentzeak (nodo batean edo sare osoan) edukia webetik eta kontsulta arruntetatik kentzen du. Ez du liburutik kentzen.** Nodo bakoitzak liburu osoa ematen dio eskatzen dion edonori, horrela jartzen baitira nodoak elkarren artean egunean. Liburua deskargatzen duenak kendutakoa ikusten jarraitzen du.

**Ezabatzeak aplikazioek gordetzen dutena desagerrarazten du** (haien kodea, datu bat, haien datu guztiak) nodoen diskotik. Hiru muga ditu:

- **Ez da iristen izenetara, domeinuetara, ezta sarearen beraren eragiketetako testuetara ere.** Horiek kendu baino ezin dira egin.
- **Ezabatutakoaren arrastoa geratzen da:** zer helbidek idatzi zuen, zer aplikaziotan, zer eragiketarekin eta noiz, eta edukiaren hatz-marka bat. Hatz-marka bat edukitik abiatuta kalkulatzen den zenbaki bat da, eta ez du hura berreraikitzeko aukerarik ematen; baina datu labur eta asmagarri baterako, hala nola telefono bat edo agiri-zenbaki bat, zein zen susmatzen duenak hatz-markaren aurka proba dezake eta berretsi.
- **Ez da iristen norbaitek lehenago egindako kopietara**, ezta programa aldatu batekin dabilen nodo batek egiten duenera ere.

**Zorroen helbideak eta token-mugimenduak ezin dira ezabatu.** Sarearen kontabilitatea dira.

**Honetako ezer ez da berehalakoa.** Nodo bat mantentzen duenak berrabiarazi egin behar du, eta sarearen bozketak bere epea du (erabakitzen duenak gehiengoa bakarrik izan ezean).

Teknologia honen muga bat da. Horregatik, babesten duena datua ez idaztea da.

## Nola kokatzen den hau DBEOn

Jarraian datorrena egilearen jarrera da, Legezko oharra orrian arrazoitua, oinarritzat dituen epai eta gidalerroekin. Ez da ebazpen bat: inongo auzitegik edo agintaritzak ez du sare honi buruzko iritzirik eman.

- **Minimizazioa eta diseinutik bertatik babestea.** Sarea datu pertsonalen beharrik ez izateko egina dago, eta nodoaren programak ez du IP helbiderik diskoan gordetzen.
- **Nor den gauza bakoitzaren erantzule.** Egilearen ustez, datu pertsonal bat sarean idazten duenak erabakitzen du tratamendu hori, eta hura da haren erantzule. Nodo bat mantentzen duenak argitaratutakoaren kopia bat gorde eta ematen du, hura aukeratu edo ezagutu gabe, eta erabakitzen duenaren erantzule da: horregatik utz diezaioke eduki bat bere nodoan erakusteari, eta argitara dezake nola abisatu behar zaion.
- **Ezabatzeko eskubidea (derecho de supresión).** Hor egokitzen dira sare hauek okerren arauan, eta ezintasun teknikoak ez du aitzakia gisa balio. Hemen hiru modutan erantzuten zaio: daturik ez eskatuz, erakusteari utziz (nodo batean edo sare osoan) eta ezabatuz, goian esandako mugekin.

Orri honek baieztatzen **ez** duena: sare hau DBEOren araberakoa dela adierazten duen erabakirik badagoenik. Europako agintaritzek ez dute gomendatzen datu pertsonalak mota honetako sareetan gordetzea; horixe da orri honen hasierako eskaeraren arrazoia.

## Norengana jo

- **Zure datuei buruzko eskubide bat baliatzeko, edo zorrorik izan gabe eduki baten berri emateko:** sartzen zaren nodoa mantentzen duenarengana, bere adierazpena **Legezko oharra** orrian argitaratu badu; bestela, egilearengana.
- **Sare osoan kentzeko eskatzeko:** edukiaren fitxatik, goian azaltzen den bezala.
- **Egileari idazteko:** [proiektuaren GitHubeko repositorioaren](https://github.com/oegea/webchain) bidez (publikoa da: ez jarri han datua) edo posta elektronikoz [imoriol@duck.com](mailto:imoriol@duck.com) helbidera.

**Hurrengoa:** [Garatzaileentzako gida](20-desarrolladores.md)

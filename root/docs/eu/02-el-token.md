# Tokena

**Norentzat da:** sarea zer den gutxi gorabehera badakienarentzat, eta ulertu nahi duenarentzat haren tokenak zertarako balio duen, nola dagoen banatuta eta nork erabakitzen duen.

**Zer komeni den aurretik irakurrita izatea:** [Zer da webchain](01-que-es.md).

## Zer den: sarearen erabilera arautzeko mekanismo bat

Sare honen tokenak gaur **{{token:name}}** du izena ({{token:symbol}}). Ez da dirua. Jaberik gabeko sare bat zaborrez ez betetzea eta eusten dionak hari buruz erabaki ahal izatea ahalbidetzen duen pieza da. Arrazoibideak lau urrats ditu.

**1. Zerbaitek mugatu behar du bakoitzak zenbat idazten duen.** Argitaratzeak ezer kostatuko ez litzatekeen sare ireki batean, robot bat nahikoa litzateke arratsalde batean betetzeko eta eusten dioten ordenagailuak gainezka jartzeko.

**2. Programak ez du baimenak ematen dituen jaberik.** Zerbitzu arrunt batek baimenekin eta kuotekin konpontzen du: «zuri hainbeste argitaratzen uzten dizut». Hemen muga zerbait da, pertsona bakoitzak eduki, gastatu eta beste bati pasa diezaiokeena baimenik eskatu gabe. Hori da tokena. Hasieran, ia guztiak pertsona batek ditu, egileak, eta hark doan ematen dizkio sarea probatzeko eskatzen dizkionari.

**3. Horregatik kontsumitzen ditu tokenak sarea erabiltzeak.** Liburuan idazten den eragiketa bakoitzak doikuntzek finkatzen duten komisioa kontsumitzen du, eta hartatik beste doikuntza batek finkatzen duen zatia suntsitzen da. Aplikazio bat argitaratzeak, edo erraz aurkitzeko moduko izen bat alokatzeak, tokenak kontsumitzen ditu halaber. Sarea gainezka jarri nahi duena tokenik gabe geratzen da.

**4. Sareari eusten dionak tokenak jasotzen ditu hori egiteagatik.** Sinatzen duen nodo bat stake-arekin babesten duenak token berriak jasotzen ditu, doikuntza batek finkatzen duen ehunekoan: haiekin sarea erabiltzen jarrai dezake, eta badu nondik eman beste batzuei. Nodo bat mantentzen duenak proposatzen dituen blokeetako komisioetatik suntsitzen ez dena jasotzen du. Stake-a jartzen ez duenak eta nodorik mantentzen ez duenak ez du horretatik ezer jasotzen.

Hortik dator tokenaren bigarren lana, garrantzitsuena: **erabakitzea**. Stake gisa jarritako tokenek zehazten dute:

- **zein nodok balidatzen duten** (gutxieneko stake bat biltzen dutenek; oraintxe bertan, {{tokens:minStake}});
- **sarea nola dabilen**: doikuntzak, arauak, nodoaren programaren bertsio berri bat zein bloketatik aurrera dagoen indarrean eta zein zorrok argitara dezakeen, tokenaren izena bera;
- **zein eduki kentzen den** saretik, norbaitek eskatzen duenean.

Pertsona bakoitzak **stake-an** daukanaren pisuarekin bozkatzen du. Zorro batean solte dauden tokenek, jarri gabeek, ez dute bozkatzen.

Beraz, **tokenak banatzea gobernua banatzea da**. Norbaiti kopuru handi bat ematea sareak nola funtzionatzen duen erabakitzeko ahotsa eta botoa ematea da.

Stake-aren zati bakoitzak zer ahalbidetzen duen, egungo arauen arabera: heren batek edo gehiagok blokeatu egiten du; erdiak edo gehiagok larrialdiko geldialdi bat aktiba dezake; bi heren baino gehiagok erabaki egiten du; % 80k edo gehiagok edukia ezaba dezake. Xehetasuna [Banaketa eta gobernua](12-reparto-y-gobierno.md) orrian dago.

## Token batek «balio» duena

Balio duena ahalbidetzen duena da: **sarea erabiltzea** eta **haren erabakietan pisua izatea**. Horrekin irakurri behar da gainerako guztia:

- Tranpa egiten duen nodo bati stake-a jartzen dionak **arriskatzen** duena ez da dirua: sarea erabiltzeko duen gaitasunaren eta bere botoaren zati bat da.
- Stake-a jartzen duenak **jasotzen** duena, gauza bera: boto gehiago eta, gaurko doikuntzekin, sarea erabiltzeko tarte zabala.
- Sarea probatzen duenak **jasotzen** duena hura erabili ahal izateko behar duena da.

## Tokena ez da saltzen: doan ematen da

**Ez da saltzen.** Inork ez du diruaren truke eskaintzen, ezta beste inolako kontraprestazioren truke ere, eta ez du preziorik. Egilearentzat proiektu pertsonala da, ez profesionala: dituen tokenak doan ematen ditu, orri honek deskribatzen dituen mekanismoekin (probatzeko kopuru txikiak; murrizketa teknikoak stake-lagapenetan).

**Bistan dagoena.** Egileak nori bidali dizkion tokenak, zenbat eta zein murrizketarekin, liburuan dago.

**Tokena daukanarena da.** Egungo arauekin, token bat daukanak bakarrik mugi dezake. Hirugarren batek tokena bere kontura eskainiko balu, proiektu honekin loturarik gabe egingo luke, eta arauak eskaintza egiten duenari ezartzen dizkion betebeharrak harenak lirateke. Tokena Europako arauaren aurrean nola kokatzen den [Tokena eta legea](15-el-token-y-la-ley.md) orrian dago.

**Gobernua banatuko balitz.** Stake-a banatuko balitz egileak jada bakarrik erabakiko ez lukeen arte, sareari buruzko erabakiak orduan gobernatuko luketenenak lirateke. Sarea sendoagoa izan dadin gobernua banatzeak berekin dakar besteek beste zerbait erabakitzea onartzea. Egileak stake-aren heren bat edo gehiago gordeko lukeen bitartean, hura gabe ere ez litzateke erabakiko ([Banaketa eta gobernua](12-reparto-y-gobierno.md)).

## Zenbat token jaio ziren eta norentzat izan ziren

Mota honetako sare bat kolpe batean sortzen da. Une horretan, programak hasierako token guztiak zorro bakar batean jartzen ditu: sarea sortzen duenarenean, **zorro sortzailea** deitzen denean. Sare honetan, sortu zuena egilea da, Oriol Egea.

Programak, besterik adierazten ez bazaio, **100.000.000** token sortzen ditu. Sarea sortzen duenak beste zifra bat aukera dezake une horretan. Hasierako zifra hori lehen blokean idatzita geratzen da; hortik aurrera, guztizkoa igo egiten da etekinarekin eta jaitsi suntsitzen denarekin.

Gaur zenbat dauden, zenbat dauden stake-an eta norenak diren bloke bakoitzarekin aldatzen da, eta horregatik ez dago hemen idatzita. Webean dago: **Liburua** atalak erakusten du tokenak nondik atera diren eta nora joan diren, eta **Sarea** atalak nodo bakoitza erakusten du, nork jarri dion stake-a eta zenbat.

Xehetasunez azaltzen du [Nola lortzen, sortzen eta suntsitzen diren](03-como-se-obtienen.md) orriak.

## Nork erabakitzen duen

**Egileak stake-aren bi heren baino gehiago dituen bitartean, hark erabakitzen du.** Edozein arau alda dezake inori galdetu gabe, eta haren proposamenak aurkezten dituen unean aplikatzen dira. Hasieran berak bozkatzen du. Zergatik hasten den horrela [Zer da webchain](01-que-es.md) orrian dago.

Bi ondorio:

- **Ia etekin guztia ia stake guztia duenarentzat da, eta ia komisio guztiak hura biltzen duen nodoarentzat.** Hasieran, bi gauzak egilearenak dira. Hori aldatu egiten da stake-a lagatzen den eta beste nodo batzuek balidatzen duten neurri berean.
- **Etekinak ez du gobernua banatzen: gorde egiten du.** Bakoitzak daukanaren proportzioan ematen duenez, gehiago duenak gehiago jasotzen du. Gobernua eskuz aldatzeko, stake-a laga behar da; ez da berez gertatzen.

Bakarrik erabakitzeari uzteko moduak ez du mekanismo berezirik behar: tokenak beste pertsona batzuei lagatzea da, stake gisa jar ditzaten. Lagapen bakoitza liburuan idatzita geratzen da.

Bada, gainera, stake-aren mende ez dagoen ahalmen bat: **zorro argitaratzailea**, nodoek beren kabuz instalatzen duten programa argitaratzen duena. Egileak jartzen du, eta stake-a duenaren bozketa batek ken dezake. [Zer da webchain](01-que-es.md) orrian azaltzen da, eta, bere arriskuekin, [Nola dabilen](11-como-funciona.md) orrian.

## Ez dago plan itxirik

Inork ez daki hau nolakoa izango den urte batzuk barru, eta orri honek ez du iragartzen. Esan daitekeena da nolakoa den: proiektu pertsonal bat. Ez da balidatzailerik bilatzen: ez dago deialdirik, ezta argitaratutako baldintzarik ere. Balidatzen duten nodoak egilearenak dira eta hark pertsonalki ezagutzen dituen pertsonenak; pertsona horiek proiektuaren parte dira, eta egileak haiekin hitz egin du horretaz. Protokoloa irekia da: edonork munta dezake nodo bat programarekin, librea baita. Sarearen gobernua banatzea helburu bat da oraindik, eta bide horretatik egiten da: egileak ezagutzen dituen pertsonei stake-a lagata.

Jarraian datozenak (murrizketak eta aurrekontua) hasteko erabiltzen diren tresnak eta orientazioa dira.

## Murrizketadun tokenak: hainbat erabilera dituen tresna bat

Sareak tokenak **murrizketa batekin** bidaltzeko aukera ematen du, eta arauek berek betearazten dute murrizketa hori. Bi daude, eta bidalketa bakoitzak bakarra darama. Webean duten izen bera dute:

- **«Ezin da transferitu»**, data batera arte. Tokenak jasotzen dituenarenak dira, baina data horretara arte ezin ditu bidali, ezta gastatu ere. **Stake gisa jar ditzake, ordea**, eta orduan bozkatu egiten dute.
- **«Stake-an nahitaez»**, data batera arte. Tokenak stake-an iristen dira jada, lagatzen dituenak adierazten duen nodoan, eta onartzen direnetik bozkatzen dute. Jasotzen dituenak beste nodo batera eraman ditzake (mugitutakoa epe batez «bidean» geratzen da berriro mugitu ahal izan aurretik), baina ezin ditu stake-tik atera data horretara arte. Nodo batean dauden bitartean, haren arriskua dute: nodo horrek tranpa egiten badu, zigorrak finkatzen duen zatia galtzen da.

**Zertarako balio du.** Ez dago arrazoi bakarra; multzo bat da. Batzuk:

- **Stake-a zatika lagatzea**: zati bat urtero mugaeguneratzen da, dena kolpetik izan beharrean.
- **Etorkizunerako funts bat bereiztea** (erreserba), egungo arauekin inork garaia baino lehen gasta ezin dezakeena, ezta egileak ere.
- **Norberak bere burua denen bistan konprometitzea**: edonork egiazta dezake liburuan token horiek ezin direla mugitu data batera arte.
- **Segurtasuna**: gakoa lapurtzen badizute, murrizketadun tokenak ezin dira beste zorro batera bidali epeak dirauen bitartean.
- **Sarea hasieran txiki mantentzea**: erabakietako pisua ez dadila eskuz aldatu lagundu daitekeena baino azkarrago. Adibidez: egileak ezagutzen dituen pertsonei stake-a lagatzen die, eta haiek berehala pasatzen diete sareaz beste ideia bat duten ezezagunei. Eskubidea izango lukete, baina goizegi litzateke proiektua txikia den bitartean.
- **Tokenak balio duen horretarako balio izaten jarraitzea**: kolpetik token libre asko zirkulatuko balira, erabilera mugatzeari utziko liokete.

Sarea erabiltzeko eta probatzeko kopuru txikiek ez dute murrizketarik.

Murrizketa bat ez da betiko atxikitzeko modu bat: mugaeguneratzen den zati bakoitzak libre uzten ditu token horiek, eta stake-a lagatzea da, hain zuzen, gobernua besteen eskuetara igarotzeko modua.

**Nola dabilen**, egungo arauen arabera:

- **Inork ezin dizu murrizketarik inposatu.** Murrizketadun bidalketa bat zuk onartzeko zain geratzen da (webak «eskaintza» deitzen dio): tokenak lagatzen dituenarengandik ateratzen dira eta bereizita geratzen dira zuk onartu arte (eta orduan hasten da epea zenbatzen), baztertu arte, edo egin zuenak baliogabetu arte. Onartzea eragiketa bat da: saldo librea behar duzu haren komisiorako.
- **Behin onartuta, ez dago hura desegiten duen eragiketarik.** Ez laga zuenak ez beste inork ezin ditu tokenak berreskuratu, ezta epea laburtu edo luzatu ere. Hori aldatzeko arau berriak onartu beharko lirateke, stake-aren bi heren baino gehiagorekin eta denen bistan.
- **Murrizketa duena ez dago zure saldoan.** Aparte gordetzen da, eta, hala, ez komisio batek ez ordainketa batek ezin dute ukitu.
- **Etekina librea da.** Token horiek stake-an egonda ematen dutena zure saldo arruntera doa.
- **Epea mugaeguneratzean**, baldintzaren mende egoteari uzten diote: stake-an dagoena stake arrunt bihurtzen da, eta geldirik dagoena zure saldora pasatzen da **Askatu dagoeneko mugaeguneratu dena** botoiarekin.
- Egungo arauek 100 tokeneko gutxienekoa finkatzen dute murrizketadun bidalketa bakoitzeko, eta 3.650 eguneko (hamar urteko) gehieneko epea.

Horrek gainerakoei ematen dien bermea arauak aldatzea zaila den bezain sendoa da, eta hori stake-a nola dagoen banatuta dagoenaren araberakoa da.

## Aurrekontua: abiapuntuko orientazio bat

Hau **ez da arau bat, ezta konpromiso bat ere, ezta datadun plan bat ere**. Egileak hasierako tokenak banatzen hasteko duen orientazioa da, eta alda daiteke, ikusiz joan ahala. Benetan egiten duena liburuan geratzen da.

Ehunekoak beti dira **token guztien gainekoak**: % 5 bost milioi dira. Beste pertsona batzuentzako stake-partidak ez dira kupoak, ezta eskaintzen den zerbait ere: egileak pertsonalki ezagutzen dituen pertsonentzat dira, eta bakoitzarekin hitz egiten da.

| Guztizkoaren zatia | Tokenak | Zertarako | Nola |
| --- | --- | --- | --- |
| % 60 | 60.000.000 | Egilea, stake-an, lehen nodoaren gainean | «Stake-an nahitaez» murrizketarekin, urte desberdinetan mugaeguneratzen diren hainbat bidalketatan. |
| % 20 | 20.000.000 | Egileak ezagutzen dituen eta nodo bat mantentzen duten pertsonentzako stake-a | Stake-an; normalean murrizketa tekniko batekin eta zatika. |
| % 10 | 10.000.000 | Erreserba | Egilearen aparteko zorro batean, «ezin da transferitu» urte batzuetan. |
| % 5 | 5.000.000 | Egileak aurrerago ezagutuko dituen beste pertsona batzuentzako stake-a | Era berean. |
| % 3 | 3.000.000 | Sarea probatzeko tokenak eskatzen dituena | Kopuru txikiak, libreak, doan. |
| % 2 | 2.000.000 | Egilea, libreak | Komisioak eta egunerokoa. |

**Beste pertsona batzuei lagatzen zaien stake-a.** Egileak pertsonalki ezagutzen dituen eta proiektuaren parte diren pertsonei lagatzen zaie, haiekin hitz eginda. Ez dago deialdirik, ezta argitaratutako baldintzarik edo kopururik ere. Jasotzen duenak ez du trukean ezer ematen, eta berak erabakitzen du harekin zer egin. Lagatako tokenak murrizketa tekniko bat eraman dezake («ezin da transferitu», edo «stake-an nahitaez» epe batez): token horien propietate bat da.

**Erreserba egilearena da, eta berak kudeatzen du.** «Ezin da transferitu» murrizketak garaia baino lehen gastatzea edo bidaltzea eragozten dio. Ez dio eragozten stake gisa jartzea, eta orduan harekin bozkatzen du.

### Kontuz taula irakurtzean: token-ehunekoak dira, ez boto-ehunekoak

Erraza da «% 60» ikustea, gogoratzea erabakitzeko bi heren baino gehiago (% 66,7) behar direla, eta ondorioztatzea banaketa honekin egileak bakarrik erabakitzeari uzten diola. **Ez da horrela.** Stake-an dauden tokenek bakarrik bozkatzen dute. Kalkulua, banaketa zehazki taulakoa dela suposatuz:

```
Tokenak guztira:                       100.000.000

Stake-an, egilearenak:                  60.000.000
Stake-an, beste pertsona batzuenak:     20.000.000
Stake-an, guztira:                      80.000.000   ← honen gainean bozkatzen da

Stake-an ez daudenak, botorik gabe:     20.000.000   (erreserba, aurreragokoa,
                                                      erabiltzaileak, eta egilearen librea)

Egilearen boto-zatia:        80tik 60 = % 75   → bi heren baino gehiago: bakarrik erabakitzen jarraitzen du
Beste pertsonen zatia:       80tik 20 = % 25   → heren bat baino gutxiago: elkarrekin ezin dute geldiarazi
```

Beste % 5a ere stake-an jarriko balitz: 85etik 60, % 70,6. Bi heren baino gehiago da oraindik. Eta egileak erreserba jartzen badu: 90etik 70, % 77,8.

**Zer gertatu beharko litzateke bakarrik erabakitzeari uzteko?** Stake-aren bere zatia bi herenera edo gutxiagora jaistea. 80 milioi stake-an daudela, 6,66 milioi baino pixka bat gehiago (6.666.667 token) pasatu beharko lizkieke beste pertsona batzuei, haiek jar ditzaten, **bere 60 milioietatik**. Ez dago horretarako datarik, eta ez da agintzen.

Urrats bakoitzean zer gertatzen den [Banaketa eta gobernua](12-reparto-y-gobierno.md) orrian dago.

## Sarea probatzen duenarentzako tokenak

Tokenak lor daitezke, bai. Sarea probatu nahi duenak egileari eska diezazkioke: zorro-helbide bat esatea besterik ez da behar. Kopuru txiki bat jasotzen du, gutxi gorabehera berdina denentzat, doan eta baldintzarik gabe: ez da beste ezer eskatzen ez gordetzen, ez da galdetzen zertarako nahi diren, eta ez da trukean ezer espero. Gerta daiteke egileak eskaera bati ez erantzutea.

Ez dira lan baten ordainketa, eta ez dute murrizketarik. Probatzeko balio dute: aplikazio bat argitaratzeko, izen bat alokatzeko, eragiketa batzuk egiteko.

**Nola eskatzen diren:** idatzi egileari (posta elektronikoz `imoriol@duck.com` helbidera, edo `https://github.com/oegea/webchain` gunean, publikoa dena), zorro-helbide bat adieraziz, `w` letraz hasten dena. Nola sortu [Lehen urratsak](05-primeros-pasos.md) orrian dago.

Ez da balidatzailerik bilatzen: ez dago deialdirik, ezta argitaratutako baldintzarik ere. Balidatzen duten nodoak egilearenak dira eta hark pertsonalki ezagutzen dituen pertsonenak; pertsona horiek proiektuaren parte dira, eta egileak haiekin hitz egin du horretaz. Protokoloa irekia da: edonork munta dezake nodo bat programarekin, librea baita. Egileak stake-a laga diezaieke pertsona horiei, normalean murrizketa tekniko batekin. Balidatzea zer den eta zer dakarren [Balidatzaile izatea](13-ser-validador.md) orrian dago.

**Hurrengoa:** [Nola lortzen, sortzen eta suntsitzen diren](03-como-se-obtienen.md)

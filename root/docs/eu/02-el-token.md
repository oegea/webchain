# Tokena

**Norentzat da:** sarea zer den gutxi gorabehera badakienarentzat, eta ulertu nahi duenarentzat haren tokenak zertarako balio duen, nola dagoen banatuta eta nork erabakitzen duen.

**Zer komeni den aurretik irakurrita izatea:** [Zer da webchain](01-que-es.md).

## Zer den: sarearen erabilera arautzeko mekanismo bat

Sare honen tokenak gaur **{{token:name}}** du izena ({{token:symbol}}). Ez da dirua. Jaberik gabeko sare bat zaborrez ez betetzea eta eusten dionak hari buruz erabaki ahal izatea ahalbidetzen duen pieza da. Arrazoibideak lau urrats ditu.

**1. Zerbaitek mugatu behar du bakoitzak zenbat idazten duen.** Argitaratzeak ezer kostatuko ez litzatekeen sare ireki batean, robot bat nahikoa litzateke arratsalde batean betetzeko eta eusten dioten ordenagailuak gainezka jartzeko.

**2. Programak ez du baimenak ematen dituen jaberik.** Zerbitzu arrunt batek baimenekin eta kuotekin konpontzen du: «zuri hainbeste argitaratzen uzten dizut». Hemen muga zerbait da, pertsona bakoitzak eduki, gastatu eta beste bati pasa diezaiokeena baimenik eskatu gabe. Hori da tokena. Hasieran, ia guztiak pertsona batek ditu, egileak, eta horregatik gaur hari eskatu behar zaizkio; lagatzen dituen neurrian, eman dezaketen pertsona gehiago egongo dira.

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

## Prezioa, salmenta, eta hau negozio bat den

Hau da arretaz irakurtzen duen edonork egiten duen galdera; beraz, osorik doa.

**Egileak bere buruaz baieztatzen duena.** Dituen tokenak trukean ezer eskatu gabe ematen ditu. Sarearen hasierako egoeran, berak ez du tokenik saltzen. Harentzat proiektu pertsonala da, ez profesionala, eta ez du trukean ezer jasotzen. Nori bidali dizkion tokenak, zenbat eta zein murrizketarekin, liburuan dago. Trukean ezer jaso ez duela berak baieztatzen duena da: saretik kanpo egindako ordainketa batek ez du arrastorik uzten bertan.

**Egileak kontrolatzen ez duena.** Egungo arauekin, token bat daukanak bakarrik mugi dezake, eta saretik kanpo beste pertsona batekin adosten duena inork ez du ikusten, eta inork ezin du desegin. Norbaitek bereak saltzea erabakitzen badu, bere erabakia da, eta legezko ondorioak izan ditzake pertsona horrentzat: tokena jendeari eskaintzen dionak dagokion legea bete behar du ([Tokena eta legea](15-el-token-y-la-ley.md)). Horregatik, «tokenak ez du preziorik» esaldiak oraina deskribatzen du eta ez da promesa bat: ez dago egilearen esku. Norbaitek sare honetako tokenak erostea edo saltzea proposatzen badizu, edo errentagarritasun bat agintzen badizu, ez dihardu egilearen izenean.

**Hipotesi bat.** Ez da plan bat, ezta asmo-adierazpen bat ere; gobernua banatzetik ondorioztatzen dena da. Sarea haziko balitz, eta stake-a banatuko balitz egileak jada bakarrik erabakiko ez lukeen arte, sareak beste norabide bat har lezake: norbaitek tokena diruaren truke eskaintzea, nodoek egilearenak ez diren programa-bertsioak exekutatzea, mantentze-lana beste pertsona baten eskuetara igarotzea. Orduan gobernatuko luketenen erabakia litzateke, ez egilearena, eta tokena eskainiko lukeenak dagokion legea bete beharko luke. Sarea sendoagoa izan dadin gobernua banatzeak berekin dakar besteek beste zerbait erabakitzea onartzea. Agertoki horretan egileak ez luke jada bakarrik erabakiko; stake-aren heren bat edo gehiago gordeko lukeen bitartean, hura gabe ere ez litzateke erabakiko ([Banaketa eta gobernua](12-reparto-y-gobierno.md)).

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

Inork ez daki hau nolakoa izango den urte batzuk barru, eta orri honek ez du iragartzen. Esan daitekeena da nola hasten den: erabilera gutxirekin, ia erabilera pertsonalekoa, ezagunei irekia. Horrela gera daiteke. Edo hazi, norbaitek bere borondatez balidatzaile gisa batu nahi badu. Edo ikusiz joango dena.

Jarraian datozenak (murrizketak eta aurrekontua) hasteko erabiltzen diren tresnak eta orientazioa dira.

## Murrizketadun tokenak: hainbat erabilera dituen tresna bat

Sareak tokenak **murrizketa batekin** bidaltzeko aukera ematen du, eta arauek berek betearazten dute murrizketa hori. Bi daude, eta bidalketa bakoitzak bakarra darama. Webean duten izen bera dute:

- **«Ezin da transferitu»**, data batera arte. Tokenak jasotzen dituenarenak dira, baina data horretara arte ezin ditu bidali, ezta gastatu ere. **Stake gisa jar ditzake, ordea**, eta orduan bozkatu egiten dute.
- **«Stake-an nahitaez»**, data batera arte. Tokenak stake-an iristen dira jada, lagatzen dituenak adierazten duen nodoan, eta onartzen direnetik bozkatzen dute. Jasotzen dituenak beste nodo batera eraman ditzake (mugitutakoa epe batez «bidean» geratzen da berriro mugitu ahal izan aurretik), baina ezin ditu stake-tik atera data horretara arte. Nodo batean dauden bitartean, haren arriskua dute: nodo horrek tranpa egiten badu, zigorrak finkatzen duen zatia galtzen da.

**Zertarako balio du.** Ez dago arrazoi bakarra; multzo bat da. Batzuk:

- **Balidatzaile bati zatika lagatzea**: zati bat urtero mugaeguneratzen da, dena kolpetik izan beharrean.
- **Etorkizunerako funts bat bereiztea** (erreserba), egungo arauekin inork garaia baino lehen gasta ezin dezakeena, ezta egileak ere.
- **Norberak bere burua denen bistan konprometitzea**: edonork egiazta dezake liburuan token horiek ezin direla mugitu data batera arte.
- **Segurtasuna**: gakoa lapurtzen badizute, murrizketadun tokenak ezin dira beste zorro batera bidali epeak dirauen bitartean.
- **Sarea hasieran txiki mantentzea**: eskuz ez dadila aldatu lagundu daitekeena baino azkarrago. Egileak gogoan dituen bi kasu. Bat: konfiantzazko pertsonei pisua lagatzen die, eta haiek berehala pasatzen diete sareaz beste ideia bat duten ezezagunei; eskubidea izango lukete, baina goizegi litzateke proiektua txikia den bitartean. Bestea: token libreak dituen norbait haiek saltzen hasten da, edo haiek saltzeko aplikazio bat argitaratzen du, egileak oraindik bakarrik erabakitzen duen bitartean. Horrek egileari eragingo lioke: beste batek egindako salmenta bat hari egotz lekioke, eta zalantzan jarriko luke haren lege-jarrerak oinarri duen doakotasuna ([Tokena eta legea](15-el-token-y-la-ley.md)).
- **Tokenak balio duen horretarako balio izaten jarraitzea**: kolpetik token libre asko zirkulatuko balira, erabilera mugatzeari utziko liokete.

Sarea erabiltzeko eta probatzeko kopuru txikiek ez dute murrizketarik.

Murrizketa bat ez da betiko atxikitzeko modu bat: mugaeguneratzen den zati bakoitzak libre uzten ditu token horiek, eta stake-a lagatzea da, hain zuzen, gobernua besteen eskuetara igarotzeko modua.

**Nola dabilen**, egungo arauen arabera:

- **Inork ezin dizu murrizketarik inposatu.** Murrizketadun bidalketa bat eskaintza bat da: tokenak lagatzen dituenarengandik ateratzen dira eta bereizita geratzen dira zuk onartu arte (eta orduan hasten da epea zenbatzen), baztertu arte, edo egin zuenak baliogabetu arte. Onartzea eragiketa bat da: saldo librea behar duzu haren komisiorako.
- **Behin onartuta, ez dago hura desegiten duen eragiketarik.** Ez laga zuenak ez beste inork ezin ditu tokenak berreskuratu, ezta epea laburtu edo luzatu ere. Hori aldatzeko arau berriak onartu beharko lirateke, stake-aren bi heren baino gehiagorekin eta denen bistan.
- **Murrizketa duena ez dago zure saldoan.** Aparte gordetzen da, eta, hala, ez komisio batek ez ordainketa batek ezin dute ukitu.
- **Etekina librea da.** Token horiek stake-an egonda ematen dutena zure saldo arruntera doa.
- **Epea mugaeguneratzean**, baldintzaren mende egoteari uzten diote: stake-an dagoena stake arrunt bihurtzen da, eta geldirik dagoena zure saldora pasatzen da **Askatu dagoeneko mugaeguneratu dena** botoiarekin.
- Egungo arauek 100 tokeneko gutxienekoa finkatzen dute murrizketadun bidalketa bakoitzeko, eta 3.650 eguneko (hamar urteko) gehieneko epea.

Horrek gainerakoei ematen dien bermea arauak aldatzea zaila den bezain sendoa da, eta hori stake-a nola dagoen banatuta dagoenaren araberakoa da.

## Aurrekontua: abiapuntuko orientazio bat

Hau **ez da arau bat, ezta konpromiso bat ere, ezta datadun plan bat ere**. Egileak hasierako tokenak banatzen hasteko duen orientazioa da, eta alda daiteke, ikusiz joan ahala. Benetan egiten duena liburuan geratzen da.

Ehunekoak beti dira **token guztien gainekoak**: % 5 bost milioi dira.

| Guztizkoaren zatia | Tokenak | Zertarako | Nola |
| --- | --- | --- | --- |
| % 60 | 60.000.000 | Egilea, stake-an, lehen nodoaren gainean | «Stake-an nahitaez» murrizketarekin, urte desberdinetan mugaeguneratzen diren hainbat bidalketatan. |
| % 20 | 20.000.000 | Hasierako balidatzaileak | Stake-an, beren nodoetan; ziurrenik murrizketarekin eta zatika, kasuaren arabera. |
| % 10 | 10.000.000 | Erreserba | Egilearen aparteko zorro batean, «ezin da transferitu» urte batzuetan. |
| % 5 | 5.000.000 | Geroago iritsiko diren balidatzaileak | Era berean. |
| % 3 | 3.000.000 | Sarea probatzen duena | Kopuru txikiak, libreak, ezeren truke ez. |
| % 2 | 2.000.000 | Egilea, libreak | Komisioak eta egunerokoa. |

**Balidatzaile batek jasoko lukeena.** Ez dago zifra finkaturik: gehienez ere, guztizkoaren % 5 edo % 10 ingurukoa, eta ikusiz joan ahala; ziurrenik murrizketarekin eta zatika. Ez da eskaintza bat: kasuz kasu hitz egiten da. Gaurko doikuntzekin, horrelako stake batek ematen duenarekin sarea lasai erabil daiteke.

**Oreka.** Balidatzen duenari lagatzen zaiona kopuru handia da, murrizketarekin. Probatzen duenari ematen zaiona gutxi da, eta librea.

**Erreserba egilearena da, eta berak kudeatzen du.** «Ezin da transferitu» murrizketak garaia baino lehen gastatzea edo bidaltzea eragozten dio. Ez dio eragozten stake gisa jartzea, eta orduan harekin bozkatzen du.

### Kontuz taula irakurtzean: token-ehunekoak dira, ez boto-ehunekoak

Erraza da «% 60» ikustea, gogoratzea erabakitzeko bi heren baino gehiago (% 66,7) behar direla, eta ondorioztatzea banaketa honekin egileak bakarrik erabakitzeari uzten diola. **Ez da horrela.** Stake-an dauden tokenek bakarrik bozkatzen dute. Kalkulua, banaketa zehazki taulakoa dela suposatuz:

```
Tokens en total:                       100.000.000

En stake, del autor:                    60.000.000
En stake, de los validadores iniciales: 20.000.000
En stake, en total:                     80.000.000   ← sobre esto se vota

No están en stake y no votan:           20.000.000   (reserva, validadores posteriores,
                                                      usuarios, y lo libre del autor)

Parte del voto del autor:   60 de 80 = 75 %   → más de dos tercios: sigue decidiendo solo
Parte de los validadores:   20 de 80 = 25 %   → menos de un tercio: juntos no pueden frenarle
```

Geroagoko balidatzaileek ere stake-a jartzen dutenean: 85etik 60, % 70,6. Bi heren baino gehiago da oraindik. Eta egileak erreserba jartzen badu: 90etik 70, % 77,8.

**Zer gertatu beharko litzateke bakarrik erabakitzeari uzteko?** Stake-aren bere zatia bi herenera edo gutxiagora jaistea. 80 milioi stake-an daudela, 6,66 milioi baino pixka bat gehiago (6.666.667 token) pasatu beharko lizkieke beste pertsona batzuei, haiek jar ditzaten, **bere 60 milioietatik**. Ez dago horretarako datarik, eta ez da agintzen.

Urrats bakoitzean zer gertatzen den [Banaketa eta gobernua](12-reparto-y-gobierno.md) orrian dago.

## Sarea probatzen duenarentzako tokenak

Aurrekontuaren zati bat sarea probatzen duenari kopuru txiki eta libreak emateko da: aplikazio bat argitaratzeko, izen bat alokatzeko, eragiketa batzuk egiteko. Sarea erabilera gutxirekin hasten da, ia pertsonala, ezagunei irekia; probatu nahi duenak egileari idatz diezaioke, eta hark kasuz kasu erabakitzen du.

**Ezeren truke ez** ematen dira: dirurik eskatu gabe eta dirurik agindu gabe. Ez dira lan baten ordainketa. Jasotzeko helbide bat besterik ez da behar: sareak ez du posta elektronikorik, izenik ez beste inolako daturik eskatzen.

**Nori eskatu:** egileari, posta elektronikoz `imoriol@duck.com` helbidera edo `https://github.com/oegea/webchain` gunean. Nahikoa da zure helbidea bidaltzea, `w` letraz hasten dena. Nola sortu, eta eskatzean zer hartu kontuan, [Lehen urratsak](05-primeros-pasos.md) orrian dago.

Proiektua gustatzen zaionari eta nodo bat mantendu nahi duenari balidatzaile gisa parte hartzea eskain dakioke. Egileak hori ere ez du ordainketa gisa planteatzen: stake-a da, nodoak balida dezan balio duena (gutxienekoa gaur {{tokens:minStake}} da) eta, batez ere, sarean botoa ematen duena (ikus [Balidatzaile izatea](13-ser-validador.md)).

**Hurrengoa:** [Nola lortzen, sortzen eta suntsitzen diren](03-como-se-obtienen.md)

# Zer da webchain

**Norentzat da:** lehen aldiz datorren edonorentzat. Ez da programatzen jakin behar, ezta inoiz kriptomoneta bat erabili izana ere.

**Zer komeni den aurretik irakurrita izatea:** ezer ez. Hau da lehen orria.

Sarea erabili besterik ez baduzu nahi, nahikoa duzu «Zorroa eta helbidea» atalera arte irakurtzea eta [Lehen urratsak](05-primeros-pasos.md) orrira jauzi egitea. Gainerakoak azaltzen du nola eusten zaion sareari eta nork erabakitzen duen.

## Abiapuntuko arazoa

Web-orri bat irekitzen duzunean, zure nabigatzaileak ordenagailu jakin bati eskatzen dio; ordenagailu hori nonbait dago eta norbaitena da: ia beti, enpresa batena. Enpresa horrek gordetzen du orria, gordetzen du bertan idazten duzuna, eta hark erabakitzen du zer gertatzen den horrekin guztiarekin. Baldintzak alda ditzake, prezioa igo, orria kendu edo itxi. Ez da beharrezkoa fede txarrez jardutea: nahikoa da interesa galtzea.

Gauza gehienetarako, horrek ondo funtzionatzen du. Eragozpena agertzen da **nork erabakitzen duen** axola zaizunean. Beste baten ordenagailuan zerbait argitaratzen baduzu, besteak erabakitzen du.

## Ideia

webchainek beste erantzun bat probatzen du: orria ez dadila enpresa bakar baten ordenagailuan bizi, hainbat pertsonaren ordenagailuetan aldi berean baizik, eta pertsona horiek ados jarri behar izan dezatela zerbait aldatzeko.

Pentsa ezazu akta-liburu bat daraman jabekideen erkidego batean. Liburua presidenteak bakarrik gordetzen badu, harengan fidatu beharra dago. Auzokide bakoitzak kopia berdin-berdin bat gordetzen badu, eta idatzoharren batek gehiengo zabal batek sinatzen duenean bakarrik balio badu, ez dago jada inorengan bereziki fidatu beharrik: liburua faltsutzeko, ia denak konbentzitu beharko lirateke.

Gainera, jabekideen erkidego batean bezala, auzokide bakoitzaren sinadurak ez du pisu bera: bere koefizientearen araberakoa da. Hemen ere bada koefiziente bat, eta beherago azaltzen da nondik ateratzen den.

Horixe da, funtsean, sare honek egiten duena. Zerbait txikia —apunte batzuk, inkesta bat, elkarte baten iragarki-taula— plataforma baten mende egon gabe argitaratu nahi duenarentzat pentsatuta dago.

## Nora jo eta nola dago antolatuta dokumentazio hau

**Sarea nabigatzaile arrunt batetik erabiltzen da, web-helbide batean: {{site:url}}.** Hori da hau irakurtzen ari zaren sareko ordenagailuaren web-helbidea. Badira beste batzuk, bakoitza bere web-helbidearekin, eta denek web bera eta datu berak erakusten dituzte (bakoitzak berean ez erakustea erabaki duena izan ezik).

Dokumentazio honek hiru zati ditu:

- **Hasiberrientzat**: zer den, tokena, tokenak nola lortzen diren, zure zorroa nola zaindu eta lehen urratsak.
- **Proiektua ulertu edo sostengatu nahi duenarentzat**: balioak, funtzionamendua, gobernuaren banaketa, balidatzaile izatea, segurtasuna, [tokena eta legea](15-el-token-y-la-ley.md) eta [datu pertsonalak](16-datos-personales.md).
- **Garatzaileentzat**.

Beste bakar bat irakurriko baduzu, izan dadila [Tokena](02-el-token.md).

## Zergatik behar den token bat

Imajinatu sare ireki bat, non argitaratzeak ezer kostatuko ez litzatekeen. Berehala beteko litzateke: robotak zaborra etengabe argitaratzen, eta sareari eusten dioten ordenagailuak, gainezka. Zerbaitek mugatu behar du bakoitzak zenbat idatz dezakeen.

Jabe bat duen sistema batek baimenekin konponduko luke: «zuri hainbeste argitaratzen uzten dizut». Sare honen programak ez du baimenak ematen dituen jaberik. Muga zerbait da, pertsona bakoitzak **eduki, gastatu eta beste bati pasa diezaiokeena, inori baimenik eskatu gabe**. Hori da tokena: sarea zenbat erabil dezakezun neurtzen duen unitate bat. Bidaia-bonu batek bezala funtzionatzen du: idazten duzun gauza bakoitzak pixka bat gastatzen du.

Hasieran, ia token guztiak pertsona batek ditu, egileak, eta horregatik gaur hari eskatu behar zaizkio. Lagatzen dituen neurrian, eman dezaketen pertsona gehiago egongo dira.

Sare honen tokena **ez da dirua**. Egileak ez du saltzen: harengandik lortzeko ez duzu eurorik jartzen. «Balio» duena egiten uzten duena da: sarea erabiltzea eta haren erabakietan pisua izatea.

## Kontzeptuak, banan-banan

Hitz bakoitza aurrekoetan oinarritzen da. Orriaren amaieran glosario bat dago, guztiekin.

### Sarea

Elkarri konektatutako ordenagailu multzo bat, programa bera exekutatzen dutenak eta Internet bidez elkarrekin hitz egiten dutenak. Hemen «sarea» multzo hori da, ez enpresa bat, ezta gune bat ere.

### Nodoa

Ordenagailu horietako bakoitza. Nodo bat pertsona batek (edo erakunde batek) mantentzen du, sarearen programa instalatzea eta piztuta uztea erabaki duenak. Nodo guztiek gauza bera gordetzen dute eta gauza bera erakusten dute, nodo bat mantentzen duenak berean ez erakustea erabaki duena izan ezik (ikus [Zergatik existitzen den eta zer defendatzen duen](10-valores.md)).

*Adibidea:* Anaren nodoa itzaltzen bada, Luisen nodoaren web-helbidetik sartzen zara eta sare bera aurkitzen duzu, datu berekin eta saldo berekin. (Zure zorroa, berehala azalduko dena, zure nabigatzailean gordetzen da web-helbide bakoitzerako: Luisen nodoan, ekarri egin beharko duzu. [Segurtasun praktikoa](04-seguridad-practica.md) orriak kontatzen du.)

### Liburua eta blokea

**Liburua** sarean gertatu den guztiaren zerrenda ordenatua da: nork bidali dion zer nori, nork argitaratu duen zer, nork bozkatu duen zer. Nodo bakoitzak kopia oso bat gordetzen du. Orriz orri idazten da, eta orri horiei **bloke** esaten zaie: bloke bat aldi berean ontzat ematen diren idatzoharren multzo bat da, eta bakoitzak bere zenbakia du. Bloke bakoitza aurrekoan oinarritzen denez, egitura horri «bloke-katea» esaten zaio. Webean **Liburua** izenarekin ikusiko duzu.

Liburuan idazten dena publikoa da: edonork irakur dezake.

### Aplikazioa

Sarean datuak ere gordetzen dituen web-orri bat: bisita-liburu bat, inkesta bat, iragarki-taula bat, blog bat. Nahi duenak argitaratzen ditu, eta edozein nodok zerbitzatzen ditu. Webean **Appak** atalean daude.

### Tokena

Sarearen erabilera neurtzen duen unitatea, gorago azaldu den bezala. Liburuan, pertsona bakoitzaren ondoan idatzitako zenbaki bat da: «hainbeste ditu». Sare honetan gaur **{{token:name}}** du izena, eta **{{token:symbol}}** laburtzen da. Bi gauzatarako balio du: eragiketa bakoitzaren **komisioa** estaltzeko eta, **stake**-an jarrita, erabakitzean pisua emateko. Biak jarraian azaltzen dira.

### Eragiketa

Norbaitek liburuan idazteko eskatzen duen gauza bakoitza. Beste pertsona bati tokenak bidaltzea eragiketa bat da; aplikazio batean mezu bat idaztea, beste bat; proposamen bat bozkatzea, beste bat. Irakurtzea ez da eragiketa bat: irakurtzeak ez du ezer aldatzen, ez da idazten eta ez du ezer kontsumitzen.

### Komisioa

Eragiketa bakoitzak kontsumitzen dituen tokenak. Ez da dirutan egindako ordainketa bat: bonuaren gastua da. Sarearen doikuntza batzuek finkatzen dute, eta lehen aipatu dugun muga da: liburua zaborrez bete nahi duenak tokenak gastatu behar ditu horretarako, eta amaitu egiten zaizkio. Komisio bakoitzetik beste doikuntza batek finkatzen duen zatia suntsitzen da (oraintxe bertan, % {{param:burnPct}}), eta gainerakoa blokea idatzi zuen nodoarentzat da. Zergatia [Nola lortzen diren](03-como-se-obtienen.md) orrian dago.

### Zorroa eta helbidea

Eragiketa bat eskatzeko, zu zarela frogatu behar duzu. Hemen ez dago enpresa baten ordenagailuan gordetako erabiltzaile-izenik eta pasahitzik: **zorro** bat dago (ingelesez, *wallet*), funtsean zuk bakarrik daukazun sekretu bat (haren **gakoa**). Gako horretatik, kalkulu baten bidez, zure **helbidea** ateratzen da: `w` letraz hasten den testu luze bat, edonori eman diezaiokezuna, deitu diezazuten zure telefono-zenbakia emango zenukeen bezala.

*Adibidea:* helbidea kristalezko postontzi bat da; gakoa, haren giltza. Edonork bota dezake zerbait postontzira, eta edonork ikus dezake barruan zer dagoen; giltza duenak bakarrik atera dezake.

Dokumentazio honetan, «helbidea» soilik esaten denean, beti zorro batena da. Nodo batenari «web-helbidea» esaten zaio.

### Sinatu

Zure gakoa erabiltzea eragiketa bat markatzeko, halako moldez non edonork egiazta dezakeen zuk eskatu zenuela, inork gakoa ikusi gabe. Paper batean egiten duzun sinaduraren baliokidea da, alde batekin: ezin da imitatu gakorik gabe. Liburuko eragiketa bakoitza sinatuta doa. Nodoek ere beren gakoa dute, eta harekin sinatzen dituzte ontzat ematen dituzten blokeak.

### Stake-a

«Stake» hitzak, gutxi gorabehera, «norberak jokoan jartzen duena» esan nahi du. **Jarri stake-a** zure tokenak bereiztea eta nodo baten babes gisa apuntatzea da, «nodo hau babesten dut» esanez bezala. Zure izenean jarraitzen dute: nodoa mantentzen duenak ezin ditu ukitu, eta ez du haiekin erabakitzen. Baina hor dauden bitartean ezin dituzu gastatu, berreskuratzeak epe bat eska dezake (doikuntza batek finkatzen du), eta zati bat gal dezakezu nodo horrek tranpa egiten badu (pixka bat beherago azaltzen da).

Zertarako? Sare honetan gauzak erabaki behar dira: zein idatzoharrek balio duten eta zein araurekin funtzionatzen den. Horretarako jakin behar da parte-hartzaile bakoitzak zenbat pisu duen, eta sareak ezin ditu pertsonak zenbatu (pertsona batek mila helbide sor ditzake minutu batean). Stake-a zenbatzen du. **Stake-a da** jabekideen erkidegoko **koefizientea**.

Babesten duzun nodoak bere lana egiten duen bitartean, sareak token berriak sortzen ditu zuretzat, doikuntza batek finkatzen duen urteko ehunekoan (zero izan daiteke). Horri **etekina** esaten zaio. Ez dizu inork ordaintzen: lehen existitzen ez ziren tokenak dira. Horrela jasotzen ditu sareari eusten dionak (sinatzen duen nodo bat mantenduz, edo hori egiten duena babestuz) sarea erabiltzen jarraitzeko eta beste batzuei emateko tokenak. Stake-a jartzen ez duenak ez du jasotzen. Ez da inbertsio baten «interesa»; aldea astiro azaltzen da [Nola lortzen diren](03-como-se-obtienen.md) orrian.

### Balidatu

Blokeak, txandaka, nodoetako batek idazten ditu (**proposatu** egiten duela esaten da). Gainerakoek egiaztatu egiten dute: eragiketa bakoitza ondo sinatuta dagoela, eskatzen duenak saldoa duela, arauak betetzen direla. Ondo badago, sinatu egiten dute. Horri **balidatu** esaten zaio.

Nodo guztiek ez dute balidatzen: babes gisa stake nahikoa biltzen dutenek balidatzen dute, nodoa mantentzen duenak edo beste pertsona batzuek jarrita. Nodo horiei **balidatzaile** esaten zaie. Bloke bat behin betikotzat ematen da balidatzaileen stake-aren **bi heren baino gehiago** batzen duten balidatzaileek sinatzen dutenean.

Zergatik bi heren eta ez erdia? Imajinatu koefiziente bera duten bederatzi auzokide: bloke batek zazpi sinadurarekin balio du. 57. blokearen bi bertsio desberdinek balio izateko, zazpi sinadura beharko lirateke bakoitzean, hamalau guztira, eta bederatzi auzokide baino ez daude: gutxienez bostek biak sinatu beharko lituzkete. Sinadura bikoitz horiek denen bistan geratzen dira. Erdia gehi bat nahikoa balitz (bederatzitik bost), auzokide bakar batek biak sinatzearekin bi 57. bloke baliozko egongo lirateke jada.

Bloke beraren bi bertsio desberdin saiakera berean sinatzea da sareak zigortzen duen **tranpa**. Bi sinadurak dira froga. Hori egiten duen nodoari bere stake-aren zati bat suntsitzen zaio, beste pertsona batzuek jarri diotenarena ere bai. Zenbat, doikuntza batek finkatzen du. («Saiakera» da balidatzaile bati bloke hori proposatzea egokitzen zaion aldi bakoitza; huts egiten badu, beste bati egokitzen zaio.)

Nork balidatzen duen erabakitzeko modu horri «parte-hartze froga» esaten zaio (ingelesez, *proof of stake*).

**Eta zer galtzen da, tokenak preziorik ez badu?** Tokenak hemen ematen duena: sarea erabiltzeko tartea eta haren erabakietan pisua. Ez da dirurik arriskatzen. Komeni da esatea horrek zer esan nahi duen. Tokena erosi eta saltzen den sare batean, stake-a galtzea dirua galtzea da, eta beldur horrek geldiarazten du balidatzen duena. Hemen, balazta hori ahula da. Zigorrak beste zerbaitetarako balio du: tranpa liburuan frogatuta gera dadin, eta egiten duenari tranpa errepikatzeko balioko liokeen hori bera kosta dakion, bere pisua. Hasieran nodo bakar batek balidatzen du, egilearenak, eta sareak horri eusten dio: erabiltzen duena harengan fidatzen dela. Beste balidatzaile batzuk gehitzen badira, hasieran elkar ezagutzen duten pertsona gutxi izango dira. Stake-ak gaur bakoitzak zenbat pisu duen jakiteko balio du.

**Mota honetako beste sare batzuk ezagutzen badituzu:** hau parte-hartze frogadun bloke-kate bat da. Ez dago meatzaritzarik: blokeak stake-a duten nodoek idazten dituzte, txandaka. «Stake-a jartzea» beste sare batzuetan *staking* edo delegatzea esaten zaiona da, eta «etekina», han sari esaten diotena. Aldea ez dago mekanismoan, tokena denean baizik.

### Bozkatu

Sarea nola dabilen (eragiketa batek zenbat kontsumitzen duen, bloke bat zein araurekin idazten den) eta zein eduki erakusteari uzten zaion ez du enpresa batek finkatzen. **Bozketa** bidez erabakitzen da: norbaitek proposamen bat aurkezten du, eta bakoitzak bere stake-aren pisuarekin bozkatzen du. Solte dauzkazun tokenek, jarri gabeek, ez dute bozkatzen. Proposamen bat bozkatzea beste eragiketa bat da: bere komisioa kontsumitzen du eta ez du tokenik sortzen.

## Hemen irakurtzen duzuna «gaur nola den» da

Sare hau alda daiteke. Komeni da jakitea zer alda daitekeen, nork aldatzen duen eta nola, dena ez baita berdin aldatzen. Hiru geruza daude:

- **Doikuntzak.** Zenbakiak: zenbat den komisio bat, zenbat egun irauten duen epe batek, komisio bakoitzaren zein zati suntsitzen den. Bozketa batek aldatzen ditu, stake osoaren bi heren baino gehiagorekin, edozein egunetan. Horregatik, orri hauetan zenbaki horiek ez daude eskuz idatzita: webak irakurtzen duzun unean indarrean dagoen balioa jartzen du, eta testuak «oraintxe bertan» edo «gaur» dio. Batzuek zero balio dezakete: komisioak zero balira, adibidez, erabileraren mugari buruz esandakoak balio izateari utziko lioke.
- **Arauak.** Stake-ak nola funtzionatzen duen, zein gehiengo behar diren, weba bera nolakoa den. Sarean gordeta daude, beste aplikazio bat bezala, eta osorik ordezkatzen dira bozketa bidez, bi heren baino gehiagorekin. Dokumentazio honek «egungo arauak» dioenean, geruza honetaz ari da.
- **Nodoaren programa.** Pertsona bakoitzak bere ordenagailuan instalatzen duena: sinadurak egiaztatzen ditu, blokeak exekutatzen ditu eta bat ez datorrena baztertzen du. Hau ez da bertsioz bertsio bozkatzen. Nodo bakoitza mantentzen duenak instalatzen du. Gauza bakarra bozkatzen da: bertsio berri batek bloke bat nola kalkulatzen den aldatzen duenean, zein bloketatik aurrera hasten diren denak hura aplikatzen.

Eta beste pieza bat, hasieratik ezagutzea komeni dena: **zorro argitaratzailea**. Nodoak eskuz eguneratu behar ez izateko, zorro jakin batek argitaratzen duen programa beren kabuz instala dezakete, bozketa batek baimendu badu. Zorro hori kontrolatzen duenak erabakitzen du beren kabuz eguneratzen diren nodoek zein programa exekutatzen duten, bertsio bakoitzeko bozketarik gabe. Ahalmen handia da, stake-ak ematen duenaz bestelakoa. Existitzen da sare txiki batean nodoak eguneratuta edukitzeko modu praktikoa delako. Sare honetan egileak jartzen du; stake-a duenaren bozketa batek ken dezake, eta nodo bat mantentzen duen pertsona bakoitzak eguneratze automatikoa desaktiba dezake berean. [Nola dabilen](11-como-funciona.md) orriak azaltzen du.

Dokumentazio honetan bada laugarren esaldi mota bat, ezein geruzatakoa ez dena: **egileak bere buruaz dioena**. Den bezala aurkezten da.

**Zer ezin den bozkatuz aldatu:** iragana. Nodo bakoitzaren programak liburu osoa berriro egiaztatzen du, eta baztertu egiten du dagoeneko idatzita dagoen transferentzia, boto edo erabaki bat falta duen edo aldatuta duen edozein kopia.

**Zer alda daitekeen bozkatuz:** gainerako guztia, hortik aurrera. Stake-aren bi heren baino gehiago biltzen dituenak arau berriak onar ditzake, eta arau berriek edozer alda dezakete: tokenak sortu edo saldo bat hustu ere bai. Ez dago hori eragozten duen ezintasun teknikorik. Gainerakoak bi gauzak babesten ditu: gehiengo hori behar izateak, eta aldaketa oro liburuan idatzita geratzeak, edonoren bistan. Falta den babesa stake-a banatuta egotea da. Hasieran ez dago.

## Nork erabakitzen duen

**Egileak stake-aren bi heren baino gehiago dituen bitartean, hark erabakitzen du.** Haren proposamen bat aurkezten duen une berean onartzen eta aplikatzen da. Horrela hasten da lehen balidatzaile bat eta lehen erabakiak hartuko dituen norbait behar direlako, programak sarea horrela sortzen duelako besterik adierazten ez bazaio, eta egileak hala aukeratu zuelako. Nola hasten den adierazten duen egitate bat da.

Une bakoitzean nola dagoen ez dago sinetsi beharrik: webean, **Sarea** atalak nodo bakoitza erakusten du, nork jarri dion stake-a eta zenbat.

Ez dago plan itxirik nola jarraituko duen. Esan daitekeena da nola hasten den: erabilera gutxirekin, ia erabilera pertsonalekoa, ezagunei irekia. Horrela gera daiteke, edo hazi, beste pertsona batzuek balidatzaile gisa batu nahi badute. [Tokena](02-el-token.md) orriak azaltzen du zer gertatu beharko litzatekeen egileak bakarrik erabakitzeari uzteko, eta kalkulua egiten du.

## Zer egin den desberdin mota honetako beste sareekiko

- **Nabigatzaile arrunt batekin sartzen da.** Ez dago ezer instalatu beharrik.
- **Zorroa webean bertan sortzen da**, minutu batean.
- **Irakurtzea librea da.** Edozein aplikazio ireki dezakezu zorrorik eta tokenik gabe. Idatzi behar denerako bakarrik behar dituzu: bidaltzeko, aplikazio batean idazteko, argitaratzeko, proposamen bat bozkatzeko.
- **Ez dago ezer erosi beharrik.** Lehen tokenak eskatu egiten dira: [Nola lortzen diren](03-como-se-obtienen.md) orriak azaltzen du.
- **Sareak web osoa ostatatzen du**, ez saldoak bakarrik: aplikazioen orriak ere liburuan daude.
- **Eduki bat erakusteari utz dakioke**, sareari eusten diotenen erabakiz. Zergatia [Zergatik existitzen den eta zer defendatzen duen](10-valores.md) orrian dago.

## Zer ez den

**Ez da inbertsio bat, ezta negozio bat ere.** Egilearentzat proiektu pertsonala da, ez profesionala. Dituen tokenak trukean ezer eskatu gabe ematen ditu; berak ez ditu saltzen. Kontrolatzen ez duena da bakoitzak bereekin egiten duena: tokena daukanarena da. «Preziorik ez izateak» oraina deskribatzen du eta ez da promesa bat, ez baitago haren esku. [Tokena](02-el-token.md) orriak osorik azaltzen du.

**Ez da enpresa bat, ezta bermeak dituen zerbitzu bat ere.** Esperimentu tekniko bat da, programa edonork irakur eta kopia dezakeena, pertsona batek, Oriol Egeak, asmatua eta garatua. Huts egin dezake, aldatu edo hutsetik hasi, eta bertan gordetakoa, tokenak ere bai, gal daiteke.

**Ez da anonimoa.** Zure helbideak ez darama zure izena, baina harekin egiten duzun guztia publikoa da eta hari lotuta geratzen da. Helbide hori zurea dela jakitera iristen denak haren jarduera osoa ikusiko du. Eta sartzen zaren nodoak, edozein webgunek bezala, ikusten du zein konexiotatik zatozen.

**Ez da pribatua.** Aplikazio batek sarean gordetzen duena edonork irakur dezake.

**Ez da «ezer ezin da kendu» moduko sare bat.** Eusten diotenek eduki bat erakusteari utz diezaiokete, eta kasu larrietan ezabatu.

Webak, gainera, **Legezko oharra** orri bat du (orri guztien oinean), egileak erantzukizunari eta datu pertsonalei buruz duen jarrerarekin.

## Egungo egoera

Programa esperimental bat eta sare txiki bat da. Eraso-txanden bidez probatu da (ikus [Proiektuaren segurtasuna](14-seguridad-del-proyecto.md)), baina ez du kanpoko enpresa edo pertsona batek berrikusi, eta ia dena makina bakar batean probatu da. Ez utzi haren esku galtzea onartu ezin duzun ezer.

## Glosarioa

Aurkeztu diren ordenan. Hitz batek bi erabilera dituenean, biak esaten dira.

| Hitza | Zer den |
| --- | --- |
| **Sarea** | Programa bera exekutatzen duten ordenagailuen multzoa. |
| **Nodoa** | Ordenagailu horietako bakoitza. |
| **Web-helbidea** | Nodo batetik sartzeko nabigatzailean idazten duzuna. |
| **Liburua** | Gertatutako guztiaren zerrenda, nodo guztiek gordetzen dutena. |
| **Blokea** | Liburuaren orri zenbakidun bat. |
| **Aplikazioa** | Sarean datuak gordetzen dituen web-orri bat. |
| **Tokena** | Sarearen erabilera neurtzen duen unitatea. Ez da dirua. |
| **Eragiketa** | Liburuan idazteko eskatzen den gauza bakoitza. |
| **Komisioa** | Eragiketa batek kontsumitzen dituen tokenak. |
| **Zorroa** | Zure gakoa eta hark egiten uzten dizuna. Webak batzuetan «kontua» esaten dio: gauza bera da. |
| **Gakoa** | Zorro baten sekretua. Ez da zuk aukeratzen duzun pasahitz bat; [Segurtasun praktikoa](04-seguridad-practica.md) orriak bi gauzak bereizten ditu. |
| **Helbidea** | Zorro bat identifikatzen duen testu publikoa, `w` letraz hasten dena. |
| **Sinatu** | Zerbait gako batekin markatzea. Zuk zure eragiketak sinatzen dituzu; balidatzaileek, ontzat ematen dituzten blokeak. |
| **Stake-a** | Nodo baten babes gisa bereizitako zure tokenak. Erabakitzean pisua ematen dute. |
| **Jarri stake-a** | Tokenak stake-an jartzea. Kontrakoa zure stake-a **berreskuratzea** da. |
| **Etekina** | Balidatzen duen nodo batean stake-a duenarentzat sareak sortzen dituen token berriak. Zure saldora pasatzen dira **kobratzen** dituzunean. |
| **Proposatu** | Bi erabilera: balidatzaile batek bloke bat proposatzen (idazten) du; pertsona batek aldaketa bat proposatzen du, bozka dadin. |
| **Balidatu** | Bloke bat egiaztatzea eta sinatzea. |
| **Balidatzailea** | Balidatzeko stake nahikoa duen nodo bat. |
| **Zigorra** | Bikoitz sinatzen duen nodo baten stake-aren zati bat suntsitzea. |
| **Bozkatu** | Proposamen bati buruz erabakitzea, stake-aren pisuarekin. |
| **Doikuntzak** | Sarearen zenbakiak. Bozketa bidez aldatzen dira, edozein egunetan. |
| **Arauak** | Sarearen eta haren webaren funtzionamendua. Bozketa bidez ordezkatzen dira. |
| **Nodoaren programa** | Nodo bat mantentzen duenak instalatzen duena. |
| **Zorro argitaratzailea** | Nodoek beren kabuz instalatzen duten programa argitaratzeko baimena duen zorroa, bozketa bidez baimendua. |
| **Eduki bat kentzea** | Nodoek hura erakusteari uztea. Dokumentazio honetan «kendu» horretarako bakarrik erabiltzen da; webean, stake-a berreskuratzeko botoiak **Atera** du izena. |
| **Aurrekontua** | Egilearen abiapuntuko orientazioa, tokenak nola banatu jakiteko. Ez da arau bat, ezta datadun plan bat ere. |

**Hurrengoa:** [Tokena](02-el-token.md)

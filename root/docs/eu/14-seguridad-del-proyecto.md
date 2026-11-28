# Proiektuaren segurtasuna: nola jarri den proban eta nola eman akats baten berri

**Norentzat da:** programaz zenbateraino fida daitekeen jakin nahi duenarentzat, eta akats bat aurkitu eta horren berri eman nahi duenarentzat.

**Zer komeni den aurretik irakurrita izatea:** [Nola dabilen sarea](11-como-funciona.md).

## Metodoa: eraso-txanda independenteak

Programa bat idazten duenak bururatzen zaiona probatzen du. Erasotzaile batek idatzi zuenari bururatu ez zitzaiona probatzen du. Horregatik ez dira aski norberaren probak.

Hemen jarraitu den metodoa **eraso-txandak** errepikatzea da. Txanda bakoitzean, kodea idatzi ez duen eta aurreko konponketak dokumentuen bidez baino ezagutzen ez dituen berrikusle batek enkargu bat jasotzen du: sarea haustea eta hori frogatzea. Komeni da esatea zer den berrikusle hori: praktikan, **txanda bakoitzean adimen artifizialeko agente berri bat**, aurrekoen oroimenik gabea. Ez da enpresa espezializatu baten auditoria, ezta kanpoko pertsona batena ere.

Txanda bakoitzak urrats berak ditu:

1. Kodea izoztu egiten da txandak dirauen bitartean. Berrikusleak irakurtzeko soilik lan egiten du, bere nodoak altxatzen ditu eta eraso egiten du.
2. Txosten bat ematen du: aurkitutako akats bakoitza, haren larritasuna eta hura frogatzen duen gidoia (erasoa urratsez urrats errepikatzen duen programa txiki bat). Frogatutakoa eta susmatutakoa bereizten ditu, eta zer ez zuen probatzera iritsi esaten du.
3. Akats larri bakoitza errepikatu egiten da egiazkotzat eman aurretik.
4. Sakoneko kausa bilatuz zuzentzen da, ez kasu jakina estaliz. Sakoneko konponketa handiegia bada, ez da mozorrotzen: muga ezagun gisa idazten da.
5. Zuzendutako akats bakoitzak erasoa errepikatzen duen proba bat uzten du, eta erasotzailearen gidoia berriro exekutatzen da konponketaren aurka.
6. Idatzi egiten da zerk huts egin zuen, zergatik abusatu ahal izan zen, zergatik ez zen lehenago ikusi eta nola errepika daitekeen. Eta hurrengo txanda abiarazten da, berrikusle berri batekin.

**Larritzat** jotzen da honakoak ahalbidetzen dituena: tokenak sortzea edo suntsitzea, beste baten tokenak lapurtzea edo izoztea, kontabilitatea desorekatzea, epe bat saltatzea, bozketa bat faltsutzea, sarea edo nodo bat kostu txikiarekin geldiaraztea, nodo zintzoek emaitza desberdinak kalkulatzea, edo besteen eragiketak blokeatzea.

Txandez gain, proiektuak proba automatikoen sorta bat du, lau nodoko benetako sare bat barne hartzen duena.

## Zenbat txanda eta zer aurkitu zuten

Orri hau idatzi zenean (2026ko azaroan), repositorioak **hemezortzi txanda** dokumentatzen zituen. Zer atera zen haietatik:

- **Lehen txandek akats larriak aurkitu zituzten, eta batzuk kritikoak.** Besteak beste: tokenak ezerezetik sortzeko modu bat; sare osoa stake-rik gabe eta ia kosturik gabe geldiarazteko hainbat modu; bi nodo zintzok emaitza desberdinak kalkulatzen zituzten kasuak; eta sinadura bikoitzagatiko zigorra baliogabetzeko modu bat.
- **Hainbat txandak aurreko txandako konponketa hautsi zuten.** Daturik deserosoena eta erabilgarriena da: tarte luze batean, muga bat igotzean edo seinalatutako eremua estaltzean zetzan zuzenketa bakoitza hurrengo txandan erortzen zen. Diseinua aldatu zuten zuzenketek eutsi zioten.
- **11. txanda izan zen akats larririk gabeko lehena. 12.ak, hori berresteko pentsatuak, ez zuen berretsi**: inork begiratu ez zuen ate bat aurkitu zuen (eragiketa bati erantsitako fitxategia), bi akats kritikorekin.
- **14. txandak lehen bertsioa itxi zuen** akats larririk gabe. Ez zuen aurkitu stake-rik gabeko norbaitek tokenak sortzeko edo lapurtzeko, sarea geldiarazteko edo liburuan ordaindu gabe idazteko modurik.
- **15.etik 18.era bitarteko txandek ondoren gehitutakoa landu zuten**: nodoaren gako zifratuak, hura operatzeko aginduak, Ledger-eko appa eta eguneratze automatikoa. 15.ak hiru arazo larri aurkitu zituen (bi nodo bat mantentzen duenaren tresnetan eta bat Ledger-eko apparen instalazioan, erabiltzailearen ordenagailuari eragiten ziona), eta bat ere ez gailuak sinatzen duenean. 16.ak aurkitu zuen 15.aren konponketak sinadura bikoitz bati atea irekitzen ziola, bai eta beste akats larri bat ere nodoaren tresnetan. 17.ak beste bi akats larri aurkitu zituen konponketa berrietan: nodo bera bi aldiz abiatzea eragozten duen blokeoak zulo bat zuen oraindik, eta Ledger-ak proposamen bat sina zezakeen eragina duen datu bat bestela erakutsiz. Biak zuzendu ziren. Eguneratze automatikoan 17.ak ez zuen ezer larririk aurkitu, nahiz eta neurri handi batean kodea irakurriz lan egin zuen, eta hori ez da berrestearen baliokide. 18.ak, exekutatuz jada, hark ere ez zuen ezer larririk aurkitu bertan.

Akatsak zazpi familiatan biltzen dira, eta proiektuak egiaztapen-zerrenda gisa erabiltzen ditu orain:

1. Aurkariak aukeratzen duen datu batez fidatzea.
2. Hirugarren bati zerbait inposatzea haren adostasunik gabe.
3. Konputazioa arma gisa erabiltzea: beste baten eragiketak bere muga agor dezan eragitea.
4. Gauza bat konpontzea eta beste bat irekitzea.
5. Datu eratorri bat irakurtzean zuzentzea, haren oinarrian dagoena aldatu ondoren.
6. Arazo baten berri ematea, hura eragotzi beharrean.
7. Espero zenaz bestelako motako datu bat onartzea.

Txanda bakoitzaren xehetasuna `docs/seguridad-lecciones.md` fitxategian dago, metodoa `COMO_PROBAR_SEGURIDAD.md` fitxategian eta konpondu gabe geratzen dena `PENDIENTES.md` fitxategian, hirurak repositorioan.

## Zer ez duen bermatzen honek guztiak

- **Ez du frogatzen akatsik geratzen ez denik.** Ia bakoitzak zerbait aurkitu zuen hemezortzi txandak batez ere esaten dute hurrengoak gehiago aurki ditzakeela. Lehen bertsioa ixteko irizpidea ez zen «zero akats» izan, hori ez baita inoiz lortzen, hau baizik: txanda bat non stake-rik gabeko inork ez duen lortzen lapurtzea, tokenak sortzea, sarea geldiaraztea edo ordaindu gabe idaztea. Ordutik, araua da txanda bat egitea nukleoa, nodoa, aplikazioak exekutatzen dituen interpretea edo arauak aldatzen direnean. Gehitutako guztiak ez du oraindik berea izan.
- **Ez dute ezer esaten stake-aren gehiengoa duenak egin dezakeenaz.** Txandek gehiengo hori **gabe** norbaitek egin dezakeena bilatzen dute. Gehiengoa duenak egin dezakeena (arauak aldatzea) ez da akats bat: diseinua da, eta [Banaketa eta gobernua](12-reparto-y-gobierno.md) orrian azalduta dago.
- **Ez da kanpoko auditoria bat.** Proiektutik kanpoko inork ez du kodea modu profesionalean berrikusi.
- **Ia dena makina bakar batean probatu da.** Ez da ikusi mota desberdineko makinak nola portatzen diren liburu bera exekutatzean.
- **Ez dago benetako erabilerarik.** Pertsona gutxiko sare batek ez du erakusten askokoak erakusten duena.
- **Badira beste batzuk baino gutxiago probatutako piezak.** Eguneratze automatikoa da delikatuena; Ledger-eko appa gailu fisiko bakar batean probatu da; eta dokumentazio hau erakusten duen ikustailea (web orri bihurtzen duen bihurgailua) eta webaren azken aldaketak beren txandaren zain daude.
- **Badira konpondu gabeko muga ezagunak**, [Nola dabilen](11-como-funciona.md) orrian laburbilduak.

Proiektuaren beraren ondorioa hau da: software esperimentala, zentzuzkoa gaur egun diru-baliorik ez duten tokenak dituen sare txiki baterako, eta ez benetako dirurako.

## Nola eman segurtasun-akats baten berri

Segurtasun-akats bat dela uste duzun zerbait aurkitzen baduzu, asko eskertzen da abisatzea.

**Non.**

- Posta elektronikoz, `imoriol@duck.com` helbidera. Bide egokia da gauza delikatuetarako, pribatua delako.
- GitHub bidez, `https://github.com/oegea/webchain` repositorioan. Izan kontuan han idazten duzuna publikoa dela.

**Eskertzen da abisatu aurretik ez argitaratzea.** Akatsak kalte egiteko aukera ematen badu (besteren funtsak mugitzea, sarea geldiaraztea, nodo batean zerbait exekutatzea), lehenik pribatuan idazteak tartea ematen du zuzentzeko, norbaitek hartaz baliatu aurretik. Eskaera bat da, ez baldintza bat: zuk erabakitzen duzu.

**Zer sartu abisuan.**

- **Zer aurkitu duzun**, esaldi batean edo bitan, eta zer zatiri eragiten dion (nodoa, arauak, weba, Ledger-eko appa, eguneratze automatikoa).
- **Zer egiteko aukera ematen duen** eta nork egin lezakeen: stake-a izan behar da?, zenbat kostatzen da?
- **Nola errepikatu**: urratsak, eta baldin baduzu, gidoia edo eragiketa zehatza.
- **Non probatu duzun**: zure makinako sare propio batean, edo martxan dagoen sarean. Gomendagarria lehena da: sare lokal bat muntatzea bi agindu ematea besterik ez da ([garatzaileentzako gidan](20-desarrolladores.md) daude), eta horrela ez diozu inori eragiten.
- Programaren **zer bertsiorekin**: nodoak erakusten duena, edo aldaketaren identifikatzailea repositorioan.
- **Zer ikusi duzun eta zer susmatzen duzun soilik.** Biek balio dute, baina komeni da bereiztea.
- Zuzentzean zu aipatzea nahi duzun, eta nola.

Ez sartu hirugarrenen datu pertsonalik, ezta benetako gakorik ere.

Gogoan izan proiektua pertsona batek mantentzen duela: ez dago guardiako talderik, ezta sari-programarik ere, eta erantzuna atzeratu egin daiteke.

Abisatu nahi duzuna programaren akats bat ez bada, baizik eta sarean egon behar ez lukeen **eduki bat**, bidea beste bat da: kentzeko eskaera, [Zergatik existitzen den eta zer defendatzen duen](10-valores.md) orrian azaldua.

**Hurrengoa:** [Tokena eta legea](15-el-token-y-la-ley.md)

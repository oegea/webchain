# Balidatzaile izatea

**Norentzat da:** balidatzea zer den eta nodo bat mantentzeak zer dakarren ulertu nahi duenarentzat.

**Zer komeni den aurretik irakurrita izatea:** [Nola lortzen diren tokenak](03-como-se-obtienen.md), [Nola dabilen sarea](11-como-funciona.md) eta [Banaketa eta gobernua](12-reparto-y-gobierno.md).

**Nola dago gaur:** Ez da balidatzailerik bilatzen: ez dago deialdirik, ezta argitaratutako baldintzarik ere. Balidatzen duten nodoak egilearenak dira eta hark pertsonalki ezagutzen dituen pertsonenak; pertsona horiek proiektuaren parte dira, eta egileak haiekin hitz egin du horretaz. Protokoloa irekia da: edonork munta dezake nodo bat programarekin, librea baita. Nodo propio bat muntatzea, edo sare propio bat, ez da sare honetako tokenak edo stake-a jasotzea.

## Zer da balidatzea

Balidatzaile bat bere izenean stake nahikoa duen nodo bat da. Bi gauza egiten ditu:

- **Blokeak proposatzen ditu, txanda egokitzen zaionean.** Zain dauden eragiketak hartzen ditu, exekutatu egiten ditu eta blokea zabaltzen du.
- **Besteen blokeak egiaztatu eta sinatzen ditu.** Proposatutako bloke bakoitza bere kabuz exekutatzen du, eta emaitza zehatz-mehatz bera lortzen badu bakarrik sinatzen du.

Bloke bat behin betikoa da balidatzen duen stake-aren bi heren baino gehiago duten balidatzaileek sinatzen dutenean. Stake-a banatuta dagoenean, balidatzaile bakar batek ere ez du bakarrik erabakitzen. Hasieran ez da hala: nodo batek balidatzen duen stake-aren bi heren baino gehiago biltzen duen bitartean, haren sinadurak aski dira bloke bat berresteko, eta hura gabe sarea gelditu egiten da.

Nodo bat mantentzea eta sarea gobernatzea gauza desberdinak dira. Botoa stake-a **jartzen** duenarena da, ez makina mantentzen duenarena. Beste pertsona batzuek zure nodoan stake-a jartzen badute, haiek bozkatzen dute beren zatiarekin.

## Zer behar den

**Modu egonkorrean piztuta dagoen makina bat.** Sare txiki baterako aski da makina xume bat; proiektuak ez du memoriari edo diskoari buruzko zifrarik argitaratu. Kontuan izan egungo bi muga: abiatzean, nodoak liburu osoa exekutatzen du berriro, eta historia memorian gordetzen du; beraz, beharrak erabilerarekin batera hazten dira.

**Node.js 22.7 edo berriagoa**, eta repositorioko programa.

**Konexio egonkorra eta besteak irits daitezkeen web helbide bat.** Nodo batek 8080 atakan entzuten du berez. Nodo publiko baterako komeni da domeinu bat eta konexio segurua (HTTPS) izatea: programak bere kabuz eskatzen eta berritzen ditu ziurtagiriak (`webchain https tu-dominio.example`), domeinuak makinara apuntatzen duenean. Agindu horrek 80 eta 443 ataketara eramaten du nodoa, eta sistema gehienetan atakok baimen bereziak eskatzen dituzte: izan kontuan nodoa erabiltzaile dedikatu batekin exekutatzean.

**Stake-a.** Nodoak gutxienekoa biltzen duenean balidatzen du: une honetan, {{tokens:minStake}}. Nodoa mantentzen duenak jar dezake, beste pertsona batzuek edo bien nahasketa batek. Sare honetan, stake hori egileak jartzen edo lagatzen du.

**Saldo librea nodoaren zorroan.** Nodoak bere kabuz sinatzen du domeinuen egiaztapena, eta horrek komisioa kontsumitzen du (sinadura bikoitz bat salatzea doakoa da zigorra dagoen bitartean). Gaurko ezarpenekin oso gutxi aski da: egiaztapen bakoitzak {{maxfee:transfer}} behar ditu libre. Saldo hori nodoa mantentzen duenak bidaltzen du nodoaren helbidera, edo edonork; horretarako balio du sareak **Tokenak eskatu** botoiarekin ematen duenak.

**Mantentzeko denbora eta gogoa.** Programa esperimental bat da: eguneratu egin beharko da, nodoak idazten joaten dena begiratu, eta zerbaitek huts egiten badu erreakzionatu.

## Zer jasotzen duzun

- **Proposatzen dituzun blokeetako komisioetatik suntsitzen ez dena** (une honetan % {{param:burnPct}} suntsitzen da). Nodoaren zorrora iristen da. Zure nodoaren stake-aren proportzioan proposatzen duzu.
- **Zuk zeuk jarritako stake-aren etekina**, ezarpen batek finkatzen duen ehunekoan (une honetan, urteko % {{pct:rewardBps}}), zure nodoak balidatu eta sinatzen duen bitartean. Beste batzuek jartzen dizuten stake-aren etekina haiena da.
- **Botoa**, zure stake propioaren proportzioan.

Hemen jasotzen dena sarean pisua eta hura erabiltzeko tartea da, ez dirua. Gaurko ezarpenekin, balidatzaile baten stake-ak ematen duenarekin sarea lasai erabil daiteke.

## Zer arriskatzen duzun

**Lagatako stake-a.** Egileak norbaiti stake-a lagatzen badio, trukean ezer gabe egiten du, eta jasotzen duenak erabakitzen du harekin zer egin. Lagatako tokenak murrizketa tekniko bat eraman dezake («stake-an nahitaez», data batera arte): token horien propietate bat da. Murrizketa horrekin ezin dira stake-tik atera data hori arte, baina bai beste nodo batera eraman (eramandakoa epe batez «bidean» geratzen da berriro mugitu ahal izan aurretik). Itzalitako nodo batean dauden bitartean, bi herenetarako zenbatzen dira, ez dute sinatzen eta ez dute etekinik ematen.

**Sinadura bikoitza.** Zure nodoak, saiakera berean, bloke beraren bi bertsio desberdin sinatzen baditu, edonork aurkez ditzake bi sinadurak froga gisa, eta nodoaren stake-aren zati bat suntsitzen da (une honetan, % {{param:slashPct}}): zurea **eta stake-a jarri zizutenena**. Ez da asmo txarrik behar. Ohiko arrazoiak arduragabekeriak dira:

- bi nodo gako berarekin abiatzea (`node.json`);
- martxan dagoen balidatzaile batean nodoaren sinadura-fitxategiaren kopia zahar bat leheneratzea (`votes.log`, nodoaren direktorioan).

**Jarduerarik eza.** Zure nodoak sinatzen ez badu, ez dago zigorrik, eta inork ez du baztertzen. Baina sinatzen ez duen bitartean, haren stake-ak ez du etekinik ematen, zuk ez duzu blokerik proposatzen, eta webak ohartarazten die stake-a jarri zizutenei beren zatia ez dela etekinik ematen ari. Nahi dutenean eraman dezakete beste nodo batera.

Gainera, bada guztiengan eragina duen ondorio bat: eroritako nodo baten stake-ak zenbatzen jarraitzen du behar diren bi herenetarako. Eroritako nodo asko izanez gero, sarea gelditu egiten da.

**Nodoaren gakoa.** Makinan egon behar du, nodoak harekin sinatzen duelako. Filtratzen bada, norbaitek zure nodoaren izenean sina dezake eta zigor bat eragin.

**Eguneratze automatikoa.** Aktibatuta uzten baduzu (berez hala dago), zorro argitaratzailea kontrolatzen duenak kodea exekutatzen du zure makinan. Irakurri lehenago [Nola dabilen](11-como-funciona.md) orrian, eta exekutatu nodoa sistemako erabiltzaile dedikatu batekin.

**Zure erantzukizuna.** Benetako pertsona batentzat arriskurik serioena da. Nodo bat mantentzen duenak bere makinatik ematen du sareak ostatatzen duena, eta horren erantzule da bizi den lekuko legearen arabera. Horretarako bi tresna dituzu:

- **Eduki bat zure nodoan blokeatzea**, zuk bakarrik. Edukia nodoaren `config.json` fitxategiko `block` zerrendan gehituz egiten da, forma hauetako batekin: `service:<identificador de la aplicación>`, `record:<almacén>:<clave>`, `name:<nombre>`, `domain:<dominio>` edo `tx:<huella de la operación>`. Nodoak abiatzean irakurtzen du zerrenda hori (berrabiarazi egin behar da aldaketak eragina izan dezan), eta publikoki erakusten du.
- **Zure adierazpena argitaratzea**: zer legeren pean diharduzun, zertara konprometitzen zaren eta eduki baten berri nola eman behar zaizun. **Legezko oharra** orriaren hasieran agertzen da zure nodotik sartzen denarentzat. Orri horretatik bertatik argitaratzen da nodoaren zorroarekin, edo `webchain statement fichero.txt` aginduarekin. Gutxienez bloke bat proposatu duen nodo batek egin dezake.

Blokeatzeko zerbait dagoela nola jakiten duzun: norbaitek argitaratu duzun kontaktuaren bidez abisatzen dizulako, edo agintaritza batek eskatzen dizulako. Programak ez du edukia zure ordez zaintzen.

## Nola muntatzen den, laburbilduz

Repositorioko `README.md` fitxategiak urratsez urratseko azalpena dakar. Gida praktikoa, aginduz agindu, [Nodo bat instalatzea eta mantentzea](24-operar-un-nodo.md) orrian dago. Oro har:

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain join https://un-nodo-de-la-red.example --url https://tu-nodo.example
webchain start
```

`join` aginduak pasahitz bat aukeratzeko eskatzen dizu (nodoaren gakoa babesten du diskoan) eta **nodoaren helbidea** erakusten dizu. Nodoak liburua deskargatzen du, berriro exekutatuz egiaztatzen du eta zerbitzatzen hasten da. Balidatu dezan, norbaitek stake-a jarri behar du helbide horretan, gutxienekora iritsi arte.

Nodo egonkor baterako, utzi sistemak abiaraz dezan (`README.md` fitxategiak adibide bat dakar). Gogoan izan inor aurrean egon gabe abiatzen den nodo batek nonbaitetik behar duela bere pasahitza, eta orduan gakoak leku hori bezain seguruak direla.

## Nola mantentzen den

- **Eguneratzea.** Berez, nodoa bere kabuz eguneratzen da baimendutako zorroak argitaratzen duenarekin. `webchain autoupdate status`, `off` eta `on` aginduekin ikus eta alda dezakezu. Eskuz: `git pull && npm ci` eta `webchain restart`.
- **Protokolo-bertsioek data dute.** Bat onartzen denean, zure nodoak eguneratuta egon behar du bertsioa indarrean sartzen den ordua baino lehen: oraintxe bertan, onartu eta {{param:protocolHours}} ordura (epe hori 0 bada, berehala). Bestela, bere kabuz gelditzen da eguneratzen duzun arte.
- **Kopiak.** Gorde nodoaren direktorioaren kopia, baina **ez leheneratu inoiz sinadura-fitxategi zahar bat** martxan dagoen balidatzaile batean: dagoeneko sinatu zuen zerbait berriro sina lezake.
- **Begiratzea.** `webchain status` aginduak azken blokearen zenbakia eta zenbat balidatzaile eta nodo ezagun dauden erakusten du; `webchain logs` aginduak, nodoak idazten joaten dena. Webean, **Sarea** atalak erakusten du zure nodoa sinatzen ari den.
- **Arriskua banatzea.** Ez jarri hainbat balidatzaile makina berean, ezta hornitzaile berean ere.

## Egungo fasea

Proiektu pertsonala da. Sarea nodo batekin hasi zen, egilearenarekin. Ez da balidatzailerik bilatzen: ez dago deialdirik, ezta argitaratutako baldintzarik ere. Balidatzen duten nodoak egilearenak dira eta hark pertsonalki ezagutzen dituen pertsonenak; pertsona horiek proiektuaren parte dira, eta egileak haiekin hitz egin du horretaz. Protokoloa irekia da: edonork munta dezake nodo bat programarekin, librea baita. Sarearen gobernua banatzea helburu bat da oraindik, eta bide horretatik egiten da: egileak ezagutzen dituen pertsonei stake-a lagata.

Egileari idazteko: posta elektronikoz `imoriol@duck.com` helbidera, edo `https://github.com/oegea/webchain` gunean (azken hori publikoa da).

**Hurrengoa:** [Proiektuaren segurtasuna](14-seguridad-del-proyecto.md)

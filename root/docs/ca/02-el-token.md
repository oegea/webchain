# El token

**Per a qui és:** per a qui ja sap, a grans trets, què és la xarxa i vol entendre per a què serveix el seu token, com està repartit i qui decideix.

**Què convé haver llegit abans:** [Què és webchain](01-que-es.md).

## Què és: un mecanisme per regular l’ús de la xarxa

El token d’aquesta xarxa avui es diu **{{token:name}}** ({{token:symbol}}). No és diners. És la peça que permet que una xarxa sense amo no s’ompli de brossa i que qui la sosté pugui decidir sobre ella. El raonament té quatre passos.

**1. Alguna cosa ha de limitar quant escriu cadascú.** En una xarxa oberta on publicar no costés res, n’hi hauria prou amb un robot per omplir-la en una tarda i saturar els ordinadors que la sostenen.

**2. El programa no té un amo que doni permisos.** Un servei corrent ho resol amb permisos i quotes: «a tu et deixo publicar tant». Aquí el límit és una cosa que cada persona pot tenir, gastar i passar a una altra sense demanar permís. Això és el token. En començar, gairebé tots els té una persona, l’autor, i per això avui cal demanar-los-hi a ell; a mesura que els cedeixi, hi haurà més persones que en puguin donar.

**3. Per això fer servir la xarxa consumeix tokens.** Cada operació que s’anota al llibre consumeix la comissió que fixen els ajustos, i d’aquesta se’n destrueix la part que fixa un altre ajust. Publicar una aplicació, o llogar un nom perquè sigui fàcil de trobar, també consumeix tokens. Qui vulgui inundar la xarxa es queda sense.

**4. Qui sosté la xarxa rep tokens per fer-ho.** Qui dona suport amb stake a un node que signa rep tokens nous, en el percentatge que fixa un ajust: amb ells pot continuar fent servir la xarxa i té d’on donar a altres. Qui manté un node rep el que no es destrueix de les comissions dels blocs que proposa. Qui no aporta stake ni manté un node no rep res de tot això.

D’aquí surt la segona feina del token, que és la important: **decidir**. Els tokens aportats com a stake determinen:

- **quins nodes validen** (els que reuneixen un mínim d’stake, que ara mateix és de {{tokens:minStake}});
- **com funciona la xarxa**: els ajustos, les regles, des de quin bloc regeix una versió nova del programa del node i quina wallet el pot publicar, el mateix nom del token;
- **quin contingut es retira** de la xarxa, quan algú ho demana.

Cada persona vota amb el pes del que té **en stake**. Els tokens que estan solts en una wallet, sense aportar, no voten.

Així doncs, **repartir tokens és repartir el govern**. Donar a algú una quantitat gran és donar-li veu i vot en com funciona la xarxa.

El que permet cada part de l’stake, segons les regles actuals: un terç o més bloqueja; la meitat o més pot activar una aturada d’emergència; més de dos terços decideix; el 80 % o més pot esborrar contingut. El detall és a [Repartiment i govern](12-reparto-y-gobierno.md).

## El que «val» un token

El que val és el que permet: **fer servir la xarxa** i **pesar en les seves decisions**. Amb això cal llegir tota la resta:

- El que **arrisca** qui aporta stake a un node que fa trampa no són diners: és una part de la seva capacitat de fer servir la xarxa i del seu vot.
- El que **rep** qui aporta stake, el mateix: més vot i, amb els ajustos d’avui, marge folgat per fer servir la xarxa.
- El que **rep** qui prova la xarxa és el que necessita per poder fer-la servir.

## Preu, venda, i si això és un negoci

Aquesta és la pregunta que es fa qualsevol que llegeixi amb atenció, així que va sencera.

**El que l’autor afirma de si mateix.** Els tokens que té els dona sense demanar res a canvi. En l’estat inicial de la xarxa, ell no ven tokens. Per a ell és un projecte personal, no professional, i no rep res a canvi. A qui ha enviat tokens, quants i amb quina restricció és al llibre. Que no ha rebut res a canvi és el que ell afirma: un pagament fet fora de la xarxa no hi deixa rastre.

**El que l’autor no controla.** Amb les regles actuals, només qui té un token el pot moure, i el que acordi amb una altra persona fora de la xarxa no ho veu ni ho pot desfer ningú. Si algú decideix vendre els seus, és la seva decisió, i pot tenir conseqüències legals per a aquesta persona: qui ofereixi el token al públic ha de complir la llei que li toqui ([El token i la llei](15-el-token-y-la-ley.md)). Per això «el token no té preu» descriu el present i no és una promesa: no depèn de l’autor. Si algú et proposa comprar o vendre tokens d’aquesta xarxa, o et promet una rendibilitat, no actua en nom de l’autor.

**Una hipòtesi.** No és un pla ni una declaració d’intencions; és el que se segueix de repartir el govern. Si la xarxa creixés i l’stake es repartís fins que l’autor ja no decidís sol, la xarxa podria prendre un altre rumb: que hi hagi qui ofereixi el token a canvi de diners, que els nodes executin versions del programa que no siguin les de l’autor, que el manteniment passi a una altra persona. Seria una decisió dels qui aleshores governessin, no de l’autor, i qui oferís el token hauria de complir la llei que li toqui. Repartir el govern perquè la xarxa sigui més robusta implica acceptar que altres decideixin una altra cosa. En aquest escenari l’autor ja no decidiria sol; mentre conservés un terç o més de l’stake, tampoc no es decidiria sense ell ([Repartiment i govern](12-reparto-y-gobierno.md)).

## Quants tokens van néixer i a qui van anar

Una xarxa d’aquesta mena es crea d’un cop. En aquell instant el programa posa tots els tokens inicials en una sola wallet: la de qui crea la xarxa, que s’anomena **wallet fundadora**. En aquesta xarxa, qui la va crear és l’autor, Oriol Egea.

El programa, si no se li indica una altra cosa, crea **100.000.000** de tokens. Qui crea la xarxa pot triar una altra xifra en aquell moment. Aquesta xifra inicial queda escrita al primer bloc; a partir d’aquí el total puja amb el rendiment i baixa amb el que es destrueix.

Quants n’hi ha avui, quants són en stake i de qui canvia amb cada bloc, i per això no està escrit aquí. És a la web: **Llibre** mostra d’on han sortit i on han anat els tokens, i **Xarxa** mostra cada node amb qui li ha aportat stake i quant.

Ho explica amb detall [Com s’obtenen, es generen i es destrueixen](03-como-se-obtienen.md).

## Qui decideix

**Mentre l’autor tingui més de dos terços de l’stake, decideix ell.** Pot canviar qualsevol regla sense preguntar a ningú, i les seves propostes s’apliquen en el moment en què les presenta. Al principi vota ell. Per què comença així és a [Què és webchain](01-que-es.md).

Dues conseqüències:

- **Gairebé tot el rendiment va a qui té gairebé tot l’stake, i gairebé totes les comissions al node que el reuneix.** En començar, totes dues coses són de l’autor. Això canvia en la mateixa mesura en què l’stake se cedeix i altres nodes validen.
- **El rendiment no reparteix el govern: el conserva.** Com que rendeix en proporció al que té cadascú, qui té més rep més. Perquè el govern canviï de mans cal cedir stake; no passa sol.

La manera que deixi de decidir sol no necessita cap mecanisme especial: consisteix a cedir tokens a altres persones perquè els aportin com a stake. Cada cessió queda anotada al llibre.

Hi ha a més un poder que no depèn de l’stake: **la wallet publicadora**, la que publica el programa que instal·len sols els nodes. La posa l’autor, i una votació de qui tingui l’stake la pot treure. S’explica a [Què és webchain](01-que-es.md) i, amb els seus riscos, a [Com funciona](11-como-funciona.md).

## No hi ha un pla tancat

Ningú no sap com serà això d’aquí a uns anys, i aquesta pàgina no ho prediu. El que es pot dir és com comença: amb poc ús, gairebé d’ús personal, oberta a coneguts. Pot quedar-se així. O créixer, si algú s’hi vol unir voluntàriament com a validador. O el que es vagi veient.

El que segueix (les restriccions i el pressupost) són les eines i l’orientació amb què es comença.

## Tokens amb restricció: una eina amb diversos usos

La xarxa permet enviar tokens **amb una restricció** que les mateixes regles fan complir. N’hi ha dues, i cada enviament en porta una de sola. Es diuen igual que a la web:

- **«No es pot transferir»**, fins a una data. Els tokens són de qui els rep, però fins a aquella data no els pot enviar ni gastar. **Sí que els pot aportar com a stake**, i aleshores voten.
- **«Obligat a stake»**, fins a una data. Els tokens arriben ja en stake, al node que indica qui els cedeix, i voten des que s’accepten. Qui els rep els pot portar a un altre node (el que s’ha mogut queda un termini «en trànsit» abans de poder-se moure una altra vegada), però no els pot treure de l’stake fins a la data. Mentre siguin en un node en corren el risc: si aquest node fa trampa, es perd la part que fixi la penalització.

**Per a què serveix.** No hi ha un sol motiu; és un conjunt. Alguns:

- **Cedir a un validador per trams**: una part venç cada any, en comptes de tot de cop.
- **Apartar un fons per al futur** (la reserva) que, amb les regles actuals, ningú no pot gastar abans d’hora, tampoc l’autor.
- **Comprometre’s un mateix a la vista de tothom**: qualsevol pot comprovar al llibre que aquests tokens no es poden moure fins a una data.
- **Seguretat**: si et roben la clau, els tokens amb restricció no es poden enviar a una altra wallet mentre duri el termini.
- **Mantenir la xarxa petita al principi**: que no canviï de mans més de pressa del que es pot acompanyar. Dos casos que l’autor té presents. Un: cedeix pes a persones de confiança i aquestes el passen de seguida a desconeguts amb una altra idea de la xarxa; hi tindrien dret, però seria prematur mentre el projecte és petit. Un altre: algú amb tokens lliures comença a vendre’ls, o publica una aplicació per vendre’ls, mentre l’autor encara decideix sol. Això l’afectaria a ell: una venda feta per un altre se li podria atribuir, i posaria en dubte la gratuïtat en què es recolza la seva posició legal ([El token i la llei](15-el-token-y-la-ley.md)).
- **Que el token continuï servint per al que serveix**: si de cop circulessin molts tokens lliures, deixarien de limitar l’ús.

Les quantitats petites per fer servir i provar la xarxa no porten restricció.

Una restricció no és una manera de retenir per sempre: cada tram que venç deixa lliures aquests tokens, i cedir stake és justament la manera que el govern passi a altres.

**Com funciona**, segons les regles actuals:

- **Ningú no et pot imposar una restricció.** Un enviament amb restricció és una oferta: els tokens surten de qui cedeix i queden apartats fins que tu l’acceptes (i aleshores comença a comptar el termini), la rebutges, o qui la va fer l’anul·la. Acceptar és una operació: necessites saldo lliure per a la seva comissió.
- **Un cop acceptada, no existeix cap operació que la desfaci.** Ni qui va cedir ni ningú no pot recuperar els tokens, ni escurçar o allargar el termini. Canviar això exigiria aprovar unes regles noves, amb més de dos terços de l’stake i a la vista de tothom.
- **El que té restricció no és al teu saldo.** Es desa a part, de manera que ni una comissió ni un pagament el poden tocar.
- **El rendiment és lliure.** El que rendeixin aquests tokens mentre són en stake va al teu saldo normal.
- **En vèncer el termini** deixen d’estar subjectes a la condició: el que sigui en stake passa a ser stake corrent, i el que estigui aturat passa al teu saldo amb el botó **Allibera el que ja ha vençut**.
- Les regles actuals fixen un mínim de 100 tokens per enviament amb restricció i un termini màxim de 3.650 dies (deu anys).

La garantia que això dona als altres és tan forta com difícil sigui canviar les regles, i això depèn de com estigui repartit l’stake.

## El pressupost: una orientació de partida

Això **no és una regla, ni un compromís, ni un pla amb dates**. És l’orientació amb què l’autor comença a repartir els tokens inicials, i pot canviar segons es vagi veient. El que faci de fet queda al llibre.

Els percentatges són sempre **del total de tokens**: un 5 % són 5 milions.

| Part del total | Tokens | Per a què | Com |
| --- | --- | --- | --- |
| 60 % | 60.000.000 | L’autor, en stake sobre el primer node | Amb restricció «obligat a stake», en diversos enviaments que vencen en anys diferents. |
| 20 % | 20.000.000 | Validadors inicials | En stake als seus propis nodes; segurament amb restricció i per trams, segons el cas. |
| 10 % | 10.000.000 | Reserva | En una wallet a part de l’autor, «no es pot transferir» durant anys. |
| 5 % | 5.000.000 | Validadors que arribin més tard | De la mateixa manera. |
| 3 % | 3.000.000 | Qui provi la xarxa | Quantitats petites, lliures, a canvi de res. |
| 2 % | 2.000.000 | L’autor, lliures | Comissions i el dia a dia. |

**El que rebria un validador.** No hi ha una xifra fixada: com a molt, de l’ordre d’un 5 % o un 10 % del total, i segons es vagi veient; segurament amb restricció i per trams. No és una oferta: se’n parla cas per cas. Amb els ajustos d’avui, el que rendeix un stake així dona per fer servir la xarxa amb escreix.

**L’equilibri.** El que se cedeix a qui valida és una quantitat gran, amb restricció. El que es dona a qui prova és poc, i lliure.

**La reserva és de l’autor i la gestiona ell.** La restricció «no es pot transferir» li impedeix gastar-la o enviar-la abans d’hora. No li impedeix aportar-la com a stake, i aleshores hi vota.

### Compte en llegir la taula: són percentatges de tokens, no de vots

És fàcil veure «60 %», recordar que calen més de dos terços (66,7 %) per decidir, i concloure que amb aquest repartiment l’autor deixa de decidir sol. **No és així.** Només voten els tokens que són en stake. El càlcul, suposant que el repartiment fos exactament el de la taula:

```
Tokens en total:                       100.000.000

En stake, de l’autor:                   60.000.000
En stake, dels validadors inicials:     20.000.000
En stake, en total:                     80.000.000   ← sobre això es vota

No són en stake i no voten:             20.000.000   (reserva, validadors posteriors,
                                                      usuaris, i el que té lliure l’autor)

Part del vot de l’autor:    60 de 80 = 75 %   → més de dos terços: continua decidint sol
Part dels validadors:       20 de 80 = 25 %   → menys d’un terç: junts no el poden frenar
```

Quan a més aportin stake els validadors posteriors: 60 de 85, el 70,6 %. Continua sent més de dos terços. I si l’autor aporta la reserva: 70 de 90, el 77,8 %.

**Què hauria de passar perquè deixés de decidir sol?** Que la seva part de l’stake baixi a dos terços o menys. Amb 80 milions en stake, hauria de passar a altres persones, perquè els aportin elles, una mica més de 6,66 milions (6.666.667 tokens) **dels seus propis 60**. No hi ha data per a això, ni es promet.

Què passa a cada pas és a [Repartiment i govern](12-reparto-y-gobierno.md).

## Tokens per a qui prova la xarxa

Una part del pressupost és per donar quantitats petites i lliures a qui provi la xarxa: publicar una aplicació, llogar un nom, fer unes quantes operacions. La xarxa comença amb poc ús, gairebé personal, oberta a coneguts; qui la vulgui provar pot escriure a l’autor, i ell decideix cas per cas.

Es donen **a canvi de res**: sense demanar diners i sense prometre diners. No són un pagament per una feina. Per rebre’ls només cal una adreça: la xarxa no demana correu, nom ni cap altra dada.

**A qui demanar-los:** a l’autor, per correu a `imoriol@duck.com` o a `https://github.com/oegea/webchain`. N’hi ha prou d’enviar la teva adreça, la que comença per `w`. Com crear-la, i què cal tenir en compte en demanar-los, és a [Primers passos](05-primeros-pasos.md).

A qui li agradi el projecte i vulgui mantenir un node se li pot oferir participar com a validador. L’autor tampoc no ho planteja com un pagament: és stake, que serveix perquè el node validi (el mínim és avui de {{tokens:minStake}}) i, sobretot, dona vot a la xarxa (vegeu [Ser validador](13-ser-validador.md)).

**Següent:** [Com s’obtenen, es generen i es destrueixen](03-como-se-obtienen.md)

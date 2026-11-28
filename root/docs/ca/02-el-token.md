# El token

**Per a qui és:** per a qui ja sap, a grans trets, què és la xarxa i vol entendre per a què serveix el seu token, com està repartit i qui decideix.

**Què convé haver llegit abans:** [Què és webchain](01-que-es.md).

## Què és: un mecanisme per regular l’ús de la xarxa

El token d’aquesta xarxa avui es diu **{{token:name}}** ({{token:symbol}}). No és diners. És la peça que permet que una xarxa sense amo no s’ompli de brossa i que qui la sosté pugui decidir sobre ella. El raonament té quatre passos.

**1. Alguna cosa ha de limitar quant escriu cadascú.** En una xarxa oberta on publicar no costés res, n’hi hauria prou amb un robot per omplir-la en una tarda i saturar els ordinadors que la sostenen.

**2. El programa no té un amo que doni permisos.** Un servei corrent ho resol amb permisos i quotes: «a tu et deixo publicar tant». Aquí el límit és una cosa que cada persona pot tenir, gastar i passar a una altra sense demanar permís. Això és el token. En començar, gairebé tots els té una persona, l’autor, que els dona gratis a qui els hi demana per provar la xarxa.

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

## El token no es ven: es dona gratis

**No es ven.** Ningú no l’ofereix a canvi de diners ni de cap altra contraprestació, i no té preu. Per a l’autor és un projecte personal, no professional: els tokens que té els dona gratis, amb els mecanismes que descriu aquesta pàgina (quantitats petites per provar; restriccions tècniques en les cessions d’stake).

**El que és a la vista.** A qui ha enviat tokens l’autor, quants i amb quina restricció és al llibre.

**El token és de qui el té.** Amb les regles actuals, només qui té un token el pot moure. Si un tercer oferís el token pel seu compte, ho faria sense relació amb aquest projecte, i les obligacions que la norma imposa a qui l’ofereix serien seves. Com se situa el token davant la norma europea és a [El token i la llei](15-el-token-y-la-ley.md).

**Si el govern es repartís.** Si l’stake es repartís fins que l’autor ja no decidís sol, les decisions sobre la xarxa serien dels qui aleshores governessin. Repartir el govern perquè la xarxa sigui més robusta implica acceptar que altres decideixin una altra cosa. Mentre l’autor conservés un terç o més de l’stake, tampoc no es decidiria sense ell ([Repartiment i govern](12-reparto-y-gobierno.md)).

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

Ningú no sap com serà això d’aquí a uns anys, i aquesta pàgina no ho prediu. El que es pot dir és com és: un projecte personal. No es busquen validadors: no hi ha convocatòria ni condicions publicades. Els nodes que validen són de l’autor i de persones que ell coneix personalment i que formen part del projecte, amb qui ho ha parlat. El protocol és obert: qualsevol pot muntar un node amb el programa, que és lliure. Repartir el govern de la xarxa continua sent un objectiu, i es fa per aquesta via: cedint stake a persones que l’autor coneix.

El que segueix (les restriccions i el pressupost) són les eines i l’orientació amb què es comença.

## Tokens amb restricció: una eina amb diversos usos

La xarxa permet enviar tokens **amb una restricció** que les mateixes regles fan complir. N’hi ha dues, i cada enviament en porta una de sola. Es diuen igual que a la web:

- **«No es pot transferir»**, fins a una data. Els tokens són de qui els rep, però fins a aquella data no els pot enviar ni gastar. **Sí que els pot aportar com a stake**, i aleshores voten.
- **«Obligat a stake»**, fins a una data. Els tokens arriben ja en stake, al node que indica qui els cedeix, i voten des que s’accepten. Qui els rep els pot portar a un altre node (el que s’ha mogut queda un termini «en trànsit» abans de poder-se moure una altra vegada), però no els pot treure de l’stake fins a la data. Mentre siguin en un node en corren el risc: si aquest node fa trampa, es perd la part que fixi la penalització.

**Per a què serveix.** No hi ha un sol motiu; és un conjunt. Alguns:

- **Cedir stake per trams**: una part venç cada any, en comptes de tot de cop.
- **Apartar un fons per al futur** (la reserva) que, amb les regles actuals, ningú no pot gastar abans d’hora, tampoc l’autor.
- **Comprometre’s un mateix a la vista de tothom**: qualsevol pot comprovar al llibre que aquests tokens no es poden moure fins a una data.
- **Seguretat**: si et roben la clau, els tokens amb restricció no es poden enviar a una altra wallet mentre duri el termini.
- **Mantenir la xarxa petita al principi**: que el pes en les decisions no canviï de mans més de pressa del que es pot acompanyar. Per exemple: l’autor cedeix stake a persones que coneix i aquestes el passen de seguida a desconeguts amb una altra idea de la xarxa. Hi tindrien dret, però seria prematur mentre el projecte és petit.
- **Que el token continuï servint per al que serveix**: si de cop circulessin molts tokens lliures, deixarien de limitar l’ús.

Les quantitats petites per fer servir i provar la xarxa no porten restricció.

Una restricció no és una manera de retenir per sempre: cada tram que venç deixa lliures aquests tokens, i cedir stake és justament la manera que el govern passi a altres.

**Com funciona**, segons les regles actuals:

- **Ningú no et pot imposar una restricció.** Un enviament amb restricció queda pendent que l’acceptis (la web en diu «oferta»): els tokens surten de qui cedeix i queden apartats fins que tu l’acceptes (i aleshores comença a comptar el termini), la rebutges, o qui la va fer l’anul·la. Acceptar és una operació: necessites saldo lliure per a la seva comissió.
- **Un cop acceptada, no existeix cap operació que la desfaci.** Ni qui va cedir ni ningú no pot recuperar els tokens, ni escurçar o allargar el termini. Canviar això exigiria aprovar unes regles noves, amb més de dos terços de l’stake i a la vista de tothom.
- **El que té restricció no és al teu saldo.** Es desa a part, de manera que ni una comissió ni un pagament el poden tocar.
- **El rendiment és lliure.** El que rendeixin aquests tokens mentre són en stake va al teu saldo normal.
- **En vèncer el termini** deixen d’estar subjectes a la condició: el que sigui en stake passa a ser stake corrent, i el que estigui aturat passa al teu saldo amb el botó **Allibera el que ja ha vençut**.
- Les regles actuals fixen un mínim de 100 tokens per enviament amb restricció i un termini màxim de 3.650 dies (deu anys).

La garantia que això dona als altres és tan forta com difícil sigui canviar les regles, i això depèn de com estigui repartit l’stake.

## El pressupost: una orientació de partida

Això **no és una regla, ni un compromís, ni un pla amb dates**. És l’orientació amb què l’autor comença a repartir els tokens inicials, i pot canviar segons es vagi veient. El que faci de fet queda al llibre.

Els percentatges són sempre **del total de tokens**: un 5 % són 5 milions. Les partides d’stake per a altres persones no són quotes ni res que s’ofereixi: són per a persones que l’autor coneix personalment, i es parla amb cadascuna.

| Part del total | Tokens | Per a què | Com |
| --- | --- | --- | --- |
| 60 % | 60.000.000 | L’autor, en stake sobre el primer node | Amb restricció «obligat a stake», en diversos enviaments que vencen en anys diferents. |
| 20 % | 20.000.000 | Stake per a persones que l’autor coneix i que mantenen un node | En stake; normalment amb una restricció tècnica i per trams. |
| 10 % | 10.000.000 | Reserva | En una wallet a part de l’autor, «no es pot transferir» durant anys. |
| 5 % | 5.000.000 | Stake per a altres persones que l’autor conegui, més endavant | De la mateixa manera. |
| 3 % | 3.000.000 | Qui demani tokens per provar la xarxa | Quantitats petites, lliures, gratis. |
| 2 % | 2.000.000 | L’autor, lliures | Comissions i el dia a dia. |

**L’stake que se cedeix a altres persones.** Se cedeix a persones que l’autor coneix personalment i que formen part del projecte, parlant-ho amb elles. No hi ha convocatòria, ni condicions ni quantitats publicades. Qui el rep no dona res a canvi i decideix què fer-ne. El token cedit pot portar una restricció tècnica («no es pot transferir», o «obligat a stake» durant un termini): és una propietat d’aquests tokens.

**La reserva és de l’autor i la gestiona ell.** La restricció «no es pot transferir» li impedeix gastar-la o enviar-la abans d’hora. No li impedeix aportar-la com a stake, i aleshores hi vota.

### Compte en llegir la taula: són percentatges de tokens, no de vots

És fàcil veure «60 %», recordar que calen més de dos terços (66,7 %) per decidir, i concloure que amb aquest repartiment l’autor deixa de decidir sol. **No és així.** Només voten els tokens que són en stake. El càlcul, suposant que el repartiment fos exactament el de la taula:

```
Tokens en total:                       100.000.000

En stake, de l’autor:                   60.000.000
En stake, d’altres persones:            20.000.000
En stake, en total:                     80.000.000   ← sobre això es vota

No són en stake i no voten:             20.000.000   (reserva, el de més endavant,
                                                      usuaris, i el que té lliure l’autor)

Part del vot de l’autor:    60 de 80 = 75 %   → més de dos terços: continua decidint sol
Part de les altres persones: 20 de 80 = 25 %  → menys d’un terç: juntes no el poden frenar
```

Si a més s’aportés l’altre 5 %: 60 de 85, el 70,6 %. Continua sent més de dos terços. I si l’autor aporta la reserva: 70 de 90, el 77,8 %.

**Què hauria de passar perquè deixés de decidir sol?** Que la seva part de l’stake baixi a dos terços o menys. Amb 80 milions en stake, hauria de passar a altres persones, perquè els aportin elles, una mica més de 6,66 milions (6.666.667 tokens) **dels seus propis 60**. No hi ha data per a això, ni es promet.

Què passa a cada pas és a [Repartiment i govern](12-reparto-y-gobierno.md).

## Tokens per a qui prova la xarxa

Els tokens sí que es poden aconseguir. Qui vulgui provar la xarxa els pot demanar a l’autor: només cal dir-li una adreça de wallet. Rep una quantitat petita, més o menys la mateixa per a tothom, gratis i sense condicions: no es demana ni es desa res més, no es pregunta per a què es volen i no s’espera res a canvi. L’autor pot no atendre una petició.

No són un pagament per una feina ni porten restricció. Serveixen per provar: publicar una aplicació, llogar un nom, fer unes quantes operacions.

**Com es demanen:** escriu a l’autor (per correu a `imoriol@duck.com`, o a `https://github.com/oegea/webchain`, que és públic) indicant una adreça de wallet, la que comença per `w`. Com crear-la és a [Primers passos](05-primeros-pasos.md).

No es busquen validadors: no hi ha convocatòria ni condicions publicades. Els nodes que validen són de l’autor i de persones que ell coneix personalment i que formen part del projecte, amb qui ho ha parlat. El protocol és obert: qualsevol pot muntar un node amb el programa, que és lliure. L’autor pot cedir stake a aquestes persones, normalment amb una restricció tècnica. Què és validar i què implica és a [Ser validador](13-ser-validador.md).

**Següent:** [Com s’obtenen, es generen i es destrueixen](03-como-se-obtienen.md)

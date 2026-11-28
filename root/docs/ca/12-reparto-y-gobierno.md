# Repartiment i govern: com passaria la xarxa a altres mans

**Per a qui és:** per a qui vol saber amb precisió qui decideix, què hauria de passar perquè això canviï i què passa a cada pas.

**Què convé haver llegit abans:** [El token](02-el-token.md). L’aturada d’emergència i la wallet publicadora, que aquí s’esmenten, estan explicades a [Com funciona la xarxa](11-como-funciona.md).

**Mentre l’autor tingui més de dos terços de l’stake, decideix ell.** Així comença la xarxa. Aquesta pàgina explica què permet cada part de l’stake i què canviaria si es repartís. No prediu que hagi de passar: no hi ha un pla amb dates.

## El que compta és l’stake, no els tokens

Quants tokens existeixen és només una escala. El que decideix és **quant stake hi ha i de qui és**. Els tokens solts en una wallet no voten.

Segons les regles actuals, això és el que permet cada part de l’stake. En les votacions es mesura sobre tot l’stake de la xarxa:

| Part de l’stake | Què permet |
| --- | --- |
| Un terç o més | **Bloquejar**: sense tu no es pot aprovar res que exigeixi més de dos terços. |
| La meitat o més | Activar una **aturada d’emergència**. |
| Més de dos terços | **Decidir**: ajustos, regles, versions de protocol, la wallet publicadora, retirar contingut. |
| 80 % o més | **Esborrar** contingut i aprovar una versió de protocol urgent. |

Aquestes fraccions són part de les regles, no ajustos. Canviar-les exigeix aprovar unes regles noves, cosa que al seu torn demana més de dos terços.

Entre els ajustos que decideix aquesta majoria hi ha els dos de **Demanar tokens**: quant lliura la xarxa a qui demana i cada quantes hores (ara mateix, {{tokens:handoutAmount}} cada {{param:handoutHours}} hores; amb la quantitat a 0, la xarxa no lliura). El que ja és al fons de lliuraments no es pot retirar: segons les regles actuals, només en surt lliurant-se. El mecanisme és a [Com funciona la xarxa](11-como-funciona.md).

Hi ha un segon llindar, diferent: per confirmar blocs calen més de dos terços de l’stake **dels validadors**. Qui manté validadors que sumin un terç o més d’aquest stake pot aturar la confirmació de blocs deixant de signar. Aquest poder és de qui manté els nodes, no de qui va aportar l’stake.

## Què pot fer qui té més de dos terços

Canviar qualsevol regla. Unes regles noves són codi nou i poden canviar qualsevol cosa d’aquí endavant: els ajustos, les majories, com es creen els tokens, i fins i tot el saldo d’una wallet o una cessió ja acceptada. No hi ha cap impossibilitat tècnica que ho impedeixi.

El que no pot és fer-ho d’amagat ni canviar el que ja ha passat: la proposta, el codi de les regles i els vots queden al llibre, i el passat del llibre no es reescriu.

El que protegeix els altres són, per tant, dues coses: que calgui aquesta majoria i que tot canvi quedi escrit i a la vista. La protecció que falta és que l’stake estigui repartit, i en començar no ho està.

## Com comença

Una xarxa neix amb tots els seus tokens a la wallet de qui la crea. El programa, si no se li indica una altra cosa, posa en stake només el mínim perquè el primer node validi i deixa la resta lliure. Mentre l’stake sigui tan poc, n’hi hauria prou que una altra persona n’aportés una mica més del doble per decidir ella: per això qui crea una xarxa ha d’aportar el seu abans de repartir.

D’aquí endavant no hi ha un pla tancat. És un projecte personal. No es busquen validadors: no hi ha convocatòria ni condicions publicades. Els nodes que validen són de l’autor i de persones que ell coneix personalment i que formen part del projecte, amb qui ho ha parlat. El protocol és obert: qualsevol pot muntar un node amb el programa, que és lliure. Repartir el govern de la xarxa continua sent un objectiu, i es fa per aquesta via: cedint stake a persones que l’autor coneix.

## El pressupost i el que suposaria per al control

El pressupost és a [El token](02-el-token.md), amb la seva taula i amb el càlcul complet. És l’orientació de partida de l’autor: no és una regla, ni un compromís, ni un pla amb dates. Els percentatges són del total de tokens: 60 % per a l’autor en stake, 10 % de reserva, 3 % per al fons d’on surten els tokens per provar la xarxa i 2 % lliure per a l’autor. L’stake per a persones que l’autor coneix no porta xifra.

En resum: l’autor **continua decidint sol** mentre tingui més de dos terços de l’stake, és a dir, mentre l’stake de totes les altres persones juntes no arribi a la meitat del seu. Amb 60 milions seus en stake, les altres n’haurien de reunir 30 milions.

Tres coses que pesen en aquest càlcul:

- **La reserva és de l’autor i la gestiona ell.** Els seus tokens porten la restricció «no es pot transferir» durant anys: no els pot gastar ni enviar abans d’hora. Aquesta restricció no impedeix aportar-los com a stake, i aleshores voten amb ell: amb 70 milions en stake, les altres persones n’haurien de reunir 35.
- **El rendiment.** L’stake en un node que valida produeix tokens nous per a qui l’aporta, en el percentatge que fixa un ajust (ara mateix, el {{pct:rewardBps}} % l’any), i aquest rendiment és lliure. Qui té més stake rep més. Si el torna a aportar, la seva part no baixa amb el temps.
- **Les comissions.** Els blocs es proposen en proporció a l’stake de cada validador, de manera que el que no es destrueix de les comissions va, sobretot, als nodes amb més stake.

**L’stake que se cedeix a altres persones.** Se cedeix a persones que l’autor coneix personalment i que formen part del projecte, parlant-ho amb elles. No hi ha convocatòria, ni condicions ni quantitats publicades. Qui el rep no dona res a canvi i decideix què fer-ne. El token cedit pot portar una restricció tècnica («no es pot transferir», o «obligat a stake» durant un termini): és una propietat d’aquests tokens.

## Com passaria el govern a altres mans

No hi ha un acte de traspàs. El mecanisme és el de sempre:

1. L’autor cedeix tokens a una altra persona, normalment com a «obligat a stake» fins a una data i en diversos enviaments amb dates diferents.
2. Aquesta persona accepta cada cessió. Des d’aquell instant aquests tokens són seus, són en stake i voten amb ella.
3. El llibre ho reflecteix: qualsevol pot veure quant stake té cada adreça i quins terminis el lliguen.

Dues propietats de les regles actuals donen pes a això:

- **No existeix cap operació que desfaci una cessió acceptada.** Mentre algú reuneixi més de dos terços pot canviar aquestes regles; com més repartit estigui l’stake, més acord caldrà per fer-ho.
- **L’autor es pot posar la mateixa restricció** sobre els seus propis tokens lliures, que entren així en stake fins a una data. (El que ja té en stake l’hauria de recuperar abans i esperar el termini.) No perd vot, però ja no els pot treure de l’stake. Té un cost: el que té restricció tampoc no ho pot cedir fins que venci. Per això el pressupost parla de venciments anuals: cada any queda lliure un tram que es pot cedir.

Les restriccions no són una manera de retenir el control per sempre: els trams van deixant lliures els tokens, i cedir stake és justament com passa el govern a altres. Per a què més serveixen és a [El token](02-el-token.md).

## Què passaria si l’autor deixés de tenir més de dos terços

**En les votacions:**

- Ja no podria aprovar sol cap proposta que exigeixi més de dos terços: ni ajustos, ni regles noves, ni una retirada de contingut, ni canviar la wallet publicadora. Necessitaria que altres votessin a favor.
- Les seves propostes deixarien d’aplicar-se en l’instant en què les presenta.
- Mentre conservés un terç o més, **res no s’aprovaria sense ell**: continuaria podent bloquejar.
- Mentre conservés la meitat o més, podria activar sol una aturada d’emergència.
- Només en baixar d’un terç podrien els altres decidir sense comptar amb ell, si reuneixen més de dos terços entre ells.

Hi ha per tant un tram intermedi, entre dos terços i un terç, en què ningú no decideix sol i l’autor conserva el veto. És el que surt del càlcul.

**En el que no depèn de l’stake:**

- **La wallet publicadora.** Qui la controla publica el programa que instal·len els nodes amb actualització automàtica (vegeu [Com funciona](11-como-funciona.md)). La posa l’autor. L’autoritza, i la pot treure quan vulgui, qui tingui l’stake: mentre l’autor decideixi sol, ell; després, qui reuneixi més de dos terços. Cada persona que manté un node pot desactivar l’actualització automàtica al seu.
- **El repositori.** El codi és obert i qualsevol el pot copiar, però el repositori de referència el manté l’autor.

**En la posició de l’autor.** La pàgina **Legal** de la web diu que, quan l’autor deixi de tenir més de dos terços, no respondrà del que decideixi la xarxa, perquè ja no podrà imposar ni impedir res. La segona cosa no és exacta: amb un terç o més encara pot impedir, i mentre controli la wallet publicadora conserva aquest altre poder. La posició de l’autor sobre el token i la norma europea és a [El token i la llei](15-el-token-y-la-ley.md).

**I la xarxa podria prendre un altre rumb.** És una hipòtesi, no un pla: amb el govern repartit, altres podrien decidir coses que l’autor no decidiria, inclòs el que es fa amb el token. Està explicat a [El token](02-el-token.md).

## El que aquesta pàgina no pot assegurar

- Que el repartiment hagi de ser el del pressupost. És una orientació de partida.
- Quan es creuaria cada llindar, o si es creuarà. No hi ha calendari: no es busquen validadors, i depèn del que es vagi veient.
- Que el govern arribi a repartir-se. La xarxa pot quedar-se petita.

Com està el repartiment en cada moment sí que es pot veure: a **Xarxa** i a **Llibre**.

**Següent:** [Ser validador](13-ser-validador.md)

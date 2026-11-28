# Com funciona la xarxa

**Per a qui és:** per a qui vol entendre el mecanisme complet sense llegir el codi: com es decideix un bloc, què costa cada cosa, com es governa i on són els límits.

**Què convé haver llegit abans:** les pàgines de la primera part, i [Per què existeix i què defensa](10-valores.md).

En aquesta pàgina, quan una xifra és un **ajust** de la xarxa (una cosa que una votació pot canviar), apareix amb el seu valor d’avui. Quan una cosa és part del **mecanisme** (la fixa el programa; canviar-la exigeix aprovar un programa nou), es diu així.

## Les peces

A [Què és webchain](01-que-es.md) es van presentar tres capes que canvien de manera diferent. Aquí van amb el seu nom tècnic:

| Capa | Què és | Com canvia |
| --- | --- | --- |
| **Ajustos** | Els números de la xarxa (comissions, terminis, preus). | Una votació amb més de 2/3. S’apliquen a l’instant. |
| **Regles i web** (el servei **root**) | Qui té quant, l’stake, els noms, el govern, i la mateixa web. Estan desades a la xarxa com una aplicació més, sense amo. | Una votació amb més de 2/3 les substitueix senceres. S’apliquen a l’instant. |
| **Programa del node** (el **nucli**) | El que està instal·lat a cada màquina: comprova signatures, munta i valida blocs, es posa d’acord amb els altres, executa les regles i la lògica de les aplicacions, i cobra les comissions. | Cada node instal·la el programa nou, i una votació aprova que regeixin les seves regles noves (la «versió de protocol»), passat un termini. |

A sobre hi ha **les aplicacions** que publica la gent.

## Nodes i validadors

Qualsevol node desa una còpia completa del llibre i la serveix a qui hi entra. Un node és a més **validador** quan l’stake aportat al seu nom arriba al mínim (ara mateix, {{tokens:minStake}}). El conjunt de validadors es recalcula amb cada bloc.

El pes d’un validador és el seu stake. Totes les majories de què parla aquesta pàgina són majories **d’stake**, no de nombre de nodes. Per confirmar un bloc compta l’stake dels validadors; per a una votació de govern, tot l’stake de la xarxa.

## Com es decideix un bloc

La xarxa fa servir un procediment conegut (el de Tendermint) que té una propietat valuosa: un bloc confirmat és definitiu. No hi ha versions alternatives del llibre que competeixin.

Per a cada bloc:

1. **Proposta.** A un validador li toca proposar. El torn és rotatori i ponderat: a la llarga cada validador proposa en proporció al seu stake, i l’ordre és públic. El proposant pren operacions de les que esperen torn al seu node, les executa i difon el bloc amb el resultat.
2. **Primera ronda (prevot).** Cada validador executa el bloc pel seu compte. Si obté exactament el mateix resultat i el bloc compleix les regles, signa un sí; si no, signa un «cap». (Això no és la votació de govern, que és una altra cosa i s’explica més avall.)
3. **Segona ronda (precompromís).** Si un validador veu que més de dos terços de l’stake que valida van dir sí a aquest bloc a la primera ronda, s’hi compromet i el signa una altra vegada.
4. **Confirmació.** Quan més de dos terços de l’stake s’hi han compromès, el bloc és definitiu. Tots els nodes n’apliquen el resultat.

Per què dues rondes i no una? Perquè la segona és la que impedeix que dos blocs diferents aconsegueixin majoria alhora: qui s’ha compromès amb un bloc no vota per un altre en aquell mateix lloc del llibre, tret que vegi una majoria nova en un intent posterior.

**Si el proposant no apareix**, els altres esperen un temps i passen a l’intent següent, amb un altre proposant. Els temps d’espera creixen a cada intent.

**Si cau un node**, la xarxa continua mentre quedi en línia més de dos terços de l’stake. Amb menys, **s’atura**: no confirma res, però tampoc no es parteix en dues. Quan torna prou stake, continua. D’aquí en surt una conseqüència: qui mantingui validadors que sumin un terç o més de l’stake que valida pot aturar la xarxa, encara que no pugui falsejar res.

**Si no hi ha operacions**, no es produeixen blocs. El llibre no creix en repòs.

## Tipus d’operació

| Família | Què fa | Qui pot |
| --- | --- | --- |
| Transferir | Envia tokens a una altra adreça | Qualsevol wallet amb saldo |
| Stake | Aportar, recuperar, recollir el que s’ha recuperat, moure a un altre node, cobrar el rendiment | Qualsevol wallet |
| Denúncia de doble signatura | Presenta dues signatures contradictòries d’un validador | Qualsevol; a la pràctica ho fan els nodes sols |
| Cessions amb restricció | Enviar, acceptar, rebutjar o anul·lar una cessió; aportar com a stake el que està bloquejat; alliberar el que ha vençut | Qui cedeix i qui rep |
| Demanar tokens | Dotar el fons de lliuraments; demanar el lliurament de l’interval | Dotar, qualsevol wallet amb saldo; demanar, qualsevol wallet, també sense saldo |
| Noms | Llogar per dies un nom, apuntar-lo a una aplicació, activar-ne la renovació | Qualsevol wallet |
| Dominis | Llogar un domini propi, apuntar-lo, demanar que es comprovi | Qualsevol wallet; la comprovació l’anoten els validadors |
| Publicar aplicacions | Publicar una aplicació o una versió nova; crear un magatzem addicional | Qualsevol wallet; una versió nova, només el seu titular |
| Operacions d’una aplicació | El que la lògica de cada aplicació permeti | Segons decideixi aquesta lògica |
| Govern | Proposar, votar, tancar una proposta caducada | Proposar i votar, qui té stake; demanar la retirada d’un contingut, qualsevol |
| Declaració de l’operador (l’operador és qui manté un node) | Publicar el text legal d’un node | La wallet d’un node que hagi proposat algun bloc |
| Versió del programa | Assenyalar una versió nova del programa del node | Només la wallet publicadora autoritzada (s’explica més avall) |

## Com es decideix què costa una operació

### La comissió

Tota operació consumeix una comissió amb tres parts: una base fixa, el còmput que gasta i el que ocupa al llibre. Per això una operació gran costa més que una de petita. Hi ha dues excepcions, que segons el programa actual són gratis: la petició de tokens que prospera i la denúncia vàlida d’una doble signatura (des de la versió 5 del protocol, només si no porta res de més i la penalització no és a zero).

```
comissió = comissió base + còmput usat × preu del còmput + mida
mida     = KB que ocupa l’operació al llibre (arrodonint cap amunt) × preu per KB
```

- **La comissió base** es paga sempre. Ara mateix és de {{tokens:baseFee}}.
- **El còmput** mesura la feina que l’operació dona als validadors, en unitats. Es compta igual a tots els nodes. Ara mateix cada unitat costa {{tokens:gasPrice}}.
- **La mida** és el que l’operació ocupa al llibre: el seu text complet, amb les seves dades i la seva signatura, mesurat en bytes (el zip d’una aplicació va a part: s’explica més avall). Es paga per KB, arrodonint cap amunt, al mateix preu que aquest zip: ara mateix, {{tokens:storagePerKb}} per KB. Una operació corrent ocupa menys d’1 KB i paga 1 KB. És part del mecanisme des de la versió 5 del protocol; abans, la mida no es cobrava.

Com es compta el còmput és part del mecanisme (ho fixa el programa):

| Què | Unitats |
| --- | --- |
| Cada lectura al magatzem | 5 |
| Cada escriptura al magatzem | 5, més una per cada caràcter de la clau completa (amb l’identificador del magatzem al davant) i del valor tal com es desa |
| Cada esborrat al magatzem | 5, més una per cada caràcter de la clau completa (des de la versió 5 del protocol; abans, 5) |
| Cada avís públic que emet l’operació | 5, més una per cada caràcter |
| Cada pagament que fa la lògica d’una aplicació | 200 |
| La feina d’executar la lògica | 250 per cada tram de procés (uns milers d’instruccions) |
| Cercar dins d’un text, a la lògica d’una aplicació | A més, segons la mida del text i del que es busca |
| El que l’operació retorna, o l’error i el seu detall si falla | Una per cada byte del que queda al rebut (des de la versió 5 del protocol; abans, res) |

Per això **la mida importa**: desar molt costa molt. Retornar molt, també: el que una operació respon queda al llibre igual que el que desa. I el que viatja amb l’operació es paga per KB, tant si la lògica ho fa servir com si no.

Cada operació té un **topall de còmput**: el màxim que pot fer servir. Per a les operacions de les aplicacions és un ajust (ara mateix, {{param:gasLimit}} unitats). Les operacions de la mateixa xarxa tenen un topall mínim fixat pel programa:

| Operacions | Topall mínim |
| --- | --- |
| Enviar, noms, dominis, publicar, rebutjar o anul·lar una cessió, dotar el fons de lliuraments | 25.000 unitats |
| Les d’stake; enviar o acceptar una cessió | 50.000 unitats |
| Proposar, votar i tancar una proposta | 150.000 unitats |
| Denunciar una doble signatura | 400.000 unitats |

Si l’ajust general fos més gran que el topall de la fila, val l’ajust. Demanar tokens va a part: el seu topall és fix, de 5.000 unitats, i no depèn de cap ajust, perquè no paga comissió.

**Quin saldo lliure cal.** Per poder signar una operació has de tenir lliure el màxim que podria arribar a consumir (el «cas pitjor» de la seva comissió):

```
cas pitjor = comissió base + topall de còmput d’aquesta operació × preu del còmput + mida
```

Se t’aparta aquesta quantitat i s’executa l’operació. Del còmput se’t torna el que no s’ha fet servir, que sol ser gairebé tot. La mida no es torna: és fixa i se sap abans d’executar. Sense el cas pitjor lliure, l’operació ni tan sols entra. Si l’operació porta el zip d’una aplicació, cal tenir lliure a més el que costa aquest zip.

**Amb els ajustos d’avui:**

| Operació | Unitats que sol fer servir | El que consumeix | El que cal tenir lliure |
| --- | --- | --- | --- |
| Una operació corrent d’una aplicació (l’estimació que fa servir la web) | 300 | {{fee:300}} | {{maxfee:app}} |
| Aportar stake (mesurat en una prova: 1.146) | unes 1.200 | {{fee:1200}} | {{maxfee:stake}} |
| Cobrar el rendiment (mesurat: 735) | unes 800 | {{fee:800}} | {{maxfee:stake}} |
| Enviar tokens (no mesurat; del mateix ordre) | — | — | {{maxfee:transfer}} |
| Proposar o votar | — | — | {{maxfee:vote}} |

Les xifres de la taula són les d’una operació de menys d’1 KB, que és el més normal. Des de la versió 5 del protocol, una operació amb moltes dades consumeix, i necessita lliures, {{tokens:storagePerKb}} més per cada KB addicional.

La finestra de signatura d’una aplicació ensenya el màxim («mai més de…»). En les operacions de la mateixa web només es veu la comissió aproximada.


### On va

De cada comissió se’n destrueix la part que fixa un ajust (ara mateix, el {{param:burnPct}} %; pot ser res o tot) i la resta va a la wallet del node que va proposar el bloc.

### Allotjar una aplicació

Publicar una aplicació és desar el seu fitxer comprimit (un zip) al llibre de tots els nodes. Es paga per mida: ara mateix, {{tokens:storagePerKb}} per cada KB, amb un màxim de {{param:maxZipKb}} KB per aplicació. Una versió nova es paga sencera una altra vegada. És el mateix preu per KB que paga la mida de qualsevol operació. Crear un magatzem de dades addicional costa, ara mateix, {{tokens:storeCreate}}.

### Noms i dominis

Es lloguen per dies (com a molt 365 d’un cop, segons les regles actuals). Preus d’avui, per dia:

| Què | Preu per dia |
| --- | --- |
| Nom de 3 o 4 caràcters | {{tokens:nameShort}} |
| Nom de 5 a 7 caràcters | {{tokens:nameMid}} |
| Nom de 8 caràcters o més | {{tokens:nameLong}} |
| Domini propi | {{tokens:domainDay}} |
| Demanar que es comprovi un domini | {{tokens:domainCheckFee}} (una vegada; es reparteix entre els nodes que responen) |

Els lloguers es reparteixen igual que una comissió: se’n destrueix la part que fixa aquell ajust i la resta va al node que proposa el bloc.

### Pagaments a una aplicació

Una operació adreçada a una aplicació pot portar un pagament adjunt. Aquest pagament no és una comissió: va al saldo de l’aplicació, i la seva lògica decideix què fer-ne (ho explica la [guia per a desenvolupadors](20-desarrolladores.md)).

## Què passa si una operació falla o esgota el seu topall de còmput

Una operació pot fallar per tres motius: perquè les regles la rebutgen (no tens saldo, el nom ja està agafat), perquè la lògica d’una aplicació la rebutja, o perquè **esgota el seu topall de còmput**.

En tots tres casos passa el mateix:

- **Es reverteix sencera.** Res del que hagués escrit no es desa. Els pagaments que hagués fet no es produeixen. Si portava un pagament adjunt, no arriba a fer-se. Mai no queda un estat a mitges.
- **La comissió es cobra igualment**: la base, el còmput que va arribar a fer servir i la mida sencera. Els validadors van fer la feina d’executar-la i l’operació va quedar anotada al llibre.
- **Si portava un zip** (publicar una aplicació), l’allotjament d’aquest zip es cobra igualment, perquè el zip ja va viatjar i va quedar anotat al bloc.
- Queda anotada al llibre com a fallida, amb el motiu.

**Vist des de qui fa servir una aplicació.** Si una operació esgota el seu topall de còmput, apareix com a fallida amb aquest motiu. No serveix de res repetir-la: el tornaria a esgotar. Gairebé sempre és un defecte de l’aplicació, que intenta fer massa d’un cop, i no una cosa que tu hagis fet malament.

Una cosa diferent és una operació **invàlida**: mal signada, sense saldo per al cas pitjor, o fora d’ordre (les operacions d’una wallet van numerades, i una que arriba amb un número que no toca es rebutja). Aquesta no entra en cap bloc i no cobra res.

## Demanar tokens

Per provar la xarxa calen uns quants tokens. La xarxa els lliura sola a qui els demana, des d’un **fons de lliuraments**. Són dues operacions.

**Dotar el fons** (`handout_fund`). El fons és un saldo que guarden les regles, no la wallet de ningú. Qualsevol li pot passar tokens del seu saldo lliure amb una operació corrent, que paga la seva comissió. Segons les regles actuals no hi ha cap operació que tregui el que s’ha dotat: només en surt lliurant-se.

**Demanar** (`handout_claim`). Lliura a qui la signa la quantitat que fixa un ajust (`handoutAmount`; ara mateix, {{tokens:handoutAmount}}) si es compleixen tres condicions:

- aquest ajust és més gran que 0;
- han passat, des de l’últim lliurament, les hores que fixa un altre ajust (`handoutHours`; ara mateix, {{param:handoutHours}}), mesurades amb l’hora dels blocs;
- el fons té almenys aquesta quantitat.

**Un lliurament per interval, a tota la xarxa.** El límit no és per wallet, perquè crear wallets no costa res i un límit així no limitaria: és un lliurament per a tota la xarxa a cada interval, i se l’emporta la primera petició que arriba. Del fons no surt més que aquesta quantitat per interval, demani qui demani. Les regles no miren qui demana.

**Demanar és gratis, i una petició que no pot prosperar no existeix.** Això és part del mecanisme (ho fixa el programa, des de la versió 4 del protocol). Una petició només és vàlida si, en aquell punt del bloc, prospera; aleshores no paga comissió ni necessita saldo, de manera que la pot signar una wallet acabada de crear. Si no prosperaria (l’ajust és a 0, no ha passat l’interval, el fons no en té prou, la xarxa és en aturada d’emergència), no és una operació fallida: el node no l’admet, no entra en cap bloc i no deixa res anotat. Així ningú no pot escriure al llibre sense cost. A més, en un bloc hi entra com a màxim una petició, que no porta arguments, pagament ni fitxer, i el seu còmput té un topall fix.

**Els ajustos.** Són els dos esmentats, i es voten com els altres. El programa admet una quantitat de 0 a 1.000 tokens i un interval d’1 a 8.760 hores. Amb la quantitat a 0 no es pot demanar, i la web no mostra el botó **Demanar tokens**.

**A la vista.** Cada dotació i cada lliurament és un moviment del llibre. A la web, **Llibre → Subministrament** mostra el que hi ha al fons, el que s’ha lliurat en total, el nombre de lliuraments i l’últim, i té el botó **Dotar el fons de lliuraments**.

Abans de la versió 4 del protocol aquestes dues operacions no existeixen.

## El govern

### Qui pot proposar

Proposar un canvi de regles exigeix tenir stake, i un mínim. El mínim puja com més concentrat està l’stake. Dos exemples: si deu persones tenen el mateix, n’hi ha prou amb el {{param:proposeShare}} % del que té una; si una persona el té gairebé tot, cal el {{param:proposeShare}} % del que té ella. La web et diu a **Xarxa → Govern** quant cal i quant tens.

Demanar la retirada d’un contingut no exigeix stake: ho pot fer qualsevol, deixant un dipòsit.

### Tipus de proposta, majories i terminis

Les majories es calculen sobre **tot l’stake de la xarxa**, no sobre els vots emesos: no votar equival a no donar suport. Les majories les fixen les regles actuals; canviar-les exigeix aprovar unes regles noves. Els terminis que porten valor d’avui són ajustos.

| Proposta | Què decideix | Majoria | Termini per votar |
| --- | --- | --- | --- |
| Ajustos | Canvia un o diversos ajustos de la xarxa | Més de 2/3 | {{param:voteDays}} dies |
| Nom del token | Canvia el nom i el símbol | Més de 2/3 | {{param:voteDays}} dies |
| Regles i web | Substitueix el servei root per una versió nova | Més de 2/3 | {{param:voteDays}} dies |
| Versió de protocol | Aprova el pas a la versió següent de les regles del nucli, que entra en vigor passat un termini | Més de 2/3 (80 % si és urgent) | {{param:voteDays}} dies |
| Wallet publicadora | Autoritza, o deixa d’autoritzar, la wallet que publica el programa del node | Més de 2/3 | {{param:voteDays}} dies |
| Retirar un contingut / tornar-lo a mostrar | Els nodes deixen de servir-lo, o tornen a fer-ho | Més de 2/3 | {{param:flagDays}} dies |
| Esborrar un contingut | Els nodes l’eliminen del seu disc | 80 % | {{param:flagDays}} dies |
| Aturada d’emergència | Atura la xarxa {{param:haltHours}} hores | La meitat o més | 1 dia |
| Pròrroga de l’aturada | L’allarga {{param:haltExtendHours}} hores, una sola vegada | Més de 2/3 | Mentre duri l’aturada |

### Com transcorre una votació

- **Proposar és votar a favor.** Qui proposa amb stake vota a favor en la mateixa operació.
- **S’aplica a l’instant.** Tan bon punt els vots a favor arriben a la majoria, el canvi entra en vigor en aquell mateix bloc, a tots els nodes (tret d’una versió de protocol, que espera el seu termini). No s’espera el final del termini.
- De les dues coses juntes en surt una conseqüència important: **si qui proposa té tot sol la majoria necessària, la proposta s’aprova i s’aplica en l’instant en què la presenta**, sense que ningú més voti. Mentre l’autor tingui aquesta majoria, això és el que passa amb les seves propostes; com està en cada moment es veu a **Xarxa**.
- **Es rebutja a l’instant** quan els vots en contra fan impossible arribar a la majoria (un terç o més en contra, en el cas general).
- **Es pot canviar el vot** mentre la proposta continuï oberta.
- **El vot segueix l’stake.** Si recuperes stake amb una proposta oberta, el teu vot en ella baixa en la mateixa mesura.
- Si s’acaba el termini sense decisió, la proposta caduca.
- Les regles actuals limiten a 8 les propostes obertes en què una wallet pot tenir vot alhora.

Quin contingut es pot retirar o esborrar, i per què, és a [Per què existeix i què defensa](10-valores.md).

### L’aturada d’emergència

Davant d’una fallada que s’està explotant o d’un atac en curs, la meitat o més de l’stake pot aturar la xarxa. Mentre dura (ara mateix, {{param:haltHours}} hores), només s’admeten operacions de govern i denúncies de doble signatura; el que ja està publicat es pot continuar llegint. S’aixeca sola. Es pot prorrogar una única vegada (ara mateix, {{param:haltExtendHours}} hores més), i per a això calen més de dos terços. En acabar no se’n pot activar una altra fins que passi un temps proporcional al que va durar (ara mateix, {{param:haltCooldownFactor}} vegades). Aquests límits existeixen perquè l’aturada no serveixi per bloquejar la xarxa. No actua sobre cap contingut.

## Versions de protocol

Les regles del **nucli** (com es calcula el còmput, què fa vàlid un bloc) no poden canviar de cop: tots els nodes han d’aplicar les mateixes a cada bloc, i un bloc antic ha de continuar donant el mateix resultat en tornar-lo a executar. Per això van numerades. La versió que regeix avui, i fins a quina entén el programa del node pel qual entres, es veuen a la web, a **Xarxa → Govern**. El programa actual entén fins a la versió 6. La 4 va afegir la petició gratuïta de tokens i exigeix que tota signatura vingui en una única forma exacta; la 5 cobra a cada operació el que ocupa al llibre i el que deixa al seu rebut, i mesura en bytes la seva mida màxima; la 6 fa que el pas a una versió nova depengui només de l’hora, amb un termini que és un ajust de la xarxa.

Canviar de versió funciona així:

1. Es publica un programa nou, que porta les regles noves però continua aplicant les de sempre.
2. Els operadors actualitzen els seus nodes.
3. Qui té stake vota el pas a la versió següent. Les versions van d’una en una.
4. Aprovada, entra en vigor quan passa un termini des de l’aprovació (ara mateix, {{param:protocolHours}} hores): al primer bloc l’hora del qual compleix aquest termini. Mentrestant hi ha marge per reaccionar, i per anul·lar-la amb una altra votació. No cal que la xarxa tingui activitat: si està en repòs, la versió nova s’aplica al primer bloc que hi hagi a partir d’aquella hora.
5. Des d’aquell bloc, tots els nodes apliquen les regles noves alhora. **Un node que no s’hagi actualitzat s’atura sol**, en comptes de continuar amb les regles velles i quedar-se en un llibre diferent sense saber-ho.

Per a un arranjament que no pot esperar existeix la variant **urgent**: té un termini propi (ara mateix, {{param:protocolUrgentHours}} hores), però exigeix el 80 % de l’stake.

Tots dos terminis són ajustos de la xarxa i es canvien per votació. Canviar-los no afecta una versió ja aprovada: la seva hora va quedar fixada en aprovar-se.

**Tots dos terminis poden valer 0.** Aleshores la versió regeix des del bloc següent al que l’aprova: no hi ha temps per anul·lar-la, i un node que no tingui ja el programa nou s’atura a l’instant. És un risc que només té sentit assumir mentre la xarxa és petita i els seus nodes s’actualitzen alhora.

**Fins a la versió 5** era diferent. La proposta fixava a més un bloc, amb 20 de marge com a mínim, i el termini era fix: un dia, o una hora si era urgent. La versió entrava en vigor en complir-se les dues condicions; com que la xarxa no produeix blocs mentre està en repòs, aquell bloc podia no arribar fins que algú enviés operacions. El pas de la versió 5 a la 6 encara es fa així.

## Actualització automàtica del programa

El programa del node es pot actualitzar sol. És còmode, i és també **el poder més gran que existeix en el projecte**, de manera que convé entendre’l sencer.

**Com funciona.**

- L’stake no vota cada versió. Autoritza **una wallet publicadora**: una proposta de govern, aprovada per més de dos terços, nomena una wallet i quantes hores esperen els nodes abans d’instal·lar el que publiqui (segons les regles actuals, de 0 a 720; si no s’indica, 0). Sense wallet autoritzada no hi ha actualitzacions automàtiques.
- **Qui la controla.** La wallet publicadora la posa l’autor. L’autoritza, i la pot treure quan vulgui, qui tingui l’stake: al principi, ell mateix. Quina és en cada moment i amb quin termini es veu a la web, a **Xarxa → Govern**, a l’apartat **Programari dels nodes**.
- Una versió és un zip desat al llibre més una operació que l’assenyala. Les regles només accepten aquesta operació de la wallet autoritzada, i només amb un número de versió més gran que l’anterior.
- **Cada node decideix pel seu compte.** Un node amb l’opció activada instal·la una versió quan, segons el llibre que ell mateix ha validat, qui la va publicar continua sent la wallet autoritzada, la versió és més nova que la seva i ha passat el termini. L’operador ho pot desactivar quan vulgui (`webchain autoupdate off`). Els nodes nous neixen amb l’opció **activada**.
- La wallet publicadora només publica el programa. No proposa ni aplica res: les regles de la xarxa i les versions de protocol continuen exigint una votació.
- Si una versió instal·lada no arriba a arrencar (mor tres vegades seguides en el seu primer minut), el node torna a l’anterior.

**Els riscos.**

- **Qui controla la wallet publicadora executa codi a tots els nodes que s’actualitzen sols**, amb els permisos de l’usuari que executa el node, i per tant pot llegir la clau d’aquest node. És un poder diferent del que dona l’stake: dos terços de l’stake poden canviar les regles de la xarxa, però no executar un programa a la màquina de qui manté un node. La wallet publicadora sí.
- **Aquest poder depèn d’una sola clau.** Si la publicació s’automatitza (que cada canvi del programa es publiqui sol), aquesta clau ha d’estar desada al servei extern que ho fa, i és tan segura com aquest servei.
- **Amb termini zero, el que es publica s’instal·la de seguida**, sense revisió intermèdia. Un error, o un canvi maliciós que arribi a publicar-se, s’instal·la igual que qualsevol altra versió. Treure l’autorització no desinstal·la el que ja està instal·lat; amb un termini més gran que zero, treure-la a temps sí que anul·la una versió.
- **Tots els nodes executen la mateixa versió alhora.** La marxa enrere cobreix «no arrenca»; no cobreix «arrenca i es comporta malament».
- Les dependències del programa no viatgen al zip: el seu contingut està fixat, però instal·lar-les necessita un servei extern de paquets.
- **És la peça més recent i la menys rodada.** Dues rondes d’atac (què són s’explica a [Seguretat del projecte](14-seguridad-del-proyecto.md)) la van revisar sense trobar-hi res greu; una d’elles, en bona part llegint el codi, cosa que no és una confirmació. Tot i així, el document que recull aquesta decisió demana una ronda pròpia abans de fer-la servir en una xarxa amb més operadors que l’autor, part del que s’hi ha afegit després no ha tingut ronda, i la publicació automàtica des del repositori no s’ha executat mai.

El que el programa no pot imposar i cada operador decideix: executar el node amb un usuari del sistema dedicat, demanar un termini més gran que zero tan bon punt hi hagi més operadors que l’autor, i desactivar l’actualització automàtica si prefereix revisar cada versió.

## Límits coneguts

Resum del que el mateix projecte té anotat com a no resolt. Segons aquesta llista, cap dels problemes de disseny coneguts no permet a algú sense majoria d’stake crear, robar ni congelar tokens.

**De disseny, ajornats a la pròxima versió gran:**

- **Places de node per ordre d’arribada.** La xarxa admet stake en un nombre limitat de nodes (ara mateix, {{param:maxValidators}}) i compta qualsevol adreça amb stake, validi o no. Algú podria ocupar les places amb molt poc perquè no hi entrin validadors nous, fins que una votació apugi el màxim.
- **Màxim de 100 wallets amb stake per node.** Amb poc es poden omplir les places d’un node aliè.
- **El còmput compta instruccions, no temps.** Hi ha operacions que triguen més del que el seu còmput suggereix. Cada node es defensa amb límits de temps real en proposar i en votar, però no és una mesura exacta.
- **Arrencar un node torna a executar tot el llibre**, i l’historial es desa en memòria: amb un llibre llarg, triga i ocupa.
- **Una apagada simultània de tots els validadors** just en confirmar un bloc pot deixar el llibre bifurcat. El node afectat es repara sol en reiniciar, però la bifurcació pot passar. Per això convé que els validadors siguin en màquines i proveïdors diferents.
- **Unes regles noves mal fetes**, aprovades per error, podrien deixar fallant totes les operacions de la xarxa, inclosa la votació que les arreglaria. Avui no hi ha prevista cap sortida dins de la mateixa xarxa per a aquest cas.
- **Una aplicació pot canviar el seu codi** entre que algú prepara una operació i aquesta s’executa.

**De confiança:**

- **El teu navegador es refia del node pel qual entres.** Un node deshonest et pot servir una web manipulada (vegeu [Seguretat pràctica](04-seguridad-practica.md)).
- **No facis servir la mateixa clau en una altra xarxa.** Una xarxa creada amb el mateix identificador que aquesta accepta les mateixes signatures.
- **Només es penalitza la doble signatura.** Un validador que no participa no perd res, tret del que deixa de guanyar.

**No provat:**

- Màquines de tipus diferent executant el mateix llibre: gairebé tot s’ha provat en una sola màquina.
- Talls de xarxa que parteixin els validadors en dues meitats; un disc realment ple; emissió real de certificats HTTPS.
- Ús real amb moltes persones.

La llista completa, amb l’arranjament de fons previst per a cada punt, és al fitxer `PENDIENTES.md` del repositori.

**Següent:** [Repartiment i govern](12-reparto-y-gobierno.md)

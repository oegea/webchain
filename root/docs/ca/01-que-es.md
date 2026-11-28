# Què és webchain

**Per a qui és:** per a qualsevol que hi arribi de nou. No cal saber programar ni haver fet servir mai una criptomoneda.

**Què convé haver llegit abans:** res. Aquesta és la primera pàgina.

Si només vols fer servir la xarxa, en tens prou de llegir fins a «Wallet i adreça» i saltar a [Primers passos](05-primeros-pasos.md). La resta explica com se sosté i qui decideix.

## El problema de partida

Quan obres una pàgina web, el teu navegador la demana a un ordinador concret, que és en algun lloc i pertany a algú: gairebé sempre a una empresa. Aquesta empresa desa la pàgina, desa el que hi escrius i decideix què passa amb tot plegat. Pot canviar les condicions, apujar el preu, treure la pàgina o tancar. No cal que actuï de mala fe: n’hi ha prou que deixi d’interessar-li.

Per a la majoria de coses això funciona bé. L’inconvenient apareix quan t’importa **qui decideix**. Si publiques alguna cosa a l’ordinador d’un altre, qui decideix és l’altre.

## La idea

webchain prova una resposta diferent: que la pàgina no visqui a l’ordinador d’una sola empresa, sinó als ordinadors de diverses persones alhora, i que aquestes persones s’hagin de posar d’acord per canviar res.

Pensa en una comunitat de veïns que porta un llibre d’actes. Si el llibre el guarda només el president, cal refiar-se d’ell. Si cada veí en guarda una còpia idèntica i una anotació nova només val quan la signa una majoria àmplia, ja no cal refiar-se de ningú en particular: per falsejar el llibre caldria convèncer gairebé tothom.

Com en una comunitat de propietaris, a més, la signatura de cada veí no pesa igual: pesa segons el seu coeficient. Aquí també hi ha un coeficient, i més avall s’explica d’on surt.

Això és, en essència, el que fa aquesta xarxa. Està pensada per a qui vol publicar alguna cosa petita —uns apunts, una enquesta, el tauler d’una associació— sense dependre d’una plataforma.

## On anar i com està organitzada aquesta documentació

**La xarxa es fa servir des d’un navegador normal, en una adreça web: {{site:url}}.** Aquesta és l’adreça web de l’ordinador de la xarxa des del qual estàs llegint això. N’hi ha d’altres, cadascun amb la seva pròpia adreça web, i tots ensenyen la mateixa web i les mateixes dades (tret del que cadascun hagi decidit no mostrar al seu).

Aquesta documentació té tres parts:

- **Per a qui hi arriba de nou**: què és, el token, com s’aconsegueixen tokens, com tenir cura de la teva wallet i els primers passos.
- **Per a qui vol entendre o sostenir el projecte**: valors, funcionament, repartiment del govern, ser validador, seguretat, [el token i la llei](15-el-token-y-la-ley.md) i [dades personals](16-datos-personales.md).
- **Per a desenvolupadors**.

Si només n’has de llegir una més, que sigui [El token](02-el-token.md).

## Per què cal un token

Imagina una xarxa oberta on publicar no costés res. S’ompliria de seguida: robots publicant brossa sense parar, i els ordinadors que la sostenen, saturats. Alguna cosa ha de limitar quant pot escriure cadascú.

Un sistema amb un amo ho resoldria amb permisos: «a tu et deixo publicar tant». El programa d’aquesta xarxa no té un amo que doni permisos. El límit és una cosa que cada persona pot **tenir, gastar i passar a una altra sense demanar permís a ningú**. Això és el token: una unitat que mesura quant pots fer servir la xarxa. Funciona com un abonament de viatges: cada cosa que escrius en gasta una mica.

En començar, gairebé tots els tokens els té una persona, l’autor, i per això avui cal demanar-los-hi a ell. A mesura que els cedeixi, hi haurà més persones que en puguin donar.

El token d’aquesta xarxa **no és diners**. L’autor no el ven: per aconseguir-lo d’ell no hi poses euros. El que «val» és el que permet fer: fer servir la xarxa i pesar en les seves decisions.

## Els conceptes, d’un en un

Cada paraula es recolza en les anteriors. Al final de la pàgina hi ha un glossari amb totes.

### Xarxa

Un conjunt d’ordinadors connectats entre si que executen el mateix programa i es parlen per internet. Aquí «la xarxa» és aquest conjunt, no una empresa ni un lloc.

### Node

Cadascun d’aquests ordinadors. Un node el manté una persona (o una organització) que ha decidit instal·lar el programa de la xarxa i deixar-lo encès. Tots els nodes desen el mateix i ensenyen el mateix, tret del que qui manté un node hagi decidit no mostrar al seu (vegeu [Per què existeix i què defensa](10-valores.md)).

*Exemple:* si el node de l’Ana s’apaga, entres per l’adreça web del node d’en Luis i hi trobes la mateixa xarxa, amb les mateixes dades i els mateixos saldos. (La teva wallet, que s’explica de seguida, es desa al teu navegador per a cada adreça web: al node d’en Luis l’hauràs de portar. Ho explica [Seguretat pràctica](04-seguridad-practica.md).)

### Llibre i bloc

El **llibre** és la llista ordenada de tot el que ha passat a la xarxa: qui ha enviat què a qui, qui ha publicat què, qui ha votat què. Cada node en desa una còpia completa. Es va escrivint per fulls, que s’anomenen **blocs**: un bloc és un grup d’anotacions que es donen per bones alhora, i cadascun té el seu número. Com que cada bloc es recolza en l’anterior, d’aquesta estructura se’n diu «cadena de blocs». A la web el veuràs com a **Llibre**.

El que s’anota al llibre és públic: qualsevol ho pot llegir.

### Aplicació

Una pàgina web que a més desa dades a la xarxa: un llibre de visites, una enquesta, un tauler, un blog. Les publica qui vol, i les serveix qualsevol node. A la web són a **Apps**.

### Token

La unitat que mesura l’ús de la xarxa, com s’ha explicat més amunt. Al llibre és un número anotat al costat de cada persona: «en té tants». En aquesta xarxa avui es diu **{{token:name}}** i s’abreuja **{{token:symbol}}**. Serveix per a dues coses: cobrir la **comissió** de cada operació i, posat en **stake**, donar pes a l’hora de decidir. Totes dues s’expliquen a continuació.

### Operació

Cada cosa que algú demana que s’anoti al llibre. Enviar tokens a una altra persona és una operació; escriure un missatge en una aplicació n’és una altra; votar una proposta, una altra. Llegir no és una operació: llegir no canvia res, no s’anota i no consumeix res.

### Comissió

Els tokens que consumeix cada operació. No és un pagament en diners: és la despesa de l’abonament. La fixen uns ajustos de la xarxa, i és el límit de què parlàvem: qui vulgui omplir el llibre de brossa ha de gastar tokens per fer-ho, i se li acaben. De cada comissió se’n destrueix la part que fixa un altre ajust (ara mateix, el {{param:burnPct}} %) i la resta va al node que ha escrit el bloc. El perquè és a [Com s’obtenen](03-como-se-obtienen.md).

### Wallet i adreça

Per demanar una operació has de demostrar que ets tu. Aquí no hi ha un usuari i una contrasenya desats a l’ordinador d’una empresa: hi ha una **wallet**, que en el fons és un secret que només tens tu (la seva **clau**). D’aquesta clau en surt, mitjançant un càlcul, la teva **adreça**: un text llarg que comença per `w` i que pots donar a qualsevol, com donaries el teu número de telèfon perquè et truquin.

*Exemple:* l’adreça és una bústia de vidre; la clau és la seva clau de pany. Qualsevol hi pot tirar alguna cosa i qualsevol pot veure què hi ha a dins; només qui té la clau en pot treure res.

En aquesta documentació, «adreça» tota sola és sempre la d’una wallet. La d’un node es diu «adreça web».

### Signar

Fer servir la teva clau per marcar una operació de manera que qualsevol pugui comprovar que l’has demanada tu, sense que ningú arribi a veure la clau. És l’equivalent de la teva signatura en un paper, amb una diferència: no es pot imitar sense la clau. Cada operació del llibre va signada. Els nodes també tenen la seva clau, i amb ella signen els blocs que donen per bons.

### Stake

«Stake» vol dir, més o menys, «allò que un posa en joc». **Aportar stake** és apartar tokens teus i apuntar-los com a suport d’un node, com si diguessis: «dono suport a aquest node». Continuen al teu nom: qui manté el node no els pot tocar ni decideix amb ells. Però mentre són allà no els pots gastar, recuperar-los pot demanar un termini (el fixa un ajust), i en pots perdre una part si aquest node fa trampa (s’explica una mica més avall).

Per a què? En aquesta xarxa cal decidir coses: quines anotacions valen i amb quines regles es funciona. Per a això cal saber quant pesa cada participant, i la xarxa no pot comptar persones (una persona pot crear mil adreces en un minut). Compta stake. **L’stake és el coeficient** de la comunitat de veïns.

Mentre el node al qual dones suport fa la seva feina, la xarxa crea tokens nous per a tu, en el percentatge anual que fixa un ajust (pot ser zero). D’això se’n diu **rendiment**. No te’l paga ningú: són tokens que abans no existien. És la manera com qui sosté la xarxa (mantenint un node que signa, o donant suport a qui ho fa) rep tokens amb què continuar fent-la servir i dels quals poder donar a altres. Qui no aporta stake no en rep. No és l’«interès» d’una inversió; la diferència s’explica a poc a poc a [Com s’obtenen](03-como-se-obtienen.md).

### Validar

Els blocs els escriu, per torns, un dels nodes (es diu que el **proposa**). Els altres el comproven: que cada operació està ben signada, que qui la demana té saldo, que es compleixen les regles. Si està bé, el signen. D’això se’n diu **validar**.

No tots els nodes validen: validen els que reuneixen prou stake com a suport, aportat per qui manté el node o per altres persones. D’aquests nodes se’n diu **validadors**. Un bloc es dona per definitiu quan el signen validadors que sumen **més de dos terços** de l’stake dels validadors.

Per què dos terços i no la meitat? Imagina nou veïns amb el mateix coeficient: un bloc val amb set signatures. Perquè valguessin dues versions diferents del bloc 57 caldrien set signatures a cadascuna, catorze en total, i només hi ha nou veïns: almenys cinc haurien d’haver signat totes dues. Aquestes signatures dobles queden a la vista de tothom. Si n’hi hagués prou amb la meitat més un (cinc de nou), només que un sol veí signés totes dues ja hi hauria dos blocs 57 vàlids.

Signar dues versions diferents del mateix bloc en el mateix intent és **la trampa** que la xarxa penalitza. Les dues signatures en són la prova. Al node que ho fa se li destrueix una part del seu stake, també del que li van aportar altres persones. Quant, ho fixa un ajust. («Intent» és cada vegada que a un validador li toca proposar aquest bloc; si falla, li toca a un altre.)

D’aquesta manera de decidir qui valida se’n diu «prova de participació» (en anglès, *proof of stake*).

**I què es perd, si el token no té preu?** El que el token dona aquí: marge per fer servir la xarxa i pes en les seves decisions. No s’hi arrisquen diners. Convé dir què vol dir això. En una xarxa el token de la qual es compra i es ven, perdre stake és perdre diners, i aquesta por és el que frena qui valida. Aquí aquest fre és feble. La penalització serveix per a una altra cosa: perquè la trampa quedi provada al llibre i li costi a qui la fa justament allò amb què la podria repetir, el seu pes. En començar valida un sol node, el de l’autor, i la xarxa se sosté en el fet que qui la fa servir es refia d’ell. Si s’hi afegeixen altres validadors, seran al principi poques persones que es coneixen. L’stake serveix avui per saber quant pesa cadascú.

**Si coneixes altres xarxes d’aquesta mena:** això és una cadena de blocs amb prova de participació. No hi ha mineria: els blocs els escriuen per torns els nodes que tenen stake. «Aportar stake» és el que en altres xarxes s’anomena *staking* o delegar, i el «rendiment», el que allà en diuen recompensa. La diferència no és en el mecanisme, sinó en el que el token és.

### Votar

Com funciona la xarxa (quant consumeix una operació, amb quines regles s’anota un bloc) i quin contingut es deixa de mostrar no ho fixa una empresa. Es decideix per **votació**: algú presenta una proposta i cadascú la vota amb el pes del seu stake. Els tokens que tens solts, sense aportar, no voten. Votar una proposta és una operació més: consumeix la seva comissió i no crea tokens.

## El que llegeixes aquí és «com és avui»

Aquesta xarxa pot canviar. Convé saber què pot canviar, qui ho canvia i com, perquè no tot canvia igual. Hi ha tres capes:

- **Els ajustos.** Números: quant és una comissió, quants dies dura un termini, quina part de cada comissió es destrueix. Els canvia una votació, amb més de dos terços de tot l’stake, qualsevol dia. Per això en aquestes pàgines aquests números no estan escrits a mà: la web hi posa el valor vigent quan llegeixes, i el text diu «ara mateix» o «avui». Alguns poden valer zero: si les comissions fossin zero, per exemple, deixaria de valer el que s’ha dit sobre el límit a l’ús.
- **Les regles.** Com funciona l’stake, quines majories calen, com és la mateixa web. Estan desades a la xarxa, com una aplicació més, i se substitueixen senceres per votació, amb més de dos terços. Quan aquesta documentació diu «les regles actuals», parla d’aquesta capa.
- **El programa del node.** El que cada persona instal·la al seu ordinador: comprova les signatures, executa els blocs i rebutja el que no quadra. Aquest no es vota versió a versió. L’instal·la qui manté cada node. Només es vota una cosa: quan una versió nova canvia com es calcula un bloc, a partir de quin bloc comencen tots a aplicar-la.

I una peça més, que convé conèixer des del principi: **la wallet publicadora**. Perquè els nodes no s’hagin d’actualitzar a mà, poden instal·lar sols el programa que publiqui una wallet concreta, si una votació l’ha autoritzada. Qui controla aquesta wallet decideix quin programa executen els nodes que s’actualitzen sols, sense una votació per cada versió. És un poder gran, diferent del que dona l’stake. Existeix perquè en una xarxa petita és la manera pràctica de mantenir els nodes al dia. En aquesta xarxa la posa l’autor; la pot treure una votació de qui tingui l’stake, i cada persona que manté un node pot desactivar al seu l’actualització automàtica. Ho explica [Com funciona](11-como-funciona.md).

Hi ha una quarta classe de frase en aquesta documentació, que no és de cap capa: **el que l’autor diu de si mateix**. Es presenta com el que és.

**Què no es pot canviar votant:** el passat. El programa de cada node torna a comprovar el llibre sencer i rebutja qualsevol còpia en què falti o estigui canviada una transferència, un vot o una decisió ja anotats.

**Què sí que es pot canviar votant:** tota la resta, d’aquí endavant. Qui reuneix més de dos terços de l’stake pot aprovar unes regles noves, i unes regles noves poden canviar qualsevol cosa: també crear tokens o buidar un saldo. No hi ha cap impossibilitat tècnica que ho impedeixi. El que protegeix els altres són dues coses: que calgui aquesta majoria, i que tot canvi quedi escrit al llibre, a la vista de qualsevol. La protecció que falta és que l’stake estigui repartit. En començar no ho està.

## Qui decideix

**Mentre l’autor tingui més de dos terços de l’stake, decideix ell.** Una proposta seva s’aprova i s’aplica en el mateix instant en què la presenta. Comença així perquè cal un primer validador i algú que prengui les primeres decisions, perquè així crea la xarxa el programa si no se li indica una altra cosa, i perquè així ho va triar l’autor. És un fet de com comença.

Com està en cada moment no cal creure-s’ho: a la web, la secció **Xarxa** ensenya cada node, qui li ha aportat stake i quant.

No hi ha un pla tancat sobre com continuarà. El que es pot dir és com comença: amb poc ús, gairebé d’ús personal, oberta a coneguts. Pot quedar-se així, o créixer si altres persones s’hi volen afegir com a validadors. [El token](02-el-token.md) explica què hauria de passar perquè l’autor deixés de decidir sol, i en fa el càlcul.

## Què s’ha fet diferent d’altres xarxes d’aquesta mena

- **S’hi entra amb un navegador normal.** No cal instal·lar res.
- **La wallet es crea a la mateixa web**, en un minut.
- **Llegir és lliure.** Pots obrir qualsevol aplicació sense wallet i sense tokens. Només et calen per al que s’hagi d’anotar: enviar, escriure en una aplicació, publicar, votar una proposta.
- **No hi ha res a comprar.** Els primers tokens es demanen: ho explica [Com s’obtenen](03-como-se-obtienen.md).
- **La xarxa allotja la web sencera**, no només els saldos: les pàgines de les aplicacions també són al llibre.
- **Es pot deixar de mostrar un contingut**, per decisió dels qui sostenen la xarxa. El perquè és a [Per què existeix i què defensa](10-valores.md).

## Què no és

**No és una inversió ni un negoci.** Per a l’autor és un projecte personal, no professional. Els tokens que té els dona sense demanar res a canvi; ell no els ven. El que no controla és el que faci cadascú amb els seus: el token és de qui el té. Que «no tingui preu» descriu el present i no és una promesa, perquè no depèn d’ell. [El token](02-el-token.md) ho explica sencer.

**No és una empresa ni un servei amb garanties.** És un experiment tècnic el programa del qual pot llegir i copiar qualsevol, ideat i desenvolupat per una persona, Oriol Egea. Pot fallar, canviar o començar de zero, i el que s’hi ha desat, també els tokens, es pot perdre.

**No és anònima.** La teva adreça no porta el teu nom, però tot el que fas amb ella és públic i hi queda unit. Qui arribi a saber que aquesta adreça és teva en veurà tota l’activitat. I el node pel qual entres, com qualsevol lloc web, veu des de quina connexió arribes.

**No és privada.** El que una aplicació desa a la xarxa ho pot llegir qualsevol.

**No és una xarxa on «res no es pot treure».** Els qui la sostenen poden deixar de mostrar un contingut, i en casos greus esborrar-lo.

La web té a més una pàgina **Legal** (al peu de totes les pàgines) amb la posició de l’autor sobre responsabilitat i dades personals.

## Estat actual

És un programa experimental i una xarxa petita. S’ha posat a prova amb rondes d’atac (vegeu [Seguretat del projecte](14-seguridad-del-proyecto.md)), però no l’ha revisat cap empresa o persona externa i gairebé tot s’ha provat en una sola màquina. No li confiïs res que no et puguis permetre perdre.

## Glossari

En l’ordre en què s’han presentat. Quan una paraula té dos usos, es diuen tots dos.

| Paraula | Què és |
| --- | --- |
| **Xarxa** | El conjunt d’ordinadors que executen el mateix programa. |
| **Node** | Cadascun d’aquests ordinadors. |
| **Adreça web** | El que escrius al navegador per entrar per un node. |
| **Llibre** | La llista de tot el que ha passat, que desen tots els nodes. |
| **Bloc** | Un full numerat del llibre. |
| **Aplicació** | Una pàgina web que desa dades a la xarxa. |
| **Token** | La unitat que mesura l’ús de la xarxa. No és diners. |
| **Operació** | Cada cosa que es demana anotar al llibre. |
| **Comissió** | Els tokens que consumeix una operació. |
| **Wallet** | La teva clau i el que et permet fer. La web de vegades en diu «compte»: és el mateix. |
| **Clau** | El secret d’una wallet. No és una contrasenya que tries tu; [Seguretat pràctica](04-seguridad-practica.md) separa les dues coses. |
| **Adreça** | El text públic, que comença per `w`, que identifica una wallet. |
| **Signar** | Marcar alguna cosa amb una clau. Tu signes les teves operacions; els validadors signen els blocs que donen per bons. |
| **Stake** | Tokens teus apartats com a suport d’un node. Donen pes a l’hora de decidir. |
| **Aportar stake** | Posar tokens en stake. El contrari és **recuperar** el teu stake. |
| **Rendiment** | Els tokens nous que la xarxa crea per a qui té stake en un node que valida. Passen al teu saldo quan els **cobres**. |
| **Proposar** | Dos usos: un validador proposa (escriu) un bloc; una persona proposa un canvi perquè es voti. |
| **Validar** | Comprovar un bloc i signar-lo. |
| **Validador** | Un node amb prou stake per validar. |
| **Penalització** | La destrucció de part de l’stake d’un node que signa doble. |
| **Votar** | Decidir sobre una proposta, amb el pes de l’stake. |
| **Ajustos** | Els números de la xarxa. Es canvien per votació qualsevol dia. |
| **Regles** | El funcionament de la xarxa i la seva web. Se substitueixen per votació. |
| **Programa del node** | El que instal·la qui manté un node. |
| **Wallet publicadora** | La wallet autoritzada, per votació, a publicar el programa que instal·len sols els nodes. |
| **Retirar un contingut** | Que els nodes deixin de mostrar-lo. En aquesta documentació «retirar» es fa servir només per a això, encara que a la web el botó per recuperar stake es diu **Retira**. |
| **Pressupost** | L’orientació de partida de l’autor sobre com repartir els tokens. No és una regla ni un pla amb dates. |

**Següent:** [El token](02-el-token.md)

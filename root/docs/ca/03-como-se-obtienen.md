# Com s’obtenen, es generen i es destrueixen els tokens

**Per a qui és:** per a qui vol saber d’on surten els tokens, com pot arribar a tenir-ne i on van a parar.

**Què convé haver llegit abans:** [Què és webchain](01-que-es.md) i [El token](02-el-token.md).

En aquesta pàgina hi ha xifres que són **ajustos de la xarxa**: qui té stake les pot canviar per votació. La web les posa amb el valor vigent quan llegeixes, i van acompanyades de «ara mateix» o «avui». Quan el text diu «segons les regles actuals», parla d’una cosa que només canvia si s’aproven unes regles noves.

## 1. Com s’obtenen

Si no tens cap token, hi ha dues maneres d’aconseguir els primers: **demanar-los a la xarxa** amb el botó **Demanar tokens**, o **que algú te’ls enviï** (totes dues, a l’apartat 1.1). Quan ja en tens, hi ha dues maneres de rebre’n més: **aportar-los com a stake** a un node (1.2) o **mantenir tu un node que validi** (1.3). Cap d’elles és comprar-los.

### 1.1 Demanar-los a la xarxa, o rebre’ls d’una altra persona

**Demanar-los a la xarxa.** Qui vulgui provar la xarxa prem **Demanar tokens** a la web i rep a l’instant una quantitat petita, la mateixa per a qualsevol que la demani. Ara mateix, la xarxa lliura {{tokens:handoutAmount}}, i fa com a màxim un lliurament cada {{param:handoutHours}} hores per a tota la xarxa; si la quantitat és 0, no lliura i el botó no apareix. És gratis i sense condicions: demanar no costa comissió, no es demana cap dada i no s’espera res a canvi. Surten d’un fons de lliuraments que dota qui vol. Com funciona és a [El token](02-el-token.md), apartat «Tokens per a qui prova la xarxa».

**Rebre’ls d’una altra persona.** Qualsevol et pot enviar tokens a la teva adreça. Hi ha dues formes:

- **Un enviament normal.** Arriba al teu saldo i el pots fer servir a l’instant. No has de fer res.
- **Un enviament amb restricció** («no es pot transferir» o «obligat a stake», fins a una data). Queda pendent d’acceptar: no és teu fins que l’acceptes. El veuràs a la web, a **Cessions pendents**, amb els botons **Accepta** i **Rebutja**. Ho explica [El token](02-el-token.md).

### 1.2 Aportar el teu stake a un node

Pots aportar els teus tokens com a stake al node d’una altra persona.

**Què vol dir.** És dir públicament: «dono suport a aquest node amb aquesta quantitat». Els tokens surten del teu saldo i queden apuntats com a suport d’aquest node, al teu nom. Dues coses importants:

- **Continuen sent teus.** Qui manté el node no els pot gastar, moure ni recuperar per tu. Tampoc no vota per tu: el vot d’aquest stake és teu.
- **Mentre són allà no els pots gastar.** Per tornar-los a fer servir els has de recuperar, i això demana un termini.

**Per què la xarxa crea un rendiment.** Mentre el node al qual dones suport valida i signa, la xarxa crea tokens nous per a tu. És la manera com qui sosté la xarxa (mantenint un node que signa, o donant suport a qui ho fa) rep tokens amb què continuar fent-la servir i dels quals poder donar a altres. Amb els ajustos d’avui dona amb escreix per fer-la servir (l’exemple del final ho calcula). Qui no aporta stake no en rep.

**No és un interès.** Ningú no te’l paga amb els seus guanys: són tokens que abans no existien, i es creen per a tots els qui tenen stake en nodes que signen, en el mateix percentatge. Pensa en el cas extrem: si tothom tingués tots els seus tokens en stake, tots rebrien el mateix en proporció i ningú no hauria guanyat res respecte de ningú. El que el rendiment canvia és el repartiment entre qui aporta i qui no: qui deixa els seus tokens solts té cada any una part una mica més petita del total. I com que rendeix en proporció al que té cadascú, **qui té més stake rep més**. Mentre gairebé tot l’stake sigui de l’autor, gairebé tot el rendiment va a ell, i gairebé totes les comissions al node que reuneix aquest stake, que manté ell; com està en cada moment es veu a **Xarxa**.

**Una comparació, i on deixa de valer.** S’assembla a deixar una fiança per avalar qui porta els comptes de la comunitat. Mentre ho fa bé, la teva fiança està intacta i la comunitat et reconeix alguna cosa per haver-la posat. Si fa trampa, perds la part que fixi la penalització: per això et convé triar a qui avales. Deixa de valer en dos punts:

- **No és un dipòsit en un banc.** Ningú no garanteix res, no hi ha cap fons que et cobreixi i no hi ha a qui reclamar.
- **No hi ha diners.** El token no es ven ni té preu. Tenir més tokens és tenir més vot i més marge per fer servir la xarxa.

**El mínim.** Segons les regles actuals, cada aportació és d’1 token com a mínim i un node admet stake de fins a 100 wallets diferents; si és ple, la teva operació falla (i paga la seva comissió). La xarxa admet stake en un nombre limitat de nodes (ara mateix, {{param:maxValidators}}). Si el node al qual aportes no reuneix el mínim per validar, el teu stake vota però no rendeix.

**El rendiment s’ha de cobrar.** No apareix sol al teu saldo: es va acumulant al teu nom. Passa al teu saldo quan prems **Cobrar** a la web, o automàticament cada vegada que canvies aquesta aportació. Mentre no el cobres continua sent teu, però no rendeix al seu torn. Si tens stake en diversos nodes, **Cobrar** signa una operació per cadascun.

**No aportis tot el teu saldo.** Cobrar el rendiment, recuperar el teu stake i recollir el que has recuperat són operacions, i per signar una operació cal tenir lliure el màxim que aquesta operació podria arribar a consumir, encara que després consumeixi molt menys i se te’n torni la diferència. Ara mateix aquest màxim és de {{maxfee:stake}} per a les operacions d’stake; el que de fet consumeixen és al voltant de {{fee:1000}}. Qui ho aporta tot no pot ni cobrar el seu rendiment fins que rebi alguna cosa més. Com es calcula és a [Com funciona](11-como-funciona.md).

**Recuperar el teu stake té un termini.** (A la web el botó es diu **Retira**.) Passen dues coses diferents:

1. A l’instant, aquesta quantitat **deixa de comptar**: no vota, no rendeix i no ajuda a validar.
2. Hi ha un termini d’espera, que avui és de {{param:unstakeDays}} dies. Si és més gran que zero, els tokens no tornen sols quan s’acaba: els has de recollir amb el botó **Recull el que hi ha disponible**.

El termini existeix perquè qui faci trampa no pugui treure el seu stake abans que se’l penalitzi. El que compta és el vigent en el moment en què demanes recuperar: una votació posterior no allarga una espera ja començada.

Pots recuperar o moure el teu stake encara que aquest node estigui apagat: l’operació l’atenen els altres. Hi ha dues excepcions. Si aquest node pesa tant que sense ell la xarxa s’atura, la teva operació espera que torni. I no pots treure l’stake de l’últim validador que quedi: la xarxa no es deixa sense cap.

**Moure l’stake a un altre node.** Pots portar el teu stake d’un node a un altre sense treure’l: continua votant i, si el node nou valida, rendint. El que mous queda «en trànsit» durant el mateix termini: en aquest temps no el pots recuperar ni tornar a moure, i continua responent d’una possible trampa del node que has deixat.

#### Quin risc corres

**Si el node fa trampa.** L’única trampa que la xarxa penalitza és la **doble signatura**: que un validador signi, en el mateix intent, dues versions diferents del mateix bloc. És com signar dos fulls 57 diferents: si tots dos circulen, ningú no sap quin val. Les dues signatures en són la prova, i qualsevol la pot presentar. Quan es presenta:

- es destrueix una part de l’stake d’aquest node (ara mateix, el {{param:slashPct}} %), **de cada aportació, també de la teva**;
- la pateix també l’stake que estigui en espera o en trànsit des d’aquest node en el moment en què es presenta la prova;
- segons les regles actuals, qui presenta la prova rep una desena part del que s’ha penalitzat, amb un topall d’1 token; la resta es destrueix.

Aquest percentatge és un ajust: una votació el pot canviar mentre el teu stake és a dins, i s’aplica el vigent quan es presenta la prova.

Una doble signatura pot venir de mala fe o d’un error de qui manté el node (per exemple, arrencar dues vegades el mateix node). A tu et costa el mateix. Per això aportar stake a un node és refiar-se de qui el manté.

**Si el node no signa** (està apagat, va lent o ha perdut la connexió). La xarxa no penalitza, no aparta el node i no toca el teu stake. El que passa és més simple: el rendiment només es crea per als nodes que signen, de manera que mentre el node al qual dones suport no signa, el teu stake en ell no rendeix. La web t’avisa quan es compleixen dues condicions alhora (ara mateix, {{param:idleBlocks}} blocs seguits sense signar i {{param:idleHours}} hores així). Què fer ho decideixes tu: esperar, o moure el teu stake a un altre node.

La xarxa penalitza la doble signatura perquè és l’única cosa que es pot demostrar amb una prova que qualsevol comprova. Per a tota la resta (un node lent, apagat o descurat) no penalitza: avisa, i tu decideixes.

**Per a què serveix la penalització, si no hi ha diners.** Perquè la trampa quedi provada al llibre i li costi a qui la fa, i a qui li va donar suport, justament allò amb què es decideix: el seu pes. No és un fre tan fort com en una xarxa el token de la qual es compra i es ven. En començar valida un sol node, el de l’autor, i la xarxa se sosté en el fet que qui la fa servir es refia d’ell.

### 1.3 Mantenir un node que valida

Un node és un ordinador amb el programa de la xarxa, encès i connectat. Qualsevol en pot muntar un, i des del primer moment ensenya la web i les dades a qui hi entri.

Perquè a més **validi**, el node ha de reunir un mínim d’stake al seu nom: ara mateix, {{tokens:minStake}}. El pot aportar qui el manté, altres persones, o una barreja. Comença a validar a partir del bloc següent a aquell en què arriba al mínim, i deixa de fer-ho si en baixa (la xarxa no permet quedar-se sense cap validador).

**Què rep qui manté el node.** Els blocs els escriu, per torns, un dels validadors (el «proposa»), i a cadascun li toca en proporció al seu stake. Qui proposa un bloc rep, a la wallet del node, el que no es destrueix de les comissions d’aquest bloc. Qui manté un node **no** cobra, per mantenir-lo, el rendiment de l’stake que altres li han aportat: aquest rendiment és de qui va aportar. Si va aportar stake propi, cobra el rendiment d’aquesta part, com qualsevol.

Amb els ajustos d’avui són quantitats petites. Ningú no manté un node pel que rep: es fa per sostenir la xarxa i per pesar-hi. No es busquen validadors: els nodes que validen són de l’autor i de persones que ell coneix. El detall és a [Ser validador](13-ser-validador.md).

## 2. Com es generen

**Els tokens nous només es creen com a rendiment de l’stake.** No hi ha cap altra font amb les regles i el programa actuals. Votar no crea tokens. Proposar blocs no crea tokens (reparteix comissions que ja existien). Publicar aplicacions tampoc.

Com funciona:

- Cada bloc porta a dins les signatures dels validadors que van donar per bo el bloc anterior.
- Per cada node que va signar, el programa crea tokens nous: un percentatge anual de l’stake d’aquest node, **en proporció al temps transcorregut** des del bloc anterior. El percentatge és un ajust: ara mateix, el {{pct:rewardBps}} % l’any. Si una votació el posés a zero, no es crearia cap token.
- El que s’ha creat es reparteix entre **els qui van aportar** stake a aquest node, segons el que va aportar cadascú.
- Depèn del temps, no del nombre de blocs: fabricar molts blocs no dona més.
- Quan no hi ha operacions no es produeixen blocs. Si passa molt de temps entre dos blocs, només en compta una part: hi ha un màxim, que ara mateix és de {{param:rewardMaxDays}} dies.

Un cas a part, que no crea tokens: qui demana que es retiri un contingut de la xarxa (ho explica [Per què existeix i què defensa](10-valores.md); no té a veure amb recuperar stake) deixa un dipòsit, i aquest dipòsit es reparteix entre els primers que voten la seva petició (també qui la va fer, si té stake). Són tokens que ja existien i canvien de mans. El mateix passa amb **Demanar tokens**: no crea res, lliura tokens que algú va posar abans al fons de lliuraments.

## 3. Quan es destrueixen

Destruir un token (també es diu «cremar-lo») és que deixa d’existir: el total de la xarxa baixa.

**En cada comissió.** De la comissió de cada operació se’n destrueix la part que fixa un ajust (ara mateix, el {{param:burnPct}} %; una votació la pot deixar en res o en tot) i la resta va al node que va proposar el bloc. El mateix passa amb el que es paga per publicar una aplicació, llogar un nom o un domini, o crear un magatzem de dades addicional.

**En les penalitzacions.** El que perd un node per una doble signatura es destrueix, tret de la petita part que rep qui va presentar la prova.

**En restes menors.** El dipòsit d’una petició de retirada de contingut que ningú no vota es destrueix, igual que les fraccions que sobren en repartir.

**Per què el total no creix sense fre.** El rendiment crea tokens; les comissions destrueixen tokens. Com més es fa servir la xarxa, més se’n destrueix. Que el total pugi o baixi depèn de quina de les dues coses pesa més en cada moment, i això depèn al seu torn de dos ajustos que es voten: el percentatge de rendiment i la part de les comissions que es destrueix. La web en porta el compte a la vista, a **Llibre**: el que s’ha creat menys el que s’ha destruït és el que existeix.

## Un exemple amb números

Aquest exemple fa servir **xifres inventades**, triades perquè el compte sigui fàcil. No són les de la xarxa: les que regeixen avui són les que apareixen més amunt amb «ara mateix».

*Suposa* que el rendiment fos del 4 % l’any, que de cada comissió se’n destruís el 40 % i que la penalització per doble signatura fos del 10 %.

**El rendiment.** Aportes 1.000 tokens a un node que valida i signa tots els blocs durant un any sencer.

```
1.000 tokens × 4 % = 40 tokens l’any
40 tokens ÷ 365 dies ≈ 0,11 tokens al dia
```

Al cap de l’any tindries acumulats uns 40 tokens, que passen al teu saldo quan els cobres. Si el node estigués un mes sencer sense signar, aquell mes no rendiria: uns 36,7 en comptes de 40.

**La comissió.** Envies tokens a algú i, *suposa*, l’operació consumeix 0,001 tokens.

```
0,001 tokens × 40 % = 0,0004 es destrueixen
0,001 − 0,0004      = 0,0006 van al validador que va proposar el bloc
```

Per fer-se una idea de l’escala: amb aquesta comissió, els 40 tokens de l’any donen per a unes 40.000 operacions. Amb aquestes xifres dona amb escreix per fer servir la xarxa i per donar a altres.

**La penalització.** El node on tens els teus 1.000 tokens signa dues versions del mateix bloc en el mateix intent, i algú presenta la prova.

```
1.000 tokens × 10 % = 100 tokens que perds
```

Te’n queden 900 en stake. El que ja havies acumulat de rendiment continua sent teu.

**Següent:** [Seguretat pràctica](04-seguridad-practica.md)

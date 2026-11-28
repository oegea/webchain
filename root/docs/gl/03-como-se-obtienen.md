# Como se obteñen, se xeran e se destrúen os tokens

**Para quen é:** para quen quere saber de onde saen os tokens, como pode chegar a telos e a onde van parar.

**Que convén ter lido antes:** [Que é webchain](01-que-es.md) e [O token](02-el-token.md).

Nesta páxina hai cifras que son **axustes da rede**: quen ten stake pode cambialas por votación. A web ponas co valor vixente cando les, e van acompañadas de «agora mesmo» ou «hoxe». Cando o texto di «segundo as regras actuais», fala de algo que só cambia se se aproban unhas regras novas.

## 1. Como se obteñen

Se non tes ningún token, hai dúas maneiras de conseguir os primeiros: **pedilos á rede** co botón **Pedir tokens**, ou **que alguén chos envíe** (as dúas, no apartado 1.1). Cando xa tes, hai dúas maneiras de recibir máis: **achegalos como stake** a un nodo (1.2) ou **manter ti un nodo que valide** (1.3). Ningunha é mercalos.

### 1.1 Pedilos á rede, ou recibilos doutra persoa

**Pedilos á rede.** Quen queira probar a rede preme **Pedir tokens** na web e recibe no acto unha cantidade pequena, a mesma para calquera que a pida. Agora mesmo, a rede entrega {{tokens:handoutAmount}}, e fai como moito unha entrega cada {{param:handoutHours}} horas para toda a rede; se a cantidade é 0, non entrega e o botón non aparece. É gratis e sen condicións: pedir non custa comisión, non se pide ningún dato e non se agarda nada a cambio. Saen dun fondo de entregas que dota quen quere. Como funciona está en [O token](02-el-token.md), apartado «Tokens para quen proba a rede».

**Recibilos doutra persoa.** Calquera pode enviarche tokens ao teu enderezo. Hai dúas formas:

- **Un envío normal.** Chega ao teu saldo e podes usalo no acto. Non tes que facer nada.
- **Un envío con restrición** («non se pode transferir» ou «obrigado a stake», ata unha data). Queda pendente de aceptar: non é teu ata que o aceptas. Veralo na web, en **Cesións pendentes**, cos botóns **Aceptar** e **Rexeitar**. Explícao [O token](02-el-token.md).

### 1.2 Achegar o teu stake a un nodo

Podes achegar os teus tokens como stake ao nodo doutra persoa.

**Que significa.** É dicir publicamente: «apoio este nodo con esta cantidade». Os tokens saen do teu saldo e quedan apuntados como apoio dese nodo, ao teu nome. Dúas cousas importantes:

- **Seguen sendo teus.** Quen mantén o nodo non pode gastalos, movelos nin recuperalos por ti. Tampouco vota por ti: o voto dese stake é teu.
- **Mentres están aí non podes gastalos.** Para volver usalos tes que recuperalos, e iso leva un prazo.

**Por que a rede crea un rendemento.** Mentres o nodo que apoias valida e asina, a rede crea tokens novos para ti. É a forma en que quen sostén a rede (mantendo un nodo que asina, ou apoiando a quen o fai) recibe tokens cos que seguir usándoa e dos que poder dar a outros. Cos axustes de hoxe dá con folgura para usala (o exemplo do final calcúlao). Quen non achega stake non o recibe.

**Non é un xuro.** Ninguén cho paga coas súas ganancias: son tokens que antes non existían, e créanse para todos os que teñen stake en nodos que asinan, na mesma porcentaxe. Pensa no caso extremo: se todo o mundo tivese todos os seus tokens en stake, todos recibirían o mesmo en proporción e ninguén gañaría nada fronte a ninguén. O que o rendemento cambia é o reparto entre quen achega e quen non: quen deixa os seus tokens soltos ten cada ano unha parte un pouco menor do total. E como rende en proporción ao que cadaquén ten, **quen ten máis stake recibe máis**. Mentres case todo o stake sexa do autor, case todo o rendemento vai a el, e case todas as comisións ao nodo que reúne ese stake, que mantén el; como está en cada momento vese en **Rede**.

**Unha comparación, e onde deixa de valer.** Parécese a deixar unha fianza para avalar a quen leva as contas da comunidade. Mentres o fai ben, a túa fianza está intacta e a comunidade recoñéceche algo por tela posto. Se fai trampa, perdes a parte que fixe a penalización: por iso che convén escoller a quen avalas. Deixa de valer en dous puntos:

- **Non é un depósito nun banco.** Ninguén garante nada, non hai un fondo que te cubra e non hai a quen reclamar.
- **Non hai diñeiro.** O token non se vende nin ten prezo. Ter máis tokens é ter máis voto e máis marxe para usar a rede.

**O mínimo.** Segundo as regras actuais, cada achega é de 1 token como mínimo e un nodo admite stake de ata 100 wallets distintas; se está cheo, a túa operación falla (e paga a súa comisión). A rede admite stake nun número limitado de nodos (agora mesmo, {{param:maxValidators}}). Se o nodo ao que achegas non reúne o mínimo para validar, o teu stake vota pero non rende.

**O rendemento hai que cobralo.** Non aparece só no teu saldo: vaise acumulando ao teu nome. Pasa ao teu saldo cando premes **Cobrar** na web, ou automaticamente cada vez que cambias esa achega. Mentres non o cobras segue sendo teu, pero non rende á súa vez. Se tes stake en varios nodos, **Cobrar** asina unha operación por cada un.

**Non achegues todo o teu saldo.** Cobrar o rendemento, recuperar o teu stake e recoller o recuperado son operacións, e para asinar unha operación hai que ter libre o máximo que esa operación podería chegar a consumir, aínda que logo consuma moito menos e se che devolva a diferenza. Agora mesmo ese máximo é de {{maxfee:stake}} para as operacións de stake; o que de feito consomen rolda {{fee:1000}}. Quen achega todo non pode nin cobrar o seu rendemento ata que reciba algo máis. Como se calcula está en [Como funciona](11-como-funciona.md).

**Recuperar o teu stake ten un prazo.** (Na web o botón chámase **Retirar**.) Ocorren dúas cousas distintas:

1. No acto, esa cantidade **deixa de contar**: non vota, non rende e non axuda a validar.
2. Hai un prazo de espera, que hoxe é de {{param:unstakeDays}} días. Se é maior ca cero, os tokens non volven sós ao rematar: tes que recollelos co botón **Recoller o dispoñible**.

O prazo existe para que quen faga trampa non poida sacar o seu stake antes de que se lle penalice. O que conta é o vixente no momento en que pides recuperar: unha votación posterior non alonga unha espera xa empezada.

Podes recuperar ou mover o teu stake aínda que ese nodo estea apagado: a operación aténdena os demais. Hai dúas excepcións. Se ese nodo pesa tanto que sen el a rede se detén, a túa operación agarda a que volva. E non podes sacar o stake do último validador que quede: a rede non se deixa sen ningún.

**Mover o stake a outro nodo.** Podes levar o teu stake dun nodo a outro sen sacalo: segue votando e, se o nodo novo valida, rendendo. O que moves queda «en tránsito» durante o mesmo prazo: nese tempo non podes recuperalo nin volver movelo, e segue respondendo dunha posible trampa do nodo que deixaches.

#### Que risco corres

**Se o nodo fai trampa.** A única trampa que a rede penaliza é a **dobre sinatura**: que un validador asine, no mesmo intento, dúas versións distintas do mesmo bloque. É como asinar dúas follas 57 distintas: se as dúas circulan, ninguén sabe cal vale. As dúas sinaturas son a proba, e calquera pode presentala. Cando se presenta:

- destrúese unha parte do stake dese nodo (agora mesmo, o {{param:slashPct}} %), **de cada achega, tamén da túa**;
- sófrea tamén o stake que estea en espera ou en tránsito desde ese nodo no momento en que se presenta a proba;
- segundo as regras actuais, quen presenta a proba recibe unha décima parte do penalizado, cun tope de 1 token; o resto destrúese.

Esa porcentaxe é un axuste: unha votación pode cambiala mentres o teu stake está dentro, e aplícase a vixente cando se presenta a proba.

Unha dobre sinatura pode vir de mala fe ou dun erro de quen mantén o nodo (por exemplo, arrincar dúas veces o mesmo nodo). A ti cústache o mesmo. Por iso achegar stake a un nodo é fiarse de quen o mantén.

**Se o nodo non asina** (está apagado, vai lento ou perdeu a conexión). A rede non penaliza, non aparta o nodo e non toca o teu stake. O que pasa é máis simple: o rendemento só se crea para os nodos que asinan, así que mentres o nodo que apoias non asina, o teu stake nel non rende. A web avísate cando se cumpren dúas condicións á vez (agora mesmo, {{param:idleBlocks}} bloques seguidos sen asinar e {{param:idleHours}} horas así). Que facer decídelo ti: agardar, ou mover o teu stake a outro nodo.

A rede penaliza a dobre sinatura porque é o único que se pode demostrar cunha proba que calquera comproba. Para todo o demais (un nodo lento, apagado ou descoidado) non penaliza: avisa, e ti decides.

**Para que serve a penalización, se non hai diñeiro.** Para que a trampa quede probada no libro e lle custe a quen a fai, e a quen o apoiou, xusto aquilo co que se decide: o seu peso. Non é un freo tan forte como nunha rede cuxo token se compra e se vende. Ao empezar valida un só nodo, o do autor, e a rede sostense en que quen a usa se fía del.

### 1.3 Manter un nodo que valida

Un nodo é un ordenador co programa da rede, aceso e conectado. Calquera pode montar un, e desde o primeiro momento mostra a web e os datos a quen entre por el.

Para que ademais **valide**, o nodo ten que reunir un mínimo de stake ao seu nome: agora mesmo, {{tokens:minStake}}. Pode achegalo quen o mantén, outras persoas, ou unha mestura. Empeza a validar a partir do bloque seguinte a aquel en que alcanza o mínimo, e deixa de facelo se baixa del (a rede non permite quedar sen ningún validador).

**Que recibe quen mantén o nodo.** Os bloques escríbeos, por quendas, un dos validadores («propono»), e a cada un tócalle en proporción ao seu stake. Quen propón un bloque recibe, na wallet do nodo, o que non se destrúe das comisións dese bloque. Quen mantén un nodo **non** cobra, por mantelo, o rendemento do stake que outros lle achegaron: ese rendemento é de quen achegou. Se achegou stake propio, cobra o rendemento desa parte, como calquera.

Cos axustes de hoxe son cantidades pequenas. Ninguén mantén un nodo polo que recibe: faise por soster a rede e por pesar nela. Non se buscan validadores: os nodos que validan son do autor e de persoas que el coñece. O detalle está en [Ser validador](13-ser-validador.md).

## 2. Como se xeran

**Os tokens novos só se crean como rendemento do stake.** Non hai outra fonte coas regras e o programa actuais. Votar non crea tokens. Propoñer bloques non crea tokens (reparte comisións que xa existían). Publicar aplicacións tampouco.

Como funciona:

- Cada bloque leva dentro as sinaturas dos validadores que deron por bo o bloque anterior.
- Por cada nodo que asinou, o programa crea tokens novos: unha porcentaxe anual do stake dese nodo, **en proporción ao tempo transcorrido** desde o bloque anterior. A porcentaxe é un axuste: agora mesmo, o {{pct:rewardBps}} % ao ano. Se unha votación a puxese a cero, non se crearía ningún token.
- O creado repártese entre **os que achegaron** stake a ese nodo, segundo o que achegou cada un.
- Depende do tempo, non do número de bloques: fabricar moitos bloques non dá máis.
- Cando non hai operacións non se producen bloques. Se pasa moito tempo entre dous bloques, só conta unha parte dese tempo: hai un máximo, que agora mesmo é de {{param:rewardMaxDays}} días.

Un caso á parte, que non crea tokens: quen pide que se retire un contido da rede (explícao [Por que existe e que defende](10-valores.md); non ten que ver con recuperar stake) deixa un depósito, e ese depósito repártese entre os primeiros que votan a súa petición (tamén quen a fixo, se ten stake). Son tokens que xa existían e cambian de mans. O mesmo pasa con **Pedir tokens**: non crea nada, entrega tokens que alguén puxo antes no fondo de entregas.

## 3. Cando se destrúen

Destruír un token (tamén se di «queimalo») é que deixa de existir: o total da rede baixa.

**En cada comisión.** Da comisión de cada operación destrúese a parte que fixa un axuste (agora mesmo, o {{param:burnPct}} %; unha votación pode deixala en nada ou en todo) e o demais vai ao nodo que propuxo o bloque. O mesmo ocorre co que se paga por publicar unha aplicación, alugar un nome ou un dominio, ou crear un almacén de datos adicional.

**Nas penalizacións.** O que perde un nodo por unha dobre sinatura destrúese, salvo a pequena parte que recibe quen presentou a proba.

**En restos menores.** O depósito dunha petición de retirada de contido que ninguén vota destrúese, igual que as fraccións que sobran ao repartir.

**Por que o total non medra sen freo.** O rendemento crea tokens; as comisións destrúen tokens. Canto máis se usa a rede, máis se destrúe. Que o total suba ou baixe depende de cal das dúas cousas pesa máis en cada momento, e iso depende á súa vez de dous axustes que se votan: a porcentaxe de rendemento e a parte das comisións que se destrúe. A web leva a conta á vista, en **Libro**: o creado menos o destruído é o que existe.

## Un exemplo con números

Este exemplo usa **cifras inventadas**, escollidas para que a conta sexa doada. Non son as da rede: as que rexen hoxe son as que aparecen arriba con «agora mesmo».

*Supón* que o rendemento fose do 4 % ao ano, que de cada comisión se destruíse o 40 % e que a penalización por dobre sinatura fose do 10 %.

**O rendemento.** Achegas 1.000 tokens a un nodo que valida e asina todos os bloques durante un ano enteiro.

```
1.000 tokens × 4 % = 40 tokens ao ano
40 tokens ÷ 365 días ≈ 0,11 tokens ao día
```

Ao cabo do ano terías acumulados uns 40 tokens, que pasan ao teu saldo cando os cobras. Se o nodo estivese un mes enteiro sen asinar, ese mes non rendería: uns 36,7 en vez de 40.

**A comisión.** Envías tokens a alguén e, *supón*, a operación consome 0,001 tokens.

```
0,001 tokens × 40 % = 0,0004 destrúense
0,001 − 0,0004      = 0,0006 van ao validador que propuxo o bloque
```

Para facerse unha idea da escala: con esa comisión, os 40 tokens do ano dan para unhas 40.000 operacións. Con esas cifras dá con folgura para usar a rede e para dar a outros.

**A penalización.** O nodo onde tes os teus 1.000 tokens asina dúas versións do mesmo bloque no mesmo intento, e alguén presenta a proba.

```
1.000 tokens × 10 % = 100 tokens que perdes
```

Quédanche 900 en stake. O que xa acumularas de rendemento segue sendo teu.

**Seguinte:** [Seguridade práctica](04-seguridad-practica.md)

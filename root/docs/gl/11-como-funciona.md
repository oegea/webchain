# Como funciona a rede

**Para quen é:** para quen quere entender o mecanismo completo sen ler o código: como se decide un bloque, que custa cada cousa, como se goberna e onde están os límites.

**Que convén ter lido antes:** as páxinas da primeira parte, e [Por que existe e que defende](10-valores.md).

Nesta páxina, cando unha cifra é un **axuste** da rede (algo que unha votación pode cambiar), aparece co seu valor de hoxe. Cando algo é parte do **mecanismo** (fíxao o programa; cambialo esixe aprobar un programa novo), dise así.

## As pezas

En [Que é webchain](01-que-es.md) presentáronse tres capas que cambian de forma distinta. Aquí van co seu nome técnico:

| Capa | Que é | Como cambia |
| --- | --- | --- |
| **Axustes** | Os números da rede (comisións, prazos, prezos). | Unha votación con máis de 2/3. Aplícanse no acto. |
| **Regras e web** (o servizo **root**) | Quen ten canto, o stake, os nomes, o goberno, e a propia web. Están gardadas na rede como unha aplicación máis, sen dono. | Unha votación con máis de 2/3 substitúeas enteiras. Aplícanse no acto. |
| **Programa do nodo** (o **núcleo**) | O que está instalado en cada máquina: comproba sinaturas, arma e valida bloques, ponse de acordo cos demais, executa as regras e a lóxica das aplicacións, e cobra as comisións. | Cada nodo instala o programa novo, e unha votación aproba que rexan as súas regras novas (a «versión de protocolo»), pasado un prazo. |

Enriba están **as aplicacións** que publica a xente.

## Nodos e validadores

Calquera nodo garda unha copia completa do libro e sérvea a quen entra por el. Un nodo é ademais **validador** cando o stake achegado ao seu nome alcanza o mínimo (agora mesmo, {{tokens:minStake}}). O conxunto de validadores recalcúlase con cada bloque.

O peso dun validador é o seu stake. Todas as maiorías das que fala esta páxina son maiorías **de stake**, non de número de nodos. Para confirmar un bloque conta o stake dos validadores; para unha votación de goberno, todo o stake da rede.

## Como se decide un bloque

A rede usa un procedemento coñecido (o de Tendermint) que ten unha propiedade valiosa: un bloque confirmado é definitivo. Non hai versións alternativas do libro que compitan.

Para cada bloque:

1. **Proposta.** A un validador tócalle propoñer. A quenda é rotatoria e ponderada: á longa cada validador propón en proporción ao seu stake, e a orde é pública. O propoñente toma operacións das que agardan quenda no seu nodo, execútaas e difunde o bloque co resultado.
2. **Primeira rolda (prevoto).** Cada validador executa o bloque pola súa conta. Se obtén exactamente o mesmo resultado e o bloque cumpre as regras, asina un si; se non, asina un «ningún». (Isto non é a votación de goberno, que é outra cousa e se explica máis abaixo.)
3. **Segunda rolda (precompromiso).** Se un validador ve que máis de dous terzos do stake que valida dixeron si a ese bloque na primeira rolda, comprométese con el e asínao outra vez.
4. **Confirmación.** Cando máis de dous terzos do stake se comprometeron, o bloque é definitivo. Todos os nodos aplican o seu resultado.

Por que dúas roldas e non unha? Porque a segunda é a que impide que dous bloques distintos consigan maioría á vez: quen se comprometeu cun bloque non vota por outro nese mesmo lugar do libro, salvo que vexa unha maioría nova nun intento posterior.

**Se o propoñente non aparece**, os demais agardan un tempo e pasan ao seguinte intento, con outro propoñente. Os tempos de espera medran en cada intento.

**Se cae un nodo**, a rede segue mentres quede en liña máis de dous terzos do stake. Con menos, **detense**: non confirma nada, pero tampouco se parte en dous. Cando volve o stake suficiente, continúa. De aquí sae unha consecuencia: quen manteña validadores que sumen un terzo ou máis do stake que valida pode deter a rede, aínda que non poida falsear nada.

**Se non hai operacións**, non se producen bloques. O libro non medra en repouso.

## Tipos de operación

| Familia | Que fai | Quen pode |
| --- | --- | --- |
| Transferir | Envía tokens a outro enderezo | Calquera wallet con saldo |
| Stake | Achegar, recuperar, recoller o recuperado, mover a outro nodo, cobrar o rendemento | Calquera wallet |
| Denuncia de dobre sinatura | Presenta dúas sinaturas contraditorias dun validador | Calquera; na práctica fano os nodos sós |
| Cesións con restrición | Enviar, aceptar, rexeitar ou anular unha cesión; achegar como stake o bloqueado; liberar o vencido | Quen cede e quen recibe |
| Pedir tokens | Dotar o fondo de entregas; pedir a entrega do intervalo | Dotar, calquera wallet con saldo; pedir, calquera wallet, tamén sen saldo |
| Nomes | Alugar por días un nome, apuntalo a unha aplicación, activar a renovación | Calquera wallet |
| Dominios | Alugar un dominio propio, apuntalo, pedir que se comprobe | Calquera wallet; a comprobación anótana os validadores |
| Publicar aplicacións | Publicar unha aplicación ou unha versión nova; crear un almacén adicional | Calquera wallet; unha versión nova, só o seu titular |
| Operacións dunha aplicación | O que a lóxica de cada aplicación permita | Segundo decida esa lóxica |
| Goberno | Propoñer, votar, pechar unha proposta caducada | Propoñer e votar, quen ten stake; pedir a retirada dun contido, calquera |
| Declaración do operador (o operador é quen mantén un nodo) | Publicar o texto legal dun nodo | A wallet dun nodo que propuxese algún bloque |
| Versión do programa | Sinalar unha versión nova do programa do nodo | Só a wallet publicadora autorizada (explícase máis abaixo) |

## Como se decide o que custa unha operación

### A comisión

Toda operación consome unha comisión con tres partes: unha base fixa, o cómputo que gasta e o que ocupa no libro. Por iso unha operación grande custa máis que unha pequena. Hai dúas excepcións, que segundo o programa actual son gratis: a petición de tokens que prospera e a denuncia válida dunha dobre sinatura (desde a versión 5 do protocolo, só se non leva nada de máis e a penalización non está a cero).

```
comisión = comisión base + cómputo usado × prezo do cómputo + tamaño
tamaño   = KB que ocupa a operación no libro (redondeando cara arriba) × prezo por KB
```

- **A comisión base** págase sempre. Agora mesmo é de {{tokens:baseFee}}.
- **O cómputo** mide o traballo que a operación lles dá aos validadores, en unidades. Cóntase igual en todos os nodos. Agora mesmo cada unidade custa {{tokens:gasPrice}}.
- **O tamaño** é o que a operación ocupa no libro: o seu texto completo, cos seus datos e a súa sinatura, medido en bytes (o zip dunha aplicación vai á parte: explícase máis abaixo). Págase por KB, redondeando cara arriba, ao mesmo prezo que ese zip: agora mesmo, {{tokens:storagePerKb}} por KB. Unha operación corrente ocupa menos de 1 KB e paga 1 KB. É parte do mecanismo desde a versión 5 do protocolo; antes, o tamaño non se cobraba.

Como se conta o cómputo é parte do mecanismo (fíxao o programa):

| Que | Unidades |
| --- | --- |
| Cada lectura no almacén | 5 |
| Cada escritura no almacén | 5, máis unha por cada carácter da chave completa (co identificador do almacén diante) e do valor tal como se garda |
| Cada borrado no almacén | 5, máis unha por cada carácter da chave completa (desde a versión 5 do protocolo; antes, 5) |
| Cada aviso público que emite a operación | 5, máis unha por cada carácter |
| Cada pagamento que fai a lóxica dunha aplicación | 200 |
| O traballo de executar a lóxica | 250 por cada tramo de proceso (uns miles de instrucións) |
| Buscar dentro dun texto, na lóxica dunha aplicación | Ademais, segundo o tamaño do texto e do buscado |
| O que a operación devolve, ou o erro e o seu detalle se falla | Unha por cada byte do que queda no recibo (desde a versión 5 do protocolo; antes, nada) |

Por iso **o tamaño importa**: gardar moito custa moito. Devolver moito, tamén: o que unha operación responde queda no libro igual que o que garda. E o que viaxa coa operación págase por KB, úseo a lóxica ou non.

Cada operación ten un **tope de cómputo**: o máximo que pode usar. Para as operacións das aplicacións é un axuste (agora mesmo, {{param:gasLimit}} unidades). As operacións da propia rede teñen un tope mínimo fixado polo programa:

| Operacións | Tope mínimo |
| --- | --- |
| Enviar, nomes, dominios, publicar, rexeitar ou anular unha cesión, dotar o fondo de entregas | 25.000 unidades |
| As de stake; enviar ou aceptar unha cesión | 50.000 unidades |
| Propoñer, votar e pechar unha proposta | 150.000 unidades |
| Denunciar unha dobre sinatura | 400.000 unidades |

Se o axuste xeral fose maior ca o tope da fila, vale o axuste. Pedir tokens vai á parte: o seu tope é fixo, de 5.000 unidades, e non depende de ningún axuste, porque non paga comisión.

**Que saldo libre fai falta.** Para poder asinar unha operación tes que ter libre o máximo que podería chegar a consumir (o «caso peor» da súa comisión):

```
caso peor = comisión base + tope de cómputo desa operación × prezo do cómputo + tamaño
```

Apártaseche esa cantidade e execútase a operación. Do cómputo devólveseche o que non se usou, que adoita ser case todo. O tamaño non se devolve: é fixo e sábese antes de executar. Sen o caso peor libre, a operación nin sequera entra. Se a operación trae o zip dunha aplicación, hai que ter libre ademais o que custa ese zip.

**Cos axustes de hoxe:**

| Operación | Unidades que adoita usar | O que consome | O que hai que ter libre |
| --- | --- | --- | --- |
| Unha operación corrente dunha aplicación (a estimación que usa a web) | 300 | {{fee:300}} | {{maxfee:app}} |
| Achegar stake (medido nunha proba: 1.146) | unhas 1.200 | {{fee:1200}} | {{maxfee:stake}} |
| Cobrar o rendemento (medido: 735) | unhas 800 | {{fee:800}} | {{maxfee:stake}} |
| Enviar tokens (non medido; da mesma orde) | — | — | {{maxfee:transfer}} |
| Propoñer ou votar | — | — | {{maxfee:vote}} |

As cifras da táboa son as dunha operación de menos de 1 KB, que é o normal. Desde a versión 5 do protocolo, unha operación con moitos datos consome, e precisa libres, {{tokens:storagePerKb}} máis por cada KB adicional.

A xanela de sinatura dunha aplicación mostra o máximo («nunca máis de…»). Nas operacións da propia web só se ve a comisión aproximada.


### A onde vai

De cada comisión destrúese a parte que fixa un axuste (agora mesmo, o {{param:burnPct}} %; pode ser nada ou todo) e o demais vai á wallet do nodo que propuxo o bloque.

### Aloxar unha aplicación

Publicar unha aplicación é gardar o seu ficheiro comprimido (un zip) no libro de todos os nodos. Págase por tamaño: agora mesmo, {{tokens:storagePerKb}} por cada KB, cun máximo de {{param:maxZipKb}} KB por aplicación. Unha versión nova págase enteira outra vez. É o mesmo prezo por KB que paga o tamaño de calquera operación. Crear un almacén de datos adicional custa, agora mesmo, {{tokens:storeCreate}}.

### Nomes e dominios

Alúganse por días (como moito 365 dunha vez, segundo as regras actuais). Prezos de hoxe, por día:

| Que | Prezo por día |
| --- | --- |
| Nome de 3 ou 4 caracteres | {{tokens:nameShort}} |
| Nome de 5 a 7 caracteres | {{tokens:nameMid}} |
| Nome de 8 ou máis caracteres | {{tokens:nameLong}} |
| Dominio propio | {{tokens:domainDay}} |
| Pedir que se comprobe un dominio | {{tokens:domainCheckFee}} (unha vez; repártese entre os nodos que responden) |

Os alugueiros repártense igual ca unha comisión: destrúese a parte que fixa ese axuste e o demais vai ao nodo que propón o bloque.

### Pagamentos a unha aplicación

Unha operación dirixida a unha aplicación pode levar un pagamento adxunto. Ese pagamento non é unha comisión: vai ao saldo da aplicación, e a súa lóxica decide que facer con el (explícao a [guía para desenvolvedores](20-desarrolladores.md)).

## Que pasa se unha operación falla ou esgota o seu tope de cómputo

Unha operación pode fallar por tres motivos: porque as regras a rexeitan (non tes saldo, o nome xa está collido), porque a lóxica dunha aplicación a rexeita, ou porque **esgota o seu tope de cómputo**.

Nos tres casos pasa o mesmo:

- **Revértese enteira.** Nada do que escribise se garda. Os pagamentos que fixese non se producen. Se levaba un pagamento adxunto, non chega a facerse. Nunca queda un estado a medias.
- **A comisión cóbrase igualmente**: a base, o cómputo que chegou a usar e o tamaño enteiro. Os validadores fixeron o traballo de executala e a operación quedou anotada no libro.
- **Se traía un zip** (publicar unha aplicación), o aloxamento dese zip cóbrase igualmente, porque o zip xa viaxou e quedou anotado no bloque.
- Queda anotada no libro como fallida, co motivo.

**Visto desde quen usa unha aplicación.** Se unha operación esgota o seu tope de cómputo, aparece como fallida con ese motivo. Non serve repetila: volvería esgotalo. Case sempre é un defecto da aplicación, que intenta facer demasiado dunha vez, e non algo que ti fixeses mal.

Distinto é unha operación **inválida**: mal asinada, sen saldo para o caso peor, ou fóra de orde (as operacións dunha wallet van numeradas, e unha que chega cun número que non toca rexéitase). Esa non entra en ningún bloque e non cobra nada.

## Pedir tokens

Para probar a rede fan falta uns poucos tokens. A rede entrégaos soa a quen os pide, desde un **fondo de entregas**. Son dúas operacións.

**Dotar o fondo** (`handout_fund`). O fondo é un saldo que gardan as regras, non a wallet de ninguén. Calquera pode pasarlle tokens do seu saldo libre cunha operación corrente, que paga a súa comisión. Segundo as regras actuais non hai operación que saque o dotado: só sae entregándose.

**Pedir** (`handout_claim`). Entrégalle a quen a asina a cantidade que fixa un axuste (`handoutAmount`; agora mesmo, {{tokens:handoutAmount}}) se se cumpren tres condicións:

- ese axuste é maior ca 0;
- pasaron, desde a última entrega, as horas que fixa outro axuste (`handoutHours`; agora mesmo, {{param:handoutHours}}), medidas coa hora dos bloques;
- o fondo ten polo menos esa cantidade.

**Unha entrega por intervalo, en toda a rede.** O límite non é por wallet, porque crear wallets non custa nada e un límite así non limitaría: é unha entrega para toda a rede en cada intervalo, e lévaa a primeira petición que chega. Do fondo non sae máis ca esa cantidade por intervalo, pida quen pida. As regras non miran quen pide.

**Pedir é gratis, e unha petición que non pode prosperar non existe.** Isto é parte do mecanismo (fíxao o programa, desde a versión 4 do protocolo). Unha petición só é válida se, nese punto do bloque, prospera; entón non paga comisión nin precisa saldo, de modo que pode asinala unha wallet acabada de crear. Se non prosperaría (o axuste está a 0, non pasou o intervalo, o fondo non ten abondo, a rede está en parada de emerxencia), non é unha operación fallida: o nodo non a admite, non entra en ningún bloque e non deixa nada anotado. Así ninguén pode escribir no libro sen custo. Ademais, nun bloque entra como moito unha petición, que non leva argumentos, pagamento nin ficheiro, e o seu cómputo ten un tope fixo.

**Os axustes.** Son os dous citados, e vótanse coma os demais. O programa admite unha cantidade de 0 a 1.000 tokens e un intervalo de 1 a 8.760 horas. Coa cantidade a 0 non se pode pedir, e a web non mostra o botón **Pedir tokens**.

**Á vista.** Cada dotación e cada entrega é un movemento do libro. Na web, **Libro → Subministración** mostra o que hai no fondo, o entregado en total, o número de entregas e a última, e ten o botón **Dotar o fondo de entregas**.

Antes da versión 4 do protocolo estas dúas operacións non existen.

## O goberno

### Quen pode propoñer

Propoñer un cambio de regras esixe ter stake, e un mínimo. O mínimo sobe canto máis concentrado está o stake. Dous exemplos: se dez persoas teñen o mesmo, abonda o {{param:proposeShare}} % do que ten unha; se unha persoa o ten case todo, fai falta o {{param:proposeShare}} % do que ten ela. A web diche en **Rede → Goberno** canto fai falta e canto tes.

Pedir a retirada dun contido non esixe stake: pode facelo calquera, deixando un depósito.

### Tipos de proposta, maiorías e prazos

As maiorías calcúlanse sobre **todo o stake da rede**, non sobre os votos emitidos: non votar equivale a non apoiar. As maiorías fíxanas as regras actuais; cambialas esixe aprobar unhas regras novas. Os prazos que levan valor de hoxe son axustes.

| Proposta | Que decide | Maioría | Prazo para votar |
| --- | --- | --- | --- |
| Axustes | Cambia un ou varios axustes da rede | Máis de 2/3 | {{param:voteDays}} días |
| Nome do token | Cambia o nome e o símbolo | Máis de 2/3 | {{param:voteDays}} días |
| Regras e web | Substitúe o servizo root por unha versión nova | Máis de 2/3 | {{param:voteDays}} días |
| Versión de protocolo | Aproba o paso á seguinte versión das regras do núcleo, que entra en vigor pasado un prazo | Máis de 2/3 (80 % se é urxente) | {{param:voteDays}} días |
| Wallet publicadora | Autoriza, ou deixa de autorizar, a wallet que publica o programa do nodo | Máis de 2/3 | {{param:voteDays}} días |
| Retirar un contido / volver mostralo | Os nodos deixan de servilo, ou volven facelo | Máis de 2/3 | {{param:flagDays}} días |
| Borrar un contido | Os nodos elimínano do seu disco | 80 % | {{param:flagDays}} días |
| Parada de emerxencia | Detén a rede {{param:haltHours}} horas | A metade ou máis | 1 día |
| Prórroga da parada | Alóngaa {{param:haltExtendHours}} horas, unha soa vez | Máis de 2/3 | Mentres dure a parada |

### Como transcorre unha votación

- **Propoñer é votar a favor.** Quen propón con stake vota a favor na mesma operación.
- **Aplícase no acto.** En canto os votos a favor alcanzan a maioría, o cambio entra en vigor nese mesmo bloque, en todos os nodos (salvo unha versión de protocolo, que agarda ao seu prazo). Non se agarda ao final do prazo.
- Das dúas cousas xuntas sae unha consecuencia importante: **se quen propón ten por si só a maioría necesaria, a proposta apróbase e aplícase no instante en que a presenta**, sen que ninguén máis vote. Mentres o autor teña esa maioría, iso é o que ocorre coas súas propostas; como está en cada momento vese en **Rede**.
- **Rexéitase no acto** cando os votos en contra fan imposible alcanzar a maioría (un terzo ou máis en contra, no caso xeral).
- **Pódese cambiar o voto** mentres a proposta siga aberta.
- **O voto segue ao stake.** Se recuperas stake cunha proposta aberta, o teu voto nela baixa na mesma medida.
- Se acaba o prazo sen decisión, a proposta caduca.
- As regras actuais limitan a 8 as propostas abertas nas que unha wallet pode ter voto á vez.

Que contido se pode retirar ou borrar, e por que, está en [Por que existe e que defende](10-valores.md).

### A parada de emerxencia

Ante un fallo que se está a explotar ou un ataque en curso, a metade ou máis do stake pode deter a rede. Mentres dura (agora mesmo, {{param:haltHours}} horas), só se admiten operacións de goberno e denuncias de dobre sinatura; o xa publicado séguese podendo ler. Levántase soa. Pode prorrogarse unha única vez (agora mesmo, {{param:haltExtendHours}} horas máis), e para iso fan falta máis de dous terzos. Ao rematar non pode activarse outra ata que pase un tempo proporcional ao que durou (agora mesmo, {{param:haltCooldownFactor}} veces). Eses límites existen para que a parada non sirva para bloquear a rede. Non actúa sobre ningún contido.

## Versións de protocolo

As regras do **núcleo** (como se calcula o cómputo, que fai válido un bloque) non poden cambiar de golpe: todos os nodos teñen que aplicar as mesmas en cada bloque, e un bloque antigo ten que seguir dando o mesmo resultado ao volver executalo. Por iso van numeradas. A versión que rexe hoxe, e ata cal entende o programa do nodo polo que entras, vense na web, en **Rede → Goberno**. O programa actual entende ata a versión 6. A 4 engadiu a petición gratuíta de tokens e esixe que toda sinatura veña nunha única forma exacta; a 5 cóbralle a cada operación o que ocupa no libro e o que deixa no seu recibo, e mide en bytes o seu tamaño máximo; a 6 fai que o paso a unha versión nova dependa só da hora, cun prazo que é un axuste da rede.

Cambiar de versión funciona así:

1. Publícase un programa novo, que trae as regras novas pero segue aplicando as de sempre.
2. Os operadores actualizan os seus nodos.
3. Quen ten stake vota o paso á versión seguinte. As versións van dunha en unha.
4. Aprobada, entra en vigor cando pasa un prazo desde a aprobación (agora mesmo, {{param:protocolHours}} horas): no primeiro bloque cuxa hora cumpre ese prazo. Mentres tanto hai marxe para reaccionar, e para anulala con outra votación. Non fai falta que a rede teña actividade: se está en repouso, a versión nova aplícase ao primeiro bloque que haxa a partir desa hora.
5. Desde ese bloque, todos os nodos aplican as regras novas á vez. **Un nodo que non se actualizase detense só**, en vez de seguir coas regras vellas e quedar nun libro distinto sen sabelo.

Para un arranxo que non pode agardar existe a variante **urxente**: ten un prazo propio (agora mesmo, {{param:protocolUrgentHours}} horas), pero esixe o 80 % do stake.

Os dous prazos son axustes da rede e cámbianse por votación. Cambialos non afecta a unha versión xa aprobada: a súa hora quedou fixada ao aprobarse.

**Os dous prazos poden valer 0.** Entón a versión rexe desde o bloque seguinte ao que a aproba: non hai tempo para anulala, e un nodo que non teña xa o programa novo detense no acto. É un risco que só ten sentido asumir mentres a rede é pequena e os seus nodos se actualizan á vez.

**Ata a versión 5** era distinto. A proposta fixaba ademais un bloque, con 20 de marxe como mínimo, e o prazo era fixo: un día, ou unha hora se era urxente. A versión entraba en vigor ao cumprirse as dúas condicións; como a rede non produce bloques mentres está en repouso, ese bloque podía non chegar ata que alguén enviase operacións. O paso da versión 5 á 6 faise aínda así.

## Actualización automática do programa

O programa do nodo pode actualizarse só. É cómodo, e é tamén **o maior poder que existe no proxecto**, así que convén entendelo enteiro.

**Como funciona.**

- O stake non vota cada versión. Autoriza **unha wallet publicadora**: unha proposta de goberno, aprobada por máis de dous terzos, nomea unha wallet e cantas horas agardan os nodos antes de instalar o que publique (segundo as regras actuais, de 0 a 720; se non se indica, 0). Sen wallet autorizada non hai actualizacións automáticas.
- **Quen a controla.** A wallet publicadora ponna o autor. Autorízaa, e pode quitala cando queira, quen teña o stake: ao principio, el mesmo. Cal é en cada momento e con que prazo vese na web, en **Rede → Goberno**, no apartado **Software dos nodos**.
- Unha versión é un zip gardado no libro máis unha operación que o sinala. As regras só aceptan esa operación da wallet autorizada, e só cun número de versión maior ca o anterior.
- **Cada nodo decide pola súa conta.** Un nodo coa opción activada instala unha versión cando, segundo o libro que el mesmo validou, quen a publicou segue sendo a wallet autorizada, a versión é máis nova ca a súa e pasou o prazo. O operador pode desactivalo cando queira (`webchain autoupdate off`). Os nodos novos nacen coa opción **activada**.
- A wallet publicadora só publica o programa. Non propón nin aplica nada: as regras da rede e as versións de protocolo seguen esixindo unha votación.
- Se unha versión instalada non chega a arrincar (morre tres veces seguidas no seu primeiro minuto), o nodo volve á anterior.

**Os riscos.**

- **Quen controla a wallet publicadora executa código en todos os nodos que se actualizan sós**, cos permisos do usuario que executa o nodo, e por tanto pode ler a chave dese nodo. É un poder distinto do que dá o stake: dous terzos do stake poden cambiar as regras da rede, pero non executar un programa na máquina de quen mantén un nodo. A wallet publicadora si.
- **Ese poder depende dunha soa chave.** Se a publicación se automatiza (que cada cambio do programa se publique só), esa chave ten que estar gardada no servizo externo que o fai, e é tan segura como ese servizo.
- **Con prazo cero, o que se publica instálase deseguida**, sen revisión intermedia. Un erro, ou un cambio malicioso que chegue a publicarse, instálase igual ca calquera outra versión. Quitar a autorización non desinstala o xa instalado; cun prazo maior ca cero, quitala a tempo si anula unha versión.
- **Todos os nodos executan a mesma versión á vez.** A volta atrás cobre «non arrinca»; non cobre «arrinca e compórtase mal».
- As dependencias do programa non viaxan no zip: o seu contido está fixado, pero instalalas precisa un servizo externo de paquetes.
- **É a peza máis recente e a menos rodada.** Dúas roldas de ataque (que son explícase en [Seguridade do proxecto](14-seguridad-del-proyecto.md)) revisárona sen atopar nada grave; unha delas, en boa parte lendo o código, o que non é unha confirmación. Aínda así, o documento que recolle esa decisión pide unha rolda propia antes de usala nunha rede con máis operadores ca o autor, parte do engadido despois non tivo rolda, e a publicación automática desde o repositorio non se executou nunca.

O que o programa non pode impoñer e cada operador decide: executar o nodo cun usuario do sistema dedicado, pedir un prazo maior ca cero en canto haxa máis operadores ca o autor, e desactivar a actualización automática se prefire revisar cada versión.

## Límites coñecidos

Resumo do que o propio proxecto ten anotado como non resolto. Segundo esa lista, ningún dos problemas de deseño coñecidos lle permite a alguén sen maioría de stake crear, roubar nin conxelar tokens.

**De deseño, aprazados á seguinte versión grande:**

- **Prazas de nodo por orde de chegada.** A rede admite stake nun número limitado de nodos (agora mesmo, {{param:maxValidators}}) e conta calquera enderezo con stake, valide ou non. Alguén podería ocupar as prazas con moi pouco para que non entren validadores novos, ata que unha votación suba o máximo.
- **Máximo de 100 wallets con stake por nodo.** Con pouco pódense encher as prazas dun nodo alleo.
- **O cómputo conta instrucións, non tempo.** Hai operacións que tardan máis do que o seu cómputo suxire. Cada nodo deféndese con límites de tempo real ao propoñer e ao votar, pero non é unha medida exacta.
- **Arrincar un nodo volve executar todo o libro**, e o historial gárdase en memoria: cun libro longo, tarda e ocupa.
- **Un apagamento simultáneo de todos os validadores** xusto ao confirmar un bloque pode deixar o libro bifurcado. O nodo afectado repárase só ao reiniciar, pero a bifurcación pode ocorrer. Por iso convén que os validadores estean en máquinas e provedores distintos.
- **Unhas regras novas mal feitas**, aprobadas por erro, poderían deixar fallando todas as operacións da rede, incluída a votación que as arranxaría. Hoxe non hai prevista unha saída dentro da propia rede para ese caso.
- **Unha aplicación pode cambiar o seu código** entre que alguén prepara unha operación e esta se executa.

**De confianza:**

- **O teu navegador fíase do nodo polo que entras.** Un nodo deshonesto pode servirche unha web manipulada (ver [Seguridade práctica](04-seguridad-practica.md)).
- **Non uses a mesma chave noutra rede.** Unha rede creada co mesmo identificador ca esta acepta as mesmas sinaturas.
- **Só se penaliza a dobre sinatura.** Un validador que non participa non perde nada, salvo o que deixa de gañar.

**Non probado:**

- Máquinas de distinto tipo executando o mesmo libro: case todo se probou nunha soa máquina.
- Cortes de rede que partan os validadores en dúas metades; un disco realmente cheo; emisión real de certificados HTTPS.
- Uso real con moitas persoas.

A lista completa, co arranxo de fondo previsto para cada punto, está no ficheiro `PENDIENTES.md` do repositorio.

**Seguinte:** [Reparto e goberno](12-reparto-y-gobierno.md)

# Que é webchain

**Para quen é:** para calquera que chegue de novas. Non fai falta saber programar nin ter usado nunca unha criptomoeda.

**Que convén ter lido antes:** nada. Esta é a primeira páxina.

Se só queres usar a rede, abóndache con ler ata «Wallet e enderezo» e saltar a [Primeiros pasos](05-primeros-pasos.md). O resto explica como se sostén e quen decide.

## O problema de partida

Cando abres unha páxina web, o teu navegador pídella a un ordenador concreto, que está nalgún sitio e pertence a alguén: case sempre a unha empresa. Esa empresa garda a páxina, garda o que escribes nela e decide que pasa con todo iso. Pode cambiar as condicións, subir o prezo, quitar a páxina ou pechar. Non fai falta que actúe de mala fe: abonda con que deixe de interesarlle.

Para a maioría das cousas iso funciona ben. O inconveniente aparece cando che importa **quen decide**. Se publicas algo no ordenador doutro, quen decide é o outro.

## A idea

webchain proba unha resposta distinta: que a páxina non viva no ordenador dunha soa empresa, senón nos ordenadores de varias persoas á vez, e que esas persoas teñan que poñerse de acordo para cambiar algo.

Pensa nunha comunidade de veciños que leva un libro de actas. Se o libro o garda só o presidente, hai que fiarse del. Se cada veciño garda unha copia idéntica e unha anotación nova só vale cando a asina unha maioría ampla, xa non fai falta fiarse de ninguén en particular: para falsear o libro habería que convencer a case todos.

Como nunha comunidade de propietarios, ademais, a sinatura de cada veciño non pesa igual: pesa segundo o seu coeficiente. Aquí tamén hai un coeficiente, e máis abaixo explícase de onde sae.

Iso é, en esencia, o que fai esta rede. Está pensada para quen quere publicar algo pequeno —uns apuntamentos, unha enquisa, o taboleiro dunha asociación— sen depender dunha plataforma.

## A onde ir e como está organizada esta documentación

**A rede úsase desde un navegador normal, nun enderezo web: {{site:url}}.** Ese é o enderezo web do ordenador da rede desde o que estás a ler isto. Hai outros, cada un co seu propio enderezo web, e todos mostran a mesma web e os mesmos datos (salvo o que cada un decidise non mostrar no seu).

Esta documentación ten tres partes:

- **Para quen chega de novas**: que é, o token, como se conseguen tokens, como coidar a túa wallet e os primeiros pasos.
- **Para quen quere entender ou soster o proxecto**: valores, funcionamento, reparto do goberno, ser validador, seguridade, [o token e a lei](15-el-token-y-la-ley.md) e [datos persoais](16-datos-personales.md).
- **Para desenvolvedores**.

Se só vas ler unha máis, que sexa [O token](02-el-token.md).

## Por que fai falta un token

Imaxina unha rede aberta onde publicar non custase nada. Encheríase axiña: robots publicando lixo sen parar, e os ordenadores que a sosteñen, saturados. Algo ten que limitar canto pode escribir cada un.

Un sistema cun dono resolveríao con permisos: «a ti déixote publicar tanto». O programa desta rede non ten un dono que dea permisos. O límite é algo que cada persoa pode **ter, gastar e pasar a outra sen pedir permiso a ninguén**. Iso é o token: unha unidade que mide canto podes usar a rede. Funciona como un bono de viaxes: cada cousa que escribes gasta un pouco.

Ao empezar, case todos os tokens tenos unha persoa, o autor, e por iso hoxe hai que pedirllos a el. A medida que os ceda, haberá máis persoas que poidan dar.

O token desta rede **non é diñeiro**. O autor non o vende: para conseguilo del non pos euros. O que «vale» é o que permite facer: usar a rede e pesar nas súas decisións.

## Os conceptos, dun en un

Cada palabra apóiase nas anteriores. Ao final da páxina hai un glosario con todas.

### Rede

Un conxunto de ordenadores conectados entre si que executan o mesmo programa e se falan por internet. Aquí «a rede» é ese conxunto, non unha empresa nin un sitio.

### Nodo

Cada un deses ordenadores. Un nodo manténo unha persoa (ou unha organización) que decidiu instalar o programa da rede e deixalo aceso. Todos os nodos gardan o mesmo e mostran o mesmo, salvo o que quen mantén un nodo decidise non mostrar no seu (ver [Por que existe e que defende](10-valores.md)).

*Exemplo:* se o nodo de Ana se apaga, entras polo enderezo web do nodo de Luís e atopas a mesma rede, cos mesmos datos e os mesmos saldos. (A túa wallet, que se explica deseguida, gárdase no teu navegador para cada enderezo web: no nodo de Luís terás que traela. Cóntao [Seguridade práctica](04-seguridad-practica.md).)

### Libro e bloque

O **libro** é a lista ordenada de todo o que pasou na rede: quen enviou que a quen, quen publicou que, quen votou que. Cada nodo garda unha copia completa. Vaise escribindo por follas, que se chaman **bloques**: un bloque é un grupo de anotacións que se dan por boas á vez, e cada un ten o seu número. Como cada bloque se apoia no anterior, a esta estrutura chámaselle «cadea de bloques». Na web veralo como **Libro**.

O que se anota no libro é público: calquera pode lelo.

### Aplicación

Unha páxina web que ademais garda datos na rede: un libro de visitas, unha enquisa, un taboleiro, un blog. Publícaas quen quere, e sérveas calquera nodo. Na web están en **Apps**.

### Token

A unidade que mide o uso da rede, como se explicou arriba. No libro é un número anotado xunto a cada persoa: «ten tantos». Nesta rede chámase hoxe **{{token:name}}** e abréviase **{{token:symbol}}**. Serve para dúas cousas: cubrir a **comisión** de cada operación e, posto en **stake**, dar peso ao decidir. As dúas explícanse a continuación.

### Operación

Cada cousa que alguén pide que se anote no libro. Enviar tokens a outra persoa é unha operación; escribir unha mensaxe nunha aplicación é outra; votar unha proposta, outra. Ler non é unha operación: ler non cambia nada, non se anota e non consome nada.

### Comisión

Os tokens que consome cada operación. Non é un pagamento en diñeiro: é o gasto do bono. Fíxana uns axustes da rede, e é o límite do que falabamos: quen queira encher o libro de lixo ten que gastar tokens para facelo, e acábanselle. De cada comisión destrúese a parte que fixa outro axuste (agora mesmo, o {{param:burnPct}} %) e o demais vai ao nodo que escribiu o bloque. O porqué está en [Como se obteñen](03-como-se-obtienen.md).

### Wallet e enderezo

Para pedir unha operación tes que demostrar que es ti. Aquí non hai un usuario e un contrasinal gardados no ordenador dunha empresa: hai unha **wallet**, que no fondo é un segredo que só tes ti (a súa **chave**). Desa chave sae, mediante un cálculo, o teu **enderezo**: un texto longo que empeza por `w` e que podes dar a calquera, como darías o teu número de teléfono para que te chamen.

*Exemplo:* o enderezo é unha caixa de correo de cristal; a chave é a que a abre. Calquera pode botar algo na caixa e calquera pode ver o que hai dentro; só quen ten a chave pode sacar.

Nesta documentación, «enderezo» sen máis é sempre o dunha wallet. O dun nodo chámase «enderezo web».

### Asinar

Usar a túa chave para marcar unha operación de forma que calquera poida comprobar que a pediches ti, sen que ninguén chegue a ver a chave. É o equivalente á túa sinatura nun papel, cunha diferenza: non se pode imitar sen a chave. Cada operación do libro vai asinada. Os nodos teñen tamén a súa chave, e con ela asinan os bloques que dan por bos.

### Stake

«Stake» significa, máis ou menos, «o que un pon en xogo». **Achegar stake** é apartar tokens teus e apuntalos como apoio dun nodo, como dicindo: «apoio este nodo». Seguen ao teu nome: quen mantén o nodo non pode tocalos nin decide con eles. Pero mentres están aí non podes gastalos, recuperalos pode levar un prazo (fíxao un axuste), e podes perder unha parte se ese nodo fai trampa (explícase un pouco máis abaixo).

Para que? Nesta rede hai que decidir cousas: que anotacións valen e con que regras se funciona. Para iso fai falta saber canto pesa cada participante, e a rede non pode contar persoas (unha persoa pode crear mil enderezos nun minuto). Conta stake. **O stake é o coeficiente** da comunidade de veciños.

Mentres o nodo que apoias fai o seu traballo, a rede crea tokens novos para ti, na porcentaxe anual que fixa un axuste (pode ser cero). A iso chámaselle **rendemento**. Non cho paga ninguén: son tokens que antes non existían. É a forma en que quen sostén a rede (mantendo un nodo que asina, ou apoiando a quen o fai) recibe tokens cos que seguir usándoa e dos que poder dar a outros. Quen non achega stake non o recibe. Non é o «xuro» dun investimento; a diferenza explícase amodo en [Como se obteñen](03-como-se-obtienen.md).

### Validar

Os bloques escríbeos, por quendas, un dos nodos (dise que o **propón**). Os demais compróbano: que cada operación está ben asinada, que quen a pide ten saldo, que se cumpren as regras. Se está ben, asínano. A iso chámaselle **validar**.

Non todos os nodos validan: validan os que reúnen suficiente stake como apoio, achegado por quen mantén o nodo ou por outras persoas. A eses nodos chámaselles **validadores**. Un bloque dáse por definitivo cando o asinan validadores que suman **máis de dous terzos** do stake dos validadores.

Por que dous terzos e non a metade? Imaxina nove veciños co mesmo coeficiente: un bloque vale con sete sinaturas. Para que valesen dúas versións distintas do bloque 57 farían falta sete sinaturas en cada unha, catorce en total, e só hai nove veciños: polo menos cinco terían que ter asinado as dúas. Esas sinaturas dobres quedan á vista de todos. Se abondase a metade máis un (cinco de nove), con que un só veciño asinase as dúas xa habería dous bloques 57 válidos.

Asinar dúas versións distintas do mesmo bloque no mesmo intento é **a trampa** que a rede penaliza. As dúas sinaturas son a proba. Ao nodo que o fai destrúeselle unha parte do seu stake, tamén do que lle achegaron outras persoas. Canto, fíxao un axuste. («Intento» é cada vez que a un validador lle toca propoñer ese bloque; se falla, tócalle a outro.)

A esta forma de decidir quen valida chámaselle «proba de participación» (en inglés, *proof of stake*).

**E que se perde, se o token non ten prezo?** O que o token dá aquí: marxe para usar a rede e peso nas súas decisións. Non se arrisca diñeiro. Convén dicir o que iso significa. Nunha rede cuxo token se compra e se vende, perder stake é perder diñeiro, e ese medo é o que frea a quen valida. Aquí ese freo é débil. A penalización serve para outra cousa: para que a trampa quede probada no libro e lle custe a quen a fai xusto aquilo co que podería repetila, o seu peso. Ao empezar valida un só nodo, o do autor, e a rede sostense en que quen a usa se fía del. Se se suman outros validadores, serán ao principio poucas persoas que se coñecen. O stake serve hoxe para saber canto pesa cada un.

**Se coñeces outras redes deste tipo:** isto é unha cadea de bloques con proba de participación. Non hai minaría: os bloques escríbenos por quendas os nodos que teñen stake. «Achegar stake» é o que noutras redes se chama *staking* ou delegar, e o «rendemento», o que alí chaman recompensa. A diferenza non está no mecanismo, senón no que o token é.

### Votar

Como funciona a rede (canto consome unha operación, con que regras se anota un bloque) e que contido deixa de mostrarse non o fixa unha empresa. Decídese por **votación**: alguén presenta unha proposta e cadaquén vótaa co peso do seu stake. Os tokens que tes soltos, sen achegar, non votan. Votar unha proposta é unha operación máis: consome a súa comisión e non crea tokens.

## O que les aquí é «como é hoxe»

Esta rede pode cambiar. Convén saber que pode cambiar, quen o cambia e como, porque non todo cambia igual. Hai tres capas:

- **Os axustes.** Números: canto é unha comisión, cantos días dura un prazo, que parte de cada comisión se destrúe. Cámbiaos unha votación, con máis de dous terzos de todo o stake, calquera día. Por iso nestas páxinas eses números non están escritos á man: a web pon o valor vixente cando les, e o texto di «agora mesmo» ou «hoxe». Algúns poden valer cero: se as comisións fosen cero, por exemplo, deixaría de valer o dito sobre o límite ao uso.
- **As regras.** Como funciona o stake, que maiorías fan falta, como é a propia web. Están gardadas na rede, como unha aplicación máis, e substitúense enteiras por votación, con máis de dous terzos. Cando esta documentación di «as regras actuais», fala desta capa.
- **O programa do nodo.** O que cada persoa instala no seu ordenador: comproba as sinaturas, executa os bloques e rexeita o que non cadra. Este non se vota versión a versión. Instálao quen mantén cada nodo. Só se vota unha cousa: cando unha versión nova cambia como se calcula un bloque, a partir de que bloque empezan todos a aplicala.

E unha peza máis, que convén coñecer desde o principio: **a wallet publicadora**. Para que os nodos non teñan que actualizarse á man, poden instalar sós o programa que publique unha wallet concreta, se unha votación a autorizou. Quen controla esa wallet decide que programa executan os nodos que se actualizan sós, sen unha votación por cada versión. É un poder grande, distinto do que dá o stake. Existe porque nunha rede pequena é a forma práctica de manter os nodos ao día. Nesta rede ponna o autor; pode quitala unha votación de quen teña o stake, e cada persoa que mantén un nodo pode desactivar no seu a actualización automática. Explícao [Como funciona](11-como-funciona.md).

Hai unha cuarta clase de frase nesta documentación, que non é de ningunha capa: **o que o autor di de si mesmo**. Preséntase como o que é.

**Que non se pode cambiar votando:** o pasado. O programa de cada nodo volve comprobar o libro enteiro e rexeita calquera copia na que falte ou estea cambiada unha transferencia, un voto ou unha decisión xa anotados.

**Que si se pode cambiar votando:** todo o demais, de aí en diante. Quen reúne máis de dous terzos do stake pode aprobar unhas regras novas, e unhas regras novas poden cambiar calquera cousa: tamén crear tokens ou baleirar un saldo. Non hai unha imposibilidade técnica que o impida. O que protexe os demais son dúas cousas: que faga falta esa maioría, e que todo cambio quede escrito no libro, á vista de calquera. A protección que falta é que o stake estea repartido. Ao empezar non o está.

## Quen decide

**Mentres o autor teña máis de dous terzos do stake, decide el.** Unha proposta súa apróbase e aplícase no mesmo instante en que a presenta. Empeza así porque fai falta un primeiro validador e alguén que tome as primeiras decisións, porque así crea a rede o programa se non se lle indica outra cousa, e porque así o escolleu o autor. É un feito de como empeza.

Como está en cada momento non fai falta crelo: na web, a sección **Rede** mostra cada nodo, quen lle achegou stake e canto.

Non hai un plan pechado sobre como seguirá. O que se pode dicir é como empeza: con pouco uso, case de uso persoal, aberta a coñecidos. Pode quedar así, ou medrar se outras persoas queren sumarse como validadores. [O token](02-el-token.md) explica que tería que pasar para que o autor deixase de decidir só, e fai o cálculo.

## Que se fixo distinto doutras redes deste tipo

- **Éntrase cun navegador normal.** Non hai que instalar nada.
- **A wallet créase na propia web**, nun minuto.
- **Ler é libre.** Podes abrir calquera aplicación sen wallet e sen tokens. Precísalos só para o que haxa que anotar: enviar, escribir nunha aplicación, publicar, votar unha proposta.
- **Non hai nada que mercar.** Os primeiros tokens pídense: explícao [Como se obteñen](03-como-se-obtienen.md).
- **A rede aloxa a web enteira**, non só os saldos: as páxinas das aplicacións tamén están no libro.
- **Pódese deixar de mostrar un contido**, por decisión dos que sosteñen a rede. O porqué está en [Por que existe e que defende](10-valores.md).

## Que non é

**Non é un investimento nin un negocio.** Para o autor é un proxecto persoal, non profesional. Os tokens que ten dáos sen pedir nada a cambio; el non os vende. O que non controla é o que faga cadaquén cos seus: o token é de quen o ten. Que «non teña prezo» describe o presente e non é unha promesa, porque non depende del. [O token](02-el-token.md) explícao enteiro.

**Non é unha empresa nin un servizo con garantías.** É un experimento técnico cuxo programa pode ler e copiar calquera, ideado e desenvolvido por unha persoa, Oriol Egea. Pode fallar, cambiar ou empezar de cero, e o gardado nela, tamén os tokens, pode perderse.

**Non é anónima.** O teu enderezo non leva o teu nome, pero todo o que fas con el é público e queda unido a el. Quen chegue a saber que ese enderezo é teu verá toda a súa actividade. E o nodo polo que entras, como calquera sitio web, ve desde que conexión chegas.

**Non é privada.** O que unha aplicación garda na rede pode lelo calquera.

**Non é unha rede onde «nada se pode quitar».** Os que a sosteñen poden deixar de mostrar un contido, e en casos graves borralo.

A web ten ademais unha páxina **Legal** (no pé de todas as páxinas) coa posición do autor sobre responsabilidade e datos persoais.

## Estado actual

É un programa experimental e unha rede pequena. Púxose a proba con roldas de ataque (ver [Seguridade do proxecto](14-seguridad-del-proyecto.md)), pero non o revisou ningunha empresa ou persoa externa e case todo se probou nunha soa máquina. Non lle confíes nada que non poidas permitirte perder.

## Glosario

Na orde en que se presentaron. Cando unha palabra ten dous usos, dinse os dous.

| Palabra | Que é |
| --- | --- |
| **Rede** | O conxunto de ordenadores que executan o mesmo programa. |
| **Nodo** | Cada un deses ordenadores. |
| **Enderezo web** | O que escribes no navegador para entrar por un nodo. |
| **Libro** | A lista de todo o ocorrido, que gardan todos os nodos. |
| **Bloque** | Unha folla numerada do libro. |
| **Aplicación** | Unha páxina web que garda datos na rede. |
| **Token** | A unidade que mide o uso da rede. Non é diñeiro. |
| **Operación** | Cada cousa que se pide anotar no libro. |
| **Comisión** | Os tokens que consome unha operación. |
| **Wallet** | A túa chave e o que che permite facer. A web ás veces chámaa «conta»: é o mesmo. |
| **Chave** | O segredo dunha wallet. Non é un contrasinal que ti escolles; [Seguridade práctica](04-seguridad-practica.md) separa as dúas cousas. |
| **Enderezo** | O texto público, que empeza por `w`, que identifica unha wallet. |
| **Asinar** | Marcar algo cunha chave. Ti asinas as túas operacións; os validadores asinan os bloques que dan por bos. |
| **Stake** | Tokens teus apartados como apoio dun nodo. Dan peso ao decidir. |
| **Achegar stake** | Poñer tokens en stake. O contrario é **recuperar** o teu stake. |
| **Rendemento** | Os tokens novos que a rede crea para quen ten stake nun nodo que valida. Pasan ao teu saldo cando os **cobras**. |
| **Propoñer** | Dous usos: un validador propón (escribe) un bloque; unha persoa propón un cambio para que se vote. |
| **Validar** | Comprobar un bloque e asinalo. |
| **Validador** | Un nodo con stake suficiente para validar. |
| **Penalización** | A destrución de parte do stake dun nodo que asina dobre. |
| **Votar** | Decidir sobre unha proposta, co peso do stake. |
| **Axustes** | Os números da rede. Cámbianse por votación calquera día. |
| **Regras** | O funcionamento da rede e a súa web. Substitúense por votación. |
| **Programa do nodo** | O que instala quen mantén un nodo. |
| **Wallet publicadora** | A wallet autorizada, por votación, a publicar o programa que instalan sós os nodos. |
| **Retirar un contido** | Que os nodos deixen de mostralo. Nesta documentación «retirar» úsase só para isto, aínda que na web o botón para recuperar stake se chama **Retirar**. |
| **Orzamento** | A orientación de partida do autor sobre como repartir os tokens. Non é unha regra nin un plan con datas. |

**Seguinte:** [O token](02-el-token.md)

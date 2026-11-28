# Reparto e goberno: como pasaría a rede a outras mans

**Para quen é:** para quen quere saber con precisión quen decide, que tería que pasar para que iso cambie e que ocorre en cada paso.

**Que convén ter lido antes:** [O token](02-el-token.md). A parada de emerxencia e a wallet publicadora, que aquí se mencionan, están explicadas en [Como funciona a rede](11-como-funciona.md).

**Mentres o autor teña máis de dous terzos do stake, decide el.** Así empeza a rede. Esta páxina explica que permite cada parte do stake e que cambiaría se se repartise. Non predí que vaia ocorrer: non hai un plan con datas.

## O que conta é o stake, non os tokens

Cantos tokens existen é só unha escala. O que decide é **canto stake hai e de quen é**. Os tokens soltos nunha wallet non votan.

Segundo as regras actuais, isto é o que permite cada parte do stake. Nas votacións mídese sobre todo o stake da rede:

| Parte do stake | Que permite |
| --- | --- |
| Un terzo ou máis | **Bloquear**: sen ti non se pode aprobar nada que esixa máis de dous terzos. |
| A metade ou máis | Activar unha **parada de emerxencia**. |
| Máis de dous terzos | **Decidir**: axustes, regras, versións de protocolo, a wallet publicadora, retirar contido. |
| 80 % ou máis | **Borrar** contido e aprobar unha versión de protocolo urxente. |

Estas fraccións son parte das regras, non axustes. Cambialas esixe aprobar unhas regras novas, cousa que á súa vez pide máis de dous terzos.

Entre os axustes que decide esa maioría están os dous de **Pedir tokens**: canto lle entrega a rede a quen pide e cada cantas horas (agora mesmo, {{tokens:handoutAmount}} cada {{param:handoutHours}} horas; coa cantidade a 0, a rede non entrega). O que xa está no fondo de entregas non se pode retirar: segundo as regras actuais, só sae entregándose. O mecanismo está en [Como funciona a rede](11-como-funciona.md).

Hai un segundo limiar, distinto: para confirmar bloques fai falta máis de dous terzos do stake **dos validadores**. Quen mantén validadores que sumen un terzo ou máis dese stake pode deter a confirmación de bloques deixando de asinar. Ese poder é de quen mantén os nodos, non de quen achegou o stake.

## Que pode facer quen ten máis de dous terzos

Cambiar calquera regra. Unhas regras novas son código novo e poden cambiar calquera cousa de aí en diante: os axustes, as maiorías, como se crean os tokens, e mesmo o saldo dunha wallet ou unha cesión xa aceptada. Non hai unha imposibilidade técnica que o impida.

O que non pode é facelo ás agachadas nin cambiar o xa ocorrido: a proposta, o código das regras e os votos quedan no libro, e o pasado do libro non se reescribe.

O que protexe os demais son, por tanto, dúas cousas: que faga falta esa maioría e que todo cambio quede escrito e á vista. A protección que falta é que o stake estea repartido, e ao empezar non o está.

## Como empeza

Unha rede nace con todos os seus tokens na wallet de quen a crea. O programa, se non se lle indica outra cousa, pon en stake só o mínimo para que o primeiro nodo valide e deixa o resto libre. Mentres o stake sexa tan pouco, abondaría que outra persoa achegase algo máis do dobre para decidir ela: por iso quen crea unha rede ten que achegar o seu antes de repartir.

De aí en diante non hai un plan pechado. É un proxecto persoal. Non se buscan validadores: non hai convocatoria nin condicións publicadas. Os nodos que validan son do autor e de persoas que el coñece persoalmente e que forman parte do proxecto, coas que o falou. O protocolo é aberto: calquera pode montar un nodo co programa, que é libre. Repartir o goberno da rede segue a ser un obxectivo, e faise por esa vía: cedendo stake a persoas que o autor coñece.

## O orzamento e o que suporía para o control

O orzamento está en [O token](02-el-token.md), coa súa táboa e co cálculo completo. É a orientación de partida do autor: non é unha regra, nin un compromiso, nin un plan con datas. As porcentaxes son do total de tokens: 60 % para o autor en stake, 10 % de reserva, 3 % para o fondo do que saen os tokens para probar a rede e 2 % libre para o autor. O stake para persoas que o autor coñece non leva cifra.

En resumo: o autor **segue decidindo só** mentres teña máis de dous terzos do stake, é dicir, mentres o stake de todas as demais persoas xuntas non chegue á metade do seu. Con 60 millóns seus en stake, as demais terían que reunir 30 millóns.

Tres cousas que pesan nese cálculo:

- **A reserva é do autor e xestiónaa el.** Os seus tokens levan a restrición «non se pode transferir» durante anos: non pode gastalos nin envialos antes de tempo. Esa restrición non impide achegalos como stake, e entón votan con el: con 70 millóns en stake, as demais persoas terían que reunir 35.
- **O rendemento.** O stake nun nodo que valida produce tokens novos para quen o achega, na porcentaxe que fixa un axuste (agora mesmo, o {{pct:rewardBps}} % ao ano), e ese rendemento é libre. Quen ten máis stake recibe máis. Se o volve achegar, a súa parte non baixa co tempo.
- **As comisións.** Os bloques propóñense en proporción ao stake de cada validador, así que o que non se destrúe das comisións vai, sobre todo, aos nodos con máis stake.

**O stake que se lles cede a outras persoas.** Cédeselles a persoas que o autor coñece persoalmente e que forman parte do proxecto, falándoo con elas. Non hai convocatoria, nin condicións nin cantidades publicadas. Quen o recibe non dá nada a cambio e decide que facer con el. O token cedido pode levar unha restrición técnica («non se pode transferir», ou «obrigado a stake» durante un prazo): é unha propiedade deses tokens.

## Como pasaría o goberno a outras mans

Non hai un acto de traspaso. O mecanismo é o de sempre:

1. O autor cédelle tokens a outra persoa, normalmente como «obrigado a stake» ata unha data e en varios envíos con datas distintas.
2. Esa persoa acepta cada cesión. Desde ese instante eses tokens son seus, están en stake e votan con ela.
3. O libro reflícteo: calquera pode ver canto stake ten cada enderezo e que prazos o atan.

Dúas propiedades das regras actuais danlle peso a isto:

- **Non existe ningunha operación que desfaga unha cesión aceptada.** Mentres alguén reúna máis de dous terzos pode cambiar esas regras; canto máis repartido estea o stake, máis acordo fará falta para facelo.
- **O autor pode poñerse a mesma restrición** sobre os seus propios tokens libres, que entran así en stake ata unha data. (O que xa ten en stake tería que recuperalo antes e agardar o prazo.) Non perde voto, pero xa non pode sacalos do stake. Ten un custo: o que ten restrición tampouco pode cedelo ata que venza. Por iso o orzamento fala de vencementos anuais: cada ano queda libre un tramo que pode cederse.

As restricións non son unha forma de reter o control para sempre: os tramos van deixando libres os tokens, e ceder stake é xusto como pasa o goberno a outros. Para que máis serven está en [O token](02-el-token.md).

## Que pasaría se o autor deixase de ter máis de dous terzos

**Nas votacións:**

- Xa non podería aprobar só ningunha proposta que esixa máis de dous terzos: nin axustes, nin regras novas, nin unha retirada de contido, nin cambiar a wallet publicadora. Precisaría que outros votasen a favor.
- As súas propostas deixarían de aplicarse no instante en que as presenta.
- Mentres conservase un terzo ou máis, **nada se aprobaría sen el**: seguiría podendo bloquear.
- Mentres conservase a metade ou máis, podería activar só unha parada de emerxencia.
- Só ao baixar dun terzo poderían os demais decidir sen contar con el, se reúnen máis de dous terzos entre eles.

Hai por tanto un tramo intermedio, entre dous terzos e un terzo, no que ninguén decide só e o autor conserva o veto. É o que sae do cálculo.

**No que non depende do stake:**

- **A wallet publicadora.** Quen a controla publica o programa que instalan os nodos con actualización automática (ver [Como funciona](11-como-funciona.md)). Ponna o autor. Autorízaa, e pode quitala cando queira, quen teña o stake: mentres o autor decida só, el; despois, quen reúna máis de dous terzos. Cada persoa que mantén un nodo pode desactivar a actualización automática no seu.
- **O repositorio.** O código é aberto e calquera pode copialo, pero o repositorio de referencia manténo o autor.

**Na posición do autor.** A páxina **Legal** da web di que, cando o autor deixe de ter máis de dous terzos, non responderá do que decida a rede, porque xa non poderá impoñer nin impedir nada. O segundo non é exacto: cun terzo ou máis aínda pode impedir, e mentres controle a wallet publicadora conserva ese outro poder. A posición do autor sobre o token e a norma europea está en [O token e a lei](15-el-token-y-la-ley.md).

**E a rede podería tomar outro rumbo.** É unha hipótese, non un plan: co goberno repartido, outros poderían decidir cousas que o autor non decidiría, incluído o que se fai co token. Está explicado en [O token](02-el-token.md).

## O que esta páxina non pode asegurar

- Que o reparto vaia ser o do orzamento. É unha orientación de partida.
- Cando se cruzaría cada limiar, ou se se cruzará. Non hai calendario: non se buscan validadores, e depende do que se vaia vendo.
- Que o goberno chegue a repartirse. A rede pode quedar pequena.

Como está o reparto en cada momento si se pode ver: en **Rede** e en **Libro**.

**Seguinte:** [Ser validador](13-ser-validador.md)

# Por que existe e que defende

**Para quen é:** para quen quere entender o porqué do proxecto antes de usalo, sostelo ou criticalo.

**Que convén ter lido antes:** as páxinas da primeira parte, sobre todo [Que é webchain](01-que-es.md) e [O token](02-el-token.md).

## De onde parte

Durante un tempo calquera puido poñer en pé un sitio web propio. Hoxe publicar depende, case sempre, dunhas poucas plataformas que deciden que se ve e que desaparece, e que poden cambiar as súas condicións cando queiran.

Este proxecto parte dunha convicción do seu autor: publicar sen pedir permiso —un texto, unha ferramenta, o traballo dun grupo— é valioso, e convén que exista unha forma de facelo que non dependa da vontade dunha empresa.

Ao empezar, iso é un obxectivo e non un feito. Para publicar fan falta tokens, e case todos os ten o autor; danse gratis a quen os pide. Mentres sexa así, publicar aquí depende dunha persoa. Deixaría de depender dela na medida en que os tokens estivesen en máis mans.

Está pensado para quen aprende pola súa conta, para quen ensina, para un grupo de investigación, unha asociación ou un medio pequeno.

Por iso a rede está construída para non ter unha empresa que a controle, as súas regras son públicas e só cambian por votación. Ao principio esa votación decídea unha persoa, o autor. O final desta páxina volve sobre iso.

## Que se intenta e que non

**Inténtase** poñer en marcha unha rede repartida entre varias persoas que funcione e que calquera poida usar: comprobar se unha rede así pode ser útil e comprensible.

**Non se intenta** facer negocio. Para o autor, Oriol Egea, que o ideou e o programou, é un proxecto persoal e non profesional: os tokens que ten dáos gratis e non os vende. O programa é de código aberto: calquera pode lelo, usalo, modificalo ou montar a súa propia rede.

Non hai un plan pechado. É un proxecto persoal. Non se buscan validadores: non hai convocatoria nin condicións publicadas. Os nodos que validan son do autor e de persoas que el coñece persoalmente e que forman parte do proxecto, coas que o falou. O protocolo é aberto: calquera pode montar un nodo co programa, que é libre. Repartir o goberno da rede segue a ser un obxectivo, e faise por esa vía: cedendo stake a persoas que o autor coñece. Que suporía que o stake se repartise está en [O token](02-el-token.md).

## Por que nesta rede se pode retirar material

Sería cómodo dicir que nunha rede coma esta «nada se pode borrar». Aquí decidiuse o contrario, por dúas razóns.

**Primeira: os que sosteñen a rede son persoas, e responden.** Quen mantén un nodo entrega desde a súa máquina o que a rede aloxa, vive nalgún lugar e está suxeito ás súas leis. Se non puidese deixar de servir un contido, a única forma de cumprir unha orde sería apagar o nodo. Unha rede así só poderían sostela os que estivesen dispostos a incumprir a lei.

**Segunda: hai contidos que danan a persoas concretas**, e ese dano dura mentres o contido se serve: unha suplantación, unha campaña de acoso, datos persoais publicados sen permiso. Poder deixar de servilo é o único que o detén.

E non é un caso teórico: hoxe calquera xera unha aplicación en minutos, e unha estafa publícase coa mesma facilidade ca un blog.

O custo desta decisión é real: o mesmo mecanismo que retira unha estafa pode retirar algo lexítimo se o vota unha maioría suficiente. O resto da páxina explica que se fixo para que iso sexa difícil e quede á vista.

## Quen pode facelo: tres vías

O importante non é só que se poida, senón **quen** pode e **con canto acordo**. Hai tres vías. Cada unha alcanza máis ca a anterior e esixe, por iso, un acordo máis amplo. Ningunha está en mans dun usuario solto: un usuario non pode retirar nada; pode pedilo.

### Vía 1: quen mantén un nodo, no seu nodo

Quen mantén un nodo pode facer que o seu nodo deixe de servir un contido concreto. Decídeo só, baixo a súa responsabilidade, sen agardar por ningunha votación: porque llo esixe unha autoridade do seu país, porque alguén o avisou ou porque o viu el.

Ten que engadilo a unha lista e reiniciar o nodo. O efecto limítase ao seu nodo. Os demais seguen servindo ese contido mentres os que os manteñen ou a rede non decidan outra cousa. E é público: cada nodo mostra a lista do que bloqueou pola súa conta (en **Rede → Retiradas**).

### Vía 2: a rede retira un contido, por votación

Calquera persoa cunha wallet pode pedir que algo se retire de **toda** a rede: unha aplicación, un dato que unha aplicación gardou, un nome, un dominio ou o contido dunha operación. Ten que explicar o motivo por escrito, e deixa o depósito que fixa un axuste (agora mesmo, {{tokens:reportDeposit}}), pensado para frear as peticións en masa. Non se avisa de forma especial a quen publicou o contido: a petición é pública, como todo.

**O depósito non volve a quen pide sen ter stake**, prospere ou non a petición. Segundo as regras actuais repártese entre os primeiros vinte que voten, en proporción ao seu stake e sexa cal sexa o seu voto. Quen pide tendo stake vota ao presentala e entra nese reparto; se ninguén máis vota, recupérao enteiro. Mentres unha persoa decida soa, a esa persoa pedir unha retirada non lle custa o depósito.

Os que teñen stake votan durante un prazo (agora mesmo, {{param:flagDays}} días). A retirada apróbase con máis de dous terzos de todo o stake a favor: a mesma maioría que fai falta para cambiar unha regra. Se se aproba, ningún nodo serve xa ese contido.

Tres precisións:

- **Retirar non é borrar.** O contido deixa de mostrarse na web e nas consultas normais, pero segue na copia do libro de cada nodo, e esa copia entrégase enteira a quen a pide para poñerse ao día. Quen descargue o libro séguea vendo. Vale igual para o que alguén bloquea no seu nodo.
- **Unha retirada pódese desfacer** con outra votación, que pode pedir calquera e tamén deixa depósito. Hai unha excepción: un nome retirado quítaselle a quen o tiña, e desfacer a retirada déixao libre para alugalo outra vez; non llo devolve.
- **Retirar non toca o saldo de ningunha wallet.** Se se retira unha operación que moveu tokens, deixa de verse o seu contido; o movemento mantense.

### Vía 3: a rede borra un contido

Para o que non debe seguir existindo en ningún disco existe o borrado. A diferenza da retirada, só pode propoñelo quen ten stake suficiente para propoñer. As regras actuais esixen o 80 % de todo o stake a favor, co motivo por escrito. Cando se aproba, cada nodo elimina ese contido do seu disco e conserva só a súa pegada, que serve para comprobar que o resto do libro non cambiou. Queda ademais á vista que enderezo o escribiu, en que aplicación e cando. E a pegada, para un dato curto e adiviñable como un teléfono, permítelle a quen o sospeite comprobar cal era ([Datos persoais](16-datos-personales.md)). É irreversible, e por iso é o máis difícil de aprobar.

Só alcanza a contido de aplicacións: o seu código, un dato ou todos os datos que garda. Un nome, un dominio ou o texto dunha operación da propia rede só poden retirarse. E ten un límite práctico: non pode eliminar as copias que alguén fixese antes, nin garantir o que faga un nodo cun programa modificado.

### Se non usas a rede e algo nela te prexudica

Tes dous camiños que non esixen wallet nin tokens:

- **Escribirlle a quen mantén o nodo** polo que o viches. Pode deixar de servilo no seu nodo sen agardar por ninguén. Se publicou unha declaración coa súa forma de contacto, está ao principio da páxina **Legal** dese nodo.
- **Abrir un aviso no repositorio do proxecto** (`https://github.com/oegea/webchain`) ou escribir a `imoriol@duck.com`, describindo o contido e o motivo. O repositorio é público: non inclúas aí datos persoais.

Pedir a retirada en toda a rede si esixe unha wallet e o depósito.

### Á parte: a parada de emerxencia

Hai un cuarto mecanismo que non actúa sobre contidos: ante un fallo que se está a explotar ou un ataque en curso, a metade ou máis do stake pode deter a rede un tempo limitado (agora mesmo, {{param:haltHours}} horas). Está explicado en [Como funciona](11-como-funciona.md).

## Que non alcanzan retirar nin borrar

Retirar, borrar ou parar non poden crear tokens nin quitarlle a unha wallet o seu saldo, o seu stake ou o seu voto. Dúas precisións: se se borra unha aplicación, os tokens que tivese pasan a quen a publicou; e durante unha parada ninguén pode mover nada. E ningún pode reescribir o pasado. Cada nodo comproba a copia do libro que recibe. Rexéitaa se lle falta un saldo, un voto ou unha operación da propia rede. E se lle falta un contido, só a acepta cando o libro mesmo leva a orde de borralo. Borrar tampouco é substituír: un contido pode desaparecer, pero ninguén pode poñer outro no seu lugar.

Outra cousa son as regras mesmas. **Quen reúne máis de dous terzos do stake pode aprobar unhas regras novas, e unhas regras novas poden cambiar calquera cousa de aí en diante**, tamén como se crean ou se moven os tokens. Non hai unha imposibilidade técnica que o impida. O que protexe os demais son dúas cousas: que faga falta esa maioría e que todo cambio quede escrito e á vista. A protección que falta é que o stake estea repartido, e ao empezar non o está.

## Cando as leis non coinciden

Os nodos poden estar en países distintos, e as leis non din o mesmo en todos. O que un tribunal ordena retirar nun país pode ser unha publicación lexítima noutro.

A rede non resolve ese desacordo impoñéndolles a todos a lei máis restritiva, nin ignorándoas todas. Resólveo separando as vías. Quen mantén un nodo suxeito a esa lei bloquea o contido no seu nodo e cumpre. O resto da rede decide á parte: se non hai un acordo amplo, o contido segue dispoñible polos demais nodos.

É unha consecuencia buscada. Protexe a quen mantén o nodo, que pode cumprir a súa lei sen abandonar a rede. E protexe a quen publica, porque a decisión dun só país non abonda para que algo desapareza en todas partes.

## A posición sobre a censura

Censurar é impedir que alguén publique porque a quen ten o poder non lle gusta o que di. O autor está en contra. O deseño dificúltao de tres maneiras: retirar algo de toda a rede esixe máis de dous terzos do stake; canto máis grave é a medida, máis acordo pide; e todo queda á vista. Esas barreiras valen cando o stake está repartido. Ao empezar non o está: máis abaixo dise que supón.

**O mecanismo non fixa que motivos valen.** Decídeo en cada caso quen vota, co motivo por escrito. Dous terzos do stake poden retirar calquera contido por calquera motivo.

O que hai, ademais do mecanismo, é un criterio que o autor declara para os seus propios votos: retirar o que case todos os ordenamentos perseguen, como o terrorismo e a violencia organizada, o dano a menores, o acoso, a fraude e a exposición de datos persoais de quen non o consentiu. No discurso de odio as leis non coinciden entre países, pero o criterio do autor está decidido: mentres teña stake, votará por retiralo. É un criterio, non unha regra, e non obriga a ninguén máis.

O que o autor pensa destes límites, e o que non está disposto a soster, está en [Liberdades e límites](10b-libertades-y-limites.md).

O que limita o abuso destes mecanismos:

- **Todo é público.** Cada petición, o seu motivo, quen a presentou, quen votou e que: queda no libro.
- **Máis gravidade, máis acordo.** Máis de dous terzos para retirar; o 80 % para borrar.
- **O reversible pódese reverter.** Unha retirada desfaise con outra votación (coa excepción dos nomes).
- **Ningún lle quita a unha wallet o seu saldo, o seu stake nin o seu voto.**

**O límite do principio.** Mentres o autor teña máis de dous terzos do stake, pode aprobar unha retirada só e no acto; co 80 %, un borrado. O anterior segue valendo —todo queda á vista, e retirar non toca o saldo de ninguén—, pero o contrapeso chega cando o stake está repartido. Que tería que pasar para iso está en [Reparto e goberno](12-reparto-y-gobierno.md).

**Seguinte:** [Liberdades e límites](10b-libertades-y-limites.md)

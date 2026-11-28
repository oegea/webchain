# O token

**Para quen é:** para quen xa sabe, a grandes trazos, que é a rede e quere entender para que serve o seu token, como está repartido e quen decide.

**Que convén ter lido antes:** [Que é webchain](01-que-es.md).

## Que é: un mecanismo para regular o uso da rede

O token desta rede chámase hoxe **{{token:name}}** ({{token:symbol}}). Non é diñeiro. É a peza que permite que unha rede sen dono non se encha de lixo e que quen a sostén poida decidir sobre ela. O razoamento ten catro pasos.

**1. Algo ten que limitar canto escribe cada un.** Nunha rede aberta onde publicar non custase nada, abondaría un robot para enchela nunha tarde e saturar os ordenadores que a sosteñen.

**2. O programa non ten un dono que dea permisos.** Un servizo corrente resólveo con permisos e cotas: «a ti déixote publicar tanto». Aquí o límite é algo que cada persoa pode ter, gastar e pasar a outra sen pedir permiso. Iso é o token. Ao empezar, case todos os ten unha persoa, o autor. Danse gratis: quen quere probar a rede pídeos co botón **Pedir tokens**.

**3. Por iso usar a rede consome tokens.** Cada operación que se anota no libro consome a comisión que fixan os axustes, e dela destrúese a parte que fixa outro axuste. Publicar unha aplicación, ou alugar un nome para que sexa doado de atopar, tamén consome tokens. Quen queira asolagar a rede queda sen eles.

**4. Quen sostén a rede recibe tokens por facelo.** Quen apoia con stake un nodo que asina recibe tokens novos, na porcentaxe que fixa un axuste: con eles pode seguir usando a rede e ten de onde dar a outros. Quen mantén un nodo recibe o que non se destrúe das comisións dos bloques que propón. Quen non achega stake nin mantén un nodo non recibe nada disto.

De aí sae o segundo traballo do token, que é o importante: **decidir**. Os tokens achegados como stake determinan:

- **que nodos validan** (os que reúnen un mínimo de stake, que agora mesmo é de {{tokens:minStake}});
- **como funciona a rede**: os axustes, as regras, desde que bloque rexe unha versión nova do programa do nodo e que wallet pode publicalo, o propio nome do token;
- **que contido se retira** da rede, cando alguén o pide.

Cada persoa vota co peso do que ten **en stake**. Os tokens que están soltos nunha wallet, sen achegar, non votan.

Así que **repartir tokens é repartir o goberno**. Darlle a alguén unha cantidade grande é darlle voz e voto en como funciona a rede.

O que permite cada parte do stake, segundo as regras actuais: un terzo ou máis bloquea; a metade ou máis pode activar unha parada de emerxencia; máis de dous terzos decide; o 80 % ou máis pode borrar contido. O detalle está en [Reparto e goberno](12-reparto-y-gobierno.md).

## O que «vale» un token

O que vale é o que permite: **usar a rede** e **pesar nas súas decisións**. Con iso hai que ler todo o demais:

- O que **arrisca** quen achega stake a un nodo que fai trampa non é diñeiro: é unha parte da súa capacidade de usar a rede e do seu voto.
- O que **recibe** quen achega stake, o mesmo: máis voto e, cos axustes de hoxe, marxe folgada para usar a rede.
- O que **recibe** quen proba a rede é o que precisa para poder usala.

## O token non se vende: dáse gratis

**Non se vende.** Ninguén o ofrece a cambio de diñeiro nin de ningunha outra contraprestación, e non ten prezo. Para o autor é un proxecto persoal, non profesional: os tokens que ten dáos gratis, cos mecanismos que describe esta páxina (cantidades pequenas para probar, que a rede entrega soa a quen as pide; restricións técnicas nas cesións de stake).

**O que está á vista.** A quen lle enviou tokens o autor, cantos e con que restrición está no libro.

**O token é de quen o ten.** Coas regras actuais, só quen ten un token pode movelo. Se un terceiro ofrecese o token pola súa conta, faríao sen relación con este proxecto, e as obrigas que a norma impón por facelo serían súas. Como se sitúa o token fronte á norma europea está en [O token e a lei](15-el-token-y-la-ley.md).

**Se o goberno se repartise.** Se o stake se repartise ata que o autor xa non decidise só, as decisións sobre a rede serían dos que entón gobernasen. Repartir o goberno para que a rede sexa máis robusta implica aceptar que outros decidan outra cousa. Mentres o autor conservase un terzo ou máis do stake, tampouco se decidiría sen el ([Reparto e goberno](12-reparto-y-gobierno.md)).

## Cantos tokens naceron e a quen foron

Unha rede deste tipo créase dunha vez. Nese instante o programa pon todos os tokens iniciais nunha soa wallet: a de quen crea a rede, que se chama **wallet fundadora**. Nesta rede, quen a creou é o autor, Oriol Egea.

O programa, se non se lle indica outra cousa, crea **100.000.000** de tokens. Quen crea a rede pode escoller outra cifra nese momento. Esa cifra inicial queda escrita no primeiro bloque; a partir de aí o total sobe co rendemento e baixa co que se destrúe.

Cantos existen hoxe, cantos están en stake e de quen cambia con cada bloque, e por iso non está escrito aquí. Está na web: **Libro** mostra de onde saíron e a onde foron os tokens, e **Rede** mostra cada nodo con quen lle achegou stake e canto.

Explícao con detalle [Como se obteñen, se xeran e se destrúen](03-como-se-obtienen.md).

## Quen decide

**Mentres o autor teña máis de dous terzos do stake, decide el.** Pode cambiar calquera regra sen preguntar a ninguén, e as súas propostas aplícanse no momento en que as presenta. Ao principio vota el. Por que empeza así está en [Que é webchain](01-que-es.md).

Dúas consecuencias:

- **Case todo o rendemento vai a quen ten case todo o stake, e case todas as comisións ao nodo que o reúne.** Ao empezar, as dúas cousas son do autor. Iso cambia na mesma medida en que o stake se cede e outros nodos validan.
- **O rendemento non reparte o goberno: consérvao.** Como rende en proporción ao que cadaquén ten, quen ten máis recibe máis. Para que o goberno cambie de mans hai que ceder stake; non ocorre só.

A forma de que deixe de decidir só non precisa ningún mecanismo especial: consiste en ceder tokens a outras persoas para que os acheguen como stake. Cada cesión queda anotada no libro.

Hai ademais un poder que non depende do stake: **a wallet publicadora**, a que publica o programa que instalan sós os nodos. Ponna o autor, e unha votación de quen teña o stake pode quitala. Explícase en [Que é webchain](01-que-es.md) e, cos seus riscos, en [Como funciona](11-como-funciona.md).

## Non hai un plan pechado

Ninguén sabe como será isto dentro duns anos, e esta páxina non o predí. O que se pode dicir é como é: un proxecto persoal. Non se buscan validadores: non hai convocatoria nin condicións publicadas. Os nodos que validan son do autor e de persoas que el coñece persoalmente e que forman parte do proxecto, coas que o falou. O protocolo é aberto: calquera pode montar un nodo co programa, que é libre. Repartir o goberno da rede segue a ser un obxectivo, e faise por esa vía: cedendo stake a persoas que o autor coñece.

O que segue (as restricións e o orzamento) son as ferramentas e a orientación con que se empeza.

## Tokens con restrición: unha ferramenta con varios usos

A rede permite enviar tokens **cunha restrición** que as propias regras fan cumprir. Hai dúas, e cada envío leva unha soa. Chámanse igual que na web:

- **«Non se pode transferir»**, ata unha data. Os tokens son de quen os recibe, pero ata esa data non pode envialos nin gastalos. **Si pode achegalos como stake**, e entón votan.
- **«Obrigado a stake»**, ata unha data. Os tokens chegan xa en stake, no nodo que indica quen os cede, e votan desde que se aceptan. Quen os recibe pode levalos a outro nodo (o movido queda un prazo «en tránsito» antes de poder moverse outra vez), pero non pode sacalos do stake ata a data. Mentres estean nun nodo corren o seu risco: se ese nodo fai trampa, pérdese a parte que fixe a penalización.

**Para que serve.** Non hai un só motivo; é un conxunto. Algúns:

- **Ceder stake por tramos**: unha parte vence cada ano, en vez de todo de golpe.
- **Apartar un fondo para o futuro** (a reserva) que, coas regras actuais, ninguén pode gastar antes de tempo, tampouco o autor.
- **Comprometerse un mesmo á vista de todos**: calquera pode comprobar no libro que eses tokens non poden moverse ata unha data.
- **Seguridade**: se che rouban a chave, os tokens con restrición non poden enviarse a outra wallet mentres dure o prazo.
- **Manter a rede pequena ao principio**: que o peso nas decisións non cambie de mans máis á présa do que se pode acompañar. Por exemplo: o autor cédelles stake a persoas que coñece e estas pásanllo axiña a descoñecidos con outra idea da rede. Estarían no seu dereito, pero sería prematuro mentres o proxecto é pequeno.
- **Que o token siga servindo para o que serve**: se de golpe circulasen moitos tokens libres, deixarían de limitar o uso.

As cantidades pequenas para usar e probar a rede non levan restrición.

Unha restrición non é unha forma de reter para sempre: cada tramo que vence deixa libres eses tokens, e ceder stake é xusto a maneira de que o goberno pase a outros.

**Como funciona**, segundo as regras actuais:

- **Ninguén pode impoñerche unha restrición.** Unha cesión con restrición queda pendente de que a aceptes (a web móstraa en **Cesións pendentes**): os tokens saen de quen cede e quedan apartados ata que ti a aceptas (e entón empeza a contar o prazo), a rexeitas, ou quen a fixo a anula. Aceptar é unha operación: precisas saldo libre para a súa comisión.
- **Unha vez aceptada, non existe ningunha operación que a desfaga.** Nin quen cedeu nin ninguén pode recuperar os tokens, nin acurtar ou alongar o prazo. Cambiar iso esixiría aprobar unhas regras novas, con máis de dous terzos do stake e á vista de todos.
- **O que ten restrición non está no teu saldo.** Gárdase á parte, de modo que nin unha comisión nin un pagamento poden tocalo.
- **O rendemento é libre.** O que rendan eses tokens estando en stake vai ao teu saldo normal.
- **Ao vencer o prazo** deixan de estar suxeitos á condición: o que estea en stake pasa a ser stake corrente, e o que estea parado pasa ao teu saldo co botón **Liberar o que xa venceu**.
- As regras actuais fixan un mínimo de 100 tokens por envío con restrición e un prazo máximo de 3.650 días (dez anos).

A garantía que isto lles dá aos demais é tan forte como difícil sexa cambiar as regras, e iso depende de como estea repartido o stake.

## O orzamento: unha orientación de partida

Isto **non é unha regra, nin un compromiso, nin un plan con datas**. É a orientación con que o autor empeza a repartir os tokens iniciais, e pode cambiar segundo se vaia vendo. O que de feito faga queda no libro.

As porcentaxes son sempre **do total de tokens**: un 10 % son 10 millóns. O stake para outras persoas non leva cifra: non é unha cota nin unha convocatoria. É para persoas que o autor coñece persoalmente, e fálase con cada unha.

| Parte do total | Tokens | Para que | Como |
| --- | --- | --- | --- |
| 60 % | 60.000.000 | O autor, en stake sobre o primeiro nodo | Con restrición «obrigado a stake», en varios envíos que vencen en anos distintos. |
| 10 % | 10.000.000 | Reserva | Nunha wallet á parte do autor, «non se pode transferir» durante anos. |
| 3 % | 3.000.000 | Tokens para probar a rede | Cantidades pequenas, libres, gratis: van ao fondo de entregas, do que saen co botón **Pedir tokens**. |
| 2 % | 2.000.000 | O autor, libres | Comisións e o día a día. |
| Sen cifra | — | Stake para persoas que o autor coñece | En stake; normalmente cunha restrición técnica e por tramos. |

**O stake que se lles cede a outras persoas.** Cédeselles a persoas que o autor coñece persoalmente e que forman parte do proxecto, falándoo con elas. Non hai convocatoria, nin condicións nin cantidades publicadas. Quen o recibe non dá nada a cambio e decide que facer con el. O token cedido pode levar unha restrición técnica («non se pode transferir», ou «obrigado a stake» durante un prazo): é unha propiedade deses tokens.

**A reserva é do autor e xestiónaa el.** A restrición «non se pode transferir» impídelle gastala ou enviala antes de tempo. Non lle impide achegala como stake, e entón vota con ela.

### Coidado ao ler a táboa: son porcentaxes de tokens, non de votos

É doado ver «60 %», lembrar que fan falta máis de dous terzos (66,7 %) para decidir, e concluír que con este reparto o autor deixa de decidir só. **Non é así.** Só votan os tokens que están en stake: a reserva (mentres non se achegue), o que se dá para probar a rede e o libre do autor non votan. O que conta é que parte **do stake** ten cada quen.

A conta é sinxela. O autor decide só mentres teña máis de dous terzos do stake, é dicir, mentres o stake de todas as demais persoas xuntas non chegue á metade do seu:

```
En stake, do autor:                               60.000.000

Stake das demais persoas, xuntas:
  menos de 30.000.000   → o autor ten máis de dous terzos: segue decidindo só,
                          e as demais, xuntas, non poden frealo
  30.000.000 ou máis    → 60 de 90 = 66,7 %: xa non é «máis de dous terzos».
                          O autor deixa de decidir só, e as demais, xuntas, poden bloquear
```

Se o autor achega ademais a reserva, vota con 70 millóns, e as demais persoas terían que reunir 35.

**Que tería que pasar para que deixase de decidir só?** Que a súa parte do stake baixe a dous terzos ou menos: que o stake que lles ceda a outras persoas, para que o acheguen elas, chegue á metade do que el conserve. Non hai data para iso, nin se promete.

Que ocorre en cada paso está en [Reparto e goberno](12-reparto-y-gobierno.md).

## Tokens para quen proba a rede

Os tokens si se poden conseguir, e sen falar con ninguén. Quen queira probar a rede pídeos co botón **Pedir tokens** da web, e a rede entrégallos no acto: unha cantidade pequena, a mesma para calquera que a pida. É gratis e sen condicións: pedir non custa comisión, non se pide ningún dato, non se pregunta para que se queren e non se agarda nada a cambio.

Non son un pagamento por un traballo nin levan restrición. Serven para probar: publicar unha aplicación, alugar un nome, facer unhas cantas operacións.

**Como funciona:**

- **Saen dun fondo de entregas**, non da wallet de ninguén. Dótao quen quere, cunha operación corrente (na web, **Libro → Subministración → Dotar o fondo de entregas**). Segundo as regras actuais, o dotado non se recupera.
- **Canto e cada canto son dous axustes** que vota o stake. Agora mesmo, a rede entrega {{tokens:handoutAmount}} cada {{param:handoutHours}} horas. Se a cantidade é 0, a rede non entrega e o botón non aparece.
- **É unha entrega por intervalo para toda a rede**, non unha por wallet: lévaa a primeira petición que chega. Se a deste intervalo xa se fixo, ou se o fondo non ten abondo, o botón queda apagado e a web di por que e, no primeiro caso, desde cando se pode volver pedir.
- **A rede non mira quen pide** nin escolle a quen entrega.
- **Queda á vista.** Cada dotación e cada entrega é un movemento do libro, e **Libro → Subministración** mostra canto hai no fondo, canto se entregou e en cantas veces.

**Como se piden:** crea unha wallet (explícao [Primeiros pasos](05-primeros-pasos.md)) e preme **Pedir tokens** en **Inicio**. A quen crea a súa primeira wallet, a web propónllo ao rematar.

Non se buscan validadores: non hai convocatoria nin condicións publicadas. Os nodos que validan son do autor e de persoas que el coñece persoalmente e que forman parte do proxecto, coas que o falou. O protocolo é aberto: calquera pode montar un nodo co programa, que é libre. O autor pode cederlles stake a esas persoas, normalmente cunha restrición técnica. Que é validar e que implica está en [Ser validador](13-ser-validador.md).

**Seguinte:** [Como se obteñen, se xeran e se destrúen](03-como-se-obtienen.md)

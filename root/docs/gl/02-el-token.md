# O token

**Para quen é:** para quen xa sabe, a grandes trazos, que é a rede e quere entender para que serve o seu token, como está repartido e quen decide.

**Que convén ter lido antes:** [Que é webchain](01-que-es.md).

## Que é: un mecanismo para regular o uso da rede

O token desta rede chámase hoxe **{{token:name}}** ({{token:symbol}}). Non é diñeiro. É a peza que permite que unha rede sen dono non se encha de lixo e que quen a sostén poida decidir sobre ela. O razoamento ten catro pasos.

**1. Algo ten que limitar canto escribe cada un.** Nunha rede aberta onde publicar non custase nada, abondaría un robot para enchela nunha tarde e saturar os ordenadores que a sosteñen.

**2. O programa non ten un dono que dea permisos.** Un servizo corrente resólveo con permisos e cotas: «a ti déixote publicar tanto». Aquí o límite é algo que cada persoa pode ter, gastar e pasar a outra sen pedir permiso. Iso é o token. Ao empezar, case todos os ten unha persoa, o autor, e por iso hoxe hai que pedirllos a el; a medida que os ceda, haberá máis persoas que poidan dar.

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

## Prezo, venda, e se isto é un negocio

Esta é a pregunta que se fai calquera que lea con atención, así que vai enteira.

**O que o autor afirma de si mesmo.** Os tokens que ten dáos sen pedir nada a cambio. No estado inicial da rede, el non vende tokens. Para el é un proxecto persoal, non profesional, e non recibe nada a cambio. A quen enviou tokens, cantos e con que restrición está no libro. Que non recibiu nada a cambio é o que el afirma: un pagamento feito fóra da rede non deixa rastro nela.

**O que o autor non controla.** Coas regras actuais, só quen ten un token pode movelo, e o que acorde con outra persoa fóra da rede non o ve nin o pode desfacer ninguén. Se alguén decide vender os seus, é a súa decisión, e pode ter consecuencias legais para esa persoa: quen ofreza o token ao público ten que cumprir a lei que lle toque ([O token e a lei](15-el-token-y-la-ley.md)). Por iso «o token non ten prezo» describe o presente e non é unha promesa: non depende do autor. Se alguén che propón comprar ou vender tokens desta rede, ou che promete unha rendibilidade, non actúa en nome do autor.

**Unha hipótese.** Non é un plan nin unha declaración de intencións; é o que se segue de repartir o goberno. Se a rede medrase e o stake se repartise ata que o autor xa non decidise só, a rede podería tomar outro rumbo: que haxa quen ofreza o token a cambio de diñeiro, que os nodos executen versións do programa que non sexan as do autor, que o mantemento pase a outra persoa. Sería unha decisión dos que entón gobernasen, non do autor, e quen ofrecese o token tería que cumprir a lei que lle toque. Repartir o goberno para que a rede sexa máis robusta implica aceptar que outros decidan outra cousa. Nese escenario o autor xa non decidiría só; mentres conservase un terzo ou máis do stake, tampouco se decidiría sen el ([Reparto e goberno](12-reparto-y-gobierno.md)).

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

Ninguén sabe como será isto dentro duns anos, e esta páxina non o predí. O que se pode dicir é como empeza: con pouco uso, case de uso persoal, aberta a coñecidos. Pode quedar así. Ou medrar, se alguén quere unirse voluntariamente como validador. Ou o que se vaia vendo.

O que segue (as restricións e o orzamento) son as ferramentas e a orientación con que se empeza.

## Tokens con restrición: unha ferramenta con varios usos

A rede permite enviar tokens **cunha restrición** que as propias regras fan cumprir. Hai dúas, e cada envío leva unha soa. Chámanse igual que na web:

- **«Non se pode transferir»**, ata unha data. Os tokens son de quen os recibe, pero ata esa data non pode envialos nin gastalos. **Si pode achegalos como stake**, e entón votan.
- **«Obrigado a stake»**, ata unha data. Os tokens chegan xa en stake, no nodo que indica quen os cede, e votan desde que se aceptan. Quen os recibe pode levalos a outro nodo (o movido queda un prazo «en tránsito» antes de poder moverse outra vez), pero non pode sacalos do stake ata a data. Mentres estean nun nodo corren o seu risco: se ese nodo fai trampa, pérdese a parte que fixe a penalización.

**Para que serve.** Non hai un só motivo; é un conxunto. Algúns:

- **Ceder a un validador por tramos**: unha parte vence cada ano, en vez de todo de golpe.
- **Apartar un fondo para o futuro** (a reserva) que, coas regras actuais, ninguén pode gastar antes de tempo, tampouco o autor.
- **Comprometerse un mesmo á vista de todos**: calquera pode comprobar no libro que eses tokens non poden moverse ata unha data.
- **Seguridade**: se che rouban a chave, os tokens con restrición non poden enviarse a outra wallet mentres dure o prazo.
- **Manter a rede pequena ao principio**: que non cambie de mans máis á présa do que se pode acompañar. Dous casos que o autor ten presentes. Un: cede peso a persoas de confianza e estas pásanllo axiña a descoñecidos con outra idea da rede; estarían no seu dereito, pero sería prematuro mentres o proxecto é pequeno. Outro: alguén con tokens libres empeza a vendelos, ou publica unha aplicación para vendelos, mentres o autor aínda decide só. Iso afectaríalle a el: unha venda feita por outro podería atribuírselle, e poñería en dúbida a gratuidade na que se apoia a súa posición legal ([O token e a lei](15-el-token-y-la-ley.md)).
- **Que o token siga servindo para o que serve**: se de golpe circulasen moitos tokens libres, deixarían de limitar o uso.

As cantidades pequenas para usar e probar a rede non levan restrición.

Unha restrición non é unha forma de reter para sempre: cada tramo que vence deixa libres eses tokens, e ceder stake é xusto a maneira de que o goberno pase a outros.

**Como funciona**, segundo as regras actuais:

- **Ninguén pode impoñerche unha restrición.** Un envío con restrición é unha oferta: os tokens saen de quen cede e quedan apartados ata que ti a aceptas (e entón empeza a contar o prazo), a rexeitas, ou quen a fixo a anula. Aceptar é unha operación: precisas saldo libre para a súa comisión.
- **Unha vez aceptada, non existe ningunha operación que a desfaga.** Nin quen cedeu nin ninguén pode recuperar os tokens, nin acurtar ou alongar o prazo. Cambiar iso esixiría aprobar unhas regras novas, con máis de dous terzos do stake e á vista de todos.
- **O que ten restrición non está no teu saldo.** Gárdase á parte, de modo que nin unha comisión nin un pagamento poden tocalo.
- **O rendemento é libre.** O que rendan eses tokens estando en stake vai ao teu saldo normal.
- **Ao vencer o prazo** deixan de estar suxeitos á condición: o que estea en stake pasa a ser stake corrente, e o que estea parado pasa ao teu saldo co botón **Liberar o que xa venceu**.
- As regras actuais fixan un mínimo de 100 tokens por envío con restrición e un prazo máximo de 3.650 días (dez anos).

A garantía que isto lles dá aos demais é tan forte como difícil sexa cambiar as regras, e iso depende de como estea repartido o stake.

## O orzamento: unha orientación de partida

Isto **non é unha regra, nin un compromiso, nin un plan con datas**. É a orientación con que o autor empeza a repartir os tokens iniciais, e pode cambiar segundo se vaia vendo. O que de feito faga queda no libro.

As porcentaxes son sempre **do total de tokens**: un 5 % son 5 millóns.

| Parte do total | Tokens | Para que | Como |
| --- | --- | --- | --- |
| 60 % | 60.000.000 | O autor, en stake sobre o primeiro nodo | Con restrición «obrigado a stake», en varios envíos que vencen en anos distintos. |
| 20 % | 20.000.000 | Validadores iniciais | En stake nos seus propios nodos; seguramente con restrición e por tramos, segundo o caso. |
| 10 % | 10.000.000 | Reserva | Nunha wallet á parte do autor, «non se pode transferir» durante anos. |
| 5 % | 5.000.000 | Validadores que cheguen máis tarde | Do mesmo modo. |
| 3 % | 3.000.000 | Quen probe a rede | Cantidades pequenas, libres, a cambio de nada. |
| 2 % | 2.000.000 | O autor, libres | Comisións e o día a día. |

**O que recibiría un validador.** Non hai unha cifra fixada: como moito, da orde dun 5 % ou un 10 % do total, e segundo se vaia vendo; seguramente con restrición e por tramos. Non é unha oferta: fálase caso a caso. Cos axustes de hoxe, o que rende un stake así dá para usar a rede con folgura.

**O equilibrio.** O que se lle cede a quen valida é unha cantidade grande, con restrición. O que se lle dá a quen proba é pouco, e libre.

**A reserva é do autor e xestiónaa el.** A restrición «non se pode transferir» impídelle gastala ou enviala antes de tempo. Non lle impide achegala como stake, e entón vota con ela.

### Coidado ao ler a táboa: son porcentaxes de tokens, non de votos

É doado ver «60 %», lembrar que fan falta máis de dous terzos (66,7 %) para decidir, e concluír que con este reparto o autor deixa de decidir só. **Non é así.** Só votan os tokens que están en stake. O cálculo, supoñendo que o reparto fose exactamente o da táboa:

```
Tokens en total:                       100.000.000

En stake, do autor:                     60.000.000
En stake, dos validadores iniciais:     20.000.000
En stake, en total:                     80.000.000   ← sobre isto vótase

Non están en stake e non votan:         20.000.000   (reserva, validadores posteriores,
                                                      usuarios, e o libre do autor)

Parte do voto do autor:     60 de 80 = 75 %   → máis de dous terzos: segue decidindo só
Parte dos validadores:      20 de 80 = 25 %   → menos dun terzo: xuntos non poden frealo
```

Cando ademais acheguen stake os validadores posteriores: 60 de 85, o 70,6 %. Segue sendo máis de dous terzos. E se o autor achega a reserva: 70 de 90, o 77,8 %.

**Que tería que pasar para que deixase de decidir só?** Que a súa parte do stake baixe a dous terzos ou menos. Con 80 millóns en stake, tería que pasar a outras persoas, para que os acheguen elas, algo máis de 6,66 millóns (6.666.667 tokens) **dos seus propios 60**. Non hai data para iso, nin se promete.

Que ocorre en cada paso está en [Reparto e goberno](12-reparto-y-gobierno.md).

## Tokens para quen proba a rede

Unha parte do orzamento é para dar cantidades pequenas e libres a quen probe a rede: publicar unha aplicación, alugar un nome, facer unhas cantas operacións. A rede empeza con pouco uso, case persoal, aberta a coñecidos; quen queira probala pode escribirlle ao autor, e el decide caso a caso.

Danse **a cambio de nada**: sen pedir diñeiro e sen prometer diñeiro. Non son un pagamento por un traballo. Para recibilos só fai falta un enderezo: a rede non pide correo, nome nin ningún outro dato.

**A quen pedilos:** ao autor, por correo a `imoriol@duck.com` ou en `https://github.com/oegea/webchain`. Abonda con enviar o teu enderezo, o que empeza por `w`. Como crealo, e que ter en conta ao pedilos, está en [Primeiros pasos](05-primeros-pasos.md).

A quen lle guste o proxecto e queira manter un nodo pódeselle ofrecer participar como validador. O autor tampouco o presenta como un pagamento: é stake, que serve para que o nodo valide (o mínimo é hoxe de {{tokens:minStake}}) e, sobre todo, dá voto na rede (ver [Ser validador](13-ser-validador.md)).

**Seguinte:** [Como se obteñen, se xeran e se destrúen](03-como-se-obtienen.md)

# Seguridade do proxecto: como se puxo a proba e como avisar dun fallo

**Para quen é:** para quen quere saber canto pode fiarse do programa, e para quen atopou un fallo e quere avisar.

**Que convén ter lido antes:** [Como funciona a rede](11-como-funciona.md).

## O método: roldas de ataque independentes

Quen escribe un programa proba o que se lle ocorre. Un atacante proba o que non se lle ocorreu a quen o escribiu. Por iso as probas propias non abondan.

O método que se seguiu aquí é repetir **roldas de ataque**. En cada rolda, un revisor que non escribiu o código e non coñece os arranxos anteriores máis que polos documentos recibe un encargo: romper a rede e demostralo. Convén dicir que é ese revisor: na práctica, **un axente de intelixencia artificial novo en cada rolda**, sen memoria das anteriores. Non é unha auditoría dunha empresa especializada nin dunha persoa externa.

Cada rolda segue os mesmos pasos:

1. O código conxélase mentres dura. O revisor traballa en só lectura, levanta os seus propios nodos e ataca.
2. Entrega un informe: cada fallo atopado, a súa gravidade e o guión que o demostra (un programa pequeno que reproduce o ataque paso a paso). Distingue o demostrado do sospeitado, e di que non chegou a probar.
3. Cada fallo grave reprodúcese antes de dalo por certo.
4. Corríxese buscando a causa de fondo, non tapando o caso concreto. Se o arranxo de fondo é demasiado grande, non se disfraza: anótase como límite coñecido.
5. Cada fallo corrixido deixa unha proba que reproduce o ataque, e o guión do atacante vólvese executar contra o arranxo.
6. Escríbese que fallou, por que se puido abusar, por que non se viu antes e como pode repetirse. E lánzase a rolda seguinte, cun revisor novo.

Considérase **grave** o que permita crear ou destruír tokens, roubar ou conxelar tokens doutro, descadrar a contabilidade, saltar un prazo, falsear unha votación, parar a rede ou un nodo con pouco custo, facer que nodos honrados calculen resultados distintos, ou bloquear as operacións doutros.

Ademais das roldas, o proxecto ten unha batería de probas automáticas que inclúe unha rede real de catro nodos.

## Cantas roldas e que atoparon

Cando se escribiu esta páxina (novembro de 2026), o repositorio documentaba **dezaoito roldas**. Que saíu delas:

- **As primeiras roldas atoparon fallos graves, e algúns críticos.** Entre eles: unha forma de crear tokens da nada; varias formas de parar a rede enteira sen ter stake e case sen custo; casos en que dous nodos honrados calculaban resultados distintos; e unha forma de anular a penalización por dobre sinatura.
- **Varias roldas romperon o arranxo da rolda anterior.** É o dato máis incómodo e o máis útil: durante un tramo longo, cada corrección que consistía en subir un límite ou tapar o campo sinalado caía na rolda seguinte. Aguantaron as correccións que cambiaron o deseño.
- **A rolda 11 foi a primeira sen fallos graves. A 12, pensada para confirmalo, non o confirmou**: atopou unha porta que ninguén mirara (o ficheiro adxunto a unha operación), con dous fallos críticos.
- **A rolda 14 pechou a primeira versión** sen fallos graves. Non atopou forma de que alguén sen stake cree ou roube tokens, pare a rede ou escriba no libro sen pagar.
- **As roldas 15 a 18 cubriron o engadido despois**: as chaves cifradas do nodo, as ordes para operalo, a app do Ledger e a actualización automática. A 15 atopou tres problemas graves (dous nas ferramentas de quen mantén un nodo e un na instalación da app do Ledger, que afectaba ao ordenador do usuario) e ningún no que asina o aparello. A 16 atopou que o arranxo da 15 abría a porta a unha dobre sinatura, e outro fallo grave nas ferramentas do nodo. A 17 atopou dous fallos graves máis en arranxos recentes: o bloqueo que impide arrincar dúas veces o mesmo nodo seguía tendo un oco, e o Ledger podía asinar unha proposta mostrando distinto un dato con efecto. Os dous corrixíronse. Na actualización automática a 17 non atopou nada grave, aínda que traballou en boa parte lendo o código, o que non equivale a confirmalo. A 18, xa executando, tampouco atopou nada grave nela.

Os fallos agrúpanse en sete familias, que o proxecto usa agora como lista de comprobación:

1. Fiarse dun dato que escolle o adversario.
2. Impoñerlle algo a un terceiro sen o seu consentimento.
3. Usar o cómputo como arma: facer que a operación doutro esgote o seu tope.
4. Arranxar unha cousa e abrir outra.
5. Corrixir un dato derivado ao lelo, despois de ter cambiado aquilo do que depende.
6. Avisar dun problema en vez de impedilo.
7. Aceptar un dato dun tipo distinto do esperado.

O detalle de cada rolda está en `docs/seguridad-lecciones.md`, o método en `COMO_PROBAR_SEGURIDAD.md` e o que queda sen resolver en `PENDIENTES.md`, os tres no repositorio.

## Que non garante todo isto

- **Non demostra que non queden fallos.** Dezaoito roldas nas que case cada unha atopou algo din sobre todo que a seguinte pode atopar máis. O criterio con que se pechou a primeira versión non foi «cero fallos», que non se alcanza nunca, senón este: unha rolda na que ninguén sen stake consegue roubar, crear tokens, parar a rede nin escribir sen pagar. Desde entón, a regra é facer unha rolda cando cambia o núcleo, o nodo, o intérprete que executa as aplicacións ou as regras. Non todo o engadido a tivo xa.
- **Non din nada do que pode facer quen ten maioría de stake.** As roldas buscan o que pode facer alguén **sen** esa maioría. O que pode facer quen a ten (cambiar as regras) non é un fallo: é o deseño, e está explicado en [Reparto e goberno](12-reparto-y-gobierno.md).
- **Non é unha auditoría externa.** Ninguén alleo ao proxecto revisou o código de forma profesional.
- **Case todo se probou nunha soa máquina.** Non se viu como se comportan máquinas de distinto tipo executando o mesmo libro.
- **Non hai uso real.** Unha rede con poucas persoas non ensina o que ensina unha con moitas.
- **Hai pezas menos probadas ca outras.** A actualización automática é a máis delicada; a app do Ledger probouse nun único aparello físico; e o visor que mostra esta documentación (o conversor que a pasa a páxina web) e os últimos cambios da web están pendentes da súa rolda.
- **Hai límites coñecidos sen resolver**, resumidos en [Como funciona](11-como-funciona.md).

A conclusión do propio proxecto é esta: software experimental, razoable para unha rede pequena cuxos tokens hoxe non teñen valor monetario, e non para diñeiro de verdade.

## Como avisar dun fallo de seguridade

Se atopas algo que cres que é un fallo de seguridade, agradécese moito que avises.

**Onde.**

- Por correo, a `imoriol@duck.com`. É a vía axeitada para o delicado, porque é privada.
- Por GitHub, no repositorio `https://github.com/oegea/webchain`. Ten en conta que o que escribas aí é público.

**Agradécese que non o publiques antes de avisar.** Se o fallo permite facer dano (mover fondos alleos, parar a rede, executar algo nun nodo), escribir primeiro en privado dá marxe para corrixilo antes de que alguén o aproveite. É unha petición, non unha condición: ti decides.

**Que incluír no aviso.**

- **Que atopaches**, nunha ou dúas frases, e a que parte afecta (o nodo, as regras, a web, a app do Ledger, a actualización automática).
- **Que permite facer** e quen podería facelo: fai falta ter stake?, canto custa?
- **Como reproducilo**: os pasos, e se o tes, o guión ou a operación exacta.
- **Onde o probaches**: nunha rede propia na túa máquina, ou na rede en marcha. O recomendable é o primeiro: montar unha rede local é cuestión de dúas ordes (están en [a guía para desenvolvedores](20-desarrolladores.md)), e así non afectas a ninguén.
- **Con que versión** do programa: a que mostra o nodo, ou o identificador do cambio no repositorio.
- **Que viches e que só sospeitas.** As dúas cousas serven, pero convén distinguilas.
- Se queres que se te mencione ao corrixilo, e como.

Non inclúas datos persoais de terceiros nin chaves reais.

Ten presente que o proxecto manténo unha persoa: non hai un equipo de garda nin un programa de recompensas, e a resposta pode tardar.

Se o que queres avisar non é un fallo do programa senón **un contido** que non debería estar na rede, o camiño é outro: a petición de retirada, explicada en [Por que existe e que defende](10-valores.md).

**Seguinte:** [O token e a lei](15-el-token-y-la-ley.md)

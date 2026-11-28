# Primeiros pasos

**Para quen é:** para quen quere usar a rede por primeira vez: crear unha wallet, conseguir tokens, usar unha aplicación, enviar, achegar stake, cobrar o rendemento e votar.

**Que convén ter lido antes:** [Seguridade práctica](04-seguridad-practica.md). Para achegar stake e votar, tamén [Como se obteñen os tokens](03-como-se-obtienen.md).

Os nomes en **negra** son os que aparecen na web en galego cando se escribiu esta páxina. A web cambia co tempo (os seus textos tamén se aproban por votación), así que algún botón pode chamarse distinto cando leas isto; o percorrido é o mesmo.

## A onde ir

A web da rede está en **{{site:url}}**. Se estás a ler isto dentro desa web, xa estás aí: é o enderezo web que ves na barra do navegador.

Ese é o enderezo web dun nodo. Hai outros, e calquera deles mostra a mesma web e os mesmos datos (salvo o que cada un decidise non mostrar no seu).

Non hai que instalar nada. Arriba verás o menú **Inicio · Apps · Nomes · Libro · Rede**.

Podes mirar sen wallet: abrir aplicacións, consultar o **Libro**, ver os validadores en **Rede**. A wallet fai falta cando queiras que algo quede anotado.

## 1. Crear unha wallet

1. En **Inicio**, preme **Crear a miña wallet · 1 minuto**.
2. **A túa frase de recuperación.** Aparecen 24 palabras. Apúntaas en papel, en orde. Marca **Apunteinas. Sei que ninguén lexítimo mas vai pedir nunca.** e preme **Xa as teño**.
3. **Comprobemos que as tes.** A web pídeche dúas das palabras, polo seu número. Escríbeas e preme **Comprobar**.
4. **Crea o teu contrasinal mestre.** Escríbeo dúas veces (mínimo 8 caracteres). Nesa mesma pantalla aparecen tres símbolos: é o teu **selo**. Lémbraos: sairán cada vez que a web che pida o contrasinal.
5. **A túa wallet está lista.** Ves o teu enderezo: un texto que empeza por `w`. Preme **Empezar**.

Se xa tes unha wallet desta rede, no primeiro paso preme **Xa teño unha** e escolle como traela: **As miñas 24 palabras de recuperación**, **Unha chave privada**, **Un ficheiro de copia (.json)** ou **Un Ledger (Nano S Plus)**.

## 2. Conseguir os teus primeiros tokens

Unha wallet acabada de crear está baleira. O token non se vende: dáse gratis. Hai dúas maneiras de conseguir os primeiros.

**Pedilos á rede.** É gratis e sen condicións: non custa comisión, non hai nada que cubrir e non se agarda nada a cambio.

1. En **Inicio**, busca o recadro **Pedir tokens**. Di canto entrega a rede e cada canto (agora mesmo, {{tokens:handoutAmount}} cada {{param:handoutHours}} horas, como moito, entre todas as wallets). Se acabas de crear a túa primeira wallet, a web proponcho alí mesmo, na pantalla **A túa wallet está lista**.
2. Preme **Pedir tokens**. A petición asínaa a túa wallet.
3. Nuns segundos verás o aviso do que recibiches, o saldo en **A túa wallet** e o movemento en **A túa actividade**.

A rede fai unha entrega por intervalo para todas as wallets, e lévaa a primeira petición que chega. Se o botón está apagado, o recadro di por que: a entrega deste intervalo xa se fixo (e desde cando se pode volver pedir), ou o fondo de entregas non ten tokens abondos. Se a cantidade que entrega a rede é 0, o recadro non aparece: a web diche **A túa wallet está baleira.** e proponche **Ver o meu enderezo**. Como funciona está en [O token](02-el-token.md).

**Que chos envíe alguén que xa teña.**

1. En **Inicio**, no recadro **A túa wallet**, preme **Recibir**.
2. Copia o enderezo que aparece. É público: non dá acceso a nada.
3. Dállo a quen che vaia enviar tokens. Cando cheguen, verás o saldo en **A túa wallet** e o movemento en **A túa actividade**.

Ten en conta:

- **Quen che envía tokens sabe que ese enderezo é teu**, e todo o que faga ese enderezo é público. Se che importa, recibe cunha wallet e usa despois outra.
- **Sen tokens** podes facer todo o que non os precisa: abrir aplicacións e consultar o **Libro** e a **Rede**.

**Se che envían tokens cunha restrición**, non chegan ao teu saldo: aparecen en **Cesións pendentes**, coa condición, o prazo e os botóns **Aceptar** e **Rexeitar**. Le a condición e o prazo antes de aceptar. Para aceptar precisas algo de saldo libre, porque é unha operación e paga comisión.

## 3. Usar unha aplicación

1. Vai a **Apps** e abre unha. Tamén podes escribir o seu nome no buscador de **Inicio**. Ler non precisa wallet nin tokens.
2. Cando fagas algo que a aplicación teña que gardar (deixar unha mensaxe, responder a unha enquisa), ábrese unha xanela. Esa xanela é da rede, non da aplicación, e leva o teu **selo**. Móstrache a que aplicación vai a operación, que vas asinar, con que datos e canto consome. Se hai un pagamento, aparece destacado.
3. Escolle a wallet, escribe o teu contrasinal e preme **Asinar** (ou **Pagar e asinar**). Se non queres, **Non asinar**.
4. Nuns segundos queda anotado e a aplicación móstrao.

O que escribes nunha aplicación é público. E non escribas nunca o teu contrasinal nin as túas 24 palabras dentro dunha aplicación: a única pantalla que as pide é a da rede, a que leva o teu selo.

## 4. Enviar tokens

1. En **A túa wallet**, preme **Enviar**.
2. En **Para**, pega o enderezo de destino (empeza por `w` e ten 65 caracteres).
3. En **Cantidade**, escribe canto. Os decimais escríbense con punto ou con coma (1.5 ou 1,5). Non poñas separador de milleiros: tanto «1.000» como «1,000» lense como 1. (Esta documentación escribe «1.000 tokens» con punto de milleiro, como é costume en galego; na casa, escribe 1000.)
4. Preme **Revisar**. A web móstrache un resumo baixo o título **Está todo ben?**
5. Comproba o enderezo e a cantidade, e preme **Enviar agora**.

Os envíos son definitivos.

Para enviar cunha restrición, marca **Aplicar restricións** nese mesmo formulario e escolle a condición (**Non se pode transferir** ou **Obrigado a stake**) e os días.

### Canto saldo libre fai falta

Cada operación consome unha comisión, que fixan os axustes e ten tres partes: unha base fixa, o cómputo que gasta e o que ocupa no libro. Por iso unha operación grande custa máis que unha pequena; as desta táboa son pequenas. Pero para poder asinala tes que ter libre o máximo que esa operación podería chegar a consumir, aínda que logo consuma moito menos e se che devolva a diferenza. Cos axustes de hoxe:

| Para | Tes que ter libres | O que adoita consumir |
| --- | --- | --- |
| Enviar tokens | {{maxfee:transfer}} | da orde de {{fee:1000}} |
| Achegar ou recuperar stake, cobrar o rendemento, aceptar unha cesión | {{maxfee:stake}} | da orde de {{fee:1000}} |
| Pedir tokens | nada | nada: non paga comisión |
| Propoñer ou votar | {{maxfee:vote}} | algo máis |
| Asinar unha operación dunha aplicación | {{maxfee:app}} | da orde de {{fee:300}} |

Sen esa marxe a operación non entra. Por iso convén non deixar nunca a wallet a cero nin achegar todo como stake. Ao enviar ou ao achegar stake, a web xa conta con esa marxe: non te deixa pasar do teu saldo menos o que hai que ter libre para esa operación, e o que non se chega a consumir queda na túa wallet. A xanela de sinatura dunha aplicación móstrache ese máximo («nunca máis de…»); nas operacións da propia web só verás a comisión aproximada. Como se calcula está en [Como funciona](11-como-funciona.md).

## 5. Achegar stake

Non fai falta para usar a rede. Serve para apoiar un nodo e para votar; mentres o nodo valide, ademais rende.

1. Vai a **Rede**. Na lapela **Validadores** hai unha tarxeta por cada nodo.
2. Escolle un nodo. Achegarlle stake é fiarte de quen o mantén: se ese nodo fai trampa, perdes unha parte (agora mesmo, o {{param:slashPct}} %). Que mirar na tarxeta: se **valida** (ou **fáltalle stake**), se aparece como **non está a asinar**, e **quen o apoia**. A páxina **Legal** mostra, se a publicou, a declaración de quen mantén o nodo polo que entras.
3. Preme **Achegar stake**, escribe a cantidade (segundo as regras actuais, 1 token como mínimo) e confirma.

Desde ese momento eses tokens votan, e renden mentres o nodo valide e asine. En **Inicio**, o recadro **A túa wallet** resúmeos nunha liña; o desagregado, nodo a nodo, está na páxina de wallets (botón **Ver todas as miñas wallets**), no apartado **Detalle** da wallet en uso.

**Para recuperar o teu stake**, no nodo preme **Retirar** (así se chama o botón). A cantidade deixa de contar no acto. Hai un prazo de espera, que hoxe é de {{param:unstakeDays}} días. Se ese prazo é maior ca cero, cando pasou aparece como **xa dispoñible** en **O teu stake en espera de retirada** e recóllela con **Recoller o dispoñible**; se é cero, volve ao teu saldo no acto.

**Para cambiar de nodo sen sacar o stake**, usa **Mover o meu stake a outro nodo**.

## 6. Cobrar o rendemento

O rendemento acumúlase ao teu nome, pero non pasa só ao teu saldo.

1. En **Inicio**, no recadro **A túa wallet**, preme **Ver todas as miñas wallets** e busca **Rendemento por cobrar**.
2. Preme **Cobrar**. Asínase ao premer, sen paso intermedio: unha operación, coa súa comisión, por cada nodo en que teñas rendemento pendente.

Tamén se cobra só cada vez que achegas máis, recuperas ou moves ese stake. Cobrar o rendemento é unha operación e consome a súa comisión, así que non compensa facelo por cantidades diminutas.

## 7. Votar

Só vota quen ten stake.

1. Vai a **Rede → Goberno**. Se hai propostas que agardan o teu voto, **Inicio** avísate co botón **Revisar e votar**.
2. Cada proposta di que cambia, quen a presentou, canto stake hai a favor e en contra, e ata cando se pode votar.
3. Preme **Votar a favor** ou **Votar en contra**.
4. Nas propostas de máis alcance, ou se o teu voto é o que decide, a web móstrache antes que porcentaxe quedaría a favor e avísate de que o cambio se aplicaría nese mesmo momento; confirmas con **Asinar o meu voto**. Nas demais, o voto asínase ao premer.

O teu voto é público e queda no libro. Podes cambialo mentres a proposta siga aberta. Votar non crea tokens.

As peticións para retirar un contido da rede vótanse igual, en **Rede → Retiradas**. (Nelas, o depósito de quen fixo a petición repártese entre os primeiros vinte que votan, sexa cal sexa o seu voto, incluído quen a fixo se ten stake.)

## Se queres ir un paso máis alá

- **Ver as túas wallets, gardar unha copia ou usar un Ledger:** preme na túa wallet, arriba, para abrir a páxina **As túas wallets**. Aí están **Copia de seguridade → Exportar unha copia cifrada** e **Usar un Ledger**.
- **Publicar unha aplicación:** [Guía para desenvolvedores](20-desarrolladores.md).
- **Entender que hai detrás:** [Por que existe e que defende](10-valores.md) e [Como funciona](11-como-funciona.md).

## Contacto

O autor é Oriol Egea. Correo: `imoriol@duck.com`. Repositorio: `https://github.com/oegea/webchain`.

**Seguinte:** [Por que existe e que defende](10-valores.md)

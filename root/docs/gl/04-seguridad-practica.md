# Seguridade práctica: como coidar a túa wallet

**Para quen é:** para calquera que vaia crear unha wallet, aínda que só sexa para probar.

**Que convén ter lido antes:** [Que é webchain](01-que-es.md). Axuda ter lido [O token](02-el-token.md).

Todo o que segue son consellos. Ninguén te obriga a seguilos e a rede non comproba se o fas: ti decides canto coidado merece o que tes.

## Que é unha wallet

Unha wallet non é un usuario con contrasinal gardado no ordenador dunha empresa (aínda que a web a chame ás veces «conta»). É **unha chave secreta**: un número moi longo que só tes ti. Os teus tokens non están «dentro» da wallet; están anotados no libro da rede xunto ao teu enderezo, e a chave é o único que permite movelos.

De aí saen tres consecuencias que convén asumir desde o principio:

- **Quen ten a chave, manda.** Non hai outra comprobación. Se alguén consegue a túa chave, pode facer coa túa wallet todo o que podes facer ti.
- **Non existe «esquecín o meu contrasinal».** Non hai un servizo que garde unha copia, nin unha persoa que poida restablecelo. Nin o autor nin os que manteñen os nodos teñen acceso á túa chave.
- **O feito non o desfás ti, nin ninguén por ti.** Un envío confirmado queda anotado. (O único que podería cambiar un saldo despois son unhas regras novas aprobadas por máis de dous terzos do stake, como explica [Que é webchain](01-que-es.md).)

Hai tres segredos, e non son o mesmo. Nun banco «chave» e «contrasinal» son sinónimos; aquí non:

| Que | Para que serve | Se o perdes |
| --- | --- | --- |
| **As 24 palabras** | Delas saen as chaves das túas wallets. Recupérano todo, en calquera navegador. Van en papel. | Se ademais perdes o navegador, non hai remedio. |
| **O contrasinal mestre** | Escólleo ti. Abre as túas wallets neste navegador. | Escóllese outro recuperando coas 24 palabras. |
| **A chave privada** | O segredo dunha soa wallet. Só tes que gardala á parte se engadiches unha wallet «con chave privada». | Esa wallet pérdese. |

## As 24 palabras

Cando creas a túa wallet na web, o primeiro que ves son 24 palabras correntes nunha orde concreta. É a túa **frase de recuperación**.

**Que son.** Unha forma de escribir un número secreto moi grande de maneira que unha persoa poida copialo sen equivocarse. É un sistema estándar que usan tamén outras wallets e algúns aparellos para gardar chaves (máis abaixo fálase dun).

**Por que delas saen todas as túas wallets.** A partir dese número calcúlanse, sempre igual, tantas chaves como queiras, cada unha co seu enderezo: é dicir, tantas wallets como queiras. A web chámaas tamén «contas» (a conta 1, a conta 2…): unha conta é unha wallet. Por iso ao crear unha **Conta nova** non tes que apuntar nada novo. E por iso coas 24 palabras recuperas as túas wallets en calquera navegador: a primeira sempre, e as seguintes, por orde, mentres teñan saldo, stake ou operacións (a busca párase na primeira que non teña nada). Se algunha non aparece, créaa outra vez con **Conta nova**: sae a mesma.

**Como gardalas.**

- En **papel**, á man, na orde exacta.
- En **dous sitios** distintos, por se un se perde, se queima ou se molla.
- **Nunca nunha foto, na nube, nun correo, nun chat nin nun ficheiro sen cifrar do ordenador.** Todo iso cópiase e viaxa sen que o vexas.

**Que pasa se as perdes.** Mentres o teu navegador conserve a wallet e lembres o contrasinal, podes seguir usándoa, e a web vólvechas mostrar (**Ver a miña frase de recuperación**): apúntaas outra vez. Pero se ademais perdes o navegador (cambias de ordenador, bórranse os seus datos, rompe o disco), non hai forma de recuperar nada. Ninguén pode axudarche.

**Que pasa se alguén as ve.** Ten as túas wallets, todas, igual ca ti. Non hai maneira de «cambiarlle a pechadura» a unha wallet: o único que podes facer é crear unha wallet nova con outras palabras e enviar a ela o que teñas, antes de que o faga a outra persoa. O que estea en stake pode tardar en poder recuperarse, así que convén non chegar a esa situación.

**Ninguén lexítimo chas vai pedir nunca.** Nin o autor, nin un validador, nin «soporte», nin unha aplicación. Quen che pide as palabras quere as túas wallets.

## O contrasinal da web

Ademais das palabras, a web pídeche un **contrasinal mestre**. Fai un traballo distinto e máis modesto.

**Que protexe.** As chaves das túas wallets gárdanse no teu navegador cifradas (ilexibles sen o contrasinal). Se alguén copia os datos do teu navegador, sen o contrasinal non pode ler as túas chaves; si ve que enderezos tes, e o teu selo. A web pídeo para entrar nunha wallet. Unha vez dentro, as operacións que fagas na web da rede asínanse **sen volver pedilo** ata que a bloquees, peches a lapela ou pasen 15 minutos sen asinar nada: entón bloquéase soa (pode tardar uns segundos máis) e a seguinte operación volve pedir o contrasinal. Cada operación que se confirma, e cada recarga da páxina, reinician ese prazo; moverte pola web sen asinar, non. Mentres está desbloqueada non hai protección: a chave en uso está aberta nesa lapela. Se te apartas do ordenador, non agardes ao prazo: bloquéaa. (A xanela que abren as aplicacións para pedirche unha sinatura si pide o contrasinal cada vez. As wallets dun Ledger non usan contrasinal: confírmanse no aparello.)

**Que non protexe.**

- **Non serve para recuperar nada.** Se o esqueces, o que te salva son as 24 palabras.
- **Non protexe dun ordenador comprometido.** Un programa malicioso que rexistre o que tecleas ve o contrasinal.
- **É tan forte como longo sexa.** Un ficheiro cifrado cun contrasinal curto pódese probar a forza de intentos. A web esixe 8 caracteres como mínimo; unha frase longa é mellor.

**O selo.** Cada vez que a web che pide o contrasinal mostra tres símbolos: o teu **selo**. Escóllense ao chou a primeira vez e gárdanse no teu navegador, onde as aplicacións aloxadas non poden lelos. Se algunha vez che piden o contrasinal e os símbolos non están, ou son outros, non o escribas. O selo protéxete dunha aplicación ou doutro sitio web que imite a pantalla do contrasinal. Non te protexe do propio nodo polo que entras: explícao o apartado sobre fiarse do nodo, máis abaixo.

**As túas wallets gárdanse nun navegador concreto e para un enderezo web concreto.** Se entras por outro nodo (que ten outro enderezo web) ou desde outro navegador, verás a mesma rede e os mesmos saldos, pero as túas wallets non estarán aí: terás que traelas coas túas 24 palabras ou cunha copia.

## Copias de seguridade

Tes tres formas de non depender dun só navegador:

- **As 24 palabras**, en papel. Recuperan as wallets que saen da túa frase.
- **Unha copia cifrada**: preme na túa wallet, arriba, para abrir a páxina **As túas wallets**; ao final, en **Copia de seguridade → Exportar unha copia cifrada**, descárgase un ficheiro `.json` coas túas wallets (e a túa frase), cifrado co contrasinal que escollas nese momento. É tan seguro como ese contrasinal, e sen el non serve.
- **A chave privada** dunha wallet solta, para as que engadiches «con chave privada» e non saen da túa frase. Estas **non** se recuperan coas 24 palabras: garda a súa chave ou unha copia cifrada.

As wallets dun Ledger non se recuperan da copia: engádense de novo co asistente.

## Usar un Ledger

Se non tes un Ledger, podes saltar este apartado.

Un Ledger é un aparello pequeno que garda as chaves fóra do ordenador. Con el, cada operación confírmase premendo os seus botóns.

**Que achega.** A chave non está no navegador nin sae do aparello. Aínda que o teu ordenador estea comprometido, ou o nodo polo que entras che sirva unha web manipulada, nada se asina sen que ti o confirmes no aparello, e o aparello mostra na súa propia pantalla o que vai asinar. Hai unha excepción: unha operación dunha aplicación (non da propia rede) que leve acentos ou outros símbolos asínase ás cegas; o aparello avísao e mostra só unha pegada.

**Que ves no aparello.** Antes de asinar, a web diche que debe aparecer na pantalla do Ledger: a rede, a operación, o destino, o importe. Compárao. Se coincide, confirmas en «Sign operation»; se non, segues ata «Reject operation». Os textos do aparello están en inglés, e a súa pantalla non debuxa acentos: o texto libre que non ten efecto (o motivo dunha proposta, por exemplo) móstrase simplificado tras unha pantalla que o avisa. Nas operacións da propia rede, o que ten efecto (enderezos, importes, nomes, dominios) móstrase exacto. O aparello non compara nada por ti: quen compara e rexeita es ti.

**O que tes que saber antes de usalo.**

- **A app non é oficial.** Non está no catálogo de Ledger nin a revisou Ledger. Instálase desde a propia web, por USB, e o aparello avisa diso. Nada se instala sen que o aceptes no aparello.
- **Compara o identificador.** Antes de instalar, o aparello mostra o identificador da app. O asistente mostra o que espera, e está publicado tamén no repositorio do proxecto (`ledger/README.md`): míralo aí se non queres depender do nodo polo que entras.
- **Só funciona co Ledger Nano S Plus**, nun ordenador con Chrome, Edge, Brave ou Opera, e coa web servida por HTTPS.
- **Está pouco probada en aparellos reais.** Probouse no emulador de Ledger, cun aparello simulado e nun único aparello físico: o Nano S Plus do autor, o 27 de novembro de 2026 (instalación desde a web co botón, alta dunha wallet e un envío asinado). O resto de casos e outras versións do aparello non se probaron nun aparello físico.
- **Non lla recomendamos a quen non queira instalar no seu aparello algo que Ledger non revisou.** É unha decisión túa.

Por deseño, se o teu Ledger usa as mesmas 24 palabras ca unha wallet da web, os enderezos deberían ser os mesmos; non se comprobou nun aparello real.

## Ao usar a web

**Comproba o enderezo de destino antes de enviar.** Un envío a un enderezo equivocado non se recupera. Compara o principio e o final, non só o principio.

**Le o que asinas, e mira que botón premes.** Os envíos, as cesións, achegar ou recuperar stake e publicar mostran un resumo antes de asinar: é o momento de parar se algo non cadra. Outras accións (cobrar, recoller, alugar un nome, un voto corrente) asínanse ao premer o botón, sen paso intermedio.

**Desconfía de quen pide as palabras ou a chave.** Sempre.

**Que pode e que non pode facer unha aplicación aloxada.** As aplicacións que publica a xente na rede ábrense no teu navegador illadas de todo o demais:

O que non poden:

- **Non poden** ler as túas wallets, o teu contrasinal nin o teu selo.
- **Non poden** facer peticións a outros servidores nin cargar nada de fóra da rede.
- **Non poden** pedirche que asines operacións da propia rede (enviar tokens, stake, votos, nomes). Se o intentan, a xanela da wallet rexéitao.

O que si poden:

- **Si poden** pedirche que asines unha operación da propia aplicación, con ou sen un pagamento adxunto. Entón ábrese a xanela da wallet, que é da rede e non da aplicación, e móstrache **a que aplicación vai** a operación (non cal a pediu: iso non pode sabelo), que operación é, con que datos e canto pagas. Se hai pagamento, o importe aparece destacado.
- **Si poden** pedirche que digas que wallet usas. Só reciben o teu enderezo, que é público.
- **Si poden** abrir unha ligazón ou unha xanela cara a outra web, ou enviar un formulario, e con iso sacar fóra o que ti escribas nelas. Por iso: **non escribas nunca o teu contrasinal nin as túas 24 palabras dentro dunha aplicación**, pida o que pida e se pareza ao que se pareza.

O nome que mostra unha aplicación ponllo quen a publicou e pode dicir calquera cousa. O que a identifica sen engano é o identificador que aparece xunto a el na xanela de sinatura (un texto que empeza por `s`). É o mesmo que mostra a ficha desa aplicación en **Apps**: se vas pagar, compáraos.

**O que gardas nunha aplicación é público.** Non escribas nada que non publicarías, e menos datos persoais: o que se pode facer despois con eles é limitado ([Datos persoais](16-datos-personales.md)).

## Que significa fiarse do nodo polo que entras

A web que ves envíacha o nodo polo que entras. Un nodo honrado envíache a web que a rede aprobou. Un nodo deshonesto podería enviarche outra: unha que pareza igual e que, ao escribires o teu contrasinal, quede coas túas chaves. O teu navegador non ten forma de comprobar por si só que a web recibida é a aprobada. Tampouco o selo te avisaría: esa web falsa chega desde o mesmo enderezo web e pode lelo.

Que podes facer:

- **Entrar por un nodo de alguén en quen confíes**, ou polo teu propio. Se non coñeces a ninguén que manteña un, usa pouco saldo.
- **Fixarte no enderezo web** da barra do navegador: que sexa o dun nodo que coñeces (esta documentación lese desde {{site:url}}) e que empece por `https`, a conexión protexida.
- **Usar un Ledger** para o que che importe: a chave non pasa pola web.
- **Separar wallets**: unha para o día a día con pouco saldo, e outra para o que queiras gardar.

## Que facer se algo vai mal

- **Cres que alguén viu as túas palabras ou a túa chave.** Crea unha wallet nova (con palabras novas) e envía a ela o que teñas libre canto antes. O que teñas en stake, recupérao e recólleo cando pase o prazo.
- **Esqueciches o contrasinal.** Non se pode recuperar. O que conservas son as túas 24 palabras: con elas recuperas as túas wallets nun navegador (ou un perfil de navegador) que aínda non teña wallets desta rede, escollendo aí un contrasinal novo. A opción é **Xa teño unha → As miñas 24 palabras de recuperación**.
- **Perdiches o navegador ou o ordenador.** Igual: as 24 palabras, ou a túa copia cifrada.
- **Enviaches a un enderezo equivocado.** Non se pode desfacer. Se coñeces a quen ten ese enderezo, só esa persoa pode devolvércho.
- **O nodo polo que entras non responde.** Entra por outro. Os teus tokens non están nun nodo: están no libro, que teñen todos.
- **Viches algo raro na rede ou no programa.** Avisa: [Seguridade do proxecto](14-seguridad-del-proyecto.md) explica como.

**Seguinte:** [Primeiros pasos](05-primeros-pasos.md)

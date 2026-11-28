# Datos persoais: que é público, que non escribir e como pedir que algo se retire

**Para quen é:** para calquera que use a rede ou publique unha aplicación nela, e para quen atopase na rede un dato seu que non debería estar.

**Que convén ter lido antes:** [Que é webchain](01-que-es.md) e [Seguridade práctica](04-seguridad-practica.md). A páxina **Legal** da web (no pé de todas as páxinas) explica, coas súas citas, como entende o autor o encaixe da rede no Regulamento Xeral de Protección de Datos (RXPD; en castelán, RGPD).

## O primeiro: o que escribes na rede é público

Todo o que se garda na rede pode lelo calquera, e cópiase nos nodos de persoas distintas. Non hai mensaxes privadas nin datos «só para os meus contactos».

Por iso, a petición máis importante desta páxina:

- **Non escribas datos persoais na rede** (en castelán, «datos personales»): nin teus que non queiras ver públicos, nin doutras persoas. Un nome con apelidos, un teléfono, un enderezo, un documento, unha foto de alguén, datos de saúde: nada diso debería entrar.
- **Se publicas unha aplicación, non a deseñes para que a xente escriba datos persoais nela.** O autor entende que quen decide que un dato persoal se escriba na rede é quen responde de telo publicado.

Publicar datos doutra persoa sen o seu permiso non é un asunto privado teu: a lei, por regra xeral, trátao como un tratamento de datos do que respondes ti.

Esta petición é a medida que protexe. Como se ve máis abaixo, o que se pode facer despois cun dato xa escrito é limitado.

## Que garda a rede e que non

| | Gárdase? | Quen o ve? |
| --- | --- | --- |
| As túas chaves e as túas 24 palabras | A rede non as recibe nin as garda: están no teu navegador, cifradas co teu contrasinal mentres a wallet está bloqueada | Ninguén máis, se o nodo polo que entras é honrado ([Seguridade práctica](04-seguridad-practica.md)) |
| O teu nome, correo ou teléfono | A rede non os pide nin os garda | — |
| Cookies de seguimento ou analítica | Non se usan | — |
| O enderezo de rede (IP) desde o que te conectas | O programa do nodo non o garda en disco nin leva rexistro de visitas; teno en memoria mentres dura a túa conexión e, para limitar abusos, uns segundos e transformado. O que faga a máquina ou o provedor de quen mantén o nodo non depende do programa | O nodo polo que entras coñéceo mentres te atende, como calquera sitio web |
| Os enderezos de wallet e os movementos de tokens | Si, sempre | Calquera |
| Nomes, dominios e os textos das operacións da propia rede (o motivo dunha petición, unha proposta, a declaración de quen mantén un nodo) | Si. Poden retirarse, pero non borrarse | Calquera, mentres non se retiren |
| As aplicacións e o que se escribe nelas | Si, mentres a rede non o borre | Calquera, mentres non se retire |

Un enderezo de wallet non di quen es. Pero todo o que fas con el queda unido a ese enderezo e á vista: quen chegue a relacionalo contigo poderá ver toda a súa actividade. Se pides tokens por unha canle na que se te coñece, estás a facer ti esa relación ante quen chos envía.

As aplicacións aloxadas funcionan illadas da túa wallet, pero ese illamento non impide que unha aplicación te leve a outra web ou che abra un formulario externo: explícao [Seguridade práctica](04-seguridad-practica.md).

## Se na rede hai un dato teu que non debería estar

Podes pedir que deixe de mostrarse. Hai tres camiños. Ningún depende dunha empresa. **Ao empezar, os tres dependen na práctica dunha persoa, o autor**, que mantén o primeiro nodo e ten case todo o stake ([Por que existe e que defende](10-valores.md)).

**1. Escribirlle a quen mantén o nodo polo que o viches.** Pode facer que o seu nodo deixe de mostrar un contido, sen agardar por ninguén (ten que engadilo a unha lista e reiniciar o nodo). Se publicou a súa declaración, está ao principio da páxina **Legal** dese nodo e di como contactar con el. Se non, escríbelle ao autor. **Este é o camiño se non tes wallet nin tokens.**

**2. Pedir a retirada a toda a rede.** Faise desde a ficha do contido: búscao (en **Rede → Retiradas**, o botón **Pedir unha retirada** leva ao buscador), abre a súa ficha e preme **Pedir que se retire esta app** (ou **este dato**, ou **o contido desta operación**, ou **este dominio**). Fai falta:

- unha wallet;
- tokens para o depósito (agora mesmo, {{tokens:reportDeposit}}) e para a comisión da operación;
- escoller un motivo («Datos persoais» é un) e explicalo por escrito. **Esa explicación queda á vista de todos para sempre: non repitas nela o dato que queres retirar.**

As peticións vense e vótanse en **Rede → Retiradas**. Se a aproba quen ten stake, con máis de dous terzos, todos os nodos deixan de mostrar ese contido.

**3. O borrado.** Para os casos graves, as regras permiten eliminar do disco de todos os nodos o que garda unha aplicación, co 80 % do stake. Só pode propoñelo quen ten stake suficiente para propoñer.

Como funciona cada un, as súas maiorías e os seus prazos está en [Por que existe e que defende](10-valores.md) e en [Como funciona a rede](11-como-funciona.md).

## O que de verdade alcanza cada cousa

Convén sabelo antes de usar a rede, non despois.

**Retirar (nun nodo ou en toda a rede) quita o contido da web e das consultas normais. Non o quita do libro.** Cada nodo entrégalle o libro enteiro a calquera que llo pida, que é como os nodos se poñen ao día uns con outros. Quen descargue o libro segue vendo o retirado.

**Borrar elimina o que gardan as aplicacións** (o seu código, un dato, todos os seus datos) do disco dos nodos. Ten tres límites:

- **Non alcanza a nomes, dominios nin aos textos das operacións da propia rede.** Eses só poden retirarse.
- **Do borrado queda rastro:** que enderezo o escribiu, en que aplicación, con que operación e cando, e unha pegada do contido. Unha pegada é un número que se calcula a partir do contido e non permite reconstruílo; pero para un dato curto e adiviñable, como un teléfono ou un número de documento, quen sospeite cal era pode probalo contra a pegada e confirmalo.
- **Non alcanza ás copias que alguén fixese antes**, nin ao que faga un nodo cun programa modificado.

**Os enderezos de wallet e os movementos de tokens non se poden borrar.** Son a contabilidade da rede.

**Nada disto é inmediato.** Quen mantén un nodo ten que reinicialo, e a votación da rede ten o seu prazo (salvo que quen decide teña a maioría el só).

É unha limitación desta tecnoloxía. Por iso o que protexe é non escribir o dato.

## Como encaixa isto no RXPD

O que segue é a posición do autor, razoada na páxina Legal coas sentenzas e directrices en que se apoia. Non é unha resolución: ningún tribunal nin autoridade se pronunciou sobre esta rede.

- **Minimización e protección desde o deseño.** A rede está feita para non precisar datos persoais, e o programa do nodo non conserva enderezos IP en disco.
- **Quen responde de cada cousa.** O autor entende que quen escribe un dato persoal na rede decide ese tratamento e responde del. Quen mantén un nodo conserva e entrega unha copia do publicado sen escollelo nin coñecelo, e responde do que decide: por iso pode deixar de mostrar un contido no seu nodo e pode publicar como avisalo.
- **Dereito de supresión** (en castelán, «derecho de supresión»). É onde estas redes encaixan peor na norma, e a imposibilidade técnica non serve de escusa. Aquí aténdese de tres maneiras: non pedindo datos, deixando de mostrar (nun nodo ou en toda a rede) e borrando, cos límites ditos arriba.

O que esta páxina **non** afirma: que exista unha decisión que declare esta rede conforme ao RXPD. As autoridades europeas desaconsellan gardar datos persoais en redes deste tipo; esa é a razón da petición coa que empeza esta páxina.

## A quen dirixirte

- **Para exercer un dereito sobre os teus datos, ou avisar dun contido sen ter wallet:** a quen mantén o nodo polo que accedes, se publicou a súa declaración na páxina **Legal**; se non, ao autor.
- **Para pedir a retirada en toda a rede:** desde a ficha do contido, como se explica arriba.
- **Para escribirlle ao autor:** polo [repositorio do proxecto en GitHub](https://github.com/oegea/webchain) (é público: non poñas aí o dato) ou por correo a [imoriol@duck.com](mailto:imoriol@duck.com).

**Seguinte:** [Guía para desenvolvedores](20-desarrolladores.md)

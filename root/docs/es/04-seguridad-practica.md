# Seguridad práctica: cómo cuidar tu wallet

**Para quién es:** para cualquiera que vaya a crear una wallet, aunque solo sea para probar.

**Qué conviene haber leído antes:** [Qué es webchain](01-que-es.md). Ayuda haber leído [El token](02-el-token.md).

Todo lo que sigue son consejos. Nadie te obliga a seguirlos y la red no comprueba si lo haces: tú decides cuánto cuidado merece lo que tienes.

## Qué es una wallet

Una wallet no es un usuario con contraseña guardado en el ordenador de una empresa (aunque la web la llame a veces «cuenta»). Es **una clave secreta**: un número muy largo que solo tienes tú. Tus tokens no están «dentro» de la wallet; están anotados en el libro de la red junto a tu dirección, y la clave es lo único que permite moverlos.

De ahí salen tres consecuencias que conviene asumir desde el principio:

- **Quien tiene la clave, manda.** No hay otra comprobación. Si alguien consigue tu clave, puede hacer con tu wallet todo lo que puedes hacer tú.
- **No existe «he olvidado mi contraseña».** No hay un servicio que guarde una copia, ni una persona que pueda restablecerla. Ni el autor ni quienes mantienen los nodos tienen acceso a tu clave.
- **Lo hecho no lo deshaces tú, ni nadie por ti.** Un envío confirmado queda anotado. (Lo único que podría cambiar un saldo después son unas reglas nuevas aprobadas por más de dos tercios del stake, como explica [Qué es webchain](01-que-es.md).)

Hay tres secretos, y no son lo mismo. En un banco «clave» y «contraseña» son sinónimos; aquí no:

| Qué | Para qué sirve | Si lo pierdes |
| --- | --- | --- |
| **Las 24 palabras** | De ellas salen las claves de tus wallets. Lo recuperan todo, en cualquier navegador. Van en papel. | Si además pierdes el navegador, no hay remedio. |
| **La contraseña maestra** | La eliges tú. Abre tus wallets en este navegador. | Se elige otra recuperando con las 24 palabras. |
| **La clave privada** | El secreto de una sola wallet. Solo tienes que guardarla aparte si añadiste una wallet «con clave privada». | Esa wallet se pierde. |

## Las 24 palabras

Cuando creas tu wallet en la web, lo primero que ves son 24 palabras corrientes en un orden concreto. Es tu **frase de recuperación**.

**Qué son.** Una forma de escribir un número secreto muy grande de manera que una persona pueda copiarlo sin equivocarse. Es un sistema estándar que usan también otras wallets y algunos aparatos para guardar claves (más abajo se habla de uno).

**Por qué de ellas salen todas tus wallets.** A partir de ese número se calculan, siempre igual, tantas claves como quieras, cada una con su dirección: es decir, tantas wallets como quieras. La web las llama también «cuentas» (la cuenta 1, la cuenta 2…): una cuenta es una wallet. Por eso al crear una **Nueva cuenta** no tienes que apuntar nada nuevo. Y por eso con las 24 palabras recuperas tus wallets en cualquier navegador: la primera siempre, y las siguientes, por orden, mientras tengan saldo, stake u operaciones (la búsqueda se para en la primera que no tenga nada). Si alguna no aparece, créala otra vez con **Nueva cuenta**: sale la misma.

**Cómo guardarlas.**

- En **papel**, a mano, en el orden exacto.
- En **dos sitios** distintos, por si uno se pierde, se quema o se moja.
- **Nunca en una foto, en la nube, en un correo, en un chat ni en un fichero sin cifrar del ordenador.** Todo eso se copia y viaja sin que lo veas.

**Qué pasa si las pierdes.** Mientras tu navegador conserve la wallet y recuerdes la contraseña, puedes seguir usándola, y la web te las vuelve a enseñar (**Ver mi frase de recuperación**): apúntalas otra vez. Pero si además pierdes el navegador (cambias de ordenador, se borran sus datos, se rompe el disco), no hay forma de recuperar nada. Nadie puede ayudarte.

**Qué pasa si alguien las ve.** Tiene tus wallets, todas, igual que tú. No hay manera de «cambiarle la cerradura» a una wallet: lo único que puedes hacer es crear una wallet nueva con otras palabras y enviar a ella lo que tengas, antes de que lo haga la otra persona. Lo que esté en stake puede tardar en poder recuperarse, así que conviene no llegar a esa situación.

**Nadie legítimo te las pedirá nunca.** Ni el autor, ni un validador, ni «soporte», ni una aplicación. Quien te pide las palabras quiere tus wallets.

## La contraseña de la web

Además de las palabras, la web te pide una **contraseña maestra**. Hace un trabajo distinto y más modesto.

**Qué protege.** Las claves de tus wallets se guardan en tu navegador cifradas (ilegibles sin la contraseña). Si alguien copia los datos de tu navegador, sin la contraseña no puede leer tus claves; sí ve qué direcciones tienes, y tu sello. La web la pide para entrar en una wallet. Una vez dentro, las operaciones que hagas en la web de la red se firman **sin volver a pedirla** hasta que la bloquees, cierres la pestaña o pasen 15 minutos sin firmar nada: entonces se bloquea sola (puede tardar unos segundos más) y la siguiente operación vuelve a pedir la contraseña. Cada operación que se confirma, y cada recarga de la página, reinician ese plazo; moverte por la web sin firmar, no. Mientras está desbloqueada no hay protección: la clave en uso está abierta en esa pestaña. Si te apartas del ordenador, no esperes al plazo: bloquéala. (La ventana que abren las aplicaciones para pedirte una firma sí pide la contraseña cada vez. Las wallets de un Ledger no usan contraseña: se confirman en el aparato.)

**Qué no protege.**

- **No sirve para recuperar nada.** Si la olvidas, lo que te salva son las 24 palabras.
- **No protege de un ordenador comprometido.** Un programa malicioso que registre lo que tecleas ve la contraseña.
- **Es tan fuerte como larga sea.** Un fichero cifrado con una contraseña corta se puede probar a fuerza de intentos. La web exige 8 caracteres como mínimo; una frase larga es mejor.

**El sello.** Cada vez que la web te pide la contraseña muestra tres símbolos: tu **sello**. Se eligen al azar la primera vez y se guardan en tu navegador, donde las aplicaciones alojadas no pueden leerlos. Si alguna vez te piden la contraseña y los símbolos no están, o son otros, no la escribas. El sello te protege de una aplicación o de otro sitio web que imite la pantalla de la contraseña. No te protege del propio nodo por el que entras: lo explica el apartado sobre fiarse del nodo, más abajo.

**Tus wallets se guardan en un navegador concreto y para una dirección web concreta.** Si entras por otro nodo (que tiene otra dirección web) o desde otro navegador, verás la misma red y los mismos saldos, pero tus wallets no estarán ahí: tendrás que traerlas con tus 24 palabras o con una copia.

## Copias de seguridad

Tienes tres formas de no depender de un solo navegador:

- **Las 24 palabras**, en papel. Recuperan las wallets que salen de tu frase.
- **Una copia cifrada**: pulsa tu wallet, arriba, para abrir la página **Tus wallets**; al final, en **Copia de seguridad → Exportar copia cifrada**, se descarga un fichero `.json` con tus wallets (y tu frase), cifrado con la contraseña que elijas en ese momento. Es tan seguro como esa contraseña, y sin ella no sirve.
- **La clave privada** de una wallet suelta, para las que añadiste «con clave privada» y no salen de tu frase. Estas **no** se recuperan con las 24 palabras: guarda su clave o una copia cifrada.

Las wallets de un Ledger no se recuperan de la copia: se añaden de nuevo con el asistente.

## Usar un Ledger

Si no tienes un Ledger, puedes saltarte este apartado.

Un Ledger es un aparato pequeño que guarda las claves fuera del ordenador. Con él, cada operación se confirma pulsando sus botones.

**Qué aporta.** La clave no está en el navegador ni sale del aparato. Aunque tu ordenador esté comprometido, o el nodo por el que entras te sirva una web manipulada, nada se firma sin que tú lo confirmes en el aparato, y el aparato enseña en su propia pantalla lo que va a firmar. Hay una excepción: una operación de una aplicación (no de la propia red) que lleve tildes u otros símbolos se firma a ciegas; el aparato lo avisa y enseña solo una huella.

**Qué ves en el aparato.** Antes de firmar, la web te dice qué debe aparecer en la pantalla del Ledger: la red, la operación, el destino, el importe. Compáralo. Si coincide, confirmas en «Sign operation»; si no, sigues hasta «Reject operation». Los textos del aparato están en inglés, y su pantalla no dibuja tildes: el texto libre que no tiene efecto (el motivo de una propuesta, por ejemplo) se enseña simplificado tras una pantalla que lo avisa. En las operaciones de la propia red, lo que tiene efecto (direcciones, importes, nombres, dominios) se enseña exacto. El aparato no compara nada por ti: quien compara y rechaza eres tú.

**Lo que tienes que saber antes de usarlo.**

- **La app no es oficial.** No está en el catálogo de Ledger ni la ha revisado Ledger. Se instala desde la propia web, por USB, y el aparato avisa de ello. Nada se instala sin que lo aceptes en el aparato.
- **Compara el identificador.** Antes de instalar, el aparato muestra el identificador de la app. El asistente enseña el que espera, y está publicado también en el repositorio del proyecto (`ledger/README.md`): míralo ahí si no quieres depender del nodo por el que entras.
- **Solo funciona con el Ledger Nano S Plus**, en un ordenador con Chrome, Edge, Brave u Opera, y con la web servida por HTTPS.
- **Está poco probada en aparatos reales.** Se ha probado en el emulador de Ledger, con un aparato simulado y en un único aparato físico: el Nano S Plus del autor, el 27 de noviembre de 2026 (instalación desde la web con el botón, alta de una wallet y un envío firmado). El resto de casos y otras versiones del aparato no se han probado en un aparato físico.
- **No se la recomendamos a quien no quiera instalar en su aparato algo que Ledger no ha revisado.** Es una decisión tuya.

Por diseño, si tu Ledger usa las mismas 24 palabras que una wallet de la web, las direcciones deberían ser las mismas; no se ha comprobado en un aparato real.

## Al usar la web

**Comprueba la dirección de destino antes de enviar.** Un envío a una dirección equivocada no se recupera. Compara el principio y el final, no solo el principio.

**Lee lo que firmas, y mira qué botón pulsas.** Los envíos, las cesiones, aportar o recuperar stake y publicar enseñan un resumen antes de firmar: es el momento de parar si algo no cuadra. Otras acciones (cobrar, recoger, alquilar un nombre, un voto corriente) se firman al pulsar el botón, sin paso intermedio.

**Desconfía de quien pide las palabras o la clave.** Siempre.

**Qué puede y qué no puede hacer una aplicación alojada.** Las aplicaciones que publica la gente en la red se abren en tu navegador aisladas de todo lo demás:

Lo que no pueden:

- **No pueden** leer tus wallets, tu contraseña ni tu sello.
- **No pueden** hacer peticiones a otros servidores ni cargar nada de fuera de la red.
- **No pueden** pedirte que firmes operaciones de la propia red (enviar tokens, stake, votos, nombres). Si lo intentan, la ventana de la wallet lo rechaza.

Lo que sí pueden:

- **Sí pueden** pedirte que firmes una operación de la propia aplicación, con o sin un pago adjunto. Entonces se abre la ventana de la wallet, que es de la red y no de la aplicación, y te enseña **a qué aplicación va** la operación (no cuál la ha pedido: eso no puede saberlo), qué operación es, con qué datos y cuánto pagas. Si hay pago, el importe aparece destacado.
- **Sí pueden** pedirte que digas qué wallet usas. Solo reciben tu dirección, que es pública.
- **Sí pueden** abrir un enlace o una ventana hacia otra web, o enviar un formulario, y con eso sacar fuera lo que tú escribas en ellas. Por eso: **no escribas nunca tu contraseña ni tus 24 palabras dentro de una aplicación**, pida lo que pida y se parezca a lo que se parezca.

El nombre que muestra una aplicación lo pone quien la publicó y puede decir cualquier cosa. Lo que la identifica sin engaño es el identificador que aparece junto a él en la ventana de firma (un texto que empieza por `s`). Es el mismo que muestra la ficha de esa aplicación en **Apps**: si vas a pagar, compáralos.

**Lo que guardas en una aplicación es público.** No escribas nada que no publicarías, y menos datos personales: lo que se puede hacer después con ellos es limitado ([Datos personales](16-datos-personales.md)).

## Qué significa fiarse del nodo por el que entras

La web que ves te la envía el nodo por el que entras. Un nodo honrado te envía la web que la red ha aprobado. Un nodo deshonesto podría enviarte otra: una que parezca igual y que, al escribir tu contraseña, se quede con tus claves. Tu navegador no tiene forma de comprobar por sí solo que la web recibida es la aprobada. Tampoco el sello te avisaría: esa web falsa llega desde la misma dirección web y puede leerlo.

Qué puedes hacer:

- **Entrar por un nodo de alguien en quien confíes**, o por el tuyo propio. Si no conoces a nadie que mantenga uno, usa poco saldo.
- **Fijarte en la dirección web** de la barra del navegador: que sea la de un nodo que conoces (esta documentación se lee desde {{site:url}}) y que empiece por `https`, la conexión protegida.
- **Usar un Ledger** para lo que te importe: la clave no pasa por la web.
- **Separar wallets**: una para el día a día con poco saldo, y otra para lo que quieras guardar.

## Qué hacer si algo va mal

- **Crees que alguien ha visto tus palabras o tu clave.** Crea una wallet nueva (con palabras nuevas) y envía a ella lo que tengas libre cuanto antes. Lo que tengas en stake, recupéralo y recógelo cuando pase el plazo.
- **Has olvidado la contraseña.** No se puede recuperar. Lo que conservas son tus 24 palabras: con ellas recuperas tus wallets en un navegador (o un perfil de navegador) que aún no tenga wallets de esta red, eligiendo ahí una contraseña nueva. La opción es **Ya tengo una → Mis 24 palabras de recuperación**.
- **Has perdido el navegador o el ordenador.** Igual: las 24 palabras, o tu copia cifrada.
- **Has enviado a una dirección equivocada.** No se puede deshacer. Si conoces a quien tiene esa dirección, solo esa persona puede devolvértelo.
- **El nodo por el que entras no responde.** Entra por otro. Tus tokens no están en un nodo: están en el libro, que tienen todos.
- **Has visto algo raro en la red o en el programa.** Avisa: [Seguridad del proyecto](14-seguridad-del-proyecto.md) explica cómo.

**Siguiente:** [Primeros pasos](05-primeros-pasos.md)

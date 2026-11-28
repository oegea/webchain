# Qué es webchain

**Para quién es:** para cualquiera que llegue de nuevas. No hace falta saber programar ni haber usado nunca una criptomoneda.

**Qué conviene haber leído antes:** nada. Esta es la primera página.

Si solo quieres usar la red, te basta con leer hasta «Wallet y dirección» y saltar a [Primeros pasos](05-primeros-pasos.md). El resto explica cómo se sostiene y quién decide.

## El problema de partida

Cuando abres una página web, tu navegador se la pide a un ordenador concreto, que está en algún sitio y pertenece a alguien: casi siempre a una empresa. Esa empresa guarda la página, guarda lo que escribes en ella y decide qué pasa con todo eso. Puede cambiar las condiciones, subir el precio, quitar la página o cerrar. No hace falta que actúe de mala fe: basta con que deje de interesarle.

Para la mayoría de las cosas eso funciona bien. El inconveniente aparece cuando te importa **quién decide**. Si publicas algo en el ordenador de otro, quien decide es el otro.

## La idea

webchain prueba una respuesta distinta: que la página no viva en el ordenador de una sola empresa, sino en los ordenadores de varias personas a la vez, y que esas personas tengan que ponerse de acuerdo para cambiar algo.

Piensa en una comunidad de vecinos que lleva un libro de actas. Si el libro lo guarda solo el presidente, hay que fiarse de él. Si cada vecino guarda una copia idéntica y una anotación nueva solo vale cuando la firma una mayoría amplia, ya no hace falta fiarse de nadie en particular: para falsear el libro habría que convencer a casi todos.

Como en una comunidad de propietarios, además, la firma de cada vecino no pesa igual: pesa según su coeficiente. Aquí también hay un coeficiente, y más abajo se explica de dónde sale.

Eso es, en esencia, lo que hace esta red. Está pensada para quien quiere publicar algo pequeño —unos apuntes, una encuesta, el tablón de una asociación— sin depender de una plataforma.

## Adónde ir y cómo está organizada esta documentación

**La red se usa desde un navegador normal, en una dirección web: {{site:url}}.** Esa es la dirección web del ordenador de la red desde el que estás leyendo esto. Hay otros, cada uno con su propia dirección web, y todos enseñan la misma web y los mismos datos (salvo lo que cada uno haya decidido no mostrar en el suyo).

Esta documentación tiene tres partes:

- **Para quien llega de nuevas**: qué es, el token, cómo se consiguen tokens, cómo cuidar tu wallet y los primeros pasos.
- **Para quien quiere entender o sostener el proyecto**: valores, funcionamiento, reparto del gobierno, ser validador, seguridad, [el token y la ley](15-el-token-y-la-ley.md) y [datos personales](16-datos-personales.md).
- **Para desarrolladores**.

Si solo vas a leer una más, que sea [El token](02-el-token.md).

## Por qué hace falta un token

Imagina una red abierta donde publicar no costase nada. Se llenaría enseguida: robots publicando basura sin parar, y los ordenadores que la sostienen, saturados. Algo tiene que limitar cuánto puede escribir cada uno.

Un sistema con un dueño lo resolvería con permisos: «a ti te dejo publicar tanto». El programa de esta red no tiene un dueño que dé permisos. El límite es algo que cada persona puede **tener, gastar y pasar a otra sin pedir permiso a nadie**. Eso es el token: una unidad que mide cuánto puedes usar la red. Funciona como un bono de viajes: cada cosa que escribes gasta un poco.

Al empezar, casi todos los tokens los tiene una persona, el autor. Él da pequeñas cantidades, gratis, a personas de su entorno que quieren probar la red.

El token de esta red **no es dinero**. El autor no lo vende: para conseguirlo de él no pones euros. Lo que «vale» es lo que permite hacer: usar la red y pesar en sus decisiones.

## Los conceptos, de uno en uno

Cada palabra se apoya en las anteriores. Al final de la página hay un glosario con todas.

### Red

Un conjunto de ordenadores conectados entre sí que ejecutan el mismo programa y se hablan por internet. Aquí «la red» es ese conjunto, no una empresa ni un sitio.

### Nodo

Cada uno de esos ordenadores. Un nodo lo mantiene una persona (o una organización) que ha decidido instalar el programa de la red y dejarlo encendido. Todos los nodos guardan lo mismo y enseñan lo mismo, salvo lo que quien mantiene un nodo haya decidido no mostrar en el suyo (ver [Por qué existe y qué defiende](10-valores.md)).

*Ejemplo:* si el nodo de Ana se apaga, entras por la dirección web del nodo de Luis y encuentras la misma red, con los mismos datos y los mismos saldos. (Tu wallet, que se explica enseguida, se guarda en tu navegador para cada dirección web: en el nodo de Luis tendrás que traerla. Lo cuenta [Seguridad práctica](04-seguridad-practica.md).)

### Libro y bloque

El **libro** es la lista ordenada de todo lo que ha pasado en la red: quién envió qué a quién, quién publicó qué, quién votó qué. Cada nodo guarda una copia completa. Se va escribiendo por hojas, que se llaman **bloques**: un bloque es un grupo de anotaciones que se dan por buenas a la vez, y cada uno tiene su número. Como cada bloque se apoya en el anterior, a esta estructura se la llama «cadena de bloques». En la web lo verás como **Libro**.

Lo que se anota en el libro es público: cualquiera puede leerlo.

### Aplicación

Una página web que además guarda datos en la red: un libro de visitas, una encuesta, un tablón, un blog. Las publica quien quiere, y las sirve cualquier nodo. En la web están en **Apps**.

### Token

La unidad que mide el uso de la red, como se ha explicado arriba. En el libro es un número anotado junto a cada persona: «tiene tantos». En esta red se llama hoy **{{token:name}}** y se abrevia **{{token:symbol}}**. Sirve para dos cosas: cubrir la **comisión** de cada operación y, puesto en **stake**, dar peso al decidir. Las dos se explican a continuación.

### Operación

Cada cosa que alguien pide que se anote en el libro. Enviar tokens a otra persona es una operación; escribir un mensaje en una aplicación es otra; votar una propuesta, otra. Leer no es una operación: leer no cambia nada, no se anota y no consume nada.

### Comisión

Los tokens que consume cada operación. No es un pago en dinero: es el gasto del bono. La fijan unos ajustes de la red, y es el límite del que hablábamos: quien quiera llenar el libro de basura tiene que gastar tokens para hacerlo, y se le acaban. De cada comisión se destruye la parte que fija otro ajuste (ahora mismo, el {{param:burnPct}} %) y lo demás va al nodo que escribió el bloque. El porqué está en [Cómo se obtienen](03-como-se-obtienen.md).

### Wallet y dirección

Para pedir una operación tienes que demostrar que eres tú. Aquí no hay un usuario y una contraseña guardados en el ordenador de una empresa: hay una **wallet**, que en el fondo es un secreto que solo tienes tú (su **clave**). De esa clave sale, mediante un cálculo, tu **dirección**: un texto largo que empieza por `w` y que puedes dar a cualquiera, como darías tu número de teléfono para que te llamen.

*Ejemplo:* la dirección es un buzón de cristal; la clave es su llave. Cualquiera puede echar algo en el buzón y cualquiera puede ver lo que hay dentro; solo quien tiene la llave puede sacar.

En esta documentación, «dirección» a secas es siempre la de una wallet. La de un nodo se llama «dirección web».

### Firmar

Usar tu clave para marcar una operación de forma que cualquiera pueda comprobar que la pediste tú, sin que nadie llegue a ver la clave. Es el equivalente a tu firma en un papel, con una diferencia: no se puede imitar sin la clave. Cada operación del libro va firmada. Los nodos tienen también su clave, y con ella firman los bloques que dan por buenos.

### Stake

«Stake» significa, más o menos, «lo que uno pone en juego». **Aportar stake** es apartar tokens tuyos y apuntarlos como respaldo de un nodo, como diciendo: «respaldo a este nodo». Siguen a tu nombre: quien mantiene el nodo no puede tocarlos ni decide con ellos. Pero mientras están ahí no puedes gastarlos, recuperarlos puede llevar un plazo (lo fija un ajuste), y puedes perder una parte si ese nodo hace trampa (se explica un poco más abajo).

¿Para qué? En esta red hay que decidir cosas: qué anotaciones valen y con qué reglas se funciona. Para eso hace falta saber cuánto pesa cada participante, y la red no puede contar personas (una persona puede crear mil direcciones en un minuto). Cuenta stake. **El stake es el coeficiente** de la comunidad de vecinos.

Mientras el nodo que respaldas hace su trabajo, la red crea tokens nuevos para ti, en el porcentaje anual que fija un ajuste (puede ser cero). A eso se le llama **rendimiento**. No te lo paga nadie: son tokens que antes no existían. Es la forma en que quien sostiene la red (manteniendo un nodo que firma, o respaldando a quien lo hace) recibe tokens con los que seguir usándola y de los que poder dar a otros. Quien no aporta stake no lo recibe. No es el «interés» de una inversión; la diferencia se explica despacio en [Cómo se obtienen](03-como-se-obtienen.md).

### Validar

Los bloques los escribe, por turnos, uno de los nodos (se dice que lo **propone**). Los demás lo comprueban: que cada operación está bien firmada, que quien la pide tiene saldo, que se cumplen las reglas. Si está bien, lo firman. A eso se le llama **validar**.

No todos los nodos validan: validan los que reúnen suficiente stake como respaldo, aportado por quien mantiene el nodo o por otras personas. A esos nodos se les llama **validadores**. Un bloque se da por definitivo cuando lo firman validadores que suman **más de dos tercios** del stake de los validadores.

¿Por qué dos tercios y no la mitad? Imagina nueve vecinos con el mismo coeficiente: un bloque vale con siete firmas. Para que valieran dos versiones distintas del bloque 57 harían falta siete firmas en cada una, catorce en total, y solo hay nueve vecinos: al menos cinco tendrían que haber firmado las dos. Esas firmas dobles quedan a la vista de todos. Si bastase la mitad más uno (cinco de nueve), con que un solo vecino firmase las dos ya habría dos bloques 57 válidos.

Firmar dos versiones distintas del mismo bloque en el mismo intento es **la trampa** que la red penaliza. Las dos firmas son la prueba. Al nodo que lo hace se le destruye una parte de su stake, también de lo que le aportaron otras personas. Cuánto, lo fija un ajuste. («Intento» es cada vez que a un validador le toca proponer ese bloque; si falla, le toca a otro.)

A esta forma de decidir quién valida se la llama «prueba de participación» (en inglés, *proof of stake*).

**¿Y qué se pierde, si el token no tiene precio?** Lo que el token da aquí: margen para usar la red y peso en sus decisiones. No se arriesga dinero. Conviene decir lo que eso significa. En una red cuyo token se compra y se vende, perder stake es perder dinero, y ese miedo es lo que frena a quien valida. Aquí ese freno es débil. La penalización sirve para otra cosa: para que la trampa quede probada en el libro y le cueste a quien la hace justo aquello con lo que podría repetirla, su peso. Al empezar valida un solo nodo, el del autor, y la red se sostiene en que quien la usa se fía de él. Los demás nodos que haya los mantienen personas que le conocen. El stake sirve hoy para saber cuánto pesa cada uno.

**Si conoces otras redes de este tipo:** esto es una cadena de bloques con prueba de participación. No hay minería: los bloques los escriben por turnos los nodos que tienen stake. «Aportar stake» es lo que en otras redes se llama *staking* o delegar, y el «rendimiento», lo que allí llaman recompensa. La diferencia no está en el mecanismo, sino en lo que el token es.

### Votar

Cómo funciona la red (cuánto consume una operación, con qué reglas se anota un bloque) y qué contenido deja de mostrarse no lo fija una empresa. Se decide por **votación**: alguien presenta una propuesta y cada cual la vota con el peso de su stake. Los tokens que tienes sueltos, sin aportar, no votan. Votar una propuesta es una operación más: consume su comisión y no crea tokens.

## Lo que lees aquí es «cómo es hoy»

Esta red puede cambiar. Conviene saber qué puede cambiar, quién lo cambia y cómo, porque no todo cambia igual. Hay tres capas:

- **Los ajustes.** Números: cuánto es una comisión, cuántos días dura un plazo, qué parte de cada comisión se destruye. Los cambia una votación, con más de dos tercios de todo el stake, cualquier día. Por eso en estas páginas esos números no están escritos a mano: la web pone el valor vigente cuando lees, y el texto dice «ahora mismo» o «hoy». Algunos pueden valer cero: si las comisiones fuesen cero, por ejemplo, dejaría de valer lo dicho sobre el límite al uso.
- **Las reglas.** Cómo funciona el stake, qué mayorías hacen falta, cómo es la propia web. Están guardadas en la red, como una aplicación más, y se sustituyen enteras por votación, con más de dos tercios. Cuando esta documentación dice «las reglas actuales», habla de esta capa.
- **El programa del nodo.** Lo que cada persona instala en su ordenador: comprueba las firmas, ejecuta los bloques y rechaza lo que no cuadra. Este no se vota versión a versión. Lo instala quien mantiene cada nodo. Solo se vota una cosa: cuando una versión nueva cambia cómo se calcula un bloque, a partir de qué bloque empiezan todos a aplicarla.

Y una pieza más, que conviene conocer desde el principio: **la wallet publicadora**. Para que los nodos no tengan que actualizarse a mano, pueden instalar solos el programa que publique una wallet concreta, si una votación la ha autorizado. Quien controla esa wallet decide qué programa ejecutan los nodos que se actualizan solos, sin una votación por cada versión. Es un poder grande, distinto del que da el stake. Existe porque en una red pequeña es la forma práctica de mantener los nodos al día. En esta red la pone el autor; puede quitarla una votación de quien tenga el stake, y cada persona que mantiene un nodo puede desactivar en el suyo la actualización automática. Lo explica [Cómo funciona](11-como-funciona.md).

Hay una cuarta clase de frase en esta documentación, que no es de ninguna capa: **lo que el autor dice de sí mismo**. Se presenta como lo que es.

**Qué no se puede cambiar votando:** el pasado. El programa de cada nodo vuelve a comprobar el libro entero y rechaza cualquier copia en la que falte o esté cambiada una transferencia, un voto o una decisión ya anotados.

**Qué sí se puede cambiar votando:** todo lo demás, de ahí en adelante. Quien reúne más de dos tercios del stake puede aprobar unas reglas nuevas, y unas reglas nuevas pueden cambiar cualquier cosa: también crear tokens o vaciar un saldo. No hay una imposibilidad técnica que lo impida. Lo que protege a los demás son dos cosas: que haga falta esa mayoría, y que todo cambio quede escrito en el libro, a la vista de cualquiera. La protección que falta es que el stake esté repartido. Al empezar no lo está.

## Quién decide

**Mientras el autor tenga más de dos tercios del stake, decide él.** Una propuesta suya se aprueba y se aplica en el mismo instante en que la presenta. Empieza así porque hace falta un primer validador y alguien que tome las primeras decisiones, porque así crea la red el programa si no se le indica otra cosa, y porque así lo eligió el autor. Es un hecho de cómo empieza.

Cómo está en cada momento no hace falta creérselo: en la web, la sección **Red** enseña cada nodo, quién le ha aportado stake y cuánto.

No hay un plan cerrado sobre cómo seguirá. Es un proyecto personal, entre conocidos: la red la usan el autor y personas de su entorno, y los nodos los mantienen él y personas que le conocen y se lo han pedido. No se buscan validadores ni se ofrecen tokens en abierto. [El token](02-el-token.md) explica qué tendría que pasar para que el autor dejase de decidir solo, y hace el cálculo.

## Qué se ha hecho distinto de otras redes de este tipo

- **Se entra con un navegador normal.** No hay que instalar nada.
- **La wallet se crea en la propia web**, en un minuto.
- **Leer es libre.** Puedes abrir cualquier aplicación sin wallet y sin tokens. Los necesitas solo para lo que haya que anotar: enviar, escribir en una aplicación, publicar, votar una propuesta.
- **No hay nada que comprar.** El autor no vende el token. Cómo se reciben los primeros lo explica [Cómo se obtienen](03-como-se-obtienen.md).
- **La red aloja la web entera**, no solo los saldos: las páginas de las aplicaciones también están en el libro.
- **Se puede dejar de mostrar un contenido**, por decisión de quienes sostienen la red. El porqué está en [Por qué existe y qué defiende](10-valores.md).

## Qué no es

**No es una inversión ni un negocio.** Para el autor es un proyecto personal, no profesional. Los tokens que tiene los da sin pedir nada a cambio; él no los vende. Lo que no controla es lo que haga cada cual con los suyos: el token es de quien lo tiene. Que «no tenga precio» describe el presente y no es una promesa, porque no depende de él. [El token](02-el-token.md) lo explica entero.

**No es una empresa ni un servicio con garantías.** Es un experimento técnico cuyo programa puede leer y copiar cualquiera, ideado y desarrollado por una persona, Oriol Egea. Puede fallar, cambiar o empezar de cero, y lo guardado en ella, también los tokens, puede perderse.

**No es anónima.** Tu dirección no lleva tu nombre, pero todo lo que haces con ella es público y queda unido a ella. Quien llegue a saber que esa dirección es tuya verá toda su actividad. Y el nodo por el que entras, como cualquier sitio web, ve desde qué conexión llegas.

**No es privada.** Lo que una aplicación guarda en la red lo puede leer cualquiera.

**No es una red donde «nada se puede quitar».** Quienes la sostienen pueden dejar de mostrar un contenido, y en casos graves borrarlo.

La web tiene además una página **Legal** (en el pie de todas las páginas) con la posición del autor sobre responsabilidad y datos personales.

## Estado actual

Es un programa experimental y una red pequeña. Se ha puesto a prueba con rondas de ataque (ver [Seguridad del proyecto](14-seguridad-del-proyecto.md)), pero no lo ha revisado ninguna empresa o persona externa y casi todo se ha probado en una sola máquina. No le confíes nada que no puedas permitirte perder.

## Glosario

En el orden en que se han presentado. Cuando una palabra tiene dos usos, se dicen los dos.

| Palabra | Qué es |
| --- | --- |
| **Red** | El conjunto de ordenadores que ejecutan el mismo programa. |
| **Nodo** | Cada uno de esos ordenadores. |
| **Dirección web** | Lo que escribes en el navegador para entrar por un nodo. |
| **Libro** | La lista de todo lo ocurrido, que guardan todos los nodos. |
| **Bloque** | Una hoja numerada del libro. |
| **Aplicación** | Una página web que guarda datos en la red. |
| **Token** | La unidad que mide el uso de la red. No es dinero. |
| **Operación** | Cada cosa que se pide anotar en el libro. |
| **Comisión** | Los tokens que consume una operación. |
| **Wallet** | Tu clave y lo que te permite hacer. La web a veces la llama «cuenta»: es lo mismo. |
| **Clave** | El secreto de una wallet. No es una contraseña que tú eliges; [Seguridad práctica](04-seguridad-practica.md) separa las dos cosas. |
| **Dirección** | El texto público, que empieza por `w`, que identifica una wallet. |
| **Firmar** | Marcar algo con una clave. Tú firmas tus operaciones; los validadores firman los bloques que dan por buenos. |
| **Stake** | Tokens tuyos apartados como respaldo de un nodo. Dan peso al decidir. |
| **Aportar stake** | Poner tokens en stake. Lo contrario es **recuperar** tu stake. |
| **Rendimiento** | Los tokens nuevos que la red crea para quien tiene stake en un nodo que valida. Pasan a tu saldo cuando los **cobras**. |
| **Proponer** | Dos usos: un validador propone (escribe) un bloque; una persona propone un cambio para que se vote. |
| **Validar** | Comprobar un bloque y firmarlo. |
| **Validador** | Un nodo con stake suficiente para validar. |
| **Penalización** | La destrucción de parte del stake de un nodo que firma doble. |
| **Votar** | Decidir sobre una propuesta, con el peso del stake. |
| **Ajustes** | Los números de la red. Se cambian por votación cualquier día. |
| **Reglas** | El funcionamiento de la red y su web. Se sustituyen por votación. |
| **Programa del nodo** | Lo que instala quien mantiene un nodo. |
| **Wallet publicadora** | La wallet autorizada, por votación, a publicar el programa que instalan solos los nodos. |
| **Retirar un contenido** | Que los nodos dejen de mostrarlo. En esta documentación «retirar» se usa solo para esto, aunque en la web el botón para recuperar stake se llama **Retirar**. |
| **Presupuesto** | La orientación de partida del autor sobre cómo repartir los tokens. No es una regla ni un plan con fechas. |

**Siguiente:** [El token](02-el-token.md)

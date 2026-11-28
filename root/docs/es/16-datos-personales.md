# Datos personales: qué es público, qué no escribir y cómo pedir que algo se retire

**Para quién es:** para cualquiera que use la red o publique una aplicación en ella, y para quien haya encontrado en la red un dato suyo que no debería estar.

**Qué conviene haber leído antes:** [Qué es webchain](01-que-es.md) y [Seguridad práctica](04-seguridad-practica.md). La página **Legal** de la web (en el pie de todas las páginas) explica, con sus citas, cómo entiende el autor el encaje de la red en el Reglamento General de Protección de Datos (RGPD).

## Lo primero: lo que escribes en la red es público

Todo lo que se guarda en la red lo puede leer cualquiera, y se copia en los nodos de personas distintas. No hay mensajes privados ni datos «solo para mis contactos».

Por eso, la petición más importante de esta página:

- **No escribas datos personales en la red**: ni tuyos que no quieras ver públicos, ni de otras personas. Un nombre con apellidos, un teléfono, una dirección, un documento, una foto de alguien, datos de salud: nada de eso debería entrar.
- **Si publicas una aplicación, no la diseñes para que la gente escriba datos personales en ella.** El autor entiende que quien decide que un dato personal se escriba en la red es quien responde de haberlo publicado.

Publicar datos de otra persona sin su permiso no es un asunto privado tuyo: la ley, por regla general, lo trata como un tratamiento de datos del que respondes tú.

Esta petición es la medida que protege. Como se ve más abajo, lo que se puede hacer después con un dato ya escrito es limitado.

## Qué guarda la red y qué no

| | ¿Se guarda? | ¿Quién lo ve? |
| --- | --- | --- |
| Tus claves y tus 24 palabras | La red no las recibe ni las guarda: están en tu navegador, cifradas con tu contraseña mientras la wallet está bloqueada | Nadie más, si el nodo por el que entras es honrado ([Seguridad práctica](04-seguridad-practica.md)) |
| Tu nombre, correo o teléfono | La red no los pide ni los guarda | — |
| Cookies de seguimiento o analítica | No se usan | — |
| La dirección de red (IP) desde la que te conectas | El programa del nodo no la guarda en disco ni lleva registro de visitas; la tiene en memoria mientras dura tu conexión y, para limitar abusos, unos segundos y transformada. Lo que haga la máquina o el proveedor de quien mantiene el nodo no depende del programa | El nodo por el que entras la conoce mientras te atiende, como cualquier sitio web |
| Las direcciones de wallet y los movimientos de tokens | Sí, siempre | Cualquiera |
| Nombres, dominios y los textos de las operaciones de la propia red (el motivo de una petición, una propuesta, la declaración de quien mantiene un nodo) | Sí. Pueden retirarse, pero no borrarse | Cualquiera, mientras no se retiren |
| Las aplicaciones y lo que se escribe en ellas | Sí, mientras la red no lo borre | Cualquiera, mientras no se retire |

Una dirección de wallet no dice quién eres. Pero todo lo que haces con ella queda unido a esa dirección y a la vista: quien llegue a relacionarla contigo podrá ver toda su actividad. Si pides tokens por un canal en el que se te conoce, estás haciendo tú esa relación ante quien te los envía.

Las aplicaciones alojadas funcionan aisladas de tu wallet, pero ese aislamiento no impide que una aplicación te lleve a otra web o te abra un formulario externo: lo explica [Seguridad práctica](04-seguridad-practica.md).

## Si en la red hay un dato tuyo que no debería estar

Puedes pedir que deje de mostrarse. Hay tres caminos. Ninguno depende de una empresa. **Al empezar, los tres dependen en la práctica de una persona, el autor**, que mantiene el primer nodo y tiene casi todo el stake ([Por qué existe y qué defiende](10-valores.md)).

**1. Escribir a quien mantiene el nodo por el que lo has visto.** Puede hacer que su nodo deje de mostrar un contenido, sin esperar a nadie (tiene que añadirlo a una lista y reiniciar el nodo). Si ha publicado su declaración, está al principio de la página **Legal** de ese nodo y dice cómo contactarle. Si no, escribe al autor. **Este es el camino si no tienes wallet ni tokens.**

**2. Pedir la retirada a toda la red.** Se hace desde la ficha del contenido: búscalo (en **Red → Retiradas**, el botón **Pedir una retirada** lleva al buscador), abre su ficha y pulsa **Pedir que se retire esta app** (o **este dato**, o **el contenido de esta operación**, o **este dominio**). Hace falta:

- una wallet;
- tokens para el depósito (ahora mismo, {{tokens:reportDeposit}}) y para la comisión de la operación;
- elegir un motivo («Datos personales» es uno) y explicarlo por escrito. **Esa explicación queda a la vista de todos para siempre: no repitas en ella el dato que quieres retirar.**

Las peticiones se ven y se votan en **Red → Retiradas**. Si la aprueba quien tiene stake, con más de dos tercios, todos los nodos dejan de mostrar ese contenido.

**3. El borrado.** Para los casos graves, las reglas permiten eliminar del disco de todos los nodos lo que guarda una aplicación, con el 80 % del stake. Solo puede proponerlo quien tiene stake suficiente para proponer.

Cómo funciona cada uno, sus mayorías y sus plazos está en [Por qué existe y qué defiende](10-valores.md) y en [Cómo funciona la red](11-como-funciona.md).

## Lo que de verdad alcanza cada cosa

Conviene saberlo antes de usar la red, no después.

**Retirar (en un nodo o en toda la red) quita el contenido de la web y de las consultas normales. No lo quita del libro.** Cada nodo entrega el libro entero a cualquiera que se lo pida, que es como los nodos se ponen al día unos con otros. Quien descargue el libro sigue viendo lo retirado.

**Borrar elimina lo que guardan las aplicaciones** (su código, un dato, todos sus datos) del disco de los nodos. Tiene tres límites:

- **No alcanza a nombres, dominios ni a los textos de las operaciones de la propia red.** Esos solo pueden retirarse.
- **De lo borrado queda rastro:** qué dirección lo escribió, en qué aplicación, con qué operación y cuándo, y una huella del contenido. Una huella es un número que se calcula a partir del contenido y no permite reconstruirlo; pero para un dato corto y adivinable, como un teléfono o un número de documento, quien sospeche cuál era puede probarlo contra la huella y confirmarlo.
- **No alcanza a las copias que alguien hiciera antes**, ni a lo que haga un nodo con un programa modificado.

**Las direcciones de wallet y los movimientos de tokens no se pueden borrar.** Son la contabilidad de la red.

**Nada de esto es inmediato.** Quien mantiene un nodo tiene que reiniciarlo, y la votación de la red tiene su plazo (salvo que quien decide tenga la mayoría él solo).

Es una limitación de esta tecnología. Por eso lo que protege es no escribir el dato.

## Cómo encaja esto en el RGPD

Lo que sigue es la posición del autor, razonada en la página Legal con las sentencias y directrices en que se apoya. No es una resolución: ningún tribunal ni autoridad se ha pronunciado sobre esta red.

- **Minimización y protección desde el diseño.** La red está hecha para no necesitar datos personales, y el programa del nodo no conserva direcciones IP en disco.
- **Quién responde de cada cosa.** El autor entiende que quien escribe un dato personal en la red decide ese tratamiento y responde de él. Quien mantiene un nodo conserva y entrega una copia de lo publicado sin elegirlo ni conocerlo, y responde de lo que decide: por eso puede dejar de mostrar un contenido en su nodo y puede publicar cómo avisarle.
- **Derecho de supresión.** Es donde estas redes encajan peor en la norma, y la imposibilidad técnica no sirve de excusa. Aquí se atiende de tres maneras: no pidiendo datos, dejando de mostrar (en un nodo o en toda la red) y borrando, con los límites dichos arriba.

Lo que esta página **no** afirma: que exista una decisión que declare esta red conforme al RGPD. Las autoridades europeas desaconsejan guardar datos personales en redes de este tipo; esa es la razón de la petición con la que empieza esta página.

## A quién dirigirte

- **Para ejercer un derecho sobre tus datos, o avisar de un contenido sin tener wallet:** a quien mantiene el nodo por el que accedes, si ha publicado su declaración en la página **Legal**; si no, al autor.
- **Para pedir la retirada en toda la red:** desde la ficha del contenido, como se explica arriba.
- **Para escribir al autor:** por [el repositorio del proyecto en GitHub](https://github.com/oegea/webchain) (es público: no pongas ahí el dato) o por correo a [imoriol@duck.com](mailto:imoriol@duck.com).

**Siguiente:** [Guía para desarrolladores](20-desarrolladores.md)

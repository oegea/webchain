# Datos personales: qué es público, qué no escribir y cómo pedir que algo se retire

**Para quién es:** para cualquiera que use la red o publique una aplicación en ella, y para quien haya encontrado en la red un dato suyo que no debería estar.

**Qué conviene haber leído antes:** [Qué es esto](01-que-es.md) y [Seguridad práctica](04-seguridad-practica.md). La página **Legal** de la web (en el pie de todas las páginas) explica con detalle, y con sus citas, cómo entiende el autor el encaje de la red en el Reglamento General de Protección de Datos (RGPD).

## Lo primero: lo que escribes en la red es público

Todo lo que se guarda en la red lo puede leer cualquiera, y se copia en los nodos de personas distintas. No hay mensajes privados ni datos «solo para mis contactos».

Por eso, la petición más importante de esta página:

- **No escribas datos personales en la red**: ni tuyos que no quieras ver públicos, ni de otras personas. Un nombre con apellidos, un teléfono, una dirección, un documento, una foto de alguien, datos de salud: nada de eso debería entrar.
- **Si publicas una aplicación, no la diseñes para que la gente escriba datos personales en ella.** Quien decide que un dato personal se escriba en la red es quien responde de haberlo publicado.

Publicar datos de otra persona sin su permiso no es un asunto privado tuyo: la ley lo trata como un tratamiento de datos del que respondes tú.

## Qué guarda la red y qué no

| | ¿Se guarda? | ¿Quién lo ve? |
| --- | --- | --- |
| Tus claves y tus 24 palabras | No salen de tu navegador, donde están cifradas | Nadie más |
| Tu nombre, correo o teléfono | La red no los pide ni los guarda | — |
| Cookies de seguimiento o analítica | No se usan | — |
| La dirección de red (IP) desde la que te conectas | El programa del nodo no la guarda ni lleva registro de visitas; la usa unos segundos, en memoria y transformada, para frenar abusos | El nodo por el que entras la conoce mientras te atiende, como cualquier servidor web |
| Las direcciones de wallet y los movimientos de tokens | Sí, siempre | Cualquiera |
| Lo que publicas (aplicaciones, nombres, lo que escribes en una aplicación) | Sí, mientras la red no lo retire o lo borre | Cualquiera |

Una dirección de wallet no dice quién eres. Pero todo lo que haces con ella queda unido a esa dirección y a la vista: quien llegue a relacionarla contigo podrá ver toda su actividad. Si pides tokens por un canal en el que se te conoce, estás haciendo tú esa relación ante quien te los envía.

Las aplicaciones alojadas funcionan aisladas de tu wallet, pero ese aislamiento no impide que una aplicación te lleve a otra web o te abra un formulario externo: lo explica [Seguridad práctica](04-seguridad-practica.md).

## Si en la red hay un dato tuyo que no debería estar

Puedes pedir que deje de servirse. Hay tres caminos, de más rápido a más amplio, y ninguno depende de una empresa:

1. **Escribir a quien mantiene el nodo por el que lo has visto.** Cada operador puede dejar de servir un contenido en su nodo. Es lo más rápido, porque depende de una sola persona. Su declaración, en la página Legal, dice cómo contactarle.
2. **Pedir la retirada a la red.** Cualquiera puede presentar una petición de retirada desde **Red → Retiradas**. Si la aprueba quien tiene stake, con la mayoría que exigen las reglas, el contenido deja de servirse en todos los nodos.
3. **El borrado.** Para los casos graves, las reglas permiten eliminar del disco de todos los nodos lo que guarda una aplicación, sin invalidar el libro, con una mayoría más exigente.

Cómo funciona cada uno, sus mayorías y sus plazos está en [Valores](10-valores.md) y en [Cómo funciona la red](11-como-funciona.md).

Al pedirla se indica el motivo, y «Datos personales» es uno de los que ofrece el formulario.

## Lo que no se puede deshacer

Conviene saberlo antes de usar la red, no después:

- **Las direcciones de wallet y los movimientos de tokens no se pueden borrar ni alterar.** Son la contabilidad de la red.
- **Dejar de servir no siempre es borrar.** La retirada impide que los nodos entreguen el contenido; el borrado lo elimina de sus discos. Quien lo copió antes puede conservar su copia.
- **Un nodo puede tardar.** Cada operador decide en su nodo, y la votación de la red tiene su plazo.

Es una limitación de esta tecnología. La red la reduce todo lo que puede: no pide datos, advierte de que lo escrito es público, y prevé desde el diseño cómo retirar y cómo borrar.

## Cómo encaja esto en el RGPD

Lo que sigue es la posición del autor, razonada en la página Legal con las sentencias y directrices en que se apoya. No es una resolución: ningún tribunal ni autoridad se ha pronunciado sobre esta red.

- **Minimización y protección desde el diseño.** La red está hecha para no necesitar datos personales, y el programa del nodo no conserva direcciones IP.
- **Quién responde de cada cosa.** Quien escribe un dato personal en la red decide ese tratamiento y responde de él. Quien mantiene un nodo conserva y sirve una copia de lo publicado sin elegirlo ni conocerlo, y responde de lo que decide: por eso cada operador puede dejar de servir un contenido y publica cómo avisarle.
- **Derecho de supresión.** Es donde estas redes encajan peor en la norma, y la imposibilidad técnica no sirve de excusa. Aquí se atiende de las tres maneras descritas arriba: no pidiendo datos, retirando y borrando.

Lo que esta página **no** afirma: que exista una decisión que declare esta red conforme al RGPD. Las autoridades europeas desaconsejan guardar datos personales en redes de este tipo; esa es justo la razón de la petición con la que empieza esta página.

## A quién dirigirte

- **Para ejercer un derecho sobre tus datos:** al operador del nodo por el que accedes, por los medios que indique su declaración en la página Legal.
- **Para avisar de un contenido:** la petición de retirada (**Red → Retiradas**).
- **Para escribir al autor:** por [el repositorio del proyecto en GitHub](https://github.com/oegea/webchain) o por correo a [imoriol@duck.com](mailto:imoriol@duck.com).

**Siguiente:** [Guía para desarrolladores](20-desarrolladores.md)

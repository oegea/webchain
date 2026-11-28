# Por qué existe y qué defiende

**Para quién es:** para quien quiere entender el porqué del proyecto antes de usarlo, sostenerlo o criticarlo.

**Qué conviene haber leído antes:** las páginas de la primera parte, sobre todo [Qué es webchain](01-que-es.md) y [El token](02-el-token.md).

## De dónde parte

Durante un tiempo cualquiera pudo poner en pie un sitio web propio. Hoy publicar depende, casi siempre, de unas pocas plataformas que deciden qué se ve y qué desaparece, y que pueden cambiar sus condiciones cuando quieran.

Este proyecto parte de una convicción de su autor: publicar sin pedir permiso —un texto, una herramienta, el trabajo de un grupo— es valioso, y conviene que exista una forma de hacerlo que no dependa de la voluntad de una empresa.

Al empezar, eso es un objetivo y no un hecho. Para publicar hacen falta tokens, y casi todos los tiene el autor; se dan gratis a quien los pide. Mientras sea así, publicar aquí depende de una persona. Dejaría de depender de ella en la medida en que los tokens estuvieran en más manos.

Está pensado para quien aprende por su cuenta, para quien enseña, para un grupo de investigación, una asociación o un medio pequeño.

Por eso la red está construida para no tener una empresa que la controle, sus reglas son públicas y solo cambian por votación. Al principio esa votación la decide una persona, el autor. El final de esta página vuelve sobre ello.

## Qué se intenta y qué no

**Se intenta** poner en marcha una red repartida entre varias personas que funcione y que cualquiera pueda usar: comprobar si una red así puede ser útil y comprensible.

**No se intenta** hacer negocio. Para el autor, Oriol Egea, que lo ideó y lo programó, es un proyecto personal y no profesional: los tokens que tiene los da gratis y no los vende. El programa es de código abierto: cualquiera puede leerlo, usarlo, modificarlo o montar su propia red.

No hay un plan cerrado. Es un proyecto personal. No se buscan validadores: no hay convocatoria ni condiciones publicadas. Los nodos que validan son del autor y de personas que él conoce personalmente y que forman parte del proyecto, con quienes lo ha hablado. El protocolo es abierto: cualquiera puede montar un nodo con el programa, que es libre. Repartir el gobierno de la red sigue siendo un objetivo, y se hace por esa vía: cediendo stake a personas que el autor conoce. Qué supondría que el stake se repartiera está en [El token](02-el-token.md).

## Por qué en esta red se puede retirar material

Sería cómodo decir que en una red como esta «nada se puede borrar». Aquí se ha decidido lo contrario, por dos razones.

**Primera: quienes sostienen la red son personas, y responden.** Quien mantiene un nodo entrega desde su máquina lo que la red aloja, vive en algún lugar y está sujeto a sus leyes. Si no pudiera dejar de servir un contenido, la única forma de cumplir una orden sería apagar el nodo. Una red así solo podrían sostenerla quienes estuvieran dispuestos a incumplir la ley.

**Segunda: hay contenidos que dañan a personas concretas**, y ese daño dura mientras el contenido se sirve: una suplantación, una campaña de acoso, datos personales publicados sin permiso. Poder dejar de servirlo es lo único que lo detiene.

Y no es un caso teórico: hoy cualquiera genera una aplicación en minutos, y una estafa se publica con la misma facilidad que un blog.

El coste de esta decisión es real: el mismo mecanismo que retira una estafa puede retirar algo legítimo si lo vota una mayoría suficiente. El resto de la página explica qué se ha hecho para que eso sea difícil y quede a la vista.

## Quién puede hacerlo: tres vías

Lo importante no es solo que se pueda, sino **quién** puede y **con cuánto acuerdo**. Hay tres vías. Cada una alcanza más que la anterior y exige, por eso, un acuerdo más amplio. Ninguna está en manos de un usuario suelto: un usuario no puede retirar nada; puede pedirlo.

### Vía 1: quien mantiene un nodo, en su nodo

Quien mantiene un nodo puede hacer que su nodo deje de servir un contenido concreto. Lo decide solo, bajo su responsabilidad, sin esperar a ninguna votación: porque se lo exige una autoridad de su país, porque alguien le ha avisado o porque lo ha visto él.

Tiene que añadirlo a una lista y reiniciar el nodo. El efecto se limita a su nodo. Los demás siguen sirviendo ese contenido mientras quienes los mantienen o la red no decidan otra cosa. Y es público: cada nodo muestra la lista de lo que ha bloqueado por su cuenta (en **Red → Retiradas**).

### Vía 2: la red retira un contenido, por votación

Cualquier persona con una wallet puede pedir que algo se retire de **toda** la red: una aplicación, un dato que una aplicación guardó, un nombre, un dominio o el contenido de una operación. Tiene que explicar el motivo por escrito, y deja el depósito que fija un ajuste (ahora mismo, {{tokens:reportDeposit}}), pensado para frenar las peticiones en masa. No se avisa de forma especial a quien publicó el contenido: la petición es pública, como todo.

**El depósito no vuelve a quien pide sin tener stake**, prospere o no la petición. Según las reglas actuales se reparte entre los primeros veinte que voten, en proporción a su stake y sea cual sea su voto. Quien pide teniendo stake vota al presentarla y entra en ese reparto; si nadie más vota, lo recupera entero. Mientras una persona decida sola, a esa persona pedir una retirada no le cuesta el depósito.

Quienes tienen stake votan durante un plazo (ahora mismo, {{param:flagDays}} días). La retirada se aprueba con más de dos tercios de todo el stake a favor: la misma mayoría que hace falta para cambiar una regla. Si se aprueba, ningún nodo sirve ya ese contenido.

Tres precisiones:

- **Retirar no es borrar.** El contenido deja de mostrarse en la web y en las consultas normales, pero sigue en la copia del libro de cada nodo, y esa copia se entrega entera a quien la pide para ponerse al día. Quien descargue el libro lo sigue viendo. Vale igual para lo que alguien bloquea en su nodo.
- **Una retirada se puede deshacer** con otra votación, que puede pedir cualquiera y también deja depósito. Hay una excepción: un nombre retirado se le quita a quien lo tenía, y deshacer la retirada lo deja libre para alquilarlo otra vez; no se lo devuelve.
- **Retirar no toca el saldo de ninguna wallet.** Si se retira una operación que movió tokens, deja de verse su contenido; el movimiento se mantiene.

### Vía 3: la red borra un contenido

Para lo que no debe seguir existiendo en ningún disco existe el borrado. A diferencia de la retirada, solo puede proponerlo quien tiene stake suficiente para proponer. Las reglas actuales exigen el 80 % de todo el stake a favor, con el motivo por escrito. Cuando se aprueba, cada nodo elimina ese contenido de su disco y conserva solo su huella, que sirve para comprobar que el resto del libro no ha cambiado. Queda además a la vista qué dirección lo escribió, en qué aplicación y cuándo. Y la huella, para un dato corto y adivinable como un teléfono, permite a quien lo sospeche comprobar cuál era ([Datos personales](16-datos-personales.md)). Es irreversible, y por eso es lo más difícil de aprobar.

Solo alcanza a contenido de aplicaciones: su código, un dato o todos los datos que guarda. Un nombre, un dominio o el texto de una operación de la propia red solo pueden retirarse. Y tiene un límite práctico: no puede eliminar las copias que alguien hiciera antes, ni garantizar lo que haga un nodo con un programa modificado.

### Si no usas la red y algo en ella te perjudica

Tienes dos caminos que no exigen wallet ni tokens:

- **Escribir a quien mantiene el nodo** por el que lo has visto. Puede dejar de servirlo en su nodo sin esperar a nadie. Si ha publicado una declaración con su forma de contacto, está al principio de la página **Legal** de ese nodo.
- **Abrir un aviso en el repositorio del proyecto** (`https://github.com/oegea/webchain`) o escribir a `imoriol@duck.com`, describiendo el contenido y el motivo. El repositorio es público: no incluyas ahí datos personales.

Pedir la retirada en toda la red sí exige una wallet y el depósito.

### Aparte: la parada de emergencia

Hay un cuarto mecanismo que no actúa sobre contenidos: ante un fallo que se está explotando o un ataque en curso, la mitad o más del stake puede detener la red un tiempo limitado (ahora mismo, {{param:haltHours}} horas). Está explicado en [Cómo funciona](11-como-funciona.md).

## Qué no alcanzan retirar ni borrar

Retirar, borrar o parar no pueden crear tokens ni quitar a una wallet su saldo, su stake o su voto. Dos precisiones: si se borra una aplicación, los tokens que tuviera pasan a quien la publicó; y durante una parada nadie puede mover nada. Y ninguno puede reescribir el pasado. Cada nodo comprueba la copia del libro que recibe. La rechaza si le falta un saldo, un voto o una operación de la propia red. Y si le falta un contenido, solo la acepta cuando el libro mismo lleva la orden de borrarlo. Borrar tampoco es sustituir: un contenido puede desaparecer, pero nadie puede poner otro en su lugar.

Otra cosa son las reglas mismas. **Quien reúne más de dos tercios del stake puede aprobar unas reglas nuevas, y unas reglas nuevas pueden cambiar cualquier cosa de ahí en adelante**, también cómo se crean o se mueven los tokens. No hay una imposibilidad técnica que lo impida. Lo que protege a los demás son dos cosas: que haga falta esa mayoría y que todo cambio quede escrito y a la vista. La protección que falta es que el stake esté repartido, y al empezar no lo está.

## Cuando las leyes no coinciden

Los nodos pueden estar en países distintos, y las leyes no dicen lo mismo en todos. Lo que un tribunal ordena retirar en un país puede ser una publicación legítima en otro.

La red no resuelve ese desacuerdo imponiendo a todos la ley más restrictiva, ni ignorándolas todas. Lo resuelve separando las vías. Quien mantiene un nodo sujeto a esa ley bloquea el contenido en su nodo y cumple. El resto de la red decide aparte: si no hay un acuerdo amplio, el contenido sigue disponible por los demás nodos.

Es una consecuencia buscada. Protege a quien mantiene el nodo, que puede cumplir su ley sin abandonar la red. Y protege a quien publica, porque la decisión de un solo país no basta para que algo desaparezca en todas partes.

## La posición sobre la censura

Censurar es impedir que alguien publique porque a quien tiene el poder no le gusta lo que dice. El autor está en contra. El diseño lo dificulta de tres maneras: retirar algo de toda la red exige más de dos tercios del stake; cuanto más grave es la medida, más acuerdo pide; y todo queda a la vista. Esas barreras valen cuando el stake está repartido. Al empezar no lo está: más abajo se dice qué supone.

**El mecanismo no fija qué motivos valen.** Lo decide en cada caso quien vota, con el motivo por escrito. Dos tercios del stake pueden retirar cualquier contenido por cualquier motivo.

Lo que hay, además del mecanismo, es un criterio que el autor declara para sus propios votos: retirar lo que casi todos los ordenamientos persiguen, como el terrorismo y la violencia organizada, el daño a menores, el acoso, el fraude y la exposición de datos personales de quien no lo ha consentido. En el discurso de odio las leyes no coinciden entre países, pero el criterio del autor está decidido: mientras tenga stake, votará por retirarlo. Es un criterio, no una regla, y no obliga a nadie más.

Lo que el autor piensa de estos límites, y lo que no está dispuesto a sostener, está en [Libertades y límites](10b-libertades-y-limites.md).

Lo que limita el abuso de estos mecanismos:

- **Todo es público.** Cada petición, su motivo, quién la presentó, quién votó y qué: queda en el libro.
- **Más gravedad, más acuerdo.** Más de dos tercios para retirar; el 80 % para borrar.
- **Lo reversible se puede revertir.** Una retirada se deshace con otra votación (con la excepción de los nombres).
- **Ninguno quita a una wallet su saldo, su stake ni su voto.**

**El límite del principio.** Mientras el autor tenga más de dos tercios del stake, puede aprobar una retirada solo y en el acto; con el 80 %, un borrado. Lo anterior sigue valiendo —todo queda a la vista, y retirar no toca el saldo de nadie—, pero el contrapeso llega cuando el stake está repartido. Qué tendría que pasar para eso está en [Reparto y gobierno](12-reparto-y-gobierno.md).

**Siguiente:** [Libertades y límites](10b-libertades-y-limites.md)

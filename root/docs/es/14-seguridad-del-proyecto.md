# Seguridad del proyecto: cómo se ha puesto a prueba y cómo avisar de un fallo

**Para quién es:** para quien quiere saber cuánto puede fiarse del programa, y para quien ha encontrado un fallo y quiere avisar.

**Qué conviene haber leído antes:** [Cómo funciona la red](11-como-funciona.md).

## El método: rondas de ataque independientes

Quien escribe un programa prueba lo que se le ocurre. Un atacante prueba lo que no se le ocurrió a quien lo escribió. Por eso las pruebas propias no bastan.

El método que se ha seguido aquí es repetir **rondas de ataque**. En cada ronda, un revisor que no ha escrito el código y no conoce los arreglos anteriores más que por los documentos recibe un encargo: romper la red y demostrarlo. Conviene decir qué es ese revisor: en la práctica, **un agente de inteligencia artificial nuevo en cada ronda**, sin memoria de las anteriores. No es una auditoría de una empresa especializada ni de una persona externa.

Cada ronda sigue los mismos pasos:

1. El código se congela mientras dura. El revisor trabaja en solo lectura, levanta sus propios nodos y ataca.
2. Entrega un informe: cada fallo encontrado, su gravedad y el guion que lo demuestra (un programa pequeño que reproduce el ataque paso a paso). Distingue lo demostrado de lo sospechado, y dice qué no llegó a probar.
3. Cada fallo grave se reproduce antes de darlo por cierto.
4. Se corrige buscando la causa de fondo, no tapando el caso concreto. Si el arreglo de fondo es demasiado grande, no se disfraza: se anota como límite conocido.
5. Cada fallo corregido deja una prueba que reproduce el ataque, y el guion del atacante se vuelve a ejecutar contra el arreglo.
6. Se escribe qué falló, por qué se pudo abusar, por qué no se vio antes y cómo puede repetirse. Y se lanza la ronda siguiente, con un revisor nuevo.

Se considera **grave** lo que permita crear o destruir tokens, robar o congelar tokens de otro, descuadrar la contabilidad, saltarse un plazo, falsear una votación, parar la red o un nodo con poco coste, hacer que nodos honrados calculen resultados distintos, o bloquear las operaciones de otros.

Además de las rondas, el proyecto tiene una batería de pruebas automáticas que incluye una red real de cuatro nodos.

## Cuántas rondas y qué encontraron

Cuando se escribió esta página (noviembre de 2026), el repositorio documentaba **dieciocho rondas**. Qué salió de ellas:

- **Las primeras rondas encontraron fallos graves, y algunos críticos.** Entre ellos: una forma de crear tokens de la nada; varias formas de parar la red entera sin tener stake y casi sin coste; casos en que dos nodos honrados calculaban resultados distintos; y una forma de anular la penalización por doble firma.
- **Varias rondas rompieron el arreglo de la ronda anterior.** Es el dato más incómodo y el más útil: durante un tramo largo, cada corrección que consistía en subir un límite o tapar el campo señalado caía en la ronda siguiente. Aguantaron las correcciones que cambiaron el diseño.
- **La ronda 11 fue la primera sin fallos graves. La 12, pensada para confirmarlo, no lo confirmó**: encontró una puerta que nadie había mirado (el fichero adjunto a una operación), con dos fallos críticos.
- **La ronda 14 cerró la primera versión** sin fallos graves. No encontró forma de que alguien sin stake cree o robe tokens, pare la red o escriba en el libro sin pagar.
- **Las rondas 15 a 18 cubrieron lo añadido después**: las claves cifradas del nodo, las órdenes para operarlo, la app del Ledger y la actualización automática. La 15 encontró tres problemas graves (dos en las herramientas de quien mantiene un nodo y uno en la instalación de la app del Ledger, que afectaba al ordenador del usuario) y ninguno en lo que firma el aparato. La 16 encontró que el arreglo de la 15 abría la puerta a una doble firma, y otro fallo grave en las herramientas del nodo. La 17 encontró dos fallos graves más en arreglos recientes: el bloqueo que impide arrancar dos veces el mismo nodo seguía teniendo un hueco, y el Ledger podía firmar una propuesta enseñando distinto un dato con efecto. Los dos se corrigieron. En la actualización automática la 17 no encontró nada grave, aunque trabajó en buena parte leyendo el código, lo que no equivale a confirmarlo. La 18, ya ejecutando, tampoco encontró nada grave en ella.

Los fallos se agrupan en siete familias, que el proyecto usa ahora como lista de comprobación:

1. Fiarse de un dato que elige el adversario.
2. Imponer algo a un tercero sin su consentimiento.
3. Usar el cómputo como arma: hacer que la operación de otro agote su tope.
4. Arreglar una cosa y abrir otra.
5. Corregir un dato derivado al leerlo, después de haber cambiado aquello de lo que depende.
6. Avisar de un problema en vez de impedirlo.
7. Aceptar un dato de un tipo distinto del esperado.

El detalle de cada ronda está en `docs/seguridad-lecciones.md`, el método en `COMO_PROBAR_SEGURIDAD.md` y lo que queda sin resolver en `PENDIENTES.md`, los tres en el repositorio.

## Qué no garantiza todo esto

- **No demuestra que no queden fallos.** Dieciocho rondas en las que casi cada una encontró algo dicen sobre todo que la siguiente puede encontrar más. El criterio con que se cerró la primera versión no fue «cero fallos», que no se alcanza nunca, sino este: una ronda en la que nadie sin stake consigue robar, crear tokens, parar la red ni escribir sin pagar. Desde entonces, la regla es hacer una ronda cuando cambia el núcleo, el nodo, el intérprete que ejecuta las aplicaciones o las reglas. No todo lo añadido la ha tenido ya.
- **No dicen nada de lo que puede hacer quien tiene mayoría de stake.** Las rondas buscan lo que puede hacer alguien **sin** esa mayoría. Lo que puede hacer quien la tiene (cambiar las reglas) no es un fallo: es el diseño, y está explicado en [Reparto y gobierno](12-reparto-y-gobierno.md).
- **No es una auditoría externa.** Nadie ajeno al proyecto ha revisado el código de forma profesional.
- **Casi todo se ha probado en una sola máquina.** No se ha visto cómo se comportan máquinas de distinto tipo ejecutando el mismo libro.
- **No hay uso real.** Una red con pocas personas no enseña lo que enseña una con muchas.
- **Hay piezas menos probadas que otras.** La actualización automática es la más delicada; la app del Ledger se ha probado en un único aparato físico; y el visor que enseña esta documentación (el conversor que la pasa a página web) y los últimos cambios de la web están pendientes de su ronda.
- **Hay límites conocidos sin resolver**, resumidos en [Cómo funciona](11-como-funciona.md).

La conclusión del propio proyecto es esta: software experimental, razonable para una red pequeña cuyos tokens hoy no tienen valor monetario, y no para dinero de verdad.

## Cómo avisar de un fallo de seguridad

Si encuentras algo que crees que es un fallo de seguridad, se agradece mucho que avises.

**Dónde.**

- Por correo, a `imoriol@duck.com`. Es la vía adecuada para lo delicado, porque es privada.
- Por GitHub, en el repositorio `https://github.com/oegea/webchain`. Ten en cuenta que lo que escribas ahí es público.

**Se agradece que no lo publiques antes de avisar.** Si el fallo permite hacer daño (mover fondos ajenos, parar la red, ejecutar algo en un nodo), escribir primero en privado da margen para corregirlo antes de que alguien lo aproveche. Es una petición, no una condición: tú decides.

**Qué incluir en el aviso.**

- **Qué has encontrado**, en una o dos frases, y a qué parte afecta (el nodo, las reglas, la web, la app del Ledger, la actualización automática).
- **Qué permite hacer** y quién podría hacerlo: ¿hace falta tener stake?, ¿cuánto cuesta?
- **Cómo reproducirlo**: los pasos, y si lo tienes, el guion o la operación exacta.
- **Dónde lo has probado**: en una red propia en tu máquina, o en la red en marcha. Lo recomendable es lo primero: montar una red local es cuestión de dos órdenes (están en [la guía para desarrolladores](20-desarrolladores.md)), y así no afectas a nadie.
- **Con qué versión** del programa: la que muestra el nodo, o el identificador del cambio en el repositorio.
- **Qué has visto y qué solo sospechas.** Las dos cosas sirven, pero conviene distinguirlas.
- Si quieres que se te mencione al corregirlo, y cómo.

No incluyas datos personales de terceros ni claves reales.

Ten presente que el proyecto lo mantiene una persona: no hay un equipo de guardia ni un programa de recompensas, y la respuesta puede tardar.

Si lo que quieres avisar no es un fallo del programa sino **un contenido** que no debería estar en la red, el camino es otro: la petición de retirada, explicada en [Por qué existe y qué defiende](10-valores.md).

**Siguiente:** [El token y la ley](15-el-token-y-la-ley.md)

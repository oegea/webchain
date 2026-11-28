# 0044 · Fronteras de datos con medida de forma; el tiempo real como defensa de cada nodo

**Estado:** vigente.

## Contexto

Las rondas 4, 5 y 6 de ataque encontraron tres veces el mismo fallo en sitios distintos: un dato de un tercero,
pequeño en bytes pero anidado miles de niveles, llegaba a una función que recorre el dato (serializarlo, medirlo,
calcular su huella) y agotaba la pila. Cada vez se arregló el campo señalado (argumentos, resultado, detalle de
error) y quedó otro sin cubrir (campos desconocidos de la operación).

La ronda 6 demostró además que el contador de cómputo no acota el tiempo real: cuenta instrucciones del
intérprete, y una sola instrucción (buscar un texto dentro de otro, copiar una lista, comparar dos textos) puede
trabajar sobre todo lo que quepa en memoria. Una operación de 250 unidades de cómputo ocupaba 25 segundos de CPU.

## Decisión

**1. Una sola puerta de entrada.** Todo JSON que llega de fuera (peticiones, mensajes entre nodos, respuestas de
otros nodos, manifiestos) se lee con `parseJson`, que mide el anidamiento sobre el texto antes de interpretarlo
(96 niveles; 8 donde basta). Ningún dato más profundo existe dentro del proceso, lleve el campo que lleve.

**2. Una sola puerta de salida del sandbox.** Resultado, código y detalle de error se miden (tamaño y forma) en
`done`, para éxito y para fallo.

**3. Una operación solo tiene sus campos.** Los que no son suyos no van firmados: el nodo los descarta al recibirla
y, desde la versión 3, una operación que los lleve no es válida en un bloque.

**4. Tiempo real: defensa local, no regla de la red, y con un corte que se cumple.** El resultado de una
operación tiene que ser idéntico en todos los nodos, así que el reloj no puede decidir si una operación es válida.
Pero sí qué hace cada nodo:

- al **proponer**, una operación de app que tarda más de 100 ms no entra en su bloque, y esa app queda apartada 10
  minutos en ese nodo (repetir el ataque exige publicar otra app, que cuesta); entre todas las operaciones de apps
  de un bloque, 400 ms: las que no caben esperan al siguiente;
- al **votar la propuesta de otro**, 1 s por operación y 4 s por bloque; pasado, no la vota (en este consenso, no
  votar una propuesta es siempre seguro: solo cuesta una ronda);
- al **aplicar un bloque ya decidido** (sincronizar, recargar) no hay reloj.

El corte es real: cuando hay límite de tiempo, la lógica de la app corre en **otro hilo** (`src/vmhost.js`), y el
hilo principal espera sobre memoria compartida, sirviéndole las lecturas del estado; si el tiempo vence, mata el
hilo. Parar el motor desde fuera es lo único que funciona, porque el motor solo deja mirar el reloj cada 10.000
instrucciones, y un bucle de funciones nativas apenas ejecuta instrucciones.

**5. Versión 3, para las apps:** las búsquedas en texto cobran cómputo por el producto de los tamaños antes de
ejecutarse, y la memoria baja de 32 MB a 1 MB. Reducen el trabajo que cabe en una operación, pero **no** son la
defensa: el contador de cómputo no acota el tiempo y no se puede hacer que lo acote sin un motor propio.

## Revisión (ronda 7 de ataque): la primera versión de esta decisión era falsa

La primera versión miraba el reloj *dentro* del motor, entre tramos de instrucciones, y este documento afirmaba que
con eso «un cliente sin stake ya no puede detener la red». No era verdad. Un bucle como
`for (…) s = 'ab'.repeat(250000)` trabaja segundos con unas pocas instrucciones: el reloj no llegaba a mirarse, la
operación «tardaba 5 s con un límite de 250 ms», y doce operaciones de 308 bytes pararon una red real durante más
de dos minutos, gratis. El error fue medir la defensa solo con los casos con los que la había diseñado. La decisión
4 de arriba es la corregida.

## Revisión (ronda 8 de ataque): un solo entorno para las apps

Ejecutar en un hilo solo al proponer y votar creó dos entornos, y no daban lo mismo: el límite de anidamiento que
saltaba era el de la pila del hilo de la máquina (distinto en cada hilo, y distinto en frío y en caliente), no el
del motor. Una operación salía bien al votarse y fallaba al recargar el libro: red sin poder reiniciarse. Además,
cada desbordamiento dejaba dañado el motor, que se reutilizaba; y el límite de memoria solo rechazaba una reserva
suelta mayor que él (seiscientas de 1 MB «cabían» en 1 MB).

Queda así:

- **Las apps se ejecutan siempre en el hilo del motor**: al proponer, al votar y al aplicar (aquí, sin reloj).
- **El hilo tiene 256 MB de pila**, para que el límite que salte sea siempre el del motor, que es exacto. Medido:
  mismos umbrales con 64 y con 512 MB, en frío y en caliente.
- **Un motor nuevo para cada operación** (2,4 ms): lo que hizo una no altera la siguiente.
- **La memoria se mide en el propio motor** al terminar: desde la versión 3, una operación de app que lo hace crecer
  por encima de 64 MB falla (igual para todos, porque el motor nace siempre igual); antes de la 3, el nodo no la
  propone ni la vota.
- **Un fallo del motor nunca es un resultado**: al proponer, la operación no entra; al votar, no se vota; al
  aplicar un bloque decidido, el nodo se detiene en vez de anotar algo que no puede garantizar.

## Revisión (ronda 9 de ataque): el reloj y la zona horaria de la máquina

El motor pide la hora y la zona horaria a quien lo aloja. La lógica de las apps sustituía `Date` por una versión
con la hora del bloque, pero el original seguía alcanzable, y los métodos de hora local usaban la zona de cada
máquina: un nodo en otra zona horaria se separaba del resto con una app que solo leía la hora. En el hilo del
motor, `Date` es ahora uno fijo: «ahora» es la hora del bloque de la operación en curso y la zona es siempre UTC.
Es la frontera que faltaba: todo lo que el motor pide a la máquina tiene que ser igual en todas.

El «código» de error de un recibo, que la primera versión de este documento daba por medido, no lo estaba (hasta
700 KB por operación). Ahora sí: 64 caracteres como código, 300 como texto, y además se recorta en la salida.

## Revisión (ronda 21, ADR 0051): la puerta medía una sola cosa

«Todo JSON externo se lee con `parseJson`, que mide el anidamiento» cerró la familia de la pila, y se dio la frontera
por hecha. Pero medir el anidamiento no acota lo que cuesta interpretar: 25 MB de claves cortas pasaban esa medida y
ocupaban el hilo del consenso 4,4 s por petición sin firma. Desde el [ADR 0051](0051-la-frontera-mide-antes-de-interpretar.md)
la frontera mide también **cuánto** se va a interpretar (bytes fuera del zip, piezas de un bloque), lo grande se
autentica antes de interpretarlo, y las respuestas que el nodo pide tienen tope mientras llegan (`src/wire.js`).
`parseJson` sigue siendo la lectura de los textos pequeños (un saludo, un manifiesto, el estado de un par).

## Límite conocido

- Un bloque ya decidido se aplica sin reloj. Lo que puede haber dentro está acotado por lo que aceptaron quienes lo
  votaron (4 s por bloque en sus máquinas; 0,4 s si lo propuso un nodo honrado), pero no hay cota determinista:
  una máquina mucho más lenta tarda proporcionalmente más en sincronizar.
- Alguien que pague comisiones puede llenar cada bloque con operaciones que consuman ese medio segundo: el libro
  crece en tiempo de recálculo a su costa. La respuesta de fondo son las instantáneas de estado (aplazadas).
- La cota determinista exigiría medir el cómputo dentro del motor, ponderando cada instrucción por el tamaño de
  sus operandos: un motor propio. Queda fuera de este cambio.

## Alternativas descartadas

- **Seguir tapando campos uno a uno:** es lo que falló tres veces.
- **Reloj como regla de validez:** nodos de distinta velocidad discreparían sobre el mismo bloque.
- **Quitar funciones del lenguaje a las apps** (texto, números grandes): rompe apps legítimas y no cubre los
  operadores (`+`, comparaciones, copia de listas), que tienen el mismo problema.

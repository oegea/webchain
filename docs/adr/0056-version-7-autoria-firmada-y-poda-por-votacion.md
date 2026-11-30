# 0056 · Versión 7 del protocolo: la autoría de cada operación va en el recibo firmado, y la poda empieza por votación

Fecha: 2026-11-30 · Estado: aceptada (pendiente de su ronda de ataque)

## Contexto

La ronda 31 (dos auditores, sobre el borrado ordenado y sobre la poda del ADR 0055) dejó dos problemas que no se
arreglan sin que todos los nodos cambien de comportamiento a la vez.

**1. De una operación borrada, nada firmado dice de quién era.** Al borrar una operación por orden de los stakers se
quitan sus datos (ADR 0036). La huella de una operación se calcula sobre todo junto —remitente, servicio, método,
número, pago y datos—, así que sin los datos no se puede recalcular: del bloque firmado solo queda la huella entera,
guardada como un número. Los cinco campos se conservaban al lado, sin que ninguna huella los cubriera. Quien servía
una copia del libro a un nodo nuevo podía (a) rellenarlos con megas, que el nodo guardaba y volvía a servir, y (b)
poner otra wallet como remitente: atribuir a un tercero una operación cuyo contenido se ordenó eliminar. Lo segundo
es justo el dato que un borrado no puede dejar en el aire.

**2. La poda cambia el libro en disco de forma irreversible, y empezaba con el primer arranque del programa nuevo.**
Un programa anterior no sabe leer un libro podado (le faltan zips que para él nada justifica). Si la primera versión
con poda fallaba al poco de arrancar, el lanzador volvía a la anterior (ADR 0047) y esa ya no arrancaba; y un nodo
con el programa anterior no podía sincronizar de uno ya podado. No había un momento en que la red entera supiera
leer lo que la poda deja.

## Decisión

Una versión de protocolo nueva, la **7**, con dos efectos. Como toda versión de protocolo, rige desde que el stake la
vota y pasa su plazo, en todos los nodos a la vez; un nodo cuyo programa no la conoce se detiene.

### El recibo dice de quién es la operación

Desde la versión 7, el recibo de cada operación lleva `op: { from, service, method, nonce, value? }`. Va en la parte
contable del recibo, la que el bloque firma dentro de su resultado (`receiptCommit`) y la que un borrado conserva
(`redactReceipt`). Al aplicar un bloque por su acta, cada operación —borrada o no— tiene que coincidir con su recibo
en esos cinco campos; un bloque de la 7 sin `op` en un recibo, o uno anterior que lo traiga, se rechaza.

Para las operaciones anteriores a la 7, y sin cambiar ningún resultado ya firmado:

- una operación borrada tiene que tener exactamente la forma que escribe `redactTx` (`erasedForm`): cada campo con el
  tipo y la forma que tuvo que cumplir para entrar en un bloque. Se exige a todo bloque, no solo al recibido;
- al aplicar por acta, las operaciones del bloque tienen que ser exactamente las que llevan a cada remitente de su
  número de operación en el estado al que el acta firmada le deja (`k/nonce:<wallet>`, que no se puede borrar).

### La poda empieza con la versión 7

El programa lleva la cuenta de los zips desde el primer bloque, como hasta ahora, pero no quita nada (ni de memoria,
ni de la carpeta de zips, ni del fichero del libro) mientras la red no esté en la versión 7.

«Estar en la 7» es un hecho del libro, no una previsión: hay un bloque ejecutado con ella y otro encima (para quitar,
dos encima). El último bloque es el único que un nodo puede llegar a descartar, y nada irreversible se apoya en él.
Cuál fue ese primer bloque lo anota la cuenta de los zips al verlo pasar (`Zips.since`), una vez y para siempre. No
se lee de `root/protocol`, que dice cuándo empezó la versión *vigente*: con una versión 8 ese registro cambiaría, y un
libro honrado y podado se habría rechazado mientras el primer bloque de la 8 fuese el último (ronda 33).

La misma condición rige **al aceptar una copia** (revisión de la ronda 32): un hueco que solo la poda explica —el zip
de una versión superada, o el de una operación fallida— vale únicamente en una copia que ya está en la 7. En la
primera redacción de esta decisión se dijo lo contrario («aceptar una copia podada no depende de la versión»), y un
par sin stake podía, antes de que la red votase nada, dejar a un nodo con un libro que el programa anterior no sabe
leer: perdía la vuelta atrás. La condición se puso donde se produce la poda y no en la frontera por la que entra una
copia, que es el primer patrón de la lista de CLAUDE.md. Un hueco amparado por una orden de borrado vale en
cualquier versión.

Desde la 7, además, el servicio de una operación tiene que tener forma de servicio para entrar en un bloque: el
recibo lo repite, y lo que va al recibo no lo cobra nadie. Es la primera regla que deja sin validez operaciones ya
admitidas en la cola de un nodo; por eso la cola vuelve a pasar entera por su puerta (`shape`, la misma que al
admitir) cada vez que cambia la versión que regirá en el bloque siguiente, en todos los nodos y no solo en el que
propone (ronda 33; `test/cola.js`).

## Alternativas descartadas

- **Huella de la operación en dos partes** (`huella(campos) + huella(datos)`), de modo que la operación borrada lleve
  su propia prueba. Es la forma más limpia, y da la misma garantía. Se descarta por su alcance: la huella de una
  operación es su identificador, y lo usan la cola de cada nodo, los índices, los recibos, la API y las apps
  (`ctx.tx`). Tendría dos fórmulas según la versión del bloque, y cada uno de esos sitios tendría que saber cuál
  toca: «dos caminos para lo mismo», el patrón que más veces ha fallado aquí. El recibo ya es por operación, ya va
  firmado y se toca en un solo sitio.
- **Solo exigir la forma exacta de los campos.** Cierra el relleno, no la atribución falsa.
- **Solo contrastar con el acta.** Ata remitente y número; no el servicio ni el método, y deja intercambiar dos
  operaciones borradas de un mismo bloque. Se queda como protección de lo anterior a la 7, no como arreglo.
- **Podar con un aviso y un interruptor del operador.** Cada nodo en un momento distinto: la red tendría nodos que
  no saben leer lo que otros sirven, sin que nadie lo haya decidido.
- **Retrasar la poda N arranques o N días.** Un número en lugar de un hecho: nada garantiza que al cabo de N el
  programa al que se vuelve sepa leer el libro.

## Límites conocidos

- **Operaciones anteriores a la versión 7 que se borren después.** Su servicio, su método y su pago no los cubre
  nada firmado: quien sirve una copia puede cambiarlos por otros con forma válida. Y dos operaciones borradas de un
  mismo bloque, de remitentes distintos, pueden intercambiarse entre sí. No se puede arreglar sin reescribir bloques
  ya firmados. En la red real no hay ninguna operación borrada al entrar la 7.
- **Un nodo atrasado que cruza un cambio de protocolo con pares ya podados no se actualiza solo** (ronda 31). Antes,
  sincronizaba hasta el bloque anterior al cambio, veía allí la versión publicada del programa, la instalaba y
  seguía. Con la poda, el zip de aquella versión puede no estar ya en ningún par, y el tramo con huecos se incorpora
  entero o nada (ADR 0052), así que tampoco llega a ese bloque. El nodo se detiene con el aviso de siempre («hay que
  actualizar el software del nodo») y su operador lo actualiza a mano. Arreglo de fondo, no hecho: conservar siempre
  el zip de la versión del programa vigente en cada cambio de protocolo, y que un tramo interrumpido por un protocolo
  desconocido sirva, con su estado ya comprobado, para saber qué versión instalar. Es un mecanismo nuevo; se anota en
  `PENDIENTES.md`.
- **Volver atrás a un programa anterior a este, una vez en la 7, no es posible**: no conoce la versión 7. Es lo que
  ya pasa con cualquier cambio de protocolo, y es la razón de que la poda vaya con uno.

## Cómo se pasa a la 7 en una red en marcha

1. Se publica el programa que conoce la 7; los nodos lo instalan (solos o a mano) y siguen en la 6, sin podar.
2. Con todos los validadores ya en ese programa y tras el tiempo que se quiera de rodaje: `webchain propose protocol 7`.
3. Pasado el plazo votado (`protocolHours`), el primer bloque posterior ya se ejecuta con la 7; cada nodo retira
   entonces los zips superados (en el siguiente arranque, tras sincronizar un tramo o en la pasada diaria).

## Pruebas

`test/acta.js` (dentro de `npm test`): libros que nacen en las versiones 2, 4, 6 y 7 y llegan todos a la 7. En las
seis primeras operaciones borradas del libro de cada nodo se cambia, uno a uno, remitente, número, método, servicio y
pago, y se les añade un campo y 2 MB de relleno, sobre el núcleo: el libro deja de valer en todos los casos (método,
servicio y pago, solo donde hay recibo firmado). Y una copia con un zip quitado antes de llegar a la 7 no arranca.
La ronda 32 lo ejecutó más a fondo con sus guiones, que no están en `test/`: 92 copias manipuladas sobre bloques de
la 7, 12 con un servidor falso contra un nodo real, 6.000 mutaciones al azar y el paso entero 6→7 de una red como la
real con actualización automática.
`test/poda.js`: la red nace en la 7 y poda.

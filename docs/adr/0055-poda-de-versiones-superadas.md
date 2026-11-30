# 0055 · Poda de versiones superadas: del libro se quitan los zips que ya no hacen falta

**Estado:** vigente. Solo toca el nodo (qué guarda y qué huecos acepta en una copia). El núcleo, las reglas, el
protocolo y el consenso no cambian. Levanta, para este caso, el *freeze* de mecanismos nuevos: lo pidió el autor.

## Contexto

Cada versión de una app, de las reglas y web de la red (root) y del programa del nodo viaja como un zip dentro de la
operación que la publica, y el libro guardaba todas para siempre. Medido en la red real el 29 de noviembre de 2026:
65 MB de libro con 48 bloques, de los que unos 57 MB eran ocho versiones del programa del nodo (5,4 MB cada una, que
en el libro son 7,2 MB) y unos 10 MB tres versiones de las reglas. El uso real de la red no llegaba a 100 KB. De
cada servicio solo se usa el zip de su versión vigente.

El autor pidió quitarlos: conservar de cada servicio la versión vigente y la inmediatamente anterior, también del
root, y que un hueco así valga igual que vale uno amparado por una orden de borrado.

Lo difícil ya estaba hecho. Desde el [0036](0036-borrado-de-contenido.md) un bloque firma huellas y no valores, cada
nodo guarda junto a cada bloque su acta, y el núcleo sabe aplicar un bloque por su acta cuando le falta contenido o
cuando ejecutarlo tocaría algo que falta, contrastándola con el resultado que firmaron más de dos tercios del stake.
Una operación puede llevar `blobHash` (la huella del zip) en lugar de `blob`, y la huella del bloque es la misma.

## Decisión

### Qué se conserva

De cada servicio, los zips de sus **dos últimas versiones**; y los de las **propuestas de versión del root que
siguen abiertas** (si se aprueban, serán las reglas). Todo lo demás sobra: versiones más antiguas, propuestas
rechazadas o caducadas, y el zip de una operación que falló (no llegó a ser versión de nada).

Se decide por huella, no por operación: si dos apps usan el mismo zip, hace falta mientras una lo use.

### De dónde sale la decisión: del propio libro, por un solo camino

`src/versions.js` lo decide leyendo lo que el root escribe en cada bloque (`fx.writes`): la ficha de cada servicio
(`root/svc:<id>`, con su versión y la huella de su zip) y cada propuesta (`root/prop:<n>`). Son claves del root, que
el núcleo no deja faltar nunca de un acta, así que cualquiera con el libro puede rehacer la cuenta.

Hay **una sola cuenta** de los zips de un libro (`Zips`), y se alimenta por un solo sitio: con cada bloque, en orden y
una vez, allí donde el bloque se da por bueno. De ella salen las dos cosas:

- **Qué se poda**: al anotar un bloque, la cuenta dice qué huellas han dejado de hacer falta.
- **Si una copia vale** (al arrancar, y al sincronizar un tramo con huecos antes de incorporarlo): la misma cuenta
  lleva anotados los huecos que aún no están justificados. Un zip que falta se acepta si lo ampara una orden de
  borrado (como antes), si su operación falló, o si su huella **dejó de hacer falta en ese bloque o en uno
  posterior**. Si no, la copia no vale: el nodo no arranca con ella, o descarta al par que la sirve. Para un tramo
  sincronizado se parte de una copia de la cuenta del libro propio y se le dan los bloques del tramo según se validan.

No hay una segunda lectura del libro ni un filtro que decida qué líneas mirar: la versión que los tenía la rompió la
ronda 26 (ver «Revisión»).

Es la frase del autor hecha regla: vale una orden de borrado o dos versiones posteriores publicadas.

La condición es un hecho del pasado, no del presente, y eso es lo que la hace segura: es lo que la poda garantiza al
quitar un zip, y una vez cierta lo es para siempre. Que la huella vuelva a hacer falta más adelante (otra app publica
el mismo zip, se vuelve a proponer unas reglas rechazadas) no invalida el hueco antiguo: quien la trae de nuevo trae
su zip, y a esa operación sí se le exige. La primera versión comparaba con el final del libro y la ronda 25 la
rompió (ver «Revisión»).

También cuenta como «hace falta» el zip de la versión publicada del programa del nodo (`root/release`), que es el
que instalan los nodos.

### Cuándo se quita cada cosa

- **De la memoria y de la carpeta de zips**, en el momento en que deja de hacer falta. Es barato.
- **Del fichero del libro**, al arrancar, tras incorporar un tramo sincronizado y una vez al día (`compact`).
  Reescribir el libro cuesta lo que ocupa, y publicar una app pequeña cuesta céntimos: hacerlo con cada publicación
  le daría a cualquiera una forma barata de tener a todos los nodos reescribiendo su libro. Mientras tanto la copia
  es válida igual: tener un zip de más nunca invalida nada.
- Al quitar se vuelve a decidir, con el estado de ese momento: un zip que ha vuelto a hacer falta se deja.
- **Nunca por lo que diga el último bloque.** Es el único que un nodo puede llegar a descartar (reparación,
  `repair.js`): un zip quitado por algo que ese bloque decía dejaría, sin él, un hueco que nada justifica. Lo que
  dependa de la punta se quita cuando ese bloque ya tiene otro encima.

En la operación queda `blobHash`. No se toca nada más: ni sus datos, ni su recibo, ni el acta.

### Cómo se comprueba después un bloque

- El bloque que publicó un zip retirado se aplica por su acta.
- Un bloque cuya ejecución necesita una lógica retirada (una operación sobre la versión 1 de una app que ya va por
  la 4, o cualquier operación del root de la época de unas reglas retiradas) no se puede volver a ejecutar: el
  núcleo lo detecta (`no_logic`) y lo aplica por su acta.
- Los demás se siguen ejecutando, como siempre.

## Lo que se pierde, dicho claro

Hasta ahora un nodo nuevo comprobaba toda la historia de saldos, stake y votos **volviendo a ejecutarla** con las
reglas de cada momento. Con las reglas antiguas retiradas, esa parte de la historia se comprueba por las actas
firmadas: el nodo nuevo ya no puede detectar por sí mismo que más de dos tercios del stake de entonces firmaron un
resultado que las reglas no permitían. Sigue comprobando que el acta es exactamente lo firmado, que las firmas son de
quien tenía el stake, y vuelve a ejecutar todo lo ocurrido bajo las dos últimas versiones de las reglas.

Los nodos que estaban en la red en su momento sí lo ejecutaron. Y más de dos tercios del stake ya pueden, hoy,
cambiar las reglas enteras por votación. El autor lo valoró y decidió incluir el root.

## Alternativas descartadas

- **Conservar solo la versión vigente.** Más simple (saldría del estado, sin historia), pero el autor pidió conservar
  también la anterior.
- **Decidir con un índice propio del nodo.** Sería una segunda fuente para la misma decisión; al comprobar una copia
  ajena hay que decidir con esa copia, no con lo que este nodo cree saber.
- **Reescribir el libro en cada publicación.** Ver «Cuándo se quita cada cosa».
- **No tocar el root.** Era la recomendación inicial, por lo que se pierde. Decisión del autor.
- **Publicar menos versiones del programa** (solo a petición) y **no llevar la web dos veces en cada paquete**:
  reducen lo que entra y siguen siendo buena idea, pero no limpian lo acumulado. Anotadas en `PENDIENTES.md`.

## Consecuencias y límites conocidos

- **Un nodo con un programa anterior a este no acepta una copia podada**: al sincronizar de un nodo que ya podó, o
  al arrancar con un libro podado, dirá que falta el código de una app sin orden de borrado. Hay que actualizar el
  programa primero. Con la actualización automática ocurre solo.
- **No es un borrado.** Quien copió el libro antes conserva los zips. Para que algo deje de estar, sigue existiendo
  la orden de borrado.
- La versión 1 del root (la del génesis) no está en ninguna operación: va en `genesis.json` y vuelve a cargarse al
  arrancar, así que los bloques de su época sí se vuelven a ejecutar.
- La ficha de una operación en la web deja de decir cuánto ocupaba su zip cuando este se ha retirado (el tamaño
  declarado sigue en sus datos).
- Entre podas, el fichero del libro puede tener hasta un día de zips que ya sobran.

- **Sincronizarse de un nodo que ya podó es un tramo «todo o nada»** desde el primer zip retirado hasta la punta:
  se comprueba entero antes de guardar nada, un corte lo tira entero y, mientras se incorpora, el nodo no atiende
  (medido por el auditor: unos 11 ms por bloque). Antes solo pasaba tras un borrado ordenado; ahora le pasa a todo
  nodo nuevo. Con la regla actual bastaría con llegar al bloque en que cada huella deja de hacer falta, no a la punta;
  no está hecho, porque es tocar la sincronización y va aparte.
- Tras una actualización automática todos los nodos podan en la misma ventana.

## Revisión (2026-11-29, ronda 25): un hueco se justifica con un hecho pasado, no con el estado final

La primera versión aceptaba un hueco si, al final del libro, su huella no hacía falta. La poda decide en el momento
de podar; la comprobación decidía al final. Si la huella volvía a hacer falta, ningún nodo que hubiera podado
arrancaba (demostrado con cuatro validadores y una wallet sin stake). Corregido como se describe arriba. Con ello se
revisó lo que dependía de la misma idea: llevar la cuenta por huella (el coste crecía con el número de apps), que
el borrado ordenado pregunte a lo mismo que la poda, y comprobar la copia antes de podarla. (La guarda de «no podar con una reparación
pendiente» que se añadió entonces no actuaba: ver la revisión siguiente.) Detalle en `docs/seguridad-lecciones.md`, ronda 25.

## Revisión (2026-11-29, ronda 26): una sola cuenta, alimentada por un solo sitio

La comprobación de una copia releía el libro y solo interpretaba las líneas donde aparecía cierto texto; la poda en
vivo anotaba cada bloque. Al añadir `root/release` a lo que cuenta, el filtro se quedó atrás y las dos cuentas se
separaron: con tres validadores, una wallet sin stake los dejó sin arrancar. Se sustituye por una única cuenta
(`Zips`) alimentada al dar por bueno cada bloque. Además, la guarda «no podar con una reparación pendiente» de la
revisión anterior nunca llegaba a actuar; se cambia por no apoyarse nunca en el último bloque. Detalle en
`docs/seguridad-lecciones.md`, ronda 26.

## Revisión (2026-11-29, ronda 27): la forma de lo que llega, y la reparación

- La huella de un bloque no distingue una operación «sin zip» de una «con un zip vacío». Un par servía los bloques
  podados con `blob: ""` añadido; se aceptaban, y la poda del receptor pisaba la huella buena. Ahora una operación
  trae su zip o la marca de que no lo tiene, nunca las dos (`Kernel.validate`: es la única línea del núcleo que toca
  este ADR, y solo afecta a bloques que llegan por sincronización); quitar un zip lo hace una sola función, que no
  toca uno vacío; y toda reescritura de una línea comprueba antes que el bloque conserva su huella.
- «Nunca por lo que diga el último bloque» se cumplía en la poda del fichero, pero no en el borrado ordenado ni al
  aceptar un hueco en una copia. Un borrado no se puede aplazar, así que se resuelve del otro lado: si una reparación
  descarta el último bloque y la copia deja de valer, el nodo la aparta sin borrarla y vuelve a pedir el libro.

Detalle en `docs/seguridad-lecciones.md`, ronda 27.

## Revisión (2026-11-29, ronda 28): la comprobación de huella no detiene el nodo

La comprobación de la revisión anterior lanzaba en el borrado ordenado, que corre al confirmar un bloque. Con una
operación de app anterior a la versión 3 que trajera un zip, limpiarla cambiaba la huella del bloque (se quitaba el
zip sin dejar su huella) y todos los nodos se detenían. Ahora al limpiar una operación se conserva la huella de su
zip (`redactTx`), y una línea que no cuadre se deja sin limpiar y se avisa. Detalle en `docs/seguridad-lecciones.md`,
ronda 28.

## Revisión (2026-11-30, ronda 29): un bloque recibido que se aplica por su acta trae la forma exacta

Con la poda, aplicar un bloque por su acta deja de ser raro: le pasa a todo nodo nuevo. Ese camino guardaba el bloque
y su acta como llegaban, y ni la huella del bloque ni el resultado firmado miran los campos de más. Ahora, a un bloque
recibido que va a aplicarse así se le exige exactamente la forma que el nodo escribiría, y si no la tiene se rechaza
(`strangeForm`). Es la segunda y última cosa del núcleo que toca este ADR; no afecta a los bloques nuevos ni al
consenso. Detalle en `docs/seguridad-lecciones.md`, ronda 29.

## Pruebas

`test/poda.js` (en `npm test`): la decisión sola, caso a caso; y una red real con una app y las reglas en cuatro
versiones: qué queda en la carpeta de zips y en el libro, que el nodo arranca con su libro podado y llega al mismo
estado, que un nodo nuevo se sincroniza desde la copia podada, y, como ataque, que sin el zip vigente o el anterior
(de la app o de las reglas) el nodo no arranca, y que un par que sirve esa copia es descartado sin incorporar nada.
Tras las rondas 25 y 26: un zip ya podado que alguien vuelve a publicar; la versión publicada del programa cuando su
app publica dos versiones más; que nada se poda por lo que diga el último bloque; y la cuenta de huecos caso a caso,
incluido que copiarla a mitad da lo mismo que alimentarla seguida.

Sin prueba propia todavía (están en `PENDIENTES.md`): la poda diaria por temporizador, el borrado ordenado mezclado
con poda (lo ejecutó el auditor, no la batería), y la reparación real con un bloque que mueve versiones.

## Revisión (2026-11-30, ronda 31): empieza con la versión 7; «dos últimas», contadas por bloque

- La poda no empieza con el arranque del programa que la trae, sino cuando la red pasa a la versión 7 del protocolo
  (ADR 0056): quitar zips es irreversible y un programa anterior no sabe leer el resultado.
- Las dos últimas versiones de un servicio son la vigente y la que lo era al acabar el último bloque anterior en que
  cambió: la cuenta sale del acta, que trae el valor final de cada ficha por bloque. De varias publicadas en un
  mismo bloque cuenta la última.
- Una orden de borrado manda sobre todo: si la versión publicada del programa salía de la app borrada, su zip
  tampoco se conserva, y ningún nodo la instala.

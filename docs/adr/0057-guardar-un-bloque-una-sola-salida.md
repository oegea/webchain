# 0057 · Guardar un bloque: una sola salida si no se puede, y limpiar y podar fuera

Fecha: 2026-12-01 · Estado: aceptada (pendiente de su ronda de ataque)

## Contexto

La ronda 34 provocó fallos de escritura con un disco lleno de verdad. Guardar un bloque eran varios pasos seguidos
dentro de una función: aplicar el estado, añadir la línea al libro, actualizar índices, pasar zips a disco y, si el
bloque traía una orden de borrado, reescribir el libro entero para limpiarlo. Cualquiera podía lanzar. Y quien la
llamaba decidía qué hacer con el fallo: el camino que atiende mensajes de otros nodos envolvía todo en «mensaje mal
formado: se ignora». Resultado, demostrado con el programa sin tocar:

- el consenso no llegaba a pasar de altura y volvía a confirmar el mismo bloque con el mensaje siguiente: la línea
  quedaba dos veces en el libro, el turno de proponer de ese nodo dejaba de coincidir con el de la red, el nodo
  seguía en marcha sin firmar y sin avisar, y al reiniciar no arrancaba («el bloque no encadena»);
- una limpieza fallida mientras el nodo se ponía al día no se reintentaba: el contenido que los stakers ordenaron
  borrar seguía en su fichero y lo servía a otros nodos.

Es anterior a la poda y está en el programa publicado. No lo provoca un atacante: lo dispara la falta de sitio. Pero
el caso más probable es justo una orden de borrado —limpiar exige una copia entera del libro y llega a todos los
nodos en el mismo bloque—, que es cuando menos se puede fallar.

## Decisión

1. **Guardar un bloque tiene una sola salida si falla: el nodo se detiene.** `commit` envuelve todo el guardado
   (`store`); cualquier fallo termina en `halt`, que lo dice («NODO DETENIDO: no se ha podido guardar el bloque N…»)
   y sale. No sube a quien llamó: ya no hay un «quien llamó» que pueda decidir otra cosa. Al arrancar, el nodo se
   rehace desde su libro. Sale con código 1: el lanzador no lo relanza en bucle contra un disco lleno.
2. **El libro antes que el estado.** Primero se añade la línea; solo después cambia el estado en memoria. Si la
   línea no se puede escribir, no ha cambiado nada. La línea se escribe entera o lanza (`Book.append` insiste ante
   una escritura corta); una última línea a medias se descarta al volver a cargar.
3. **Limpiar un borrado y podar no son parte de guardar.** Reescriben el fichero entero y pueden fallar sin que el
   bloque valga menos.
   - *Borrado ordenado:* es una obligación. La orden se apunta como pendiente y se intenta; si falla, sigue apuntada
     y se reintenta cada minuto y al arrancar (la orden está en el libro: al cargar se vuelven a apuntar todas). El
     nodo avisa. Desde que el bloque se confirma, el contenido ya no está en el estado ni lo sirve la API.
   - *Poda:* es ahorro. Si falla, se reintenta en la siguiente pasada.
4. **Un fallo del sistema al atender un mensaje del consenso no es un mensaje mal formado:** detiene el nodo por la
   misma salida.
5. Una reescritura que falla no deja su temporal, y un temporal huérfano de un apagón se retira al cargar.

## Alternativas descartadas

- **Reintentar el guardado en el sitio.** Tras un fallo a medias el proceso no sabe qué pasos se hicieron; repetirlos
  es lo que duplicaba la línea.
- **Deshacer el estado en memoria si falla el libro.** Es un segundo camino (hacer / deshacer) que hay que mantener
  igual que el primero; parar y rehacer desde el libro usa el camino de siempre, el de arrancar.
- **Detener el nodo también si no puede limpiar un borrado.** Con el disco lleno tampoco podría limpiarlo al
  arrancar: se quedaría parado sin haber borrado nada. En marcha, al menos deja de servirlo por la API y lo limpia en
  cuanto hay sitio.
- **Reservar sitio de antemano.** Un número, y no garantiza nada contra lo que escriba otro proceso.

## Límites conocidos

- **Con el disco lleno, el contenido de una orden de borrado sigue en el fichero de ese nodo hasta que haya sitio**,
  y hasta entonces ese nodo lo entrega a quien le pida esos bloques para sincronizar (quien los recibe sí lo limpia
  al recibir la orden). No se puede quitar de un fichero que no se puede reescribir. El aviso sale en el registro
  del nodo; nadie más se entera.
- Si a más de un tercio del stake le falta sitio a la vez, la red se para hasta que lo tengan. Ahora se detienen
  diciéndolo y vuelven a arrancar; antes quedaban sin poder arrancar.
- `halt` se llama también al cargar el libro si algo de ese guardado falla (pasar un zip a disco): el nodo no arranca
  y dice por qué.

## Pruebas

`test/disco.js` (en `npm test`), con dos nodos reales y un fallo de escritura inyectado sin tocar el programa: una
orden de borrado que no se puede limpiar no detiene el nodo ni se pierde, y se cumple al reintentar sin reiniciar y
también al arrancar; un bloque que no se puede guardar detiene el nodo con su aviso, deja el libro intacto y, con
sitio, el nodo vuelve y alcanza a la red. La ronda 34 lo demostró además con una imagen de disco llena de verdad y
con una red de cuatro validadores.

## Revisión (2026-12-01, ronda 35): qué es «guardar», con qué código se para, y una sola función de escritura

La primera redacción dejó tres cosas mal, y la ronda 35 las demostró.

**«Guardar» era demasiado.** Se detenía el nodo ante cualquier fallo del guardado, y dentro iba pasar el zip de una
app a la carpeta de zips. Eso necesita un descriptor libre, y dejar a un nodo sin descriptores se puede hacer desde
fuera (conexiones vacías): un par sin stake apagaba un nodo con HTTPS propio. La regla correcta: **el nodo se detiene
solo cuando falla lo que no puede faltar, y eso no depende de nada que un extraño pueda agotar.** Lo que no puede
faltar es la línea del libro y el apunte de lo que se va a firmar; los dos se escriben en ficheros que ya están
abiertos. La carpeta de zips es una copia de lo que el libro ya tiene: si no se puede escribir, el zip se queda en
memoria y el nodo sigue. Una reescritura del libro deja el fichero nuevo ya abierto, con descriptores tomados en ese
momento (si no hay, falla la reescritura, que se reintenta, y no el bloque siguiente). Y el tope de conexiones es del
nodo entero, no de cada uno de sus dos servidores.

**Guardar antes de actuar, y comprobar que se guardó.** Un voto no sale del nodo hasta que su línea está en el
registro de firmas, entera y asegurada en disco. Eso ya era así, salvo por «entera»: con el disco casi lleno el
sistema escribe lo que cabe y no lanza. El voto salía; al reiniciar, la media línea se descartaba y el validador no
recordaba haber firmado: doble firma, reproducida con un disco lleno de verdad. La escritura corta se había
arreglado en la ronda 34 donde se vio (el libro) y no en los demás sitios. Ahora hay **una función** (`writeAll`,
`src/files.js`) que escribe todo o lanza, y la usa todo lo que no puede quedar a medias: el libro, sus reescrituras,
el registro de firmas, `writeAtomic` y la marca de reparación. Si el voto no se puede apuntar, no sale y el nodo se
detiene por `halt`.

**Detenerse no es «esta versión está rota».** `halt` salía con código 1. A poco de arrancar, el lanzador lee eso
como «la versión no arranca»: a la tercera la marcaba como fallida y volvía a la anterior, que con el disco lleno no
se detiene sino que se estropea (libro con bloques saltados, y después no arranca). El lanzador en marcha es el del
programa con que se instaló el nodo y no se actualiza solo, así que la parada tiene que decirse con un código que el
lanzador ya publicado entienda: **0, «ha parado porque ha querido»**. Ni relanza ni culpa a la versión. Quien
supervise el nodo desde fuera tiene que mirar el registro («NODO DETENIDO»), no el código de salida.

Además: tras incorporar un tramo, el consenso se recoloca antes de cualquier operación de disco (un fallo al quitar
la marca dejaba a un validador en marcha, al día y sin firmar).

### Límites conocidos que se añaden

- **Si más de dos tercios del stake no pueden guardar un mismo bloque y el único que lo guardó no está cuando
  vuelven, ese bloque se pierde** (ronda 35, demostrado): los que vuelven deciden otro en esa altura, en otra ronda,
  y nadie lo registra como doble firma. Quien lo guardó se repara solo al ver el siguiente. Es el límite ya escrito
  en `PENDIENTES.md` («apagón simultáneo de todos los validadores»: el compromiso con un bloque no se guarda en
  disco antes de firmarlo), al que la parada por disco da otro camino. Importa sobre todo si varios validadores
  comparten disco. Arreglo de fondo: apuntar el bloque al que el nodo se ha comprometido junto con su voto, y
  recuperarlo al arrancar. Es un cambio del consenso: va solo.
- El aviso de parada va al registro del nodo, que está en el mismo disco.
- Un nodo sin descriptores libres no puede pasar zips a disco ni reescribir su libro: los reintenta. El resto de
  lo que hace con ficheros (certificados, configuración) no se ha revisado con ese criterio.

### Pruebas que se añaden

`test/disco.js`: un voto que no cabe entero no sale del nodo (el validador se detiene, la red no recibe nada, y al
volver sigue sin doble firma); la parada sale con 0. `test/unit.js`: `writeAll` con escrituras de tres en tres
bytes, con media línea y «sin sitio», y con un disco que no avanza. La ronda 35 ejecutó además 44 fallos inyectados
en una red de cuatro validadores, 41 al sincronizar y al arrancar, 57 llenados de un disco real y 223.000 mensajes
mal formados; sus guiones no están en `test/`.

## Revisión (2026-12-02, ronda 36): lo que la revisión anterior afirmaba y no era del todo cierto

- **«En ficheros que ya están abiertos».** El registro de firmas sí; el libro se abría al añadir la primera línea
  tras arrancar (y tras recortarlo). Un nodo recién reiniciado al que le agotaban los descriptores no podía guardar
  su primer bloque y se detenía. Ahora el libro se abre al terminar de cargarlo (`Book.open`) y queda abierto; una
  reescritura deja el fichero nuevo abierto, y el de añadir en modo «añadir».
- **«El tope de conexiones es del nodo entero».** Solo contaba las entrantes. Las que el nodo abre hacia sus pares
  no tenían tope: quien se presentaba como muchos pares que no contestan y enviaba operaciones (cada una se reenvía
  a cada par) agotaba los descriptores por ese lado. Ahora, a un mismo nodo, dos peticiones en curso de cada clase
  (pedir, reenviar) como mucho; lo que no cabe no se envía y el latido lo vuelve a anunciar. Los pares son 64 a lo
  sumo, y además hay un tope de todas, un cuarto de los descriptores.
- **«Detenerse no es que la versión esté rota».** Se cumplía en `halt`, no en el arranque: un nodo que no llega a
  ponerse en marcha porque el disco sigue lleno (no puede tomar el directorio, ni reescribir su registro de firmas)
  salía con 1, y a la tercera el lanzador marcaba la versión. La clasificación está ahora donde el lanzador la lee,
  el código de salida del proceso, y es una sola (`environmentFailure`, `src/files.js`): sin sitio, sin descriptores,
  disco de solo lectura o que falla → se dice y se sale con 0, en marcha y al arrancar.
- **«No hay hilo» no es «operación lenta».** Sin descriptores el hilo que ejecuta las apps no arranca; se devolvía
  «demasiado lenta», el nodo dejaba de votar ese bloque y apartaba la app. Ahora es un fallo del motor.

### Límites que se añaden

- Con un supervisor que relanza siempre (`Restart=always`), el nodo se relanza contra el disco lleno cada pocos
  segundos: el código 0 evita el bucle del lanzador, no el de quien esté por encima. Cada vuelta termina enseguida y
  no marca nada.
- El lanzador ya publicado, si llega a marcar una versión con el disco casi lleno, puede dejar sus dos ficheros a
  medias (no trata el fallo de escritura). No se puede arreglar en un lanzador que no se actualiza solo; el nodo
  nuevo ya no le da motivo.
- El límite de descriptores del proceso importa: con uno bajo (4096) estos ataques eran alcanzables; con el habitual
  de un servicio (cientos de miles), no. Decirlo en las instrucciones de instalación.
- El registro del nodo crece sin tope si pares falsos le provocan avisos (unos 70 MB al día medidos); no rota.

## Revisión (2026-11-30, tras la ronda 36, antes de la 37): lo que se reenvía espera su turno; no se descarta

El tope de conexiones salientes de la revisión anterior (dos peticiones en curso a cada par) **descartaba** lo que no
cabía, con el argumento de que «el latido lo vuelve a anunciar». No lo encontró un auditor sino `npm test`
(`test/actualizacion.js`), y la causa se vio leyendo el código:

- quien «vuelve a anunciar» lo hace en ráfaga. El consenso repite cada segundo todos sus mensajes de la altura en
  curso, uno detrás de otro; de `[propuesta, prevoto, precommit]` salían los dos primeros y el tercero no se repetía
  **nunca**. Un precommit perdido en su primer envío (un par reiniciando, que es justo lo que pasa en una
  actualización) ya no llegaba por ese camino;
- de las 50 operaciones pendientes que el latido vuelve a anunciar salían dos.

**Causa de fondo.** Se trató como una misma cosa pedir y reenviar. Una petición que no cabe puede fallar: quien la
hace está esperando y la repite. Un reenvío no tiene quien lo espere; si se descarta, la entrega pasa a depender de
que el siguiente intento caiga, por azar, en un hueco. El tope era correcto (acota descriptores); faltaba el orden.

**Decisión.** Lo que se reenvía va por una cola por par (`relay`, `src/node.js`):

- cada cosa espera una sola vez (por su firma o su huella); repetirla mientras espera o sale no la duplica;
- los mensajes del consenso pasan delante de las operaciones;
- al llegarle el turno, lo que ya no sirve no se envía: una operación que ya no está pendiente, un mensaje de una
  altura ya cerrada. El latido retira además lo caducado y lo de quien ya no es par: la cola no retiene nada más
  allá de lo que el nodo ya guarda (su cola de operaciones y los mensajes de la altura en curso);
- la cola de operaciones de cada par tiene un cupo (256); lo que no entra lo vuelve a anunciar el latido, que ahora
  sí puede. Los mensajes del consenso no tienen cupo: son los de la altura en curso.

El tope de dos en curso por par sigue siendo el único límite de descriptores; la cola no abre nada.

**Descartado:** subir el tope a «lo que quepa en una ráfaga» (un número: la ráfaga crece con las rondas); un carril
aparte sin tope para el consenso (vuelve a abrir el agotamiento de descriptores con un par que no contesta).

**Pruebas:** `test/unit.js` (la ráfaga entera llega y en orden; dos en curso; el voto pasa delante; lo caducado no
se envía; un par lento no retiene lo de otro; un envío que falla no para la cola).

**Límite conocido que se anota:** instalar una versión copia ficheros sin soltar el hilo del nodo (segundos con el
disco lento); mientras, el nodo no contesta ni vota. Es anterior a todo esto; `test/actualizacion.js` lo sufría como
una conexión cortada y ahora lo tolera en esa comprobación. Va a `PENDIENTES.md`.

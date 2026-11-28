# 0052 · Lo que se comprueba es exactamente lo que se guarda: al sincronizar no hay una segunda descarga

**Estado:** vigente; **pendiente de su ronda de ataque** (toca el nodo: `CLAUDE.md`). No cambia el resultado de ningún
bloque, ni el formato de lo que se envía o se guarda: **no necesita versión de protocolo**.

## Contexto

La ronda 23 confirmaba el ADR 0051. El fallo de la ronda 22 quedó cerrado; lo grave apareció en una pieza anterior a
todo eso, que está también en la versión publicada (0.1.120):

> Un servidor **sin stake** que se presenta como nodo y sirve el libro REAL de la red (con sus firmas de 2/3) con
> contenido recortado deja a un nodo honrado que sincroniza de él con una copia a la que le faltan zips de apps y
> registros **que ninguna orden de borrado justifica**. El nodo queda «al día» (misma altura y mismo `results` que la
> red, ninguna queja en su registro), sirve 404 donde la red sirve 200 y, al reiniciarse, **no arranca**.

Recortar contenido no cambia la huella de un bloque: está previsto así para que una orden de borrado de los stakers
pueda eliminarlo de todos los discos (ADR 0036). Por eso un nodo que sincroniza admite bloques a los que les
falta contenido, **si más adelante hay una orden que lo ampare**; y como eso no se sabe hasta ver el resto, cuando
topaba con un bloque que no podía volver a ejecutar (`exec.replayed`) llamaba a `vetFrom(par, altura)`, que
«descarga todo lo que ofrece ese nodo y lo comprueba entero sobre una copia aparte».

`vetFrom` **volvía a pedir** los bloques al mismo par. `syncFrom` guardaba los de la primera descarga. Un servidor
de dos caras —recortado a una petición, entero a la otra— pasaba la comprobación con una copia y dejaba en el libro
la otra. Con una sola cara (siempre recortado) se rechazaba: era lo único que probaba `test/e2e.js`.

## Causa de fondo

Es una familia, no un caso: **se comprueba una lectura y se usa otra**. Tres patrones que ya estaban en `CLAUDE.md`:

- «Comprobar y luego actuar sobre un nombre compartido: otro puede haber actuado entre medias». Aquí el nombre
  compartido es «lo que responde el par a `/_/p2p/blocks?from=N`».
- «Dar por supuesta una propiedad de un componente ajeno (que … es determinista) sin una prueba escrita como
  ataque». `vetFrom` daba por hecho que el par sirve lo mismo dos veces.
- «Guardar … algo antes de autenticarlo»: lo guardado no era lo autenticado.

Y una cuarta cosa, de método: la prueba existente usaba un servidor **coherente**. Un servidor que miente siempre
igual prueba que la comprobación detecta el recorte; no prueba que lo comprobado sea lo guardado.

No es un número (no hay tope que subir ni cupo que ajustar) ni un campo: es el diseño de «comprobar la copia aparte».

## Decisión

> **Lo que se comprueba tiene que ser exactamente lo que se usa. Dos lecturas de algo ajeno son dos cosas distintas.**
> Al sincronizar, cada altura se pide UNA vez; los bytes recibidos son los que se comprueban y los que se guardan; lo
> anterior a ellos se lee del libro propio, nunca del par. No existe una segunda descarga cuyo resultado sustituya a
> una comprobación sobre la primera.

### 1. Un tramo con contenido que falta se comprueba y se guarda desde los mismos bytes (`takeStretch`, `src/node.js`)

`vetFrom` desaparece. Cuando `syncFrom` topa con un bloque que no puede volver a ejecutar:

1. **Deja de guardar.** Desde ese bloque nada va al libro. Se toma una copia del núcleo (`kernel.fork()`).
2. **Sigue con los bytes que ya tiene en la mano** (el resto del lote) y después pide lo que sigue —alturas que aún no
   se han pedido—, y cada bloque se autentica antes de interpretarlo (firmas de 2/3, como siempre: ADR 0051), se valida
   sobre la copia del núcleo y se escribe, ya en la forma única en que se guardaría (`writeLine`), en un fichero
   aparte del directorio del nodo (`blocks.jsonl.tramo`). En disco, no en memoria: el tramo puede ser el libro entero.
3. Cuando el par no ofrece más, se mira si cada hueco tiene su orden de borrado (`unjustified`) **sobre el libro
   propio más ese fichero**.
4. Si no: se descarta el fichero y se deja de sincronizar con ese par (como antes). Si sí: **se incorpora ese
   fichero**, línea a línea, por el camino de siempre (`validate` + `commit`).

Lo comprobado en el paso 3 y lo incorporado en el 4 son el mismo fichero, escrito por este nodo a partir de bytes que
recibió una sola vez. Qué responda el par a cualquier otra petición no interviene.

De paso desaparece un número: `vetFrom` guardaba en memoria un resumen de cada bloque con huecos, con un tope de
64 MB («demasiados huecos para comprobarlos de una vez»), que ya había dejado fuera a los nodos nuevos de una red con
mucho contenido borrado (ronda 9). Ahora el tramo está en disco y no hay tope.

### 2. Incorporar el tramo es todo o nada, también ante un apagón

Era un límite conocido (`PENDIENTES.md`, «caída a mitad de sincronizar una red con contenido borrado»): los bloques
con huecos se guardaban antes que su orden de borrado, y un nodo que moría entre medias rechazaba su propio libro al
arrancar. Su arreglo de fondo estaba escrito («guardar el tramo entero de una vez») y es el mismo cambio:

- Antes de incorporar se anota en disco, de una vez (`tramo.json`: cuántos bloques había y hasta cuál llega el tramo).
- La incorporación no tiene pausas: nada más ocurre en el nodo entre el primer bloque del tramo y el último.
- Al terminar se asegura el libro en disco y se quita la marca.
- **Al arrancar**, si la marca existe y el libro tiene más bloques que los que había pero menos que el tramo, el nodo
  murió a medias: se quitan los bloques de ese tramo (son los suyos, recién descargados; no hay nada del operador
  en ellos) y se vuelven a pedir. Con el tramo entero en el libro no se toca nada.
- Los borrados que ordene el tramo (limpiar de los bloques anteriores un contenido que este nodo sí tenía) se aplican
  **después** de quitar la marca, no por el camino: lo que había antes del tramo no cambia hasta que el tramo está
  entero. Si el nodo muere entre medias, la carga normal los termina (ya lo hacía: `pendingScrubs`).

### 3. Un nodo que ya quedó con una copia recortada: no arranca, no se borra nada, y dice qué hacer

Quien sincronizó de un servidor así con una versión anterior tiene un libro que no pasa la comprobación de arranque.
Decisión: **el nodo no lo arregla solo.** El mensaje dice exactamente qué hacer:

> la copia del libro de este nodo no es válida: … Para recuperarlo, con el nodo parado: 1) aparta el fichero, sin
> borrarlo: `mv "<dir>/blocks.jsonl" "<dir>/blocks.jsonl.apartado"` 2) arranca el nodo: volverá a pedir el libro
> entero a sus pares y lo comprobará bloque a bloque. Hazlo solo si otros nodos de la red tienen el libro…

Por qué no automático:

- **No se borra nada de un operador sin que lo pida.** Apartar es reversible, pero deja al nodo con el libro vacío.
- **Un nodo con el libro vacío y con stake propone desde el bloque 1.** Si ese nodo fuera el único con el libro (una
  red de un nodo, o todos los demás caídos), apartarlo solo y arrancar sería empezar otra historia. Con una persona
  delante eso se decide; un programa no puede saberlo.
- Recuperar «solo lo que falta» (pedir a otro los bloques recortados y rehacer el estado) es reconstruir el núcleo
  desde el origen por otro camino: el segundo camino para lo mismo. Volver a sincronizar ya es ese camino.

El caso del apagón a medias (punto 2) sí se recupera solo: ahí el nodo sabe, por su propia marca, qué bloques son.
Un libro que quedó a medias con una versión anterior (sin marca) se recupera con el mismo `mv`.

## Los sitios «descargar de otro → comprobar → usar», uno por uno

Recorridos todos los puntos en que el nodo o la CLI piden algo a otro (`fetch`, `fetchBytes`, `fetchJson`,
`fetchPublicJson`, DNS) y todos los que leen de disco algo que después comprueban y usan.

| Sitio | Qué se lee | Qué se comprueba | Qué se usa | ¿Es lo mismo? Quién lo garantiza |
| --- | --- | --- | --- | --- |
| `syncFrom`, bloque que se vuelve a ejecutar (`src/node.js`) | Un lote de `/_/p2p/blocks`, una vez. | Firmas de 2/3 sobre la huella leída de los bytes; que el bloque interpretado diga lo mismo (`authentic`); que al ejecutarlo dé el resultado firmado. | El bloque interpretado y el acta que **este nodo calcula**. | **Sí.** `blockReader` da siempre el mismo `Buffer`; `line.block()` se interpreta una vez. Del par no se usa nada que no esté cubierto por la huella o recalculado. |
| `syncFrom`, bloque que no se puede volver a ejecutar → **`takeStretch`** (antes `vetFrom`) | Ese lote y los siguientes, cada altura una vez. | Lo anterior, más: el acta contra el resultado firmado (`#replay`) y que cada hueco tenga su orden, sobre el libro propio + el fichero del tramo. | El fichero del tramo. | **Antes NO** (se comprobaba una segunda descarga y se guardaba la primera): era el fallo. **Ahora sí:** un solo fichero, escrito por este nodo. `test/frontera.js`, parte 5. |
| `syncFrom`, reintento de un lote (`ask().catch(() => ask())`) | El mismo lote, otra vez, si la primera petición falló. | — | Solo la segunda. | **Sí.** De la primera no se conserva nada: no hay comprobación que sustituir. |
| `considerRepair` + `repairVerdict` (`src/repair.js`) | `/_/p2p/blocks?from=<mi altura>`, otra petición. | Que haya otro bloque en mi altura y uno encima, los dos con firmas de 2/3 de quienes validaban. | La **decisión** de descartar mi último bloque (anotada en `repair.json`). Ningún byte de esa descarga se guarda. | **Sí.** Lo comprobado es una prueba (dos bloques firmados), que vale por sí misma la sirva quien la sirva y cuantas veces la sirva; lo que se guarda después se vuelve a sincronizar por el camino de arriba. Al arrancar, el bloque que se quita se compara con el anotado (altura y huella) sobre el libro propio. |
| Saludo (`/_/p2p/hello`): altura y pares | La respuesta. | Tope y forma. | La altura, como indicio para pedir bloques; las direcciones, para preguntarles su estado. | No hay nada comprobado que usar: es un indicio. Lo que venga después se autentica solo. |
| Estado de un par (`verifyPeer`: `/_/api/status`) | La respuesta. | Que diga ser de esta red. | La **dirección** (se añade como par), no la respuesta. | Sí en lo que importa: ser par no da ningún privilegio; cada cosa que sirva se autentica. Puede mentir en la primera y no en la segunda: no gana nada. |
| Lista de nodos (`knownNodes`: `/_/api/status` de cada par) | La respuesta. | Nada. | Se **muestra** qué dirección dice tener cada par y si esa dirección valida. | **No se comprueba** (es informativo; no decide nada del consenso ni del libro). Un par puede decir que es un validador. Anotado en `PENDIENTES.md`. |
| `webchain join`: el génesis (`bin/webchain.js`) | `/_/p2p/genesis` del nodo que indica el operador, una vez. | Nada. | Se guarda como `genesis.json`: es la raíz de confianza. | No hay comprobación: quien se une se fía del nodo que elige (riesgo asumido, «nodo de entrada honrado»). Una lectura, un uso. Si le dan otro génesis, queda en otra red: no puede sincronizar la de verdad. |
| No existe «descargar el estado» | — | — | — | Un nodo nuevo reconstruye el estado ejecutando el libro; no hay instantáneas. |
| Actualización automática: el zip de una versión (`src/update.js`, `installVersion`) | El zip, del almacén **propio** (`blobs/<huella>.zip`), una vez, a memoria. | Su huella contra la del estado propio. | Se desempaqueta **ese mismo `Buffer`**. | **Sí.** Una lectura; la huella es de los bytes que se desempaquetan. El zip llegó dentro de un bloque validado. |
| Actualización: instalar y arrancar (`installVersion` → `src/launcher.js`) | La carpeta instalada. | Que su `--version` arranca y dice la versión publicada, antes de darle su nombre definitivo. | El lanzador la ejecuta más tarde. | Son dos lecturas del **disco propio** del nodo (`software/<huella>/`). Lo garantiza que el directorio es de un solo proceso (`holdDirectory`) y que quien puede escribir en él queda fuera del modelo (`SECURITY.md`). |
| Zips de las apps (`BlobStore.offload`, `filesOf`, `src/book.js`) | El zip adjunto a la operación; después, el fichero en disco. | Su huella, sobre los bytes que se van a escribir; y **cada vez que se abre** el fichero, sobre los bytes que se van a servir. | Esos mismos bytes. | **Sí.** No se sirve nada cuya huella no se acabe de calcular. |
| Recarga del libro y reescritura (`Book.load`, `inLineForm`, `Book.rewrite`) | Cada línea del disco propio, una vez. | Se valida el bloque. | Se reescribe **lo interpretado y validado** (`writeLine`), no la línea leída. | **Sí.** Y la comprobación final de huecos (`unjustified`) relee el fichero propio: lo garantiza `holdDirectory`. Probado con apagones y dos arranques (ver «Pruebas»). |
| Comprobación de dominios (DNS TXT) | El DNS, cada nodo por su cuenta. | — | Cada validador firma **lo que vio**. | No es «comprobar y usar»: el DNS puede responder distinto a cada uno, y por eso decide la mayoría del stake. |
| Certificados (ACME, `src/https.js`) | — | — | — | La autoridad la elige el operador. No revisado en este ADR. |
| Instalación de la app del Ledger (web: `root/ledger*.js`) | — | — | — | Es la web, no el nodo (ADR 0046). **No revisado en este ADR.** |

## Compatibilidad

- **No cambia el resultado de ningún bloque.** `src/kernel.js` no se toca. Lo que cambia es de qué bytes se fía un
  nodo al sincronizar, no qué bloques son válidos. No hace falta versión de protocolo.
- **No cambia lo que se pide ni lo que se sirve** (`/_/p2p/blocks?from=N` es la misma petición). Un nodo de esta
  versión sincroniza de nodos anteriores y los anteriores de él (probado: «Pruebas», F).
- **Lo que se guarda es lo mismo**: las mismas líneas, en la forma única. Un libro con contenido borrado sincronizado
  con esta versión es, byte a byte, el que habría quedado antes.
- **Ficheros nuevos en el directorio del nodo:** `blocks.jsonl.tramo` (solo mientras se comprueba un tramo; se borra
  siempre al terminar y al arrancar) y `tramo.json` (solo mientras se incorpora). Una versión anterior los ignora.
- **Nodos de la versión publicada siguen siendo vulnerables** hasta que se actualicen: el fallo está en quien
  sincroniza, no en quien sirve.

## Alternativas descartadas

- **Comparar la segunda descarga con la primera** (exigir que `vetFrom` reciba los mismos bytes). Sigue habiendo dos
  lecturas; habría que guardar la primera para compararla, y si ya se tiene guardada, no hace falta la segunda.
- **Pedir la comprobación a otro par.** No arregla nada (el otro puede ser del mismo dueño) y convierte «un par
  honrado» en «dos pares de acuerdo». La garantía tiene que salir de los bytes que se guardan.
- **Guardar según llega y volver atrás si al final falta una orden.** Deshacer en caliente estado, índices y consenso
  es lo que `src/repair.js` ya descartó; y mientras tanto el nodo serviría a otros una copia que no ha comprobado.
- **Tener el tramo en memoria.** Es el tope de 64 MB otra vez (o ninguno: ronda 8).
- **Reescribir el libro entero para incorporar el tramo** (libro + tramo a un temporal y renombrar). Atómico sin marca,
  pero copia gigas en cada tramo, con el hilo parado. La marca cuesta una escritura.
- **Que el arranque quite solo «lo que sobra» de una copia recortada.** Ver el punto 3 de la decisión.
- **La huella de los BYTES de cada línea, firmada** (el arreglo de fondo que ya apunta `PENDIENTES.md` para otros
  límites). Ataría el contenido a algo comprobable antes de interpretarlo, pero no puede cubrir el contenido que una
  orden de borrado elimina después —es justo lo que tiene que poder faltar—, así que la comprobación de «cada hueco
  tiene su orden» seguiría existiendo y seguiría teniendo que hacerse sobre lo que se guarda. Es otro cambio (de
  formato), no este.

## Efectos en el uso normal

| Caso | Qué pasa |
| --- | --- |
| Un nodo nuevo en una red sin contenido borrado | Nada cambia: ningún bloque es un tramo. Medido: un libro de 220 MB (16 apps de 9,5 MB) se sincroniza en 3,0 s y queda, byte a byte, igual que el del nodo que lo sirvió. |
| Un nodo nuevo en una red con contenido borrado | El tramo va desde el primer bloque que no puede volver a ejecutar hasta el final. Ocupa en disco, mientras dura, otro tanto de lo que ocupará en el libro. Medido: el mismo libro tras borrar la primera app (207 MB; el tramo va del bloque 5 al 40, casi todo) se sincroniza en 5,2 s, con un fichero de tramo de 207 MB. |
| Un nodo que estuvo parado mientras se borraba algo | Si tenía el contenido, ejecuta los bloques como siempre y lo borra al llegar la orden. Si no puede ejecutar alguno, tramo. |
| Un corte de red a mitad de un tramo | Se descarta lo descargado y el latido siguiente vuelve a empezar el tramo (como antes con `vetFrom`). En el libro no ha entrado nada. |
| Un apagón a mitad de comprobar un tramo | Al arrancar se borra el fichero del tramo; el libro no tiene nada de él. |
| Un apagón a mitad de incorporarlo | Al arrancar se quitan sus bloques y se vuelven a pedir. Medido con `kill -9` en 10 momentos de esa sincronización (3 de ellos a mitad de incorporar, con 27, 106 y 173 MB ya en el libro): los 10 arrancan, terminan y coinciden. |
| El par sirve más bloques mientras se comprueba (red viva) | Se siguen pidiendo hasta que no ofrece más. Si entre tanto el consenso de este nodo confirma un bloque, no se incorpora nada y se reintenta. |
| Una red pequeña (un validador) | Un nodo solo no sincroniza de nadie. Con dos, igual que con cuatro (`test/e2e.js`, `test/frontera.js`). |

## Límites conocidos

En `PENDIENTES.md` («Sincronización: lo que se comprueba es lo que se guarda»):

- **Incorporar un tramo ocupa el hilo del nodo sin pausas** (es lo que lo hace indivisible). Un nodo que se une a una
  red con contenido borrado deja de responder ese rato. Medido: 2,3 s seguidos sin responder al incorporar 207 MB (36 bloques con 15 zips de 9,5 MB). Un nodo que se
  está uniendo aún no valida ni tiene a nadie esperando; partirlo en trozos exigiría poder deshacer medio tramo en
  caliente.
- **Un tramo interrumpido se vuelve a descargar entero.**
- **El disco, durante un tramo, es el doble.**
- **La memoria, durante la comprobación, incluye los zips de las apps publicadas en el tramo** (la copia del núcleo
  los abre y no los pasa a disco). Anterior a este cambio; por lectura.
- **Un nodo ya dañado no se arregla solo** (punto 3): lo hace el operador con un `mv`.
- **`unjustified` no mira la altura de la orden:** un hueco en una clave que tiene orden de borrado se acepta aunque
  el contenido se hubiera escrito después de la orden. Sospecha por lectura, sin guion; anterior a este cambio.

## Pruebas

- **`test/frontera.js`, parte 5** (en `npm test`): red real de 3 validadores con una app y sus datos y ninguna orden
  de borrado; 18 nodos nuevos, cada uno con un servidor falso sin stake como único par. Caras: por rango pedido (el
  guion del auditor), alternando en cada petición, solo la primera petición, recortado la primera vez que sirve cada
  altura y entero al releerla, por conexión, entero al lote y recortado a la relectura; recortes: zip, operación,
  recibo, valor de un almacén y todo junto; respuestas de 1, 2, 3 y 200 bloques. Más dos controles: una sola cara (ya
  se rechazaba) y ninguna (el servidor falso que sirve el libro entero es una fuente válida: el nodo sincroniza). Se
  exige que el libro de cada nodo sea, byte a byte, un prefijo del de la red; que si tiene el bloque de la app la
  sirva y si tiene el del dato lo tenga; y que, reiniciado con pares honrados, arranque y coincida.
  **Contra el código anterior: 13 de 18 fallan** (guardan bloques recortados, sirven 404, no arrancan). Ahora, 0.
- **`test/e2e.js`** (red de 4 con borrado real): el nodo que se une tras el borrado pasa por el tramo; un apagón a
  mitad de incorporar (el libro cortado entre el hueco y su orden, con su marca) se deshace solo al arrancar; el
  mismo libro sin marca y una copia recortada sin orden no arrancan, no se tocan, y siguiendo al pie de la letra lo
  que dice el nodo (el `mv`) vuelven a sincronizar enteros.
- **Los guiones del auditor** (`e_doscaras.mjs`, `e_unacara.mjs`) contra este código: el nodo de este código descarta al servidor de dos caras y se queda en
  la altura 2 de 8 sin guardar nada recortado (el servidor recibe `1:recortado 9:honrado`: ya no hay relectura); los
  nodos de `0da9895` y de la versión publicada, con el mismo guion, siguen quedando «al día» sin el contenido y no
  arrancan después. El control de una sola cara se rechaza igual que antes.
- **Lo que la ronda 23 no llegó a probar**, con nodos reales (guiones aparte, no permanentes: necesitan cientos de MB
  y copias de versiones anteriores):
  - **Reescritura del libro al recargar (`Book.rewrite`).** Un libro de 207 MB con todos sus bloques en una forma
    que no es la única: el arranque pasa de 2,1 s a 3,1 s y el resultado es byte a byte el libro original. `kill -9`
    en 10 puntos (5 por tiempo, 4 con el temporal al 25, 50, 96 y 100 % de su tamaño, 1 justo tras renombrar): en disco
    queda siempre el libro anterior entero o el nuevo entero, y el arranque siguiente termina. Dos arranques a la vez
    sobre ese directorio, 5 veces: queda un proceso («ya hay un nodo en marcha con este directorio») y el libro
    entero. Queda como prueba permanente en pequeño: `test/unit.js` (el proceso que reescribe, muerto en 8 puntos
    exactos) y `test/frontera.js`, parte 4 (un nodo real: 9 apagones durante el arranque y 3 arranques dobles).
  - **Red mixta.** Funda la versión publicada (`4db1ff8`); validan ella, `0da9895`, este código y un malicioso con
    el 3,2 % del stake que escribe los bloques a su manera; 290 cuerpos de 25 MB cayendo sobre dos de ellos: 89
    operaciones, ninguna perdida. Uniones tardías actual←publicada, actual←malicioso, actual←`0da9895`,
    publicada←actual, `0da9895`←actual, publicada←malicioso y publicada←publicada: las siete sincronizan y sirven la
    app. Reinicios de los tres validadores honrados y de los siete tardíos: coinciden los once. El fundador pasa de la
    versión publicada a esta (reescribe 4 bloques) y el de `0da9895` también. Y una segunda red con **borrado real**
    fundada por la versión publicada: uniones cruzadas tras el borrado en los cinco sentidos, reinicios, y el paso del
    fundador a este código con su libro ya limpiado.
  - **Uso normal.** 16 apps de 9,5 MB, la mitad por la CLI y la mitad con el cliente de la web (mediana 0,9 y
    0,7 s), `webchain release` (5,9 MB, 1,7 s), retirada por votación, parada y borrado (2,2 s; cada nodo reescribe
    207 MB una vez) y, después, la unión de nodos nuevos (lo de arriba). Nodos que estaban parados mientras se
    borraba: el que tenía todo ejecuta y borra al llegar la orden; el que no tenía una app que luego se borró pasa
    por el tramo y, al terminar, limpia de sus bloques anteriores el dato que sí guardaba; con 8 apagones al volver.
    Sobre esa red con huecos legítimos, un servidor de dos caras que además recorta un dato que nadie ordenó borrar
    es descartado, y el que sirve el libro legítimo es una fuente válida.

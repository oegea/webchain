# 0051 · La frontera mide antes de interpretar: ninguna entrada lee datos de forma libre mayores que lo que las reglas permiten, y lo grande se autentica primero

**Estado:** vigente. Sus rondas de ataque fueron la 22 (un fallo grave en el propio arreglo: ver «Revisión (ronda 22)»)
y la 23, que lo confirmó cerrado (ver «Revisión (ronda 23)», al final). No
cambia el resultado de ningún bloque ni el formato de nada que se envíe: **no necesita versión de protocolo**.

## Contexto

La ronda 21 atacaba el cobro por tamaño (ADR 0050), que aguantó. Lo grave apareció en la zona «nodo», y era anterior:

> Un cliente sin stake, sin saldo y sin firma válida deja la red al 5 % de su ritmo. `POST /_/api/tx` (o
> `POST /_/p2p/msg` con `{ t: 'tx', tx }`) con cuerpos de 25 MB cuyas `args` son dos millones de claves cortas. 16
> peticiones por minuto a dos de tres validadores: de 20 bloques en 20 s a 3 bloques en 55 s; la mitad de las
> operaciones de un usuario sin confirmar y las demás a 8 s.

El nodo respondía `tx_too_big`, pero después de 4,4 s de CPU síncrona en el hilo del consenso: leer el JSON, medir su
anidamiento, calcular su huella (que ordena todas las claves) y, solo entonces, aplicar la regla que lo rechazaba
(una operación sin su zip no pasa de 32 KB). La firma iba después.

## Causa de fondo

No es un caso suelto. Es una familia, con tres raíces:

1. **Las entradas admiten megas porque una operación puede traer un zip, y lo interpretaban todo.** El zip es un
   texto opaco: 24 MB de texto se leen en 13 ms. Pero «interpretar JSON» no cuesta por byte sino por pieza (cada
   clave, cada coma, cada número): 25 MB de claves son 760 ms solo de `JSON.parse`, y cada paso posterior (forma,
   huella, medida) vuelve a recorrerlas. Entre lo opaco y lo estructurado hay dos órdenes de magnitud, y la entrada
   no los distinguía.
2. **La regla más barata se aplicaba la última.** Es el patrón «guardar, reenviar o procesar algo antes de
   autenticarlo», con una variante que no estaba escrita: *procesar algo antes de medirlo*.
3. **La defensa era un cupo, y un cupo cuenta unidades, no trabajo.** 120 peticiones cada 10 s por origen (y 96 MB
   entre nodos) solo acotan el daño si cada unidad cuesta poco. Nadie había medido cuánto cuesta rechazar una.

Recorridas con esa vara **todas** las entradas (no solo las dos del informe) aparecieron cuatro más de la misma
familia, ninguna señalada por el auditor:

- **Propuestas de bloque** (`POST /_/p2p/msg`): se interpretaba el mensaje entero (hasta 32 MB) y se calculaba la
  huella del bloque —todas sus operaciones y sus zips— *antes* de mirar quién firmaba.
- **Lo que el nodo pide a otro y luego interpreta.** La respuesta a «dame bloques» se interpretaba entera, hasta
  64 MB, antes de comprobar una sola firma; la de un saludo, la del estado de un par y la de un mensaje reenviado
  (que no se usa para nada), igual. Y sin tamaño declarado no había tope: se leía a memoria lo que el otro quisiera
  enviar. «El otro» es cualquiera que se presente como nodo: no hace falta stake.
- **Cualquier otro mensaje entre nodos** (un «voto» de 25 MB): interpretado entero.
- **El cupo de bytes entre nodos** lo gastaban igual un cuerpo de 25 MB y un voto: quien comparte origen con un
  validador lo agotaba con cuatro peticiones, y los votos de ese validador dejaban de entrar hasta la ventana
  siguiente (es, en parte, lo que medía el guion del auditor por la vía entre nodos, donde todo sale de `localhost`).

## Decisión

Una regla, aplicada en la frontera (`src/wire.js`), no donde se vio el fallo:

> **Ninguna entrada interpreta datos de forma libre mayores que lo que las reglas permiten a ese dato. Lo único grande
> que puede enviar cualquiera —el zip— se aparta sin interpretarlo. Lo grande que solo puede enviar quien puede
> autenticarlo —un bloque— se autentica antes de interpretarlo, y aun entonces se mide.**

No se baja ningún tope ni ningún cupo: el cuerpo de una operación sigue pudiendo pesar 24 MB, un mensaje entre nodos
32, y las peticiones por origen son las mismas. **No cambia el formato de nada**: lo que cambia es cuánto lee el nodo
antes de saber qué tiene delante.

### 1. Una operación y su zip llegan separables (`readTxBody`)

El zip es el valor de la clave `"blob"` de la operación: un texto base64 que, tal como lo escribe `JSON.stringify`,
no lleva comillas ni barras. Se localiza **en los bytes** del cuerpo, se sustituye por una marca corta e irrepetible, y
lo que queda tiene que caber en `WIRE.TX` = 132.096 bytes (una operación en cualquier escritura, `K.MAX_TX_WIRE`; un
zip tan pequeño que no se aparta; y el sobre). Solo entonces se interpreta, y el zip vuelve a su sitio.

La garantía —`JSON.parse` no ve nunca más de 132 KB, pese lo que pese el cuerpo— **no depende de que la búsqueda
acierte**: si un cuerpo retorcido la lleva a otro sitio, lo único que cambia es qué operación ha conseguido enviar quien
lo escribió, que después necesita su firma y, su zip, la huella y el tamaño que la operación firma (`blobProblem`,
sin cambios). Detalles que importan:

- Solo se aparta un texto de más de 32 KB (`K.MAX_TX_BYTES`): así nunca se aparta nada que pueda formar parte de una
  operación válida (un argumento llamado `blob` cabe, como todos, en 32 KB). Si lo apartado no estaba en `tx.blob`,
  el cuerpo se rechaza.
- Un zip escrito con escapes no se aparta (decodificar megas de escapes es justo el trabajo que no se hace antes de
  autenticar): ese cuerpo se rechaza por tamaño.
- La clave se busca solo en los primeros 132 KB: si no está ahí, el cuerpo sin zip ya no cabe. (Buscar en 25 MB una
  clave que no está eran 40 ms.)

`K.MAX_TX_WIRE` = 3 × `K.MAX_TX_BYTES` no es otro límite de la operación (ese lo sigue aplicando el núcleo, exacto):
es hasta dónde lee un nodo antes de saber si lo que le envían es una operación. El triple cubre las dos medidas que ha
tenido el límite: 32.768 caracteres, que en UTF-8 son como mucho el triple de bytes (antes de la versión 5), y 32.768
bytes, que escritos con escapes `\uXXXX` por un cliente que no envía UTF-8 son como mucho el triple (desde la 5).

### 2. Dentro de `admit`: forma → medida → huella → firma → lo demás

La medida (`kernel.tooBig`, la regla exacta) pasa delante de todo trabajo que crece con el tamaño. La huella va antes
que la firma, no después como proponía el auditor: incluye la firma, así que una operación con la huella de una ya
admitida es esa misma, ya verificada, y no se vuelve a verificar (los nodos se reenvían lo pendiente en cada latido).
Con la medida delante, la huella trabaja sobre 32 KB como mucho (0,5 ms). Se conserva además el comportamiento de
las peticiones de tokens repetidas (ADR 0049), cuyo rechazo barato va entre la huella y la firma.

### 3. Una propuesta se autentica por su sobre antes de interpretar su bloque (`proposalEnvelope`, `Consensus.expects`)

Lo que firma quien propone es pequeño: altura, ronda, huella del bloque y ronda válida. Los nodos escriben el
mensaje siempre igual (`{"t":"proposal","height":…,"round":…,"block":{…,"hash":"…"},"validRound":…,"from":"…",
"sig":"…"}`), así que ese sobre se lee de los primeros 96 y los últimos 400 bytes, **anclado a los dos extremos**
(lo que haya en medio no puede moverlo) y exigido en su forma exacta, como todo lo firmado desde la ronda 19. Con él
se pregunta al consenso (`expects`) todo lo que se puede saber sin mirar el bloque: que es para la altura en curso,
que aún no hay propuesta en esa ronda, que firma quien tiene el turno y que su firma cubre esa huella. Sin eso, el
bloque no se interpreta. Con eso, se mide (`valueEnd`: como mucho lo que cabe en un bloque, 3,4 millones de pasos) y
se interpreta; `handle` vuelve a exigir lo mismo con el mensaje ya interpretado —es la misma función, no hay dos
criterios— y ahora comprueba la firma **antes** de calcular la huella del bloque.

### 4. Los bloques de otro nodo se recorren de uno en uno (`blockReader`)

La respuesta de `/_/p2p/blocks` es `[línea, …]`, cada línea `{"block":…,"commit":…,"fx":…}` tal como está en el
libro de quien la sirve. Se recorre sin interpretar: de cada línea se obtienen, leyendo bytes, su altura, el bloque
del que parte, la huella que dice tener y sus firmas. Se exige que más de 2/3 del stake firmen esa huella y **solo
entonces** se interpreta el bloque y se comprueba que la huella es la suya. El acta (`fx`) solo se interpreta si hace
falta (a un bloque le falta contenido borrado, o lo lee): un bloque completo se vuelve a ejecutar y su acta no se usa.
Lo mismo al mirar si otro nodo va por otra rama (`considerRepair`).

Para saber dónde acaba un bloque sin interpretarlo hace falta `valueEnd`: recorre el valor contando «pasos» (como
mucho uno por carácter; una cadena larga se salta de una vez con una búsqueda nativa) y se detiene si pasa de lo que
cabe en un bloque. No valida la gramática; lo único que tiene que coincidir con `JSON.parse` es dónde empieza y acaba
una cadena, que no tiene variantes. Es también la medida de anidamiento que ya hacía `parseJson` (ronda 6).

### 5. Toda respuesta tiene su tope, y se aplica mientras llega

`fetchBytes` corta la descarga al pasar del tope (antes se leía entera y se medía después). Un saludo: 16 KB y 8
niveles. El estado de un par: 256 KB. La respuesta a un mensaje reenviado no se lee. Los bloques: 64 MB, como antes
(8 MB de líneas, o una sola con el mayor zip que admite el ajuste).

### 6. Cada clase de mensaje entre nodos, su medida

Qué es un mensaje se decide por cómo empieza, sin interpretarlo: una operación (`{"t":"tx",`), una propuesta
(`{"t":"proposal",`) o cualquier otra cosa, que es un voto y no pasa de 1 KB (`K.MAX_VOTE_WIRE`; un voto ocupa 350
bytes). El tope de operaciones inválidas por origen (200 cada 10 s) se mira ahora antes de interpretar nada. Y el
cupo de bytes es solo para los cuerpos de más de 256 KB, que son los que traen zips: un voto ni lo gasta ni depende
de él.

### 7. A quien sirve algo que no es un libro no se le vuelve a pedir en un minuto

Es una **mitigación, etiquetada como tal** (`distrust` en `src/node.js`), no el arreglo: el arreglo es que medir una
respuesta falsa cuesta unos 20 ms como mucho. Esto evita repetir ese poco en cada latido con cada servidor falso que haya
conseguido una plaza de par. No se aplica a un corte de red ni a un nodo que va por otra rama (ese caso sigue
llevando a la reparación del ADR 0045, con sus bloques autenticados antes de interpretarlos); sí a quien dice tener,
en la altura de este nodo, su mismo bloque y a continuación uno que no parte de él, que no es otra rama sino una
respuesta que un nodo honrado no daría.

## Las entradas, una por una

Medido con un nodo real en el mismo proceso que la prueba: **tiempo seguido que el hilo del nodo queda sin atender
nada** mientras procesa cada caso (`test/frontera.js`, que deja estas medidas como prueba permanente con umbral: 150
ms para lo que puede enviar cualquiera, 1.500 para lo que exige firma; «antes» es el mismo guion contra el commit
anterior). Máquina de desarrollo, 8 núcleos.

### Lo que el nodo recibe

| Entrada | Tope de bytes | Qué se interpreta antes de autenticar | Quién | Peor caso: antes → ahora |
| --- | --- | --- | --- | --- |
| `POST /_/api/tx` | 24 MB | El cuerpo sin su zip, si cabe en 132 KB. Después: forma, medida, huella, firma. | Cualquiera | 25 MB de claves: **3.835 → 34 ms** (leer el cuerpo; medirlo son 0,3). 24 MB de texto en un argumento: 204 → 4. 132 KB de claves: 9 → 9. 32 KB bien formados con firma inventada: 3 → 3. |
| `POST /_/p2p/msg`, operación | 32 MB (cupo de 96 MB por origen cada 10 s si pasa de 256 KB) | Lo mismo. Tras 200 inválidas de un origen en 10 s, nada. | Cualquiera | 25 MB de claves: **3.870 → 4,5 ms**. |
| `POST /_/p2p/msg`, propuesta | 32 MB (mismo cupo) | Los primeros 96 y los últimos 400 bytes (el sobre) y una firma. El bloque, solo si firma quien tiene el turno. | El sobre, cualquiera; el bloque, el validador con el turno | Sobre inventado y 25 MB de claves: **848 → 2,7 ms**. Sobre bien firmado y bloque inventado del tamaño máximo (100 operaciones de 32 KB de claves): 84 → 86–112 ms (es interpretar un bloque lleno: no cambia). Sobre bien firmado y 25 MB de claves: 848 → 29 (se mide y no se interpreta). |
| `POST /_/p2p/msg`, lo demás (votos) | 1 KB | El mensaje entero. | Cualquiera | «Voto» de 25 MB: **1.061 → 2,7 ms** (rechazado por tamaño). 1 KB: 0,9. |
| `POST /_/p2p/hello` | 4 KB | El mensaje entero, 8 niveles. | Cualquiera | 0,4 → 0,3 (no cambia). |
| Todo `GET` (`/_/api/*`, `/_/p2p/genesis`, `/_/p2p/blocks`, ficheros) y `OPTIONS` | — | No se lee cuerpo. | Cualquiera | No cambia. |

### Lo que el nodo pide y después interpreta

| Respuesta a | Tope de bytes | Qué se interpreta antes de autenticar | Quién responde | Peor caso: antes → ahora |
| --- | --- | --- | --- | --- |
| `POST /_/p2p/hello` (cada latido, a cada par) | 16 KB, 8 niveles (antes 64 MB, o sin tope) | La respuesta entera. | Cualquiera que se presente como nodo | 25 MB de claves: **1.025 → 2–24 ms** (lo que tarda en cortar la descarga). 16 KB de claves: 3. |
| `GET /_/p2p/blocks` (sincronizar; reparar una rama) | 64 MB, aplicado mientras llega | De cada línea: su cabecera (bytes), la medida del bloque y sus firmas. El bloque, solo con 2/3 de firmas sobre su huella. El acta, solo si hace falta. | Cualquiera que se presente como nodo; el bloque, quien tenga firmas de 2/3 | 25 MB de claves: **1.020 → 3–18 ms**. Un bloque del tamaño máximo sin firmas válidas: 60 → 12–16. Firmas válidas de 2/3 sobre un bloque inventado del tamaño máximo: 81–89 ms. |
| `GET /_/api/status` (comprobar un par; lista de nodos) | 256 KB (antes 64 MB en la lista de nodos) | La respuesta entera. | Cualquiera que se presente como nodo | 25 MB de claves: **1.006 → 13 ms** (256 KB de claves). |
| `POST /_/p2p/msg` (lo que este nodo reenvía) | No se lee (antes 64 MB) | Nada. | Cualquiera que se presente como nodo | 25 MB de claves: **1.007 → 6 ms** (el propio reenvío; la respuesta no se lee). |

Fuera de esta tabla, sin cambios: la CLI al unirse a una red pide el génesis al nodo que el operador le indica; la
comprobación de dominios lee como mucho 8 registros TXT; la autoridad de certificados la elige el operador.

## Compatibilidad

**El formato de lo que se envía no cambia**, ni el de lo que un nodo responde. Por eso:

- **La web** (`root/flows.js`: `signAndSend`, que envía `{ tx }` con `JSON.stringify`), **la librería de las apps**
  (`src/client.js`), **la CLI** (`bin/webchain.js`, `send`), **la publicación de versiones** (`webchain release`
  desde la acción de GitHub, que es una operación `deploy` con su zip) y la librería del Ledger no se tocan. La web
  es además un zip aprobado por votación: mientras no se vote otro, envía como envía. Un formato nuevo habría
  obligado a mantener el anterior indefinidamente: dos caminos para lo mismo.
- **Nodos con la versión anterior en la misma red.** Un nodo nuevo escribe sus mensajes igual que uno anterior, así
  que el anterior no nota nada. Y uno nuevo lee lo que escribe uno anterior, porque exige la forma en que todos
  escriben: `t` delante, el sobre de la propuesta en el orden en que `src/consensus.js` lo construye (y en que se
  conserva al reenviarlo), y las líneas del libro como `{"block":…,"commit":…,"fx":…}`. Probado con nodos reales de
  las dos versiones (ver «Pruebas»): bloques con zips propuestos por unos y votados por otros, nodos de cada versión
  sincronizando desde la otra, reinicios.
- **No cambia el resultado de ningún bloque.** `src/kernel.js` solo cambia en una línea (`validate` acepta el acta
  como función, para no interpretarla si no hace falta). `src/consensus.js` cambia el *orden* de dos comprobaciones
  de una propuesta (firma antes que huella): las mismas propuestas se aceptan y se rechazan. No hace falta versión de
  protocolo.
- **Lo que deja de aceptarse** (no lo envía ningún programa nuestro): un zip escrito con escapes (`\/`, `A`) si
  pasa de 32 KB; un cuerpo con más de 132 KB que no sean el zip; una propuesta escrita con sus claves en otro orden;
  un mensaje entre nodos que no sea operación ni propuesta y pase de 1 KB; una respuesta de saludo de más de 16 KB.
- **Códigos de error.** El cuerpo del ataque recibía `tx_too_big` (400) y ahora recibe `body_too_big` (413), que ya
  existía y ya tiene texto en los 13 idiomas. Una operación de más de 32 KB que cabe en la frontera sigue recibiendo
  `tx_too_big`.

## Alternativas descartadas

- **Bajar el cupo de 120 peticiones o el tope de 24 MB.** El arreglo-número. 16 peticiones por minuto bastaban; y el
  tope lo necesita una app de 16 MB.
- **Un formato de envío nuevo** (el zip aparte: en binario, en otra petición o en una cabecera). La web vigente es un
  zip aprobado por votación y seguiría enviando el formato actual, así que habría que aceptar los dos y acotar el
  viejo igual: dos caminos para lo mismo, y el segundo no añade seguridad. Subir el zip en una petición previa sería
  además guardar algo antes de autenticarlo.
- **Medir sin apartar** (contar los bytes del cuerpo que no son el zip y, si caben, interpretarlo todo). Deja la
  garantía en manos de que esa cuenta y `JSON.parse` vean el cuerpo igual. Apartando, `JSON.parse` recibe 132 KB como
  mucho aunque la cuenta se equivoque.
- **Un analizador de JSON propio que entienda rutas** (apartar exactamente `tx.blob`). Es reescribir medio
  `JSON.parse` en la frontera, y dos analizadores que deben coincidir son una fuente clásica de fallos. La búsqueda
  por clave más la comprobación posterior («la marca quedó en `tx.blob`») da lo mismo con veinte líneas.
- **Interpretar en otro hilo.** Mueve el coste, no lo quita: con varios orígenes el hilo auxiliar se satura y las
  propuestas buenas esperan detrás de las falsas. Y devolver al hilo principal un objeto de megas cuesta casi lo que
  interpretarlo. Sigue siendo la salida para lo caro que queda (huella y apertura de zips): ver `PENDIENTES.md`.
- **Contar trabajo por origen** (un presupuesto de milisegundos). Es otro cupo: mejor medido, pero quien comparte
  origen con un validador se lo gasta. Si nada cuesta antes de autenticar, no hay nada que presupuestar.
- **Localizar las firmas de una línea del libro buscando un patrón** (`},"commit":{`). Los argumentos de una
  operación pueden imitarlo: quien paga una operación podría hacer que un libro válido no se pudiera sincronizar. Se
  recorre el bloque de verdad, midiendo.
- **Para la propuesta, cortar el bloque del mensaje recorriéndolo.** Son 10–20 ms por propuesta falsa de cualquiera.
  El sobre anclado a los extremos cuesta microsegundos y exige la forma exacta de lo firmado.

## Efectos en el uso normal

| Caso | Qué pasa |
| --- | --- |
| Publicar una app de 9,5 MB desde la web (mismo código de envío: `src/client.js`) | Entra y se sirve entera. Admitirla y ejecutarla ocupa el hilo unos 250 ms seguidos (huella y apertura del zip, como antes; apartar el zip son 3 ms frente a los 13 de interpretarlo). |
| Publicar una app de 9,5 MB desde la CLI, por otro nodo | Entra; los tres validadores la sirven. |
| Publicar una versión del software (zip de unos 5,8 MB) | Es una operación `deploy` con su zip por el mismo camino: `test/e2e.js` («Publicación automática») y `test/actualizacion.js`. |
| Una propuesta de bloque con varios zips | Cuatro apps de 1,5 MB enviadas a la vez: tres en un mismo bloque, que viaja con sus zips a los otros dos validadores. |
| Un nodo que se une y sincroniza un libro con zips grandes | 22 MB de libro (una línea de 13 MB) en 1,4 s; sirve la app byte a byte. Más rápido que antes: las actas ya no se interpretan. |
| Un nodo que se reinicia | Recarga su libro del disco (camino sin cambios) y se pone al día por el camino nuevo. |
| Un corte de red; un nodo que va por otra rama | No cuentan como «servir algo que no es un libro»: se reintenta en cada latido, como antes. |
| Una red pequeña (un validador) y una de tres | Las dos en `test/frontera.js`; la de cuatro, con borrado de contenido y nodos falsos, en `test/e2e.js`. |
| Un cliente que envía JSON con espacios, o el zip delante | Entra (probado). |

## Lo caro que queda, quién puede provocarlo y qué le cuesta

- **Interpretar un bloque del tamaño máximo y calcular su huella: unos 90 ms.** Lo provoca el validador con el
  turno (una vez por ronda en que le toca; queda firmado) o un nodo que sirve un bloque con sus firmas de 2/3. Es el
  coste real de un bloque lleno, cuyas operaciones pagan desde la versión 5 (100 operaciones de 32 KB: 3,2 tokens).
  También lo consigue quien copie un sobre auténtico y le ponga otro cuerpo, mientras el nodo no tenga aún esa
  propuesta: ver «Límites». Medido en red real de 3 validadores con un par falso que copia el sobre de cada
  propuesta según la recibe y lo reenvía a los tres con 3,2 MB inventados: 360 intentos en 40 s, 40 bloques en 40 s,
  40 de 40 operaciones confirmadas (la propuesta buena llega siempre antes).
- **La huella de un zip que no es el que la operación firma: 12–19 ms con 10 MB** (antes, 96). Exige una operación bien firmada de
  una wallet con saldo para pagar ese zip (10 tokens para 10 MB con los valores de fábrica). No se le cobra, porque
  la operación no entra; y tiene el cupo de 120 peticiones por origen.
- **Admitir y ejecutar una app legítima de 10 MB: unos 250 ms.** Paga 10 tokens.

## Límites conocidos

En `PENDIENTES.md` («La frontera de red»), con su arreglo de fondo: el sobre auténtico con cuerpo inventado; las
propuestas de un validador para rondas futuras; el acta de un bloque con contenido borrado; el zip con escapes; los
cupos por origen; la memoria de las subidas grandes; y lo no probado.

## Pruebas

- `test/frontera.js` (en `npm test`):
  1. Las funciones de la frontera, solas: 20.000 cuerpos al azar se leen igual que con `JSON.parse`; 15 cuerpos
     hostiles o rotos, cada uno con su respuesta y en menos de 50 ms; 20.000 valores al azar medidos sin interpretar;
     el sobre de una propuesta real con zips y 7 escrituras que no lo tienen; 4 líneas reales de libro (con
     argumentos que imitan firmas y huecos) y 8 respuestas falsas.
  2. Un nodo real, cada entrada con su peor caso: las 25 medidas de la tabla, con su umbral; cuerpos mal formados en
     cada entrada; y que a un servidor falso no se le vuelve a pedir en los dos latidos siguientes.
  3. Una red real de 3 validadores con las tasas de fábrica y el ataque en marcha contra dos de ellos (25 MB por
     HTTP y entre nodos, propuestas inventadas, un servidor que se hace pasar por nodo): ritmo de bloques ≥ 70 % del
     normal (medido: 91–100 %; antes del arreglo, 5 %), todas las operaciones de un tercero confirmadas, mediana por
     debajo de 1,5 s (medido: 65–73 ms). Después: app de 9,5 MB con la CLI, bloque con varios zips, nodo nuevo que
     sincroniza, reinicios.
- `test/e2e.js` cubre lo que la prueba nueva no: sincronizar un libro **con contenido borrado** (el acta sí se
  interpreta, y la copia se comprueba entera aparte) y un servidor que ofrece una copia recortada con firmas válidas.
  La primera pasada completa de `npm test` falló justo ahí por un error propio en ese camino (una variable con el
  nombre de otra), que `test/frontera.js` no ejercía: se corrigió y la batería se repitió entera.
- Los guiones del auditor (`f_dos.mjs` por HTTP y con `R21_VIA=p2p`) contra este código: 55 bloques en 55 s, 55 de
  55 operaciones confirmadas, mediana 70–75 ms, por las dos vías.
- Red mixta con nodos reales (un guion aparte, no permanente: necesita una copia del commit anterior): la funda el
  código anterior, validan uno anterior y dos nuevos; 18 operaciones y 11 apps (dos de 9,5 MB) por los tres; se unen
  tarde uno anterior desde un nodo nuevo y dos nuevos (uno desde el anterior); reinicios de uno de cada. Los seis
  coinciden y ninguno registra una sincronización fallida ni una propuesta rechazada.

## Revisión (ronda 22): el lector exigía una forma que solo cumplía su propio escritor

La ronda de ataque de este ADR encontró un fallo grave **introducido por él**.

**Qué pasaba.** `blockReader` leía la altura, el bloque anterior y la huella de cada línea del libro con expresiones
ancladas al orden de las claves del bloque (`chain`, `height`, `prev` delante; `hash` la última). Ese orden no lo
garantizaba nadie: la huella de un bloque es canónica (no depende del orden de sus claves ni de claves de más), el
consenso solo exige la huella, y cada nodo guardaba el bloque con `JSON.stringify` de lo que había recibido, que
conserva el orden que eligió quien lo propuso. Un validador con el 3,2 % del stake proponía un bloque válido con dos
claves cambiadas de sitio; todos lo confirmaban y lo guardaban así; y desde ese bloque **ningún nodo nuevo podía
sincronizar el libro, ni ponerse al día uno que hubiera estado parado**. Con el código anterior a este ADR, el mismo
bloque no hacía nada.

**Causa de fondo.** Dos caminos para «qué es este bloque»: uno indiferente a la forma (la huella, la ejecución) y otro
que exigía una forma (el lector por bytes), sin nada entre los dos que la impusiera. La forma exacta se exigía **solo
en el lector**. Y en la primera versión de este ADR se escribió que el nuevo lector leía «lo que escribe uno
anterior, porque exige la forma en que todos escriben»: era verdad de los nodos honrados, que era lo único que
escribían las pruebas (generaban los bloques con el mismo `build()` cuyo orden esperaba el lector: el lector se probó
contra su propio escritor).

**Decisión.** Las dos mitades, porque cada una cubre lo que la otra no puede:

1. **Una sola forma de un bloque en disco y en la red, escrita por un único sitio.** `blockForm` (`src/kernel.js`)
   define las claves de un bloque y su orden; la usa `build`. `writeLine` (`src/wire.js`) es lo único que escribe una
   línea del libro: el bloque en esa forma, las firmas como `{ round, sigs: [{ from, sig }] }` y el acta con sus
   cuatro partes, sus recibos con los campos de un recibo y sus huecos como `{ h }`. `messageForm`
   (`src/consensus.js`) hace lo mismo con los mensajes de consenso. Lo que un nodo **guarda** (al decidir un bloque,
   al sincronizarlo, al limpiar un borrado), lo que **reenvía** (una propuesta, un voto, un bloque que vuelve a
   proponer) y lo que **sirve** (`/_/p2p/blocks`, que entrega las líneas de su libro) ya no es lo que le llegó, sino
   lo que él mismo escribe después de validarlo. Y al **recargar** su libro, una línea que no esté en esa forma (la
   guardó una versión anterior tal como le llegó) se reescribe.
   - *Campos de más.* Un campo que no está en la forma no lo comprueba ninguna huella: no llega al disco ni se
     reenvía. **No se rechaza al validar**: rechazarlo cambiaría qué bloques son válidos (versión de protocolo), y
     un nodo anterior los seguiría aceptando. Se normaliza al escribir. `lastCommit` y las operaciones van tal cual:
     de ellos sí responde la huella del bloque (y un campo de más en una operación ya la invalida desde la versión 3).
   - No cambia el resultado de ningún bloque ni lo que escribe un nodo honrado: una línea honrada de la versión
     anterior es, byte a byte, la forma única (`test/frontera.js` lo comprueba), así que no se reescribe nada en un
     libro que nadie ha atacado.
2. **El lector no depende del orden.** Aun con lo anterior, los libros ya escritos y los nodos de la versión anterior
   —con los que la red convive mientras se actualiza— sirven los bloques como los recibieron. `blockFields` recorre
   las claves de primer nivel del bloque, midiendo cada valor con `valueEnd`, y toma `height`, `prev` y `hash` estén
   donde estén y haya las claves de más que haya.
3. **No se puede autenticar un valor e interpretar otro.** Lo que se lee de los bytes solo decide *si* se interpreta
   el bloque. Una vez interpretado, quien sincroniza exige que el bloque diga lo mismo (`authentic` en `src/node.js`:
   misma altura, mismo bloque anterior, misma huella, y que esa sea su huella). Además, una de esas tres claves
   repetida hace que la línea se rechace (`JSON.parse` se quedaría con la última; ningún nodo escribe claves
   repetidas, porque todos escriben objetos ya interpretados), y una clave escrita con escapes se compara por lo que
   dice.
4. **Un lector por bytes menos.** `holes()` decidía, buscando unos bytes en el acta, si a una línea le faltaba
   contenido borrado (y por tanto si había que comprobar aparte la copia entera de ese nodo). Dependía de cómo
   estuviera escrito el hueco. Ahora lo dice el núcleo, con exactitud: si el bloque no se ha podido volver a ejecutar
   y se ha aplicado desde el acta del otro nodo (`replayed`), que es el único caso en que se toma de él algo que este
   nodo no ha calculado. Entonces, y antes de guardar nada, se comprueba su copia entera.

### Los lectores por bytes que quedan, de qué forma dependen y quién la garantiza

| Lector | De qué forma depende | Quién la escribe | Si no se cumple |
| --- | --- | --- | --- |
| `readTxBody` | La clave `"blob"` y su texto sin escapes. | Quien envía la operación. | Solo le afecta a él: su cuerpo no cabe. La garantía (no interpretar más de 132 KB) no depende de acertar; y el resultado se compara con `JSON.parse` en la prueba. |
| `messageKind` | Que el mensaje empiece por `{"t":"tx",` o `{"t":"proposal",`. | El nodo que lo envía, con su propio código (`gossip({ t: 'tx', tx })`, `messageForm`). | Va por la puerta de los mensajes pequeños (1 KB). |
| `proposalEnvelope` | El sobre exacto de la propuesta y que `hash` sea la última clave de su bloque. | Quien propone (y quien la reenvía: ahora en la forma única; la versión anterior, tal como llegó de quien propuso). | La propuesta no se interpreta: quien la escribe así pierde su turno. No llega a guardarse nada. En una red donde los nodos anteriores sumen 2/3, ellos sí la confirmarían, y los de esta versión reciben el bloque sincronizando (unos segundos más tarde). |
| `blockReader`, la línea | `{"block":…,"commit":…,"fx":…}`, en ese orden y sin espacios. | El nodo que sirve su libro, con su propio código, en todas las versiones. **No lo elige quien propuso el bloque.** | A ese servidor no se le lee. De la línea entera no hay otra lectura (nunca se pasa por `JSON.parse`), así que no puede haber dos interpretaciones. |
| `blockReader`, el bloque (`blockFields`) | Ninguna: un objeto con `height`, `prev` y `hash`, sin repetir. | — | — |
| Las firmas y el acta de una línea | Ninguna: se interpretan enteras con `JSON.parse` cuando hacen falta. | — | — |

La regla que sale: **un lector que exige una forma solo es correcto si hay un único escritor que la garantiza, o si
la exige también quien autentica.** Donde quien escribe es un tercero con interés (quien propone un bloque), el
lector no exige nada; donde se exige (el sobre de una propuesta, el de una línea), quien escribe es el propio emisor
y desviarse solo le perjudica a él.

### Lo que esta revisión deja a la vista (límite, a `PENDIENTES.md`)

La medida de un bloque (3,4 millones de pasos) se aplica en las dos puertas: al recibir una propuesta y al
sincronizar. Los nodos de esta versión no interpretan una propuesta que la supere, así que **entre nodos de esta
versión un bloque así no puede confirmarse**, y todo lo que entra por la puerta de las propuestas cabe por la de la
sincronización (el bloque guardado es el propuesto menos lo que sobra). Pero un nodo **anterior** no mide: si los
nodos anteriores suman más de 2/3 del stake y un validador propone un bloque con megas de estructura en un sitio que
la huella sí cubre (campos de más dentro de las firmas del bloque anterior, `lastCommit`), ellos lo confirman y un
nodo de esta versión no puede leerlo. Exige ser validador y que la red esté aún mayoritariamente sin actualizar. El
arreglo de fondo es que la medida sea regla de validez del bloque (versión de protocolo): **decisión del autor**.

### Pruebas de esta revisión

- `test/frontera.js`, parte 1: 4.000 escrituras del mismo bloque real (claves barajadas, con espacios, con escapes,
  con campos de más cuyo contenido imita a los que se leen): el lector por bytes dice lo mismo que `JSON.parse`, su
  huella es la misma y lo que se guardaría es la forma única; 4.000 con una clave repetida, rechazadas; campos de más
  en firmas, acta, recibos y huecos; mensajes de consenso; una línea honrada de la versión anterior es ya la forma
  única.
- `test/frontera.js`, parte 4, con nodos reales: un validador con el 3 % del stake que propone bloques con las claves
  en otro orden y 3 KB de relleno, en una red con dos validadores de esta versión y uno del commit anterior
  (`0da9895`, que guarda y sirve lo recibido), con el ataque de la ronda 21 en marcha. La red confirma sus bloques;
  los nodos de esta versión los guardan en la forma única; tres nodos nuevos sincronizan desde el origen pidiendo el
  libro a un honrado, al malicioso y al anterior; un nodo anterior nuevo sincroniza desde uno de esta versión; un
  validador parado se pone al día; y el nodo anterior, al actualizarse, reescribe su libro.
- Los guiones del auditor (`h1_func.mjs`, `h1_orden.mjs`) contra este código, con su copia maliciosa rehecha.

## Revisión (ronda 23): este ADR daba por cubierto un caso que no lo estaba

La ronda 23 confirmó cerrado el fallo de la ronda 22 (el mismo bloque escrito de cualquier manera se lee igual que con
`JSON.parse`; una clave repetida se rechaza) y no encontró diferencias explotables en `readTxBody` ni en los mensajes
de consenso. Pero dos frases de este documento afirmaban más de lo que probaban:

- En «Pruebas»: «`test/e2e.js` cubre […] un servidor que ofrece una copia recortada con firmas válidas». Lo cubría
  contra un servidor que miente **siempre igual**.
- En la revisión de la ronda 22, punto 4: «Entonces, y antes de guardar nada, se comprueba su copia entera». La copia
  que se comprobaba se **volvía a pedir** al mismo nodo, y la que se guardaba era la primera: un servidor sin stake de
  dos caras dejaba al nodo con contenido recortado sin orden de borrado. Era anterior a este ADR (está en la versión
  publicada), y este cambio no lo tocó.

Lo corrige el [ADR 0052](0052-lo-que-se-comprueba-es-lo-que-se-guarda.md): no hay segunda descarga; lo que se comprueba
es exactamente lo que se guarda. La parte 5 de `test/frontera.js` lo prueba con servidores de dos caras.

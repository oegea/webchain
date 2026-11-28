# Seguridad

Para quien quiere buscar fallos en este proyecto (una persona o un agente) y para el autor al planificar rondas de
ataque. Resume dónde han aparecido los fallos y por qué, a partir de las 23 rondas anotadas en
[`docs/seguridad-lecciones.md`](docs/seguridad-lecciones.md). No sustituye a ese documento ni a
[`COMO_PROBAR_SEGURIDAD.md`](COMO_PROBAR_SEGURIDAD.md) (el método), [`PENDIENTES.md`](PENDIENTES.md) (lo conocido y
no hecho) y [`docs/adr/`](docs/adr/) (las decisiones): los ordena para quien llega de fuera.

Es software experimental. Todo se ha probado en una sola máquina, sin uso real y sin auditoría externa hecha por
personas: razonable para una red pequeña con tokens sin valor económico, no para dinero real (ronda 14).

## 1. Cómo avisar de un fallo

- **Por el repositorio:** <https://github.com/oegea/webchain>. Vale para lo menor y para lo ya conocido.
- **Por correo:** imoriol@duck.com. **Si el fallo es grave, mejor en privado** (por correo) antes de hacerlo público.

Este documento no compromete plazos de respuesta ni recompensas.

**Qué incluir**, que es lo mismo que se pide a cada ronda de ataque:

1. **Qué consigue el atacante**, en una frase, y su gravedad.
2. **Qué necesita**: tokens, stake (cuánto), ser validador, acceso local a la máquina del nodo; cuánto le cuesta.
3. **Un guion que lo reproduzca** y su salida real, con el commit contra el que se ejecutó. Leer el código produce
   sospechas, no hallazgos (ronda 18: dos hipótesis sacadas leyendo eran falsas). Si es una sospecha, dilo así.
4. Fichero y líneas, la causa que ves, una corrección si la tienes, y qué probaste sin encontrar nada.

**Qué se considera grave** (de `COMO_PROBAR_SEGURIDAD.md`). Cualquier cosa que permita:

- crear o destruir tokens, o robar o congelar fondos o stake de otro;
- romper las cuentas (que lo emitido deje de coincidir con la suma de todas las partidas en que puede estar un
  token: saldos, bloqueado, stake, colas, rendimiento por cobrar y las demás que enumera ese documento);
- saltarse un plazo (retirada, tránsito, cesión) o falsear una votación;
- parar la red o un nodo con poco coste, sobre todo sin stake;
- que nodos honrados calculen resultados distintos;
- que un libro válido no se pueda recargar o sincronizar;
- bloquear las operaciones de otros.

Lo que solo molesta, cuesta caro al atacante o exige mayoría de stake es medio o menor: se anota y se decide.
Antes de avisar, mira `PENDIENTES.md` y el apartado 2: lo que está ahí es conocido.

## 2. Qué protege el proyecto y qué asume

El criterio con que se cerró la primera versión (ronda 14): **nadie sin stake consigue robar o crear tokens, parar
la red o hacer divergir a los nodos, dejar un libro irrecargable, ni escribir en el libro pagando mucho menos de lo
que ocupa.** No es «cero hallazgos».

| Atacante | Qué puede hacer | Qué se espera que NO consiga |
| --- | --- | --- |
| **Cliente sin tokens** | Enviar cualquier cosa a las entradas HTTP y entre nodos; abrir conexiones; firmar con wallets recién creadas (también la petición gratuita de tokens, ADR 0049). | Parar o frenar la red, hacer trabajar al nodo antes de autenticarse (ADR 0051), escribir en el libro. |
| **Usuario con tokens** | Pagar operaciones, publicar apps, llenar listas propias, votar si tiene stake. | Crear tokens, tocar lo de otro, bloquear operaciones ajenas, dejar en el libro mucho más de lo que paga (ADR 0050). |
| **App maliciosa** | Ejecutar lógica hostil en el sandbox (resultado, error, detalle, cómputo, memoria, preguntas a la máquina); servir una web hostil junto a la de la red. | Parar nodos, hacerlos divergir, salir de su almacén, leer las claves del usuario o firmar sin su gesto (ADR 0009, 0044). |
| **Validador minoritario** | Proponer bloques válidos escritos como quiera, elegir su hora dentro del margen, callar, firmar dos veces. | Dejar el libro irrecargable o sin sincronizar (ronda 22), quedarse el turno, librarse de la penalización. |
| **Par que se hace pasar por nodo** | Presentarse como nodo sin firma alguna y servir «bloques», saludos y respuestas inventadas. | Que un nodo real guarde, reenvíe o interprete algo antes de exigir firmas de 2/3 (rondas 8 y 21), ni que guarde una copia distinta de la que comprobó (ronda 23). |
| **Nodo de entrada deshonesto** | Servir la web que quiera a quien entra por él. | Falsificar lo que enseña la pantalla de un Ledger. **El resto es un riesgo asumido** (abajo). |
| **Quien controla la wallet publicadora** | Publicar versiones del software que los nodos instalan solos. | **Nada: ejecuta código en esos nodos. Riesgo asumido** (ADR 0047). |
| **Usuario local en la máquina del nodo**, sin acceso a su directorio | Ocupar puertos, hablar al canal de control. | Parar el nodo, suplantarlo o aprender su secreto (rondas 15–17). |

**Riesgos asumidos expresamente** (no son hallazgos; cada uno está en su ADR o en `PENDIENTES.md`):

- **Actualización automática (ADR 0047, «Riesgos asumidos»).** Quien controle la wallet publicadora ejecuta código
  en todos los nodos que se actualizan solos y puede leer la clave de cada nodo. El plazo por defecto es 0: una
  versión se instala en cuanto el nodo la ve, sin revisión intermedia, y retirar la autorización no deshace lo
  instalado. La vuelta atrás solo cubre «no arranca». Asumido por el autor para la fase de red pequeña.
- **Nodo de entrada honrado.** Quien usa un nodo de entrada deshonesto recibe la web que ese nodo quiera (también
  la app del Ledger y el identificador con que compararla), y el navegador se fía de su nodo para el estado. Sin un
  cliente ligero no hay arreglo dentro de la web (ADR 0018 punto 4, ADR 0046, `PENDIENTES.md` §1).
- **Dos tercios del stake deciden**, y pueden sustituir el bloque más reciente de un nodo sin continuación (ADR 0045).
- **Los cupos son por dirección de origen.** No frenan a quien tiene muchas direcciones ni a quien comparte origen
  con un validador. Lo resuelve un proxy o un cortafuegos delante (ADR 0045, `PENDIENTES.md` §2 y §3).
- **Un bloque ya decidido no tiene cota determinista de tiempo** (ADR 0044): lo acota lo que aceptaron quienes lo
  votaron. Solo un validador puede aprovecharlo, y pierde su turno.
- **Pedir tokens (ADR 0049):** un programa puede llevarse todas las entregas y quien propone el bloque va primero.
- **Plazas por orden de llegada** (50 nodos, 100 personas por nodo): se ocupan con pocos tokens (`PENDIENTES.md` §0).
- **Acceso de escritura al directorio del nodo** queda fuera: varias observaciones de `PENDIENTES.md` §3 lo exigen.
- **Una app puede dibujar una pantalla falsa de la wallet**; el sello lo mitiga, no lo resuelve (ADR 0018 punto 5).
- **Versiones antiguas del protocolo:** los adjuntos se rigen desde la 3, la firma exacta desde la 4, el tamaño desde la 5.
- **Plazo 0 en un cambio de protocolo** (ADR 0053, desde la versión 6): con más de 2/3 del stake se puede votar que
  una versión rija desde el bloque siguiente, sin tiempo para anularla; un nodo sin actualizar se detiene en el acto.
  Es un riesgo asumido en fase de red pequeña, como el plazo 0 de la actualización automática (ADR 0047).

## 3. Dónde han aparecido los fallos

De las 23 rondas, 19 encontraron algo grave y 4 salieron limpias (11, 14, 18 y 20; la 20 sin levantar nodos). Antes
del registro numerado hubo otra tanda (ADR 0038 a 0042), resumida al principio de las lecciones: aquí son las
«previas». Un mismo hallazgo suele pertenecer a varias familias; se cuenta en todas las que lo explican.

| Familia | Rondas con hallazgo grave | Piezas |
| --- | --- | --- |
| A. Interpretar con manga ancha un dato firmado, encadenado o externo | 2, 13, 17, 19, 22 (medio en 15; menor en 16) | `root/logic/`, `src/kernel.js`, `src/crypto.js`, `src/wire.js`, Ledger |
| B. Dos caminos para lo mismo | 8, 15, 22 (relacionada: 10) | `src/vm*.js`, `src/files.js`, `src/keystore.js`, `src/control.js`, `src/wire.js`, `src/node.js` |
| C. El control donde se vio el fallo y no en la frontera («campo hermano») | 4, 5, 6, 9, 10, 12, 19, 21 (medio en 16) | `src/vm.js`, `src/crypto.js`, `src/kernel.js`, `src/node.js`, Ledger |
| D. Procesar antes de autenticar; medir peticiones en vez de trabajo | 4, 8, 12, 21 | `src/node.js`, `src/wire.js`, `src/consensus.js` |
| E. Operaciones gratuitas o baratas | 10, 12, 13, 19 (y la medida que originó la 21) | `src/kernel.js`, `src/node.js`, `root/logic/` |
| F. El cómputo como arma: «la operación se queda sin presupuesto» | previas, 1, 3, 6, 7 (medio en 4) | `root/logic/`, `src/vm*.js`, `src/params.js` |
| G. Dar por supuesta una propiedad de un componente ajeno; lo que depende de la máquina | 4, 8, 9, 12, 23 | `src/vm*.js`, `src/crypto.js`, `src/consensus.js`, `src/node.js` |
| H. Actuar sobre un fichero o dato ajeno; comprobar y luego actuar (comprobar una lectura y usar otra); concurrencia en disco | 15, 16, 17, 23 | `src/control.js`, `src/files.js`, `src/keystore.js`, `bin/webchain.js`, instalación del Ledger, `src/node.js` (sincronización) |
| I. Listas de cosas de varias personas dentro de un registro | previas (dos veces), 1, 3 | `root/logic/` |
| J. Fiarse de un dato que elige el adversario; imponer algo a un tercero | previas | consenso, reglas, zips, rutas del nodo |
| K. Arreglos que eran un número | previas, 1→3, antes de la 6, 8→9 | transversal |
| L. Afirmaciones en documentos sin prueba | 7, 9, 15, 16, 17, 19, 21, 22, 23 | ADR, comentarios, textos de interfaz |
| M. Arreglos que introducen el siguiente fallo | previas, 3, 5, 6, 7, 8, 9, 10, 13, 16, 17, 22 | transversal |

### A. Manga ancha con un dato firmado, encadenado o externo

Un dato se **interpreta** en vez de **exigirse en su forma exacta**. Cinco veces, con cinco caras:

- **Ronda 2 (crítico, crear tokens).** `restake` validaba la *forma* de una dirección sin validar su *tipo*: una
  lista con una dirección dentro pasaba el formato y acababa siendo el mismo registro que el destino. Cierre: toda
  comprobación de formato rechaza lo que no sea texto, en reglas y núcleo.
- **Ronda 13 (grave).** El adjunto viaja en base64 y leer base64 ignora lo que no lo es: 131 bytes dentro de 14 MB
  de relleno pagaban 1 KB. Cierre: el texto del adjunto tiene que ser la forma canónica de sus bytes.
- **Ronda 17 (grave).** El Ledger enseñaba simplificados con pérdida dos datos con efecto dentro de una propuesta.
  Cierre: lo que tiene efecto se enseña exacto (ADR 0046, revisión).
- **Ronda 19 (grave).** Node, al leer hexadecimal, se para en el primer carácter que no lo es: una firma seguida de
  texto verificaba, y el texto se encadenaba y se guardaba, gratis en la operación gratuita. Cierre: una firma tiene
  una sola forma, exigida en la función que verifica, desde la versión 4 (ADR 0049, revisión). La ronda 20
  recorrió los demás datos firmados o encadenados: todos se exigen en su forma exacta.
- **Ronda 22 (grave).** La huella de un bloque es canónica, pero cada nodo guardaba el bloque como lo recibió: la
  forma de lo guardado la elegía quien proponía. Cierre en la familia B.

**Por qué volvió.** Cada vez se cerró el campo señalado. La regla estaba escrita desde la ronda 13 y no se aplicó
al campo de al lado (la firma) ni al objeto de al lado (el bloque): una lección escrita no sustituye a la prueba.

### B. Dos caminos para lo mismo

- **Ronda 8 (crítico).** Las apps corrían en un hilo al proponer y votar y en el hilo principal al aplicar; el
  límite que saltaba era el de la pila de cada hilo. Una operación «salía bien» al votarse y fallaba al recargar.
  Cierre: un solo entorno para las apps y un motor nuevo por operación (ADR 0044, revisión de la ronda 8).
- **Ronda 15 (grave).** El nodo tenía una escritura atómica y las claves iban por otro camino; y había dos lectores
  del mismo `lock`. Cierre: una única escritura (`src/files.js`) y una única `nodeState` (`src/control.js`).
- **Ronda 22 (grave).** Dos caminos para «qué es este bloque»: uno indiferente a la forma (huella, ejecución) y un
  lector por bytes que exigía un orden de claves que solo cumplía el escritor honrado. Un validador con el 3,2 % del
  stake dejaba el libro sin poder sincronizarse. Cierre: una sola forma escrita por un único sitio (un nodo guarda,
  reenvía y sirve lo que él escribe tras validar) **y** un lector que no depende del orden (ADR 0051, revisión).
- Relacionada, **ronda 10 (crítico):** el caso inverso, una sola lista para dos cosas distintas (familia C).

**Por qué volvió.** Cada arreglo que añade un camino rápido o vigilado (un hilo, un lector por bytes) crea el
segundo. La ronda 11 comparó los caminos sin hallar nada grave; la 22 lo encontró en uno creado después.

### C. El control donde se vio el fallo y no en la frontera

- **Ronda 4 (crítico):** argumentos anidados miles de veces agotaban la pila de la forma canónica, según la máquina;
  el libro quedaba irrecorrible. Se midió la forma de argumentos y resultado (solo cuando la operación sale bien).
- **Ronda 5 (crítico):** quedaba el *detalle del error*. Cuatro nodos caían a la vez, gratis.
- **Ronda 6 (crítico):** quedaba *cualquier campo desconocido* de la operación. Tercera vez. Ahora sí en la
  frontera: una única lectura de JSON externo que mide antes de interpretar (ADR 0044).
- **Ronda 9 (grave):** quedaba el *código* del error (700 KB). El ADR decía que estaba medido.
- **Ronda 10 (crítico):** la lista de «campos de una operación» incluía dos que solo existen en una operación ya
  borrada que un nodo lee de su disco; llegados de fuera, paraban la red.
- **Ronda 12 (dos críticos y un grave):** once rondas mirando argumentos, resultado y mensajes, y nadie había mirado
  el zip adjunto. Cierre de diseño: adjunto solo donde se usa, firmado por su huella, cobrado siempre (ADR 0045).
- **Ronda 19 (grave):** exigida la forma de argumentos, pago y adjunto, no la de la firma.
- **Ronda 21 (grave):** la «única puerta para todo JSON externo» medía una sola cosa, el anidamiento, y se dio por
  cerrada porque existía. Cierre: ADR 0051.

**Por qué volvió.** Se arreglaban los casos que nombraba el informe y no el punto por el que pasan todos. Un fallo
que aparece dos veces en sitios distintos es una frontera sin control (ronda 6).

### D. Procesar antes de autenticar; medir peticiones en vez de trabajo

- **Ronda 4 (grave):** un mensaje sin firma con una «altura» grande hacía preguntar a todos los pares, sin límite.
- **Ronda 8 (crítico):** un nodo falso decía tener una cadena larguísima y el nodo real la descargaba a memoria
  *para comprobarla después*. Cierre: cada bloque se comprueba según llega.
- **Ronda 12:** el zip se abría y se guardaba en memoria antes de ejecutar la regla que lo cobra; y las conexiones
  vacías no pasaban por ningún cupo, porque todos actúan cuando llega una petición.
- **Ronda 21 (grave; existía desde mucho antes):** 16 peticiones por minuto, sin firma válida, dejaban la red al
  5 % de su ritmo: el nodo interpretaba el cuerpo entero antes de aplicar la regla más barata que lo rechazaba. El
  cupo contaba peticiones y bytes, no trabajo, y nadie había medido lo que cuesta **rechazar**. Lo mismo pasaba con
  las propuestas de bloque y con las **respuestas** que el nodo pide a otros.

**Cierre de raíz (ADR 0051):** ninguna entrada interpreta datos de forma libre mayores que lo que las reglas
permiten a ese dato, y lo grande se autentica antes de interpretarlo. **Por qué volvió:** la ronda 8 envió
«peticiones de 32 MB» y anotó que aguantaba; eran megas de texto, lo barato de interpretar.

### E. Operaciones gratuitas o baratas

- **Ronda 10 (grave):** la denuncia se hizo gratis «con prueba válida» y «válida» no exigía que el denunciado fuese
  validador: 2 GB de libro por hora sin coste. Cierre: gratis solo si el denunciado valida y tiene stake.
- **Ronda 12:** un giga de libro permanente costaba 0,06 tokens con adjuntos sin firmar. Principio que salió:
  **cada byte que entra en el libro lo paga quien lo firma, salga bien la operación o no.**
- **Ronda 13 (grave):** el principio, aplicado al tamaño declarado y no a lo guardado (familia A).
- **Ronda 19 (grave):** la segunda operación gratuita convirtió en grave una holgura que existía desde el principio.
- **Ronda 21 (no fue un hallazgo de ataque, sino una pregunta de uso):** un token compraba unos 310 MB de libro.
  Veinte rondas buscaron escribir *gratis*; ninguna midió cuánto libro compra un token. Cierre: ADR 0050, protocolo
  5. La denuncia admitía además 32 KB de argumentos de más sin coste; ahora solo es gratuita en su forma exacta.

**Por qué volvió.** Se quitó un coste sin comprobar que la condición que lo justifica se cumple de verdad, y se
revisaron solo los campos que el mecanismo usa. Lo que queda está en el apartado 7.

### F. El cómputo como arma

- **Previas:** un tercio de segundo de CPU por media milésima de token; encarecerlo rompió aportar stake.
- **Ronda 1 (tres graves, una causa):** el coste de denunciar, de liquidar traslados y de votar dependía de listas
  que llenaba otro: impunidad ante la doble firma, stake ajeno congelado, cualquier votación vetada.
- **Ronda 3:** con 62 stakers con rendimiento pendiente la penalización superaba los 64 avisos, sin atacante
  (introducido por el rediseño); y reescribir propuestas grandes agotaba el cómputo de denunciar.
- **Ronda 6 (crítico):** el contador cuenta instrucciones, no tiempo: 250 unidades costaban 25 s de CPU.
- **Ronda 7 (crítico):** el reloj se miraba dentro del motor; un bucle de funciones nativas no pasaba nunca por él.

**Cierres de raíz:** un registro por aportación de stake (ADR 0043); el voto guardado aparte; la lógica de las apps
en un hilo que el principal mata, con límite por bloque (ADR 0044). **Por qué volvió:** el peor caso se midió donde
había fallado y no donde podía fallar, con el estado «lleno» pero no «vivo», y con un solo recurso (bytes). **Lo
que queda:** `HARDEN`, `ROOT_GAS_V3` y los topes de tiempo y memoria son mitigaciones (`PENDIENTES.md` §2).

### G. Propiedades supuestas de un componente ajeno; lo que depende de la máquina

- **Ronda 4:** cuántos niveles aguanta la pila dependía de la máquina y de cuánto llevase encendido el proceso.
- **Ronda 8 (dos críticos y un grave):** el motor hereda la pila del hilo que lo aloja, queda dañado tras un
  desbordamiento y su límite de memoria no limitaba. Se dio por determinista y aislado sin una sola prueba.
- **Ronda 9 (crítico, desde el primer día):** la zona horaria de cada máquina entraba en el resultado de una app.
  Cierre: en el hilo de las apps la máquina responde siempre lo mismo; la ronda 10 inventarió sus 19 preguntas.
- **Ronda 12 (grave, sin atacante):** la hora del bloque formaba parte de su validez y depende del reloj de quien
  mira: un corte de más de dos minutos paraba la red. Cierre: la puntualidad se juzga una vez (ADR 0045).
- **Ronda 23 (grave):** el componente ajeno era un par. La comprobación de una copia con huecos daba por hecho que
  el par responde lo mismo a dos peticiones seguidas (familia H).

### H. Fichero o dato ajeno; comprobar y luego actuar; concurrencia en disco

- **Ronda 15 (tres graves):** `stop` mataba al proceso que dijera un fichero; una clave podía perderse al
  reescribirla; y la instalación del Ledger ejecutaba un guion servido por el nodo de entrada. Cierres: canal de
  control en vez de PID, escritura única, y no ejecutar nada servido por la red (ADR 0046).
- **Ronda 16 (crítico y grave, ambos del arreglo anterior):** el bloqueo nuevo era comprobar y luego borrar por
  nombre: dos arranques a la vez entraban los dos, hasta una doble firma real. Y el canal no autenticaba al nodo
  ante el cliente. Cierres: bloqueos numerados que se crean y nunca se sustituyen; el secreto no viaja.
- **Ronda 17 (grave, del arreglo anterior):** el ganador retiraba los números menores, justo lo que garantizaba que
  un número no se reutilizase; un arranque rezagado entraba con un nodo vivo.

- **Ronda 23 (grave, anterior a todo lo demás: estaba en la versión publicada).** El mismo patrón fuera del disco:
  el «nombre compartido» era la respuesta de un par. Al sincronizar un bloque que no se puede volver a ejecutar, el
  nodo **volvía a pedir** los bloques al mismo par para comprobar su copia entera, y guardaba la primera descarga. Un
  servidor **sin stake** que sirve el libro real recortado a una petición y entero a la otra dejaba al nodo «al día»
  sin zips ni datos que ninguna orden de borrado justificaba, y sin poder arrancar después. Cierre: no hay segunda
  descarga; se comprueba y se incorpora, de una vez, el mismo fichero (ADR 0052).

**Por qué volvió.** Las pruebas de la 15 eran secuenciales; las de la 16 lanzaban procesos *a la vez* y el fallo
de la 17 necesitaba *momentos distintos*. Todo en código «de operador», añadido tras cerrar la primera versión. La
de la 23 llevaba ahí desde que existe el borrado: su prueba usaba un servidor que miente **siempre igual**, y el
patrón se había leído pensando en ficheros, no en lo que responde un par.

### I, J y K. Listas de varios, datos que elige el adversario y arreglos-número

- **I.** Se cometió con la cola de retirada, se corrigió, y se volvió a cometer con la lista de traslados
  (previas); en la ronda 1 dio los tres graves, y en la 3 quedaba la única operación que recorre a terceros.
  Cierre: ADR 0043. **Sigue abierto por diseño:** las plazas de nodo y de staker (`PENDIENTES.md` §0 y §1).
- **J.** Las previas: un nombre alquilado servía código en el origen de la web de la red; un zip guardado bajo la
  huella de otra app; el turno de proponer amañable dos veces; nodos honrados «apartados»; cesiones impuestas.
  Cierres: quitar el azar (turno rotatorio, ADR 0041) y quitar el poder (ADR 0042). Regla para arreglos que
  **relajan** algo (ronda 10): ¿quién más puede usar ahora esa puerta?
- **K.** Subir el precio del cómputo rompió aportar stake (previas). En las rondas 1 a 3 se subieron límites: «eso
  acota el problema, no lo quita» (ronda 2); lo cerró el ADR 0043. Antes de la ronda 6 la familia F se dio por
  acotada «tras bajar el tramo de corte». El tope de memoria al sincronizar (ronda 8) dejaba fuera a los nodos
  nuevos de una red con mucho contenido borrado (9). Después se descarta por escrito: rondas 15, 19 y 21.

### L. Afirmaciones en documentos sin prueba

Nueve rondas: el ADR 0044 decía que la red ya no se podía parar (7); que el código de error estaba medido (9); dos
textos de interfaz y `PROTOCOL.md` afirmaban protecciones que no existían (15); «un fallo a mitad deja el fichero
entero», falso con dos escritores (16); «un número no se reutiliza» y «una propuesta no tiene efecto hasta que se
vota», esta en tres ficheros (17); «la forma es exacta» en el ADR 0049 (19); 4,6 MB por token medido con letras de
tres bytes cuando son 8,2 (21); «el lector lee lo que escribe cualquier nodo» en el ADR 0051 (22); «la copia recortada está cubierta por
`test/e2e.js`» en las lecciones, en `PENDIENTES.md` y en el ADR 0051, cuando solo lo estaba contra un servidor que
miente siempre igual (23). En las rondas 17 y 22 la afirmación sin prueba fue la raíz del fallo grave; en la 23, lo
que impidió verlo.

### M. Arreglos que introducen el siguiente fallo

Es el patrón más repetido. Recuento sobre el registro: en **11 de las 19 rondas con hallazgo grave** (3, 5, 6, 7,
8, 9, 10, 13, 16, 17 y 22) al menos uno salió del arreglo o del rediseño anterior, además de los cinco casos de las
previas. Ejemplos: el rediseño del stake introdujo F0 (3); medir «argumentos y resultado» dejó el detalle del error
(5); el hilo vigilante abrió una divergencia (8); el tope de memoria dejó fuera a nodos nuevos (9); la denuncia
gratis, el olvido de pares y la lista de campos dieron tres graves (10); el cobro del adjunto medía lo que no era
(13); el bloqueo nuevo permitía dos nodos con la misma clave (16) y su arreglo reutilizaba números (17); el lector
que autentica antes de interpretar dejaba la red sin nodos nuevos (22). Los arreglos que aguantaron cambiaron el
diseño: un registro por aportación, una única puerta, un único entorno.

### Recuento

Por número de rondas con hallazgo grave: **M** (11, más las previas), **L** (9), **C** (8), **A** (5), **G** (5),
**F** (4, más las previas), **D** (4), **E** (4, más la medida de la 21), **H** (4), **B** (3), **I** (2, más dos
veces en las previas). Dos graves no tuvieron atacante (los cortes de red de las rondas 10 y 12) y otros
dos no lo necesitaban (F0 en la 3, la zona horaria en la 9).

Lo que **no** ha fallado en ninguna ronda: los invariantes contables bajo fuzz (rondas 3, 4, 10, 13, 14, 19, 21),
gastar tokens bloqueados, el mecanismo de versiones de protocolo y la separación entre lo contable y el contenido.
La única creación de tokens (ronda 2) entró por tipos, no por aritmética.

## 4. Las piezas, de más a menos castigadas

La atribución a ficheros sigue el mapa de `CLAUDE.md`; las lecciones no siempre nombran el fichero.

| Pieza | Qué hace | Fallos graves (rondas) | Qué mirar primero |
| --- | --- | --- | --- |
| `src/node.js`, `src/wire.js` | HTTP, red entre nodos, sincronización, cola; la frontera que mide antes de interpretar | 4, 6, 8, 9, 10, 12, 21, 22, 23 | La tabla de «descargar → comprobar → usar» del ADR 0052 y la sincronización de un tramo con contenido borrado (`takeStretch`, `tramo.json`); la tabla de entradas del ADR 0051 y los lectores por bytes que quedan; cuánto trabaja el nodo antes de saber quién envía; cupos por origen; red mixta |
| `src/vm.js`, `src/vmhost.js`, `src/vmworker.js` | Sandbox de la lógica y su hilo | 5, 6, 7, 8 (tres), 9 (dos) | La única salida del sandbox (éxito **y** error); qué pregunta el motor a la máquina; funciones nativas caras; `HARDEN` |
| `src/kernel.js`, `src/crypto.js`, `src/params.js` | Estado, ejecución de bloques, versiones; firma, huellas, forma canónica, JSON externo | 4, 6, 10, 12, 13, 19 | Datos con más de una escritura; lo gratuito; el bloque exacto del cambio de versión; `verifyCommit` permisivo por defecto (aviso de la ronda 20) |
| `root/logic/*.js` | Reglas de la red (stake, gobierno, nombres) | previas, 1 (tres), 2, 3 | Bucles sobre listas ajenas, `db.set` en un bucle, registros que se reescriben enteros; `test/gas.js` con estado vivo; argumentos desconocidos (se ignoran) |
| `src/control.js`, `src/files.js`, `src/keystore.js`, `bin/webchain.js` | Operar el nodo: bloqueo, canal de control, claves | 15 (dos), 16 (dos), 17 | Varios procesos en momentos distintos; `votes.log` reescrito al arrancar; `config.json` con dos escritores |
| `src/consensus.js` | Consenso estilo Tendermint | previas (turno de proponer, dos veces), 12 (hora del bloque), 21 (propuestas interpretadas antes de autenticar) | Propuestas para rondas futuras; el sobre de una propuesta; apagón simultáneo |
| `ledger/`, `root/ledger*.js`, `root/secp256k1.js` | App del aparato, protocolo, instalador | 15 (instalación), 17 (texto con pérdida); medios en 15 y 16 | Diferencias entre lo firmado y lo mostrado; métodos nuevos sin vista (`test/ledger-tabla.js`) |
| `src/book.js`, `src/blobs.js` | Libro y zips en disco | previas (suplantación de apps al pasar los zips a disco; reinicio a medias que recortaba el libro) | Deshacer un tramo a medio incorporar (`cut`); la reescritura al recargar con el disco lleno o un libro de gigas (probada con 207 MB y apagones: sin hallazgos); abrir zips sin medidor de tiempo |
| `src/update.js`, `src/launcher.js`, `src/release.js`, `src/version.js` | Actualización automática | ninguno (17 por lectura; 18 con procesos reales) | La vuelta atrás; `stop` frente al lanzador; es «la pieza más sensible del proyecto» (`PENDIENTES.md`) |
| `root/*.js`, `root/md.js` | Web del root, documentación | ninguno en las rondas que la atacaron (11, 13, 18 y 20) | El puente con las apps; la ventana de firma; el título sin escapar de `root/md.js` |

**Poco atacado o nunca atacado con nodos reales** (tal como lo dicen las lecciones y `PENDIENTES.md`):

- **Todo, en más de una máquina:** máquinas de distinto tipo y sistema ejecutando el mismo libro; el atacante en
  otra máquina (aquí el ancho de banda no cuesta y el origen se comparte); más de tres validadores bajo ataque.
- **Consenso:** particiones 2+2, mensajes duplicados o reordenados.
- **Sincronización:** el servidor de dos caras en otra máquina o con latencia; varios servidores falsos combinados con
  pares honrados; un tramo de gigas; el disco lleno a mitad de un tramo o de la reescritura del libro.
- **Pasos de versión con nodos reales:** el de la 2 a la 3 con carga aguantó (ronda 12); el de la 3 a la 4 y el de
  la 4 a la 5 solo están probados en el núcleo.
- **La ronda 20 no levantó nodos**; la página de contenido retirado no se ha atacado por HTTP.
- **Actualización automática:** un `npm` de verdad, disco lleno, una red con reglas anteriores, una red mixta
  durante una actualización real; `.github/workflows/publish.yml` no se ha ejecutado nunca.
- **Ledger:** en un aparato físico solo se ha probado instalar, dar de alta la cuenta y una transferencia.
- **Otros:** un `_tick` del root en un bucle de funciones nativas (no corre en el hilo que se puede parar); dos
  nodos mintiendo a la vez al verificar un dominio; emisión real de certificados (ACME); un libro antiguo con
  operaciones o firmas escritas por un validador malicioso antes de las versiones 3 y 4.

## 5. Consejos para buscar fallos nuevos

**Empieza por el último arreglo.** Es el primer criterio de `COMO_PROBAR_SEGURIDAD.md` y lo confirma la familia M.
Hoy lo último es el ADR 0052 (sincronizar un tramo con contenido borrado: el fichero aparte, la marca `tramo.json`
y lo que hace el arranque con ella), y antes la revisión de la ronda 22 del ADR 0051 (la forma única y los lectores
por bytes).

**Preguntas que han encontrado fallos de verdad:**

- **¿Y el campo de al lado?** Si se limitó el resultado, mira el detalle; si el detalle, el código; si los
  argumentos, el adjunto; si el adjunto, la firma (rondas 5, 6, 9, 12, 19).
- **¿Quién elige este valor, y qué gana eligiéndolo? ¿De qué depende el coste de esta operación, y quién controla
  eso?** Cuenta todos los recursos por elemento: bytes, avisos, CPU (previas, rondas 1 y 3).
- **¿Cuánto cuesta el peor uso, no solo si es gratis?** Cuánto libro compra un token por cada puerta (ronda 21).
- **¿Cuánto trabaja el nodo antes de saber quién envía? Si esto se va a rechazar, ¿cuánto ha trabajado ya?** Busca
  un `JSON.parse`, un `JSON.stringify`, una huella o una ordenación por encima de la comprobación de tamaño. Una
  **respuesta** que el nodo pide también es una entrada. Un cupo sin medir el coste de cada unidad es un número.
- **¿Quién garantiza la forma que este lector exige?** ¿Quién escribe esos bytes, y le conviene escribirlos de otra
  manera? ¿Qué ve cada lector si una clave está dos veces, o en otro sitio? (ronda 22).
- **¿Tiene este dato más de una escritura válida?** Codificaciones, mayúsculas, espacios, escapes (13, 19, 22).
- **¿Qué tiene que hacer el código hostil para que mi comprobación se ejecute? ¿Y si no lo hace?** (ronda 7).
- **¿Qué le pregunta este componente a la máquina?** Hora, zona, idioma, azar, pila, memoria (rondas 4, 8, 9).
- **¿Qué pasa en una red llena y viva?** Nodos que firman, votos abiertos, colas llenas, propuestas grandes (3).
- **¿Y con versiones mezcladas?** Un malicioso con la versión que más le convenga, no solo honrados (ronda 22).
- **¿Y tras un reinicio a mitad?** Un nodo muerto entre dos escrituras; un proceso fresco frente a uno «caliente» (4).
- **¿Y en el caso más aburrido, sin atacante?** Un corte de red de dos minutos, un usuario sin saldo (10, 12).
- **¿Qué pasa si otro hace lo mismo entre mi comprobación y mi acción? ¿Y si el fichero miente?** (15, 16).
- **¿Sobre qué bytes exactos se hace esta comprobación, y son esos mismos los que se usan después?** Busca dos
  peticiones a la misma dirección, o una función de comprobar que recibe «de dónde sacarlo» y no «el dato» (23).
- **¿Hay una frase en un ADR o un comentario («siempre», «nunca», «está acotado») sin prueba con ese enunciado?**

**Técnicas que han funcionado:**

- **Fuzz diferencial entre dos caminos:** proponer = votar = sincronizar = recargar; las dos versiones de la forma
  canónica (200.000 valores, ronda 5); un lector por bytes frente a `JSON.parse` (ronda 22); aparato frente a web.
- **Fuzz contable con invariantes exactos** y valores mal tipados, con un segundo núcleo validando; fuzz de plazos.
- **Validador minoritario con una copia modificada del código**, que escribe bloques válidos de otra manera (22).
- **Red mixta** con un nodo del commit anterior; **servidores que se hacen pasar por nodo**, y que responden distinto
  a cada petición (por rango pedido, por turno, por conexión, primera vez o relectura: ronda 23); reenviadores para
  cortar la red; varios procesos sobre el mismo directorio, a la vez y en momentos distintos (rondas 16 y 17).
- **Medir en vez de leer** (hilo ocupado, bytes de libro por token) e **inventarios completos** (rondas 6, 10, 21).
- **Ejecutar el guion del atacante contra el arreglo**, mirando los datos y no la frase que imprime.

**Errores de método que hicieron que una ronda no viera algo:**

- **Probar un lector contra su propio escritor** (ronda 22).
- **Probar que se rechaza una copia mala con una fuente que miente siempre igual** (ronda 23): prueba que la
  comprobación detecta, no que lo comprobado sea lo que se guarda.
- **Medir con letras de tres bytes y afirmar el peor caso** (ronda 21); o megas de texto como «petición grande».
- **Rondas que no levantaron nodos**, o hechas por lectura (17 en la actualización automática; 20 entera).
- **Zonas sin probar por tiempo:** la carga hostil por HTTP y los cortes en disco pasaron cuatro rondas sin
  probarse hasta tener un agente propio (ronda 8). La zona puesta «para completar» fue la única con un grave (21).
- **Fuzz que solo genera valores bien formados** (ronda 2); **procesos siempre frescos** (ronda 4); **peor caso
  lleno pero no vivo** (ronda 3); **pruebas secuenciales** de algo concurrente (ronda 15).
- **Compensar una cota calculada que no gusta con una medición favorable** (ronda 7).

## 6. Cómo se montan las pruebas

Reglas para quien ataca (de `COMO_PROBAR_SEGURIDAD.md` y `CLAUDE.md`):

- **Solo lectura**; si el autor sigue trabajando, sobre una **copia congelada** (`git archive` a otra carpeta).
- **Nodos propios, en un rango de puertos propio y en directorios temporales.** No se tocan los de nadie más.
- **Nunca se matan procesos por patrón** (`pkill`, `killall`): solo los PID que uno lanzó. Al terminar se comprueba
  que no queda nada escuchando en el rango propio.
- Nada de peticiones a Internet. Durante una ronda no se lanzan las baterías completas (levantan redes); sí las de
  reglas, unitarias y peor caso.

Baterías: `npm test` (unitarias, instalador del Ledger, órdenes de operador, reglas, peor caso de cómputo, idiomas,
documentación, reparación, actualización automática, frontera y red real de 4 nodos) y `npm run test:web`
(navegador; necesita Chrome). **Nunca las dos a la vez.** Node.js ≥ 22.7.

| Familia | Dónde están sus regresiones (`test/`) |
| --- | --- |
| A. Forma exacta y tipos | `root.js` (tipos equivocados; adjunto canónico; firma, ronda 19), `unit.js` (forma de la firma), `ledger-tabla.js` (ronda 17) |
| B. Dos caminos | `root.js` (mismo resultado al proponer, votar y aplicar; fuzz proponer = votar = recargar; un libro por las cinco versiones), `frontera.js` (lector frente a `JSON.parse`; forma única) |
| C. Frontera de datos | `unit.js` («Datos anidados sin medida»), `root.js` (campo desconocido, operación «borrada», resultado, detalle y código de error, adjuntos) |
| D. Antes de autenticar | `frontera.js` (cada entrada con su peor caso; el ataque de la ronda 21 en red real), `e2e.js` (copia recortada o con huecos, de un servidor coherente) |
| E. Gratis o barato | `root.js` (cuánto libro compra un token; denuncia sin saldo; peticiones), `e2e.js` (relleno de 30 KB; 200 wallets pidiendo a la vez) |
| F. Cómputo | `gas.js` (listas al máximo, estado vivo), `root.js` (operaciones lentas, memoria) |
| G. Componente ajeno | `root.js` (reloj y zona horaria; motor nuevo por operación), `unit.js` (el root no usa reloj, zona, idioma ni azar) |
| H. Operador, concurrencia, y comprobar lo mismo que se usa | `operador.js` (rondas 15, 16 y 17, con varios procesos), `frontera.js` parte 5 (18 servidores de dos caras, ronda 23) y parte 4 (apagones y arranques dobles durante la reescritura del libro), `unit.js` (el proceso que reescribe el libro, muerto en cada punto), `e2e.js` (apagón a mitad de incorporar un tramo; recuperar una copia recortada) |
| Ledger | `ledger-tabla.js`, `ledger-instalador.js`, `ledger-web.js` (lo lanza `browser.js`); fuera de las baterías, con Docker: `ledger-emulador.mjs`, `ledger-oficial.mjs` |
| Actualización, reparación, Markdown, web | `actualizacion.js`, `repair.js`, `docs.js`, `browser.js` |

Los guiones de los auditores, la red mixta y el fuzz diferencial aparato↔web se pasan a mano: no están todos aquí.

## 7. Lo que queda abierto

Todo está en [`PENDIENTES.md`](PENDIENTES.md), con su arreglo de fondo. Lo más relevante para un atacante:

- **Plazas baratas:** con 49 tokens se ocupan las 50 plazas de nodo y con 100 las de staker de un nodo ajeno. No se
  pierden fondos; bloquea la entrada. Es el primer objetivo de la siguiente versión grande.
- **El cómputo cuenta instrucciones, no tiempo:** un bloque ya decidido no tiene cota exacta de tiempo, y abrir los
  zips de un bloque no pasa por ningún medidor.
- **Apagón simultáneo de todos los validadores:** al reiniciar olvidan su compromiso y pueden quedar dos bloques
  válidos en la misma altura. El nodo afectado se repara solo (ADR 0045); la bifurcación no se previene.
- **Sincronización (ADR 0052, aún sin su ronda):** los nodos de la versión publicada siguen siendo vulnerables al
  servidor de dos caras hasta que se actualicen; un nodo ya dañado lo recupera su operador con un `mv`; incorporar un
  tramo ocupa el hilo (2,3 s con 207 MB); y la comprobación de huecos no mira cuándo se dio la orden de borrado.
- **Frontera de red (ADR 0051):** un sobre auténtico con un cuerpo inventado cuesta interpretar un bloque (unos
  90 ms); un validador puede enviar propuestas para rondas futuras; y, mientras la red no esté actualizada, puede
  dejar fuera a los nodos de la versión nueva con un bloque desmedido (pendiente de decisión del autor).
- **Lo que aún sale barato:** escrituras, borrados y avisos pagan por carácter (hasta unos 8,2 MB de libro por token);
  cabecera y firmas de un bloque no las paga nadie; quien propone recupera la parte no destruida de lo que pagan
  sus propias operaciones.
- **Firmas entre redes y argumentos de más:** el identificador de cadena lo elige quien crea la red (dos redes con
  el mismo aceptan la misma firma), y las reglas ignoran los argumentos que no conocen.

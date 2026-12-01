# Pendientes · gravedad media

Parte de `PENDIENTES.md` (léelo primero: dice qué va en cada fichero). Aquí: problemas de diseño conocidos,
mitigaciones que no son arreglo de fondo y lo que queda de cada pieza central. Hacen daño acotado, o exigen stake,
ser validador, 2/3 del voto o acceso a la máquina. Se conserva el orden por tema.

## Actualización automática del software (ADR 0047) — lo que falta

Hecho: propuesta `publisher`, operación `release`, instalación en `<dir>/software/<huella>/`, lanzador con vuelta
atrás, `webchain release`, la acción de publicación y la web (`test/actualizacion.js`). Ha pasado dos rondas de ataque: la 17 (sin
hallazgos graves, pero en buena parte por lectura) y la 18 (con procesos reales, sin hallazgos graves). Sigue siendo
la pieza más sensible del proyecto. Los riesgos que el autor asume están en el ADR; esto es lo detectado además:

- **Reglas y web de la versión publicada, y aviso de protocolo (añadido después de la ronda 17; la ronda 18 lo atacó con procesos reales sin hallazgos graves).**
  `release` anota `tree` (huella del contenido) y `root: { codeHash, size }`; el zip de reglas y web viaja dentro del
  zip de la versión (`root.zip`); la web ofrece proponerlo a quien tiene stake (`root/offers.js`). Proponer sigue
  exigiendo stake a todos. Lo que queda:
  - **Las huellas las declara la cartera publicadora; las reglas solo comprueban su forma** (no pueden leer el zip).
    Una cartera publicadora maliciosa puede anotar una huella que no es la del `root.zip` que publica (el botón se
    niega: no pasa nada) o un `tree` falso (solo afecta a su propia decisión de publicar o no). No da ningún poder
    nuevo: ya ejecuta código en los nodos.
  - **El navegador se fía de su nodo para el estado.** La comprobación del botón protege de unos bytes que no son
    los anotados (un proxy, una caché, un fallo del nodo). Un nodo que mienta a la vez sobre el estado y sobre los
    bytes puede hacer que se proponga otro zip; lo que se firma es esa huella, que se enseña en el diálogo (y en el
    Ledger), y la propuesta sigue necesitando 2/3. Es el mismo límite que tiene toda la web respecto a su nodo.
  - **El nodo no comprueba `root.zip` contra `release.root`**: sirve el fichero tal como está en el zip de la app
    (ese zip sí está comprobado contra su huella). La comprobación está en quien propone. *Fondo, si se quiere:* una
    ruta del nodo que sirva el zip de reglas solo si su huella es la anotada.
  - **El botón de reglas se bloquea mientras el software entienda un protocolo mayor que el vigente** (el mismo
    orden que impone `webchain propose upgrade`), aunque esas reglas no lo necesiten: la versión no anota qué
    protocolo exigen sus reglas. Sigue quedando la propuesta manual con el zip. *Fondo:* anotarlo en `release`.
  - **Lista de propuestas truncada.** La página de gobierno lee hasta 500 propuestas en orden de clave (ya era así):
    con más, el botón puede ofrecerse aunque ya haya una propuesta abierta igual. El resultado sería una propuesta
    duplicada, sin otro efecto.
  - **Una red con reglas anteriores** acepta `release` pero no anota `root` ni `tree`: no hay botón y cada commit
    se publica (no se puede comparar el contenido) hasta que se proponga a mano, una vez, el root nuevo
    (`webchain release` lo avisa). No probado contra una red real con las reglas antiguas: solo por lectura.
  - **`root.zip` duplica las reglas y la web dentro de cada versión** (ya iban como ficheros sueltos, porque el nodo
    los necesita para crear una red): unos 1,2 MB más por versión en el registro, y otro tanto de coste de
    alojamiento para la cartera publicadora.
  - **No probado en navegador:** el aviso de protocolo visible (la red de `test/browser.js` no tiene software con un
    protocolo mayor; se prueba la función y, con nodos reales, en `test/actualizacion.js`); el botón con un Ledger
    (la forma de la operación es la de cualquier `upgrade`, que la tabla ya cubre); el botón deshabilitado por
    falta de stake o por protocolo pendiente.
- **La vuelta atrás solo cubre «no arranca».** Tres muertes seguidas en el primer minuto. Una versión que arranca y
  se comporta mal, o que muere pasado el minuto, no vuelve atrás: el lanzador termina con su código y, con systemd,
  se relanza la misma una y otra vez. *Fondo:* que el nodo le diga al lanzador «estoy sano» (he cargado el libro,
  sigo a la red) y que la falta de esa señal cuente como fallo.
- **La comprobación mínima no carga el nodo.** `--version` no ejecuta `src/node.js`: una versión con un error ahí
  pasa la comprobación, tumba el nodo unos segundos (tres intentos) y la para la vuelta atrás (probado). *Fondo:*
  una orden de autocomprobación que cargue el núcleo y reejecute el último bloque sin tocar el directorio.
- **«Muere al arrancar» se atribuye a la versión comparándola con la anterior.** Si la anterior arranca, la nueva
  queda marcada; si tampoco arranca, se retira la marca (probado). Queda un caso: un fallo del entorno que dure
  justo lo que tardan los tres intentos de la nueva y desaparezca antes de probar la anterior marca una versión
  buena. Se arregla a mano quitando su huella de `<dir>/software/bad.json`; no hay orden de la CLI para eso.
- **`stop` no ve al lanzador.** Entre dos arranques (un segundo), o mientras reintenta una versión que no arranca,
  no hay nodo que atienda el canal: `stop` dice «no hay ningún nodo» y el lanzador sigue y arranca otro. *Fondo:* que
  el canal de control sea del lanzador, o que el lanzador tome él el directorio.
- **Un lanzador muerto deja al nodo huérfano.** Si al lanzador lo matan (SIGKILL), el nodo sigue: instala la versión
  nueva pero no se reinicia (lo dice en el registro); hay que hacer `webchain restart`.
- **`start --detach` da por arrancado un nodo que solo ha tomado el directorio** (ya era así): si después no puede
  abrir su puerto, ya se dijo «en marcha». *Fondo:* que el nodo avise por el mismo canal cuando ya atiende.
- **`config.json` lo escriben el nodo (sus pares) y la CLI (los ajustes del operador), los dos leyendo y
  reescribiendo.** El nodo ya no reescribe su copia de memoria (pisaba `autoupdate off`), pero entre leer y escribir
  queda una ventana mínima en la que un cambio de la CLI puede perderse. `webchain autoupdate status` enseña lo que
  hay. *Fondo:* pares y ajustes en ficheros distintos, cada uno con un solo escritor.
- **Dependencias reutilizadas por comparación del fichero que las fija.** Si el `package-lock.json` es idéntico se
  copia el `node_modules` de la versión en marcha, dando por hecho que corresponde a ese fichero. En una copia de
  git instalada con `pnpm` (el repositorio tiene también `pnpm-lock.yaml`) nadie lo garantiza. *Fondo:* un solo
  gestor y un solo fichero de dependencias en el repositorio.
- **El camino de `npm ci` de verdad no está en la batería** (necesita Internet): ahí hay un `npm` falso. Se probó a
  mano una vez (`npm ci --omit=dev --ignore-scripts` con el `package.json` sellado: instala, arranca y produce
  bloques).
- **La acción de GitHub (`.github/workflows/publish.yml`) no se ha ejecutado nunca**: está revisada, no probada.
- **La web nueva (proponer `publisher`, bloque «Software de los nodos») no tiene prueba en navegador** en
  `test/browser.js`. La forma de la operación sí está en `test/ledger-tabla.js`; no se ha firmado con un aparato.
- **La versión de una copia de git depende de su historial.** Un clon superficial (`--depth`) cuenta menos commits y
  parece más antiguo; una rama con más commits que la principal parece más nueva y no se actualiza sola.
- **El plazo corre con la hora de los bloques**: en una red en reposo (sin operaciones no hay bloques) no avanza.
- **Las órdenes de la CLI son las del programa instalado a mano**, aunque el nodo ejecute una versión más nueva
  instalada sola: una orden nueva de esa versión no está en la CLI hasta actualizar a mano.
- **Las redes ya creadas** no tienen `publisher` ni `release` hasta aprobar un `propose upgrade root` con estas reglas.
- `bad.json` solo crece (una huella por versión fallida).

## 1. Problemas de diseño conocidos

Se decidió cerrar la primera versión sin tocarlos. Ninguno permite crear, robar ni congelar fondos.

| Qué pasa | Cuándo importa | Arreglo de fondo |
| --- | --- | --- |
| **Plazas de nodo por orden de llegada.** La red admite 50 nodos (`maxValidators`) y cuenta cualquier dirección con stake, valide o no: con 49 tokens se ocupan todas y no entra un validador nuevo hasta que el gobierno sube el máximo. | Si alguien quiere impedir que entren validadores. | Sin plazas: cualquiera se registra y validan los N nodos con más stake. Toca el consenso: va solo, con ADR y ronda de ataque. |
| **Máximo de 100 personas por nodo** (`MAX_STAKERS`). Con 100 tokens se llenan las plazas de un nodo ajeno. | Si un nodo se hace popular, o si alguien quiere que no reciba stake. | Multa aplicada al fondo del nodo de una vez (participaciones), sin recorrer a quienes aportaron: el máximo deja de hacer falta. Hay que resolver cómo se ajusta el peso de voto tras una multa (ADR 0043, alternativas). |
| **Índices de historial en memoria.** El nodo guarda una ficha por operación (unos 16 KB): 67.000 operaciones ≈ 1 GB. | Con mucho tráfico acumulado. | Servir historial desde disco, como ya se hizo con el libro y los zips. |
| **Arrancar vuelve a ejecutar todo el libro** (del orden de minutos por cada 10.000 bloques). Sincronizar desde cero, igual. | Con una cadena larga. | Instantáneas de estado firmadas. |
| **El contador de cómputo cuenta instrucciones, no tiempo.** Un bloque ya decidido no tiene cota exacta de tiempo; lo acota lo que aceptaron quienes lo votaron (4 s por bloque en sus máquinas). Quien paga comisiones puede llenar cada bloque con operaciones «al borde». | Máquinas muy lentas sincronizando; un validador malicioso (pierde su turno). | Un motor de apps que mida su propio trabajo (instrucciones ponderadas por tamaño de operandos). Es compilar un motor propio. |

| **Apagón simultáneo de todos los validadores** justo al confirmar un bloque: al reiniciar olvidan con qué bloque estaban comprometidos y la mayoría puede decidir otro. El nodo que guardó el primero **ya se repara solo** (ADR 0045), pero la bifurcación sigue pudiendo ocurrir. | Varios validadores en la misma máquina o el mismo centro de datos. | Prevenirla: registro en disco de todos los mensajes de consenso de la altura en curso (compromisos **y** los votos que los justifican). |
| **Un root nuevo que no compila** deja todas las operaciones del root fallando, incluidas proponer y votar su arreglo. Requiere que la mayoría lo apruebe por error. | Una actualización de reglas mal probada. | Que el núcleo cargue y pruebe la lógica nueva antes de aplicarla, y vuelva a la anterior si falla. |
| **Una operación no fija la versión de la app** a la que va: la dueña puede cambiar el código en el mismo bloque. | Apps que cobran. | Que la operación pueda llevar la huella del código que espera. |

Estos límites se pueden levantar más adelante sin rehacer la red: las reglas del núcleo cambian por **versión de
protocolo** y las de la red por actualización del root, con migración de datos por bloques. Ya se hizo una vez
(versión 3, ADR 0043).

- **El identificador de cadena lo elige quien crea la red** (`chain` en `genesis.json`; por defecto `webchain-` más
  3 bytes al azar) y es lo único de la red que entra en lo que se firma. Dos redes con el mismo identificador aceptan
  la misma firma si el nonce coincide: quien convenza a alguien de usar su red «de pruebas» con la misma clave obtiene
  firmas válidas en la real. *Arreglo de fondo:* derivarlo de la huella del génesis y comprobarlo al cargar. Cambio de
  núcleo, para redes nuevas: va solo, con su ADR y su ronda. (Ronda 15.)
- **Las reglas de la red ignoran los argumentos que no conocen.** Una operación con un argumento de más hace lo
  mismo que sin él. La app del Ledger ya no firma eso, pero una wallet de software sí. *Arreglo de fondo:* que las
  reglas rechacen argumentos desconocidos, por versión de protocolo. (Ronda 15.)
- **Quien usa un nodo de entrada deshonesto recibe la web que ese nodo quiera** (también la app del Ledger y el
  identificador con que compararla). El identificador está además en el repositorio. Sin cliente ligero que verifique
  lo servido contra el estado votado, no hay arreglo dentro de la web.

## 2. Mitigaciones que siguen en el código y no son arreglo de fondo

| Dónde | Qué es | Qué habría que decidir |
| --- | --- | --- |
| `HARDEN` en `src/vm.js` | Cobra las búsquedas en texto de las apps según su tamaño (versión 3). Tapa un caso; no cubre operadores ni otras funciones. | La defensa real es poder parar el hilo del motor. O se quita (cambia lo que cuestan las apps: decisión de diseño), o se sustituye por el motor del punto anterior. |
| `ROOT_GAS_V3` en `src/params.js` | Límites de cómputo distintos por tipo de operación del root, puestos a mano y medidos con `test/gas.js`. | Desde el rediseño del stake solo `report` y `propose` los necesitan de verdad. Revisar si el resto vuelve a un único límite. |
| `K.HANDOUT_GAS` en `src/params.js` | Tope de cómputo de la petición de tokens, que no paga comisión (versión 4). Es un número, medido con `test/gas.js` (12 % de uso). | Es fijo a propósito (no depende de un ajuste votable). Si las reglas encarecen la petición, deja de prosperar hasta subirlo por versión de protocolo. |
| `K.APP_MEM_BYTES`, `SLOW_*` en `src/params.js` | Topes de memoria y de tiempo real para las apps. Son números. | Son defensa de cada nodo (tiempo) y regla medible (memoria): se quedan mientras no haya motor propio, pero se revisan con datos de uso real. |
| Cupos por origen en `src/node.js` (`hits`, tope de operaciones inválidas, cupo de bytes entre nodos) | Limitan por dirección de origen. | Detrás de un proxy con `proxy: true`, alguien con acceso local al servidor puede hacer que se dejen de atender las operaciones de otro cliente. Arreglo: que el nodo escuche solo en local cuando hay proxy y tome la dirección real de forma verificable. |

## El paso de protocolo por hora (ADR 0053, protocolo 6) — lo que falta

- **Pendiente de su ronda de ataque.** Toca reglas de gobierno (`governance.js`, `system.js`) y sube `K.PROTOCOL`.
- **Riesgo asumido (fase de red pequeña): los plazos pueden valer 0.** Entonces no hay tiempo para anular una versión
  aprobada por error, un nodo sin actualizar se detiene en el acto y, si la versión aprobada no la conoce ningún
  programa, se detiene la red entera hasta publicar uno que la declare. *Fondo, si deja de ser aceptable:* un mínimo
  mayor que 0 por versión de protocolo, o que cada validador anuncie en sus firmas qué versión entiende y las reglas
  no aprueben una que no entienda más de 2/3 del stake (mecanismo nuevo: ADR y ronda propios).
- **El 80 % de la versión urgente ya no es la única vía rápida:** más de 2/3 pueden votar el plazo normal a 0. No es
  una barrera perdida (2/3 ya podían cambiar las reglas enteras), pero «urgente = 80 %» no debe leerse como garantía.
- **El paso de la 5 a la 6 se hace con la regla anterior** (bloque votado, 20 de margen, un día): en una red en
  reposo hay que enviar operaciones hasta alcanzar el bloque. Es la última vez; no tiene arreglo sin reglas nuevas, y
  las reglas nuevas no cambian nada hasta que rige la 6 (a propósito: por debajo de la 6 todo da lo mismo).
- **`status.params` enseña 24 y 1** para los dos plazos en una red donde los ajustes aún no existen (valor de fábrica
  del núcleo para lo que no está en el estado). Coincide con lo que rige; la pestaña de ajustes no los lista.
- **Con la versión cumplida y la red en reposo**, `protocol_next` sigue en el estado hasta el próximo bloque: una
  anulación enviada entonces falla pagando su comisión. La web deja de ofrecerla; la línea de órdenes no avisa.
- **Sin probar:** el paso real de una red viva de la 5 a la 6 (necesita un día; probado en el núcleo con las reglas
  de la 5 guardadas en `test/fixtures/reglas-protocolo-5/`); un cambio de versión con un proponente que fecha sus
  bloques al límite de los márgenes en red real (probado en el núcleo); `--urgent` por la línea de órdenes en red real.
- **Desglose de la comisión en la web:** se calcula con los ajustes de hoy y solo se enseña si suma el total del
  recibo (ADR 0050, revisión). Si los ajustes cambiaron, se dice que no se puede desglosar. *Fondo:* que el recibo
  lleve sus partes (versión de protocolo). El diálogo de proponer reglas (`upgrade`) y el de crear un almacén aún no
  llevan desglose previo: enseñan solo el coste aproximado.
- **Vocabulario dispar que señalaron los traductores:** en japonés y chino «reglas del núcleo» tiene dos
  traducciones según la zona de la web; en alemán los nombres sueltos del aviso tras pagar van con mayúscula (son
  sustantivos). Nadie con esas lenguas como materna ha revisado los textos nuevos.

## Lo que una operación mete y saca del libro se paga (ADR 0050, protocolo 5) — lo que falta

Hecho, todo desde la versión 5: cada operación paga `ceil(bytes / 1024) × storagePerKb` por lo que ocupa (la fórmula
del zip), aparte del cómputo, apartado antes de ejecutar y cobrado prospere o no; para entrar en un bloque hay que
poder pagar comisión máxima + tamaño + zip; el límite de 32 KB se mide en esos mismos bytes; lo que sale del sandbox
al recibo (resultado, error y detalle) consume cómputo por sus bytes, y borrar un dato paga su clave; la denuncia
gratuita se exige en su forma exacta y solo si hay penalización; el nodo publica `fees` y la web calcula con ello
(también «enviar todo»). Medido con los valores de fábrica: una transferencia pasa de 0,000728 a 0,001748; con 30 KB
de relleno, a 0,031748; un método inexistente con 30 KB, de 0,0001 a 0,031131. Un token compraba unos 310 MB de libro
metiendo relleno, 143 devolviendo texto desde una app y 292 borrando claves; ahora 1,02 por la entrada, lo mismo que
una operación mínima por el resultado o el error, y hasta 4,6 por escrituras y borrados con letras de tres bytes (8,2 con caracteres de control: ver el final de este documento).

- **Ronda de ataque propia: hecha (ronda 21).** El cobro por tamaño aguantó; corrigió la medida del texto de un
  error y la cifra de la vía más barata (8,2 MB por token, no 4,6). Lo que queda es lo de abajo.
- **Vía más barata que queda: escrituras, borrados y avisos pagan por carácter, no por byte, y cada clave queda
  anotada dos veces en el acta.** Con claves largas de letras de tres bytes, una app propia deja en el libro hasta
  **4,6 MB por token** con letras de tres bytes y **8,2 con caracteres de control** (2,6 con avisos), frente a 1 MB por la entrada. Acotado por el límite de cómputo de una
  operación (`gasLimit`, votable hasta 50.000: el cociente no cambia, porque se paga todo el cómputo). No se ha
  cambiado a propósito: pasar a bytes triplicaría el cómputo de operaciones del root que hoy escriben texto no
  latino (declaración de nodo, motivo de una propuesta). *Arreglo de fondo:* cobrar por los bytes que de verdad
  quedan en el acta (clave dos veces, valor una), revisando a la vez con `test/gas.js` los límites de las
  operaciones del root que escriben texto. Versión de protocolo, ADR y ronda propia.
- **Lo que ocupa un bloque por sí mismo no lo paga nadie**: cabecera y firmas (unos 200 bytes por validador y
  bloque). Un bloque con una operación mínima ocupa 1,9 KB con un validador y más de 10 KB con cincuenta. Lo acota
  el ritmo de bloques, y cada bloque exige al menos una operación pagada.
- **Medida complementaria, sin hacer: que las reglas del root rechacen los argumentos que no declaran.** Hoy una
  operación con un argumento de más hace lo mismo que sin él (ya anotado en el apartado 1, ronda 15); desde la
  versión 5 ese argumento se paga, pero sigue entrando. Rechazarlo quitaría del libro el relleno en operaciones de la
  red y cerraría de paso el caso del Ledger. *Cómo:* que cada operación del root compruebe, en un único punto de
  entrada de las reglas, que sus argumentos son exactamente los que declara (los opcionales, declarados como tales).
  Cambia qué operaciones prosperan: reglas nuevas condicionadas a `ctx.protocol`, ADR y ronda propia. No sustituye
  al cobro por tamaño: no cubre el método inexistente, ni las apps, ni un argumento declarado y largo.
- **Una app que devolviese mucho desde una operación deja de poder**: con el `gasLimit` de fábrica, unos 4,7 KB de
  resultado o de detalle de error. Los ejemplos y las apps de las pruebas no cambian. No se sabe de apps de terceros.
- **La denuncia gratuita con penalización que se redondea a 0** (un `minStake` votado de unas pocas unidades) sería
  gratis sin coste para el denunciado. Exige que la mayoría vote un mínimo sin sentido.
- **La cola del nodo recuerda los bytes de cada operación que guarda** (`sizeCostOf` en `src/node.js`), para no
  medirlas todas tras cada bloque. Supone que la cola no modifica una operación ya admitida; si un cambio futuro lo
  hiciera, cobraría de menos en su estimación (nunca en un bloque, que mide siempre).
- **La cola del nodo estima** lo que necesita una wallet con varias operaciones en espera con una comisión corriente
  por cada una (ya era así) más su tamaño exacto; y en el bloque exacto del cambio de versión la cola y el bloque
  pueden juzgar distinto si se cobra tamaño o qué medida tiene el límite. Lo que decide es el bloque.
- **Entre que rige la versión 5 y se aprueba la web nueva** (el protocolo va antes que las reglas y la web), la web
  anterior calcula lo que hay que tener libre sin el tamaño. Quien apure su saldo verá el `cannot_pay_fee` del nodo.
- **No probado:** el paso de la versión 4 a la 5 con nodos reales (probado en el núcleo: cambio a mitad de libro y
  fuzz a caballo del cambio); el texto nuevo de la pestaña Costes y la ventana de firma de una app con una operación
  grande, en navegador; la CLI contra una wallet con el saldo justo; una app real de terceros con resultados grandes.
- **Que un libro anterior da lo mismo** se comprobó a mano, dos veces (antes y después de cobrar la salida), con el
  núcleo del commit anterior validando 665 bloques construidos por el nuevo (versiones 1 a 4, 1.398 operaciones con
  relleno, zips, denuncias, peticiones y una app que devuelve, falla, borra, escribe y avisa en grande: mismos
  recibos y huellas). Lo permanente es la prueba que pasa un libro por las cinco versiones y fija las comisiones de
  cada una. Sigue sin haber un libro de referencia guardado (ver «Pedir tokens», arriba).
- **Documentación de usuario (`root/docs/`) sin actualizar**: la fórmula de la comisión, el saldo libre necesario,
  el coste de devolver y de borrar, el límite en bytes, `cannot_pay_fee` y `status.fees`. La lista exacta de frases,
  con el texto nuevo propuesto, está en `docs/documentacion/pasada8/CAMBIOS-DOCS.md`.
- Los textos nuevos (`costs.how.size`, `param.storagePerKb.help`) en aranés y euskera conviene que los repase un
  hablante, como los anteriores.

## Lo que dejó la ronda 21 sobre el cobro por tamaño (no grave; anotado)

- **La vía más barata que queda es de unos 8,2 MB de libro por token, no 4,6.** Escrituras, borrados y avisos pagan
  por carácter; una clave hecha de caracteres de control paga 1 por carácter y ocupa 6 bytes escrita, y queda anotada
  dos veces. La cifra de 4,6 que daban este documento y el ADR 0050 se midió con letras de tres bytes: afirmaba más
  de lo que su prueba medía. Lo acota el límite de cómputo. Arreglo de fondo, el mismo ya descrito: cobrar por los
  bytes que quedan en el acta, revisando antes los límites de cómputo del root (para no dejar ninguna operación sin
  presupuesto). Va por versión de protocolo.
- **Quien propone un bloque recupera la parte no destruida de lo que pagan sus propias operaciones** por tamaño
  (como ya pasaba con el zip): con `burnPct` 50 le sale a la mitad, y con `burnPct` 0, gratis. Exige ser validador.
  Si molesta: que la parte del tamaño se destruya entera.
- **Una app puede guardar en su almacén valores que no son JSON** llamando a la primitiva interna directamente; leerlos
  falla. Solo afecta a su propio almacén.
- **La limpieza de la cola estima con la comisión de app** operaciones del root que el bloque exige con más; no
  atasca (al proponer se rechazan y se descartan).

## La frontera de red (ADR 0051) — lo que queda

El arreglo del hallazgo grave de la ronda 21 (un cliente sin nada frenaba la red con cuerpos de megas que el nodo
interpretaba antes de rechazarlos). **Ha pasado sus rondas de ataque**: la 22 encontró un fallo grave en el propio
arreglo (el lector por bytes exigía un orden de claves; corregido en la revisión del ADR) y la 23 lo confirmó cerrado
(y halló, en otra pieza, lo que arregla el ADR 0052: ver el apartado siguiente).
Las cifras son de `test/frontera.js` (tiempo seguido que queda ocupado el hilo del nodo, en la máquina de desarrollo).

- **Un sobre auténtico con un cuerpo inventado cuesta interpretar un bloque (unos 90 ms).** De una propuesta se
  comprueba primero su sobre firmado, y de un bloque servido por otro nodo, sus firmas de 2/3; pero lo firmado es la
  huella del bloque, y para saber si el cuerpo tiene esa huella hay que interpretarlo. Quien copie el sobre de una
  propuesta real (son públicos) y le ponga otro cuerpo consigue una interpretación acotada (un bloque del tamaño
  máximo: 100 operaciones de 32 KB) por intento, y solo mientras este nodo no tenga aún esa propuesta; lo mismo con
  las firmas de un bloque real que este nodo aún no tiene. Medido con las propuestas, en red real de 3 validadores:
  un par falso que copia el sobre de cada propuesta según la recibe y lo reenvía a los tres con 3,2 MB inventados
  (360 intentos en 40 s) no cambia nada: 40 bloques en 40 s, porque la propuesta buena llega siempre antes. La
  variante de sincronización (firmas reales sobre un bloque inventado) no se ha podido provocar en red real: exige
  un nodo que vaya por detrás justo entonces; su coste por intento está medido en `test/frontera.js` (unos 85 ms) y
  al servidor que lo hace no se le vuelve a pedir en un minuto. No frena la red, pero no es «nada». *Arreglo de fondo:* que quien propone firme también una
  huella de los BYTES del bloque, y que cada línea del libro lleve la suya: así el cuerpo se comprueba con una huella
  nativa antes de interpretarlo. Cambia el formato de los mensajes de consenso (no el resultado de los bloques): hay
  que convivir un tiempo con el formato anterior.
- **Un validador puede hacer trabajar a los demás con propuestas inventadas para rondas futuras.** El consenso admite
  propuestas hasta 100 rondas por delante; quien tenga el turno en alguna puede enviar para ella un bloque inventado
  del tamaño máximo (90 ms de cada nodo por propuesta) o uno bien formado con zips, que se queda en memoria hasta que
  cambie la altura (desde la ronda 31 es cierto también para sus zips: antes se quedaban para siempre). Es anterior a este cambio y exige ser validador (queda firmado). *Arreglo de fondo:* no admitir
  propuestas de rondas a las que este nodo aún no ha llegado más que de una en una, o pedirlas al llegar.
- **El acta de un bloque con contenido borrado se interpreta sin medida propia.** Al sincronizar, el acta (`fx`) de
  otro nodo solo se interpreta si hace falta (a un bloque le falta contenido borrado, o lo lee), y solo después de
  autenticar el bloque; pero entonces se interpreta entera, pese lo que pese (la respuesta tiene un tope de 64 MB).
  Solo afecta a redes con contenido borrado y a un nodo que va por detrás. *Arreglo de fondo:* la misma huella de
  bytes de arriba, o acotar el acta por lo que un bloque puede escribir (hoy no hay un tope sencillo: depende del
  cómputo).
- **El zip tiene que viajar escrito tal cual, sin escapes.** Un cliente que escriba el base64 del zip con escapes
  (`\/` en lugar de `/`, que es lo que hace por defecto `json_encode` de PHP) recibe `body_too_big` si el zip pasa de
  32 KB: decodificar megas de escapes es justo el trabajo que no se hace antes de autenticar. La web, la CLI y la
  librería de las apps usan `JSON.stringify`, que no escapa. Falta decirlo en la documentación de la API.
- **Una operación escrita con escapes por un cliente que no envía UTF-8** cabe en la frontera mientras no pase de
  96 KB en bytes. Desde la versión 5 siempre cabe; en una red aún en la versión 4, una operación con más de 16.000
  letras no latinas escrita así (`\uXXXX`) se rechaza en la entrada aunque la regla la admitiría.
- **Lo caro que queda en la entrada exige firma y saldo.** Una operación bien firmada, de una wallet que puede pagar
  su zip, cuyo zip no es el que firma: el nodo calcula la huella de hasta 16 MB para saberlo (12–19 ms con 10 MB) y no
  cobra nada, porque la operación no entra. Y admitir y ejecutar una app legítima de 10 MB ocupa el hilo unos 250 ms
  seguidos (huella, abrir el zip, guardarlo); esa sí paga (10 tokens con los valores de fábrica). *Arreglo de fondo:*
  huella y apertura de zips en un hilo aparte (es la misma observación de «abrir los zips de un bloque no pasa por
  ningún medidor de tiempo», más arriba).
- **«No volver a pedir bloques durante un minuto» a quien sirvió algo que no era un libro es una mitigación**, no el
  arreglo (el arreglo es que medir su respuesta cuesta poco: unos 20 ms como mucho). Evita repetir ese poco en cada
  latido. Está etiquetada así en `src/node.js` (`distrust`). No se aplica a cortes de red ni a un nodo en otra rama.
- **Los cupos siguen siendo por origen.** Quien comparte dirección con un validador (otro proceso de su máquina, o
  todos en una red de pruebas en `localhost`) sigue pudiendo gastarle el cupo de peticiones y el de operaciones
  inválidas; el de bytes ya solo afecta a los cuerpos grandes (los que traen zips), no a los votos. En una red real
  cada nodo tiene su dirección. Ya estaba anotado en la tabla de mitigaciones.
- **La memoria de las subidas grandes.** Un cuerpo de hasta 24 MB se lee entero antes de medirlo (medirlo son
  milisegundos, pero ocupa memoria mientras llega). Muchas conexiones a la vez desde muchas direcciones siguen siendo
  el límite ya anotado («se pueden abrir muchas conexiones…»). *Mejora posible:* rechazar en cuanto lo ya recibido,
  sin zip, no cabe.
- **Mientras la red no esté actualizada, un validador puede dejar fuera a los nodos de esta versión con un bloque
  desmedido** (revisión de la ronda 22). Los nodos de esta versión no interpretan una propuesta cuyo bloque tenga más
  estructura de la que cabe en un bloque, así que entre ellos un bloque así no se confirma. Un nodo anterior no mide:
  si los anteriores suman más de 2/3 del stake y un validador propone un bloque con megas de estructura donde la
  huella sí lo cubre (campos de más dentro de `lastCommit`), lo confirman, y un nodo de esta versión no puede leerlo
  ni al sincronizar. Exige ser validador y una red aún mayoritariamente sin actualizar. *Arreglo de fondo:* que la
  medida de un bloque (y «ningún campo de más») sea regla de validez, por versión de protocolo. **Pendiente de
  decisión del autor.**
- **Los campos de más de un bloque se quitan al escribir, no se rechazan al validar.** Rechazarlos cambiaría qué
  bloques son válidos. Mientras tanto, un campo de más dentro de `lastCommit` (que la huella cubre) sí se conserva.
- **El sobre de una propuesta sigue exigiéndose en su forma exacta** (con `hash` como última clave de su bloque). La
  escribe quien propone; si se desvía, pierde su turno. En una red con 2/3 de nodos anteriores, ellos sí aceptarían
  esa propuesta y los de esta versión recibirían el bloque sincronizando.
- **Recargar un libro escrito por la versión anterior bajo ataque** reescribe el fichero entero una vez (las líneas
  que no estén en la forma única). Probado (tras la ronda 23) con un libro de 207 MB con todos sus bloques por
  reescribir: el arranque pasa de 2,1 a 3,1 s; con `kill -9` en diez puntos queda siempre el libro anterior o el nuevo,
  enteros; con dos arranques a la vez queda un solo nodo. No probado con un libro de gigas ni con el disco lleno. Tras
  un apagón a mitad queda en el directorio el temporal (`blocks.jsonl.tmp`, hasta el tamaño del libro) hasta la
  reescritura siguiente, que lo sustituye.
- **No probado:** nada de esto con el atacante en otra máquina (aquí el ancho de banda no cuesta y el origen se
  comparte); más de tres validadores bajo ataque; cuerpos grandes por HTTPS; una red mixta durante una actualización
  automática real (probada a mano con nodos de las dos versiones, no con el lanzador sustituyendo el programa); un
  libro antiguo con operaciones o firmas escritas por un validador malicioso antes de las versiones 3 y 4 (adjuntos
  no canónicos, firmas con relleno): se leen como cadenas largas y no se rechazan, pero no hay un libro así con el
  que probarlo. La copia recortada con un hueco disimulado en un bloque que no se puede volver a ejecutar
  (ronda 22, C3) **no estaba cubierta**, aunque aquí se decía que sí: `test/e2e.js` usaba un servidor que miente
  siempre igual, y uno de dos caras pasaba (ronda 23). Arreglado en el ADR 0052 y probado en `test/frontera.js`,
  parte 5.

## Sincronización: lo que se comprueba es lo que se guarda (ADR 0052) — lo que queda

El arreglo del hallazgo grave de la ronda 23 (un servidor sin stake de dos caras dejaba a un nodo con una copia
recortada sin orden de borrado). **Pendiente de su propia ronda de ataque**: toca la sincronización y el arranque.

- **Los nodos de la versión publicada (0.1.120) y de `0da9895` siguen siendo vulnerables hasta que se actualicen.** El
  fallo está en quien sincroniza, no en quien sirve: con el guion del auditor siguen quedando «al día» sin el
  contenido y sin poder arrancar después.
- **Un nodo que ya quedó con una copia recortada no se arregla solo.** No arranca, no borra nada, y su mensaje dice
  el `mv` exacto con que apartar el libro para que vuelva a sincronizar. No es automático a propósito: un nodo con
  stake y el libro vacío propone desde el bloque 1, y si fuera el único con el libro (o estuvieran todos caídos)
  empezaría otra historia. *Mejora posible:* una orden de la CLI que lo haga comprobando antes que algún par tiene
  el libro; es un mecanismo nuevo.
- **Incorporar un tramo ocupa el hilo del nodo sin pausas** (es lo que lo hace indivisible): 2,3 s para 207 MB con 15
  zips de 9,5 MB. Con un libro de gigas serán decenas de segundos en los que el nodo que se une no responde. No
  afecta a la red (ese nodo aún no valida). *Arreglo de fondo:* poder deshacer medio tramo en caliente, o un núcleo
  con estado por versiones; es grande.
- **El núcleo aparte sobre el que se comprueba un tramo guarda en memoria los zips de las apps publicadas en él**
  (abiertos, sin pasarlos a disco), hasta que el tramo se acepta o se descarta. Es anterior a este cambio (`vetFrom`
  hacía lo mismo) y solo lo pueden provocar bloques reales, con sus firmas. Visto por lectura; medido solo de refilón
  (un tramo con 15 apps de 9,5 MB se comprueba sin problema). Con gigas de apps en el tramo, el nodo que se une
  necesitaría esa memoria. *Arreglo de fondo:* que la copia del núcleo conserve de cada zip solo su lógica.
- **Un tramo interrumpido (corte de red, apagón) se vuelve a descargar entero**, y durante un tramo el disco ocupa el
  doble (el fichero aparte y, al incorporarlo, el libro). Con el disco lleno a mitad no se ha probado.
- **La lista de nodos muestra lo que cada par dice de sí mismo** (`knownNodes`): la dirección de nodo que declara en
  su `/_/api/status` no se comprueba, y con ella se enseña si «valida». Es informativo (no decide nada del consenso
  ni del libro), pero un par puede decir que es un validador. *Arreglo:* que el saludo vaya firmado por la clave del
  nodo.
- **`webchain join` se fía del génesis que le da el nodo indicado** (riesgo asumido: nodo de entrada honrado).
- **No revisado con esta vara** («¿lo comprobado es lo usado?»): la emisión de certificados (ACME) y la instalación
  de la app del Ledger desde la web.
- **No probado:** el servidor de dos caras en otra máquina o con latencia real (aquí responde al instante); un tramo
  de gigas; el disco lleno durante un tramo o durante la reescritura; una actualización automática real (con el
  lanzador sustituyendo el programa) de la versión publicada a esta en mitad de una sincronización; más de un
  servidor falso a la vez combinados con pares honrados (un nodo con varios pares pide a cada uno por separado, y
  cada tramo sale de un solo par).

## Poda de versiones superadas (ADR 0055) — lo que falta

- **El libro crece sobre todo por las versiones del programa del nodo**, y la poda solo limpia lo que ya entró. Dos
  cosas reducirían lo que entra y no están hechas: publicar versión solo a petición (hoy, una por cada subida a
  `main`) y no llevar la web dos veces en cada paquete (`root/` y `root.zip`), que lo dejaría en la mitad.
- **Sincronizarse de un nodo podado es un tramo «todo o nada»** (ronda 25, medio, demostrado): desde el primer zip
  retirado hasta la punta, sin guardar nada hasta el final, sin reintento dentro del tramo y con el nodo sin atender
  mientras lo incorpora (unos 11 ms por bloque). Un par que corta al final mantiene al nodo nuevo en la altura 0.
  Arreglo de fondo: cerrar el tramo en cuanto todos sus huecos estén justificados (la regla actual lo permite: se
  justifican con un hecho pasado) y reintentar dentro de él. Es tocar `takeStretch`: va solo, con su ronda.
  Alcance: solo afecta al nodo que se está uniendo, no a la red; no altera nada; y con un par honrado en su lista
  (el nodo por el que entró) acaba sincronizando, porque pregunta a sus pares por turnos. Por eso no es urgente.
- **El programa nuevo no acepta un libro que el publicado (0.1.142 o anterior) haya limpiado «de más»** (ronda 37,
  demostrado). El publicado, al cumplir una orden de borrado, limpia también lo escrito detrás de la orden en su
  mismo bloque (fallo suyo, ya corregido aquí: revisión del ADR 0036). Si ese dato se pisa o se borra después, el
  publicado reinicia sin problema; el nuevo exige «orden anterior al hueco» y rechaza ese libro: no arranca sobre
  él, el lanzador marca la versión como fallida y vuelve a la anterior, y un nodo nuevo no sincroniza de pares
  anteriores. La red seguiría viva con el programa anterior, sin divergencia, pero no podría llegar a la versión 7.
  Hace falta una orden de borrado aprobada **mientras haya nodos con el programa anterior** (7 de 24 libros al azar
  con órdenes). **Regla operativa hasta entonces: no aprobar ninguna orden de borrado hasta que todos los
  validadores ejecuten el programa nuevo.** *Arreglo de fondo, si se quiere no depender de eso:* que la regla
  estricta rija desde un hecho del libro (la versión 7) y que por debajo se admita lo que el programa anterior pudo
  dejar; es tocar qué copias se aceptan: va solo, con su ronda.
- **Todos los nodos podan a la vez** tras una actualización automática (el temporizador diario cuenta desde el
  arranque). Con libros de GB serían segundos de pausa simultánea. Arreglo: desfasarlo por nodo.
- **Un `blob: ""` de más en una operación sin zip** de un bloque aplicado por su acta se guarda (ronda 29). La huella
  lo trata como ausente y no añade más que nueve bytes; no se rechaza porque una publicación fallida de un zip vacío
  lo lleva legítimamente.
- **De una operación borrada por orden hecha ANTES de la versión 7, su servicio, su método y su pago no los cubre
  nada firmado** (ADR 0056): quien sirve una copia puede cambiarlos por otros con forma válida, e intercambiar entre
  sí dos operaciones borradas de un mismo bloque. Remitente y número sí cuadran con el acta firmada. Desde la 7 los
  cinco campos van en el recibo firmado. No se arregla sin reescribir bloques ya firmados.
- **Un nodo atrasado que cruza un cambio de protocolo con pares ya podados no se actualiza solo** (ronda 31,
  demostrado con un programa simulado). El zip de la versión del programa que hacía de puente puede no estar ya en
  ningún par, y el tramo con huecos es todo o nada, así que tampoco llega al bloque que la anuncia. Se detiene con el
  aviso de actualizar y lo actualiza su operador; no reintenta más que cada diez minutos. *Arreglo de fondo:*
  conservar siempre el zip del programa vigente en cada cambio de protocolo, y que un tramo interrumpido por un
  protocolo desconocido sirva, con su estado ya comprobado, para saber qué instalar. Mecanismo nuevo: va solo.
- **Quien vuelve a escribir un contenido después de su orden de borrado lo deja de nuevo en la red** (ADR 0036,
  revisión de 2026-11-30): una orden alcanza a lo anterior a ella. Hace falta otra orden. Bloquear una clave o un
  almacén para siempre sería un mecanismo nuevo.
- **El hueco de un zip por borrado de su app se justifica sin mirar cuándo fue la orden** (ronda 31, leído, no
  ejecutado). No se ve explotable: una publicación sobre una app borrada falla, y el identificador de una app sale
  de la huella de su operación, así que no se puede ordenar el borrado de una que aún no existe.
- **Una comprobación previa de espacio libre** (parar limpio antes de llegar al límite, y avisar de que no cabe una
  limpieza de borrado) no está hecha: sería una ayuda, no la garantía, que viene de guardar antes de actuar.
- **Disco lleno** (rondas 31, 33, 34 y 35; ADR 0057): si no se puede guardar un bloque, el nodo se detiene y lo dice;
  si no se puede limpiar un borrado ordenado, sigue, avisa y lo reintenta (`test/disco.js`). Queda como límite: con
  el disco lleno, el contenido de una orden de borrado sigue en el fichero de ese nodo, y lo entrega a quien le pida
  esos bloques, hasta que haya sitio; el aviso solo sale en su registro. Y un nodo recarga a la carpeta de zips todo
  lo que su libro trae al arrancar: con un libro sin podar y el disco justo, puede no arrancar por eso.
- **Un nodo con el reloj atrasado respecto a sus pares reanuncia operaciones que ellos ya rechazan** al cruzar un
  cambio de versión (ronda 34, leído): cuentan como faltas suyas hasta que su reloj llega o sale el primer bloque.
- **Un dato vuelto a escribir después de su orden de borrado queda en el estado pero la API no lo sirve** (ronda 33):
  la orden deja además la marca de retirado, que no caduca. Quien lo reescribe no lo ve por la API. Es coherente con
  lo que se quiere de un borrado; anotado porque nadie lo había decidido expresamente.
- **Operaciones de app anteriores a la versión 3 con un zip** (ronda 33, leído, sin regresión): el servicio con que
  se justifica su hueco lo dice el resultado de la app; y si se borran por orden, el programa anterior no lee el
  libro que deja el nuevo. Solo en redes con bloques de protocolo 1 y 2.
- **Los ficheros apartados tras una reparación (`blocks.jsonl.apartado-…`) no se limpian solos.** Ocupan lo que el
  libro; los quita el operador.
- **Un borrado ordenado que no puede limpiar una línea** (porque dejaría de tener su huella) la deja como está y lo
  avisa solo en el registro del nodo. No debería ocurrir; si ocurre, nadie más se entera.
- **Sin prueba en la batería** (lo ejecutaron los auditores de las rondas 25 y 26 con sus guiones, que no están en
  `test/`): borrado ordenado mezclado con poda y zips compartidos; propuestas de reglas abiertas, rechazadas y
  repetidas con el stake repartido; la reparación (`repair.js`) con un último bloque que mueve versiones; la poda
  diaria por temporizador.
- Probado por los auditores de la ronda 31 con sus guiones (no están en `test/`): 30 apagones a mitad de reescribir
  un libro de 71 MB; 640 patrones de zips quitados contra la comprobación; un par que alterna copias buenas y malas;
  la reparación con un último bloque que mueve versiones. Sin probar: la actualización automática real con zips de
  programa de verdad a través del paso a la versión 7.
- **Un nodo con programa anterior no acepta una copia podada**, ni conoce la versión 7: por eso la poda empieza con
  ella (ADR 0056). El que se queda rezagado justo antes del cambio se detiene con el aviso de actualizar. Pero el que
  llega a una red YA podada con el programa anterior (0.1.142 o menos) no recibe ese aviso: se queda en una altura
  baja con «sincronización fallida: no_logic», reintentando sin pausa, y sobre un libro podado muere con ese mismo
  error (ronda 32, demostrado; es el fallo de la ronda 30, que el programa anterior aún tiene). No tiene arreglo en
  un programa ya publicado: hay que instalar el nuevo a mano. Decirlo en las instrucciones de instalación.
- **La línea guardada de un bloque aplicado por acta no es del todo «forma única»** (ronda 32, 28 de 6.000
  mutaciones): `op` con sus claves en otro orden, o un recibo sin `w` o sin `events` cuando son listas vacías, se
  aceptan y se guardan tal cual. Pocos bytes, sin efecto en estado ni en autoría.
- **Si tras la 7 una versión nueva muere tres veces y la anterior tarda más de un minuto en morir**, la nueva queda
  marcada como fallida (`bad.json`) aunque el problema fuese de la anterior (ronda 32, leído).
- **La web no dice que un zip se retiró por estar superado**: la ficha de la operación deja de mostrar su tamaño.
- No probado: una propuesta de versión que se queda abierta con su zip mientras se poda (solo en la prueba de la
  decisión, no en red, porque exige repartir el stake); un libro grande de verdad (cuánto tarda la reescritura).

# Pendientes

Lo que se ha detectado y **no** se ha hecho, para no perderlo de vista. No es un plan: es un registro. Cada punto dice
qué pasa, por qué no se ha tocado y cuál sería el arreglo de fondo (ver la regla de `CLAUDE.md`: nada de ajustes).
El detalle de cómo se encontró cada cosa está en `docs/seguridad-lecciones.md`.

Cuando algo se haga, se quita de aquí y queda en su ADR.

## 0. Siguiente versión grande (decidido por el autor)

**Quitar los máximos de nodos y de personas por nodo.** Es el primer objetivo tras cerrar la versión 1. Son las dos
primeras filas de la tabla de abajo: que validen los N nodos con más stake en vez de los primeros en llegar, y que
la multa se aplique al fondo del nodo sin recorrer a quienes aportaron. Toca el consenso y las reglas de stake: va
solo, con su ADR, sus pruebas y su propia ronda de ataque, y se despliega por versión de protocolo con migración,
sin recrear la red. Mientras tanto, quien funda la red decide a quién da tokens, y eso limita el abuso.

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

- **Instalar una versión ocupa al nodo.** La instalación (`src/update.js`) lee el zip, escribe sus ficheros y copia
  `node_modules` con llamadas que no sueltan el hilo: segundos con un disco lento. Mientras, el nodo no contesta ni
  vota, y una conexión que esperaba puede cortarse. No rompe nada (la red tolera un validador callado unos segundos,
  y los nodos no instalan todos a la vez por el retraso al azar), pero es trabajo largo en el hilo del nodo. Arreglo
  de fondo: hacer la instalación en un proceso aparte, que el nodo solo espera. Detectado al depurar
  `test/actualizacion.js` (ADR 0057, última revisión).

## Pedir tokens (ADR 0049, protocolo 4) — lo que falta

Hecho: fondo de entregas (`handout_fund`), petición gratuita que solo existe si prospera (`handout_claim`, núcleo y
cola del nodo), los dos ajustes votables, API, web (botón, bienvenida, registro, dotar), CLI y pruebas (`test/root.js`,
`test/gas.js`, `test/e2e.js`, `test/browser.js`).

- **Ronda de ataque propia: hecha (rondas 19 y 20).** La 19 encontró que se podía escribir gratis en el libro por el
  campo de la firma (corregido en la revisión del ADR 0049: una firma tiene una sola forma, desde la versión 4); la 20
  confirmó el arreglo sin hallazgos, aunque sin levantar nodos. Lo que queda es lo de abajo.
- **Un programa puede llevarse todas las entregas**, y quien propone un bloque va primero. Es un límite del diseño
  (no se pregunta quién pide); cuesta X cada H horas. Si molesta, la respuesta es de gobierno: bajar X o no dotar.
- **«No hay un libro antiguo guardado contra el que comparar».** Que un libro en protocolo 1, 2 o 3 da exactamente
  lo mismo con este núcleo se comprobó una vez, a mano: mismas operaciones y mismas reglas ejecutadas por el núcleo
  anterior y por el nuevo (189 bloques, pasando por las tres versiones: mismas huellas, recibos y estado). No hay
  una prueba permanente con ese enunciado, porque exigiría guardar en el repositorio un libro con sus reglas (más de
  1 MB). *Fondo:* un libro de referencia pequeño por versión de protocolo, con unas reglas mínimas, que cada cambio
  del núcleo tenga que recargar.
- **La caché del «no» en la cola del nodo** (`claimRefused` en `src/node.js`) supone que la respuesta de las reglas
  a una petición no depende de quién pide. Si unas reglas futuras lo cambiasen, hay que quitarla o afinarla.
- **`prune` descarta de la cola las operaciones de quien no puede pagar** con `kernel.maxFee()` genérico (ya era
  así): una denuncia gratuita de un nodo sin saldo sale de la cola tras el siguiente bloque si no entró en él. Las
  peticiones de tokens tienen ya su propio camino en `prune`; la denuncia, no. No demostrado como problema.
- **No probado:** el paso del protocolo 3 al 4 con nodos reales y carga (probado en el núcleo); una red real con las
  reglas anteriores y el protocolo 4; el botón con el reloj del navegador muy desviado del de los bloques (el
  «disponible a partir de» sale del reloj de quien mira); varios nodos con relojes distintos justo al cumplirse el
  intervalo (un nodo atrasado rechaza en su cola una petición que otro admite; se vuelve a anunciar a los 3 s).
- **Documentación de usuario (`root/docs/`) sin actualizar**: sigue diciendo que los primeros tokens solo se
  consiguen pidiéndoselos al autor, que toda operación consume comisión, y no nombra las dos operaciones, los dos
  ajustes ni el protocolo 4. La actualiza el autor.
- Los textos nuevos en aranés y euskera conviene que los repase un hablante (como los anteriores).

## Ledger (app no oficial para Nano S Plus) — lo que falta

Hecho: la app del dispositivo (`ledger/`), el tipo de wallet «Ledger» en la web, la firma en el aparato, el asistente
de seis pasos y **la instalación desde la propia web con un botón** (WebHID; `root/ledger-loader.js`). Pasó la ronda
15 (`docs/seguridad-lecciones.md`). Probado en el emulador oficial, con un aparato simulado, con un panel simulado
al que también se conecta la herramienta oficial de Ledger, y en un aparato físico (abajo).

- **Probado en un Nano S Plus físico (el del autor, 27-11-2026, app 0.1.3, red local):** instalación con el botón
  de la web, sin modo desarrollador; alta de la cuenta; una transferencia firmada y aceptada. Sin apuntar: versión de
  firmware. **Sin probar aún en hardware:**
  - texto con tildes (pantalla «Simplified»), rechazar en el aparato, firma a ciegas de una app de terceros;
  - quitar la app y reinstalarla; instalar encima de una versión anterior;
  - otro firmware que el de ese aparato (si no es el del nivel de API de la compilación: error `511F`; hoy se publica
    **una sola compilación** y hará falta una por firmware en uso);
  - la alternativa por terminal;
  - que el aparato real y el emulador dan las mismas direcciones para la misma frase.
- El instalador **no comprueba que el aparato sea un Ledger auténtico** (la herramienta oficial tampoco). Se podría
  verificar el certificado del aparato contra la clave pública de Ledger; no se ha hecho por no poder probarlo.
- La alternativa por terminal para Windows no se ha ejecutado nunca.
- Quitar la app desde la web: el motor está (`loader.remove`, probado); falta el botón. Hoy se da la orden de terminal.
- Stax y Flex (pantalla táctil) no están soportados; el Nano X no admite apps no oficiales.
- **La firma a ciegas** sigue disponible para apps de terceros con texto no ASCII, sin un ajuste que la habilite.
  Para las operaciones de la propia red ya no existe: o vista legible, o no se firma.
- Con un Ledger se firma todo lo que la web deja hacer (`test/ledger-tabla.js` lo comprueba forma a forma). Lo que
  la pantalla no puede dibujar se enseña de dos maneras: el texto sin efecto (declaración de nodo, motivo de una
  propuesta), simplificado con pérdida tras una pantalla que lo avisa; lo que tiene efecto dentro de una propuesta
  (nombre del token, clave de un registro), exacto, con el código de cada carácter. Fuera de una propuesta, nombres,
  dominios y direcciones no ASCII se rechazan. Único límite: una red cuyo identificador no sea ASCII.
- El fuzz diferencial aparato↔web (2,4 millones de mensajes, 0 discrepancias) no está en el repositorio: se pasa a
  mano. Lo permanente es `test/ledger-tabla.js` (tablas iguales) y `test/ledger-emulador.mjs` (pantallas iguales).
- Dos pestañas con el mismo Ledger abierto pueden cruzarse respuestas (acabaría en firma inválida, no indebida). Sin probar.
- Tras cada compilación de la app hay que ejecutar `ledger/publish-web.sh` y actualizar el root para que la web
  ofrezca esa versión.

## Documentación en la web (ADR 0048) — lo que falta

- **Ronda de ataque propia.** El cambio toca `src/node.js` (tipo de contenido de `.md` y la dirección `/llms.txt`) y
  añade a la web del root un conversor de Markdown (`root/md.js`) que inserta HTML en la página que tiene las
  wallets. Tiene pruebas escritas como ataque (`test/docs.js`), pero no ha pasado por un agente independiente.
- **Números de cuatro cifras sin punto** en español («5000 unidades»), como en el resto de la web; `FUENTES.md`
  pedía separador de miles.
- **La navegación principal (`<nav id="nav">`) y las migas no tienen `aria-label`**; las de la documentación, sí.
- No probado: lectores de pantalla reales; navegadores distintos de Chrome.

## 1. Problemas de diseño conocidos

- **Las conexiones que el nodo abre hacia otros no tienen tope** (ronda 36; ADR 0057, última revisión). Cada
  operación y cada mensaje del consenso se reenvía a cada par, y un par que no contesta retiene la conexión hasta
  4 s. Quien se presenta como muchos pares que no contestan y envía operaciones puede dejar al nodo sin
  descriptores de fichero; el nodo entonces se detiene (limpio: no deja nada a medias y retoma desde su libro al
  arrancar). **Es de disponibilidad, no de integridad.** Se demostró con un límite de 4.096 descriptores; con el
  habitual de un servicio (cientos de miles) no se alcanzó: por eso las instrucciones de instalación deben pedir un
  límite alto. Está en lo publicado desde siempre. Un primer arreglo (dos en curso por par) perdía votos y se
  retiró. Arreglo de fondo, a hacer solo y con su ronda: una cola de reenvío por par, con identidad de cada
  mensaje, carril propio para el consenso y prueba de que nada honrado se pierde ni se retrasa con operaciones
  grandes en vuelo; y contar como par solo a quien ha demostrado serlo.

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

## 3. Observaciones menores sin corregir

- **La cola de adjuntos en espera (48 MB por nodo) se puede ocupar** para retrasar las publicaciones de otros. Quien
  lo hace paga el alojamiento de cada zip cuando entra en un bloque (del orden de 1 token por MB).
- **Abrir los zips de un bloque no pasa por ningún medidor de tiempo** (cientos de milisegundos por bloque en el peor
  caso, pagando unos 8 tokens por bloque). Es la misma familia que «el cómputo cuenta instrucciones, no tiempo».
- **En una red en versión 2 del protocolo**, un proponente puede incluir un adjunto no canónico sin pagar su
  alojamiento (las reglas de adjuntos son de la versión 3). Las redes nuevas nacen en la 3.

- **`store_create` no comprueba que la app no esté borrada** (`deploy` sí). Solo afecta a la app y los fondos de
  su dueño. Arreglo de fondo: una única comprobación compartida de «app propia y no borrada» para toda operación
  sobre una app.
- **El título de una app (`app.json`) puede llevar caracteres engañosos** (marcas de dirección de texto, letras de
  otros alfabetos) que se ven en la ventana de firma. Mitigado: el identificador real del servicio se muestra
  siempre. Arreglo de fondo: limpiar ese texto al leer el manifiesto en el nodo.
- **Si se borra a mano `repair.json`**, el tope que impide encadenar reparaciones vuelve a cero. Exige acceso de
  escritura al directorio del nodo y, además, 2/3 del stake.

- **Claves de texto sin uso** tras mover la cartera (`locks.grant`, `grant.title`, `grant.text`, `grant.to*`,
  `home.staked*`, `sign.root_warning`, `validators.idle.alert`, `locks.none`): limpiar.
- **Las traducciones al aranés y al euskera** de los textos nuevos conviene que las repase un hablante.
- **`wc.request` de `src/client.js`** sigue aceptando pedir firma para cualquier servicio; el rechazo está en la
  ventana de la wallet, que es la frontera.
- **Al importar una copia de wallets** se comprueban las claves, no la frase de 24 palabras que trae.

- **Se pueden abrir muchas conexiones desde muchas direcciones distintas.** El límite por origen y el total acotan a un
  atacante con pocas direcciones; con muchas, llena el total y deja fuera a clientes legítimos (el nodo sigue
  validando). Es lo que resuelve un proxy o un cortafuegos delante.

- **Cola frente a bloque en el cambio de versión.** `kernel.freeReport()` (lo que usa la cola del nodo) mira la hora
  actual; el bloque usa la suya. Solo podrían discrepar en el bloque exacto en que se pasa de la versión 2 a la 3, y
  solo afecta a si una denuncia entra en la cola. No demostrado.
- ~~**Caída a mitad de sincronizar una red con contenido borrado.**~~ Resuelto con el ADR 0052: el tramo con huecos
  se incorpora de una vez, y un apagón a mitad se deshace solo al arrancar (probado con `kill -9`).
- **Restaurar a mano un `votes.json` antiguo** no protege de firmar dos veces la misma altura (el registro no está
  ligado al libro). Es un error del operador que se penaliza a sí mismo.
- **Aportaciones a cero con rendimiento por cobrar** (tras una multa del 100 %) ocupan plaza en el nodo hasta que su
  dueño cobra.
- **Una verificación de dominio antigua sigue vigente** cuando el dominio cambia de dueño, hasta que alguien paga una
  nueva comprobación.
- **Ajustes al máximo** (`baseFee`, `gasPrice`) pueden hacer impagable deshacerlos. Requiere que la mayoría vote su
  propio daño.
- **Conexiones HTTPS con nombres aleatorios**: cada una consulta disco y estado, sin tope propio. Medido: 34.000 en
  10 s sin efecto apreciable.

- `webchain <orden> <alias>` toma la dirección de `wallets/<alias>.json` sin autenticar (va en claro junto a la
  clave cifrada): quien pueda escribir en ese directorio puede desviar un `transfer <alias>`. Exige ya acceso al disco.
- Un nodo arrancado con una versión anterior deja un `lock` de formato antiguo: la CLI nueva no lo para
  (dice cómo hacerlo a mano) y no arranca otro encima. Desaparece al reiniciar ese nodo una vez.
- La orden de las reglas udev de Linux que enseña el asistente baja un guion de la rama principal del repositorio
  de Ledger (es la instrucción oficial de Ledger). `pip install ledgerblue==0.1.58` fija versión pero no huellas.
- Tras un apagón, si el sistema ha dado el número de proceso del nodo muerto a otro programa, `start` se niega (no
  puede distinguirlo de un nodo que no contesta) hasta que el operador borra el `lock.<n>` que se le indica. Con un
  supervisor que reintenta, se queda reintentando. *Mejora posible:* guardar también la hora de arranque del proceso.
- El canal de control admite pocas conexiones a la vez: un usuario local puede ocuparlas y retrasar un `stop`
  (no parar el nodo ni suplantarlo). *Arreglo de fondo:* un socket dentro del directorio del nodo, que solo su dueño
  puede abrir; hoy no se usa por el límite de longitud de su ruta.
- Un cambio de contraseña que muere antes de decidirse deja ficheros `*.json.rekey.<id>` (claves cifradas con una
  contraseña que no llegó a usarse). No se retiran solos: nadie puede saber desde fuera si son restos o un cambio en
  curso.
- El nodo reescribe su registro de firmas (`votes.log`) al arrancar, antes de saber si llegará a abrir su puerto.
  Mientras el bloqueo del directorio sea correcto no importa; si volviera a fallar, un segundo arranque sustituiría
  el fichero y el nodo vivo firmaría sin registro en disco (así se manifestaron los fallos de las rondas 16 y 17).
  *Segunda barrera pendiente:* no sustituirlo por renombrado al arrancar, o abrir el puerto antes de tocarlo.
- `webchain password` a la vez que `webchain wallet new` puede dejar la wallet nueva bajo la contraseña anterior.
  No se pierde ninguna clave (cada una abre con una de las dos), pero la CLI no sabe salir de ahí sola.
- Observaciones menores de la ronda 18 (actualización automática), sin corregir:
  - el listón de versión no se reinicia: si la cartera publicadora publica una versión con un número enorme, ya no
    puede publicar más hasta que una votación cambie las reglas (solo puede hacérselo ella misma);
  - tras reescribir la historia de la rama (push forzado), un commit distinto con el mismo número de commits no se
    publica, y la orden termina sin error;
  - lo que el armado de la versión excluye en silencio (carpetas llamadas `wallets`, ficheros `*.key`, enlaces
    simbólicos, submódulos) no viaja ni cuenta como cambio;
  - con varios `webchain start` a la vez y una versión instalada, uno de ellos puede dejar apuntada la versión
    anterior; el siguiente arranque lo corrige solo. Con un cambio de protocolo entre ambas, no está probado;
  - interrumpir el lanzador mientras prueba la versión anterior puede dejar una versión buena marcada como fallida;
  - entre que la cartera sube el zip de la versión siguiente y la señala, el botón de reglas y web de la anterior se
    niega (ventana corta).
- `webchain stop` no para un nodo que está arrancando y aún no atiende su canal de control (recargando el libro):
  lo dice y hay que repetir.

- **Una app con sintaxis que el motor no admite se publica sin error y luego todas sus operaciones fallan.** Basta
  un `export async function`, `export const`, `export default`, un `import` o un `export function` con sangría: la
  publicación se acepta y cada llamada posterior da `unsupported keyword: export`. *Arreglo de fondo:* comprobar al
  publicar que la lógica carga en el motor (es una regla de validez de la operación `deploy`: por versión de
  protocolo). Mientras tanto lo advierte la documentación para desarrolladores. (Hallado al revisar la documentación.)
- **Textos de la web que ya no dicen lo que hace el código** (hallados al escribir la documentación nueva; se
  corrigen cuando la sustituya): el rendimiento «se abona con cada bloque» (hoy se acumula y se cobra); elección
  del proponente «por sorteo» (es un turno); textos de «apartar nodos» (mecanismo retirado, ADR 0042); «lo
  guardado no puede borrarse» frente al borrado por el 80 %; «cualquier wallet con stake puede proponer» (hay un mínimo); el aviso de que la
  frase debe tener 24 palabras (se admiten de 12 a 24). También el ADR 0022 (recompensa al denunciante) y el 0034 y
  un comentario de la CLI (60 millones en stake al nacer) describen lo anterior.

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

## 4. No probado todavía

- Máquinas de distinto tipo y sistema ejecutando el mismo libro (todo se ha probado en una sola máquina).
- Un root nuevo cuyo mantenimiento (`_tick`) entre en un bucle de funciones nativas (el root no corre en el hilo que se puede parar).
- Una actualización del root a medias en red viva; retención del zip por un par.
- Particiones 2+2, mensajes duplicados o reordenados.
- Dos nodos mintiendo a la vez al verificar un dominio, en red de varios nodos.
- Ventanas emergentes encadenadas o dos peticiones de firma simultáneas en la web.
- Disco lleno de verdad; emisión real de certificados (ACME).


## 5. Aplazado por el freeze

- **Reglas automáticas de reparto** (idea del autor, sin decidir): que el dinero que llega a un sitio se reparta solo
  según reglas («X % aquí, Y % allí»), configurables desde la web, para repartir rendimientos o montar
  pseudo-organizaciones. Notas de diseño para cuando se aborde:
  - **No como «gancho» en la wallet que recibe.** Si recibir dinero ejecuta código de quien recibe, el coste (o el
    fallo) de mi transferencia depende de un tercero —la familia de fallos nº 1 de `docs/seguridad-lecciones.md`— y
    aparecen bucles (A reenvía a B, B a A) y la duda de quién paga. Es la fuente clásica de fallos en otras redes
    (ganchos de recepción y reentrada).
  - **Sí como una app de reparto**: una dirección a la que se envía a propósito y que reparte según reglas
    DECLARATIVAS (porcentajes y destinos, con un máximo de destinos), sin script libre. Paga quien envía, dentro de
    su propia operación; si no alcanza, la operación entera falla y no se mueve nada. Un pago de una app a otra
    cuenta solo abona saldo, no ejecuta nada: no hay cadena ni bucle.
  - Empezar por lo declarativo; un script libre, solo si hace falta, y con su propia ronda de ataque.
  - Un `llms.txt` en inglés sobre cómo escribir apps es útil en cualquier caso.
  - **Va en una app, no en el núcleo ni en las reglas de la red** (separación de responsabilidades): las apps ya
    ejecutan su lógica cuando alguien las llama con un pago adjunto y ya pueden pagar a varias wallets
    (`examples/club`). Lo que faltaría es comodidad, no mecanismo: una app de reparto de ejemplo, crearla desde la
    web, y que «Enviar» sepa enviar a una app (llamando a un método acordado, p. ej. `receive`, con el pago). Un
    «gancho» que se dispare cuando una app paga a otra NO: es la reentrada.
- **La contraseña de un nodo que arranca sin nadie delante** tiene que estar en algún sitio (variable de entorno o
  fichero): entonces las claves son tan seguras como ese sitio. Lo profesional es el almacén de secretos del
  supervisor, o un almacén de claves externo. Las claves de `https/` (certificados) no se cifran.
- **Crear la red con el stake inicial ya bloqueado por tramos** (`webchain init --lock …`), o una operación para
  bloquear stake ya aportado sin tener que retirarlo y esperar. Hoy el fundador tiene que retirar una parte, esperar
  el plazo y volver a aportarla enviándosela a sí mismo con la restricción.

- **Velocidad:** no recompilar la lógica en cada operación; guardar las firmas una sola vez; difundir por huellas.
- **Interfaz:** `webchain block`; ayuda de la CLI.

## Avisos preventivos de la ronda 20 (no son fallos hoy)

- **`root/md.js` devuelve el título de la página sin escapar** (`inlineText`). Hoy nadie lo usa para pintar y el
  Markdown viaja en el zip del root (exige 2/3). Arreglo: escaparlo en la fuente, para que usarlo mañana no sea una
  trampa.
- **`verifyCommit` comprueba las firmas con manga ancha por defecto** (`lenient = true`), y es `validate` quien pide
  la forma exacta desde la versión 4. Es correcto, pero un camino nuevo que decida algo con `verifyCommit` sin pasar
  por `validate` heredaría la manga ancha. Arreglo: que el valor por defecto sea el estricto y lo permisivo se pida.
- **La ronda 20 no levantó nodos**: el paso de la versión 3 a la 4 con nodos reales y la página de contenido retirado
  atacada por HTTP quedan sin probar así.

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
- **`unjustified` no mira cuándo se dio la orden** (sospecha por lectura, sin guion; anterior a este cambio). Un hueco
  se acepta si la clave o el almacén tienen orden de borrado, aunque el contenido se hubiera escrito DESPUÉS de la
  orden. Si una app puede volver a escribir una clave borrada, un servidor podría recortar ese contenido nuevo y la
  operación que lo escribió. *Arreglo de fondo:* que la orden diga hasta qué bloque alcanza y comprobar el hueco
  contra eso (es lo que ya hace `scrub` con `upTo`).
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

## Lo que dejó la ronda 24 (no grave; anotado)

- **Un génesis sin el campo `meta` toma la tabla de ajustes del programa que lo lee**, así que dos programas
  distintos podrían discrepar sobre si un ajuste existe. `webchain init` siempre escribe `meta`, y las redes creadas
  con él no están afectadas. Arreglo: exigir el campo en el génesis.
- **Ajustes con nombre heredado** (`constructor`, `toString`, `__proto__`…) no dan `unknown_param` al proponerlos.
  Anterior a estos cambios; sin comprobar qué queda escrito si se aprueban.
- **Ventana de firma de una app:** sin tope de altura (con argumentos enormes el botón queda muy abajo; el importe
  sigue arriba), y un método con caracteres que invierten el orden del texto se lee engañoso en su caja. Arreglo:
  tope con desplazamiento, aislar la dirección del texto y exigir en la puerta la forma de un identificador.
- **El desglose de una propuesta de reglas** toma el tamaño del zip de un campo que quien firma puede duplicar: cambia
  la etiqueta del desglose de su propia operación, no el total.
- **La web calcula con el estado leído al abrir el diálogo:** si el nonce gana un dígito justo en una frontera de
  1 KB, dirá 1 KB de menos. Sin reproducir.
- **`webchain init --stake` por debajo del mínimo para validar** crea una red cuyo nodo no arranca, con un error que
  no lo explica; y **`start --detach` dice «Nodo en marcha» aunque el nodo muera justo después.**
- **Un validador con mucho stake parado frena la red sin pararla** (uno de cada tres bloques espera a la ronda
  siguiente). El día de un cambio de versión, la red irá así hasta que cada validador actualice.
- **`tramo.json` manipulado en disco** puede hacer que el arranque descarte bloques ya guardados (se recuperan de la
  red). Exige escribir en el directorio del nodo.
- **No probado:** disco lleno durante la reescritura del libro; apagón instalando una versión; el paso real 5→6 con
  nodos.

- **Firma de varias operaciones (ADR 0054) sin prueba permanente.** `wc.requestAll` y el modo de varias operaciones de la ventana de firma se probaron a mano con `examples/piclink` (3 y 29 operaciones, una contraseña). Falta un paso en `test/browser.js` que lo recorra, incluido el corte a mitad (saldo insuficiente en la operación k) y la firma con Ledger.

- **Política de contenido de las apps y la cabecera Host (auditoría acotada tras el fallo de Safari).** La política nombra el servidor tal como llega en `Host`. Sin nada grave; queda anotado: (1) detrás de un proxy que no conserve el `Host` (nginx con `proxy_pass` por defecto), la política nombraría el servidor interno (p. ej. `127.0.0.1:8081`): Safari seguiría sin funcionar y la app podría pedir a ese puerto de la máquina del visitante; el Caddyfile que genera `webchain https --proxy` sí lo conserva. Arreglo de fondo: que el nodo conozca su nombre público y los dominios que sirve, y no dependa de la cabecera. (2) Con dos cabeceras `Host`, Node usa la primera; solo afecta a quien forja su propia petición. (3) Con `Host` en forma de IPv6 literal o con punto final se sirve la política sin nombre: en Safari esas direcciones siguen sin funcionar. (4) No hay WebKit en la batería de navegador: «las apps funcionan en Safari» se comprobó a mano con el WebKit de Playwright.

## Poda de versiones superadas (ADR 0055) — lo que falta

- **El libro crece sobre todo por las versiones del programa del nodo**, y la poda solo limpia lo que ya entró. Dos
  cosas reducirían lo que entra y no están hechas: publicar versión solo a petición (hoy, una por cada subida a
  `main`) y no llevar la web dos veces en cada paquete (`root/` y `root.zip`), que lo dejaría en la mitad.
- **Sincronizarse de un nodo podado es un tramo «todo o nada»** (ronda 25, medio, demostrado): desde el primer zip
  retirado hasta la punta, sin guardar nada hasta el final, sin reintento dentro del tramo y con el nodo sin atender
  mientras lo incorpora (unos 11 ms por bloque). Un par que corta al final mantiene al nodo nuevo en la altura 0.
  Arreglo de fondo: cerrar el tramo en cuanto todos sus huecos estén justificados (la regla actual lo permite: se
  justifican con un hecho pasado) y reintentar dentro de él. Es tocar `takeStretch`: va solo, con su ronda.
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
- **Si más de dos tercios del stake no pueden guardar un mismo bloque y el único que lo guardó no está al volver,
  ese bloque se pierde** (ronda 35, demostrado; ADR 0057): es el límite del «apagón simultáneo», con un camino más.
  Tres nodos en un mismo disco lo sufrirían a la vez. Arreglo de fondo: apuntar el bloque comprometido junto al voto.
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


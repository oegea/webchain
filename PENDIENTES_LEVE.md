# Pendientes · leve

Parte de `PENDIENTES.md` (léelo primero: dice qué va en cada fichero). Aquí: observaciones menores, lo no probado,
lo aplazado, avisos preventivos y pendientes de piezas que no son el núcleo ni el nodo (Ledger, documentación,
pedir tokens). Se conserva el orden por tema.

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

## Lo que dejó la ronda 37 (menor; anotado)

- **Con el disco sin sitio, el nodo no arranca si su libro tiene una línea fuera de la forma única o un acta que no
  es la suya**: la reescritura a la forma única tras cargar (`src/node.js`, `if (reformed.size) lines.rewrite`) es la
  única del arranque sin «si falla, se reintenta». Parada limpia, nada corrompido; un libro del programa publicado
  no lo dispara. Arreglo: tratarla como las de borrado y poda (ADR 0057, punto 3).
- **Temporales huérfanos:** un apagón durante `writeAtomic` deja `votes.log.tmp.<pid>.<azar>` y nadie lo retira
  (2 de 24 apagones). `Book.load` sí retira el suyo.
- **Excepciones sin capturar (leído, sin camino para provocarlo):** los temporizadores del consenso y `onTx` llaman
  a `kernel.build` sin `try`; `heartbeat` y `runAttests` son promesas sin `catch`. Una excepción ahí termina el nodo
  con código 1, y el lanzador no lo relanza si lleva más de un minuto.
- **Forma única de una línea aplicada por acta:** `error: null` / `detail: null` en un recibo también se aceptan y
  se guardan tal cual (se suma a los casos ya anotados en la poda). Pocos bytes, sin efecto.
- **No probado en la ronda 37:** la actualización automática real del programa publicado a este a través del paso a
  la 7; disco lleno y corte de luz de verdad; particiones; un rezagado cuyo tramo pendiente tenga huecos; un
  validador con programa anterior al llegar la hora; la poda diaria por temporizador; libros grandes.

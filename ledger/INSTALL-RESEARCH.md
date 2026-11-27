# Instalación de la app Webchain en un Ledger: investigación

Fecha: 27 de noviembre de 2026. Objetivo: que instalar la app sea muy fácil y, si se puede, se
haga desde la propia web (Chrome, WebHID), sin terminal. **Aquí no se implementa nada**: solo se
investiga y se propone.

## Resumen

- **Sí es viable instalar desde el navegador por WebHID.** La instalación no usa ningún secreto
  de Ledger: es un canal seguro que el ordenador abre con una clave aleatoria, y por el que se
  reenvía un guion de órdenes que nuestra compilación ya genera (`webchain.apdu`). Existe ya un
  instalador web de terceros que hace exactamente eso (ZKNOX Orange), y hemos comprobado nosotros
  que la parte criptográfica se reproduce byte a byte en JavaScript con las API del navegador.
- **No lo hemos probado en un dispositivo físico**: no había ninguno conectado. Todo lo que se
  dice sobre lo que muestra el aparato viene de documentación y de código de Ledger, no de verlo.
- El Nano X no admite instalar apps de fuera: la web puede saberlo por el identificador USB antes
  de empezar y parar al usuario.
- Riesgo principal a decidir con el autor: una app instalada así **no está firmada por Ledger**;
  el aparato avisa al instalarla y pide el PIN. Hacerlo «muy fácil» es también hacer muy fácil
  que alguien convenza a un usuario de instalar otra cosa. La defensa es el identificador (huella)
  de la app que el aparato enseña y que la web debe enseñar al lado.

Leyenda usada abajo: **[comprobado]** = lo he verificado yo leyendo el código fuente indicado o
ejecutando algo; **[documentación]** = lo dice una fuente, no lo he verificado; **[sin
confirmar]** = no he encontrado fuente fiable.

---

## 1. Qué hace hoy un usuario para instalar una app no oficial en un Nano S Plus

### Pasos

1. Tener el fichero de instalación de la app (`webchain.apdu`, que sale de `./build.sh`).
2. Tener Python 3 y `ledgerblue` en el ordenador.
3. Conectar el Nano S Plus, desbloquearlo con el PIN, quedarse en el panel (sin abrir ninguna
   app) y cerrar Ledger Live / Ledger Wallet.
4. Ejecutar
   `python3 -m ledgerblue.runScript --scp --apdu --elfFile webchain --fileName webchain.apdu`.
5. Aceptar en el aparato los avisos (abajo).

Es lo que hace `cargo ledger build nanosplus --load` por dentro **[comprobado]**:
`cargo-ledger`, `src/utils.rs`, funciones `dump_with_ledgerblue` (genera el `.apdu` con
`ledgerblue.loadApp --offline`) e `install_with_ledgerblue` (lo ejecuta con
`ledgerblue.runScript --apdu --scp`). `ledgerctl` ya no es el camino de las apps en Rust: el
README de la plantilla oficial dice que las versiones recientes de `cargo-ledger` ya no generan
el manifiesto de `ledgerctl` **[documentación]**.

### Qué hay que activar o aceptar en el aparato

- **No hay ningún «modo desarrollador» que activar en el aparato.** El «modo desarrollador» es un
  ajuste de la aplicación de escritorio de Ledger (enseña apps en pruebas del catálogo) y no
  interviene en la instalación por USB **[sin confirmar con una fuente primaria; ningún paso de
  la documentación de instalación lo menciona]**.
- **No hace falta instalar una autoridad propia.** `ledgerctl install-ca` /
  `ledgerblue.setupCustomCA` (arrancando en modo recuperación) es **opcional**: sirve para que el
  aparato reconozca al instalador como de confianza y no pida confirmación ni PIN cada vez. La
  documentación de Ledger lo dice así: «es necesario introducir el PIN cada vez que se instala
  una app sin firmar; con un certificado propio se evita» y lo llama «(optional) Install a custom
  certificate authority» **[documentación]**. Además tiene un coste que no queremos para usuarios
  finales: un aparato con una autoridad propia instalada **deja de pasar la comprobación de
  autenticidad de Ledger** hasta que se quita **[documentación]**. Conclusión: para usuarios, sin
  autoridad propia; basta con aceptar avisos.
- **Avisos que aparecen** (sin autoridad propia). El código de `ledgerblue` usa una clave
  aleatoria para abrir el canal **[comprobado]**: `runScript.py` imprime «Generated random root
  public key» y la pasa a `getDeployedSecretV2`. Como esa clave no es de Ledger, el aparato:
  1. avisa de que quien se conecta no es el gestor de Ledger y pide permiso («Allow unsafe
     manager», con la clave pública en pantalla; se acepta con los dos botones)
     **[documentación]**;
  2. al terminar la carga, pide confirmar la app nueva y enseña su **identificador** (la huella
     de la app; es el valor de `webchain.sha256`, «Application full hash») **[documentación: el
     instalador de la plantilla oficial imprime «App identifier (shown on the device during
     installation)»]**;
  3. pide el **PIN** para instalar una app sin firmar **[documentación]**;
  4. al abrir la app después, avisa de que no es genuina **[sin confirmar el texto exacto en el
     firmware actual]**.
- Borrar la app pasa por los mismos avisos (permitir el gestor y confirmar).

### Versión de firmware

- No hay una «versión mínima» fija: cada app se compila para un **nivel de API** y solo se
  instala en el firmware de ese nivel. Si no coincide, el aparato responde `0x511F` («The OS
  version on your device does not seem compatible with the SDK version used to build the app»)
  **[comprobado]** en `ledgerblue/comm.py`, `get_possible_error_cause`.
- Nuestra compilación con la imagen actual es de **nivel 27** (SDK `v27.2.1`) **[comprobado]**.
  La tabla del propio SDK (`api_levels.json`) llega hasta el nivel 26 = Nano S Plus 1.6.0 y aún
  no nombra el firmware del nivel 27 **[comprobado]**: no sé decir qué versión exacta es.
- Consecuencia práctica importante: **habrá que publicar una compilación por cada firmware en
  uso** (al menos el actual y el anterior) y que la web elija la que corresponde al aparato, que
  se puede leer (sección 4). El instalador de la plantilla oficial hace eso mismo con un
  manifiesto por dispositivo **[comprobado]** (`tools/sideload/make_bundle.py`).

### ¿Se borra al actualizar el firmware?

La guía de actualización de Ledger dice que las apps «se reinstalan» tras actualizar
**[documentación]**, lo que implica que la actualización las quita y que es su aplicación la que
las vuelve a poner; la nuestra no está en su catálogo, así que habría que reinstalarla (y
recompilarla para el nivel de API nuevo). **[sin confirmar con una prueba]**. Las claves no se
pierden: salen de la frase.

### Otros modelos

- **Nano X: no se puede.** `ledgerblue` lo trae escrito: `0x5120: "Sideload is not supported on
  Nano X"` **[comprobado]**; la documentación de Ledger («Sideloading is not available on Nano
  X») y el instalador de la plantilla dicen lo mismo.
- Stax, Flex y Apex P sí lo admiten según la plantilla oficial **[documentación]**; nuestra app
  hoy solo se compila y se prueba para Nano S Plus.

---

## 2. Qué hace por dentro la herramienta de instalación

Todo este apartado está **[comprobado]** leyendo `ledgerblue` 0.1.58 (`runScript.py`,
`deployed.py`, `hexLoader.py`, `ecWrapper.py`, `comm.py`), salvo donde se indique.

### El guion `.apdu`

`webchain.apdu` son 229 líneas de texto (en la compilación actual), una orden por línea, en claro. Todas son `E0 00 00 00
Lc <datos>`, y el primer byte de los datos dice qué orden es:

| Primer byte | Orden | En nuestro guion |
| --- | --- | --- |
| `0x0C` | borrar la app por nombre (`Webchain`), por si ya estaba | 1 |
| `0x0B` | crear la app: tamaños de código y datos, nivel de API, permisos, nombre, icono, curva y ruta permitidas | 1 |
| `0x05` | elegir segmento de memoria | 2 |
| `0x06` | cargar un trozo: desplazamiento (2 bytes) + **208 bytes** de código | 220 |
| `0x07` / `0x08` | volcar / comprobar CRC del segmento | 2 y 2 |
| `0x09` | confirmar (arranque) | 1 |

El guion no lleva ningún secreto ni firma: la app va sin firmar, y por eso el aparato pide
confirmación al usuario. La huella de la app (`webchain.sha256`) la calcula `ledgerblue` sobre lo
que se carga.

### El canal seguro (SCP)

Lo abre `getDeployedSecretV2(dongle, rootPrivateKey, targetId)`; todas las órdenes son de clase
`0xE0` y las atiende el panel del aparato (no una app):

| Paso | APDU | Qué hace |
| --- | --- | --- |
| 0 | `E0 01 00 00` | (antes) leer el identificador del modelo (`targetId`) y la versión |
| 1 | `E0 04 00 00 04 <targetId>` | validar el modelo: `0x33100004` para Nano S Plus |
| 2 | `E0 50 00 00 08 <nonce>` | el ordenador envía 8 bytes al azar; el aparato devuelve su número de lote (4) y su propio nonce (8) |
| 3 | `E0 51 00 00 <cert>` | certificado «maestro» del ordenador: su clave pública secp256k1 firmada por sí misma (ECDSA/SHA-256 sobre `0x01 || clave`) |
| 4 | `E0 51 80 00 <cert>` | certificado efímero: clave efímera firmada por la maestra sobre `0x11 || nonce || nonceAparato || clave`. **Aquí el aparato pregunta al usuario** si permite un gestor que no es Ledger, porque la clave maestra no es de confianza |
| 5 | `E0 52 00 00`, `E0 52 80 00` | el aparato devuelve su cadena: certificado del dispositivo y certificado de su clave efímera |
| 6 | `E0 53 00 00` | confirmar; ambos calculan el secreto por ECDH (secp256k1) |

Claves: con `--rootPrivateKey` ausente se genera una **clave aleatoria** en cada ejecución. No
se usa ninguna clave de Ledger ni ninguna clave de prueba fija. `ledgerblue` ni siquiera exige
que la cadena del aparato esté firmada por Ledger (imprime «Broken certificate chain - loading
from user key» y sigue): es decir, **el instalador no comprueba que el aparato sea auténtico**.

Cifrado de cada orden después (para `targetId` acabado en 3 o más, como el Nano S Plus):

- secreto = SHA-256 de (`02`/`03` + coordenada X del punto ECDH);
- clave de cifrado = primeros 16 bytes de `SHA-256(punto público de d)`, con
  `d = SHA-256(índice(4) || reintento(1) || secreto)`, índice 0; clave de MAC igual con índice 1;
- cada orden: relleno `0x80 00...` a múltiplo de 16, AES-128-CBC con vector encadenado de una
  orden a la siguiente, y detrás los últimos **14 bytes** de un CBC-MAC (AES-CBC con la clave de
  MAC, también encadenado). Las respuestas, igual en sentido contrario;
- de ahí el tamaño de los trozos: 208 bytes de código + 3 de cabecera + 1 de relleno mínimo + 14
  de MAC caben en un APDU de 240.

`runScript --scp` no hace nada más: abre el canal y, por cada línea del guion, cifra los datos y
envía `E0 00 00 00 Lc <cifrado>`.

Transporte USB: informes HID de 64 bytes, canal `0x0101`, etiqueta `0x05`, número de secuencia y
longitud en el primero (`comm.py`, `wrapCommandAPDU(0x0101, apdu, 64)`).

### ¿Se puede rehacer en JavaScript en el navegador?

**Sí.** Motivos:

- No hay secretos ni servidores de Ledger de por medio: todo lo anterior es aritmética pública.
- WebHID da acceso al mismo canal HID. Las piezas criptográficas son SHA-256 y AES-CBC (están en
  WebCrypto) y secp256k1 (ECDH y ECDSA), que **no** está en WebCrypto y hay que traer en
  JavaScript: `@noble/secp256k1` o `@noble/curves` (MIT, muy usadas, sin dependencias), del mismo
  autor que `@scure/bip39`, que webchain ya usa en sus pruebas.
- **Lo he comprobado en parte** **[comprobado]**: en `research/scp-check/` hay una
  reimplementación en JavaScript (WebCrypto para AES y SHA-256) de la derivación de claves y del
  cifrado/descifrado de órdenes, comparada con vectores generados con el propio `ledgerblue`
  0.1.58 (`gen.py`): mismas claves, mismas órdenes cifradas byte a byte en cuatro mensajes
  encadenados, y descifrado correcto de respuestas. `node research/scp-check/check.mjs
  research/scp-check/vectors.json` lo repite. (La parte de curva usa ahí `node:crypto`; en el
  navegador sería `noble`.) Lo que **no** he podido comprobar es el diálogo con un aparato real.
- **Ya existe**: [ZKNOX Orange](https://github.com/ZKNoxHQ/ZKNOXorange) (v2.3.3, último cambio de
  octubre de 2026) es un «web-based sideloader» por WebHID. He leído su código **[comprobado]**:
  `src/deployed.js` es una traducción de `getDeployedSecretV2`, `src/hexLoader.js` de
  `HexLoader`, y `src/apduScript.js` hace justo lo que necesitamos: reenviar un `app.apdu`
  generado por el SDK bajo su propio canal. Usa `@noble/secp256k1`, `@noble/hashes` y WebCrypto.
  Sus notas hablan de pruebas en hardware (Nano S Plus por USB) para la parte de actualización
  de firmware; de la instalación de apps no lo dicen expresamente. **No lo he ejecutado.** Atención:
  **el repositorio no tiene fichero de licencia**, así que su código no se puede copiar sin
  permiso de sus autores; sirve como prueba de que funciona y como referencia.
- Otros: `darosior/ledger_installer` («Bacca», en Rust, de escritorio) instala apps del catálogo
  de Ledger hablando con sus servidores; no sirve para una app propia. Las librerías oficiales de
  Ledger para JavaScript (`@ledgerhq/hw-transport-webhid`, Device Management Kit) dan el
  transporte y la identificación del aparato, pero **su instalación de apps pasa por los
  servidores de Ledger** y solo sirve para apps de su catálogo **[sin confirmar a fondo: lo
  deduzco de `live-common/src/hw/installApp.ts`, que abre un canal con un servidor]**. No he
  encontrado ninguna librería oficial que instale una app propia desde el navegador.

### Cuánto trabajo y qué riesgo

Plan si se decide hacerlo (todo dentro de la web del `root`, sin dependencias nuevas salvo la
curva):

1. Transporte WebHID con el entramado de Ledger: unas 100 líneas. Sirve también para firmar (la
   integración de la app la necesita igualmente).
2. Canal seguro + reenvío del guion: unas 250 líneas, más `@noble/secp256k1` (unos 10 KB).
3. Pantalla guiada (sección 4) y textos.
4. Publicar con cada versión: `webchain.apdu` y su huella por cada nivel de API soportado.

Estimación: 3 a 5 días de trabajo con un Nano S Plus en la mano, la mayor parte en probar los
casos reales (aparato bloqueado, app abierta, rechazo, cable que se suelta, firmware distinto).

Riesgos, con franqueza:

- **No está probado en hardware por nosotros.** El punto más incierto son los detalles que solo
  se ven con el aparato: tiempos de espera mientras el usuario lee avisos, y si el firmware
  actual cambia algo del diálogo.
- **No puede «romper» el aparato**: cargar una app no toca el firmware ni las claves; lo peor es
  una instalación a medias, que se repite. Sí borra la app anterior del mismo nombre.
- **Riesgo de producto, no técnico**: enseñar a los usuarios a aceptar «gestor no seguro» e
  introducir el PIN desde una web. Mitigación: la web enseña la huella de la app y pide
  compararla con la del aparato antes de aceptar; la huella debe poder verificarse por otra vía
  (publicada en el repositorio y, mejor, anclada en la propia cadena).
- WebHID solo existe en navegadores basados en Chromium de escritorio (Chrome, Edge, Brave,
  Opera). No en Firefox ni Safari, ni en móviles.
- El protocolo no está documentado como API estable: Ledger puede cambiarlo con un firmware. Su
  propio instalador de la plantilla depende de lo mismo, lo que hace improbable un cambio brusco.
- En Linux hacen falta las reglas udev de Ledger para que el navegador vea el aparato: es el
  único caso en que el usuario tendría que usar la terminal una vez.

---

## 3. La alternativa: un instalador de un solo paso

Para quien no use Chrome, o como plan B.

**Docker no sirve para esto en macOS ni Windows**: los contenedores no ven los dispositivos USB
del ordenador (lo dice también el README de la plantilla: la carga «must be performed out of the
Docker container») **[documentación]**. En Linux sí, con `--privileged -v /dev/bus/usb`.

Opciones, de menos a más requisitos para el usuario:

| Opción | Qué necesita el usuario | Comentario |
| --- | --- | --- |
| **A. Ejecutable ya hecho** (el de la plantilla oficial: `tools/sideload/`) | Nada. Descargar un fichero y ejecutarlo | Es lo que Ledger propone ahora para usuarios finales **[comprobado leyendo el código]**: `ledger_installer.py` empaquetado con PyInstaller, con los `.apdu` de cada dispositivo dentro; lee el modelo, elige el guion, comprueba su suma y lo reenvía por el canal seguro; `--uninstall` para borrar. Se construye en GitHub Actions para Windows, macOS (arm64 y x86_64) y Linux. Pegas: binarios sin firma de desarrollador (macOS exige quitar la cuarentena con una orden; Windows enseña SmartScreen), y hay que montar esa cadena de publicación |
| **B. Una línea con `uv`** | Tener `uv` (o instalarlo con otra línea) | `uvx --from ledgerblue python -m ledgerblue.runScript --scp --targetId 0x33100004 --fileName <(curl -fsSL https://…/webchain.apdu)`. `uv` trae su propio Python. `ledgerblue` necesita compilar o descargar `hidapi` y otras dependencias: suele haber paquetes hechos, pero es el punto frágil **[sin probar]** |
| **C. Una línea con Python** | Python 3 ya instalado (macOS no lo trae de serie sin las herramientas de Xcode; Windows tampoco) | `python3 -m venv … && pip install ledgerblue && python -m ledgerblue.runScript …` en un guion que la web sirve |
| **D. Un guion de Node** | Node.js, que quien opera un nodo de webchain ya tiene | Mismo código JavaScript del apartado 2 con un transporte HID de Node. Node no trae HID: haría falta `node-hid` (binario nativo), es decir, una dependencia nueva. Poco atractivo frente a la web |

Reducir al mínimo: para usuarios corrientes, **A**; para quien ya tiene Node y un nodo, la web
(apartado 2). En Linux, cualquier opción necesita además las reglas udev
(`https://raw.githubusercontent.com/LedgerHQ/udev-rules/master/add_udev_rules.sh`).

Seguridad de «pega esta línea»: la línea debe fijar la versión de `ledgerblue` y comprobar la
suma del `.apdu` antes de usarlo; y, como en la web, lo que protege de verdad al usuario es
comparar la huella que enseña el aparato con la publicada. Una línea de `curl | sh` servida por
la web tiene el mismo nivel de confianza que la propia web, no menos.

---

## 4. Qué puede saber la web por WebHID sin instalar nada

Todo con `navigator.hid` (hace falta un gesto del usuario y que elija el aparato en el diálogo
del navegador la primera vez).

### Modelo, antes de enviar nada

Fabricante USB de Ledger: `0x2c97`. El modelo va en el identificador de producto: su byte alto
(`productId >> 8`), o el identificador completo en aparatos antiguos **[comprobado]** en
`@ledgerhq/devices` 8.19.0 (`devicesList`, `identifyUSBProductId`):

| Modelo | Byte alto | Identificador antiguo | ¿Admite apps de fuera? |
| --- | --- | --- | --- |
| Nano S | `0x10` | `0x0001` | (sin soporte del SDK actual) |
| **Nano X** | `0x40` | `0x0004` | **No** |
| **Nano S Plus** | `0x50` | `0x0005` | Sí |
| Stax | `0x60` | `0x0006` | Sí |
| Flex | `0x70` | `0x0007` | Sí |
| «Nano Gen5» (Apex) | `0x80` | `0x0008` | Sí según la plantilla |

Filtro para `requestDevice`: `{ vendorId: 0x2c97 }` (la librería oficial filtra solo por
fabricante **[comprobado]**); la interfaz buena es la de `usagePage` `0xffa0`. Así la web puede
decir «tu aparato es un Nano X: no admite esta app» **antes de cualquier otro paso**.

### Estado, con órdenes que no piden nada al usuario

| Pregunta | Orden | Respuesta | Fuente |
| --- | --- | --- | --- |
| ¿Qué hay abierto? | `B0 01 00 00 00` | formato `01`, nombre y versión. En el panel el nombre es `BOLOS` y la versión es la del firmware; con nuestra app abierta, `Webchain` y `0.1.0` | **[comprobado]** en `live-common` (`getAppAndVersion.ts`, `isDashboardName.ts`), y la respuesta de nuestra app **[comprobado]** en el emulador: `01 08 "Webchain" 05 "0.1.0" 01 00 9000`. La del panel no se puede probar en el emulador |
| ¿Está bloqueado? | cualquiera | estado `0x5515` | **[comprobado]** en `@ledgerhq/errors` (`LOCKED_DEVICE`) y `ledgerblue` («Did you unlock the device?») |
| Modelo exacto y firmware (en el panel) | `E0 01 00 00 00` | `targetId` (4 bytes: `0x33100004` Nano S Plus, `0x33000004` Nano X), versión del firmware, banderas, versión del MCU | **[comprobado]** en el instalador de la plantilla y en ZKNOX `device.js` |
| Versión de nuestra app (abierta) | `E0 01 00 00 00` | 3 bytes (PROTOCOL.md) | **[comprobado]** en el emulador |
| Salir de la app abierta | `B0 A7 00 00` | vuelve al panel | **[comprobado]** en `live-common` (`quitApp.ts`); **[sin probar]** |
| Abrir nuestra app desde el panel | `E0 D8 00 00 08 "Webchain"` | el aparato **pregunta** al usuario; si la app no está instalada, da error | **[comprobado]** que la orden existe (`openApp.ts`); qué error da exactamente si no está, **[sin confirmar]** |

Atención: `E0 01 00 00` significa cosas distintas en el panel y dentro de nuestra app. La web
debe preguntar siempre primero `B0 01` y decidir según el nombre.

### ¿Está instalada la app?

- No hay una orden inocua que lo diga. La lista de apps (`E0 DE` / `E0 DF`, o la orden `0x0E` de
  `ledgerblue` dentro del canal seguro) requiere permiso del usuario en el aparato **[sin
  confirmar el detalle; `ledgerblue.listApps` abre el canal seguro, que ya pide permiso]**.
- Forma práctica: intentar abrirla con `E0 D8`. Si el usuario acepta y `B0 01` responde
  `Webchain`, está; si la orden falla, se ofrece instalarla.

### Guion de la web, con todo lo anterior

1. «Conecta tu Ledger» → `requestDevice`. Nano X → explicar que no se puede y parar. Otro modelo
   no soportado → lo mismo.
2. `B0 01`: `0x5515` → «desbloquéalo con tu PIN»; otra app abierta → «sal de la app» (o
   `B0 A7`); `Webchain` → comprobar versión y terminar («ya la tienes»).
3. En el panel: `E0 01` → firmware. Sin compilación para ese firmware → «actualiza tu Ledger» (o
   «aún no hay versión para ese firmware»).
4. Probar a abrir (`E0 D8`); si no está, instalar: enseñar la huella en la web, abrir el canal
   («acepta en tu Ledger»), barra de progreso con las 229 órdenes, «compara la huella y confirma;
   te pedirá el PIN».
5. Abrir la app y pedir la dirección de la cuenta 0 con confirmación en pantalla, comparándola
   con la de la web si el usuario usa la misma frase.

---

## Recomendación

1. Hacer primero, con el Nano S Plus del autor, la instalación manual del README
   (`ledgerblue.runScript`): confirma que la app funciona en hardware, qué firmware tiene el
   nivel de API 27 y qué pantallas salen de verdad. Sin eso, nada de lo demás está probado.
2. Después, el instalador en la web por WebHID escrito por nosotros (no copiando ZKNOX Orange,
   que no tiene licencia), compartiendo el transporte con la firma. Es viable y es lo que más se
   acerca a «muy intuitivo, sin terminal».
3. Como plan B para otros navegadores, el ejecutable de la plantilla oficial (opción A), si se
   acepta montar su publicación.
4. Decidir cómo se publica y se verifica la huella de la app antes de dárselo a usuarios: es la
   única defensa real frente a una instalación engañosa.

## Fuentes

- Documentación de Ledger para apps de dispositivo: <https://developers.ledger.com/docs/device-app/getting-started>,
  la extensión de VS Code (<https://developers.ledger.com/docs/device-app/beginner/vscode-extension>:
  «Sideloading is not available on Nano X»), la página de herramientas (Ledgerblue, Ledgerctl,
  autoridad propia) y la de funciones del sistema (canal seguro, «Custom CA»).
- Plantilla oficial: <https://github.com/LedgerHQ/app-boilerplate-rust> (commit `60dbea8`):
  `README.md` («Loading on device») y `tools/sideload/`.
- `ledgerblue` 0.1.58: <https://github.com/LedgerHQ/blue-loader-python>.
- `cargo-ledger`: <https://github.com/LedgerHQ/cargo-ledger> (commit `7b0d53e`), `src/utils.rs`.
- `ledgerctl`: <https://github.com/LedgerHQ/ledgerctl>.
- Librerías JavaScript de Ledger: `@ledgerhq/devices` 8.19.0, `@ledgerhq/errors`,
  `@ledgerhq/hw-transport-webhid`, y `ledger-live-common` (`src/hw/getAppAndVersion.ts`,
  `openApp.ts`, `quitApp.ts`, `listApps.ts`, `installApp.ts`) en
  <https://github.com/LedgerHQ/ledger-live>.
- ZKNOX Orange: <https://github.com/ZKNoxHQ/ZKNOXorange> (commit `57d0c02`).
- Guía de sideloading de Metal Blockchain (aviso «unsafe manager», solo Nano S / S Plus):
  <https://docs.metalblockchain.org/quickstart/ledger-app>.
- Guía de actualización del sistema de Ledger: <https://support.ledger.com/article/4445777839901-zd>.
- Reglas udev: <https://github.com/LedgerHQ/udev-rules>.
- Bacca: <https://github.com/darosior/ledger_installer>.

---

## Qué hay hecho en la web y qué falta para instalar desde ella

Añadido al integrar el Ledger en la web (asistente «Usar un Ledger»). Leyenda como arriba.

### Cómo queda hoy el paso de instalación

Instalación **guiada con la herramienta oficial**: la web da una sola orden para copiar, según el sistema.

- macOS y Linux: `curl -fsSL <red>/ledger-app/install.sh | sh -s -- <red> <huella>`
- Windows (PowerShell): `$red='<red>'; $huella='<huella>'; irm "$red/ledger-app/install-windows.txt" | iex`

La orden prepara un Python aparte (`~/.webchain-ledger`) con `ledgerblue` 0.1.58 (versión fija), descarga
`<red>/ledger-app/webchain.apdu`, comprueba su SHA-256 contra la huella que va en la propia orden y ejecuta
`ledgerblue.runScript --scp --targetId 0x33100004 --fileName webchain.apdu`. Con `uninstall` en lugar de la huella,
quita la app (`ledgerblue.deleteApp`).

Decisiones y por qué:

- **La app se publica como fichero estático de la web** (`root/ledger-app/webchain.apdu`, 95 KB, más `app.json` con
  versión, huella del fichero e identificador que enseña el aparato). Basta el `.apdu`: con `--targetId` no hace
  falta el ELF. Así el usuario no compila nada ni necesita Docker, y todos los nodos sirven lo mismo, porque forma
  parte del servicio root (cambia solo por votación). `ledger/publish-web.sh` lo copia tras `./build.sh`.
- **Una orden que descarga un guion servido por la red**, y no el ejecutable de la opción A de la sección 3: no
  exige montar una cadena de publicación de binarios firmados, y su nivel de confianza es el de la propia web.
- **La web no toca el aparato mientras se instala.** Las respuestas HID llegan a todos los programas que tienen el
  aparato abierto: una pregunta de la web a destiempo rompería el canal seguro de `ledgerblue`. Por eso el paso mira
  una sola vez al entrar (por si la app ya está abierta), suelta el aparato, y solo vuelve a sondear cuando el
  usuario pulsa «Ya está instalada y abierta»; entonces pasa sola al paso siguiente al ver `Webchain` con `B0 01`.
  **[razonado, sin comprobar en hardware]**

No comprobado: la orden completa contra un aparato físico; el guion de Windows no se ha ejecutado nunca; qué
enseña exactamente el aparato en cada aviso (los textos de la web lo advierten).

### Qué falta exactamente para un instalador por WebHID

El paso está aislado en `root/ledger-install.js` (interfaz `load / view / mount`, con `api.release()` y
`api.installed()`); sustituirlo es escribir otro objeto con esa forma y cambiar la última línea del fichero. El
transporte (`root/ledger-hid.js`, entramado HID de 64 bytes) ya existe y es el mismo que usa la firma. Falta:

1. **secp256k1 en el navegador** (ECDH y ECDSA): no está en WebCrypto. Hay que servir desde `root/` una copia de
   `@noble/secp256k1` (MIT, ~10 KB), sin CDN (la CSP es `default-src 'self'`), o escribirla.
2. **El canal seguro** (sección 2): `E0 04` validar `targetId`, `E0 50` nonces, `E0 51` certificados maestro y
   efímero firmados con una clave aleatoria, `E0 52` cadena del aparato, `E0 53` confirmar; derivar las claves de
   cifrado y MAC. La parte simétrica (AES-CBC, CBC-MAC de 14 bytes, vector encadenado) ya está reproducida y
   comparada byte a byte con `ledgerblue` en `research/scp-check/`; falta portarla de `node:crypto` a WebCrypto +
   noble y unirla al diálogo.
3. **Reenvío del guion**: por cada línea de `webchain.apdu`, cifrar los datos y enviar `E0 00 00 00 Lc <cifrado>`,
   descifrar la respuesta, barra de progreso (229 órdenes) y traducción de los estados de error (`0x5515`,
   `0x6D00`/`0x6E00`, `0x511F`, `0x5120`, `0x6A84`/`0x6A85`, `0x6985`).
4. **Tiempos de espera**: el aparato tarda lo que tarde el usuario en aceptar el gestor, el identificador y el PIN.
   El transporte no tiene límite de tiempo; hay que comprobar en hardware que el aparato no corta la sesión.
5. **Elegir la compilación por firmware**: leer `E0 01` en el panel (`targetId`, versión) y publicar un `.apdu` por
   nivel de API; hoy `app.json` describe uno solo (nivel 27).
6. **Abrir la app al terminar** (`E0 D8 00 00 08 "Webchain"`) y tratar la reconexión USB: al abrir una app el
   aparato se reconecta y el navegador puede pedir permiso de nuevo. La web ya lo contempla (botón «Conectar mi
   Ledger» en cuanto pierde el aparato). **[sin probar en hardware]**
7. **Un Nano S Plus físico.** El emulador Speculos no implementa el panel ni el cargador (`E0 04`…`E0 53`), así que
   nada de lo anterior se puede probar sin aparato. Es el único motivo por el que no se entrega ya.
8. **Decidir cómo se verifica el identificador de la app** por una vía ajena a la web (hoy: `app.json`, servido por
   la red, y `ledger/target/nanosplus/release/webchain.sha256` en el repositorio).

### Qué se ha probado de la integración

- `npm run test:web` (`test/ledger-web.js`): asistente y firma con un aparato **simulado** (`test/ledger-simulado.js`)
  que sustituye a `navigator.hid` y firma de verdad con la clave de `m/44'/7765'/n'/0'`.
- `node test/ledger-emulador.mjs`: la web contra la **app real en Speculos**, a través de un puente. Añade la cuenta,
  envía tokens, rechaza, firma a ciegas y, para 16 tipos de operación más, comprueba que las pantallas que la web
  anuncia son exactamente las que enseña el aparato y que las firmas pasan `verifyTx`.
- No probado: WebHID con un aparato físico (permisos, reconexión al cambiar de app, Ledger Live abierto, reglas
  udev) ni que el Nano S Plus real derive las mismas direcciones que el emulador.

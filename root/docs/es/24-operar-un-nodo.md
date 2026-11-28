# Instalar y mantener un nodo

**Para quién es:** para quien va a instalar un nodo en una máquina y a mantenerlo en marcha: las órdenes exactas, qué queda en el disco y qué hacer cuando algo cambia.

**Qué conviene haber leído antes:** [Ser validador](13-ser-validador.md), que explica qué es validar, qué se recibe y qué se arriesga. Esta página no lo repite: es la parte práctica. Para entender qué hace el nodo por dentro, [Cómo funciona la red](11-como-funciona.md).

Todo lo que sigue se hace con el programa `webchain` desde un terminal. `webchain --help` enseña todas las órdenes, y `--lang` cambia el idioma de los mensajes.

## Qué hace falta

- **Una máquina encendida de forma estable**, con conexión a Internet. El proyecto no ha publicado cifras de memoria ni de disco. Al arrancar, el nodo vuelve a ejecutar todo el libro, así que las necesidades crecen con el uso de la red.
- **Node.js 22.7 o posterior**, con `npm`.
- **`git`**, para descargar el programa y para actualizarlo a mano.
- **Un puerto al que los demás puedan llegar.** Por defecto el nodo escucha en el 8080.
- **Un dominio**, si quieres conexión segura (HTTPS). Entonces el nodo usa los puertos 80 y 443.
- **Un usuario del sistema solo para el nodo.** No es obligatorio, pero es lo prudente: el programa se actualiza solo (más abajo), y lo que instala se ejecuta con los permisos de ese usuario.

## Obtener el programa

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain --version
```

Descarga el repositorio entero, sin `--depth`. La versión de una copia de git se calcula con el número de cambios del repositorio, y una copia recortada cuenta de menos.

Dos cosas que conviene saber desde el principio:

- **El directorio del nodo.** Todo lo que el nodo guarda (claves, configuración, libro) está en un directorio. Por defecto es `.webchain`, dentro de la carpeta desde la que ejecutas la orden. Si lo quieres en otro sitio, añade `--dir <ruta>` a **todas** las órdenes. En esta página se omite.
- **El `alias` de arriba** solo vale dentro de la carpeta del programa y en esa sesión del terminal.

## Unirse a una red que ya existe

```sh
webchain join https://a-node-of-the-network.example --url https://your-node.example
```

`join` pide a ese nodo los datos de inicio de la red, crea la clave de tu nodo y deja preparado el directorio. No arranca nada. Al terminar muestra **la dirección del nodo** (empieza por `w`): es su identidad, y es a esa dirección a la que se aporta stake.

| Opción | Para qué |
| --- | --- |
| `--url <dirección>` | La dirección pública por la que los demás llegarán a tu nodo. Si no la das, queda `http://localhost:<puerto>`, que solo sirve para pruebas en la misma máquina. |
| `--port <número>` | El puerto en el que escucha. Por defecto, 8080. |
| `--dir <ruta>` | El directorio del nodo. Por defecto, `.webchain`. |

## Crear una red nueva

Solo si lo que quieres es una red **tuya**, aparte, por ejemplo para probar. Crear una red propia no da tokens ni stake de ninguna otra.

```sh
webchain init --token "Credit" --symbol CRED
```

`init` crea el inicio de la red, el primer nodo (que ya valida) y la **wallet fundadora**, que nace con todos los tokens.

| Opción | Para qué |
| --- | --- |
| `--token "<nombre>"` | Nombre del token. |
| `--symbol <SÍMBOLO>` | Su símbolo: de 2 a 8 letras o cifras. |
| `--supply <cantidad>` | Con cuántos tokens nace la red. Por defecto, 100000000. |
| `--stake <cantidad>` | Cuántos de ellos nacen en stake en el primer nodo. Por defecto, el mínimo para validar con el que nace la red. |
| `--port`, `--url`, `--dir` | Igual que en `join`. |

La wallet fundadora decide sola al principio: todo el stake inicial es suyo. Una vez arrancada la red, el nodo no la necesita. Guarda su clave fuera de la máquina (`webchain wallet export founder`) y retira de ella el fichero `wallets/founder.json`.

## Qué queda en el directorio del nodo

| Fichero o carpeta | Qué es |
| --- | --- |
| `node.json` | La clave del nodo, cifrada con tu contraseña. Con ella firma los bloques. |
| `wallets/` | Otras wallets guardadas en este directorio, cifradas igual. Con `init`, aquí está `founder.json`. |
| `config.json` | La configuración de **este** nodo: puerto, dirección, nodos que conoce, actualización automática, HTTPS y lista local de bloqueo. |
| `genesis.json` | El inicio de la red. Es igual en todos los nodos de la misma red. |
| `blocks.jsonl` | El libro: un bloque por línea, con sus firmas. |
| `blobs/` | Los ficheros de las aplicaciones publicadas. |
| `votes.log` | Lo que este nodo ha firmado. Le impide firmar dos veces lo mismo. |
| `lock.<n>` | Señala que hay un nodo en marcha con este directorio. Lo gestiona el programa. |
| `node.log` | El registro del nodo cuando corre en segundo plano. |
| `software/` | Las versiones instaladas por la actualización automática. |
| `certs/` | Los certificados de HTTPS, si lo activas. |
| `repair.json` | Solo si el nodo tuvo que repararse tras quedarse solo en una rama. |

Las claves, la configuración y el libro se crean legibles solo para el usuario que ejecuta el nodo.

## La contraseña de las claves

La primera vez que creas una clave en un directorio (`init`, `join` o `wallet new`), el programa te pide **elegir una contraseña**: dos veces, sin mostrar lo que tecleas, y de 8 caracteres o más. Con ella se cifran todas las claves privadas de ese directorio. En disco solo queda legible la dirección.

Se vuelve a pedir cada vez que hace falta una clave: para arrancar el nodo, para firmar una operación y para exportar una clave. El nodo tiene su clave en memoria solo mientras está en marcha.

**Una contraseña olvidada no se puede recuperar.** Guárdala en un sitio seguro, fuera de la máquina.

El programa la busca por este orden:

1. en el fichero que indiques con `--password-file <fichero>`;
2. en la variable de entorno `WEBCHAIN_PASSWORD`;
3. preguntándola en el terminal.

```sh
webchain start --password-file /etc/webchain/password.txt
```

**Arrancar sin nadie delante.** Un nodo que arranca solo (tras un reinicio de la máquina, por ejemplo) necesita la contraseña de algún sitio, y solo hay esas dos formas: el fichero o la variable. Las claves son entonces tan seguras como ese sitio. Que solo pueda leerlo el usuario del nodo o el administrador, y mejor el almacén de secretos de tu sistema que un fichero al lado de las claves.

**Cambiarla:**

```sh
webchain password
```

Pide la actual y la nueva (dos veces). Vuelve a cifrar todas las claves del directorio, todas o ninguna: si se interrumpe, la orden siguiente termina el cambio o deja todas con la contraseña anterior. Para hacerlo sin terminal, la nueva se pasa en la variable `WEBCHAIN_NEW_PASSWORD`. Un nodo en marcha sigue funcionando; la contraseña nueva hará falta la próxima vez que arranque, así que cámbiala también donde la tengas guardada para el arranque.

## Arrancar, parar y mirar

```sh
webchain start               # foreground: stops with Ctrl+C or when you close the terminal
webchain start --detach      # background: asks for the password, starts the node and returns
webchain stop                # asks the background node to stop
webchain restart             # stops it and starts it again in the background
webchain logs                # the last 40 lines of <dir>/node.log
webchain logs --lines 200
webchain status              # chain, last block, validators, known nodes, token
```

- **`start`** deja el nodo en primer plano y escribe en el terminal lo que va anotando. Con `--port` o `--url` cambia el puerto o la dirección, y el cambio queda guardado.
- **`start --detach`** lo deja en segundo plano. La contraseña pasa al nodo en memoria: no se escribe en el disco. Lo que anota va a `node.log`.
- **`stop` y `restart` le piden al nodo que pare**; no matan ningún proceso. Si en el directorio hay un proceso que podría ser el nodo pero no responde como tal, no paran nada, no arrancan nada y te lo dicen. `restart` comprueba la contraseña antes de parar, y si el nodo no estaba en marcha, lo arranca.
- **`status`** pregunta al nodo de este directorio. Con `--node <dirección>` pregunta a otro.
- **Mientras recarga el libro, el nodo todavía no contesta.** Nada más arrancar, `status` puede decir que no hay conexión, y `stop` que el proceso no responde. Espera y repite.

Solo puede haber un nodo en marcha por directorio. Un segundo arranque se niega y lo dice.

### Qué es el lanzador

`webchain start` no es el nodo: es un **lanzador** pequeño que arranca el nodo como proceso hijo. Hace cuatro cosas:

1. Elige qué programa arrancar: la versión instalada por la actualización automática, si es más nueva que el programa desde el que lo lanzas; si no, ese.
2. Le pasa la contraseña al nodo en cada arranque, sin dejarla en el disco ni a la vista de otros procesos.
3. Vuelve a arrancarlo cuando el nodo termina pidiéndolo: porque ha instalado una versión nueva, o porque se ha reparado tras quedarse solo en una rama.
4. Vuelve a la versión anterior si una versión instalada no arranca (más abajo).

**No es un supervisor.** Si el nodo muere por su cuenta, el lanzador termina con él y nadie lo vuelve a arrancar.

### Tras un corte o un reinicio de la máquina

Un nodo arrancado a mano (`start` o `start --detach`) **no vuelve solo**. Hay que arrancarlo otra vez y dar la contraseña.

Al arrancar, el nodo vuelve a ejecutar el libro que tiene en disco, pide a los demás los bloques que le faltan y sigue. Lo que ya había firmado está en `votes.log`, y no lo firma dos veces. Si `votes.log` existe y no se puede leer, el nodo no arranca: no lo borres sin saber hasta qué bloque firmó.

Un caso raro: tras un apagón, el sistema puede haber dado el número de proceso del nodo muerto a otro programa. El nodo, ante la duda, no arranca, y te dice qué fichero `lock.<n>` borrar. Bórralo solo si estás seguro de que no hay ningún nodo en marcha con ese directorio.

El nodo también se detiene a propósito en algunos casos, y lo anota: si no puede escribir en el disco, o si la red ha pasado a una versión de protocolo que tu programa no conoce (entonces deja de proponer y de firmar hasta que lo actualices).

### Que lo arranque el sistema

Para un nodo estable, deja que lo arranque y lo vigile el sistema. Con systemd:

```ini
# /etc/systemd/system/webchain.service
[Unit]
Description=webchain node
After=network-online.target

[Service]
User=webchain
WorkingDirectory=/home/webchain/webchain
ExecStart=/usr/bin/node bin/webchain.js start --dir /home/webchain/.webchain
EnvironmentFile=/etc/webchain/password.env
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

```sh
sudo systemctl enable --now webchain     # start now and at every boot
sudo systemctl restart webchain
sudo systemctl stop webchain
journalctl -u webchain -f                # follow the log
```

`/etc/webchain/password.env` tiene una sola línea, `WEBCHAIN_PASSWORD=…`, y solo debe poder leerla el administrador (`chmod 600`).

Para un mismo directorio, usa systemd **o** `--detach`, no los dos. Con systemd, para parar y reiniciar usa `systemctl`, y para leer el registro, `journalctl`.

## HTTPS

```sh
webchain https your-node.example
webchain restart
```

La primera orden solo cambia la configuración; vale desde el siguiente arranque. A partir de ahí el nodo escucha en el puerto 80 (HTTP) y en el 443 (HTTPS), su dirección pasa a ser `https://your-node.example`, y pide y renueva solo los certificados a Let’s Encrypt. Al activarlo aceptas las condiciones de Let’s Encrypt.

Qué hace falta **antes**:

- **DNS.** El dominio tiene que apuntar a la máquina del nodo. La autoridad de certificación comprueba el nombre llegando al nodo por el puerto 80.
- **Puertos.** El 80 y el 443 tienen que estar abiertos desde Internet. En la mayoría de sistemas, los puertos por debajo del 1024 exigen permisos especiales: tenlo en cuenta si el nodo corre con un usuario dedicado.

Variantes:

```sh
webchain https www.example.com example.com             # several names: the first is the main address
webchain https your-node.example --email you@example.com   # contact address for the certificate authority
webchain https your-node.example --proxy               # keep the node on its port, behind a reverse proxy (Caddy)
```

- Con varios nombres, todos tienen que apuntar a la máquina. Repetir la orden sustituye la lista.
- Con `--proxy` el nodo no pide certificados: la orden escribe un fichero `Caddyfile` en el directorio del nodo, y es Caddy, puesto delante, quien atiende los puertos 80 y 443.

El nodo pide además el certificado de cada dominio propio que alguien haya alquilado en la red, esté comprobado y apunte por DNS a tu nodo. No tienes que hacer nada para ello.

## Validar

Tu nodo sirve la red desde que arranca. Para que además **valide**, su dirección tiene que reunir el mínimo de stake: ahora mismo, {{tokens:minStake}}.

Aportar stake es una operación que firma **quien tiene los tokens**, no el nodo. Se hace desde la web, o desde un terminal con una wallet guardada en ese directorio:

```sh
webchain stake <node-address> <amount> --from <alias>
webchain transfer <node-address> <amount> --from <alias>     # a small free balance for the node's own fees
```

La segunda orden envía saldo libre a la wallet del nodo. Lo necesita para lo que firma por su cuenta (cada comprobación de un dominio necesita libres {{maxfee:transfer}}) y para publicar su declaración.

Tres cosas que tiene que tener presentes quien mantiene un validador. El detalle está en [Ser validador](13-ser-validador.md):

- **Si el nodo no firma**, no hay penalización y nadie lo aparta. Pero su stake no rinde, no propone bloques, y sigue contando para los dos tercios que hacen falta: con bastantes nodos caídos, la red se detiene. La web lo enseña en **Red**, y avisa a quienes le aportaron stake.
- **La doble firma se penaliza**: se destruye una parte del stake del nodo (ahora mismo, el {{param:slashPct}} %), también del que aportaron otros. Casi siempre es un descuido, y hay dos que evitar:
  - **Nunca dos nodos con la misma clave.** No arranques una copia del directorio en otra máquina mientras el original sigue en marcha. Para mudar un nodo: para el antiguo, copia el directorio entero, comprueba que el antiguo no va a volver a arrancar solo, y arranca el nuevo.
  - **Nunca restaures un `votes.log` antiguo** en un validador. El nodo podría volver a firmar algo que ya firmó.
- **La clave del nodo está en la máquina**, porque firma con ella. Protege la máquina y la contraseña.

## Actualizaciones

### Automática

`init` y `join` la dejan **encendida**. El nodo instala solo las versiones que publique la wallet que el stake haya autorizado por votación. Si la red no ha autorizado ninguna, nadie puede publicar y cada nodo se actualiza a mano.

```sh
webchain autoupdate status     # the setting, the running version, the authorised wallet, the latest release
webchain autoupdate off        # this node is updated by hand from now on
webchain autoupdate on
```

`on` y `off` valen al momento, también con el nodo en marcha, sin reiniciarlo. Es un ajuste de tu nodo: nadie más lo decide.

Cómo ocurre:

1. El nodo ve en el libro una versión más nueva que la suya, firmada por la wallet autorizada, y espera el plazo que la red haya fijado.
2. La instala en una carpeta propia, `software/<huella>/`, dentro del directorio del nodo. No toca el programa en marcha ni tu copia de git.
3. Comprueba que la versión nueva arranca lo mínimo, espera un tiempo al azar (para que no reinicien todos los nodos a la vez) y termina. El lanzador arranca la nueva.

Qué necesita la máquina:

- **Que el nodo se haya arrancado con `webchain start`** (directamente, con `--detach` o desde systemd): es el lanzador quien arranca la versión nueva.
- **`npm` y acceso al registro de paquetes**, cuando una versión cambia sus dependencias.
- **Espacio en disco** para dos versiones: se conservan la vigente y la anterior, y las más antiguas se borran.

**Antes de dejarla encendida**, lee el riesgo en [Cómo funciona la red](11-como-funciona.md) y en [Ser validador](13-ser-validador.md): quien controle la wallet autorizada ejecuta código en tu máquina, con los permisos del usuario del nodo.

### Vuelta atrás

Es automática y cubre un solo caso: que la versión nueva **no arranque**. Si una versión instalada muere tres veces seguidas antes de llevar un minuto en marcha, el lanzador la apunta como fallida (`software/bad.json`), vuelve a la anterior y sigue. Ese nodo no la instala otra vez.

Si la anterior tampoco arranca, el fallo no es de la versión (un puerto ocupado, el disco lleno): el lanzador retira la marca, lo anota y termina, para que lo mires tú.

No cubre una versión que arranca y se comporta mal. Y `autoupdate off` evita que se instalen versiones nuevas, pero no desinstala la que ya está: sigue siendo la que arranca mientras sea más nueva que tu copia del programa.

### A mano

```sh
git pull && npm ci
webchain restart                 # or: sudo systemctl restart webchain
```

Si mantienes varios nodos, actualízalos de uno en uno. El lanzador es la única pieza que no se actualiza sola: cambia cuando actualizas a mano.

### Las versiones de protocolo tienen fecha

Cuando la red aprueba una versión de protocolo nueva, entra en vigor pasado un plazo desde la aprobación: ahora mismo, {{param:protocolHours}} horas, o {{param:protocolUrgentHours}} si se aprobó como urgente. Son ajustes de la red y pueden valer 0; entonces rige desde el bloque siguiente. La fecha exacta se ve en **Red → Gobierno**. Tu nodo tiene que estar actualizado antes. Si no, deja de proponer y de firmar hasta que lo actualices, y lo anota en su registro.

## Tu declaración

Quien mantiene un nodo entrega desde su máquina lo que aloja la red. La declaración es un texto tuyo, público, que dice **bajo qué ley operas, a qué te comprometes y cómo avisarte de un contenido**. Sirve para que quien encuentre algo ilícito sepa a quién escribir.

Se escribe en un fichero de texto, con los párrafos separados por una línea en blanco, y se publica con:

```sh
webchain statement statement.txt
webchain statement --remove          # withdraws it
```

- La firma la wallet del nodo, y paga la comisión: necesita saldo libre.
- Solo puede publicarla un nodo que haya propuesto al menos un bloque.
- Con las reglas actuales, el texto tiene que tener al menos 40 caracteres. Uno largo se publica en varias operaciones, hasta 8, y cada una paga su comisión, que incluye lo que ocupa ese trozo de texto.
- Publicar otra vez sustituye la anterior.

También se puede publicar desde la web, en la página **Legal**, con la wallet del nodo.

**Dónde se ve:** al principio de la página **Legal**, para quien entra por tu nodo.

## Retirar un contenido solo en tu nodo

Puedes hacer que **tu** nodo deje de servir un contenido concreto, tú solo y sin esperar a ninguna votación: porque te lo exige una autoridad, porque alguien te ha avisado o porque lo has visto tú. Cuándo procede y por qué existe esta vía está en [Por qué existe y qué defiende](10-valores.md) y en [Libertades y límites](10b-libertades-y-limites.md).

**Cómo se añade.** Edita `config.json`, en el directorio del nodo, y añade la lista `block`:

```json
"block": [
  "service:<app id>",
  "record:<store id>:<key>",
  "name:<name>",
  "domain:<domain>",
  "tx:<operation hash>"
]
```

Cada entrada tiene una de esas cinco formas: una aplicación, un dato de un almacén, un nombre, un dominio o el contenido de una operación. Pon solo las que necesites. El fichero tiene que seguir siendo JSON válido: si no lo es, el nodo no arranca y anota por qué.

**Hay que reiniciar.** El nodo lee la lista al arrancar:

```sh
webchain restart
curl http://localhost:8080/_/api/hidden      # "local" lists what this node blocks on its own
```

**Qué alcanza:**

- Tu nodo deja de servir ese contenido en la web y en las consultas normales. Una aplicación bloqueada responde con una página que dice que se ha retirado; un dato bloqueado llega sin valor.
- Es público: la lista se ve en **Red → Retiradas**, en tu nodo, como bloqueado solo en ese nodo.

**Qué no alcanza:**

- **Los demás nodos lo siguen sirviendo.** Para retirarlo de toda la red hace falta una votación.
- **No borra nada.** El contenido sigue en tu copia del libro, y esa copia se entrega entera a cualquier nodo que la pide para ponerse al día.
- **El programa no vigila el contenido por ti.** Te enteras porque alguien te avisa o porque te lo exige una autoridad.

Si lo que hay que retirar son datos personales, los límites del borrado están en [Datos personales](16-datos-personales.md).

## Copias de seguridad

**Qué guardar:**

| Qué | Por qué |
| --- | --- |
| `node.json` y la contraseña (por separado) | Es la identidad del nodo. Sin ella, el stake aportado a esa dirección queda en un nodo que no puede firmar. |
| `wallets/` | Las demás claves del directorio. |
| `config.json` | Tu configuración: dirección, HTTPS, lista de bloqueo. |
| `genesis.json` | El inicio de la red. También se puede volver a pedir a otro nodo con `join`. |

El libro (`blocks.jsonl`, `blobs/`) se puede volver a descargar de los demás nodos, si los hay. En una red de un solo nodo, la única copia es la tuya. `certs/`, `software/`, `node.log` y `lock.<n>` no hace falta guardarlos.

**Qué no hacer:**

- **No copies el directorio con el nodo en marcha.** El libro y `votes.log` se están escribiendo, y la copia puede quedar a medias. Para el nodo, copia y arranca.
- **No restaures un `votes.log` antiguo** en un validador, ni arranques la copia mientras el original funciona. Las dos cosas llevan a la doble firma.
- **No guardes la contraseña junto a la copia.** Las claves van cifradas: quien consiga la copia sin la contraseña no las tiene.

## Las wallets del nodo

El directorio del nodo puede guardar más wallets, además de la del nodo. Sirven para firmar operaciones desde el terminal con `--from <alias>`.

```sh
webchain wallet new <alias>          # creates a wallet and prints its address
webchain wallet list                 # every wallet in this directory, with balance and stake
webchain wallet export <alias>       # prints the private key (asks for the password)
webchain wallet export node          # this node's key
webchain wallet import <alias>       # stores an existing private key, read from standard input
```

- El alias admite letras, cifras, `-` y `_`.
- `wallet import` nunca recibe la clave como argumento: quedaría a la vista en el historial y en la lista de procesos. La lee de la entrada estándar o de la variable `WEBCHAIN_IMPORT_KEY`.
- `wallet export` enseña la clave en pantalla. Quien la tenga controla la wallet. Hazlo en una máquina de confianza y limpia el terminal después.
- Si no indicas `--from`, las órdenes que firman usan la wallet `founder`, que solo existe en el directorio donde se creó la red.
- `wallet list` necesita que el nodo esté en marcha, porque le pregunta los saldos.

No dejes en el servidor más claves de las que el nodo necesita.

## Órdenes útiles

| Orden | Para qué |
| --- | --- |
| `webchain join <url>` | Preparar un nodo para una red que ya existe. |
| `webchain init` | Crear una red nueva. |
| `webchain start` | Arrancar el nodo en primer plano. |
| `webchain start --detach` | Arrancarlo en segundo plano. |
| `webchain stop` | Pedirle que pare. |
| `webchain restart` | Pararlo y arrancarlo otra vez en segundo plano. |
| `webchain logs --lines 200` | Ver las últimas líneas del registro. |
| `webchain status` | Ver el último bloque y cuántos validadores y nodos conocidos hay. |
| `webchain password` | Cambiar la contraseña de las claves. |
| `webchain https <dominio>` | Activar HTTPS con certificados automáticos. |
| `webchain stake <nodo> <cantidad>` | Aportar stake a un nodo. |
| `webchain transfer <dirección> <cantidad>` | Enviar tokens, por ejemplo saldo libre al nodo. |
| `webchain autoupdate status` | Ver la versión en marcha y si la actualización automática está encendida. |
| `webchain autoupdate on` / `off` | Encenderla o apagarla en este nodo. |
| `webchain statement <fichero>` | Publicar tu declaración. |
| `webchain wallet new` / `list` / `export` / `import` | Gestionar las wallets del directorio. |
| `webchain --version` | Ver la versión del programa. |
| `webchain --help` | Ver todas las órdenes. |

**Siguiente:** [`llms.txt`](../llms.txt), el resumen compacto en inglés para agentes de IA. Y si quieres volver al principio: [Qué es webchain](01-que-es.md).

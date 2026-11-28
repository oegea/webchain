# Instalar e manter un nodo

**Para quen é:** para quen vai instalar un nodo nunha máquina e mantelo en marcha: as ordes exactas, que queda no disco e que facer cando algo cambia.

**Que convén ter lido antes:** [Ser validador](13-ser-validador.md), que explica que é validar, que se recibe e que se arrisca. Esta páxina non o repite: é a parte práctica. Para entender que fai o nodo por dentro, [Como funciona a rede](11-como-funciona.md).

Todo o que segue faise co programa `webchain` desde un terminal. `webchain --help` mostra todas as ordes, e `--lang` cambia o idioma das mensaxes.

## Que fai falta

- **Unha máquina acesa de forma estable**, con conexión a Internet. O proxecto non publicou cifras de memoria nin de disco. Ao arrincar, o nodo volve executar todo o libro, así que as necesidades medran co uso da rede.
- **Node.js 22.7 ou posterior**, con `npm`.
- **`git`**, para descargar o programa e para actualizalo á man.
- **Un porto ao que os demais poidan chegar.** Por defecto o nodo escoita no 8080.
- **Un dominio**, se queres conexión segura (HTTPS). Entón o nodo usa os portos 80 e 443.
- **Un usuario do sistema só para o nodo.** Non é obrigatorio, pero é o prudente: o programa actualízase só (máis abaixo), e o que instala execútase cos permisos dese usuario.

## Obter o programa

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain --version
```

Descarga o repositorio enteiro, sen `--depth`. A versión dunha copia de git calcúlase co número de cambios do repositorio, e unha copia recortada conta de menos.

Dúas cousas que convén saber desde o principio:

- **O directorio do nodo.** Todo o que o nodo garda (chaves, configuración, libro) está nun directorio. Por defecto é `.webchain`, dentro do cartafol desde o que executas a orde. Se o queres noutro sitio, engade `--dir <ruta>` a **todas** as ordes. Nesta páxina omítese.
- **O `alias` de arriba** só vale dentro do cartafol do programa e nesa sesión do terminal.

## Unirse a unha rede que xa existe

```sh
webchain join https://a-node-of-the-network.example --url https://your-node.example
```

`join` pídelle a ese nodo os datos de inicio da rede, crea a chave do teu nodo e deixa preparado o directorio. Non arrinca nada. Ao rematar mostra **o enderezo do nodo** (empeza por `w`): é a súa identidade, e é a ese enderezo ao que se achega stake.

| Opción | Para que |
| --- | --- |
| `--url <dirección>` | O enderezo público polo que os demais chegarán ao teu nodo. Se non o dás, queda `http://localhost:<puerto>`, que só serve para probas na mesma máquina. |
| `--port <número>` | O porto no que escoita. Por defecto, 8080. |
| `--dir <ruta>` | O directorio do nodo. Por defecto, `.webchain`. |

## Crear unha rede nova

Só se o que queres é unha rede **túa**, á parte, por exemplo para probar. Crear unha rede propia non dá tokens nin stake de ningunha outra.

```sh
webchain init --token "Credit" --symbol CRED
```

`init` crea o inicio da rede, o primeiro nodo (que xa valida) e a **wallet fundadora**, que nace con todos os tokens.

| Opción | Para que |
| --- | --- |
| `--token "<nombre>"` | Nome do token. |
| `--symbol <SÍMBOLO>` | O seu símbolo: de 2 a 8 letras ou cifras. |
| `--supply <cantidad>` | Con cantos tokens nace a rede. Por defecto, 100000000. |
| `--stake <cantidad>` | Cantos deles nacen en stake no primeiro nodo. Por defecto, o mínimo para validar co que nace a rede. |
| `--port`, `--url`, `--dir` | Igual que en `join`. |

A wallet fundadora decide soa ao principio: todo o stake inicial é seu. Unha vez arrincada a rede, o nodo non a precisa. Garda a súa chave fóra da máquina (`webchain wallet export founder`) e retira dela o ficheiro `wallets/founder.json`.

## Que queda no directorio do nodo

| Ficheiro ou cartafol | Que é |
| --- | --- |
| `node.json` | A chave do nodo, cifrada co teu contrasinal. Con ela asina os bloques. |
| `wallets/` | Outras wallets gardadas neste directorio, cifradas igual. Con `init`, aquí está `founder.json`. |
| `config.json` | A configuración **deste** nodo: porto, enderezo, nodos que coñece, actualización automática, HTTPS e lista local de bloqueo. |
| `genesis.json` | O inicio da rede. É igual en todos os nodos da mesma rede. |
| `blocks.jsonl` | O libro: un bloque por liña, coas súas sinaturas. |
| `blobs/` | Os ficheiros das aplicacións publicadas. |
| `votes.log` | O que este nodo asinou. Impídelle asinar dúas veces o mesmo. |
| `lock.<n>` | Sinala que hai un nodo en marcha con este directorio. Xestiónao o programa. |
| `node.log` | O rexistro do nodo cando corre en segundo plano. |
| `software/` | As versións instaladas pola actualización automática. |
| `certs/` | Os certificados de HTTPS, se o activas. |
| `repair.json` | Só se o nodo tivo que repararse tras quedar só nunha rama. |

As chaves, a configuración e o libro créanse lexibles só para o usuario que executa o nodo.

## O contrasinal das chaves

A primeira vez que creas unha chave nun directorio (`init`, `join` ou `wallet new`), o programa pídeche **escoller un contrasinal**: dúas veces, sen mostrar o que tecleas, e de 8 caracteres ou máis. Con el cífranse todas as chaves privadas dese directorio. No disco só queda lexible o enderezo.

Vólvese pedir cada vez que fai falta unha chave: para arrincar o nodo, para asinar unha operación e para exportar unha chave. O nodo ten a súa chave en memoria só mentres está en marcha.

**Un contrasinal esquecido non se pode recuperar.** Gárdao nun sitio seguro, fóra da máquina.

O programa búscao por esta orde:

1. no ficheiro que indiques con `--password-file <fichero>`;
2. na variable de contorno `WEBCHAIN_PASSWORD`;
3. preguntándoo no terminal.

```sh
webchain start --password-file /etc/webchain/password.txt
```

**Arrincar sen ninguén diante.** Un nodo que arrinca só (tras un reinicio da máquina, por exemplo) precisa o contrasinal dalgún sitio, e só hai esas dúas formas: o ficheiro ou a variable. As chaves son entón tan seguras como ese sitio. Que só poida lelo o usuario do nodo ou o administrador, e mellor o almacén de segredos do teu sistema que un ficheiro ao lado das chaves.

**Cambialo:**

```sh
webchain password
```

Pide o actual e o novo (dúas veces). Volve cifrar todas as chaves do directorio, todas ou ningunha: se se interrompe, a orde seguinte remata o cambio ou deixa todas co contrasinal anterior. Para facelo sen terminal, o novo pásase na variable `WEBCHAIN_NEW_PASSWORD`. Un nodo en marcha segue funcionando; o contrasinal novo fará falta a próxima vez que arrinque, así que cámbiao tamén onde o teñas gardado para o arrinque.

## Arrincar, parar e mirar

```sh
webchain start               # foreground: stops with Ctrl+C or when you close the terminal
webchain start --detach      # background: asks for the password, starts the node and returns
webchain stop                # asks the background node to stop
webchain restart             # stops it and starts it again in the background
webchain logs                # the last 40 lines of <dir>/node.log
webchain logs --lines 200
webchain status              # chain, last block, validators, known nodes, token
```

- **`start`** deixa o nodo en primeiro plano e escribe no terminal o que vai anotando. Con `--port` ou `--url` cambia o porto ou o enderezo, e o cambio queda gardado.
- **`start --detach`** déixao en segundo plano. O contrasinal pasa ao nodo en memoria: non se escribe no disco. O que anota vai a `node.log`.
- **`stop` e `restart` pídenlle ao nodo que pare**; non matan ningún proceso. Se no directorio hai un proceso que podería ser o nodo pero non responde como tal, non paran nada, non arrincan nada e dincho. `restart` comproba o contrasinal antes de parar, e se o nodo non estaba en marcha, arríncao.
- **`status`** pregunta ao nodo deste directorio. Con `--node <dirección>` pregunta a outro.
- **Mentres recarga o libro, o nodo aínda non contesta.** Acabado de arrincar, `status` pode dicir que non hai conexión, e `stop` que o proceso non responde. Agarda e repite.

Só pode haber un nodo en marcha por directorio. Un segundo arrinque négase e dio.

### Que é o lanzador

`webchain start` non é o nodo: é un **lanzador** pequeno que arrinca o nodo como proceso fillo. Fai catro cousas:

1. Escolle que programa arrincar: a versión instalada pola actualización automática, se é máis nova ca o programa desde o que o lanzas; se non, ese.
2. Pásalle o contrasinal ao nodo en cada arrinque, sen deixalo no disco nin á vista doutros procesos.
3. Volve arrincalo cando o nodo remata pedíndoo: porque instalou unha versión nova, ou porque se reparou tras quedar só nunha rama.
4. Volve á versión anterior se unha versión instalada non arrinca (máis abaixo).

**Non é un supervisor.** Se o nodo morre pola súa conta, o lanzador remata con el e ninguén o volve arrincar.

### Tras un corte ou un reinicio da máquina

Un nodo arrincado á man (`start` ou `start --detach`) **non volve só**. Hai que arrincalo outra vez e dar o contrasinal.

Ao arrincar, o nodo volve executar o libro que ten no disco, pídelles aos demais os bloques que lle faltan e segue. O que xa asinara está en `votes.log`, e non o asina dúas veces. Se `votes.log` existe e non se pode ler, o nodo non arrinca: non o borres sen saber ata que bloque asinou.

Un caso raro: tras un apagamento, o sistema pode terlle dado o número de proceso do nodo morto a outro programa. O nodo, ante a dúbida, non arrinca, e diche que ficheiro `lock.<n>` borrar. Bórrao só se estás seguro de que non hai ningún nodo en marcha con ese directorio.

O nodo tamén se detén á mantenta nalgúns casos, e anótao: se non pode escribir no disco, ou se a rede pasou a unha versión de protocolo que o teu programa non coñece (entón deixa de propoñer e de asinar ata que o actualices).

### Que o arrinque o sistema

Para un nodo estable, deixa que o arrinque e o vixíe o sistema. Con systemd:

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

`/etc/webchain/password.env` ten unha soa liña, `WEBCHAIN_PASSWORD=…`, e só debe poder lela o administrador (`chmod 600`).

Para un mesmo directorio, usa systemd **ou** `--detach`, non os dous. Con systemd, para parar e reiniciar usa `systemctl`, e para ler o rexistro, `journalctl`.

## HTTPS

```sh
webchain https your-node.example
webchain restart
```

A primeira orde só cambia a configuración; vale desde o seguinte arrinque. A partir de aí o nodo escoita no porto 80 (HTTP) e no 443 (HTTPS), o seu enderezo pasa a ser `https://your-node.example`, e pide e renova só os certificados a Let’s Encrypt. Ao activalo aceptas as condicións de Let’s Encrypt.

Que fai falta **antes**:

- **DNS.** O dominio ten que apuntar á máquina do nodo. A autoridade de certificación comproba o nome chegando ao nodo polo porto 80.
- **Portos.** O 80 e o 443 teñen que estar abertos desde Internet. Na maioría de sistemas, os portos por debaixo do 1024 esixen permisos especiais: teno en conta se o nodo corre cun usuario dedicado.

Variantes:

```sh
webchain https www.example.com example.com             # several names: the first is the main address
webchain https your-node.example --email you@example.com   # contact address for the certificate authority
webchain https your-node.example --proxy               # keep the node on its port, behind a reverse proxy (Caddy)
```

- Con varios nomes, todos teñen que apuntar á máquina. Repetir a orde substitúe a lista.
- Con `--proxy` o nodo non pide certificados: a orde escribe un ficheiro `Caddyfile` no directorio do nodo, e é Caddy, posto diante, quen atende os portos 80 e 443.

O nodo pide ademais o certificado de cada dominio propio que alguén alugase na rede, estea comprobado e apunte por DNS ao teu nodo. Non tes que facer nada para iso.

## Validar

O teu nodo serve a rede desde que arrinca. Para que ademais **valide**, o seu enderezo ten que reunir o mínimo de stake: agora mesmo, {{tokens:minStake}}.

Achegar stake é unha operación que asina **quen ten os tokens**, non o nodo. Faise desde a web, ou desde un terminal cunha wallet gardada nese directorio:

```sh
webchain stake <node-address> <amount> --from <alias>
webchain transfer <node-address> <amount> --from <alias>     # a small free balance for the node's own fees
```

A segunda orde envía saldo libre á wallet do nodo. Precísao para o que asina pola súa conta (cada comprobación dun dominio precisa libres {{maxfee:transfer}}) e para publicar a súa declaración.

Tres cousas que ten que ter presentes quen mantén un validador. O detalle está en [Ser validador](13-ser-validador.md):

- **Se o nodo non asina**, non hai penalización e ninguén o aparta. Pero o seu stake non rende, non propón bloques, e segue contando para os dous terzos que fan falta: con bastantes nodos caídos, a rede detense. A web móstrao en **Rede**, e avisa a quen lle achegou stake.
- **A dobre sinatura penalízase**: destrúese unha parte do stake do nodo (agora mesmo, o {{param:slashPct}} %), tamén do que achegaron outros. Case sempre é un descoido, e hai dous que evitar:
  - **Nunca dous nodos coa mesma chave.** Non arrinques unha copia do directorio noutra máquina mentres o orixinal segue en marcha. Para mudar un nodo: para o antigo, copia o directorio enteiro, comproba que o antigo non vai volver arrincar só, e arrinca o novo.
  - **Nunca restaures un `votes.log` antigo** nun validador. O nodo podería volver asinar algo que xa asinou.
- **A chave do nodo está na máquina**, porque asina con ela. Protexe a máquina e o contrasinal.

## Actualizacións

### Automática

`init` e `join` déixana **acesa**. O nodo instala só as versións que publique a wallet que o stake autorizase por votación. Se a rede non autorizou ningunha, ninguén pode publicar e cada nodo actualízase á man.

```sh
webchain autoupdate status     # the setting, the running version, the authorised wallet, the latest release
webchain autoupdate off        # this node is updated by hand from now on
webchain autoupdate on
```

`on` e `off` valen no momento, tamén co nodo en marcha, sen reinicialo. É un axuste do teu nodo: ninguén máis o decide.

Como ocorre:

1. O nodo ve no libro unha versión máis nova ca a súa, asinada pola wallet autorizada, e agarda o prazo que a rede fixase.
2. Instálaa nun cartafol propio, `software/<huella>/`, dentro do directorio do nodo. Non toca o programa en marcha nin a túa copia de git.
3. Comproba que a versión nova arrinca o mínimo, agarda un tempo ao chou (para que non reinicien todos os nodos á vez) e remata. O lanzador arrinca a nova.

Que precisa a máquina:

- **Que o nodo se arrincase con `webchain start`** (directamente, con `--detach` ou desde systemd): é o lanzador quen arrinca a versión nova.
- **`npm` e acceso ao rexistro de paquetes**, cando unha versión cambia as súas dependencias.
- **Espazo en disco** para dúas versións: consérvanse a vixente e a anterior, e as máis antigas bórranse.

**Antes de deixala acesa**, le o risco en [Como funciona a rede](11-como-funciona.md) e en [Ser validador](13-ser-validador.md): quen controle a wallet autorizada executa código na túa máquina, cos permisos do usuario do nodo.

### Volta atrás

É automática e cobre un só caso: que a versión nova **non arrinque**. Se unha versión instalada morre tres veces seguidas antes de levar un minuto en marcha, o lanzador apúntaa como fallida (`software/bad.json`), volve á anterior e segue. Ese nodo non a instala outra vez.

Se a anterior tampouco arrinca, o fallo non é da versión (un porto ocupado, o disco cheo): o lanzador retira a marca, anótao e remata, para que o mires ti.

Non cobre unha versión que arrinca e se comporta mal. E `autoupdate off` evita que se instalen versións novas, pero non desinstala a que xa está: segue a ser a que arrinca mentres sexa máis nova ca a túa copia do programa.

### Á man

```sh
git pull && npm ci
webchain restart                 # or: sudo systemctl restart webchain
```

Se mantés varios nodos, actualízaos dun en un. O lanzador é a única peza que non se actualiza soa: cambia cando actualizas á man.

### As versións de protocolo teñen data

Cando a rede aproba unha versión de protocolo nova, entra en vigor pasado un prazo desde a aprobación: agora mesmo, {{param:protocolHours}} horas, ou {{param:protocolUrgentHours}} se se aprobou como urxente. Son axustes da rede e poden valer 0; entón rexe desde o bloque seguinte. A data exacta vese en **Rede → Goberno**. O teu nodo ten que estar actualizado antes. Se non, deixa de propoñer e de asinar ata que o actualices, e anótao no seu rexistro.

## A túa declaración

Quen mantén un nodo entrega desde a súa máquina o que aloxa a rede. A declaración é un texto teu, público, que di **baixo que lei operas, a que te comprometes e como avisarte dun contido**. Serve para que quen atope algo ilícito saiba a quen escribir.

Escríbese nun ficheiro de texto, cos parágrafos separados por unha liña en branco, e publícase con:

```sh
webchain statement statement.txt
webchain statement --remove          # withdraws it
```

- Asínaa a wallet do nodo, e paga a comisión: precisa saldo libre.
- Só pode publicala un nodo que propuxese polo menos un bloque.
- Coas regras actuais, o texto ten que ter polo menos 40 caracteres. Un longo publícase en varias operacións, ata 8, e cada unha paga a súa comisión, que inclúe o que ocupa ese anaco de texto.
- Publicar outra vez substitúe a anterior.

Tamén se pode publicar desde a web, na páxina **Legal**, coa wallet do nodo.

**Onde se ve:** ao principio da páxina **Legal**, para quen entra polo teu nodo.

## Retirar un contido só no teu nodo

Podes facer que o **teu** nodo deixe de servir un contido concreto, ti só e sen agardar por ningunha votación: porque cho esixe unha autoridade, porque alguén te avisou ou porque o viches ti. Cando procede e por que existe esta vía está en [Por que existe e que defende](10-valores.md) e en [Liberdades e límites](10b-libertades-y-limites.md).

**Como se engade.** Edita `config.json`, no directorio do nodo, e engade a lista `block`:

```json
"block": [
  "service:<app id>",
  "record:<store id>:<key>",
  "name:<name>",
  "domain:<domain>",
  "tx:<operation hash>"
]
```

Cada entrada ten unha desas cinco formas: unha aplicación, un dato dun almacén, un nome, un dominio ou o contido dunha operación. Pon só as que precises. O ficheiro ten que seguir sendo JSON válido: se non o é, o nodo non arrinca e anota por que.

**Hai que reiniciar.** O nodo le a lista ao arrincar:

```sh
webchain restart
curl http://localhost:8080/_/api/hidden      # "local" lists what this node blocks on its own
```

**Que alcanza:**

- O teu nodo deixa de servir ese contido na web e nas consultas normais. Unha aplicación bloqueada responde cunha páxina que di que se retirou; un dato bloqueado chega sen valor.
- É público: a lista vese en **Rede → Retiradas**, no teu nodo, como bloqueado só nese nodo.

**Que non alcanza:**

- **Os demais nodos ségueno servindo.** Para retiralo de toda a rede fai falta unha votación.
- **Non borra nada.** O contido segue na túa copia do libro, e esa copia entrégase enteira a calquera nodo que a pide para poñerse ao día.
- **O programa non vixía o contido por ti.** Decátaste porque alguén te avisa ou porque cho esixe unha autoridade.

Se o que hai que retirar son datos persoais, os límites do borrado están en [Datos persoais](16-datos-personales.md).

## Copias de seguridade

**Que gardar:**

| Que | Por que |
| --- | --- |
| `node.json` e o contrasinal (por separado) | É a identidade do nodo. Sen ela, o stake achegado a ese enderezo queda nun nodo que non pode asinar. |
| `wallets/` | As demais chaves do directorio. |
| `config.json` | A túa configuración: enderezo, HTTPS, lista de bloqueo. |
| `genesis.json` | O inicio da rede. Tamén se lle pode volver pedir a outro nodo con `join`. |

O libro (`blocks.jsonl`, `blobs/`) pódese volver descargar dos demais nodos, se os hai. Nunha rede dun só nodo, a única copia é a túa. `certs/`, `software/`, `node.log` e `lock.<n>` non fai falta gardalos.

**Que non facer:**

- **Non copies o directorio co nodo en marcha.** O libro e `votes.log` estanse a escribir, e a copia pode quedar a medias. Para o nodo, copia e arrinca.
- **Non restaures un `votes.log` antigo** nun validador, nin arrinques a copia mentres o orixinal funciona. As dúas cousas levan á dobre sinatura.
- **Non gardes o contrasinal xunto á copia.** As chaves van cifradas: quen consiga a copia sen o contrasinal non as ten.

## As wallets do nodo

O directorio do nodo pode gardar máis wallets, ademais da do nodo. Serven para asinar operacións desde o terminal con `--from <alias>`.

```sh
webchain wallet new <alias>          # creates a wallet and prints its address
webchain wallet list                 # every wallet in this directory, with balance and stake
webchain wallet export <alias>       # prints the private key (asks for the password)
webchain wallet export node          # this node's key
webchain wallet import <alias>       # stores an existing private key, read from standard input
```

- O alias admite letras, cifras, `-` e `_`.
- `wallet import` nunca recibe a chave como argumento: quedaría á vista no historial e na lista de procesos. Lea da entrada estándar ou da variable `WEBCHAIN_IMPORT_KEY`.
- `wallet export` mostra a chave na pantalla. Quen a teña controla a wallet. Faino nunha máquina de confianza e limpa o terminal despois.
- Se non indicas `--from`, as ordes que asinan usan a wallet `founder`, que só existe no directorio onde se creou a rede.
- `wallet list` precisa que o nodo estea en marcha, porque lle pregunta os saldos.

Non deixes no servidor máis chaves das que o nodo precisa.

## Ordes útiles

| Orde | Para que |
| --- | --- |
| `webchain join <url>` | Preparar un nodo para unha rede que xa existe. |
| `webchain init` | Crear unha rede nova. |
| `webchain start` | Arrincar o nodo en primeiro plano. |
| `webchain start --detach` | Arrincalo en segundo plano. |
| `webchain stop` | Pedirlle que pare. |
| `webchain restart` | Paralo e arrincalo outra vez en segundo plano. |
| `webchain logs --lines 200` | Ver as últimas liñas do rexistro. |
| `webchain status` | Ver o último bloque e cantos validadores e nodos coñecidos hai. |
| `webchain password` | Cambiar o contrasinal das chaves. |
| `webchain https <dominio>` | Activar HTTPS con certificados automáticos. |
| `webchain stake <nodo> <cantidad>` | Achegar stake a un nodo. |
| `webchain transfer <dirección> <cantidad>` | Enviar tokens, por exemplo saldo libre ao nodo. |
| `webchain autoupdate status` | Ver a versión en marcha e se a actualización automática está acesa. |
| `webchain autoupdate on` / `off` | Acendela ou apagala neste nodo. |
| `webchain statement <fichero>` | Publicar a túa declaración. |
| `webchain wallet new` / `list` / `export` / `import` | Xestionar as wallets do directorio. |
| `webchain --version` | Ver a versión do programa. |
| `webchain --help` | Ver todas as ordes. |

**Seguinte:** [`llms.txt`](../llms.txt), o resumo compacto en inglés para axentes de IA. E se queres volver ao principio: [Que é webchain](01-que-es.md).

# Instal·lar i mantenir un node

**Per a qui és:** per a qui instal·larà un node en una màquina i el mantindrà en marxa: les ordres exactes, què queda al disc i què cal fer quan alguna cosa canvia.

**Què convé haver llegit abans:** [Ser validador](13-ser-validador.md), que explica què és validar, què es rep i què s’arrisca. Aquesta pàgina no ho repeteix: és la part pràctica. Per entendre què fa el node per dins, [Com funciona la xarxa](11-como-funciona.md).

Tot el que segueix es fa amb el programa `webchain` des d’un terminal. `webchain --help` ensenya totes les ordres, i `--lang` canvia l’idioma dels missatges.

## Què cal

- **Una màquina encesa de manera estable**, amb connexió a Internet. El projecte no ha publicat xifres de memòria ni de disc. En arrencar, el node torna a executar tot el llibre, de manera que les necessitats creixen amb l’ús de la xarxa.
- **Node.js 22.7 o posterior**, amb `npm`.
- **`git`**, per descarregar el programa i per actualitzar-lo a mà.
- **Un port al qual els altres puguin arribar.** Per defecte el node escolta al 8080.
- **Un domini**, si vols connexió segura (HTTPS). Aleshores el node fa servir els ports 80 i 443.
- **Un usuari del sistema només per al node.** No és obligatori, però és el més prudent: el programa s’actualitza sol (més avall), i el que instal·la s’executa amb els permisos d’aquest usuari.

## Obtenir el programa

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain --version
```

Descarrega el repositori sencer, sense `--depth`. La versió d’una còpia de git es calcula amb el nombre de canvis del repositori, i una còpia retallada en compta de menys.

Dues coses que convé saber des del principi:

- **El directori del node.** Tot el que el node desa (claus, configuració, llibre) és en un directori. Per defecte és `.webchain`, dins de la carpeta des de la qual executes l’ordre. Si el vols en un altre lloc, afegeix `--dir <ruta>` a **totes** les ordres. En aquesta pàgina s’omet.
- **L’`alias` de dalt** només val dins de la carpeta del programa i en aquella sessió del terminal.

## Unir-se a una xarxa que ja existeix

```sh
webchain join https://a-node-of-the-network.example --url https://your-node.example
```

`join` demana a aquest node les dades d’inici de la xarxa, crea la clau del teu node i deixa preparat el directori. No arrenca res. En acabar mostra **l’adreça del node** (comença per `w`): és la seva identitat, i és a aquesta adreça que s’aporta stake.

| Opció | Per a què |
| --- | --- |
| `--url <dirección>` | L’adreça pública per la qual els altres arribaran al teu node. Si no la dones, queda `http://localhost:<puerto>`, que només serveix per a proves a la mateixa màquina. |
| `--port <número>` | El port en què escolta. Per defecte, 8080. |
| `--dir <ruta>` | El directori del node. Per defecte, `.webchain`. |

## Crear una xarxa nova

Només si el que vols és una xarxa **teva**, a part, per exemple per fer proves. Crear una xarxa pròpia no dona tokens ni stake de cap altra.

```sh
webchain init --token "Credit" --symbol CRED
```

`init` crea l’inici de la xarxa, el primer node (que ja valida) i la **wallet fundadora**, que neix amb tots els tokens.

| Opció | Per a què |
| --- | --- |
| `--token "<nombre>"` | Nom del token. |
| `--symbol <SÍMBOLO>` | El seu símbol: de 2 a 8 lletres o xifres. |
| `--supply <cantidad>` | Amb quants tokens neix la xarxa. Per defecte, 100000000. |
| `--stake <cantidad>` | Quants d’ells neixen en stake al primer node. Per defecte, el mínim per validar amb què neix la xarxa. |
| `--port`, `--url`, `--dir` | Igual que a `join`. |

La wallet fundadora decideix sola al principi: tot l’stake inicial és seu. Un cop arrencada la xarxa, el node no la necessita. Desa la seva clau fora de la màquina (`webchain wallet export founder`) i retira’n el fitxer `wallets/founder.json`.

## Què queda al directori del node

| Fitxer o carpeta | Què és |
| --- | --- |
| `node.json` | La clau del node, xifrada amb la teva contrasenya. Amb ella signa els blocs. |
| `wallets/` | Altres wallets desades en aquest directori, xifrades igual. Amb `init`, aquí hi ha `founder.json`. |
| `config.json` | La configuració d’**aquest** node: port, adreça, nodes que coneix, actualització automàtica, HTTPS i llista local de bloqueig. |
| `genesis.json` | L’inici de la xarxa. És igual a tots els nodes de la mateixa xarxa. |
| `blocks.jsonl` | El llibre: un bloc per línia, amb les seves signatures. |
| `blobs/` | Els fitxers de les aplicacions publicades. |
| `votes.log` | El que aquest node ha signat. Li impedeix signar dues vegades el mateix. |
| `lock.<n>` | Assenyala que hi ha un node en marxa amb aquest directori. El gestiona el programa. |
| `node.log` | El registre del node quan corre en segon pla. |
| `software/` | Les versions instal·lades per l’actualització automàtica. |
| `certs/` | Els certificats d’HTTPS, si l’actives. |
| `repair.json` | Només si el node s’ha hagut de reparar després de quedar-se sol en una branca. |

Les claus, la configuració i el llibre es creen llegibles només per a l’usuari que executa el node.

## La contrasenya de les claus

La primera vegada que crees una clau en un directori (`init`, `join` o `wallet new`), el programa et demana **triar una contrasenya**: dues vegades, sense mostrar el que tecleges, i de 8 caràcters o més. Amb ella es xifren totes les claus privades d’aquest directori. Al disc només queda llegible l’adreça.

Es torna a demanar cada vegada que cal una clau: per arrencar el node, per signar una operació i per exportar una clau. El node té la seva clau en memòria només mentre està en marxa.

**Una contrasenya oblidada no es pot recuperar.** Desa-la en un lloc segur, fora de la màquina.

El programa la busca per aquest ordre:

1. al fitxer que indiquis amb `--password-file <fichero>`;
2. a la variable d’entorn `WEBCHAIN_PASSWORD`;
3. preguntant-la al terminal.

```sh
webchain start --password-file /etc/webchain/password.txt
```

**Arrencar sense ningú al davant.** Un node que arrenca sol (després d’un reinici de la màquina, per exemple) necessita la contrasenya d’algun lloc, i només hi ha aquestes dues maneres: el fitxer o la variable. Les claus són aleshores tan segures com aquest lloc. Que només el pugui llegir l’usuari del node o l’administrador, i millor el magatzem de secrets del teu sistema que un fitxer al costat de les claus.

**Canviar-la:**

```sh
webchain password
```

Demana l’actual i la nova (dues vegades). Torna a xifrar totes les claus del directori, totes o cap: si s’interromp, l’ordre següent acaba el canvi o les deixa totes amb la contrasenya anterior. Per fer-ho sense terminal, la nova es passa a la variable `WEBCHAIN_NEW_PASSWORD`. Un node en marxa continua funcionant; la contrasenya nova caldrà la propera vegada que arrenqui, de manera que canvia-la també allà on la tinguis desada per a l’arrencada.

## Arrencar, aturar i mirar

```sh
webchain start               # foreground: stops with Ctrl+C or when you close the terminal
webchain start --detach      # background: asks for the password, starts the node and returns
webchain stop                # asks the background node to stop
webchain restart             # stops it and starts it again in the background
webchain logs                # the last 40 lines of <dir>/node.log
webchain logs --lines 200
webchain status              # chain, last block, validators, known nodes, token
```

- **`start`** deixa el node en primer pla i escriu al terminal el que va anotant. Amb `--port` o `--url` canvia el port o l’adreça, i el canvi queda desat.
- **`start --detach`** el deixa en segon pla. La contrasenya passa al node en memòria: no s’escriu al disc. El que anota va a `node.log`.
- **`stop` i `restart` demanen al node que s’aturi**; no maten cap procés. Si al directori hi ha un procés que podria ser el node però no respon com a tal, no aturen res, no arrenquen res i t’ho diuen. `restart` comprova la contrasenya abans d’aturar, i si el node no estava en marxa, l’arrenca.
- **`status`** pregunta al node d’aquest directori. Amb `--node <dirección>` pregunta a un altre.
- **Mentre recarrega el llibre, el node encara no contesta.** Tot just arrencat, `status` pot dir que no hi ha connexió, i `stop` que el procés no respon. Espera i repeteix.

Només hi pot haver un node en marxa per directori. Una segona arrencada es denega i ho diu.

### Què és el llançador

`webchain start` no és el node: és un **llançador** petit que arrenca el node com a procés fill. Fa quatre coses:

1. Tria quin programa arrencar: la versió instal·lada per l’actualització automàtica, si és més nova que el programa des del qual el llances; si no, aquest.
2. Passa la contrasenya al node a cada arrencada, sense deixar-la al disc ni a la vista d’altres processos.
3. El torna a arrencar quan el node acaba demanant-ho: perquè ha instal·lat una versió nova, o perquè s’ha reparat després de quedar-se sol en una branca.
4. Torna a la versió anterior si una versió instal·lada no arrenca (més avall).

**No és un supervisor.** Si el node mor pel seu compte, el llançador acaba amb ell i ningú no el torna a arrencar.

### Després d’un tall o d’un reinici de la màquina

Un node arrencat a mà (`start` o `start --detach`) **no torna sol**. Cal arrencar-lo una altra vegada i donar la contrasenya.

En arrencar, el node torna a executar el llibre que té al disc, demana als altres els blocs que li falten i continua. El que ja havia signat és a `votes.log`, i no ho signa dues vegades. Si `votes.log` existeix i no es pot llegir, el node no arrenca: no l’esborris sense saber fins a quin bloc va signar.

Un cas rar: després d’una apagada, el sistema pot haver donat el número de procés del node mort a un altre programa. El node, davant del dubte, no arrenca, i et diu quin fitxer `lock.<n>` cal esborrar. Esborra’l només si estàs segur que no hi ha cap node en marxa amb aquest directori.

El node també s’atura expressament en alguns casos, i ho anota: si no pot escriure al disc, o si la xarxa ha passat a una versió de protocol que el teu programa no coneix (aleshores deixa de proposar i de signar fins que l’actualitzis).

### Que l’arrenqui el sistema

Per a un node estable, deixa que l’arrenqui i el vigili el sistema. Amb systemd:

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

`/etc/webchain/password.env` té una sola línia, `WEBCHAIN_PASSWORD=…`, i només l’ha de poder llegir l’administrador (`chmod 600`).

Per a un mateix directori, fes servir systemd **o** `--detach`, no tots dos. Amb systemd, per aturar i reiniciar fes servir `systemctl`, i per llegir el registre, `journalctl`.

## HTTPS

```sh
webchain https your-node.example
webchain restart
```

La primera ordre només canvia la configuració; val des de l’arrencada següent. A partir d’aquí el node escolta al port 80 (HTTP) i al 443 (HTTPS), la seva adreça passa a ser `https://your-node.example`, i demana i renova sol els certificats a Let’s Encrypt. En activar-lo acceptes les condicions de Let’s Encrypt.

Què cal **abans**:

- **DNS.** El domini ha d’apuntar a la màquina del node. L’autoritat de certificació comprova el nom arribant al node pel port 80.
- **Ports.** El 80 i el 443 han d’estar oberts des d’Internet. A la majoria de sistemes, els ports per sota del 1024 exigeixen permisos especials: tingues-ho en compte si el node corre amb un usuari dedicat.

Variants:

```sh
webchain https www.example.com example.com             # several names: the first is the main address
webchain https your-node.example --email you@example.com   # contact address for the certificate authority
webchain https your-node.example --proxy               # keep the node on its port, behind a reverse proxy (Caddy)
```

- Amb diversos noms, tots han d’apuntar a la màquina. Repetir l’ordre substitueix la llista.
- Amb `--proxy` el node no demana certificats: l’ordre escriu un fitxer `Caddyfile` al directori del node, i és Caddy, posat al davant, qui atén els ports 80 i 443.

El node demana a més el certificat de cada domini propi que algú hagi llogat a la xarxa, estigui comprovat i apunti per DNS al teu node. No has de fer res perquè ho faci.

## Validar

El teu node serveix la xarxa des que arrenca. Perquè a més **validi**, la seva adreça ha de reunir el mínim d’stake: ara mateix, {{tokens:minStake}}.

Aportar stake és una operació que signa **qui té els tokens**, no el node. Es fa des de la web, o des d’un terminal amb una wallet desada en aquest directori:

```sh
webchain stake <node-address> <amount> --from <alias>
webchain transfer <node-address> <amount> --from <alias>     # a small free balance for the node's own fees
```

La segona ordre envia saldo lliure a la wallet del node. El necessita per al que signa pel seu compte (cada comprovació d’un domini necessita lliures {{maxfee:transfer}}) i per publicar la seva declaració.

Tres coses que ha de tenir presents qui manté un validador. El detall és a [Ser validador](13-ser-validador.md):

- **Si el node no signa**, no hi ha penalització i ningú no l’aparta. Però el seu stake no rendeix, no proposa blocs, i continua comptant per als dos terços que calen: amb prou nodes caiguts, la xarxa s’atura. La web ho ensenya a **Xarxa**, i avisa els qui li van aportar stake.
- **La doble signatura es penalitza**: es destrueix una part de l’stake del node (ara mateix, el {{param:slashPct}} %), també del que van aportar altres. Gairebé sempre és un descuit, i n’hi ha dos que cal evitar:
  - **Mai dos nodes amb la mateixa clau.** No arrenquis una còpia del directori en una altra màquina mentre l’original continua en marxa. Per traslladar un node: atura l’antic, copia el directori sencer, comprova que l’antic no tornarà a arrencar sol, i arrenca el nou.
  - **No restauris mai un `votes.log` antic** en un validador. El node podria tornar a signar una cosa que ja va signar.
- **La clau del node és a la màquina**, perquè signa amb ella. Protegeix la màquina i la contrasenya.

## Actualitzacions

### Automàtica

`init` i `join` la deixen **encesa**. El node instal·la sol les versions que publiqui la wallet que l’stake hagi autoritzat per votació. Si la xarxa no n’ha autoritzat cap, ningú no pot publicar i cada node s’actualitza a mà.

```sh
webchain autoupdate status     # the setting, the running version, the authorised wallet, the latest release
webchain autoupdate off        # this node is updated by hand from now on
webchain autoupdate on
```

`on` i `off` valen a l’instant, també amb el node en marxa, sense reiniciar-lo. És un ajust del teu node: ningú més no el decideix.

Com passa:

1. El node veu al llibre una versió més nova que la seva, signada per la wallet autoritzada, i espera el termini que la xarxa hagi fixat.
2. La instal·la en una carpeta pròpia, `software/<huella>/`, dins del directori del node. No toca el programa en marxa ni la teva còpia de git.
3. Comprova que la versió nova arrenca el mínim, espera un temps a l’atzar (perquè no reiniciïn tots els nodes alhora) i acaba. El llançador arrenca la nova.

Què necessita la màquina:

- **Que el node s’hagi arrencat amb `webchain start`** (directament, amb `--detach` o des de systemd): és el llançador qui arrenca la versió nova.
- **`npm` i accés al registre de paquets**, quan una versió canvia les seves dependències.
- **Espai al disc** per a dues versions: es conserven la vigent i l’anterior, i les més antigues s’esborren.

**Abans de deixar-la encesa**, llegeix el risc a [Com funciona la xarxa](11-como-funciona.md) i a [Ser validador](13-ser-validador.md): qui controli la wallet autoritzada executa codi a la teva màquina, amb els permisos de l’usuari del node.

### Tornada enrere

És automàtica i cobreix un sol cas: que la versió nova **no arrenqui**. Si una versió instal·lada mor tres vegades seguides abans de portar un minut en marxa, el llançador l’apunta com a fallida (`software/bad.json`), torna a l’anterior i continua. Aquest node no la instal·la una altra vegada.

Si l’anterior tampoc no arrenca, la fallada no és de la versió (un port ocupat, el disc ple): el llançador retira la marca, ho anota i acaba, perquè t’ho miris tu.

No cobreix una versió que arrenca i es comporta malament. I `autoupdate off` evita que s’instal·lin versions noves, però no desinstal·la la que ja hi és: continua sent la que arrenca mentre sigui més nova que la teva còpia del programa.

### A mà

```sh
git pull && npm ci
webchain restart                 # or: sudo systemctl restart webchain
```

Si mantens diversos nodes, actualitza’ls d’un en un. El llançador és l’única peça que no s’actualitza sola: canvia quan actualitzes a mà.

### Les versions de protocol tenen data

Quan la xarxa aprova una versió de protocol nova, entra en vigor passat un termini des de l’aprovació: ara mateix, {{param:protocolHours}} hores, o {{param:protocolUrgentHours}} si es va aprovar com a urgent. Són ajustos de la xarxa i poden valer 0; aleshores regeix des del bloc següent. La data exacta es veu a **Xarxa → Govern**. El teu node ha d’estar actualitzat abans. Si no, deixa de proposar i de signar fins que l’actualitzis, i ho anota al seu registre.

## La teva declaració

Qui manté un node lliura des de la seva màquina el que allotja la xarxa. La declaració és un text teu, públic, que diu **sota quina llei operes, a què et compromets i com avisar-te d’un contingut**. Serveix perquè qui trobi alguna cosa il·lícita sàpiga a qui escriure.

S’escriu en un fitxer de text, amb els paràgrafs separats per una línia en blanc, i es publica amb:

```sh
webchain statement statement.txt
webchain statement --remove          # withdraws it
```

- La signa la wallet del node, i paga la comissió: necessita saldo lliure.
- Només la pot publicar un node que hagi proposat almenys un bloc.
- Amb les regles actuals, el text ha de tenir almenys 40 caràcters. Un de llarg es publica en diverses operacions, fins a 8, i cadascuna paga la seva comissió, que inclou el que ocupa aquell tros de text.
- Publicar una altra vegada substitueix l’anterior.

També es pot publicar des de la web, a la pàgina **Legal**, amb la wallet del node.

**On es veu:** al principi de la pàgina **Legal**, per a qui entra pel teu node.

## Retirar un contingut només al teu node

Pots fer que el **teu** node deixi de servir un contingut concret, tu sol i sense esperar cap votació: perquè t’ho exigeix una autoritat, perquè algú t’ha avisat o perquè ho has vist tu. Quan pertoca i per què existeix aquesta via és a [Per què existeix i què defensa](10-valores.md) i a [Llibertats i límits](10b-libertades-y-limites.md).

**Com s’afegeix.** Edita `config.json`, al directori del node, i afegeix-hi la llista `block`:

```json
"block": [
  "service:<app id>",
  "record:<store id>:<key>",
  "name:<name>",
  "domain:<domain>",
  "tx:<operation hash>"
]
```

Cada entrada té una d’aquestes cinc formes: una aplicació, una dada d’un magatzem, un nom, un domini o el contingut d’una operació. Posa-hi només les que necessitis. El fitxer ha de continuar sent JSON vàlid: si no ho és, el node no arrenca i anota per què.

**Cal reiniciar.** El node llegeix la llista en arrencar:

```sh
webchain restart
curl http://localhost:8080/_/api/hidden      # "local" lists what this node blocks on its own
```

**Fins on arriba:**

- El teu node deixa de servir aquest contingut a la web i a les consultes normals. Una aplicació bloquejada respon amb una pàgina que diu que s’ha retirat; una dada bloquejada arriba sense valor.
- És públic: la llista es veu a **Xarxa → Retirades**, al teu node, com a bloquejat només en aquest node.

**Fins on no arriba:**

- **Els altres nodes el continuen servint.** Per retirar-lo de tota la xarxa cal una votació.
- **No esborra res.** El contingut continua a la teva còpia del llibre, i aquesta còpia es lliura sencera a qualsevol node que la demana per posar-se al dia.
- **El programa no vigila el contingut per tu.** Te n’assabentes perquè algú t’avisa o perquè t’ho exigeix una autoritat.

Si el que cal retirar són dades personals, els límits de l’esborrat són a [Dades personals](16-datos-personales.md).

## Còpies de seguretat

**Què cal desar:**

| Què | Per què |
| --- | --- |
| `node.json` i la contrasenya (per separat) | És la identitat del node. Sense ella, l’stake aportat a aquesta adreça queda en un node que no pot signar. |
| `wallets/` | Les altres claus del directori. |
| `config.json` | La teva configuració: adreça, HTTPS, llista de bloqueig. |
| `genesis.json` | L’inici de la xarxa. També es pot tornar a demanar a un altre node amb `join`. |

El llibre (`blocks.jsonl`, `blobs/`) es pot tornar a descarregar dels altres nodes, si n’hi ha. En una xarxa d’un sol node, l’única còpia és la teva. `certs/`, `software/`, `node.log` i `lock.<n>` no cal desar-los.

**Què no s’ha de fer:**

- **No copiïs el directori amb el node en marxa.** El llibre i `votes.log` s’estan escrivint, i la còpia pot quedar a mitges. Atura el node, copia i arrenca.
- **No restauris un `votes.log` antic** en un validador, ni arrenquis la còpia mentre l’original funciona. Totes dues coses porten a la doble signatura.
- **No desis la contrasenya al costat de la còpia.** Les claus van xifrades: qui aconsegueixi la còpia sense la contrasenya no les té.

## Les wallets del node

El directori del node pot desar més wallets, a més de la del node. Serveixen per signar operacions des del terminal amb `--from <alias>`.

```sh
webchain wallet new <alias>          # creates a wallet and prints its address
webchain wallet list                 # every wallet in this directory, with balance and stake
webchain wallet export <alias>       # prints the private key (asks for the password)
webchain wallet export node          # this node's key
webchain wallet import <alias>       # stores an existing private key, read from standard input
```

- L’àlies admet lletres, xifres, `-` i `_`.
- `wallet import` no rep mai la clau com a argument: quedaria a la vista a l’historial i a la llista de processos. La llegeix de l’entrada estàndard o de la variable `WEBCHAIN_IMPORT_KEY`.
- `wallet export` ensenya la clau en pantalla. Qui la tingui controla la wallet. Fes-ho en una màquina de confiança i neteja el terminal després.
- Si no indiques `--from`, les ordres que signen fan servir la wallet `founder`, que només existeix al directori on es va crear la xarxa.
- `wallet list` necessita que el node estigui en marxa, perquè li pregunta els saldos.

No deixis al servidor més claus de les que el node necessita.

## Ordres útils

| Ordre | Per a què |
| --- | --- |
| `webchain join <url>` | Preparar un node per a una xarxa que ja existeix. |
| `webchain init` | Crear una xarxa nova. |
| `webchain start` | Arrencar el node en primer pla. |
| `webchain start --detach` | Arrencar-lo en segon pla. |
| `webchain stop` | Demanar-li que s’aturi. |
| `webchain restart` | Aturar-lo i arrencar-lo una altra vegada en segon pla. |
| `webchain logs --lines 200` | Veure les últimes línies del registre. |
| `webchain status` | Veure l’últim bloc i quants validadors i nodes coneguts hi ha. |
| `webchain password` | Canviar la contrasenya de les claus. |
| `webchain https <dominio>` | Activar HTTPS amb certificats automàtics. |
| `webchain stake <nodo> <cantidad>` | Aportar stake a un node. |
| `webchain transfer <dirección> <cantidad>` | Enviar tokens, per exemple saldo lliure al node. |
| `webchain autoupdate status` | Veure la versió en marxa i si l’actualització automàtica està encesa. |
| `webchain autoupdate on` / `off` | Encendre-la o apagar-la en aquest node. |
| `webchain statement <fichero>` | Publicar la teva declaració. |
| `webchain wallet new` / `list` / `export` / `import` | Gestionar les wallets del directori. |
| `webchain --version` | Veure la versió del programa. |
| `webchain --help` | Veure totes les ordres. |

**Següent:** [`llms.txt`](../llms.txt), el resum compacte en anglès per a agents d’IA. I si vols tornar al principi: [Què és webchain](01-que-es.md).

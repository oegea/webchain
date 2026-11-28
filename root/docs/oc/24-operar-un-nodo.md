# Installar e mantier un nòde

**Entà qui ei:** entà qui va a installar un nòde en ua maquina e a mantier-lo en marcha: es comandes exactes, qué demore en disc e qué hèr quan quauquarren càmbie.

**Qué conven auer liejut abans:** [Èster validador](13-ser-validador.md), qu’explique qué ei validar, qué se recep e qué s’arrisque. Aguesta pagina non ac repetís: ei era part practica. Entà compréner qué hè eth nòde per laguens, [Com foncione er hilat](11-como-funciona.md).

Tot çò que seguís se hè damb eth programa `webchain` des d’un terminau. `webchain --help` mòstre totes es comandes, e `--lang` càmbie era lengua des messatges.

## Qué cau

- **Ua maquina alugada de manèra establa**, damb connexion a Internet. Eth projècte non a publicat chifres de memòria ne de disc. En aviar-se, eth nòde torne a executar tot eth libre, atau qu’es besonhs creishen damb er usatge der hilat.
- **Node.js 22.7 o posterior**, damb `npm`.
- **`git`**, entà descargar eth programa e entà actualizar-lo a man.
- **Un pòrt qu’es auti i poguen arribar.** Per defècte eth nòde escote en 8080.
- **Un domeni**, se vòs connexion segura (HTTPS). Alavetz eth nòde utilize es pòrts 80 e 443.
- **Un usuari deth sistèma sonque entath nòde.** Non ei obligatòri, mès ei çò de prudent: eth programa s’actualize solet (mès enjós), e çò qu’installe s’execute damb es permisi d’aqueth usuari.

## Obtier eth programa

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain --version
```

Descarga eth repositòri sancer, sense `--depth`. Era version d’ua còpia de git se calcule damb eth nombre de cambis deth repositòri, e ua còpia retalhada ne compde de mens.

Dues causes que conven saber des deth començament:

- **Eth directòri deth nòde.** Tot çò qu’eth nòde sauve (claus, configuracion, libre) ei en un directòri. Per defècte ei `.webchain`, laguens dera carpeta que d’era estant executes era comanda. Se lo vòs en un aute lòc, hig `--dir <ruta>` a **totes** es comandes. En aguesta pagina s’omet.
- **Er `alias` de naut** sonque vau laguens dera carpeta deth programa e en aquera session deth terminau.

## Júnher-se a un hilat que ja existís

```sh
webchain join https://a-node-of-the-network.example --url https://your-node.example
```

`join` demane ad aqueth nòde es donades d’inici der hilat, cree era clau deth tòn nòde e dèishe preparat eth directòri. Non avie arren. En acabar mòstre **era adreça deth nòde** (comence per `w`): ei era sua identitat, e ei en aquera adreça que se met stake.

| Opcion | Entà qué |
| --- | --- |
| `--url <dirección>` | Era adreça publica que per era es auti arribaràn ath tòn nòde. Se non la das, demore `http://localhost:<puerto>`, que sonque servís entà pròves ena madeisha maquina. |
| `--port <número>` | Eth pòrt qu’escote. Per defècte, 8080. |
| `--dir <ruta>` | Eth directòri deth nòde. Per defècte, `.webchain`. |

## Crear un hilat nau

Sonque se çò que vòs ei un hilat **tòn**, a despart, per exemple entà provar. Crear un hilat pròpri non da tokens ne stake de cap aute.

```sh
webchain init --token "Credit" --symbol CRED
```

`init` cree er inici der hilat, eth prumèr nòde (que ja valide) e era **wallet fondadora**, que nèish damb toti es tokens.

| Opcion | Entà qué |
| --- | --- |
| `--token "<nombre>"` | Nòm deth token. |
| `--symbol <SÍMBOLO>` | Eth sòn simbèu: de 2 a 8 letres o chifres. |
| `--supply <cantidad>` | Damb guairi tokens nèish er hilat. Per defècte, 100000000. |
| `--stake <cantidad>` | Guairi d’eri nèishen en stake en prumèr nòde. Per defècte, eth minim entà validar que damb eth nèish er hilat. |
| `--port`, `--url`, `--dir` | Parièr qu’en `join`. |

Era wallet fondadora decidís soleta ath començament: tot er stake iniciau ei sòn. Un còp aviat er hilat, eth nòde non n’a besonh. Sauva era sua clau dehòra dera maquina (`webchain wallet export founder`) e retira d’era eth fichèr `wallets/founder.json`.

## Qué demore en directòri deth nòde

| Fichèr o carpeta | Qué ei |
| --- | --- |
| `node.json` | Era clau deth nòde, chifrada damb era tua contrasenha. Damb era signe es blòcs. |
| `wallets/` | D’autes wallets sauvades en aguest directòri, chifrades parièr. Damb `init`, aciu i a `founder.json`. |
| `config.json` | Era configuracion d’**aguest** nòde: pòrt, adreça, nòdes que coneish, actualizacion automatica, HTTPS e lista locau de blocatge. |
| `genesis.json` | Er inici der hilat. Ei parièr en toti es nòdes deth madeish hilat. |
| `blocks.jsonl` | Eth libre: un blòc per linha, damb es sues signatures. |
| `blobs/` | Es fichèrs des aplicacions publicades. |
| `votes.log` | Çò qu’aguest nòde a signat. L’empedís de signar dus còps era madeisha causa. |
| `lock.<n>` | Senhale que i a un nòde en marcha damb aguest directòri. Lo gestione eth programa. |
| `node.log` | Eth registre deth nòde quan cor en dusau plan. |
| `software/` | Es versions installades pera actualizacion automatica. |
| `certs/` | Es certificats d’HTTPS, se l’actives. |
| `repair.json` | Sonque s’eth nòde s’a auut de reparar dempús de demorar solet en ua branca. |

Es claus, era configuracion e eth libre se creen legibles sonque entar usuari qu’execute eth nòde.

## Era contrasenha des claus

Eth prumèr còp que crees ua clau en un directòri (`init`, `join` o `wallet new`), eth programa te demane de **causir ua contrasenha**: dus còps, sense mostrar çò que tecleges, e de 8 caractèrs o mès. Damb era se chifren totes es claus privades d’aqueth directòri. En disc sonque demore legibla era adreça.

Se torne a demanar cada còp que cau ua clau: entà aviar eth nòde, entà signar ua operacion e entà exportar ua clau. Eth nòde a era sua clau en memòria sonque mentre ei en marcha.

**Ua contrasenha desbrembada non se pòt recuperar.** Sauva-la en un lòc segur, dehòra dera maquina.

Eth programa la cèrque per aguest orde:

1. en fichèr qu’indiques damb `--password-file <fichero>`;
2. ena variabla d’entorn `WEBCHAIN_PASSWORD`;
3. en tot demanar-la en terminau.

```sh
webchain start --password-file /etc/webchain/password.txt
```

**Aviar sense arrés ath dauant.** Un nòde que s’avie solet (dempús d’un reïnici dera maquina, per exemple) a besonh dera contrasenha de bèth lòc, e sonque i a aqueres dues manères: eth fichèr o era variabla. Es claus son alavetz tan segures coma aqueth lòc. Que sonque lo posque liéger er usuari deth nòde o er administrador, e milhor eth magasèm de secrets deth tòn sistèma qu’un fichèr ath costat des claus.

**Cambiar-la:**

```sh
webchain password
```

Demane era actuau e era naua (dus còps). Torne a chifrar totes es claus deth directòri, totes o cap: se s’interromp, era comanda seguenta acabe eth cambi o les dèishe totes damb era contrasenha anteriora. Entà hèr-ac sense terminau, era naua se passe ena variabla `WEBCHAIN_NEW_PASSWORD`. Un nòde en marcha contunhe de foncionar; era contrasenha naua calerà eth pròplèu còp que s’avie, atau que càmbia-la tanben a on la ages sauvada entar aviament.

## Aviar, arturar e guardar

```sh
webchain start               # foreground: stops with Ctrl+C or when you close the terminal
webchain start --detach      # background: asks for the password, starts the node and returns
webchain stop                # asks the background node to stop
webchain restart             # stops it and starts it again in the background
webchain logs                # the last 40 lines of <dir>/node.log
webchain logs --lines 200
webchain status              # chain, last block, validators, known nodes, token
```

- **`start`** dèishe eth nòde en prumèr plan e escriu en terminau çò que va anotant. Damb `--port` o `--url` càmbie eth pòrt o era adreça, e eth cambi demore sauvat.
- **`start --detach`** lo dèishe en dusau plan. Era contrasenha passe ath nòde en memòria: non s’escriu en disc. Çò qu’anote va entà `node.log`.
- **`stop` e `restart` demanen ath nòde que s’arture**; non tuen cap de procès. Se en directòri i a un procès que poirie èster eth nòde mès non respon coma tau, non arturen arren, non avien arren e t’ac diden. `restart` compròve era contrasenha abans d’arturar, e s’eth nòde non ère en marcha, l’avie.
- **`status`** demane ath nòde d’aguest directòri. Damb `--node <dirección>` demane a un aute.
- **Mentre recargue eth libre, eth nòde encara non respon.** Just aviat, `status` pòt díder que non i a connexion, e `stop` qu’eth procès non respon. Demora e torna-i.

Sonque i pòt auer un nòde en marcha per directòri. Un dusau aviament se refuse e ac ditz.

### Qué ei eth lançador

`webchain start` non ei eth nòde: ei un **lançador** petit qu’avie eth nòde coma procès hilh. Hè quate causes:

1. Causís quin programa aviar: era version installada pera actualizacion automatica, s’ei mès naua qu’eth programa que d’eth estant lo lances; se non, aqueth.
2. Passe era contrasenha ath nòde en cada aviament, sense deishar-la en disc ne ara vista de d’auti procèssi.
3. Lo torne a aviar quan eth nòde acabe en tot demanar-ac: perque a installat ua version naua, o perque s’a reparat dempús de demorar solet en ua branca.
4. Torne ara version anteriora se ua version installada non s’avie (mès enjós).

**Non ei un supervisor.** S’eth nòde se morís peth sòn compde, eth lançador acabe damb eth e arrés lo torne a aviar.

### Dempús d’un talh o d’un reïnici dera maquina

Un nòde aviat a man (`start` o `start --detach`) **non torne solet**. Cau aviar-lo un aute còp e dar era contrasenha.

En aviar-se, eth nòde torne a executar eth libre qu’a en disc, demane as auti es blòcs que li manquen e contunhe. Çò que ja auie signat ei en `votes.log`, e non ac signe dus còps. Se `votes.log` existís e non se pòt liéger, eth nòde non s’avie: non l’esfaces sense saber enquia quin blòc signèc.

Un cas rar: dempús d’ua amortada, eth sistèma pòt auer dat eth numèro de procès deth nòde mòrt a un aute programa. Eth nòde, en cas de dobte, non s’avie, e te ditz quin fichèr `lock.<n>` cau esfaçar. Esfaça-lo sonque se sès segur de que non i a cap de nòde en marcha damb aqueth directòri.

Eth nòde tanben s’arture a posta en quauqui casi, e ac anote: se non pòt escríuer en disc, o s’er hilat a passat a ua version de protocòl qu’eth tòn programa non coneish (alavetz dèishe de prepausar e de signar enquia que l’actualizes).

### Que l’avie eth sistèma

Entà un nòde estable, dèisha que l’avie e lo susvelhe eth sistèma. Damb systemd:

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

`/etc/webchain/password.env` a ua soleta linha, `WEBCHAIN_PASSWORD=…`, e sonque l’a de poder liéger er administrador (`chmod 600`).

Entà un madeish directòri, utiliza systemd **o** `--detach`, non toti dus. Damb systemd, entà arturar e reiniciar utiliza `systemctl`, e entà liéger eth registre, `journalctl`.

## HTTPS

```sh
webchain https your-node.example
webchain restart
```

Era prumèra comanda sonque càmbie era configuracion; vau des deth aviament seguent. A compdar d’aquiu eth nòde escote en pòrt 80 (HTTP) e en 443 (HTTPS), era sua adreça passe a èster `https://your-node.example`, e demane e renauís solet es certificats a Let’s Encrypt. En activar-lo acceptes es condicions de Let’s Encrypt.

Qué cau **abans**:

- **DNS.** Eth domeni a d’apuntar ara maquina deth nòde. Era autoritat de certificacion compròve eth nòm en tot arribar ath nòde peth pòrt 80.
- **Pòrts.** Eth 80 e eth 443 an d’èster dubèrts des d’Internet. Ena majoritat de sistèmes, es pòrts per dejós deth 1024 exigissen permisi especiaus: tie-ac en compde s’eth nòde cor damb un usuari dedicat.

Variantes:

```sh
webchain https www.example.com example.com             # several names: the first is the main address
webchain https your-node.example --email you@example.com   # contact address for the certificate authority
webchain https your-node.example --proxy               # keep the node on its port, behind a reverse proxy (Caddy)
```

- Damb diuèrsi nòms, toti an d’apuntar ara maquina. Repetir era comanda substituís era lista.
- Damb `--proxy` eth nòde non demane certificats: era comanda escriu un fichèr `Caddyfile` en directòri deth nòde, e ei Caddy, metut ath dauant, qui atie es pòrts 80 e 443.

Eth nòde demane ath delà eth certificat de cada domeni pròpri que quauqu’un age logat en hilat, sigue comprovat e apunte per DNS ath tòn nòde. Non te cau hèr arren entad aquerò.

## Validar

Eth tòn nòde servís er hilat des que s’avie. Entà qu’ath delà **valide**, era sua adreça a d’amassar eth minim d’stake: ara madeish, {{tokens:minStake}}.

Méter stake ei ua operacion que signe **qui a es tokens**, non eth nòde. Se hè des dera web, o des d’un terminau damb ua wallet sauvada en aqueth directòri:

```sh
webchain stake <node-address> <amount> --from <alias>
webchain transfer <node-address> <amount> --from <alias>     # a small free balance for the node's own fees
```

Era dusau comanda envie sòlde liure ara wallet deth nòde. N’a besonh entà çò que signe peth sòn compde (cada comprovacion d’un domeni a besonh de liures {{maxfee:transfer}}) e entà publicar era sua declaracion.

Tres causes qu’a de tier presentes qui mantie un validador. Eth detalh ei en [Èster validador](13-ser-validador.md):

- **S’eth nòde non signe**, non i a penalizacion e arrés l’aparte. Mès eth sòn stake non rendís, non prepause blòcs, e contunhe de compdar entàs dus tèrci que cau: damb pro nòdes queiguts, er hilat s’arture. Era web ac mòstre en **Hilat**, e avise as que li meteren stake.
- **Era dobla signatura se penalize**: se destruís ua part der stake deth nòde (ara madeish, eth {{param:slashPct}} %), tanben deth que meteren d’auti. Lèu tostemp ei ua negligéncia, e n’i a dues que cau evitar:
  - **Jamès dus nòdes damb era madeisha clau.** Non avies ua còpia deth directòri en ua auta maquina mentre er originau contunhe en marcha. Entà mudar un nòde: artura er ancian, còpia eth directòri sancer, compròva qu’er ancian non se tornarà a aviar solet, e avia eth nau.
  - **Non restaures jamès un `votes.log` antic** en un validador. Eth nòde poirie tornar a signar quauquarren que ja signèc.
- **Era clau deth nòde ei ena maquina**, pr’amor que signe damb era. Protegís era maquina e era contrasenha.

## Actualizacions

### Automatica

`init` e `join` la dèishen **alugada**. Eth nòde installe solet es versions que publique era wallet qu’er stake age autorizat per votacion. S’er hilat non n’a autorizat cap, arrés pòt publicar e cada nòde s’actualize a man.

```sh
webchain autoupdate status     # the setting, the running version, the authorised wallet, the latest release
webchain autoupdate off        # this node is updated by hand from now on
webchain autoupdate on
```

`on` e `off` valen ath moment, tanben damb eth nòde en marcha, sense reiniciar-lo. Ei un ajustament deth tòn nòde: arrés mès lo decidís.

Com se passe:

1. Eth nòde ve en libre ua version mès naua qu’era sua, signada pera wallet autorizada, e demore eth tèrme qu’er hilat age fixat.
2. La installe en ua carpeta pròpria, `software/<huella>/`, laguens deth directòri deth nòde. Non tòque eth programa en marcha ne era tua còpia de git.
3. Compròve qu’era version naua s’avie çò de minim, demore un temps ar edart (entà que non reinicien toti es nòdes ath còp) e acabe. Eth lançador avie era naua.

Qué li cau ara maquina:

- **Qu’eth nòde s’age aviat damb `webchain start`** (dirèctament, damb `--detach` o des de systemd): ei eth lançador qui avie era version naua.
- **`npm` e accès ath registre de paquets**, quan ua version càmbie es sues dependéncies.
- **Espaci en disc** entà dues versions: se consèrven era vigenta e era anteriora, e es mès antiques s’esfacen.

**Abans de deishar-la alugada**, lieg eth risc en [Com foncione er hilat](11-como-funciona.md) e en [Èster validador](13-ser-validador.md): qui contròtle era wallet autorizada execute còdi ena tua maquina, damb es permisi der usuari deth nòde.

### Tornada endarrèr

Ei automatica e curbís un solet cas: qu’era version naua **non s’avie**. Se ua version installada se morís tres còps seguits abans de portar ua menuta en marcha, eth lançador l’apunte coma falhida (`software/bad.json`), torne ara anteriora e contunhe. Aqueth nòde non la installe un aute còp.

S’era anteriora tanpòc s’avie, era falha non ei dera version (un pòrt ocupat, eth disc plen): eth lançador retire era mèrca, ac anote e acabe, entà que t’ac guardes tu.

Non curbís ua version que s’avie e se compòrte mau. E `autoupdate off` evite que s’installen versions naues, mès non desinstalle era que ja i ei: contunhe d’èster era que s’avie mentre sigue mès naua qu’era tua còpia deth programa.

### A man

```sh
git pull && npm ci
webchain restart                 # or: sudo systemctl restart webchain
```

Se mantiès diuèrsi nòdes, actualiza-les d’un en un. Eth lançador ei era soleta pèça que non s’actualize soleta: càmbie quan actualizes a man.

### Es versions de protocòl an data

Quan er hilat apròve ua version de protocòl naua, entre en vigor passat un tèrme des dera aprovacion: ara madeish, {{param:protocolHours}} ores, o {{param:protocolUrgentHours}} se s’aprovèc coma urgenta. Son ajustaments der hilat e pòden valer 0; alavetz regís des deth blòc següent. Era data exacta se ve en **Hilat → Govèrn**. Eth tòn nòde a d’èster actualizat abans. Se non, dèishe de prepausar e de signar enquia que l’actualizes, e ac anote en sòn registre.

## Era tua declaracion

Qui mantie un nòde autrege des dera sua maquina çò qu’aubèrgue er hilat. Era declaracion ei un tèxte tòn, public, que ditz **jos quina lei opères, a qué te comprometes e com avisar-te d’un contengut**. Servís entà que qui tròbe quauquarren illicit sàpie a qui escríuer.

S’escriu en un fichèr de tèxte, damb es paragrafs separadi per ua linha en blanc, e se publique damb:

```sh
webchain statement statement.txt
webchain statement --remove          # withdraws it
```

- La signe era wallet deth nòde, e pague era comission: a besonh de sòlde liure.
- Sonque la pòt publicar un nòde qu’age prepausat aumens un blòc.
- Damb es règles actuaus, eth tèxte a d’auer aumens 40 caractèrs. Un de long se publique en diuèrses operacions, enquia 8, e cada ua pague era sua comission, qu’includís çò qu’ocupe aguest tròç de tèxte.
- Publicar un aute còp substituís era anteriora.

Tanben se pòt publicar des dera web, ena pagina **Legau**, damb era wallet deth nòde.

**A on se ve:** ath començament dera pagina **Legau**, entà qui entre peth tòn nòde.

## Retirar un contengut sonque en tòn nòde

Pòs hèr qu’eth **tòn** nòde dèishe de servir un contengut concrèt, tu solet e sense demorar cap de votacion: perque t’ac exigís ua autoritat, perque quauqu’un t’a avisat o perque l’as vist tu. Quan procedís e per qué existís aguesta via ei en [Per qué existís e qué defen](10-valores.md) e en [Libertats e limits](10b-libertades-y-limites.md).

**Com se hig.** Edita `config.json`, en directòri deth nòde, e hig-i era lista `block`:

```json
"block": [
  "service:<app id>",
  "record:<store id>:<key>",
  "name:<name>",
  "domain:<domain>",
  "tx:<operation hash>"
]
```

Cada entrada a ua d’aqueres cinc formes: ua aplicacion, ua donada d’un magasèm, un nòm, un domeni o eth contengut d’ua operacion. Met-i sonque es que te calguen. Eth fichèr a de contunhar d’èster JSON valid: se non n’ei, eth nòde non s’avie e anote per qué.

**Cau reiniciar.** Eth nòde lieg era lista en aviar-se:

```sh
webchain restart
curl http://localhost:8080/_/api/hidden      # "local" lists what this node blocks on its own
```

**Enquia a on arribe:**

- Eth tòn nòde dèishe de servir aqueth contengut ena web e enes consultes normaus. Ua aplicacion blocada respon damb ua pagina que ditz que s’a retirat; ua donada blocada arribe sense valor.
- Ei public: era lista se ve en **Hilat → Retirades**, en tòn nòde, coma blocat sonque en aqueth nòde.

**Enquia a on non arribe:**

- **Es auti nòdes lo contunhen de servir.** Entà retirar-lo de tot er hilat cau ua votacion.
- **Non esface arren.** Eth contengut contunhe ena tua còpia deth libre, e aquera còpia s’autrege sancera a quinsevolh nòde que la demane entà méter-se ath dia.
- **Eth programa non susvelhe eth contengut per tu.** Te’n sabes perque quauqu’un t’avise o perque t’ac exigís ua autoritat.

Se çò que cau retirar son donades personaus, es limits der esfaçament son en [Donades personaus](16-datos-personales.md).

## Còpies de seguretat

**Qué sauvar:**

| Qué | Per qué |
| --- | --- |
| `node.json` e era contrasenha (per separat) | Ei era identitat deth nòde. Sense era, er stake metut en aquera adreça demore en un nòde que non pòt signar. |
| `wallets/` | Es autes claus deth directòri. |
| `config.json` | Era tua configuracion: adreça, HTTPS, lista de blocatge. |
| `genesis.json` | Er inici der hilat. Tanben se pòt tornar a demanar a un aute nòde damb `join`. |

Eth libre (`blocks.jsonl`, `blobs/`) se pòt tornar a descargar des auti nòdes, se n’i a. En un hilat d’un solet nòde, era soleta còpia ei era tua. `certs/`, `software/`, `node.log` e `lock.<n>` non cau sauvar-les.

**Qué non hèr:**

- **Non còpies eth directòri damb eth nòde en marcha.** Eth libre e `votes.log` s’escriuen en aqueth moment, e era còpia pòt demorar a mieges. Artura eth nòde, còpia e avia.
- **Non restaures un `votes.log` antic** en un validador, ne avies era còpia mentre er originau foncione. Totes dues causes mien ara dobla signatura.
- **Non sauves era contrasenha ath costat dera còpia.** Es claus van chifrades: qui artenhe era còpia sense era contrasenha non les a.

## Es wallets deth nòde

Eth directòri deth nòde pòt sauvar mès wallets, ath delà dera deth nòde. Servissen entà signar operacions des deth terminau damb `--from <alias>`.

```sh
webchain wallet new <alias>          # creates a wallet and prints its address
webchain wallet list                 # every wallet in this directory, with balance and stake
webchain wallet export <alias>       # prints the private key (asks for the password)
webchain wallet export node          # this node's key
webchain wallet import <alias>       # stores an existing private key, read from standard input
```

- Er alias admet letres, chifres, `-` e `_`.
- `wallet import` non recep jamès era clau coma argument: demorarie ara vista en istoric e ena lista de procèssi. La lieg dera entrada estandard o dera variabla `WEBCHAIN_IMPORT_KEY`.
- `wallet export` mòstre era clau ena pantalha. Qui l’age contròtle era wallet. Hè-ac en ua maquina de confiança e neteja eth terminau dempús.
- Se non indiques `--from`, es comandes que signen utilizen era wallet `founder`, que sonque existís en directòri a on se creèc er hilat.
- `wallet list` a besonh de qu’eth nòde sigue en marcha, pr’amor que li demane es sòldes.

Non dèishes en servidor mès claus des qu’eth nòde a de besonh.

## Comandes utiles

| Comanda | Entà qué |
| --- | --- |
| `webchain join <url>` | Preparar un nòde entà un hilat que ja existís. |
| `webchain init` | Crear un hilat nau. |
| `webchain start` | Aviar eth nòde en prumèr plan. |
| `webchain start --detach` | Aviar-lo en dusau plan. |
| `webchain stop` | Demanar-li que s’arture. |
| `webchain restart` | Arturar-lo e aviar-lo un aute còp en dusau plan. |
| `webchain logs --lines 200` | Veir es darrères linhes deth registre. |
| `webchain status` | Veir eth darrèr blòc e guairi validadors e nòdes coneishudi i a. |
| `webchain password` | Cambiar era contrasenha des claus. |
| `webchain https <dominio>` | Activar HTTPS damb certificats automatics. |
| `webchain stake <nodo> <cantidad>` | Méter stake en un nòde. |
| `webchain transfer <dirección> <cantidad>` | Enviar tokens, per exemple sòlde liure ath nòde. |
| `webchain autoupdate status` | Veir era version en marcha e s’era actualizacion automatica ei alugada. |
| `webchain autoupdate on` / `off` | Alugar-la o amortar-la en aguest nòde. |
| `webchain statement <fichero>` | Publicar era tua declaracion. |
| `webchain wallet new` / `list` / `export` / `import` | Gestionar es wallets deth directòri. |
| `webchain --version` | Veir era version deth programa. |
| `webchain --help` | Veir totes es comandes. |

**Seguent:** [`llms.txt`](../llms.txt), eth resumit compacte en anglés entà agents d’IA. E se vòs tornar ath començament: [Qué ei webchain](01-que-es.md).

# Installare e mantenere un nodo

**A chi si rivolge:** a chi sta per installare un nodo su una macchina e per tenerlo in funzione: i comandi esatti, che cosa resta sul disco e che cosa fare quando qualcosa cambia.

**Che cosa conviene aver letto prima:** [Essere validatore](13-ser-validador.md), che spiega che cos’è validare, che cosa si riceve e che cosa si rischia. Questa pagina non lo ripete: è la parte pratica. Per capire che cosa fa il nodo al suo interno, [Come funziona la rete](11-como-funciona.md).

Tutto ciò che segue si fa con il programma `webchain` da un terminale. `webchain --help` mostra tutti i comandi, e `--lang` cambia la lingua dei messaggi.

## Che cosa serve

- **Una macchina accesa in modo stabile**, con connessione a Internet. Il progetto non ha pubblicato cifre di memoria né di disco. All’avvio, il nodo riesegue tutto il registro, quindi le esigenze crescono con l’uso della rete.
- **Node.js 22.7 o successivo**, con `npm`.
- **`git`**, per scaricare il programma e per aggiornarlo a mano.
- **Una porta raggiungibile dagli altri.** Per impostazione predefinita il nodo ascolta sulla 8080.
- **Un dominio**, se vuoi una connessione sicura (HTTPS). In quel caso il nodo usa le porte 80 e 443.
- **Un utente di sistema solo per il nodo.** Non è obbligatorio, ma è la scelta prudente: il programma si aggiorna da solo (più sotto), e ciò che installa viene eseguito con i permessi di quell’utente.

## Ottenere il programma

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain --version
```

Scarica il repository intero, senza `--depth`. La versione di una copia di git si calcola con il numero di modifiche del repository, e una copia troncata ne conta di meno.

Due cose che conviene sapere fin dall’inizio:

- **La directory del nodo.** Tutto ciò che il nodo conserva (chiavi, configurazione, registro) sta in una directory. Per impostazione predefinita è `.webchain`, dentro la cartella da cui esegui il comando. Se la vuoi altrove, aggiungi `--dir <ruta>` a **tutti** i comandi. In questa pagina si omette.
- **L’`alias` qui sopra** vale solo dentro la cartella del programma e in quella sessione del terminale.

## Unirsi a una rete che esiste già

```sh
webchain join https://a-node-of-the-network.example --url https://your-node.example
```

`join` chiede a quel nodo i dati di inizio della rete, crea la chiave del tuo nodo e lascia pronta la directory. Non avvia niente. Alla fine mostra **l’indirizzo del nodo** (comincia per `w`): è la sua identità, ed è su quell’indirizzo che si mette stake.

| Opzione | A che cosa serve |
| --- | --- |
| `--url <dirección>` | L’indirizzo pubblico da cui gli altri raggiungeranno il tuo nodo. Se non lo indichi, resta `http://localhost:<puerto>`, che serve solo per prove sulla stessa macchina. |
| `--port <número>` | La porta su cui ascolta. Per impostazione predefinita, 8080. |
| `--dir <ruta>` | La directory del nodo. Per impostazione predefinita, `.webchain`. |

## Creare una rete nuova

Solo se ciò che vuoi è una rete **tua**, a parte, per esempio per fare prove. Creare una propria rete non dà token né stake di nessun’altra.

```sh
webchain init --token "Credit" --symbol CRED
```

`init` crea l’inizio della rete, il primo nodo (che già valida) e il **wallet fondatore**, che nasce con tutti i token.

| Opzione | A che cosa serve |
| --- | --- |
| `--token "<nombre>"` | Nome del token. |
| `--symbol <SÍMBOLO>` | Il suo simbolo: da 2 a 8 lettere o cifre. |
| `--supply <cantidad>` | Con quanti token nasce la rete. Per impostazione predefinita, 100000000. |
| `--stake <cantidad>` | Quanti di essi nascono in stake sul primo nodo. Per impostazione predefinita, il minimo per validare con cui nasce la rete. |
| `--port`, `--url`, `--dir` | Come in `join`. |

All’inizio il wallet fondatore decide da solo: tutto lo stake iniziale è suo. Una volta avviata la rete, il nodo non ne ha bisogno. Conserva la sua chiave fuori dalla macchina (`webchain wallet export founder`) e togli da essa il file `wallets/founder.json`.

## Che cosa resta nella directory del nodo

| File o cartella | Che cos’è |
| --- | --- |
| `node.json` | La chiave del nodo, cifrata con la tua password. Con essa firma i blocchi. |
| `wallets/` | Altri wallet conservati in questa directory, cifrati allo stesso modo. Con `init`, qui c’è `founder.json`. |
| `config.json` | La configurazione di **questo** nodo: porta, indirizzo, nodi che conosce, aggiornamento automatico, HTTPS ed elenco locale di blocco. |
| `genesis.json` | L’inizio della rete. È uguale su tutti i nodi della stessa rete. |
| `blocks.jsonl` | Il registro: un blocco per riga, con le sue firme. |
| `blobs/` | I file delle applicazioni pubblicate. |
| `votes.log` | Ciò che questo nodo ha firmato. Gli impedisce di firmare due volte la stessa cosa. |
| `lock.<n>` | Segnala che c’è un nodo in funzione con questa directory. Lo gestisce il programma. |
| `node.log` | Il log del nodo quando gira in background. |
| `software/` | Le versioni installate dall’aggiornamento automatico. |
| `certs/` | I certificati di HTTPS, se lo attivi. |
| `repair.json` | Solo se il nodo ha dovuto ripararsi dopo essere rimasto solo su un ramo. |

Le chiavi, la configurazione e il registro vengono creati leggibili solo dall’utente che esegue il nodo.

## La password delle chiavi

La prima volta che crei una chiave in una directory (`init`, `join` o `wallet new`), il programma ti chiede di **scegliere una password**: due volte, senza mostrare ciò che digiti, e di 8 caratteri o più. Con essa si cifrano tutte le chiavi private di quella directory. Sul disco resta leggibile solo l’indirizzo.

Viene chiesta di nuovo ogni volta che serve una chiave: per avviare il nodo, per firmare un’operazione e per esportare una chiave. Il nodo tiene la sua chiave in memoria solo finché è in funzione.

**Una password dimenticata non si può recuperare.** Conservala in un posto sicuro, fuori dalla macchina.

Il programma la cerca in quest’ordine:

1. nel file che indichi con `--password-file <fichero>`;
2. nella variabile d’ambiente `WEBCHAIN_PASSWORD`;
3. chiedendola nel terminale.

```sh
webchain start --password-file /etc/webchain/password.txt
```

**Avviare senza nessuno davanti.** Un nodo che si avvia da solo (dopo un riavvio della macchina, per esempio) ha bisogno di prendere la password da qualche parte, e ci sono solo quei due modi: il file o la variabile. Le chiavi sono allora sicure quanto quel posto. Che possa leggerlo solo l’utente del nodo o l’amministratore, e meglio l’archivio dei segreti del tuo sistema che un file accanto alle chiavi.

**Cambiarla:**

```sh
webchain password
```

Chiede quella attuale e quella nuova (due volte). Cifra di nuovo tutte le chiavi della directory, tutte o nessuna: se viene interrotto, il comando successivo completa il cambio o lascia tutte con la password precedente. Per farlo senza terminale, quella nuova si passa nella variabile `WEBCHAIN_NEW_PASSWORD`. Un nodo in funzione continua a funzionare; la password nuova servirà al prossimo avvio, quindi cambiala anche là dove la tieni conservata per l’avvio.

## Avviare, fermare e guardare

```sh
webchain start               # foreground: stops with Ctrl+C or when you close the terminal
webchain start --detach      # background: asks for the password, starts the node and returns
webchain stop                # asks the background node to stop
webchain restart             # stops it and starts it again in the background
webchain logs                # the last 40 lines of <dir>/node.log
webchain logs --lines 200
webchain status              # chain, last block, validators, known nodes, token
```

- **`start`** lascia il nodo in primo piano e scrive nel terminale ciò che va annotando. Con `--port` o `--url` cambia la porta o l’indirizzo, e la modifica resta salvata.
- **`start --detach`** lo lascia in background. La password passa al nodo in memoria: non viene scritta sul disco. Ciò che annota va in `node.log`.
- **`stop` e `restart` chiedono al nodo di fermarsi**; non uccidono nessun processo. Se nella directory c’è un processo che potrebbe essere il nodo ma non risponde come tale, non fermano niente, non avviano niente e te lo dicono. `restart` verifica la password prima di fermare, e se il nodo non era in funzione, lo avvia.
- **`status`** interroga il nodo di questa directory. Con `--node <dirección>` ne interroga un altro.
- **Mentre ricarica il registro, il nodo non risponde ancora.** Subito dopo l’avvio, `status` può dire che non c’è connessione, e `stop` che il processo non risponde. Aspetta e riprova.

Può esserci un solo nodo in funzione per directory. Un secondo avvio viene rifiutato, e il programma lo dice.

### Che cos’è il launcher

`webchain start` non è il nodo: è un piccolo **launcher** che avvia il nodo come processo figlio. Fa quattro cose:

1. Sceglie quale programma avviare: la versione installata dall’aggiornamento automatico, se è più nuova del programma da cui lo lanci; altrimenti, quello.
2. Passa la password al nodo a ogni avvio, senza lasciarla sul disco né in vista di altri processi.
3. Lo riavvia quando il nodo termina chiedendolo: perché ha installato una versione nuova, o perché si è riparato dopo essere rimasto solo su un ramo.
4. Torna alla versione precedente se una versione installata non si avvia (più sotto).

**Non è un supervisore.** Se il nodo muore per conto suo, il launcher termina con lui e nessuno lo riavvia.

### Dopo un’interruzione o un riavvio della macchina

Un nodo avviato a mano (`start` o `start --detach`) **non torna da solo**. Bisogna avviarlo di nuovo e dare la password.

All’avvio, il nodo riesegue il registro che ha sul disco, chiede agli altri i blocchi che gli mancano e prosegue. Ciò che aveva già firmato sta in `votes.log`, e non lo firma due volte. Se `votes.log` esiste e non si può leggere, il nodo non si avvia: non cancellarlo senza sapere fino a quale blocco ha firmato.

Un caso raro: dopo un blackout, il sistema può aver dato il numero di processo del nodo morto a un altro programma. Il nodo, nel dubbio, non si avvia, e ti dice quale file `lock.<n>` cancellare. Cancellalo solo se sei sicuro che non ci sia nessun nodo in funzione con quella directory.

In alcuni casi il nodo si ferma anche di proposito, e lo annota: se non riesce a scrivere sul disco, o se la rete è passata a una versione di protocollo che il tuo programma non conosce (allora smette di proporre e di firmare finché non lo aggiorni).

### Farlo avviare dal sistema

Per un nodo stabile, lascia che sia il sistema ad avviarlo e a sorvegliarlo. Con systemd:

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

`/etc/webchain/password.env` ha una sola riga, `WEBCHAIN_PASSWORD=…`, e deve poterla leggere solo l’amministratore (`chmod 600`).

Per una stessa directory, usa systemd **oppure** `--detach`, non tutti e due. Con systemd, per fermare e riavviare usa `systemctl`, e per leggere il log, `journalctl`.

## HTTPS

```sh
webchain https your-node.example
webchain restart
```

Il primo comando cambia solo la configurazione; vale dall’avvio successivo. Da quel momento il nodo ascolta sulla porta 80 (HTTP) e sulla 443 (HTTPS), il suo indirizzo diventa `https://your-node.example`, e chiede e rinnova da solo i certificati a Let’s Encrypt. Attivandolo accetti le condizioni di Let’s Encrypt.

Che cosa serve **prima**:

- **DNS.** Il dominio deve puntare alla macchina del nodo. L’autorità di certificazione verifica il nome raggiungendo il nodo sulla porta 80.
- **Porte.** La 80 e la 443 devono essere aperte da Internet. Nella maggior parte dei sistemi, le porte sotto la 1024 richiedono permessi speciali: tienine conto se il nodo gira con un utente dedicato.

Varianti:

```sh
webchain https www.example.com example.com             # several names: the first is the main address
webchain https your-node.example --email you@example.com   # contact address for the certificate authority
webchain https your-node.example --proxy               # keep the node on its port, behind a reverse proxy (Caddy)
```

- Con più nomi, tutti devono puntare alla macchina. Ripetere il comando sostituisce l’elenco.
- Con `--proxy` il nodo non chiede certificati: il comando scrive un file `Caddyfile` nella directory del nodo, ed è Caddy, messo davanti, a servire le porte 80 e 443.

Il nodo chiede inoltre il certificato di ogni dominio proprio che qualcuno abbia noleggiato nella rete, che sia verificato e che punti via DNS al tuo nodo. Non devi fare niente per questo.

## Validare

Il tuo nodo serve la rete da quando si avvia. Perché inoltre **validi**, il suo indirizzo deve raggiungere il minimo di stake: in questo momento, {{tokens:minStake}}.

Mettere stake è un’operazione che firma **chi ha i token**, non il nodo. Si fa dal sito, o da un terminale con un wallet conservato in quella directory:

```sh
webchain stake <node-address> <amount> --from <alias>
webchain transfer <node-address> <amount> --from <alias>     # a small free balance for the node's own fees
```

Il secondo comando invia saldo libero al wallet del nodo. Gli serve per ciò che firma per conto suo (ogni verifica di un dominio richiede che siano liberi {{maxfee:transfer}}) e per pubblicare la sua dichiarazione.

Tre cose che chi gestisce un validatore deve tenere presenti. Il dettaglio è in [Essere validatore](13-ser-validador.md):

- **Se il nodo non firma**, non c’è penalizzazione e nessuno lo mette da parte. Ma il suo stake non rende, non propone blocchi, e continua a contare per i due terzi necessari: con abbastanza nodi caduti, la rete si ferma. Il sito lo mostra in **Rete**, e avvisa chi vi ha messo stake.
- **La doppia firma viene penalizzata**: viene distrutta una parte dello stake del nodo (in questo momento, il {{param:slashPct}} %), anche di quello messo da altri. Quasi sempre è una disattenzione, e ce ne sono due da evitare:
  - **Mai due nodi con la stessa chiave.** Non avviare una copia della directory su un’altra macchina mentre l’originale è ancora in funzione. Per traslocare un nodo: ferma il vecchio, copia la directory intera, verifica che il vecchio non si riavvierà da solo, e avvia il nuovo.
  - **Non ripristinare mai un vecchio `votes.log`** su un validatore. Il nodo potrebbe firmare di nuovo qualcosa che ha già firmato.
- **La chiave del nodo sta sulla macchina**, perché firma con essa. Proteggi la macchina e la password.

## Aggiornamenti

### Automatico

`init` e `join` lo lasciano **attivato**. Il nodo installa da solo le versioni pubblicate dal wallet che lo stake abbia autorizzato con una votazione. Se la rete non ne ha autorizzato nessuno, nessuno può pubblicare e ogni nodo si aggiorna a mano.

```sh
webchain autoupdate status     # the setting, the running version, the authorised wallet, the latest release
webchain autoupdate off        # this node is updated by hand from now on
webchain autoupdate on
```

`on` e `off` valgono subito, anche con il nodo in funzione, senza riavviarlo. È un’impostazione del tuo nodo: nessun altro la decide.

Come avviene:

1. Il nodo vede nel registro una versione più nuova della sua, firmata dal wallet autorizzato, e aspetta il termine che la rete ha fissato.
2. La installa in una cartella propria, `software/<huella>/`, dentro la directory del nodo. Non tocca il programma in funzione né la tua copia di git.
3. Verifica che la versione nuova si avvii quel minimo, aspetta un tempo a caso (perché non si riavviino tutti i nodi insieme) e termina. Il launcher avvia quella nuova.

Che cosa serve alla macchina:

- **Che il nodo sia stato avviato con `webchain start`** (direttamente, con `--detach` o da systemd): è il launcher ad avviare la versione nuova.
- **`npm` e accesso al registry dei pacchetti**, quando una versione cambia le sue dipendenze.
- **Spazio su disco** per due versioni: si conservano quella in uso e la precedente, e le più vecchie vengono cancellate.

**Prima di lasciarlo attivato**, leggi il rischio in [Come funziona la rete](11-como-funciona.md) e in [Essere validatore](13-ser-validador.md): chi controlla il wallet autorizzato esegue codice sulla tua macchina, con i permessi dell’utente del nodo.

### Ritorno alla versione precedente

È automatico e copre un solo caso: che la versione nuova **non si avvii**. Se una versione installata muore tre volte di seguito prima di essere stata in funzione un minuto, il launcher la segna come fallita (`software/bad.json`), torna alla precedente e prosegue. Quel nodo non la installa un’altra volta.

Se nemmeno la precedente si avvia, il guasto non è della versione (una porta occupata, il disco pieno): il launcher toglie il segno, lo annota e termina, perché sia tu a guardare.

Non copre una versione che si avvia e si comporta male. E `autoupdate off` evita che si installino versioni nuove, ma non disinstalla quella che c’è già: resta quella che si avvia finché è più nuova della tua copia del programma.

### A mano

```sh
git pull && npm ci
webchain restart                 # or: sudo systemctl restart webchain
```

Se gestisci più nodi, aggiornali uno alla volta. Il launcher è l’unico pezzo che non si aggiorna da solo: cambia quando aggiorni a mano.

### Le versioni di protocollo hanno una data

Quando la rete approva una nuova versione di protocollo, questa entra in vigore trascorso un termine dall’approvazione: in questo momento, {{param:protocolHours}} ore, o {{param:protocolUrgentHours}} se è stata approvata come urgente. Sono impostazioni della rete e possono valere 0; in tal caso vale dal blocco successivo. La data esatta si vede in **Rete → Governance**. Il tuo nodo deve essere aggiornato prima. Altrimenti, smette di proporre e di firmare finché non lo aggiorni, e lo annota nel suo log.

## La tua dichiarazione

Chi gestisce un nodo consegna dalla propria macchina ciò che la rete ospita. La dichiarazione è un testo tuo, pubblico, che dice **sotto quale legge operi, a che cosa ti impegni e come segnalarti un contenuto**. Serve perché chi trova qualcosa di illecito sappia a chi scrivere.

Si scrive in un file di testo, con i paragrafi separati da una riga vuota, e si pubblica con:

```sh
webchain statement statement.txt
webchain statement --remove          # withdraws it
```

- La firma il wallet del nodo, che paga la commissione: ha bisogno di saldo libero.
- Può pubblicarla solo un nodo che abbia proposto almeno un blocco.
- Con le regole attuali, il testo deve avere almeno 40 caratteri. Un testo lungo si pubblica in più operazioni, fino a 8, e ciascuna paga la sua commissione, che comprende lo spazio occupato da quel pezzo di testo.
- Pubblicarla di nuovo sostituisce la precedente.

Si può pubblicare anche dal sito, nella pagina **Note legali**, con il wallet del nodo.

**Dove si vede:** all’inizio della pagina **Note legali**, per chi entra dal tuo nodo.

## Rimuovere un contenuto solo sul tuo nodo

Puoi fare in modo che il **tuo** nodo smetta di servire un contenuto preciso, da solo e senza aspettare nessuna votazione: perché te lo impone un’autorità, perché qualcuno ti ha avvisato o perché l’hai visto tu. Quando è il caso e perché esiste questa via è spiegato in [Perché esiste e che cosa difende](10-valores.md) e in [Libertà e limiti](10b-libertades-y-limites.md).

**Come si aggiunge.** Modifica `config.json`, nella directory del nodo, e aggiungi l’elenco `block`:

```json
"block": [
  "service:<app id>",
  "record:<store id>:<key>",
  "name:<name>",
  "domain:<domain>",
  "tx:<operation hash>"
]
```

Ogni voce ha una di quelle cinque forme: un’applicazione, un dato di un archivio, un nome, un dominio o il contenuto di un’operazione. Metti solo quelle che ti servono. Il file deve restare JSON valido: se non lo è, il nodo non si avvia e annota perché.

**Bisogna riavviare.** Il nodo legge l’elenco all’avvio:

```sh
webchain restart
curl http://localhost:8080/_/api/hidden      # "local" lists what this node blocks on its own
```

**Fin dove arriva:**

- Il tuo nodo smette di servire quel contenuto nel sito e nelle consultazioni normali. Un’applicazione bloccata risponde con una pagina che dice che è stata rimossa; un dato bloccato arriva senza valore.
- È pubblico: l’elenco si vede in **Rete → Rimozioni**, sul tuo nodo, come bloccato solo su quel nodo.

**Fin dove non arriva:**

- **Gli altri nodi continuano a servirlo.** Per rimuoverlo da tutta la rete serve una votazione.
- **Non cancella niente.** Il contenuto resta nella tua copia del registro, e quella copia viene consegnata intera a qualsiasi nodo che la chieda per mettersi in pari.
- **Il programma non sorveglia i contenuti al posto tuo.** Lo vieni a sapere perché qualcuno ti avvisa o perché te lo impone un’autorità.

Se ciò che va rimosso sono dati personali, i limiti della cancellazione sono in [Dati personali](16-datos-personales.md).

## Copie di sicurezza

**Che cosa conservare:**

| Che cosa | Perché |
| --- | --- |
| `node.json` e la password (separatamente) | È l’identità del nodo. Senza di essa, lo stake messo su quell’indirizzo resta su un nodo che non può firmare. |
| `wallets/` | Le altre chiavi della directory. |
| `config.json` | La tua configurazione: indirizzo, HTTPS, elenco di blocco. |
| `genesis.json` | L’inizio della rete. Si può anche richiedere a un altro nodo con `join`. |

Il registro (`blocks.jsonl`, `blobs/`) si può scaricare di nuovo dagli altri nodi, se ce ne sono. In una rete di un solo nodo, l’unica copia è la tua. `certs/`, `software/`, `node.log` e `lock.<n>` non serve conservarli.

**Che cosa non fare:**

- **Non copiare la directory con il nodo in funzione.** Il registro e `votes.log` sono in scrittura, e la copia può restare a metà. Ferma il nodo, copia e avvia.
- **Non ripristinare un vecchio `votes.log`** su un validatore, e non avviare la copia mentre l’originale funziona. Entrambe le cose portano alla doppia firma.
- **Non conservare la password insieme alla copia.** Le chiavi sono cifrate: chi ottiene la copia senza la password non le ha.

## I wallet del nodo

La directory del nodo può conservare altri wallet, oltre a quello del nodo. Servono per firmare operazioni dal terminale con `--from <alias>`.

```sh
webchain wallet new <alias>          # creates a wallet and prints its address
webchain wallet list                 # every wallet in this directory, with balance and stake
webchain wallet export <alias>       # prints the private key (asks for the password)
webchain wallet export node          # this node's key
webchain wallet import <alias>       # stores an existing private key, read from standard input
```

- L’alias ammette lettere, cifre, `-` e `_`.
- `wallet import` non riceve mai la chiave come argomento: resterebbe in vista nella cronologia e nell’elenco dei processi. La legge dallo standard input o dalla variabile `WEBCHAIN_IMPORT_KEY`.
- `wallet export` mostra la chiave sullo schermo. Chi ce l’ha controlla il wallet. Fallo su una macchina fidata e poi pulisci il terminale.
- Se non indichi `--from`, i comandi che firmano usano il wallet `founder`, che esiste solo nella directory in cui è stata creata la rete.
- `wallet list` ha bisogno che il nodo sia in funzione, perché gli chiede i saldi.

Non lasciare sul server più chiavi di quelle che servono al nodo.

## Comandi utili

| Comando | A che cosa serve |
| --- | --- |
| `webchain join <url>` | Preparare un nodo per una rete che esiste già. |
| `webchain init` | Creare una rete nuova. |
| `webchain start` | Avviare il nodo in primo piano. |
| `webchain start --detach` | Avviarlo in background. |
| `webchain stop` | Chiedergli di fermarsi. |
| `webchain restart` | Fermarlo e avviarlo di nuovo in background. |
| `webchain logs --lines 200` | Vedere le ultime righe del log. |
| `webchain status` | Vedere l’ultimo blocco e quanti validatori e nodi noti ci sono. |
| `webchain password` | Cambiare la password delle chiavi. |
| `webchain https <dominio>` | Attivare HTTPS con certificati automatici. |
| `webchain stake <nodo> <cantidad>` | Mettere stake su un nodo. |
| `webchain transfer <dirección> <cantidad>` | Inviare token, per esempio saldo libero al nodo. |
| `webchain autoupdate status` | Vedere la versione in funzione e se l’aggiornamento automatico è attivato. |
| `webchain autoupdate on` / `off` | Attivarlo o disattivarlo su questo nodo. |
| `webchain statement <fichero>` | Pubblicare la tua dichiarazione. |
| `webchain wallet new` / `list` / `export` / `import` | Gestire i wallet della directory. |
| `webchain --version` | Vedere la versione del programma. |
| `webchain --help` | Vedere tutti i comandi. |

**Successiva:** [`llms.txt`](../llms.txt), il riassunto compatto in inglese per agenti di IA. E se vuoi tornare all’inizio: [Che cos’è webchain](01-que-es.md).

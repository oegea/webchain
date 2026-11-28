# Essere validatore

**A chi si rivolge:** a chi vuole capire che cos’è validare e che cosa comporta gestire un nodo.

**Che cosa conviene aver letto prima:** [Come si ottengono i token](03-como-se-obtienen.md), [Come funziona la rete](11-como-funciona.md) e [Distribuzione e governance](12-reparto-y-gobierno.md).

**Com’è oggi:** Non si cercano validatori: non c’è un bando né ci sono condizioni pubblicate. I nodi che validano sono dell’autore e di persone che lui conosce personalmente e che fanno parte del progetto, con cui ne ha parlato. Il protocollo è aperto: chiunque può mettere su un nodo con il programma, che è libero. Mettere su un proprio nodo, o una propria rete, non significa ricevere token né stake di questa.

## Che cos’è validare

Un validatore è un nodo con stake sufficiente a suo nome. Fa due cose:

- **Propone blocchi quando gli tocca.** Prende operazioni in attesa, le esegue e diffonde il blocco.
- **Verifica e firma i blocchi degli altri.** Esegue ogni blocco proposto per conto proprio e lo firma solo se ottiene esattamente lo stesso risultato.

Un blocco è definitivo quando lo firmano validatori con più di due terzi dello stake che valida. Con lo stake distribuito, nessun validatore decide da solo. All’inizio non è così: finché un nodo raccoglie più di due terzi dello stake che valida, le sue firme bastano a confermare un blocco, e senza di esso la rete si ferma.

Gestire un nodo e governare la rete sono cose diverse. Il voto ce l’ha chi **mette** lo stake, non chi gestisce la macchina. Se altre persone mettono stake sul tuo nodo, votano loro con il proprio.

## Che cosa serve

**Una macchina accesa in modo stabile.** Per una rete piccola basta una macchina modesta; il progetto non ha pubblicato cifre di memoria né di disco. Tieni presenti due limiti attuali: all’avvio, il nodo riesegue tutto il registro, e tiene lo storico in memoria, quindi le esigenze crescono con l’uso.

**Node.js 22.7 o successivo**, e il programma del repository.

**Connessione stabile e un indirizzo web che gli altri possano raggiungere.** Un nodo ascolta per impostazione predefinita sulla porta 8080. Per un nodo pubblico conviene avere un dominio e una connessione sicura (HTTPS): il programma chiede e rinnova i certificati da solo (`webchain https tu-dominio.example`), una volta che il dominio punta alla macchina. Quel comando sposta il nodo sulle porte 80 e 443, che nella maggior parte dei sistemi richiedono permessi speciali: tienilo presente quando lo esegui con un utente dedicato.

**Stake.** Il nodo valida quando raccoglie il minimo: in questo momento, {{tokens:minStake}}. Può metterlo chi lo gestisce, altre persone o un misto. In questa rete, quello stake lo mette o lo cede l’autore.

**Saldo libero nel wallet del nodo.** Il nodo firma per conto proprio la verifica dei domini, che consuma commissione (segnalare una doppia firma è gratuito finché c’è una penalizzazione). Con le impostazioni di oggi basta pochissimo: ogni verifica richiede di avere liberi {{maxfee:transfer}}. Quel saldo lo invia all’indirizzo del nodo chi lo gestisce, o chiunque altro; basta allo scopo ciò che la rete consegna con **Chiedi token**.

**Tempo e voglia di mantenerlo.** È un programma sperimentale: bisognerà aggiornare, guardare ciò che il nodo va annotando e reagire se qualcosa si guasta.

## Che cosa ricevi

- **Ciò che non viene distrutto delle commissioni dei blocchi che proponi** (in questo momento viene distrutto il {{param:burnPct}} %). Arriva nel wallet del nodo. Proponi in proporzione allo stake del tuo nodo.
- **Il rendimento dello stake che hai messo tu stesso**, nella percentuale fissata da un’impostazione (in questo momento, il {{pct:rewardBps}} % all’anno), finché il tuo nodo valida e firma. Il rendimento dello stake che altri mettono sul tuo nodo è loro.
- **Voto**, in proporzione al tuo stake.

Ciò che si riceve qui è peso nella rete e margine per usarla, non denaro. Con le impostazioni di oggi, ciò che rende lo stake di un validatore basta per usare la rete con ampio margine.

## Che cosa rischi

**Lo stake ceduto.** Se l’autore cede stake a qualcuno, lo fa senza niente in cambio, e chi lo riceve decide che cosa farne. Il token ceduto può portare una restrizione tecnica («obbligato allo stake» fino a una data): è una proprietà di quei token. Con essa non possono essere tolti dallo stake fino alla data, ma possono essere spostati su un altro nodo (ciò che è stato spostato resta per un periodo «in transito» prima di potersi spostare di nuovo). Finché stanno su un nodo spento, contano per i due terzi, non firmano e non rendono.

**La doppia firma.** Se il tuo nodo firma, nello stesso tentativo, due versioni diverse dello stesso blocco, chiunque può presentare le due firme come prova, e viene distrutta una parte dello stake del nodo (in questo momento, il {{param:slashPct}} %): del tuo **e di quello di chi lo ha messo sul tuo nodo**. Non serve la malafede. Le cause abituali sono disattenzioni:

- avviare due nodi con la stessa chiave (`node.json`);
- ripristinare una vecchia copia del file delle firme del nodo (`votes.log`, nella directory del nodo) su un validatore in funzione.

**L’inattività.** Se il tuo nodo non firma, non c’è penalizzazione e nessuno lo mette da parte. Ma finché non firma, il suo stake non rende, tu non proponi blocchi, e il sito avvisa chi ha messo stake sul tuo nodo che la sua parte non sta rendendo. Possono portarlo su un altro nodo quando vogliono.

C’è inoltre un effetto su tutti: lo stake di un nodo caduto continua a contare per i due terzi necessari. Con abbastanza nodi caduti, la rete si ferma.

**La chiave del nodo.** Deve stare sulla macchina, perché il nodo firma con essa. Se trapela, qualcuno può firmare a nome del tuo nodo e provocare una penalizzazione.

**L’aggiornamento automatico.** Se lo lasci attivato (lo è per impostazione predefinita), chi controlla il wallet che pubblica esegue codice sulla tua macchina. Leggi prima [Come funziona](11-como-funciona.md), ed esegui il nodo con un utente di sistema dedicato.

**La tua responsabilità.** È il rischio più serio per una persona reale. Chi gestisce un nodo consegna dalla propria macchina ciò che la rete ospita, e ne risponde secondo la legge del luogo in cui vive. Per questo hai due strumenti:

- **Bloccare un contenuto sul tuo nodo**, da solo. Si fa aggiungendo il contenuto all’elenco `block` del file `config.json` del nodo, in una di queste forme: `service:<identificador de la aplicación>`, `record:<almacén>:<clave>`, `name:<nombre>`, `domain:<dominio>` o `tx:<huella de la operación>`. Il nodo legge quell’elenco all’avvio (bisogna riavviarlo perché la modifica abbia effetto), e lo mostra pubblicamente.
- **Pubblicare la tua dichiarazione**: sotto quale legge operi, a che cosa ti impegni e come segnalarti un contenuto. Compare all’inizio della pagina **Note legali** per chi entra dal tuo nodo. Si pubblica da quella stessa pagina con il wallet del nodo, o con `webchain statement fichero.txt`. Può farlo un nodo che abbia proposto almeno un blocco.

Come vieni a sapere che c’è qualcosa da bloccare: perché qualcuno ti avvisa tramite il recapito che hai pubblicato, o perché te lo impone un’autorità. Il programma non sorveglia i contenuti al posto tuo.

## Come si mette su, in sintesi

Il file `README.md` del repository contiene la procedura passo per passo. La guida pratica, comando per comando, è in [Installare e mantenere un nodo](24-operar-un-nodo.md). A grandi linee:

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain join https://un-nodo-de-la-red.example --url https://tu-nodo.example
webchain start
```

`join` ti chiede di scegliere una password (protegge la chiave del nodo sul disco) e ti mostra **l’indirizzo del nodo**. Il nodo scarica il registro, lo verifica rieseguendolo e comincia a servire. Perché validi, qualcuno deve mettere stake su quell’indirizzo fino a raggiungere il minimo.

Per un nodo stabile, lascia che sia il sistema ad avviarlo (il `README.md` contiene un esempio). Tieni presente che un nodo che si avvia senza nessuno davanti ha bisogno di prendere la sua password da qualche parte, e le chiavi sono allora sicure quanto quel posto.

## Come si mantiene

- **Aggiornare.** Per impostazione predefinita il nodo si aggiorna da solo con ciò che pubblica il wallet autorizzato. Puoi vederlo e cambiarlo con `webchain autoupdate status`, `off` e `on`. A mano: `git pull && npm ci` e `webchain restart`.
- **Le versioni di protocollo hanno una data.** Quando ne viene approvata una, il tuo nodo deve essere aggiornato prima dell’ora in cui entra in vigore: in questo momento, {{param:protocolHours}} ore dopo l’approvazione (se quel termine è 0, subito). Altrimenti, si ferma da solo finché non lo aggiorni.
- **Copie.** Conserva una copia della directory del nodo, ma **non ripristinare mai un vecchio file delle firme** su un validatore in funzione: potrebbe firmare di nuovo qualcosa che ha già firmato.
- **Guardare.** `webchain status` mostra il numero dell’ultimo blocco e quanti validatori e nodi noti ci sono; `webchain logs`, ciò che il nodo va annotando. Nel sito, **Rete** mostra se il tuo nodo sta firmando.
- **Ripartire il rischio.** Non mettere più validatori sulla stessa macchina né presso lo stesso fornitore.

## La fase attuale

È un progetto personale. La rete è cominciata con un nodo, quello dell’autore. Non si cercano validatori: non c’è un bando né ci sono condizioni pubblicate. I nodi che validano sono dell’autore e di persone che lui conosce personalmente e che fanno parte del progetto, con cui ne ha parlato. Il protocollo è aperto: chiunque può mettere su un nodo con il programma, che è libero. Distribuire la governance della rete resta un obiettivo, e lo si fa per quella via: cedendo stake a persone che l’autore conosce.

Per scrivere all’autore: per email a `imoriol@duck.com`, o su `https://github.com/oegea/webchain` (quest’ultimo è pubblico).

**Successiva:** [Sicurezza del progetto](14-seguridad-del-proyecto.md)

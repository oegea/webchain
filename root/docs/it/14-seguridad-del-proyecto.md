# Sicurezza del progetto: come è stato messo alla prova e come segnalare un difetto

**A chi si rivolge:** a chi vuole sapere quanto può fidarsi del programma, e a chi ha trovato un difetto e vuole segnalarlo.

**Che cosa conviene aver letto prima:** [Come funziona la rete](11-como-funciona.md).

## Il metodo: cicli di attacco indipendenti

Chi scrive un programma prova ciò che gli viene in mente. Un attaccante prova ciò che non è venuto in mente a chi l’ha scritto. Per questo le prove fatte in proprio non bastano.

Il metodo seguito qui consiste nel ripetere **cicli di attacco**. In ogni ciclo, un revisore che non ha scritto il codice e che conosce le correzioni precedenti soltanto dai documenti riceve un incarico: rompere la rete e dimostrarlo. Conviene dire che cos’è quel revisore: in pratica, **un agente di intelligenza artificiale nuovo a ogni ciclo**, senza memoria dei precedenti. Non è un audit di un’azienda specializzata né di una persona esterna.

Ogni ciclo segue gli stessi passi:

1. Il codice viene congelato per tutta la sua durata. Il revisore lavora in sola lettura, avvia i propri nodi e attacca.
2. Consegna un rapporto: ogni difetto trovato, la sua gravità e lo script che lo dimostra (un piccolo programma che riproduce l’attacco passo per passo). Distingue ciò che è dimostrato da ciò che è sospettato, e dice che cosa non è riuscito a provare.
3. Ogni difetto grave viene riprodotto prima di darlo per certo.
4. Viene corretto cercando la causa di fondo, non coprendo il caso specifico. Se la correzione di fondo è troppo grande, non la si maschera: viene annotata come limite noto.
5. Ogni difetto corretto lascia una prova che riproduce l’attacco, e lo script dell’attaccante viene eseguito di nuovo contro la correzione.
6. Si scrive che cosa non ha funzionato, perché è stato possibile abusarne, perché non è stato visto prima e come può ripetersi. E si lancia il ciclo successivo, con un revisore nuovo.

Si considera **grave** ciò che permette di creare o distruggere token, rubare o congelare token altrui, far sballare la contabilità, saltare un periodo di attesa, falsare una votazione, fermare la rete o un nodo con poco costo, far sì che nodi onesti calcolino risultati diversi, o bloccare le operazioni altrui.

Oltre ai cicli, il progetto ha una batteria di prove automatiche che comprende una rete reale di quattro nodi.

## Quanti cicli e che cosa hanno trovato

Quando è stata scritta questa pagina (novembre 2026), il repository documentava **diciotto cicli**. Che cosa ne è uscito:

- **I primi cicli hanno trovato difetti gravi, e alcuni critici.** Tra questi: un modo per creare token dal nulla; vari modi per fermare l’intera rete senza avere stake e quasi senza costo; casi in cui due nodi onesti calcolavano risultati diversi; e un modo per annullare la penalizzazione per doppia firma.
- **Vari cicli hanno rotto la correzione del ciclo precedente.** È il dato più scomodo e il più utile: per un lungo tratto, ogni correzione che consisteva nell’alzare un limite o nel coprire il campo segnalato cadeva al ciclo successivo. Hanno retto le correzioni che hanno cambiato la progettazione.
- **Il ciclo 11 è stato il primo senza difetti gravi. Il 12, pensato per confermarlo, non l’ha confermato**: ha trovato una porta che nessuno aveva guardato (il file allegato a un’operazione), con due difetti critici.
- **Il ciclo 14 ha chiuso la prima versione** senza difetti gravi. Non ha trovato modo per cui qualcuno senza stake possa creare o rubare token, fermare la rete o scrivere nel registro senza pagare.
- **I cicli da 15 a 18 hanno coperto ciò che è stato aggiunto dopo**: le chiavi cifrate del nodo, i comandi per gestirlo, l’app del Ledger e l’aggiornamento automatico. Il 15 ha trovato tre problemi gravi (due negli strumenti di chi gestisce un nodo e uno nell’installazione dell’app del Ledger, che riguardava il computer dell’utente) e nessuno in ciò che il dispositivo firma. Il 16 ha trovato che la correzione del 15 apriva la porta a una doppia firma, e un altro difetto grave negli strumenti del nodo. Il 17 ha trovato altri due difetti gravi in correzioni recenti: il blocco che impedisce di avviare due volte lo stesso nodo aveva ancora una falla, e il Ledger poteva firmare una proposta mostrando in modo diverso un dato con effetto. Entrambi sono stati corretti. Nell’aggiornamento automatico il 17 non ha trovato niente di grave, anche se ha lavorato in buona parte leggendo il codice, il che non equivale a confermarlo. Il 18, questa volta eseguendo, non vi ha trovato a sua volta niente di grave.

I difetti si raggruppano in sette famiglie, che il progetto usa ora come lista di controllo:

1. Fidarsi di un dato scelto dall’avversario.
2. Imporre qualcosa a un terzo senza il suo consenso.
3. Usare il calcolo come arma: far sì che l’operazione di un altro esaurisca il suo limite.
4. Correggere una cosa e aprirne un’altra.
5. Correggere un dato derivato quando lo si legge, dopo aver cambiato ciò da cui dipende.
6. Avvisare di un problema invece di impedirlo.
7. Accettare un dato di un tipo diverso da quello atteso.

Il dettaglio di ogni ciclo si trova in `docs/seguridad-lecciones.md`, il metodo in `COMO_PROBAR_SEGURIDAD.md` e ciò che resta irrisolto in `PENDIENTES.md`, tutti e tre nel repository.

## Che cosa tutto questo non garantisce

- **Non dimostra che non restino difetti.** Diciotto cicli in cui quasi ognuno ha trovato qualcosa dicono soprattutto che il successivo può trovarne altri. Il criterio con cui è stata chiusa la prima versione non è stato «zero difetti», che non si raggiunge mai, ma questo: un ciclo in cui nessuno senza stake riesce a rubare, creare token, fermare la rete o scrivere senza pagare. Da allora, la regola è fare un ciclo quando cambiano il nucleo, il nodo, l’interprete che esegue le applicazioni o le regole. Non tutto ciò che è stato aggiunto l’ha già avuto.
- **Non dicono niente su ciò che può fare chi ha la maggioranza dello stake.** I cicli cercano ciò che può fare qualcuno **senza** quella maggioranza. Ciò che può fare chi ce l’ha (cambiare le regole) non è un difetto: è la progettazione, ed è spiegato in [Distribuzione e governance](12-reparto-y-gobierno.md).
- **Non è un audit esterno.** Nessuno di estraneo al progetto ha esaminato il codice in modo professionale.
- **Quasi tutto è stato provato su una sola macchina.** Non si è visto come si comportano macchine di tipo diverso che eseguono lo stesso registro.
- **Non c’è uso reale.** Una rete con poche persone non insegna ciò che insegna una con molte.
- **Ci sono pezzi meno collaudati di altri.** L’aggiornamento automatico è il più delicato; l’app del Ledger è stata provata su un unico dispositivo fisico; e il visualizzatore che mostra questa documentazione (il convertitore che la trasforma in pagina web) e le ultime modifiche del sito sono in attesa del loro ciclo.
- **Ci sono limiti noti non risolti**, riassunti in [Come funziona](11-como-funciona.md).

La conclusione del progetto stesso è questa: software sperimentale, ragionevole per una rete piccola i cui token oggi non hanno valore monetario, e non per denaro vero.

## Come segnalare un difetto di sicurezza

Se trovi qualcosa che ritieni un difetto di sicurezza, una segnalazione è molto gradita.

**Dove.**

- Per email, a `imoriol@duck.com`. È il canale adatto per le cose delicate, perché è privato.
- Su GitHub, nel repository `https://github.com/oegea/webchain`. Tieni presente che ciò che scrivi lì è pubblico.

**È gradito che tu non lo pubblichi prima di segnalarlo.** Se il difetto permette di fare danni (muovere fondi altrui, fermare la rete, eseguire qualcosa su un nodo), scrivere prima in privato dà margine per correggerlo prima che qualcuno ne approfitti. È una richiesta, non una condizione: decidi tu.

**Che cosa includere nella segnalazione.**

- **Che cosa hai trovato**, in una o due frasi, e quale parte riguarda (il nodo, le regole, il sito, l’app del Ledger, l’aggiornamento automatico).
- **Che cosa permette di fare** e chi potrebbe farlo: serve avere stake? quanto costa?
- **Come riprodurlo**: i passi, e se ce l’hai, lo script o l’operazione esatta.
- **Dove l’hai provato**: in una tua rete sulla tua macchina, o nella rete in funzione. È consigliabile la prima opzione: mettere su una rete locale è questione di due comandi (si trovano nella [guida per sviluppatori](20-desarrolladores.md)), e così non tocchi nessuno.
- **Con quale versione** del programma: quella mostrata dal nodo, o l’identificatore della modifica nel repository.
- **Che cosa hai visto e che cosa sospetti soltanto.** Servono entrambe le cose, ma conviene distinguerle.
- Se vuoi essere menzionato quando verrà corretto, e come.

Non includere dati personali di terzi né chiavi reali.

Tieni presente che il progetto è mantenuto da una persona: non c’è una squadra di turno né un programma di ricompense, e la risposta può farsi attendere.

Se ciò che vuoi segnalare non è un difetto del programma ma **un contenuto** che non dovrebbe stare nella rete, la strada è un’altra: la richiesta di rimozione, spiegata in [Perché esiste e che cosa difende](10-valores.md).

**Successiva:** [Il token e la legge](15-el-token-y-la-ley.md)

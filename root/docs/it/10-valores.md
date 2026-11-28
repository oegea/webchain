# Perché esiste e che cosa difende

**A chi si rivolge:** a chi vuole capire il perché del progetto prima di usarlo, sostenerlo o criticarlo.

**Che cosa conviene aver letto prima:** le pagine della prima parte, soprattutto [Che cos’è webchain](01-que-es.md) e [Il token](02-el-token.md).

## Da dove parte

Per un certo tempo chiunque ha potuto mettere in piedi un proprio sito web. Oggi pubblicare dipende, quasi sempre, da poche piattaforme che decidono che cosa si vede e che cosa sparisce, e che possono cambiare le loro condizioni quando vogliono.

Questo progetto parte da una convinzione del suo autore: pubblicare senza chiedere il permesso —un testo, uno strumento, il lavoro di un gruppo— ha valore, ed è bene che esista un modo di farlo che non dipenda dalla volontà di un’azienda.

All’inizio, questo è un obiettivo e non un fatto. Per pubblicare servono token, e quasi tutti li ha l’autore; vengono dati gratis a chi li chiede. Finché è così, pubblicare qui dipende da una persona. Smetterebbe di dipendere da lei nella misura in cui i token fossero in più mani.

È pensato per chi impara da solo, per chi insegna, per un gruppo di ricerca, un’associazione o una piccola testata.

Per questo la rete è costruita per non avere un’azienda che la controlli, le sue regole sono pubbliche e cambiano solo con una votazione. All’inizio quella votazione la decide una persona, l’autore. La fine di questa pagina torna sull’argomento.

## Che cosa si cerca di fare e che cosa no

**Si cerca** di avviare una rete distribuita tra più persone che funzioni e che chiunque possa usare: verificare se una rete così può essere utile e comprensibile.

**Non si cerca** di fare affari. Per l’autore, Oriol Egea, che l’ha ideato e programmato, è un progetto personale e non professionale: i token che ha li dà gratis e non li vende. Il programma è open source: chiunque può leggerlo, usarlo, modificarlo o mettere su la propria rete.

Non c’è un piano definito. È un progetto personale. Non si cercano validatori: non c’è un bando né ci sono condizioni pubblicate. I nodi che validano sono dell’autore e di persone che lui conosce personalmente e che fanno parte del progetto, con cui ne ha parlato. Il protocollo è aperto: chiunque può mettere su un nodo con il programma, che è libero. Distribuire la governance della rete resta un obiettivo, e lo si fa per quella via: cedendo stake a persone che l’autore conosce. Che cosa comporterebbe la distribuzione dello stake è spiegato in [Il token](02-el-token.md).

## Perché in questa rete si può rimuovere del materiale

Sarebbe comodo dire che in una rete come questa «niente si può cancellare». Qui si è deciso il contrario, per due ragioni.

**Prima: chi sostiene la rete sono persone, e ne rispondono.** Chi gestisce un nodo consegna dalla propria macchina ciò che la rete ospita, vive da qualche parte ed è soggetto alle sue leggi. Se non potesse smettere di servire un contenuto, l’unico modo per rispettare un ordine sarebbe spegnere il nodo. Una rete così potrebbe essere sostenuta soltanto da chi fosse disposto a violare la legge.

**Seconda: ci sono contenuti che danneggiano persone precise**, e quel danno dura finché il contenuto viene servito: un furto d’identità, una campagna di molestie, dati personali pubblicati senza permesso. Poter smettere di servirlo è l’unica cosa che lo ferma.

E non è un caso teorico: oggi chiunque genera un’applicazione in pochi minuti, e una truffa si pubblica con la stessa facilità di un blog.

Il costo di questa decisione è reale: lo stesso meccanismo che rimuove una truffa può rimuovere qualcosa di legittimo se lo vota una maggioranza sufficiente. Il resto della pagina spiega che cosa è stato fatto perché questo sia difficile e resti sotto gli occhi di tutti.

## Chi può farlo: tre vie

L’importante non è solo che si possa, ma **chi** può e **con quanto accordo**. Ci sono tre vie. Ciascuna arriva più lontano della precedente e richiede, per questo, un accordo più ampio. Nessuna è nelle mani di un singolo utente: un utente non può rimuovere niente; può chiederlo.

### Via 1: chi gestisce un nodo, sul proprio nodo

Chi gestisce un nodo può far sì che il suo nodo smetta di servire un contenuto preciso. Lo decide da solo, sotto la propria responsabilità, senza aspettare alcuna votazione: perché glielo impone un’autorità del suo paese, perché qualcuno lo ha avvisato o perché l’ha visto lui.

Deve aggiungerlo a un elenco e riavviare il nodo. L’effetto si limita al suo nodo. Gli altri continuano a servire quel contenuto finché chi li gestisce o la rete non decidono diversamente. Ed è pubblico: ogni nodo mostra l’elenco di ciò che ha bloccato per conto proprio (in **Rete → Rimozioni**).

### Via 2: la rete rimuove un contenuto, con una votazione

Qualsiasi persona con un wallet può chiedere che qualcosa venga rimosso da **tutta** la rete: un’applicazione, un dato salvato da un’applicazione, un nome, un dominio o il contenuto di un’operazione. Deve spiegare il motivo per iscritto, e lascia il deposito fissato da un’impostazione (in questo momento, {{tokens:reportDeposit}}), pensato per frenare le richieste in massa. Chi ha pubblicato il contenuto non viene avvisato in modo particolare: la richiesta è pubblica, come tutto.

**Il deposito non torna a chi chiede senza avere stake**, che la richiesta vada a buon fine o no. Secondo le regole attuali viene distribuito tra i primi venti che votano, in proporzione al loro stake e qualunque sia il loro voto. Chi chiede avendo stake vota nel presentarla ed entra in quella distribuzione; se nessun altro vota, lo recupera per intero. Finché una persona decide da sola, a quella persona chiedere una rimozione non costa il deposito.

Chi ha stake vota per un certo periodo (in questo momento, {{param:flagDays}} giorni). La rimozione viene approvata con più di due terzi di tutto lo stake a favore: la stessa maggioranza che serve per cambiare una regola. Se viene approvata, nessun nodo serve più quel contenuto.

Tre precisazioni:

- **Rimuovere non è cancellare.** Il contenuto smette di essere mostrato nel sito e nelle consultazioni normali, ma resta nella copia del registro di ogni nodo, e quella copia viene consegnata per intero a chi la chiede per mettersi in pari. Chi scarica il registro continua a vederlo. Vale allo stesso modo per ciò che qualcuno blocca sul proprio nodo.
- **Una rimozione si può annullare** con un’altra votazione, che chiunque può chiedere e che lascia anch’essa un deposito. C’è un’eccezione: un nome rimosso viene tolto a chi lo aveva, e annullare la rimozione lo lascia libero per essere affittato di nuovo; non glielo restituisce.
- **Rimuovere non tocca il saldo di nessun wallet.** Se viene rimossa un’operazione che ha mosso token, il suo contenuto smette di essere visibile; il movimento resta.

### Via 3: la rete cancella un contenuto

Per ciò che non deve continuare a esistere su nessun disco esiste la cancellazione. A differenza della rimozione, può proporla soltanto chi ha stake sufficiente per proporre. Le regole attuali richiedono l’80 % di tutto lo stake a favore, con il motivo per iscritto. Quando viene approvata, ogni nodo elimina quel contenuto dal proprio disco e ne conserva solo l’impronta, che serve a verificare che il resto del registro non sia cambiato. Resta inoltre visibile quale indirizzo l’ha scritto, in quale applicazione e quando. E l’impronta, per un dato breve e indovinabile come un numero di telefono, permette a chi lo sospetta di verificare quale fosse ([Dati personali](16-datos-personales.md)). È irreversibile, e per questo è la cosa più difficile da approvare.

Riguarda solo i contenuti delle applicazioni: il loro codice, un dato o tutti i dati che salvano. Un nome, un dominio o il testo di un’operazione della rete stessa possono soltanto essere rimossi. E ha un limite pratico: non può eliminare le copie che qualcuno avesse fatto prima, né garantire che cosa faccia un nodo con un programma modificato.

### Se non usi la rete e qualcosa in essa ti danneggia

Hai due strade che non richiedono wallet né token:

- **Scrivere a chi gestisce il nodo** da cui l’hai visto. Può smettere di servirlo sul suo nodo senza aspettare nessuno. Se ha pubblicato una dichiarazione con il suo recapito, si trova all’inizio della pagina **Note legali** di quel nodo.
- **Aprire una segnalazione nel repository del progetto** (`https://github.com/oegea/webchain`) o scrivere a `imoriol@duck.com`, descrivendo il contenuto e il motivo. Il repository è pubblico: non includervi dati personali.

Chiedere la rimozione in tutta la rete richiede invece un wallet e il deposito.

### A parte: il fermo di emergenza

C’è un quarto meccanismo che non agisce sui contenuti: di fronte a un difetto che viene sfruttato o a un attacco in corso, la metà o più dello stake può fermare la rete per un tempo limitato (in questo momento, {{param:haltHours}} ore). È spiegato in [Come funziona](11-como-funciona.md).

## Dove non arrivano né la rimozione né la cancellazione

Rimuovere, cancellare o fermare non possono creare token né togliere a un wallet il suo saldo, il suo stake o il suo voto. Due precisazioni: se viene cancellata un’applicazione, i token che aveva passano a chi l’ha pubblicata; e durante un fermo nessuno può muovere niente. E nessuno di questi meccanismi può riscrivere il passato. Ogni nodo verifica la copia del registro che riceve. La rifiuta se vi manca un saldo, un voto o un’operazione della rete stessa. E se vi manca un contenuto, la accetta solo quando il registro stesso porta l’ordine di cancellarlo. Cancellare non è nemmeno sostituire: un contenuto può sparire, ma nessuno può metterne un altro al suo posto.

Altra cosa sono le regole stesse. **Chi raccoglie più di due terzi dello stake può approvare regole nuove, e regole nuove possono cambiare qualsiasi cosa da lì in avanti**, anche il modo in cui i token vengono creati o mossi. Non c’è un’impossibilità tecnica che lo impedisca. A proteggere gli altri sono due cose: che serva quella maggioranza e che ogni cambiamento resti scritto e sotto gli occhi di tutti. La protezione che manca è che lo stake sia distribuito, e all’inizio non lo è.

## Quando le leggi non coincidono

I nodi possono trovarsi in paesi diversi, e le leggi non dicono la stessa cosa in tutti. Ciò che un tribunale ordina di rimuovere in un paese può essere una pubblicazione legittima in un altro.

La rete non risolve questo disaccordo imponendo a tutti la legge più restrittiva, né ignorandole tutte. Lo risolve separando le vie. Chi gestisce un nodo soggetto a quella legge blocca il contenuto sul proprio nodo e la rispetta. Il resto della rete decide a parte: se non c’è un accordo ampio, il contenuto resta disponibile tramite gli altri nodi.

È una conseguenza voluta. Protegge chi gestisce il nodo, che può rispettare la propria legge senza abbandonare la rete. E protegge chi pubblica, perché la decisione di un solo paese non basta a far sparire qualcosa dappertutto.

## La posizione sulla censura

Censurare è impedire a qualcuno di pubblicare perché a chi ha il potere non piace ciò che dice. L’autore è contrario. Il progetto lo rende difficile in tre modi: rimuovere qualcosa da tutta la rete richiede più di due terzi dello stake; più la misura è grave, più accordo richiede; e tutto resta sotto gli occhi di tutti. Queste barriere valgono quando lo stake è distribuito. All’inizio non lo è: più sotto si dice che cosa comporta.

**Il meccanismo non stabilisce quali motivi valgono.** Lo decide caso per caso chi vota, con il motivo per iscritto. Due terzi dello stake possono rimuovere qualsiasi contenuto per qualsiasi motivo.

Ciò che c’è, oltre al meccanismo, è un criterio che l’autore dichiara per i propri voti: rimuovere ciò che quasi tutti gli ordinamenti perseguono, come il terrorismo e la violenza organizzata, il danno ai minori, le molestie, la frode e l’esposizione di dati personali di chi non vi ha acconsentito. Sui discorsi d’odio le leggi non coincidono tra i paesi, ma il criterio dell’autore è deciso: finché avrà stake, voterà per rimuoverli. È un criterio, non una regola, e non obbliga nessun altro.

Che cosa pensa l’autore di questi limiti, e che cosa non è disposto a sostenere, è spiegato in [Libertà e limiti](10b-libertades-y-limites.md).

Ciò che limita l’abuso di questi meccanismi:

- **Tutto è pubblico.** Ogni richiesta, il suo motivo, chi l’ha presentata, chi ha votato e che cosa: resta nel registro.
- **Più gravità, più accordo.** Più di due terzi per rimuovere; l’80 % per cancellare.
- **Ciò che è reversibile si può revocare.** Una rimozione si annulla con un’altra votazione (con l’eccezione dei nomi).
- **Nessuno toglie a un wallet il suo saldo, il suo stake né il suo voto.**

**Il limite dell’inizio.** Finché l’autore ha più di due terzi dello stake, può approvare una rimozione da solo e subito; con l’80 %, una cancellazione. Quanto detto sopra continua a valere —tutto resta visibile, e rimuovere non tocca il saldo di nessuno—, ma il contrappeso arriva quando lo stake è distribuito. Che cosa dovrebbe succedere per questo è spiegato in [Distribuzione e governance](12-reparto-y-gobierno.md).

**Successiva:** [Libertà e limiti](10b-libertades-y-limites.md)

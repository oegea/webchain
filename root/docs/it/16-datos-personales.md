# Dati personali: che cosa è pubblico, che cosa non scrivere e come chiedere che qualcosa venga rimosso

**A chi si rivolge:** a chiunque usi la rete o vi pubblichi un’applicazione, e a chi abbia trovato nella rete un proprio dato che non dovrebbe esserci.

**Che cosa conviene aver letto prima:** [Che cos’è webchain](01-que-es.md) e [Sicurezza pratica](04-seguridad-practica.md). La pagina **Note legali** del sito (nel piè di tutte le pagine) spiega, con le relative citazioni, come l’autore intende la collocazione della rete rispetto al Regolamento generale sulla protezione dei dati (GDPR).

## La prima cosa: ciò che scrivi nella rete è pubblico

Tutto ciò che viene salvato nella rete può essere letto da chiunque, e viene copiato sui nodi di persone diverse. Non ci sono messaggi privati né dati «solo per i miei contatti».

Per questo, la richiesta più importante di questa pagina:

- **Non scrivere dati personali nella rete**: né tuoi che non vuoi vedere pubblici, né di altre persone. Un nome e cognome, un numero di telefono, un indirizzo, un documento, la foto di qualcuno, dati sulla salute: niente di tutto questo dovrebbe entrarvi.
- **Se pubblichi un’applicazione, non progettarla perché le persone vi scrivano dati personali.** L’autore ritiene che chi decide che un dato personale venga scritto nella rete sia chi risponde di averlo pubblicato.

Pubblicare dati di un’altra persona senza il suo permesso non è una tua faccenda privata: la legge, di regola, lo tratta come un trattamento di dati di cui rispondi tu.

Questa richiesta è la misura che protegge. Come si vede più sotto, ciò che si può fare in seguito con un dato già scritto è limitato.

## Che cosa conserva la rete e che cosa no

| | Viene conservato? | Chi lo vede? |
| --- | --- | --- |
| Le tue chiavi e le tue 24 parole | La rete non le riceve e non le conserva: stanno nel tuo browser, cifrate con la tua password finché il wallet è bloccato | Nessun altro, se il nodo da cui entri è onesto ([Sicurezza pratica](04-seguridad-practica.md)) |
| Il tuo nome, la tua email o il tuo telefono | La rete non li chiede e non li conserva | — |
| Cookie di tracciamento o di analisi | Non vengono usati | — |
| L’indirizzo di rete (IP) da cui ti colleghi | Il programma del nodo non lo salva su disco e non tiene un registro delle visite; lo tiene in memoria finché dura la tua connessione e, per limitare gli abusi, per qualche secondo e trasformato. Ciò che fa la macchina o il fornitore di chi gestisce il nodo non dipende dal programma | Il nodo da cui entri lo conosce mentre ti serve, come qualsiasi sito web |
| Gli indirizzi dei wallet e i movimenti di token | Sì, sempre | Chiunque |
| Nomi, domini e i testi delle operazioni della rete stessa (il motivo di una richiesta, una proposta, la dichiarazione di chi gestisce un nodo) | Sì. Possono essere rimossi, ma non cancellati | Chiunque, finché non vengono rimossi |
| Le applicazioni e ciò che vi viene scritto | Sì, finché la rete non lo cancella | Chiunque, finché non viene rimosso |

Un indirizzo di wallet non dice chi sei. Ma tutto ciò che fai con esso resta legato a quell’indirizzo e visibile: chi arriva a collegarlo a te potrà vederne tutta l’attività. Se chiedi token attraverso un canale in cui sei conosciuto, quel collegamento lo stai facendo tu davanti a chi te li invia.

Le applicazioni ospitate funzionano isolate dal tuo wallet, ma quell’isolamento non impedisce che un’applicazione ti porti su un altro sito o ti apra un modulo esterno: lo spiega [Sicurezza pratica](04-seguridad-practica.md).

## Se nella rete c’è un tuo dato che non dovrebbe esserci

Puoi chiedere che smetta di essere mostrato. Ci sono tre strade. Nessuna dipende da un’azienda. **All’inizio, tutte e tre dipendono in pratica da una persona, l’autore**, che gestisce il primo nodo e ha quasi tutto lo stake ([Perché esiste e che cosa difende](10-valores.md)).

**1. Scrivere a chi gestisce il nodo da cui l’hai visto.** Può far sì che il suo nodo smetta di mostrare un contenuto, senza aspettare nessuno (deve aggiungerlo a un elenco e riavviare il nodo). Se ha pubblicato la sua dichiarazione, si trova all’inizio della pagina **Note legali** di quel nodo e dice come contattarlo. Altrimenti, scrivi all’autore. **È questa la strada se non hai wallet né token.**

**2. Chiedere la rimozione a tutta la rete.** Si fa dalla scheda del contenuto: cercalo (in **Rete → Rimozioni**, il pulsante **Chiedi una rimozione** porta alla ricerca), apri la sua scheda e premi **Chiedi la rimozione di questa app** (o **di questo dato**, o **del contenuto di questa operazione**, o **di questo dominio**). Servono:

- un wallet;
- token per il deposito (in questo momento, {{tokens:reportDeposit}}) e per la commissione dell’operazione;
- scegliere un motivo («Dati personali» è uno) e spiegarlo per iscritto. **Quella spiegazione resta sotto gli occhi di tutti per sempre: non ripetervi il dato che vuoi far rimuovere.**

Le richieste si vedono e si votano in **Rete → Rimozioni**. Se la approva chi ha stake, con più di due terzi, tutti i nodi smettono di mostrare quel contenuto.

**3. La cancellazione.** Per i casi gravi, le regole permettono di eliminare dal disco di tutti i nodi ciò che un’applicazione salva, con l’80 % dello stake. Può proporla soltanto chi ha stake sufficiente per proporre.

Come funziona ciascuna, le sue maggioranze e i suoi tempi sono spiegati in [Perché esiste e che cosa difende](10-valores.md) e in [Come funziona la rete](11-como-funciona.md).

## Fin dove arriva davvero ciascuna cosa

Conviene saperlo prima di usare la rete, non dopo.

**Rimuovere (su un nodo o in tutta la rete) toglie il contenuto dal sito e dalle consultazioni normali. Non lo toglie dal registro.** Ogni nodo consegna l’intero registro a chiunque lo chieda, che è il modo in cui i nodi si mettono in pari tra loro. Chi scarica il registro continua a vedere ciò che è stato rimosso.

**Cancellare elimina ciò che le applicazioni salvano** (il loro codice, un dato, tutti i loro dati) dal disco dei nodi. Ha tre limiti:

- **Non riguarda nomi, domini né i testi delle operazioni della rete stessa.** Questi possono soltanto essere rimossi.
- **Di ciò che è stato cancellato resta traccia:** quale indirizzo l’ha scritto, in quale applicazione, con quale operazione e quando, e un’impronta del contenuto. Un’impronta è un numero calcolato a partire dal contenuto e che non permette di ricostruirlo; ma per un dato breve e indovinabile, come un numero di telefono o di documento, chi sospetta quale fosse può provarlo contro l’impronta e averne conferma.
- **Non riguarda le copie che qualcuno avesse fatto prima**, né ciò che fa un nodo con un programma modificato.

**Gli indirizzi dei wallet e i movimenti di token non si possono cancellare.** Sono la contabilità della rete.

**Niente di tutto questo è immediato.** Chi gestisce un nodo deve riavviarlo, e la votazione della rete ha i suoi tempi (a meno che chi decide abbia la maggioranza da solo).

È un limite di questa tecnologia. Per questo ciò che protegge è non scrivere il dato.

## Come si colloca tutto questo rispetto al GDPR

Ciò che segue è la posizione dell’autore, argomentata nella pagina Note legali con le sentenze e le linee guida su cui si basa. Non è una decisione: nessun tribunale né autorità si è pronunciato su questa rete.

- **Minimizzazione e protezione fin dalla progettazione.** La rete è fatta per non avere bisogno di dati personali, e il programma del nodo non conserva indirizzi IP su disco.
- **Chi risponde di ogni cosa.** L’autore ritiene che chi scrive un dato personale nella rete decida quel trattamento e ne risponda. Chi gestisce un nodo conserva e consegna una copia di ciò che è stato pubblicato senza sceglierlo né conoscerlo, e risponde di ciò che decide: per questo può smettere di mostrare un contenuto sul proprio nodo e può pubblicare come avvisarlo.
- **Diritto alla cancellazione.** È il punto in cui queste reti si adattano peggio alla norma, e l’impossibilità tecnica non vale come scusa. Qui lo si soddisfa in tre modi: non chiedendo dati, smettendo di mostrare (su un nodo o in tutta la rete) e cancellando, con i limiti detti sopra.

Ciò che questa pagina **non** afferma: che esista una decisione che dichiari questa rete conforme al GDPR. Le autorità europee sconsigliano di conservare dati personali in reti di questo tipo; è questa la ragione della richiesta con cui comincia questa pagina.

## A chi rivolgerti

- **Per esercitare un diritto sui tuoi dati, o segnalare un contenuto senza avere un wallet:** a chi gestisce il nodo da cui accedi, se ha pubblicato la sua dichiarazione nella pagina **Note legali**; altrimenti, all’autore.
- **Per chiedere la rimozione in tutta la rete:** dalla scheda del contenuto, come spiegato sopra.
- **Per scrivere all’autore:** tramite [il repository del progetto su GitHub](https://github.com/oegea/webchain) (è pubblico: non mettervi il dato) o per email a [imoriol@duck.com](mailto:imoriol@duck.com).

**Successiva:** [Guida per sviluppatori](20-desarrolladores.md)

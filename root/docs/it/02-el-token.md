# Il token

**A chi si rivolge:** a chi sa già, a grandi linee, che cos’è la rete e vuole capire a che cosa serve il suo token, com’è distribuito e chi decide.

**Che cosa conviene aver letto prima:** [Che cos’è webchain](01-que-es.md).

## Che cos’è: un meccanismo per regolare l’uso della rete

Il token di questa rete oggi si chiama **{{token:name}}** ({{token:symbol}}). Non è denaro. È il pezzo che permette a una rete senza proprietario di non riempirsi di spazzatura e a chi la sostiene di poter decidere su di essa. Il ragionamento ha quattro passaggi.

**1. Qualcosa deve limitare quanto scrive ciascuno.** In una rete aperta in cui pubblicare non costasse niente, basterebbe un robot per riempirla in un pomeriggio e saturare i computer che la sostengono.

**2. Il programma non ha un proprietario che dia permessi.** Un servizio comune lo risolve con permessi e quote: «a te lascio pubblicare tanto». Qui il limite è qualcosa che ogni persona può avere, spendere e passare a un’altra senza chiedere il permesso. Questo è il token. All’inizio quasi tutti li ha una persona, l’autore. Vengono dati gratis: chi vuole provare la rete li chiede con il pulsante **Chiedi token**.

**3. Per questo usare la rete consuma token.** Ogni operazione annotata nel registro consuma la commissione fissata dalle impostazioni, e di essa viene distrutta la parte fissata da un’altra impostazione. Anche pubblicare un’applicazione, o affittare un nome perché sia facile da trovare, consuma token. Chi volesse inondare la rete resta senza.

**4. Chi sostiene la rete riceve token per farlo.** Chi sostiene con il proprio stake un nodo che firma riceve token nuovi, nella percentuale fissata da un’impostazione: con essi può continuare a usare la rete e ha di che darne ad altri. Chi gestisce un nodo riceve ciò che non viene distrutto delle commissioni dei blocchi che propone. Chi non mette in stake né gestisce un nodo non riceve niente di tutto questo.

Da qui nasce il secondo compito del token, che è quello importante: **decidere**. I token messi in stake determinano:

- **quali nodi validano** (quelli che raccolgono un minimo di stake, che in questo momento è di {{tokens:minStake}});
- **come funziona la rete**: le impostazioni, le regole, da quale blocco vale una nuova versione del programma del nodo e quale wallet può pubblicarlo, il nome stesso del token;
- **quale contenuto viene rimosso** dalla rete, quando qualcuno lo chiede.

Ogni persona vota con il peso di ciò che ha **in stake**. I token che stanno liberi in un wallet, non messi in stake, non votano.

Quindi **distribuire token è distribuire la governance**. Dare a qualcuno una quantità grande significa dargli voce e voto su come funziona la rete.

Che cosa permette ciascuna quota dello stake, secondo le regole attuali: un terzo o più blocca; la metà o più può attivare un fermo di emergenza; più di due terzi decide; l’80 % o più può cancellare contenuti. Il dettaglio si trova in [Distribuzione e governance](12-reparto-y-gobierno.md).

## Che cosa «vale» un token

Vale ciò che permette: **usare la rete** e **pesare nelle sue decisioni**. Tutto il resto va letto in questa chiave:

- Ciò che **rischia** chi mette in stake su un nodo che bara non è denaro: è una parte della sua capacità di usare la rete e del suo voto.
- Ciò che **riceve** chi mette in stake, lo stesso: più voto e, con le impostazioni di oggi, un ampio margine per usare la rete.
- Ciò che **riceve** chi prova la rete è quello che gli serve per poterla usare.

## Il token non si vende: viene dato gratis

**Non si vende.** Nessuno lo offre in cambio di denaro né di alcun altro corrispettivo, e non ha prezzo. Per l’autore è un progetto personale, non professionale: i token che ha li dà gratis, con i meccanismi descritti in questa pagina (piccole quantità per provare, che la rete consegna da sola a chi le chiede; restrizioni tecniche nelle cessioni di stake).

**Ciò che è sotto gli occhi di tutti.** A chi l’autore ha inviato token, quanti e con quale restrizione sta scritto nel registro.

**Il token è di chi lo ha.** Con le regole attuali, solo chi ha un token può muoverlo. Se un terzo offrisse il token per conto proprio, lo farebbe senza alcun rapporto con questo progetto, e gli obblighi che la norma impone per il fatto di farlo sarebbero suoi. Come si colloca il token rispetto alla norma europea è spiegato in [Il token e la legge](15-el-token-y-la-ley.md).

**Se la governance venisse distribuita.** Se lo stake venisse distribuito fino al punto in cui l’autore non decidesse più da solo, le decisioni sulla rete sarebbero di chi allora governasse. Distribuire la governance perché la rete sia più robusta implica accettare che altri decidano diversamente. Finché l’autore conservasse un terzo o più dello stake, non si deciderebbe nemmeno senza di lui ([Distribuzione e governance](12-reparto-y-gobierno.md)).

## Quanti token sono nati e a chi sono andati

Una rete di questo tipo si crea in una volta sola. In quell’istante il programma mette tutti i token iniziali in un solo wallet: quello di chi crea la rete, che si chiama **wallet fondatore**. In questa rete, a crearla è stato l’autore, Oriol Egea.

Il programma, se non gli si indica altro, crea **100.000.000** di token. Chi crea la rete può scegliere un’altra cifra in quel momento. Quella cifra iniziale resta scritta nel primo blocco; da lì in poi il totale sale con il rendimento e scende con ciò che viene distrutto.

Quanti ne esistono oggi, quanti sono in stake e di chi cambia a ogni blocco, e per questo non è scritto qui. Sta nel sito: **Registro** mostra da dove sono usciti e dove sono andati i token, e **Rete** mostra ogni nodo con chi vi ha messo stake e quanto.

Lo spiega in dettaglio [Come si ottengono, si generano e si distruggono](03-como-se-obtienen.md).

## Chi decide

**Finché l’autore ha più di due terzi dello stake, decide lui.** Può cambiare qualsiasi regola senza chiedere a nessuno, e le sue proposte vengono applicate nel momento in cui le presenta. All’inizio vota lui. Perché si comincia così è spiegato in [Che cos’è webchain](01-que-es.md).

Due conseguenze:

- **Quasi tutto il rendimento va a chi ha quasi tutto lo stake, e quasi tutte le commissioni al nodo che lo raccoglie.** All’inizio, entrambe le cose sono dell’autore. Questo cambia nella stessa misura in cui lo stake viene ceduto e altri nodi validano.
- **Il rendimento non distribuisce la governance: la conserva.** Poiché rende in proporzione a ciò che ciascuno ha, chi ha di più riceve di più. Perché la governance cambi di mano bisogna cedere stake; non succede da sé.

Il modo per smettere di decidere da solo non richiede alcun meccanismo speciale: consiste nel cedere token ad altre persone perché li mettano in stake. Ogni cessione resta annotata nel registro.

C’è inoltre un potere che non dipende dallo stake: **il wallet che pubblica**, quello che pubblica il programma che i nodi installano da soli. Lo mette l’autore, e una votazione di chi ha lo stake può toglierlo. Viene spiegato in [Che cos’è webchain](01-que-es.md) e, con i suoi rischi, in [Come funziona](11-como-funciona.md).

## Non c’è un piano definito

Nessuno sa come sarà tutto questo tra qualche anno, e questa pagina non lo prevede. Quello che si può dire è com’è: un progetto personale. Non si cercano validatori: non c’è un bando né ci sono condizioni pubblicate. I nodi che validano sono dell’autore e di persone che lui conosce personalmente e che fanno parte del progetto, con cui ne ha parlato. Il protocollo è aperto: chiunque può mettere su un nodo con il programma, che è libero. Distribuire la governance della rete resta un obiettivo, e lo si fa per quella via: cedendo stake a persone che l’autore conosce.

Ciò che segue (le restrizioni e il budget) sono gli strumenti e l’orientamento con cui si comincia.

## Token con restrizione: uno strumento con più usi

La rete permette di inviare token **con una restrizione** che le regole stesse fanno rispettare. Ce ne sono due, e ogni invio ne porta una sola. Si chiamano come nel sito:

- **«Non trasferibile»**, fino a una data. I token sono di chi li riceve, ma fino a quella data non può inviarli né spenderli. **Può invece metterli in stake**, e allora votano.
- **«Obbligato allo stake»**, fino a una data. I token arrivano già in stake, sul nodo indicato da chi li cede, e votano da quando vengono accettati. Chi li riceve può portarli su un altro nodo (ciò che è stato spostato resta per un periodo «in transito» prima di potersi spostare di nuovo), ma non può toglierli dallo stake fino alla data. Finché stanno su un nodo ne corrono il rischio: se quel nodo bara, si perde la parte fissata dalla penalizzazione.

**A che cosa serve.** Non c’è un solo motivo; è un insieme. Alcuni:

- **Cedere stake a scaglioni**: una parte scade ogni anno, invece di tutto in una volta.
- **Mettere da parte un fondo per il futuro** (la riserva) che, con le regole attuali, nessuno può spendere prima del tempo, nemmeno l’autore.
- **Impegnarsi in prima persona sotto gli occhi di tutti**: chiunque può verificare nel registro che quei token non possono muoversi fino a una data.
- **Sicurezza**: se ti rubano la chiave, i token con restrizione non possono essere inviati a un altro wallet finché dura il periodo.
- **Mantenere piccola la rete all’inizio**: che il peso nelle decisioni non cambi di mano più in fretta di quanto si riesca ad accompagnarlo. Per esempio: l’autore cede stake a persone che conosce e queste lo passano subito a sconosciuti con un’altra idea della rete. Sarebbero nel loro diritto, ma sarebbe prematuro finché il progetto è piccolo.
- **Far sì che il token continui a servire a ciò a cui serve**: se di colpo circolassero molti token liberi, smetterebbero di limitare l’uso.

Le piccole quantità per usare e provare la rete non portano restrizione.

Una restrizione non è un modo per trattenere per sempre: ogni scaglione che scade lascia liberi quei token, e cedere stake è proprio il modo in cui la governance passa ad altri.

**Come funziona**, secondo le regole attuali:

- **Nessuno può importi una restrizione.** Una cessione con restrizione resta in attesa che tu la accetti (il sito la mostra in **Cessioni in sospeso**): i token escono da chi cede e restano accantonati finché tu non la accetti (e allora comincia a decorrere il periodo), la rifiuti, o chi l’ha fatta la annulla. Accettare è un’operazione: ti serve saldo libero per la sua commissione.
- **Una volta accettata, non esiste alcuna operazione che la disfi.** Né chi ha ceduto né nessun altro può recuperare i token, né accorciare o allungare il periodo. Cambiare questo richiederebbe di approvare regole nuove, con più di due terzi dello stake e sotto gli occhi di tutti.
- **Ciò che ha una restrizione non sta nel tuo saldo.** È conservato a parte, in modo che né una commissione né un pagamento possano toccarlo.
- **Il rendimento è libero.** Ciò che quei token rendono stando in stake va al tuo saldo normale.
- **Alla scadenza del periodo** smettono di essere soggetti alla condizione: ciò che è in stake diventa stake ordinario, e ciò che è fermo passa al tuo saldo con il pulsante **Sblocca ciò che è già scaduto**.
- Le regole attuali fissano un minimo di 100 token per invio con restrizione e un periodo massimo di 3.650 giorni (dieci anni).

La garanzia che questo dà agli altri è tanto forte quanto è difficile cambiare le regole, e questo dipende da com’è distribuito lo stake.

## Il budget: un orientamento di partenza

Questo **non è una regola, né un impegno, né un piano con date**. È l’orientamento con cui l’autore comincia a distribuire i token iniziali, e può cambiare strada facendo. Ciò che farà di fatto resta nel registro.

Le percentuali sono sempre **del totale dei token**: un 10 % sono 10 milioni. Lo stake per altre persone non ha una cifra: non è una quota riservata né un bando. È per persone che l’autore conosce personalmente, e se ne parla con ciascuna.

| Quota del totale | Token | Per che cosa | Come |
| --- | --- | --- | --- |
| 60 % | 60.000.000 | L’autore, in stake sul primo nodo | Con restrizione «obbligato allo stake», in più invii che scadono in anni diversi. |
| 10 % | 10.000.000 | Riserva | In un wallet separato dell’autore, «non trasferibile» per anni. |
| 3 % | 3.000.000 | Token per provare la rete | Piccole quantità, libere, gratis: vanno al fondo delle consegne, da cui escono con il pulsante **Chiedi token**. |
| 2 % | 2.000.000 | L’autore, liberi | Commissioni e uso quotidiano. |
| Senza cifra | — | Stake per persone che l’autore conosce | In stake; di norma con una restrizione tecnica e a scaglioni. |

**Lo stake che viene ceduto ad altre persone.** Viene ceduto a persone che l’autore conosce personalmente e che fanno parte del progetto, parlandone con loro. Non c’è un bando, né ci sono condizioni o quantità pubblicate. Chi lo riceve non dà niente in cambio e decide che cosa farne. Il token ceduto può portare una restrizione tecnica («non trasferibile», od «obbligato allo stake» per un certo periodo): è una proprietà di quei token.

**La riserva è dell’autore e la gestisce lui.** La restrizione «non trasferibile» gli impedisce di spenderla o inviarla prima del tempo. Non gli impedisce di metterla in stake, e allora vota con essa.

### Attenzione nel leggere la tabella: sono percentuali di token, non di voti

È facile vedere «60 %», ricordare che servono più di due terzi (66,7 %) per decidere, e concludere che con questa distribuzione l’autore smette di decidere da solo. **Non è così.** Votano solo i token che sono in stake: la riserva (finché non viene messa in stake), ciò che viene dato per provare la rete e la parte libera dell’autore non votano. Quello che conta è quale quota **dello stake** ha ciascuno.

Il conto è semplice. L’autore decide da solo finché ha più di due terzi dello stake, cioè finché lo stake di tutte le altre persone messe insieme non arriva alla metà del suo:

```
In stake, dell’autore:                            60.000.000

Stake delle altre persone, insieme:
  meno di 30.000.000    → l’autore ha più di due terzi: continua a decidere da solo,
                          e le altre, insieme, non possono frenarlo
  30.000.000 o più      → 60 su 90 = 66,7 %: non è più «più di due terzi».
                          L’autore smette di decidere da solo, e le altre, insieme, possono bloccare
```

Se l’autore mette in stake anche la riserva, vota con 70 milioni, e le altre persone dovrebbero raccoglierne 35.

**Che cosa dovrebbe succedere perché smettesse di decidere da solo?** Che la sua quota dello stake scenda a due terzi o meno: che lo stake che cede ad altre persone, perché lo mettano in stake loro, arrivi alla metà di quello che lui conserva. Non c’è una data per questo, né lo si promette.

Che cosa succede a ogni passo è spiegato in [Distribuzione e governance](12-reparto-y-gobierno.md).

## Token per chi prova la rete

I token si possono ottenere, e senza parlare con nessuno. Chi vuole provare la rete li chiede con il pulsante **Chiedi token** del sito, e la rete glieli consegna all’istante: una piccola quantità, la stessa per chiunque la chieda. È gratis e senza condizioni: chiedere non costa commissione, non si chiede alcun dato, non si domanda a che cosa servono e non ci si aspetta niente in cambio.

Non sono il pagamento di un lavoro e non portano restrizione. Servono per provare: pubblicare un’applicazione, affittare un nome, fare qualche operazione.

**Come funziona:**

- **Escono da un fondo delle consegne**, non dal wallet di qualcuno. Lo dota chi vuole, con un’operazione ordinaria (nel sito, **Registro → Token esistenti → Dotare il fondo delle consegne**). Secondo le regole attuali, ciò che è stato versato non si recupera.
- **Quanto e ogni quanto sono due impostazioni** votate dallo stake. In questo momento la rete consegna {{tokens:handoutAmount}} ogni {{param:handoutHours}} ore. Se la quantità è 0, la rete non consegna e il pulsante non compare.
- **È una consegna per intervallo per tutta la rete**, non una per wallet: la ottiene la prima richiesta che arriva. Se quella di questo intervallo è già stata fatta, o se il fondo non ha abbastanza token, il pulsante resta disattivato e il sito dice perché e, nel primo caso, da quando si può chiedere di nuovo.
- **La rete non guarda chi chiede** né sceglie a chi consegnare.
- **Resta sotto gli occhi di tutti.** Ogni dotazione e ogni consegna è un movimento del registro, e **Registro → Token esistenti** mostra quanto c’è nel fondo, quanto è stato consegnato e in quante volte.

**Come si chiedono:** crea un wallet (lo spiega [Primi passi](05-primeros-pasos.md)) e premi **Chiedi token** in **Home**. A chi crea il suo primo wallet, il sito lo propone alla fine.

Non si cercano validatori: non c’è un bando né ci sono condizioni pubblicate. I nodi che validano sono dell’autore e di persone che lui conosce personalmente e che fanno parte del progetto, con cui ne ha parlato. Il protocollo è aperto: chiunque può mettere su un nodo con il programma, che è libero. L’autore può cedere stake a quelle persone, di norma con una restrizione tecnica. Che cos’è validare e che cosa comporta è spiegato in [Essere validatore](13-ser-validador.md).

**Successiva:** [Come si ottengono, si generano e si distruggono](03-como-se-obtienen.md)

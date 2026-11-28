# Il token

**A chi si rivolge:** a chi sa già, a grandi linee, che cos’è la rete e vuole capire a che cosa serve il suo token, com’è distribuito e chi decide.

**Che cosa conviene aver letto prima:** [Che cos’è webchain](01-que-es.md).

## Che cos’è: un meccanismo per regolare l’uso della rete

Il token di questa rete oggi si chiama **{{token:name}}** ({{token:symbol}}). Non è denaro. È il pezzo che permette a una rete senza proprietario di non riempirsi di spazzatura e a chi la sostiene di poter decidere su di essa. Il ragionamento ha quattro passaggi.

**1. Qualcosa deve limitare quanto scrive ciascuno.** In una rete aperta in cui pubblicare non costasse niente, basterebbe un robot per riempirla in un pomeriggio e saturare i computer che la sostengono.

**2. Il programma non ha un proprietario che dia permessi.** Un servizio comune lo risolve con permessi e quote: «a te lascio pubblicare tanto». Qui il limite è qualcosa che ogni persona può avere, spendere e passare a un’altra senza chiedere il permesso. Questo è il token. All’inizio quasi tutti li ha una persona, l’autore, e per questo oggi bisogna chiederli a lui; man mano che li cederà, ci saranno più persone che potranno darne.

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

## Prezzo, vendita, e se questo sia un affare

È la domanda che si pone chiunque legga con attenzione, quindi eccola per intero.

**Ciò che l’autore afferma di sé stesso.** I token che ha li dà senza chiedere niente in cambio. Nello stato iniziale della rete, lui non vende token. Per lui è un progetto personale, non professionale, e non riceve niente in cambio. A chi ha inviato token, quanti e con quale restrizione sta scritto nel registro. Che non abbia ricevuto niente in cambio è ciò che lui afferma: un pagamento fatto fuori dalla rete non vi lascia traccia.

**Ciò che l’autore non controlla.** Con le regole attuali, solo chi ha un token può muoverlo, e ciò che concorda con un’altra persona fuori dalla rete non lo vede e non può disfarlo nessuno. Se qualcuno decide di vendere i propri, è una sua decisione, e può avere conseguenze legali per quella persona: chi offre il token al pubblico deve rispettare la legge che gli si applica ([Il token e la legge](15-el-token-y-la-ley.md)). Per questo «il token non ha prezzo» descrive il presente e non è una promessa: non dipende dall’autore. Se qualcuno ti propone di comprare o vendere token di questa rete, o ti promette un guadagno, non agisce a nome dell’autore.

**Un’ipotesi.** Non è un piano né una dichiarazione d’intenti; è ciò che consegue dal distribuire la governance. Se la rete crescesse e lo stake venisse distribuito fino al punto in cui l’autore non decidesse più da solo, la rete potrebbe prendere un’altra direzione: che ci sia chi offre il token in cambio di denaro, che i nodi eseguano versioni del programma diverse da quelle dell’autore, che la manutenzione passi a un’altra persona. Sarebbe una decisione di chi allora governasse, non dell’autore, e chi offrisse il token dovrebbe rispettare la legge che gli si applica. Distribuire la governance perché la rete sia più robusta implica accettare che altri decidano diversamente. In quello scenario l’autore non deciderebbe più da solo; finché conservasse un terzo o più dello stake, non si deciderebbe nemmeno senza di lui ([Distribuzione e governance](12-reparto-y-gobierno.md)).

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

Nessuno sa come sarà tutto questo tra qualche anno, e questa pagina non lo prevede. Quello che si può dire è come comincia: con poco uso, quasi a uso personale, aperta a conoscenti. Può restare così. O crescere, se qualcuno vuole unirsi volontariamente come validatore. O quello che si vedrà strada facendo.

Ciò che segue (le restrizioni e il budget) sono gli strumenti e l’orientamento con cui si comincia.

## Token con restrizione: uno strumento con più usi

La rete permette di inviare token **con una restrizione** che le regole stesse fanno rispettare. Ce ne sono due, e ogni invio ne porta una sola. Si chiamano come nel sito:

- **«Non trasferibile»**, fino a una data. I token sono di chi li riceve, ma fino a quella data non può inviarli né spenderli. **Può invece metterli in stake**, e allora votano.
- **«Obbligato allo stake»**, fino a una data. I token arrivano già in stake, sul nodo indicato da chi li cede, e votano da quando vengono accettati. Chi li riceve può portarli su un altro nodo (ciò che è stato spostato resta per un periodo «in transito» prima di potersi spostare di nuovo), ma non può toglierli dallo stake fino alla data. Finché stanno su un nodo ne corrono il rischio: se quel nodo bara, si perde la parte fissata dalla penalizzazione.

**A che cosa serve.** Non c’è un solo motivo; è un insieme. Alcuni:

- **Cedere a un validatore a scaglioni**: una parte scade ogni anno, invece di tutto in una volta.
- **Mettere da parte un fondo per il futuro** (la riserva) che, con le regole attuali, nessuno può spendere prima del tempo, nemmeno l’autore.
- **Impegnarsi in prima persona sotto gli occhi di tutti**: chiunque può verificare nel registro che quei token non possono muoversi fino a una data.
- **Sicurezza**: se ti rubano la chiave, i token con restrizione non possono essere inviati a un altro wallet finché dura il periodo.
- **Mantenere piccola la rete all’inizio**: che non cambi di mano più in fretta di quanto si riesca ad accompagnarla. Due casi che l’autore ha presenti. Uno: cede peso a persone di fiducia e queste lo passano subito a sconosciuti con un’altra idea della rete; sarebbero nel loro diritto, ma sarebbe prematuro finché il progetto è piccolo. L’altro: qualcuno con token liberi comincia a venderli, o pubblica un’applicazione per venderli, mentre l’autore decide ancora da solo. Questo toccherebbe lui: una vendita fatta da un altro potrebbe essergli attribuita, e metterebbe in dubbio la gratuità su cui poggia la sua posizione legale ([Il token e la legge](15-el-token-y-la-ley.md)).
- **Far sì che il token continui a servire a ciò a cui serve**: se di colpo circolassero molti token liberi, smetterebbero di limitare l’uso.

Le piccole quantità per usare e provare la rete non portano restrizione.

Una restrizione non è un modo per trattenere per sempre: ogni scaglione che scade lascia liberi quei token, e cedere stake è proprio il modo in cui la governance passa ad altri.

**Come funziona**, secondo le regole attuali:

- **Nessuno può importi una restrizione.** Un invio con restrizione è un’offerta: i token escono da chi cede e restano accantonati finché tu non la accetti (e allora comincia a decorrere il periodo), la rifiuti, o chi l’ha fatta la annulla. Accettare è un’operazione: ti serve saldo libero per la sua commissione.
- **Una volta accettata, non esiste alcuna operazione che la disfi.** Né chi ha ceduto né nessun altro può recuperare i token, né accorciare o allungare il periodo. Cambiare questo richiederebbe di approvare regole nuove, con più di due terzi dello stake e sotto gli occhi di tutti.
- **Ciò che ha una restrizione non sta nel tuo saldo.** È conservato a parte, in modo che né una commissione né un pagamento possano toccarlo.
- **Il rendimento è libero.** Ciò che quei token rendono stando in stake va al tuo saldo normale.
- **Alla scadenza del periodo** smettono di essere soggetti alla condizione: ciò che è in stake diventa stake ordinario, e ciò che è fermo passa al tuo saldo con il pulsante **Sblocca ciò che è già scaduto**.
- Le regole attuali fissano un minimo di 100 token per invio con restrizione e un periodo massimo di 3.650 giorni (dieci anni).

La garanzia che questo dà agli altri è tanto forte quanto è difficile cambiare le regole, e questo dipende da com’è distribuito lo stake.

## Il budget: un orientamento di partenza

Questo **non è una regola, né un impegno, né un piano con date**. È l’orientamento con cui l’autore comincia a distribuire i token iniziali, e può cambiare strada facendo. Ciò che farà di fatto resta nel registro.

Le percentuali sono sempre **del totale dei token**: un 5 % sono 5 milioni.

| Quota del totale | Token | Per che cosa | Come |
| --- | --- | --- | --- |
| 60 % | 60.000.000 | L’autore, in stake sul primo nodo | Con restrizione «obbligato allo stake», in più invii che scadono in anni diversi. |
| 20 % | 20.000.000 | Validatori iniziali | In stake sui loro nodi; probabilmente con restrizione e a scaglioni, secondo il caso. |
| 10 % | 10.000.000 | Riserva | In un wallet separato dell’autore, «non trasferibile» per anni. |
| 5 % | 5.000.000 | Validatori che arriveranno più tardi | Allo stesso modo. |
| 3 % | 3.000.000 | Chi prova la rete | Piccole quantità, libere, in cambio di niente. |
| 2 % | 2.000.000 | L’autore, liberi | Commissioni e uso quotidiano. |

**Ciò che riceverebbe un validatore.** Non c’è una cifra fissata: al massimo, nell’ordine di un 5 % o un 10 % del totale, e secondo quello che si vedrà strada facendo; probabilmente con restrizione e a scaglioni. Non è un’offerta: se ne parla caso per caso. Con le impostazioni di oggi, ciò che rende uno stake del genere basta per usare la rete con ampio margine.

**L’equilibrio.** Ciò che si cede a chi valida è una quantità grande, con restrizione. Ciò che si dà a chi prova è poco, e libero.

**La riserva è dell’autore e la gestisce lui.** La restrizione «non trasferibile» gli impedisce di spenderla o inviarla prima del tempo. Non gli impedisce di metterla in stake, e allora vota con essa.

### Attenzione nel leggere la tabella: sono percentuali di token, non di voti

È facile vedere «60 %», ricordare che servono più di due terzi (66,7 %) per decidere, e concludere che con questa distribuzione l’autore smette di decidere da solo. **Non è così.** Votano solo i token che sono in stake. Il calcolo, supponendo che la distribuzione fosse esattamente quella della tabella:

```
Token in totale:                       100.000.000

In stake, dell’autore:                  60.000.000
In stake, dei validatori iniziali:      20.000.000
In stake, in totale:                    80.000.000   ← su questo si vota

Non sono in stake e non votano:         20.000.000   (riserva, validatori successivi,
                                                      utenti, e la parte libera dell’autore)

Quota di voto dell’autore:  60 su 80 = 75 %   → più di due terzi: continua a decidere da solo
Quota dei validatori:       20 su 80 = 25 %   → meno di un terzo: insieme non possono frenarlo
```

Quando metteranno in stake anche i validatori successivi: 60 su 85, il 70,6 %. Sono ancora più di due terzi. E se l’autore mette in stake la riserva: 70 su 90, il 77,8 %.

**Che cosa dovrebbe succedere perché smettesse di decidere da solo?** Che la sua quota dello stake scenda a due terzi o meno. Con 80 milioni in stake, dovrebbe passare ad altre persone, perché li mettano in stake loro, poco più di 6,66 milioni (6.666.667 token) **dei suoi 60**. Non c’è una data per questo, né lo si promette.

Che cosa succede a ogni passo è spiegato in [Distribuzione e governance](12-reparto-y-gobierno.md).

## Token per chi prova la rete

Una parte del budget serve a dare piccole quantità libere a chi prova la rete: pubblicare un’applicazione, affittare un nome, fare qualche operazione. La rete comincia con poco uso, quasi personale, aperta a conoscenti; chi vuole provarla può scrivere all’autore, e lui decide caso per caso.

Vengono dati **in cambio di niente**: senza chiedere denaro e senza promettere denaro. Non sono il pagamento di un lavoro. Per riceverli serve solo un indirizzo: la rete non chiede email, nome né alcun altro dato.

**A chi chiederli:** all’autore, per email a `imoriol@duck.com` o su `https://github.com/oegea/webchain`. Basta inviare il tuo indirizzo, quello che comincia per `w`. Come crearlo, e che cosa tenere presente nel chiederli, è spiegato in [Primi passi](05-primeros-pasos.md).

A chi piace il progetto e vuole gestire un nodo si può proporre di partecipare come validatore. Nemmeno questo l’autore lo imposta come un pagamento: è stake, che serve perché il nodo validi (il minimo oggi è di {{tokens:minStake}}) e, soprattutto, dà voto nella rete (vedi [Essere validatore](13-ser-validador.md)).

**Successiva:** [Come si ottengono, si generano e si distruggono](03-como-se-obtienen.md)

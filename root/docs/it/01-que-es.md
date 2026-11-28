# Che cos’è webchain

**A chi si rivolge:** a chiunque arrivi per la prima volta. Non serve saper programmare né aver mai usato una criptovaluta.

**Che cosa conviene aver letto prima:** niente. Questa è la prima pagina.

Se vuoi soltanto usare la rete, ti basta leggere fino a «Wallet e indirizzo» e saltare a [Primi passi](05-primeros-pasos.md). Il resto spiega come si regge e chi decide.

## Il problema di partenza

Quando apri una pagina web, il tuo browser la chiede a un computer preciso, che si trova da qualche parte e appartiene a qualcuno: quasi sempre a un’azienda. Quell’azienda conserva la pagina, conserva quello che ci scrivi e decide che cosa succede a tutto questo. Può cambiare le condizioni, alzare il prezzo, togliere la pagina o chiudere. Non occorre che agisca in malafede: basta che smetta di interessarle.

Per la maggior parte delle cose questo funziona bene. L’inconveniente compare quando ti importa **chi decide**. Se pubblichi qualcosa sul computer di un altro, a decidere è l’altro.

## L’idea

webchain prova una risposta diversa: che la pagina non viva sul computer di una sola azienda, ma sui computer di più persone contemporaneamente, e che queste persone debbano mettersi d’accordo per cambiare qualcosa.

Pensa a un condominio che tiene un registro dei verbali. Se il registro lo conserva soltanto l’amministratore, bisogna fidarsi di lui. Se ogni condomino ne conserva una copia identica e una nuova annotazione vale solo quando la firma un’ampia maggioranza, non occorre più fidarsi di nessuno in particolare: per falsificare il registro bisognerebbe convincere quasi tutti.

Come in un condominio, inoltre, la firma di ciascun condomino non pesa allo stesso modo: pesa secondo i suoi millesimi. Anche qui ci sono dei millesimi, e più sotto si spiega da dove vengono.

Questo è, in sostanza, ciò che fa questa rete. È pensata per chi vuole pubblicare qualcosa di piccolo —degli appunti, un sondaggio, la bacheca di un’associazione— senza dipendere da una piattaforma.

## Dove andare e com’è organizzata questa documentazione

**La rete si usa da un normale browser, a un indirizzo web: {{site:url}}.** È l’indirizzo web del computer della rete dal quale stai leggendo queste righe. Ce ne sono altri, ciascuno con il proprio indirizzo web, e tutti mostrano lo stesso sito e gli stessi dati (tranne ciò che ciascuno ha deciso di non mostrare sul proprio).

Questa documentazione ha tre parti:

- **Per chi arriva per la prima volta**: che cos’è, il token, come si ottengono i token, come avere cura del tuo wallet e i primi passi.
- **Per chi vuole capire o sostenere il progetto**: valori, funzionamento, distribuzione della governance, essere validatore, sicurezza, [il token e la legge](15-el-token-y-la-ley.md) e [dati personali](16-datos-personales.md).
- **Per sviluppatori**.

Se ne leggerai soltanto un’altra, che sia [Il token](02-el-token.md).

## Perché serve un token

Immagina una rete aperta in cui pubblicare non costasse niente. Si riempirebbe subito: robot che pubblicano spazzatura senza sosta, e i computer che la sostengono, saturi. Qualcosa deve limitare quanto può scrivere ciascuno.

Un sistema con un proprietario lo risolverebbe con dei permessi: «a te lascio pubblicare tanto». Il programma di questa rete non ha un proprietario che dia permessi. Il limite è qualcosa che ogni persona può **avere, spendere e passare a un’altra senza chiedere il permesso a nessuno**. Questo è il token: un’unità che misura quanto puoi usare la rete. Funziona come un carnet di biglietti: ogni cosa che scrivi ne consuma un po’.

All’inizio quasi tutti i token li ha una persona, l’autore, e per questo oggi bisogna chiederli a lui. Man mano che li cederà, ci saranno più persone che potranno darne.

Il token di questa rete **non è denaro**. L’autore non lo vende: per ottenerlo da lui non metti euro. Ciò che «vale» è ciò che permette di fare: usare la rete e pesare nelle sue decisioni.

## I concetti, uno alla volta

Ogni parola si appoggia alle precedenti. In fondo alla pagina c’è un glossario che le raccoglie tutte.

### Rete

Un insieme di computer collegati tra loro che eseguono lo stesso programma e si parlano via internet. Qui «la rete» è quell’insieme, non un’azienda né un sito.

### Nodo

Ciascuno di quei computer. Un nodo è gestito da una persona (o da un’organizzazione) che ha deciso di installare il programma della rete e di lasciarlo acceso. Tutti i nodi conservano le stesse cose e mostrano le stesse cose, tranne ciò che chi gestisce un nodo ha deciso di non mostrare sul proprio (vedi [Perché esiste e che cosa difende](10-valores.md)).

*Esempio:* se il nodo di Anna si spegne, entri dall’indirizzo web del nodo di Luigi e trovi la stessa rete, con gli stessi dati e gli stessi saldi. (Il tuo wallet, che viene spiegato tra poco, è salvato nel tuo browser per ogni indirizzo web: sul nodo di Luigi dovrai portarlo. Lo racconta [Sicurezza pratica](04-seguridad-practica.md).)

### Registro e blocco

Il **registro** è l’elenco ordinato di tutto ciò che è successo nella rete: chi ha inviato che cosa a chi, chi ha pubblicato che cosa, chi ha votato che cosa. Ogni nodo ne conserva una copia completa. Viene scritto a fogli, che si chiamano **blocchi**: un blocco è un gruppo di annotazioni che vengono date per buone insieme, e ciascuno ha il suo numero. Poiché ogni blocco si appoggia al precedente, questa struttura viene chiamata «catena di blocchi» (in inglese, *blockchain*). Nel sito lo vedrai come **Registro**.

Ciò che viene annotato nel registro è pubblico: chiunque può leggerlo.

### Applicazione

Una pagina web che in più salva dati nella rete: un libro degli ospiti, un sondaggio, una bacheca, un blog. Le pubblica chi vuole, e le serve qualsiasi nodo. Nel sito si trovano in **App**.

### Token

L’unità che misura l’uso della rete, come spiegato sopra. Nel registro è un numero annotato accanto a ogni persona: «ne ha tanti». In questa rete oggi si chiama **{{token:name}}** e si abbrevia **{{token:symbol}}**. Serve a due cose: coprire la **commissione** di ogni operazione e, messo in **stake**, dare peso quando si decide. Entrambe vengono spiegate qui di seguito.

### Operazione

Ogni cosa che qualcuno chiede di annotare nel registro. Inviare token a un’altra persona è un’operazione; scrivere un messaggio in un’applicazione è un’altra; votare una proposta, un’altra ancora. Leggere non è un’operazione: leggere non cambia niente, non viene annotato e non consuma niente.

### Commissione

I token che ogni operazione consuma. Non è un pagamento in denaro: è il consumo del carnet. La fissano alcune impostazioni della rete, ed è il limite di cui parlavamo: chi volesse riempire il registro di spazzatura deve spendere token per farlo, e gli finiscono. Di ogni commissione viene distrutta la parte fissata da un’altra impostazione (in questo momento, il {{param:burnPct}} %) e il resto va al nodo che ha scritto il blocco. Il perché si trova in [Come si ottengono](03-como-se-obtienen.md).

### Wallet e indirizzo

Per chiedere un’operazione devi dimostrare di essere tu. Qui non ci sono un nome utente e una password conservati sul computer di un’azienda: c’è un **wallet**, che in fondo è un segreto che hai soltanto tu (la sua **chiave**). Da quella chiave si ricava, con un calcolo, il tuo **indirizzo**: un testo lungo che comincia per `w` e che puoi dare a chiunque, come daresti il tuo numero di telefono per farti chiamare.

*Esempio:* l’indirizzo è una cassetta delle lettere di vetro; la chiave è la sua chiave. Chiunque può infilarci qualcosa e chiunque può vedere che cosa c’è dentro; solo chi ha la chiave può tirarlo fuori.

In questa documentazione, «indirizzo» senza altro è sempre quello di un wallet. Quello di un nodo si chiama «indirizzo web».

### Firmare

Usare la tua chiave per contrassegnare un’operazione in modo che chiunque possa verificare che l’hai chiesta tu, senza che nessuno arrivi a vedere la chiave. È l’equivalente della tua firma su un foglio, con una differenza: non si può imitare senza la chiave. Ogni operazione del registro è firmata. Anche i nodi hanno la loro chiave, e con essa firmano i blocchi che danno per buoni.

### Stake

«Stake» significa, più o meno, «ciò che uno mette in gioco». **Mettere in stake** vuol dire mettere da parte dei token tuoi e annotarli a sostegno di un nodo, come a dire: «sostengo questo nodo». Restano a tuo nome: chi gestisce il nodo non può toccarli e non decide con essi. Ma finché stanno lì non puoi spenderli, recuperarli può richiedere un periodo di attesa (lo fissa un’impostazione), e puoi perderne una parte se quel nodo bara (si spiega poco più sotto).

A che scopo? In questa rete bisogna decidere delle cose: quali annotazioni valgono e con quali regole si funziona. Per questo occorre sapere quanto pesa ciascun partecipante, e la rete non può contare le persone (una persona può creare mille indirizzi in un minuto). Conta lo stake. **Lo stake sono i millesimi** del condominio.

Finché il nodo che sostieni fa il suo lavoro, la rete crea token nuovi per te, nella percentuale annua fissata da un’impostazione (può essere zero). Questo si chiama **rendimento**. Non te lo paga nessuno: sono token che prima non esistevano. È il modo in cui chi sostiene la rete (gestendo un nodo che firma, o sostenendo chi lo fa) riceve token con cui continuare a usarla e di cui poter dare ad altri. Chi non mette in stake non lo riceve. Non è l’«interesse» di un investimento; la differenza è spiegata con calma in [Come si ottengono](03-como-se-obtienen.md).

### Validare

I blocchi li scrive, a turno, uno dei nodi (si dice che lo **propone**). Gli altri lo verificano: che ogni operazione sia firmata correttamente, che chi la chiede abbia saldo, che le regole siano rispettate. Se va bene, lo firmano. Questo si chiama **validare**.

Non tutti i nodi validano: validano quelli che raccolgono abbastanza stake a loro sostegno, messo da chi gestisce il nodo o da altre persone. Questi nodi si chiamano **validatori**. Un blocco è considerato definitivo quando lo firmano validatori che sommano **più di due terzi** dello stake dei validatori.

Perché due terzi e non la metà? Immagina nove condomini con gli stessi millesimi: un blocco vale con sette firme. Perché valessero due versioni diverse del blocco 57 servirebbero sette firme su ciascuna, quattordici in tutto, e i condomini sono soltanto nove: almeno cinque dovrebbero averle firmate entrambe. Quelle firme doppie restano sotto gli occhi di tutti. Se bastasse la metà più uno (cinque su nove), con un solo condomino che firmasse entrambe ci sarebbero già due blocchi 57 validi.

Firmare due versioni diverse dello stesso blocco nello stesso tentativo è **l’imbroglio** che la rete penalizza. Le due firme sono la prova. Al nodo che lo fa viene distrutta una parte del suo stake, anche di quello che vi hanno messo altre persone. Quanto, lo fissa un’impostazione. («Tentativo» è ogni volta che a un validatore tocca proporre quel blocco; se fallisce, tocca a un altro.)

Questo modo di decidere chi valida si chiama «prova di partecipazione» (in inglese, *proof of stake*).

**E che cosa si perde, se il token non ha prezzo?** Ciò che il token dà qui: margine per usare la rete e peso nelle sue decisioni. Non si rischia denaro. Conviene dire che cosa significa. In una rete il cui token si compra e si vende, perdere stake è perdere denaro, e quella paura è ciò che frena chi valida. Qui quel freno è debole. La penalizzazione serve ad altro: a far sì che l’imbroglio resti provato nel registro e costi a chi lo commette proprio ciò con cui potrebbe ripeterlo, il suo peso. All’inizio valida un solo nodo, quello dell’autore, e la rete si regge sul fatto che chi la usa si fida di lui. Se si aggiungeranno altri validatori, all’inizio saranno poche persone che si conoscono. Lo stake serve oggi a sapere quanto pesa ciascuno.

**Se conosci altre reti di questo tipo:** questa è una catena di blocchi con prova di partecipazione. Non c’è mining: i blocchi li scrivono a turno i nodi che hanno stake. «Mettere in stake» è ciò che in altre reti si chiama *staking* o delegare, e il «rendimento», ciò che là chiamano ricompensa. La differenza non sta nel meccanismo, ma in ciò che il token è.

### Votare

Come funziona la rete (quanto consuma un’operazione, con quali regole si annota un blocco) e quale contenuto smette di essere mostrato non lo fissa un’azienda. Si decide con una **votazione**: qualcuno presenta una proposta e ciascuno la vota con il peso del proprio stake. I token che hai liberi, non messi in stake, non votano. Votare una proposta è un’operazione come le altre: consuma la sua commissione e non crea token.

## Quello che leggi qui è «com’è oggi»

Questa rete può cambiare. Conviene sapere che cosa può cambiare, chi lo cambia e come, perché non tutto cambia allo stesso modo. Ci sono tre livelli:

- **Le impostazioni.** Numeri: a quanto ammonta una commissione, quanti giorni dura un periodo di attesa, quale parte di ogni commissione viene distrutta. Le cambia una votazione, con più di due terzi di tutto lo stake, in qualsiasi giorno. Per questo in queste pagine quei numeri non sono scritti a mano: il sito inserisce il valore in vigore nel momento in cui leggi, e il testo dice «in questo momento» o «oggi». Alcuni possono valere zero: se le commissioni fossero zero, per esempio, non varrebbe più quanto detto sul limite all’uso.
- **Le regole.** Come funziona lo stake, quali maggioranze servono, com’è il sito stesso. Sono conservate nella rete, come un’applicazione qualsiasi, e vengono sostituite per intero con una votazione, con più di due terzi. Quando questa documentazione dice «le regole attuali», parla di questo livello.
- **Il programma del nodo.** Ciò che ogni persona installa sul proprio computer: verifica le firme, esegue i blocchi e rifiuta ciò che non torna. Questo non si vota versione per versione. Lo installa chi gestisce ciascun nodo. Si vota una cosa sola: quando una nuova versione cambia il modo in cui si calcola un blocco, a partire da quale blocco tutti cominciano ad applicarla.

E un pezzo in più, che conviene conoscere fin dall’inizio: **il wallet che pubblica**. Perché i nodi non debbano aggiornarsi a mano, possono installare da soli il programma pubblicato da un wallet preciso, se una votazione lo ha autorizzato. Chi controlla quel wallet decide quale programma eseguono i nodi che si aggiornano da soli, senza una votazione per ogni versione. È un potere grande, diverso da quello che dà lo stake. Esiste perché in una rete piccola è il modo pratico di tenere aggiornati i nodi. In questa rete lo mette l’autore; può toglierlo una votazione di chi ha lo stake, e ogni persona che gestisce un nodo può disattivare sul proprio l’aggiornamento automatico. Lo spiega [Come funziona](11-como-funciona.md).

C’è un quarto tipo di frase in questa documentazione, che non appartiene a nessun livello: **ciò che l’autore dice di sé stesso**. È presentato per quello che è.

**Che cosa non si può cambiare votando:** il passato. Il programma di ogni nodo ricontrolla l’intero registro e rifiuta qualsiasi copia in cui manchi o sia stato modificato un trasferimento, un voto o una decisione già annotati.

**Che cosa si può cambiare votando:** tutto il resto, da lì in avanti. Chi raccoglie più di due terzi dello stake può approvare regole nuove, e regole nuove possono cambiare qualsiasi cosa: anche creare token o svuotare un saldo. Non c’è un’impossibilità tecnica che lo impedisca. A proteggere gli altri sono due cose: che serva quella maggioranza, e che ogni cambiamento resti scritto nel registro, sotto gli occhi di chiunque. La protezione che manca è che lo stake sia distribuito. All’inizio non lo è.

## Chi decide

**Finché l’autore ha più di due terzi dello stake, decide lui.** Una sua proposta viene approvata e applicata nell’istante stesso in cui la presenta. Si comincia così perché servono un primo validatore e qualcuno che prenda le prime decisioni, perché è così che il programma crea la rete se non gli si indica altro, e perché così ha scelto l’autore. È un dato di fatto su come si comincia.

Come stanno le cose in ogni momento non occorre crederlo sulla parola: nel sito, la sezione **Rete** mostra ogni nodo, chi vi ha messo stake e quanto.

Non c’è un piano definito su come proseguirà. Quello che si può dire è come comincia: con poco uso, quasi a uso personale, aperta a conoscenti. Può restare così, o crescere se altre persone vogliono aggiungersi come validatori. [Il token](02-el-token.md) spiega che cosa dovrebbe succedere perché l’autore smettesse di decidere da solo, e fa il calcolo.

## Che cosa è stato fatto diversamente da altre reti di questo tipo

- **Si entra con un normale browser.** Non c’è niente da installare.
- **Il wallet si crea nel sito stesso**, in un minuto.
- **Leggere è libero.** Puoi aprire qualsiasi applicazione senza wallet e senza token. Ti servono solo per ciò che va annotato: inviare, scrivere in un’applicazione, pubblicare, votare una proposta.
- **Non c’è niente da comprare.** I primi token si chiedono: lo spiega [Come si ottengono](03-como-se-obtienen.md).
- **La rete ospita il sito intero**, non solo i saldi: anche le pagine delle applicazioni stanno nel registro.
- **Si può smettere di mostrare un contenuto**, per decisione di chi sostiene la rete. Il perché si trova in [Perché esiste e che cosa difende](10-valores.md).

## Che cosa non è

**Non è un investimento né un affare.** Per l’autore è un progetto personale, non professionale. I token che ha li dà senza chiedere niente in cambio; lui non li vende. Ciò che non controlla è quello che ciascuno fa con i propri: il token è di chi lo ha. Che «non abbia prezzo» descrive il presente e non è una promessa, perché non dipende da lui. [Il token](02-el-token.md) lo spiega per intero.

**Non è un’azienda né un servizio con garanzie.** È un esperimento tecnico il cui programma può essere letto e copiato da chiunque, ideato e sviluppato da una persona, Oriol Egea. Può guastarsi, cambiare o ripartire da zero, e ciò che vi è conservato, token compresi, può andare perso.

**Non è anonima.** Il tuo indirizzo non porta il tuo nome, ma tutto ciò che fai con esso è pubblico e vi resta legato. Chi arriva a sapere che quell’indirizzo è tuo ne vedrà tutta l’attività. E il nodo da cui entri, come qualsiasi sito web, vede da quale connessione arrivi.

**Non è privata.** Ciò che un’applicazione salva nella rete può essere letto da chiunque.

**Non è una rete in cui «niente si può togliere».** Chi la sostiene può smettere di mostrare un contenuto, e nei casi gravi cancellarlo.

Il sito ha inoltre una pagina **Note legali** (nel piè di tutte le pagine) con la posizione dell’autore su responsabilità e dati personali.

## Stato attuale

È un programma sperimentale e una rete piccola. È stato messo alla prova con cicli di attacco (vedi [Sicurezza del progetto](14-seguridad-del-proyecto.md)), ma non è stato esaminato da nessuna azienda o persona esterna e quasi tutto è stato provato su una sola macchina. Non affidargli niente che tu non possa permetterti di perdere.

## Glossario

Nell’ordine in cui sono stati presentati. Quando una parola ha due usi, vengono indicati entrambi.

| Parola | Che cos’è |
| --- | --- |
| **Rete** | L’insieme di computer che eseguono lo stesso programma. |
| **Nodo** | Ciascuno di quei computer. |
| **Indirizzo web** | Ciò che scrivi nel browser per entrare da un nodo. |
| **Registro** | L’elenco di tutto ciò che è accaduto, conservato da tutti i nodi. |
| **Blocco** | Un foglio numerato del registro. |
| **Applicazione** | Una pagina web che salva dati nella rete. |
| **Token** | L’unità che misura l’uso della rete. Non è denaro. |
| **Operazione** | Ogni cosa che si chiede di annotare nel registro. |
| **Commissione** | I token che un’operazione consuma. |
| **Wallet** | La tua chiave e ciò che ti permette di fare. Il sito a volte lo chiama «account»: è la stessa cosa. |
| **Chiave** | Il segreto di un wallet. Non è una password che scegli tu; [Sicurezza pratica](04-seguridad-practica.md) separa le due cose. |
| **Indirizzo** | Il testo pubblico, che comincia per `w`, che identifica un wallet. |
| **Firmare** | Contrassegnare qualcosa con una chiave. Tu firmi le tue operazioni; i validatori firmano i blocchi che danno per buoni. |
| **Stake** | Token tuoi messi da parte a sostegno di un nodo. Danno peso quando si decide. |
| **Mettere in stake** | Mettere dei token in stake. Il contrario è **recuperare** il tuo stake. |
| **Rendimento** | I token nuovi che la rete crea per chi ha stake in un nodo che valida. Passano al tuo saldo quando li **riscuoti**. |
| **Proporre** | Due usi: un validatore propone (scrive) un blocco; una persona propone un cambiamento perché venga votato. |
| **Validare** | Verificare un blocco e firmarlo. |
| **Validatore** | Un nodo con stake sufficiente per validare. |
| **Penalizzazione** | La distruzione di parte dello stake di un nodo che firma doppio. |
| **Votare** | Decidere su una proposta, con il peso dello stake. |
| **Impostazioni** | I numeri della rete. Si cambiano con una votazione in qualsiasi giorno. |
| **Regole** | Il funzionamento della rete e del suo sito. Si sostituiscono con una votazione. |
| **Programma del nodo** | Ciò che installa chi gestisce un nodo. |
| **Wallet che pubblica** | Il wallet autorizzato, con una votazione, a pubblicare il programma che i nodi installano da soli. |
| **Rimuovere un contenuto** | Far sì che i nodi smettano di mostrarlo. In questa documentazione «rimuovere» si usa solo per questo; nel sito, il pulsante per recuperare lo stake si chiama invece **Ritira**. |
| **Budget** | L’orientamento di partenza dell’autore su come distribuire i token. Non è una regola né un piano con date. |

**Successiva:** [Il token](02-el-token.md)

# Come funziona la rete

**A chi si rivolge:** a chi vuole capire il meccanismo completo senza leggere il codice: come si decide un blocco, quanto costa ogni cosa, come si governa e dove stanno i limiti.

**Che cosa conviene aver letto prima:** le pagine della prima parte, e [Perché esiste e che cosa difende](10-valores.md).

In questa pagina, quando una cifra è un’**impostazione** della rete (qualcosa che una votazione può cambiare), compare con il suo valore di oggi. Quando qualcosa fa parte del **meccanismo** (lo fissa il programma; cambiarlo richiede di approvare un programma nuovo), lo si dice.

## I pezzi

In [Che cos’è webchain](01-que-es.md) sono stati presentati tre livelli che cambiano in modo diverso. Eccoli con il loro nome tecnico:

| Livello | Che cos’è | Come cambia |
| --- | --- | --- |
| **Impostazioni** | I numeri della rete (commissioni, periodi, prezzi). | Una votazione con più di 2/3. Si applicano subito. |
| **Regole e sito** (il servizio **root**) | Chi ha quanto, lo stake, i nomi, la governance, e il sito stesso. Sono conservate nella rete come un’applicazione qualsiasi, senza proprietario. | Una votazione con più di 2/3 le sostituisce per intero. Si applicano subito. |
| **Programma del nodo** (il **nucleo**) | Ciò che è installato su ogni macchina: verifica le firme, compone e valida i blocchi, si mette d’accordo con gli altri, esegue le regole e la logica delle applicazioni, e addebita le commissioni. | Ogni nodo installa il programma nuovo, e una votazione approva che valgano le sue regole nuove (la «versione di protocollo»), trascorso un termine. |

Sopra ci sono **le applicazioni** che le persone pubblicano.

## Nodi e validatori

Qualsiasi nodo conserva una copia completa del registro e la serve a chi entra da lì. Un nodo è inoltre **validatore** quando lo stake messo a suo nome raggiunge il minimo (in questo momento, {{tokens:minStake}}). L’insieme dei validatori viene ricalcolato a ogni blocco.

Il peso di un validatore è il suo stake. Tutte le maggioranze di cui parla questa pagina sono maggioranze **di stake**, non di numero di nodi. Per confermare un blocco conta lo stake dei validatori; per una votazione di governance, tutto lo stake della rete.

## Come si decide un blocco

La rete usa una procedura nota (quella di Tendermint) che ha una proprietà preziosa: un blocco confermato è definitivo. Non ci sono versioni alternative del registro in competizione.

Per ogni blocco:

1. **Proposta.** A un validatore tocca proporre. Il turno è a rotazione e ponderato: alla lunga ogni validatore propone in proporzione al suo stake, e l’ordine è pubblico. Il proponente prende alcune delle operazioni che aspettano il turno sul suo nodo, le esegue e diffonde il blocco con il risultato.
2. **Primo turno (prevoto).** Ogni validatore esegue il blocco per conto proprio. Se ottiene esattamente lo stesso risultato e il blocco rispetta le regole, firma un sì; altrimenti, firma un «nessuno». (Questa non è la votazione di governance, che è un’altra cosa e viene spiegata più sotto.)
3. **Secondo turno (preimpegno).** Se un validatore vede che più di due terzi dello stake che valida hanno detto sì a quel blocco nel primo turno, si impegna su di esso e lo firma di nuovo.
4. **Conferma.** Quando più di due terzi dello stake si sono impegnati, il blocco è definitivo. Tutti i nodi ne applicano il risultato.

Perché due turni e non uno? Perché il secondo è quello che impedisce che due blocchi diversi ottengano la maggioranza contemporaneamente: chi si è impegnato su un blocco non vota per un altro in quello stesso punto del registro, a meno che non veda una nuova maggioranza in un tentativo successivo.

**Se il proponente non si presenta**, gli altri aspettano un certo tempo e passano al tentativo successivo, con un altro proponente. I tempi di attesa crescono a ogni tentativo.

**Se cade un nodo**, la rete prosegue finché resta in linea più di due terzi dello stake. Con meno, **si ferma**: non conferma niente, ma nemmeno si spacca in due. Quando torna lo stake sufficiente, riprende. Da qui deriva una conseguenza: chi gestisce validatori che sommano un terzo o più dello stake che valida può fermare la rete, pur non potendo falsificare niente.

**Se non ci sono operazioni**, non vengono prodotti blocchi. Il registro non cresce a riposo.

## Tipi di operazione

| Famiglia | Che cosa fa | Chi può |
| --- | --- | --- |
| Trasferire | Invia token a un altro indirizzo | Qualsiasi wallet con saldo |
| Stake | Mettere, recuperare, ritirare ciò che è stato recuperato, spostare su un altro nodo, riscuotere il rendimento | Qualsiasi wallet |
| Segnalazione di doppia firma | Presenta due firme contraddittorie di un validatore | Chiunque; in pratica lo fanno i nodi da soli |
| Cessioni con restrizione | Inviare, accettare, rifiutare o annullare una cessione; mettere in stake ciò che è bloccato; sbloccare ciò che è scaduto | Chi cede e chi riceve |
| Chiedere token | Dotare il fondo delle consegne; chiedere la consegna dell’intervallo | Dotare, qualsiasi wallet con saldo; chiedere, qualsiasi wallet, anche senza saldo |
| Nomi | Affittare a giorni un nome, puntarlo a un’applicazione, attivare il rinnovo | Qualsiasi wallet |
| Domini | Affittare un dominio proprio, puntarlo, chiedere che venga verificato | Qualsiasi wallet; la verifica la annotano i validatori |
| Pubblicare applicazioni | Pubblicare un’applicazione o una nuova versione; creare un archivio aggiuntivo | Qualsiasi wallet; una nuova versione, solo il suo titolare |
| Operazioni di un’applicazione | Ciò che la logica di ciascuna applicazione permette | Secondo quanto decide quella logica |
| Governance | Proporre, votare, chiudere una proposta scaduta | Proporre e votare, chi ha stake; chiedere la rimozione di un contenuto, chiunque |
| Dichiarazione dell’operatore (l’operatore è chi gestisce un nodo) | Pubblicare il testo legale di un nodo | Il wallet di un nodo che abbia proposto almeno un blocco |
| Versione del programma | Segnalare una nuova versione del programma del nodo | Solo il wallet che pubblica autorizzato (viene spiegato più sotto) |

## Come si decide quanto costa un’operazione

### La commissione

Ogni operazione consuma una commissione con tre parti: una base fissa, il calcolo che spende e lo spazio che occupa nel registro. Per questo un’operazione grande costa più di una piccola. Ci sono due eccezioni, che secondo il programma attuale sono gratuite: la richiesta di token che va a buon fine e la segnalazione valida di una doppia firma (dalla versione 5 del protocollo, solo se non porta nulla in più e la penalizzazione non è a zero).

```
commissione = commissione base + calcolo usato × prezzo del calcolo + dimensione
dimensione  = KB che l’operazione occupa nel registro (arrotondando per eccesso) × prezzo per KB
```

- **La commissione base** si paga sempre. In questo momento è di {{tokens:baseFee}}.
- **Il calcolo** misura il lavoro che l’operazione dà ai validatori, in unità. Viene contato allo stesso modo su tutti i nodi. In questo momento ogni unità costa {{tokens:gasPrice}}.
- **La dimensione** è lo spazio che l’operazione occupa nel registro: il suo testo completo, con i suoi dati e la sua firma, misurato in byte (lo zip di un’applicazione va a parte: è spiegato più sotto). Si paga per KB, arrotondando per eccesso, allo stesso prezzo di quello zip: in questo momento, {{tokens:storagePerKb}} per KB. Un’operazione comune occupa meno di 1 KB e paga 1 KB. Fa parte del meccanismo dalla versione 5 del protocollo; prima, la dimensione non veniva addebitata.

Come si conta il calcolo fa parte del meccanismo (lo fissa il programma):

| Che cosa | Unità |
| --- | --- |
| Ogni lettura nell’archivio | 5 |
| Ogni scrittura nell’archivio | 5, più una per ogni carattere della chiave completa (con l’identificatore dell’archivio davanti) e del valore così come viene salvato |
| Ogni cancellazione nell’archivio | 5, più una per ogni carattere della chiave completa (dalla versione 5 del protocollo; prima, 5) |
| Ogni avviso pubblico emesso dall’operazione | 5, più una per ogni carattere |
| Ogni pagamento fatto dalla logica di un’applicazione | 200 |
| Il lavoro di eseguire la logica | 250 per ogni tratto di elaborazione (qualche migliaio di istruzioni) |
| Cercare all’interno di un testo, nella logica di un’applicazione | In più, secondo la dimensione del testo e di ciò che si cerca |
| Ciò che l’operazione restituisce, o l’errore e il suo dettaglio se fallisce | Una per ogni byte di ciò che resta nella ricevuta (dalla versione 5 del protocollo; prima, niente) |

Per questo **la dimensione conta**: salvare molto costa molto. Anche restituire molto: ciò che un’operazione risponde resta nel registro proprio come ciò che salva. E ciò che viaggia con l’operazione si paga per KB, che la logica lo usi o no.

Ogni operazione ha un **limite di calcolo**: il massimo che può usare. Per le operazioni delle applicazioni è un’impostazione (in questo momento, {{param:gasLimit}} unità). Le operazioni della rete stessa hanno un limite minimo fissato dal programma:

| Operazioni | Limite minimo |
| --- | --- |
| Inviare, nomi, domini, pubblicare, rifiutare o annullare una cessione, dotare il fondo delle consegne | 25.000 unità |
| Quelle di stake; inviare o accettare una cessione | 50.000 unità |
| Proporre, votare e chiudere una proposta | 150.000 unità |
| Segnalare una doppia firma | 400.000 unità |

Se l’impostazione generale fosse maggiore del limite della riga, vale l’impostazione. Chiedere token è un caso a parte: il suo limite è fisso, di 5.000 unità, e non dipende da alcuna impostazione, perché non paga commissione.

**Quanto saldo libero serve.** Per poter firmare un’operazione devi avere libero il massimo che potrebbe arrivare a consumare (il «caso peggiore» della sua commissione):

```
caso peggiore = commissione base + limite di calcolo di quell’operazione × prezzo del calcolo + dimensione
```

Quella quantità ti viene accantonata e l’operazione viene eseguita. Del calcolo ti viene restituito ciò che non è stato usato, che di solito è quasi tutto. La dimensione non viene restituita: è fissa e si conosce prima dell’esecuzione. Senza il caso peggiore libero, l’operazione non entra nemmeno. Se l’operazione porta lo zip di un’applicazione, bisogna avere libero in più quanto costa quello zip.

**Con le impostazioni di oggi:**

| Operazione | Unità che usa di solito | Quanto consuma | Quanto bisogna avere libero |
| --- | --- | --- | --- |
| Un’operazione comune di un’applicazione (la stima usata dal sito) | 300 | {{fee:300}} | {{maxfee:app}} |
| Mettere in stake (misurato in una prova: 1.146) | circa 1.200 | {{fee:1200}} | {{maxfee:stake}} |
| Riscuotere il rendimento (misurato: 735) | circa 800 | {{fee:800}} | {{maxfee:stake}} |
| Inviare token (non misurato; dello stesso ordine) | — | — | {{maxfee:transfer}} |
| Proporre o votare | — | — | {{maxfee:vote}} |

Le cifre della tabella sono quelle di un’operazione di meno di 1 KB, che è il caso normale. Dalla versione 5 del protocollo, un’operazione con molti dati consuma, e richiede di avere liberi, {{tokens:storagePerKb}} in più per ogni KB aggiuntivo.

La finestra di firma di un’applicazione mostra il massimo («mai più di…»). Nelle operazioni del sito stesso si vede solo la commissione approssimativa.


### Dove va

Di ogni commissione viene distrutta la parte fissata da un’impostazione (in questo momento, il {{param:burnPct}} %; può essere niente o tutto) e il resto va al wallet del nodo che ha proposto il blocco.

### Ospitare un’applicazione

Pubblicare un’applicazione significa salvare il suo file compresso (uno zip) nel registro di tutti i nodi. Si paga in base alla dimensione: in questo momento, {{tokens:storagePerKb}} per ogni KB, con un massimo di {{param:maxZipKb}} KB per applicazione. Una nuova versione si paga di nuovo per intero. È lo stesso prezzo per KB che paga la dimensione di qualsiasi operazione. Creare un archivio dati aggiuntivo costa, in questo momento, {{tokens:storeCreate}}.

### Nomi e domini

Si affittano a giorni (al massimo 365 in una volta, secondo le regole attuali). Prezzi di oggi, al giorno:

| Che cosa | Prezzo al giorno |
| --- | --- |
| Nome di 3 o 4 caratteri | {{tokens:nameShort}} |
| Nome da 5 a 7 caratteri | {{tokens:nameMid}} |
| Nome di 8 o più caratteri | {{tokens:nameLong}} |
| Dominio proprio | {{tokens:domainDay}} |
| Chiedere che un dominio venga verificato | {{tokens:domainCheckFee}} (una volta; viene distribuito tra i nodi che rispondono) |

Gli affitti vengono ripartiti come una commissione: viene distrutta la parte fissata da quell’impostazione e il resto va al nodo che propone il blocco.

### Pagamenti a un’applicazione

Un’operazione diretta a un’applicazione può portare un pagamento allegato. Quel pagamento non è una commissione: va al saldo dell’applicazione, e la sua logica decide che cosa farne (lo spiega la [guida per sviluppatori](20-desarrolladores.md)).

## Che cosa succede se un’operazione fallisce o esaurisce il suo limite di calcolo

Un’operazione può fallire per tre motivi: perché le regole la rifiutano (non hai saldo, il nome è già preso), perché la logica di un’applicazione la rifiuta, o perché **esaurisce il suo limite di calcolo**.

In tutti e tre i casi succede la stessa cosa:

- **Viene annullata per intero.** Niente di ciò che aveva scritto viene salvato. I pagamenti che aveva fatto non avvengono. Se portava un pagamento allegato, non viene effettuato. Non resta mai uno stato a metà.
- **La commissione viene addebitata comunque**: la base, il calcolo che è arrivata a usare e l’intera dimensione. I validatori hanno fatto il lavoro di eseguirla e l’operazione è rimasta annotata nel registro.
- **Se portava uno zip** (pubblicare un’applicazione), l’ospitalità di quello zip viene addebitata comunque, perché lo zip ha già viaggiato ed è rimasto annotato nel blocco.
- Resta annotata nel registro come fallita, con il motivo.

**Visto da chi usa un’applicazione.** Se un’operazione esaurisce il suo limite di calcolo, compare come fallita con quel motivo. Non serve ripeterla: lo esaurirebbe di nuovo. Quasi sempre è un difetto dell’applicazione, che cerca di fare troppo in una volta, e non qualcosa che hai sbagliato tu.

Diversa è un’operazione **non valida**: firmata male, senza saldo per il caso peggiore, o fuori ordine (le operazioni di un wallet sono numerate, e una che arriva con un numero che non le spetta viene rifiutata). Questa non entra in nessun blocco e non addebita niente.

## Chiedere token

Per provare la rete servono pochi token. La rete li consegna da sola a chi li chiede, da un **fondo delle consegne**. Sono due operazioni.

**Dotare il fondo** (`handout_fund`). Il fondo è un saldo custodito dalle regole, non il wallet di qualcuno. Chiunque può passargli token dal proprio saldo libero con un’operazione ordinaria, che paga la sua commissione. Secondo le regole attuali non c’è operazione che tolga ciò che è stato versato: esce soltanto venendo consegnato.

**Chiedere** (`handout_claim`). Consegna a chi la firma la quantità fissata da un’impostazione (`handoutAmount`; in questo momento, {{tokens:handoutAmount}}) se sono soddisfatte tre condizioni:

- quell’impostazione è maggiore di 0;
- sono trascorse, dall’ultima consegna, le ore fissate da un’altra impostazione (`handoutHours`; in questo momento, {{param:handoutHours}}), misurate con l’ora dei blocchi;
- il fondo ha almeno quella quantità.

**Una consegna per intervallo, in tutta la rete.** Il limite non è per wallet, perché creare wallet non costa niente e un limite così non limiterebbe: è una consegna per tutta la rete in ogni intervallo, e la ottiene la prima richiesta che arriva. Dal fondo non esce più di quella quantità per intervallo, chiunque chieda. Le regole non guardano chi chiede.

**Chiedere è gratis, e una richiesta che non può andare a buon fine non esiste.** Questo fa parte del meccanismo (lo fissa il programma, dalla versione 4 del protocollo). Una richiesta è valida solo se, in quel punto del blocco, va a buon fine; allora non paga commissione né ha bisogno di saldo, sicché può firmarla un wallet appena creato. Se non andrebbe a buon fine (l’impostazione è a 0, l’intervallo non è trascorso, il fondo non ha abbastanza, la rete è in fermo di emergenza), non è un’operazione fallita: il nodo non la ammette, non entra in nessun blocco e non lascia niente di annotato. Così nessuno può scrivere nel registro senza costo. Inoltre, in un blocco entra al massimo una richiesta, che non porta argomenti, pagamento né file, e il suo calcolo ha un limite fisso.

**Le impostazioni.** Sono le due citate, e si votano come le altre. Il programma ammette una quantità da 0 a 1.000 token e un intervallo da 1 a 8.760 ore. Con la quantità a 0 non si può chiedere, e il sito non mostra il pulsante **Chiedi token**.

**Sotto gli occhi di tutti.** Ogni dotazione e ogni consegna è un movimento del registro. Nel sito, **Registro → Token esistenti** mostra ciò che c’è nel fondo, il totale consegnato, il numero di consegne e l’ultima, e ha il pulsante **Dotare il fondo delle consegne**.

Prima della versione 4 del protocollo queste due operazioni non esistono.

## La governance

### Chi può proporre

Proporre un cambiamento di regole richiede di avere stake, e un minimo. Il minimo sale quanto più lo stake è concentrato. Due esempi: se dieci persone hanno la stessa quantità, basta il {{param:proposeShare}} % di ciò che ne ha una; se una persona lo ha quasi tutto, serve il {{param:proposeShare}} % di ciò che ha lei. Il sito ti dice in **Rete → Governance** quanto serve e quanto hai.

Chiedere la rimozione di un contenuto non richiede stake: può farlo chiunque, lasciando un deposito.

### Tipi di proposta, maggioranze e periodi

Le maggioranze si calcolano su **tutto lo stake della rete**, non sui voti espressi: non votare equivale a non sostenere. Le maggioranze le fissano le regole attuali; cambiarle richiede di approvare regole nuove. I periodi che portano il valore di oggi sono impostazioni.

| Proposta | Che cosa decide | Maggioranza | Periodo per votare |
| --- | --- | --- | --- |
| Impostazioni | Cambia una o più impostazioni della rete | Più di 2/3 | {{param:voteDays}} giorni |
| Nome del token | Cambia il nome e il simbolo | Più di 2/3 | {{param:voteDays}} giorni |
| Regole e sito | Sostituisce il servizio root con una nuova versione | Più di 2/3 | {{param:voteDays}} giorni |
| Versione di protocollo | Approva il passaggio alla versione successiva delle regole del nucleo, che entra in vigore trascorso un termine | Più di 2/3 (80 % se è urgente) | {{param:voteDays}} giorni |
| Wallet che pubblica | Autorizza, o smette di autorizzare, il wallet che pubblica il programma del nodo | Più di 2/3 | {{param:voteDays}} giorni |
| Rimuovere un contenuto / tornare a mostrarlo | I nodi smettono di servirlo, o riprendono a farlo | Più di 2/3 | {{param:flagDays}} giorni |
| Cancellare un contenuto | I nodi lo eliminano dal proprio disco | 80 % | {{param:flagDays}} giorni |
| Fermo di emergenza | Ferma la rete per {{param:haltHours}} ore | La metà o più | 1 giorno |
| Proroga del fermo | Lo allunga di {{param:haltExtendHours}} ore, una sola volta | Più di 2/3 | Finché dura il fermo |

### Come si svolge una votazione

- **Proporre è votare a favore.** Chi propone avendo stake vota a favore nella stessa operazione.
- **Si applica subito.** Non appena i voti a favore raggiungono la maggioranza, il cambiamento entra in vigore in quello stesso blocco, su tutti i nodi (tranne una versione di protocollo, che aspetta il suo termine). Non si attende la fine del periodo.
- Dalle due cose insieme deriva una conseguenza importante: **se chi propone ha da solo la maggioranza necessaria, la proposta viene approvata e applicata nell’istante in cui la presenta**, senza che nessun altro voti. Finché l’autore ha quella maggioranza, è ciò che succede con le sue proposte; come stanno le cose in ogni momento si vede in **Rete**.
- **Viene respinta subito** quando i voti contrari rendono impossibile raggiungere la maggioranza (un terzo o più contrari, nel caso generale).
- **Si può cambiare il voto** finché la proposta è aperta.
- **Il voto segue lo stake.** Se recuperi stake con una proposta aperta, il tuo voto su di essa scende nella stessa misura.
- Se il periodo finisce senza una decisione, la proposta decade.
- Le regole attuali limitano a 8 le proposte aperte in cui un wallet può avere un voto contemporaneamente.

Quale contenuto si può rimuovere o cancellare, e perché, è spiegato in [Perché esiste e che cosa difende](10-valores.md).

### Il fermo di emergenza

Di fronte a un difetto che viene sfruttato o a un attacco in corso, la metà o più dello stake può fermare la rete. Finché dura (in questo momento, {{param:haltHours}} ore), sono ammesse solo operazioni di governance e segnalazioni di doppia firma; ciò che è già pubblicato si può continuare a leggere. Si revoca da solo. Può essere prorogato una sola volta (in questo momento, {{param:haltExtendHours}} ore in più), e per questo servono più di due terzi. Al termine non se ne può attivare un altro finché non passa un tempo proporzionale alla sua durata (in questo momento, {{param:haltCooldownFactor}} volte). Questi limiti esistono perché il fermo non serva a bloccare la rete. Non agisce su alcun contenuto.

## Versioni di protocollo

Le regole del **nucleo** (come si calcola il calcolo usato, che cosa rende valido un blocco) non possono cambiare di colpo: tutti i nodi devono applicare le stesse a ogni blocco, e un blocco vecchio deve continuare a dare lo stesso risultato quando viene rieseguito. Per questo sono numerate. La versione in vigore oggi, e fino a quale arriva a capire il programma del nodo da cui entri, si vedono nel sito, in **Rete → Governance**. Il programma attuale capisce fino alla versione 6. La 4 ha aggiunto la richiesta gratuita di token ed esige che ogni firma arrivi in un’unica forma esatta; la 5 addebita a ogni operazione lo spazio che occupa nel registro e ciò che lascia nella sua ricevuta, e misura in byte la sua dimensione massima; la 6 fa sì che il passaggio a una versione nuova dipenda solo dall’ora, con un termine che è un’impostazione della rete.

Cambiare versione funziona così:

1. Viene pubblicato un programma nuovo, che porta le regole nuove ma continua ad applicare quelle di sempre.
2. Gli operatori aggiornano i propri nodi.
3. Chi ha stake vota il passaggio alla versione successiva. Le versioni procedono una alla volta.
4. Una volta approvata, entra in vigore quando è trascorso un termine dall’approvazione (in questo momento, {{param:protocolHours}} ore): al primo blocco la cui ora rispetta quel termine. Nel frattempo c’è margine per reagire, e per annullarla con un’altra votazione. Non serve che la rete abbia attività: se è a riposo, la versione nuova si applica al primo blocco che ci sarà a partire da quell’ora.
5. Da quel blocco, tutti i nodi applicano le regole nuove contemporaneamente. **Un nodo che non si è aggiornato si ferma da solo**, invece di proseguire con le regole vecchie e ritrovarsi su un registro diverso senza saperlo.

Per una correzione che non può aspettare esiste la variante **urgente**: ha un termine proprio (in questo momento, {{param:protocolUrgentHours}} ore), ma richiede l’80 % dello stake.

I due termini sono impostazioni della rete e si cambiano con una votazione. Cambiarli non incide su una versione già approvata: la sua ora è stata fissata al momento dell’approvazione.

**I due termini possono valere 0.** In tal caso la versione vale dal blocco successivo a quello che la approva: non c’è tempo per annullarla, e un nodo che non ha già il programma nuovo si ferma subito. È un rischio che ha senso correre solo finché la rete è piccola e i suoi nodi si aggiornano insieme.

**Fino alla versione 5** era diverso. La proposta fissava inoltre un blocco, con almeno 20 di margine, e il termine era fisso: un giorno, o un’ora se era urgente. La versione entrava in vigore quando si verificavano le due condizioni; poiché la rete non produce blocchi mentre è a riposo, quel blocco poteva non arrivare finché qualcuno non inviava operazioni. Il passaggio dalla versione 5 alla 6 si fa ancora così.

## Aggiornamento automatico del programma

Il programma del nodo può aggiornarsi da solo. È comodo, ed è anche **il potere più grande che esista nel progetto**, quindi conviene capirlo per intero.

**Come funziona.**

- Lo stake non vota ogni versione. Autorizza **un wallet che pubblica**: una proposta di governance, approvata da più di due terzi, nomina un wallet e quante ore i nodi aspettano prima di installare ciò che pubblica (secondo le regole attuali, da 0 a 720; se non viene indicato, 0). Senza un wallet autorizzato non ci sono aggiornamenti automatici.
- **Chi lo controlla.** Il wallet che pubblica lo mette l’autore. Lo autorizza, e può toglierlo quando vuole, chi ha lo stake: all’inizio, lui stesso. Qual è in ogni momento e con quale attesa si vede nel sito, in **Rete → Governance**, nella sezione **Software dei nodi**.
- Una versione è uno zip salvato nel registro più un’operazione che lo segnala. Le regole accettano quell’operazione solo dal wallet autorizzato, e solo con un numero di versione maggiore del precedente.
- **Ogni nodo decide per conto proprio.** Un nodo con l’opzione attivata installa una versione quando, secondo il registro che esso stesso ha validato, chi l’ha pubblicata è ancora il wallet autorizzato, la versione è più recente della sua ed è trascorsa l’attesa. L’operatore può disattivarlo quando vuole (`webchain autoupdate off`). I nodi nuovi nascono con l’opzione **attivata**.
- Il wallet che pubblica pubblica soltanto il programma. Non propone né applica niente: le regole della rete e le versioni di protocollo continuano a richiedere una votazione.
- Se una versione installata non riesce ad avviarsi (muore tre volte di fila nel suo primo minuto), il nodo torna alla precedente.

**I rischi.**

- **Chi controlla il wallet che pubblica esegue codice su tutti i nodi che si aggiornano da soli**, con i permessi dell’utente che esegue il nodo, e quindi può leggere la chiave di quel nodo. È un potere diverso da quello che dà lo stake: due terzi dello stake possono cambiare le regole della rete, ma non eseguire un programma sulla macchina di chi gestisce un nodo. Il wallet che pubblica sì.
- **Quel potere dipende da una sola chiave.** Se la pubblicazione viene automatizzata (che ogni modifica del programma venga pubblicata da sola), quella chiave deve essere conservata nel servizio esterno che se ne occupa, ed è sicura quanto quel servizio.
- **Con attesa zero, ciò che viene pubblicato si installa subito**, senza revisione intermedia. Un errore, o una modifica malevola che arrivi a essere pubblicata, si installa come qualsiasi altra versione. Togliere l’autorizzazione non disinstalla ciò che è già installato; con un’attesa maggiore di zero, toglierla in tempo annulla invece una versione.
- **Tutti i nodi eseguono la stessa versione contemporaneamente.** Il ritorno alla versione precedente copre «non si avvia»; non copre «si avvia e si comporta male».
- Le dipendenze del programma non viaggiano nello zip: il loro contenuto è fissato, ma installarle richiede un servizio esterno di pacchetti.
- **È il pezzo più recente e il meno rodato.** Due cicli di attacco (che cosa sono è spiegato in [Sicurezza del progetto](14-seguridad-del-proyecto.md)) l’hanno esaminato senza trovare niente di grave; uno di essi, in buona parte leggendo il codice, il che non è una conferma. Ciononostante, il documento che riporta quella decisione chiede un ciclo dedicato prima di usarlo in una rete con più operatori oltre all’autore, parte di ciò che è stato aggiunto dopo non ha avuto un ciclo, e la pubblicazione automatica dal repository non è mai stata eseguita.

Ciò che il programma non può imporre e che ogni operatore decide: eseguire il nodo con un utente di sistema dedicato, chiedere un’attesa maggiore di zero non appena ci saranno più operatori oltre all’autore, e disattivare l’aggiornamento automatico se preferisce esaminare ogni versione.

## Limiti noti

Riepilogo di ciò che il progetto stesso ha annotato come non risolto. Secondo quell’elenco, nessuno dei problemi di progettazione noti permette a qualcuno senza la maggioranza dello stake di creare, rubare o congelare token.

**Di progettazione, rinviati alla prossima versione maggiore:**

- **Posti di nodo in ordine di arrivo.** La rete ammette stake su un numero limitato di nodi (in questo momento, {{param:maxValidators}}) e conta qualsiasi indirizzo con stake, che validi o no. Qualcuno potrebbe occupare i posti con pochissimo perché non entrino nuovi validatori, finché una votazione non alza il massimo.
- **Massimo di 100 wallet con stake per nodo.** Con poco si possono riempire i posti di un nodo altrui.
- **Il calcolo conta istruzioni, non tempo.** Ci sono operazioni che impiegano più di quanto il loro calcolo suggerisca. Ogni nodo si difende con limiti di tempo reale nel proporre e nel votare, ma non è una misura esatta.
- **Avviare un nodo riesegue tutto il registro**, e lo storico è tenuto in memoria: con un registro lungo, richiede tempo e spazio.
- **Uno spegnimento simultaneo di tutti i validatori** proprio mentre si conferma un blocco può lasciare il registro biforcato. Il nodo colpito si ripara da solo al riavvio, ma la biforcazione può verificarsi. Per questo conviene che i validatori stiano su macchine e fornitori diversi.
- **Regole nuove fatte male**, approvate per errore, potrebbero far fallire tutte le operazioni della rete, compresa la votazione che le correggerebbe. Oggi non è prevista una via d’uscita all’interno della rete stessa per quel caso.
- **Un’applicazione può cambiare il proprio codice** tra il momento in cui qualcuno prepara un’operazione e quello in cui viene eseguita.

**Di fiducia:**

- **Il tuo browser si fida del nodo da cui entri.** Un nodo disonesto può servirti un sito manipolato (vedi [Sicurezza pratica](04-seguridad-practica.md)).
- **Non usare la stessa chiave in un’altra rete.** Una rete creata con lo stesso identificatore di questa accetta le stesse firme.
- **Viene penalizzata solo la doppia firma.** Un validatore che non partecipa non perde niente, tranne ciò che smette di guadagnare.

**Non provato:**

- Macchine di tipo diverso che eseguono lo stesso registro: quasi tutto è stato provato su una sola macchina.
- Interruzioni di rete che dividano i validatori in due metà; un disco davvero pieno; emissione reale di certificati HTTPS.
- Uso reale con molte persone.

L’elenco completo, con la soluzione di fondo prevista per ogni punto, si trova nel file `PENDIENTES.md` del repository.

**Successiva:** [Distribuzione e governance](12-reparto-y-gobierno.md)

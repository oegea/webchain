# Come si ottengono, si generano e si distruggono i token

**A chi si rivolge:** a chi vuole sapere da dove vengono i token, come può arrivare ad averne e dove vanno a finire.

**Che cosa conviene aver letto prima:** [Che cos’è webchain](01-que-es.md) e [Il token](02-el-token.md).

In questa pagina ci sono cifre che sono **impostazioni della rete**: chi ha stake può cambiarle con una votazione. Il sito le inserisce con il valore in vigore nel momento in cui leggi, e sono accompagnate da «in questo momento» o «oggi». Quando il testo dice «secondo le regole attuali», parla di qualcosa che cambia solo se vengono approvate regole nuove.

## 1. Come si ottengono

Se non hai nessun token, ci sono due modi per ottenere i primi: **chiederli alla rete** con il pulsante **Chiedi token**, o **che qualcuno te li invii** (tutti e due nel paragrafo 1.1). Quando ne hai già, ci sono due modi per riceverne altri: **metterli in stake** su un nodo (1.2) o **gestire tu un nodo che valida** (1.3). Nessuno dei due è comprarli.

### 1.1 Chiederli alla rete, o riceverli da un’altra persona

**Chiederli alla rete.** Chi vuole provare la rete preme **Chiedi token** nel sito e riceve all’istante una piccola quantità, la stessa per chiunque la chieda. In questo momento la rete consegna {{tokens:handoutAmount}}, e fa al massimo una consegna ogni {{param:handoutHours}} ore per tutta la rete; se la quantità è 0, non consegna e il pulsante non compare. È gratis e senza condizioni: chiedere non costa commissione, non si chiede alcun dato e non ci si aspetta niente in cambio. Escono da un fondo delle consegne che dota chi vuole. Come funziona è spiegato in [Il token](02-el-token.md), paragrafo «Token per chi prova la rete».

**Riceverli da un’altra persona.** Chiunque può inviarti token al tuo indirizzo. Ci sono due forme:

- **Un invio normale.** Arriva sul tuo saldo e puoi usarlo subito. Non devi fare niente.
- **Un invio con restrizione** («non trasferibile» o «obbligato allo stake», fino a una data). Resta in attesa di essere accettato: non è tuo finché non lo accetti. Lo vedrai nel sito, in **Cessioni in sospeso**, con i pulsanti **Accetta** e **Rifiuta**. Lo spiega [Il token](02-el-token.md).

### 1.2 Mettere il tuo stake su un nodo

Puoi mettere i tuoi token in stake sul nodo di un’altra persona.

**Che cosa significa.** È dire pubblicamente: «sostengo questo nodo con questa quantità». I token escono dal tuo saldo e restano annotati a sostegno di quel nodo, a tuo nome. Due cose importanti:

- **Restano tuoi.** Chi gestisce il nodo non può spenderli, spostarli né recuperarli al posto tuo. Nemmeno vota per te: il voto di quello stake è tuo.
- **Finché stanno lì non puoi spenderli.** Per tornare a usarli devi recuperarli, e questo richiede un periodo di attesa.

**Perché la rete crea un rendimento.** Finché il nodo che sostieni valida e firma, la rete crea token nuovi per te. È il modo in cui chi sostiene la rete (gestendo un nodo che firma, o sostenendo chi lo fa) riceve token con cui continuare a usarla e di cui poter dare ad altri. Con le impostazioni di oggi basta ampiamente per usarla (l’esempio alla fine fa il calcolo). Chi non mette in stake non lo riceve.

**Non è un interesse.** Nessuno te lo paga con i propri guadagni: sono token che prima non esistevano, e vengono creati per tutti quelli che hanno stake su nodi che firmano, nella stessa percentuale. Pensa al caso estremo: se tutti avessero tutti i propri token in stake, tutti riceverebbero lo stesso in proporzione e nessuno avrebbe guadagnato niente rispetto a nessuno. Ciò che il rendimento cambia è la ripartizione tra chi mette in stake e chi no: chi lascia liberi i propri token ha ogni anno una quota un po’ più piccola del totale. E poiché rende in proporzione a ciò che ciascuno ha, **chi ha più stake riceve di più**. Finché quasi tutto lo stake è dell’autore, quasi tutto il rendimento va a lui, e quasi tutte le commissioni al nodo che raccoglie quello stake, gestito da lui; come stanno le cose in ogni momento si vede in **Rete**.

**Un paragone, e dove smette di valere.** Somiglia a lasciare una cauzione per garantire per chi tiene i conti del condominio. Finché lavora bene, la tua cauzione è intatta e il condominio ti riconosce qualcosa per averla messa. Se bara, perdi la parte fissata dalla penalizzazione: per questo ti conviene scegliere per chi garantisci. Smette di valere in due punti:

- **Non è un deposito in banca.** Nessuno garantisce niente, non c’è un fondo che ti copra e non c’è nessuno a cui reclamare.
- **Non c’è denaro.** Il token non si vende e non ha prezzo. Avere più token significa avere più voto e più margine per usare la rete.

**Il minimo.** Secondo le regole attuali, ogni conferimento è di almeno 1 token e un nodo ammette stake da un massimo di 100 wallet diversi; se è pieno, la tua operazione fallisce (e paga la sua commissione). La rete ammette stake su un numero limitato di nodi (in questo momento, {{param:maxValidators}}). Se il nodo su cui metti stake non raccoglie il minimo per validare, il tuo stake vota ma non rende.

**Il rendimento va riscosso.** Non compare da solo nel tuo saldo: si accumula a tuo nome. Passa al tuo saldo quando premi **Riscuoti** nel sito, o automaticamente ogni volta che modifichi quel conferimento. Finché non lo riscuoti resta tuo, ma non rende a sua volta. Se hai stake su più nodi, **Riscuoti** firma un’operazione per ciascuno.

**Non mettere in stake tutto il tuo saldo.** Riscuotere il rendimento, recuperare il tuo stake e ritirare ciò che hai recuperato sono operazioni, e per firmare un’operazione bisogna avere libero il massimo che quell’operazione potrebbe arrivare a consumare, anche se poi consuma molto meno e la differenza ti viene restituita. In questo momento quel massimo è di {{maxfee:stake}} per le operazioni di stake; ciò che consumano di fatto è intorno a {{fee:1000}}. Chi mette in stake tutto non può nemmeno riscuotere il proprio rendimento finché non riceve qualcos’altro. Come si calcola è spiegato in [Come funziona](11-como-funciona.md).

**Recuperare il tuo stake richiede un periodo di attesa.** (Nel sito il pulsante si chiama **Ritira**.) Succedono due cose distinte:

1. Subito, quella quantità **smette di contare**: non vota, non rende e non aiuta a validare.
2. C’è un periodo di attesa, che oggi è di {{param:unstakeDays}} giorni. Se è maggiore di zero, al termine i token non tornano da soli: devi ritirarli con il pulsante **Riscuoti il disponibile**.

Il periodo esiste perché chi bara non possa togliere il proprio stake prima di essere penalizzato. Conta quello in vigore nel momento in cui chiedi di recuperare: una votazione successiva non allunga un’attesa già cominciata.

Puoi recuperare o spostare il tuo stake anche se quel nodo è spento: dell’operazione si occupano gli altri. Ci sono due eccezioni. Se quel nodo pesa così tanto che senza di esso la rete si ferma, la tua operazione aspetta che torni. E non puoi togliere lo stake dall’ultimo validatore rimasto: la rete non si lascia senza nessuno.

**Spostare lo stake su un altro nodo.** Puoi portare il tuo stake da un nodo a un altro senza toglierlo: continua a votare e, se il nuovo nodo valida, a rendere. Ciò che sposti resta «in transito» per lo stesso periodo: in quel tempo non puoi recuperarlo né spostarlo di nuovo, e continua a rispondere di un eventuale imbroglio del nodo che hai lasciato.

#### Che rischio corri

**Se il nodo bara.** L’unico imbroglio che la rete penalizza è la **doppia firma**: che un validatore firmi, nello stesso tentativo, due versioni diverse dello stesso blocco. È come firmare due fogli 57 diversi: se circolano entrambi, nessuno sa quale vale. Le due firme sono la prova, e chiunque può presentarla. Quando viene presentata:

- viene distrutta una parte dello stake di quel nodo (in questo momento, il {{param:slashPct}} %), **di ogni conferimento, anche del tuo**;
- la subisce anche lo stake che si trova in attesa o in transito da quel nodo nel momento in cui viene presentata la prova;
- secondo le regole attuali, chi presenta la prova riceve un decimo di quanto penalizzato, con un tetto di 1 token; il resto viene distrutto.

Quella percentuale è un’impostazione: una votazione può cambiarla mentre il tuo stake è dentro, e si applica quella in vigore quando viene presentata la prova.

Una doppia firma può venire dalla malafede o da un errore di chi gestisce il nodo (per esempio, avviare due volte lo stesso nodo). A te costa lo stesso. Per questo mettere stake su un nodo significa fidarsi di chi lo gestisce.

**Se il nodo non firma** (è spento, va lento o ha perso la connessione). La rete non penalizza, non mette da parte il nodo e non tocca il tuo stake. Quello che succede è più semplice: il rendimento viene creato solo per i nodi che firmano, quindi finché il nodo che sostieni non firma, il tuo stake su di esso non rende. Il sito ti avvisa quando si verificano due condizioni insieme (in questo momento, {{param:idleBlocks}} blocchi di fila senza firmare e {{param:idleHours}} ore in questo stato). Che cosa fare lo decidi tu: aspettare, o spostare il tuo stake su un altro nodo.

La rete penalizza la doppia firma perché è l’unica cosa che si può dimostrare con una prova che chiunque può verificare. Per tutto il resto (un nodo lento, spento o trascurato) non penalizza: avvisa, e decidi tu.

**A che cosa serve la penalizzazione, se non c’è denaro.** A far sì che l’imbroglio resti provato nel registro e costi a chi lo commette, e a chi lo ha sostenuto, proprio ciò con cui si decide: il suo peso. Non è un freno forte come in una rete il cui token si compra e si vende. All’inizio valida un solo nodo, quello dell’autore, e la rete si regge sul fatto che chi la usa si fida di lui.

### 1.3 Gestire un nodo che valida

Un nodo è un computer con il programma della rete, acceso e connesso. Chiunque può metterne su uno, e fin dal primo momento mostra il sito e i dati a chi entra da lì.

Perché inoltre **validi**, il nodo deve raccogliere un minimo di stake a suo nome: in questo momento, {{tokens:minStake}}. Può metterlo chi lo gestisce, altre persone, o un misto. Comincia a validare dal blocco successivo a quello in cui raggiunge il minimo, e smette se scende al di sotto (la rete non permette di restare senza alcun validatore).

**Che cosa riceve chi gestisce il nodo.** I blocchi li scrive, a turno, uno dei validatori (lo «propone»), e a ciascuno tocca in proporzione al suo stake. Chi propone un blocco riceve, nel wallet del nodo, ciò che non viene distrutto delle commissioni di quel blocco. Chi gestisce un nodo **non** riscuote, per il fatto di gestirlo, il rendimento dello stake che altri vi hanno messo: quel rendimento è di chi lo ha messo. Se ha messo stake proprio, riscuote il rendimento di quella parte, come chiunque.

Con le impostazioni di oggi sono quantità piccole. Nessuno gestisce un nodo per ciò che riceve: lo si fa per sostenere la rete e per pesare in essa. Non si cercano validatori: i nodi che validano sono dell’autore e di persone che lui conosce. Il dettaglio si trova in [Essere validatore](13-ser-validador.md).

## 2. Come si generano

**I token nuovi vengono creati soltanto come rendimento dello stake.** Non c’è altra fonte con le regole e il programma attuali. Votare non crea token. Proporre blocchi non crea token (distribuisce commissioni che esistevano già). Nemmeno pubblicare applicazioni.

Come funziona:

- Ogni blocco porta dentro le firme dei validatori che hanno dato per buono il blocco precedente.
- Per ogni nodo che ha firmato, il programma crea token nuovi: una percentuale annua dello stake di quel nodo, **in proporzione al tempo trascorso** dal blocco precedente. La percentuale è un’impostazione: in questo momento, il {{pct:rewardBps}} % all’anno. Se una votazione la portasse a zero, non verrebbe creato alcun token.
- Ciò che viene creato si distribuisce tra **chi ha messo** stake su quel nodo, secondo quanto ha messo ciascuno.
- Dipende dal tempo, non dal numero di blocchi: fabbricare molti blocchi non dà di più.
- Quando non ci sono operazioni non vengono prodotti blocchi. Se tra due blocchi passa molto tempo, conta solo una parte di quel tempo: c’è un massimo, che in questo momento è di {{param:rewardMaxDays}} giorni.

Un caso a parte, che non crea token: chi chiede che un contenuto venga rimosso dalla rete (lo spiega [Perché esiste e che cosa difende](10-valores.md); non ha a che vedere con il recuperare stake) lascia un deposito, e quel deposito viene distribuito tra i primi che votano la sua richiesta (anche chi l’ha fatta, se ha stake). Sono token che esistevano già e cambiano di mano. Lo stesso vale per **Chiedi token**: non crea niente, consegna token che qualcuno aveva messo prima nel fondo delle consegne.

## 3. Quando si distruggono

Distruggere un token (si dice anche «bruciarlo») significa che smette di esistere: il totale della rete scende.

**In ogni commissione.** Della commissione di ogni operazione viene distrutta la parte fissata da un’impostazione (in questo momento, il {{param:burnPct}} %; una votazione può portarla a niente o a tutto) e il resto va al nodo che ha proposto il blocco. Lo stesso succede con ciò che si paga per pubblicare un’applicazione, affittare un nome o un dominio, o creare un archivio dati aggiuntivo.

**Nelle penalizzazioni.** Ciò che un nodo perde per una doppia firma viene distrutto, tranne la piccola parte che riceve chi ha presentato la prova.

**In resti minori.** Il deposito di una richiesta di rimozione di un contenuto che nessuno vota viene distrutto, così come le frazioni che avanzano nelle ripartizioni.

**Perché il totale non cresce senza freno.** Il rendimento crea token; le commissioni distruggono token. Più si usa la rete, più se ne distrugge. Che il totale salga o scenda dipende da quale delle due cose pesa di più in ogni momento, e questo dipende a sua volta da due impostazioni che si votano: la percentuale di rendimento e la parte delle commissioni che viene distrutta. Il sito tiene il conto in vista, in **Registro**: ciò che è stato creato meno ciò che è stato distrutto è ciò che esiste.

## Un esempio con i numeri

Questo esempio usa **cifre inventate**, scelte perché il conto sia facile. Non sono quelle della rete: quelle che valgono oggi sono quelle che compaiono sopra con «in questo momento».

*Supponi* che il rendimento fosse del 4 % all’anno, che di ogni commissione venisse distrutto il 40 % e che la penalizzazione per doppia firma fosse del 10 %.

**Il rendimento.** Metti 1.000 token su un nodo che valida e firma tutti i blocchi per un anno intero.

```
1.000 token × 4 % = 40 token all’anno
40 token ÷ 365 giorni ≈ 0,11 token al giorno
```

Dopo un anno avresti accumulato circa 40 token, che passano al tuo saldo quando li riscuoti. Se il nodo restasse un mese intero senza firmare, quel mese non renderebbe: circa 36,7 invece di 40.

**La commissione.** Invii token a qualcuno e, *supponi*, l’operazione consuma 0,001 token.

```
0,001 token × 40 % = 0,0004 vengono distrutti
0,001 − 0,0004     = 0,0006 vanno al validatore che ha proposto il blocco
```

Per farsi un’idea della scala: con quella commissione, i 40 token dell’anno bastano per circa 40.000 operazioni. Con quelle cifre basta ampiamente per usare la rete e per darne ad altri.

**La penalizzazione.** Il nodo su cui hai i tuoi 1.000 token firma due versioni dello stesso blocco nello stesso tentativo, e qualcuno presenta la prova.

```
1.000 token × 10 % = 100 token che perdi
```

Te ne restano 900 in stake. Ciò che avevi già accumulato di rendimento resta tuo.

**Successiva:** [Sicurezza pratica](04-seguridad-practica.md)

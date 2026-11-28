# Sicurezza pratica: come avere cura del tuo wallet

**A chi si rivolge:** a chiunque stia per creare un wallet, anche solo per provare.

**Che cosa conviene aver letto prima:** [Che cos’è webchain](01-que-es.md). Aiuta aver letto [Il token](02-el-token.md).

Tutto ciò che segue sono consigli. Nessuno ti obbliga a seguirli e la rete non controlla se lo fai: decidi tu quanta cura merita ciò che hai.

## Che cos’è un wallet

Un wallet non è un utente con password conservato sul computer di un’azienda (anche se il sito a volte lo chiama «account»). È **una chiave segreta**: un numero molto lungo che hai soltanto tu. I tuoi token non stanno «dentro» il wallet; sono annotati nel registro della rete accanto al tuo indirizzo, e la chiave è l’unica cosa che permette di muoverli.

Da qui derivano tre conseguenze che conviene accettare fin dall’inizio:

- **Chi ha la chiave, comanda.** Non c’è nessun altro controllo. Se qualcuno ottiene la tua chiave, può fare con il tuo wallet tutto ciò che puoi fare tu.
- **Non esiste «ho dimenticato la password».** Non c’è un servizio che ne conservi una copia, né una persona che possa reimpostarla. Né l’autore né chi gestisce i nodi ha accesso alla tua chiave.
- **Ciò che è fatto non lo disfi tu, né nessuno al posto tuo.** Un invio confermato resta annotato. (L’unica cosa che potrebbe cambiare un saldo in seguito sono regole nuove approvate da più di due terzi dello stake, come spiega [Che cos’è webchain](01-que-es.md).)

Ci sono tre segreti, e non sono la stessa cosa. In banca «chiave» e «password» sono sinonimi; qui no:

| Che cosa | A che cosa serve | Se lo perdi |
| --- | --- | --- |
| **Le 24 parole** | Da esse derivano le chiavi dei tuoi wallet. Recuperano tutto, in qualsiasi browser. Vanno su carta. | Se perdi anche il browser, non c’è rimedio. |
| **La password principale** | La scegli tu. Apre i tuoi wallet in questo browser. | Se ne sceglie un’altra recuperando con le 24 parole. |
| **La chiave privata** | Il segreto di un solo wallet. Devi conservarla a parte solo se hai aggiunto un wallet «con chiave privata». | Quel wallet va perso. |

## Le 24 parole

Quando crei il tuo wallet nel sito, la prima cosa che vedi sono 24 parole comuni in un ordine preciso. È la tua **frase di recupero**.

**Che cosa sono.** Un modo di scrivere un numero segreto molto grande così che una persona possa copiarlo senza sbagliare. È un sistema standard usato anche da altri wallet e da alcuni dispositivi per custodire le chiavi (più sotto si parla di uno).

**Perché da esse derivano tutti i tuoi wallet.** A partire da quel numero si calcolano, sempre allo stesso modo, tutte le chiavi che vuoi, ciascuna con il suo indirizzo: cioè tutti i wallet che vuoi. Il sito li chiama anche «account» (l’account 1, l’account 2…): un account è un wallet. Per questo quando crei un **Nuovo account** non devi annotare niente di nuovo. E per questo con le 24 parole recuperi i tuoi wallet in qualsiasi browser: il primo sempre, e i successivi, in ordine, finché hanno saldo, stake od operazioni (la ricerca si ferma al primo che non ha niente). Se qualcuno non compare, crealo di nuovo con **Nuovo account**: viene fuori lo stesso.

**Come conservarle.**

- Su **carta**, a mano, nell’ordine esatto.
- In **due posti** diversi, nel caso uno vada perso, bruci o si bagni.
- **Mai in una foto, nel cloud, in un’email, in una chat né in un file non cifrato sul computer.** Tutto questo viene copiato e viaggia senza che tu lo veda.

**Che cosa succede se le perdi.** Finché il tuo browser conserva il wallet e ricordi la password, puoi continuare a usarlo, e il sito te le mostra di nuovo (**Mostra la mia frase di recupero**): annotale un’altra volta. Ma se perdi anche il browser (cambi computer, i suoi dati vengono cancellati, si rompe il disco), non c’è modo di recuperare niente. Nessuno può aiutarti.

**Che cosa succede se qualcuno le vede.** Ha i tuoi wallet, tutti, come te. Non c’è modo di «cambiare la serratura» a un wallet: l’unica cosa che puoi fare è creare un wallet nuovo con altre parole e inviarvi ciò che hai, prima che lo faccia l’altra persona. Ciò che è in stake può richiedere tempo prima di poter essere recuperato, quindi conviene non arrivare a quella situazione.

**Nessuno di legittimo te le chiederà mai.** Né l’autore, né un validatore, né l’«assistenza», né un’applicazione. Chi ti chiede le parole vuole i tuoi wallet.

## La password del sito

Oltre alle parole, il sito ti chiede una **password principale**. Fa un lavoro diverso e più modesto.

**Che cosa protegge.** Le chiavi dei tuoi wallet sono salvate nel tuo browser cifrate (illeggibili senza la password). Se qualcuno copia i dati del tuo browser, senza la password non può leggere le tue chiavi; vede però quali indirizzi hai, e il tuo sigillo. Il sito la chiede per entrare in un wallet. Una volta dentro, le operazioni che fai nel sito della rete vengono firmate **senza chiederla di nuovo** finché non lo blocchi, non chiudi la scheda o non passano 15 minuti senza firmare niente: allora si blocca da solo (può volerci qualche secondo in più) e l’operazione successiva chiede di nuovo la password. Ogni operazione che viene confermata, e ogni ricaricamento della pagina, fanno ripartire quel tempo; muoverti nel sito senza firmare, no. Finché è sbloccato non c’è protezione: la chiave in uso è aperta in quella scheda. Se ti allontani dal computer, non aspettare la scadenza: bloccalo. (La finestra che le applicazioni aprono per chiederti una firma chiede invece la password ogni volta. I wallet di un Ledger non usano password: si confermano sul dispositivo.)

**Che cosa non protegge.**

- **Non serve a recuperare niente.** Se la dimentichi, a salvarti sono le 24 parole.
- **Non protegge da un computer compromesso.** Un programma malevolo che registra ciò che digiti vede la password.
- **È tanto forte quanto è lunga.** Un file cifrato con una password corta può essere forzato a furia di tentativi. Il sito richiede almeno 8 caratteri; una frase lunga è meglio.

**Il sigillo.** Ogni volta che il sito ti chiede la password mostra tre simboli: il tuo **sigillo**. Vengono scelti a caso la prima volta e salvati nel tuo browser, dove le applicazioni ospitate non possono leggerli. Se una volta ti viene chiesta la password e i simboli non ci sono, o sono altri, non scriverla. Il sigillo ti protegge da un’applicazione o da un altro sito web che imiti la schermata della password. Non ti protegge dal nodo stesso da cui entri: lo spiega il paragrafo sul fidarsi del nodo, più sotto.

**I tuoi wallet sono salvati in un browser preciso e per un indirizzo web preciso.** Se entri da un altro nodo (che ha un altro indirizzo web) o da un altro browser, vedrai la stessa rete e gli stessi saldi, ma i tuoi wallet non saranno lì: dovrai portarli con le tue 24 parole o con un backup.

## Copie di backup

Hai tre modi per non dipendere da un solo browser:

- **Le 24 parole**, su carta. Recuperano i wallet che derivano dalla tua frase.
- **Un backup cifrato**: premi il tuo wallet, in alto, per aprire la pagina **I tuoi wallet**; in fondo, in **Backup → Esporta un backup cifrato**, viene scaricato un file `.json` con i tuoi wallet (e la tua frase), cifrato con la password che scegli in quel momento. È sicuro quanto quella password, e senza di essa non serve.
- **La chiave privata** di un wallet singolo, per quelli che hai aggiunto «con chiave privata» e che non derivano dalla tua frase. Questi **non** si recuperano con le 24 parole: conserva la loro chiave o un backup cifrato.

I wallet di un Ledger non si recuperano dal backup: si aggiungono di nuovo con la procedura guidata.

## Usare un Ledger

Se non hai un Ledger, puoi saltare questo paragrafo.

Un Ledger è un piccolo dispositivo che custodisce le chiavi fuori dal computer. Con esso, ogni operazione si conferma premendo i suoi pulsanti.

**Che cosa offre.** La chiave non sta nel browser e non esce dal dispositivo. Anche se il tuo computer è compromesso, o il nodo da cui entri ti serve un sito manipolato, niente viene firmato senza che tu lo confermi sul dispositivo, e il dispositivo mostra sul proprio schermo ciò che sta per firmare. C’è un’eccezione: un’operazione di un’applicazione (non della rete stessa) che contenga accenti o altri simboli viene firmata alla cieca; il dispositivo lo segnala e mostra solo un’impronta.

**Che cosa vedi sul dispositivo.** Prima di firmare, il sito ti dice che cosa deve comparire sullo schermo del Ledger: la rete, l’operazione, la destinazione, l’importo. Confrontalo. Se coincide, confermi su «Sign operation»; altrimenti, prosegui fino a «Reject operation». I testi del dispositivo sono in inglese, e il suo schermo non disegna gli accenti: il testo libero che non ha effetto (la motivazione di una proposta, per esempio) viene mostrato semplificato dopo una schermata che lo segnala. Nelle operazioni della rete stessa, ciò che ha effetto (indirizzi, importi, nomi, domini) viene mostrato esatto. Il dispositivo non confronta niente al posto tuo: a confrontare e a rifiutare sei tu.

**Ciò che devi sapere prima di usarlo.**

- **L’app non è ufficiale.** Non è nel catalogo di Ledger e Ledger non l’ha esaminata. Si installa dal sito stesso, via USB, e il dispositivo lo segnala. Niente viene installato senza che tu lo accetti sul dispositivo.
- **Confronta l’identificatore.** Prima di installare, il dispositivo mostra l’identificatore dell’app. La procedura guidata mostra quello atteso, che è pubblicato anche nel repository del progetto (`ledger/README.md`): guardalo lì se non vuoi dipendere dal nodo da cui entri.
- **Funziona solo con il Ledger Nano S Plus**, su un computer con Chrome, Edge, Brave od Opera, e con il sito servito in HTTPS.
- **È poco collaudata su dispositivi reali.** È stata provata nell’emulatore di Ledger, con un dispositivo simulato e su un unico dispositivo fisico: il Nano S Plus dell’autore, il 27 novembre 2026 (installazione dal sito con il pulsante, aggiunta di un wallet e un invio firmato). Gli altri casi e altre versioni del dispositivo non sono stati provati su un dispositivo fisico.
- **Non la consigliamo a chi non vuole installare sul proprio dispositivo qualcosa che Ledger non ha esaminato.** È una decisione tua.

Per come è progettato, se il tuo Ledger usa le stesse 24 parole di un wallet del sito, gli indirizzi dovrebbero essere gli stessi; non è stato verificato su un dispositivo reale.

## Quando usi il sito

**Controlla l’indirizzo di destinazione prima di inviare.** Un invio a un indirizzo sbagliato non si recupera. Confronta l’inizio e la fine, non solo l’inizio.

**Leggi ciò che firmi, e guarda quale pulsante premi.** Gli invii, le cessioni, mettere o recuperare stake e pubblicare mostrano un riepilogo prima della firma: è il momento di fermarsi se qualcosa non torna. Altre azioni (riscuotere, ritirare il disponibile, affittare un nome, un voto ordinario) vengono firmate premendo il pulsante, senza passaggio intermedio.

**Diffida di chi chiede le parole o la chiave.** Sempre.

**Che cosa può e che cosa non può fare un’applicazione ospitata.** Le applicazioni che le persone pubblicano nella rete si aprono nel tuo browser isolate da tutto il resto:

Ciò che non possono:

- **Non possono** leggere i tuoi wallet, la tua password né il tuo sigillo.
- **Non possono** fare richieste ad altri server né caricare niente da fuori della rete.
- **Non possono** chiederti di firmare operazioni della rete stessa (inviare token, stake, voti, nomi). Se ci provano, la finestra del wallet lo rifiuta.

Ciò che possono:

- **Possono** chiederti di firmare un’operazione dell’applicazione stessa, con o senza un pagamento allegato. Allora si apre la finestra del wallet, che è della rete e non dell’applicazione, e ti mostra **a quale applicazione va** l’operazione (non quale l’ha chiesta: questo non può saperlo), quale operazione è, con quali dati e quanto paghi. Se c’è un pagamento, l’importo compare in evidenza.
- **Possono** chiederti di dire quale wallet usi. Ricevono solo il tuo indirizzo, che è pubblico.
- **Possono** aprire un link o una finestra verso un altro sito, o inviare un modulo, e in questo modo portare fuori ciò che tu scrivi in esse. Per questo: **non scrivere mai la tua password né le tue 24 parole dentro un’applicazione**, qualunque cosa chieda e a qualunque cosa somigli.

Il nome che un’applicazione mostra lo mette chi l’ha pubblicata e può dire qualsiasi cosa. Ciò che la identifica senza inganno è l’identificatore che compare accanto ad esso nella finestra di firma (un testo che comincia per `s`). È lo stesso mostrato dalla scheda di quell’applicazione in **App**: se stai per pagare, confrontali.

**Ciò che salvi in un’applicazione è pubblico.** Non scrivere niente che non pubblicheresti, e tanto meno dati personali: ciò che si può fare in seguito con essi è limitato ([Dati personali](16-datos-personales.md)).

## Che cosa significa fidarsi del nodo da cui entri

Il sito che vedi te lo invia il nodo da cui entri. Un nodo onesto ti invia il sito che la rete ha approvato. Un nodo disonesto potrebbe inviartene un altro: uno che sembri uguale e che, quando scrivi la tua password, si tenga le tue chiavi. Il tuo browser non ha modo di verificare da solo che il sito ricevuto sia quello approvato. Nemmeno il sigillo ti avviserebbe: quel sito falso arriva dallo stesso indirizzo web e può leggerlo.

Che cosa puoi fare:

- **Entrare dal nodo di qualcuno di cui ti fidi**, o dal tuo. Se non conosci nessuno che ne gestisca uno, usa poco saldo.
- **Fare attenzione all’indirizzo web** nella barra del browser: che sia quello di un nodo che conosci (questa documentazione si legge da {{site:url}}) e che cominci per `https`, la connessione protetta.
- **Usare un Ledger** per ciò che ti importa: la chiave non passa dal sito.
- **Separare i wallet**: uno per l’uso quotidiano con poco saldo, e un altro per ciò che vuoi conservare.

## Che cosa fare se qualcosa va storto

- **Credi che qualcuno abbia visto le tue parole o la tua chiave.** Crea un wallet nuovo (con parole nuove) e inviavi al più presto ciò che hai libero. Ciò che hai in stake, recuperalo e ritiralo quando sarà passato il periodo di attesa.
- **Hai dimenticato la password.** Non si può recuperare. Ciò che conservi sono le tue 24 parole: con esse recuperi i tuoi wallet in un browser (o in un profilo del browser) che non abbia ancora wallet di questa rete, scegliendovi una nuova password. L’opzione è **Ne ho già uno → Le mie 24 parole di recupero**.
- **Hai perso il browser o il computer.** Lo stesso: le 24 parole, o il tuo backup cifrato.
- **Hai inviato a un indirizzo sbagliato.** Non si può disfare. Se conosci chi ha quell’indirizzo, solo quella persona può restituirtelo.
- **Il nodo da cui entri non risponde.** Entra da un altro. I tuoi token non stanno in un nodo: stanno nel registro, che hanno tutti.
- **Hai visto qualcosa di strano nella rete o nel programma.** Segnalalo: [Sicurezza del progetto](14-seguridad-del-proyecto.md) spiega come.

**Successiva:** [Primi passi](05-primeros-pasos.md)

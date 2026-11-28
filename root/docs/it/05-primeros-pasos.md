# Primi passi

**A chi si rivolge:** a chi vuole usare la rete per la prima volta: creare un wallet, ottenere token, usare un’applicazione, inviare, mettere in stake, riscuotere il rendimento e votare.

**Che cosa conviene aver letto prima:** [Sicurezza pratica](04-seguridad-practica.md). Per mettere in stake e votare, anche [Come si ottengono i token](03-como-se-obtienen.md).

I nomi in **grassetto** sono quelli che comparivano nel sito in italiano quando è stata scritta questa pagina. Il sito cambia con il tempo (anche i suoi testi vengono approvati con una votazione), quindi qualche pulsante può chiamarsi diversamente quando leggerai queste righe; il percorso è lo stesso.

## Dove andare

Il sito della rete si trova su **{{site:url}}**. Se stai leggendo questa pagina dentro quel sito, ci sei già: è l’indirizzo web che vedi nella barra del browser.

Quello è l’indirizzo web di un nodo. Ce ne sono altri, e ognuno di essi mostra lo stesso sito e gli stessi dati (tranne ciò che ciascuno ha deciso di non mostrare sul proprio).

Non c’è niente da installare. In alto vedrai il menu **Home · App · Nomi · Registro · Rete**.

Puoi guardare senza wallet: aprire applicazioni, consultare il **Registro**, vedere i validatori in **Rete**. Il wallet serve quando vuoi che qualcosa resti annotato.

## 1. Creare un wallet

1. In **Home**, premi **Crea il mio wallet · 1 minuto**.
2. **La tua frase di recupero.** Compaiono 24 parole. Annotale su carta, in ordine. Spunta **Le ho scritte. So che nessuno di legittimo me le chiederà mai.** e premi **Le ho**.
3. **Controlliamo che tu le abbia.** Il sito ti chiede due delle parole, per numero. Scrivile e premi **Verifica**.
4. **Crea la tua password principale.** Scrivila due volte (minimo 8 caratteri). In quella stessa schermata compaiono tre simboli: è il tuo **sigillo**. Ricordali: compariranno ogni volta che il sito ti chiederà la password.
5. **Il tuo wallet è pronto.** Vedi il tuo indirizzo: un testo che comincia per `w`. Premi **Inizia**.

Se hai già un wallet di questa rete, al primo passo premi **Ne ho già uno** e scegli come portarlo: **Le mie 24 parole di recupero**, **Una chiave privata**, **Un file di backup (.json)** o **Un Ledger (Nano S Plus)**.

## 2. Ottenere i tuoi primi token

Un wallet appena creato è vuoto. Il token non si vende: viene dato gratis. Ci sono due modi per ottenere i primi.

**Chiederli alla rete.** È gratis e senza condizioni: non costa commissione, non c’è niente da compilare e non ci si aspetta niente in cambio.

1. In **Home**, cerca il riquadro **Chiedi token**. Dice quanto consegna la rete e ogni quanto (in questo momento, {{tokens:handoutAmount}} ogni {{param:handoutHours}} ore, al massimo, fra tutti i wallet). Se hai appena creato il tuo primo wallet, il sito te lo propone lì stesso, nella schermata **Il tuo wallet è pronto**.
2. Premi **Chiedi token**. La richiesta la firma il tuo wallet.
3. In pochi secondi vedrai l’avviso di ciò che hai ricevuto, il saldo in **Il tuo wallet** e il movimento in **La tua attività**.

La rete fa una consegna per intervallo per tutti i wallet, e la ottiene la prima richiesta che arriva. Se il pulsante è disattivato, il riquadro dice perché: la consegna di questo intervallo è già stata fatta (e da quando si può chiedere di nuovo), oppure il fondo delle consegne non ha abbastanza token. Se la quantità che la rete consegna è 0, il riquadro non compare: il sito ti dice **Il tuo wallet è vuoto.** e ti propone **Vedi il mio indirizzo**. Come funziona è spiegato in [Il token](02-el-token.md).

**Fatteli inviare da qualcuno che ne ha già.**

1. In **Home**, nel riquadro **Il tuo wallet**, premi **Ricevi**.
2. Copia l’indirizzo che compare. È pubblico: non dà accesso a niente.
3. Dallo a chi ti invierà i token. Quando arriveranno, vedrai il saldo in **Il tuo wallet** e il movimento in **La tua attività**.

Tieni presente:

- **Chi ti invia token sa che quell’indirizzo è tuo**, e tutto ciò che quell’indirizzo fa è pubblico. Se ti importa, ricevi con un wallet e poi usane un altro.
- **Senza token** puoi fare tutto ciò che non li richiede: aprire applicazioni e consultare il **Registro** e la **Rete**.

**Se ti inviano token con una restrizione**, non arrivano sul tuo saldo: compaiono in **Cessioni in sospeso**, con la condizione, la durata e i pulsanti **Accetta** e **Rifiuta**. Leggi la condizione e la durata prima di accettare. Per accettare ti serve un po’ di saldo libero, perché è un’operazione e paga la commissione.

## 3. Usare un’applicazione

1. Vai su **App** e aprine una. Puoi anche scriverne il nome nella ricerca di **Home**. Leggere non richiede wallet né token.
2. Quando fai qualcosa che l’applicazione deve salvare (lasciare un messaggio, rispondere a un sondaggio), si apre una finestra. Quella finestra è della rete, non dell’applicazione, e porta il tuo **sigillo**. Ti mostra a quale applicazione va l’operazione, che cosa stai per firmare, con quali dati e quanto consuma. Se c’è un pagamento, compare in evidenza.
3. Scegli il wallet, scrivi la tua password e premi **Firma** (o **Paga e firma**). Se non vuoi, **Non firmare**.
4. In pochi secondi resta annotato e l’applicazione lo mostra.

Ciò che scrivi in un’applicazione è pubblico. E non scrivere mai la tua password né le tue 24 parole dentro un’applicazione: l’unica schermata che le chiede è quella della rete, quella che porta il tuo sigillo.

## 4. Inviare token

1. In **Il tuo wallet**, premi **Invia**.
2. In **A**, incolla l’indirizzo di destinazione (comincia per `w` e ha 65 caratteri).
3. In **Importo**, scrivi quanto. I decimali si scrivono con il punto o con la virgola (1.5 o 1,5). Non mettere il separatore delle migliaia: sia «1.000» sia «1,000» vengono letti come 1. (Questa documentazione scrive «1.000 token» con il punto delle migliaia, com’è consuetudine in italiano; nella casella, scrivi 1000.)
4. Premi **Controlla**. Il sito ti mostra un riepilogo sotto il titolo **Tutto giusto?**
5. Verifica l’indirizzo e l’importo, e premi **Invia ora**.

Gli invii sono definitivi.

Per inviare con una restrizione, spunta **Applica restrizioni** in quello stesso modulo e scegli la condizione (**Non trasferibile** od **Obbligato allo stake**) e i giorni.

### Quanto saldo libero serve

Ogni operazione consuma una commissione, che è fissata dalle impostazioni e ha tre parti: una base fissa, il calcolo che spende e lo spazio che occupa nel registro. Per questo un’operazione grande costa più di una piccola; quelle di questa tabella sono piccole. Ma per poterla firmare devi avere libero il massimo che quell’operazione potrebbe arrivare a consumare, anche se poi consuma molto meno e la differenza ti viene restituita. Con le impostazioni di oggi:

| Per | Devi avere liberi | Quanto consuma di solito |
| --- | --- | --- |
| Inviare token | {{maxfee:transfer}} | nell’ordine di {{fee:1000}} |
| Mettere o recuperare stake, riscuotere il rendimento, accettare una cessione | {{maxfee:stake}} | nell’ordine di {{fee:1000}} |
| Chiedere token | niente | niente: non paga commissione |
| Proporre o votare | {{maxfee:vote}} | un po’ di più |
| Firmare un’operazione di un’applicazione | {{maxfee:app}} | nell’ordine di {{fee:300}} |

Senza quel margine l’operazione non entra. Per questo conviene non lasciare mai il wallet a zero né mettere tutto in stake. Quando invii o metti in stake, il sito tiene già conto di quel margine: non ti lascia superare il tuo saldo meno ciò che bisogna avere libero per quell’operazione, e ciò che non viene consumato resta nel tuo wallet. La finestra di firma di un’applicazione ti mostra quel massimo («mai più di…»); nelle operazioni del sito stesso vedrai solo la commissione approssimativa. Come si calcola è spiegato in [Come funziona](11-como-funciona.md).

## 5. Mettere in stake

Non serve per usare la rete. Serve per sostenere un nodo e per votare; finché il nodo valida, inoltre rende.

1. Vai su **Rete**. Nella scheda **Validatori** c’è un riquadro per ogni nodo.
2. Scegli un nodo. Mettere stake su di esso significa fidarti di chi lo gestisce: se quel nodo bara, ne perdi una parte (in questo momento, il {{param:slashPct}} %). Che cosa guardare nel riquadro: se **valida** (o **gli manca stake**), se compare come **non sta firmando**, e **chi lo sostiene**. La pagina **Note legali** mostra, se l’ha pubblicata, la dichiarazione di chi gestisce il nodo da cui entri.
3. Premi **Metti in stake**, scrivi la quantità (secondo le regole attuali, almeno 1 token) e conferma.

Da quel momento quei token votano, e rendono finché il nodo valida e firma. In **Home**, il riquadro **Il tuo wallet** li riassume in una riga; il dettaglio, nodo per nodo, sta nella pagina dei wallet (pulsante **Vedi tutti i miei wallet**), nella sezione **Dettaglio** del wallet in uso.

**Per recuperare il tuo stake**, sul nodo premi **Ritira** (così si chiama il pulsante). La quantità smette subito di contare. C’è un periodo di attesa, che oggi è di {{param:unstakeDays}} giorni. Se quel periodo è maggiore di zero, una volta trascorso compare come **già disponibile** in **Il tuo stake in attesa di ritiro** e lo ritiri con **Riscuoti il disponibile**; se è zero, torna subito al tuo saldo.

**Per cambiare nodo senza togliere lo stake**, usa **Sposta il mio stake su un altro nodo**.

## 6. Riscuotere il rendimento

Il rendimento si accumula a tuo nome, ma non passa da solo al tuo saldo.

1. In **Home**, nel riquadro **Il tuo wallet**, premi **Vedi tutti i miei wallet** e cerca **Rendimento da riscuotere**.
2. Premi **Riscuoti**. Si firma premendo, senza passaggio intermedio: un’operazione, con la sua commissione, per ogni nodo su cui hai rendimento in sospeso.

Viene riscosso da solo anche ogni volta che aggiungi, recuperi o sposti quello stake. Riscuotere il rendimento è un’operazione e consuma la sua commissione, quindi non conviene farlo per quantità minuscole.

## 7. Votare

Vota solo chi ha stake.

1. Vai su **Rete → Governance**. Se ci sono proposte che aspettano il tuo voto, **Home** te lo segnala con il pulsante **Esamina e vota**.
2. Ogni proposta dice che cosa cambia, chi l’ha presentata, quanto stake c’è a favore e contro, e fino a quando si può votare.
3. Premi **Vota a favore** o **Vota contro**.
4. Nelle proposte di maggiore portata, o se il tuo voto è quello decisivo, il sito ti mostra prima quale percentuale risulterebbe a favore e ti avvisa che il cambiamento verrebbe applicato in quello stesso momento; confermi con **Firma il mio voto**. Nelle altre, il voto si firma premendo.

Il tuo voto è pubblico e resta nel registro. Puoi cambiarlo finché la proposta è aperta. Votare non crea token.

Le richieste di rimuovere un contenuto dalla rete si votano allo stesso modo, in **Rete → Rimozioni**. (In esse, il deposito di chi ha fatto la richiesta viene distribuito tra i primi venti che votano, qualunque sia il loro voto, compreso chi l’ha fatta se ha stake.)

## Se vuoi fare un passo in più

- **Vedere i tuoi wallet, salvare un backup o usare un Ledger:** premi il tuo wallet, in alto, per aprire la pagina **I tuoi wallet**. Lì ci sono **Backup → Esporta un backup cifrato** e **Usa un Ledger**.
- **Pubblicare un’applicazione:** [Guida per sviluppatori](20-desarrolladores.md).
- **Capire che cosa c’è dietro:** [Perché esiste e che cosa difende](10-valores.md) e [Come funziona](11-como-funciona.md).

## Contatti

L’autore è Oriol Egea. Email: `imoriol@duck.com`. Repository: `https://github.com/oegea/webchain`.

**Successiva:** [Perché esiste e che cosa difende](10-valores.md)

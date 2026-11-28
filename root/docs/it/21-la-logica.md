# La logica: il codice eseguito dai validatori

**A chi si rivolge:** a chi sta per scrivere il `logic.js` di un’applicazione.

**Che cosa conviene aver letto prima:** [Il modello](20-desarrolladores.md).

Quasi tutte le regole di questa pagina derivano da un’unica esigenza: **tutti i validatori devono ottenere esattamente lo stesso risultato separatamente**. Per questo la logica gira in un interprete chiuso, senza rete, senza un orologio proprio e senza vera casualità. Il paragrafo «Determinismo» lo descrive in dettaglio.

## Che cos’è un’operazione della tua logica

Ogni `export function` del tuo `logic.js` è un’operazione che si può chiedere dall’esterno per nome.

```js
// logic.js
export function post({ text }) {
  if (typeof text !== 'string' || !text.trim()) fail('Write something.');   // rejected: nothing is saved
  if (text.length > 500) fail('Too long (max 500).');
  const n = (db.get('posts') ?? 0) + 1;
  db.set('posts', n);
  db.set('post:' + String(n).padStart(8, '0'), { text: text.trim(), by: ctx.sender, time: ctx.time });
  return { n };
}
```

(Questo esempio viene dalla guida del sito e viene eseguito nelle prove del progetto.)

Le regole di forma, fissate dal programma:

- Deve essere una **dichiarazione** `export function nombre(...)` all’inizio di una riga, senza rientro.
- Il nome comincia con una lettera **minuscola** e contiene solo lettere, numeri e `_` (fino a 64 caratteri). Un’operazione il cui nome non rispetti questo (o cominci per `_`) non si può chiedere dall’esterno: il nodo rifiuta la richiesta con `bad_tx`.
- Riceve **un unico argomento**: l’oggetto di dati inviato da chi firma. È sempre un oggetto, mai un elenco.
- Ciò che restituisce torna indietro nella ricevuta e resta nel registro. Deve potersi scrivere come JSON e occupare al massimo 16 KB; e dalla versione 5 del protocollo consuma calcolo, un’unità per byte, quindi non ci stanno più byte di quante unità di calcolo restano all’operazione (il limite è, in questo momento, di {{param:gasLimit}}). Restituisci identificatori e cifre, e lascia che sia la pagina a leggere i dati.
- È **sincrona**. Se restituisce una promise, l’operazione fallisce con `async_logic`. Non c’è niente da attendere: tutto ciò che la funzione può consultare è già disponibile.
- Le funzioni senza `export` sono ausiliarie.
- Con una cartella `logic/`, i file vengono uniti uno dopo l’altro in ordine alfabetico e condividono tutto.
- Il codice che sta fuori dalle funzioni viene eseguito per intero a ogni operazione: non tenervi niente che debba durare. Tra un’operazione e la successiva persiste solo l’archivio.

**Avvertenza: un `export` messo male rompe tutta l’applicazione, e pubblicare non avvisa.** L’unico `export` ammesso è `export function nombre(…)` all’inizio di una riga. Con `export const`, `export async function`, `export default` o un `export function` con rientro, **tutte** le operazioni falliscono con `unsupported keyword: export`; con un `import`, con `could not load module`. Con `export { a }` o `export function* a()` l’operazione dà `no_method`. E una riga `export function x` dentro un commento a blocco o dentro un testo viene registrata come un’operazione che non esiste (quando la si chiede fallisce con `'x' is not defined`). Lo zip viene pubblicato senza errori e addebitato. **Prova sempre un’operazione dopo aver pubblicato.**

**Non dichiarare al livello superiore niente che si chiami `ctx`, `db`, `fail`, `pay`, `balanceOf` o `emit`.** A seconda del caso, sostituisce in silenzio ciò che la rete fornisce o rompe tutte le operazioni (`redeclaration of 'ctx'`).

## Ciò che hai a disposizione

Dentro la logica non si importa niente. L’interprete ti dà un oggetto `ctx`, un oggetto `db` e quattro funzioni.

### `ctx`: i dati dell’operazione

| Campo | Che cos’è |
| --- | --- |
| `ctx.sender` | L’indirizzo del wallet che ha firmato. Lo calcola la rete a partire dalla firma: non si può falsificare. |
| `ctx.value` | Il pagamento allegato all’operazione, in unità minime. `0` se non c’è pagamento. |
| `ctx.owner` | L’indirizzo del wallet che ha pubblicato l’applicazione. |
| `ctx.time` | L’ora del blocco, in millisecondi. Uguale su tutti i validatori. |
| `ctx.height` | Il numero del blocco. |
| `ctx.tx` | L’impronta dell’operazione: 64 caratteri, unica. Serve da identificatore se non vuoi tenere un contatore. |
| `ctx.service` | L’identificatore della tua applicazione (comincia per `s`). |
| `ctx.store` | L’identificatore del suo archivio principale (comincia per `d`). |
| `ctx.stores` | Tutti gli archivi in cui la tua applicazione può scrivere. |
| `ctx.proposer` | L’indirizzo del validatore che ha proposto il blocco. |
| `ctx.seed` | Il seme di `Math.random()` per questa operazione. |
| `ctx.protocol` | La versione di protocollo in vigore. |

`ctx` è di sola lettura.

Gli importi sono **sempre in unità minime**: 1 token = 1.000.000 unità. Fa parte del meccanismo.

### `db`: l’archivio

```js
db.get(key)          // il valore salvato, o undefined se non esiste
db.set(key, value)   // salva un valore (qualsiasi cosa si possa scrivere come JSON)
db.del(key)          // cancella la chiave
```

- Una chiave è un testo da 1 a 256 caratteri.
- Un valore occupa al massimo 64 KB, già scritto come JSON (in pratica interviene prima il limite di calcolo).
- **Non c’è modo di elencare le chiavi dalla logica.** Ciò che ti serve scorrere, salvalo con un contatore (`post:00000001`, `post:00000002`…) e tieni il conto in un’altra chiave.
- Tutte e tre ammettono un ultimo argomento facoltativo con l’identificatore di un altro archivio: `db.get(key, store)`. Puoi leggere solo i tuoi archivi e `'root'`; quello di un’altra applicazione dà `foreign_store`.

- `db.set(clave, undefined)` cancella la chiave; `db.set(clave, null)` salva `null`. Se l’argomento dell’archivio arriva come `undefined`, si scrive nell’archivio principale senza errore.

### Come fare il debug

- **Non c’è `console.log`** né alcun output proprio: l’interprete non offre nient’altro che quanto descritto in questa pagina.
- **Un errore che non sia un `fail`** (una variabile che non esiste, un errore di sintassi) rifiuta anch’esso l’operazione, e il suo testo arriva in `receipt.error`. È il primo indizio.
- **Per vedere un valore intermedio**, restituiscilo nel risultato o lascialo in un avviso con `emit('debug', { … })`: entrambi arrivano nella ricevuta **se l’operazione termina bene**. Se fallisce, la ricevuta porta solo l’errore: per estrarre un valore da un’operazione che fallisce, passalo nel fallimento stesso, `fail('debug', { valor })`, e arriva in `receipt.detail` (se è piccolo: dalla versione 5 del protocollo anche l’errore e il suo dettaglio consumano calcolo, e se non ne resta abbastanza l’operazione fallisce con `out_of_gas` e il dettaglio va perso).
- **Per chiamare un’operazione senza pagina**: `webchain call <identificador> <operación> '<datos en JSON>'` stampa il risultato, o solo il codice dell’errore se l’operazione viene rifiutata (non il `detail`, né gli avvisi: quelli si vedono nel Registro o nel percorso `tx/<huella>` dell’API). Bisogna prima pubblicare; non c’è modo di eseguire la logica senza pubblicarla. `webchain call` non può allegare un pagamento: `ctx.value` si prova solo dalla pagina o da uno script.
- **Ogni operazione resta nel Registro** del sito, con la sua ricevuta.

### `fail(mensaje)`

Rifiuta l’operazione. La funzione si ferma, **niente di ciò che aveva scritto viene salvato**, e il testo arriva alla pagina in `receipt.error`.

`fail` è una normale eccezione di JavaScript. Se la racchiudi in un `try { … } catch {}`, l’operazione prosegue e può terminare bene. Lo stesso vale per gli errori `foreign_store` e `bad_key`. Non catturare ciò che non intendi gestire.

```js
if (db.get('by:' + ctx.sender)) fail('esta wallet ya ha firmado el libro');
```

Puoi passare una frase, come sopra, o un codice stabile con dei dati: `fail('too_long', { max: 500 })`. Se il primo argomento è un identificatore in minuscolo (lettere, numeri e `_`), arriva come `receipt.error` e i dati, che devono essere un oggetto, come `receipt.detail`; così la tua pagina può tradurlo. Un messaggio di più di 300 caratteri viene troncato.

### `pay(to, amount)`

Invia token **dal saldo dell’applicazione** a un wallet o a un’altra applicazione. `amount` è in unità e deve essere un intero positivo. Fallisce se l’applicazione non ne ha abbastanza.

`pay` controlla solo la forma della destinazione, non che quell’applicazione esista: un pagamento a un identificatore copiato male va perso. Accetta l’importo come testo (`"5"`). E un’applicazione riceve token solo tramite un pagamento allegato o tramite il `pay` di un’altra applicazione: un invio normale a un’applicazione viene rifiutato con `bad_recipient`.

### `balanceOf(account)`

Il saldo, in unità, di un wallet o di un’applicazione. Senza argomento, quello della tua applicazione.

### `emit(type, data)`

Lascia un avviso pubblico nella ricevuta dell’operazione. Non modifica l’archivio. Serve perché chi consulta il registro veda che cosa è successo. Un’operazione può emettere fino a 64 avvisi di al massimo 1.024 caratteri ciascuno. Superare uno qualsiasi dei due limiti dà lo stesso errore, `too_many_events`. Se `data` contiene un campo `type`, questo sovrascrive il primo argomento. Il tipo `move` è riservato alla rete.

## Archivi dati

Ogni applicazione nasce con un proprio archivio: un elenco di coppie chiave-valore conservato da tutti i nodi. Chiunque può leggerlo; solo la tua logica può scriverci.

**Non è un database con interrogazioni.** Dalla pagina si può chiedere solo una chiave esatta, o tutte le chiavi che cominciano con uno stesso prefisso, in ordine alfabetico. Per questo le domande che la tua pagina avrà bisogno di fare si decidono quando scegli i nomi delle chiavi:

```
count                       un valore singolo
post:00000042               numeri riempiti con zeri, perché l’elenco esca in ordine
comment:00000042:00000003   annidato: i commenti della voce 42 cominciano per "comment:00000042:"
member:w3f9a…               una voce per wallet
vote:7:w3f9a…               «questo wallet l’ha già fatto?» in una sola lettura
```

Due regole pratiche. Poiché l’ordine è alfabetico, riempi i numeri con zeri: altrimenti, «10» viene prima di «9». E se hai bisogno di arrivare allo stesso dato per due strade, salva due chiavi nella stessa operazione.

**Archivi aggiuntivi.** Puoi creare archivi condivisi tra più applicazioni tue (secondo le regole attuali, fino a 8 applicazioni per archivio e 8 archivi per applicazione) con l’operazione `store_create`; dal terminale, `webchain store-create <app> [<app>…]`. Si paga a parte rispetto alla commissione: in questo momento, {{tokens:storeCreate}}. Compaiono in `ctx.stores`.

**Leggere lo stato della rete.** La tua logica può **leggere** (non scrivere) l’archivio della rete stessa, passando `'root'` come archivio. Così un’applicazione può, per esempio, far votare in base allo stake. Il blog delle novità del repository (`examples/blog`) fa così:

```js
const root = (key) => db.get(key, 'root');
const power = (wallet) => root('staked:' + wallet) ?? 0;   // ciò che quel wallet ha in stake
const totalStake = () => root('staked_total') ?? 0;
```

Tieni presente che i nomi di quelle chiavi sono un dettaglio interno delle regole della rete, e regole nuove potrebbero cambiarli.

## Identità e permessi

Un sito tradizionale decide chi può fare che cosa a partire da una sessione. Qui la rete garantisce un unico fatto, in modo assoluto: quale wallet ha firmato. Tutti i permessi derivano dal confrontare quel dato con altri che la tua logica conosce.

- **Di chi è ogni cosa:** salva `ctx.sender` accanto a ogni dato che qualcuno crea.
- **Azioni dell’amministratore:** confronta `ctx.sender` con `ctx.owner`.

  ```js
  if (ctx.sender !== ctx.owner) fail('Only the publisher can open a poll.');
  ```

- **Che ognuno tocchi solo il proprio:** la cosa più robusta è che il wallet faccia parte della chiave. Non c’è niente da verificare: nessuno può costruire la chiave di un altro.

  ```js
  const key = (wallet, id) => 'note:' + wallet + ':' + String(id).padStart(6, '0');
  db.set(key(ctx.sender, id), { text: text.trim(), updated: ctx.time });
  ```

- **Niente di segreto.** L’archivio è pubblico. Non salvare password, chiavi né dati personali. Sui dati personali, vedi [Dati personali](16-datos-personales.md).

La pagina può chiedere al visitatore quale wallet usa (`wc.account()`), ma quello è ciò che la persona dichiara, non qualcosa che abbia dimostrato. Serve a personalizzare la vista, non a proteggere qualcosa. I permessi veri si verificano nella logica.

## Pagamenti

Un’operazione può portare token allegati. L’ordine è questo:

1. Chi firma vede l’importo nella finestra del proprio wallet, in evidenza, prima di firmare.
2. La rete sposta quell’importo sul saldo della tua applicazione **prima** di eseguire la tua logica.
3. La tua logica lo vede in `ctx.value` e decide.
4. Se la tua logica rifiuta l’operazione (o fallisce per qualsiasi motivo), **il pagamento non avviene**. Non esiste «incassato ma non consegnato».
5. Se la accetta, il pagamento resta nel saldo dell’applicazione finché la tua logica non lo invia con `pay`.

Un club con quota d’ingresso (è `examples/club/logic.js`, che viene provato nella rete a più nodi del progetto):

```js
const PRICE = 2_000_000; // 2 token, in unità minime

export function join({ name }) {
  if (db.get('member:' + ctx.sender)) fail('Ya eres socio.');
  if (ctx.value < PRICE) fail('La cuota son 2 tokens.');
  pay(ctx.owner, ctx.value); // la quota va al wallet di chi ha pubblicato l’app
  const n = (db.get('count') ?? 0) + 1;
  db.set('count', n);
  db.set('member:' + ctx.sender, { n, name: String(name ?? '').slice(0, 30) || 'socio', since: ctx.time });
  return { member: n };
}
```

Ciò che non invii con `pay` resta nell’applicazione. Può essere proprio ciò che vuoi: un negozio che trattiene il pagamento finché il venditore non conferma la spedizione, o lo restituisce.

Un pagamento da un’applicazione a un’altra le accredita soltanto del saldo: non esegue niente nell’altra.

## Determinismo: ciò che non si può usare

Tutti i validatori devono ottenere esattamente lo stesso risultato separatamente. Per garantirlo, la tua logica gira in un interprete JavaScript chiuso, identico su tutti i nodi, dal quale è stato tolto tutto ciò che potrebbe dare un risultato diverso su ogni macchina.

- **Non c’è rete.** Non esiste `fetch`. Se ti serve un dato esterno (un prezzo, un risultato), qualcuno deve scriverlo nell’archivio con un’operazione firmata.
- **Non ci sono file, timer né moduli.**

- **Mancano cose che un browser invece ha:** non ci sono `Intl`, `TextEncoder`, `crypto`, `URL` né `atob`. `toLocaleString()` esiste, ma senza dati di lingua: restituisce il numero senza formattazione.
- **Non c’è un orologio proprio.** `Date.now()` e `new Date()` restituiscono l’ora del blocco, la stessa di `ctx.time`. Avanza di blocco in blocco, non in modo continuo. Il fuso orario è sempre UTC.
- **Non c’è vera casualità.** `Math.random()` funziona, ma il suo seme viene dal blocco: tutti i validatori ottengono la stessa sequenza. Peggio: il seme si calcola a partire dal blocco precedente e dall’operazione stessa, quindi **chi invia l’operazione può calcolare il risultato in anticipo** e scegliere quando e come inviarla; chi propone il blocco può inoltre ritardarla. Va bene per un gioco senza niente in palio; non va bene quando qualcuno ha interesse nel risultato.
- **Un’operazione si applica per intero o non si applica.** Se la funzione chiama `fail`, lancia un errore o esaurisce il suo calcolo, nessuna delle sue modifiche viene salvata e nessun pagamento avviene.

## Limiti e costi

Ci sono due tipi di limite. Quelli che sono **impostazioni della rete** compaiono qui con il loro valore di oggi e possono cambiare con una votazione. Gli altri li fissa il programma.

### Il calcolo

Ogni operazione dispone di un massimo di unità di calcolo (in questo momento, {{param:gasLimit}}). Se le esaurisce, fallisce con `out_of_gas`. Come vengono consumate lo fissa il programma:

| Che cosa | Unità |
| --- | --- |
| `db.get`, `balanceOf` | 5 ciascuna |
| `db.del` | 5, più una per ogni carattere della chiave completa (dalla versione 5 del protocollo; prima, 5) |
| `db.set` | 5, più una per ogni carattere della chiave completa (comprende l’identificatore dell’archivio) e del valore scritto come JSON |
| `emit` | 5, più una per ogni carattere dell’avviso |
| `pay` | 200 |
| Il lavoro dell’interprete | 250 per ogni tratto di elaborazione (qualche migliaio di istruzioni) |
| Cercare nei testi (`indexOf`, `includes`, `split`, `replace`, `match`…) | In più, secondo la dimensione del testo e di ciò che si cerca |
| `return …`, `fail(código, detalle)` | Una per ogni byte di ciò che resta nella ricevuta (dalla versione 5 del protocollo; prima, niente). Se non resta calcolo per pagarlo, l’operazione fallisce con `out_of_gas` e il dettaglio va perso |

La conseguenza per la progettazione è chiara: **salva e restituisci poco in ogni operazione**. Un’operazione non può scrivere, in tutto, più caratteri di quante unità ha il limite (in questo momento, {{param:gasLimit}}), meno ciò che spende per il resto. Non accumulare un elenco dentro una sola chiave (ogni volta costerebbe di più riscriverlo) e suddividi ciò che è grande in più operazioni.

### La commissione pagata da chi firma

```
commissione = commissione base + calcolo usato × prezzo del calcolo + dimensione
dimensione  = KB che l’operazione occupa (arrotondando per eccesso) × prezzo per KB
```

Oggi: la base è {{tokens:baseFee}}, ogni unità di calcolo costa {{tokens:gasPrice}} e ogni KB di operazione, {{tokens:storagePerKb}} (dalla versione 5 del protocollo; lo stesso prezzo dello zip). La dimensione è quella dell’intera operazione così come viene firmata: il nome della funzione, i dati che le passi e la firma, in byte. Non dipende da ciò che fa la tua logica né viene tolta dal suo limite di calcolo. Tutto viene addebitato **anche quando la tua logica rifiuta** l’operazione, perché i validatori hanno fatto il lavoro e l’operazione è rimasta nel registro. Per questo conviene verificare nella pagina ciò che è evidente (campi vuoti, testi lunghi) prima di chiedere la firma, e non inviare in ogni operazione più dati di quelli che servono.

Chi firma ha bisogno di saldo per il caso peggiore (la base, l’intero limite di calcolo e la dimensione), anche se del calcolo paga solo ciò che è stato usato.

### Altri limiti fissati dal programma

| Limite | Valore |
| --- | --- |
| Lunghezza di una chiave | 256 caratteri |
| Dimensione di un valore | 64 KB |
| Dimensione del risultato di una funzione | 16 KB (e quanto consente il calcolo: dalla versione 5 del protocollo, un’unità per byte) |
| Avvisi per operazione | 64, da 1.024 caratteri |
| Un’operazione intera, con i suoi dati e la sua firma (senza contare lo zip) | 32 KB (32.768 byte dalla versione 5 del protocollo; prima, caratteri) |
| Livelli di annidamento nei dati in ingresso e nel risultato | 32 |
| Memoria | Una singola allocazione di più di 1 MB fallisce con il testo `out of memory`; se l’interprete cresce oltre 64 MB, l’operazione fallisce con `out_of_memory` (un’operazione così di solito è inoltre troppo lenta: vedi la difesa sul tempo, sotto) |
| Operazioni di uno stesso wallet in attesa di conferma | 16 |
| Operazioni per blocco | 100 |

C’è inoltre una difesa che non è una regola della rete ma di ogni nodo: se un’operazione della tua applicazione impiega troppo tempo reale per essere eseguita, il nodo che propone non la include e mette da parte la tua applicazione per qualche minuto. Quell’operazione non arriva a essere confermata (chi l’ha inviata riceve `pending`), e le successive della tua applicazione ricevono `too_slow` su quel nodo per quel lasso di tempo.

## Logica in più file

```
my-app/
  logic/
    00-helpers.js     ← vengono uniti in ordine alfabetico
    orders.js
    catalogue.js
```

Contano solo i `.js` che stanno direttamente in `logic/`, non nelle sottocartelle. Se c’è anche un `logic.js` nella radice, viene unito a essi.

## Pubblicare una nuova versione della logica

Una nuova versione sostituisce la pagina e la logica e **lascia intatto l’archivio**. Non c’è un passaggio di migrazione: ciò che ha salvato la versione precedente è ancora lì con la forma che aveva, e la nuova logica deve saperla leggere. Lo schema abituale è convertire ogni dato la prima volta che viene toccato. (Questo frammento viene dalla guida del sito; a differenza dei precedenti, non fa parte delle prove automatiche del progetto.)

```js
// A new version keeps the same data. Read old shapes and write the new one as you go.
export function rename({ name }) {
  const me = db.get('member:' + ctx.sender);
  if (!me) fail('You are not a member.');
  const v2 = typeof me === 'number' ? { since: me, name: '' } : me;      // version 1 stored just a date
  db.set('member:' + ctx.sender, { ...v2, name: String(name).slice(0, 40) });
}
```

Un limite noto che riguarda chi usa la tua applicazione: un’operazione non fissa la versione del codice a cui è diretta. Il titolare di un’applicazione può cambiare il codice tra il momento in cui qualcuno prepara un’operazione e quello in cui viene eseguita.

**Successiva:** [Il sito, la firma e l’API](22-la-web-y-la-api.md)

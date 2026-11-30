# Il sito, la firma e l’API

**A chi si rivolge:** a chi sta per scrivere la pagina di un’applicazione, pubblicarla, o parlare con un nodo da un programma.

**Che cosa conviene aver letto prima:** [Il modello](20-desarrolladores.md) e [La logica](21-la-logica.md).

## L’ambiente in cui gira la tua pagina

La pagina si scrive come qualsiasi altra, a mano o con il framework che preferisci, purché il risultato siano file statici. Ciò che cambia è l’ambiente: la rete lo limita di proposito perché un’applicazione non possa danneggiare chi la visita né le altre.

- **Viene servita dentro un percorso** (`nodo/tu-app/`), non nella radice. Collega i tuoi file con percorsi relativi (`./style.css`). Un percorso che comincia per `/` punta al nodo, non alla tua applicazione.
- **Il browser la esegue isolata**, come se venisse da un’origine diversa. Per questo **non ha `localStorage` né cookie**: è ciò che impedisce a un’applicazione di leggere i wallet o i dati di un’altra. Ciò che va ricordato da una visita all’altra va nell’archivio della rete.
- **Può fare richieste solo al nodo che la serve.** Non può caricare script, font né immagini da altri server, né fare richieste verso di essi. Metti nella cartella tutto ciò che usi. Un `fetch` a un tuo file che non esiste non dà un 404: rifiuta con `TypeError`. Ciò che l’isolamento **non** impedisce: collegare o aprire un altro sito, o inviargli un modulo (e passargli dati in questo modo). Non è, quindi, una garanzia che un’applicazione non possa portare dati all’esterno.
- **Non può essere incorporata in un frame** di un’altra pagina.
- Un percorso senza estensione che non esiste come file restituisce `index.html`, quindi le applicazioni a pagina singola con percorsi propri funzionano. Attenzione a Safari: poiché la pagina gira isolata, non lascia cambiare il **percorso** con `history.pushState` o `replaceState` (lancia `SecurityError`); cambiare solo il `#frammento` o i parametri `?…` invece funziona. Usa percorsi con `#`, oppure cattura l’errore e naviga davvero con `location.assign(percorso)`.

## La libreria client

Ogni nodo serve una piccola libreria in `/_/client.js`. Non bisogna includerla nella tua cartella.

```js
import * as wc from '/_/client.js';
```

| Chiamata | Che cosa fa |
| --- | --- |
| `wc.get(key, store?)` | Legge una chiave dell’archivio della tua applicazione. Restituisce il valore, o `null` se non esiste. |
| `wc.list(prefix, store?, limit?)` | Restituisce `[{ key, value }]` con le voci la cui chiave comincia con il prefisso, in ordine alfabetico. Per impostazione predefinita 200; al massimo 1.000. |
| `wc.request(method, args, { value })` | Chiede al wallet di chi visita di firmare un’operazione della tua logica, con un pagamento allegato facoltativo. Restituisce la ricevuta. |
| `wc.requestAll(ops)` | Chiede di firmare più operazioni in una volta: una sola finestra e una sola password, con tutte in vista e ciò che consumano in totale (fino a 512). `ops` è un elenco di `{ method, args, value }`; vengono inviate in quell’ordine. Restituisce `{ from, receipts, error }`: le ricevute di quelle confermate, nella loro posizione, e il motivo se si è fermato prima della fine. |
| `wc.account()` | Chiede alla persona di indicare quale wallet usa. Restituisce `{ address }`. Non firma niente e non costa niente. |
| `wc.tokens(2.5)` | Converte i token in unità minime: `2500000`. |
| `wc.UNIT` | `1000000`: unità per token. |
| `wc.balance(account?)` | Il saldo, in unità, di un wallet o di un’applicazione. Senza argomento, quello della tua applicazione. |
| `wc.info()` | `{ service, store, name }`: l’identificatore della tua applicazione, quello del suo archivio e il nome con cui è stata aperta. |
| `wc.status()` | Lo stato della rete: altezza, token, impostazioni in vigore (`params`), commissione massima di un’operazione di applicazione senza contare la sua dimensione (`maxFee`) e le commissioni massime e il prezzo per KB applicati dal nodo (`fees`). |

Per leggere un altro archivio, passalo come secondo argomento. Quello della rete stessa si chiama `'root'`: `wc.get('params', 'root')`.

### Leggere

```js
import * as wc from '/_/client.js';

const total = await wc.get('total');          // one value (undefined → null if it does not exist)
const posts = await wc.list('post:');         // [{ key, value }, ...] every key starting with "post:", in key order
const some  = await wc.list('post:', undefined, 20);   // at most 20 (default 200, maximum 1000)
```

Leggere non passa dai validatori: la pagina chiede al nodo che la serve e questo risponde con ciò che ha. È immediato, non consuma token e non serve un wallet.

`wc.get` restituisce `null` sia se la chiave non esiste sia se il dato è stato rimosso. Leggere l’archivio di un’applicazione rimossa lancia un errore con `code: 'hidden'`.

**Ciò che leggi l’hanno scritto degli sconosciuti: non metterlo mai in `innerHTML`.** Usa `textContent`.

**La rete non avvisa quando un dato cambia.** Non ci sono connessioni aperte né sottoscrizioni. Il modo semplice per tenere aggiornata la vista è chiedere ogni pochi secondi l’altezza della rete e rileggere solo quando avanza:

```js
let seen = 0;
setInterval(async () => {
  const { height } = await wc.status();
  if (height !== seen) { seen = height; render(); }
}, 4000);
```

## Come un’applicazione chiede di firmare

```js
button.onclick = async () => {                   // must start from a click: it opens a window
  try {
    const receipt = await wc.request('post', { text: field.value });
    if (!receipt.ok) return alert(receipt.error);       // your logic said no: fail('...') text arrives here
    console.log(receipt.result.n, receipt.from);        // what your function returned, and who signed
  } catch (e) {
    if (e.code === 'cancelled') return;                 // the user closed the window
    if (e.code === 'popup_blocked') alert('Allow pop-ups for this site.');
  }
};
```

Che cosa succede dietro le quinte:

1. `wc.request` apre una **finestra del wallet**. Quella finestra è del nodo, non della tua applicazione: la tua pagina non può vedere né toccare ciò che c’è dentro.
2. La finestra mostra **a quale applicazione va** l’operazione (con il suo identificatore, che non si può falsificare; non può sapere quale pagina l’ha aperta), quale operazione è, con quali dati, il pagamento allegato se c’è, e la commissione approssimativa e massima di quell’operazione, dimensione compresa.
3. La persona sceglie con quale wallet firmare e scrive la propria password; in questa finestra viene chiesta sempre (con un wallet Ledger, conferma sul dispositivo). La tua pagina non vede mai la chiave.
4. L’operazione viene inviata. Quando il blocco è definitivo, la finestra si chiude e `wc.request` restituisce la ricevuta.

Quattro cose da tenere presenti:

- **Va chiamata da un clic.** I browser bloccano le finestre che si aprono da sole. Se prima di chiamare `wc.request` aspetti qualcos’altro, può fallire con `popup_blocked`.
- **Un’applicazione può chiedere solo operazioni di applicazioni**, non della rete stessa. Non può chiedere che qualcuno invii token, metta in stake o voti: la finestra lo rifiuta con `root_not_allowed`. Se vuoi farti pagare, chiedi un pagamento allegato alla tua stessa applicazione.
- **Puoi chiedere un’operazione di un’altra applicazione** con `wc.request(method, args, { service: 's…' })`. La finestra mostrerà quell’altra applicazione come destinazione.
- **Il nome della tua applicazione in quella finestra** viene dal tuo `app.json` (o, se non ha un titolo, da un nome che punti a essa), e viene mostrato tra virgolette accanto all’identificatore.

### La ricevuta

`wc.request` restituisce la ricevuta dell’operazione, più `from` (il wallet che ha firmato):

| Campo | Che cos’è |
| --- | --- |
| `ok` | `true` se la logica ha accettato l’operazione |
| `result` | Ciò che ha restituito la tua funzione (solo se `ok`) |
| `events` | Gli avvisi emessi e i movimenti di token (solo se `ok`) |
| `error`, `detail` | Il motivo del rifiuto (solo se non `ok`) |
| `gas`, `fee`, `burned`, `tip` | Il calcolo usato, la commissione addebitata, la parte distrutta e quella andata al proponente |
| `op` | Dalla versione 7 del protocollo: di chi è l'operazione (`from`, `service`, `method`, `nonce` e, se c'era, `value`). È firmato con il blocco e si conserva anche se l'operazione viene cancellata |
| `from` | L’indirizzo che ha firmato |

### Con un pagamento allegato

```js
const receipt = await wc.request('join', { name: field.value }, { value: wc.tokens(2) });
if (!receipt.ok) return alert(receipt.error);           // rejected → nothing was charged
```

«Nothing was charged» si riferisce al pagamento: se la logica rifiuta, il pagamento non avviene. La commissione dell’operazione viene invece addebitata.

`value` deve essere un intero positivo, in unità. Controllalo prima di chiamare: con `NaN` la libreria lo scarta e la richiesta parte **senza pagamento**; con un decimale, la finestra del wallet ignora la richiesta. Usa `wc.tokens(…)`.

### Sapere chi è il visitatore

```js
const { address } = await wc.account();                  // the user picks a wallet; nothing is signed
const member = await wc.get('member:' + address);         // what does your app know about that wallet?
```

Serve a personalizzare la vista. Non dimostra niente: chiunque può dire di essere un altro wallet.

### Più di 1.000 voci

`wc.list` restituisce al massimo 1.000 voci per chiamata e non ha una «pagina successiva». Per scorrerne di più, chiedi dei tratti con prefissi più lunghi: con chiavi come `post:00001234`, il prefisso `post:00001` porta le voci da 1000 a 1999. È un’altra ragione per riempire i numeri con zeri.

## Contenuto rimosso o cancellato

Chi ha stake può votare perché qualcosa smetta di essere servito, e nei casi gravi perché venga cancellato. L’operatore di un nodo può inoltre bloccare contenuti sul proprio nodo. La tua applicazione deve tenerne conto:

- **Una voce rimossa continua a comparire negli elenchi** con la sua chiave, con `hidden: true` e con il valore a `null`. Se il tuo codice dà per scontato che ogni valore esista, fallirà.

  ```js
  const posts = await wc.list('post:');
  list.replaceChildren(...posts.reverse().map(({ key, value, hidden }) => {
    const li = document.createElement('li');
    if (hidden) li.textContent = '(withdrawn by the validators)';
    else li.textContent = value.text;                               // textContent: no HTML is ever executed
    return li;
  }));
  ```

- **La rimozione riguarda ciò che i nodi servono, non ciò che la tua logica vede.** Per la logica il dato continua a esistere: i conteggi e le regole del tipo «hai già votato» si comportano allo stesso modo. La cancellazione invece lo elimina.
- **Se viene rimossa l’intera applicazione**, i nodi smettono di servire la sua pagina e il suo archivio (rispondono con il codice HTTP 451).
- **Un’applicazione cancellata non può essere pubblicata di nuovo**, e le sue operazioni falliscono con `erased`. I token che aveva tornano a chi l’ha pubblicata.

La prevenzione migliore è che chi amministra l’applicazione possa cancellare ciò che non deve esserci, e che ci sia un modo visibile per avvisarlo.

## Pubblicare e aggiornare

**Dal sito.** Con il tuo wallet aperto, in **App**, trascina la cartella (o uno `.zip`). Il browser la impacchetta e, prima di chiederti la firma, mostra quali file contiene, se include una logica e quanto consumerà. Per una nuova versione, rilascia la cartella nella scheda dell’applicazione.

**Dal terminale.**

```sh
# Any machine with Node 22.7 or later
npm install -g github:oegea/webchain

webchain wallet new deploy                 # a wallet just for publishing; prints its address
#   send it a few tokens from your own wallet, then:
webchain deploy ./my-app --from deploy --node https://your-node.example
#   → prints the app id (s1f…). Keep it.
webchain deploy ./my-app --from deploy --node https://your-node.example --update s1f…   # a new version
```

Per automatizzarlo (per esempio, in un sistema di integrazione continua), la chiave può arrivare nella variabile d’ambiente `WEBCHAIN_KEY` invece di stare in un file. Usa per questo un wallet dedicato con poco saldo: un segreto in un servizio esterno è sicuro quanto quel servizio.

Ciò che c’è da sapere:

- **Pubblicare è un’operazione** (`deploy`), firmata dal tuo wallet, che ne resta titolare. Solo lui può pubblicare nuove versioni.
- **Il costo dipende dalla dimensione compressa**: in questo momento, {{tokens:storagePerKb}} per KB, con un massimo di {{param:maxZipKb}} KB. Ogni nuova versione si paga per intero.
- **L’identificatore** dell’applicazione comincia per `s` e deriva dall’operazione che l’ha creata. Il suo archivio principale comincia per `d`.
- Non appena il blocco è definitivo, l’applicazione risponde su `nodo/<identificador>/` su tutti i nodi.
- Una nuova versione sostituisce pagina e logica. **L’archivio, l’identificatore, i nomi e il saldo vengono conservati.**
- Quando si impacchetta una cartella dal terminale vengono omessi i file e le cartelle il cui nome comincia con un punto, e `node_modules`.

## Nomi e domini

**Un nome** è un indirizzo corto: `nodo/mi-app/` invece di `nodo/s1f…/`.

- Secondo le regole attuali, da 3 a 32 caratteri: lettere minuscole, numeri e trattini, cominciando con una lettera. Ci sono nomi riservati (`root`, `www`, `api`, `admin`, `wallet`…).
- Si affitta a giorni (secondo le regole attuali, fino a 365 in una volta), con rinnovo automatico facoltativo. Se il rinnovo è attivato e c’è saldo, si rinnova da solo per lo stesso periodo; se non c’è saldo, il rinnovo viene disattivato e il nome scade.
- Il prezzo al giorno dipende dalla lunghezza. Oggi: {{tokens:nameShort}} quelli di 3 o 4 caratteri, {{tokens:nameMid}} quelli da 5 a 7 e {{tokens:nameLong}} quelli di 8 o più.
- Un nome scaduto resta libero, e un’altra persona può affittarlo e puntarlo a un’altra applicazione. La tua resta accessibile tramite il suo identificatore.

```sh
webchain name rent my-app --days 30 --auto
webchain name point my-app s1f…
```

**Un dominio proprio** (`shop.example.com`) può aprire direttamente la tua applicazione. Sono tre passi:

```sh
# 1. Rent it and point it at your app
webchain domain rent shop.example.com --days 30 --auto --target s1f… --from deploy

# 2. In your DNS provider
_webchain.shop.example.com   TXT     webchain=w3f9a…        (the wallet that rented it)
shop.example.com             CNAME   your-node.example

# 3. Check
webchain domain check shop.example.com
```

- Il record TXT del DNS prova che il dominio è tuo. Quando chiedi la verifica (costa, in questo momento, {{tokens:domainCheckFee}}), due validatori consultano il DNS e annotano nel registro ciò che hanno visto; con due d’accordo, risulta verificato. Secondo le regole attuali ne servono due perché nessuno possa falsificarlo da solo (uno, se la rete ha un solo validatore).
- Il CNAME indirizza i visitatori verso un nodo. **Il dominio dipende dal nodo a cui lo punti**; il percorso nella rete funziona su tutti.
- L’affitto costa, in questo momento, {{tokens:domainDay}} al giorno.
- La tua applicazione non richiede modifiche: la libreria rileva di trovarsi su un dominio proprio e sa dove aprire il wallet.

## L’API HTTP del nodo

Tutto ciò che il sito mostra viene da qui, in JSON e senza autenticazione. La base è `https://<nodo>/_/api/`. Gli importi sono sempre in unità minime. Gli errori sono codici stabili (`{ "error": "codigo", "detail": {…} }`), non frasi.

### Lettura (GET)

| Percorso | Restituisce |
| --- | --- |
| `status` | Lo stato della rete: identificatore (`chain`), token, altezza, validatori, versione di protocollo, quantità esistente, **impostazioni in vigore (`params`)**, commissione massima di un’operazione di applicazione senza contare la sua dimensione (`maxFee`), commissioni (`fees`: `perKb`, quanto paga ogni KB di operazione, 0 prima della versione 5 del protocollo; `app` e `root`, la commissione massima senza dimensione di un’operazione di applicazione e di una della rete; `methods`, quella di ogni operazione della rete che ha un limite proprio), l’ultimo fermo (`halt`; è in corso se `halt.until` è successivo all’ora attuale), software del nodo. |
| `supply` | Quanto esiste, quanto è in stake, quanto è stato creato e quanto è stato distrutto. |
| `account/<dirección>` | `{ address, balance, staked, nonce, next }`. `next` è il numero che deve portare la prossima operazione di quel wallet. Non convalida l’indirizzo: con qualsiasi testo risponde 200 con degli zeri. |
| `stake?address=<dirección>` | Lo stake per nodo, chi lo ha messo e, per quell’indirizzo, il rendimento ancora da riscuotere. |
| `apps` | Le applicazioni pubblicate, con la loro scheda. |
| `resolve/<nombre o identificador>` | `{ service, store }`: a quale applicazione porta un nome. |
| `store/<almacén>?prefix=…&limit=…` | `{ items: [{ key, value }] }`. Limite predefinito 200, massimo 1.000. Se l’applicazione di quell’archivio è stata rimossa, risponde HTTP 451 con l’errore `hidden`. |
| `store/<almacén>/<clave>` | `{ value }`; `{ value: null }` se non esiste; `{ value: null, hidden: true }` se è una voce rimossa. |
| `tx/<huella>` | Un’operazione con la sua ricevuta e i token che ha mosso. |
| `block/<altura>` | Un blocco: chi lo ha proposto, le sue operazioni e i suoi movimenti. |
| `blocks?limit=…&before=…` | Elenco di blocchi, dal più recente al più vecchio. |
| `activity`, `activity?address=…`, `activity?service=…` | Le ultime operazioni: di tutta la rete, di un wallet o di un’applicazione. Al massimo 50, senza paginazione. |
| `ledger?account=…&limit=…&before=…` | Movimenti di token, di tutta la rete o di un account. |
| `domain/<dominio>` | Chi ha affittato un dominio e se è verificato. |
| `nodes` | I nodi che questo conosce. |
| `hidden` | Ciò che è stato rimosso: con una votazione e per decisione di questo nodo. |

```sh
curl https://your-node.example/_/api/status                         # the network right now
curl https://your-node.example/_/api/resolve/my-app                 # name → { service, store }
curl "https://your-node.example/_/api/store/d1f…?prefix=post:&limit=20"
curl https://your-node.example/_/api/store/d1f…/total               # one value
curl https://your-node.example/_/api/account/w3f9a…                 # balance, stake, next nonce
curl https://your-node.example/_/api/tx/9c1e…                       # an operation and its receipt
curl "https://your-node.example/_/api/activity?service=s1f…"        # the latest operations of an app
```

### Scrittura (POST)

C’è un solo percorso di scrittura: `POST /_/api/tx` con il corpo `{ "tx": { … } }`. Risponde quando il blocco è definitivo, con l’operazione e la sua ricevuta. Se passano 20 secondi senza conferma risponde `{ hash, pending: true }`, e puoi consultare in seguito `tx/<huella>`. Reinviare la stessa operazione firmata non la duplica.

Un’operazione ha questa forma:

```json
{
  "service": "s1f…",
  "method": "post",
  "args": { "text": "Hello" },
  "from": "w3f9a…",
  "nonce": 7,
  "sig": "…",
  "value": 2000000
}
```

- `from` è l’indirizzo: una `w` seguita dalla chiave pubblica (ed25519) in esadecimale.
- `nonce` è il valore `next` restituito da `account/<dirección>`. Impedisce che un’operazione possa essere ripetuta.
- `value` è facoltativo: il pagamento allegato, in unità.
- `sig` è la firma ed25519, in esadecimale, del testo canonico di `{ chain, service, method, args, from, nonce, value }`, dove `chain` è l’identificatore della rete restituito da `status`. «Canonico» significa JSON con le chiavi di ogni oggetto in ordine alfabetico e senza spazi.

Non occorre implementarlo a mano. La stessa libreria funziona in Node:

```js
// From Node (a bot, a script, a server): the same library, signing with a key you hold.
import * as wc from 'webchain/src/client.js';

const node = wc.connect('https://your-node.example');
const wallet = await wc.walletFromSecret(process.env.WEBCHAIN_KEY);
const out = await node.call(wallet, 's1f…', 'post', { text: 'Hello from a script' });
console.log(out.receipt.ok, out.receipt.result);
```

(Questo frammento è quello della guida del sito. Non fa parte delle prove automatiche così com’è; la batteria del progetto usa quelle stesse funzioni.)

Da Node, passa sempre l’archivio a `node.get` e `node.list`: senza di esso leggono l’archivio `root`, non quello della tua applicazione.

Dal terminale, `webchain call <identificador> <operación> '<json>'` fa la stessa cosa.

### Errori all’invio

Questi li restituisce il nodo senza che l’operazione arrivi a entrare in un blocco (non viene addebitato niente):

| Codice | Che cosa significa |
| --- | --- |
| `bad_tx` | L’operazione è malformata: per esempio, il nome dell’operazione non comincia con una minuscola. (I campi che non le appartengono vengono scartati.) |
| `bad_json` | Il corpo della richiesta non è JSON valido. |
| `blob_too_big`, `blob_mismatch` | Lo zip supera la dimensione massima, o non coincide con l’impronta e la dimensione firmate. |
| `bad_signature` | La firma non corrisponde. |
| `bad_nonce` | È arrivata fuori ordine. Rileggi `next` e riprova. |
| `cannot_pay_fee` | Non c’è saldo libero per ciò che l’operazione può arrivare a consumare. `detail.need` è tutto ciò che bisogna avere: il caso peggiore della commissione, la dimensione dell’operazione, l’ospitalità dello zip se lo porta, il pagamento allegato e ciò che serve alle tue altre operazioni in attesa su quel nodo. |
| `tx_too_big` | L’operazione, con i suoi dati e la sua firma, supera il massimo: 32.768 byte senza contare lo zip (prima della versione 5 del protocollo, 32.768 caratteri). |
| `too_many_pending` | Quel wallet ha troppe operazioni in attesa (HTTP 429). |
| `too_slow` | Un’operazione precedente di quell’applicazione ha impiegato troppo su questo nodo; le successive aspettano qualche minuto (HTTP 429). (L’operazione lenta non riceve questo errore: resta in `pending`.) |
| `queue_full` | La coda del nodo è piena (HTTP 503). |
| `body_too_big` (HTTP 413), `bad_request`, `not_found` (404) | La richiesta è troppo grande, è costruita male o chiede qualcosa che non esiste. |
| `slow_down` | Troppe richieste di fila dalla tua connessione (HTTP 429). Aspetta qualche secondo. |

E questi arrivano nella ricevuta, con `ok: false` (l’operazione è entrata in un blocco e ha pagato la sua commissione):

| Codice | Che cosa significa |
| --- | --- |
| il testo o il codice del tuo `fail(...)` | La tua logica l’ha rifiutata. |
| `out_of_gas` | Ha esaurito il calcolo: per ciò che ha fatto, per ciò che ha salvato o, dalla versione 5 del protocollo, per ciò che cercava di restituire (anche il risultato, o il dettaglio di un errore, consumano). Suddividi il lavoro in operazioni più piccole e restituisci meno. |
| `out_of_memory`, o il testo `out of memory` | Ha usato troppa memoria (l’interprete è cresciuto oltre 64 MB, o una singola allocazione ha superato 1 MB). |
| `unsupported keyword: export` (o un altro errore di sintassi) | Nella logica c’è un `export` che non è `export function` a inizio riga, o un `import`. Falliscono tutte le operazioni. |
| `no_method` | La tua logica non ha quell’operazione (o non è esportata come `export function`). |
| `no_service`, `no_logic` | L’applicazione non esiste, o non ha una logica. |
| `insufficient_funds` | La tua applicazione ha voluto pagare più di quanto ha (o, raramente, il saldo per il pagamento allegato è stato speso prima nello stesso blocco). |
| `value_too_big`, `bad_key`, `bad_result`, `too_many_events` | Un valore, una chiave, il risultato o gli avvisi escono dai limiti. |
| `foreign_store` | La tua logica ha voluto scrivere in un archivio che non è suo, o leggerne uno che non è suo né `root`. |
| `reserved_event`, `bad_amount`, `bad_recipient` | Un avviso di tipo `move`, o un `pay` con un importo o una destinazione non validi. |
| `async_logic` | La funzione ha restituito una promise. |
| `halted` | La rete è in un fermo di emergenza e per il momento non ammette operazioni. |
| `erased` | L’applicazione è stata cancellata con una votazione. |

**Successiva:** [Un esempio completo, errori frequenti e lista di controllo](23-ejemplo-y-buenas-practicas.md)

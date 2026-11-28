# Un esempio completo, errori frequenti e lista di controllo

**A chi si rivolge:** a chi ha già letto come funziona un’applicazione e vuole vederne una intera, dall’inizio alla fine, prima di scrivere la propria.

**Che cosa conviene aver letto prima:** [Il modello](20-desarrolladores.md), [La logica](21-la-logica.md) e [Il sito, la firma e l’API](22-la-web-y-la-api.md).

## Un libro degli ospiti, intero

È l’applicazione `examples/guestbook` del repository, così com’è. La batteria di prove del progetto la pubblica in una rete reale di quattro nodi, le dà un nome e verifica che tutti i nodi la servano allo stesso modo.

Fa una cosa sola: ogni wallet può lasciare una firma, una sola volta.

### `app.json`

```json
{
  "title": "Libro de visitas",
  "description": "Deja tu firma. Una por wallet, y queda para siempre.",
  "icon": "icon.svg",
  "color": "#4f46e5"
}
```

È la scheda con cui l’applicazione compare nell’elenco e nella finestra di firma. `icon.svg` è un file come gli altri della cartella.

Una nota sulla descrizione: «queda para siempre» («resta per sempre») è ciò che dice questo esempio, ma non è esatto. Chi ha stake può rimuovere o cancellare un dato. Quando scriverai la tua, non promettere permanenza.

### `logic.js`

```js
// Logica del libro degli ospiti. La eseguono tutti i validatori a ogni firma;
// se lancia un errore, non viene scritto niente. ctx.sender è il wallet che firma.
export function sign({ name, msg }) {
  if (typeof msg !== 'string' || !msg.trim()) fail('el mensaje no puede estar vacío');
  if (msg.length > 280) fail('mensaje demasiado largo (máx. 280)');
  if (db.get('by:' + ctx.sender)) fail('esta wallet ya ha firmado el libro');
  const n = (db.get('count') ?? 0) + 1;
  db.set('count', n);
  db.set('entry:' + String(n).padStart(8, '0'), { name: String(name ?? 'anónimo').slice(0, 40), msg: msg.trim(), wallet: ctx.sender, time: ctx.time });
  db.set('by:' + ctx.sender, n);
  return { entry: n };
}
```

Riga per riga:

- **I primi due controlli** validano il tipo e la dimensione di ciò che arriva. I dati vengono dall’esterno e possono essere qualsiasi cosa; anche la pagina limita la lunghezza, ma la pagina può essere modificata da chiunque. La vera barriera è questa.
- **`db.get('by:' + ctx.sender)`** risponde a «questo wallet ha già firmato?» con una sola lettura, perché il wallet fa parte della chiave. Non c’è niente da scorrere.
- **`count`** è il contatore. Poiché la logica non può elencare le chiavi, tiene il conto in una chiave a parte.
- **`'entry:' + String(n).padStart(8, '0')`** riempie il numero con zeri perché l’elenco esca in ordine: `entry:00000001`, `entry:00000002`…
- **`String(name ?? 'anónimo').slice(0, 40)`** accetta che il nome non arrivi e lo tronca.
- **`time: ctx.time`** salva l’ora del blocco. Non c’è altro orologio.
- **`return { entry: n }`** arriva alla pagina in `receipt.result`.

In tutto scrive tre chiavi piccole: molto al di sotto del limite di calcolo.

### `index.html`

```html
<!doctype html>
<html lang="es">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Libro de visitas</title>
<link rel="icon" href="data:,">
<style>
  body { font: 16px/1.5 system-ui, sans-serif; max-width: 560px; margin: 48px auto; padding: 0 16px; color: #16181d; background: #f6f7f9; }
  form { display: flex; gap: 8px; flex-wrap: wrap; }
  input { flex: 1; min-width: 140px; padding: 10px 12px; border: 1px solid #d0d5dd; border-radius: 8px; font: inherit; }
  button { padding: 10px 16px; border: 0; border-radius: 8px; background: #4f46e5; color: #fff; font: inherit; cursor: pointer; }
  ul { list-style: none; padding: 0; }
  li { background: #fff; border: 1px solid #e4e7ec; border-radius: 8px; padding: 10px 12px; margin: 8px 0; }
  small { color: #667085; display: block; }
  #status { color: #667085; min-height: 1.5em; }
</style>
<h1>Libro de visitas</h1>
<p>Esta web se ejecuta en tu navegador, aislada de tu wallet. Cada firma es una escritura validada por la red: una por wallet.</p>
<form id="form">
  <input name="name" placeholder="Tu nombre" maxlength="40">
  <input name="msg" placeholder="Mensaje" maxlength="280" required>
  <button>Firmar</button>
</form>
<p id="status"></p>
<ul id="list"></ul>
<script type="module">
  import * as wc from '/_/client.js';

  const $ = (id) => document.getElementById(id);

  async function load() {
    const items = await wc.list('entry:');
    $('list').replaceChildren(...items.reverse().map(({ value }) => {
      const li = document.createElement('li');
      const who = document.createElement('small');
      li.textContent = value.msg;
      who.textContent = `${value.name} · ${new Date(value.time).toLocaleString('es-ES')} · ${value.wallet.slice(0, 10)}…`;
      li.append(who);
      return li;
    }));
    if (!items.length) $('list').innerHTML = '<li>Aún no hay firmas.</li>';
  }

  $('form').onsubmit = async (ev) => {
    ev.preventDefault();
    const data = Object.fromEntries(new FormData(ev.target));
    $('status').textContent = 'Confirma la firma en la ventana de tu wallet…';
    try {
      const receipt = await wc.request('sign', data); // la logica (logic.js) decide se viene accettata
      if (!receipt.ok) throw new Error(receipt.error);
      ev.target.reset();
      $('status').textContent = 'Firmado.';
      load();
    } catch (e) {
      $('status').textContent = 'No se pudo firmar: ' + e.message;
    }
  };

  load();
</script>
</html>
```

Che cosa guardare:

- **Tutto sta in un file**: stili e script sono dentro. Potrebbero stare in file separati della stessa cartella; ciò che la pagina non può fare è caricare qualcosa da fuori della rete.
- **`import * as wc from '/_/client.js'`** è l’unico percorso che comincia per `/`: è la libreria servita dal nodo.
- **`load()`** legge con `wc.list('entry:')`. È gratuito e funziona senza wallet.
- **I dati vengono inseriti con `textContent`**, mai come HTML. L’unico `innerHTML` è un testo fisso scritto dall’autore.
- **`wc.request('sign', data)`** viene chiamata direttamente dall’invio del modulo, che è un’azione dell’utente: così il browser lascia aprire la finestra.
- **`if (!receipt.ok) throw new Error(receipt.error)`**: il testo che la logica ha passato a `fail` arriva in `receipt.error`.
- **Il `catch`** coglie anche il caso in cui la persona chiude la finestra o il browser la blocca.

**L’esempio del repository non rispetta un punto della lista di controllo finale: non gestisce le voci rimosse.** Se copi l’esempio, sostituisci `load()` con questa versione, che invece lo fa. È una correzione scritta per questa guida: non si trova nel repository né nelle sue prove.

```js
  async function load() {
    const items = await wc.list('entry:');
    $('list').replaceChildren(...items.reverse().map(({ value, hidden }) => {
      const li = document.createElement('li');
      if (hidden || !value) { li.textContent = '(retirado)'; return li; }
      const who = document.createElement('small');
      li.textContent = value.msg;
      who.textContent = `${value.name} · ${new Date(value.time).toLocaleString('es-ES')} · ${value.wallet.slice(0, 10)}…`;
      li.append(who);
      return li;
    }));
    if (!items.length) $('list').innerHTML = '<li>Aún no hay firmas.</li>';
  }
```

**Altre due cose che l’esempio originale non fa:**

- **Non gestisce le voci rimosse.** Se chi ha stake rimuove una firma, arriverà con `value: null` e `value.msg` darà un errore. La cosa corretta è controllare prima `hidden`, come spiegato in [Il sito, la firma e l’API](22-la-web-y-la-api.md).
- **Legge solo le prime 200 voci** (il limite predefinito di `wc.list`). Con più firme bisognerebbe chiederne di più o paginare con i prefissi.

### Pubblicarla

```sh
webchain deploy examples/guestbook
webchain name rent guestbook --days 30 --auto
webchain name point guestbook s1f…        # l’identificatore stampato da deploy
```

E si apre su `nodo/guestbook/`.

## Errori frequenti

Gli errori di invio (`bad_tx`, `cannot_pay_fee`, `bad_nonce`…) li vede la persona nella finestra del wallet se usi `wc.request`; la tua pagina riceve soltanto la ricevuta, `cancelled`, `not_signed`, `popup_blocked` o `root_not_allowed`. Ti arrivano come eccezione se usi l’API, `node.call` o il terminale.

**La finestra del wallet non si apre (`popup_blocked`).** `wc.request` non è stata chiamata direttamente da un clic. Succede di solito quando prima si aspetta un’altra operazione (`await` di qualcos’altro). Chiama prima `wc.request` e fai il resto dopo.

**Tutte le operazioni falliscono con `unsupported keyword: export`** (o un altro errore di sintassi). Nella logica c’è un `export` che non è `export function nombre(…)` all’inizio di una riga e senza rientro (`export const`, `export async function`, `export default`), o un `import`. Pubblicare non lo rileva: lo zip viene pubblicato e addebitato, e dopo fallisce tutto. Prova sempre un’operazione dopo aver pubblicato.

**`no_method`.** La logica non ha una `export function` con quel nome.

**`bad_tx` quando si chiede un’operazione.** Il nome dell’operazione non comincia con una minuscola, o comincia per `_`: il nodo la rifiuta prima di eseguirla.

**`async_logic`.** La funzione ha restituito una promise. La logica è sincrona.

**`out_of_gas`.** L’operazione salva troppo in una volta, o scorre o riscrive un elenco lungo. Il caso più comune è un elenco che cresce dentro una sola chiave: ogni operazione lo riscrive per intero e ogni volta costa di più. Usa una chiave per elemento. Succede anche se l’operazione restituisce molto: dalla versione 5 del protocollo, il risultato consuma un’unità di calcolo per byte.

**L’elenco esce in disordine.** I numeri delle chiavi non sono riempiti con zeri.

**Un percorso non si carica.** Comincia per `/` e punta al nodo invece che alla tua applicazione. Usa percorsi relativi.

**Un’immagine, un font o uno script esterno non si carica.** La pagina può parlare solo con il nodo. Mettilo nella cartella.

**`localStorage` fallisce.** Non è disponibile: la pagina gira isolata. Salva nell’archivio della rete ciò che deve durare, e in memoria il resto.

**«Ho incassato e non ho consegnato».** Non può succedere all’interno di un’operazione: incasso e consegna sono la stessa operazione, e se la logica rifiuta, il pagamento non avviene. Ciò che invece può succedere è che la tua logica accetti il pagamento e **si dimentichi di inviarlo** con `pay`: allora resta nel saldo dell’applicazione. Scrivi un’operazione perché il titolare possa prelevarlo.

**La persona preme «Non firmare» o chiude la finestra.** `wc.request` rifiuta con `not_signed` o con `cancelled`. Quasi sempre significa che nella rete non è successo niente, e di norma non si mostra alcun errore. C’è un’eccezione: se la persona ha firmato e il nodo non ha confermato entro 20 secondi, la finestra mostra l’errore e resta aperta; quando viene chiusa la tua pagina riceve `cancelled`, ma l’operazione è già stata inviata e può essere confermata in seguito. Dopo un `cancelled`, rileggi i dati prima di dare qualcosa per non fatto.

**`cannot_pay_fee` con saldo «sufficiente».** Serve saldo per il caso peggiore della commissione (con la dimensione dell’operazione), più il pagamento allegato, anche se poi viene addebitato meno. `detail.need` dice quanto.

**`bad_nonce`.** Due operazioni dello stesso wallet si sono incrociate. Riprova.

**Il dato che ho scritto non compare.** Guarda `receipt.ok`. Anche un’operazione fallita restituisce una ricevuta.

**La mia nuova logica non capisce i dati vecchi.** Pubblicare una versione non migra niente. Leggi le forme vecchie e convertile quando le tocchi.

## Buone pratiche di sicurezza

**Nella logica:**

- **Valida tutto ciò che entra**: tipo, dimensione e intervallo, in ogni funzione. È l’unica barriera che nessuno può scavalcare.
- **I permessi, con `ctx.sender`.** Mai con un dato inviato dalla pagina.
- **Metti il wallet nella chiave** quando un dato appartiene a una persona. È più difficile sbagliare che controllando dopo.
- **Niente di segreto nell’archivio.** È pubblico, e lo sono anche i dati di ogni operazione.
- **Limita tutto ciò che cresce.** Un massimo di elementi per wallet, una dimensione massima per testo. Ciò che una persona può far crescere senza limite, qualcuno lo userà perché le operazioni degli altri restino senza calcolo. Non fare mai un ciclo su una raccolta la cui dimensione è decisa da un altro.
- **Se ti fai pagare, controlla `ctx.value`** rispetto al prezzo dentro la logica, e decidi che cosa succede se arriva di più.
- **Non usare `Math.random()` dove c’è qualcosa in palio.** Chi firma l’operazione può calcolare il risultato prima di inviarla.
- **Metti un freno a ciò che si può ripetere.** La commissione frena già, ma oggi è piccola. Un pagamento allegato minimo o un tempo di attesa per wallet aiutano.
- **Dai al titolare un modo per togliere contenuti dalla sua applicazione.** È il modo migliore per non dipendere da una votazione della rete.

**Nella pagina:**

- **Inserisci sempre come testo** (`textContent`), mai come HTML. Ciò che leggi l’hanno scritto degli sconosciuti.
- **Tollera le voci con `hidden: true` e `value: null`.**
- **Non chiedere le 24 parole né la password.** Alla tua pagina non servono a niente: la firma avviene nella finestra del wallet. Un’applicazione che le chiede sta cercando di rubarle.
- **Controlla ciò che è evidente prima di chiedere la firma**, per non far pagare una commissione per un’operazione che fallirà.

**Quando pubblichi:**

- **Usa un wallet dedicato** per pubblicare, con poco saldo, diverso da quello che custodisce i tuoi token.
- **Custodisci bene la sua chiave.** Chi ce l’ha può pubblicare una nuova versione della tua applicazione, con un’altra logica, e muovere il saldo che l’applicazione possiede.
- **Ricorda che i tuoi utenti si fidano di te.** Il codice è pubblico e chiunque può leggerlo, ma puoi cambiarlo quando vuoi. Dillo se la tua applicazione gestisce pagamenti.

## Lista di controllo prima di pubblicare

- Ogni funzione controlla il tipo e la dimensione di tutti i dati che riceve.
- Ogni permesso viene verificato nella logica con `ctx.sender`.
- Non viene salvato niente di segreto né di personale.
- La pagina inserisce i dati come testo e tollera le voci rimosse.
- Nessuna operazione salva molto, e nessun elenco cresce dentro una sola chiave.
- Se l’applicazione si fa pagare, hai provato il caso in cui la logica rifiuta e hai visto che il pagamento non avviene.
- Non ci sono cifre di impostazioni della rete scritte a mano: vengono lette da `wc.status()`.
- Contiene un `app.json` con titolo, descrizione e icona.
- L’hai provata in una rete locale prima di pubblicarla nella rete in funzione.

**Successiva:** [Installare e mantenere un nodo](24-operar-un-nodo.md)

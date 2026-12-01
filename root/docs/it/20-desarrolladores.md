# Guida per sviluppatori: il modello

**A chi si rivolge:** a chi sa fare una pagina web con HTML e JavaScript e vuole pubblicare un’applicazione nella rete.

**Che cosa conviene aver letto prima:** [Che cos’è webchain](01-que-es.md). Se ti interessa il perché dei costi, [Come funziona la rete](11-como-funciona.md).

La guida ha quattro pagine:

1. **Il modello** (questa): che cos’è qui un’applicazione, che cosa contiene e come provarla.
2. [La logica](21-la-logica.md): il codice eseguito dai validatori.
3. [Il sito, la firma e l’API](22-la-web-y-la-api.md): la pagina, come chiede di firmare, l’API HTTP, nomi, domini e pubblicare.
4. [Un esempio completo, errori frequenti e lista di controllo](23-ejemplo-y-buenas-practicas.md).

C’è inoltre un riassunto compatto in inglese, pensato per agenti di IA: [`llms.txt`](../llms.txt).

Gli esempi presi dalla guida del sito sono in inglese; quelli della cartella `examples/` del repository (il club, il libro degli ospiti), in spagnolo, così come si trovano lì. In queste pagine «applicazione» e «servizio» sono la stessa cosa, così come «operazione» e «metodo».

## Cinque parole prima di cominciare

| Parola | Che cos’è |
| --- | --- |
| **Archivio** | L’elenco di coppie chiave-valore in cui un’applicazione salva i suoi dati. È pubblico. |
| **Identificatore** | Quello di un’applicazione comincia per `s`; quello del suo archivio, per `d`. |
| **Titolare** | Il wallet che ha pubblicato l’applicazione. |
| **Ricevuta** | Ciò che la rete restituisce dopo aver eseguito un’operazione: se è andata bene, il risultato, e quanto è costata. |
| **Unità minime** | Gli importi sono sempre numeri interi: 1 token = 1.000.000 unità. |

## Il modello mentale

Se vieni dal fare siti con un server dietro, ci sono tre idee da cambiare.

**Non c’è un tuo server.** Un’applicazione è un file zip che viene salvato nel registro della rete. Dentro contiene due cose:

- **Pagine**: HTML, CSS, JavaScript, immagini. I nodi le consegnano così come sono al browser di chi visita. Non eseguono niente della tua pagina.
- **Logica** (facoltativa): un file JavaScript con le regole della tua applicazione. Questo sì, i nodi lo eseguono, ma dentro una scatola chiusa: senza rete, senza file, senza un orologio proprio. L’unica cosa che può fare è leggere e scrivere nell’archivio dati della tua applicazione e muovere i token che l’applicazione possiede.

**Non ci sono sessioni né account utente.** Chi usa la tua applicazione si identifica con il proprio wallet, che è lo stesso in tutte le applicazioni. Non conservi password né email. L’unica cosa che la rete ti garantisce è **quale wallet ha firmato ciascuna operazione**, e su questo si costruisce tutto il resto.

**Leggere e scrivere sono cose molto diverse.**

| | Leggere | Scrivere |
| --- | --- | --- |
| Chi lo fa | La tua pagina, chiedendo al nodo | La tua logica, eseguita da tutti i validatori |
| Costa | Niente | Una commissione, pagata da chi firma |
| Richiede | Il tempo di una richiesta web | Finché il blocco non è definitivo |
| Serve un wallet | No | Sì |

La tua pagina non può scrivere nell’archivio. Può soltanto chiedere, a nome di chi firma, che venga eseguita una funzione della tua logica. Quella funzione decide.

È questo che rende affidabili i dati: chiunque può modificare la tua pagina nel proprio browser, ma nessuno può modificare la logica eseguita dai validatori, tranne il suo titolare, e solo pubblicando una nuova versione, che resta visibile a tutti.

**Tutto è pubblico.** L’archivio può essere letto da chiunque. Non salvare niente di segreto né di personale.

## Che cosa contiene lo zip

```
my-app/
  index.html      ← la pagina
  logic.js        ← le regole (facoltativo)
  app.json        ← titolo, descrizione, icona e colore (facoltativo)
  app.js, style.css, logo.svg ...
```

- **`index.html`** è ciò che viene consegnato a chi apre l’applicazione. Può essere accompagnato da tutti i file di cui ha bisogno.
- **`logic.js`** contiene le funzioni che si possono chiedere dall’esterno. Invece di un solo file puoi usare una cartella `logic/` con più `.js`: vengono uniti in ordine alfabetico di nome.
- **`app.json`** serve soltanto a presentarla. Ammette `title` (fino a 40 caratteri), `description` (fino a 160), `icon` (un file immagine dello zip stesso) e `color` (`#rrggbb`). Tutto è facoltativo.

Lo zip deve contenere `index.html`, la logica, o entrambe le cose. Un’applicazione può essere solo pagina (un sito statico) o solo logica (un servizio usato da altri siti o programmi).

Limiti dello zip: al massimo 500 file; la dimensione compressa massima è un’impostazione della rete (in questo momento, {{param:maxZipKb}} KB); e non può espandersi a più di venti volte la sua dimensione compressa (più 1 MB), né a più di 64 MB in totale.

## L’applicazione più piccola

Un contatore che chiunque può far salire. Sono due file. Questo esempio è quello della guida inclusa nel sito stesso, e la sua logica viene eseguita nella batteria di prove del progetto.

`my-app/index.html`:

```html
<!doctype html>
<meta charset="utf-8">
<title>Counter</title>
<h1 id="total">…</h1>
<button id="plus">+1</button>
<p id="msg"></p>

<script type="module">
  import * as wc from '/_/client.js';                     // every node serves this library

  const show = async () => { total.textContent = (await wc.get('total')) ?? 0; };   // reading is free
  show();

  plus.onclick = async () => {
    try {
      const receipt = await wc.request('add', { by: 1 }); // opens the user's wallet to sign
      msg.textContent = receipt.ok ? 'Saved by ' + receipt.from.slice(0, 8) : receipt.error;
      show();
    } catch (e) {
      msg.textContent = e.code === 'cancelled' ? 'Cancelled.' : 'Could not open the wallet.';
    }
  };
</script>
```

`my-app/logic.js`:

```js
// logic.js — runs on every validator. Same input, same result, everywhere.
export function add({ by }) {
  if (!Number.isInteger(by) || by < 1 || by > 10) fail('Pick a number from 1 to 10.');
  const total = (db.get('total') ?? 0) + by;
  db.set('total', total);
  db.set('last', { wallet: ctx.sender, by, time: ctx.time });
  return { total };                       // comes back to your page in the receipt
}
```

Che cosa succede quando qualcuno preme il pulsante:

1. La pagina chiama `wc.request('add', { by: 1 })`.
2. Si apre una finestra del wallet, che è del nodo e non della tua applicazione. La persona vede che cosa le viene chiesto e firma.
3. L’operazione viaggia verso la rete. Un validatore la inserisce in un blocco; tutti eseguono `add({ by: 1 })` e verificano di ottenere lo stesso risultato.
4. Quando il blocco è definitivo, `wc.request` restituisce la **ricevuta**: se è andata bene, ciò che ha restituito la tua funzione e chi ha firmato.
5. La pagina legge di nuovo il totale.

## Provarla sulla tua macchina

Non serve spendere token della rete reale per sviluppare. Puoi avviare sul tuo computer una rete completa di un solo nodo, i cui token sono tutti tuoi.

Requisito: Node.js 22.7 o successivo.

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain init            # una nuova rete sulla tua macchina; ti chiede di scegliere una password
webchain start           # apre http://localhost:8080
```

Poi, in quest’ordine:

**1. Pubblica la tua cartella.** Apri un altro terminale, entra nella cartella `webchain` e ripeti la riga dell’`alias` (vale solo nel terminale in cui è stata scritta). I comandi che firmano ti chiedono la password che hai scelto in `init`. L’applicazione risponde già su `http://localhost:8080/<identificador>/`; darle un nome è facoltativo. Puoi anche pubblicare senza terminale: su `http://localhost:8080`, in **App**, trascina la cartella.

```sh
webchain deploy ../my-app                # stampa l’identificatore dell’applicazione (comincia per s)
webchain name rent my-app --days 30
webchain name point my-app s1f…          # l’identificatore stampato da deploy
```

I comandi firmano con il wallet fondatore di quella rete locale se non ne indichi un altro con `--from`.

**2. Tieni nel browser un wallet con saldo.** Senza questo, premendo il pulsante della tua applicazione si apre la finestra di firma e non c’è niente con cui firmare. Nel terminale, `webchain wallet export founder` mostra la chiave privata del wallet fondatore. Su `http://localhost:8080`, premi **Ne ho già uno → Una chiave privata** e incollala. (Se quel browser ha già dei wallet: premi il tuo wallet, in alto, per aprire **I tuoi wallet**, e usa **Aggiungi con chiave privata**.)

**3. Apri l’applicazione**: `http://localhost:8080/my-app/`, e premi il pulsante.

**4. Modifica e pubblica di nuovo.** Ogni modifica, anche della pagina o degli stili, è una nuova pubblicazione:

```sh
webchain deploy ../my-app --update s1f…
```

E ricarichi. I dati che l’applicazione aveva già salvato vengono conservati tra una versione e l’altra.

Non puoi aprire `index.html` direttamente dal disco per provare: la pagina importa `/_/client.js`, che esiste solo se servito da un nodo. Per impaginare senza pubblicare ogni volta, lavora con dati di prova e lascia l’importazione per ultima.

## I tuoi utenti hanno bisogno di token

È la prima domanda di chi viene dal fare siti comuni, e la risposta condiziona la progettazione:

- **Leggere è libero.** Chi visita la tua applicazione la vede per intero senza wallet e senza token.
- **Scrivere lo paga chi firma.** La commissione esce sempre dal wallet che firma l’operazione. La tua applicazione non può pagarla per i suoi utenti.
- **Chi non ha un wallet** e preme un pulsante che chiede una firma vede la finestra della rete che gli dice che non ha ancora un wallet, con un link per crearlo.
- **Da dove prendono i token:** da qualcuno che glieli invii. Puoi inviarglieli tu stesso, e la tua logica può pagare un wallet con `pay` dal saldo dell’applicazione. Il token non si vende: viene dato gratis a chi lo chiede per provare la rete ([Primi passi](05-primeros-pasos.md)).

Progetta pensando che la maggior parte dei tuoi visitatori leggerà soltanto.

**Quanto consuma nella rete in funzione, con le impostazioni di oggi:** pubblicare costa {{tokens:storagePerKb}} per ogni KB dello zip (il contatore qui sopra occupa meno di 1 KB); un nome da 5 a 7 caratteri, {{tokens:nameMid}} al giorno; e ogni pressione del pulsante, nell’ordine di {{fee:300}}, avendo liberi {{maxfee:app}}. Per pubblicare bisogna inoltre avere liberi {{maxfee:transfer}}. Quelle cifre sono quelle di un’operazione di meno di 1 KB; dalla versione 5 del protocollo, se la tua applicazione invia molti dati in un’operazione, ogni KB aggiuntivo consuma {{tokens:storagePerKb}} in più.

**Se usi un bundler** (Vite e simili), segna `/_/client.js` come esterno: lo serve il nodo e non deve entrare nel tuo pacchetto.

## Ciò che conviene sapere prima di proseguire

- **Il codice di un’applicazione pubblicata è pubblico** e resta nel registro con la sua impronta. Chiunque può verificare quale codice esatto esegue la rete.
- **Solo il wallet che ha pubblicato un’applicazione può pubblicarne una nuova versione.**
- **Non esiste un’operazione per ritirare una pubblicazione.** Puoi pubblicare una nuova versione vuota di contenuto e smettere di puntarvi il suo nome, ma le versioni precedenti restano nel registro. I nodi conservano lo zip della versione in vigore e quello della precedente; delle più vecchie tengono solo l’impronta. Non prenderlo per una cancellazione: chi ha copiato il registro prima può averle ancora.
- **La rete può rimuovere o cancellare contenuti.** Chi ha stake può votare perché un’applicazione o un suo dato smetta di essere servito, e nei casi gravi perché venga cancellato. La tua applicazione deve tollerarlo; è spiegato in [Il sito, la firma e l’API](22-la-web-y-la-api.md). Il perché si trova in [Perché esiste e che cosa difende](10-valores.md).
- **Le impostazioni della rete cambiano.** Le commissioni, i prezzi e vari limiti possono essere cambiati da una votazione. Non scriverli a mano nel tuo codice: leggili dal nodo (`wc.status()` restituisce quelli in vigore in `params`).
- **È software sperimentale.** Non costruirci sopra niente che tu non possa permetterti di perdere.

**Successiva:** [La logica](21-la-logica.md)

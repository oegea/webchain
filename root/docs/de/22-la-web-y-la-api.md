# Die Website, die Unterschrift und die API

**Für wen das ist:** für alle, die die Seite einer Anwendung schreiben, sie veröffentlichen oder von einem Programm aus mit einem Knoten sprechen werden.

**Was du vorher gelesen haben solltest:** [Das Modell](20-desarrolladores.md) und [Die Logik](21-la-logica.md).

## Die Umgebung, in der deine Seite läuft

Die Seite schreibt man wie jede andere, von Hand oder mit dem Framework deiner Wahl, solange das Ergebnis statische Dateien sind. Was sich ändert, ist die Umgebung: Das Netz schränkt sie absichtlich ein, damit eine Anwendung weder ihren Besuchern noch den anderen Anwendungen schaden kann.

- **Sie wird innerhalb eines Pfads ausgeliefert** (`nodo/tu-app/`), nicht im Wurzelverzeichnis. Verlinke deine Dateien mit relativen Pfaden (`./style.css`). Ein Pfad, der mit `/` beginnt, zeigt auf den Knoten, nicht auf deine Anwendung.
- **Der Browser führt sie isoliert aus**, als käme sie von einem anderen Origin. Deshalb **hat sie weder `localStorage` noch Cookies**: Das verhindert, dass eine Anwendung die Wallets oder die Daten einer anderen liest. Was zwischen Besuchen erhalten bleiben soll, gehört in den Datenspeicher des Netzes.
- **Sie kann nur Anfragen an den Knoten stellen, der sie ausliefert.** Sie kann weder Skripte noch Schriften noch Bilder von anderen Servern laden und keine Anfragen an sie stellen. Leg alles, was du verwendest, in den Ordner. Ein `fetch` auf eine eigene Datei, die es nicht gibt, ergibt kein 404: Es lehnt mit `TypeError` ab. Was die Isolierung **nicht** verhindert: eine andere Website zu verlinken oder zu öffnen oder ihr ein Formular zu schicken (und ihr damit Daten zu übergeben). Sie ist also keine Garantie dafür, dass eine Anwendung keine Daten nach außen tragen kann.
- **Sie lässt sich nicht in einen Frame** einer anderen Seite **einbetten**.
- Ein Pfad ohne Dateiendung, den es nicht als Datei gibt, liefert `index.html`, sodass Single-Page-Anwendungen mit eigenen Routen funktionieren. Achtung bei Safari: Weil die Seite isoliert läuft, lässt er den **Pfad** nicht mit `history.pushState` oder `replaceState` ändern (er wirft `SecurityError`); nur das `#Fragment` oder die `?…`-Parameter zu ändern funktioniert. Nimm Routen mit `#`, oder fang den Fehler ab und navigiere wirklich mit `location.assign(pfad)`.

## Die Client-Bibliothek

Jeder Knoten liefert unter `/_/client.js` eine kleine Bibliothek aus. Du musst sie nicht in deinen Ordner legen.

```js
import * as wc from '/_/client.js';
```

| Aufruf | Was er tut |
| --- | --- |
| `wc.get(key, store?)` | Liest einen Schlüssel aus dem Datenspeicher deiner Anwendung. Gibt den Wert zurück, oder `null`, wenn es ihn nicht gibt. |
| `wc.list(prefix, store?, limit?)` | Gibt `[{ key, value }]` mit den Einträgen zurück, deren Schlüssel mit dem Präfix beginnt, in alphabetischer Reihenfolge. Standardmäßig 200; höchstens 1.000. |
| `wc.request(method, args, { value })` | Bittet die Wallet des Besuchers, einen Vorgang deiner Logik zu unterschreiben, optional mit beigefügter Zahlung. Gibt den Beleg zurück. |
| `wc.requestAll(ops)` | Bittet darum, mehrere Vorgänge auf einmal zu signieren: ein einziges Fenster und ein einziges Passwort, alle sichtbar, mit dem, was sie insgesamt verbrauchen (bis zu 512). `ops` ist eine Liste von `{ method, args, value }`; sie werden in dieser Reihenfolge gesendet. Gibt `{ from, receipts, error }` zurück: die Belege der bestätigten, an ihrer Position, und den Grund, falls vorzeitig abgebrochen wurde. |
| `wc.account()` | Bittet die Person anzugeben, welche Wallet sie benutzt. Gibt `{ address }` zurück. Unterschreibt nichts und kostet nichts. |
| `wc.tokens(2.5)` | Rechnet Token in kleinste Einheiten um: `2500000`. |
| `wc.UNIT` | `1000000`: Einheiten pro Token. |
| `wc.balance(account?)` | Das Guthaben, in Einheiten, einer Wallet oder einer Anwendung. Ohne Argument das deiner Anwendung. |
| `wc.info()` | `{ service, store, name }`: die Kennung deiner Anwendung, die ihres Datenspeichers und der Name, unter dem sie geöffnet wurde. |
| `wc.status()` | Der Zustand des Netzes: Höhe, Token, geltende Einstellungen (`params`), maximale Gebühr eines Vorgangs einer Anwendung ohne seine Größe (`maxFee`) sowie die maximalen Gebühren und der Preis pro KB, die der Knoten anwendet (`fees`). |

Um einen anderen Datenspeicher zu lesen, übergib ihn als zweites Argument. Der des Netzes selbst heißt `'root'`: `wc.get('params', 'root')`.

### Lesen

```js
import * as wc from '/_/client.js';

const total = await wc.get('total');          // one value (undefined → null if it does not exist)
const posts = await wc.list('post:');         // [{ key, value }, ...] every key starting with "post:", in key order
const some  = await wc.list('post:', undefined, 20);   // at most 20 (default 200, maximum 1000)
```

Lesen läuft nicht über die Validatoren: Die Seite fragt den Knoten, der sie ausliefert, und dieser antwortet mit dem, was er hat. Es geht sofort, verbraucht keine Token und braucht keine Wallet.

`wc.get` gibt `null` zurück, sowohl wenn es den Schlüssel nicht gibt als auch wenn der Eintrag gesperrt ist. Den Datenspeicher einer gesperrten Anwendung zu lesen wirft einen Fehler mit `code: 'hidden'`.

**Was du liest, haben Unbekannte geschrieben: Setz es niemals in `innerHTML` ein.** Verwende `textContent`.

**Das Netz meldet nicht, wenn sich ein Wert ändert.** Es gibt keine offenen Verbindungen und keine Abonnements. Der einfache Weg, die Ansicht aktuell zu halten, ist, alle paar Sekunden die Höhe des Netzes abzufragen und nur dann neu zu lesen, wenn sie steigt:

```js
let seen = 0;
setInterval(async () => {
  const { height } = await wc.status();
  if (height !== seen) { seen = height; render(); }
}, 4000);
```

## Wie eine Anwendung um eine Unterschrift bittet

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

Was im Inneren geschieht:

1. `wc.request` öffnet ein **Fenster der Wallet**. Dieses Fenster gehört zum Knoten, nicht zu deiner Anwendung: Deine Seite kann weder sehen noch anfassen, was darin ist.
2. Das Fenster zeigt, **an welche Anwendung** der Vorgang **geht** (mit ihrer Kennung, die sich nicht fälschen lässt; es kann nicht wissen, welche Seite es geöffnet hat), welcher Vorgang es ist, mit welchen Daten, die beigefügte Zahlung, falls es eine gibt, und die ungefähre und die maximale Gebühr dieses Vorgangs, einschließlich seiner Größe.
3. Die Person wählt, mit welcher Wallet sie unterschreibt, und gibt ihr Passwort ein; in diesem Fenster wird es immer verlangt (mit einer Ledger-Wallet bestätigt sie am Gerät). Deine Seite sieht den Schlüssel nie.
4. Der Vorgang wird gesendet. Ist der Block endgültig, schließt sich das Fenster, und `wc.request` gibt den Beleg zurück.

Vier Dinge, die zu beachten sind:

- **Der Aufruf muss von einem Klick ausgehen.** Browser blockieren Fenster, die sich von selbst öffnen. Wartest du vor dem Aufruf von `wc.request` auf etwas anderes, kann er mit `popup_blocked` scheitern.
- **Eine Anwendung kann nur Vorgänge von Anwendungen verlangen**, nicht des Netzes selbst. Sie kann nicht verlangen, dass jemand Token sendet, Stake einsetzt oder abstimmt: Das Fenster weist das mit `root_not_allowed` zurück. Willst du etwas kassieren, verlang eine beigefügte Zahlung an deine eigene Anwendung.
- **Du kannst einen Vorgang einer anderen Anwendung verlangen**, mit `wc.request(method, args, { service: 's…' })`. Das Fenster zeigt dann diese andere Anwendung als Ziel.
- **Der Name deiner Anwendung in diesem Fenster** stammt aus deiner `app.json` (oder, wenn sie keinen Titel hat, von einem Namen, der auf sie zeigt) und wird in Anführungszeichen neben der Kennung angezeigt.

### Der Beleg

`wc.request` gibt den Beleg des Vorgangs zurück, plus `from` (die Wallet, die unterschrieben hat):

| Feld | Was es ist |
| --- | --- |
| `ok` | `true`, wenn die Logik den Vorgang angenommen hat |
| `result` | Was deine Funktion zurückgegeben hat (nur wenn `ok`) |
| `events` | Die ausgegebenen Hinweise und die Token-Bewegungen (nur wenn `ok`) |
| `error`, `detail` | Der Grund der Ablehnung (nur wenn nicht `ok`) |
| `gas`, `fee`, `burned`, `tip` | Der verbrauchte Rechenaufwand, die erhobene Gebühr, der vernichtete Teil und der, der an den Vorschlagenden ging |
| `op` | Ab Protokollversion 7: wem die Operation gehört (`from`, `service`, `method`, `nonce` und gegebenenfalls `value`). Wird mit dem Block signiert und bleibt erhalten, auch wenn die Operation gelöscht wird |
| `from` | Die Adresse, die unterschrieben hat |

### Mit beigefügter Zahlung

```js
const receipt = await wc.request('join', { name: field.value }, { value: wc.tokens(2) });
if (!receipt.ok) return alert(receipt.error);           // rejected → nothing was charged
```

„Nothing was charged“ bezieht sich auf die Zahlung: Weist die Logik zurück, findet die Zahlung nicht statt. Die Gebühr des Vorgangs wird sehr wohl erhoben.

`value` muss eine positive ganze Zahl sein, in Einheiten. Prüf das vor dem Aufruf: Bei `NaN` verwirft die Bibliothek es, und die Anfrage geht **ohne Zahlung** hinaus; bei einer Dezimalzahl ignoriert das Fenster der Wallet die Anfrage. Verwende `wc.tokens(…)`.

### Wissen, wer der Besucher ist

```js
const { address } = await wc.account();                  // the user picks a wallet; nothing is signed
const member = await wc.get('member:' + address);         // what does your app know about that wallet?
```

Das dient dazu, die Ansicht anzupassen. Es beweist nichts: Jeder kann behaupten, eine andere Wallet zu sein.

### Mehr als 1.000 Einträge

`wc.list` gibt höchstens 1.000 Einträge pro Aufruf zurück und hat keine „nächste Seite“. Um mehr zu durchlaufen, verlang Abschnitte mit längeren Präfixen: Bei Schlüsseln wie `post:00001234` bringt das Präfix `post:00001` die Einträge 1000 bis 1999. Das ist ein weiterer Grund, die Zahlen mit Nullen aufzufüllen.

## Gesperrte oder gelöschte Inhalte

Wer Stake hat, kann dafür stimmen, dass etwas nicht mehr ausgeliefert wird, und in schweren Fällen, dass es gelöscht wird. Der Betreiber eines Knotens kann außerdem Inhalte bei seinem Knoten blockieren. Deine Anwendung muss damit rechnen:

- **Ein gesperrter Eintrag erscheint weiter in den Listen**, mit seinem Schlüssel, mit `hidden: true` und mit dem Wert `null`. Geht dein Code davon aus, dass jeder Wert existiert, wird er scheitern.

  ```js
  const posts = await wc.list('post:');
  list.replaceChildren(...posts.reverse().map(({ key, value, hidden }) => {
    const li = document.createElement('li');
    if (hidden) li.textContent = '(withdrawn by the validators)';
    else li.textContent = value.text;                               // textContent: no HTML is ever executed
    return li;
  }));
  ```

- **Die Sperrung betrifft, was die Knoten ausliefern, nicht, was deine Logik sieht.** Für die Logik existiert der Wert weiter: Zählungen und Regeln der Art „du hast schon abgestimmt“ verhalten sich gleich. Die Löschung entfernt ihn dagegen.
- **Wird die gesamte Anwendung gesperrt**, liefern die Knoten ihre Seite und ihren Datenspeicher nicht mehr aus (sie antworten mit dem HTTP-Code 451).
- **Eine gelöschte Anwendung kann nicht erneut veröffentlicht werden**, und ihre Vorgänge scheitern mit `erased`. Die Token, die sie hatte, gehen an den zurück, der sie veröffentlicht hat.

Die beste Vorbeugung ist, dass, wer die Anwendung verwaltet, löschen kann, was nicht dort stehen soll, und dass es einen sichtbaren Weg gibt, ihn darauf hinzuweisen.

## Veröffentlichen und aktualisieren

**Über die Website.** Zieh mit geöffneter Wallet unter **Apps** den Ordner (oder ein `.zip`) hinein. Der Browser packt ihn und zeigt, bevor er dich um die Unterschrift bittet, welche Dateien er enthält, ob er Logik enthält und wie viel er verbrauchen wird. Für eine neue Version legst du den Ordner auf der Detailseite der Anwendung ab.

**Über die Kommandozeile.**

```sh
# Any machine with Node 22.7 or later
npm install -g github:oegea/webchain

webchain wallet new deploy                 # a wallet just for publishing; prints its address
#   send it a few tokens from your own wallet, then:
webchain deploy ./my-app --from deploy --node https://your-node.example
#   → prints the app id (s1f…). Keep it.
webchain deploy ./my-app --from deploy --node https://your-node.example --update s1f…   # a new version
```

Um das zu automatisieren (zum Beispiel in einem System für kontinuierliche Integration), kann der Schlüssel in der Umgebungsvariablen `WEBCHAIN_KEY` ankommen, statt in einer Datei zu liegen. Verwende dafür eine eigene Wallet mit wenig Guthaben: Ein Geheimnis bei einem externen Dienst ist so sicher wie dieser Dienst.

Was man wissen muss:

- **Veröffentlichen ist ein Vorgang** (`deploy`), unterschrieben von deiner Wallet, die damit Inhaberin ist. Nur sie kann neue Versionen veröffentlichen.
- **Die Kosten hängen von der komprimierten Größe ab**: im Moment {{tokens:storagePerKb}} pro KB, bei höchstens {{param:maxZipKb}} KB. Jede neue Version wird vollständig bezahlt.
- **Die Kennung** der Anwendung beginnt mit `s` und ergibt sich aus dem Vorgang, der sie angelegt hat. Ihr Haupt-Datenspeicher beginnt mit `d`.
- Sobald der Block endgültig ist, antwortet die Anwendung unter `nodo/<identificador>/` auf allen Knoten.
- Eine neue Version ersetzt Seite und Logik. **Der Datenspeicher, die Kennung, die Namen und das Guthaben bleiben erhalten.**
- Beim Packen eines Ordners über die Kommandozeile werden Dateien und Ordner, deren Name mit einem Punkt beginnt, sowie `node_modules` ausgelassen.

## Namen und Domains

**Ein Name** ist eine kurze Adresse: `nodo/mi-app/` statt `nodo/s1f…/`.

- Nach den aktuellen Regeln 3 bis 32 Zeichen: Kleinbuchstaben, Ziffern und Bindestriche, beginnend mit einem Buchstaben. Es gibt reservierte Namen (`root`, `www`, `api`, `admin`, `wallet` …).
- Er wird tageweise gemietet (nach den aktuellen Regeln bis zu 365 auf einmal), optional mit automatischer Verlängerung. Ist die Verlängerung eingeschaltet und Guthaben vorhanden, verlängert er sich von selbst um denselben Zeitraum; ist kein Guthaben vorhanden, wird die Verlängerung abgeschaltet, und der Name läuft ab.
- Der Preis pro Tag hängt von der Länge ab. Heute: {{tokens:nameShort}} für die mit 3 oder 4 Zeichen, {{tokens:nameMid}} für die mit 5 bis 7 und {{tokens:nameLong}} für die mit 8 oder mehr.
- Ein abgelaufener Name wird frei, und eine andere Person kann ihn mieten und auf eine andere Anwendung zeigen lassen. Deine bleibt über ihre Kennung erreichbar.

```sh
webchain name rent my-app --days 30 --auto
webchain name point my-app s1f…
```

**Eine eigene Domain** (`shop.example.com`) kann deine Anwendung direkt öffnen. Es sind drei Schritte:

```sh
# 1. Rent it and point it at your app
webchain domain rent shop.example.com --days 30 --auto --target s1f… --from deploy

# 2. In your DNS provider
_webchain.shop.example.com   TXT     webchain=w3f9a…        (the wallet that rented it)
shop.example.com             CNAME   your-node.example

# 3. Check
webchain domain check shop.example.com
```

- Der TXT-Eintrag im DNS beweist, dass die Domain dir gehört. Wird die Überprüfung beantragt (sie kostet im Moment {{tokens:domainCheckFee}}), fragen zwei Validatoren das DNS ab und tragen im Kontobuch ein, was sie gesehen haben; stimmen zwei überein, gilt sie als überprüft. Nach den aktuellen Regeln sind zwei nötig, damit keiner allein sie fälschen kann (einer, wenn das Netz nur einen Validator hat).
- Der CNAME leitet die Besucher zu einem Knoten. **Die Domain hängt von dem Knoten ab, auf den du sie zeigen lässt**; der Pfad im Netz funktioniert auf allen.
- Die Miete kostet im Moment {{tokens:domainDay}} pro Tag.
- Deine Anwendung braucht keine Änderungen: Die Bibliothek erkennt, dass sie auf einer eigenen Domain läuft, und weiß, wo die Wallet zu öffnen ist.

## Die HTTP-API des Knotens

Alles, was die Website anzeigt, kommt von hier, als JSON und ohne Authentifizierung. Die Basis ist `https://<nodo>/_/api/`. Beträge stehen immer in kleinsten Einheiten. Fehler sind stabile Codes (`{ "error": "codigo", "detail": {…} }`), keine Sätze.

### Lesen (GET)

| Pfad | Gibt zurück |
| --- | --- |
| `status` | Den Zustand des Netzes: Kennung (`chain`), Token, Höhe, Validatoren, Protokollversion, Bestand, **geltende Einstellungen (`params`)**, maximale Gebühr eines Vorgangs einer Anwendung ohne seine Größe (`maxFee`), Gebühren (`fees`: `perKb`, was jedes KB eines Vorgangs zahlt, 0 vor Version 5 des Protokolls; `app` und `root`, die maximale Gebühr ohne Größe eines Vorgangs einer Anwendung und eines Vorgangs des Netzes; `methods`, die jedes Vorgangs des Netzes, der ein eigenes Limit hat), den letzten Stopp (`halt`; er läuft noch, wenn `halt.until` nach der aktuellen Zeit liegt), Software des Knotens. |
| `supply` | Wie viel existiert, wie viel im Stake liegt, wie viel erzeugt und wie viel vernichtet wurde. |
| `account/<dirección>` | `{ address, balance, staked, nonce, next }`. `next` ist die Nummer, die der nächste Vorgang dieser Wallet tragen muss. Die Adresse wird nicht validiert: Bei beliebigem Text antwortet er mit 200 und Nullen. |
| `stake?address=<dirección>` | Den Stake pro Knoten, wer ihn eingesetzt hat und, für diese Adresse, den noch nicht abgeholten Ertrag. |
| `apps` | Die veröffentlichten Anwendungen, mit ihren Angaben. |
| `resolve/<nombre o identificador>` | `{ service, store }`: zu welcher Anwendung ein Name führt. |
| `store/<almacén>?prefix=…&limit=…` | `{ items: [{ key, value }] }`. Standardlimit 200, maximal 1.000. Ist die Anwendung dieses Datenspeichers gesperrt, antwortet er mit HTTP 451 und dem Fehler `hidden`. |
| `store/<almacén>/<clave>` | `{ value }`; `{ value: null }`, wenn es ihn nicht gibt; `{ value: null, hidden: true }`, wenn es ein gesperrter Eintrag ist. |
| `tx/<huella>` | Einen Vorgang mit seinem Beleg und den Token, die er bewegt hat. |
| `block/<altura>` | Einen Block: wer ihn vorgeschlagen hat, seine Vorgänge und Bewegungen. |
| `blocks?limit=…&before=…` | Liste der Blöcke, vom neuesten zum ältesten. |
| `activity`, `activity?address=…`, `activity?service=…` | Die letzten Vorgänge: des gesamten Netzes, einer Wallet oder einer Anwendung. Höchstens 50, ohne Blättern. |
| `ledger?account=…&limit=…&before=…` | Token-Bewegungen, des gesamten Netzes oder eines Kontos. |
| `domain/<dominio>` | Wer eine Domain gemietet hat und ob sie überprüft ist. |
| `nodes` | Die Knoten, die dieser kennt. |
| `hidden` | Das Gesperrte: per Abstimmung und durch Entscheidung dieses Knotens. |

```sh
curl https://your-node.example/_/api/status                         # the network right now
curl https://your-node.example/_/api/resolve/my-app                 # name → { service, store }
curl "https://your-node.example/_/api/store/d1f…?prefix=post:&limit=20"
curl https://your-node.example/_/api/store/d1f…/total               # one value
curl https://your-node.example/_/api/account/w3f9a…                 # balance, stake, next nonce
curl https://your-node.example/_/api/tx/9c1e…                       # an operation and its receipt
curl "https://your-node.example/_/api/activity?service=s1f…"        # the latest operations of an app
```

### Schreiben (POST)

Es gibt nur einen Schreibpfad: `POST /_/api/tx` mit dem Body `{ "tx": { … } }`. Er antwortet, wenn der Block endgültig ist, mit dem Vorgang und seinem Beleg. Vergehen 20 Sekunden ohne Bestätigung, antwortet er mit `{ hash, pending: true }`, und du kannst später `tx/<huella>` abfragen. Denselben unterschriebenen Vorgang erneut zu senden verdoppelt ihn nicht.

Ein Vorgang hat diese Form:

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

- `from` ist die Adresse: ein `w`, gefolgt vom öffentlichen Schlüssel (ed25519) in hexadezimaler Schreibweise.
- `nonce` ist der Wert `next`, den `account/<dirección>` zurückgibt. Er verhindert, dass sich ein Vorgang wiederholen lässt.
- `value` ist optional: die beigefügte Zahlung, in Einheiten.
- `sig` ist die ed25519-Unterschrift, hexadezimal, des kanonischen Textes von `{ chain, service, method, args, from, nonce, value }`, wobei `chain` die Kennung des Netzes ist, die `status` zurückgibt. „Kanonisch“ bedeutet JSON mit den Schlüsseln jedes Objekts in alphabetischer Reihenfolge und ohne Leerzeichen.

Von Hand implementieren muss man das nicht. Dieselbe Bibliothek funktioniert in Node:

```js
// From Node (a bot, a script, a server): the same library, signing with a key you hold.
import * as wc from 'webchain/src/client.js';

const node = wc.connect('https://your-node.example');
const wallet = await wc.walletFromSecret(process.env.WEBCHAIN_KEY);
const out = await node.call(wallet, 's1f…', 'post', { text: 'Hello from a script' });
console.log(out.receipt.ok, out.receipt.result);
```

(Dieser Ausschnitt ist der aus dem Leitfaden der Website. In dieser Form ist er nicht Teil der automatischen Tests; die Tests des Projekts verwenden dieselben Funktionen.)

Übergib von Node aus immer den Datenspeicher an `node.get` und `node.list`: Ohne ihn lesen sie den Datenspeicher `root`, nicht den deiner Anwendung.

Über die Kommandozeile tut `webchain call <identificador> <operación> '<json>'` dasselbe.

### Fehler beim Senden

Diese gibt der Knoten zurück, ohne dass der Vorgang in einen Block gelangt (es wird nichts berechnet):

| Code | Was er bedeutet |
| --- | --- |
| `bad_tx` | Der Vorgang ist fehlerhaft aufgebaut: zum Beispiel beginnt der Name des Vorgangs nicht mit einem Kleinbuchstaben. (Felder, die nicht zu ihm gehören, werden verworfen.) |
| `bad_json` | Der Body der Anfrage ist kein gültiges JSON. |
| `blob_too_big`, `blob_mismatch` | Das Zip überschreitet die maximale Größe oder stimmt nicht mit dem unterschriebenen Hash und der unterschriebenen Größe überein. |
| `bad_signature` | Die Unterschrift passt nicht. |
| `bad_nonce` | Er kam außer der Reihe an. Lies `next` erneut und versuch es noch einmal. |
| `cannot_pay_fee` | Es ist kein freies Guthaben für das vorhanden, was der Vorgang verbrauchen könnte. `detail.need` ist alles, was vorhanden sein muss: der schlimmste Fall der Gebühr, die Größe des Vorgangs, die Beherbergung des Zips, falls er eines mitbringt, die beigefügte Zahlung und das, was deine anderen wartenden Vorgänge auf diesem Knoten brauchen. |
| `tx_too_big` | Der Vorgang, mit seinen Daten und seiner Unterschrift, überschreitet das Maximum: 32.768 Bytes ohne das Zip (vor Version 5 des Protokolls 32.768 Zeichen). |
| `too_many_pending` | Diese Wallet hat zu viele wartende Vorgänge (HTTP 429). |
| `too_slow` | Ein früherer Vorgang dieser Anwendung hat auf diesem Knoten zu lange gedauert; die folgenden warten einige Minuten (HTTP 429). (Der langsame Vorgang erhält diesen Fehler nicht: Er bleibt in `pending`.) |
| `queue_full` | Die Warteschlange des Knotens ist voll (HTTP 503). |
| `body_too_big` (HTTP 413), `bad_request`, `not_found` (404) | Die Anfrage ist zu groß, fehlerhaft aufgebaut oder verlangt etwas, das es nicht gibt. |
| `slow_down` | Zu viele Anfragen hintereinander von deinem Anschluss (HTTP 429). Warte ein paar Sekunden. |

Und diese kommen im Beleg an, mit `ok: false` (der Vorgang gelangte in einen Block und zahlte seine Gebühr):

| Code | Was er bedeutet |
| --- | --- |
| der Text oder Code deines `fail(...)` | Deine Logik hat ihn zurückgewiesen. |
| `out_of_gas` | Er hat den Rechenaufwand ausgeschöpft: durch das, was er getan hat, durch das, was er gespeichert hat, oder, ab Version 5 des Protokolls, durch das, was er zurückgeben wollte (auch das Ergebnis oder das Detail eines Fehlers verbrauchen Rechenaufwand). Verteil die Arbeit auf kleinere Vorgänge und gib weniger zurück. |
| `out_of_memory`, oder der Text `out of memory` | Er hat zu viel Arbeitsspeicher verbraucht (der Interpreter wuchs über 64 MB, oder eine einzelne Reservierung überstieg 1 MB). |
| `unsupported keyword: export` (oder ein anderer Syntaxfehler) | In der Logik steht ein `export`, das kein `export function` am Zeilenanfang ist, oder ein `import`. Alle Vorgänge scheitern. |
| `no_method` | Deine Logik hat diesen Vorgang nicht (oder er ist nicht als `export function` exportiert). |
| `no_service`, `no_logic` | Die Anwendung existiert nicht oder hat keine Logik. |
| `insufficient_funds` | Deine Anwendung wollte mehr zahlen, als sie hat (oder, selten, das Guthaben für die beigefügte Zahlung wurde vorher im selben Block ausgegeben). |
| `value_too_big`, `bad_key`, `bad_result`, `too_many_events` | Ein Wert, ein Schlüssel, das Ergebnis oder die Hinweise überschreiten die Grenzen. |
| `foreign_store` | Deine Logik wollte in einen Datenspeicher schreiben, der nicht ihrer ist, oder einen lesen, der weder ihrer noch `root` ist. |
| `reserved_event`, `bad_amount`, `bad_recipient` | Ein Hinweis vom Typ `move` oder ein `pay` mit ungültigem Betrag oder Ziel. |
| `async_logic` | Die Funktion hat ein Promise zurückgegeben. |
| `halted` | Das Netz befindet sich in einem Notstopp und lässt vorerst keine Vorgänge zu. |
| `erased` | Die Anwendung wurde per Abstimmung gelöscht. |

**Weiter:** [Ein vollständiges Beispiel, häufige Fehler und Prüfliste](23-ejemplo-y-buenas-practicas.md)

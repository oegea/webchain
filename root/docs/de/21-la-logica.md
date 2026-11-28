# Die Logik: der Code, den die Validatoren ausführen

**Für wen das ist:** für alle, die die `logic.js` einer Anwendung schreiben werden.

**Was du vorher gelesen haben solltest:** [Das Modell](20-desarrolladores.md).

Fast alle Regeln dieser Seite folgen aus einer einzigen Anforderung: **Alle Validatoren müssen getrennt voneinander genau dasselbe Ergebnis erhalten**. Deshalb läuft die Logik in einem geschlossenen Interpreter, ohne Netzwerk, ohne eigene Uhr und ohne echten Zufall. Der Abschnitt „Determinismus“ führt das aus.

## Was ein Vorgang deiner Logik ist

Jede `export function` deiner `logic.js` ist ein Vorgang, der von außen über seinen Namen verlangt werden kann.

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

(Dieses Beispiel stammt aus dem Leitfaden der Website und wird in den Tests des Projekts ausgeführt.)

Die Formregeln, die das Programm festlegt:

- Es muss eine **Deklaration** `export function nombre(...)` am Anfang einer Zeile sein, ohne Einrückung.
- Der Name beginnt mit einem **Kleinbuchstaben** und enthält nur Buchstaben, Ziffern und `_` (bis 64 Zeichen). Ein Vorgang, dessen Name das nicht erfüllt (oder mit `_` beginnt), lässt sich nicht von außen verlangen: Der Knoten weist die Anfrage mit `bad_tx` zurück.
- Er erhält **ein einziges Argument**: das Datenobjekt, das der Unterschreibende gesendet hat. Es ist immer ein Objekt, nie eine Liste.
- Was er zurückgibt, reist im Beleg zurück und bleibt im Kontobuch. Es muss sich als JSON schreiben lassen und darf höchstens 16 KB belegen; und ab Version 5 des Protokolls verbraucht es Rechenaufwand, eine Einheit pro Byte, sodass nicht mehr Bytes hineinpassen, als dem Vorgang Recheneinheiten bleiben (das Limit liegt im Moment bei {{param:gasLimit}}). Gib Kennungen und Zahlen zurück und lass die Seite die Daten lesen.
- Er ist **synchron**. Gibt er ein Promise zurück, scheitert der Vorgang mit `async_logic`. Es gibt nichts abzuwarten: Alles, was die Funktion abfragen kann, ist bereits verfügbar.
- Funktionen ohne `export` sind Hilfsfunktionen.
- Bei einem Ordner `logic/` werden die Dateien in alphabetischer Reihenfolge hintereinander zusammengefügt und teilen alles.
- Code, der außerhalb der Funktionen steht, wird bei jedem Vorgang vollständig ausgeführt: Bewahr dort nichts auf, was bestehen bleiben soll. Zwischen einem Vorgang und dem nächsten bleibt nur der Datenspeicher erhalten.

**Warnung: Ein falsch gesetztes `export` macht die gesamte Anwendung kaputt, und das Veröffentlichen warnt nicht davor.** Das einzige zulässige `export` ist `export function nombre(…)` am Anfang einer Zeile. Bei `export const`, `export async function`, `export default` oder einem `export function` mit Einrückung scheitern **alle** Vorgänge mit `unsupported keyword: export`; bei einem `import` mit `could not load module`. Bei `export { a }` oder `export function* a()` ergibt der Vorgang `no_method`. Und eine Zeile `export function x` in einem Blockkommentar oder in einem Text wird als ein Vorgang registriert, den es nicht gibt (wird er verlangt, scheitert er mit `'x' is not defined`). Das Zip wird ohne Fehler veröffentlicht und berechnet. **Teste nach dem Veröffentlichen immer einen Vorgang.**

**Deklarier auf oberster Ebene nichts, das `ctx`, `db`, `fail`, `pay`, `balanceOf` oder `emit` heißt.** Je nach Fall ersetzt es stillschweigend das, was das Netz bereitstellt, oder macht alle Vorgänge kaputt (`redeclaration of 'ctx'`).

## Was dir zur Verfügung steht

Innerhalb der Logik wird nichts importiert. Der Interpreter gibt dir ein Objekt `ctx`, ein Objekt `db` und vier Funktionen.

### `ctx`: die Daten des Vorgangs

| Feld | Was es ist |
| --- | --- |
| `ctx.sender` | Die Adresse der Wallet, die unterschrieben hat. Das Netz berechnet sie aus der Unterschrift: Sie lässt sich nicht fälschen. |
| `ctx.value` | Die dem Vorgang beigefügte Zahlung, in kleinsten Einheiten. `0`, wenn es keine Zahlung gibt. |
| `ctx.owner` | Die Adresse der Wallet, die die Anwendung veröffentlicht hat. |
| `ctx.time` | Die Zeit des Blocks, in Millisekunden. Auf allen Validatoren gleich. |
| `ctx.height` | Die Nummer des Blocks. |
| `ctx.tx` | Der Hash des Vorgangs: 64 Zeichen, eindeutig. Er dient als Kennung, wenn du keinen Zähler führen willst. |
| `ctx.service` | Die Kennung deiner Anwendung (sie beginnt mit `s`). |
| `ctx.store` | Die Kennung ihres Haupt-Datenspeichers (sie beginnt mit `d`). |
| `ctx.stores` | Alle Datenspeicher, in die deine Anwendung schreiben kann. |
| `ctx.proposer` | Die Adresse des Validators, der den Block vorgeschlagen hat. |
| `ctx.seed` | Der Startwert von `Math.random()` für diesen Vorgang. |
| `ctx.protocol` | Die geltende Protokollversion. |

`ctx` ist nur lesbar.

Beträge stehen **immer in kleinsten Einheiten**: 1 Token = 1.000.000 Einheiten. Das ist Teil des Mechanismus.

### `db`: der Datenspeicher

```js
db.get(key)          // der gespeicherte Wert, oder undefined, wenn es ihn nicht gibt
db.set(key, value)   // speichert einen Wert (alles, was sich als JSON schreiben lässt)
db.del(key)          // löscht den Schlüssel
```

- Ein Schlüssel ist ein Text mit 1 bis 256 Zeichen.
- Ein Wert belegt höchstens 64 KB, bereits als JSON geschrieben (in der Praxis greift vorher das Rechenlimit).
- **Aus der Logik heraus lassen sich Schlüssel nicht auflisten.** Was du durchlaufen musst, speichere mit einem Zähler (`post:00000001`, `post:00000002` …) und führ den Zählerstand in einem anderen Schlüssel.
- Alle drei nehmen ein optionales letztes Argument mit der Kennung eines anderen Datenspeichers an: `db.get(key, store)`. Lesen kannst du nur deine Datenspeicher und `'root'`; der einer anderen Anwendung ergibt `foreign_store`.

- `db.set(clave, undefined)` löscht den Schlüssel; `db.set(clave, null)` speichert `null`. Kommt das Argument für den Datenspeicher als `undefined` an, wird ohne Fehler in den Haupt-Datenspeicher geschrieben.

### Wie man Fehler sucht

- **Es gibt kein `console.log`** und keine eigene Ausgabe: Der Interpreter bietet nichts außer dem, was auf dieser Seite steht.
- **Ein Fehler, der kein `fail` ist** (eine Variable, die es nicht gibt, ein Syntaxfehler), weist den Vorgang ebenfalls zurück, und sein Text kommt in `receipt.error` an. Das ist der erste Hinweis.
- **Um einen Zwischenwert zu sehen**, gib ihn im Ergebnis zurück oder hinterlass ihn in einem Hinweis mit `emit('debug', { … })`: Beide kommen im Beleg an, **wenn der Vorgang gut endet**. Scheitert er, enthält der Beleg nur den Fehler: Um einen Wert aus einem scheiternden Vorgang herauszuholen, gib ihn im Fehler selbst mit, `fail('debug', { valor })`, und er kommt in `receipt.detail` an (wenn er klein ist: Ab Version 5 des Protokolls verbrauchen auch der Fehler und sein Detail Rechenaufwand, und wenn nicht genug übrig ist, scheitert der Vorgang mit `out_of_gas`, und das Detail geht verloren).
- **Um einen Vorgang ohne Seite aufzurufen**: `webchain call <identificador> <operación> '<datos en JSON>'` gibt das Ergebnis aus, oder nur den Fehlercode, wenn der Vorgang zurückgewiesen wird (nicht das `detail` und nicht die Hinweise: Die sieht man im Kontobuch oder unter dem Pfad `tx/<huella>` der API). Vorher muss veröffentlicht werden; die Logik lässt sich nicht ausführen, ohne sie zu veröffentlichen. `webchain call` kann keine Zahlung beifügen: `ctx.value` lässt sich nur von der Seite oder von einem Skript aus testen.
- **Jeder Vorgang steht im Kontobuch** der Website, mit seinem Beleg.

### `fail(mensaje)`

Weist den Vorgang zurück. Die Funktion hält an, **nichts von dem, was sie geschrieben hätte, wird gespeichert**, und der Text kommt bei der Seite in `receipt.error` an.

`fail` ist eine gewöhnliche JavaScript-Ausnahme. Umschließt du sie mit einem `try { … } catch {}`, läuft der Vorgang weiter und kann gut enden. Dasselbe gilt für die Fehler `foreign_store` und `bad_key`. Fang nichts ab, was du nicht behandeln willst.

```js
if (db.get('by:' + ctx.sender)) fail('esta wallet ya ha firmado el libro');
```

Du kannst einen Satz übergeben, wie oben, oder einen stabilen Code mit Daten: `fail('too_long', { max: 500 })`. Ist das erste Argument ein Bezeichner in Kleinbuchstaben (Buchstaben, Ziffern und `_`), kommt er als `receipt.error` an und die Daten, die ein Objekt sein müssen, als `receipt.detail`; so kann deine Seite ihn übersetzen. Eine Meldung mit mehr als 300 Zeichen wird gekürzt.

### `pay(to, amount)`

Sendet Token **aus dem Guthaben der Anwendung** an eine Wallet oder an eine andere Anwendung. `amount` steht in Einheiten und muss eine positive ganze Zahl sein. Scheitert, wenn die Anwendung nicht genug hat.

`pay` prüft nur die Form des Ziels, nicht, ob es diese Anwendung gibt: Eine Zahlung an eine falsch abgeschriebene Kennung ist verloren. Es nimmt den Betrag als Text an (`"5"`). Und eine Anwendung erhält Token nur durch eine beigefügte Zahlung oder durch das `pay` einer anderen Anwendung: Eine normale Sendung an eine Anwendung wird mit `bad_recipient` zurückgewiesen.

### `balanceOf(account)`

Das Guthaben, in Einheiten, einer Wallet oder einer Anwendung. Ohne Argument das deiner Anwendung.

### `emit(type, data)`

Hinterlässt einen öffentlichen Hinweis im Beleg des Vorgangs. Er verändert den Datenspeicher nicht. Er dient dazu, dass jeder, der im Kontobuch nachschlägt, sieht, was geschehen ist. Ein Vorgang kann bis zu 64 Hinweise mit jeweils bis zu 1.024 Zeichen ausgeben. Jede der beiden Grenzen zu überschreiten ergibt denselben Fehler, `too_many_events`. Enthält `data` ein Feld `type`, überschreibt es das erste Argument. Der Typ `move` ist dem Netz vorbehalten.

## Datenspeicher

Jede Anwendung entsteht mit einem eigenen Datenspeicher: einer Liste von Schlüssel-Wert-Paaren, die alle Knoten verwahren. Jeder kann ihn lesen; nur deine Logik kann hineinschreiben.

**Er ist keine Datenbank mit Abfragen.** Von der Seite aus lässt sich nur ein genauer Schlüssel verlangen oder alle Schlüssel, die mit demselben Präfix beginnen, in alphabetischer Reihenfolge. Deshalb entscheidet sich bei der Wahl der Schlüsselnamen, welche Fragen deine Seite stellen können wird:

```
count                       ein einzelner Wert
post:00000042               mit Nullen aufgefüllte Zahlen, damit die Liste geordnet herauskommt
comment:00000042:00000003   verschachtelt: die Kommentare zu Eintrag 42 beginnen mit "comment:00000042:"
member:w3f9a…               ein Eintrag pro Wallet
vote:7:w3f9a…               „Hat diese Wallet das schon getan?“ mit einem einzigen Lesezugriff
```

Zwei praktische Regeln. Da die Reihenfolge alphabetisch ist, füll die Zahlen mit Nullen auf: Sonst steht „10“ vor „9“. Und wenn du auf zwei Wegen zum selben Wert gelangen musst, speichere im selben Vorgang zwei Schlüssel.

**Zusätzliche Datenspeicher.** Du kannst Datenspeicher anlegen, die mehrere deiner Anwendungen teilen (nach den aktuellen Regeln bis zu 8 Anwendungen pro Datenspeicher und 8 Datenspeicher pro Anwendung), mit dem Vorgang `store_create`; vom Terminal aus mit `webchain store-create <app> [<app>…]`. Das wird getrennt von der Gebühr bezahlt: im Moment {{tokens:storeCreate}}. Sie erscheinen in `ctx.stores`.

**Den Zustand des Netzes lesen.** Deine Logik kann den Datenspeicher des Netzes selbst **lesen** (nicht beschreiben), indem sie `'root'` als Datenspeicher übergibt. So kann eine Anwendung zum Beispiel nach Stake abstimmen lassen. Der Neuigkeiten-Blog des Repositorys (`examples/blog`) macht es so:

```js
const root = (key) => db.get(key, 'root');
const power = (wallet) => root('staked:' + wallet) ?? 0;   // was diese Wallet im Stake hat
const totalStake = () => root('staked_total') ?? 0;
```

Bedenk, dass die Namen dieser Schlüssel ein internes Detail der Regeln des Netzes sind und neue Regeln sie ändern könnten.

## Identität und Berechtigungen

Eine herkömmliche Website entscheidet anhand einer Sitzung, wer was tun darf. Hier garantiert das Netz eine einzige Tatsache, und zwar absolut: welche Wallet unterschrieben hat. Alle Berechtigungen ergeben sich daraus, diese Angabe mit anderen zu vergleichen, die deine Logik kennt.

- **Wem was gehört:** Speichere `ctx.sender` neben jedem Wert, den jemand anlegt.
- **Aktionen des Administrators:** Vergleich `ctx.sender` mit `ctx.owner`.

  ```js
  if (ctx.sender !== ctx.owner) fail('Only the publisher can open a poll.');
  ```

- **Dass jeder nur das Seine anfasst:** Am robustesten ist es, wenn die Wallet Teil des Schlüssels ist. Es gibt nichts zu prüfen: Niemand kann den Schlüssel eines anderen bilden.

  ```js
  const key = (wallet, id) => 'note:' + wallet + ':' + String(id).padStart(6, '0');
  db.set(key(ctx.sender, id), { text: text.trim(), updated: ctx.time });
  ```

- **Nichts Geheimes.** Der Datenspeicher ist öffentlich. Speichere weder Passwörter noch Schlüssel noch personenbezogene Daten. Zu den personenbezogenen Daten siehe [Personenbezogene Daten](16-datos-personales.md).

Die Seite kann den Besucher fragen, welche Wallet er benutzt (`wc.account()`), aber das ist, was die Person sagt, nichts, was sie bewiesen hat. Es taugt dazu, die Ansicht anzupassen, nicht dazu, etwas zu schützen. Die echten Berechtigungen werden in der Logik geprüft.

## Zahlungen

Ein Vorgang kann beigefügte Token tragen. Die Reihenfolge ist diese:

1. Der Unterschreibende sieht den Betrag im Fenster seiner Wallet, hervorgehoben, bevor er unterschreibt.
2. Das Netz bewegt diesen Betrag ins Guthaben deiner Anwendung, **bevor** es deine Logik ausführt.
3. Deine Logik sieht ihn in `ctx.value` und entscheidet.
4. Weist deine Logik den Vorgang zurück (oder scheitert er aus irgendeinem Grund), **findet die Zahlung nicht statt**. „Kassiert, aber nicht geliefert“ gibt es nicht.
5. Nimmt sie ihn an, bleibt die Zahlung im Guthaben der Anwendung, bis deine Logik sie mit `pay` weitersendet.

Ein Club mit Aufnahmegebühr (das ist `examples/club/logic.js`, das im Mehrknoten-Netz des Projekts getestet wird):

```js
const PRICE = 2_000_000; // 2 Token, in kleinsten Einheiten

export function join({ name }) {
  if (db.get('member:' + ctx.sender)) fail('Ya eres socio.');
  if (ctx.value < PRICE) fail('La cuota son 2 tokens.');
  pay(ctx.owner, ctx.value); // die Gebühr geht an die Wallet dessen, der die App veröffentlicht hat
  const n = (db.get('count') ?? 0) + 1;
  db.set('count', n);
  db.set('member:' + ctx.sender, { n, name: String(name ?? '').slice(0, 30) || 'socio', since: ctx.time });
  return { member: n };
}
```

Was du nicht mit `pay` weitersendest, bleibt in der Anwendung. Das kann genau das sein, was du willst: ein Laden, der die Zahlung zurückhält, bis der Verkäufer den Versand bestätigt, oder sie zurückgibt.

Eine Zahlung von einer Anwendung an eine andere schreibt ihr nur Guthaben gut: Sie führt in der anderen nichts aus.

## Determinismus: was sich nicht verwenden lässt

Alle Validatoren müssen getrennt voneinander genau dasselbe Ergebnis erhalten. Um das zu garantieren, läuft deine Logik in einem geschlossenen JavaScript-Interpreter, der auf allen Knoten identisch ist und aus dem alles entfernt wurde, was auf jeder Maschine ein anderes Ergebnis liefern könnte.

- **Es gibt kein Netzwerk.** `fetch` existiert nicht. Brauchst du einen Wert von außen (einen Preis, ein Ergebnis), muss ihn jemand mit einem unterschriebenen Vorgang in den Datenspeicher schreiben.
- **Es gibt keine Dateien, keine Timer und keine Module.**

- **Es fehlen Dinge, die ein Browser sehr wohl hat:** Es gibt weder `Intl` noch `TextEncoder`, `crypto`, `URL` oder `atob`. `toLocaleString()` existiert, aber ohne Sprachdaten: Es gibt die Zahl unformatiert zurück.
- **Es gibt keine eigene Uhr.** `Date.now()` und `new Date()` geben die Zeit des Blocks zurück, dieselbe wie `ctx.time`. Sie schreitet von Block zu Block voran, nicht kontinuierlich. Die Zeitzone ist immer UTC.
- **Es gibt keinen echten Zufall.** `Math.random()` funktioniert, aber sein Startwert stammt aus dem Block: Alle Validatoren erhalten dieselbe Folge. Schlimmer: Der Startwert wird aus dem vorigen Block und dem Vorgang selbst berechnet, sodass, **wer den Vorgang sendet, das Ergebnis vorab berechnen kann** und wählen kann, wann und wie er ihn sendet; wer den Block vorschlägt, kann ihn außerdem verzögern. Das taugt für ein Spiel, bei dem nichts auf dem Spiel steht; es taugt nicht, wenn jemand ein Interesse am Ergebnis hat.
- **Ein Vorgang wird ganz angewandt oder gar nicht.** Ruft die Funktion `fail` auf, wirft sie einen Fehler oder schöpft sie ihren Rechenaufwand aus, wird keine ihrer Änderungen gespeichert, und keine Zahlung findet statt.

## Grenzen und Kosten

Es gibt zwei Arten von Grenzen. Die, die **Einstellungen des Netzes** sind, erscheinen hier mit ihrem heutigen Wert und können per Abstimmung geändert werden. Die übrigen legt das Programm fest.

### Der Rechenaufwand

Jedem Vorgang steht ein Maximum an Recheneinheiten zur Verfügung (im Moment {{param:gasLimit}}). Schöpft er sie aus, scheitert er mit `out_of_gas`. Wie sie verbraucht werden, legt das Programm fest:

| Was | Einheiten |
| --- | --- |
| `db.get`, `balanceOf` | je 5 |
| `db.del` | 5, plus eine für jedes Zeichen des vollständigen Schlüssels (ab Version 5 des Protokolls; davor 5) |
| `db.set` | 5, plus eine für jedes Zeichen des vollständigen Schlüssels (einschließlich der Kennung des Datenspeichers) und des als JSON geschriebenen Werts |
| `emit` | 5, plus eine für jedes Zeichen des Hinweises |
| `pay` | 200 |
| Die Arbeit des Interpreters | 250 für jeden Verarbeitungsabschnitt (einige tausend Anweisungen) |
| In Texten suchen (`indexOf`, `includes`, `split`, `replace`, `match` …) | Zusätzlich, je nach Größe des Textes und des Gesuchten |
| `return …`, `fail(código, detalle)` | Eine für jedes Byte dessen, was im Beleg bleibt (ab Version 5 des Protokolls; davor nichts). Bleibt kein Rechenaufwand, um es zu bezahlen, scheitert der Vorgang mit `out_of_gas`, und das Detail geht verloren |

Die Folge für den Entwurf ist klar: **Speichere und gib in jedem Vorgang wenig zurück**. Ein Vorgang kann insgesamt nicht mehr Zeichen schreiben, als das Limit Einheiten hat (im Moment {{param:gasLimit}}), abzüglich dessen, was er für das Übrige ausgibt. Sammle keine Liste in einem einzigen Schlüssel an (sie neu zu schreiben würde jedes Mal mehr kosten), und verteil Großes auf mehrere Vorgänge.

### Die Gebühr, die zahlt, wer unterschreibt

```
Gebühr = Grundgebühr + verbrauchter Rechenaufwand × Preis des Rechenaufwands + Größe
Größe  = KB, die der Vorgang belegt (aufgerundet) × Preis pro KB
```

Heute: Die Grundgebühr beträgt {{tokens:baseFee}}, jede Recheneinheit kostet {{tokens:gasPrice}} und jedes KB eines Vorgangs {{tokens:storagePerKb}} (ab Version 5 des Protokolls; derselbe Preis wie für das Zip). Die Größe ist die des ganzen Vorgangs, so wie er unterschrieben wird: der Name der Funktion, die Daten, die du ihr übergibst, und die Unterschrift, in Bytes. Sie hängt nicht davon ab, was deine Logik tut, und geht nicht von ihrem Rechenlimit ab. Alles wird **auch dann erhoben, wenn deine Logik** den Vorgang **zurückweist**, weil die Validatoren die Arbeit geleistet haben und der Vorgang im Kontobuch geblieben ist. Deshalb lohnt es sich, das Offensichtliche (leere Felder, lange Texte) in der Seite zu prüfen, bevor um die Unterschrift gebeten wird, und in jedem Vorgang nicht mehr Daten zu senden als nötig.

Wer unterschreibt, braucht Guthaben für den schlimmsten Fall (die Grundgebühr, das ganze Rechenlimit und die Größe), auch wenn er vom Rechenaufwand nur das Genutzte zahlt.

### Weitere Grenzen, die das Programm festlegt

| Grenze | Wert |
| --- | --- |
| Länge eines Schlüssels | 256 Zeichen |
| Größe eines Werts | 64 KB |
| Größe des Ergebnisses einer Funktion | 16 KB (und so viel, wie der Rechenaufwand zulässt: ab Version 5 des Protokolls eine Einheit pro Byte) |
| Hinweise pro Vorgang | 64, mit 1.024 Zeichen |
| Ein ganzer Vorgang, mit seinen Daten und seiner Unterschrift (ohne das Zip) | 32 KB (32.768 Bytes ab Version 5 des Protokolls; davor Zeichen) |
| Verschachtelungsebenen in den Eingabedaten und im Ergebnis | 32 |
| Arbeitsspeicher | Eine einzelne Reservierung von mehr als 1 MB scheitert mit dem Text `out of memory`; wächst der Interpreter über 64 MB, scheitert der Vorgang mit `out_of_memory` (ein solcher Vorgang ist meist außerdem zu langsam: siehe den Zeitschutz weiter unten) |
| Vorgänge derselben Wallet, die auf Bestätigung warten | 16 |
| Vorgänge pro Block | 100 |

Außerdem gibt es einen Schutz, der keine Regel des Netzes ist, sondern eine jedes Knotens: Braucht ein Vorgang deiner Anwendung zu viel Echtzeit für die Ausführung, nimmt ihn der vorschlagende Knoten nicht auf und stellt deine Anwendung für einige Minuten zurück. Dieser Vorgang wird nicht bestätigt (wer ihn gesendet hat, erhält `pending`), und die folgenden deiner Anwendung erhalten auf diesem Knoten in dieser Zeit `too_slow`.

## Logik in mehreren Dateien

```
my-app/
  logic/
    00-helpers.js     ← werden in alphabetischer Reihenfolge zusammengefügt
    orders.js
    catalogue.js
```

Es zählen nur die `.js`, die direkt in `logic/` liegen, nicht in Unterordnern. Gibt es außerdem eine `logic.js` im Wurzelverzeichnis, wird sie mit ihnen zusammengefügt.

## Eine neue Version der Logik veröffentlichen

Eine neue Version ersetzt die Seite und die Logik und **lässt den Datenspeicher unberührt**. Es gibt keinen Migrationsschritt: Was die vorige Version gespeichert hat, liegt weiter dort in der Form, die es hatte, und die neue Logik muss es lesen können. Das übliche Muster ist, jeden Wert umzuwandeln, wenn er zum ersten Mal angefasst wird. (Dieser Ausschnitt stammt aus dem Leitfaden der Website; anders als die vorigen ist er nicht Teil der automatischen Tests des Projekts.)

```js
// A new version keeps the same data. Read old shapes and write the new one as you go.
export function rename({ name }) {
  const me = db.get('member:' + ctx.sender);
  if (!me) fail('You are not a member.');
  const v2 = typeof me === 'number' ? { since: me, name: '' } : me;      // version 1 stored just a date
  db.set('member:' + ctx.sender, { ...v2, name: String(name).slice(0, 40) });
}
```

Eine bekannte Grenze, die die Nutzer deiner Anwendung betrifft: Ein Vorgang legt die Version des Codes nicht fest, an den er geht. Die Inhaberin einer Anwendung kann den Code ändern, zwischen dem Moment, in dem jemand einen Vorgang vorbereitet, und dem, in dem er ausgeführt wird.

**Weiter:** [Die Website, die Unterschrift und die API](22-la-web-y-la-api.md)

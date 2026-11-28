# Ein vollständiges Beispiel, häufige Fehler und Prüfliste

**Für wen das ist:** für alle, die schon gelesen haben, wie eine Anwendung funktioniert, und sie einmal vollständig sehen wollen, von Anfang bis Ende, bevor sie ihre eigene schreiben.

**Was du vorher gelesen haben solltest:** [Das Modell](20-desarrolladores.md), [Die Logik](21-la-logica.md) und [Die Website, die Unterschrift und die API](22-la-web-y-la-api.md).

## Ein Gästebuch, vollständig

Es ist die Anwendung `examples/guestbook` aus dem Repository, unverändert. Die automatischen Tests des Projekts veröffentlichen sie in einem echten Netz aus vier Knoten, geben ihr einen Namen und prüfen, dass alle Knoten sie gleich ausliefern.

Sie tut nur eines: Jede Wallet kann einen Eintrag hinterlassen, ein einziges Mal.

### `app.json`

```json
{
  "title": "Libro de visitas",
  "description": "Deja tu firma. Una por wallet, y queda para siempre.",
  "icon": "icon.svg",
  "color": "#4f46e5"
}
```

Das sind die Angaben, mit denen die Anwendung im Verzeichnis und im Unterschriftsfenster erscheint. `icon.svg` ist eine weitere Datei im Ordner.

Eine Anmerkung zur Beschreibung: „queda para siempre“ („bleibt für immer“) ist, was dieses Beispiel sagt, aber es ist nicht genau. Wer Stake hat, kann einen Eintrag sperren oder löschen. Wenn du deine eigene schreibst, versprich keine Dauerhaftigkeit.

### `logic.js`

```js
// Logik des Gästebuchs. Alle Validatoren führen sie bei jedem Eintrag aus;
// wirft sie einen Fehler, wird nichts geschrieben. ctx.sender ist die Wallet, die unterschreibt.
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

Zeile für Zeile:

- **Die ersten beiden Prüfungen** validieren Typ und Größe dessen, was ankommt. Die Daten kommen von außen und können alles Mögliche sein; auch die Seite begrenzt die Länge, aber die Seite kann jeder verändern. Die eigentliche Schranke ist diese.
- **`db.get('by:' + ctx.sender)`** beantwortet „Hat diese Wallet schon unterschrieben?“ mit einem einzigen Lesezugriff, weil die Wallet Teil des Schlüssels ist. Es muss nichts durchlaufen werden.
- **`count`** ist der Zähler. Da die Logik keine Schlüssel auflisten kann, führt sie den Zählerstand in einem eigenen Schlüssel.
- **`'entry:' + String(n).padStart(8, '0')`** füllt die Zahl mit Nullen auf, damit die Liste geordnet herauskommt: `entry:00000001`, `entry:00000002` …
- **`String(name ?? 'anónimo').slice(0, 40)`** akzeptiert, dass kein Name kommt, und kürzt ihn.
- **`time: ctx.time`** speichert die Zeit des Blocks. Eine andere Uhr gibt es nicht.
- **`return { entry: n }`** kommt bei der Seite in `receipt.result` an.

Insgesamt schreibt sie drei kleine Schlüssel: weit unter dem Rechenlimit.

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
      const receipt = await wc.request('sign', data); // die Logik (logic.js) entscheidet, ob er angenommen wird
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

Worauf zu achten ist:

- **Alles steht in einer Datei**: Stile und Skript sind enthalten. Sie könnten in eigenen Dateien desselben Ordners liegen; was die Seite nicht kann, ist, etwas von außerhalb des Netzes zu laden.
- **`import * as wc from '/_/client.js'`** ist der einzige Pfad, der mit `/` beginnt: Es ist die Bibliothek, die der Knoten ausliefert.
- **`load()`** liest mit `wc.list('entry:')`. Das ist gratis und funktioniert ohne Wallet.
- **Die Daten werden mit `textContent` eingesetzt**, nie als HTML. Das einzige `innerHTML` ist ein fester Text, den der Autor geschrieben hat.
- **`wc.request('sign', data)`** wird direkt beim Absenden des Formulars aufgerufen, das eine Aktion des Nutzers ist: So lässt der Browser das Fenster öffnen.
- **`if (!receipt.ok) throw new Error(receipt.error)`**: Der Text, den die Logik an `fail` übergeben hat, kommt in `receipt.error` an.
- **Das `catch`** fängt auch ab, dass die Person das Fenster schließt oder der Browser es blockiert.

**Das Beispiel aus dem Repository erfüllt einen Punkt der Prüfliste am Ende nicht: Es behandelt gesperrte Einträge nicht.** Wenn du das Beispiel kopierst, ersetz `load()` durch diese Fassung, die es tut. Es ist eine für diesen Leitfaden geschriebene Korrektur: Sie steht weder im Repository noch in seinen Tests.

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

**Zwei weitere Dinge, die das ursprüngliche Beispiel nicht tut:**

- **Es behandelt gesperrte Einträge nicht.** Sperren die, die Stake haben, einen Eintrag, kommt er mit `value: null` an, und `value.msg` ergibt einen Fehler. Richtig ist, vorher `hidden` zu prüfen, wie in [Die Website, die Unterschrift und die API](22-la-web-y-la-api.md) erklärt.
- **Es liest nur die ersten 200 Einträge** (das Standardlimit von `wc.list`). Bei mehr Einträgen müsste man mehr anfordern oder mit Präfixen blättern.

### Sie veröffentlichen

```sh
webchain deploy examples/guestbook
webchain name rent guestbook --days 30 --auto
webchain name point guestbook s1f…        # die Kennung, die deploy ausgegeben hat
```

Und sie öffnet sich unter `nodo/guestbook/`.

## Häufige Fehler

Die Fehler beim Senden (`bad_tx`, `cannot_pay_fee`, `bad_nonce` …) sieht die Person im Fenster der Wallet, wenn du `wc.request` verwendest; deine Seite erhält nur den Beleg, `cancelled`, `not_signed`, `popup_blocked` oder `root_not_allowed`. Als Ausnahme kommen sie bei dir an, wenn du die API, `node.call` oder die Kommandozeile verwendest.

**Das Fenster der Wallet öffnet sich nicht (`popup_blocked`).** `wc.request` wurde nicht direkt aus einem Klick heraus aufgerufen. Das passiert meist, wenn vorher auf einen anderen Vorgang gewartet wird (`await` von etwas anderem). Ruf zuerst `wc.request` auf und erledige den Rest danach.

**Alle Vorgänge scheitern mit `unsupported keyword: export`** (oder einem anderen Syntaxfehler). In der Logik steht ein `export`, das kein `export function nombre(…)` am Anfang einer Zeile und ohne Einrückung ist (`export const`, `export async function`, `export default`), oder ein `import`. Das Veröffentlichen erkennt das nicht: Das Zip wird veröffentlicht und berechnet, und danach scheitert alles. Teste nach dem Veröffentlichen immer einen Vorgang.

**`no_method`.** Die Logik hat keine `export function` mit diesem Namen.

**`bad_tx` beim Verlangen eines Vorgangs.** Der Name des Vorgangs beginnt nicht mit einem Kleinbuchstaben oder beginnt mit `_`: Der Knoten weist ihn zurück, bevor er ihn ausführt.

**`async_logic`.** Die Funktion hat ein Promise zurückgegeben. Die Logik ist synchron.

**`out_of_gas`.** Der Vorgang speichert zu viel auf einmal oder durchläuft oder überschreibt eine lange Liste. Am häufigsten ist eine Liste, die in einem einzigen Schlüssel wächst: Jeder Vorgang schreibt sie vollständig neu, und das kostet jedes Mal mehr. Verwende einen Schlüssel pro Element. Es passiert auch, wenn der Vorgang viel zurückgibt: Ab Version 5 des Protokolls verbraucht das Ergebnis eine Recheneinheit pro Byte.

**Die Liste kommt ungeordnet heraus.** Die Zahlen in den Schlüsseln sind nicht mit Nullen aufgefüllt.

**Ein Pfad lädt nicht.** Er beginnt mit `/` und zeigt auf den Knoten statt auf deine Anwendung. Verwende relative Pfade.

**Ein Bild, eine Schrift oder ein externes Skript lädt nicht.** Die Seite kann nur mit dem Knoten sprechen. Leg es in den Ordner.

**`localStorage` scheitert.** Es ist nicht verfügbar: Die Seite läuft isoliert. Speichere im Datenspeicher des Netzes, was bestehen bleiben soll, und den Rest im Arbeitsspeicher.

**„Ich habe kassiert und nicht geliefert.“** Das kann innerhalb eines Vorgangs nicht passieren: Kassieren und Liefern sind derselbe Vorgang, und weist die Logik zurück, findet die Zahlung nicht statt. Was sehr wohl passieren kann, ist, dass deine Logik die Zahlung annimmt und **vergisst, sie** mit `pay` **weiterzusenden**: Dann bleibt sie im Guthaben der Anwendung. Schreib einen Vorgang, mit dem der Inhaber sie herausholen kann.

**Die Person klickt auf „Ablehnen“ oder schließt das Fenster.** `wc.request` lehnt mit `not_signed` oder mit `cancelled` ab. Fast immer bedeutet das, dass im Netz nichts geschehen ist, und normalerweise zeigt man keinen Fehler an. Es gibt eine Ausnahme: Hat die Person unterschrieben und der Knoten nicht innerhalb von 20 Sekunden bestätigt, zeigt das Fenster den Fehler und bleibt offen; schließt sie es, erhält deine Seite `cancelled`, aber der Vorgang wurde bereits gesendet und kann später bestätigt werden. Lies nach einem `cancelled` die Daten erneut, bevor du etwas als nicht geschehen betrachtest.

**`cannot_pay_fee` bei „ausreichendem“ Guthaben.** Nötig ist Guthaben für den schlimmsten Fall der Gebühr (mit der Größe des Vorgangs) plus die beigefügte Zahlung, auch wenn dann weniger berechnet wird. `detail.need` sagt, wie viel.

**`bad_nonce`.** Zwei Vorgänge derselben Wallet haben sich überkreuzt. Versuch es erneut.

**Der Wert, den ich geschrieben habe, erscheint nicht.** Sieh dir `receipt.ok` an. Auch ein gescheiterter Vorgang gibt einen Beleg zurück.

**Meine neue Logik versteht die alten Daten nicht.** Eine Version zu veröffentlichen migriert nichts. Lies die alten Formen und wandle sie um, wenn du sie anfasst.

## Bewährte Sicherheitspraktiken

**In der Logik:**

- **Validiere alles, was hereinkommt**: Typ, Größe und Wertebereich, in jeder Funktion. Das ist die einzige Schranke, die niemand umgehen kann.
- **Berechtigungen mit `ctx.sender`.** Niemals mit einer Angabe, die die Seite sendet.
- **Nimm die Wallet in den Schlüssel auf**, wenn ein Wert einer Person gehört. Dabei irrt man sich schwerer als beim nachträglichen Prüfen.
- **Nichts Geheimes im Datenspeicher.** Er ist öffentlich, und die Daten jedes Vorgangs sind es auch.
- **Begrenze alles, was wächst.** Ein Maximum an Elementen pro Wallet, eine maximale Größe pro Text. Was eine Person unbegrenzt wachsen lassen kann, wird jemand nutzen, damit den Vorgängen der anderen der Rechenaufwand ausgeht. Schreib niemals eine Schleife über eine Sammlung, deren Größe ein anderer bestimmt.
- **Wenn du kassierst, prüf `ctx.value`** in der Logik gegen den Preis und entscheide, was geschieht, wenn mehr ankommt.
- **Verwende `Math.random()` nicht, wo etwas auf dem Spiel steht.** Wer den Vorgang unterschreibt, kann das Ergebnis berechnen, bevor er ihn sendet.
- **Brems, was sich wiederholen lässt.** Die Gebühr bremst bereits, aber heute ist sie klein. Eine minimale beigefügte Zahlung oder eine Wartezeit pro Wallet helfen.
- **Gib dem Inhaber eine Möglichkeit, Inhalte aus seiner Anwendung zu entfernen.** Das ist der beste Weg, nicht von einer Abstimmung des Netzes abzuhängen.

**In der Seite:**

- **Setz immer als Text ein** (`textContent`), nie als HTML. Was du liest, haben Unbekannte geschrieben.
- **Verkrafte Einträge mit `hidden: true` und `value: null`.**
- **Frag weder nach den 24 Wörtern noch nach dem Passwort.** Deine Seite braucht sie für nichts: Die Unterschrift geschieht im Fenster der Wallet. Eine Anwendung, die danach fragt, versucht, sie zu stehlen.
- **Prüf das Offensichtliche, bevor du um die Unterschrift bittest**, damit niemand eine Gebühr für einen Vorgang zahlt, der scheitern wird.

**Beim Veröffentlichen:**

- **Verwende eine eigene Wallet** zum Veröffentlichen, mit wenig Guthaben, eine andere als die, die deine Token verwahrt.
- **Bewahr ihren Schlüssel gut auf.** Wer ihn hat, kann eine neue Version deiner Anwendung veröffentlichen, mit anderer Logik, und das Guthaben bewegen, das die Anwendung hat.
- **Denk daran, dass deine Nutzer dir vertrauen.** Der Code ist öffentlich, und jeder kann ihn lesen, aber du kannst ihn ändern, wann du willst. Sag das, wenn deine Anwendung mit Zahlungen umgeht.

## Prüfliste vor dem Veröffentlichen

- Jede Funktion prüft Typ und Größe aller Daten, die sie erhält.
- Jede Berechtigung wird in der Logik mit `ctx.sender` geprüft.
- Es wird nichts Geheimes und nichts Persönliches gespeichert.
- Die Seite setzt die Daten als Text ein und verkraftet gesperrte Einträge.
- Kein Vorgang speichert viel, und keine Liste wächst in einem einzigen Schlüssel.
- Wenn die Anwendung kassiert, hast du den Fall getestet, in dem die Logik zurückweist, und gesehen, dass die Zahlung nicht stattfindet.
- Es stehen keine von Hand geschriebenen Zahlen von Einstellungen des Netzes im Code: Sie werden aus `wc.status()` gelesen.
- Sie bringt eine `app.json` mit Titel, Beschreibung und Icon mit.
- Du hast sie in einem lokalen Netz getestet, bevor du sie im laufenden Netz veröffentlichst.

**Weiter:** [Einen Knoten installieren und pflegen](24-operar-un-nodo.md)

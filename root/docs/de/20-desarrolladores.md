# Leitfaden für Entwickler: das Modell

**Für wen das ist:** für alle, die eine Webseite mit HTML und JavaScript bauen können und eine Anwendung im Netz veröffentlichen wollen.

**Was du vorher gelesen haben solltest:** [Was webchain ist](01-que-es.md). Wenn dich das Warum der Kosten interessiert, [Wie das Netz funktioniert](11-como-funciona.md).

Der Leitfaden hat vier Seiten:

1. **Das Modell** (diese): was eine Anwendung hier ist, was sie enthält und wie man sie testet.
2. [Die Logik](21-la-logica.md): der Code, den die Validatoren ausführen.
3. [Die Website, die Unterschrift und die API](22-la-web-y-la-api.md): die Seite, wie sie um eine Unterschrift bittet, die HTTP-API, Namen, Domains und Veröffentlichen.
4. [Ein vollständiges Beispiel, häufige Fehler und Prüfliste](23-ejemplo-y-buenas-practicas.md).

Außerdem gibt es eine kompakte Zusammenfassung auf Englisch, gedacht für KI-Agenten: [`llms.txt`](../llms.txt).

Die Beispiele aus dem Leitfaden der Website sind auf Englisch; die aus dem Ordner `examples/` des Repositorys (der Club, das Gästebuch) auf Spanisch, so wie sie dort stehen. Auf diesen Seiten sind „Anwendung“ und „Dienst“ dasselbe, ebenso „Vorgang“ und „Methode“.

## Fünf Wörter, bevor es losgeht

| Wort | Was es ist |
| --- | --- |
| **Datenspeicher** | Die Liste von Schlüssel-Wert-Paaren, in der eine Anwendung ihre Daten speichert. Er ist öffentlich. |
| **Kennung** | Die einer Anwendung beginnt mit `s`; die ihres Datenspeichers mit `d`. |
| **Inhaber** | Die Wallet, die die Anwendung veröffentlicht hat. |
| **Beleg** | Was das Netz zurückgibt, nachdem es einen Vorgang ausgeführt hat: ob er gelungen ist, das Ergebnis und was er gekostet hat. |
| **Kleinste Einheiten** | Beträge sind immer ganze Zahlen: 1 Token = 1.000.000 Einheiten. |

## Das Denkmodell

Wenn du bisher Websites mit einem Server dahinter gebaut hast, musst du drei Vorstellungen ändern.

**Es gibt keinen Server von dir.** Eine Anwendung ist eine Zip-Datei, die im Kontobuch des Netzes gespeichert wird. Sie enthält zwei Dinge:

- **Seiten**: HTML, CSS, JavaScript, Bilder. Die Knoten liefern sie unverändert an den Browser des Besuchers aus. Sie führen nichts von deiner Seite aus.
- **Logik** (optional): eine JavaScript-Datei mit den Regeln deiner Anwendung. Diese führen die Knoten sehr wohl aus, aber in einem geschlossenen Kasten: ohne Netzwerk, ohne Dateien, ohne eigene Uhr. Das Einzige, was sie tun kann, ist, im Datenspeicher deiner Anwendung zu lesen und zu schreiben und die Token zu bewegen, die die Anwendung hat.

**Es gibt keine Sitzungen und keine Benutzerkonten.** Wer deine Anwendung benutzt, weist sich mit seiner Wallet aus, die in allen Anwendungen dieselbe ist. Du speicherst weder Passwörter noch E-Mail-Adressen. Das Einzige, was dir das Netz garantiert, ist, **welche Wallet jeden Vorgang unterschrieben hat**, und darauf baut alles andere auf.

**Lesen und Schreiben sind sehr verschiedene Dinge.**

| | Lesen | Schreiben |
| --- | --- | --- |
| Wer es tut | Deine Seite, indem sie den Knoten fragt | Deine Logik, ausgeführt von allen Validatoren |
| Kostet | Nichts | Eine Gebühr, die zahlt, wer unterschreibt |
| Dauert | So lange wie eine Webanfrage | Bis der Block endgültig ist |
| Braucht eine Wallet | Nein | Ja |

Deine Seite kann nicht in den Datenspeicher schreiben. Sie kann nur im Namen dessen, der unterschreibt, verlangen, dass eine Funktion deiner Logik ausgeführt wird. Diese Funktion entscheidet.

Das macht die Daten verlässlich: Jeder kann deine Seite in seinem Browser verändern, aber niemand kann die Logik verändern, die die Validatoren ausführen, außer ihrem Inhaber, und nur durch Veröffentlichen einer neuen Version, die sichtbar bleibt.

**Alles ist öffentlich.** Den Datenspeicher kann jeder lesen. Speichere nichts Geheimes und nichts Persönliches.

## Was das Zip enthält

```
my-app/
  index.html      ← die Seite
  logic.js        ← die Regeln (optional)
  app.json        ← Titel, Beschreibung, Icon und Farbe (optional)
  app.js, style.css, logo.svg ...
```

- **`index.html`** ist das, was ausgeliefert wird, wenn jemand die Anwendung öffnet. Sie kann von allen Dateien begleitet werden, die sie braucht.
- **`logic.js`** enthält die Funktionen, die von außen verlangt werden können. Statt einer einzelnen Datei kannst du einen Ordner `logic/` mit mehreren `.js` verwenden: Sie werden in alphabetischer Reihenfolge der Namen zusammengefügt.
- **`app.json`** dient nur der Darstellung. Zulässig sind `title` (bis 40 Zeichen), `description` (bis 160), `icon` (eine Bilddatei aus dem Zip selbst) und `color` (`#rrggbb`). Alles ist optional.

Das Zip muss `index.html`, Logik oder beides mitbringen. Eine Anwendung kann nur Seite sein (eine statische Website) oder nur Logik (ein Dienst, den andere Websites oder Programme nutzen).

Grenzen des Zips: höchstens 500 Dateien; die maximale komprimierte Größe ist eine Einstellung des Netzes (im Moment {{param:maxZipKb}} KB); und es darf sich nicht auf mehr als das Zwanzigfache seiner komprimierten Größe (plus 1 MB) entpacken und nicht auf mehr als 64 MB insgesamt.

## Die kleinste Anwendung

Ein Zähler, den jeder hochzählen kann. Es sind zwei Dateien. Dieses Beispiel stammt aus dem Leitfaden, den die Website selbst mitbringt, und seine Logik wird in den automatischen Tests des Projekts ausgeführt.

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

Was geschieht, wenn jemand auf die Schaltfläche klickt:

1. Die Seite ruft `wc.request('add', { by: 1 })` auf.
2. Es öffnet sich ein Fenster der Wallet, das zum Knoten gehört und nicht zu deiner Anwendung. Die Person sieht, was von ihr verlangt wird, und unterschreibt.
3. Der Vorgang geht ans Netz. Ein Validator nimmt ihn in einen Block auf; alle führen `add({ by: 1 })` aus und prüfen, dass sie dasselbe Ergebnis erhalten.
4. Ist der Block endgültig, gibt `wc.request` den **Beleg** zurück: ob es gelungen ist, was deine Funktion zurückgegeben hat und wer unterschrieben hat.
5. Die Seite liest die Summe erneut.

## Sie auf deiner Maschine testen

Zum Entwickeln musst du keine Token des echten Netzes ausgeben. Du kannst auf deinem Computer ein vollständiges Netz mit einem einzigen Knoten starten, dessen Token alle dir gehören.

Voraussetzung: Node.js 22.7 oder neuer.

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain init            # ein neues Netz auf deiner Maschine; du wirst gebeten, ein Passwort zu wählen
webchain start           # öffnet http://localhost:8080
```

Danach, in dieser Reihenfolge:

**1. Veröffentliche deinen Ordner.** Öffne ein weiteres Terminal, geh in den Ordner `webchain` und wiederhol die Zeile mit dem `alias` (er gilt nur in dem Terminal, in dem er eingegeben wurde). Die Befehle, die unterschreiben, fragen dich nach dem Passwort, das du bei `init` gewählt hast. Die Anwendung antwortet bereits unter `http://localhost:8080/<identificador>/`; ihr einen Namen zu geben ist optional. Du kannst auch ohne Terminal veröffentlichen: Zieh auf `http://localhost:8080`, unter **Apps**, den Ordner hinein.

```sh
webchain deploy ../my-app                # gibt die Kennung der Anwendung aus (sie beginnt mit s)
webchain name rent my-app --days 30
webchain name point my-app s1f…          # die Kennung, die deploy ausgegeben hat
```

Die Befehle unterschreiben mit der Gründer-Wallet dieses lokalen Netzes, wenn du mit `--from` keine andere angibst.

**2. Hab im Browser eine Wallet mit Guthaben.** Ohne das öffnet sich beim Klick auf die Schaltfläche deiner Anwendung das Unterschriftsfenster, und es gibt nichts, womit man unterschreiben könnte. Im Terminal zeigt `webchain wallet export founder` den privaten Schlüssel der Gründer-Wallet. Klick auf `http://localhost:8080` auf **Ich habe schon eine → Einen privaten Schlüssel** und füg ihn ein. (Hat dieser Browser schon Wallets: Klick oben auf deine Wallet, um **Deine Wallets** zu öffnen, und benutz **Mit privatem Schlüssel hinzufügen**.)

**3. Öffne die Anwendung**: `http://localhost:8080/my-app/`, und klick auf die Schaltfläche.

**4. Ändere und veröffentliche erneut.** Jede Änderung, auch an der Seite oder den Stilen, ist eine neue Veröffentlichung:

```sh
webchain deploy ../my-app --update s1f…
```

Und du lädst neu. Die Daten, die die Anwendung bereits gespeichert hat, bleiben zwischen den Versionen erhalten.

Du kannst `index.html` zum Testen nicht direkt von der Festplatte öffnen: Die Seite importiert `/_/client.js`, das es nur gibt, wenn ein Knoten es ausliefert. Um am Layout zu arbeiten, ohne jedes Mal zu veröffentlichen, arbeite mit Testdaten und heb dir den Import für den Schluss auf.

## Deine Nutzer brauchen Token

Das ist die erste Frage aller, die bisher gewöhnliche Websites gebaut haben, und die Antwort bestimmt den Entwurf:

- **Lesen ist frei.** Wer deine Anwendung besucht, sieht sie vollständig, ohne Wallet und ohne Token.
- **Schreiben zahlt, wer unterschreibt.** Die Gebühr kommt immer aus der Wallet, die den Vorgang unterschreibt. Deine Anwendung kann sie nicht für ihre Nutzer zahlen.
- **Wer keine Wallet hat** und auf eine Schaltfläche klickt, die eine Unterschrift verlangt, sieht das Fenster des Netzes, das ihm sagt, dass er noch keine Wallet hat, mit einem Link, um sie zu erstellen.
- **Woher sie die Token bekommen:** von jemandem, der sie ihnen sendet. Du selbst kannst sie ihnen senden, und deine Logik kann mit `pay` aus dem Guthaben der Anwendung an eine Wallet zahlen. Der Token wird nicht verkauft: Es gibt ihn gratis für alle, die darum bitten, um das Netz auszuprobieren ([Erste Schritte](05-primeros-pasos.md)).

Entwirf in dem Wissen, dass die meisten deiner Besucher nur lesen werden.

**Wie viel es im laufenden Netz verbraucht, mit den heutigen Einstellungen:** Veröffentlichen kostet {{tokens:storagePerKb}} pro KB des Zips (der Zähler oben belegt weniger als 1 KB); ein Name mit 5 bis 7 Zeichen {{tokens:nameMid}} pro Tag; und jeder Klick auf die Schaltfläche in der Größenordnung von {{fee:300}}, wobei {{maxfee:app}} frei sein müssen. Zum Veröffentlichen müssen außerdem {{maxfee:transfer}} frei sein. Diese Zahlen sind die eines Vorgangs mit weniger als 1 KB; ab Version 5 des Protokolls verbraucht, wenn deine Anwendung in einem Vorgang viele Daten sendet, jedes weitere KB {{tokens:storagePerKb}} mehr.

**Wenn du einen Bundler verwendest** (Vite und Ähnliches), markier `/_/client.js` als extern: Der Knoten liefert es aus, und es darf nicht in dein Bundle gelangen.

## Was du wissen solltest, bevor du weitermachst

- **Der Code einer veröffentlichten Anwendung ist öffentlich** und steht mit seinem Hash im Kontobuch. Jeder kann prüfen, welchen Code genau das Netz ausführt.
- **Nur die Wallet, die eine Anwendung veröffentlicht hat, kann eine neue Version veröffentlichen.**
- **Es gibt keinen Vorgang, um eine Veröffentlichung zurückzunehmen.** Du kannst eine neue, inhaltsleere Version veröffentlichen und ihren Namen nicht mehr auf sie zeigen lassen, aber die früheren Versionen bleiben im Kontobuch. Die Knoten behalten das Zip der geltenden Version und das der vorherigen; von älteren behalten sie nur den Hash. Nimm das nicht als Löschung: Wer das Kontobuch vorher kopiert hat, kann sie noch haben.
- **Das Netz kann Inhalte sperren oder löschen.** Wer Stake hat, kann dafür stimmen, dass eine Anwendung oder ein Eintrag von ihr nicht mehr ausgeliefert wird, und in schweren Fällen, dass er gelöscht wird. Deine Anwendung muss das verkraften; erklärt wird es in [Die Website, die Unterschrift und die API](22-la-web-y-la-api.md). Das Warum steht in [Warum es das gibt und wofür es steht](10-valores.md).
- **Die Einstellungen des Netzes ändern sich.** Die Gebühren, die Preise und mehrere Grenzen kann eine Abstimmung ändern. Schreib sie nicht von Hand in deinen Code: Lies sie vom Knoten (`wc.status()` gibt die geltenden in `params` zurück).
- **Es ist experimentelle Software.** Bau nichts darauf, dessen Verlust du dir nicht leisten kannst.

**Weiter:** [Die Logik](21-la-logica.md)

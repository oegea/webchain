# Validator sein

**Für wen das ist:** für alle, die verstehen wollen, was Validieren ist und was es bedeutet, einen Knoten zu betreiben.

**Was du vorher gelesen haben solltest:** [Wie man Token bekommt](03-como-se-obtienen.md), [Wie das Netz funktioniert](11-como-funciona.md) und [Verteilung und Governance](12-reparto-y-gobierno.md).

**Wie es heute ist:** Es werden keine Validatoren gesucht: Es gibt weder eine Ausschreibung noch veröffentlichte Bedingungen. Die validierenden Knoten gehören dem Autor und Personen, die er persönlich kennt, die Teil des Projekts sind und mit denen er es besprochen hat. Das Protokoll ist offen: Jeder kann mit dem Programm, das frei ist, einen Knoten aufsetzen. Einen eigenen Knoten oder ein eigenes Netz aufzusetzen heißt nicht, Token oder Stake von diesem zu erhalten.

## Was Validieren ist

Ein Validator ist ein Knoten mit genug Stake auf seinen Namen. Er tut zwei Dinge:

- **Er schlägt Blöcke vor, wenn er an der Reihe ist.** Er nimmt ausstehende Vorgänge, führt sie aus und verbreitet den Block.
- **Er prüft und unterschreibt die Blöcke der anderen.** Er führt jeden vorgeschlagenen Block selbst aus und unterschreibt ihn nur, wenn er genau dasselbe Ergebnis erhält.

Ein Block ist endgültig, wenn Validatoren mit mehr als zwei Dritteln des validierenden Stakes ihn unterschreiben. Ist der Stake verteilt, entscheidet kein Validator allein. Am Anfang ist das nicht so: Solange ein Knoten mehr als zwei Drittel des validierenden Stakes bündelt, genügen seine Unterschriften, um einen Block zu bestätigen, und ohne ihn bleibt das Netz stehen.

Einen Knoten zu betreiben und das Netz zu regieren sind verschiedene Dinge. Die Stimme hat, wer den Stake **einsetzt**, nicht, wer die Maschine betreibt. Setzen andere Personen Stake bei deinem Knoten ein, stimmen sie mit dem Ihren ab.

## Was nötig ist

**Eine Maschine, die stabil eingeschaltet ist.** Für ein kleines Netz genügt eine bescheidene Maschine; das Projekt hat keine Zahlen zu Arbeitsspeicher oder Festplatte veröffentlicht. Beachte zwei aktuelle Grenzen: Beim Start führt der Knoten das gesamte Kontobuch erneut aus, und er hält den Verlauf im Arbeitsspeicher, der Bedarf wächst also mit der Nutzung.

**Node.js 22.7 oder neuer** und das Programm aus dem Repository.

**Eine stabile Verbindung und eine Webadresse, unter der die anderen dich erreichen.** Ein Knoten lauscht standardmäßig auf Port 8080. Für einen öffentlichen Knoten empfehlen sich eine Domain und eine sichere Verbindung (HTTPS): Das Programm beantragt und erneuert die Zertifikate von selbst (`webchain https tu-dominio.example`), sobald die Domain auf die Maschine zeigt. Dieser Befehl stellt den Knoten auf die Ports 80 und 443 um, die auf den meisten Systemen besondere Rechte verlangen: Bedenk das, wenn du ihn unter einem eigens dafür angelegten Benutzer ausführst.

**Stake.** Der Knoten validiert, wenn er das Minimum zusammenbringt: im Moment {{tokens:minStake}}. Einsetzen kann ihn der Betreiber, andere Personen oder eine Mischung. In diesem Netz setzt der Autor diesen Stake ein oder gibt ihn ab.

**Freies Guthaben in der Wallet des Knotens.** Der Knoten unterschreibt von sich aus die Überprüfung von Domains, die eine Gebühr verbraucht (eine doppelte Unterschrift zu melden ist gratis, solange es eine Strafe gibt). Mit den heutigen Einstellungen genügt sehr wenig: Für jede Überprüfung müssen {{maxfee:transfer}} frei sein. Dieses Guthaben sendet an die Adresse des Knotens, wer ihn betreibt, oder irgendjemand sonst; dafür genügt, was das Netz mit **Tokens anfordern** ausgibt.

**Zeit und Lust, ihn zu pflegen.** Es ist ein experimentelles Programm: Man wird aktualisieren, nachsehen, was der Knoten protokolliert, und reagieren müssen, wenn etwas ausfällt.

## Was du erhältst

- **Was von den Gebühren der Blöcke, die du vorschlägst, nicht vernichtet wird** (im Moment werden {{param:burnPct}} % vernichtet). Es kommt in der Wallet des Knotens an. Du schlägst im Verhältnis zum Stake deines Knotens vor.
- **Den Ertrag des Stakes, den du selbst eingesetzt hast**, zu dem Prozentsatz, den eine Einstellung festlegt (im Moment {{pct:rewardBps}} % im Jahr), solange dein Knoten validiert und unterschreibt. Der Ertrag des Stakes, den andere bei dir einsetzen, gehört ihnen.
- **Stimme**, im Verhältnis zu deinem eigenen Stake.

Was man hier erhält, ist Gewicht im Netz und Spielraum, es zu nutzen, kein Geld. Mit den heutigen Einstellungen reicht der Ertrag des Stakes eines Validators, um das Netz bequem zu nutzen.

## Was du riskierst

**Der abgegebene Stake.** Gibt der Autor jemandem Stake ab, tut er das ohne Gegenleistung, und wer ihn erhält, entscheidet, was er damit tut. Der abgegebene Token kann eine technische Einschränkung tragen („Pflicht-Stake“ bis zu einem Datum): Sie ist eine Eigenschaft dieser Token. Mit ihr lassen sie sich bis zum Datum nicht aus dem Stake nehmen, wohl aber zu einem anderen Knoten verschieben (das Verschobene bleibt eine Frist lang „unterwegs“, bevor es erneut verschoben werden kann). Solange sie bei einem ausgeschalteten Knoten liegen, zählen sie für die zwei Drittel, unterschreiben nicht und bringen keinen Ertrag.

**Die doppelte Unterschrift.** Unterschreibt dein Knoten im selben Versuch zwei verschiedene Fassungen desselben Blocks, kann jeder die beiden Unterschriften als Beweis vorlegen, und ein Teil des Stakes des Knotens wird vernichtet (im Moment {{param:slashPct}} %): von deinem **und von dem derer, die ihn bei dir eingesetzt haben**. Böser Wille ist dafür nicht nötig. Die üblichen Ursachen sind Unachtsamkeiten:

- zwei Knoten mit demselben Schlüssel (`node.json`) zu starten;
- auf einem laufenden Validator eine alte Kopie der Unterschriftendatei des Knotens (`votes.log`, im Verzeichnis des Knotens) wiederherzustellen.

**Die Inaktivität.** Unterschreibt dein Knoten nicht, gibt es keine Strafe, und niemand schließt ihn aus. Solange er aber nicht unterschreibt, bringt sein Stake keinen Ertrag, du schlägst keine Blöcke vor, und die Website weist die, die bei dir Stake eingesetzt haben, darauf hin, dass ihr Teil keinen Ertrag bringt. Sie können ihn jederzeit zu einem anderen Knoten mitnehmen.

Außerdem gibt es eine Wirkung auf alle: Der Stake eines ausgefallenen Knotens zählt weiter für die zwei Drittel, die nötig sind. Bei genügend ausgefallenen Knoten bleibt das Netz stehen.

**Der Schlüssel des Knotens.** Er muss auf der Maschine liegen, weil der Knoten mit ihm unterschreibt. Gelangt er nach außen, kann jemand im Namen deines Knotens unterschreiben und eine Strafe auslösen.

**Die automatische Aktualisierung.** Lässt du sie eingeschaltet (das ist sie standardmäßig), führt, wer die veröffentlichende Wallet kontrolliert, Code auf deiner Maschine aus. Lies das vorher in [Wie es funktioniert](11-como-funciona.md) nach, und führ den Knoten unter einem eigens dafür angelegten Systembenutzer aus.

**Deine Verantwortung.** Das ist das ernsteste Risiko für eine reale Person. Wer einen Knoten betreibt, liefert von seiner Maschine aus, was das Netz beherbergt, und haftet dafür nach dem Recht des Ortes, an dem er lebt. Dafür hast du zwei Werkzeuge:

- **Einen Inhalt bei deinem Knoten blockieren**, du allein. Das geschieht, indem du den Inhalt in die Liste `block` der Datei `config.json` des Knotens einträgst, in einer dieser Formen: `service:<identificador de la aplicación>`, `record:<almacén>:<clave>`, `name:<nombre>`, `domain:<dominio>` oder `tx:<huella de la operación>`. Der Knoten liest diese Liste beim Start (er muss neu gestartet werden, damit die Änderung wirkt) und zeigt sie öffentlich.
- **Deine Erklärung veröffentlichen**: nach welchem Recht du arbeitest, wozu du dich verpflichtest und wie man dich auf einen Inhalt hinweist. Sie erscheint am Anfang der Seite **Rechtliches** für alle, die über deinen Knoten hereinkommen. Veröffentlicht wird sie von derselben Seite aus mit der Wallet des Knotens oder mit `webchain statement fichero.txt`. Das kann ein Knoten tun, der mindestens einen Block vorgeschlagen hat.

Wie du erfährst, dass es etwas zu blockieren gibt: weil dich jemand über den Kontakt hinweist, den du veröffentlicht hast, oder weil eine Behörde es von dir verlangt. Das Programm überwacht den Inhalt nicht für dich.

## Wie man ihn aufsetzt, kurz gefasst

Die Datei `README.md` des Repositorys enthält die Schritt-für-Schritt-Anleitung. Die praktische Anleitung, Befehl für Befehl, steht in [Einen Knoten installieren und pflegen](24-operar-un-nodo.md). In groben Zügen:

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain join https://un-nodo-de-la-red.example --url https://tu-nodo.example
webchain start
```

`join` bittet dich, ein Passwort zu wählen (es schützt den Schlüssel des Knotens auf der Festplatte), und zeigt dir **die Adresse des Knotens**. Der Knoten lädt das Kontobuch herunter, prüft es, indem er es erneut ausführt, und beginnt auszuliefern. Damit er validiert, muss jemand bei dieser Adresse Stake einsetzen, bis das Minimum erreicht ist.

Für einen stabilen Knoten lass ihn vom System starten (die `README.md` bringt ein Beispiel mit). Bedenk, dass ein Knoten, der startet, ohne dass jemand davorsitzt, sein Passwort von irgendwoher braucht, und die Schlüssel sind dann so sicher wie dieser Ort.

## Wie man ihn pflegt

- **Aktualisieren.** Standardmäßig aktualisiert sich der Knoten selbst mit dem, was die ermächtigte Wallet veröffentlicht. Ansehen und ändern kannst du das mit `webchain autoupdate status`, `off` und `on`. Von Hand: `git pull && npm ci` und `webchain restart`.
- **Protokollversionen haben einen Termin.** Wird eine angenommen, muss dein Knoten vor dem Zeitpunkt aktualisiert sein, zu dem sie in Kraft tritt: im Moment {{param:protocolHours}} Stunden nach der Annahme (beträgt diese Frist 0, sofort). Sonst hält er von selbst an, bis du ihn aktualisierst.
- **Kopien.** Bewahr eine Kopie des Verzeichnisses des Knotens auf, aber **stell auf einem laufenden Validator niemals eine alte Unterschriftendatei wieder her**: Er könnte etwas erneut unterschreiben, das er schon unterschrieben hat.
- **Nachsehen.** `webchain status` zeigt die Nummer des letzten Blocks und wie viele Validatoren und bekannte Knoten es gibt; `webchain logs`, was der Knoten protokolliert. In der Website zeigt **Netz**, ob dein Knoten unterschreibt.
- **Das Risiko verteilen.** Stell nicht mehrere Validatoren auf dieselbe Maschine oder zum selben Anbieter.

## Die aktuelle Phase

Es ist ein persönliches Projekt. Das Netz begann mit einem Knoten, dem des Autors. Es werden keine Validatoren gesucht: Es gibt weder eine Ausschreibung noch veröffentlichte Bedingungen. Die validierenden Knoten gehören dem Autor und Personen, die er persönlich kennt, die Teil des Projekts sind und mit denen er es besprochen hat. Das Protokoll ist offen: Jeder kann mit dem Programm, das frei ist, einen Knoten aufsetzen. Die Governance des Netzes zu verteilen bleibt ein Ziel, und das geschieht auf diesem Weg: indem Stake an Personen abgegeben wird, die der Autor kennt.

Um dem Autor zu schreiben: per E-Mail an `imoriol@duck.com` oder auf `https://github.com/oegea/webchain` (Letzteres ist öffentlich).

**Weiter:** [Sicherheit des Projekts](14-seguridad-del-proyecto.md)

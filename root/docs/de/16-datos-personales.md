# Personenbezogene Daten: was öffentlich ist, was du nicht schreiben solltest und wie man die Sperrung von etwas beantragt

**Für wen das ist:** für alle, die das Netz benutzen oder eine Anwendung darin veröffentlichen, und für alle, die im Netz eine eigene Angabe gefunden haben, die dort nicht stehen sollte.

**Was du vorher gelesen haben solltest:** [Was webchain ist](01-que-es.md) und [Sicherheit in der Praxis](04-seguridad-practica.md). Die Seite **Rechtliches** der Website (in der Fußzeile aller Seiten) erklärt mit ihren Fundstellen, wie der Autor die Einordnung des Netzes in die Datenschutz-Grundverordnung (DSGVO) versteht.

## Zuerst: Was du im Netz schreibst, ist öffentlich

Alles, was im Netz gespeichert wird, kann jeder lesen, und es wird auf die Knoten verschiedener Personen kopiert. Es gibt keine privaten Nachrichten und keine Daten „nur für meine Kontakte“.

Deshalb die wichtigste Bitte dieser Seite:

- **Schreib keine personenbezogenen Daten ins Netz**: weder eigene, die du nicht öffentlich sehen willst, noch die anderer Personen. Ein Vor- und Nachname, eine Telefonnummer, eine Anschrift, ein Ausweis, ein Foto von jemandem, Gesundheitsdaten: Nichts davon sollte hineingelangen.
- **Wenn du eine Anwendung veröffentlichst, entwirf sie nicht so, dass die Leute personenbezogene Daten hineinschreiben.** Der Autor geht davon aus, dass, wer entscheidet, dass eine personenbezogene Angabe ins Netz geschrieben wird, auch für ihre Veröffentlichung haftet.

Daten einer anderen Person ohne ihre Erlaubnis zu veröffentlichen ist keine Privatangelegenheit von dir: Das Recht behandelt es in der Regel als eine Datenverarbeitung, für die du haftest.

Diese Bitte ist die Maßnahme, die schützt. Wie weiter unten zu sehen ist, lässt sich mit einer bereits geschriebenen Angabe nachträglich nur begrenzt etwas tun.

## Was das Netz speichert und was nicht

| | Wird es gespeichert? | Wer sieht es? |
| --- | --- | --- |
| Deine Schlüssel und deine 24 Wörter | Das Netz erhält und speichert sie nicht: Sie liegen in deinem Browser, mit deinem Passwort verschlüsselt, solange die Wallet gesperrt ist | Niemand sonst, wenn der Knoten, über den du hereinkommst, ehrlich ist ([Sicherheit in der Praxis](04-seguridad-practica.md)) |
| Dein Name, deine E-Mail-Adresse oder Telefonnummer | Das Netz verlangt und speichert sie nicht | — |
| Tracking- oder Analyse-Cookies | Werden nicht verwendet | — |
| Die Netzwerkadresse (IP), von der aus du dich verbindest | Das Programm des Knotens speichert sie nicht auf der Festplatte und führt kein Besuchsprotokoll; es hält sie im Arbeitsspeicher, solange deine Verbindung dauert, und, um Missbrauch zu begrenzen, einige Sekunden lang und umgewandelt. Was die Maschine oder der Anbieter des Betreibers des Knotens tut, hängt nicht vom Programm ab | Der Knoten, über den du hereinkommst, kennt sie, solange er dich bedient, wie jede Website |
| Die Wallet-Adressen und die Token-Bewegungen | Ja, immer | Jeder |
| Namen, Domains und die Texte der Vorgänge des Netzes selbst (die Begründung eines Antrags, ein Vorschlag, die Erklärung des Betreibers eines Knotens) | Ja. Sie lassen sich sperren, aber nicht löschen | Jeder, solange sie nicht gesperrt sind |
| Die Anwendungen und was in sie geschrieben wird | Ja, solange das Netz es nicht löscht | Jeder, solange es nicht gesperrt ist |

Eine Wallet-Adresse sagt nicht, wer du bist. Aber alles, was du mit ihr tust, bleibt mit dieser Adresse verbunden und sichtbar: Wer sie mit dir in Verbindung bringt, kann ihre gesamte Aktivität sehen. Bittest du über einen Kanal um Token, auf dem man dich kennt, stellst du diese Verbindung gegenüber dem, der sie dir sendet, selbst her.

Die gehosteten Anwendungen laufen getrennt von deiner Wallet, aber diese Trennung verhindert nicht, dass eine Anwendung dich zu einer anderen Website führt oder dir ein externes Formular öffnet: Das erklärt [Sicherheit in der Praxis](04-seguridad-practica.md).

## Wenn im Netz eine Angabe von dir steht, die dort nicht stehen sollte

Du kannst beantragen, dass sie nicht mehr angezeigt wird. Es gibt drei Wege. Keiner hängt von einer Firma ab. **Am Anfang hängen alle drei in der Praxis von einer Person ab, dem Autor**, der den ersten Knoten betreibt und fast den gesamten Stake hat ([Warum es das gibt und wofür es steht](10-valores.md)).

**1. Dem Betreiber des Knotens schreiben, über den du es gesehen hast.** Er kann dafür sorgen, dass sein Knoten einen Inhalt nicht mehr anzeigt, ohne auf jemanden zu warten (er muss ihn in eine Liste eintragen und den Knoten neu starten). Hat er seine Erklärung veröffentlicht, steht sie am Anfang der Seite **Rechtliches** dieses Knotens und sagt, wie man ihn erreicht. Wenn nicht, schreib dem Autor. **Das ist der Weg, wenn du weder Wallet noch Token hast.**

**2. Die Sperrung im gesamten Netz beantragen.** Das geschieht von der Detailseite des Inhalts aus: Such ihn (unter **Netz → Sperrungen** führt die Schaltfläche **Sperrung beantragen** zur Suche), öffne seine Detailseite und klick auf **Sperrung dieser App beantragen** (oder **dieses Eintrags**, oder **des Inhalts dieses Vorgangs**, oder **dieser Domain**). Nötig sind:

- eine Wallet;
- Token für die Kaution (im Moment {{tokens:reportDeposit}}) und für die Gebühr des Vorgangs;
- einen Grund zu wählen („Personenbezogene Daten“ ist einer) und ihn schriftlich zu erläutern. **Diese Erläuterung bleibt für immer für alle sichtbar: Wiederhol darin nicht die Angabe, die du sperren lassen willst.**

Die Anträge sind unter **Netz → Sperrungen** zu sehen, und dort wird über sie abgestimmt. Nimmt sie an, wer Stake hat, mit mehr als zwei Dritteln, zeigen alle Knoten diesen Inhalt nicht mehr an.

**3. Die Löschung.** Für die schweren Fälle erlauben die Regeln, das, was eine Anwendung speichert, von der Festplatte aller Knoten zu entfernen, mit 80 % des Stakes. Vorschlagen kann das nur, wer genug Stake zum Vorschlagen hat.

Wie jeder Weg funktioniert, seine Mehrheiten und seine Fristen stehen in [Warum es das gibt und wofür es steht](10-valores.md) und in [Wie das Netz funktioniert](11-como-funciona.md).

## Was jedes davon wirklich erreicht

Das sollte man wissen, bevor man das Netz benutzt, nicht danach.

**Sperren (bei einem Knoten oder im gesamten Netz) nimmt den Inhalt aus der Website und aus den normalen Abfragen. Aus dem Kontobuch nimmt es ihn nicht.** Jeder Knoten übergibt das gesamte Kontobuch an jeden, der es anfordert; so bringen sich die Knoten gegenseitig auf den aktuellen Stand. Wer das Kontobuch herunterlädt, sieht das Gesperrte weiterhin.

**Löschen entfernt, was die Anwendungen speichern** (ihren Code, einen Eintrag, alle ihre Daten), von der Festplatte der Knoten. Es hat drei Grenzen:

- **Es erfasst weder Namen noch Domains noch die Texte der Vorgänge des Netzes selbst.** Diese lassen sich nur sperren.
- **Vom Gelöschten bleibt eine Spur:** welche Adresse es geschrieben hat, in welcher Anwendung, mit welchem Vorgang und wann, und ein Hash des Inhalts. Ein Hash ist eine Zahl, die aus dem Inhalt berechnet wird und nicht erlaubt, ihn wiederherzustellen; bei einer kurzen, erratbaren Angabe wie einer Telefonnummer oder einer Ausweisnummer kann aber, wer vermutet, wie sie lautete, sie gegen den Hash prüfen und bestätigen.
- **Es erfasst nicht die Kopien, die jemand vorher angefertigt hat**, und auch nicht, was ein Knoten mit einem veränderten Programm tut.

**Die Wallet-Adressen und die Token-Bewegungen lassen sich nicht löschen.** Sie sind die Buchführung des Netzes.

**Nichts davon geschieht sofort.** Wer einen Knoten betreibt, muss ihn neu starten, und die Abstimmung des Netzes hat ihre Frist (es sei denn, wer entscheidet, hat allein die Mehrheit).

Das ist eine Grenze dieser Technik. Deshalb schützt vor allem, die Angabe gar nicht erst zu schreiben.

## Wie sich das in die DSGVO einfügt

Was folgt, ist die Position des Autors, begründet auf der Seite Rechtliches mit den Urteilen und Leitlinien, auf die sie sich stützt. Es ist keine Entscheidung: Kein Gericht und keine Behörde hat sich zu diesem Netz geäußert.

- **Datenminimierung und Datenschutz durch Technikgestaltung.** Das Netz ist so gebaut, dass es keine personenbezogenen Daten braucht, und das Programm des Knotens bewahrt keine IP-Adressen auf der Festplatte auf.
- **Wer wofür haftet.** Der Autor geht davon aus, dass, wer eine personenbezogene Angabe ins Netz schreibt, über diese Verarbeitung entscheidet und für sie haftet. Wer einen Knoten betreibt, bewahrt eine Kopie des Veröffentlichten auf und liefert sie aus, ohne es auszuwählen oder zu kennen, und haftet für das, was er entscheidet: Deshalb kann er einen Inhalt bei seinem Knoten nicht mehr anzeigen und veröffentlichen, wie man ihn darauf hinweist.
- **Recht auf Löschung.** Hier fügen sich diese Netze am schlechtesten in die Vorschrift ein, und die technische Unmöglichkeit taugt nicht als Entschuldigung. Hier wird ihm auf drei Arten entsprochen: indem keine Daten verlangt werden, indem etwas nicht mehr angezeigt wird (bei einem Knoten oder im gesamten Netz) und indem gelöscht wird, mit den oben genannten Grenzen.

Was diese Seite **nicht** behauptet: dass es eine Entscheidung gäbe, die dieses Netz für mit der DSGVO vereinbar erklärt. Die europäischen Behörden raten davon ab, personenbezogene Daten in Netzen dieser Art zu speichern; das ist der Grund für die Bitte, mit der diese Seite beginnt.

## An wen du dich wendest

- **Um ein Recht an deinen Daten auszuüben oder ohne Wallet auf einen Inhalt hinzuweisen:** an den Betreiber des Knotens, über den du zugreifst, wenn er seine Erklärung auf der Seite **Rechtliches** veröffentlicht hat; wenn nicht, an den Autor.
- **Um die Sperrung im gesamten Netz zu beantragen:** von der Detailseite des Inhalts aus, wie oben erklärt.
- **Um dem Autor zu schreiben:** über [das Repository des Projekts auf GitHub](https://github.com/oegea/webchain) (es ist öffentlich: Schreib die Angabe dort nicht hinein) oder per E-Mail an [imoriol@duck.com](mailto:imoriol@duck.com).

**Weiter:** [Leitfaden für Entwickler](20-desarrolladores.md)

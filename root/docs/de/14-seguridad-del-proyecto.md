# Sicherheit des Projekts: wie es auf die Probe gestellt wurde und wie man einen Fehler meldet

**Für wen das ist:** für alle, die wissen wollen, wie weit sie dem Programm vertrauen können, und für alle, die einen Fehler gefunden haben und ihn melden wollen.

**Was du vorher gelesen haben solltest:** [Wie das Netz funktioniert](11-como-funciona.md).

## Die Methode: unabhängige Angriffsrunden

Wer ein Programm schreibt, testet, was ihm einfällt. Ein Angreifer testet, was dem, der es geschrieben hat, nicht eingefallen ist. Deshalb genügen eigene Tests nicht.

Die Methode, der hier gefolgt wurde, besteht darin, **Angriffsrunden** zu wiederholen. In jeder Runde erhält ein Prüfer, der den Code nicht geschrieben hat und die früheren Korrekturen nur aus den Dokumenten kennt, einen Auftrag: das Netz zu brechen und es zu beweisen. Es ist gut zu sagen, was dieser Prüfer ist: in der Praxis **in jeder Runde ein neuer Agent mit künstlicher Intelligenz**, ohne Erinnerung an die vorigen. Es ist keine Prüfung durch eine spezialisierte Firma oder eine externe Person.

Jede Runde folgt denselben Schritten:

1. Der Code wird für die Dauer der Runde eingefroren. Der Prüfer arbeitet nur lesend, startet seine eigenen Knoten und greift an.
2. Er liefert einen Bericht: jeden gefundenen Fehler, seine Schwere und das Skript, das ihn beweist (ein kleines Programm, das den Angriff Schritt für Schritt nachstellt). Er unterscheidet Bewiesenes von Vermutetem und sagt, was er nicht mehr testen konnte.
3. Jeder schwere Fehler wird nachgestellt, bevor er als gesichert gilt.
4. Er wird korrigiert, indem die eigentliche Ursache gesucht wird, nicht indem der konkrete Fall zugedeckt wird. Ist die grundlegende Lösung zu groß, wird das nicht kaschiert: Es wird als bekannte Grenze vermerkt.
5. Jeder korrigierte Fehler hinterlässt einen Test, der den Angriff nachstellt, und das Skript des Angreifers wird erneut gegen die Korrektur ausgeführt.
6. Es wird aufgeschrieben, was versagt hat, warum es sich missbrauchen ließ, warum es nicht früher gesehen wurde und wie es sich wiederholen kann. Und die nächste Runde wird gestartet, mit einem neuen Prüfer.

Als **schwer** gilt, was erlaubt, Token zu erzeugen oder zu vernichten, Token eines anderen zu stehlen oder einzufrieren, die Buchführung aus dem Gleichgewicht zu bringen, eine Frist zu umgehen, eine Abstimmung zu fälschen, das Netz oder einen Knoten mit geringem Aufwand anzuhalten, ehrliche Knoten unterschiedliche Ergebnisse berechnen zu lassen oder die Vorgänge anderer zu blockieren.

Neben den Runden hat das Projekt eine Reihe automatischer Tests, zu der ein echtes Netz aus vier Knoten gehört.

## Wie viele Runden es gab und was sie fanden

Als diese Seite geschrieben wurde (November 2026), dokumentierte das Repository **achtzehn Runden**. Was dabei herauskam:

- **Die ersten Runden fanden schwere Fehler, einige davon kritisch.** Darunter: einen Weg, Token aus dem Nichts zu erzeugen; mehrere Wege, das gesamte Netz ohne Stake und fast ohne Kosten anzuhalten; Fälle, in denen zwei ehrliche Knoten unterschiedliche Ergebnisse berechneten; und einen Weg, die Strafe für eine doppelte Unterschrift auszuhebeln.
- **Mehrere Runden brachen die Korrektur der vorigen Runde.** Das ist der unbequemste und der nützlichste Befund: Über eine lange Strecke fiel jede Korrektur, die darin bestand, eine Grenze anzuheben oder das beanstandete Feld zuzudecken, in der nächsten Runde. Gehalten haben die Korrekturen, die den Entwurf änderten.
- **Runde 11 war die erste ohne schwere Fehler. Runde 12, die das bestätigen sollte, bestätigte es nicht**: Sie fand eine Tür, die niemand angesehen hatte (die an einen Vorgang angehängte Datei), mit zwei kritischen Fehlern.
- **Runde 14 schloss die erste Version ab**, ohne schwere Fehler. Sie fand keinen Weg, auf dem jemand ohne Stake Token erzeugt oder stiehlt, das Netz anhält oder ins Kontobuch schreibt, ohne zu zahlen.
- **Die Runden 15 bis 18 deckten das später Hinzugefügte ab**: die verschlüsselten Schlüssel des Knotens, die Befehle zu seinem Betrieb, die App für den Ledger und die automatische Aktualisierung. Runde 15 fand drei schwere Probleme (zwei in den Werkzeugen für den Betreiber eines Knotens und eines in der Installation der Ledger-App, das den Computer des Nutzers betraf) und keines in dem, was das Gerät unterschreibt. Runde 16 fand, dass die Korrektur aus Runde 15 die Tür zu einer doppelten Unterschrift öffnete, und einen weiteren schweren Fehler in den Werkzeugen des Knotens. Runde 17 fand zwei weitere schwere Fehler in jüngeren Korrekturen: Die Sperre, die verhindert, denselben Knoten zweimal zu starten, hatte weiterhin eine Lücke, und der Ledger konnte einen Vorschlag unterschreiben und dabei eine Angabe mit Wirkung anders anzeigen. Beide wurden korrigiert. Bei der automatischen Aktualisierung fand Runde 17 nichts Schwerwiegendes, arbeitete aber zu einem guten Teil durch Lesen des Codes, was einer Bestätigung nicht gleichkommt. Runde 18, nun mit Ausführung, fand darin ebenfalls nichts Schwerwiegendes.

Die Fehler lassen sich in sieben Familien einteilen, die das Projekt jetzt als Prüfliste verwendet:

1. Einer Angabe vertrauen, die der Gegner wählt.
2. Einem Dritten etwas ohne seine Zustimmung aufzwingen.
3. Den Rechenaufwand als Waffe benutzen: dafür sorgen, dass der Vorgang eines anderen sein Limit ausschöpft.
4. Eine Sache reparieren und eine andere öffnen.
5. Einen abgeleiteten Wert beim Lesen korrigieren, nachdem das geändert wurde, wovon er abhängt.
6. Auf ein Problem hinweisen, statt es zu verhindern.
7. Einen Wert eines anderen Typs als des erwarteten annehmen.

Die Einzelheiten jeder Runde stehen in `docs/seguridad-lecciones.md`, die Methode in `COMO_PROBAR_SEGURIDAD.md` und das, was ungelöst bleibt, in `PENDIENTES.md`, alle drei im Repository.

## Was all das nicht garantiert

- **Es beweist nicht, dass keine Fehler mehr übrig sind.** Achtzehn Runden, von denen fast jede etwas gefunden hat, sagen vor allem, dass die nächste mehr finden kann. Das Kriterium, mit dem die erste Version abgeschlossen wurde, war nicht „null Fehler“, das nie erreicht wird, sondern dieses: eine Runde, in der es niemandem ohne Stake gelingt, zu stehlen, Token zu erzeugen, das Netz anzuhalten oder zu schreiben, ohne zu zahlen. Seitdem gilt die Regel, eine Runde zu machen, wenn sich der Kern, der Knoten, der Interpreter, der die Anwendungen ausführt, oder die Regeln ändern. Nicht alles Hinzugefügte hat sie schon gehabt.
- **Sie sagen nichts darüber, was tun kann, wer die Stake-Mehrheit hat.** Die Runden suchen, was jemand **ohne** diese Mehrheit tun kann. Was tun kann, wer sie hat (die Regeln ändern), ist kein Fehler: Es ist der Entwurf und in [Verteilung und Governance](12-reparto-y-gobierno.md) erklärt.
- **Es ist keine externe Prüfung.** Niemand außerhalb des Projekts hat den Code professionell geprüft.
- **Fast alles wurde auf einer einzigen Maschine getestet.** Es wurde nicht beobachtet, wie sich Maschinen unterschiedlicher Art verhalten, die dasselbe Kontobuch ausführen.
- **Es gibt keine echte Nutzung.** Ein Netz mit wenigen Personen zeigt nicht, was eines mit vielen zeigt.
- **Manche Bausteine sind weniger erprobt als andere.** Die automatische Aktualisierung ist der heikelste; die Ledger-App wurde auf einem einzigen physischen Gerät getestet; und der Betrachter, der diese Dokumentation anzeigt (der Konverter, der sie in eine Webseite umwandelt), und die letzten Änderungen der Website warten noch auf ihre Runde.
- **Es gibt bekannte, ungelöste Grenzen**, zusammengefasst in [Wie es funktioniert](11-como-funciona.md).

Die Schlussfolgerung des Projekts selbst lautet: experimentelle Software, vertretbar für ein kleines Netz, dessen Token heute keinen Geldwert haben, und nicht für echtes Geld.

## Wie man einen Sicherheitsfehler meldet

Wenn du etwas findest, das du für einen Sicherheitsfehler hältst, ist eine Meldung sehr willkommen.

**Wo.**

- Per E-Mail an `imoriol@duck.com`. Das ist der richtige Weg für Heikles, weil er privat ist.
- Über GitHub, im Repository `https://github.com/oegea/webchain`. Bedenk, dass alles, was du dort schreibst, öffentlich ist.

**Es ist willkommen, wenn du es nicht veröffentlichst, bevor du es meldest.** Erlaubt der Fehler, Schaden anzurichten (fremde Mittel zu bewegen, das Netz anzuhalten, etwas auf einem Knoten auszuführen), gibt eine erste private Nachricht Spielraum, ihn zu korrigieren, bevor jemand ihn ausnutzt. Das ist eine Bitte, keine Bedingung: Du entscheidest.

**Was in die Meldung gehört.**

- **Was du gefunden hast**, in ein oder zwei Sätzen, und welchen Teil es betrifft (den Knoten, die Regeln, die Website, die Ledger-App, die automatische Aktualisierung).
- **Was es zu tun erlaubt** und wer es tun könnte: Braucht man Stake? Was kostet es?
- **Wie man es nachstellt**: die Schritte und, falls du es hast, das Skript oder den genauen Vorgang.
- **Wo du es getestet hast**: in einem eigenen Netz auf deiner Maschine oder im laufenden Netz. Empfehlenswert ist Ersteres: Ein lokales Netz aufzusetzen ist eine Sache von zwei Befehlen (sie stehen im [Leitfaden für Entwickler](20-desarrolladores.md)), und so beeinträchtigst du niemanden.
- **Mit welcher Version** des Programms: der, die der Knoten anzeigt, oder der Kennung der Änderung im Repository.
- **Was du gesehen hast und was du nur vermutest.** Beides ist nützlich, aber es sollte unterschieden werden.
- Ob du bei der Korrektur genannt werden möchtest, und wie.

Gib keine personenbezogenen Daten Dritter und keine echten Schlüssel an.

Bedenk, dass das Projekt von einer Person gepflegt wird: Es gibt kein Bereitschaftsteam und kein Prämienprogramm, und die Antwort kann auf sich warten lassen.

Wenn du nicht einen Fehler des Programms melden willst, sondern **einen Inhalt**, der nicht im Netz stehen sollte, ist der Weg ein anderer: der Antrag auf Sperrung, erklärt in [Warum es das gibt und wofür es steht](10-valores.md).

**Weiter:** [Der Token und das Recht](15-el-token-y-la-ley.md)

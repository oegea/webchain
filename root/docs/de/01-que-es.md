# Was webchain ist

**Für wen das ist:** für alle, die neu dazukommen. Du musst weder programmieren können noch je eine Kryptowährung benutzt haben.

**Was du vorher gelesen haben solltest:** nichts. Das ist die erste Seite.

Wenn du das Netz nur benutzen willst, reicht es, bis „Wallet und Adresse“ zu lesen und dann zu [Erste Schritte](05-primeros-pasos.md) zu springen. Der Rest erklärt, wie es getragen wird und wer entscheidet.

## Das Ausgangsproblem

Wenn du eine Webseite öffnest, fordert dein Browser sie bei einem bestimmten Computer an, der irgendwo steht und jemandem gehört: fast immer einer Firma. Diese Firma speichert die Seite, speichert, was du dort schreibst, und entscheidet, was mit all dem geschieht. Sie kann die Bedingungen ändern, den Preis erhöhen, die Seite entfernen oder schließen. Böser Wille ist dafür nicht nötig: Es genügt, dass sie das Interesse verliert.

Für die meisten Dinge funktioniert das gut. Der Nachteil zeigt sich, wenn dir wichtig ist, **wer entscheidet**. Veröffentlichst du etwas auf dem Computer eines anderen, entscheidet der andere.

## Die Idee

webchain probiert eine andere Antwort aus: Die Seite soll nicht auf dem Computer einer einzigen Firma liegen, sondern auf den Computern mehrerer Personen zugleich, und diese Personen sollen sich einigen müssen, um etwas zu ändern.

Denk an eine Hausgemeinschaft, die ein Protokollbuch führt. Verwahrt es allein der Vorsitzende, muss man ihm vertrauen. Verwahrt jeder Nachbar eine identische Kopie und gilt ein neuer Eintrag nur, wenn eine breite Mehrheit ihn unterschreibt, muss man niemandem im Besonderen mehr vertrauen: Um das Buch zu fälschen, müsste man fast alle überzeugen.

Wie in einer Eigentümergemeinschaft wiegt außerdem nicht jede Unterschrift gleich viel: Sie wiegt nach dem Miteigentumsanteil. Auch hier gibt es einen solchen Anteil, und weiter unten wird erklärt, woher er kommt.

Das ist im Kern, was dieses Netz tut. Es ist für alle gedacht, die etwas Kleines veröffentlichen wollen – ein paar Notizen, eine Umfrage, das Schwarze Brett eines Vereins –, ohne von einer Plattform abzuhängen.

## Wohin du gehst und wie diese Dokumentation aufgebaut ist

**Das Netz benutzt man mit einem normalen Browser, unter einer Webadresse: {{site:url}}.** Das ist die Webadresse des Computers im Netz, von dem aus du dies gerade liest. Es gibt weitere, jeder mit seiner eigenen Webadresse, und alle zeigen dieselbe Website und dieselben Daten (außer dem, was jeder für sich beschlossen hat, bei sich nicht anzuzeigen).

Diese Dokumentation hat drei Teile:

- **Für Neueinsteiger**: was es ist, der Token, wie man an Token kommt, wie du auf deine Wallet aufpasst und die ersten Schritte.
- **Für alle, die das Projekt verstehen oder mittragen wollen**: Werte, Funktionsweise, Verteilung der Governance, Validator sein, Sicherheit, [der Token und das Recht](15-el-token-y-la-ley.md) und [personenbezogene Daten](16-datos-personales.md).
- **Für Entwickler**.

Wenn du nur noch eine weitere Seite liest, dann [Der Token](02-el-token.md).

## Warum es einen Token braucht

Stell dir ein offenes Netz vor, in dem Veröffentlichen nichts kostet. Es wäre sofort voll: Roboter, die pausenlos Müll veröffentlichen, und die Computer, die es tragen, überlastet. Irgendetwas muss begrenzen, wie viel jeder schreiben kann.

Ein System mit einem Eigentümer würde das mit Berechtigungen lösen: „Dir erlaube ich, so viel zu veröffentlichen.“ Das Programm dieses Netzes hat keinen Eigentümer, der Berechtigungen vergibt. Die Grenze ist etwas, das jede Person **besitzen, ausgeben und an eine andere weitergeben kann, ohne jemanden um Erlaubnis zu fragen**. Das ist der Token: eine Einheit, die misst, wie viel du das Netz nutzen kannst. Er funktioniert wie eine Mehrfahrtenkarte: Alles, was du schreibst, verbraucht ein wenig davon.

Am Anfang hat fast alle Token eine Person, der Autor, und deshalb muss man heute ihn darum bitten. In dem Maß, in dem er sie abgibt, wird es mehr Personen geben, die welche geben können.

Der Token dieses Netzes **ist kein Geld**. Der Autor verkauft ihn nicht: Um ihn von ihm zu bekommen, zahlst du keine Euro. Was er „wert“ ist, ist das, was er ermöglicht: das Netz zu nutzen und bei seinen Entscheidungen Gewicht zu haben.

## Die Begriffe, einer nach dem anderen

Jedes Wort baut auf den vorigen auf. Am Ende der Seite steht ein Glossar mit allen.

### Netz

Eine Gruppe miteinander verbundener Computer, die dasselbe Programm ausführen und über das Internet miteinander sprechen. Hier ist „das Netz“ diese Gruppe, keine Firma und kein Ort.

### Knoten

Jeder einzelne dieser Computer. Einen Knoten betreibt eine Person (oder eine Organisation), die beschlossen hat, das Programm des Netzes zu installieren und es eingeschaltet zu lassen. Alle Knoten speichern dasselbe und zeigen dasselbe, außer dem, was der Betreiber eines Knotens bei sich nicht anzeigen will (siehe [Warum es das gibt und wofür es steht](10-valores.md)).

*Beispiel:* Geht Anas Knoten aus, kommst du über die Webadresse von Luis’ Knoten herein und findest dasselbe Netz vor, mit denselben Daten und denselben Guthaben. (Deine Wallet, die gleich erklärt wird, ist in deinem Browser für jede Webadresse einzeln gespeichert: Auf Luis’ Knoten musst du sie erst mitbringen. Das erklärt [Sicherheit in der Praxis](04-seguridad-practica.md).)

### Kontobuch und Block

Das **Kontobuch** ist die geordnete Liste von allem, was im Netz geschehen ist: wer was an wen gesendet hat, wer was veröffentlicht hat, wer wie abgestimmt hat. Jeder Knoten verwahrt eine vollständige Kopie. Es wird Blatt für Blatt geschrieben, und diese Blätter heißen **Blöcke**: Ein Block ist eine Gruppe von Einträgen, die gemeinsam für gültig erklärt werden, und jeder hat seine Nummer. Weil jeder Block auf dem vorigen aufbaut, nennt man diese Struktur „Blockchain“ (Blockkette). In der Website siehst du es als **Kontobuch**.

Was im Kontobuch eingetragen wird, ist öffentlich: Jeder kann es lesen.

### Anwendung

Eine Webseite, die außerdem Daten im Netz speichert: ein Gästebuch, eine Umfrage, ein Schwarzes Brett, ein Blog. Veröffentlichen kann sie, wer will, und ausgeliefert werden sie von jedem Knoten. In der Website stehen sie unter **Apps**.

### Token

Die Einheit, die die Nutzung des Netzes misst, wie oben erklärt. Im Kontobuch ist er eine Zahl, die neben jeder Person vermerkt ist: „hat so und so viele“. In diesem Netz heißt er heute **{{token:name}}**, abgekürzt **{{token:symbol}}**. Er dient zwei Dingen: die **Gebühr** jedes Vorgangs zu decken und, in den **Stake** gelegt, beim Entscheiden Gewicht zu geben. Beides wird im Folgenden erklärt.

### Vorgang

Alles, was jemand ins Kontobuch eintragen lassen will. Token an eine andere Person zu senden ist ein Vorgang; eine Nachricht in einer Anwendung zu schreiben ist ein weiterer; über einen Vorschlag abzustimmen noch einer. Lesen ist kein Vorgang: Lesen ändert nichts, wird nicht eingetragen und verbraucht nichts.

### Gebühr

Die Token, die jeder Vorgang verbraucht. Sie ist keine Zahlung in Geld: Sie ist der Verbrauch der Mehrfahrtenkarte. Festgelegt wird sie durch Einstellungen des Netzes, und sie ist die Grenze, von der die Rede war: Wer das Kontobuch mit Müll füllen will, muss dafür Token ausgeben, und sie gehen ihm aus. Von jeder Gebühr wird der Teil vernichtet, den eine andere Einstellung festlegt (im Moment {{param:burnPct}} %), und der Rest geht an den Knoten, der den Block geschrieben hat. Das Warum steht in [Wie man sie bekommt](03-como-se-obtienen.md).

### Wallet und Adresse

Um einen Vorgang zu verlangen, musst du beweisen, dass du es bist. Hier gibt es keinen Benutzernamen und kein Passwort, die auf dem Computer einer Firma gespeichert sind: Es gibt eine **Wallet**, die im Grunde ein Geheimnis ist, das nur du hast (ihr **Schlüssel**). Aus diesem Schlüssel entsteht durch eine Berechnung deine **Adresse**: ein langer Text, der mit `w` beginnt und den du jedem geben kannst, so wie du deine Telefonnummer weitergibst, damit man dich anruft.

*Beispiel:* Die Adresse ist ein gläserner Briefkasten; der Schlüssel öffnet ihn. Jeder kann etwas einwerfen und jeder kann sehen, was darin liegt; herausnehmen kann nur, wer den Schlüssel hat.

In dieser Dokumentation ist „Adresse“ ohne Zusatz immer die einer Wallet. Die eines Knotens heißt „Webadresse“.

### Unterschreiben

Deinen Schlüssel benutzen, um einen Vorgang so zu kennzeichnen, dass jeder prüfen kann, dass du ihn verlangt hast, ohne dass jemand den Schlüssel zu sehen bekommt. Es entspricht deiner Unterschrift auf Papier, mit einem Unterschied: Ohne den Schlüssel lässt sie sich nicht nachahmen. Jeder Vorgang im Kontobuch ist unterschrieben. Auch die Knoten haben ihren Schlüssel, und mit ihm unterschreiben sie die Blöcke, die sie für gültig erklären.

### Stake

„Stake“ bedeutet ungefähr „das, was man aufs Spiel setzt“. **Stake einsetzen** heißt, eigene Token beiseitezulegen und sie als Rückhalt eines Knotens einzutragen, als würdest du sagen: „Ich stehe hinter diesem Knoten.“ Sie laufen weiter auf deinen Namen: Der Betreiber des Knotens kann sie nicht anrühren und entscheidet nicht mit ihnen. Solange sie aber dort liegen, kannst du sie nicht ausgeben, sie zurückzuholen kann eine Wartezeit erfordern (eine Einstellung legt sie fest), und du kannst einen Teil verlieren, wenn dieser Knoten betrügt (das wird etwas weiter unten erklärt).

Wozu? In diesem Netz muss einiges entschieden werden: welche Einträge gelten und nach welchen Regeln gearbeitet wird. Dafür muss man wissen, wie viel jeder Teilnehmer wiegt, und Personen kann das Netz nicht zählen (eine Person kann in einer Minute tausend Adressen anlegen). Es zählt Stake. **Der Stake ist der Miteigentumsanteil** der Hausgemeinschaft.

Solange der Knoten, hinter dem du stehst, seine Arbeit tut, erzeugt das Netz neue Token für dich, zu dem jährlichen Prozentsatz, den eine Einstellung festlegt (er kann null sein). Das nennt man **Ertrag**. Niemand zahlt ihn dir: Es sind Token, die es vorher nicht gab. Auf diese Weise erhält, wer das Netz trägt (indem er einen Knoten betreibt, der unterschreibt, oder hinter jemandem steht, der das tut), Token, mit denen er es weiter nutzen und von denen er anderen abgeben kann. Wer keinen Stake einsetzt, erhält ihn nicht. Er ist nicht der „Zins“ einer Geldanlage; der Unterschied wird in [Wie man sie bekommt](03-como-se-obtienen.md) in Ruhe erklärt.

### Validieren

Die Blöcke schreibt, reihum, einer der Knoten (man sagt, er **schlägt** ihn **vor**). Die anderen prüfen ihn: dass jeder Vorgang richtig unterschrieben ist, dass der Auftraggeber genug Guthaben hat, dass die Regeln eingehalten werden. Ist alles in Ordnung, unterschreiben sie ihn. Das nennt man **validieren**.

Nicht alle Knoten validieren: Es validieren die, die genug Stake als Rückhalt zusammenbringen, eingesetzt vom Betreiber des Knotens oder von anderen Personen. Diese Knoten nennt man **Validatoren**. Ein Block gilt als endgültig, wenn Validatoren ihn unterschreiben, die zusammen **mehr als zwei Drittel** des Stakes der Validatoren haben.

Warum zwei Drittel und nicht die Hälfte? Stell dir neun Nachbarn mit gleichem Anteil vor: Ein Block gilt mit sieben Unterschriften. Damit zwei verschiedene Fassungen von Block 57 gelten, bräuchte jede sieben Unterschriften, vierzehn insgesamt, und es gibt nur neun Nachbarn: Mindestens fünf müssten beide unterschrieben haben. Diese doppelten Unterschriften sind für alle sichtbar. Würde die Hälfte plus eins genügen (fünf von neun), gäbe es schon zwei gültige Blöcke 57, sobald ein einziger Nachbar beide unterschreibt.

Zwei verschiedene Fassungen desselben Blocks im selben Versuch zu unterschreiben ist **der Betrug**, den das Netz bestraft. Die beiden Unterschriften sind der Beweis. Dem Knoten, der das tut, wird ein Teil seines Stakes vernichtet, auch von dem, was andere Personen bei ihm eingesetzt haben. Wie viel, legt eine Einstellung fest. („Versuch“ ist jedes Mal, wenn ein Validator an der Reihe ist, diesen Block vorzuschlagen; scheitert er, ist ein anderer dran.)

Diese Art zu entscheiden, wer validiert, nennt man „Proof of Stake“ (auf Deutsch etwa *Beteiligungsnachweis*).

**Und was verliert man, wenn der Token keinen Preis hat?** Das, was der Token hier gibt: Spielraum, das Netz zu nutzen, und Gewicht bei seinen Entscheidungen. Geld steht nicht auf dem Spiel. Es ist gut zu sagen, was das bedeutet. In einem Netz, dessen Token gekauft und verkauft wird, heißt Stake verlieren Geld verlieren, und diese Angst bremst den, der validiert. Hier ist diese Bremse schwach. Die Strafe dient etwas anderem: dass der Betrug im Kontobuch bewiesen ist und den, der ihn begeht, genau das kostet, womit er ihn wiederholen könnte, sein Gewicht. Am Anfang validiert ein einziger Knoten, der des Autors, und das Netz beruht darauf, dass seine Nutzer ihm vertrauen. Kommen weitere Validatoren hinzu, werden es anfangs wenige Personen sein, die einander kennen. Der Stake dient heute dazu zu wissen, wie viel jeder wiegt.

**Falls du andere Netze dieser Art kennst:** Das hier ist eine Blockchain mit Proof of Stake. Es gibt kein Mining: Die Blöcke schreiben reihum die Knoten, die Stake haben. „Stake einsetzen“ ist das, was in anderen Netzen *Staking* oder Delegieren heißt, und der „Ertrag“ das, was man dort Belohnung nennt. Der Unterschied liegt nicht im Mechanismus, sondern in dem, was der Token ist.

### Abstimmen

Wie das Netz funktioniert (wie viel ein Vorgang verbraucht, nach welchen Regeln ein Block eingetragen wird) und welcher Inhalt nicht mehr angezeigt wird, legt keine Firma fest. Das wird durch **Abstimmung** entschieden: Jemand reicht einen Vorschlag ein, und jeder stimmt mit dem Gewicht seines Stakes darüber ab. Token, die du lose hältst, ohne sie einzusetzen, stimmen nicht ab. Über einen Vorschlag abzustimmen ist ein Vorgang wie jeder andere: Er verbraucht seine Gebühr und erzeugt keine Token.

## Was du hier liest, ist „wie es heute ist“

Dieses Netz kann sich ändern. Es ist gut zu wissen, was sich ändern kann, wer es ändert und wie, denn nicht alles ändert sich auf dieselbe Weise. Es gibt drei Schichten:

- **Die Einstellungen.** Zahlen: wie hoch eine Gebühr ist, wie viele Tage eine Frist dauert, welcher Teil jeder Gebühr vernichtet wird. Geändert werden sie durch eine Abstimmung, mit mehr als zwei Dritteln des gesamten Stakes, an jedem beliebigen Tag. Deshalb stehen diese Zahlen auf diesen Seiten nicht von Hand geschrieben: Die Website setzt den geltenden Wert ein, wenn du liest, und im Text steht „im Moment“ oder „heute“. Manche können null sein: Wären etwa die Gebühren null, gälte das über die Nutzungsgrenze Gesagte nicht mehr.
- **Die Regeln.** Wie der Stake funktioniert, welche Mehrheiten nötig sind, wie die Website selbst aussieht. Sie sind im Netz gespeichert, wie eine weitere Anwendung, und werden per Abstimmung als Ganzes ersetzt, mit mehr als zwei Dritteln. Wenn diese Dokumentation „die aktuellen Regeln“ sagt, meint sie diese Schicht.
- **Das Programm des Knotens.** Das, was jede Person auf ihrem Computer installiert: Es prüft die Unterschriften, führt die Blöcke aus und weist zurück, was nicht stimmt. Darüber wird nicht Version für Version abgestimmt. Installiert wird es vom Betreiber jedes Knotens. Abgestimmt wird nur über eines: Wenn eine neue Version ändert, wie ein Block berechnet wird, ab welchem Block alle sie anwenden.

Und noch ein Baustein, den man von Anfang an kennen sollte: **die veröffentlichende Wallet**. Damit die Knoten nicht von Hand aktualisiert werden müssen, können sie von selbst das Programm installieren, das eine bestimmte Wallet veröffentlicht, sofern eine Abstimmung sie dazu ermächtigt hat. Wer diese Wallet kontrolliert, entscheidet, welches Programm die Knoten ausführen, die sich selbst aktualisieren, ohne eine Abstimmung für jede Version. Das ist eine große Macht, eine andere als die, die der Stake gibt. Es gibt sie, weil sie in einem kleinen Netz der praktische Weg ist, die Knoten aktuell zu halten. In diesem Netz stellt sie der Autor; eine Abstimmung derer, die den Stake haben, kann sie entfernen, und jede Person, die einen Knoten betreibt, kann bei sich die automatische Aktualisierung abschalten. Das erklärt [Wie es funktioniert](11-como-funciona.md).

Es gibt in dieser Dokumentation eine vierte Art von Satz, die zu keiner Schicht gehört: **was der Autor über sich selbst sagt**. Sie wird als das dargestellt, was sie ist.

**Was sich durch Abstimmen nicht ändern lässt:** die Vergangenheit. Das Programm jedes Knotens prüft das gesamte Kontobuch erneut und weist jede Kopie zurück, in der eine bereits eingetragene Überweisung, Stimme oder Entscheidung fehlt oder verändert ist.

**Was sich durch Abstimmen sehr wohl ändern lässt:** alles andere, von da an. Wer mehr als zwei Drittel des Stakes zusammenbringt, kann neue Regeln beschließen, und neue Regeln können alles ändern: auch Token erzeugen oder ein Guthaben leeren. Es gibt keine technische Unmöglichkeit, die das verhindert. Was die anderen schützt, sind zwei Dinge: dass diese Mehrheit nötig ist und dass jede Änderung im Kontobuch steht, für jeden sichtbar. Der Schutz, der fehlt, ist, dass der Stake verteilt ist. Am Anfang ist er es nicht.

## Wer entscheidet

**Solange der Autor mehr als zwei Drittel des Stakes hat, entscheidet er.** Ein Vorschlag von ihm wird in dem Augenblick angenommen und angewandt, in dem er ihn einreicht. Es beginnt so, weil es einen ersten Validator braucht und jemanden, der die ersten Entscheidungen trifft, weil das Programm das Netz so anlegt, wenn man ihm nichts anderes vorgibt, und weil der Autor es so gewählt hat. Das ist eine Tatsache darüber, wie es beginnt.

Wie es zu jedem Zeitpunkt steht, muss man nicht glauben: In der Website zeigt der Bereich **Netz** jeden Knoten, wer bei ihm Stake eingesetzt hat und wie viel.

Es gibt keinen festen Plan, wie es weitergeht. Sagen lässt sich, wie es beginnt: mit wenig Nutzung, fast für den persönlichen Gebrauch, offen für Bekannte. Es kann so bleiben oder wachsen, wenn andere Personen als Validatoren dazukommen wollen. [Der Token](02-el-token.md) erklärt, was geschehen müsste, damit der Autor nicht mehr allein entscheidet, und rechnet es vor.

## Was anders gemacht wurde als in anderen Netzen dieser Art

- **Man kommt mit einem normalen Browser herein.** Es muss nichts installiert werden.
- **Die Wallet wird direkt in der Website erstellt**, in einer Minute.
- **Lesen ist frei.** Du kannst jede Anwendung ohne Wallet und ohne Token öffnen. Du brauchst sie nur für das, was eingetragen werden muss: senden, in einer Anwendung schreiben, veröffentlichen, über einen Vorschlag abstimmen.
- **Es gibt nichts zu kaufen.** Um die ersten Token bittet man: Das erklärt [Wie man sie bekommt](03-como-se-obtienen.md).
- **Das Netz beherbergt die ganze Website**, nicht nur die Guthaben: Auch die Seiten der Anwendungen stehen im Kontobuch.
- **Ein Inhalt kann nicht mehr angezeigt werden**, wenn die, die das Netz tragen, es so entscheiden. Das Warum steht in [Warum es das gibt und wofür es steht](10-valores.md).

## Was es nicht ist

**Es ist keine Geldanlage und kein Geschäft.** Für den Autor ist es ein persönliches Projekt, kein berufliches. Die Token, die er hat, gibt er, ohne etwas dafür zu verlangen; er verkauft sie nicht. Was er nicht kontrolliert, ist, was jeder mit den seinen tut: Der Token gehört dem, der ihn hat. Dass er „keinen Preis hat“, beschreibt die Gegenwart und ist kein Versprechen, denn es hängt nicht von ihm ab. [Der Token](02-el-token.md) erklärt das vollständig.

**Es ist keine Firma und kein Dienst mit Garantien.** Es ist ein technisches Experiment, dessen Programm jeder lesen und kopieren kann, erdacht und entwickelt von einer Person, Oriol Egea. Es kann ausfallen, sich ändern oder von vorn beginnen, und was darin gespeichert ist, auch die Token, kann verloren gehen.

**Es ist nicht anonym.** Deine Adresse trägt nicht deinen Namen, aber alles, was du mit ihr tust, ist öffentlich und bleibt mit ihr verbunden. Wer erfährt, dass diese Adresse dir gehört, sieht ihre gesamte Aktivität. Und der Knoten, über den du hereinkommst, sieht wie jede Website, von welchem Anschluss du kommst.

**Es ist nicht privat.** Was eine Anwendung im Netz speichert, kann jeder lesen.

**Es ist kein Netz, in dem „nichts entfernt werden kann“.** Die, die es tragen, können einen Inhalt nicht mehr anzeigen und ihn in schweren Fällen löschen.

Die Website hat außerdem eine Seite **Rechtliches** (in der Fußzeile aller Seiten) mit der Position des Autors zu Verantwortung und personenbezogenen Daten.

## Aktueller Stand

Es ist ein experimentelles Programm und ein kleines Netz. Es wurde mit Angriffsrunden auf die Probe gestellt (siehe [Sicherheit des Projekts](14-seguridad-del-proyecto.md)), aber keine externe Firma oder Person hat es geprüft, und fast alles wurde auf einer einzigen Maschine getestet. Vertrau ihm nichts an, dessen Verlust du dir nicht leisten kannst.

## Glossar

In der Reihenfolge, in der sie eingeführt wurden. Hat ein Wort zwei Verwendungen, werden beide genannt.

| Wort | Was es ist |
| --- | --- |
| **Netz** | Die Gruppe von Computern, die dasselbe Programm ausführen. |
| **Knoten** | Jeder einzelne dieser Computer. |
| **Webadresse** | Was du in den Browser eingibst, um über einen Knoten hereinzukommen. |
| **Kontobuch** | Die Liste von allem, was geschehen ist; alle Knoten verwahren sie. |
| **Block** | Ein nummeriertes Blatt des Kontobuchs. |
| **Anwendung** | Eine Webseite, die Daten im Netz speichert. |
| **Token** | Die Einheit, die die Nutzung des Netzes misst. Er ist kein Geld. |
| **Vorgang** | Alles, was man ins Kontobuch eintragen lässt. |
| **Gebühr** | Die Token, die ein Vorgang verbraucht. |
| **Wallet** | Dein Schlüssel und das, was er dir ermöglicht. Die Website nennt sie manchmal „Konto“: Das ist dasselbe. |
| **Schlüssel** | Das Geheimnis einer Wallet. Er ist kein Passwort, das du wählst; [Sicherheit in der Praxis](04-seguridad-practica.md) trennt die beiden Dinge. |
| **Adresse** | Der öffentliche Text, der mit `w` beginnt und eine Wallet kennzeichnet. |
| **Unterschreiben** | Etwas mit einem Schlüssel kennzeichnen. Du unterschreibst deine Vorgänge; die Validatoren unterschreiben die Blöcke, die sie für gültig erklären. |
| **Stake** | Eigene Token, die als Rückhalt eines Knotens beiseitegelegt sind. Sie geben Gewicht beim Entscheiden. |
| **Stake einsetzen** | Token in den Stake legen. Das Gegenteil ist, deinen Stake **zurückzuholen**. |
| **Ertrag** | Die neuen Token, die das Netz für den erzeugt, der Stake bei einem validierenden Knoten hat. Sie gehen in dein Guthaben über, wenn du sie **abholst**. |
| **Vorschlagen** | Zwei Verwendungen: Ein Validator schlägt einen Block vor (schreibt ihn); eine Person schlägt eine Änderung vor, damit darüber abgestimmt wird. |
| **Validieren** | Einen Block prüfen und unterschreiben. |
| **Validator** | Ein Knoten mit genug Stake, um zu validieren. |
| **Strafe** | Die Vernichtung eines Teils des Stakes eines Knotens, der doppelt unterschreibt. |
| **Abstimmen** | Über einen Vorschlag entscheiden, mit dem Gewicht des Stakes. |
| **Einstellungen** | Die Zahlen des Netzes. Sie werden per Abstimmung geändert, an jedem beliebigen Tag. |
| **Regeln** | Die Funktionsweise des Netzes und seiner Website. Sie werden per Abstimmung ersetzt. |
| **Programm des Knotens** | Das, was der Betreiber eines Knotens installiert. |
| **Veröffentlichende Wallet** | Die Wallet, die per Abstimmung ermächtigt ist, das Programm zu veröffentlichen, das die Knoten von selbst installieren. |
| **Einen Inhalt sperren** | Dass die Knoten ihn nicht mehr anzeigen. In dieser Dokumentation wird „sperren“ nur dafür verwendet; die Schaltfläche, mit der du in der Website Stake zurückholst, heißt dagegen **Abziehen**. |
| **Budget** | Die anfängliche Orientierung des Autors, wie die Token verteilt werden sollen. Es ist weder eine Regel noch ein Plan mit Terminen. |

**Weiter:** [Der Token](02-el-token.md)

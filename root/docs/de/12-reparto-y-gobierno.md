# Verteilung und Governance: wie das Netz in andere Hände überginge

**Für wen das ist:** für alle, die genau wissen wollen, wer entscheidet, was geschehen müsste, damit sich das ändert, und was bei jedem Schritt passiert.

**Was du vorher gelesen haben solltest:** [Der Token](02-el-token.md). Der Notstopp und die veröffentlichende Wallet, die hier erwähnt werden, sind in [Wie das Netz funktioniert](11-como-funciona.md) erklärt.

**Solange der Autor mehr als zwei Drittel des Stakes hat, entscheidet er.** So beginnt das Netz. Diese Seite erklärt, was jeder Anteil am Stake erlaubt und was sich ändern würde, wenn er verteilt würde. Sie sagt nicht voraus, dass es so kommt: Es gibt keinen Plan mit Terminen.

## Es zählt der Stake, nicht die Token

Wie viele Token es gibt, ist nur ein Maßstab. Entscheidend ist, **wie viel Stake es gibt und wem er gehört**. Lose Token in einer Wallet stimmen nicht ab.

Nach den aktuellen Regeln erlaubt jeder Anteil am Stake Folgendes. Bei den Abstimmungen wird er am gesamten Stake des Netzes gemessen:

| Anteil am Stake | Was er erlaubt |
| --- | --- |
| Ein Drittel oder mehr | **Sperren**: Ohne dich lässt sich nichts beschließen, was mehr als zwei Drittel verlangt. |
| Die Hälfte oder mehr | Einen **Notstopp** auslösen. |
| Mehr als zwei Drittel | **Entscheiden**: Einstellungen, Regeln, Protokollversionen, die veröffentlichende Wallet, Inhalte sperren. |
| 80 % oder mehr | Inhalte **löschen** und eine dringende Protokollversion beschließen. |

Diese Bruchteile sind Teil der Regeln, keine Einstellungen. Sie zu ändern verlangt, neue Regeln zu beschließen, was seinerseits mehr als zwei Drittel erfordert.

Zu den Einstellungen, über die diese Mehrheit entscheidet, gehören die beiden von **Tokens anfordern**: wie viel das Netz an Anfordernde ausgibt und alle wie viele Stunden (im Moment {{tokens:handoutAmount}} alle {{param:handoutHours}} Stunden; steht die Menge auf 0, gibt das Netz nichts aus). Was schon im Ausgabefonds liegt, lässt sich nicht zurückholen: Nach den aktuellen Regeln verlässt es ihn nur, indem es ausgegeben wird. Der Mechanismus steht in [Wie das Netz funktioniert](11-como-funciona.md).

Es gibt eine zweite, andere Schwelle: Um Blöcke zu bestätigen, sind mehr als zwei Drittel des Stakes **der Validatoren** nötig. Wer Validatoren betreibt, die zusammen ein Drittel oder mehr dieses Stakes haben, kann die Bestätigung von Blöcken anhalten, indem er nicht mehr unterschreibt. Diese Macht hat, wer die Knoten betreibt, nicht, wer den Stake eingesetzt hat.

## Was tun kann, wer mehr als zwei Drittel hat

Jede Regel ändern. Neue Regeln sind neuer Code und können von da an alles ändern: die Einstellungen, die Mehrheiten, wie Token erzeugt werden, und sogar das Guthaben einer Wallet oder eine bereits angenommene Abtretung. Es gibt keine technische Unmöglichkeit, die das verhindert.

Was er nicht kann, ist, es heimlich zu tun oder das bereits Geschehene zu ändern: Der Vorschlag, der Code der Regeln und die Stimmen stehen im Kontobuch, und die Vergangenheit des Kontobuchs wird nicht umgeschrieben.

Was die anderen schützt, sind also zwei Dinge: dass diese Mehrheit nötig ist und dass jede Änderung aufgeschrieben und sichtbar bleibt. Der Schutz, der fehlt, ist, dass der Stake verteilt ist, und am Anfang ist er es nicht.

## Wie es beginnt

Ein Netz entsteht mit all seinen Token in der Wallet dessen, der es anlegt. Das Programm legt, wenn man ihm nichts anderes vorgibt, nur das Minimum in den Stake, damit der erste Knoten validiert, und lässt den Rest frei. Solange der Stake so gering ist, würde es genügen, dass eine andere Person etwas mehr als das Doppelte einsetzt, damit sie entscheidet: Deshalb muss, wer ein Netz anlegt, das Seine einsetzen, bevor er verteilt.

Von da an gibt es keinen festen Plan. Es ist ein persönliches Projekt. Es werden keine Validatoren gesucht: Es gibt weder eine Ausschreibung noch veröffentlichte Bedingungen. Die validierenden Knoten gehören dem Autor und Personen, die er persönlich kennt, die Teil des Projekts sind und mit denen er es besprochen hat. Das Protokoll ist offen: Jeder kann mit dem Programm, das frei ist, einen Knoten aufsetzen. Die Governance des Netzes zu verteilen bleibt ein Ziel, und das geschieht auf diesem Weg: indem Stake an Personen abgegeben wird, die der Autor kennt.

## Das Budget und was es für die Kontrolle bedeuten würde

Das Budget steht in [Der Token](02-el-token.md), mit seiner Tabelle und der vollständigen Rechnung. Es ist die anfängliche Orientierung des Autors: weder eine Regel noch eine Verpflichtung noch ein Plan mit Terminen. Die Prozentsätze beziehen sich auf die Gesamtmenge der Token: 60 % für den Autor im Stake, 10 % Reserve, 3 % für den Fonds, aus dem die Token zum Ausprobieren des Netzes kommen, und 2 % frei für den Autor. Der Stake für Personen, die der Autor kennt, trägt keine Zahl.

Kurz gesagt: Der Autor **entscheidet weiter allein**, solange er mehr als zwei Drittel des Stakes hat, das heißt, solange der Stake aller anderen Personen zusammen nicht die Hälfte seines eigenen erreicht. Bei 60 Millionen von ihm im Stake müssten die anderen 30 Millionen zusammenbringen.

Drei Dinge, die in dieser Rechnung ins Gewicht fallen:

- **Die Reserve gehört dem Autor, und er verwaltet sie.** Ihre Token tragen jahrelang die Einschränkung „nicht überweisbar“: Er kann sie nicht vorzeitig ausgeben oder senden. Diese Einschränkung hindert nicht daran, sie als Stake einzusetzen, und dann stimmen sie mit ihm ab: Bei 70 Millionen im Stake müssten die anderen Personen 35 zusammenbringen.
- **Der Ertrag.** Der Stake bei einem Knoten, der validiert, erzeugt neue Token für den, der ihn einsetzt, zu dem Prozentsatz, den eine Einstellung festlegt (im Moment {{pct:rewardBps}} % im Jahr), und dieser Ertrag ist frei. Wer mehr Stake hat, erhält mehr. Setzt er ihn wieder ein, sinkt sein Anteil mit der Zeit nicht.
- **Die Gebühren.** Blöcke werden im Verhältnis zum Stake jedes Validators vorgeschlagen, sodass das, was von den Gebühren nicht vernichtet wird, vor allem an die Knoten mit dem meisten Stake geht.

**Der Stake, der an andere Personen abgegeben wird.** Er wird an Personen abgegeben, die der Autor persönlich kennt und die Teil des Projekts sind, im Gespräch mit ihnen. Es gibt weder eine Ausschreibung noch veröffentlichte Bedingungen oder Mengen. Wer ihn erhält, gibt nichts dafür und entscheidet, was er damit tut. Der abgegebene Token kann eine technische Einschränkung tragen („nicht überweisbar“ oder „Pflicht-Stake“ für eine Frist): Sie ist eine Eigenschaft dieser Token.

## Wie die Governance in andere Hände überginge

Es gibt keinen Akt der Übergabe. Der Mechanismus ist der übliche:

1. Der Autor gibt Token an eine andere Person ab, normalerweise als „Pflicht-Stake“ bis zu einem Datum und in mehreren Sendungen mit verschiedenen Daten.
2. Diese Person nimmt jede Abtretung an. Von diesem Augenblick an gehören diese Token ihr, liegen im Stake und stimmen mit ihr ab.
3. Das Kontobuch bildet es ab: Jeder kann sehen, wie viel Stake jede Adresse hat und welche Fristen ihn binden.

Zwei Eigenschaften der aktuellen Regeln geben dem Gewicht:

- **Es gibt keinen Vorgang, der eine angenommene Abtretung rückgängig macht.** Solange jemand mehr als zwei Drittel zusammenbringt, kann er diese Regeln ändern; je verteilter der Stake ist, desto mehr Zustimmung ist dafür nötig.
- **Der Autor kann sich dieselbe Einschränkung selbst auferlegen**, auf seine eigenen freien Token, die so bis zu einem Datum in den Stake gehen. (Was er bereits im Stake hat, müsste er vorher zurückholen und die Wartezeit abwarten.) Er verliert keine Stimme, kann sie aber nicht mehr aus dem Stake nehmen. Das hat einen Preis: Was eine Einschränkung trägt, kann er auch nicht abgeben, bis sie abläuft. Deshalb spricht das Budget von jährlichen Fälligkeiten: Jedes Jahr wird eine Tranche frei, die abgegeben werden kann.

Die Einschränkungen sind kein Mittel, die Kontrolle für immer zu behalten: Die Tranchen geben die Token nach und nach frei, und Stake abzugeben ist gerade der Weg, auf dem die Governance auf andere übergeht. Wozu sie sonst noch dienen, steht in [Der Token](02-el-token.md).

## Was geschähe, wenn der Autor nicht mehr als zwei Drittel hätte

**Bei den Abstimmungen:**

- Er könnte keinen Vorschlag mehr allein beschließen, der mehr als zwei Drittel verlangt: weder Einstellungen noch neue Regeln noch die Sperrung eines Inhalts noch einen Wechsel der veröffentlichenden Wallet. Er bräuchte die Ja-Stimmen anderer.
- Seine Vorschläge würden nicht mehr in dem Augenblick angewandt, in dem er sie einreicht.
- Solange er ein Drittel oder mehr behielte, **würde nichts ohne ihn beschlossen**: Er könnte weiterhin blockieren.
- Solange er die Hälfte oder mehr behielte, könnte er allein einen Notstopp auslösen.
- Erst wenn er unter ein Drittel fiele, könnten die anderen ohne ihn entscheiden, wenn sie untereinander mehr als zwei Drittel zusammenbringen.

Es gibt also einen mittleren Bereich, zwischen zwei Dritteln und einem Drittel, in dem niemand allein entscheidet und der Autor das Veto behält. Das ergibt sich aus der Rechnung.

**Bei dem, was nicht vom Stake abhängt:**

- **Die veröffentlichende Wallet.** Wer sie kontrolliert, veröffentlicht das Programm, das die Knoten mit automatischer Aktualisierung installieren (siehe [Wie es funktioniert](11-como-funciona.md)). Der Autor stellt sie. Ermächtigen und jederzeit wieder entfernen kann sie, wer den Stake hat: solange der Autor allein entscheidet, er; danach, wer mehr als zwei Drittel zusammenbringt. Jede Person, die einen Knoten betreibt, kann bei sich die automatische Aktualisierung abschalten.
- **Das Repository.** Der Code ist offen, und jeder kann ihn kopieren, aber das Referenz-Repository pflegt der Autor.

**Bei der Position des Autors.** Die Seite **Rechtliches** der Website sagt, dass der Autor, wenn er nicht mehr als zwei Drittel hat, nicht für das haftet, was das Netz entscheidet, weil er dann nichts mehr durchsetzen oder verhindern kann. Das Zweite ist nicht genau: Mit einem Drittel oder mehr kann er noch verhindern, und solange er die veröffentlichende Wallet kontrolliert, behält er diese andere Macht. Die Position des Autors zum Token und zur europäischen Vorschrift steht in [Der Token und das Recht](15-el-token-y-la-ley.md).

**Und das Netz könnte eine andere Richtung nehmen.** Das ist eine Hypothese, kein Plan: Mit verteilter Governance könnten andere Dinge entscheiden, die der Autor nicht entscheiden würde, einschließlich dessen, was mit dem Token geschieht. Erklärt ist das in [Der Token](02-el-token.md).

## Was diese Seite nicht zusichern kann

- Dass die Verteilung die des Budgets sein wird. Es ist eine anfängliche Orientierung.
- Wann jede Schwelle überschritten würde, oder ob sie überschritten wird. Es gibt keinen Zeitplan: Es werden keine Validatoren gesucht, und es hängt davon ab, was sich zeigt.
- Dass die Governance jemals verteilt wird. Das Netz kann klein bleiben.

Wie die Verteilung zu jedem Zeitpunkt aussieht, lässt sich dagegen sehen: unter **Netz** und im **Kontobuch**.

**Weiter:** [Validator sein](13-ser-validador.md)

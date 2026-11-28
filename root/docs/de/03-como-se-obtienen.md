# Wie man Token bekommt, wie sie entstehen und wie sie vernichtet werden

**Für wen das ist:** für alle, die wissen wollen, woher die Token kommen, wie man zu welchen kommt und wo sie am Ende landen.

**Was du vorher gelesen haben solltest:** [Was webchain ist](01-que-es.md) und [Der Token](02-el-token.md).

Auf dieser Seite stehen Zahlen, die **Einstellungen des Netzes** sind: Wer Stake hat, kann sie per Abstimmung ändern. Die Website setzt sie mit dem geltenden Wert ein, wenn du liest, und sie werden von „im Moment“ oder „heute“ begleitet. Wenn im Text „nach den aktuellen Regeln“ steht, geht es um etwas, das sich nur ändert, wenn neue Regeln beschlossen werden.

## 1. Wie man sie bekommt

Wenn du keinen einzigen Token hast, gibt es zwei Wege, an die ersten zu kommen: **sie beim Netz anfordern**, mit der Schaltfläche **Tokens anfordern**, oder **dass jemand sie dir sendet** (beide in Abschnitt 1.1). Wenn du schon welche hast, gibt es zwei Wege, mehr zu erhalten: **sie als Stake** bei einem Knoten **einsetzen** (1.2) oder **selbst einen Knoten betreiben, der validiert** (1.3). Keiner davon ist, sie zu kaufen.

### 1.1 Sie beim Netz anfordern oder von einer anderen Person erhalten

**Sie beim Netz anfordern.** Wer das Netz ausprobieren will, klickt in der Website auf **Tokens anfordern** und erhält sofort eine kleine Menge, dieselbe für jeden, der sie anfordert. Im Moment gibt das Netz {{tokens:handoutAmount}} aus, und zwar höchstens eine Ausgabe alle {{param:handoutHours}} Stunden für das ganze Netz; ist die Menge 0, gibt es nichts aus, und die Schaltfläche erscheint nicht. Das ist gratis und ohne Bedingungen: Anfordern kostet keine Gebühr, es werden keine Daten verlangt, und es wird keine Gegenleistung erwartet. Sie kommen aus einem Ausgabefonds, in den einzahlt, wer möchte. Wie das funktioniert, steht in [Der Token](02-el-token.md), Abschnitt „Token für alle, die das Netz ausprobieren“.

**Sie von einer anderen Person erhalten.** Jeder kann dir Token an deine Adresse senden. Es gibt zwei Formen:

- **Eine normale Sendung.** Sie kommt in deinem Guthaben an, und du kannst sie sofort verwenden. Du musst nichts tun.
- **Eine Sendung mit Einschränkung** („nicht überweisbar“ oder „Pflicht-Stake“, bis zu einem Datum). Sie wartet auf ihre Annahme: Sie gehört dir erst, wenn du sie annimmst. Du siehst sie auf der Website unter **Offene Abtretungen**, mit den Schaltflächen **Annehmen** und **Ablehnen**. Das erklärt [Der Token](02-el-token.md).

### 1.2 Deinen Stake bei einem Knoten einsetzen

Du kannst deine Token als Stake beim Knoten einer anderen Person einsetzen.

**Was das bedeutet.** Es heißt, öffentlich zu sagen: „Ich stehe mit dieser Menge hinter diesem Knoten.“ Die Token verlassen dein Guthaben und werden als Rückhalt dieses Knotens eingetragen, auf deinen Namen. Zwei wichtige Dinge:

- **Sie gehören weiterhin dir.** Der Betreiber des Knotens kann sie weder ausgeben noch bewegen noch für dich zurückholen. Er stimmt auch nicht für dich ab: Die Stimme dieses Stakes gehört dir.
- **Solange sie dort liegen, kannst du sie nicht ausgeben.** Um sie wieder zu verwenden, musst du sie zurückholen, und das dauert eine Frist.

**Warum das Netz einen Ertrag erzeugt.** Solange der Knoten, hinter dem du stehst, validiert und unterschreibt, erzeugt das Netz neue Token für dich. Auf diese Weise erhält, wer das Netz trägt (indem er einen Knoten betreibt, der unterschreibt, oder hinter jemandem steht, der das tut), Token, mit denen er es weiter nutzen und von denen er anderen abgeben kann. Mit den heutigen Einstellungen reicht das bequem, um es zu nutzen (das Beispiel am Ende rechnet es vor). Wer keinen Stake einsetzt, erhält ihn nicht.

**Er ist kein Zins.** Niemand zahlt ihn dir aus seinen Gewinnen: Es sind Token, die es vorher nicht gab, und sie werden für alle erzeugt, die Stake bei unterschreibenden Knoten haben, zum selben Prozentsatz. Denk an den Extremfall: Hätten alle ihre gesamten Token im Stake, bekämen alle im Verhältnis dasselbe, und niemand hätte gegenüber irgendwem etwas gewonnen. Was der Ertrag verändert, ist die Verteilung zwischen denen, die einsetzen, und denen, die es nicht tun: Wer seine Token lose liegen lässt, hat jedes Jahr einen etwas kleineren Anteil an der Gesamtmenge. Und da er im Verhältnis zu dem anfällt, was jeder hat, **erhält mehr, wer mehr Stake hat**. Solange fast der gesamte Stake dem Autor gehört, geht fast der gesamte Ertrag an ihn und fast alle Gebühren an den Knoten, der diesen Stake bündelt und den er betreibt; wie es zu jedem Zeitpunkt steht, sieht man unter **Netz**.

**Ein Vergleich, und wo er nicht mehr trägt.** Es ähnelt dem Hinterlegen einer Kaution, mit der du für den bürgst, der die Bücher der Hausgemeinschaft führt. Solange er es gut macht, bleibt deine Kaution unangetastet, und die Gemeinschaft erkennt dir etwas dafür an, dass du sie gestellt hast. Betrügt er, verlierst du den Teil, den die Strafe festlegt: Deshalb lohnt es sich, gut zu wählen, für wen du bürgst. An zwei Punkten trägt der Vergleich nicht mehr:

- **Es ist keine Einlage bei einer Bank.** Niemand garantiert etwas, es gibt keinen Fonds, der dich absichert, und niemanden, bei dem du etwas einfordern könntest.
- **Es gibt kein Geld.** Der Token wird nicht verkauft und hat keinen Preis. Mehr Token zu haben heißt, mehr Stimme und mehr Spielraum zur Nutzung des Netzes zu haben.

**Das Minimum.** Nach den aktuellen Regeln beträgt jeder Einsatz mindestens 1 Token, und ein Knoten nimmt Stake von bis zu 100 verschiedenen Wallets an; ist er voll, scheitert dein Vorgang (und zahlt seine Gebühr). Das Netz lässt Stake bei einer begrenzten Zahl von Knoten zu (im Moment {{param:maxValidators}}). Bringt der Knoten, bei dem du einsetzt, das Minimum zum Validieren nicht zusammen, stimmt dein Stake ab, bringt aber keinen Ertrag.

**Den Ertrag muss man abholen.** Er erscheint nicht von selbst in deinem Guthaben: Er sammelt sich auf deinen Namen an. In dein Guthaben geht er über, wenn du in der Website auf **Abholen** klickst, oder automatisch jedes Mal, wenn du diesen Einsatz änderst. Solange du ihn nicht abholst, gehört er weiterhin dir, bringt aber seinerseits keinen Ertrag. Hast du Stake bei mehreren Knoten, unterschreibt **Abholen** einen Vorgang für jeden.

**Setz nicht dein ganzes Guthaben ein.** Den Ertrag abholen, deinen Stake zurückholen und das Zurückgeholte abholen sind Vorgänge, und um einen Vorgang zu unterschreiben, muss das Maximum frei sein, das dieser Vorgang verbrauchen könnte, auch wenn er dann viel weniger verbraucht und du die Differenz zurückbekommst. Im Moment liegt dieses Maximum für Stake-Vorgänge bei {{maxfee:stake}}; tatsächlich verbrauchen sie etwa {{fee:1000}}. Wer alles einsetzt, kann nicht einmal seinen Ertrag abholen, bis er wieder etwas erhält. Wie das berechnet wird, steht in [Wie es funktioniert](11-como-funciona.md).

**Deinen Stake zurückzuholen hat eine Wartezeit.** (In der Website heißt die Schaltfläche **Abziehen**.) Es geschehen zwei verschiedene Dinge:

1. Sofort **zählt** dieser Betrag **nicht mehr**: Er stimmt nicht ab, bringt keinen Ertrag und hilft nicht beim Validieren.
2. Es gibt eine Wartezeit, die heute {{param:unstakeDays}} Tage beträgt. Ist sie größer als null, kommen die Token am Ende nicht von selbst zurück: Du musst sie mit der Schaltfläche **Verfügbares abholen** abholen.

Die Wartezeit gibt es, damit jemand, der betrügt, seinen Stake nicht herausnehmen kann, bevor er bestraft wird. Maßgeblich ist die, die in dem Moment gilt, in dem du das Zurückholen verlangst: Eine spätere Abstimmung verlängert eine bereits begonnene Wartezeit nicht.

Du kannst deinen Stake zurückholen oder verschieben, auch wenn dieser Knoten ausgeschaltet ist: Den Vorgang bearbeiten die anderen. Es gibt zwei Ausnahmen. Wiegt dieser Knoten so viel, dass das Netz ohne ihn stehen bleibt, wartet dein Vorgang, bis er zurück ist. Und du kannst den Stake nicht vom letzten verbliebenen Validator abziehen: Das Netz lässt sich nicht ohne einen einzigen zurück.

**Den Stake zu einem anderen Knoten verschieben.** Du kannst deinen Stake von einem Knoten zu einem anderen bringen, ohne ihn herauszunehmen: Er stimmt weiter ab und bringt, wenn der neue Knoten validiert, weiter Ertrag. Was du verschiebst, bleibt dieselbe Frist lang „unterwegs“: In dieser Zeit kannst du es weder zurückholen noch erneut verschieben, und es haftet weiter für einen möglichen Betrug des Knotens, den du verlassen hast.

#### Welches Risiko du eingehst

**Wenn der Knoten betrügt.** Der einzige Betrug, den das Netz bestraft, ist die **doppelte Unterschrift**: dass ein Validator im selben Versuch zwei verschiedene Fassungen desselben Blocks unterschreibt. Es ist, als würde man zwei verschiedene Blätter 57 unterschreiben: Sind beide im Umlauf, weiß niemand, welches gilt. Die beiden Unterschriften sind der Beweis, und jeder kann ihn vorlegen. Wenn er vorgelegt wird:

- wird ein Teil des Stakes dieses Knotens vernichtet (im Moment {{param:slashPct}} %), **von jedem Einsatz, auch von deinem**;
- trifft es auch den Stake, der in dem Moment, in dem der Beweis vorgelegt wird, von diesem Knoten aus in Wartezeit oder unterwegs ist;
- erhält nach den aktuellen Regeln, wer den Beweis vorlegt, ein Zehntel des Bestraften, höchstens 1 Token; der Rest wird vernichtet.

Dieser Prozentsatz ist eine Einstellung: Eine Abstimmung kann ihn ändern, während dein Stake darin liegt, und angewandt wird der, der gilt, wenn der Beweis vorgelegt wird.

Eine doppelte Unterschrift kann aus bösem Willen entstehen oder aus einem Fehler des Betreibers (zum Beispiel, denselben Knoten zweimal zu starten). Dich kostet es dasselbe. Deshalb heißt Stake bei einem Knoten einsetzen, seinem Betreiber zu vertrauen.

**Wenn der Knoten nicht unterschreibt** (er ist ausgeschaltet, langsam oder hat die Verbindung verloren). Das Netz bestraft nicht, schließt den Knoten nicht aus und rührt deinen Stake nicht an. Was geschieht, ist einfacher: Der Ertrag wird nur für Knoten erzeugt, die unterschreiben; solange also der Knoten, hinter dem du stehst, nicht unterschreibt, bringt dein Stake bei ihm keinen Ertrag. Die Website weist dich darauf hin, wenn zwei Bedingungen zugleich erfüllt sind (im Moment {{param:idleBlocks}} Blöcke in Folge ohne Unterschrift und {{param:idleHours}} Stunden in diesem Zustand). Was du tust, entscheidest du: abwarten oder deinen Stake zu einem anderen Knoten verschieben.

Das Netz bestraft die doppelte Unterschrift, weil sie das Einzige ist, das sich mit einem Beweis belegen lässt, den jeder nachprüfen kann. Alles andere (einen langsamen, ausgeschalteten oder nachlässigen Knoten) bestraft es nicht: Es weist darauf hin, und du entscheidest.

**Wozu die Strafe dient, wenn es kein Geld gibt.** Dazu, dass der Betrug im Kontobuch bewiesen ist und den, der ihn begeht, und den, der hinter ihm stand, genau das kostet, womit entschieden wird: sein Gewicht. Das ist keine so starke Bremse wie in einem Netz, dessen Token gekauft und verkauft wird. Am Anfang validiert ein einziger Knoten, der des Autors, und das Netz beruht darauf, dass seine Nutzer ihm vertrauen.

### 1.3 Einen Knoten betreiben, der validiert

Ein Knoten ist ein Computer mit dem Programm des Netzes, eingeschaltet und verbunden. Jeder kann einen aufsetzen, und vom ersten Moment an zeigt er die Website und die Daten jedem, der über ihn hereinkommt.

Damit er außerdem **validiert**, muss der Knoten ein Minimum an Stake auf seinen Namen zusammenbringen: im Moment {{tokens:minStake}}. Einsetzen kann ihn der Betreiber, andere Personen oder eine Mischung. Er beginnt mit dem Block zu validieren, der auf den folgt, in dem er das Minimum erreicht, und hört auf, wenn er darunter fällt (das Netz lässt nicht zu, dass es ohne einen einzigen Validator dasteht).

**Was der Betreiber des Knotens erhält.** Die Blöcke schreibt reihum einer der Validatoren (er „schlägt“ ihn „vor“), und jeder ist im Verhältnis zu seinem Stake an der Reihe. Wer einen Block vorschlägt, erhält in der Wallet des Knotens, was von den Gebühren dieses Blocks nicht vernichtet wird. Wer einen Knoten betreibt, bekommt für das Betreiben **nicht** den Ertrag des Stakes, den andere bei ihm eingesetzt haben: Dieser Ertrag gehört dem, der eingesetzt hat. Hat er eigenen Stake eingesetzt, holt er den Ertrag dieses Teils ab, wie jeder andere.

Mit den heutigen Einstellungen sind das kleine Mengen. Niemand betreibt einen Knoten wegen dessen, was er dafür erhält: Man tut es, um das Netz zu tragen und darin Gewicht zu haben. Es werden keine Validatoren gesucht: Die validierenden Knoten gehören dem Autor und Personen, die er kennt. Die Einzelheiten stehen in [Validator sein](13-ser-validador.md).

## 2. Wie sie entstehen

**Neue Token entstehen nur als Ertrag des Stakes.** Mit den aktuellen Regeln und dem aktuellen Programm gibt es keine andere Quelle. Abstimmen erzeugt keine Token. Blöcke vorschlagen erzeugt keine Token (es verteilt Gebühren, die es schon gab). Anwendungen veröffentlichen ebenso wenig.

So funktioniert es:

- Jeder Block enthält die Unterschriften der Validatoren, die den vorigen Block für gültig erklärt haben.
- Für jeden Knoten, der unterschrieben hat, erzeugt das Programm neue Token: einen jährlichen Prozentsatz des Stakes dieses Knotens, **im Verhältnis zu der Zeit, die** seit dem vorigen Block **vergangen ist**. Der Prozentsatz ist eine Einstellung: im Moment {{pct:rewardBps}} % im Jahr. Würde eine Abstimmung ihn auf null setzen, entstünde kein einziger Token.
- Das Erzeugte wird unter **denen, die** bei diesem Knoten Stake **eingesetzt haben**, aufgeteilt, je nachdem, was jeder eingesetzt hat.
- Es hängt von der Zeit ab, nicht von der Zahl der Blöcke: Viele Blöcke zu produzieren bringt nicht mehr.
- Wenn es keine Vorgänge gibt, entstehen keine Blöcke. Vergeht zwischen zwei Blöcken viel Zeit, zählt nur ein Teil dieser Zeit: Es gibt ein Maximum, das im Moment {{param:rewardMaxDays}} Tage beträgt.

Ein Sonderfall, der keine Token erzeugt: Wer beantragt, dass ein Inhalt im Netz gesperrt wird (das erklärt [Warum es das gibt und wofür es steht](10-valores.md); mit dem Zurückholen von Stake hat es nichts zu tun), hinterlegt eine Kaution, und diese Kaution wird unter den Ersten aufgeteilt, die über seinen Antrag abstimmen (auch an den Antragsteller, wenn er Stake hat). Es sind Token, die es schon gab und die den Besitzer wechseln. Dasselbe gilt für **Tokens anfordern**: Es erzeugt nichts, es gibt Token aus, die jemand vorher in den Ausgabefonds eingezahlt hat.

## 3. Wann sie vernichtet werden

Einen Token zu vernichten (man sagt auch „verbrennen“) heißt, dass er aufhört zu existieren: Die Gesamtmenge des Netzes sinkt.

**Bei jeder Gebühr.** Von der Gebühr jedes Vorgangs wird der Teil vernichtet, den eine Einstellung festlegt (im Moment {{param:burnPct}} %; eine Abstimmung kann ihn auf nichts oder auf alles setzen), und der Rest geht an den Knoten, der den Block vorgeschlagen hat. Dasselbe gilt für das, was man dafür zahlt, eine Anwendung zu veröffentlichen, einen Namen oder eine Domain zu mieten oder einen zusätzlichen Datenspeicher anzulegen.

**Bei den Strafen.** Was ein Knoten durch eine doppelte Unterschrift verliert, wird vernichtet, bis auf den kleinen Teil, den erhält, wer den Beweis vorgelegt hat.

**Bei kleineren Resten.** Die Kaution eines Antrags auf Sperrung eines Inhalts, über den niemand abstimmt, wird vernichtet, ebenso die Bruchteile, die beim Aufteilen übrig bleiben.

**Warum die Gesamtmenge nicht ungebremst wächst.** Der Ertrag erzeugt Token; die Gebühren vernichten Token. Je mehr das Netz genutzt wird, desto mehr wird vernichtet. Ob die Gesamtmenge steigt oder sinkt, hängt davon ab, welches von beiden gerade schwerer wiegt, und das hängt wiederum von zwei Einstellungen ab, über die abgestimmt wird: dem Prozentsatz des Ertrags und dem Teil der Gebühren, der vernichtet wird. Die Website führt die Rechnung offen sichtbar, unter **Kontobuch**: Das Erzeugte minus das Vernichtete ist das, was existiert.

## Ein Beispiel mit Zahlen

Dieses Beispiel verwendet **erfundene Zahlen**, so gewählt, dass die Rechnung einfach ist. Es sind nicht die des Netzes: Heute gelten die, die oben mit „im Moment“ stehen.

*Angenommen*, der Ertrag läge bei 4 % im Jahr, von jeder Gebühr würden 40 % vernichtet, und die Strafe für eine doppelte Unterschrift betrüge 10 %.

**Der Ertrag.** Du setzt 1.000 Token bei einem Knoten ein, der ein ganzes Jahr lang validiert und alle Blöcke unterschreibt.

```
1.000 Token × 4 % = 40 Token im Jahr
40 Token ÷ 365 Tage ≈ 0,11 Token am Tag
```

Nach einem Jahr hättest du etwa 40 Token angesammelt, die in dein Guthaben übergehen, wenn du sie abholst. Würde der Knoten einen ganzen Monat lang nicht unterschreiben, brächte dieser Monat keinen Ertrag: etwa 36,7 statt 40.

**Die Gebühr.** Du sendest jemandem Token, und, *angenommen*, der Vorgang verbraucht 0,001 Token.

```
0,001 Token × 40 % = 0,0004 werden vernichtet
0,001 − 0,0004     = 0,0006 gehen an den Validator, der den Block vorgeschlagen hat
```

Um ein Gefühl für die Größenordnung zu bekommen: Mit dieser Gebühr reichen die 40 Token des Jahres für etwa 40.000 Vorgänge. Mit diesen Zahlen reicht es bequem, um das Netz zu nutzen und anderen abzugeben.

**Die Strafe.** Der Knoten, bei dem deine 1.000 Token liegen, unterschreibt im selben Versuch zwei Fassungen desselben Blocks, und jemand legt den Beweis vor.

```
1.000 Token × 10 % = 100 Token, die du verlierst
```

Dir bleiben 900 im Stake. Was du bereits an Ertrag angesammelt hattest, gehört weiterhin dir.

**Weiter:** [Sicherheit in der Praxis](04-seguridad-practica.md)

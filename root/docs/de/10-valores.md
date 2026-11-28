# Warum es das gibt und wofür es steht

**Für wen das ist:** für alle, die das Warum des Projekts verstehen wollen, bevor sie es benutzen, mittragen oder kritisieren.

**Was du vorher gelesen haben solltest:** die Seiten des ersten Teils, vor allem [Was webchain ist](01-que-es.md) und [Der Token](02-el-token.md).

## Wovon es ausgeht

Eine Zeit lang konnte jeder eine eigene Website auf die Beine stellen. Heute hängt Veröffentlichen fast immer von wenigen Plattformen ab, die entscheiden, was zu sehen ist und was verschwindet, und die ihre Bedingungen ändern können, wann sie wollen.

Dieses Projekt geht von einer Überzeugung seines Autors aus: Zu veröffentlichen, ohne um Erlaubnis zu fragen – einen Text, ein Werkzeug, die Arbeit einer Gruppe –, ist wertvoll, und es sollte einen Weg dafür geben, der nicht vom Willen einer Firma abhängt.

Am Anfang ist das ein Ziel und keine Tatsache. Zum Veröffentlichen braucht man Token, und fast alle hat der Autor; es gibt sie gratis für alle, die sie anfordern. Solange das so ist, hängt Veröffentlichen hier von einer Person ab. Es hinge in dem Maß nicht mehr von ihr ab, in dem die Token in mehr Händen lägen.

Gedacht ist es für alle, die auf eigene Faust lernen, für alle, die unterrichten, für eine Forschungsgruppe, einen Verein oder ein kleines Medium.

Deshalb ist das Netz so gebaut, dass keine Firma es kontrolliert, seine Regeln sind öffentlich und ändern sich nur per Abstimmung. Am Anfang entscheidet diese Abstimmung eine Person, der Autor. Das Ende dieser Seite kommt darauf zurück.

## Was versucht wird und was nicht

**Versucht wird**, ein Netz in Gang zu bringen, das auf mehrere Personen verteilt ist, das funktioniert und das jeder benutzen kann: zu prüfen, ob ein solches Netz nützlich und verständlich sein kann.

**Nicht versucht wird**, ein Geschäft zu machen. Für den Autor, Oriol Egea, der es erdacht und programmiert hat, ist es ein persönliches und kein berufliches Projekt: Die Token, die er hat, gibt er gratis und verkauft sie nicht. Das Programm ist quelloffen: Jeder kann es lesen, benutzen, verändern oder sein eigenes Netz aufsetzen.

Es gibt keinen festen Plan. Es ist ein persönliches Projekt. Es werden keine Validatoren gesucht: Es gibt weder eine Ausschreibung noch veröffentlichte Bedingungen. Die validierenden Knoten gehören dem Autor und Personen, die er persönlich kennt, die Teil des Projekts sind und mit denen er es besprochen hat. Das Protokoll ist offen: Jeder kann mit dem Programm, das frei ist, einen Knoten aufsetzen. Die Governance des Netzes zu verteilen bleibt ein Ziel, und das geschieht auf diesem Weg: indem Stake an Personen abgegeben wird, die der Autor kennt. Was es bedeuten würde, wenn der Stake verteilt würde, steht in [Der Token](02-el-token.md).

## Warum in diesem Netz Material gesperrt werden kann

Es wäre bequem zu sagen, dass in einem Netz wie diesem „nichts gelöscht werden kann“. Hier wurde das Gegenteil entschieden, aus zwei Gründen.

**Erstens: Die, die das Netz tragen, sind Personen, und sie haften.** Wer einen Knoten betreibt, liefert von seiner Maschine aus, was das Netz beherbergt, lebt irgendwo und unterliegt den dortigen Gesetzen. Könnte er einen Inhalt nicht mehr ausliefern, wäre die einzige Möglichkeit, einer Anordnung nachzukommen, den Knoten abzuschalten. Ein solches Netz könnten nur die tragen, die bereit wären, gegen das Gesetz zu verstoßen.

**Zweitens: Es gibt Inhalte, die bestimmten Personen schaden**, und dieser Schaden dauert an, solange der Inhalt ausgeliefert wird: ein Identitätsmissbrauch, eine Belästigungskampagne, ohne Erlaubnis veröffentlichte personenbezogene Daten. Ihn nicht mehr ausliefern zu können ist das Einzige, was ihn stoppt.

Und das ist kein theoretischer Fall: Heute erzeugt jeder in Minuten eine Anwendung, und ein Betrug ist so leicht veröffentlicht wie ein Blog.

Der Preis dieser Entscheidung ist real: Derselbe Mechanismus, der einen Betrug sperrt, kann etwas Legitimes sperren, wenn eine ausreichende Mehrheit dafür stimmt. Der Rest der Seite erklärt, was getan wurde, damit das schwierig ist und sichtbar bleibt.

## Wer das tun kann: drei Wege

Wichtig ist nicht nur, dass es möglich ist, sondern **wer** es kann und **mit wie viel Zustimmung**. Es gibt drei Wege. Jeder reicht weiter als der vorige und verlangt deshalb eine breitere Zustimmung. Keiner liegt in der Hand eines einzelnen Nutzers: Ein Nutzer kann nichts sperren; er kann es beantragen.

### Weg 1: der Betreiber eines Knotens, bei seinem Knoten

Wer einen Knoten betreibt, kann dafür sorgen, dass sein Knoten einen bestimmten Inhalt nicht mehr ausliefert. Er entscheidet das allein, auf eigene Verantwortung, ohne auf eine Abstimmung zu warten: weil eine Behörde seines Landes es verlangt, weil jemand ihn darauf hingewiesen hat oder weil er es selbst gesehen hat.

Er muss ihn in eine Liste eintragen und den Knoten neu starten. Die Wirkung beschränkt sich auf seinen Knoten. Die anderen liefern diesen Inhalt weiter aus, solange ihre Betreiber oder das Netz nichts anderes entscheiden. Und es ist öffentlich: Jeder Knoten zeigt die Liste dessen, was er von sich aus blockiert hat (unter **Netz → Sperrungen**).

### Weg 2: Das Netz sperrt einen Inhalt, per Abstimmung

Jede Person mit einer Wallet kann beantragen, dass etwas im **gesamten** Netz gesperrt wird: eine Anwendung, ein Wert, den eine Anwendung gespeichert hat, ein Name, eine Domain oder der Inhalt eines Vorgangs. Sie muss den Grund schriftlich erläutern und hinterlegt die Kaution, die eine Einstellung festlegt (im Moment {{tokens:reportDeposit}}) und die Massenanträge bremsen soll. Wer den Inhalt veröffentlicht hat, wird nicht eigens benachrichtigt: Der Antrag ist öffentlich, wie alles.

**Die Kaution kehrt nicht zu dem zurück, der ohne Stake beantragt**, ob der Antrag Erfolg hat oder nicht. Nach den aktuellen Regeln wird sie unter den ersten zwanzig aufgeteilt, die abstimmen, im Verhältnis zu ihrem Stake und gleich wie sie stimmen. Wer mit Stake beantragt, stimmt mit dem Einreichen ab und nimmt an dieser Aufteilung teil; stimmt sonst niemand ab, bekommt er sie ganz zurück. Solange eine Person allein entscheidet, kostet es diese Person die Kaution nicht, eine Sperrung zu beantragen.

Wer Stake hat, stimmt während einer Frist ab (im Moment {{param:flagDays}} Tage). Die Sperrung ist angenommen, wenn mehr als zwei Drittel des gesamten Stakes dafür sind: dieselbe Mehrheit, die nötig ist, um eine Regel zu ändern. Wird sie angenommen, liefert kein Knoten diesen Inhalt mehr aus.

Drei Klarstellungen:

- **Sperren ist nicht Löschen.** Der Inhalt wird in der Website und bei den normalen Abfragen nicht mehr angezeigt, steht aber weiter in der Kopie des Kontobuchs jedes Knotens, und diese Kopie wird vollständig an jeden übergeben, der sie anfordert, um auf den aktuellen Stand zu kommen. Wer das Kontobuch herunterlädt, sieht ihn weiterhin. Dasselbe gilt für das, was jemand bei seinem Knoten blockiert.
- **Eine Sperrung lässt sich rückgängig machen**, mit einer weiteren Abstimmung, die jeder beantragen kann und für die ebenfalls eine Kaution hinterlegt wird. Es gibt eine Ausnahme: Ein gesperrter Name wird dem weggenommen, der ihn hatte, und die Sperrung rückgängig zu machen gibt ihn frei, sodass er erneut gemietet werden kann; zurückgegeben wird er ihm nicht.
- **Sperren rührt das Guthaben keiner Wallet an.** Wird ein Vorgang gesperrt, der Token bewegt hat, ist sein Inhalt nicht mehr zu sehen; die Bewegung bleibt bestehen.

### Weg 3: Das Netz löscht einen Inhalt

Für das, was auf keiner Festplatte weiter existieren soll, gibt es die Löschung. Anders als die Sperrung kann sie nur vorschlagen, wer genug Stake zum Vorschlagen hat. Die aktuellen Regeln verlangen 80 % des gesamten Stakes dafür, mit schriftlicher Begründung. Wird sie angenommen, entfernt jeder Knoten diesen Inhalt von seiner Festplatte und behält nur seinen Hash, der dazu dient zu prüfen, dass sich der Rest des Kontobuchs nicht geändert hat. Außerdem bleibt sichtbar, welche Adresse ihn geschrieben hat, in welcher Anwendung und wann. Und der Hash erlaubt bei einem kurzen, erratbaren Wert wie einer Telefonnummer dem, der ihn vermutet, zu prüfen, wie er lautete ([Personenbezogene Daten](16-datos-personales.md)). Sie ist unumkehrbar und deshalb am schwersten zu beschließen.

Sie erfasst nur Inhalte von Anwendungen: ihren Code, einen Wert oder alle Daten, die sie speichert. Ein Name, eine Domain oder der Text eines Vorgangs des Netzes selbst lassen sich nur sperren. Und sie hat eine praktische Grenze: Sie kann Kopien nicht beseitigen, die jemand vorher angefertigt hat, und nicht garantieren, was ein Knoten mit einem veränderten Programm tut.

### Wenn du das Netz nicht benutzt und dir etwas darin schadet

Du hast zwei Wege, die weder Wallet noch Token verlangen:

- **Dem Betreiber des Knotens schreiben**, über den du es gesehen hast. Er kann es bei seinem Knoten nicht mehr ausliefern, ohne auf jemanden zu warten. Hat er eine Erklärung mit seiner Kontaktmöglichkeit veröffentlicht, steht sie am Anfang der Seite **Rechtliches** dieses Knotens.
- **Eine Meldung im Repository des Projekts eröffnen** (`https://github.com/oegea/webchain`) oder an `imoriol@duck.com` schreiben und den Inhalt und den Grund beschreiben. Das Repository ist öffentlich: Gib dort keine personenbezogenen Daten an.

Die Sperrung im gesamten Netz zu beantragen verlangt dagegen eine Wallet und die Kaution.

### Daneben: der Notstopp

Es gibt einen vierten Mechanismus, der nicht auf Inhalte wirkt: Bei einem Fehler, der gerade ausgenutzt wird, oder einem laufenden Angriff kann die Hälfte oder mehr des Stakes das Netz für eine begrenzte Zeit anhalten (im Moment {{param:haltHours}} Stunden). Erklärt wird das in [Wie es funktioniert](11-como-funciona.md).

## Was weder Sperren noch Löschen erreicht

Sperren, Löschen oder Anhalten können keine Token erzeugen und keiner Wallet ihr Guthaben, ihren Stake oder ihre Stimme nehmen. Zwei Klarstellungen: Wird eine Anwendung gelöscht, gehen die Token, die sie hatte, an den, der sie veröffentlicht hat; und während eines Stopps kann niemand etwas bewegen. Und keines davon kann die Vergangenheit umschreiben. Jeder Knoten prüft die Kopie des Kontobuchs, die er erhält. Er weist sie zurück, wenn ein Guthaben, eine Stimme oder ein Vorgang des Netzes selbst darin fehlt. Und fehlt ein Inhalt, nimmt er sie nur an, wenn das Kontobuch selbst die Anordnung enthält, ihn zu löschen. Löschen ist auch nicht Ersetzen: Ein Inhalt kann verschwinden, aber niemand kann einen anderen an seine Stelle setzen.

Etwas anderes sind die Regeln selbst. **Wer mehr als zwei Drittel des Stakes zusammenbringt, kann neue Regeln beschließen, und neue Regeln können von da an alles ändern**, auch wie Token erzeugt oder bewegt werden. Es gibt keine technische Unmöglichkeit, die das verhindert. Was die anderen schützt, sind zwei Dinge: dass diese Mehrheit nötig ist und dass jede Änderung aufgeschrieben und sichtbar bleibt. Der Schutz, der fehlt, ist, dass der Stake verteilt ist, und am Anfang ist er es nicht.

## Wenn die Gesetze nicht übereinstimmen

Die Knoten können in verschiedenen Ländern stehen, und die Gesetze sagen nicht überall dasselbe. Was ein Gericht in einem Land zu entfernen anordnet, kann in einem anderen eine legitime Veröffentlichung sein.

Das Netz löst diesen Widerspruch nicht, indem es allen das strengste Gesetz auferlegt, und auch nicht, indem es alle ignoriert. Es löst ihn, indem es die Wege trennt. Wer einen Knoten betreibt, der diesem Gesetz unterliegt, blockiert den Inhalt bei seinem Knoten und hält es ein. Der Rest des Netzes entscheidet getrennt: Gibt es keine breite Zustimmung, bleibt der Inhalt über die anderen Knoten verfügbar.

Das ist eine gewollte Folge. Sie schützt den Betreiber des Knotens, der sein Gesetz einhalten kann, ohne das Netz zu verlassen. Und sie schützt den, der veröffentlicht, weil die Entscheidung eines einzigen Landes nicht genügt, damit etwas überall verschwindet.

## Die Haltung zur Zensur

Zensieren heißt, jemanden am Veröffentlichen zu hindern, weil dem, der die Macht hat, nicht gefällt, was er sagt. Der Autor ist dagegen. Der Entwurf erschwert es auf drei Arten: Etwas im gesamten Netz zu sperren verlangt mehr als zwei Drittel des Stakes; je schwerer die Maßnahme, desto mehr Zustimmung verlangt sie; und alles bleibt sichtbar. Diese Hürden gelten, wenn der Stake verteilt ist. Am Anfang ist er es nicht: Weiter unten steht, was das bedeutet.

**Der Mechanismus legt nicht fest, welche Gründe gelten.** Das entscheidet in jedem Fall, wer abstimmt, mit schriftlicher Begründung. Zwei Drittel des Stakes können jeden Inhalt aus jedem Grund sperren.

Was es neben dem Mechanismus gibt, ist ein Maßstab, den der Autor für seine eigenen Stimmen erklärt: zu sperren, was fast alle Rechtsordnungen verfolgen, etwa Terrorismus und organisierte Gewalt, Schaden an Minderjährigen, Belästigung, Betrug und die Offenlegung personenbezogener Daten von Personen, die nicht eingewilligt haben. Bei Hassrede stimmen die Gesetze von Land zu Land nicht überein, aber der Maßstab des Autors steht fest: Solange er Stake hat, wird er dafür stimmen, sie zu sperren. Es ist ein Maßstab, keine Regel, und er verpflichtet sonst niemanden.

Was der Autor über diese Grenzen denkt und was er nicht mitzutragen bereit ist, steht in [Freiheiten und Grenzen](10b-libertades-y-limites.md).

Was den Missbrauch dieser Mechanismen begrenzt:

- **Alles ist öffentlich.** Jeder Antrag, seine Begründung, wer ihn eingereicht hat, wer abgestimmt hat und wie: Es steht im Kontobuch.
- **Je schwerer, desto mehr Zustimmung.** Mehr als zwei Drittel zum Sperren; 80 % zum Löschen.
- **Was umkehrbar ist, lässt sich umkehren.** Eine Sperrung wird mit einer weiteren Abstimmung rückgängig gemacht (mit der Ausnahme der Namen).
- **Keiner nimmt einer Wallet ihr Guthaben, ihren Stake oder ihre Stimme.**

**Die Grenze des Anfangs.** Solange der Autor mehr als zwei Drittel des Stakes hat, kann er eine Sperrung allein und sofort beschließen; mit 80 % eine Löschung. Das Vorige gilt weiterhin – alles bleibt sichtbar, und Sperren rührt niemandes Guthaben an –, aber das Gegengewicht kommt erst, wenn der Stake verteilt ist. Was dafür geschehen müsste, steht in [Verteilung und Governance](12-reparto-y-gobierno.md).

**Weiter:** [Freiheiten und Grenzen](10b-libertades-y-limites.md)

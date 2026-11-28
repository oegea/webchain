# Sicherheit in der Praxis: wie du auf deine Wallet aufpasst

**Für wen das ist:** für alle, die eine Wallet erstellen wollen, und sei es nur zum Ausprobieren.

**Was du vorher gelesen haben solltest:** [Was webchain ist](01-que-es.md). Es hilft, [Der Token](02-el-token.md) gelesen zu haben.

Alles Folgende sind Ratschläge. Niemand zwingt dich, sie zu befolgen, und das Netz prüft nicht, ob du es tust: Du entscheidest, wie viel Sorgfalt das verdient, was du hast.

## Was eine Wallet ist

Eine Wallet ist kein Benutzer mit Passwort, der auf dem Computer einer Firma gespeichert ist (auch wenn die Website sie manchmal „Konto“ nennt). Sie ist **ein geheimer Schlüssel**: eine sehr lange Zahl, die nur du hast. Deine Token liegen nicht „in“ der Wallet; sie sind im Kontobuch des Netzes neben deiner Adresse eingetragen, und der Schlüssel ist das Einzige, womit sie sich bewegen lassen.

Daraus folgen drei Dinge, die man von Anfang an annehmen sollte:

- **Wer den Schlüssel hat, bestimmt.** Eine andere Prüfung gibt es nicht. Kommt jemand an deinen Schlüssel, kann er mit deiner Wallet alles tun, was du tun kannst.
- **„Ich habe mein Passwort vergessen“ gibt es nicht.** Es gibt keinen Dienst, der eine Kopie aufbewahrt, und keine Person, die es zurücksetzen kann. Weder der Autor noch die Betreiber der Knoten haben Zugriff auf deinen Schlüssel.
- **Was geschehen ist, machst weder du rückgängig noch jemand für dich.** Eine bestätigte Sendung bleibt eingetragen. (Das Einzige, was ein Guthaben nachträglich ändern könnte, sind neue Regeln, die mit mehr als zwei Dritteln des Stakes beschlossen werden, wie [Was webchain ist](01-que-es.md) erklärt.)

Es gibt drei Geheimnisse, und sie sind nicht dasselbe. Bei einer Bank sind „Schlüssel“ und „Passwort“ Synonyme; hier nicht:

| Was | Wozu es dient | Wenn du es verlierst |
| --- | --- | --- |
| **Die 24 Wörter** | Aus ihnen entstehen die Schlüssel deiner Wallets. Sie stellen alles wieder her, in jedem Browser. Sie gehören auf Papier. | Verlierst du außerdem den Browser, ist nichts mehr zu machen. |
| **Das Master-Passwort** | Du wählst es selbst. Es öffnet deine Wallets in diesem Browser. | Man wählt ein anderes, indem man mit den 24 Wörtern wiederherstellt. |
| **Der private Schlüssel** | Das Geheimnis einer einzelnen Wallet. Gesondert aufbewahren musst du ihn nur, wenn du eine Wallet „mit privatem Schlüssel“ hinzugefügt hast. | Diese Wallet ist verloren. |

## Die 24 Wörter

Wenn du deine Wallet in der Website erstellst, siehst du als Erstes 24 gewöhnliche Wörter in einer bestimmten Reihenfolge. Das ist deine **Recovery-Phrase**.

**Was sie sind.** Eine Art, eine sehr große geheime Zahl so aufzuschreiben, dass ein Mensch sie fehlerfrei abschreiben kann. Es ist ein Standardverfahren, das auch andere Wallets und einige Geräte zum Aufbewahren von Schlüsseln verwenden (weiter unten ist von einem die Rede).

**Warum aus ihnen alle deine Wallets entstehen.** Aus dieser Zahl werden, immer auf dieselbe Weise, so viele Schlüssel berechnet, wie du willst, jeder mit seiner Adresse: also so viele Wallets, wie du willst. Die Website nennt sie auch „Konten“ (Konto 1, Konto 2 …): Ein Konto ist eine Wallet. Deshalb musst du beim Erstellen von **Neues Konto** nichts Neues aufschreiben. Und deshalb stellst du mit den 24 Wörtern deine Wallets in jedem Browser wieder her: die erste immer, und die folgenden der Reihe nach, solange sie Guthaben, Stake oder Vorgänge haben (die Suche hält bei der ersten an, die nichts hat). Erscheint eine nicht, erstell sie noch einmal mit **Neues Konto**: Es kommt dieselbe heraus.

**Wie du sie aufbewahrst.**

- Auf **Papier**, von Hand, in der genauen Reihenfolge.
- An **zwei** verschiedenen **Orten**, falls einer verloren geht, verbrennt oder nass wird.
- **Niemals in einem Foto, in der Cloud, in einer E-Mail, in einem Chat oder in einer unverschlüsselten Datei auf dem Computer.** All das wird kopiert und reist, ohne dass du es siehst.

**Was geschieht, wenn du sie verlierst.** Solange dein Browser die Wallet behält und du dich an das Passwort erinnerst, kannst du sie weiter benutzen, und die Website zeigt sie dir erneut (**Meine Recovery-Phrase zeigen**): Schreib sie noch einmal auf. Verlierst du aber außerdem den Browser (du wechselst den Computer, seine Daten werden gelöscht, die Festplatte geht kaputt), lässt sich nichts wiederherstellen. Niemand kann dir helfen.

**Was geschieht, wenn jemand sie sieht.** Er hat deine Wallets, alle, genau wie du. Man kann bei einer Wallet nicht „das Schloss austauschen“: Du kannst nur eine neue Wallet mit anderen Wörtern erstellen und alles, was du hast, dorthin senden, bevor die andere Person es tut. Was im Stake liegt, lässt sich womöglich erst nach einiger Zeit zurückholen, also sollte es gar nicht so weit kommen.

**Niemand Seriöses wird dich je danach fragen.** Weder der Autor noch ein Validator noch der „Support“ noch eine Anwendung. Wer dich nach den Wörtern fragt, will deine Wallets.

## Das Passwort der Website

Neben den Wörtern verlangt die Website ein **Master-Passwort** von dir. Es erfüllt eine andere, bescheidenere Aufgabe.

**Was es schützt.** Die Schlüssel deiner Wallets werden in deinem Browser verschlüsselt gespeichert (unlesbar ohne das Passwort). Kopiert jemand die Daten deines Browsers, kann er ohne das Passwort deine Schlüssel nicht lesen; er sieht aber, welche Adressen du hast, und dein Siegel. Die Website verlangt es, um eine Wallet zu öffnen. Bist du einmal drin, werden die Vorgänge, die du in der Website des Netzes ausführst, unterschrieben, **ohne es erneut zu verlangen**, bis du sie sperrst, den Tab schließt oder 15 Minuten vergehen, ohne dass du etwas unterschreibst: Dann sperrt sie sich von selbst (es kann ein paar Sekunden länger dauern), und der nächste Vorgang verlangt das Passwort wieder. Jeder Vorgang, der bestätigt wird, und jedes Neuladen der Seite setzen diese Frist zurück; dich durch die Website zu bewegen, ohne zu unterschreiben, tut das nicht. Solange sie entsperrt ist, gibt es keinen Schutz: Der benutzte Schlüssel liegt in diesem Tab offen. Gehst du vom Computer weg, warte nicht auf die Frist: Sperr sie. (Das Fenster, das Anwendungen öffnen, um dich um eine Unterschrift zu bitten, verlangt das Passwort dagegen jedes Mal. Die Wallets eines Ledger benutzen kein Passwort: Sie werden am Gerät bestätigt.)

**Was es nicht schützt.**

- **Es taugt nicht dazu, etwas wiederherzustellen.** Vergisst du es, retten dich die 24 Wörter.
- **Es schützt nicht vor einem kompromittierten Computer.** Ein Schadprogramm, das aufzeichnet, was du tippst, sieht das Passwort.
- **Es ist so stark, wie es lang ist.** Eine Datei, die mit einem kurzen Passwort verschlüsselt ist, lässt sich durch Ausprobieren knacken. Die Website verlangt mindestens 8 Zeichen; ein langer Satz ist besser.

**Das Siegel.** Jedes Mal, wenn die Website dein Passwort verlangt, zeigt sie drei Symbole: dein **Siegel**. Sie werden beim ersten Mal zufällig gewählt und in deinem Browser gespeichert, wo die gehosteten Anwendungen sie nicht lesen können. Wirst du einmal nach dem Passwort gefragt und die Symbole fehlen oder sind andere, gib es nicht ein. Das Siegel schützt dich vor einer Anwendung oder einer anderen Website, die die Passwortabfrage nachahmt. Es schützt dich nicht vor dem Knoten selbst, über den du hereinkommst: Das erklärt weiter unten der Abschnitt darüber, was es heißt, dem Knoten zu vertrauen.

**Deine Wallets sind in einem bestimmten Browser und für eine bestimmte Webadresse gespeichert.** Kommst du über einen anderen Knoten (der eine andere Webadresse hat) oder mit einem anderen Browser herein, siehst du dasselbe Netz und dieselben Guthaben, aber deine Wallets sind nicht da: Du musst sie mit deinen 24 Wörtern oder mit einem Backup mitbringen.

## Backups

Du hast drei Möglichkeiten, nicht von einem einzigen Browser abzuhängen:

- **Die 24 Wörter**, auf Papier. Sie stellen die Wallets wieder her, die aus deiner Phrase entstehen.
- **Ein verschlüsseltes Backup**: Klick oben auf deine Wallet, um die Seite **Deine Wallets** zu öffnen; ganz unten, unter **Backup → Verschlüsseltes Backup exportieren**, wird eine `.json`-Datei mit deinen Wallets (und deiner Phrase) heruntergeladen, verschlüsselt mit dem Passwort, das du in diesem Moment wählst. Sie ist so sicher wie dieses Passwort, und ohne es ist sie nutzlos.
- **Der private Schlüssel** einer einzelnen Wallet, für die, die du „mit privatem Schlüssel“ hinzugefügt hast und die nicht aus deiner Phrase entstehen. Diese lassen sich mit den 24 Wörtern **nicht** wiederherstellen: Bewahr ihren Schlüssel oder ein verschlüsseltes Backup auf.

Die Wallets eines Ledger werden nicht aus dem Backup wiederhergestellt: Sie werden mit dem Assistenten neu hinzugefügt.

## Einen Ledger verwenden

Wenn du keinen Ledger hast, kannst du diesen Abschnitt überspringen.

Ein Ledger ist ein kleines Gerät, das die Schlüssel außerhalb des Computers aufbewahrt. Mit ihm wird jeder Vorgang durch Drücken seiner Tasten bestätigt.

**Was er bringt.** Der Schlüssel liegt nicht im Browser und verlässt das Gerät nicht. Selbst wenn dein Computer kompromittiert ist oder der Knoten, über den du hereinkommst, dir eine manipulierte Website ausliefert, wird nichts unterschrieben, ohne dass du es am Gerät bestätigst, und das Gerät zeigt auf seinem eigenen Bildschirm, was es unterschreiben wird. Es gibt eine Ausnahme: Ein Vorgang einer Anwendung (nicht des Netzes selbst), der Akzente oder andere Sonderzeichen enthält, wird blind unterschrieben; das Gerät weist darauf hin und zeigt nur einen Hash.

**Was du am Gerät siehst.** Vor dem Unterschreiben sagt dir die Website, was auf dem Bildschirm des Ledger erscheinen muss: das Netz, der Vorgang, das Ziel, der Betrag. Vergleich es. Stimmt es überein, bestätigst du bei „Sign operation“; wenn nicht, gehst du weiter bis „Reject operation“. Die Texte des Geräts sind auf Englisch, und sein Bildschirm stellt keine Akzente dar: Freier Text ohne Wirkung (die Begründung eines Vorschlags zum Beispiel) wird vereinfacht gezeigt, nach einem Bildschirm, der darauf hinweist. Bei den Vorgängen des Netzes selbst wird das, was Wirkung hat (Adressen, Beträge, Namen, Domains), exakt gezeigt. Das Gerät vergleicht nichts für dich: Wer vergleicht und ablehnt, bist du.

**Was du wissen musst, bevor du ihn benutzt.**

- **Die App ist nicht offiziell.** Sie steht nicht im Katalog von Ledger, und Ledger hat sie nicht geprüft. Sie wird direkt aus der Website installiert, per USB, und das Gerät weist darauf hin. Nichts wird installiert, ohne dass du es am Gerät annimmst.
- **Vergleich die Kennung.** Vor der Installation zeigt das Gerät die Kennung der App. Der Assistent zeigt die, die er erwartet, und sie ist auch im Repository des Projekts veröffentlicht (`ledger/README.md`): Sieh dort nach, wenn du nicht von dem Knoten abhängen willst, über den du hereinkommst.
- **Es funktioniert nur mit dem Ledger Nano S Plus**, auf einem Computer mit Chrome, Edge, Brave oder Opera, und wenn die Website über HTTPS ausgeliefert wird.
- **Sie ist auf echten Geräten wenig erprobt.** Getestet wurde sie im Emulator von Ledger, mit einem simulierten Gerät und auf einem einzigen physischen Gerät: dem Nano S Plus des Autors, am 27. November 2026 (Installation aus der Website per Schaltfläche, Hinzufügen einer Wallet und eine unterschriebene Sendung). Die übrigen Fälle und andere Versionen des Geräts wurden nicht auf einem physischen Gerät getestet.
- **Wir empfehlen sie niemandem, der auf seinem Gerät nichts installieren möchte, was Ledger nicht geprüft hat.** Das ist deine Entscheidung.

Vom Entwurf her sollten die Adressen dieselben sein, wenn dein Ledger dieselben 24 Wörter verwendet wie eine Wallet der Website; auf einem echten Gerät wurde das nicht überprüft.

## Beim Benutzen der Website

**Prüf die Zieladresse, bevor du sendest.** Eine Sendung an eine falsche Adresse lässt sich nicht zurückholen. Vergleich Anfang und Ende, nicht nur den Anfang.

**Lies, was du unterschreibst, und achte darauf, welche Schaltfläche du drückst.** Sendungen, Abtretungen, Stake einsetzen oder zurückholen und Veröffentlichen zeigen vor dem Unterschreiben eine Zusammenfassung: Das ist der Moment anzuhalten, wenn etwas nicht stimmt. Andere Aktionen (Ertrag abholen, Verfügbares abholen, einen Namen mieten, eine gewöhnliche Stimme) werden beim Drücken der Schaltfläche unterschrieben, ohne Zwischenschritt.

**Misstrau jedem, der nach den Wörtern oder dem Schlüssel fragt.** Immer.

**Was eine gehostete Anwendung kann und was nicht.** Die Anwendungen, die Leute im Netz veröffentlichen, werden in deinem Browser getrennt von allem anderen geöffnet:

Was sie nicht können:

- **Sie können nicht** deine Wallets, dein Passwort oder dein Siegel lesen.
- **Sie können nicht** Anfragen an andere Server stellen oder etwas von außerhalb des Netzes laden.
- **Sie können nicht** von dir verlangen, Vorgänge des Netzes selbst zu unterschreiben (Token senden, Stake, Stimmen, Namen). Versuchen sie es, weist das Fenster der Wallet es zurück.

Was sie sehr wohl können:

- **Sie können** dich bitten, einen Vorgang der Anwendung selbst zu unterschreiben, mit oder ohne beigefügte Zahlung. Dann öffnet sich das Fenster der Wallet, das zum Netz gehört und nicht zur Anwendung, und zeigt dir, **an welche Anwendung** der Vorgang **geht** (nicht, welche ihn verlangt hat: Das kann es nicht wissen), welcher Vorgang es ist, mit welchen Daten und wie viel du zahlst. Gibt es eine Zahlung, ist der Betrag hervorgehoben.
- **Sie können** dich bitten zu sagen, welche Wallet du benutzt. Sie erhalten nur deine Adresse, die öffentlich ist.
- **Sie können** einen Link oder ein Fenster zu einer anderen Website öffnen oder ein Formular absenden und damit nach außen tragen, was du in sie hineinschreibst. Deshalb: **Gib niemals dein Passwort oder deine 24 Wörter in einer Anwendung ein**, was auch immer sie verlangt und wem auch immer sie ähnelt.

Den Namen, den eine Anwendung anzeigt, vergibt, wer sie veröffentlicht hat, und er kann alles Mögliche behaupten. Was sie ohne Täuschung kennzeichnet, ist die Kennung, die im Unterschriftsfenster daneben steht (ein Text, der mit `s` beginnt). Es ist dieselbe, die die Detailseite dieser Anwendung unter **Apps** zeigt: Wenn du zahlen willst, vergleich die beiden.

**Was du in einer Anwendung speicherst, ist öffentlich.** Schreib nichts, was du nicht veröffentlichen würdest, und erst recht keine personenbezogenen Daten: Was sich danach noch damit machen lässt, ist begrenzt ([Personenbezogene Daten](16-datos-personales.md)).

## Was es heißt, dem Knoten zu vertrauen, über den du hereinkommst

Die Website, die du siehst, schickt dir der Knoten, über den du hereinkommst. Ein ehrlicher Knoten schickt dir die Website, die das Netz beschlossen hat. Ein unehrlicher Knoten könnte dir eine andere schicken: eine, die gleich aussieht und die, wenn du dein Passwort eingibst, deine Schlüssel an sich nimmt. Dein Browser kann von sich aus nicht prüfen, ob die empfangene Website die beschlossene ist. Auch das Siegel würde dich nicht warnen: Diese gefälschte Website kommt von derselben Webadresse und kann es lesen.

Was du tun kannst:

- **Über den Knoten von jemandem hereinkommen, dem du vertraust**, oder über deinen eigenen. Kennst du niemanden, der einen betreibt, benutz wenig Guthaben.
- **Auf die Webadresse achten**, die in der Adressleiste des Browsers steht: dass es die eines Knotens ist, den du kennst (diese Dokumentation liest du von {{site:url}} aus), und dass sie mit `https` beginnt, der geschützten Verbindung.
- **Einen Ledger verwenden** für das, was dir wichtig ist: Der Schlüssel läuft nicht über die Website.
- **Wallets trennen**: eine für den Alltag mit wenig Guthaben und eine andere für das, was du aufbewahren willst.

## Was tun, wenn etwas schiefgeht

- **Du glaubst, jemand hat deine Wörter oder deinen Schlüssel gesehen.** Erstell eine neue Wallet (mit neuen Wörtern) und sende so schnell wie möglich alles dorthin, was du frei hast. Was du im Stake hast, hol zurück und hol es ab, wenn die Wartezeit vorbei ist.
- **Du hast das Passwort vergessen.** Es lässt sich nicht wiederherstellen. Was dir bleibt, sind deine 24 Wörter: Mit ihnen stellst du deine Wallets in einem Browser (oder einem Browserprofil) wieder her, der noch keine Wallets dieses Netzes hat, und wählst dort ein neues Passwort. Die Option heißt **Ich habe schon eine → Meine 24 Wörter**.
- **Du hast den Browser oder den Computer verloren.** Ebenso: die 24 Wörter oder dein verschlüsseltes Backup.
- **Du hast an eine falsche Adresse gesendet.** Das lässt sich nicht rückgängig machen. Kennst du die Person, der diese Adresse gehört, kann nur sie es dir zurückgeben.
- **Der Knoten, über den du hereinkommst, antwortet nicht.** Komm über einen anderen herein. Deine Token liegen nicht bei einem Knoten: Sie stehen im Kontobuch, das alle haben.
- **Du hast im Netz oder im Programm etwas Seltsames gesehen.** Melde es: [Sicherheit des Projekts](14-seguridad-del-proyecto.md) erklärt, wie.

**Weiter:** [Erste Schritte](05-primeros-pasos.md)

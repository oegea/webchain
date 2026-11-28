# Wie das Netz funktioniert

**Für wen das ist:** für alle, die den gesamten Mechanismus verstehen wollen, ohne den Code zu lesen: wie ein Block entschieden wird, was jedes Ding kostet, wie regiert wird und wo die Grenzen liegen.

**Was du vorher gelesen haben solltest:** die Seiten des ersten Teils und [Warum es das gibt und wofür es steht](10-valores.md).

Auf dieser Seite erscheint eine Zahl, die eine **Einstellung** des Netzes ist (etwas, das eine Abstimmung ändern kann), mit ihrem heutigen Wert. Ist etwas Teil des **Mechanismus** (das Programm legt es fest; es zu ändern verlangt, ein neues Programm zu beschließen), wird das so gesagt.

## Die Bausteine

In [Was webchain ist](01-que-es.md) wurden drei Schichten vorgestellt, die sich auf unterschiedliche Weise ändern. Hier stehen sie mit ihrem technischen Namen:

| Schicht | Was sie ist | Wie sie sich ändert |
| --- | --- | --- |
| **Einstellungen** | Die Zahlen des Netzes (Gebühren, Fristen, Preise). | Eine Abstimmung mit mehr als 2/3. Sie gelten sofort. |
| **Regeln und Website** (der Dienst **root**) | Wer wie viel hat, der Stake, die Namen, die Governance und die Website selbst. Sie sind im Netz gespeichert wie eine weitere Anwendung, ohne Eigentümer. | Eine Abstimmung mit mehr als 2/3 ersetzt sie als Ganzes. Sie gelten sofort. |
| **Programm des Knotens** (der **Kern**) | Das, was auf jeder Maschine installiert ist: Es prüft Unterschriften, baut und validiert Blöcke, einigt sich mit den anderen, führt die Regeln und die Logik der Anwendungen aus und erhebt die Gebühren. | Jeder Knoten installiert das neue Programm, und eine Abstimmung beschließt, dass seine neuen Regeln gelten (die „Protokollversion“), nach Ablauf einer Frist. |

Darüber liegen **die Anwendungen**, die die Leute veröffentlichen.

## Knoten und Validatoren

Jeder Knoten verwahrt eine vollständige Kopie des Kontobuchs und liefert sie jedem aus, der über ihn hereinkommt. Ein Knoten ist außerdem **Validator**, wenn der auf seinen Namen eingesetzte Stake das Minimum erreicht (im Moment {{tokens:minStake}}). Die Menge der Validatoren wird mit jedem Block neu berechnet.

Das Gewicht eines Validators ist sein Stake. Alle Mehrheiten, von denen diese Seite spricht, sind Mehrheiten **des Stakes**, nicht der Zahl der Knoten. Für die Bestätigung eines Blocks zählt der Stake der Validatoren; für eine Governance-Abstimmung der gesamte Stake des Netzes.

## Wie ein Block entschieden wird

Das Netz verwendet ein bekanntes Verfahren (das von Tendermint), das eine wertvolle Eigenschaft hat: Ein bestätigter Block ist endgültig. Es gibt keine konkurrierenden alternativen Fassungen des Kontobuchs.

Für jeden Block:

1. **Vorschlag.** Ein Validator ist an der Reihe vorzuschlagen. Die Reihenfolge wechselt und ist gewichtet: Auf lange Sicht schlägt jeder Validator im Verhältnis zu seinem Stake vor, und die Reihenfolge ist öffentlich. Der Vorschlagende nimmt Vorgänge von denen, die in seinem Knoten warten, führt sie aus und verbreitet den Block mit dem Ergebnis.
2. **Erste Runde (Prevote).** Jeder Validator führt den Block selbst aus. Erhält er genau dasselbe Ergebnis und hält der Block die Regeln ein, unterschreibt er ein Ja; wenn nicht, unterschreibt er ein „keinen“. (Das ist nicht die Governance-Abstimmung, die etwas anderes ist und weiter unten erklärt wird.)
3. **Zweite Runde (Precommit).** Sieht ein Validator, dass mehr als zwei Drittel des validierenden Stakes in der ersten Runde Ja zu diesem Block gesagt haben, legt er sich auf ihn fest und unterschreibt ihn noch einmal.
4. **Bestätigung.** Haben sich mehr als zwei Drittel des Stakes festgelegt, ist der Block endgültig. Alle Knoten wenden sein Ergebnis an.

Warum zwei Runden und nicht eine? Weil die zweite verhindert, dass zwei verschiedene Blöcke gleichzeitig eine Mehrheit bekommen: Wer sich auf einen Block festgelegt hat, stimmt an derselben Stelle des Kontobuchs nicht für einen anderen, es sei denn, er sieht in einem späteren Versuch eine neue Mehrheit.

**Erscheint der Vorschlagende nicht**, warten die anderen eine Zeit lang und gehen zum nächsten Versuch über, mit einem anderen Vorschlagenden. Die Wartezeiten wachsen mit jedem Versuch.

**Fällt ein Knoten aus**, läuft das Netz weiter, solange mehr als zwei Drittel des Stakes online bleiben. Mit weniger **bleibt es stehen**: Es bestätigt nichts, spaltet sich aber auch nicht in zwei Teile. Kehrt genug Stake zurück, geht es weiter. Daraus ergibt sich eine Folge: Wer Validatoren betreibt, die zusammen ein Drittel oder mehr des validierenden Stakes haben, kann das Netz anhalten, auch wenn er nichts fälschen kann.

**Gibt es keine Vorgänge**, entstehen keine Blöcke. Das Kontobuch wächst im Ruhezustand nicht.

## Arten von Vorgängen

| Familie | Was sie tut | Wer es kann |
| --- | --- | --- |
| Überweisen | Sendet Token an eine andere Adresse | Jede Wallet mit Guthaben |
| Stake | Einsetzen, zurückholen, Zurückgeholtes abholen, zu einem anderen Knoten verschieben, den Ertrag abholen | Jede Wallet |
| Meldung einer doppelten Unterschrift | Legt zwei widersprüchliche Unterschriften eines Validators vor | Jeder; in der Praxis tun es die Knoten von selbst |
| Abtretungen mit Einschränkung | Eine Abtretung senden, annehmen, ablehnen oder zurückziehen; Gesperrtes als Stake einsetzen; Abgelaufenes freigeben | Wer abgibt und wer empfängt |
| Tokens anfordern | In den Ausgabefonds einzahlen; die Ausgabe des Zeitraums anfordern | Einzahlen: jede Wallet mit Guthaben; anfordern: jede Wallet, auch ohne Guthaben |
| Namen | Einen Namen tageweise mieten, ihn auf eine Anwendung zeigen lassen, die Verlängerung einschalten | Jede Wallet |
| Domains | Eine eigene Domain mieten, sie zeigen lassen, ihre Überprüfung beantragen | Jede Wallet; die Überprüfung tragen die Validatoren ein |
| Anwendungen veröffentlichen | Eine Anwendung oder eine neue Version veröffentlichen; einen zusätzlichen Datenspeicher anlegen | Jede Wallet; eine neue Version nur ihr Inhaber |
| Vorgänge einer Anwendung | Was die Logik der jeweiligen Anwendung zulässt | Wie diese Logik entscheidet |
| Governance | Vorschlagen, abstimmen, einen abgelaufenen Vorschlag schließen | Vorschlagen und abstimmen: wer Stake hat; die Sperrung eines Inhalts beantragen: jeder |
| Erklärung des Betreibers (der Betreiber ist, wer einen Knoten betreibt) | Den Rechtstext eines Knotens veröffentlichen | Die Wallet eines Knotens, der schon einmal einen Block vorgeschlagen hat |
| Programmversion | Auf eine neue Version des Programms des Knotens hinweisen | Nur die ermächtigte veröffentlichende Wallet (wird weiter unten erklärt) |

## Wie entschieden wird, was ein Vorgang kostet

### Die Gebühr

Jeder Vorgang verbraucht eine Gebühr mit drei Teilen: einem festen Grundbetrag, dem Rechenaufwand, den er verbraucht, und dem Platz, den er im Kontobuch belegt. Deshalb kostet ein großer Vorgang mehr als ein kleiner. Es gibt zwei Ausnahmen, die nach dem aktuellen Programm gratis sind: die Anforderung von Token, die Erfolg hat, und die gültige Meldung einer doppelten Unterschrift (ab Version 5 des Protokolls nur, wenn sie nichts Überflüssiges enthält und die Strafe nicht auf null steht).

```
Gebühr = Grundgebühr + verbrauchter Rechenaufwand × Preis des Rechenaufwands + Größe
Größe  = KB, die der Vorgang im Kontobuch belegt (aufgerundet) × Preis pro KB
```

- **Die Grundgebühr** wird immer gezahlt. Im Moment beträgt sie {{tokens:baseFee}}.
- **Der Rechenaufwand** misst die Arbeit, die der Vorgang den Validatoren macht, in Einheiten. Er wird auf allen Knoten gleich gezählt. Im Moment kostet jede Einheit {{tokens:gasPrice}}.
- **Die Größe** ist der Platz, den der Vorgang im Kontobuch belegt: sein vollständiger Text mit seinen Daten und seiner Unterschrift, in Bytes gemessen (das Zip einer Anwendung zählt gesondert: Das wird weiter unten erklärt). Gezahlt wird pro KB, aufgerundet, zum selben Preis wie für dieses Zip: im Moment {{tokens:storagePerKb}} pro KB. Ein gewöhnlicher Vorgang belegt weniger als 1 KB und zahlt 1 KB. Das gehört ab Version 5 des Protokolls zum Mechanismus; davor wurde die Größe nicht berechnet.

Wie der Rechenaufwand gezählt wird, ist Teil des Mechanismus (das Programm legt es fest):

| Was | Einheiten |
| --- | --- |
| Jedes Lesen im Datenspeicher | 5 |
| Jedes Schreiben in den Datenspeicher | 5, plus eine für jedes Zeichen des vollständigen Schlüssels (mit der Kennung des Datenspeichers davor) und des Werts, so wie er gespeichert wird |
| Jedes Löschen im Datenspeicher | 5, plus eine für jedes Zeichen des vollständigen Schlüssels (ab Version 5 des Protokolls; davor 5) |
| Jeder öffentliche Hinweis, den der Vorgang ausgibt | 5, plus eine für jedes Zeichen |
| Jede Zahlung, die die Logik einer Anwendung vornimmt | 200 |
| Die Arbeit, die Logik auszuführen | 250 für jeden Verarbeitungsabschnitt (einige tausend Anweisungen) |
| In einem Text suchen, in der Logik einer Anwendung | Zusätzlich, je nach Größe des Textes und des Gesuchten |
| Was der Vorgang zurückgibt, oder der Fehler und sein Detail, wenn er scheitert | Eine für jedes Byte dessen, was im Beleg bleibt (ab Version 5 des Protokolls; davor nichts) |

Deshalb **kommt es auf die Größe an**: Viel zu speichern kostet viel. Viel zurückzugeben ebenfalls: Was ein Vorgang antwortet, bleibt im Kontobuch genauso wie das, was er speichert. Und was mit dem Vorgang reist, wird pro KB bezahlt, ob die Logik es nutzt oder nicht.

Jeder Vorgang hat ein **Rechenlimit**: das Maximum, das er verbrauchen darf. Für die Vorgänge der Anwendungen ist es eine Einstellung (im Moment {{param:gasLimit}} Einheiten). Die Vorgänge des Netzes selbst haben ein vom Programm festgelegtes Mindestlimit:

| Vorgänge | Mindestlimit |
| --- | --- |
| Senden, Namen, Domains, Veröffentlichen, eine Abtretung ablehnen oder zurückziehen, in den Ausgabefonds einzahlen | 25.000 Einheiten |
| Die des Stakes; eine Abtretung senden oder annehmen | 50.000 Einheiten |
| Vorschlagen, abstimmen und einen Vorschlag schließen | 150.000 Einheiten |
| Eine doppelte Unterschrift melden | 400.000 Einheiten |

Wäre die allgemeine Einstellung größer als das Limit der Zeile, gilt die Einstellung. Das Anfordern von Token ist ein Fall für sich: Sein Limit ist fest, 5.000 Einheiten, und hängt von keiner Einstellung ab, weil es keine Gebühr kostet.

**Wie viel freies Guthaben nötig ist.** Um einen Vorgang unterschreiben zu können, muss das Maximum frei sein, das er verbrauchen könnte (der „schlimmste Fall“ seiner Gebühr):

```
schlimmster Fall = Grundgebühr + Rechenlimit dieses Vorgangs × Preis des Rechenaufwands + Größe
```

Dieser Betrag wird für dich zurückgelegt, und der Vorgang wird ausgeführt. Vom Rechenaufwand bekommst du zurück, was nicht verbraucht wurde, und das ist meist fast alles. Die Größe wird nicht zurückgegeben: Sie steht fest und ist vor der Ausführung bekannt. Ohne den freien schlimmsten Fall wird der Vorgang gar nicht erst angenommen. Bringt der Vorgang das Zip einer Anwendung mit, muss außerdem frei sein, was dieses Zip kostet.

**Mit den heutigen Einstellungen:**

| Vorgang | Einheiten, die er üblicherweise verbraucht | Was er verbraucht | Was frei sein muss |
| --- | --- | --- | --- |
| Ein gewöhnlicher Vorgang einer Anwendung (die Schätzung, die die Website verwendet) | 300 | {{fee:300}} | {{maxfee:app}} |
| Stake einsetzen (in einem Test gemessen: 1.146) | etwa 1.200 | {{fee:1200}} | {{maxfee:stake}} |
| Den Ertrag abholen (gemessen: 735) | etwa 800 | {{fee:800}} | {{maxfee:stake}} |
| Token senden (nicht gemessen; in derselben Größenordnung) | — | — | {{maxfee:transfer}} |
| Vorschlagen oder abstimmen | — | — | {{maxfee:vote}} |

Die Zahlen der Tabelle sind die eines Vorgangs mit weniger als 1 KB, was der Normalfall ist. Ab Version 5 des Protokolls verbraucht ein Vorgang mit vielen Daten {{tokens:storagePerKb}} mehr für jedes weitere KB, und so viel mehr muss auch frei sein.

Das Unterschriftsfenster einer Anwendung zeigt das Maximum („nie mehr als …“). Bei den Vorgängen der Website selbst sieht man nur die ungefähre Gebühr.


### Wohin sie geht

Von jeder Gebühr wird der Teil vernichtet, den eine Einstellung festlegt (im Moment {{param:burnPct}} %; es kann nichts oder alles sein), und der Rest geht an die Wallet des Knotens, der den Block vorgeschlagen hat.

### Eine Anwendung beherbergen

Eine Anwendung zu veröffentlichen heißt, ihre komprimierte Datei (ein Zip) im Kontobuch aller Knoten zu speichern. Gezahlt wird nach Größe: im Moment {{tokens:storagePerKb}} pro KB, bei höchstens {{param:maxZipKb}} KB pro Anwendung. Eine neue Version wird erneut vollständig bezahlt. Es ist derselbe Preis pro KB, der für die Größe jedes Vorgangs gezahlt wird. Einen zusätzlichen Datenspeicher anzulegen kostet im Moment {{tokens:storeCreate}}.

### Namen und Domains

Sie werden tageweise gemietet (nach den aktuellen Regeln höchstens 365 auf einmal). Heutige Preise, pro Tag:

| Was | Preis pro Tag |
| --- | --- |
| Name mit 3 oder 4 Zeichen | {{tokens:nameShort}} |
| Name mit 5 bis 7 Zeichen | {{tokens:nameMid}} |
| Name mit 8 oder mehr Zeichen | {{tokens:nameLong}} |
| Eigene Domain | {{tokens:domainDay}} |
| Die Überprüfung einer Domain beantragen | {{tokens:domainCheckFee}} (einmalig; wird unter den Knoten aufgeteilt, die antworten) |

Die Mieten werden wie eine Gebühr aufgeteilt: Der Teil, den jene Einstellung festlegt, wird vernichtet, und der Rest geht an den Knoten, der den Block vorschlägt.

### Zahlungen an eine Anwendung

Ein Vorgang, der sich an eine Anwendung richtet, kann eine beigefügte Zahlung tragen. Diese Zahlung ist keine Gebühr: Sie geht ins Guthaben der Anwendung, und deren Logik entscheidet, was damit geschieht (das erklärt der [Leitfaden für Entwickler](20-desarrolladores.md)).

## Was geschieht, wenn ein Vorgang scheitert oder sein Rechenlimit ausschöpft

Ein Vorgang kann aus drei Gründen scheitern: weil die Regeln ihn ablehnen (du hast kein Guthaben, der Name ist schon vergeben), weil die Logik einer Anwendung ihn ablehnt oder weil er **sein Rechenlimit ausschöpft**.

In allen drei Fällen geschieht dasselbe:

- **Er wird vollständig zurückgenommen.** Nichts von dem, was er geschrieben hätte, wird gespeichert. Die Zahlungen, die er vorgenommen hätte, finden nicht statt. Trug er eine beigefügte Zahlung, kommt sie nicht zustande. Es bleibt nie ein halbfertiger Zustand zurück.
- **Die Gebühr wird trotzdem erhoben**: die Grundgebühr, der Rechenaufwand, den er bis dahin verbraucht hat, und die ganze Größe. Die Validatoren haben die Arbeit geleistet, ihn auszuführen, und der Vorgang wurde ins Kontobuch eingetragen.
- **Brachte er ein Zip mit** (eine Anwendung veröffentlichen), wird die Beherbergung dieses Zips trotzdem berechnet, weil das Zip bereits übertragen und im Block eingetragen wurde.
- Er wird im Kontobuch als gescheitert eingetragen, mit dem Grund.

**Aus Sicht dessen, der eine Anwendung benutzt.** Schöpft ein Vorgang sein Rechenlimit aus, erscheint er als gescheitert mit diesem Grund. Ihn zu wiederholen hilft nicht: Er würde es wieder ausschöpfen. Fast immer ist es ein Mangel der Anwendung, die zu viel auf einmal versucht, und nichts, was du falsch gemacht hast.

Etwas anderes ist ein **ungültiger** Vorgang: falsch unterschrieben, ohne Guthaben für den schlimmsten Fall oder außer der Reihe (die Vorgänge einer Wallet sind nummeriert, und einer, der mit einer Nummer ankommt, die nicht dran ist, wird abgelehnt). Der kommt in keinen Block und kostet nichts.

## Tokens anfordern

Um das Netz auszuprobieren, braucht man ein paar Token. Das Netz gibt sie von selbst an alle aus, die sie anfordern, aus einem **Ausgabefonds**. Es sind zwei Vorgänge.

**In den Fonds einzahlen** (`handout_fund`). Der Fonds ist ein Guthaben, das die Regeln verwahren, nicht jemandes Wallet. Jeder kann ihm mit einem gewöhnlichen Vorgang, der seine Gebühr kostet, Token aus seinem freien Guthaben übertragen. Nach den aktuellen Regeln gibt es keinen Vorgang, der Eingezahltes herausholt: Es verlässt den Fonds nur, indem es ausgegeben wird.

**Anfordern** (`handout_claim`). Gibt an den, der unterschreibt, die Menge aus, die eine Einstellung festlegt (`handoutAmount`; im Moment {{tokens:handoutAmount}}), wenn drei Bedingungen erfüllt sind:

- diese Einstellung ist größer als 0;
- seit der letzten Ausgabe sind die Stunden vergangen, die eine andere Einstellung festlegt (`handoutHours`; im Moment {{param:handoutHours}}), gemessen an der Uhrzeit der Blöcke;
- der Fonds enthält mindestens diese Menge.

**Eine Ausgabe pro Zeitraum, im ganzen Netz.** Die Grenze gilt nicht pro Wallet, denn Wallets zu erstellen kostet nichts, und eine solche Grenze würde nichts begrenzen: Es ist eine Ausgabe für das ganze Netz in jedem Zeitraum, und die erste Anforderung, die eintrifft, erhält sie. Aus dem Fonds kommt pro Zeitraum nicht mehr als diese Menge, gleich, wer anfordert. Die Regeln schauen nicht, wer anfordert.

**Anfordern ist gratis, und eine Anforderung, die keinen Erfolg haben kann, existiert nicht.** Das ist Teil des Mechanismus (das Programm legt es fest, ab Version 4 des Protokolls). Eine Anforderung ist nur gültig, wenn sie an dieser Stelle des Blocks Erfolg hat; dann kostet sie keine Gebühr und braucht kein Guthaben, sodass eine frisch erstellte Wallet sie unterschreiben kann. Hätte sie keinen Erfolg (die Einstellung steht auf 0, der Zeitraum ist nicht vergangen, der Fonds enthält nicht genug, das Netz ist im Notstopp), ist sie kein gescheiterter Vorgang: Der Knoten lässt sie nicht zu, sie kommt in keinen Block und hinterlässt keinen Eintrag. So kann niemand ohne Kosten ins Kontobuch schreiben. Außerdem kommt in einen Block höchstens eine Anforderung, die weder Argumente noch Zahlung noch Datei trägt, und ihr Rechenaufwand hat ein festes Limit.

**Die Einstellungen.** Es sind die beiden genannten, und über sie wird abgestimmt wie über die anderen. Das Programm lässt eine Menge von 0 bis 1.000 Token und einen Zeitraum von 1 bis 8.760 Stunden zu. Steht die Menge auf 0, kann nichts angefordert werden, und die Website zeigt die Schaltfläche **Tokens anfordern** nicht.

**Sichtbar.** Jede Einzahlung und jede Ausgabe ist eine Bewegung im Kontobuch. In der Website zeigt **Kontobuch → Bestand**, was im Fonds liegt, das insgesamt Ausgegebene, die Zahl der Ausgaben und die letzte, und dort ist die Schaltfläche **In den Ausgabefonds einzahlen**.

Vor Version 4 des Protokolls gibt es diese beiden Vorgänge nicht.

## Die Governance

### Wer vorschlagen kann

Eine Regeländerung vorzuschlagen verlangt Stake, und zwar ein Minimum. Das Minimum steigt, je konzentrierter der Stake ist. Zwei Beispiele: Haben zehn Personen gleich viel, genügen {{param:proposeShare}} % dessen, was eine hat; hat eine Person fast alles, sind {{param:proposeShare}} % dessen nötig, was sie hat. Die Website sagt dir unter **Netz → Governance**, wie viel nötig ist und wie viel du hast.

Die Sperrung eines Inhalts zu beantragen verlangt keinen Stake: Das kann jeder tun, indem er eine Kaution hinterlegt.

### Arten von Vorschlägen, Mehrheiten und Fristen

Die Mehrheiten werden auf **den gesamten Stake des Netzes** berechnet, nicht auf die abgegebenen Stimmen: Nicht abzustimmen ist gleichbedeutend damit, nicht zu unterstützen. Die Mehrheiten legen die aktuellen Regeln fest; sie zu ändern verlangt, neue Regeln zu beschließen. Die Fristen mit heutigem Wert sind Einstellungen.

| Vorschlag | Was er entscheidet | Mehrheit | Frist zum Abstimmen |
| --- | --- | --- | --- |
| Einstellungen | Ändert eine oder mehrere Einstellungen des Netzes | Mehr als 2/3 | {{param:voteDays}} Tage |
| Name des Tokens | Ändert den Namen und das Symbol | Mehr als 2/3 | {{param:voteDays}} Tage |
| Regeln und Website | Ersetzt den Dienst root durch eine neue Version | Mehr als 2/3 | {{param:voteDays}} Tage |
| Protokollversion | Beschließt den Wechsel zur nächsten Version der Regeln des Kerns, die nach Ablauf einer Frist in Kraft tritt | Mehr als 2/3 (80 %, wenn dringend) | {{param:voteDays}} Tage |
| Veröffentlichende Wallet | Ermächtigt die Wallet, die das Programm des Knotens veröffentlicht, oder entzieht ihr die Ermächtigung | Mehr als 2/3 | {{param:voteDays}} Tage |
| Einen Inhalt sperren / wieder anzeigen | Die Knoten liefern ihn nicht mehr aus oder tun es wieder | Mehr als 2/3 | {{param:flagDays}} Tage |
| Einen Inhalt löschen | Die Knoten entfernen ihn von ihrer Festplatte | 80 % | {{param:flagDays}} Tage |
| Notstopp | Hält das Netz {{param:haltHours}} Stunden an | Die Hälfte oder mehr | 1 Tag |
| Verlängerung des Stopps | Verlängert ihn um {{param:haltExtendHours}} Stunden, ein einziges Mal | Mehr als 2/3 | Solange der Stopp dauert |

### Wie eine Abstimmung abläuft

- **Vorschlagen heißt dafür stimmen.** Wer mit Stake vorschlägt, stimmt im selben Vorgang dafür.
- **Es gilt sofort.** Sobald die Ja-Stimmen die Mehrheit erreichen, tritt die Änderung in demselben Block in Kraft, auf allen Knoten (außer bei einer Protokollversion, die auf ihre Frist wartet). Auf das Ende der Frist wird nicht gewartet.
- Aus beidem zusammen ergibt sich eine wichtige Folge: **Hat der Vorschlagende allein die nötige Mehrheit, wird der Vorschlag in dem Augenblick angenommen und angewandt, in dem er ihn einreicht**, ohne dass sonst jemand abstimmt. Solange der Autor diese Mehrheit hat, geschieht genau das mit seinen Vorschlägen; wie es zu jedem Zeitpunkt steht, sieht man unter **Netz**.
- **Er wird sofort abgelehnt**, wenn die Nein-Stimmen es unmöglich machen, die Mehrheit zu erreichen (ein Drittel oder mehr dagegen, im allgemeinen Fall).
- **Die Stimme lässt sich ändern**, solange der Vorschlag offen ist.
- **Die Stimme folgt dem Stake.** Holst du Stake zurück, während ein Vorschlag offen ist, sinkt deine Stimme darin im selben Maß.
- Endet die Frist ohne Entscheidung, verfällt der Vorschlag.
- Die aktuellen Regeln begrenzen die offenen Vorschläge, in denen eine Wallet gleichzeitig eine Stimme haben kann, auf 8.

Welcher Inhalt gesperrt oder gelöscht werden kann und warum, steht in [Warum es das gibt und wofür es steht](10-valores.md).

### Der Notstopp

Bei einem Fehler, der gerade ausgenutzt wird, oder einem laufenden Angriff kann die Hälfte oder mehr des Stakes das Netz anhalten. Solange er dauert (im Moment {{param:haltHours}} Stunden), werden nur Governance-Vorgänge und Meldungen doppelter Unterschriften zugelassen; bereits Veröffentlichtes lässt sich weiter lesen. Er endet von selbst. Er kann ein einziges Mal verlängert werden (im Moment um {{param:haltExtendHours}} weitere Stunden), und dafür sind mehr als zwei Drittel nötig. Nach seinem Ende kann kein weiterer ausgelöst werden, bis eine Zeit vergangen ist, die sich nach seiner Dauer richtet (im Moment das {{param:haltCooldownFactor}}-Fache). Diese Grenzen gibt es, damit der Stopp nicht dazu taugt, das Netz zu blockieren. Er wirkt auf keinen Inhalt.

## Protokollversionen

Die Regeln des **Kerns** (wie der Rechenaufwand berechnet wird, was einen Block gültig macht) können sich nicht auf einen Schlag ändern: Alle Knoten müssen in jedem Block dieselben anwenden, und ein alter Block muss bei erneuter Ausführung weiterhin dasselbe Ergebnis liefern. Deshalb sind sie nummeriert. Welche Version heute gilt und bis zu welcher das Programm des Knotens reicht, über den du hereinkommst, siehst du in der Website unter **Netz → Governance**. Das aktuelle Programm reicht bis Version 6. Version 4 hat die gebührenfreie Anforderung von Token hinzugefügt und verlangt, dass jede Unterschrift in einer einzigen, exakten Form vorliegt; Version 5 berechnet jedem Vorgang den Platz, den er im Kontobuch belegt, und das, was er in seinem Beleg hinterlässt, und misst seine maximale Größe in Bytes; Version 6 macht den Wechsel zu einer neuen Version allein von der Uhrzeit abhängig, mit einer Frist, die eine Einstellung des Netzes ist.

Ein Versionswechsel funktioniert so:

1. Es wird ein neues Programm veröffentlicht, das die neuen Regeln mitbringt, aber weiter die bisherigen anwendet.
2. Die Betreiber aktualisieren ihre Knoten.
3. Wer Stake hat, stimmt über den Wechsel zur nächsten Version ab. Die Versionen folgen eine nach der anderen.
4. Ist sie angenommen, tritt sie in Kraft, wenn seit der Annahme eine Frist vergangen ist (im Moment {{param:protocolHours}} Stunden): mit dem ersten Block, dessen Uhrzeit diese Frist erfüllt. Bis dahin bleibt Spielraum, zu reagieren und sie mit einer weiteren Abstimmung aufzuheben. Das Netz braucht dafür keine Aktivität: Ist es im Ruhezustand, wird die neue Version auf den ersten Block angewandt, den es ab diesem Zeitpunkt gibt.
5. Ab diesem Block wenden alle Knoten die neuen Regeln gleichzeitig an. **Ein Knoten, der nicht aktualisiert wurde, hält von selbst an**, statt mit den alten Regeln weiterzumachen und unbemerkt in einem anderen Kontobuch zu landen.

Für eine Korrektur, die nicht warten kann, gibt es die **dringende** Variante: Sie hat eine eigene Frist (im Moment {{param:protocolUrgentHours}} Stunden), aber sie verlangt 80 % des Stakes.

Beide Fristen sind Einstellungen des Netzes und werden per Abstimmung geändert. Eine Änderung wirkt sich nicht auf eine bereits angenommene Version aus: Ihr Zeitpunkt wurde bei der Annahme festgelegt.

**Beide Fristen können 0 betragen.** Dann gilt die Version ab dem Block, der auf den Block ihrer Annahme folgt: Es bleibt keine Zeit, sie aufzuheben, und ein Knoten, der das neue Programm nicht schon hat, hält sofort an. Dieses Risiko einzugehen ist nur sinnvoll, solange das Netz klein ist und seine Knoten gleichzeitig aktualisiert werden.

**Bis Version 5** war es anders. Der Vorschlag legte zusätzlich einen Block fest, mit mindestens 20 Blöcken Abstand, und die Frist war fest: ein Tag oder, wenn dringend, eine Stunde. Die Version trat in Kraft, sobald beide Bedingungen erfüllt waren; da das Netz im Ruhezustand keine Blöcke erzeugt, konnte es sein, dass dieser Block erst kam, wenn jemand Vorgänge sendete. Der Wechsel von Version 5 zu Version 6 läuft noch so ab.

## Automatische Aktualisierung des Programms

Das Programm des Knotens kann sich selbst aktualisieren. Das ist bequem, und es ist zugleich **die größte Macht, die es im Projekt gibt**, also sollte man es ganz verstehen.

**So funktioniert es.**

- Der Stake stimmt nicht über jede Version ab. Er ermächtigt **eine veröffentlichende Wallet**: Ein Governance-Vorschlag, mit mehr als zwei Dritteln angenommen, benennt eine Wallet und wie viele Stunden die Knoten warten, bevor sie installieren, was sie veröffentlicht (nach den aktuellen Regeln 0 bis 720; ohne Angabe 0). Ohne ermächtigte Wallet gibt es keine automatischen Aktualisierungen.
- **Wer sie kontrolliert.** Die veröffentlichende Wallet stellt der Autor. Ermächtigen und jederzeit wieder entfernen kann sie, wer den Stake hat: am Anfang er selbst. Welche es zu jedem Zeitpunkt ist und mit welcher Frist, siehst du in der Website unter **Netz → Governance**, im Abschnitt **Knoten-Software**.
- Eine Version ist ein im Kontobuch gespeichertes Zip plus ein Vorgang, der darauf hinweist. Die Regeln nehmen diesen Vorgang nur von der ermächtigten Wallet an und nur mit einer Versionsnummer, die größer ist als die vorige.
- **Jeder Knoten entscheidet für sich.** Ein Knoten mit eingeschalteter Option installiert eine Version, wenn nach dem Kontobuch, das er selbst validiert hat, die Wallet, die sie veröffentlicht hat, weiterhin die ermächtigte ist, die Version neuer ist als seine und die Frist vergangen ist. Der Betreiber kann das jederzeit abschalten (`webchain autoupdate off`). Neue Knoten starten mit **eingeschalteter** Option.
- Die veröffentlichende Wallet veröffentlicht nur das Programm. Sie schlägt nichts vor und wendet nichts an: Die Regeln des Netzes und die Protokollversionen verlangen weiterhin eine Abstimmung.
- Startet eine installierte Version gar nicht erst (sie stürzt dreimal in Folge in ihrer ersten Minute ab), kehrt der Knoten zur vorigen zurück.

**Die Risiken.**

- **Wer die veröffentlichende Wallet kontrolliert, führt Code auf allen Knoten aus, die sich selbst aktualisieren**, mit den Rechten des Benutzers, der den Knoten ausführt, und kann daher den Schlüssel dieses Knotens lesen. Das ist eine andere Macht als die, die der Stake gibt: Zwei Drittel des Stakes können die Regeln des Netzes ändern, aber kein Programm auf der Maschine dessen ausführen, der einen Knoten betreibt. Die veröffentlichende Wallet kann das.
- **Diese Macht hängt an einem einzigen Schlüssel.** Wird die Veröffentlichung automatisiert (sodass jede Änderung am Programm von selbst veröffentlicht wird), muss dieser Schlüssel bei dem externen Dienst hinterlegt sein, der das erledigt, und er ist so sicher wie dieser Dienst.
- **Bei Frist null wird, was veröffentlicht wird, sofort installiert**, ohne Prüfung dazwischen. Ein Fehler oder eine böswillige Änderung, die es bis zur Veröffentlichung schafft, wird genauso installiert wie jede andere Version. Die Ermächtigung zu entziehen deinstalliert nicht, was schon installiert ist; bei einer Frist größer als null hebt ein rechtzeitiger Entzug eine Version sehr wohl auf.
- **Alle Knoten führen gleichzeitig dieselbe Version aus.** Die Rückkehr zur vorigen deckt „startet nicht“ ab; „startet und verhält sich falsch“ deckt sie nicht ab.
- Die Abhängigkeiten des Programms reisen nicht im Zip mit: Ihr Inhalt ist festgelegt, aber ihre Installation braucht einen externen Paketdienst.
- **Es ist der jüngste und am wenigsten erprobte Baustein.** Zwei Angriffsrunden (was das ist, erklärt [Sicherheit des Projekts](14-seguridad-del-proyecto.md)) haben ihn geprüft, ohne etwas Schwerwiegendes zu finden; eine davon zu einem guten Teil durch Lesen des Codes, was keine Bestätigung ist. Dennoch verlangt das Dokument, das diese Entscheidung festhält, eine eigene Runde, bevor er in einem Netz mit mehr Betreibern als dem Autor verwendet wird, ein Teil des später Hinzugefügten hatte keine Runde, und die automatische Veröffentlichung aus dem Repository wurde noch nie ausgeführt.

Was das Programm nicht erzwingen kann und jeder Betreiber entscheidet: den Knoten unter einem eigens dafür angelegten Systembenutzer auszuführen, eine Frist größer als null zu verlangen, sobald es mehr Betreiber als den Autor gibt, und die automatische Aktualisierung abzuschalten, wenn er jede Version lieber selbst prüft.

## Bekannte Grenzen

Zusammenfassung dessen, was das Projekt selbst als ungelöst vermerkt hat. Nach dieser Liste erlaubt keines der bekannten Entwurfsprobleme jemandem ohne Stake-Mehrheit, Token zu erzeugen, zu stehlen oder einzufrieren.

**Im Entwurf, auf die nächste große Version verschoben:**

- **Knotenplätze nach Reihenfolge des Eintreffens.** Das Netz lässt Stake bei einer begrenzten Zahl von Knoten zu (im Moment {{param:maxValidators}}) und zählt jede Adresse mit Stake, ob sie validiert oder nicht. Jemand könnte die Plätze mit sehr wenig belegen, damit keine neuen Validatoren hineinkommen, bis eine Abstimmung das Maximum anhebt.
- **Höchstens 100 Wallets mit Stake pro Knoten.** Mit wenig lassen sich die Plätze eines fremden Knotens füllen.
- **Der Rechenaufwand zählt Anweisungen, nicht Zeit.** Es gibt Vorgänge, die länger dauern, als ihr Rechenaufwand vermuten lässt. Jeder Knoten schützt sich mit Grenzen in Echtzeit beim Vorschlagen und beim Abstimmen, aber das ist kein exaktes Maß.
- **Einen Knoten zu starten führt das gesamte Kontobuch erneut aus**, und der Verlauf wird im Arbeitsspeicher gehalten: Bei einem langen Kontobuch dauert das und braucht Platz.
- **Ein gleichzeitiger Ausfall aller Validatoren** genau beim Bestätigen eines Blocks kann das Kontobuch gegabelt zurücklassen. Der betroffene Knoten repariert sich beim Neustart selbst, aber die Gabelung kann eintreten. Deshalb sollten die Validatoren auf verschiedenen Maschinen und bei verschiedenen Anbietern laufen.
- **Schlecht gemachte neue Regeln**, die versehentlich beschlossen werden, könnten dazu führen, dass alle Vorgänge des Netzes scheitern, einschließlich der Abstimmung, die sie beheben würde. Für diesen Fall ist heute kein Ausweg innerhalb des Netzes selbst vorgesehen.
- **Eine Anwendung kann ihren Code ändern**, zwischen dem Moment, in dem jemand einen Vorgang vorbereitet, und dem, in dem er ausgeführt wird.

**Beim Vertrauen:**

- **Dein Browser vertraut dem Knoten, über den du hereinkommst.** Ein unehrlicher Knoten kann dir eine manipulierte Website ausliefern (siehe [Sicherheit in der Praxis](04-seguridad-practica.md)).
- **Benutz denselben Schlüssel nicht in einem anderen Netz.** Ein Netz, das mit derselben Kennung wie dieses angelegt wurde, nimmt dieselben Unterschriften an.
- **Bestraft wird nur die doppelte Unterschrift.** Ein Validator, der nicht mitmacht, verliert nichts außer dem, was ihm entgeht.

**Nicht getestet:**

- Maschinen unterschiedlicher Art, die dasselbe Kontobuch ausführen: Fast alles wurde auf einer einzigen Maschine getestet.
- Netzunterbrechungen, die die Validatoren in zwei Hälften teilen; eine wirklich volle Festplatte; echte Ausstellung von HTTPS-Zertifikaten.
- Echte Nutzung mit vielen Personen.

Die vollständige Liste, mit der für jeden Punkt vorgesehenen grundlegenden Lösung, steht in der Datei `PENDIENTES.md` des Repositorys.

**Weiter:** [Verteilung und Governance](12-reparto-y-gobierno.md)

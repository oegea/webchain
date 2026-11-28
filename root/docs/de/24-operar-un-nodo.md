# Einen Knoten installieren und pflegen

**Für wen das ist:** für alle, die einen Knoten auf einer Maschine installieren und in Betrieb halten wollen: die genauen Befehle, was auf der Festplatte liegt und was zu tun ist, wenn sich etwas ändert.

**Was du vorher gelesen haben solltest:** [Validator sein](13-ser-validador.md), das erklärt, was Validieren ist, was man erhält und was man riskiert. Diese Seite wiederholt das nicht: Sie ist der praktische Teil. Um zu verstehen, was der Knoten im Inneren tut, [Wie das Netz funktioniert](11-como-funciona.md).

Alles Folgende geschieht mit dem Programm `webchain` in einem Terminal. `webchain --help` zeigt alle Befehle, und `--lang` ändert die Sprache der Meldungen.

## Was nötig ist

- **Eine Maschine, die stabil eingeschaltet ist**, mit Internetverbindung. Das Projekt hat keine Zahlen zu Arbeitsspeicher oder Festplatte veröffentlicht. Beim Start führt der Knoten das gesamte Kontobuch erneut aus, der Bedarf wächst also mit der Nutzung des Netzes.
- **Node.js 22.7 oder neuer**, mit `npm`.
- **`git`**, um das Programm herunterzuladen und von Hand zu aktualisieren.
- **Ein Port, den die anderen erreichen können.** Standardmäßig lauscht der Knoten auf 8080.
- **Eine Domain**, wenn du eine sichere Verbindung (HTTPS) willst. Dann nutzt der Knoten die Ports 80 und 443.
- **Ein Systembenutzer nur für den Knoten.** Das ist nicht Pflicht, aber das Umsichtige: Das Programm aktualisiert sich selbst (weiter unten), und was es installiert, läuft mit den Rechten dieses Benutzers.

## Das Programm holen

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain --version
```

Lad das ganze Repository herunter, ohne `--depth`. Die Version einer git-Kopie wird aus der Zahl der Änderungen des Repositorys berechnet, und eine gekürzte Kopie zählt zu wenig.

Zwei Dinge, die du von Anfang an wissen solltest:

- **Das Verzeichnis des Knotens.** Alles, was der Knoten aufbewahrt (Schlüssel, Konfiguration, Kontobuch), liegt in einem Verzeichnis. Standardmäßig ist es `.webchain`, in dem Ordner, aus dem du den Befehl ausführst. Willst du es woanders haben, häng `--dir <ruta>` an **alle** Befehle an. Auf dieser Seite wird es weggelassen.
- **Der `alias` von oben** gilt nur im Ordner des Programms und in dieser Terminalsitzung.

## Einem Netz beitreten, das es schon gibt

```sh
webchain join https://a-node-of-the-network.example --url https://your-node.example
```

`join` bittet jenen Knoten um die Startdaten des Netzes, erzeugt den Schlüssel deines Knotens und richtet das Verzeichnis ein. Es startet nichts. Am Ende zeigt es **die Adresse des Knotens** (sie beginnt mit `w`): Sie ist seine Identität, und bei dieser Adresse wird Stake eingesetzt.

| Option | Wozu |
| --- | --- |
| `--url <dirección>` | Die öffentliche Adresse, unter der die anderen deinen Knoten erreichen. Gibst du sie nicht an, bleibt es bei `http://localhost:<puerto>`, was nur für Tests auf derselben Maschine taugt. |
| `--port <número>` | Der Port, auf dem er lauscht. Standardmäßig 8080. |
| `--dir <ruta>` | Das Verzeichnis des Knotens. Standardmäßig `.webchain`. |

## Ein neues Netz anlegen

Nur, wenn du ein **eigenes**, getrenntes Netz willst, zum Beispiel zum Ausprobieren. Ein eigenes Netz anzulegen bringt weder Token noch Stake aus irgendeinem anderen.

```sh
webchain init --token "Credit" --symbol CRED
```

`init` legt den Anfang des Netzes an, den ersten Knoten (der schon validiert) und die **Gründer-Wallet**, die mit allen Token entsteht.

| Option | Wozu |
| --- | --- |
| `--token "<nombre>"` | Name des Tokens. |
| `--symbol <SÍMBOLO>` | Sein Symbol: 2 bis 8 Buchstaben oder Ziffern. |
| `--supply <cantidad>` | Mit wie vielen Token das Netz entsteht. Standardmäßig 100000000. |
| `--stake <cantidad>` | Wie viele davon beim ersten Knoten im Stake entstehen. Standardmäßig das Minimum zum Validieren, mit dem das Netz entsteht. |
| `--port`, `--url`, `--dir` | Wie bei `join`. |

Die Gründer-Wallet entscheidet am Anfang allein: Der gesamte anfängliche Stake gehört ihr. Läuft das Netz einmal, braucht der Knoten sie nicht. Bewahr ihren Schlüssel außerhalb der Maschine auf (`webchain wallet export founder`) und nimm die Datei `wallets/founder.json` von ihr herunter.

## Was im Verzeichnis des Knotens liegt

| Datei oder Ordner | Was es ist |
| --- | --- |
| `node.json` | Der Schlüssel des Knotens, mit deinem Passwort verschlüsselt. Mit ihm unterschreibt er die Blöcke. |
| `wallets/` | Weitere Wallets, die in diesem Verzeichnis liegen, genauso verschlüsselt. Mit `init` liegt hier `founder.json`. |
| `config.json` | Die Konfiguration **dieses** Knotens: Port, Adresse, Knoten, die er kennt, automatische Aktualisierung, HTTPS und lokale Blockierliste. |
| `genesis.json` | Der Anfang des Netzes. Er ist bei allen Knoten desselben Netzes gleich. |
| `blocks.jsonl` | Das Kontobuch: ein Block pro Zeile, mit seinen Unterschriften. |
| `blobs/` | Die Dateien der veröffentlichten Anwendungen. |
| `votes.log` | Was dieser Knoten unterschrieben hat. Sie hindert ihn daran, dasselbe zweimal zu unterschreiben. |
| `lock.<n>` | Zeigt an, dass mit diesem Verzeichnis ein Knoten läuft. Das Programm verwaltet sie. |
| `node.log` | Das Log des Knotens, wenn er im Hintergrund läuft. |
| `software/` | Die Versionen, die die automatische Aktualisierung installiert hat. |
| `certs/` | Die HTTPS-Zertifikate, falls du es einschaltest. |
| `repair.json` | Nur, wenn der Knoten sich reparieren musste, nachdem er allein auf einem Zweig zurückgeblieben war. |

Die Schlüssel, die Konfiguration und das Kontobuch werden so angelegt, dass nur der Benutzer sie lesen kann, der den Knoten ausführt.

## Das Passwort der Schlüssel

Wenn du in einem Verzeichnis zum ersten Mal einen Schlüssel erzeugst (`init`, `join` oder `wallet new`), bittet dich das Programm, **ein Passwort zu wählen**: zweimal, ohne anzuzeigen, was du tippst, und mit 8 Zeichen oder mehr. Mit ihm werden alle privaten Schlüssel dieses Verzeichnisses verschlüsselt. Auf der Festplatte bleibt nur die Adresse lesbar.

Es wird jedes Mal wieder verlangt, wenn ein Schlüssel gebraucht wird: um den Knoten zu starten, um eine Operation zu unterschreiben und um einen Schlüssel zu exportieren. Der Knoten hat seinen Schlüssel nur im Arbeitsspeicher, solange er läuft.

**Ein vergessenes Passwort lässt sich nicht wiederherstellen.** Bewahr es an einem sicheren Ort auf, außerhalb der Maschine.

Das Programm sucht es in dieser Reihenfolge:

1. in der Datei, die du mit `--password-file <fichero>` angibst;
2. in der Umgebungsvariable `WEBCHAIN_PASSWORD`;
3. indem es im Terminal danach fragt.

```sh
webchain start --password-file /etc/webchain/password.txt
```

**Starten, ohne dass jemand davorsitzt.** Ein Knoten, der von selbst startet (zum Beispiel nach einem Neustart der Maschine), braucht das Passwort von irgendwoher, und es gibt nur diese zwei Wege: die Datei oder die Variable. Die Schlüssel sind dann so sicher wie dieser Ort. Lesen können sollte ihn nur der Benutzer des Knotens oder der Administrator, und besser ist der Geheimnisspeicher deines Systems als eine Datei neben den Schlüsseln.

**Es ändern:**

```sh
webchain password
```

Es fragt nach dem aktuellen und dem neuen (zweimal). Es verschlüsselt alle Schlüssel des Verzeichnisses neu, alle oder keinen: Wird es unterbrochen, schließt der nächste Befehl die Änderung ab oder lässt alle beim vorherigen Passwort. Um es ohne Terminal zu tun, wird das neue in der Variable `WEBCHAIN_NEW_PASSWORD` übergeben. Ein laufender Knoten arbeitet weiter; das neue Passwort wird beim nächsten Start gebraucht, ändere es also auch dort, wo du es für den Start aufbewahrst.

## Starten, anhalten und nachsehen

```sh
webchain start               # foreground: stops with Ctrl+C or when you close the terminal
webchain start --detach      # background: asks for the password, starts the node and returns
webchain stop                # asks the background node to stop
webchain restart             # stops it and starts it again in the background
webchain logs                # the last 40 lines of <dir>/node.log
webchain logs --lines 200
webchain status              # chain, last block, validators, known nodes, token
```

- **`start`** lässt den Knoten im Vordergrund und schreibt ins Terminal, was er protokolliert. Mit `--port` oder `--url` ändert es den Port oder die Adresse, und die Änderung bleibt gespeichert.
- **`start --detach`** lässt ihn im Hintergrund. Das Passwort geht im Arbeitsspeicher an den Knoten: Es wird nicht auf die Festplatte geschrieben. Was er protokolliert, geht nach `node.log`.
- **`stop` und `restart` bitten den Knoten anzuhalten**; sie töten keinen Prozess. Gibt es im Verzeichnis einen Prozess, der der Knoten sein könnte, aber nicht als solcher antwortet, halten sie nichts an, starten nichts und sagen es dir. `restart` prüft das Passwort vor dem Anhalten, und lief der Knoten nicht, startet es ihn.
- **`status`** fragt den Knoten dieses Verzeichnisses. Mit `--node <dirección>` fragt es einen anderen.
- **Solange er das Kontobuch neu lädt, antwortet der Knoten noch nicht.** Gleich nach dem Start kann `status` sagen, dass keine Verbindung besteht, und `stop`, dass der Prozess nicht antwortet. Warte und versuch es noch einmal.

Pro Verzeichnis kann nur ein Knoten laufen. Ein zweiter Start wird verweigert und sagt das.

### Was der Starter ist

`webchain start` ist nicht der Knoten: Es ist ein kleiner **Starter**, der den Knoten als Kindprozess startet. Er tut vier Dinge:

1. Er wählt, welches Programm gestartet wird: die von der automatischen Aktualisierung installierte Version, wenn sie neuer ist als das Programm, aus dem du ihn aufrufst; sonst dieses.
2. Er übergibt dem Knoten bei jedem Start das Passwort, ohne es auf der Festplatte oder für andere Prozesse sichtbar zu hinterlassen.
3. Er startet ihn erneut, wenn der Knoten endet und darum bittet: weil er eine neue Version installiert hat oder weil er sich repariert hat, nachdem er allein auf einem Zweig zurückgeblieben war.
4. Er kehrt zur vorherigen Version zurück, wenn eine installierte Version nicht startet (weiter unten).

**Er ist kein Supervisor.** Stirbt der Knoten von sich aus, endet der Starter mit ihm, und niemand startet ihn wieder.

### Nach einem Ausfall oder einem Neustart der Maschine

Ein von Hand gestarteter Knoten (`start` oder `start --detach`) **kommt nicht von selbst zurück**. Man muss ihn erneut starten und das Passwort eingeben.

Beim Start führt der Knoten das Kontobuch, das er auf der Festplatte hat, erneut aus, bittet die anderen um die Blöcke, die ihm fehlen, und macht weiter. Was er schon unterschrieben hatte, steht in `votes.log`, und er unterschreibt es nicht zweimal. Wenn `votes.log` existiert und sich nicht lesen lässt, startet der Knoten nicht: Lösch sie nicht, ohne zu wissen, bis zu welchem Block er unterschrieben hat.

Ein seltener Fall: Nach einem Stromausfall kann das System die Prozessnummer des toten Knotens einem anderen Programm gegeben haben. Im Zweifel startet der Knoten nicht und sagt dir, welche Datei `lock.<n>` zu löschen ist. Lösch sie nur, wenn du sicher bist, dass mit diesem Verzeichnis kein Knoten läuft.

Der Knoten hält in einigen Fällen auch absichtlich an und protokolliert das: wenn er nicht auf die Festplatte schreiben kann oder wenn das Netz zu einer Protokollversion übergegangen ist, die dein Programm nicht kennt (dann hört er auf vorzuschlagen und zu unterschreiben, bis du es aktualisierst).

### Vom System starten lassen

Für einen stabilen Knoten lass ihn vom System starten und überwachen. Mit systemd:

```ini
# /etc/systemd/system/webchain.service
[Unit]
Description=webchain node
After=network-online.target

[Service]
User=webchain
WorkingDirectory=/home/webchain/webchain
ExecStart=/usr/bin/node bin/webchain.js start --dir /home/webchain/.webchain
EnvironmentFile=/etc/webchain/password.env
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

```sh
sudo systemctl enable --now webchain     # start now and at every boot
sudo systemctl restart webchain
sudo systemctl stop webchain
journalctl -u webchain -f                # follow the log
```

`/etc/webchain/password.env` hat eine einzige Zeile, `WEBCHAIN_PASSWORD=…`, und nur der Administrator darf sie lesen können (`chmod 600`).

Nimm für ein und dasselbe Verzeichnis systemd **oder** `--detach`, nicht beides. Mit systemd nimmst du zum Anhalten und Neustarten `systemctl` und zum Lesen des Logs `journalctl`.

## HTTPS

```sh
webchain https your-node.example
webchain restart
```

Der erste Befehl ändert nur die Konfiguration; sie gilt ab dem nächsten Start. Von da an lauscht der Knoten auf Port 80 (HTTP) und auf 443 (HTTPS), seine Adresse wird `https://your-node.example`, und er beantragt und erneuert die Zertifikate bei Let’s Encrypt von selbst. Mit dem Einschalten akzeptierst du die Bedingungen von Let’s Encrypt.

Was **vorher** nötig ist:

- **DNS.** Die Domain muss auf die Maschine des Knotens zeigen. Die Zertifizierungsstelle prüft den Namen, indem sie den Knoten über Port 80 erreicht.
- **Ports.** 80 und 443 müssen aus dem Internet offen sein. Auf den meisten Systemen verlangen Ports unter 1024 besondere Rechte: Bedenk das, wenn der Knoten unter einem eigens dafür angelegten Benutzer läuft.

Varianten:

```sh
webchain https www.example.com example.com             # several names: the first is the main address
webchain https your-node.example --email you@example.com   # contact address for the certificate authority
webchain https your-node.example --proxy               # keep the node on its port, behind a reverse proxy (Caddy)
```

- Bei mehreren Namen müssen alle auf die Maschine zeigen. Den Befehl zu wiederholen ersetzt die Liste.
- Mit `--proxy` beantragt der Knoten keine Zertifikate: Der Befehl schreibt eine Datei `Caddyfile` ins Verzeichnis des Knotens, und es ist das davorgeschaltete Caddy, das die Ports 80 und 443 bedient.

Der Knoten beantragt außerdem das Zertifikat jeder eigenen Domain, die jemand im Netz gemietet hat, die überprüft ist und per DNS auf deinen Knoten zeigt. Dafür musst du nichts tun.

## Validieren

Dein Knoten dient dem Netz, sobald er startet. Damit er außerdem **validiert**, muss seine Adresse das Minimum an Stake zusammenbringen: im Moment {{tokens:minStake}}.

Stake einsetzen ist eine Operation, die unterschreibt, **wer die Token hat**, nicht der Knoten. Das geschieht in der Website oder in einem Terminal mit einer Wallet, die in diesem Verzeichnis liegt:

```sh
webchain stake <node-address> <amount> --from <alias>
webchain transfer <node-address> <amount> --from <alias>     # a small free balance for the node's own fees
```

Der zweite Befehl sendet freies Guthaben an die Wallet des Knotens. Er braucht es für das, was er von sich aus unterschreibt (für jede Überprüfung einer Domain müssen {{maxfee:transfer}} frei sein), und um seine Erklärung zu veröffentlichen.

Drei Dinge, die im Blick haben muss, wer einen Validator pflegt. Die Einzelheiten stehen in [Validator sein](13-ser-validador.md):

- **Unterschreibt der Knoten nicht**, gibt es keine Strafe, und niemand schließt ihn aus. Aber sein Stake bringt keinen Ertrag, er schlägt keine Blöcke vor, und er zählt weiter für die zwei Drittel, die nötig sind: Bei genügend ausgefallenen Knoten bleibt das Netz stehen. Die Website zeigt das in **Netz** und weist die darauf hin, die bei ihm Stake eingesetzt haben.
- **Die doppelte Unterschrift wird bestraft**: Ein Teil des Stakes des Knotens wird vernichtet (im Moment {{param:slashPct}} %), auch von dem, den andere eingesetzt haben. Fast immer ist es eine Unachtsamkeit, und zwei gilt es zu vermeiden:
  - **Niemals zwei Knoten mit demselben Schlüssel.** Starte keine Kopie des Verzeichnisses auf einer anderen Maschine, solange das Original noch läuft. Um einen Knoten umzuziehen: Halt den alten an, kopier das ganze Verzeichnis, prüf, dass der alte nicht von selbst wieder startet, und starte den neuen.
  - **Stell niemals eine alte `votes.log` wieder her**, wenn es ein Validator ist. Der Knoten könnte etwas erneut unterschreiben, das er schon unterschrieben hat.
- **Der Schlüssel des Knotens liegt auf der Maschine**, weil er mit ihm unterschreibt. Schütz die Maschine und das Passwort.

## Aktualisierungen

### Automatisch

`init` und `join` lassen sie **eingeschaltet**. Der Knoten installiert von selbst die Versionen, die die Wallet veröffentlicht, die der Stake per Abstimmung ermächtigt hat. Hat das Netz keine ermächtigt, kann niemand veröffentlichen, und jeder Knoten wird von Hand aktualisiert.

```sh
webchain autoupdate status     # the setting, the running version, the authorised wallet, the latest release
webchain autoupdate off        # this node is updated by hand from now on
webchain autoupdate on
```

`on` und `off` gelten sofort, auch bei laufendem Knoten, ohne ihn neu zu starten. Es ist eine Einstellung deines Knotens: Niemand sonst entscheidet darüber.

Wie es abläuft:

1. Der Knoten sieht im Kontobuch eine Version, die neuer ist als seine und von der ermächtigten Wallet unterschrieben ist, und wartet die Frist ab, die das Netz festgelegt hat.
2. Er installiert sie in einem eigenen Ordner, `software/<huella>/`, im Verzeichnis des Knotens. Das laufende Programm und deine git-Kopie rührt er nicht an.
3. Er prüft, dass die neue Version im Mindesten startet, wartet eine zufällige Zeit (damit nicht alle Knoten gleichzeitig neu starten) und endet. Der Starter startet die neue.

Was die Maschine braucht:

- **Dass der Knoten mit `webchain start` gestartet wurde** (direkt, mit `--detach` oder aus systemd): Es ist der Starter, der die neue Version startet.
- **`npm` und Zugang zur Paketregistrierung**, wenn eine Version ihre Abhängigkeiten ändert.
- **Speicherplatz** für zwei Versionen: Die geltende und die vorherige bleiben erhalten, die älteren werden gelöscht.

**Bevor du sie eingeschaltet lässt**, lies das Risiko in [Wie das Netz funktioniert](11-como-funciona.md) und in [Validator sein](13-ser-validador.md) nach: Wer die ermächtigte Wallet kontrolliert, führt Code auf deiner Maschine aus, mit den Rechten des Benutzers des Knotens.

### Zurück zur vorherigen Version

Das geschieht automatisch und deckt einen einzigen Fall ab: dass die neue Version **nicht startet**. Stirbt eine installierte Version dreimal hintereinander, bevor sie eine Minute gelaufen ist, vermerkt der Starter sie als fehlgeschlagen (`software/bad.json`), kehrt zur vorherigen zurück und macht weiter. Dieser Knoten installiert sie nicht noch einmal.

Startet auch die vorherige nicht, liegt der Fehler nicht an der Version (ein belegter Port, die Festplatte voll): Der Starter nimmt den Vermerk zurück, protokolliert das und endet, damit du selbst nachsiehst.

Eine Version, die startet und sich falsch verhält, deckt das nicht ab. Und `autoupdate off` verhindert, dass neue Versionen installiert werden, deinstalliert aber nicht die, die schon da ist: Sie bleibt die, die startet, solange sie neuer ist als deine Kopie des Programms.

### Von Hand

```sh
git pull && npm ci
webchain restart                 # or: sudo systemctl restart webchain
```

Pflegst du mehrere Knoten, aktualisiere sie einen nach dem anderen. Der Starter ist das einzige Teil, das sich nicht selbst aktualisiert: Er ändert sich, wenn du von Hand aktualisierst.

### Protokollversionen haben einen Termin

Nimmt das Netz eine neue Protokollversion an, tritt sie nach Ablauf einer Frist ab der Annahme in Kraft: im Moment {{param:protocolHours}} Stunden oder {{param:protocolUrgentHours}}, wenn sie als dringend angenommen wurde. Das sind Einstellungen des Netzes, und sie können 0 betragen; dann gilt sie ab dem nächsten Block. Den genauen Termin siehst du unter **Netz → Governance**. Dein Knoten muss vorher aktualisiert sein. Sonst hört er auf vorzuschlagen und zu unterschreiben, bis du ihn aktualisierst, und vermerkt das in seinem Log.

## Deine Erklärung

Wer einen Knoten pflegt, liefert von seiner Maschine aus, was das Netz beherbergt. Die Erklärung ist ein öffentlicher Text von dir, der sagt, **nach welchem Recht du arbeitest, wozu du dich verpflichtest und wie man dich auf einen Inhalt hinweist**. Sie dient dazu, dass, wer etwas Rechtswidriges findet, weiß, wem er schreiben kann.

Sie wird in eine Textdatei geschrieben, die Absätze durch eine Leerzeile getrennt, und veröffentlicht mit:

```sh
webchain statement statement.txt
webchain statement --remove          # withdraws it
```

- Die Wallet des Knotens unterschreibt sie und zahlt die Gebühr: Sie braucht freies Guthaben.
- Veröffentlichen kann sie nur ein Knoten, der mindestens einen Block vorgeschlagen hat.
- Nach den aktuellen Regeln muss der Text mindestens 40 Zeichen haben. Ein langer wird in mehreren Operationen veröffentlicht, bis zu 8, und jede zahlt ihre Gebühr, die den Platz einschließt, den dieses Textstück belegt.
- Erneut zu veröffentlichen ersetzt die vorherige.

Sie lässt sich auch in der Website veröffentlichen, auf der Seite **Rechtliches**, mit der Wallet des Knotens.

**Wo man sie sieht:** am Anfang der Seite **Rechtliches**, für alle, die über deinen Knoten hereinkommen.

## Einen Inhalt nur bei deinem Knoten sperren

Du kannst erreichen, dass **dein** Knoten einen bestimmten Inhalt nicht mehr ausliefert, du allein und ohne auf irgendeine Abstimmung zu warten: weil eine Behörde es von dir verlangt, weil dich jemand darauf hingewiesen hat oder weil du es selbst gesehen hast. Wann das angebracht ist und warum es diesen Weg gibt, steht in [Warum es das gibt und wofür es steht](10-valores.md) und in [Freiheiten und Grenzen](10b-libertades-y-limites.md).

**Wie man ihn einträgt.** Bearbeite `config.json` im Verzeichnis des Knotens und füg die Liste `block` hinzu:

```json
"block": [
  "service:<app id>",
  "record:<store id>:<key>",
  "name:<name>",
  "domain:<domain>",
  "tx:<operation hash>"
]
```

Jeder Eintrag hat eine dieser fünf Formen: eine Anwendung, ein Eintrag eines Datenspeichers, ein Name, eine Domain oder der Inhalt einer Operation. Trag nur die ein, die du brauchst. Die Datei muss gültiges JSON bleiben: Ist sie es nicht, startet der Knoten nicht und protokolliert, warum.

**Ein Neustart ist nötig.** Der Knoten liest die Liste beim Start:

```sh
webchain restart
curl http://localhost:8080/_/api/hidden      # "local" lists what this node blocks on its own
```

**Was das erreicht:**

- Dein Knoten liefert diesen Inhalt in der Website und bei den normalen Abfragen nicht mehr aus. Eine blockierte Anwendung antwortet mit einer Seite, die sagt, dass sie gesperrt wurde; ein blockierter Eintrag kommt ohne Wert an.
- Es ist öffentlich: Die Liste ist in **Netz → Sperrungen** zu sehen, bei deinem Knoten, als nur bei diesem Knoten blockiert.

**Was das nicht erreicht:**

- **Die anderen Knoten liefern ihn weiter aus.** Um ihn im ganzen Netz zu sperren, braucht es eine Abstimmung.
- **Es löscht nichts.** Der Inhalt bleibt in deiner Kopie des Kontobuchs, und diese Kopie wird jedem Knoten vollständig ausgehändigt, der sie anfordert, um auf den Stand zu kommen.
- **Das Programm überwacht den Inhalt nicht für dich.** Du erfährst es, weil dich jemand hinweist oder weil eine Behörde es von dir verlangt.

Geht es bei dem, was zu sperren ist, um personenbezogene Daten, stehen die Grenzen der Löschung in [Personenbezogene Daten](16-datos-personales.md).

## Sicherungskopien

**Was aufzubewahren ist:**

| Was | Warum |
| --- | --- |
| `node.json` und das Passwort (getrennt) | Das ist die Identität des Knotens. Ohne sie liegt der bei dieser Adresse eingesetzte Stake bei einem Knoten, der nicht unterschreiben kann. |
| `wallets/` | Die übrigen Schlüssel des Verzeichnisses. |
| `config.json` | Deine Konfiguration: Adresse, HTTPS, Blockierliste. |
| `genesis.json` | Der Anfang des Netzes. Er lässt sich mit `join` auch erneut von einem anderen Knoten anfordern. |

Das Kontobuch (`blocks.jsonl`, `blobs/`) lässt sich von den anderen Knoten erneut herunterladen, wenn es welche gibt. In einem Netz mit einem einzigen Knoten ist deine Kopie die einzige. `certs/`, `software/`, `node.log` und `lock.<n>` brauchst du nicht aufzubewahren.

**Was du nicht tun solltest:**

- **Kopier das Verzeichnis nicht bei laufendem Knoten.** Das Kontobuch und `votes.log` werden gerade geschrieben, und die Kopie kann unvollständig bleiben. Halt den Knoten an, kopier und starte.
- **Stell keine alte `votes.log` wieder her**, wenn es ein Validator ist, und starte die Kopie nicht, solange das Original läuft. Beides führt zur doppelten Unterschrift.
- **Bewahr das Passwort nicht zusammen mit der Kopie auf.** Die Schlüssel sind verschlüsselt: Wer die Kopie ohne das Passwort erlangt, hat sie nicht.

## Die Wallets des Knotens

Das Verzeichnis des Knotens kann neben der des Knotens weitere Wallets aufbewahren. Sie dienen dazu, im Terminal mit `--from <alias>` Operationen zu unterschreiben.

```sh
webchain wallet new <alias>          # creates a wallet and prints its address
webchain wallet list                 # every wallet in this directory, with balance and stake
webchain wallet export <alias>       # prints the private key (asks for the password)
webchain wallet export node          # this node's key
webchain wallet import <alias>       # stores an existing private key, read from standard input
```

- Der Alias lässt Buchstaben, Ziffern, `-` und `_` zu.
- `wallet import` erhält den Schlüssel nie als Argument: Er bliebe im Verlauf und in der Prozessliste sichtbar. Es liest ihn von der Standardeingabe oder aus der Variable `WEBCHAIN_IMPORT_KEY`.
- `wallet export` zeigt den Schlüssel auf dem Bildschirm. Wer ihn hat, kontrolliert die Wallet. Tu das auf einer Maschine, der du vertraust, und leer danach das Terminal.
- Gibst du `--from` nicht an, nehmen die Befehle, die unterschreiben, die Wallet `founder`, die es nur in dem Verzeichnis gibt, in dem das Netz angelegt wurde.
- `wallet list` braucht einen laufenden Knoten, weil es ihn nach den Guthaben fragt.

Lass auf dem Server nicht mehr Schlüssel liegen, als der Knoten braucht.

## Nützliche Befehle

| Befehl | Wozu |
| --- | --- |
| `webchain join <url>` | Einen Knoten für ein Netz vorbereiten, das es schon gibt. |
| `webchain init` | Ein neues Netz anlegen. |
| `webchain start` | Den Knoten im Vordergrund starten. |
| `webchain start --detach` | Ihn im Hintergrund starten. |
| `webchain stop` | Ihn bitten anzuhalten. |
| `webchain restart` | Ihn anhalten und im Hintergrund erneut starten. |
| `webchain logs --lines 200` | Die letzten Zeilen des Logs ansehen. |
| `webchain status` | Den letzten Block sehen und wie viele Validatoren und bekannte Knoten es gibt. |
| `webchain password` | Das Passwort der Schlüssel ändern. |
| `webchain https <dominio>` | HTTPS mit automatischen Zertifikaten einschalten. |
| `webchain stake <nodo> <cantidad>` | Bei einem Knoten Stake einsetzen. |
| `webchain transfer <dirección> <cantidad>` | Token senden, zum Beispiel freies Guthaben an den Knoten. |
| `webchain autoupdate status` | Die laufende Version sehen und ob die automatische Aktualisierung eingeschaltet ist. |
| `webchain autoupdate on` / `off` | Sie bei diesem Knoten ein- oder ausschalten. |
| `webchain statement <fichero>` | Deine Erklärung veröffentlichen. |
| `webchain wallet new` / `list` / `export` / `import` | Die Wallets des Verzeichnisses verwalten. |
| `webchain --version` | Die Version des Programms sehen. |
| `webchain --help` | Alle Befehle sehen. |

**Weiter:** [`llms.txt`](../llms.txt), die kompakte Zusammenfassung auf Englisch für KI-Agenten. Und wenn du zum Anfang zurückwillst: [Was webchain ist](01-que-es.md).

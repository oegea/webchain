# Installer et maintenir un nœud

**À qui cela s’adresse :** à qui va installer un nœud sur une machine et le maintenir en marche : les commandes exactes, ce qui reste sur le disque et quoi faire quand quelque chose change.

**Ce qu’il vaut mieux avoir lu avant :** [Être validateur](13-ser-validador.md), qui explique ce qu’est valider, ce que l’on reçoit et ce que l’on risque. Cette page ne le répète pas : c’est la partie pratique. Pour comprendre ce que fait le nœud à l’intérieur, [Comment fonctionne le réseau](11-como-funciona.md).

Tout ce qui suit se fait avec le programme `webchain` depuis un terminal. `webchain --help` montre toutes les commandes, et `--lang` change la langue des messages.

## Ce qu’il faut

- **Une machine allumée de façon stable**, avec une connexion à Internet. Le projet n’a pas publié de chiffres de mémoire ni de disque. Au démarrage, le nœud réexécute tout le registre, de sorte que les besoins croissent avec l’usage du réseau.
- **Node.js 22.7 ou ultérieur**, avec `npm`.
- **`git`**, pour télécharger le programme et pour le mettre à jour à la main.
- **Un port que les autres puissent atteindre.** Par défaut, le nœud écoute sur le 8080.
- **Un domaine**, si tu veux une connexion sécurisée (HTTPS). Le nœud utilise alors les ports 80 et 443.
- **Un utilisateur système réservé au nœud.** Ce n’est pas obligatoire, mais c’est le plus prudent : le programme se met à jour tout seul (plus bas), et ce qu’il installe s’exécute avec les permissions de cet utilisateur.

## Obtenir le programme

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain --version
```

Télécharge le dépôt entier, sans `--depth`. La version d’une copie git se calcule à partir du nombre de changements du dépôt, et une copie tronquée en compte trop peu.

Deux choses qu’il vaut mieux savoir dès le début :

- **Le répertoire du nœud.** Tout ce que le nœud garde (clés, configuration, registre) se trouve dans un répertoire. Par défaut, c’est `.webchain`, dans le dossier depuis lequel tu lances la commande. Si tu le veux ailleurs, ajoute `--dir <ruta>` à **toutes** les commandes. Sur cette page, on l’omet.
- **L’`alias` ci-dessus** ne vaut que dans le dossier du programme et dans cette session du terminal.

## Rejoindre un réseau qui existe déjà

```sh
webchain join https://a-node-of-the-network.example --url https://your-node.example
```

`join` demande à ce nœud les données de départ du réseau, crée la clé de ton nœud et laisse le répertoire prêt. Il ne démarre rien. À la fin, il montre **l’adresse du nœud** (elle commence par `w`) : c’est son identité, et c’est à cette adresse que l’on apporte du stake.

| Option | À quoi elle sert |
| --- | --- |
| `--url <dirección>` | L’adresse publique par laquelle les autres atteindront ton nœud. Si tu ne la donnes pas, il reste `http://localhost:<puerto>`, qui ne sert qu’à des essais sur la même machine. |
| `--port <número>` | Le port sur lequel il écoute. Par défaut, 8080. |
| `--dir <ruta>` | Le répertoire du nœud. Par défaut, `.webchain`. |

## Créer un nouveau réseau

Seulement si ce que tu veux, c’est un réseau **à toi**, à part, par exemple pour essayer. Créer son propre réseau ne donne ni jetons ni stake d’aucun autre.

```sh
webchain init --token "Credit" --symbol CRED
```

`init` crée le départ du réseau, le premier nœud (qui valide déjà) et le **portefeuille fondateur**, qui naît avec tous les jetons.

| Option | À quoi elle sert |
| --- | --- |
| `--token "<nombre>"` | Nom du jeton. |
| `--symbol <SÍMBOLO>` | Son symbole : de 2 à 8 lettres ou chiffres. |
| `--supply <cantidad>` | Avec combien de jetons naît le réseau. Par défaut, 100000000. |
| `--stake <cantidad>` | Combien d’entre eux naissent en stake sur le premier nœud. Par défaut, le minimum pour valider avec lequel naît le réseau. |
| `--port`, `--url`, `--dir` | Comme dans `join`. |

Le portefeuille fondateur décide seul au début : tout le stake initial est à lui. Une fois le réseau démarré, le nœud n’en a pas besoin. Garde sa clé hors de la machine (`webchain wallet export founder`) et retires-en le fichier `wallets/founder.json`.

## Ce qui reste dans le répertoire du nœud

| Fichier ou dossier | Ce que c’est |
| --- | --- |
| `node.json` | La clé du nœud, chiffrée avec ton mot de passe. C’est avec elle qu’il signe les blocs. |
| `wallets/` | D’autres portefeuilles gardés dans ce répertoire, chiffrés de la même façon. Avec `init`, c’est ici que se trouve `founder.json`. |
| `config.json` | La configuration de **ce** nœud : port, adresse, nœuds qu’il connaît, mise à jour automatique, HTTPS et liste locale de blocage. |
| `genesis.json` | Le départ du réseau. Il est identique sur tous les nœuds du même réseau. |
| `blocks.jsonl` | Le registre : un bloc par ligne, avec ses signatures. |
| `blobs/` | Les fichiers des applications publiées. |
| `votes.log` | Ce que ce nœud a signé. Il l’empêche de signer deux fois la même chose. |
| `lock.<n>` | Signale qu’un nœud est en marche avec ce répertoire. C’est le programme qui le gère. |
| `node.log` | Le journal du nœud quand il tourne en arrière-plan. |
| `software/` | Les versions installées par la mise à jour automatique. |
| `certs/` | Les certificats HTTPS, si tu l’actives. |
| `repair.json` | Seulement si le nœud a dû se réparer après être resté seul sur une branche. |

Les clés, la configuration et le registre sont créés lisibles uniquement par l’utilisateur qui exécute le nœud.

## Le mot de passe des clés

La première fois que tu crées une clé dans un répertoire (`init`, `join` ou `wallet new`), le programme te demande de **choisir un mot de passe** : deux fois, sans montrer ce que tu tapes, et de 8 caractères ou plus. C’est avec lui que sont chiffrées toutes les clés privées de ce répertoire. Sur le disque, seule l’adresse reste lisible.

Il est redemandé chaque fois qu’une clé est nécessaire : pour démarrer le nœud, pour signer une opération et pour exporter une clé. Le nœud n’a sa clé en mémoire que tant qu’il est en marche.

**Un mot de passe oublié ne peut pas être récupéré.** Garde-le en lieu sûr, hors de la machine.

Le programme le cherche dans cet ordre :

1. dans le fichier que tu indiques avec `--password-file <fichero>` ;
2. dans la variable d’environnement `WEBCHAIN_PASSWORD` ;
3. en le demandant dans le terminal.

```sh
webchain start --password-file /etc/webchain/password.txt
```

**Démarrer sans personne devant.** Un nœud qui démarre tout seul (après un redémarrage de la machine, par exemple) a besoin de trouver le mot de passe quelque part, et il n’y a que ces deux façons : le fichier ou la variable. Les clés sont alors aussi sûres que cet endroit. Que seul l’utilisateur du nœud ou l’administrateur puisse le lire, et mieux vaut le coffre à secrets de ton système qu’un fichier à côté des clés.

**Le changer :**

```sh
webchain password
```

Il demande l’actuel et le nouveau (deux fois). Il chiffre de nouveau toutes les clés du répertoire, toutes ou aucune : s’il est interrompu, la commande suivante termine le changement ou les laisse toutes avec le mot de passe précédent. Pour le faire sans terminal, le nouveau se passe dans la variable `WEBCHAIN_NEW_PASSWORD`. Un nœud en marche continue de fonctionner ; le nouveau mot de passe sera nécessaire au prochain démarrage, alors change-le aussi là où tu le gardes pour le démarrage.

## Démarrer, arrêter et regarder

```sh
webchain start               # foreground: stops with Ctrl+C or when you close the terminal
webchain start --detach      # background: asks for the password, starts the node and returns
webchain stop                # asks the background node to stop
webchain restart             # stops it and starts it again in the background
webchain logs                # the last 40 lines of <dir>/node.log
webchain logs --lines 200
webchain status              # chain, last block, validators, known nodes, token
```

- **`start`** laisse le nœud au premier plan et écrit dans le terminal ce qu’il consigne. Avec `--port` ou `--url`, il change le port ou l’adresse, et le changement reste enregistré.
- **`start --detach`** le laisse en arrière-plan. Le mot de passe passe au nœud en mémoire : il n’est pas écrit sur le disque. Ce qu’il consigne va dans `node.log`.
- **`stop` et `restart` demandent au nœud de s’arrêter** ; ils ne tuent aucun processus. S’il y a dans le répertoire un processus qui pourrait être le nœud mais qui ne répond pas comme tel, ils n’arrêtent rien, ne démarrent rien et te le disent. `restart` vérifie le mot de passe avant d’arrêter, et si le nœud n’était pas en marche, il le démarre.
- **`status`** interroge le nœud de ce répertoire. Avec `--node <dirección>`, il en interroge un autre.
- **Tant qu’il recharge le registre, le nœud ne répond pas encore.** Juste après le démarrage, `status` peut dire qu’il n’y a pas de connexion, et `stop` que le processus ne répond pas. Attends et recommence.

Il ne peut y avoir qu’un seul nœud en marche par répertoire. Un second démarrage est refusé, et il le dit.

### Ce qu’est le lanceur

`webchain start` n’est pas le nœud : c’est un petit **lanceur** qui démarre le nœud comme processus enfant. Il fait quatre choses :

1. Il choisit quel programme démarrer : la version installée par la mise à jour automatique, si elle est plus récente que le programme depuis lequel tu le lances ; sinon, celui-ci.
2. Il passe le mot de passe au nœud à chaque démarrage, sans le laisser sur le disque ni à la vue d’autres processus.
3. Il le redémarre quand le nœud se termine en le demandant : parce qu’il a installé une nouvelle version, ou parce qu’il s’est réparé après être resté seul sur une branche.
4. Il revient à la version précédente si une version installée ne démarre pas (plus bas).

**Ce n’est pas un superviseur.** Si le nœud meurt de lui-même, le lanceur se termine avec lui et personne ne le redémarre.

### Après une coupure ou un redémarrage de la machine

Un nœud démarré à la main (`start` ou `start --detach`) **ne revient pas tout seul**. Il faut le démarrer de nouveau et donner le mot de passe.

Au démarrage, le nœud réexécute le registre qu’il a sur le disque, demande aux autres les blocs qui lui manquent et continue. Ce qu’il avait déjà signé est dans `votes.log`, et il ne le signe pas deux fois. Si `votes.log` existe et ne peut pas être lu, le nœud ne démarre pas : ne le supprime pas sans savoir jusqu’à quel bloc il a signé.

Un cas rare : après une panne de courant, le système peut avoir donné le numéro de processus du nœud mort à un autre programme. Dans le doute, le nœud ne démarre pas, et il te dit quel fichier `lock.<n>` supprimer. Ne le supprime que si tu es sûr qu’aucun nœud n’est en marche avec ce répertoire.

Le nœud s’arrête aussi exprès dans certains cas, et il le consigne : s’il ne peut pas écrire sur le disque, ou si le réseau est passé à une version de protocole que ton programme ne connaît pas (il cesse alors de proposer et de signer jusqu’à ce que tu le mettes à jour).

### Que le système le démarre

Pour un nœud stable, laisse le système le démarrer et le surveiller. Avec systemd :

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

`/etc/webchain/password.env` contient une seule ligne, `WEBCHAIN_PASSWORD=…`, et seul l’administrateur doit pouvoir la lire (`chmod 600`).

Pour un même répertoire, utilise systemd **ou** `--detach`, pas les deux. Avec systemd, utilise `systemctl` pour arrêter et redémarrer, et `journalctl` pour lire le journal.

## HTTPS

```sh
webchain https your-node.example
webchain restart
```

La première commande ne change que la configuration ; elle vaut à partir du démarrage suivant. Dès lors, le nœud écoute sur le port 80 (HTTP) et sur le 443 (HTTPS), son adresse devient `https://your-node.example`, et il demande et renouvelle tout seul les certificats auprès de Let’s Encrypt. En l’activant, tu acceptes les conditions de Let’s Encrypt.

Ce qu’il faut **avant** :

- **DNS.** Le domaine doit pointer vers la machine du nœud. L’autorité de certification vérifie le nom en atteignant le nœud par le port 80.
- **Ports.** Le 80 et le 443 doivent être ouverts depuis Internet. Sur la plupart des systèmes, les ports en dessous de 1024 exigent des permissions spéciales : tiens-en compte si le nœud tourne avec un utilisateur dédié.

Variantes :

```sh
webchain https www.example.com example.com             # several names: the first is the main address
webchain https your-node.example --email you@example.com   # contact address for the certificate authority
webchain https your-node.example --proxy               # keep the node on its port, behind a reverse proxy (Caddy)
```

- Avec plusieurs noms, tous doivent pointer vers la machine. Répéter la commande remplace la liste.
- Avec `--proxy`, le nœud ne demande pas de certificats : la commande écrit un fichier `Caddyfile` dans le répertoire du nœud, et c’est Caddy, placé devant, qui répond sur les ports 80 et 443.

Le nœud demande en outre le certificat de chaque domaine personnalisé que quelqu’un a loué sur le réseau, qui est vérifié et qui pointe par DNS vers ton nœud. Tu n’as rien à faire pour cela.

## Valider

Ton nœud sert le réseau dès qu’il démarre. Pour qu’en plus il **valide**, son adresse doit réunir le minimum de stake : en ce moment, {{tokens:minStake}}.

Apporter du stake est une opération que signe **qui a les jetons**, pas le nœud. Cela se fait depuis le site, ou depuis un terminal avec un portefeuille gardé dans ce répertoire :

```sh
webchain stake <node-address> <amount> --from <alias>
webchain transfer <node-address> <amount> --from <alias>     # a small free balance for the node's own fees
```

La seconde commande envoie du solde libre au portefeuille du nœud. Il en a besoin pour ce qu’il signe de lui-même (chaque vérification d’un domaine nécessite d’avoir {{maxfee:transfer}} de libre) et pour publier sa déclaration.

Trois choses que doit garder à l’esprit qui maintient un validateur. Le détail est dans [Être validateur](13-ser-validador.md) :

- **Si le nœud ne signe pas**, il n’y a pas de pénalité et personne ne l’écarte. Mais son stake ne rapporte pas, il ne propose pas de blocs, et il continue de compter pour les deux tiers nécessaires : avec suffisamment de nœuds tombés, le réseau s’arrête. Le site le montre dans **Réseau**, et avertit ceux qui lui ont apporté du stake.
- **La double signature est pénalisée** : une partie du stake du nœud est détruite (en ce moment, {{param:slashPct}} %), y compris de celui que d’autres ont apporté. C’est presque toujours une négligence, et il y en a deux à éviter :
  - **Jamais deux nœuds avec la même clé.** Ne démarre pas une copie du répertoire sur une autre machine tant que l’original est encore en marche. Pour déménager un nœud : arrête l’ancien, copie le répertoire entier, vérifie que l’ancien ne va pas redémarrer tout seul, et démarre le nouveau.
  - **Ne restaure jamais un ancien `votes.log`** sur un validateur. Le nœud pourrait signer de nouveau quelque chose qu’il a déjà signé.
- **La clé du nœud est sur la machine**, parce qu’il signe avec elle. Protège la machine et le mot de passe.

## Mises à jour

### Automatique

`init` et `join` la laissent **activée**. Le nœud installe tout seul les versions que publie le portefeuille que le stake a autorisé par vote. Si le réseau n’en a autorisé aucun, personne ne peut publier et chaque nœud se met à jour à la main.

```sh
webchain autoupdate status     # the setting, the running version, the authorised wallet, the latest release
webchain autoupdate off        # this node is updated by hand from now on
webchain autoupdate on
```

`on` et `off` valent tout de suite, y compris avec le nœud en marche, sans le redémarrer. C’est un réglage de ton nœud : personne d’autre n’en décide.

Comment cela se passe :

1. Le nœud voit dans le registre une version plus récente que la sienne, signée par le portefeuille autorisé, et attend le délai que le réseau a fixé.
2. Il l’installe dans un dossier à part, `software/<huella>/`, dans le répertoire du nœud. Il ne touche ni au programme en marche ni à ta copie git.
3. Il vérifie que la nouvelle version démarre pour l’essentiel, attend un temps au hasard (pour que tous les nœuds ne redémarrent pas en même temps) et se termine. Le lanceur démarre la nouvelle.

Ce dont la machine a besoin :

- **Que le nœud ait été démarré avec `webchain start`** (directement, avec `--detach` ou depuis systemd) : c’est le lanceur qui démarre la nouvelle version.
- **`npm` et un accès au registre de paquets**, quand une version change ses dépendances.
- **De l’espace disque** pour deux versions : on conserve celle en vigueur et la précédente, et les plus anciennes sont supprimées.

**Avant de la laisser activée**, lis le risque dans [Comment fonctionne le réseau](11-como-funciona.md) et dans [Être validateur](13-ser-validador.md) : qui contrôle le portefeuille autorisé exécute du code sur ta machine, avec les permissions de l’utilisateur du nœud.

### Retour en arrière

Il est automatique et couvre un seul cas : que la nouvelle version **ne démarre pas**. Si une version installée meurt trois fois de suite avant d’avoir tourné une minute, le lanceur la note comme défaillante (`software/bad.json`), revient à la précédente et continue. Ce nœud ne l’installe plus.

Si la précédente ne démarre pas non plus, la panne ne vient pas de la version (un port occupé, le disque plein) : le lanceur retire la marque, le consigne et se termine, pour que tu regardes toi-même.

Il ne couvre pas une version qui démarre et se comporte mal. Et `autoupdate off` empêche l’installation de nouvelles versions, mais ne désinstalle pas celle qui est déjà là : c’est toujours elle qui démarre tant qu’elle est plus récente que ta copie du programme.

### À la main

```sh
git pull && npm ci
webchain restart                 # or: sudo systemctl restart webchain
```

Si tu maintiens plusieurs nœuds, mets-les à jour un par un. Le lanceur est la seule pièce qui ne se met pas à jour toute seule : il change quand tu mets à jour à la main.

### Les versions de protocole ont une date

Quand le réseau approuve une nouvelle version de protocole, elle entre en vigueur passé un délai depuis l’approbation : en ce moment, {{param:protocolHours}} heures, ou {{param:protocolUrgentHours}} si elle a été approuvée comme urgente. Ce sont des réglages du réseau et ils peuvent valoir 0 ; elle s’applique alors dès le bloc suivant. La date exacte se voit dans **Réseau → Gouvernance**. Ton nœud doit être à jour avant. Sinon, il cesse de proposer et de signer jusqu’à ce que tu le mettes à jour, et il le note dans son journal.

## Ta déclaration

Qui maintient un nœud délivre depuis sa machine ce qu’héberge le réseau. La déclaration est un texte à toi, public, qui dit **sous quelle loi tu opères, à quoi tu t’engages et comment te signaler un contenu**. Elle sert à ce que celui qui trouve quelque chose d’illicite sache à qui écrire.

Elle s’écrit dans un fichier texte, avec les paragraphes séparés par une ligne vide, et se publie avec :

```sh
webchain statement statement.txt
webchain statement --remove          # withdraws it
```

- C’est le portefeuille du nœud qui la signe, et qui paie les frais : il a besoin de solde libre.
- Seul peut la publier un nœud qui a proposé au moins un bloc.
- Avec les règles actuelles, le texte doit avoir au moins 40 caractères. Un texte long se publie en plusieurs opérations, jusqu’à 8, et chacune paie ses frais, qui comprennent la place qu’occupe ce morceau de texte.
- Publier de nouveau remplace la précédente.

Elle peut aussi se publier depuis le site, sur la page **Mentions légales**, avec le portefeuille du nœud.

**Où on la voit :** au début de la page **Mentions légales**, pour qui entre par ton nœud.

## Retirer un contenu seulement sur ton nœud

Tu peux faire en sorte que **ton** nœud cesse de servir un contenu précis, toi seul et sans attendre aucun vote : parce qu’une autorité l’exige de toi, parce que quelqu’un te l’a signalé ou parce que tu l’as vu toi-même. Quand cela s’impose et pourquoi cette voie existe, c’est dans [Pourquoi il existe et ce qu’il défend](10-valores.md) et dans [Libertés et limites](10b-libertades-y-limites.md).

**Comment on l’ajoute.** Modifie `config.json`, dans le répertoire du nœud, et ajoute la liste `block` :

```json
"block": [
  "service:<app id>",
  "record:<store id>:<key>",
  "name:<name>",
  "domain:<domain>",
  "tx:<operation hash>"
]
```

Chaque entrée a l’une de ces cinq formes : une application, une donnée d’un espace de données, un nom, un domaine ou le contenu d’une opération. Ne mets que celles dont tu as besoin. Le fichier doit rester du JSON valide : s’il ne l’est pas, le nœud ne démarre pas et consigne pourquoi.

**Il faut redémarrer.** Le nœud lit la liste au démarrage :

```sh
webchain restart
curl http://localhost:8080/_/api/hidden      # "local" lists what this node blocks on its own
```

**Ce que cela atteint :**

- Ton nœud cesse de servir ce contenu sur le site et dans les requêtes normales. Une application bloquée répond par une page qui dit qu’elle a été retirée ; une donnée bloquée arrive sans valeur.
- C’est public : la liste se voit dans **Réseau → Retraits**, sur ton nœud, comme bloqué seulement sur ce nœud.

**Ce que cela n’atteint pas :**

- **Les autres nœuds continuent de le servir.** Pour le retirer de tout le réseau, il faut un vote.
- **Cela n’efface rien.** Le contenu reste dans ta copie du registre, et cette copie est remise entière à tout nœud qui la demande pour se mettre à jour.
- **Le programme ne surveille pas le contenu à ta place.** Tu l’apprends parce que quelqu’un te le signale ou parce qu’une autorité l’exige de toi.

Si ce qu’il faut retirer, ce sont des données à caractère personnel, les limites de l’effacement sont dans [Données à caractère personnel](16-datos-personales.md).

## Sauvegardes

**Quoi garder :**

| Quoi | Pourquoi |
| --- | --- |
| `node.json` et le mot de passe (séparément) | C’est l’identité du nœud. Sans elle, le stake apporté à cette adresse reste sur un nœud qui ne peut pas signer. |
| `wallets/` | Les autres clés du répertoire. |
| `config.json` | Ta configuration : adresse, HTTPS, liste de blocage. |
| `genesis.json` | Le départ du réseau. On peut aussi le redemander à un autre nœud avec `join`. |

Le registre (`blocks.jsonl`, `blobs/`) peut être téléchargé de nouveau depuis les autres nœuds, s’il y en a. Sur un réseau d’un seul nœud, la seule copie est la tienne. `certs/`, `software/`, `node.log` et `lock.<n>` n’ont pas besoin d’être gardés.

**Quoi ne pas faire :**

- **Ne copie pas le répertoire avec le nœud en marche.** Le registre et `votes.log` sont en cours d’écriture, et la copie peut rester à moitié faite. Arrête le nœud, copie et démarre.
- **Ne restaure pas un ancien `votes.log`** sur un validateur, et ne démarre pas la copie tant que l’original fonctionne. Les deux mènent à la double signature.
- **Ne garde pas le mot de passe avec la copie.** Les clés sont chiffrées : qui obtient la copie sans le mot de passe ne les a pas.

## Les portefeuilles du nœud

Le répertoire du nœud peut garder d’autres portefeuilles, en plus de celui du nœud. Ils servent à signer des opérations depuis le terminal avec `--from <alias>`.

```sh
webchain wallet new <alias>          # creates a wallet and prints its address
webchain wallet list                 # every wallet in this directory, with balance and stake
webchain wallet export <alias>       # prints the private key (asks for the password)
webchain wallet export node          # this node's key
webchain wallet import <alias>       # stores an existing private key, read from standard input
```

- L’alias admet des lettres, des chiffres, `-` et `_`.
- `wallet import` ne reçoit jamais la clé comme argument : elle resterait visible dans l’historique et dans la liste des processus. Il la lit sur l’entrée standard ou dans la variable `WEBCHAIN_IMPORT_KEY`.
- `wallet export` montre la clé à l’écran. Qui l’a contrôle le portefeuille. Fais-le sur une machine de confiance et nettoie le terminal ensuite.
- Si tu n’indiques pas `--from`, les commandes qui signent utilisent le portefeuille `founder`, qui n’existe que dans le répertoire où le réseau a été créé.
- `wallet list` a besoin que le nœud soit en marche, parce qu’il lui demande les soldes.

Ne laisse pas sur le serveur plus de clés que le nœud n’en a besoin.

## Commandes utiles

| Commande | À quoi elle sert |
| --- | --- |
| `webchain join <url>` | Préparer un nœud pour un réseau qui existe déjà. |
| `webchain init` | Créer un nouveau réseau. |
| `webchain start` | Démarrer le nœud au premier plan. |
| `webchain start --detach` | Le démarrer en arrière-plan. |
| `webchain stop` | Lui demander de s’arrêter. |
| `webchain restart` | L’arrêter et le démarrer de nouveau en arrière-plan. |
| `webchain logs --lines 200` | Voir les dernières lignes du journal. |
| `webchain status` | Voir le dernier bloc et combien de validateurs et de nœuds connus il y a. |
| `webchain password` | Changer le mot de passe des clés. |
| `webchain https <dominio>` | Activer HTTPS avec des certificats automatiques. |
| `webchain stake <nodo> <cantidad>` | Apporter du stake à un nœud. |
| `webchain transfer <dirección> <cantidad>` | Envoyer des jetons, par exemple du solde libre au nœud. |
| `webchain autoupdate status` | Voir la version en marche et si la mise à jour automatique est activée. |
| `webchain autoupdate on` / `off` | L’activer ou la désactiver sur ce nœud. |
| `webchain statement <fichero>` | Publier ta déclaration. |
| `webchain wallet new` / `list` / `export` / `import` | Gérer les portefeuilles du répertoire. |
| `webchain --version` | Voir la version du programme. |
| `webchain --help` | Voir toutes les commandes. |

**Suivant :** [`llms.txt`](../llms.txt), le résumé compact en anglais pour les agents d’IA. Et si tu veux revenir au début : [Qu’est-ce que webchain](01-que-es.md).

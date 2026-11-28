# Être validateur

**À qui s’adresse cette page :** à qui veut comprendre ce qu’est valider et ce qu’implique le fait de maintenir un nœud.

**Ce qu’il vaut mieux avoir lu avant :** [Comment on obtient les jetons](03-como-se-obtienen.md), [Comment fonctionne le réseau](11-como-funciona.md) et [Répartition et gouvernance](12-reparto-y-gobierno.md).

**Où l’on en est aujourd’hui :** On ne cherche pas de validateurs : il n’y a ni appel à candidatures ni conditions publiées. Les nœuds qui valident sont ceux de l’auteur et de personnes qu’il connaît personnellement et qui font partie du projet, avec qui il en a parlé. Le protocole est ouvert : n’importe qui peut monter un nœud avec le programme, qui est libre. Monter son propre nœud, ou son propre réseau, ce n’est pas recevoir des jetons ni du stake de celui-ci.

## Ce qu’est valider

Un validateur est un nœud ayant assez de stake à son nom. Il fait deux choses :

- **Il propose des blocs quand vient son tour.** Il prend des opérations en attente, les exécute et diffuse le bloc.
- **Il vérifie et signe les blocs des autres.** Il exécute chaque bloc proposé de son côté et ne le signe que s’il obtient exactement le même résultat.

Un bloc est définitif quand il est signé par des validateurs ayant plus des deux tiers du stake qui valide. Avec le stake réparti, aucun validateur ne décide seul. Au début, ce n’est pas le cas : tant qu’un nœud réunit plus des deux tiers du stake qui valide, ses signatures suffisent à confirmer un bloc, et sans lui le réseau s’arrête.

Maintenir un nœud et gouverner le réseau sont deux choses distinctes. Le vote appartient à qui **apporte** le stake, non à qui maintient la machine. Si d’autres personnes apportent du stake à ton nœud, ce sont elles qui votent avec le leur.

## Ce qu’il faut

**Une machine allumée de façon stable.** Pour un petit réseau, une machine modeste suffit ; le projet n’a pas publié de chiffres de mémoire ni de disque. Tiens compte de deux limites actuelles : au démarrage, le nœud réexécute tout le registre, et il garde l’historique en mémoire, de sorte que les besoins croissent avec l’usage.

**Node.js 22.7 ou ultérieur**, et le programme du dépôt.

**Une connexion stable et une adresse web que les autres puissent atteindre.** Un nœud écoute par défaut sur le port 8080. Pour un nœud public, mieux vaut un domaine et une connexion sécurisée (HTTPS) : le programme demande et renouvelle les certificats tout seul (`webchain https tu-dominio.example`), une fois que le domaine pointe vers la machine. Cette commande fait passer le nœud aux ports 80 et 443, qui sur la plupart des systèmes exigent des permissions spéciales : tiens-en compte si tu l’exécutes avec un utilisateur dédié.

**Du stake.** Le nœud valide quand il réunit le minimum : en ce moment, {{tokens:minStake}}. Peuvent l’apporter la personne qui le maintient, d’autres personnes ou un mélange. Sur ce réseau, ce stake est apporté ou cédé par l’auteur.

**Du solde libre sur le portefeuille du nœud.** Le nœud signe de lui-même la vérification des domaines, qui consomme des frais (signaler une double signature est gratuit tant qu’il y a une pénalité). Avec les réglages d’aujourd’hui, très peu suffit : chaque vérification nécessite d’avoir {{maxfee:transfer}} de libre. Ce solde, c’est celui qui maintient le nœud, ou n’importe qui, qui l’envoie à l’adresse du nœud ; ce que le réseau remet avec **Demander des tokens** convient pour cela.

**Du temps et l’envie de le maintenir.** C’est un programme expérimental : il faudra mettre à jour, regarder ce que le nœud consigne et réagir si quelque chose échoue.

## Ce que tu reçois

- **Ce qui n’est pas détruit des frais des blocs que tu proposes** (en ce moment, {{param:burnPct}} % sont détruits). Cela arrive sur le portefeuille du nœud. Tu proposes en proportion du stake de ton nœud.
- **Le rendement du stake que tu as toi-même apporté**, au pourcentage fixé par un réglage (en ce moment, {{pct:rewardBps}} % par an), tant que ton nœud valide et signe. Le rendement du stake que d’autres t’apportent est à eux.
- **Un vote**, en proportion de ton propre stake.

Ce que l’on reçoit ici, c’est du poids sur le réseau et de la marge pour l’utiliser, pas de l’argent. Avec les réglages d’aujourd’hui, ce que rapporte le stake d’un validateur permet d’utiliser le réseau confortablement.

## Ce que tu risques

**Le stake cédé.** Si l’auteur cède du stake à quelqu’un, il le fait sans rien en échange, et qui le reçoit décide de ce qu’il en fait. Le jeton cédé peut porter une restriction technique (« stake obligatoire » jusqu’à une date) : c’est une propriété de ces jetons. Avec elle, ils ne peuvent pas être sortis du stake avant la date, mais ils peuvent être déplacés vers un autre nœud (ce qui est déplacé reste un temps « en transit » avant de pouvoir être déplacé de nouveau). Tant qu’ils sont sur un nœud éteint, ils comptent pour les deux tiers, ne signent pas et ne rapportent pas.

**La double signature.** Si ton nœud signe, lors de la même tentative, deux versions différentes du même bloc, n’importe qui peut présenter les deux signatures comme preuve, et une partie du stake du nœud est détruite (en ce moment, {{param:slashPct}} %) : du tien **et de celui de ceux qui te l’ont apporté**. Nul besoin de mauvaise foi. Les causes habituelles sont des négligences :

- démarrer deux nœuds avec la même clé (`node.json`) ;
- restaurer une ancienne copie du fichier de signatures du nœud (`votes.log`, dans le répertoire du nœud) sur un validateur en marche.

**L’inactivité.** Si ton nœud ne signe pas, il n’y a pas de pénalité et personne ne l’écarte. Mais tant qu’il ne signe pas, son stake ne rapporte pas, tu ne proposes pas de blocs, et le site avertit ceux qui t’ont apporté du stake que leur part ne rapporte pas. Ils peuvent l’emporter vers un autre nœud quand ils veulent.

Il y a en outre un effet sur tous : le stake d’un nœud tombé continue de compter pour les deux tiers nécessaires. Avec suffisamment de nœuds tombés, le réseau s’arrête.

**La clé du nœud.** Elle doit se trouver sur la machine, parce que le nœud signe avec elle. Si elle fuit, quelqu’un peut signer au nom de ton nœud et provoquer une pénalité.

**La mise à jour automatique.** Si tu la laisses activée (elle l’est par défaut), qui contrôle le portefeuille de publication exécute du code sur ta machine. Lis d’abord ce qu’en dit [Comment fonctionne le réseau](11-como-funciona.md), et exécute le nœud avec un utilisateur système dédié.

**Ta responsabilité.** C’est le risque le plus sérieux pour une personne réelle. Qui maintient un nœud délivre depuis sa machine ce qu’héberge le réseau, et en répond selon la loi du lieu où il vit. Pour cela, tu as deux outils :

- **Bloquer un contenu sur ton nœud**, toi seul. Cela se fait en ajoutant le contenu à la liste `block` du fichier `config.json` du nœud, sous l’une de ces formes : `service:<identificador de la aplicación>`, `record:<almacén>:<clave>`, `name:<nombre>`, `domain:<dominio>` ou `tx:<huella de la operación>`. Le nœud lit cette liste au démarrage (il faut le redémarrer pour que le changement prenne effet), et il la montre publiquement.
- **Publier ta déclaration** : sous quelle loi tu opères, à quoi tu t’engages et comment te signaler un contenu. Elle apparaît au début de la page **Mentions légales** pour qui entre par ton nœud. Elle se publie depuis cette même page avec le portefeuille du nœud, ou avec `webchain statement fichero.txt`. Peut le faire un nœud qui a proposé au moins un bloc.

Comment tu apprends qu’il y a quelque chose à bloquer : parce que quelqu’un te le signale par le contact que tu as publié, ou parce qu’une autorité l’exige. Le programme ne surveille pas le contenu à ta place.

## Comment on le monte, en résumé

Le fichier `README.md` du dépôt contient le pas-à-pas. Le guide pratique, commande par commande, se trouve dans [Installer et maintenir un nœud](24-operar-un-nodo.md). Dans les grandes lignes :

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain join https://un-nodo-de-la-red.example --url https://tu-nodo.example
webchain start
```

`join` te demande de choisir un mot de passe (il protège la clé du nœud sur le disque) et te montre **l’adresse du nœud**. Le nœud télécharge le registre, le vérifie en le réexécutant et commence à servir. Pour qu’il valide, quelqu’un doit apporter du stake à cette adresse jusqu’à atteindre le minimum.

Pour un nœud stable, laisse le système le démarrer (le `README.md` fournit un exemple). Garde à l’esprit qu’un nœud qui démarre sans personne devant lui a besoin de trouver son mot de passe quelque part, et les clés sont alors aussi sûres que cet endroit.

## Comment on le maintient

- **Mettre à jour.** Par défaut, le nœud se met à jour tout seul avec ce que publie le portefeuille autorisé. Tu peux le voir et le changer avec `webchain autoupdate status`, `off` et `on`. À la main : `git pull && npm ci` et `webchain restart`.
- **Les versions de protocole ont une date.** Quand l’une est approuvée, ton nœud doit être à jour avant l’heure où elle entre en vigueur : en ce moment, {{param:protocolHours}} heures après son approbation (si ce délai est 0, sur-le-champ). Sinon, il s’arrête tout seul jusqu’à ce que tu le mettes à jour.
- **Sauvegardes.** Garde une copie du répertoire du nœud, mais **ne restaure jamais un ancien fichier de signatures** sur un validateur en marche : il pourrait signer de nouveau quelque chose qu’il a déjà signé.
- **Regarder.** `webchain status` montre le numéro du dernier bloc et combien de validateurs et de nœuds connus il y a ; `webchain logs`, ce que le nœud consigne. Sur le site, **Réseau** montre si ton nœud signe.
- **Répartir le risque.** Ne mets pas plusieurs validateurs sur la même machine ni chez le même fournisseur.

## La phase actuelle

C’est un projet personnel. Le réseau a commencé avec un nœud, celui de l’auteur. On ne cherche pas de validateurs : il n’y a ni appel à candidatures ni conditions publiées. Les nœuds qui valident sont ceux de l’auteur et de personnes qu’il connaît personnellement et qui font partie du projet, avec qui il en a parlé. Le protocole est ouvert : n’importe qui peut monter un nœud avec le programme, qui est libre. Répartir la gouvernance du réseau reste un objectif, et cela se fait par cette voie : en cédant du stake à des personnes que l’auteur connaît.

Pour écrire à l’auteur : par e-mail à `imoriol@duck.com`, ou sur `https://github.com/oegea/webchain` (ce dernier est public).

**Suivant :** [Sécurité du projet](14-seguridad-del-proyecto.md)

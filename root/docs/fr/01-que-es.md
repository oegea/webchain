# Qu’est-ce que webchain

**À qui s’adresse cette page :** à toute personne qui découvre le réseau. Pas besoin de savoir programmer ni d’avoir déjà utilisé une cryptomonnaie.

**Ce qu’il vaut mieux avoir lu avant :** rien. C’est la première page.

Si tu veux seulement utiliser le réseau, il te suffit de lire jusqu’à « Portefeuille et adresse » puis de passer à [Premiers pas](05-primeros-pasos.md). Le reste explique comment il tient debout et qui décide.

## Le problème de départ

Quand tu ouvres une page web, ton navigateur la demande à un ordinateur précis, qui se trouve quelque part et appartient à quelqu’un : presque toujours à une entreprise. Cette entreprise conserve la page, conserve ce que tu y écris et décide de ce qu’il advient de tout cela. Elle peut changer les conditions, augmenter le prix, retirer la page ou fermer. Il n’est pas nécessaire qu’elle soit de mauvaise foi : il suffit que cela cesse de l’intéresser.

Pour la plupart des choses, cela fonctionne bien. L’inconvénient apparaît quand il t’importe de savoir **qui décide**. Si tu publies quelque chose sur l’ordinateur d’un autre, c’est l’autre qui décide.

## L’idée

webchain essaie une réponse différente : que la page ne vive pas sur l’ordinateur d’une seule entreprise, mais sur les ordinateurs de plusieurs personnes à la fois, et que ces personnes doivent se mettre d’accord pour changer quoi que ce soit.

Pense à une copropriété qui tient un registre de procès-verbaux. Si le registre n’est gardé que par le président, il faut lui faire confiance. Si chaque copropriétaire garde une copie identique et qu’une nouvelle inscription ne vaut que lorsqu’une large majorité la signe, il n’est plus nécessaire de faire confiance à quelqu’un en particulier : pour falsifier le registre, il faudrait convaincre presque tout le monde.

Comme dans une copropriété, en outre, la signature de chaque copropriétaire ne pèse pas autant : elle pèse selon ses tantièmes. Ici aussi il y a des tantièmes, et l’on explique plus bas d’où ils viennent.

C’est, en substance, ce que fait ce réseau. Il est pensé pour qui veut publier quelque chose de petit — des notes, un sondage, le tableau d’affichage d’une association — sans dépendre d’une plateforme.

## Où aller et comment cette documentation est organisée

**Le réseau s’utilise depuis un navigateur ordinaire, à une adresse web : {{site:url}}.** C’est l’adresse web de l’ordinateur du réseau depuis lequel tu lis ceci. Il y en a d’autres, chacun avec sa propre adresse web, et tous montrent le même site et les mêmes données (sauf ce que chacun a décidé de ne pas montrer sur le sien).

Cette documentation comporte trois parties :

- **Pour qui découvre le réseau** : ce que c’est, le jeton, comment on obtient des jetons, comment prendre soin de ton portefeuille et les premiers pas.
- **Pour qui veut comprendre ou soutenir le projet** : valeurs, fonctionnement, répartition de la gouvernance, être validateur, sécurité, [le jeton et la loi](15-el-token-y-la-ley.md) et [données à caractère personnel](16-datos-personales.md).
- **Pour les développeurs**.

Si tu ne dois en lire qu’une de plus, que ce soit [Le jeton](02-el-token.md).

## Pourquoi il faut un jeton

Imagine un réseau ouvert où publier ne coûterait rien. Il se remplirait aussitôt : des robots publiant des déchets sans arrêt, et les ordinateurs qui le font tenir, saturés. Il faut quelque chose qui limite ce que chacun peut écrire.

Un système avec un propriétaire résoudrait cela par des permissions : « toi, je te laisse publier tant ». Le programme de ce réseau n’a pas de propriétaire qui accorde des permissions. La limite est quelque chose que chaque personne peut **avoir, dépenser et passer à une autre sans demander la permission à personne**. C’est cela, le jeton : une unité qui mesure combien tu peux utiliser le réseau. Il fonctionne comme un carnet de tickets : chaque chose que tu écris en dépense un peu.

Au début, presque tous les jetons sont détenus par une personne, l’auteur, et c’est pourquoi il faut aujourd’hui les lui demander. À mesure qu’il en cédera, d’autres personnes pourront en donner.

Le jeton de ce réseau **n’est pas de l’argent**. L’auteur ne le vend pas : pour en obtenir de lui, tu ne verses pas d’euros. Ce qu’il « vaut », c’est ce qu’il permet de faire : utiliser le réseau et peser dans ses décisions.

## Les notions, une par une

Chaque mot s’appuie sur les précédents. À la fin de la page, un glossaire les reprend tous.

### Réseau

Un ensemble d’ordinateurs reliés entre eux qui exécutent le même programme et se parlent par internet. Ici, « le réseau » est cet ensemble, pas une entreprise ni un lieu.

### Nœud

Chacun de ces ordinateurs. Un nœud est maintenu par une personne (ou une organisation) qui a décidé d’installer le programme du réseau et de le laisser allumé. Tous les nœuds conservent la même chose et montrent la même chose, sauf ce que la personne qui maintient un nœud a décidé de ne pas montrer sur le sien (voir [Pourquoi il existe et ce qu’il défend](10-valores.md)).

*Exemple :* si le nœud d’Ana s’éteint, tu entres par l’adresse web du nœud de Luis et tu trouves le même réseau, avec les mêmes données et les mêmes soldes. (Ton portefeuille, expliqué dans un instant, est conservé dans ton navigateur pour chaque adresse web : sur le nœud de Luis, il faudra l’y apporter. [Sécurité pratique](04-seguridad-practica.md) le raconte.)

### Registre et bloc

Le **registre** est la liste ordonnée de tout ce qui s’est passé sur le réseau : qui a envoyé quoi à qui, qui a publié quoi, qui a voté quoi. Chaque nœud en garde une copie complète. Il s’écrit page après page, et ces pages s’appellent des **blocs** : un bloc est un groupe d’inscriptions tenues pour bonnes en même temps, et chacun a son numéro. Comme chaque bloc s’appuie sur le précédent, on appelle cette structure une « chaîne de blocs ». Sur le site, tu le verras sous le nom **Registre**.

Ce qui est inscrit dans le registre est public : n’importe qui peut le lire.

### Application

Une page web qui, en plus, conserve des données sur le réseau : un livre d’or, un sondage, un tableau d’affichage, un blog. Les publie qui veut, et n’importe quel nœud les sert. Sur le site, elles se trouvent dans **Apps**.

### Jeton

L’unité qui mesure l’usage du réseau, comme expliqué plus haut. Dans le registre, c’est un nombre inscrit à côté de chaque personne : « elle en a tant ». Sur ce réseau, il s’appelle aujourd’hui **{{token:name}}** et s’abrège **{{token:symbol}}**. Il sert à deux choses : couvrir les **frais** de chaque opération et, mis en **stake**, donner du poids dans les décisions. Les deux sont expliquées ci-dessous.

### Opération

Chaque chose que quelqu’un demande d’inscrire dans le registre. Envoyer des jetons à une autre personne est une opération ; écrire un message dans une application en est une autre ; voter une proposition, une autre encore. Lire n’est pas une opération : lire ne change rien, ne s’inscrit pas et ne consomme rien.

### Frais

Les jetons que consomme chaque opération. Ce n’est pas un paiement en argent : c’est la dépense du carnet. Ils sont fixés par des réglages du réseau, et c’est la limite dont nous parlions : qui veut remplir le registre de déchets doit dépenser des jetons pour le faire, et il finit par ne plus en avoir. De chaque montant de frais, la part fixée par un autre réglage (en ce moment, {{param:burnPct}} %) est détruite et le reste va au nœud qui a écrit le bloc. Le pourquoi se trouve dans [Comment on les obtient](03-como-se-obtienen.md).

### Portefeuille et adresse

Pour demander une opération, tu dois prouver que c’est toi. Ici, il n’y a pas d’identifiant et de mot de passe conservés sur l’ordinateur d’une entreprise : il y a un **portefeuille**, qui est au fond un secret que tu es seul à détenir (sa **clé**). De cette clé sort, par un calcul, ton **adresse** : un long texte qui commence par `w` et que tu peux donner à n’importe qui, comme tu donnerais ton numéro de téléphone pour qu’on t’appelle.

*Exemple :* l’adresse est une boîte aux lettres en verre ; la clé privée en est la clef. N’importe qui peut y déposer quelque chose et n’importe qui peut voir ce qu’elle contient ; seul celui qui a la clef peut en sortir quelque chose.

Dans cette documentation, « adresse » tout court désigne toujours celle d’un portefeuille. Celle d’un nœud s’appelle « adresse web ».

### Signer

Utiliser ta clé pour marquer une opération de façon que n’importe qui puisse vérifier que c’est toi qui l’as demandée, sans que personne ne voie jamais la clé. C’est l’équivalent de ta signature sur un papier, à une différence près : on ne peut pas l’imiter sans la clé. Chaque opération du registre est signée. Les nœuds ont eux aussi leur clé, et ils s’en servent pour signer les blocs qu’ils tiennent pour bons.

### Stake

« Stake » signifie, à peu près, « ce que l’on met en jeu ». **Apporter du stake**, c’est mettre de côté des jetons à toi et les inscrire en soutien d’un nœud, comme pour dire : « je soutiens ce nœud ». Ils restent à ton nom : la personne qui maintient le nœud ne peut pas y toucher et ne décide pas avec eux. Mais tant qu’ils sont là, tu ne peux pas les dépenser, les récupérer peut demander un délai (fixé par un réglage), et tu peux en perdre une partie si ce nœud triche (c’est expliqué un peu plus bas).

Pour quoi faire ? Sur ce réseau, il faut décider des choses : quelles inscriptions sont valables et selon quelles règles on fonctionne. Pour cela, il faut savoir combien pèse chaque participant, et le réseau ne peut pas compter les personnes (une personne peut créer mille adresses en une minute). Il compte le stake. **Le stake, ce sont les tantièmes** de la copropriété.

Tant que le nœud que tu soutiens fait son travail, le réseau crée des jetons nouveaux pour toi, au pourcentage annuel fixé par un réglage (il peut être nul). C’est ce que l’on appelle le **rendement**. Personne ne te le paie : ce sont des jetons qui n’existaient pas avant. C’est la façon dont ceux qui font tenir le réseau (en maintenant un nœud qui signe, ou en soutenant qui le fait) reçoivent des jetons pour continuer à l’utiliser et pour pouvoir en donner à d’autres. Qui n’apporte pas de stake n’en reçoit pas. Ce n’est pas l’« intérêt » d’un investissement ; la différence est expliquée posément dans [Comment on les obtient](03-como-se-obtienen.md).

### Valider

Les blocs sont écrits, à tour de rôle, par l’un des nœuds (on dit qu’il le **propose**). Les autres le vérifient : que chaque opération est bien signée, que celui qui la demande a le solde nécessaire, que les règles sont respectées. S’il est correct, ils le signent. C’est ce que l’on appelle **valider**.

Tous les nœuds ne valident pas : valident ceux qui réunissent assez de stake en soutien, apporté par la personne qui maintient le nœud ou par d’autres. Ces nœuds s’appellent des **validateurs**. Un bloc est tenu pour définitif quand il est signé par des validateurs totalisant **plus des deux tiers** du stake des validateurs.

Pourquoi deux tiers et pas la moitié ? Imagine neuf copropriétaires ayant les mêmes tantièmes : un bloc vaut avec sept signatures. Pour que deux versions différentes du bloc 57 soient valables, il faudrait sept signatures sur chacune, quatorze au total, et il n’y a que neuf copropriétaires : au moins cinq devraient avoir signé les deux. Ces doubles signatures sont visibles de tous. S’il suffisait de la moitié plus un (cinq sur neuf), il suffirait qu’un seul copropriétaire signe les deux pour qu’il y ait deux blocs 57 valables.

Signer deux versions différentes du même bloc lors de la même tentative est **la triche** que le réseau pénalise. Les deux signatures en sont la preuve. Le nœud qui le fait voit détruire une partie de son stake, y compris de ce que d’autres personnes lui ont apporté. Combien, c’est un réglage qui le fixe. (Une « tentative », c’est chaque fois que vient le tour d’un validateur de proposer ce bloc ; s’il échoue, c’est au tour d’un autre.)

Cette façon de décider qui valide s’appelle la « preuve d’enjeu » (en anglais, *proof of stake*).

**Et que perd-on, si le jeton n’a pas de prix ?** Ce que le jeton donne ici : de la marge pour utiliser le réseau et du poids dans ses décisions. On ne risque pas d’argent. Il convient de dire ce que cela signifie. Sur un réseau dont le jeton s’achète et se vend, perdre du stake, c’est perdre de l’argent, et cette crainte est ce qui retient celui qui valide. Ici, ce frein est faible. La pénalité sert à autre chose : à ce que la triche soit prouvée dans le registre et coûte à celui qui la commet exactement ce avec quoi il pourrait la répéter, son poids. Au début, un seul nœud valide, celui de l’auteur, et le réseau tient au fait que ceux qui l’utilisent lui font confiance. Si d’autres validateurs s’y ajoutent, ce seront au début quelques personnes qui se connaissent. Le stake sert aujourd’hui à savoir combien pèse chacun.

**Si tu connais d’autres réseaux de ce type :** ceci est une chaîne de blocs à preuve d’enjeu. Il n’y a pas de minage : les blocs sont écrits à tour de rôle par les nœuds qui ont du stake. « Apporter du stake » est ce que d’autres réseaux appellent *staking* ou déléguer, et le « rendement », ce qu’ils appellent récompense. La différence ne tient pas au mécanisme, mais à ce qu’est le jeton.

### Voter

La façon dont le réseau fonctionne (combien consomme une opération, selon quelles règles un bloc est inscrit) et le contenu qui cesse d’être montré ne sont pas fixés par une entreprise. Cela se décide par **vote** : quelqu’un présente une proposition et chacun la vote avec le poids de son stake. Les jetons que tu as en propre, sans les avoir apportés, ne votent pas. Voter une proposition est une opération comme une autre : elle consomme ses frais et ne crée pas de jetons.

## Ce que tu lis ici, c’est « comment c’est aujourd’hui »

Ce réseau peut changer. Il convient de savoir ce qui peut changer, qui le change et comment, car tout ne change pas de la même façon. Il y a trois couches :

- **Les réglages.** Des nombres : à combien s’élèvent des frais, combien de jours dure un délai, quelle part des frais est détruite. Un vote les change, avec plus des deux tiers de tout le stake, n’importe quel jour. C’est pourquoi, dans ces pages, ces nombres ne sont pas écrits à la main : le site met la valeur en vigueur au moment où tu lis, et le texte dit « en ce moment » ou « aujourd’hui ». Certains peuvent valoir zéro : si les frais étaient nuls, par exemple, ce qui est dit de la limite à l’usage ne vaudrait plus.
- **Les règles.** Comment fonctionne le stake, quelles majorités sont nécessaires, comment est le site lui-même. Elles sont conservées sur le réseau, comme une application parmi d’autres, et sont remplacées en bloc par vote, avec plus des deux tiers. Quand cette documentation dit « les règles actuelles », elle parle de cette couche.
- **Le programme du nœud.** Ce que chaque personne installe sur son ordinateur : il vérifie les signatures, exécute les blocs et rejette ce qui ne concorde pas. Celui-ci ne se vote pas version par version. Il est installé par la personne qui maintient chaque nœud. Une seule chose se vote : quand une nouvelle version change la façon dont un bloc est calculé, à partir de quel bloc tous commencent à l’appliquer.

Et une pièce de plus, qu’il vaut mieux connaître dès le début : **le portefeuille de publication**. Pour que les nœuds n’aient pas à être mis à jour à la main, ils peuvent installer tout seuls le programme publié par un portefeuille précis, si un vote l’a autorisé. Qui contrôle ce portefeuille décide quel programme exécutent les nœuds qui se mettent à jour tout seuls, sans un vote pour chaque version. C’est un pouvoir important, distinct de celui que donne le stake. Il existe parce que, sur un petit réseau, c’est la façon pratique de garder les nœuds à jour. Sur ce réseau, c’est l’auteur qui le désigne ; un vote de ceux qui détiennent le stake peut le retirer, et chaque personne qui maintient un nœud peut désactiver sur le sien la mise à jour automatique. [Comment fonctionne le réseau](11-como-funciona.md) l’explique.

Il y a dans cette documentation une quatrième sorte de phrase, qui ne relève d’aucune couche : **ce que l’auteur dit de lui-même**. Elle est présentée pour ce qu’elle est.

**Ce qu’on ne peut pas changer par vote :** le passé. Le programme de chaque nœud revérifie le registre entier et rejette toute copie où manque, ou a été modifié, un transfert, un vote ou une décision déjà inscrits.

**Ce qu’on peut changer par vote :** tout le reste, à partir de là. Qui réunit plus des deux tiers du stake peut approuver de nouvelles règles, et de nouvelles règles peuvent changer n’importe quoi : y compris créer des jetons ou vider un solde. Aucune impossibilité technique ne l’empêche. Ce qui protège les autres, ce sont deux choses : qu’il faille cette majorité, et que tout changement reste écrit dans le registre, à la vue de tous. La protection qui manque, c’est que le stake soit réparti. Au début, il ne l’est pas.

## Qui décide

**Tant que l’auteur détient plus des deux tiers du stake, c’est lui qui décide.** Une proposition de sa part est approuvée et appliquée à l’instant même où il la présente. Cela commence ainsi parce qu’il faut un premier validateur et quelqu’un qui prenne les premières décisions, parce que c’est ainsi que le programme crée le réseau si on ne lui indique rien d’autre, et parce que l’auteur l’a choisi ainsi. C’est un fait sur la façon dont cela commence.

L’état des choses à chaque instant, inutile de le croire sur parole : sur le site, la section **Réseau** montre chaque nœud, qui lui a apporté du stake et combien.

Il n’y a pas de plan arrêté sur la suite. Ce que l’on peut dire, c’est comment cela commence : avec peu d’usage, presque à usage personnel, ouvert à des connaissances. Cela peut rester ainsi, ou grandir si d’autres personnes veulent se joindre comme validateurs. [Le jeton](02-el-token.md) explique ce qui devrait se passer pour que l’auteur cesse de décider seul, et fait le calcul.

## Ce qui a été fait autrement que sur d’autres réseaux de ce type

- **On entre avec un navigateur ordinaire.** Il n’y a rien à installer.
- **Le portefeuille se crée sur le site même**, en une minute.
- **Lire est libre.** Tu peux ouvrir n’importe quelle application sans portefeuille et sans jetons. Tu n’en as besoin que pour ce qui doit être inscrit : envoyer, écrire dans une application, publier, voter une proposition.
- **Il n’y a rien à acheter.** Les premiers jetons se demandent : [Comment on les obtient](03-como-se-obtienen.md) l’explique.
- **Le réseau héberge le site entier**, pas seulement les soldes : les pages des applications sont elles aussi dans le registre.
- **On peut cesser de montrer un contenu**, par décision de ceux qui font tenir le réseau. Le pourquoi se trouve dans [Pourquoi il existe et ce qu’il défend](10-valores.md).

## Ce que ce n’est pas

**Ce n’est ni un investissement ni un commerce.** Pour l’auteur, c’est un projet personnel, non professionnel. Les jetons qu’il détient, il les donne sans rien demander en échange ; lui ne les vend pas. Ce qu’il ne contrôle pas, c’est ce que chacun fait des siens : le jeton appartient à qui le détient. Qu’il « n’ait pas de prix » décrit le présent et n’est pas une promesse, parce que cela ne dépend pas de lui. [Le jeton](02-el-token.md) l’explique en entier.

**Ce n’est ni une entreprise ni un service avec garanties.** C’est une expérience technique dont n’importe qui peut lire et copier le programme, conçue et développée par une personne, Oriol Egea. Elle peut échouer, changer ou repartir de zéro, et ce qui y est conservé, jetons compris, peut être perdu.

**Ce n’est pas anonyme.** Ton adresse ne porte pas ton nom, mais tout ce que tu fais avec elle est public et lui reste attaché. Qui viendrait à savoir que cette adresse est la tienne verra toute son activité. Et le nœud par lequel tu entres, comme n’importe quel site web, voit depuis quelle connexion tu arrives.

**Ce n’est pas privé.** Ce qu’une application conserve sur le réseau, n’importe qui peut le lire.

**Ce n’est pas un réseau où « rien ne peut être retiré ».** Ceux qui le font tenir peuvent cesser de montrer un contenu et, dans les cas graves, l’effacer.

Le site a en outre une page **Mentions légales** (au pied de toutes les pages) avec la position de l’auteur sur la responsabilité et les données personnelles.

## État actuel

C’est un programme expérimental et un petit réseau. Il a été mis à l’épreuve par des séries d’attaques (voir [Sécurité du projet](14-seguridad-del-proyecto.md)), mais aucune entreprise ni personne extérieure ne l’a examiné et presque tout a été testé sur une seule machine. Ne lui confie rien que tu ne puisses te permettre de perdre.

## Glossaire

Dans l’ordre où les mots ont été présentés. Quand un mot a deux usages, les deux sont indiqués.

| Mot | Ce que c’est |
| --- | --- |
| **Réseau** | L’ensemble des ordinateurs qui exécutent le même programme. |
| **Nœud** | Chacun de ces ordinateurs. |
| **Adresse web** | Ce que tu écris dans le navigateur pour entrer par un nœud. |
| **Registre** | La liste de tout ce qui s’est passé, que conservent tous les nœuds. |
| **Bloc** | Une page numérotée du registre. |
| **Application** | Une page web qui conserve des données sur le réseau. |
| **Jeton** | L’unité qui mesure l’usage du réseau. Ce n’est pas de l’argent. |
| **Opération** | Chaque chose que l’on demande d’inscrire dans le registre. |
| **Frais** | Les jetons que consomme une opération. |
| **Portefeuille** | Ta clé et ce qu’elle te permet de faire. Le site l’appelle parfois « compte » : c’est la même chose. |
| **Clé** | Le secret d’un portefeuille. Ce n’est pas un mot de passe que tu choisis ; [Sécurité pratique](04-seguridad-practica.md) distingue les deux. |
| **Adresse** | Le texte public, commençant par `w`, qui identifie un portefeuille. |
| **Signer** | Marquer quelque chose avec une clé. Toi, tu signes tes opérations ; les validateurs signent les blocs qu’ils tiennent pour bons. |
| **Stake** | Des jetons à toi mis de côté en soutien d’un nœud. Ils donnent du poids dans les décisions. |
| **Apporter du stake** | Mettre des jetons en stake. Le contraire est **récupérer** ton stake. |
| **Rendement** | Les jetons nouveaux que le réseau crée pour qui a du stake sur un nœud qui valide. Ils passent à ton solde quand tu les **perçois**. |
| **Proposer** | Deux usages : un validateur propose (écrit) un bloc ; une personne propose un changement pour qu’il soit voté. |
| **Valider** | Vérifier un bloc et le signer. |
| **Validateur** | Un nœud ayant assez de stake pour valider. |
| **Pénalité** | La destruction d’une partie du stake d’un nœud qui signe en double. |
| **Voter** | Décider d’une proposition, avec le poids du stake. |
| **Réglages** | Les nombres du réseau. Ils se changent par vote n’importe quel jour. |
| **Règles** | Le fonctionnement du réseau et de son site. Elles se remplacent par vote. |
| **Programme du nœud** | Ce qu’installe la personne qui maintient un nœud. |
| **Portefeuille de publication** | Le portefeuille autorisé, par vote, à publier le programme que les nœuds installent tout seuls. |
| **Retirer un contenu** | Faire que les nœuds cessent de le montrer. Dans cette documentation, « retirer » ne s’emploie que pour cela, bien que sur le site le bouton pour récupérer du stake s’appelle **Retirer**. |
| **Budget** | L’orientation de départ de l’auteur sur la façon de répartir les jetons. Ce n’est ni une règle ni un plan daté. |

**Suivant :** [Le jeton](02-el-token.md)

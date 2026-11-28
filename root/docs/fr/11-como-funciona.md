# Comment fonctionne le réseau

**À qui s’adresse cette page :** à qui veut comprendre le mécanisme complet sans lire le code : comment un bloc est décidé, ce que coûte chaque chose, comment le réseau est gouverné et où sont les limites.

**Ce qu’il vaut mieux avoir lu avant :** les pages de la première partie, et [Pourquoi il existe et ce qu’il défend](10-valores.md).

Dans cette page, quand un chiffre est un **réglage** du réseau (quelque chose qu’un vote peut changer), il apparaît avec sa valeur d’aujourd’hui. Quand quelque chose fait partie du **mécanisme** (c’est le programme qui le fixe ; le changer exige d’approuver un nouveau programme), c’est dit ainsi.

## Les pièces

Dans [Qu’est-ce que webchain](01-que-es.md), trois couches qui changent de façon différente ont été présentées. Les voici avec leur nom technique :

| Couche | Ce que c’est | Comment elle change |
| --- | --- | --- |
| **Réglages** | Les nombres du réseau (frais, délais, prix). | Un vote à plus de 2/3. Ils s’appliquent sur-le-champ. |
| **Règles et site** (le service **root**) | Qui a combien, le stake, les noms, la gouvernance, et le site lui-même. Elles sont conservées sur le réseau comme une application parmi d’autres, sans propriétaire. | Un vote à plus de 2/3 les remplace en bloc. Elles s’appliquent sur-le-champ. |
| **Programme du nœud** (le **noyau**) | Ce qui est installé sur chaque machine : il vérifie les signatures, assemble et valide les blocs, se met d’accord avec les autres, exécute les règles et la logique des applications, et prélève les frais. | Chaque nœud installe le nouveau programme, et un vote approuve que ses nouvelles règles s’appliquent (la « version de protocole »), passé un délai. |

Au-dessus se trouvent **les applications** que les gens publient.

## Nœuds et validateurs

Tout nœud garde une copie complète du registre et la sert à qui entre par lui. Un nœud est en outre **validateur** quand le stake apporté à son nom atteint le minimum (en ce moment, {{tokens:minStake}}). L’ensemble des validateurs est recalculé à chaque bloc.

Le poids d’un validateur est son stake. Toutes les majorités dont parle cette page sont des majorités **de stake**, non de nombre de nœuds. Pour confirmer un bloc, c’est le stake des validateurs qui compte ; pour un vote de gouvernance, tout le stake du réseau.

## Comment un bloc est décidé

Le réseau utilise une procédure connue (celle de Tendermint) qui a une propriété précieuse : un bloc confirmé est définitif. Il n’y a pas de versions alternatives du registre en concurrence.

Pour chaque bloc :

1. **Proposition.** C’est au tour d’un validateur de proposer. Le tour est rotatif et pondéré : à la longue, chaque validateur propose en proportion de son stake, et l’ordre est public. Le proposant prend des opérations parmi celles qui attendent leur tour sur son nœud, les exécute et diffuse le bloc avec le résultat.
2. **Premier tour (prévote).** Chaque validateur exécute le bloc de son côté. S’il obtient exactement le même résultat et que le bloc respecte les règles, il signe un oui ; sinon, il signe un « aucun ». (Ce n’est pas le vote de gouvernance, qui est autre chose et est expliqué plus bas.)
3. **Second tour (préengagement).** Si un validateur voit que plus des deux tiers du stake qui valide ont dit oui à ce bloc au premier tour, il s’engage sur lui et le signe une nouvelle fois.
4. **Confirmation.** Quand plus des deux tiers du stake se sont engagés, le bloc est définitif. Tous les nœuds appliquent son résultat.

Pourquoi deux tours et pas un seul ? Parce que le second est celui qui empêche deux blocs différents d’obtenir la majorité en même temps : qui s’est engagé sur un bloc ne vote pas pour un autre à ce même endroit du registre, sauf s’il voit une nouvelle majorité lors d’une tentative ultérieure.

**Si le proposant ne se présente pas**, les autres attendent un moment et passent à la tentative suivante, avec un autre proposant. Les temps d’attente augmentent à chaque tentative.

**Si un nœud tombe**, le réseau continue tant que plus des deux tiers du stake restent en ligne. Avec moins, **il s’arrête** : il ne confirme rien, mais il ne se scinde pas non plus en deux. Quand le stake suffisant revient, il reprend. Il en découle une conséquence : qui maintient des validateurs totalisant un tiers ou plus du stake qui valide peut arrêter le réseau, même s’il ne peut rien falsifier.

**S’il n’y a pas d’opérations**, aucun bloc n’est produit. Le registre ne grossit pas au repos.

## Types d’opération

| Famille | Ce qu’elle fait | Qui peut |
| --- | --- | --- |
| Transférer | Envoie des jetons à une autre adresse | Tout portefeuille ayant du solde |
| Stake | Apporter, récupérer, recueillir ce qui a été récupéré, déplacer vers un autre nœud, percevoir le rendement | Tout portefeuille |
| Signalement de double signature | Présente deux signatures contradictoires d’un validateur | N’importe qui ; en pratique, les nœuds le font tout seuls |
| Cessions avec restriction | Envoyer, accepter, refuser ou annuler une cession ; apporter en stake ce qui est bloqué ; libérer ce qui est arrivé à échéance | Qui cède et qui reçoit |
| Demander des jetons | Doter le fonds de remises ; demander la remise de l’intervalle | Doter, tout portefeuille ayant du solde ; demander, tout portefeuille, même sans solde |
| Noms | Louer un nom à la journée, le faire pointer vers une application, activer le renouvellement | Tout portefeuille |
| Domaines | Louer un domaine personnel, le faire pointer, demander sa vérification | Tout portefeuille ; la vérification est inscrite par les validateurs |
| Publier des applications | Publier une application ou une nouvelle version ; créer un espace de données supplémentaire | Tout portefeuille ; une nouvelle version, seulement son titulaire |
| Opérations d’une application | Ce que la logique de chaque application permet | Selon ce que décide cette logique |
| Gouvernance | Proposer, voter, clore une proposition expirée | Proposer et voter, qui a du stake ; demander le retrait d’un contenu, n’importe qui |
| Déclaration de l’opérateur (l’opérateur est la personne qui maintient un nœud) | Publier le texte légal d’un nœud | Le portefeuille d’un nœud qui a proposé au moins un bloc |
| Version du programme | Signaler une nouvelle version du programme du nœud | Seulement le portefeuille de publication autorisé (expliqué plus bas) |

## Comment se décide ce que coûte une opération

### Les frais

Toute opération consomme des frais en trois parties : une base fixe, le calcul qu’elle dépense et la place qu’elle occupe dans le registre. C’est pourquoi une grande opération coûte plus qu’une petite. Il y a deux exceptions, qui selon le programme actuel sont gratuites : la demande de jetons qui aboutit et le signalement valide d’une double signature (depuis la version 5 du protocole, seulement s’il ne contient rien de trop et que la pénalité n’est pas à zéro).

```
frais  = frais de base + calcul utilisé × prix du calcul + taille
taille = Ko qu’occupe l’opération dans le registre (arrondis au Ko supérieur) × prix par Ko
```

- **Les frais de base** se paient toujours. En ce moment, ils sont de {{tokens:baseFee}}.
- **Le calcul** mesure le travail que l’opération donne aux validateurs, en unités. Il se compte de la même façon sur tous les nœuds. En ce moment, chaque unité coûte {{tokens:gasPrice}}.
- **La taille** est la place que l’opération occupe dans le registre : son texte complet, avec ses données et sa signature, mesuré en octets (le zip d’une application est à part : c’est expliqué plus bas). Elle se paie au Ko, en arrondissant au Ko supérieur, au même prix que ce zip : en ce moment, {{tokens:storagePerKb}} par Ko. Une opération courante occupe moins de 1 Ko et paie 1 Ko. Cela fait partie du mécanisme depuis la version 5 du protocole ; avant, la taille ne se payait pas.

La façon de compter le calcul fait partie du mécanisme (c’est le programme qui la fixe) :

| Quoi | Unités |
| --- | --- |
| Chaque lecture dans l’espace de données | 5 |
| Chaque écriture dans l’espace de données | 5, plus une par caractère de la clé complète (précédée de l’identifiant de l’espace de données) et de la valeur telle qu’elle est conservée |
| Chaque suppression dans l’espace de données | 5, plus une par caractère de la clé complète (depuis la version 5 du protocole ; avant, 5) |
| Chaque notification publique émise par l’opération | 5, plus une par caractère |
| Chaque paiement effectué par la logique d’une application | 200 |
| Le travail d’exécuter la logique | 250 par tranche de traitement (quelques milliers d’instructions) |
| Chercher dans un texte, dans la logique d’une application | En plus, selon la taille du texte et de ce qui est cherché |
| Ce que l’opération renvoie, ou l’erreur et son détail si elle échoue | Une par octet de ce qui reste dans le reçu (depuis la version 5 du protocole ; avant, rien) |

C’est pourquoi **la taille compte** : conserver beaucoup coûte beaucoup. Renvoyer beaucoup aussi : ce qu’une opération répond reste dans le registre tout comme ce qu’elle conserve. Et ce qui voyage avec l’opération se paie au Ko, que la logique l’utilise ou non.

Chaque opération a une **limite de calcul** : le maximum qu’elle peut utiliser. Pour les opérations des applications, c’est un réglage (en ce moment, {{param:gasLimit}} unités). Les opérations du réseau lui-même ont une limite minimale fixée par le programme :

| Opérations | Limite minimale |
| --- | --- |
| Envoyer, noms, domaines, publier, refuser ou annuler une cession, doter le fonds de remises | 25 000 unités |
| Celles de stake ; envoyer ou accepter une cession | 50 000 unités |
| Proposer, voter et clore une proposition | 150 000 unités |
| Signaler une double signature | 400 000 unités |

Si le réglage général était supérieur à la limite de la ligne, c’est le réglage qui vaut. Demander des jetons est à part : sa limite est fixe, de 5 000 unités, et ne dépend d’aucun réglage, parce que cela ne paie pas de frais.

**Quel solde libre il faut.** Pour pouvoir signer une opération, tu dois avoir de libre le maximum qu’elle pourrait consommer (le « pire cas » de ses frais) :

```
pire cas = frais de base + limite de calcul de cette opération × prix du calcul + taille
```

Cette quantité est mise de côté et l’opération est exécutée. Du calcul, ce qui n’a pas été utilisé t’est rendu, et c’est d’ordinaire presque tout. La taille n’est pas rendue : elle est fixe et connue avant l’exécution. Sans le pire cas de libre, l’opération n’entre même pas. Si l’opération apporte le zip d’une application, il faut en plus avoir de libre ce que coûte ce zip.

**Avec les réglages d’aujourd’hui :**

| Opération | Unités qu’elle utilise d’ordinaire | Ce qu’elle consomme | Ce qu’il faut avoir de libre |
| --- | --- | --- | --- |
| Une opération ordinaire d’une application (l’estimation qu’utilise le site) | 300 | {{fee:300}} | {{maxfee:app}} |
| Apporter du stake (mesuré lors d’un test : 1 146) | environ 1 200 | {{fee:1200}} | {{maxfee:stake}} |
| Percevoir le rendement (mesuré : 735) | environ 800 | {{fee:800}} | {{maxfee:stake}} |
| Envoyer des jetons (non mesuré ; du même ordre) | — | — | {{maxfee:transfer}} |
| Proposer ou voter | — | — | {{maxfee:vote}} |

Les chiffres du tableau sont ceux d’une opération de moins de 1 Ko, ce qui est le cas normal. Depuis la version 5 du protocole, une opération avec beaucoup de données consomme, et nécessite d’avoir de libre, {{tokens:storagePerKb}} de plus par Ko supplémentaire.

La fenêtre de signature d’une application montre le maximum (« jamais plus de… »). Dans les opérations du site lui-même, on ne voit que les frais approximatifs.


### Où ils vont

De chaque montant de frais, la part fixée par un réglage est détruite (en ce moment, {{param:burnPct}} % ; ce peut être rien ou tout) et le reste va au portefeuille du nœud qui a proposé le bloc.

### Héberger une application

Publier une application, c’est conserver son fichier compressé (un zip) dans le registre de tous les nœuds. On paie à la taille : en ce moment, {{tokens:storagePerKb}} par Ko, avec un maximum de {{param:maxZipKb}} Ko par application. Une nouvelle version se paie de nouveau en entier. C’est le même prix par Ko que paie la taille de n’importe quelle opération. Créer un espace de données supplémentaire coûte, en ce moment, {{tokens:storeCreate}}.

### Noms et domaines

Ils se louent à la journée (365 jours au plus en une fois, selon les règles actuelles). Prix d’aujourd’hui, par jour :

| Quoi | Prix par jour |
| --- | --- |
| Nom de 3 ou 4 caractères | {{tokens:nameShort}} |
| Nom de 5 à 7 caractères | {{tokens:nameMid}} |
| Nom de 8 caractères ou plus | {{tokens:nameLong}} |
| Domaine personnel | {{tokens:domainDay}} |
| Demander la vérification d’un domaine | {{tokens:domainCheckFee}} (une fois ; réparti entre les nœuds qui répondent) |

Les loyers sont répartis comme des frais : la part fixée par ce réglage est détruite et le reste va au nœud qui propose le bloc.

### Paiements à une application

Une opération adressée à une application peut porter un paiement joint. Ce paiement n’est pas des frais : il va au solde de l’application, et sa logique décide quoi en faire (le [guide pour les développeurs](20-desarrolladores.md) l’explique).

## Que se passe-t-il si une opération échoue ou épuise sa limite de calcul

Une opération peut échouer pour trois raisons : parce que les règles la rejettent (tu n’as pas de solde, le nom est déjà pris), parce que la logique d’une application la rejette, ou parce qu’elle **épuise sa limite de calcul**.

Dans les trois cas, il se passe la même chose :

- **Elle est annulée en entier.** Rien de ce qu’elle aurait écrit n’est conservé. Les paiements qu’elle aurait faits n’ont pas lieu. Si elle portait un paiement joint, il n’est pas effectué. Il ne reste jamais d’état à moitié fait.
- **Les frais sont prélevés quand même** : la base, le calcul qu’elle a effectivement utilisé et la taille entière. Les validateurs ont fait le travail de l’exécuter et l’opération a été inscrite dans le registre.
- **Si elle apportait un zip** (publier une application), l’hébergement de ce zip est prélevé quand même, parce que le zip a déjà voyagé et a été inscrit dans le bloc.
- Elle reste inscrite dans le registre comme échouée, avec le motif.

**Vu par qui utilise une application.** Si une opération épuise sa limite de calcul, elle apparaît comme échouée avec ce motif. Il ne sert à rien de la répéter : elle l’épuiserait de nouveau. C’est presque toujours un défaut de l’application, qui essaie d’en faire trop d’un coup, et non quelque chose que tu aurais mal fait.

Autre chose est une opération **invalide** : mal signée, sans solde pour le pire cas, ou hors d’ordre (les opérations d’un portefeuille sont numérotées, et celle qui arrive avec un numéro qui n’est pas le bon est rejetée). Celle-là n’entre dans aucun bloc et rien n’est prélevé.

## Demander des jetons

Pour essayer le réseau, il faut quelques jetons. Le réseau les remet de lui-même à qui les demande, à partir d’un **fonds de remises**. Ce sont deux opérations.

**Doter le fonds** (`handout_fund`). Le fonds est un solde que gardent les règles, non le portefeuille de qui que ce soit. N’importe qui peut y faire passer des jetons de son solde libre par une opération ordinaire, qui paie ses frais. Selon les règles actuelles, aucune opération ne permet de retirer ce qui a été versé : cela n’en sort qu’en étant remis.

**Demander** (`handout_claim`). Elle remet à qui la signe la quantité fixée par un réglage (`handoutAmount` ; en ce moment, {{tokens:handoutAmount}}) si trois conditions sont remplies :

- ce réglage est supérieur à 0 ;
- il s’est écoulé, depuis la dernière remise, les heures fixées par un autre réglage (`handoutHours` ; en ce moment, {{param:handoutHours}}), mesurées avec l’heure des blocs ;
- le fonds contient au moins cette quantité.

**Une remise par intervalle, sur tout le réseau.** La limite n’est pas par portefeuille, parce que créer des portefeuilles ne coûte rien et qu’une telle limite ne limiterait rien : c’est une remise pour tout le réseau à chaque intervalle, et c’est la première demande arrivée qui l’obtient. Il ne sort du fonds que cette quantité par intervalle, quel que soit le demandeur. Les règles ne regardent pas qui demande.

**Demander est gratuit, et une demande qui ne peut pas aboutir n’existe pas.** Cela fait partie du mécanisme (c’est le programme qui le fixe, depuis la version 4 du protocole). Une demande n’est valide que si, à ce point du bloc, elle aboutit ; elle ne paie alors pas de frais et n’a pas besoin de solde, de sorte qu’un portefeuille tout juste créé peut la signer. Si elle ne devait pas aboutir (le réglage est à 0, l’intervalle n’est pas écoulé, le fonds n’a pas assez, le réseau est en arrêt d’urgence), ce n’est pas une opération échouée : le nœud ne l’admet pas, elle n’entre dans aucun bloc et ne laisse rien d’inscrit. Ainsi, personne ne peut écrire dans le registre sans coût. En outre, il entre au plus une demande par bloc, elle ne porte ni arguments, ni paiement, ni fichier, et son calcul a une limite fixe.

**Les réglages.** Ce sont les deux cités, et ils se votent comme les autres. Le programme admet une quantité de 0 à 1 000 jetons et un intervalle de 1 à 8 760 heures. Avec la quantité à 0, on ne peut pas demander, et le site n’affiche pas le bouton **Demander des tokens**.

**À la vue de tous.** Chaque dotation et chaque remise est un mouvement du registre. Sur le site, **Registre → Offre** montre ce qu’il y a dans le fonds, le total remis, le nombre de remises et la dernière, et comporte le bouton **Doter le fonds de remises**.

Avant la version 4 du protocole, ces deux opérations n’existent pas.

## La gouvernance

### Qui peut proposer

Proposer un changement de règles exige d’avoir du stake, et un minimum. Le minimum monte à mesure que le stake est plus concentré. Deux exemples : si dix personnes ont autant, {{param:proposeShare}} % de ce que détient l’une suffit ; si une personne détient presque tout, il faut {{param:proposeShare}} % de ce qu’elle détient, elle. Le site t’indique dans **Réseau → Gouvernance** combien il faut et combien tu as.

Demander le retrait d’un contenu n’exige pas de stake : n’importe qui peut le faire, en laissant un dépôt.

### Types de proposition, majorités et délais

Les majorités se calculent sur **tout le stake du réseau**, non sur les votes exprimés : ne pas voter équivaut à ne pas soutenir. Les majorités sont fixées par les règles actuelles ; les changer exige d’approuver de nouvelles règles. Les délais qui portent une valeur d’aujourd’hui sont des réglages.

| Proposition | Ce qu’elle décide | Majorité | Délai pour voter |
| --- | --- | --- | --- |
| Réglages | Change un ou plusieurs réglages du réseau | Plus de 2/3 | {{param:voteDays}} jours |
| Nom du jeton | Change le nom et le symbole | Plus de 2/3 | {{param:voteDays}} jours |
| Règles et site | Remplace le service root par une nouvelle version | Plus de 2/3 | {{param:voteDays}} jours |
| Version de protocole | Approuve le passage à la version suivante des règles du noyau, qui entre en vigueur passé un délai | Plus de 2/3 (80 % si c’est urgent) | {{param:voteDays}} jours |
| Portefeuille de publication | Autorise, ou cesse d’autoriser, le portefeuille qui publie le programme du nœud | Plus de 2/3 | {{param:voteDays}} jours |
| Retirer un contenu / le montrer de nouveau | Les nœuds cessent de le servir, ou recommencent | Plus de 2/3 | {{param:flagDays}} jours |
| Effacer un contenu | Les nœuds l’éliminent de leur disque | 80 % | {{param:flagDays}} jours |
| Arrêt d’urgence | Arrête le réseau {{param:haltHours}} heures | La moitié ou plus | 1 jour |
| Prolongation de l’arrêt | L’allonge de {{param:haltExtendHours}} heures, une seule fois | Plus de 2/3 | Tant que dure l’arrêt |

### Comment se déroule un vote

- **Proposer, c’est voter pour.** Qui propose en ayant du stake vote pour dans la même opération.
- **Il s’applique sur-le-champ.** Dès que les votes pour atteignent la majorité, le changement entre en vigueur dans ce même bloc, sur tous les nœuds (sauf une version de protocole, qui attend son délai). On n’attend pas la fin du délai.
- Des deux choses réunies découle une conséquence importante : **si celui qui propose détient à lui seul la majorité nécessaire, la proposition est approuvée et appliquée à l’instant où il la présente**, sans que personne d’autre ne vote. Tant que l’auteur détient cette majorité, c’est ce qui se passe avec ses propositions ; l’état des choses à chaque instant se voit dans **Réseau**.
- **Elle est rejetée sur-le-champ** quand les votes contre rendent impossible d’atteindre la majorité (un tiers ou plus contre, dans le cas général).
- **On peut changer son vote** tant que la proposition reste ouverte.
- **Le vote suit le stake.** Si tu récupères du stake alors qu’une proposition est ouverte, ton vote sur celle-ci baisse d’autant.
- Si le délai s’achève sans décision, la proposition expire.
- Les règles actuelles limitent à 8 les propositions ouvertes sur lesquelles un portefeuille peut avoir un vote à la fois.

Quel contenu peut être retiré ou effacé, et pourquoi, c’est dans [Pourquoi il existe et ce qu’il défend](10-valores.md).

### L’arrêt d’urgence

Face à une faille en cours d’exploitation ou à une attaque en cours, la moitié ou plus du stake peut arrêter le réseau. Tant qu’il dure (en ce moment, {{param:haltHours}} heures), seules sont admises les opérations de gouvernance et les signalements de double signature ; ce qui est déjà publié peut toujours être lu. Il se lève tout seul. Il peut être prolongé une seule fois (en ce moment, de {{param:haltExtendHours}} heures), et il faut pour cela plus des deux tiers. Une fois terminé, un autre ne peut être déclenché avant qu’il se soit écoulé un temps proportionnel à sa durée (en ce moment, {{param:haltCooldownFactor}} fois). Ces limites existent pour que l’arrêt ne serve pas à bloquer le réseau. Il n’agit sur aucun contenu.

## Versions de protocole

Les règles du **noyau** (comment le calcul est compté, ce qui rend un bloc valide) ne peuvent pas changer d’un coup : tous les nœuds doivent appliquer les mêmes à chaque bloc, et un bloc ancien doit continuer à donner le même résultat quand on l’exécute de nouveau. C’est pourquoi elles sont numérotées. La version en vigueur aujourd’hui, et celle jusqu’à laquelle comprend le programme du nœud par lequel tu entres, se voient sur le site, dans **Réseau → Gouvernance**. Le programme actuel comprend jusqu’à la version 6. La 4 a ajouté la demande gratuite de jetons et exige que toute signature se présente sous une seule forme exacte ; la 5 fait payer à chaque opération la place qu’elle occupe dans le registre et ce qu’elle laisse dans son reçu, et mesure en octets sa taille maximale ; la 6 fait dépendre le passage à une nouvelle version de l’heure seule, avec un délai qui est un réglage du réseau.

Changer de version fonctionne ainsi :

1. Un nouveau programme est publié, qui apporte les nouvelles règles mais continue d’appliquer les anciennes.
2. Les opérateurs mettent à jour leurs nœuds.
3. Qui a du stake vote le passage à la version suivante. Les versions avancent une par une.
4. Une fois approuvée, elle entre en vigueur quand un délai s’est écoulé depuis l’approbation (en ce moment, {{param:protocolHours}} heures) : au premier bloc dont l’heure respecte ce délai. En attendant, il y a une marge pour réagir, et pour l’annuler par un autre vote. Il n’est pas nécessaire que le réseau ait de l’activité : s’il est au repos, la nouvelle version s’applique au premier bloc qu’il y aura à partir de cette heure.
5. À partir de ce bloc, tous les nœuds appliquent les nouvelles règles en même temps. **Un nœud qui ne s’est pas mis à jour s’arrête tout seul**, au lieu de continuer avec les anciennes règles et de rester sur un registre différent sans le savoir.

Pour une correction qui ne peut pas attendre, il existe la variante **urgente** : elle a son propre délai (en ce moment, {{param:protocolUrgentHours}} heures), mais elle exige 80 % du stake.

Les deux délais sont des réglages du réseau et se changent par un vote. Les changer n’affecte pas une version déjà approuvée : son heure a été fixée à son approbation.

**Les deux délais peuvent valoir 0.** La version s’applique alors dès le bloc qui suit celui qui l’approuve : il n’y a pas le temps de l’annuler, et un nœud qui n’a pas déjà le nouveau programme s’arrête sur-le-champ. C’est un risque qu’il n’est raisonnable de prendre que tant que le réseau est petit et que ses nœuds se mettent à jour en même temps.

**Jusqu’à la version 5**, c’était différent. La proposition fixait en plus un bloc, avec une marge d’au moins 20, et le délai était fixe : un jour, ou une heure si elle était urgente. La version entrait en vigueur quand les deux conditions étaient remplies ; comme le réseau ne produit pas de blocs tant qu’il est au repos, ce bloc pouvait ne pas arriver tant que personne n’envoyait d’opérations. Le passage de la version 5 à la 6 se fait encore ainsi.

## Mise à jour automatique du programme

Le programme du nœud peut se mettre à jour tout seul. C’est commode, et c’est aussi **le plus grand pouvoir qui existe dans le projet**, il convient donc de le comprendre en entier.

**Comment cela fonctionne.**

- Le stake ne vote pas chaque version. Il autorise **un portefeuille de publication** : une proposition de gouvernance, approuvée par plus des deux tiers, désigne un portefeuille et le nombre d’heures que les nœuds attendent avant d’installer ce qu’il publie (selon les règles actuelles, de 0 à 720 ; si rien n’est indiqué, 0). Sans portefeuille autorisé, il n’y a pas de mises à jour automatiques.
- **Qui le contrôle.** Le portefeuille de publication est désigné par l’auteur. L’autorise, et peut le retirer quand il veut, celui qui détient le stake : au début, lui-même. Lequel c’est à chaque instant et avec quel délai, cela se voit sur le site, dans **Réseau → Gouvernance**, à la section **Logiciel des nœuds**.
- Une version est un zip conservé dans le registre plus une opération qui le signale. Les règles n’acceptent cette opération que du portefeuille autorisé, et seulement avec un numéro de version supérieur au précédent.
- **Chaque nœud décide pour son compte.** Un nœud dont l’option est activée installe une version quand, selon le registre qu’il a lui-même validé, celui qui l’a publiée est toujours le portefeuille autorisé, la version est plus récente que la sienne et le délai est écoulé. L’opérateur peut la désactiver quand il veut (`webchain autoupdate off`). Les nouveaux nœuds naissent avec l’option **activée**.
- Le portefeuille de publication ne publie que le programme. Il ne propose ni n’applique rien : les règles du réseau et les versions de protocole continuent d’exiger un vote.
- Si une version installée ne parvient pas à démarrer (elle meurt trois fois de suite dans sa première minute), le nœud revient à la précédente.

**Les risques.**

- **Qui contrôle le portefeuille de publication exécute du code sur tous les nœuds qui se mettent à jour tout seuls**, avec les permissions de l’utilisateur qui exécute le nœud, et peut donc lire la clé de ce nœud. C’est un pouvoir distinct de celui que donne le stake : deux tiers du stake peuvent changer les règles du réseau, mais pas exécuter un programme sur la machine de la personne qui maintient un nœud. Le portefeuille de publication, si.
- **Ce pouvoir dépend d’une seule clé.** Si la publication est automatisée (que chaque changement du programme soit publié tout seul), cette clé doit être conservée dans le service externe qui s’en charge, et elle est aussi sûre que ce service.
- **Avec un délai nul, ce qui est publié s’installe aussitôt**, sans examen intermédiaire. Une erreur, ou un changement malveillant qui parviendrait à être publié, s’installe comme n’importe quelle autre version. Retirer l’autorisation ne désinstalle pas ce qui est déjà installé ; avec un délai supérieur à zéro, la retirer à temps annule bien une version.
- **Tous les nœuds exécutent la même version en même temps.** Le retour en arrière couvre « ne démarre pas » ; il ne couvre pas « démarre et se comporte mal ».
- Les dépendances du programme ne voyagent pas dans le zip : leur contenu est figé, mais les installer nécessite un service externe de paquets.
- **C’est la pièce la plus récente et la moins rodée.** Deux séries d’attaques (ce qu’elles sont est expliqué dans [Sécurité du projet](14-seguridad-del-proyecto.md)) l’ont examinée sans rien trouver de grave ; l’une d’elles, en bonne partie en lisant le code, ce qui n’est pas une confirmation. Malgré cela, le document qui consigne cette décision demande une série propre avant de l’utiliser sur un réseau comptant plus d’opérateurs que l’auteur, une partie de ce qui a été ajouté ensuite n’a pas eu de série, et la publication automatique depuis le dépôt n’a jamais été exécutée.

Ce que le programme ne peut pas imposer et que chaque opérateur décide : exécuter le nœud avec un utilisateur système dédié, demander un délai supérieur à zéro dès qu’il y a plus d’opérateurs que l’auteur, et désactiver la mise à jour automatique s’il préfère examiner chaque version.

## Limites connues

Résumé de ce que le projet lui-même a noté comme non résolu. D’après cette liste, aucun des problèmes de conception connus ne permet à quelqu’un sans majorité de stake de créer, voler ou geler des jetons.

**De conception, reportés à la prochaine grande version :**

- **Places de nœud par ordre d’arrivée.** Le réseau admet du stake sur un nombre limité de nœuds (en ce moment, {{param:maxValidators}}) et compte toute adresse ayant du stake, qu’elle valide ou non. Quelqu’un pourrait occuper les places avec très peu pour que de nouveaux validateurs n’entrent pas, jusqu’à ce qu’un vote relève le maximum.
- **Maximum de 100 portefeuilles avec du stake par nœud.** Avec peu, on peut remplir les places du nœud d’autrui.
- **Le calcul compte des instructions, pas du temps.** Certaines opérations prennent plus de temps que leur calcul ne le suggère. Chaque nœud se défend par des limites de temps réel au moment de proposer et de voter, mais ce n’est pas une mesure exacte.
- **Démarrer un nœud réexécute tout le registre**, et l’historique est conservé en mémoire : avec un long registre, cela prend du temps et de la place.
- **Une panne simultanée de tous les validateurs** juste au moment de confirmer un bloc peut laisser le registre bifurqué. Le nœud touché se répare tout seul au redémarrage, mais la bifurcation peut se produire. C’est pourquoi il vaut mieux que les validateurs soient sur des machines et chez des fournisseurs différents.
- **De nouvelles règles mal faites**, approuvées par erreur, pourraient faire échouer toutes les opérations du réseau, y compris le vote qui les corrigerait. Aujourd’hui, aucune issue n’est prévue à l’intérieur du réseau lui-même pour ce cas.
- **Une application peut changer son code** entre le moment où quelqu’un prépare une opération et celui où elle est exécutée.

**De confiance :**

- **Ton navigateur fait confiance au nœud par lequel tu entres.** Un nœud malhonnête peut te servir un site manipulé (voir [Sécurité pratique](04-seguridad-practica.md)).
- **N’utilise pas la même clé sur un autre réseau.** Un réseau créé avec le même identifiant que celui-ci accepte les mêmes signatures.
- **Seule la double signature est pénalisée.** Un validateur qui ne participe pas ne perd rien, sauf ce qu’il cesse de gagner.

**Non testé :**

- Des machines de types différents exécutant le même registre : presque tout a été testé sur une seule machine.
- Des coupures de réseau qui scindent les validateurs en deux moitiés ; un disque réellement plein ; l’émission réelle de certificats HTTPS.
- Un usage réel avec beaucoup de personnes.

La liste complète, avec la correction de fond prévue pour chaque point, se trouve dans le fichier `PENDIENTES.md` du dépôt.

**Suivant :** [Répartition et gouvernance](12-reparto-y-gobierno.md)

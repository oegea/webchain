# Pourquoi il existe et ce qu’il défend

**À qui s’adresse cette page :** à qui veut comprendre le pourquoi du projet avant de l’utiliser, de le soutenir ou de le critiquer.

**Ce qu’il vaut mieux avoir lu avant :** les pages de la première partie, surtout [Qu’est-ce que webchain](01-que-es.md) et [Le jeton](02-el-token.md).

## D’où il part

Pendant un temps, n’importe qui a pu mettre sur pied son propre site web. Aujourd’hui, publier dépend presque toujours de quelques plateformes qui décident de ce qui se voit et de ce qui disparaît, et qui peuvent changer leurs conditions quand elles le veulent.

Ce projet part d’une conviction de son auteur : publier sans demander la permission — un texte, un outil, le travail d’un groupe — a de la valeur, et il est bon qu’existe une façon de le faire qui ne dépende pas de la volonté d’une entreprise.

Au début, c’est un objectif et non un fait. Pour publier, il faut des jetons, et presque tous sont détenus par l’auteur ; ils sont donnés gratuitement à qui les demande. Tant qu’il en est ainsi, publier ici dépend d’une personne. Cela cesserait de dépendre d’elle dans la mesure où les jetons seraient entre plus de mains.

Il est pensé pour qui apprend par lui-même, pour qui enseigne, pour un groupe de recherche, une association ou un petit média.

C’est pourquoi le réseau est construit pour ne pas avoir d’entreprise qui le contrôle, que ses règles sont publiques et qu’elles ne changent que par vote. Au début, ce vote est décidé par une personne, l’auteur. La fin de cette page y revient.

## Ce que l’on tente et ce que l’on ne tente pas

**On tente** de mettre en marche un réseau réparti entre plusieurs personnes, qui fonctionne et que n’importe qui puisse utiliser : vérifier si un tel réseau peut être utile et compréhensible.

**On ne tente pas** d’en faire un commerce. Pour l’auteur, Oriol Egea, qui l’a conçu et programmé, c’est un projet personnel et non professionnel : les jetons qu’il détient, il les donne gratuitement et ne les vend pas. Le programme est à code ouvert : n’importe qui peut le lire, l’utiliser, le modifier ou monter son propre réseau.

Il n’y a pas de plan arrêté. C’est un projet personnel. On ne cherche pas de validateurs : il n’y a ni appel à candidatures ni conditions publiées. Les nœuds qui valident sont ceux de l’auteur et de personnes qu’il connaît personnellement et qui font partie du projet, avec qui il en a parlé. Le protocole est ouvert : n’importe qui peut monter un nœud avec le programme, qui est libre. Répartir la gouvernance du réseau reste un objectif, et cela se fait par cette voie : en cédant du stake à des personnes que l’auteur connaît. Ce que supposerait une répartition du stake, c’est dans [Le jeton](02-el-token.md).

## Pourquoi, sur ce réseau, on peut retirer du contenu

Il serait commode de dire que sur un réseau comme celui-ci « rien ne peut être effacé ». Ici, on a décidé le contraire, pour deux raisons.

**Première raison : ceux qui font tenir le réseau sont des personnes, et elles répondent de leurs actes.** Qui maintient un nœud délivre depuis sa machine ce que le réseau héberge, vit quelque part et est soumis aux lois de ce lieu. S’il ne pouvait pas cesser de servir un contenu, la seule façon d’obéir à une injonction serait d’éteindre le nœud. Un tel réseau ne pourrait être soutenu que par ceux qui seraient prêts à enfreindre la loi.

**Seconde raison : certains contenus nuisent à des personnes précises**, et ce préjudice dure tant que le contenu est servi : une usurpation d’identité, une campagne de harcèlement, des données personnelles publiées sans permission. Pouvoir cesser de le servir est la seule chose qui l’arrête.

Et ce n’est pas un cas théorique : aujourd’hui, n’importe qui génère une application en quelques minutes, et une arnaque se publie aussi facilement qu’un blog.

Le coût de cette décision est réel : le même mécanisme qui retire une arnaque peut retirer quelque chose de légitime si une majorité suffisante le vote. Le reste de la page explique ce qui a été fait pour que cela soit difficile et reste visible.

## Qui peut le faire : trois voies

L’important n’est pas seulement que ce soit possible, mais **qui** le peut et **avec quel degré d’accord**. Il y a trois voies. Chacune porte plus loin que la précédente et exige, pour cette raison, un accord plus large. Aucune n’est entre les mains d’un utilisateur isolé : un utilisateur ne peut rien retirer ; il peut le demander.

### Voie 1 : la personne qui maintient un nœud, sur son nœud

Qui maintient un nœud peut faire que son nœud cesse de servir un contenu précis. Il le décide seul, sous sa responsabilité, sans attendre aucun vote : parce qu’une autorité de son pays l’exige, parce que quelqu’un l’a averti ou parce qu’il l’a vu lui-même.

Il doit l’ajouter à une liste et redémarrer le nœud. L’effet se limite à son nœud. Les autres continuent de servir ce contenu tant que ceux qui les maintiennent ou le réseau n’en décident pas autrement. Et c’est public : chaque nœud montre la liste de ce qu’il a bloqué de son propre chef (dans **Réseau → Retraits**).

### Voie 2 : le réseau retire un contenu, par vote

Toute personne ayant un portefeuille peut demander que quelque chose soit retiré de **tout** le réseau : une application, une donnée qu’une application a conservée, un nom, un domaine ou le contenu d’une opération. Elle doit en expliquer le motif par écrit, et elle laisse le dépôt fixé par un réglage (en ce moment, {{tokens:reportDeposit}}), pensé pour freiner les demandes en masse. Celui qui a publié le contenu n’est pas averti de façon particulière : la demande est publique, comme tout le reste.

**Le dépôt ne revient pas à qui demande sans avoir de stake**, que la demande aboutisse ou non. Selon les règles actuelles, il est réparti entre les vingt premiers qui votent, en proportion de leur stake et quel que soit leur vote. Qui demande en ayant du stake vote en la présentant et entre dans cette répartition ; si personne d’autre ne vote, il le récupère en entier. Tant qu’une personne décide seule, demander un retrait ne coûte pas le dépôt à cette personne.

Ceux qui ont du stake votent pendant un délai (en ce moment, {{param:flagDays}} jours). Le retrait est approuvé avec plus des deux tiers de tout le stake en sa faveur : la même majorité que celle qu’il faut pour changer une règle. S’il est approuvé, plus aucun nœud ne sert ce contenu.

Trois précisions :

- **Retirer n’est pas effacer.** Le contenu cesse d’être montré sur le site et dans les consultations normales, mais il reste dans la copie du registre de chaque nœud, et cette copie est remise en entier à qui la demande pour se mettre à jour. Qui télécharge le registre le voit toujours. Cela vaut aussi pour ce que quelqu’un bloque sur son nœud.
- **Un retrait peut être défait** par un autre vote, que n’importe qui peut demander et qui laisse lui aussi un dépôt. Il y a une exception : un nom retiré est enlevé à qui le détenait, et défaire le retrait le rend libre pour être loué de nouveau ; il ne le lui rend pas.
- **Retirer ne touche au solde d’aucun portefeuille.** Si l’on retire une opération qui a déplacé des jetons, son contenu cesse d’être visible ; le mouvement est maintenu.

### Voie 3 : le réseau efface un contenu

Pour ce qui ne doit plus exister sur aucun disque, il y a l’effacement. À la différence du retrait, seul peut le proposer qui a assez de stake pour proposer. Les règles actuelles exigent 80 % de tout le stake en sa faveur, avec le motif par écrit. Quand il est approuvé, chaque nœud élimine ce contenu de son disque et n’en conserve que l’empreinte, qui sert à vérifier que le reste du registre n’a pas changé. Restent en outre visibles l’adresse qui l’a écrit, dans quelle application et quand. Et l’empreinte, pour une donnée courte et devinable comme un numéro de téléphone, permet à qui la soupçonne de vérifier quelle elle était ([Données à caractère personnel](16-datos-personales.md)). C’est irréversible, et c’est pourquoi c’est le plus difficile à approuver.

Il ne porte que sur du contenu d’applications : leur code, une donnée ou toutes les données qu’elles conservent. Un nom, un domaine ou le texte d’une opération du réseau lui-même ne peuvent qu’être retirés. Et il a une limite pratique : il ne peut pas éliminer les copies que quelqu’un aurait faites avant, ni garantir ce que fait un nœud avec un programme modifié.

### Si tu n’utilises pas le réseau et que quelque chose t’y porte préjudice

Tu as deux chemins qui n’exigent ni portefeuille ni jetons :

- **Écrire à la personne qui maintient le nœud** par lequel tu l’as vu. Elle peut cesser de le servir sur son nœud sans attendre personne. Si elle a publié une déclaration avec son moyen de contact, celle-ci se trouve au début de la page **Mentions légales** de ce nœud.
- **Ouvrir un signalement dans le dépôt du projet** (`https://github.com/oegea/webchain`) ou écrire à `imoriol@duck.com`, en décrivant le contenu et le motif. Le dépôt est public : n’y mets pas de données personnelles.

Demander le retrait sur tout le réseau exige en revanche un portefeuille et le dépôt.

### À part : l’arrêt d’urgence

Il existe un quatrième mécanisme qui n’agit pas sur les contenus : face à une faille en cours d’exploitation ou à une attaque en cours, la moitié ou plus du stake peut arrêter le réseau pour un temps limité (en ce moment, {{param:haltHours}} heures). Il est expliqué dans [Comment fonctionne le réseau](11-como-funciona.md).

## Ce que ni retirer ni effacer ne permettent

Retirer, effacer ou arrêter ne peuvent ni créer des jetons ni ôter à un portefeuille son solde, son stake ou son vote. Deux précisions : si une application est effacée, les jetons qu’elle détenait passent à qui l’a publiée ; et pendant un arrêt, personne ne peut rien déplacer. Et aucun ne peut réécrire le passé. Chaque nœud vérifie la copie du registre qu’il reçoit. Il la rejette s’il y manque un solde, un vote ou une opération du réseau lui-même. Et s’il y manque un contenu, il ne l’accepte que lorsque le registre lui-même contient l’ordre de l’effacer. Effacer n’est pas non plus remplacer : un contenu peut disparaître, mais personne ne peut en mettre un autre à sa place.

Les règles elles-mêmes, c’est autre chose. **Qui réunit plus des deux tiers du stake peut approuver de nouvelles règles, et de nouvelles règles peuvent changer n’importe quoi à partir de là**, y compris la façon dont les jetons sont créés ou déplacés. Aucune impossibilité technique ne l’empêche. Ce qui protège les autres, ce sont deux choses : qu’il faille cette majorité et que tout changement reste écrit et visible. La protection qui manque, c’est que le stake soit réparti, et au début il ne l’est pas.

## Quand les lois ne concordent pas

Les nœuds peuvent se trouver dans des pays différents, et les lois ne disent pas la même chose partout. Ce qu’un tribunal ordonne de retirer dans un pays peut être une publication légitime dans un autre.

Le réseau ne résout pas ce désaccord en imposant à tous la loi la plus restrictive, ni en les ignorant toutes. Il le résout en séparant les voies. Qui maintient un nœud soumis à cette loi bloque le contenu sur son nœud et s’y conforme. Le reste du réseau décide à part : sans accord large, le contenu reste disponible par les autres nœuds.

C’est une conséquence voulue. Elle protège la personne qui maintient le nœud, qui peut respecter sa loi sans quitter le réseau. Et elle protège qui publie, parce que la décision d’un seul pays ne suffit pas à faire disparaître quelque chose partout.

## La position sur la censure

Censurer, c’est empêcher quelqu’un de publier parce que ce qu’il dit déplaît à qui détient le pouvoir. L’auteur y est opposé. La conception le rend difficile de trois façons : retirer quelque chose de tout le réseau exige plus des deux tiers du stake ; plus la mesure est grave, plus elle demande d’accord ; et tout reste visible. Ces barrières valent quand le stake est réparti. Au début, il ne l’est pas : il est dit plus bas ce que cela suppose.

**Le mécanisme ne fixe pas quels motifs sont valables.** Le décide dans chaque cas celui qui vote, avec le motif par écrit. Deux tiers du stake peuvent retirer n’importe quel contenu pour n’importe quel motif.

Ce qu’il y a, en plus du mécanisme, c’est un critère que l’auteur déclare pour ses propres votes : retirer ce que presque tous les ordres juridiques poursuivent, comme le terrorisme et la violence organisée, les atteintes aux mineurs, le harcèlement, la fraude et l’exposition de données personnelles de qui n’y a pas consenti. Pour le discours de haine, les lois ne concordent pas d’un pays à l’autre, mais le critère de l’auteur est arrêté : tant qu’il aura du stake, il votera pour le retirer. C’est un critère, pas une règle, et il n’oblige personne d’autre.

Ce que l’auteur pense de ces limites, et ce qu’il n’est pas disposé à soutenir, se trouve dans [Libertés et limites](10b-libertades-y-limites.md).

Ce qui limite l’abus de ces mécanismes :

- **Tout est public.** Chaque demande, son motif, qui l’a présentée, qui a voté et quoi : cela reste dans le registre.
- **Plus de gravité, plus d’accord.** Plus des deux tiers pour retirer ; 80 % pour effacer.
- **Ce qui est réversible peut être annulé.** Un retrait se défait par un autre vote (à l’exception des noms).
- **Aucun n’ôte à un portefeuille son solde, son stake ni son vote.**

**La limite du début.** Tant que l’auteur détient plus des deux tiers du stake, il peut approuver un retrait seul et sur-le-champ ; avec 80 %, un effacement. Ce qui précède reste valable — tout reste visible, et retirer ne touche au solde de personne —, mais le contrepoids arrive quand le stake est réparti. Ce qui devrait se passer pour cela se trouve dans [Répartition et gouvernance](12-reparto-y-gobierno.md).

**Suivant :** [Libertés et limites](10b-libertades-y-limites.md)

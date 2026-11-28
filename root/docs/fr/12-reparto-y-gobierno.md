# Répartition et gouvernance : comment le réseau passerait en d’autres mains

**À qui s’adresse cette page :** à qui veut savoir précisément qui décide, ce qui devrait se passer pour que cela change et ce qui se produit à chaque étape.

**Ce qu’il vaut mieux avoir lu avant :** [Le jeton](02-el-token.md). L’arrêt d’urgence et le portefeuille de publication, mentionnés ici, sont expliqués dans [Comment fonctionne le réseau](11-como-funciona.md).

**Tant que l’auteur détient plus des deux tiers du stake, c’est lui qui décide.** C’est ainsi que le réseau commence. Cette page explique ce que permet chaque part du stake et ce qui changerait s’il se répartissait. Elle ne prédit pas que cela arrivera : il n’y a pas de plan daté.

## Ce qui compte, c’est le stake, pas les jetons

Le nombre de jetons qui existent n’est qu’une échelle. Ce qui décide, c’est **combien de stake il y a et à qui il appartient**. Les jetons libres dans un portefeuille ne votent pas.

Selon les règles actuelles, voici ce que permet chaque part du stake. Dans les votes, elle se mesure sur tout le stake du réseau :

| Part du stake | Ce qu’elle permet |
| --- | --- |
| Un tiers ou plus | **Bloquer** : sans toi, rien de ce qui exige plus des deux tiers ne peut être approuvé. |
| La moitié ou plus | Déclencher un **arrêt d’urgence**. |
| Plus des deux tiers | **Décider** : réglages, règles, versions de protocole, le portefeuille de publication, retirer du contenu. |
| 80 % ou plus | **Effacer** du contenu et approuver une version de protocole urgente. |

Ces fractions font partie des règles, ce ne sont pas des réglages. Les changer exige d’approuver de nouvelles règles, ce qui demande à son tour plus des deux tiers.

Parmi les réglages que décide cette majorité figurent les deux de **Demander des tokens** : combien le réseau remet à qui demande et toutes les combien d’heures (en ce moment, {{tokens:handoutAmount}} toutes les {{param:handoutHours}} heures ; avec la quantité à 0, le réseau ne remet rien). Ce qui est déjà dans le fonds de remises ne peut pas être retiré : selon les règles actuelles, cela n’en sort qu’en étant remis. Le mécanisme est décrit dans [Comment fonctionne le réseau](11-como-funciona.md).

Il y a un second seuil, différent : pour confirmer des blocs, il faut plus des deux tiers du stake **des validateurs**. Qui maintient des validateurs totalisant un tiers ou plus de ce stake peut arrêter la confirmation des blocs en cessant de signer. Ce pouvoir appartient à qui maintient les nœuds, non à qui a apporté le stake.

## Ce que peut faire qui détient plus des deux tiers

Changer n’importe quelle règle. De nouvelles règles, c’est du code nouveau, et elles peuvent changer n’importe quoi à partir de là : les réglages, les majorités, la façon dont les jetons sont créés, et même le solde d’un portefeuille ou une cession déjà acceptée. Aucune impossibilité technique ne l’empêche.

Ce qu’il ne peut pas faire, c’est le faire en cachette ni changer ce qui s’est déjà produit : la proposition, le code des règles et les votes restent dans le registre, et le passé du registre ne se réécrit pas.

Ce qui protège les autres, ce sont donc deux choses : qu’il faille cette majorité et que tout changement reste écrit et visible. La protection qui manque, c’est que le stake soit réparti, et au début il ne l’est pas.

## Comment cela commence

Un réseau naît avec tous ses jetons dans le portefeuille de celui qui le crée. Le programme, si on ne lui indique rien d’autre, ne met en stake que le minimum pour que le premier nœud valide et laisse le reste libre. Tant que le stake est si faible, il suffirait qu’une autre personne en apporte un peu plus du double pour décider à sa place : c’est pourquoi qui crée un réseau doit apporter sa part avant de répartir.

À partir de là, il n’y a pas de plan arrêté. C’est un projet personnel. On ne cherche pas de validateurs : il n’y a ni appel à candidatures ni conditions publiées. Les nœuds qui valident sont ceux de l’auteur et de personnes qu’il connaît personnellement et qui font partie du projet, avec qui il en a parlé. Le protocole est ouvert : n’importe qui peut monter un nœud avec le programme, qui est libre. Répartir la gouvernance du réseau reste un objectif, et cela se fait par cette voie : en cédant du stake à des personnes que l’auteur connaît.

## Le budget et ce qu’il supposerait pour le contrôle

Le budget se trouve dans [Le jeton](02-el-token.md), avec son tableau et le calcul complet. C’est l’orientation de départ de l’auteur : ce n’est ni une règle, ni un engagement, ni un plan daté. Les pourcentages portent sur le total des jetons : 60 % pour l’auteur en stake, 10 % de réserve, 3 % pour le fonds d’où sortent les jetons pour essayer le réseau et 2 % libres pour l’auteur. Le stake pour des personnes que l’auteur connaît n’est pas chiffré.

En résumé : l’auteur **continue de décider seul** tant qu’il détient plus des deux tiers du stake, c’est-à-dire tant que le stake de toutes les autres personnes réunies n’atteint pas la moitié du sien. Avec 60 millions à lui en stake, les autres devraient en réunir 30 millions.

Trois choses qui pèsent dans ce calcul :

- **La réserve appartient à l’auteur et c’est lui qui la gère.** Ses jetons portent la restriction « non transférable » pendant des années : il ne peut ni les dépenser ni les envoyer avant l’heure. Cette restriction n’empêche pas de les apporter en stake, et alors ils votent avec lui : avec 70 millions en stake, les autres personnes devraient en réunir 35.
- **Le rendement.** Le stake sur un nœud qui valide produit des jetons nouveaux pour qui l’apporte, au pourcentage fixé par un réglage (en ce moment, {{pct:rewardBps}} % par an), et ce rendement est libre. Qui a plus de stake reçoit plus. S’il le réapporte, sa part ne baisse pas avec le temps.
- **Les frais.** Les blocs sont proposés en proportion du stake de chaque validateur, de sorte que ce qui n’est pas détruit des frais va surtout aux nœuds ayant le plus de stake.

**Le stake cédé à d’autres personnes.** Il est cédé à des personnes que l’auteur connaît personnellement et qui font partie du projet, en en parlant avec elles. Il n’y a ni appel à candidatures, ni conditions, ni quantités publiées. Qui le reçoit ne donne rien en échange et décide de ce qu’il en fait. Le jeton cédé peut porter une restriction technique (« non transférable », ou « stake obligatoire » pendant un délai) : c’est une propriété de ces jetons.

## Comment la gouvernance passerait en d’autres mains

Il n’y a pas d’acte de transmission. Le mécanisme est celui de toujours :

1. L’auteur cède des jetons à une autre personne, normalement en « stake obligatoire » jusqu’à une date et en plusieurs envois à des dates différentes.
2. Cette personne accepte chaque cession. Dès cet instant, ces jetons sont à elle, sont en stake et votent avec elle.
3. Le registre le reflète : n’importe qui peut voir combien de stake a chaque adresse et quels délais le lient.

Deux propriétés des règles actuelles donnent du poids à cela :

- **Aucune opération n’existe pour défaire une cession acceptée.** Tant que quelqu’un réunit plus des deux tiers, il peut changer ces règles ; plus le stake est réparti, plus il faudra d’accord pour le faire.
- **L’auteur peut s’imposer la même restriction** sur ses propres jetons libres, qui entrent ainsi en stake jusqu’à une date. (Ce qu’il a déjà en stake, il devrait d’abord le récupérer et attendre le délai.) Il ne perd pas de vote, mais il ne peut plus les sortir du stake. Cela a un coût : ce qui porte une restriction, il ne peut pas non plus le céder avant l’échéance. C’est pourquoi le budget parle d’échéances annuelles : chaque année se libère une tranche qui peut être cédée.

Les restrictions ne sont pas une façon de retenir le contrôle pour toujours : les tranches libèrent peu à peu les jetons, et céder du stake est justement la manière dont la gouvernance passe à d’autres. À quoi d’autre elles servent, c’est dans [Le jeton](02-el-token.md).

## Ce qui se passerait si l’auteur cessait de détenir plus des deux tiers

**Dans les votes :**

- Il ne pourrait plus approuver seul aucune proposition exigeant plus des deux tiers : ni réglages, ni nouvelles règles, ni retrait de contenu, ni changement du portefeuille de publication. Il aurait besoin que d’autres votent pour.
- Ses propositions cesseraient de s’appliquer à l’instant où il les présente.
- Tant qu’il conserverait un tiers ou plus, **rien ne serait approuvé sans lui** : il pourrait toujours bloquer.
- Tant qu’il conserverait la moitié ou plus, il pourrait déclencher seul un arrêt d’urgence.
- Ce n’est qu’en descendant sous un tiers que les autres pourraient décider sans compter avec lui, s’ils réunissent plus des deux tiers entre eux.

Il y a donc une zone intermédiaire, entre deux tiers et un tiers, dans laquelle personne ne décide seul et où l’auteur conserve le veto. C’est ce qui ressort du calcul.

**Dans ce qui ne dépend pas du stake :**

- **Le portefeuille de publication.** Qui le contrôle publie le programme qu’installent les nœuds à mise à jour automatique (voir [Comment fonctionne le réseau](11-como-funciona.md)). C’est l’auteur qui le désigne. L’autorise, et peut le retirer quand il veut, celui qui détient le stake : tant que l’auteur décide seul, lui ; ensuite, qui réunit plus des deux tiers. Chaque personne qui maintient un nœud peut désactiver la mise à jour automatique sur le sien.
- **Le dépôt.** Le code est ouvert et n’importe qui peut le copier, mais le dépôt de référence est maintenu par l’auteur.

**Dans la position de l’auteur.** La page **Mentions légales** du site dit que, lorsque l’auteur cessera de détenir plus des deux tiers, il ne répondra pas de ce que décidera le réseau, parce qu’il ne pourra plus rien imposer ni empêcher. Le second point n’est pas exact : avec un tiers ou plus, il peut encore empêcher, et tant qu’il contrôle le portefeuille de publication, il conserve cet autre pouvoir. La position de l’auteur sur le jeton et le règlement européen se trouve dans [Le jeton et la loi](15-el-token-y-la-ley.md).

**Et le réseau pourrait prendre une autre direction.** C’est une hypothèse, pas un plan : avec la gouvernance répartie, d’autres pourraient décider des choses que l’auteur ne déciderait pas, y compris ce que l’on fait du jeton. C’est expliqué dans [Le jeton](02-el-token.md).

## Ce que cette page ne peut pas assurer

- Que la répartition sera celle du budget. C’est une orientation de départ.
- Quand chaque seuil serait franchi, ni s’il le sera. Il n’y a pas de calendrier : on ne cherche pas de validateurs, et cela dépend de ce que l’on verra en chemin.
- Que la gouvernance en vienne à se répartir. Le réseau peut rester petit.

L’état de la répartition à chaque instant, lui, peut se voir : dans **Réseau** et dans **Registre**.

**Suivant :** [Être validateur](13-ser-validador.md)

# Le jeton

**À qui s’adresse cette page :** à qui sait déjà, dans les grandes lignes, ce qu’est le réseau et veut comprendre à quoi sert son jeton, comment il est réparti et qui décide.

**Ce qu’il vaut mieux avoir lu avant :** [Qu’est-ce que webchain](01-que-es.md).

## Ce que c’est : un mécanisme pour réguler l’usage du réseau

Le jeton de ce réseau s’appelle aujourd’hui **{{token:name}}** ({{token:symbol}}). Ce n’est pas de l’argent. C’est la pièce qui permet qu’un réseau sans propriétaire ne se remplisse pas de déchets et que ceux qui le font tenir puissent décider à son sujet. Le raisonnement tient en quatre étapes.

**1. Il faut quelque chose qui limite ce que chacun écrit.** Sur un réseau ouvert où publier ne coûterait rien, un robot suffirait à le remplir en un après-midi et à saturer les ordinateurs qui le font tenir.

**2. Le programme n’a pas de propriétaire qui accorde des permissions.** Un service ordinaire résout cela par des permissions et des quotas : « toi, je te laisse publier tant ». Ici, la limite est quelque chose que chaque personne peut avoir, dépenser et passer à une autre sans demander la permission. C’est cela, le jeton. Au début, presque tous sont détenus par une personne, l’auteur. Ils sont donnés gratuitement : qui veut essayer le réseau les demande avec le bouton **Demander des tokens**.

**3. C’est pourquoi utiliser le réseau consomme des jetons.** Chaque opération inscrite dans le registre consomme les frais fixés par les réglages, et une part de ces frais, fixée par un autre réglage, est détruite. Publier une application, ou louer un nom pour qu’elle soit facile à trouver, consomme aussi des jetons. Qui voudrait inonder le réseau se retrouve sans jetons.

**4. Qui fait tenir le réseau reçoit des jetons pour cela.** Qui soutient par son stake un nœud qui signe reçoit des jetons nouveaux, au pourcentage fixé par un réglage : avec eux, il peut continuer à utiliser le réseau et il a de quoi en donner à d’autres. Qui maintient un nœud reçoit ce qui n’est pas détruit des frais des blocs qu’il propose. Qui n’apporte pas de stake et ne maintient pas de nœud ne reçoit rien de tout cela.

De là vient le second travail du jeton, qui est le plus important : **décider**. Les jetons apportés en stake déterminent :

- **quels nœuds valident** (ceux qui réunissent un minimum de stake, qui est en ce moment de {{tokens:minStake}}) ;
- **comment le réseau fonctionne** : les réglages, les règles, à partir de quel bloc s’applique une nouvelle version du programme du nœud et quel portefeuille peut le publier, le nom même du jeton ;
- **quel contenu est retiré** du réseau, quand quelqu’un le demande.

Chaque personne vote avec le poids de ce qu’elle a **en stake**. Les jetons qui restent libres dans un portefeuille, sans être apportés, ne votent pas.

Ainsi, **répartir les jetons, c’est répartir la gouvernance**. Donner à quelqu’un une grande quantité, c’est lui donner voix au chapitre sur le fonctionnement du réseau.

Ce que permet chaque part du stake, selon les règles actuelles : un tiers ou plus bloque ; la moitié ou plus peut déclencher un arrêt d’urgence ; plus des deux tiers décident ; 80 % ou plus peuvent effacer un contenu. Le détail se trouve dans [Répartition et gouvernance](12-reparto-y-gobierno.md).

## Ce que « vaut » un jeton

Ce qu’il vaut, c’est ce qu’il permet : **utiliser le réseau** et **peser dans ses décisions**. Tout le reste doit se lire à cette lumière :

- Ce que **risque** celui qui apporte du stake à un nœud qui triche, ce n’est pas de l’argent : c’est une partie de sa capacité à utiliser le réseau et de son vote.
- Ce que **reçoit** celui qui apporte du stake, de même : plus de vote et, avec les réglages d’aujourd’hui, une marge confortable pour utiliser le réseau.
- Ce que **reçoit** celui qui essaie le réseau, c’est ce dont il a besoin pour pouvoir l’utiliser.

## Le jeton n’est pas vendu : il est donné gratuitement

**Il n’est pas vendu.** Personne ne l’offre en échange d’argent ni d’aucune autre contrepartie, et il n’a pas de prix. Pour l’auteur, c’est un projet personnel, non professionnel : les jetons qu’il détient, il les donne gratuitement, avec les mécanismes que décrit cette page (de petites quantités pour essayer, que le réseau remet de lui-même à qui les demande ; des restrictions techniques dans les cessions de stake).

**Ce qui est visible.** À qui l’auteur a envoyé des jetons, combien et avec quelle restriction, cela figure dans le registre.

**Le jeton appartient à qui le détient.** Avec les règles actuelles, seul celui qui détient un jeton peut le déplacer. Si un tiers offrait le jeton pour son propre compte, il le ferait sans lien avec ce projet, et les obligations que le règlement impose de ce fait seraient les siennes. Comment le jeton se situe au regard du règlement européen, c’est dans [Le jeton et la loi](15-el-token-y-la-ley.md).

**Si la gouvernance était répartie.** Si le stake se répartissait jusqu’à ce que l’auteur ne décide plus seul, les décisions sur le réseau appartiendraient à ceux qui gouverneraient alors. Répartir la gouvernance pour que le réseau soit plus robuste implique d’accepter que d’autres décident autre chose. Tant que l’auteur conserverait un tiers ou plus du stake, on ne déciderait pas non plus sans lui ([Répartition et gouvernance](12-reparto-y-gobierno.md)).

## Combien de jetons sont nés et à qui ils sont allés

Un réseau de ce type se crée en une fois. À cet instant, le programme place tous les jetons initiaux dans un seul portefeuille : celui de la personne qui crée le réseau, appelé **portefeuille fondateur**. Sur ce réseau, celui qui l’a créé est l’auteur, Oriol Egea.

Le programme, si on ne lui indique rien d’autre, crée **100 000 000** de jetons. Qui crée le réseau peut choisir un autre chiffre à ce moment-là. Ce chiffre initial reste écrit dans le premier bloc ; à partir de là, le total monte avec le rendement et baisse avec ce qui est détruit.

Combien il en existe aujourd’hui, combien sont en stake et à qui ils appartiennent, cela change à chaque bloc, et ce n’est donc pas écrit ici. C’est sur le site : **Registre** montre d’où sont sortis les jetons et où ils sont allés, et **Réseau** montre chaque nœud avec qui lui a apporté du stake et combien.

[Comment on les obtient, on les génère et on les détruit](03-como-se-obtienen.md) l’explique en détail.

## Qui décide

**Tant que l’auteur détient plus des deux tiers du stake, c’est lui qui décide.** Il peut changer n’importe quelle règle sans rien demander à personne, et ses propositions s’appliquent au moment où il les présente. Au début, c’est lui qui vote. Pourquoi cela commence ainsi, c’est dans [Qu’est-ce que webchain](01-que-es.md).

Deux conséquences :

- **Presque tout le rendement va à qui détient presque tout le stake, et presque tous les frais au nœud qui le réunit.** Au début, les deux reviennent à l’auteur. Cela change dans la mesure même où le stake est cédé et où d’autres nœuds valident.
- **Le rendement ne répartit pas la gouvernance : il la conserve.** Comme il rapporte en proportion de ce que chacun détient, qui a plus reçoit plus. Pour que la gouvernance change de mains, il faut céder du stake ; cela ne se fait pas tout seul.

La façon de faire qu’il cesse de décider seul ne requiert aucun mécanisme particulier : elle consiste à céder des jetons à d’autres personnes pour qu’elles les apportent en stake. Chaque cession reste inscrite dans le registre.

Il existe en outre un pouvoir qui ne dépend pas du stake : **le portefeuille de publication**, celui qui publie le programme que les nœuds installent tout seuls. C’est l’auteur qui le désigne, et un vote de ceux qui détiennent le stake peut le retirer. Il est expliqué dans [Qu’est-ce que webchain](01-que-es.md) et, avec ses risques, dans [Comment fonctionne le réseau](11-como-funciona.md).

## Il n’y a pas de plan arrêté

Personne ne sait à quoi cela ressemblera dans quelques années, et cette page ne le prédit pas. Ce que l’on peut dire, c’est ce que c’est : un projet personnel. On ne cherche pas de validateurs : il n’y a ni appel à candidatures ni conditions publiées. Les nœuds qui valident sont ceux de l’auteur et de personnes qu’il connaît personnellement et qui font partie du projet, avec qui il en a parlé. Le protocole est ouvert : n’importe qui peut monter un nœud avec le programme, qui est libre. Répartir la gouvernance du réseau reste un objectif, et cela se fait par cette voie : en cédant du stake à des personnes que l’auteur connaît.

Ce qui suit (les restrictions et le budget), ce sont les outils et l’orientation avec lesquels on commence.

## Jetons avec restriction : un outil à plusieurs usages

Le réseau permet d’envoyer des jetons **avec une restriction** que les règles elles-mêmes font respecter. Il y en a deux, et chaque envoi n’en porte qu’une. Elles s’appellent comme sur le site :

- **« Non transférable »**, jusqu’à une date. Les jetons appartiennent à qui les reçoit, mais jusqu’à cette date il ne peut ni les envoyer ni les dépenser. **Il peut en revanche les apporter en stake**, et alors ils votent.
- **« Stake obligatoire »**, jusqu’à une date. Les jetons arrivent déjà en stake, sur le nœud indiqué par celui qui les cède, et ils votent dès qu’ils sont acceptés. Qui les reçoit peut les porter vers un autre nœud (ce qui est déplacé reste un temps « en transit » avant de pouvoir être déplacé de nouveau), mais ne peut pas les sortir du stake avant la date. Tant qu’ils sont sur un nœud, ils en courent le risque : si ce nœud triche, on perd la part fixée par la pénalité.

**À quoi cela sert.** Il n’y a pas une seule raison ; c’est un ensemble. En voici quelques-unes :

- **Céder du stake par tranches** : une partie arrive à échéance chaque année, au lieu de tout d’un coup.
- **Mettre de côté un fonds pour l’avenir** (la réserve) que, avec les règles actuelles, personne ne peut dépenser avant l’heure, pas même l’auteur.
- **S’engager soi-même à la vue de tous** : n’importe qui peut vérifier dans le registre que ces jetons ne peuvent pas bouger avant une date.
- **Sécurité** : si l’on te vole ta clé, les jetons avec restriction ne peuvent pas être envoyés vers un autre portefeuille tant que dure le délai.
- **Garder le réseau petit au début** : que le poids dans les décisions ne change pas de mains plus vite qu’on ne peut l’accompagner. Par exemple : l’auteur cède du stake à des personnes qu’il connaît et celles-ci le passent aussitôt à des inconnus ayant une autre idée du réseau. Elles seraient dans leur droit, mais ce serait prématuré tant que le projet est petit.
- **Que le jeton continue de servir à ce à quoi il sert** : si beaucoup de jetons libres se mettaient soudain à circuler, ils cesseraient de limiter l’usage.

Les petites quantités destinées à utiliser et à essayer le réseau ne portent pas de restriction.

Une restriction n’est pas une façon de retenir pour toujours : chaque tranche qui arrive à échéance libère ces jetons, et céder du stake est justement la manière de faire passer la gouvernance à d’autres.

**Comment cela fonctionne**, selon les règles actuelles :

- **Personne ne peut t’imposer une restriction.** Une cession avec restriction reste en attente de ton acceptation (le site la montre dans **Cessions en attente**) : les jetons sortent de chez celui qui cède et restent mis de côté jusqu’à ce que tu l’acceptes (et le délai commence alors à courir), que tu la refuses, ou que celui qui l’a faite l’annule. Accepter est une opération : il te faut du solde libre pour ses frais.
- **Une fois acceptée, aucune opération n’existe pour la défaire.** Ni celui qui a cédé ni personne d’autre ne peut récupérer les jetons, ni raccourcir ou allonger le délai. Changer cela exigerait d’approuver de nouvelles règles, avec plus des deux tiers du stake et à la vue de tous.
- **Ce qui porte une restriction n’est pas dans ton solde.** C’est conservé à part, de sorte que ni des frais ni un paiement ne peuvent y toucher.
- **Le rendement est libre.** Ce que rapportent ces jetons tant qu’ils sont en stake va à ton solde normal.
- **À l’échéance du délai**, ils cessent d’être soumis à la condition : ce qui est en stake devient du stake ordinaire, et ce qui est immobile passe à ton solde avec le bouton **Libérer ce qui est déjà arrivé à échéance**.
- Les règles actuelles fixent un minimum de 100 jetons par envoi avec restriction et un délai maximal de 3 650 jours (dix ans).

La garantie que cela donne aux autres est aussi forte qu’il est difficile de changer les règles, et cela dépend de la façon dont le stake est réparti.

## Le budget : une orientation de départ

Ceci **n’est ni une règle, ni un engagement, ni un plan daté**. C’est l’orientation avec laquelle l’auteur commence à répartir les jetons initiaux, et elle peut changer selon ce que l’on verra. Ce qu’il fera effectivement reste dans le registre.

Les pourcentages portent toujours **sur le total des jetons** : 10 %, ce sont 10 millions. Le stake destiné à d’autres personnes n’est pas chiffré : ce n’est ni un quota ni un appel à candidatures. Il est pour des personnes que l’auteur connaît personnellement, et l’on en parle avec chacune.

| Part du total | Jetons | Pour quoi | Comment |
| --- | --- | --- | --- |
| 60 % | 60 000 000 | L’auteur, en stake sur le premier nœud | Avec la restriction « stake obligatoire », en plusieurs envois arrivant à échéance des années différentes. |
| 10 % | 10 000 000 | Réserve | Dans un portefeuille distinct de l’auteur, « non transférable » pendant des années. |
| 3 % | 3 000 000 | Jetons pour essayer le réseau | Petites quantités, libres, gratuites : elles vont au fonds de remises, d’où elles sortent avec le bouton **Demander des tokens**. |
| 2 % | 2 000 000 | L’auteur, libres | Frais et quotidien. |
| Non chiffré | — | Stake pour des personnes que l’auteur connaît | En stake ; normalement avec une restriction technique et par tranches. |

**Le stake cédé à d’autres personnes.** Il est cédé à des personnes que l’auteur connaît personnellement et qui font partie du projet, en en parlant avec elles. Il n’y a ni appel à candidatures, ni conditions, ni quantités publiées. Qui le reçoit ne donne rien en échange et décide de ce qu’il en fait. Le jeton cédé peut porter une restriction technique (« non transférable », ou « stake obligatoire » pendant un délai) : c’est une propriété de ces jetons.

**La réserve appartient à l’auteur et c’est lui qui la gère.** La restriction « non transférable » l’empêche de la dépenser ou de l’envoyer avant l’heure. Elle ne l’empêche pas de l’apporter en stake, et alors il vote avec elle.

### Attention en lisant le tableau : ce sont des pourcentages de jetons, pas de votes

Il est facile de voir « 60 % », de se rappeler qu’il faut plus des deux tiers (66,7 %) pour décider, et de conclure qu’avec cette répartition l’auteur cesse de décider seul. **Ce n’est pas le cas.** Seuls votent les jetons qui sont en stake : la réserve (tant qu’elle n’est pas apportée en stake), ce qui est donné pour essayer le réseau et le libre de l’auteur ne votent pas. Ce qui compte, c’est la part **du stake** que détient chacun.

Le calcul est simple. L’auteur décide seul tant qu’il détient plus des deux tiers du stake, c’est-à-dire tant que le stake de toutes les autres personnes réunies n’atteint pas la moitié du sien :

```
En stake, de l’auteur :                           60 000 000

Stake des autres personnes, réunies :
  moins de 30 000 000   → l’auteur détient plus des deux tiers : il décide toujours seul,
                          et les autres, ensemble, ne peuvent pas le freiner
  30 000 000 ou plus    → 60 sur 90 = 66,7 % : ce n’est plus « plus des deux tiers ».
                          L’auteur cesse de décider seul, et les autres, ensemble, peuvent bloquer
```

Si l’auteur apporte en outre la réserve, il vote avec 70 millions, et les autres personnes devraient en réunir 35.

**Que devrait-il se passer pour qu’il cesse de décider seul ?** Que sa part du stake descende à deux tiers ou moins : que le stake qu’il cède à d’autres personnes, pour qu’elles l’apportent elles-mêmes, atteigne la moitié de celui qu’il conserve. Il n’y a pas de date pour cela, et rien n’est promis.

Ce qui se passe à chaque étape se trouve dans [Répartition et gouvernance](12-reparto-y-gobierno.md).

## Des jetons pour qui essaie le réseau

Les jetons, eux, peuvent s’obtenir, et sans parler à personne. Qui veut essayer le réseau les demande avec le bouton **Demander des tokens** du site, et le réseau les lui remet sur-le-champ : une petite quantité, la même pour quiconque la demande. C’est gratuit et sans conditions : demander ne coûte pas de frais, aucune donnée n’est demandée, on ne demande pas pour quoi on les veut et rien n’est attendu en échange.

Ce n’est pas le paiement d’un travail et ils ne portent pas de restriction. Ils servent à essayer : publier une application, louer un nom, faire quelques opérations.

**Comment cela fonctionne :**

- **Ils sortent d’un fonds de remises**, non du portefeuille de qui que ce soit. Le dote qui veut, par une opération ordinaire (sur le site, **Registre → Offre → Doter le fonds de remises**). Selon les règles actuelles, ce qui a été versé ne se récupère pas.
- **Combien et à quel rythme, ce sont deux réglages** que vote le stake. En ce moment, le réseau remet {{tokens:handoutAmount}} toutes les {{param:handoutHours}} heures. Si la quantité est 0, le réseau ne remet rien et le bouton n’apparaît pas.
- **C’est une remise par intervalle pour tout le réseau**, non une par portefeuille : c’est la première demande arrivée qui l’obtient. Si celle de cet intervalle a déjà été faite, ou si le fonds n’a pas assez, le bouton reste désactivé et le site dit pourquoi et, dans le premier cas, à partir de quand on pourra redemander.
- **Le réseau ne regarde pas qui demande** et ne choisit pas à qui il remet.
- **Tout reste visible.** Chaque dotation et chaque remise est un mouvement du registre, et **Registre → Offre** montre combien il y a dans le fonds, combien a été remis et en combien de fois.

**Comment les demander :** crée un portefeuille ([Premiers pas](05-primeros-pasos.md) l’explique) et appuie sur **Demander des tokens** dans **Accueil**. À qui crée son premier portefeuille, le site le propose à la fin.

On ne cherche pas de validateurs : il n’y a ni appel à candidatures ni conditions publiées. Les nœuds qui valident sont ceux de l’auteur et de personnes qu’il connaît personnellement et qui font partie du projet, avec qui il en a parlé. Le protocole est ouvert : n’importe qui peut monter un nœud avec le programme, qui est libre. L’auteur peut céder du stake à ces personnes, normalement avec une restriction technique. Ce qu’est valider et ce que cela implique, c’est dans [Être validateur](13-ser-validador.md).

**Suivant :** [Comment on les obtient, on les génère et on les détruit](03-como-se-obtienen.md)

# Le jeton

**À qui s’adresse cette page :** à qui sait déjà, dans les grandes lignes, ce qu’est le réseau et veut comprendre à quoi sert son jeton, comment il est réparti et qui décide.

**Ce qu’il vaut mieux avoir lu avant :** [Qu’est-ce que webchain](01-que-es.md).

## Ce que c’est : un mécanisme pour réguler l’usage du réseau

Le jeton de ce réseau s’appelle aujourd’hui **{{token:name}}** ({{token:symbol}}). Ce n’est pas de l’argent. C’est la pièce qui permet qu’un réseau sans propriétaire ne se remplisse pas de déchets et que ceux qui le font tenir puissent décider à son sujet. Le raisonnement tient en quatre étapes.

**1. Il faut quelque chose qui limite ce que chacun écrit.** Sur un réseau ouvert où publier ne coûterait rien, un robot suffirait à le remplir en un après-midi et à saturer les ordinateurs qui le font tenir.

**2. Le programme n’a pas de propriétaire qui accorde des permissions.** Un service ordinaire résout cela par des permissions et des quotas : « toi, je te laisse publier tant ». Ici, la limite est quelque chose que chaque personne peut avoir, dépenser et passer à une autre sans demander la permission. C’est cela, le jeton. Au début, presque tous sont détenus par une personne, l’auteur, et c’est pourquoi il faut aujourd’hui les lui demander ; à mesure qu’il en cédera, d’autres personnes pourront en donner.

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

## Prix, vente, et si c’est un commerce

C’est la question que se pose quiconque lit avec attention, la voici donc en entier.

**Ce que l’auteur affirme de lui-même.** Les jetons qu’il détient, il les donne sans rien demander en échange. Dans l’état initial du réseau, il ne vend pas de jetons. Pour lui, c’est un projet personnel, non professionnel, et il ne reçoit rien en échange. À qui il a envoyé des jetons, combien et avec quelle restriction, cela figure dans le registre. Qu’il n’ait rien reçu en échange, c’est ce qu’il affirme : un paiement fait hors du réseau n’y laisse aucune trace.

**Ce que l’auteur ne contrôle pas.** Avec les règles actuelles, seul celui qui détient un jeton peut le déplacer, et ce qu’il convient avec une autre personne hors du réseau, nul ne le voit ni ne peut le défaire. Si quelqu’un décide de vendre les siens, c’est sa décision, et elle peut avoir des conséquences juridiques pour cette personne : qui offre le jeton au public doit respecter la loi qui lui est applicable ([Le jeton et la loi](15-el-token-y-la-ley.md)). C’est pourquoi « le jeton n’a pas de prix » décrit le présent et n’est pas une promesse : cela ne dépend pas de l’auteur. Si quelqu’un te propose d’acheter ou de vendre des jetons de ce réseau, ou te promet une rentabilité, il n’agit pas au nom de l’auteur.

**Une hypothèse.** Ce n’est ni un plan ni une déclaration d’intentions ; c’est ce qui découle du fait de répartir la gouvernance. Si le réseau grandissait et que le stake se répartissait jusqu’à ce que l’auteur ne décide plus seul, le réseau pourrait prendre une autre direction : que quelqu’un offre le jeton contre de l’argent, que les nœuds exécutent des versions du programme qui ne soient pas celles de l’auteur, que la maintenance passe à une autre personne. Ce serait une décision de ceux qui gouverneraient alors, non de l’auteur, et qui offrirait le jeton devrait respecter la loi qui lui est applicable. Répartir la gouvernance pour que le réseau soit plus robuste implique d’accepter que d’autres décident autre chose. Dans ce scénario, l’auteur ne déciderait plus seul ; tant qu’il conserverait un tiers ou plus du stake, on ne déciderait pas non plus sans lui ([Répartition et gouvernance](12-reparto-y-gobierno.md)).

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

Personne ne sait à quoi cela ressemblera dans quelques années, et cette page ne le prédit pas. Ce que l’on peut dire, c’est comment cela commence : avec peu d’usage, presque à usage personnel, ouvert à des connaissances. Cela peut rester ainsi. Ou grandir, si quelqu’un veut se joindre volontairement comme validateur. Ou ce que l’on verra en chemin.

Ce qui suit (les restrictions et le budget), ce sont les outils et l’orientation avec lesquels on commence.

## Jetons avec restriction : un outil à plusieurs usages

Le réseau permet d’envoyer des jetons **avec une restriction** que les règles elles-mêmes font respecter. Il y en a deux, et chaque envoi n’en porte qu’une. Elles s’appellent comme sur le site :

- **« Non transférable »**, jusqu’à une date. Les jetons appartiennent à qui les reçoit, mais jusqu’à cette date il ne peut ni les envoyer ni les dépenser. **Il peut en revanche les apporter en stake**, et alors ils votent.
- **« Stake obligatoire »**, jusqu’à une date. Les jetons arrivent déjà en stake, sur le nœud indiqué par celui qui les cède, et ils votent dès qu’ils sont acceptés. Qui les reçoit peut les porter vers un autre nœud (ce qui est déplacé reste un temps « en transit » avant de pouvoir être déplacé de nouveau), mais ne peut pas les sortir du stake avant la date. Tant qu’ils sont sur un nœud, ils en courent le risque : si ce nœud triche, on perd la part fixée par la pénalité.

**À quoi cela sert.** Il n’y a pas une seule raison ; c’est un ensemble. En voici quelques-unes :

- **Céder à un validateur par tranches** : une partie arrive à échéance chaque année, au lieu de tout d’un coup.
- **Mettre de côté un fonds pour l’avenir** (la réserve) que, avec les règles actuelles, personne ne peut dépenser avant l’heure, pas même l’auteur.
- **S’engager soi-même à la vue de tous** : n’importe qui peut vérifier dans le registre que ces jetons ne peuvent pas bouger avant une date.
- **Sécurité** : si l’on te vole ta clé, les jetons avec restriction ne peuvent pas être envoyés vers un autre portefeuille tant que dure le délai.
- **Garder le réseau petit au début** : qu’il ne change pas de mains plus vite qu’on ne peut l’accompagner. Deux cas que l’auteur a à l’esprit. Le premier : il cède du poids à des personnes de confiance et celles-ci le passent aussitôt à des inconnus ayant une autre idée du réseau ; elles seraient dans leur droit, mais ce serait prématuré tant que le projet est petit. Le second : quelqu’un qui a des jetons libres commence à les vendre, ou publie une application pour les vendre, alors que l’auteur décide encore seul. Cela l’affecterait, lui : une vente faite par un autre pourrait lui être attribuée, et mettrait en doute la gratuité sur laquelle repose sa position juridique ([Le jeton et la loi](15-el-token-y-la-ley.md)).
- **Que le jeton continue de servir à ce à quoi il sert** : si beaucoup de jetons libres se mettaient soudain à circuler, ils cesseraient de limiter l’usage.

Les petites quantités destinées à utiliser et à essayer le réseau ne portent pas de restriction.

Une restriction n’est pas une façon de retenir pour toujours : chaque tranche qui arrive à échéance libère ces jetons, et céder du stake est justement la manière de faire passer la gouvernance à d’autres.

**Comment cela fonctionne**, selon les règles actuelles :

- **Personne ne peut t’imposer une restriction.** Un envoi avec restriction est une offre : les jetons sortent de chez celui qui cède et restent mis de côté jusqu’à ce que tu l’acceptes (et le délai commence alors à courir), que tu la refuses, ou que celui qui l’a faite l’annule. Accepter est une opération : il te faut du solde libre pour ses frais.
- **Une fois acceptée, aucune opération n’existe pour la défaire.** Ni celui qui a cédé ni personne d’autre ne peut récupérer les jetons, ni raccourcir ou allonger le délai. Changer cela exigerait d’approuver de nouvelles règles, avec plus des deux tiers du stake et à la vue de tous.
- **Ce qui porte une restriction n’est pas dans ton solde.** C’est conservé à part, de sorte que ni des frais ni un paiement ne peuvent y toucher.
- **Le rendement est libre.** Ce que rapportent ces jetons tant qu’ils sont en stake va à ton solde normal.
- **À l’échéance du délai**, ils cessent d’être soumis à la condition : ce qui est en stake devient du stake ordinaire, et ce qui est immobile passe à ton solde avec le bouton **Libérer ce qui est déjà arrivé à échéance**.
- Les règles actuelles fixent un minimum de 100 jetons par envoi avec restriction et un délai maximal de 3 650 jours (dix ans).

La garantie que cela donne aux autres est aussi forte qu’il est difficile de changer les règles, et cela dépend de la façon dont le stake est réparti.

## Le budget : une orientation de départ

Ceci **n’est ni une règle, ni un engagement, ni un plan daté**. C’est l’orientation avec laquelle l’auteur commence à répartir les jetons initiaux, et elle peut changer selon ce que l’on verra. Ce qu’il fera effectivement reste dans le registre.

Les pourcentages portent toujours **sur le total des jetons** : 5 %, ce sont 5 millions.

| Part du total | Jetons | Pour quoi | Comment |
| --- | --- | --- | --- |
| 60 % | 60 000 000 | L’auteur, en stake sur le premier nœud | Avec la restriction « stake obligatoire », en plusieurs envois arrivant à échéance des années différentes. |
| 20 % | 20 000 000 | Validateurs initiaux | En stake sur leurs propres nœuds ; sans doute avec restriction et par tranches, selon le cas. |
| 10 % | 10 000 000 | Réserve | Dans un portefeuille distinct de l’auteur, « non transférable » pendant des années. |
| 5 % | 5 000 000 | Validateurs qui arriveront plus tard | De la même façon. |
| 3 % | 3 000 000 | Qui essaie le réseau | Petites quantités, libres, en échange de rien. |
| 2 % | 2 000 000 | L’auteur, libres | Frais et quotidien. |

**Ce que recevrait un validateur.** Aucun chiffre n’est fixé : tout au plus, de l’ordre de 5 % ou 10 % du total, et selon ce que l’on verra ; sans doute avec restriction et par tranches. Ce n’est pas une offre : on en parle au cas par cas. Avec les réglages d’aujourd’hui, ce que rapporte un tel stake permet d’utiliser le réseau confortablement.

**L’équilibre.** Ce qui est cédé à qui valide est une grande quantité, avec restriction. Ce qui est donné à qui essaie est peu de chose, et libre.

**La réserve appartient à l’auteur et c’est lui qui la gère.** La restriction « non transférable » l’empêche de la dépenser ou de l’envoyer avant l’heure. Elle ne l’empêche pas de l’apporter en stake, et alors il vote avec elle.

### Attention en lisant le tableau : ce sont des pourcentages de jetons, pas de votes

Il est facile de voir « 60 % », de se rappeler qu’il faut plus des deux tiers (66,7 %) pour décider, et de conclure qu’avec cette répartition l’auteur cesse de décider seul. **Ce n’est pas le cas.** Seuls votent les jetons qui sont en stake. Le calcul, en supposant que la répartition soit exactement celle du tableau :

```
Jetons au total :                      100 000 000

En stake, de l’auteur :                 60 000 000
En stake, des validateurs initiaux :    20 000 000
En stake, au total :                    80 000 000   ← c’est là-dessus que l’on vote

Pas en stake, ne votent pas :           20 000 000   (réserve, validateurs ultérieurs,
                                                      utilisateurs, et le libre de l’auteur)

Part du vote de l’auteur :  60 sur 80 = 75 %  → plus des deux tiers : il décide toujours seul
Part des validateurs :      20 sur 80 = 25 %  → moins d’un tiers : ensemble, ils ne peuvent pas le freiner
```

Quand les validateurs ultérieurs apporteront aussi du stake : 60 sur 85, soit 70,6 %. C’est toujours plus des deux tiers. Et si l’auteur apporte la réserve : 70 sur 90, soit 77,8 %.

**Que devrait-il se passer pour qu’il cesse de décider seul ?** Que sa part du stake descende à deux tiers ou moins. Avec 80 millions en stake, il devrait passer à d’autres personnes, pour qu’elles les apportent elles-mêmes, un peu plus de 6,66 millions (6 666 667 jetons) **de ses propres 60**. Il n’y a pas de date pour cela, et rien n’est promis.

Ce qui se passe à chaque étape se trouve dans [Répartition et gouvernance](12-reparto-y-gobierno.md).

## Des jetons pour qui essaie le réseau

Une partie du budget sert à donner de petites quantités libres à qui essaie le réseau : publier une application, louer un nom, faire quelques opérations. Le réseau commence avec peu d’usage, presque personnel, ouvert à des connaissances ; qui veut l’essayer peut écrire à l’auteur, et celui-ci décide au cas par cas.

Ils sont donnés **en échange de rien** : sans demander d’argent et sans promettre d’argent. Ce n’est pas le paiement d’un travail. Pour les recevoir, il suffit d’une adresse : le réseau ne demande ni e-mail, ni nom, ni aucune autre donnée.

**À qui les demander :** à l’auteur, par e-mail à `imoriol@duck.com` ou sur `https://github.com/oegea/webchain`. Il suffit d’envoyer ton adresse, celle qui commence par `w`. Comment la créer, et ce qu’il faut avoir en tête en les demandant, se trouve dans [Premiers pas](05-primeros-pasos.md).

À qui aime le projet et veut maintenir un nœud, on peut proposer de participer comme validateur. L’auteur ne le présente pas non plus comme un paiement : c’est du stake, qui sert à ce que le nœud valide (le minimum est aujourd’hui de {{tokens:minStake}}) et, surtout, donne un vote sur le réseau (voir [Être validateur](13-ser-validador.md)).

**Suivant :** [Comment on les obtient, on les génère et on les détruit](03-como-se-obtienen.md)

# Comment on obtient, on génère et on détruit les jetons

**À qui s’adresse cette page :** à qui veut savoir d’où sortent les jetons, comment on peut en avoir et où ils finissent.

**Ce qu’il vaut mieux avoir lu avant :** [Qu’est-ce que webchain](01-que-es.md) et [Le jeton](02-el-token.md).

Cette page contient des chiffres qui sont des **réglages du réseau** : qui a du stake peut les changer par vote. Le site les affiche avec la valeur en vigueur au moment où tu lis, et ils sont accompagnés de « en ce moment » ou « aujourd’hui ». Quand le texte dit « selon les règles actuelles », il parle de quelque chose qui ne change que si de nouvelles règles sont approuvées.

## 1. Comment on les obtient

Si tu n’as aucun jeton, il y a deux façons d’obtenir les premiers : **les demander au réseau** avec le bouton **Demander des tokens**, ou **que quelqu’un te les envoie** (les deux, à la section 1.1). Une fois que tu en as, il y a deux façons d’en recevoir davantage : **les apporter en stake** à un nœud (1.2) ou **maintenir toi-même un nœud qui valide** (1.3). Aucune ne consiste à les acheter.

### 1.1 Les demander au réseau, ou les recevoir d’une autre personne

**Les demander au réseau.** Qui veut essayer le réseau appuie sur **Demander des tokens** sur le site et reçoit sur-le-champ une petite quantité, la même pour quiconque la demande. En ce moment, le réseau remet {{tokens:handoutAmount}}, et fait au plus une remise toutes les {{param:handoutHours}} heures pour tout le réseau ; si la quantité est 0, il ne remet rien et le bouton n’apparaît pas. C’est gratuit et sans conditions : demander ne coûte pas de frais, aucune donnée n’est demandée et rien n’est attendu en échange. Ils sortent d’un fonds de remises que dote qui veut. Son fonctionnement est décrit dans [Le jeton](02-el-token.md), section « Des jetons pour qui essaie le réseau ».

**Les recevoir d’une autre personne.** N’importe qui peut t’envoyer des jetons à ton adresse. Il y a deux formes :

- **Un envoi normal.** Il arrive sur ton solde et tu peux l’utiliser sur-le-champ. Tu n’as rien à faire.
- **Un envoi avec restriction** (« non transférable » ou « stake obligatoire », jusqu’à une date). Il reste en attente d’acceptation : il n’est pas à toi tant que tu ne l’acceptes pas. Tu le verras sur le site, dans **Cessions en attente**, avec les boutons **Accepter** et **Refuser**. [Le jeton](02-el-token.md) l’explique.

### 1.2 Apporter ton stake à un nœud

Tu peux apporter tes jetons en stake au nœud d’une autre personne.

**Ce que cela signifie.** C’est dire publiquement : « je soutiens ce nœud avec cette quantité ». Les jetons sortent de ton solde et restent inscrits en soutien de ce nœud, à ton nom. Deux choses importantes :

- **Ils restent à toi.** La personne qui maintient le nœud ne peut ni les dépenser, ni les déplacer, ni les récupérer à ta place. Elle ne vote pas non plus pour toi : le vote de ce stake est le tien.
- **Tant qu’ils sont là, tu ne peux pas les dépenser.** Pour les utiliser de nouveau, tu dois les récupérer, et cela prend un délai.

**Pourquoi le réseau crée un rendement.** Tant que le nœud que tu soutiens valide et signe, le réseau crée des jetons nouveaux pour toi. C’est la façon dont ceux qui font tenir le réseau (en maintenant un nœud qui signe, ou en soutenant qui le fait) reçoivent des jetons pour continuer à l’utiliser et pour pouvoir en donner à d’autres. Avec les réglages d’aujourd’hui, cela suffit largement pour l’utiliser (l’exemple de la fin fait le calcul). Qui n’apporte pas de stake n’en reçoit pas.

**Ce n’est pas un intérêt.** Personne ne te le paie sur ses gains : ce sont des jetons qui n’existaient pas avant, et ils sont créés pour tous ceux qui ont du stake sur des nœuds qui signent, au même pourcentage. Pense au cas extrême : si tout le monde avait tous ses jetons en stake, tous recevraient la même chose en proportion et personne n’aurait rien gagné par rapport à personne. Ce que le rendement change, c’est la répartition entre qui apporte et qui n’apporte pas : qui laisse ses jetons libres détient chaque année une part un peu plus petite du total. Et comme il rapporte en proportion de ce que chacun détient, **qui a plus de stake reçoit plus**. Tant que presque tout le stake appartient à l’auteur, presque tout le rendement lui revient, et presque tous les frais vont au nœud qui réunit ce stake, qu’il maintient lui-même ; l’état des choses à chaque instant se voit dans **Réseau**.

**Une comparaison, et là où elle cesse de valoir.** Cela ressemble à déposer une caution pour se porter garant de celui qui tient les comptes de la copropriété. Tant qu’il le fait bien, ta caution est intacte et la copropriété te reconnaît quelque chose pour l’avoir déposée. S’il triche, tu perds la part fixée par la pénalité : c’est pourquoi tu as intérêt à choisir de qui tu te portes garant. Elle cesse de valoir sur deux points :

- **Ce n’est pas un dépôt dans une banque.** Personne ne garantit rien, aucun fonds ne te couvre et il n’y a personne auprès de qui réclamer.
- **Il n’y a pas d’argent.** Le jeton n’est pas vendu et n’a pas de prix. Avoir plus de jetons, c’est avoir plus de vote et plus de marge pour utiliser le réseau.

**Le minimum.** Selon les règles actuelles, chaque apport est d’au moins 1 jeton et un nœud admet du stake provenant de 100 portefeuilles différents au plus ; s’il est plein, ton opération échoue (et paie ses frais). Le réseau admet du stake sur un nombre limité de nœuds (en ce moment, {{param:maxValidators}}). Si le nœud auquel tu apportes ne réunit pas le minimum pour valider, ton stake vote mais ne rapporte pas.

**Le rendement, il faut le percevoir.** Il n’apparaît pas tout seul sur ton solde : il s’accumule à ton nom. Il passe à ton solde quand tu appuies sur **Percevoir** sur le site, ou automatiquement chaque fois que tu modifies cet apport. Tant que tu ne le perçois pas, il reste à toi, mais il ne rapporte pas à son tour. Si tu as du stake sur plusieurs nœuds, **Percevoir** signe une opération pour chacun.

**N’apporte pas tout ton solde.** Percevoir le rendement, récupérer ton stake et recueillir ce qui a été récupéré sont des opérations, et pour signer une opération il faut avoir de libre le maximum que cette opération pourrait consommer, même si elle consomme ensuite beaucoup moins et que la différence t’est rendue. En ce moment, ce maximum est de {{maxfee:stake}} pour les opérations de stake ; ce qu’elles consomment réellement tourne autour de {{fee:1000}}. Qui apporte tout ne peut même pas percevoir son rendement tant qu’il n’a pas reçu autre chose. Le calcul est expliqué dans [Comment fonctionne le réseau](11-como-funciona.md).

**Récupérer ton stake prend un délai.** (Sur le site, le bouton s’appelle **Retirer**.) Deux choses distinctes se produisent :

1. Sur-le-champ, cette quantité **cesse de compter** : elle ne vote pas, ne rapporte pas et n’aide pas à valider.
2. Il y a un délai d’attente, qui est aujourd’hui de {{param:unstakeDays}} jours. S’il est supérieur à zéro, les jetons ne reviennent pas tout seuls à la fin : tu dois les recueillir avec le bouton **Récupérer ce qui est disponible**.

Le délai existe pour que celui qui triche ne puisse pas sortir son stake avant d’être pénalisé. Celui qui compte est celui en vigueur au moment où tu demandes à récupérer : un vote ultérieur n’allonge pas une attente déjà commencée.

Tu peux récupérer ou déplacer ton stake même si ce nœud est éteint : l’opération est traitée par les autres. Il y a deux exceptions. Si ce nœud pèse tant que sans lui le réseau s’arrête, ton opération attend qu’il revienne. Et tu ne peux pas sortir le stake du dernier validateur restant : le réseau ne se laisse pas sans aucun validateur.

**Déplacer le stake vers un autre nœud.** Tu peux porter ton stake d’un nœud à un autre sans le sortir : il continue de voter et, si le nouveau nœud valide, de rapporter. Ce que tu déplaces reste « en transit » pendant le même délai : pendant ce temps, tu ne peux ni le récupérer ni le déplacer de nouveau, et il continue de répondre d’une éventuelle triche du nœud que tu as quitté.

#### Quel risque tu cours

**Si le nœud triche.** La seule triche que le réseau pénalise est la **double signature** : qu’un validateur signe, lors de la même tentative, deux versions différentes du même bloc. C’est comme signer deux pages 57 différentes : si les deux circulent, personne ne sait laquelle vaut. Les deux signatures en sont la preuve, et n’importe qui peut la présenter. Quand elle est présentée :

- une partie du stake de ce nœud est détruite (en ce moment, {{param:slashPct}} %), **sur chaque apport, le tien compris** ;
- le stake en attente ou en transit depuis ce nœud au moment où la preuve est présentée la subit aussi ;
- selon les règles actuelles, qui présente la preuve reçoit un dixième de ce qui est pénalisé, avec un plafond de 1 jeton ; le reste est détruit.

Ce pourcentage est un réglage : un vote peut le changer pendant que ton stake s’y trouve, et c’est celui en vigueur au moment où la preuve est présentée qui s’applique.

Une double signature peut venir de la mauvaise foi ou d’une erreur de la personne qui maintient le nœud (par exemple, démarrer deux fois le même nœud). Pour toi, le coût est le même. C’est pourquoi apporter du stake à un nœud, c’est faire confiance à qui le maintient.

**Si le nœud ne signe pas** (il est éteint, il est lent ou il a perdu la connexion). Le réseau ne pénalise pas, n’écarte pas le nœud et ne touche pas à ton stake. Ce qui se passe est plus simple : le rendement n’est créé que pour les nœuds qui signent, donc tant que le nœud que tu soutiens ne signe pas, ton stake chez lui ne rapporte pas. Le site t’avertit quand deux conditions sont réunies à la fois (en ce moment, {{param:idleBlocks}} blocs de suite sans signer et {{param:idleHours}} heures dans cet état). Que faire, c’est toi qui le décides : attendre, ou déplacer ton stake vers un autre nœud.

Le réseau pénalise la double signature parce que c’est la seule chose qui se démontre par une preuve que n’importe qui peut vérifier. Pour tout le reste (un nœud lent, éteint ou négligé), il ne pénalise pas : il avertit, et tu décides.

**À quoi sert la pénalité, s’il n’y a pas d’argent.** À ce que la triche soit prouvée dans le registre et coûte à celui qui la commet, et à celui qui l’a soutenu, exactement ce avec quoi l’on décide : son poids. Ce n’est pas un frein aussi fort que sur un réseau dont le jeton s’achète et se vend. Au début, un seul nœud valide, celui de l’auteur, et le réseau tient au fait que ceux qui l’utilisent lui font confiance.

### 1.3 Maintenir un nœud qui valide

Un nœud est un ordinateur avec le programme du réseau, allumé et connecté. N’importe qui peut en monter un, et dès le premier instant il montre le site et les données à qui entre par lui.

Pour qu’en plus il **valide**, le nœud doit réunir un minimum de stake à son nom : en ce moment, {{tokens:minStake}}. Peuvent l’apporter la personne qui le maintient, d’autres personnes, ou un mélange. Il commence à valider à partir du bloc qui suit celui où il atteint le minimum, et cesse de le faire s’il passe en dessous (le réseau ne permet pas de rester sans aucun validateur).

**Ce que reçoit la personne qui maintient le nœud.** Les blocs sont écrits, à tour de rôle, par l’un des validateurs (il le « propose »), et le tour de chacun revient en proportion de son stake. Qui propose un bloc reçoit, sur le portefeuille du nœud, ce qui n’est pas détruit des frais de ce bloc. Qui maintient un nœud **ne perçoit pas**, pour le maintenir, le rendement du stake que d’autres lui ont apporté : ce rendement appartient à qui a apporté. S’il a apporté du stake à lui, il perçoit le rendement de cette part, comme tout le monde.

Avec les réglages d’aujourd’hui, ce sont de petites quantités. Personne ne maintient un nœud pour ce qu’il reçoit : on le fait pour faire tenir le réseau et pour y peser. On ne cherche pas de validateurs : les nœuds qui valident sont ceux de l’auteur et de personnes qu’il connaît. Le détail se trouve dans [Être validateur](13-ser-validador.md).

## 2. Comment ils sont générés

**Les jetons nouveaux ne sont créés que comme rendement du stake.** Il n’y a pas d’autre source avec les règles et le programme actuels. Voter ne crée pas de jetons. Proposer des blocs ne crée pas de jetons (cela répartit des frais qui existaient déjà). Publier des applications non plus.

Comment cela fonctionne :

- Chaque bloc contient les signatures des validateurs qui ont tenu pour bon le bloc précédent.
- Pour chaque nœud qui a signé, le programme crée des jetons nouveaux : un pourcentage annuel du stake de ce nœud, **en proportion du temps écoulé** depuis le bloc précédent. Le pourcentage est un réglage : en ce moment, {{pct:rewardBps}} % par an. Si un vote le mettait à zéro, aucun jeton ne serait créé.
- Ce qui est créé est réparti entre **ceux qui ont apporté** du stake à ce nœud, selon l’apport de chacun.
- Cela dépend du temps, pas du nombre de blocs : fabriquer beaucoup de blocs ne donne pas plus.
- Quand il n’y a pas d’opérations, aucun bloc n’est produit. S’il s’écoule beaucoup de temps entre deux blocs, seule une partie de ce temps compte : il y a un maximum, qui est en ce moment de {{param:rewardMaxDays}} jours.

Un cas à part, qui ne crée pas de jetons : qui demande qu’un contenu soit retiré du réseau ([Pourquoi il existe et ce qu’il défend](10-valores.md) l’explique ; cela n’a rien à voir avec le fait de récupérer du stake) laisse un dépôt, et ce dépôt est réparti entre les premiers qui votent sa demande (y compris celui qui l’a faite, s’il a du stake). Ce sont des jetons qui existaient déjà et qui changent de mains. Il en va de même pour **Demander des tokens** : cela ne crée rien, cela remet des jetons que quelqu’un a versés auparavant dans le fonds de remises.

## 3. Quand ils sont détruits

Détruire un jeton (on dit aussi le « brûler »), c’est faire qu’il cesse d’exister : le total du réseau baisse.

**Dans chaque montant de frais.** Des frais de chaque opération, la part fixée par un réglage est détruite (en ce moment, {{param:burnPct}} % ; un vote peut la ramener à rien ou à la totalité) et le reste va au nœud qui a proposé le bloc. Il en va de même pour ce qui est payé pour publier une application, louer un nom ou un domaine, ou créer un espace de données supplémentaire.

**Dans les pénalités.** Ce que perd un nœud pour une double signature est détruit, sauf la petite part que reçoit celui qui a présenté la preuve.

**Dans des restes mineurs.** Le dépôt d’une demande de retrait de contenu que personne ne vote est détruit, tout comme les fractions qui restent après une répartition.

**Pourquoi le total ne croît pas sans frein.** Le rendement crée des jetons ; les frais détruisent des jetons. Plus le réseau est utilisé, plus il s’en détruit. Que le total monte ou baisse dépend de laquelle des deux choses pèse le plus à chaque instant, et cela dépend à son tour de deux réglages qui se votent : le pourcentage de rendement et la part des frais qui est détruite. Le site tient le compte à la vue de tous, dans **Registre** : ce qui a été créé moins ce qui a été détruit, c’est ce qui existe.

## Un exemple chiffré

Cet exemple utilise des **chiffres inventés**, choisis pour que le calcul soit facile. Ce ne sont pas ceux du réseau : ceux qui s’appliquent aujourd’hui sont ceux qui figurent plus haut avec « en ce moment ».

*Suppose* que le rendement soit de 4 % par an, que 40 % de chaque montant de frais soit détruit et que la pénalité pour double signature soit de 10 %.

**Le rendement.** Tu apportes 1 000 jetons à un nœud qui valide et signe tous les blocs pendant une année entière.

```
1 000 jetons × 4 % = 40 jetons par an
40 jetons ÷ 365 jours ≈ 0,11 jeton par jour
```

Au bout de l’année, tu aurais accumulé environ 40 jetons, qui passent à ton solde quand tu les perçois. Si le nœud restait un mois entier sans signer, ce mois-là ne rapporterait pas : environ 36,7 au lieu de 40.

**Les frais.** Tu envoies des jetons à quelqu’un et, *suppose*, l’opération consomme 0,001 jeton.

```
0,001 jeton × 40 % = 0,0004 sont détruits
0,001 − 0,0004     = 0,0006 vont au validateur qui a proposé le bloc
```

Pour se faire une idée de l’échelle : avec ces frais, les 40 jetons de l’année permettent environ 40 000 opérations. Avec ces chiffres, cela suffit largement pour utiliser le réseau et pour en donner à d’autres.

**La pénalité.** Le nœud où tu as tes 1 000 jetons signe deux versions du même bloc lors de la même tentative, et quelqu’un présente la preuve.

```
1 000 jetons × 10 % = 100 jetons que tu perds
```

Il te reste 900 en stake. Ce que tu avais déjà accumulé de rendement reste à toi.

**Suivant :** [Sécurité pratique](04-seguridad-practica.md)

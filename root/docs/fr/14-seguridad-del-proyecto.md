# Sécurité du projet : comment il a été mis à l’épreuve et comment signaler une faille

**À qui s’adresse cette page :** à qui veut savoir dans quelle mesure on peut se fier au programme, et à qui a trouvé une faille et veut la signaler.

**Ce qu’il vaut mieux avoir lu avant :** [Comment fonctionne le réseau](11-como-funciona.md).

## La méthode : des séries d’attaques indépendantes

Qui écrit un programme teste ce qui lui vient à l’esprit. Un attaquant teste ce qui n’est pas venu à l’esprit de celui qui l’a écrit. C’est pourquoi ses propres tests ne suffisent pas.

La méthode suivie ici consiste à répéter des **séries d’attaques**. À chaque série, un réviseur qui n’a pas écrit le code et ne connaît les corrections précédentes que par les documents reçoit une mission : casser le réseau et le démontrer. Il convient de dire ce qu’est ce réviseur : en pratique, **un agent d’intelligence artificielle nouveau à chaque série**, sans mémoire des précédentes. Ce n’est pas un audit d’une entreprise spécialisée ni d’une personne extérieure.

Chaque série suit les mêmes étapes :

1. Le code est gelé pendant sa durée. Le réviseur travaille en lecture seule, lance ses propres nœuds et attaque.
2. Il remet un rapport : chaque faille trouvée, sa gravité et le script qui la démontre (un petit programme qui reproduit l’attaque pas à pas). Il distingue ce qui est démontré de ce qui est soupçonné, et dit ce qu’il n’est pas parvenu à tester.
3. Chaque faille grave est reproduite avant d’être tenue pour avérée.
4. Elle est corrigée en cherchant la cause de fond, non en masquant le cas particulier. Si la correction de fond est trop grande, on ne la déguise pas : elle est notée comme limite connue.
5. Chaque faille corrigée laisse un test qui reproduit l’attaque, et le script de l’attaquant est exécuté de nouveau contre la correction.
6. On écrit ce qui a failli, pourquoi on a pu en abuser, pourquoi on ne l’a pas vu avant et comment cela peut se répéter. Et l’on lance la série suivante, avec un nouveau réviseur.

Est considéré comme **grave** ce qui permet de créer ou de détruire des jetons, de voler ou de geler les jetons d’autrui, de fausser la comptabilité, de contourner un délai, de falsifier un vote, d’arrêter le réseau ou un nœud à peu de frais, de faire que des nœuds honnêtes calculent des résultats différents, ou de bloquer les opérations des autres.

En plus des séries, le projet dispose d’une batterie de tests automatiques qui comprend un réseau réel de quatre nœuds.

## Combien de séries et ce qu’elles ont trouvé

Au moment où cette page a été écrite (novembre 2026), le dépôt documentait **dix-huit séries**. Ce qui en est sorti :

- **Les premières séries ont trouvé des failles graves, et certaines critiques.** Parmi elles : une façon de créer des jetons à partir de rien ; plusieurs façons d’arrêter le réseau entier sans avoir de stake et presque sans coût ; des cas où deux nœuds honnêtes calculaient des résultats différents ; et une façon d’annuler la pénalité pour double signature.
- **Plusieurs séries ont cassé la correction de la série précédente.** C’est le fait le plus gênant et le plus utile : pendant une longue période, chaque correction qui consistait à relever une limite ou à masquer le champ signalé tombait à la série suivante. Ont tenu les corrections qui ont changé la conception.
- **La série 11 a été la première sans failles graves. La 12, pensée pour le confirmer, ne l’a pas confirmé** : elle a trouvé une porte que personne n’avait regardée (le fichier joint à une opération), avec deux failles critiques.
- **La série 14 a clos la première version** sans failles graves. Elle n’a trouvé aucun moyen pour quelqu’un sans stake de créer ou voler des jetons, d’arrêter le réseau ou d’écrire dans le registre sans payer.
- **Les séries 15 à 18 ont couvert ce qui a été ajouté ensuite** : les clés chiffrées du nœud, les commandes pour l’opérer, l’app du Ledger et la mise à jour automatique. La 15 a trouvé trois problèmes graves (deux dans les outils de la personne qui maintient un nœud et un dans l’installation de l’app du Ledger, qui touchait l’ordinateur de l’utilisateur) et aucun dans ce que signe l’appareil. La 16 a trouvé que la correction de la 15 ouvrait la porte à une double signature, et une autre faille grave dans les outils du nœud. La 17 a trouvé deux autres failles graves dans des corrections récentes : le verrou qui empêche de démarrer deux fois le même nœud avait encore un trou, et le Ledger pouvait signer une proposition en montrant autrement une donnée ayant un effet. Les deux ont été corrigées. Dans la mise à jour automatique, la 17 n’a rien trouvé de grave, bien qu’elle ait travaillé en bonne partie en lisant le code, ce qui n’équivaut pas à le confirmer. La 18, cette fois en exécutant, n’y a rien trouvé de grave non plus.

Les failles se regroupent en sept familles, que le projet utilise désormais comme liste de vérification :

1. Se fier à une donnée que choisit l’adversaire.
2. Imposer quelque chose à un tiers sans son consentement.
3. Utiliser le calcul comme arme : faire que l’opération d’un autre épuise sa limite.
4. Corriger une chose et en ouvrir une autre.
5. Corriger une donnée dérivée au moment de la lire, après avoir changé ce dont elle dépend.
6. Avertir d’un problème au lieu de l’empêcher.
7. Accepter une donnée d’un type différent de celui attendu.

Le détail de chaque série se trouve dans `docs/seguridad-lecciones.md`, la méthode dans `COMO_PROBAR_SEGURIDAD.md` et ce qui reste non résolu dans `PENDIENTES.md`, tous trois dans le dépôt.

## Ce que tout cela ne garantit pas

- **Cela ne démontre pas qu’il ne reste pas de failles.** Dix-huit séries dont presque chacune a trouvé quelque chose disent surtout que la suivante peut en trouver d’autres. Le critère selon lequel la première version a été close n’a pas été « zéro faille », que l’on n’atteint jamais, mais celui-ci : une série où personne sans stake ne parvient à voler, à créer des jetons, à arrêter le réseau ni à écrire sans payer. Depuis, la règle est de faire une série quand changent le noyau, le nœud, l’interpréteur qui exécute les applications ou les règles. Tout ce qui a été ajouté ne l’a pas encore eue.
- **Elles ne disent rien de ce que peut faire qui détient la majorité du stake.** Les séries cherchent ce que peut faire quelqu’un **sans** cette majorité. Ce que peut faire qui la détient (changer les règles) n’est pas une faille : c’est la conception, et c’est expliqué dans [Répartition et gouvernance](12-reparto-y-gobierno.md).
- **Ce n’est pas un audit externe.** Personne d’étranger au projet n’a examiné le code de façon professionnelle.
- **Presque tout a été testé sur une seule machine.** On n’a pas vu comment se comportent des machines de types différents exécutant le même registre.
- **Il n’y a pas d’usage réel.** Un réseau avec peu de personnes n’apprend pas ce qu’apprend un réseau qui en compte beaucoup.
- **Certaines pièces sont moins testées que d’autres.** La mise à jour automatique est la plus délicate ; l’app du Ledger a été testée sur un seul appareil physique ; et la visionneuse qui affiche cette documentation (le convertisseur qui la transforme en page web) ainsi que les derniers changements du site attendent leur série.
- **Il y a des limites connues non résolues**, résumées dans [Comment fonctionne le réseau](11-como-funciona.md).

La conclusion du projet lui-même est celle-ci : logiciel expérimental, raisonnable pour un petit réseau dont les jetons n’ont aujourd’hui pas de valeur monétaire, et non pour de l’argent véritable.

## Comment signaler une faille de sécurité

Si tu trouves quelque chose que tu crois être une faille de sécurité, un signalement est très apprécié.

**Où.**

- Par e-mail, à `imoriol@duck.com`. C’est la voie adaptée pour ce qui est délicat, parce qu’elle est privée.
- Par GitHub, dans le dépôt `https://github.com/oegea/webchain`. Tiens compte du fait que ce que tu y écris est public.

**Il est apprécié que tu ne la publies pas avant de la signaler.** Si la faille permet de nuire (déplacer les fonds d’autrui, arrêter le réseau, exécuter quelque chose sur un nœud), écrire d’abord en privé donne une marge pour la corriger avant que quelqu’un n’en profite. C’est une demande, pas une condition : c’est toi qui décides.

**Que mettre dans le signalement.**

- **Ce que tu as trouvé**, en une ou deux phrases, et quelle partie est touchée (le nœud, les règles, le site, l’app du Ledger, la mise à jour automatique).
- **Ce que cela permet de faire** et qui pourrait le faire : faut-il avoir du stake ? combien cela coûte-t-il ?
- **Comment le reproduire** : les étapes et, si tu l’as, le script ou l’opération exacte.
- **Où tu l’as testé** : sur un réseau à toi sur ta machine, ou sur le réseau en service. Le premier est recommandé : monter un réseau local est l’affaire de deux commandes (elles se trouvent dans [le guide pour les développeurs](20-desarrolladores.md)), et ainsi tu ne touches personne.
- **Avec quelle version** du programme : celle qu’affiche le nœud, ou l’identifiant du changement dans le dépôt.
- **Ce que tu as vu et ce que tu ne fais que soupçonner.** Les deux sont utiles, mais il vaut mieux les distinguer.
- Si tu veux être mentionné lors de la correction, et comment.

N’y mets pas de données personnelles de tiers ni de clés réelles.

Garde à l’esprit que le projet est maintenu par une seule personne : il n’y a ni équipe d’astreinte ni programme de récompenses, et la réponse peut tarder.

Si ce que tu veux signaler n’est pas une faille du programme mais **un contenu** qui ne devrait pas être sur le réseau, le chemin est autre : la demande de retrait, expliquée dans [Pourquoi il existe et ce qu’il défend](10-valores.md).

**Suivant :** [Le jeton et la loi](15-el-token-y-la-ley.md)

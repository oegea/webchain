# Premiers pas

**À qui s’adresse cette page :** à qui veut utiliser le réseau pour la première fois : créer un portefeuille, obtenir des jetons, utiliser une application, envoyer, apporter du stake, percevoir le rendement et voter.

**Ce qu’il vaut mieux avoir lu avant :** [Sécurité pratique](04-seguridad-practica.md). Pour apporter du stake et voter, également [Comment on obtient les jetons](03-como-se-obtienen.md).

Les noms en **gras** sont ceux qui apparaissent sur le site en français au moment où cette page a été écrite. Le site change avec le temps (ses textes sont eux aussi approuvés par vote), de sorte qu’un bouton peut s’appeler autrement quand tu liras ceci ; le parcours est le même.

## Où aller

Le site du réseau se trouve à **{{site:url}}**. Si tu lis ceci à l’intérieur de ce site, tu y es déjà : c’est l’adresse web que tu vois dans la barre du navigateur.

C’est l’adresse web d’un nœud. Il y en a d’autres, et n’importe lequel montre le même site et les mêmes données (sauf ce que chacun a décidé de ne pas montrer sur le sien).

Il n’y a rien à installer. En haut, tu verras le menu **Accueil · Apps · Noms · Registre · Réseau**.

Tu peux regarder sans portefeuille : ouvrir des applications, consulter le **Registre**, voir les validateurs dans **Réseau**. Le portefeuille est nécessaire quand tu veux que quelque chose soit inscrit.

## 1. Créer un portefeuille

1. Dans **Accueil**, appuie sur **Créer mon portefeuille · 1 minute**.
2. **Ta phrase de récupération.** 24 mots apparaissent. Note-les sur papier, dans l’ordre. Coche **Je les ai notés. Je sais qu’aucune personne légitime ne me les demandera jamais.** et appuie sur **C’est noté**.
3. **Vérifions que tu les as.** Le site te demande deux des mots, par leur numéro. Saisis-les et appuie sur **Vérifier**.
4. **Crée ton mot de passe principal.** Saisis-le deux fois (8 caractères au minimum). Sur ce même écran apparaissent trois symboles : c’est ton **sceau**. Retiens-les : ils apparaîtront chaque fois que le site te demandera le mot de passe.
5. **Ton portefeuille est prêt.** Tu vois ton adresse : un texte qui commence par `w`. Appuie sur **Commencer**.

Si tu as déjà un portefeuille de ce réseau, à la première étape appuie sur **J’en ai déjà un** et choisis comment l’apporter : **Mes 24 mots de récupération**, **Une clé privée**, **Un fichier de sauvegarde (.json)** ou **Un Ledger (Nano S Plus)**.

## 2. Obtenir tes premiers jetons

Un portefeuille qui vient d’être créé est vide. Le jeton n’est pas vendu : il est donné gratuitement. Il y a deux façons d’obtenir les premiers.

**Les demander au réseau.** C’est gratuit et sans conditions : cela ne coûte pas de frais, il n’y a rien à remplir et rien n’est attendu en échange.

1. Dans **Accueil**, cherche l’encadré **Demander des tokens**. Il indique combien le réseau remet et à quel rythme (en ce moment, {{tokens:handoutAmount}} toutes les {{param:handoutHours}} heures, au plus, pour l’ensemble des portefeuilles). Si tu viens de créer ton premier portefeuille, le site te le propose sur place, à l’écran **Ton portefeuille est prêt**.
2. Appuie sur **Demander des tokens**. La demande est signée par ton portefeuille.
3. En quelques secondes, tu verras l’avis de ce que tu as reçu, le solde dans **Ton portefeuille** et le mouvement dans **Ton activité**.

Le réseau fait une remise par intervalle pour tous les portefeuilles, et c’est la première demande arrivée qui l’obtient. Si le bouton est désactivé, l’encadré dit pourquoi : la remise de cet intervalle a déjà été faite (et à partir de quand on pourra redemander), ou le fonds de remises n’a pas assez de jetons. Si la quantité que remet le réseau est 0, l’encadré n’apparaît pas : le site te dit **Ton portefeuille est vide.** et te propose **Voir mon adresse**. Son fonctionnement est décrit dans [Le jeton](02-el-token.md).

**Que quelqu’un qui en a déjà te les envoie.**

1. Dans **Accueil**, dans l’encadré **Ton portefeuille**, appuie sur **Recevoir**.
2. Copie l’adresse qui apparaît. Elle est publique : elle ne donne accès à rien.
3. Donne-la à la personne qui va t’envoyer des jetons. Quand ils arriveront, tu verras le solde dans **Ton portefeuille** et le mouvement dans **Ton activité**.

À noter :

- **Qui t’envoie des jetons sait que cette adresse est la tienne**, et tout ce que fait cette adresse est public. Si cela t’importe, reçois avec un portefeuille et utilises-en ensuite un autre.
- **Sans jetons**, tu peux faire tout ce qui n’en nécessite pas : ouvrir des applications et consulter le **Registre** et le **Réseau**.

**Si l’on t’envoie des jetons avec une restriction**, ils n’arrivent pas sur ton solde : ils apparaissent dans **Cessions en attente**, avec la condition, le délai et les boutons **Accepter** et **Refuser**. Lis la condition et le délai avant d’accepter. Pour accepter, il te faut un peu de solde libre, car c’est une opération et elle paie des frais.

## 3. Utiliser une application

1. Va dans **Apps** et ouvres-en une. Tu peux aussi saisir son nom dans la recherche d’**Accueil**. Lire ne nécessite ni portefeuille ni jetons.
2. Quand tu fais quelque chose que l’application doit conserver (laisser un message, répondre à un sondage), une fenêtre s’ouvre. Cette fenêtre appartient au réseau, pas à l’application, et porte ton **sceau**. Elle te montre à quelle application va l’opération, ce que tu vas signer, avec quelles données et combien cela consomme. S’il y a un paiement, il apparaît en évidence.
3. Choisis le portefeuille, saisis ton mot de passe et appuie sur **Signer** (ou **Payer et signer**). Si tu ne veux pas, **Ne pas signer**.
4. En quelques secondes, c’est inscrit et l’application l’affiche.

Ce que tu écris dans une application est public. Et n’écris jamais ton mot de passe ni tes 24 mots dans une application : le seul écran qui les demande est celui du réseau, celui qui porte ton sceau.

## 4. Envoyer des jetons

1. Dans **Ton portefeuille**, appuie sur **Envoyer**.
2. Dans **Destinataire**, colle l’adresse de destination (elle commence par `w` et compte 65 caractères).
3. Dans **Montant**, saisis combien. Les décimales s’écrivent avec un point ou une virgule (1.5 ou 1,5). Ne mets pas de séparateur de milliers : « 1.000 » comme « 1,000 » se lisent 1. (Cette documentation écrit « 1 000 jetons » avec une espace comme séparateur de milliers, selon l’usage français ; dans le champ, écris 1000.)
4. Appuie sur **Vérifier**. Le site te montre un résumé sous le titre **Tout est correct ?**
5. Vérifie l’adresse et le montant, et appuie sur **Envoyer maintenant**.

Les envois sont définitifs.

Pour envoyer avec une restriction, coche **Appliquer des restrictions** dans ce même formulaire et choisis la condition (**Non transférable** ou **Stake obligatoire**) et les jours.

### Combien de solde libre il faut

Chaque opération consomme des frais, fixés par les réglages et composés de trois parties : une base fixe, le calcul qu’elle dépense et la place qu’elle occupe dans le registre. C’est pourquoi une grande opération coûte plus qu’une petite ; celles de ce tableau sont petites. Mais pour pouvoir la signer, tu dois avoir de libre le maximum que cette opération pourrait consommer, même si elle consomme ensuite beaucoup moins et que la différence t’est rendue. Avec les réglages d’aujourd’hui :

| Pour | Tu dois avoir de libre | Ce que cela consomme d’ordinaire |
| --- | --- | --- |
| Envoyer des jetons | {{maxfee:transfer}} | de l’ordre de {{fee:1000}} |
| Apporter ou récupérer du stake, percevoir le rendement, accepter une cession | {{maxfee:stake}} | de l’ordre de {{fee:1000}} |
| Demander des jetons | rien | rien : cela ne paie pas de frais |
| Proposer ou voter | {{maxfee:vote}} | un peu plus |
| Signer une opération d’une application | {{maxfee:app}} | de l’ordre de {{fee:300}} |

Sans cette marge, l’opération n’entre pas. C’est pourquoi il vaut mieux ne jamais laisser le portefeuille à zéro ni tout apporter en stake. Quand tu envoies ou que tu apportes du stake, le site tient déjà compte de cette marge : il ne te laisse pas dépasser ton solde moins ce qu’il faut avoir de libre pour cette opération, et ce qui n’est pas consommé reste dans ton portefeuille. La fenêtre de signature d’une application te montre ce maximum (« jamais plus de… ») ; dans les opérations du site lui-même, tu ne verras que les frais approximatifs. Le calcul est expliqué dans [Comment fonctionne le réseau](11-como-funciona.md).

## 5. Apporter du stake

Ce n’est pas nécessaire pour utiliser le réseau. Cela sert à soutenir un nœud et à voter ; tant que le nœud valide, cela rapporte en plus.

1. Va dans **Réseau**. Dans l’onglet **Validateurs**, il y a une carte par nœud.
2. Choisis un nœud. Lui apporter du stake, c’est faire confiance à qui le maintient : si ce nœud triche, tu en perds une partie (en ce moment, {{param:slashPct}} %). Ce qu’il faut regarder sur la carte : s’il **valide** (ou **manque de stake**), s’il apparaît comme **ne signe pas**, et **qui le soutient**. La page **Mentions légales** montre, si elle a été publiée, la déclaration de la personne qui maintient le nœud par lequel tu entres.
3. Appuie sur **Mettre en stake**, saisis la quantité (selon les règles actuelles, 1 jeton au minimum) et confirme.

À partir de ce moment, ces jetons votent, et ils rapportent tant que le nœud valide et signe. Dans **Accueil**, l’encadré **Ton portefeuille** les résume en une ligne ; le détail, nœud par nœud, se trouve sur la page des portefeuilles (bouton **Voir tous mes portefeuilles**), dans la section **Détail** du portefeuille utilisé.

**Pour récupérer ton stake**, sur le nœud appuie sur **Retirer** (c’est le nom du bouton). La quantité cesse de compter sur-le-champ. Il y a un délai d’attente, qui est aujourd’hui de {{param:unstakeDays}} jours. Si ce délai est supérieur à zéro, une fois écoulé il apparaît comme **déjà disponible** dans **Ton stake en attente de retrait** et tu le recueilles avec **Récupérer ce qui est disponible** ; s’il est nul, il revient sur ton solde sur-le-champ.

**Pour changer de nœud sans sortir le stake**, utilise **Déplacer mon stake vers un autre nœud**.

## 6. Percevoir le rendement

Le rendement s’accumule à ton nom, mais il ne passe pas tout seul à ton solde.

1. Dans **Accueil**, dans l’encadré **Ton portefeuille**, appuie sur **Voir tous mes portefeuilles** et cherche **Rendement à percevoir**.
2. Appuie sur **Percevoir**. La signature se fait en appuyant, sans étape intermédiaire : une opération, avec ses frais, pour chaque nœud où tu as du rendement en attente.

Il est aussi perçu tout seul chaque fois que tu apportes davantage, que tu récupères ou que tu déplaces ce stake. Percevoir le rendement est une opération et consomme ses frais, cela ne vaut donc pas la peine pour des quantités minuscules.

## 7. Voter

Seul vote qui a du stake.

1. Va dans **Réseau → Gouvernance**. S’il y a des propositions qui attendent ton vote, **Accueil** t’en avertit avec le bouton **Examiner et voter**.
2. Chaque proposition dit ce qu’elle change, qui l’a présentée, combien de stake il y a pour et contre, et jusqu’à quand on peut voter.
3. Appuie sur **Voter pour** ou **Voter contre**.
4. Pour les propositions de plus grande portée, ou si ton vote est celui qui décide, le site te montre d’abord quel pourcentage serait favorable et t’avertit que le changement s’appliquerait à ce moment même ; tu confirmes avec **Signer mon vote**. Pour les autres, le vote est signé en appuyant.

Ton vote est public et reste dans le registre. Tu peux le changer tant que la proposition reste ouverte. Voter ne crée pas de jetons.

Les demandes de retrait d’un contenu du réseau se votent de la même façon, dans **Réseau → Retraits**. (Dans celles-ci, le dépôt de celui qui a fait la demande est réparti entre les vingt premiers qui votent, quel que soit leur vote, y compris celui qui l’a faite s’il a du stake.)

## Si tu veux aller un pas plus loin

- **Voir tes portefeuilles, garder une sauvegarde ou utiliser un Ledger :** appuie sur ton portefeuille, en haut, pour ouvrir la page **Tes portefeuilles**. Tu y trouveras **Sauvegarde → Exporter une sauvegarde chiffrée** et **Utiliser un Ledger**.
- **Publier une application :** [Guide pour les développeurs](20-desarrolladores.md).
- **Comprendre ce qu’il y a derrière :** [Pourquoi il existe et ce qu’il défend](10-valores.md) et [Comment fonctionne le réseau](11-como-funciona.md).

## Contact

L’auteur est Oriol Egea. E-mail : `imoriol@duck.com`. Dépôt : `https://github.com/oegea/webchain`.

**Suivant :** [Pourquoi il existe et ce qu’il défend](10-valores.md)

# Données à caractère personnel : ce qui est public, ce qu’il ne faut pas écrire et comment demander qu’un contenu soit retiré

**À qui s’adresse cette page :** à toute personne qui utilise le réseau ou y publie une application, et à qui a trouvé sur le réseau une donnée la concernant qui ne devrait pas y être.

**Ce qu’il vaut mieux avoir lu avant :** [Qu’est-ce que webchain](01-que-es.md) et [Sécurité pratique](04-seguridad-practica.md). La page **Mentions légales** du site (au pied de toutes les pages) explique, citations à l’appui, comment l’auteur comprend la place du réseau au regard du règlement général sur la protection des données (RGPD).

## D’abord : ce que tu écris sur le réseau est public

Tout ce qui est conservé sur le réseau, n’importe qui peut le lire, et c’est copié sur les nœuds de personnes différentes. Il n’y a ni messages privés ni données « réservées à mes contacts ».

D’où la demande la plus importante de cette page :

- **N’écris pas de données à caractère personnel sur le réseau** : ni les tiennes, si tu ne veux pas les voir publiques, ni celles d’autres personnes. Un nom et un prénom, un numéro de téléphone, une adresse, une pièce d’identité, la photo de quelqu’un, des données de santé : rien de tout cela ne devrait y entrer.
- **Si tu publies une application, ne la conçois pas pour que les gens y écrivent des données à caractère personnel.** L’auteur estime que celui qui décide qu’une donnée à caractère personnel soit écrite sur le réseau est celui qui répond de l’avoir publiée.

Publier les données d’une autre personne sans sa permission n’est pas une affaire privée qui ne regarderait que toi : la loi, en règle générale, y voit un traitement de données dont tu réponds.

Cette demande est la mesure qui protège. Comme on le voit plus bas, ce que l’on peut faire ensuite d’une donnée déjà écrite est limité.

## Ce que le réseau conserve et ce qu’il ne conserve pas

| | Est-ce conservé ? | Qui le voit ? |
| --- | --- | --- |
| Tes clés et tes 24 mots | Le réseau ne les reçoit pas et ne les conserve pas : elles sont dans ton navigateur, chiffrées avec ton mot de passe tant que le portefeuille est verrouillé | Personne d’autre, si le nœud par lequel tu entres est honnête ([Sécurité pratique](04-seguridad-practica.md)) |
| Ton nom, ton e-mail ou ton téléphone | Le réseau ne les demande pas et ne les conserve pas | — |
| Cookies de suivi ou d’analyse | Il n’y en a pas | — |
| L’adresse réseau (IP) depuis laquelle tu te connectes | Le programme du nœud ne l’enregistre pas sur disque et ne tient pas de journal des visites ; il l’a en mémoire pendant la durée de ta connexion et, pour limiter les abus, quelques secondes et sous forme transformée. Ce que fait la machine ou le fournisseur de la personne qui maintient le nœud ne dépend pas du programme | Le nœud par lequel tu entres la connaît pendant qu’il te sert, comme n’importe quel site web |
| Les adresses de portefeuille et les mouvements de jetons | Oui, toujours | N’importe qui |
| Noms, domaines et textes des opérations du réseau lui-même (le motif d’une demande, une proposition, la déclaration de la personne qui maintient un nœud) | Oui. Ils peuvent être retirés, mais pas effacés | N’importe qui, tant qu’ils ne sont pas retirés |
| Les applications et ce qui y est écrit | Oui, tant que le réseau ne l’efface pas | N’importe qui, tant que ce n’est pas retiré |

Une adresse de portefeuille ne dit pas qui tu es. Mais tout ce que tu fais avec elle lui reste attaché et visible : qui parviendrait à la relier à toi pourra voir toute son activité. Si tu demandes des jetons par un canal où l’on te connaît, c’est toi qui fais ce lien auprès de celui qui te les envoie.

Les applications hébergées fonctionnent isolées de ton portefeuille, mais cet isolement n’empêche pas une application de t’emmener vers un autre site ou de t’ouvrir un formulaire externe : [Sécurité pratique](04-seguridad-practica.md) l’explique.

## S’il y a sur le réseau une donnée te concernant qui ne devrait pas y être

Tu peux demander qu’elle cesse d’être montrée. Il y a trois chemins. Aucun ne dépend d’une entreprise. **Au début, les trois dépendent en pratique d’une personne, l’auteur**, qui maintient le premier nœud et détient presque tout le stake ([Pourquoi il existe et ce qu’il défend](10-valores.md)).

**1. Écrire à la personne qui maintient le nœud par lequel tu l’as vue.** Elle peut faire que son nœud cesse de montrer un contenu, sans attendre personne (elle doit l’ajouter à une liste et redémarrer le nœud). Si elle a publié sa déclaration, celle-ci se trouve au début de la page **Mentions légales** de ce nœud et dit comment la contacter. Sinon, écris à l’auteur. **C’est le chemin à suivre si tu n’as ni portefeuille ni jetons.**

**2. Demander le retrait à tout le réseau.** Cela se fait depuis la fiche du contenu : cherche-le (dans **Réseau → Retraits**, le bouton **Demander un retrait** mène à la recherche), ouvre sa fiche et appuie sur **Demander le retrait de cette app** (ou **de cette donnée**, ou **du contenu de cette opération**, ou **de ce domaine**). Il faut :

- un portefeuille ;
- des jetons pour le dépôt (en ce moment, {{tokens:reportDeposit}}) et pour les frais de l’opération ;
- choisir un motif (« Données personnelles » en est un) et l’expliquer par écrit. **Cette explication reste à la vue de tous pour toujours : n’y répète pas la donnée que tu veux faire retirer.**

Les demandes se voient et se votent dans **Réseau → Retraits**. Si ceux qui ont du stake l’approuvent, à plus des deux tiers, tous les nœuds cessent de montrer ce contenu.

**3. L’effacement.** Pour les cas graves, les règles permettent d’éliminer du disque de tous les nœuds ce que conserve une application, avec 80 % du stake. Seul peut le proposer qui a assez de stake pour proposer.

Comment fonctionne chacun, ses majorités et ses délais, c’est dans [Pourquoi il existe et ce qu’il défend](10-valores.md) et dans [Comment fonctionne le réseau](11-como-funciona.md).

## Ce que chaque mesure permet réellement

Mieux vaut le savoir avant d’utiliser le réseau qu’après.

**Retirer (sur un nœud ou sur tout le réseau) ôte le contenu du site et des consultations normales. Cela ne l’ôte pas du registre.** Chaque nœud remet le registre entier à quiconque le lui demande, car c’est ainsi que les nœuds se mettent à jour les uns avec les autres. Qui télécharge le registre voit toujours ce qui a été retiré.

**Effacer élimine ce que conservent les applications** (leur code, une donnée, toutes leurs données) du disque des nœuds. Cela a trois limites :

- **Cela ne porte ni sur les noms, ni sur les domaines, ni sur les textes des opérations du réseau lui-même.** Ceux-là ne peuvent qu’être retirés.
- **Ce qui est effacé laisse une trace :** quelle adresse l’a écrit, dans quelle application, par quelle opération et quand, et une empreinte du contenu. Une empreinte est un nombre calculé à partir du contenu et qui ne permet pas de le reconstituer ; mais pour une donnée courte et devinable, comme un numéro de téléphone ou de pièce d’identité, qui soupçonne ce qu’elle était peut l’essayer contre l’empreinte et le confirmer.
- **Cela ne porte pas sur les copies que quelqu’un aurait faites avant**, ni sur ce que fait un nœud avec un programme modifié.

**Les adresses de portefeuille et les mouvements de jetons ne peuvent pas être effacés.** Ils sont la comptabilité du réseau.

**Rien de tout cela n’est immédiat.** La personne qui maintient un nœud doit le redémarrer, et le vote du réseau a son délai (sauf si celui qui décide détient la majorité à lui seul).

C’est une limite de cette technologie. C’est pourquoi ce qui protège, c’est de ne pas écrire la donnée.

## Comment cela s’articule avec le RGPD

Ce qui suit est la position de l’auteur, argumentée dans la page Mentions légales avec les arrêts et les lignes directrices sur lesquels elle s’appuie. Ce n’est pas une décision : aucun tribunal ni aucune autorité ne s’est prononcé sur ce réseau.

- **Minimisation et protection dès la conception.** Le réseau est fait pour ne pas avoir besoin de données à caractère personnel, et le programme du nœud ne conserve pas d’adresses IP sur disque.
- **Qui répond de quoi.** L’auteur estime que celui qui écrit une donnée à caractère personnel sur le réseau décide de ce traitement et en répond. Qui maintient un nœud conserve et remet une copie de ce qui est publié sans l’avoir choisi ni le connaître, et répond de ce qu’il décide : c’est pourquoi il peut cesser de montrer un contenu sur son nœud et peut publier la façon de le lui signaler.
- **Droit à l’effacement.** C’est le point sur lequel ces réseaux cadrent le moins bien avec le règlement, et l’impossibilité technique ne sert pas d’excuse. Ici, il y est répondu de trois manières : en ne demandant pas de données, en cessant de montrer (sur un nœud ou sur tout le réseau) et en effaçant, dans les limites dites plus haut.

Ce que cette page **n’affirme pas** : qu’il existe une décision déclarant ce réseau conforme au RGPD. Les autorités européennes déconseillent de conserver des données à caractère personnel sur des réseaux de ce type ; c’est la raison de la demande par laquelle commence cette page.

## À qui t’adresser

- **Pour exercer un droit sur tes données, ou signaler un contenu sans avoir de portefeuille :** à la personne qui maintient le nœud par lequel tu accèdes, si elle a publié sa déclaration dans la page **Mentions légales** ; sinon, à l’auteur.
- **Pour demander le retrait sur tout le réseau :** depuis la fiche du contenu, comme expliqué plus haut.
- **Pour écrire à l’auteur :** par [le dépôt du projet sur GitHub](https://github.com/oegea/webchain) (il est public : n’y mets pas la donnée) ou par e-mail à [imoriol@duck.com](mailto:imoriol@duck.com).

**Suivant :** [Guide pour les développeurs](20-desarrolladores.md)

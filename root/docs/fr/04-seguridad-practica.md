# Sécurité pratique : comment prendre soin de ton portefeuille

**À qui s’adresse cette page :** à toute personne qui va créer un portefeuille, ne serait-ce que pour essayer.

**Ce qu’il vaut mieux avoir lu avant :** [Qu’est-ce que webchain](01-que-es.md). Il est utile d’avoir lu [Le jeton](02-el-token.md).

Tout ce qui suit, ce sont des conseils. Personne ne t’oblige à les suivre et le réseau ne vérifie pas si tu le fais : c’est toi qui décides du soin que mérite ce que tu as.

## Ce qu’est un portefeuille

Un portefeuille n’est pas un identifiant avec mot de passe conservé sur l’ordinateur d’une entreprise (même si le site l’appelle parfois « compte »). C’est **une clé secrète** : un très long nombre que tu es seul à détenir. Tes jetons ne sont pas « dans » le portefeuille ; ils sont inscrits dans le registre du réseau à côté de ton adresse, et la clé est la seule chose qui permet de les déplacer.

Il en découle trois conséquences qu’il vaut mieux accepter dès le début :

- **Qui a la clé commande.** Il n’y a pas d’autre vérification. Si quelqu’un obtient ta clé, il peut faire avec ton portefeuille tout ce que tu peux faire toi-même.
- **Il n’existe pas de « j’ai oublié mon mot de passe ».** Aucun service n’en garde une copie, et aucune personne ne peut le rétablir. Ni l’auteur ni ceux qui maintiennent les nœuds n’ont accès à ta clé.
- **Ce qui est fait, tu ne le défais pas, et personne ne le défait pour toi.** Un envoi confirmé reste inscrit. (La seule chose qui pourrait changer un solde après coup, ce sont de nouvelles règles approuvées par plus des deux tiers du stake, comme l’explique [Qu’est-ce que webchain](01-que-es.md).)

Il y a trois secrets, et ce n’est pas la même chose. Dans une banque, « code » et « mot de passe » sont synonymes ; ici, « clé » et « mot de passe » ne le sont pas :

| Quoi | À quoi ça sert | Si tu le perds |
| --- | --- | --- |
| **Les 24 mots** | C’est d’eux que sortent les clés de tes portefeuilles. Ils récupèrent tout, dans n’importe quel navigateur. Ils vont sur papier. | Si tu perds aussi le navigateur, il n’y a pas de remède. |
| **Le mot de passe principal** | C’est toi qui le choisis. Il ouvre tes portefeuilles dans ce navigateur. | On en choisit un autre en récupérant avec les 24 mots. |
| **La clé privée** | Le secret d’un seul portefeuille. Tu n’as à la conserver à part que si tu as ajouté un portefeuille « avec une clé privée ». | Ce portefeuille est perdu. |

## Les 24 mots

Quand tu crées ton portefeuille sur le site, la première chose que tu vois, ce sont 24 mots courants dans un ordre précis. C’est ta **phrase de récupération**.

**Ce qu’ils sont.** Une façon d’écrire un très grand nombre secret de manière qu’une personne puisse le copier sans se tromper. C’est un système standard qu’utilisent aussi d’autres portefeuilles et certains appareils servant à conserver des clés (il est question de l’un d’eux plus bas).

**Pourquoi tous tes portefeuilles en sortent.** À partir de ce nombre, on calcule, toujours de la même façon, autant de clés que tu veux, chacune avec son adresse : autrement dit, autant de portefeuilles que tu veux. Le site les appelle aussi « comptes » (le compte 1, le compte 2…) : un compte est un portefeuille. C’est pourquoi, en créant un **Nouveau compte**, tu n’as rien de nouveau à noter. Et c’est pourquoi, avec les 24 mots, tu récupères tes portefeuilles dans n’importe quel navigateur : le premier toujours, et les suivants, dans l’ordre, tant qu’ils ont du solde, du stake ou des opérations (la recherche s’arrête au premier qui n’a rien). Si l’un d’eux n’apparaît pas, crée-le de nouveau avec **Nouveau compte** : c’est le même qui sort.

**Comment les conserver.**

- Sur **papier**, à la main, dans l’ordre exact.
- À **deux endroits** différents, au cas où l’un serait perdu, brûlé ou mouillé.
- **Jamais dans une photo, dans le cloud, dans un e-mail, dans une messagerie ni dans un fichier non chiffré de l’ordinateur.** Tout cela se copie et voyage sans que tu le voies.

**Que se passe-t-il si tu les perds.** Tant que ton navigateur conserve le portefeuille et que tu te souviens du mot de passe, tu peux continuer à l’utiliser, et le site te les montre de nouveau (**Voir ma phrase de récupération**) : note-les encore une fois. Mais si tu perds aussi le navigateur (tu changes d’ordinateur, ses données sont effacées, le disque casse), il n’y a aucun moyen de récupérer quoi que ce soit. Personne ne peut t’aider.

**Que se passe-t-il si quelqu’un les voit.** Il a tes portefeuilles, tous, exactement comme toi. Il n’y a pas moyen de « changer la serrure » d’un portefeuille : la seule chose que tu puisses faire est de créer un nouveau portefeuille avec d’autres mots et d’y envoyer ce que tu as, avant que l’autre personne ne le fasse. Ce qui est en stake peut mettre du temps avant de pouvoir être récupéré, il vaut donc mieux ne pas en arriver là.

**Aucune personne légitime ne te les demandera jamais.** Ni l’auteur, ni un validateur, ni le « support », ni une application. Qui te demande les mots veut tes portefeuilles.

## Le mot de passe du site

En plus des mots, le site te demande un **mot de passe principal**. Il fait un travail différent et plus modeste.

**Ce qu’il protège.** Les clés de tes portefeuilles sont conservées dans ton navigateur sous forme chiffrée (illisibles sans le mot de passe). Si quelqu’un copie les données de ton navigateur, sans le mot de passe il ne peut pas lire tes clés ; il voit en revanche quelles adresses tu as, et ton sceau. Le site le demande pour ouvrir un portefeuille. Une fois dedans, les opérations que tu fais sur le site du réseau sont signées **sans le redemander** jusqu’à ce que tu le verrouilles, que tu fermes l’onglet ou que 15 minutes s’écoulent sans rien signer : il se verrouille alors tout seul (cela peut prendre quelques secondes de plus) et l’opération suivante redemande le mot de passe. Chaque opération confirmée, et chaque rechargement de la page, relancent ce délai ; te déplacer sur le site sans signer, non. Tant qu’il est déverrouillé, il n’y a pas de protection : la clé en cours d’utilisation est ouverte dans cet onglet. Si tu t’éloignes de l’ordinateur, n’attends pas le délai : verrouille-le. (La fenêtre qu’ouvrent les applications pour te demander une signature, elle, demande le mot de passe à chaque fois. Les portefeuilles d’un Ledger n’utilisent pas de mot de passe : ils se confirment sur l’appareil.)

**Ce qu’il ne protège pas.**

- **Il ne sert à rien récupérer.** Si tu l’oublies, ce qui te sauve, ce sont les 24 mots.
- **Il ne protège pas d’un ordinateur compromis.** Un programme malveillant qui enregistre ce que tu tapes voit le mot de passe.
- **Il est aussi fort qu’il est long.** Un fichier chiffré avec un mot de passe court peut être attaqué à force d’essais. Le site exige 8 caractères au minimum ; une longue phrase vaut mieux.

**Le sceau.** Chaque fois que le site te demande le mot de passe, il affiche trois symboles : ton **sceau**. Ils sont choisis au hasard la première fois et conservés dans ton navigateur, où les applications hébergées ne peuvent pas les lire. Si un jour on te demande le mot de passe et que les symboles n’y sont pas, ou sont différents, ne le saisis pas. Le sceau te protège d’une application ou d’un autre site web qui imiterait l’écran du mot de passe. Il ne te protège pas du nœud même par lequel tu entres : la section sur la confiance dans le nœud, plus bas, l’explique.

**Tes portefeuilles sont conservés dans un navigateur précis et pour une adresse web précise.** Si tu entres par un autre nœud (qui a une autre adresse web) ou depuis un autre navigateur, tu verras le même réseau et les mêmes soldes, mais tes portefeuilles n’y seront pas : il faudra les y apporter avec tes 24 mots ou avec une sauvegarde.

## Sauvegardes

Tu as trois façons de ne pas dépendre d’un seul navigateur :

- **Les 24 mots**, sur papier. Ils récupèrent les portefeuilles issus de ta phrase.
- **Une sauvegarde chiffrée** : appuie sur ton portefeuille, en haut, pour ouvrir la page **Tes portefeuilles** ; à la fin, dans **Sauvegarde → Exporter une sauvegarde chiffrée**, un fichier `.json` est téléchargé avec tes portefeuilles (et ta phrase), chiffré avec le mot de passe que tu choisis à ce moment-là. Il est aussi sûr que ce mot de passe, et sans lui il ne sert à rien.
- **La clé privée** d’un portefeuille isolé, pour ceux que tu as ajoutés « avec une clé privée » et qui ne sont pas issus de ta phrase. Ceux-là **ne se récupèrent pas** avec les 24 mots : conserve leur clé ou une sauvegarde chiffrée.

Les portefeuilles d’un Ledger ne se récupèrent pas depuis la sauvegarde : on les ajoute de nouveau avec l’assistant.

## Utiliser un Ledger

Si tu n’as pas de Ledger, tu peux sauter cette section.

Un Ledger est un petit appareil qui conserve les clés hors de l’ordinateur. Avec lui, chaque opération se confirme en appuyant sur ses boutons.

**Ce qu’il apporte.** La clé n’est pas dans le navigateur et ne sort pas de l’appareil. Même si ton ordinateur est compromis, ou si le nœud par lequel tu entres te sert un site manipulé, rien n’est signé sans que tu le confirmes sur l’appareil, et l’appareil montre sur son propre écran ce qu’il va signer. Il y a une exception : une opération d’une application (et non du réseau lui-même) qui contient des accents ou d’autres symboles est signée à l’aveugle ; l’appareil le signale et ne montre qu’une empreinte.

**Ce que tu vois sur l’appareil.** Avant de signer, le site te dit ce qui doit apparaître sur l’écran du Ledger : le réseau, l’opération, la destination, le montant. Compare. Si cela correspond, tu confirmes sur « Sign operation » ; sinon, tu continues jusqu’à « Reject operation ». Les textes de l’appareil sont en anglais, et son écran ne dessine pas les accents : le texte libre sans effet (le motif d’une proposition, par exemple) est montré simplifié après un écran qui le signale. Dans les opérations du réseau lui-même, ce qui a un effet (adresses, montants, noms, domaines) est montré tel quel. L’appareil ne compare rien à ta place : celui qui compare et refuse, c’est toi.

**Ce que tu dois savoir avant de l’utiliser.**

- **L’app n’est pas officielle.** Elle ne figure pas au catalogue de Ledger et Ledger ne l’a pas examinée. Elle s’installe depuis le site même, par USB, et l’appareil en avertit. Rien ne s’installe sans que tu l’acceptes sur l’appareil.
- **Compare l’identifiant.** Avant l’installation, l’appareil affiche l’identifiant de l’app. L’assistant montre celui qu’il attend, et il est aussi publié dans le dépôt du projet (`ledger/README.md`) : regarde-le là si tu ne veux pas dépendre du nœud par lequel tu entres.
- **Il ne fonctionne qu’avec le Ledger Nano S Plus**, sur un ordinateur avec Chrome, Edge, Brave ou Opera, et avec le site servi en HTTPS.
- **Elle est peu testée sur des appareils réels.** Elle a été testée dans l’émulateur de Ledger, avec un appareil simulé et sur un seul appareil physique : le Nano S Plus de l’auteur, le 27 novembre 2026 (installation depuis le site avec le bouton, ajout d’un portefeuille et un envoi signé). Les autres cas et d’autres versions de l’appareil n’ont pas été testés sur un appareil physique.
- **Nous ne la recommandons pas à qui ne veut pas installer sur son appareil quelque chose que Ledger n’a pas examiné.** C’est ta décision.

Par conception, si ton Ledger utilise les mêmes 24 mots qu’un portefeuille du site, les adresses devraient être les mêmes ; cela n’a pas été vérifié sur un appareil réel.

## En utilisant le site

**Vérifie l’adresse de destination avant d’envoyer.** Un envoi à une mauvaise adresse ne se récupère pas. Compare le début et la fin, pas seulement le début.

**Lis ce que tu signes, et regarde sur quel bouton tu appuies.** Les envois, les cessions, apporter ou récupérer du stake et publier montrent un résumé avant de signer : c’est le moment de s’arrêter si quelque chose ne concorde pas. D’autres actions (percevoir, recueillir, louer un nom, un vote ordinaire) se signent en appuyant sur le bouton, sans étape intermédiaire.

**Méfie-toi de qui demande les mots ou la clé.** Toujours.

**Ce que peut et ne peut pas faire une application hébergée.** Les applications que les gens publient sur le réseau s’ouvrent dans ton navigateur isolées de tout le reste :

Ce qu’elles ne peuvent pas :

- **Elles ne peuvent pas** lire tes portefeuilles, ton mot de passe ni ton sceau.
- **Elles ne peuvent pas** faire de requêtes vers d’autres serveurs ni charger quoi que ce soit d’extérieur au réseau.
- **Elles ne peuvent pas** te demander de signer des opérations du réseau lui-même (envoyer des jetons, stake, votes, noms). Si elles essaient, la fenêtre du portefeuille le refuse.

Ce qu’elles peuvent :

- **Elles peuvent** te demander de signer une opération de l’application elle-même, avec ou sans paiement joint. S’ouvre alors la fenêtre du portefeuille, qui appartient au réseau et non à l’application, et qui te montre **à quelle application va** l’opération (pas laquelle l’a demandée : cela, elle ne peut pas le savoir), de quelle opération il s’agit, avec quelles données et combien tu paies. S’il y a un paiement, le montant apparaît en évidence.
- **Elles peuvent** te demander de dire quel portefeuille tu utilises. Elles ne reçoivent que ton adresse, qui est publique.
- **Elles peuvent** ouvrir un lien ou une fenêtre vers un autre site, ou envoyer un formulaire, et par là faire sortir ce que tu y écris. C’est pourquoi : **n’écris jamais ton mot de passe ni tes 24 mots dans une application**, quoi qu’elle demande et à quoi qu’elle ressemble.

Le nom qu’affiche une application est choisi par celui qui l’a publiée et peut dire n’importe quoi. Ce qui l’identifie sans tromperie, c’est l’identifiant qui apparaît à côté de lui dans la fenêtre de signature (un texte qui commence par `s`). C’est le même que montre la fiche de cette application dans **Apps** : si tu vas payer, compare-les.

**Ce que tu conserves dans une application est public.** N’écris rien que tu ne publierais pas, et encore moins des données personnelles : ce que l’on peut faire ensuite à leur sujet est limité ([Données à caractère personnel](16-datos-personales.md)).

## Ce que signifie faire confiance au nœud par lequel tu entres

Le site que tu vois t’est envoyé par le nœud par lequel tu entres. Un nœud honnête t’envoie le site que le réseau a approuvé. Un nœud malhonnête pourrait t’en envoyer un autre : un site d’apparence identique qui, quand tu saisis ton mot de passe, s’empare de tes clés. Ton navigateur n’a aucun moyen de vérifier par lui-même que le site reçu est celui qui a été approuvé. Le sceau ne t’avertirait pas non plus : ce faux site arrive depuis la même adresse web et peut le lire.

Ce que tu peux faire :

- **Entrer par le nœud de quelqu’un en qui tu as confiance**, ou par le tien. Si tu ne connais personne qui en maintienne un, utilise peu de solde.
- **Regarder l’adresse web** dans la barre du navigateur : qu’elle soit celle d’un nœud que tu connais (cette documentation est lue depuis {{site:url}}) et qu’elle commence par `https`, la connexion protégée.
- **Utiliser un Ledger** pour ce qui t’importe : la clé ne passe pas par le site.
- **Séparer les portefeuilles** : un pour le quotidien avec peu de solde, et un autre pour ce que tu veux garder.

## Que faire si quelque chose tourne mal

- **Tu crois que quelqu’un a vu tes mots ou ta clé.** Crée un nouveau portefeuille (avec de nouveaux mots) et envoies-y au plus vite ce que tu as de libre. Ce que tu as en stake, récupère-le et recueille-le quand le délai sera passé.
- **Tu as oublié le mot de passe.** Il ne peut pas être récupéré. Ce qu’il te reste, ce sont tes 24 mots : avec eux, tu récupères tes portefeuilles dans un navigateur (ou un profil de navigateur) qui n’a pas encore de portefeuilles de ce réseau, en y choisissant un nouveau mot de passe. L’option est **J’en ai déjà un → Mes 24 mots de récupération**.
- **Tu as perdu le navigateur ou l’ordinateur.** De même : les 24 mots, ou ta sauvegarde chiffrée.
- **Tu as envoyé à une mauvaise adresse.** Cela ne peut pas être défait. Si tu connais la personne qui détient cette adresse, elle seule peut te le rendre.
- **Le nœud par lequel tu entres ne répond pas.** Entre par un autre. Tes jetons ne sont pas sur un nœud : ils sont dans le registre, que tous possèdent.
- **Tu as vu quelque chose d’étrange sur le réseau ou dans le programme.** Signale-le : [Sécurité du projet](14-seguridad-del-proyecto.md) explique comment.

**Suivant :** [Premiers pas](05-primeros-pasos.md)

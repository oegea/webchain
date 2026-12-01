# Guide pour les développeurs : le modèle

**À qui s’adresse cette page :** à qui sait faire une page web en HTML et JavaScript et veut publier une application sur le réseau.

**Ce qu’il vaut mieux avoir lu avant :** [Qu’est-ce que webchain](01-que-es.md). Si le pourquoi des coûts t’intéresse, [Comment fonctionne le réseau](11-como-funciona.md).

Le guide comporte quatre pages :

1. **Le modèle** (celle-ci) : ce qu’est une application ici, ce qu’elle contient et comment la tester.
2. [La logique](21-la-logica.md) : le code qu’exécutent les validateurs.
3. [Le site, la signature et l’API](22-la-web-y-la-api.md) : la page, comment elle demande une signature, l’API HTTP, les noms, les domaines et la publication.
4. [Un exemple complet, erreurs fréquentes et liste de vérification](23-ejemplo-y-buenas-practicas.md).

Il existe en outre un résumé compact en anglais, pensé pour les agents d’IA : [`llms.txt`](../llms.txt).

Les exemples tirés du guide du site sont en anglais ; ceux du dossier `examples/` du dépôt (le club, le livre d’or), en espagnol, tels qu’ils y figurent. Dans ces pages, « application » et « service » désignent la même chose, tout comme « opération » et « méthode ».

## Cinq mots avant de commencer

| Mot | Ce que c’est |
| --- | --- |
| **Espace de données** | La liste de paires clé–valeur où une application conserve ses données. Il est public. |
| **Identifiant** | Celui d’une application commence par `s` ; celui de son espace de données, par `d`. |
| **Titulaire** | Le portefeuille qui a publié l’application. |
| **Reçu** | Ce que renvoie le réseau après avoir exécuté une opération : si elle a réussi, le résultat, et combien elle a coûté. |
| **Unités minimales** | Les montants sont toujours des entiers : 1 jeton = 1 000 000 unités. |

## Le modèle mental

Si tu viens du développement de sites avec un serveur derrière, il faut changer trois idées.

**Il n’y a pas de serveur à toi.** Une application est un fichier zip conservé dans le registre du réseau. Il contient deux choses :

- **Des pages** : HTML, CSS, JavaScript, images. Les nœuds les remettent telles quelles au navigateur du visiteur. Ils n’exécutent rien de ta page.
- **Une logique** (facultative) : un fichier JavaScript avec les règles de ton application. Celui-là, les nœuds l’exécutent, mais dans une boîte fermée : sans réseau, sans fichiers, sans horloge propre. Tout ce qu’elle peut faire, c’est lire et écrire dans l’espace de données de ton application et déplacer les jetons que l’application détient.

**Il n’y a ni sessions ni comptes d’utilisateur.** Qui utilise ton application s’identifie avec son portefeuille, qui est le même dans toutes les applications. Tu ne conserves ni mots de passe ni e-mails. La seule chose que le réseau te garantit est **quel portefeuille a signé chaque opération**, et tout le reste se construit là-dessus.

**Lire et écrire sont deux choses très différentes.**

| | Lire | Écrire |
| --- | --- | --- |
| Qui le fait | Ta page, en interrogeant le nœud | Ta logique, exécutée par tous les validateurs |
| Coût | Rien | Des frais, que paie celui qui signe |
| Durée | Celle d’une requête web | Jusqu’à ce que le bloc soit définitif |
| Faut-il un portefeuille | Non | Oui |

Ta page ne peut pas écrire dans l’espace de données. Elle peut seulement demander, au nom de celui qui signe, qu’une fonction de ta logique soit exécutée. C’est cette fonction qui décide.

C’est ce qui rend les données fiables : n’importe qui peut modifier ta page dans son navigateur, mais personne ne peut modifier la logique qu’exécutent les validateurs, sauf son titulaire, et seulement en publiant une nouvelle version, qui reste visible.

**Tout est public.** L’espace de données peut être lu par n’importe qui. N’y conserve rien de secret ni de personnel.

## Ce que contient le zip

```
my-app/
  index.html      ← la page
  logic.js        ← les règles (facultatif)
  app.json        ← titre, description, icône et couleur (facultatif)
  app.js, style.css, logo.svg ...
```

- **`index.html`** est ce qui est remis à qui ouvre l’application. Il peut être accompagné de tous les fichiers dont il a besoin.
- **`logic.js`** contient les fonctions que l’on peut demander de l’extérieur. Au lieu d’un seul fichier, tu peux utiliser un dossier `logic/` avec plusieurs `.js` : ils sont réunis par ordre alphabétique de nom.
- **`app.json`** ne sert qu’à la présenter. Il admet `title` (jusqu’à 40 caractères), `description` (jusqu’à 160), `icon` (un fichier image du zip lui-même) et `color` (`#rrggbb`). Tout est facultatif.

Le zip doit contenir `index.html`, une logique, ou les deux. Une application peut n’être qu’une page (un site statique) ou qu’une logique (un service qu’utilisent d’autres sites ou programmes).

Limites du zip : 500 fichiers au plus ; la taille compressée maximale est un réglage du réseau (en ce moment, {{param:maxZipKb}} Ko) ; et il ne peut pas se décompresser à plus de vingt fois sa taille compressée (plus 1 Mo), ni à plus de 64 Mo au total.

## La plus petite application

Un compteur que n’importe qui peut incrémenter. Ce sont deux fichiers. Cet exemple est celui du guide fourni par le site lui-même, et sa logique est exécutée dans la batterie de tests du projet.

`my-app/index.html` :

```html
<!doctype html>
<meta charset="utf-8">
<title>Counter</title>
<h1 id="total">…</h1>
<button id="plus">+1</button>
<p id="msg"></p>

<script type="module">
  import * as wc from '/_/client.js';                     // every node serves this library

  const show = async () => { total.textContent = (await wc.get('total')) ?? 0; };   // reading is free
  show();

  plus.onclick = async () => {
    try {
      const receipt = await wc.request('add', { by: 1 }); // opens the user's wallet to sign
      msg.textContent = receipt.ok ? 'Saved by ' + receipt.from.slice(0, 8) : receipt.error;
      show();
    } catch (e) {
      msg.textContent = e.code === 'cancelled' ? 'Cancelled.' : 'Could not open the wallet.';
    }
  };
</script>
```

`my-app/logic.js` :

```js
// logic.js — runs on every validator. Same input, same result, everywhere.
export function add({ by }) {
  if (!Number.isInteger(by) || by < 1 || by > 10) fail('Pick a number from 1 to 10.');
  const total = (db.get('total') ?? 0) + by;
  db.set('total', total);
  db.set('last', { wallet: ctx.sender, by, time: ctx.time });
  return { total };                       // comes back to your page in the receipt
}
```

Ce qui se passe quand quelqu’un appuie sur le bouton :

1. La page appelle `wc.request('add', { by: 1 })`.
2. Une fenêtre du portefeuille s’ouvre ; elle appartient au nœud et non à ton application. La personne voit ce qui lui est demandé et signe.
3. L’opération voyage vers le réseau. Un validateur la met dans un bloc ; tous exécutent `add({ by: 1 })` et vérifient qu’ils obtiennent la même chose.
4. Quand le bloc est définitif, `wc.request` renvoie le **reçu** : si elle a réussi, ce qu’a renvoyé ta fonction et qui a signé.
5. La page relit le total.

## La tester sur ta machine

Pas besoin de dépenser des jetons du réseau réel pour développer. Tu peux lancer sur ton ordinateur un réseau complet d’un seul nœud, dont tous les jetons sont à toi.

Prérequis : Node.js 22.7 ou ultérieur.

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain init            # un nouveau réseau sur ta machine ; il te demande de choisir un mot de passe
webchain start           # ouvre http://localhost:8080
```

Ensuite, dans cet ordre :

**1. Publie ton dossier.** Ouvre un autre terminal, entre dans le dossier `webchain` et répète la ligne de l’`alias` (il ne vaut que dans le terminal où il a été saisi). Les commandes qui signent te demandent le mot de passe que tu as choisi dans `init`. L’application répond déjà à `http://localhost:8080/<identificador>/` ; lui donner un nom est facultatif. Tu peux aussi publier sans terminal : sur `http://localhost:8080`, dans **Apps**, fais glisser le dossier.

```sh
webchain deploy ../my-app                # affiche l’identifiant de l’application (il commence par s)
webchain name rent my-app --days 30
webchain name point my-app s1f…          # l’identifiant affiché par deploy
```

Les commandes signent avec le portefeuille fondateur de ce réseau local si tu n’en indiques pas un autre avec `--from`.

**2. Aie dans le navigateur un portefeuille avec du solde.** Sans cela, en appuyant sur le bouton de ton application, la fenêtre de signature s’ouvre et il n’y a rien avec quoi signer. Dans le terminal, `webchain wallet export founder` montre la clé privée du portefeuille fondateur. Sur `http://localhost:8080`, appuie sur **J’en ai déjà un → Une clé privée** et colle-la. (Si ce navigateur a déjà des portefeuilles : appuie sur ton portefeuille, en haut, pour ouvrir **Tes portefeuilles**, et utilise **Ajouter avec une clé privée**.)

**3. Ouvre l’application** : `http://localhost:8080/my-app/`, et appuie sur le bouton.

**4. Modifie et republie.** Chaque changement, y compris de la page ou des styles, est une nouvelle publication :

```sh
webchain deploy ../my-app --update s1f…
```

Et tu recharges. Les données que l’application avait déjà conservées sont gardées d’une version à l’autre.

Tu ne peux pas ouvrir `index.html` directement depuis le disque pour tester : la page importe `/_/client.js`, qui n’existe que servi par un nœud. Pour mettre en page sans publier à chaque fois, travaille avec des données de test et garde l’importation pour la fin.

## Tes utilisateurs ont besoin de jetons

C’est la première question de qui vient du développement de sites ordinaires, et la réponse conditionne la conception :

- **Lire est libre.** Qui visite ton application la voit en entier sans portefeuille et sans jetons.
- **Écrire est payé par celui qui signe.** Les frais sortent toujours du portefeuille qui signe l’opération. Ton application ne peut pas les payer pour ses utilisateurs.
- **Qui n’a pas de portefeuille** et appuie sur un bouton qui demande une signature voit la fenêtre du réseau lui dire qu’il n’a pas encore de portefeuille, avec un lien pour le créer.
- **D’où ils tirent les jetons :** de quelqu’un qui les leur envoie. Tu peux toi-même les leur envoyer, et ta logique peut payer un portefeuille avec `pay` depuis le solde de l’application. Le jeton n’est pas vendu : il est donné gratuitement à qui le demande pour essayer le réseau ([Premiers pas](05-primeros-pasos.md)).

Conçois en pensant que la plupart de tes visiteurs se contenteront de lire.

**Combien cela consomme sur le réseau en service, avec les réglages d’aujourd’hui :** publier coûte {{tokens:storagePerKb}} par Ko du zip (le compteur ci-dessus occupe moins de 1 Ko) ; un nom de 5 à 7 caractères, {{tokens:nameMid}} par jour ; et chaque appui sur le bouton, de l’ordre de {{fee:300}}, en ayant {{maxfee:app}} de libre. Pour publier, il faut en plus avoir {{maxfee:transfer}} de libre. Ces chiffres sont ceux d’une opération de moins de 1 Ko ; depuis la version 5 du protocole, si ton application envoie beaucoup de données dans une opération, chaque Ko supplémentaire consomme {{tokens:storagePerKb}} de plus.

**Si tu utilises un empaqueteur** (Vite et similaires), marque `/_/client.js` comme externe : c’est le nœud qui le sert et il ne doit pas entrer dans ton paquet.

## Ce qu’il vaut mieux savoir avant de continuer

- **Le code d’une application publiée est public** et reste dans le registre avec son empreinte. N’importe qui peut vérifier quel code exact le réseau exécute.
- **Seul le portefeuille qui a publié une application peut en publier une nouvelle version.**
- **Il n’existe pas d’opération pour dépublier.** Tu peux publier une nouvelle version vide de contenu et cesser de faire pointer son nom vers elle, mais les versions précédentes restent dans le registre. Les nœuds conservent le zip de la version en vigueur et celui de la précédente ; des plus anciennes, ils ne gardent que l’empreinte. Ne le prends pas pour un effacement : qui a copié le registre avant peut les avoir conservées.
- **Le réseau peut retirer ou effacer du contenu.** Ceux qui ont du stake peuvent voter qu’une application ou l’une de ses données cesse d’être servie et, dans les cas graves, qu’elle soit effacée. Ton application doit le tolérer ; c’est expliqué dans [Le site, la signature et l’API](22-la-web-y-la-api.md). Le pourquoi se trouve dans [Pourquoi il existe et ce qu’il défend](10-valores.md).
- **Les réglages du réseau changent.** Les frais, les prix et plusieurs limites peuvent être changés par un vote. Ne les écris pas en dur dans ton code : lis-les depuis le nœud (`wc.status()` renvoie ceux en vigueur dans `params`).
- **C’est un logiciel expérimental.** Ne construis rien dessus que tu ne puisses te permettre de perdre.

**Suivant :** [La logique](21-la-logica.md)

# Le site, la signature et l’API

**À qui s’adresse cette page :** à qui va écrire la page d’une application, la publier, ou parler à un nœud depuis un programme.

**Ce qu’il vaut mieux avoir lu avant :** [Le modèle](20-desarrolladores.md) et [La logique](21-la-logica.md).

## L’environnement dans lequel tourne ta page

La page s’écrit comme n’importe quelle autre, à la main ou avec le framework que tu préfères, pourvu que le résultat soit des fichiers statiques. Ce qui change, c’est l’environnement : le réseau le restreint à dessein pour qu’une application ne puisse nuire ni à qui la visite ni aux autres.

- **Elle est servie à l’intérieur d’un chemin** (`nodo/tu-app/`), pas à la racine. Lie tes fichiers par des chemins relatifs (`./style.css`). Un chemin qui commence par `/` pointe vers le nœud, pas vers ton application.
- **Le navigateur l’exécute isolée**, comme si elle venait d’une origine différente. C’est pourquoi **elle n’a ni `localStorage` ni cookies** : c’est ce qui empêche une application de lire les portefeuilles ou les données d’une autre. Ce qui doit être retenu d’une visite à l’autre va dans l’espace de données du réseau.
- **Elle ne peut faire de requêtes qu’au nœud qui la sert.** Elle ne peut charger ni scripts, ni polices, ni images d’autres serveurs, ni leur faire de requêtes. Mets dans le dossier tout ce que tu utilises. Un `fetch` vers un de tes fichiers qui n’existe pas ne donne pas un 404 : il rejette avec `TypeError`. Ce que l’isolement **n’empêche pas** : faire un lien vers un autre site ou l’ouvrir, ou lui envoyer un formulaire (et lui passer ainsi des données). Ce n’est donc pas une garantie qu’une application ne puisse pas faire sortir des données.
- **Elle ne peut pas être intégrée dans un cadre** d’une autre page.
- Un chemin sans extension qui n’existe pas comme fichier renvoie `index.html`, de sorte que les applications à page unique avec leurs propres routes fonctionnent. Attention à Safari : comme la page tourne isolée, il ne laisse pas changer le **chemin** avec `history.pushState` ou `replaceState` (il lève `SecurityError`) ; changer seulement le `#fragment` ou les paramètres `?…` fonctionne. Utilise des routes avec `#`, ou attrape l’erreur et navigue pour de bon avec `location.assign(chemin)`.

## La bibliothèque cliente

Chaque nœud sert une petite bibliothèque à `/_/client.js`. Il n’est pas nécessaire de l’inclure dans ton dossier.

```js
import * as wc from '/_/client.js';
```

| Appel | Ce qu’il fait |
| --- | --- |
| `wc.get(key, store?)` | Lit une clé de l’espace de données de ton application. Renvoie la valeur, ou `null` si elle n’existe pas. |
| `wc.list(prefix, store?, limit?)` | Renvoie `[{ key, value }]` avec les entrées dont la clé commence par le préfixe, par ordre alphabétique. Par défaut 200 ; au plus 1 000. |
| `wc.request(method, args, { value })` | Demande au portefeuille du visiteur de signer une opération de ta logique, avec un paiement joint facultatif. Renvoie le reçu. |
| `wc.requestAll(ops)` | Demande de signer plusieurs opérations en une fois : une seule fenêtre et un seul mot de passe, toutes affichées avec ce qu’elles consomment au total (jusqu’à 512). `ops` est une liste de `{ method, args, value }` ; elles sont envoyées dans cet ordre. Renvoie `{ from, receipts, error }` : les reçus de celles confirmées, à leur position, et le motif si l’envoi s’est arrêté avant la fin. |
| `wc.account()` | Demande à la personne d’indiquer quel portefeuille elle utilise. Renvoie `{ address }`. Ne signe rien et ne coûte rien. |
| `wc.tokens(2.5)` | Convertit des jetons en unités minimales : `2500000`. |
| `wc.UNIT` | `1000000` : unités par jeton. |
| `wc.balance(account?)` | Le solde, en unités, d’un portefeuille ou d’une application. Sans argument, celui de ton application. |
| `wc.info()` | `{ service, store, name }` : l’identifiant de ton application, celui de son espace de données et le nom sous lequel elle a été ouverte. |
| `wc.status()` | L’état du réseau : hauteur, jeton, réglages en vigueur (`params`), frais maximaux d’une opération d’application sans compter sa taille (`maxFee`) et les frais maximaux et le prix par Ko qu’applique le nœud (`fees`). |

Pour lire un autre espace de données, passe-le en second argument. Celui du réseau lui-même s’appelle `'root'` : `wc.get('params', 'root')`.

### Lire

```js
import * as wc from '/_/client.js';

const total = await wc.get('total');          // one value (undefined → null if it does not exist)
const posts = await wc.list('post:');         // [{ key, value }, ...] every key starting with "post:", in key order
const some  = await wc.list('post:', undefined, 20);   // at most 20 (default 200, maximum 1000)
```

Lire ne passe pas par les validateurs : la page interroge le nœud qui la sert et celui-ci répond avec ce qu’il a. C’est immédiat, cela ne consomme pas de jetons et il ne faut pas de portefeuille.

`wc.get` renvoie `null` aussi bien si la clé n’existe pas que si la donnée est retirée. Lire l’espace de données d’une application retirée lève une erreur avec `code: 'hidden'`.

**Ce que tu lis a été écrit par des inconnus : ne le mets jamais dans `innerHTML`.** Utilise `textContent`.

**Le réseau ne prévient pas quand une donnée change.** Il n’y a ni connexions ouvertes ni abonnements. La façon simple de garder l’affichage à jour consiste à demander toutes les quelques secondes la hauteur du réseau et à ne relire que lorsqu’elle avance :

```js
let seen = 0;
setInterval(async () => {
  const { height } = await wc.status();
  if (height !== seen) { seen = height; render(); }
}, 4000);
```

## Comment une application demande une signature

```js
button.onclick = async () => {                   // must start from a click: it opens a window
  try {
    const receipt = await wc.request('post', { text: field.value });
    if (!receipt.ok) return alert(receipt.error);       // your logic said no: fail('...') text arrives here
    console.log(receipt.result.n, receipt.from);        // what your function returned, and who signed
  } catch (e) {
    if (e.code === 'cancelled') return;                 // the user closed the window
    if (e.code === 'popup_blocked') alert('Allow pop-ups for this site.');
  }
};
```

Ce qui se passe à l’intérieur :

1. `wc.request` ouvre une **fenêtre du portefeuille**. Cette fenêtre appartient au nœud, pas à ton application : ta page ne peut ni voir ni toucher ce qu’elle contient.
2. La fenêtre montre **à quelle application va** l’opération (avec son identifiant, qui ne peut pas être falsifié ; elle ne peut pas savoir quelle page l’a ouverte), de quelle opération il s’agit, avec quelles données, le paiement joint s’il y en a un, et les frais approximatifs et maximaux de cette opération, taille comprise.
3. La personne choisit avec quel portefeuille elle signe et saisit son mot de passe ; dans cette fenêtre, il est toujours demandé (avec un portefeuille Ledger, elle confirme sur l’appareil). Ta page ne voit jamais la clé.
4. L’opération est envoyée. Quand le bloc est définitif, la fenêtre se ferme et `wc.request` renvoie le reçu.

Quatre choses à garder à l’esprit :

- **L’appel doit partir d’un clic.** Les navigateurs bloquent les fenêtres qui s’ouvrent toutes seules. Si, avant d’appeler `wc.request`, tu attends autre chose, cela peut échouer avec `popup_blocked`.
- **Une application ne peut demander que des opérations d’applications**, pas du réseau lui-même. Elle ne peut pas demander que quelqu’un envoie des jetons, apporte du stake ou vote : la fenêtre le refuse avec `root_not_allowed`. Si tu veux te faire payer, demande un paiement joint à ta propre application.
- **Tu peux demander une opération d’une autre application** avec `wc.request(method, args, { service: 's…' })`. La fenêtre montrera cette autre application comme destination.
- **Le nom de ton application dans cette fenêtre** vient de ton `app.json` (ou, si elle n’a pas de titre, d’un nom qui pointe vers elle), et il est affiché entre guillemets à côté de l’identifiant.

### Le reçu

`wc.request` renvoie le reçu de l’opération, plus `from` (le portefeuille qui a signé) :

| Champ | Ce que c’est |
| --- | --- |
| `ok` | `true` si la logique a accepté l’opération |
| `result` | Ce qu’a renvoyé ta fonction (seulement si `ok`) |
| `events` | Les notifications émises et les mouvements de jetons (seulement si `ok`) |
| `error`, `detail` | Le motif du rejet (seulement si non `ok`) |
| `gas`, `fee`, `burned`, `tip` | Le calcul utilisé, les frais prélevés, la part détruite et celle qui est allée au proposant |
| `op` | Depuis la version 7 du protocole : à qui appartient l'opération (`from`, `service`, `method`, `nonce` et, s'il y en a eu, `value`). Signé avec le bloc et conservé même si l'opération est effacée |
| `from` | L’adresse qui a signé |

### Avec un paiement joint

```js
const receipt = await wc.request('join', { name: field.value }, { value: wc.tokens(2) });
if (!receipt.ok) return alert(receipt.error);           // rejected → nothing was charged
```

« Nothing was charged » se rapporte au paiement : si la logique rejette, le paiement n’a pas lieu. Les frais de l’opération, eux, sont prélevés.

`value` doit être un entier positif, en unités. Vérifie-le avant d’appeler : avec `NaN`, la bibliothèque l’écarte et la requête part **sans paiement** ; avec un décimal, la fenêtre du portefeuille ignore la requête. Utilise `wc.tokens(…)`.

### Savoir qui est le visiteur

```js
const { address } = await wc.account();                  // the user picks a wallet; nothing is signed
const member = await wc.get('member:' + address);         // what does your app know about that wallet?
```

Cela sert à personnaliser l’affichage. Cela ne prouve rien : n’importe qui peut dire qu’il est un autre portefeuille.

### Plus de 1 000 entrées

`wc.list` renvoie au plus 1 000 entrées par appel et n’a pas de « page suivante ». Pour en parcourir davantage, demande des tranches avec des préfixes plus longs : avec des clés comme `post:00001234`, le préfixe `post:00001` ramène les entrées 1000 à 1999. C’est une raison de plus pour compléter les nombres par des zéros.

## Contenu retiré ou effacé

Ceux qui ont du stake peuvent voter que quelque chose cesse d’être servi et, dans les cas graves, soit effacé. L’opérateur d’un nœud peut en outre bloquer du contenu sur son nœud. Ton application doit en tenir compte :

- **Une entrée retirée apparaît toujours dans les listes** avec sa clé, avec `hidden: true` et avec la valeur à `null`. Si ton code tient pour acquis que toute valeur existe, il échouera.

  ```js
  const posts = await wc.list('post:');
  list.replaceChildren(...posts.reverse().map(({ key, value, hidden }) => {
    const li = document.createElement('li');
    if (hidden) li.textContent = '(withdrawn by the validators)';
    else li.textContent = value.text;                               // textContent: no HTML is ever executed
    return li;
  }));
  ```

- **Le retrait touche ce que les nœuds servent, pas ce que ta logique voit.** Pour la logique, la donnée existe toujours : les décomptes et les règles du type « tu as déjà voté » se comportent de la même façon. L’effacement, lui, l’élimine.
- **Si l’application entière est retirée**, les nœuds cessent de servir sa page et son espace de données (ils répondent avec le code HTTP 451).
- **Une application effacée ne peut pas être publiée de nouveau**, et ses opérations échouent avec `erased`. Les jetons qu’elle détenait reviennent à qui l’a publiée.

La meilleure prévention est que la personne qui administre l’application puisse supprimer ce qui ne doit pas s’y trouver, et qu’il y ait un moyen visible de le lui signaler.

## Publier et mettre à jour

**Depuis le site.** Avec ton portefeuille ouvert, dans **Apps**, fais glisser le dossier (ou un `.zip`). Le navigateur l’empaquette et, avant de te demander la signature, montre quels fichiers il contient, s’il inclut une logique et combien il consommera. Pour une nouvelle version, dépose le dossier sur la fiche de l’application.

**Depuis le terminal.**

```sh
# Any machine with Node 22.7 or later
npm install -g github:oegea/webchain

webchain wallet new deploy                 # a wallet just for publishing; prints its address
#   send it a few tokens from your own wallet, then:
webchain deploy ./my-app --from deploy --node https://your-node.example
#   → prints the app id (s1f…). Keep it.
webchain deploy ./my-app --from deploy --node https://your-node.example --update s1f…   # a new version
```

Pour l’automatiser (par exemple, dans un système d’intégration continue), la clé peut arriver dans la variable d’environnement `WEBCHAIN_KEY` au lieu de se trouver dans un fichier. Utilise pour cela un portefeuille dédié avec peu de solde : un secret dans un service externe est aussi sûr que ce service.

Ce qu’il faut savoir :

- **Publier est une opération** (`deploy`), signée par ton portefeuille, qui en devient le titulaire. Lui seul peut publier de nouvelles versions.
- **Le coût dépend de la taille compressée** : en ce moment, {{tokens:storagePerKb}} par Ko, avec un maximum de {{param:maxZipKb}} Ko. Chaque nouvelle version se paie en entier.
- **L’identifiant** de l’application commence par `s` et vient de l’opération qui l’a créée. Son espace de données principal commence par `d`.
- Dès que le bloc est définitif, l’application répond à `nodo/<identificador>/` sur tous les nœuds.
- Une nouvelle version remplace la page et la logique. **L’espace de données, l’identifiant, les noms et le solde sont conservés.**
- Lors de l’empaquetage d’un dossier depuis le terminal, les fichiers et dossiers dont le nom commence par un point, ainsi que `node_modules`, sont omis.

## Noms et domaines

**Un nom** est une adresse courte : `nodo/mi-app/` au lieu de `nodo/s1f…/`.

- Selon les règles actuelles, de 3 à 32 caractères : lettres minuscules, chiffres et tirets, en commençant par une lettre. Il y a des noms réservés (`root`, `www`, `api`, `admin`, `wallet`…).
- Il se loue à la journée (selon les règles actuelles, jusqu’à 365 jours en une fois), avec renouvellement automatique facultatif. Si le renouvellement est activé et qu’il y a du solde, il se renouvelle tout seul pour la même durée ; s’il n’y a pas de solde, le renouvellement est désactivé et le nom expire.
- Le prix par jour dépend de la longueur. Aujourd’hui : {{tokens:nameShort}} pour ceux de 3 ou 4 caractères, {{tokens:nameMid}} pour ceux de 5 à 7 et {{tokens:nameLong}} pour ceux de 8 ou plus.
- Un nom expiré redevient libre, et une autre personne peut le louer et le faire pointer vers une autre application. La tienne reste accessible par son identifiant.

```sh
webchain name rent my-app --days 30 --auto
webchain name point my-app s1f…
```

**Un domaine personnel** (`shop.example.com`) peut ouvrir directement ton application. Cela se fait en trois étapes :

```sh
# 1. Rent it and point it at your app
webchain domain rent shop.example.com --days 30 --auto --target s1f… --from deploy

# 2. In your DNS provider
_webchain.shop.example.com   TXT     webchain=w3f9a…        (the wallet that rented it)
shop.example.com             CNAME   your-node.example

# 3. Check
webchain domain check shop.example.com
```

- L’enregistrement TXT du DNS prouve que le domaine est à toi. Quand la vérification est demandée (elle coûte, en ce moment, {{tokens:domainCheckFee}}), deux validateurs consultent le DNS et inscrivent dans le registre ce qu’ils ont vu ; avec deux d’accord, il est vérifié. Selon les règles actuelles, il en faut deux pour qu’aucun ne puisse le falsifier seul (un, si le réseau n’a qu’un validateur).
- Le CNAME dirige les visiteurs vers un nœud. **Le domaine dépend du nœud vers lequel tu le fais pointer** ; le chemin sur le réseau fonctionne sur tous.
- La location coûte, en ce moment, {{tokens:domainDay}} par jour.
- Ton application n’a besoin d’aucun changement : la bibliothèque détecte qu’elle se trouve sur un domaine personnel et sait où ouvrir le portefeuille.

## L’API HTTP du nœud

Tout ce que montre le site vient d’ici, en JSON et sans authentification. La base est `https://<nodo>/_/api/`. Les montants sont toujours en unités minimales. Les erreurs sont des codes stables (`{ "error": "codigo", "detail": {…} }`), pas des phrases.

### Lecture (GET)

| Route | Renvoie |
| --- | --- |
| `status` | L’état du réseau : identifiant (`chain`), jeton, hauteur, validateurs, version de protocole, masse en circulation, **réglages en vigueur (`params`)**, frais maximaux d’une opération d’application sans compter sa taille (`maxFee`), frais (`fees` : `perKb`, ce que paie chaque Ko d’opération, 0 avant la version 5 du protocole ; `app` et `root`, les frais maximaux hors taille d’une opération d’application et d’une opération du réseau ; `methods`, ceux de chaque opération du réseau qui a sa propre limite), le dernier arrêt (`halt` ; il est en cours si `halt.until` est postérieur à l’heure actuelle), logiciel du nœud. |
| `supply` | Combien il en existe, combien sont en stake, combien ont été créés et combien ont été détruits. |
| `account/<dirección>` | `{ address, balance, staked, nonce, next }`. `next` est le numéro que doit porter la prochaine opération de ce portefeuille. Elle ne valide pas l’adresse : avec n’importe quel texte, elle répond 200 avec des zéros. |
| `stake?address=<dirección>` | Le stake par nœud, qui l’a apporté et, pour cette adresse, le rendement en attente de perception. |
| `apps` | Les applications publiées, avec leur fiche. |
| `resolve/<nombre o identificador>` | `{ service, store }` : vers quelle application mène un nom. |
| `store/<almacén>?prefix=…&limit=…` | `{ items: [{ key, value }] }`. Limite par défaut 200, maximum 1 000. Si l’application de cet espace de données est retirée, répond HTTP 451 avec l’erreur `hidden`. |
| `store/<almacén>/<clave>` | `{ value }` ; `{ value: null }` si elle n’existe pas ; `{ value: null, hidden: true }` si c’est une entrée retirée. |
| `tx/<huella>` | Une opération avec son reçu et les jetons qu’elle a déplacés. |
| `block/<altura>` | Un bloc : qui l’a proposé, ses opérations et ses mouvements. |
| `blocks?limit=…&before=…` | Liste de blocs, du plus récent au plus ancien. |
| `activity`, `activity?address=…`, `activity?service=…` | Les dernières opérations : de tout le réseau, d’un portefeuille ou d’une application. Au plus 50, sans pagination. |
| `ledger?account=…&limit=…&before=…` | Mouvements de jetons, de tout le réseau ou d’un compte. |
| `domain/<dominio>` | Qui a loué un domaine et s’il est vérifié. |
| `nodes` | Les nœuds que celui-ci connaît. |
| `hidden` | Ce qui a été retiré : par vote et par décision de ce nœud. |

```sh
curl https://your-node.example/_/api/status                         # the network right now
curl https://your-node.example/_/api/resolve/my-app                 # name → { service, store }
curl "https://your-node.example/_/api/store/d1f…?prefix=post:&limit=20"
curl https://your-node.example/_/api/store/d1f…/total               # one value
curl https://your-node.example/_/api/account/w3f9a…                 # balance, stake, next nonce
curl https://your-node.example/_/api/tx/9c1e…                       # an operation and its receipt
curl "https://your-node.example/_/api/activity?service=s1f…"        # the latest operations of an app
```

### Écriture (POST)

Il n’y a qu’une seule route d’écriture : `POST /_/api/tx` avec le corps `{ "tx": { … } }`. Elle répond quand le bloc est définitif, avec l’opération et son reçu. Si 20 secondes s’écoulent sans confirmation, elle répond `{ hash, pending: true }`, et tu peux consulter ensuite `tx/<huella>`. Renvoyer la même opération signée ne la duplique pas.

Une opération a cette forme :

```json
{
  "service": "s1f…",
  "method": "post",
  "args": { "text": "Hello" },
  "from": "w3f9a…",
  "nonce": 7,
  "sig": "…",
  "value": 2000000
}
```

- `from` est l’adresse : un `w` suivi de la clé publique (ed25519) en hexadécimal.
- `nonce` est la valeur `next` que renvoie `account/<dirección>`. Il évite qu’une opération puisse être répétée.
- `value` est facultatif : le paiement joint, en unités.
- `sig` est la signature ed25519, en hexadécimal, du texte canonique de `{ chain, service, method, args, from, nonce, value }`, où `chain` est l’identifiant du réseau que renvoie `status`. « Canonique » signifie du JSON avec les clés de chaque objet par ordre alphabétique et sans espaces.

Il n’est pas nécessaire de l’implémenter à la main. La même bibliothèque fonctionne dans Node :

```js
// From Node (a bot, a script, a server): the same library, signing with a key you hold.
import * as wc from 'webchain/src/client.js';

const node = wc.connect('https://your-node.example');
const wallet = await wc.walletFromSecret(process.env.WEBCHAIN_KEY);
const out = await node.call(wallet, 's1f…', 'post', { text: 'Hello from a script' });
console.log(out.receipt.ok, out.receipt.result);
```

(Ce fragment est celui du guide du site. Il ne fait pas partie des tests automatiques tel quel ; la batterie du projet utilise ces mêmes fonctions.)

Depuis Node, passe toujours l’espace de données à `node.get` et `node.list` : sans lui, ils lisent l’espace de données `root`, pas celui de ton application.

Depuis le terminal, `webchain call <identificador> <operación> '<json>'` fait la même chose.

### Erreurs à l’envoi

Celles-ci sont renvoyées par le nœud sans que l’opération n’entre dans un bloc (rien n’est prélevé) :

| Code | Ce qu’il signifie |
| --- | --- |
| `bad_tx` | L’opération est mal formée : par exemple, le nom de l’opération ne commence pas par une minuscule. (Les champs qui ne lui appartiennent pas sont écartés.) |
| `bad_json` | Le corps de la requête n’est pas du JSON valide. |
| `blob_too_big`, `blob_mismatch` | Le zip dépasse la taille maximale, ou ne correspond pas à l’empreinte et à la taille signées. |
| `bad_signature` | La signature ne correspond pas. |
| `bad_nonce` | Elle est arrivée hors d’ordre. Relis `next` et réessaie. |
| `cannot_pay_fee` | Il n’y a pas de solde libre pour ce que l’opération peut en venir à consommer. `detail.need` est tout ce qu’il faut avoir : le pire cas des frais, la taille de l’opération, l’hébergement du zip si elle en apporte un, le paiement joint et ce dont ont besoin tes autres opérations en attente sur ce nœud. |
| `tx_too_big` | L’opération, avec ses données et sa signature, dépasse le maximum : 32 768 octets sans compter le zip (avant la version 5 du protocole, 32 768 caractères). |
| `too_many_pending` | Ce portefeuille a trop d’opérations en attente (HTTP 429). |
| `too_slow` | Une opération précédente de cette application a pris trop de temps sur ce nœud ; les suivantes attendent quelques minutes (HTTP 429). (L’opération lente ne reçoit pas cette erreur : elle reste en `pending`.) |
| `queue_full` | La file du nœud est pleine (HTTP 503). |
| `body_too_big` (HTTP 413), `bad_request`, `not_found` (404) | La requête est trop grande, est mal construite ou demande quelque chose qui n’existe pas. |
| `slow_down` | Trop de requêtes de suite depuis ta connexion (HTTP 429). Attends quelques secondes. |

Et celles-ci arrivent dans le reçu, avec `ok: false` (l’opération est entrée dans un bloc et a payé ses frais) :

| Code | Ce qu’il signifie |
| --- | --- |
| le texte ou le code de ton `fail(...)` | Ta logique l’a rejetée. |
| `out_of_gas` | Elle a épuisé le calcul : par ce qu’elle a fait, par ce qu’elle a conservé ou, depuis la version 5 du protocole, par ce qu’elle tentait de renvoyer (le résultat, ou le détail d’une erreur, consomment aussi). Répartis le travail en opérations plus petites et renvoie moins. |
| `out_of_memory`, ou le texte `out of memory` | Elle a utilisé trop de mémoire (l’interpréteur a grossi au-delà de 64 Mo, ou une seule allocation a dépassé 1 Mo). |
| `unsupported keyword: export` (ou une autre erreur de syntaxe) | Il y a dans la logique un `export` qui n’est pas `export function` en début de ligne, ou un `import`. Toutes les opérations échouent. |
| `no_method` | Ta logique n’a pas cette opération (ou elle n’est pas exportée comme `export function`). |
| `no_service`, `no_logic` | L’application n’existe pas, ou n’a pas de logique. |
| `insufficient_funds` | Ton application a voulu payer plus qu’elle n’a (ou, rarement, le solde pour le paiement joint a été dépensé avant dans le même bloc). |
| `value_too_big`, `bad_key`, `bad_result`, `too_many_events` | Une valeur, une clé, le résultat ou les notifications sortent des limites. |
| `foreign_store` | Ta logique a voulu écrire dans un espace de données qui n’est pas le sien, ou en lire un qui n’est ni le sien ni `root`. |
| `reserved_event`, `bad_amount`, `bad_recipient` | Une notification de type `move`, ou un `pay` avec un montant ou une destination non valides. |
| `async_logic` | La fonction a renvoyé une promesse. |
| `halted` | Le réseau est en arrêt d’urgence et n’admet pas d’opérations pour le moment. |
| `erased` | L’application a été effacée par vote. |

**Suivant :** [Un exemple complet, erreurs fréquentes et liste de vérification](23-ejemplo-y-buenas-practicas.md)

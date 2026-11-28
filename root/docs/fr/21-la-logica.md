# La logique : le code qu’exécutent les validateurs

**À qui s’adresse cette page :** à qui va écrire le `logic.js` d’une application.

**Ce qu’il vaut mieux avoir lu avant :** [Le modèle](20-desarrolladores.md).

Presque toutes les règles de cette page découlent d’une seule exigence : **tous les validateurs doivent obtenir exactement le même résultat chacun de son côté**. C’est pourquoi la logique tourne dans un interpréteur fermé, sans réseau, sans horloge propre et sans véritable hasard. La section « Déterminisme » le détaille.

## Ce qu’est une opération de ta logique

Chaque `export function` de ton `logic.js` est une opération que l’on peut demander de l’extérieur par son nom.

```js
// logic.js
export function post({ text }) {
  if (typeof text !== 'string' || !text.trim()) fail('Write something.');   // rejected: nothing is saved
  if (text.length > 500) fail('Too long (max 500).');
  const n = (db.get('posts') ?? 0) + 1;
  db.set('posts', n);
  db.set('post:' + String(n).padStart(8, '0'), { text: text.trim(), by: ctx.sender, time: ctx.time });
  return { n };
}
```

(Cet exemple vient du guide du site et est exécuté dans les tests du projet.)

Les règles de forme, fixées par le programme :

- Ce doit être une **déclaration** `export function nombre(...)` en début de ligne, sans indentation.
- Le nom commence par une lettre **minuscule** et ne contient que des lettres, des chiffres et `_` (jusqu’à 64 caractères). Une opération dont le nom ne respecte pas cela (ou commence par `_`) ne peut pas être demandée de l’extérieur : le nœud rejette la requête avec `bad_tx`.
- Elle reçoit **un seul argument** : l’objet de données envoyé par celui qui signe. C’est toujours un objet, jamais une liste.
- Ce qu’elle renvoie revient dans le reçu et reste dans le registre. Cela doit pouvoir s’écrire en JSON et occuper 16 Ko au plus ; et depuis la version 5 du protocole cela consomme du calcul, une unité par octet, si bien qu’il n’y tient pas plus d’octets qu’il ne reste d’unités de calcul à l’opération (la limite est, en ce moment, de {{param:gasLimit}}). Renvoie des identifiants et des chiffres, et laisse la page lire les données.
- Elle est **synchrone**. Si elle renvoie une promesse, l’opération échoue avec `async_logic`. Il n’y a rien à attendre : tout ce que la fonction peut consulter est déjà disponible.
- Les fonctions sans `export` sont auxiliaires.
- Avec un dossier `logic/`, les fichiers sont réunis l’un après l’autre par ordre alphabétique et partagent tout.
- Le code qui se trouve hors des fonctions est exécuté en entier à chaque opération : n’y garde rien qui doive durer. Entre une opération et la suivante, seul l’espace de données persiste.

**Avertissement : un `export` mal placé casse toute l’application, et la publication ne prévient pas.** Le seul `export` admis est `export function nombre(…)` en début de ligne. Avec `export const`, `export async function`, `export default` ou un `export function` indenté, **toutes** les opérations échouent avec `unsupported keyword: export` ; avec un `import`, avec `could not load module`. Avec `export { a }` ou `export function* a()`, l’opération donne `no_method`. Et une ligne `export function x` à l’intérieur d’un commentaire de bloc ou d’un texte est enregistrée comme une opération qui n’existe pas (quand on la demande, elle échoue avec `'x' is not defined`). Le zip est publié sans erreur et il est facturé. **Teste toujours une opération après avoir publié.**

**Ne déclare au niveau supérieur rien qui s’appelle `ctx`, `db`, `fail`, `pay`, `balanceOf` ou `emit`.** Selon le cas, cela remplace en silence ce que fournit le réseau ou casse toutes les opérations (`redeclaration of 'ctx'`).

## Ce que tu as sous la main

Dans la logique, on n’importe rien. L’interpréteur te donne un objet `ctx`, un objet `db` et quatre fonctions.

### `ctx` : les données de l’opération

| Champ | Ce que c’est |
| --- | --- |
| `ctx.sender` | L’adresse du portefeuille qui a signé. Le réseau la calcule à partir de la signature : elle ne peut pas être falsifiée. |
| `ctx.value` | Le paiement joint à l’opération, en unités minimales. `0` s’il n’y a pas de paiement. |
| `ctx.owner` | L’adresse du portefeuille qui a publié l’application. |
| `ctx.time` | L’heure du bloc, en millisecondes. La même sur tous les validateurs. |
| `ctx.height` | Le numéro du bloc. |
| `ctx.tx` | L’empreinte de l’opération : 64 caractères, unique. Elle sert d’identifiant si tu ne veux pas tenir un compteur. |
| `ctx.service` | L’identifiant de ton application (il commence par `s`). |
| `ctx.store` | L’identifiant de son espace de données principal (il commence par `d`). |
| `ctx.stores` | Tous les espaces de données dans lesquels ton application peut écrire. |
| `ctx.proposer` | L’adresse du validateur qui a proposé le bloc. |
| `ctx.seed` | La graine de `Math.random()` pour cette opération. |
| `ctx.protocol` | La version de protocole en vigueur. |

`ctx` est en lecture seule.

Les montants sont **toujours en unités minimales** : 1 jeton = 1 000 000 unités. Cela fait partie du mécanisme.

### `db` : l’espace de données

```js
db.get(key)          // la valeur conservée, ou undefined si elle n’existe pas
db.set(key, value)   // conserve une valeur (tout ce qui peut s’écrire en JSON)
db.del(key)          // supprime la clé
```

- Une clé est un texte de 1 à 256 caractères.
- Une valeur occupe 64 Ko au plus, une fois écrite en JSON (en pratique, la limite de calcul intervient avant).
- **Il n’y a aucun moyen de lister les clés depuis la logique.** Ce que tu as besoin de parcourir, conserve-le avec un compteur (`post:00000001`, `post:00000002`…) et tiens le compte dans une autre clé.
- Les trois admettent un dernier argument facultatif avec l’identifiant d’un autre espace de données : `db.get(key, store)`. Tu ne peux lire que tes espaces de données et `'root'` ; celui d’une autre application donne `foreign_store`.

- `db.set(clave, undefined)` efface la clé ; `db.set(clave, null)` enregistre `null`. Si l’argument de l’espace de données arrive comme `undefined`, l’écriture se fait dans l’espace de données principal, sans erreur.

### Comment déboguer

- **Il n’y a pas de `console.log`** ni aucune sortie propre : l’interpréteur n’offre rien d’autre que ce qui figure sur cette page.
- **Une erreur qui n’est pas un `fail`** (une variable qui n’existe pas, une faute de syntaxe) rejette aussi l’opération, et son texte arrive dans `receipt.error`. C’est le premier indice.
- **Pour voir une valeur intermédiaire**, renvoie-la dans le résultat ou laisse-la dans une notification avec `emit('debug', { … })` : les deux arrivent dans le reçu **si l’opération se termine bien**. Si elle échoue, le reçu ne contient que l’erreur : pour sortir une valeur d’une opération qui échoue, passe-la dans l’échec lui-même, `fail('debug', { valor })`, et elle arrive dans `receipt.detail` (si elle est petite : depuis la version 5 du protocole l’erreur et son détail consomment aussi du calcul, et s’il n’en reste pas assez l’opération échoue avec `out_of_gas` et le détail est perdu).
- **Pour appeler une opération sans page** : `webchain call <identificador> <operación> '<datos en JSON>'` affiche le résultat, ou seulement le code de l’erreur si l’opération est rejetée (pas le `detail`, ni les notifications : celles-ci se voient dans le Registre ou sur la route `tx/<huella>` de l’API). Il faut publier avant ; il n’y a aucun moyen d’exécuter la logique sans la publier. `webchain call` ne peut pas joindre de paiement : `ctx.value` ne se teste que depuis la page ou depuis un script.
- **Chaque opération reste dans le Registre** du site, avec son reçu.

### `fail(mensaje)`

Rejette l’opération. La fonction s’arrête, **rien de ce qu’elle aurait écrit n’est conservé**, et le texte arrive à la page dans `receipt.error`.

```js
if (db.get('by:' + ctx.sender)) fail('esta wallet ya ha firmado el libro');
```

Tu peux passer une phrase, comme ci-dessus, ou un code stable avec des données : `fail('too_long', { max: 500 })`. Si le premier argument est un identifiant en minuscules (lettres, chiffres et `_`), il arrive comme `receipt.error` et les données, qui doivent être un objet, comme `receipt.detail` ; ta page peut ainsi le traduire. Un message de plus de 300 caractères est tronqué.

`fail` est une exception JavaScript ordinaire. Si tu l’entoures d’un `try { … } catch {}`, l’opération continue et peut se terminer correctement. Il en va de même pour les erreurs `foreign_store` et `bad_key`. Ne capture pas ce que tu ne comptes pas traiter.

### `pay(to, amount)`

Envoie des jetons **du solde de l’application** à un portefeuille ou à une autre application. `amount` est en unités et doit être un entier positif. Échoue si l’application n’en a pas assez.

`pay` ne vérifie que la forme du destinataire, pas que cette application existe : un paiement vers un identifiant mal copié est perdu. Il accepte le montant sous forme de texte (`"5"`). Et une application ne reçoit des jetons que par un paiement joint ou par le `pay` d’une autre application : un envoi normal vers une application est rejeté avec `bad_recipient`.

### `balanceOf(account)`

Le solde, en unités, d’un portefeuille ou d’une application. Sans argument, celui de ton application.

### `emit(type, data)`

Laisse une notification publique dans le reçu de l’opération. Ne modifie pas l’espace de données. Sert à ce que quiconque consulte le registre voie ce qui s’est passé. Une opération peut émettre jusqu’à 64 notifications de 1 024 caractères au plus chacune. Dépasser l’une ou l’autre des deux limites donne la même erreur, `too_many_events`. Si `data` contient un champ `type`, il écrase le premier argument. Le type `move` est réservé au réseau.

## Espaces de données

Chaque application naît avec un espace de données à elle : une liste de paires clé–valeur que conservent tous les nœuds. N’importe qui peut le lire ; seule ta logique peut y écrire.

**Ce n’est pas une base de données avec des requêtes.** Depuis la page, on ne peut demander qu’une clé exacte, ou toutes les clés qui commencent par un même préfixe, par ordre alphabétique. C’est pourquoi les questions que ta page aura besoin de poser se décident au moment de choisir les noms des clés :

```
count                       une valeur isolée
post:00000042               nombres complétés par des zéros, pour que la liste sorte dans l’ordre
comment:00000042:00000003   imbriqué : les commentaires de l’entrée 42 commencent par "comment:00000042:"
member:w3f9a…               une entrée par portefeuille
vote:7:w3f9a…               « ce portefeuille l’a-t-il déjà fait ? » en une seule lecture
```

Deux règles pratiques. Comme l’ordre est alphabétique, complète les nombres par des zéros : sinon, « 10 » passe avant « 9 ». Et si tu as besoin d’atteindre la même donnée par deux chemins, conserve deux clés dans la même opération.

**Espaces de données supplémentaires.** Tu peux créer des espaces de données partagés entre plusieurs de tes applications (selon les règles actuelles, jusqu’à 8 applications par espace et 8 espaces par application) avec l’opération `store_create` ; depuis le terminal, `webchain store-create <app> [<app>…]`. Cela se paie en plus des frais : en ce moment, {{tokens:storeCreate}}. Ils apparaissent dans `ctx.stores`.

**Lire l’état du réseau.** Ta logique peut **lire** (pas écrire) l’espace de données du réseau lui-même, en passant `'root'` comme espace. Une application peut ainsi, par exemple, laisser voter selon le stake. Le blog d’actualités du dépôt (`examples/blog`) le fait ainsi :

```js
const root = (key) => db.get(key, 'root');
const power = (wallet) => root('staked:' + wallet) ?? 0;   // ce que ce portefeuille a en stake
const totalStake = () => root('staked_total') ?? 0;
```

Garde à l’esprit que les noms de ces clés sont un détail interne des règles du réseau, et que de nouvelles règles pourraient les changer.

## Identité et permissions

Un site traditionnel décide qui peut faire quoi à partir d’une session. Ici, le réseau garantit un seul fait, de façon absolue : quel portefeuille a signé. Toutes les permissions découlent de la comparaison de cette donnée avec d’autres que ta logique connaît.

- **À qui appartient chaque chose :** conserve `ctx.sender` à côté de chaque donnée que quelqu’un crée.
- **Actions de l’administrateur :** compare `ctx.sender` à `ctx.owner`.

  ```js
  if (ctx.sender !== ctx.owner) fail('Only the publisher can open a poll.');
  ```

- **Que chacun ne touche qu’à ce qui est à lui :** le plus robuste est que le portefeuille fasse partie de la clé. Il n’y a rien à vérifier : personne ne peut construire la clé d’un autre.

  ```js
  const key = (wallet, id) => 'note:' + wallet + ':' + String(id).padStart(6, '0');
  db.set(key(ctx.sender, id), { text: text.trim(), updated: ctx.time });
  ```

- **Rien de secret.** L’espace de données est public. N’y conserve ni mots de passe, ni clés, ni données personnelles. Sur les données personnelles, voir [Données à caractère personnel](16-datos-personales.md).

La page peut demander au visiteur quel portefeuille il utilise (`wc.account()`), mais c’est ce que la personne dit, non quelque chose qu’elle a prouvé. Cela sert à personnaliser l’affichage, pas à protéger quoi que ce soit. Les vraies permissions se vérifient dans la logique.

## Paiements

Une opération peut porter des jetons joints. L’ordre est le suivant :

1. Celui qui signe voit le montant dans la fenêtre de son portefeuille, en évidence, avant de signer.
2. Le réseau déplace ce montant vers le solde de ton application **avant** d’exécuter ta logique.
3. Ta logique le voit dans `ctx.value` et décide.
4. Si ta logique rejette l’opération (ou échoue pour quelque raison que ce soit), **le paiement n’a pas lieu**. Il n’existe pas de « encaissé mais non livré ».
5. Si elle l’accepte, le paiement reste dans le solde de l’application jusqu’à ce que ta logique l’envoie avec `pay`.

Un club avec droit d’entrée (c’est `examples/club/logic.js`, qui est testé sur le réseau à plusieurs nœuds du projet) :

```js
const PRICE = 2_000_000; // 2 jetons, en unités minimales

export function join({ name }) {
  if (db.get('member:' + ctx.sender)) fail('Ya eres socio.');
  if (ctx.value < PRICE) fail('La cuota son 2 tokens.');
  pay(ctx.owner, ctx.value); // le droit d’entrée va au portefeuille de celui qui a publié l’app
  const n = (db.get('count') ?? 0) + 1;
  db.set('count', n);
  db.set('member:' + ctx.sender, { n, name: String(name ?? '').slice(0, 30) || 'socio', since: ctx.time });
  return { member: n };
}
```

Ce que tu n’envoies pas avec `pay` reste dans l’application. Ce peut être exactement ce que tu veux : une boutique qui retient le paiement jusqu’à ce que le vendeur confirme l’expédition, ou le rend.

Un paiement d’une application à une autre ne fait que créditer son solde : il n’exécute rien dans l’autre.

## Déterminisme : ce que l’on ne peut pas utiliser

Tous les validateurs doivent obtenir exactement le même résultat chacun de son côté. Pour le garantir, ta logique tourne dans un interpréteur JavaScript fermé, identique sur tous les nœuds, dont on a retiré tout ce qui pourrait donner un résultat différent sur chaque machine.

- **Il n’y a pas de réseau.** `fetch` n’existe pas. Si tu as besoin d’une donnée extérieure (un prix, un résultat), quelqu’un doit l’écrire dans l’espace de données par une opération signée.
- **Il n’y a ni fichiers, ni minuteries, ni modules.**

- **Il manque des choses qu’un navigateur possède :** il n’y a ni `Intl`, ni `TextEncoder`, ni `crypto`, ni `URL`, ni `atob`. `toLocaleString()` existe, mais sans données de langue : elle renvoie le nombre sans mise en forme.
- **Il n’y a pas d’horloge propre.** `Date.now()` et `new Date()` renvoient l’heure du bloc, la même que `ctx.time`. Elle avance de bloc en bloc, non de façon continue. Le fuseau horaire est toujours UTC.
- **Il n’y a pas de véritable hasard.** `Math.random()` fonctionne, mais sa graine vient du bloc : tous les validateurs obtiennent la même séquence. Pire : la graine est calculée à partir du bloc précédent et de l’opération elle-même, de sorte que **celui qui envoie l’opération peut calculer le résultat à l’avance** et choisir quand et comment l’envoyer ; celui qui propose le bloc peut en outre la retarder. Cela convient pour un jeu sans enjeu ; cela ne convient pas quand quelqu’un a intérêt au résultat.
- **Une opération s’applique en entier ou ne s’applique pas.** Si la fonction appelle `fail`, lève une erreur ou épuise son calcul, aucun de ses changements n’est conservé et aucun paiement n’a lieu.

## Limites et coûts

Il y a deux sortes de limites. Celles qui sont des **réglages du réseau** apparaissent ici avec leur valeur d’aujourd’hui et peuvent changer par vote. Les autres sont fixées par le programme.

### Le calcul

Chaque opération dispose d’un maximum d’unités de calcul (en ce moment, {{param:gasLimit}}). Si elle les épuise, elle échoue avec `out_of_gas`. La façon dont elles sont consommées est fixée par le programme :

| Quoi | Unités |
| --- | --- |
| `db.get`, `balanceOf` | 5 chacune |
| `db.del` | 5, plus une par caractère de la clé complète (depuis la version 5 du protocole ; avant, 5) |
| `db.set` | 5, plus une par caractère de la clé complète (identifiant de l’espace de données compris) et de la valeur écrite en JSON |
| `emit` | 5, plus une par caractère de la notification |
| `pay` | 200 |
| Le travail de l’interpréteur | 250 par tranche de traitement (quelques milliers d’instructions) |
| Chercher dans des textes (`indexOf`, `includes`, `split`, `replace`, `match`…) | En plus, selon la taille du texte et de ce qui est cherché |
| `return …`, `fail(código, detalle)` | Une par octet de ce qui reste dans le reçu (depuis la version 5 du protocole ; avant, rien). S’il ne reste pas de calcul pour le payer, l’opération échoue avec `out_of_gas` et le détail est perdu |

La conséquence pour la conception est claire : **conserve et renvoie peu à chaque opération**. Une opération ne peut pas écrire, au total, plus de caractères que la limite ne compte d’unités (en ce moment, {{param:gasLimit}}), moins ce qu’elle dépense pour le reste. N’accumule pas une liste dans une seule clé (la réécrire coûterait chaque fois plus) et répartis ce qui est gros sur plusieurs opérations.

### Les frais que paie celui qui signe

```
frais  = frais de base + calcul utilisé × prix du calcul + taille
taille = Ko qu’occupe l’opération (arrondis au Ko supérieur) × prix par Ko
```

Aujourd’hui : la base est de {{tokens:baseFee}}, chaque unité de calcul coûte {{tokens:gasPrice}} et chaque Ko d’opération, {{tokens:storagePerKb}} (depuis la version 5 du protocole ; le même prix que le zip). La taille est celle de l’opération entière telle qu’elle est signée : le nom de la fonction, les données que tu lui passes et la signature, en octets. Elle ne dépend pas de ce que fait ta logique et n’est pas prise sur sa limite de calcul. Tout est prélevé **aussi quand ta logique rejette** l’opération, parce que les validateurs ont fait le travail et que l’opération est restée dans le registre. C’est pourquoi il vaut mieux vérifier dans la page ce qui est évident (champs vides, textes longs) avant de demander la signature, et ne pas envoyer à chaque opération plus de données qu’il n’en faut.

Celui qui signe a besoin de solde pour le pire cas (la base, la limite de calcul entière et la taille), même si, du calcul, il ne paie que ce qui est utilisé.

### Autres limites fixées par le programme

| Limite | Valeur |
| --- | --- |
| Longueur d’une clé | 256 caractères |
| Taille d’une valeur | 64 Ko |
| Taille du résultat d’une fonction | 16 Ko (et ce que permet le calcul : depuis la version 5 du protocole, une unité par octet) |
| Notifications par opération | 64, de 1 024 caractères |
| Une opération entière, avec ses données et sa signature (sans compter le zip) | 32 Ko (32 768 octets depuis la version 5 du protocole ; avant, des caractères) |
| Niveaux d’imbrication dans les données d’entrée et dans le résultat | 32 |
| Mémoire | Une allocation isolée de plus de 1 Mo échoue avec le texte `out of memory` ; si l’interpréteur grossit au-delà de 64 Mo, l’opération échoue avec `out_of_memory` (une telle opération est en général aussi trop lente : voir la défense de temps, ci-dessous) |
| Opérations d’un même portefeuille en attente de confirmation | 16 |
| Opérations par bloc | 100 |

Il y a en outre une défense qui n’est pas une règle du réseau mais de chaque nœud : si une opération de ton application met trop de temps réel à s’exécuter, le nœud qui propose ne l’inclut pas et écarte ton application quelques minutes. Cette opération n’est pas confirmée (celui qui l’a envoyée reçoit `pending`), et les suivantes de ton application reçoivent `too_slow` sur ce nœud pendant ce laps de temps.

## Logique en plusieurs fichiers

```
my-app/
  logic/
    00-helpers.js     ← réunis par ordre alphabétique
    orders.js
    catalogue.js
```

Seuls comptent les `.js` qui se trouvent directement dans `logic/`, pas dans des sous-dossiers. S’il y a aussi un `logic.js` à la racine, il est réuni avec eux.

## Publier une nouvelle version de la logique

Une nouvelle version remplace la page et la logique et **laisse l’espace de données intact**. Il n’y a pas d’étape de migration : ce qu’a conservé la version précédente est toujours là sous la forme qu’il avait, et la nouvelle logique doit savoir le lire. Le schéma habituel consiste à convertir chaque donnée la première fois qu’on y touche. (Ce fragment vient du guide du site ; à la différence des précédents, il ne fait pas partie des tests automatiques du projet.)

```js
// A new version keeps the same data. Read old shapes and write the new one as you go.
export function rename({ name }) {
  const me = db.get('member:' + ctx.sender);
  if (!me) fail('You are not a member.');
  const v2 = typeof me === 'number' ? { since: me, name: '' } : me;      // version 1 stored just a date
  db.set('member:' + ctx.sender, { ...v2, name: String(name).slice(0, 40) });
}
```

Une limite connue qui touche qui utilise ton application : une opération ne fixe pas la version du code auquel elle s’adresse. Le titulaire d’une application peut changer le code entre le moment où quelqu’un prépare une opération et celui où elle est exécutée.

**Suivant :** [Le site, la signature et l’API](22-la-web-y-la-api.md)

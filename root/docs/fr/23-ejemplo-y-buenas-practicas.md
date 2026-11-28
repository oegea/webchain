# Un exemple complet, erreurs fréquentes et liste de vérification

**À qui s’adresse cette page :** à qui a déjà lu comment fonctionne une application et veut en voir une en entier, du début à la fin, avant d’écrire la sienne.

**Ce qu’il vaut mieux avoir lu avant :** [Le modèle](20-desarrolladores.md), [La logique](21-la-logica.md) et [Le site, la signature et l’API](22-la-web-y-la-api.md).

## Un livre d’or, en entier

C’est l’application `examples/guestbook` du dépôt, telle quelle. La batterie de tests du projet la publie sur un réseau réel de quatre nœuds, lui donne un nom et vérifie que tous les nœuds la servent de la même façon.

Elle fait une seule chose : chaque portefeuille peut laisser une signature, une seule fois.

### `app.json`

```json
{
  "title": "Libro de visitas",
  "description": "Deja tu firma. Una por wallet, y queda para siempre.",
  "icon": "icon.svg",
  "color": "#4f46e5"
}
```

C’est la fiche sous laquelle l’application apparaît dans l’annuaire et dans la fenêtre de signature. `icon.svg` est un fichier du dossier comme les autres.

Une remarque sur la description : « queda para siempre » (« cela reste pour toujours ») est ce que dit cet exemple, mais ce n’est pas exact. Ceux qui ont du stake peuvent retirer ou effacer une donnée. Quand tu écriras la tienne, ne promets pas la permanence.

### `logic.js`

```js
// Logique du livre d’or. Tous les validateurs l’exécutent à chaque signature ;
// si elle lève une erreur, rien n’est écrit. ctx.sender est le portefeuille qui signe.
export function sign({ name, msg }) {
  if (typeof msg !== 'string' || !msg.trim()) fail('el mensaje no puede estar vacío');
  if (msg.length > 280) fail('mensaje demasiado largo (máx. 280)');
  if (db.get('by:' + ctx.sender)) fail('esta wallet ya ha firmado el libro');
  const n = (db.get('count') ?? 0) + 1;
  db.set('count', n);
  db.set('entry:' + String(n).padStart(8, '0'), { name: String(name ?? 'anónimo').slice(0, 40), msg: msg.trim(), wallet: ctx.sender, time: ctx.time });
  db.set('by:' + ctx.sender, n);
  return { entry: n };
}
```

Ligne par ligne :

- **Les deux premières vérifications** valident le type et la taille de ce qui arrive. Les données viennent de l’extérieur et peuvent être n’importe quoi ; la page limite aussi la longueur, mais la page, n’importe qui peut la modifier. La vraie barrière est celle-ci.
- **`db.get('by:' + ctx.sender)`** répond à « ce portefeuille a-t-il déjà signé ? » en une seule lecture, parce que le portefeuille fait partie de la clé. Il n’y a rien à parcourir.
- **`count`** est le compteur. Comme la logique ne peut pas lister les clés, elle tient le compte dans une clé à part.
- **`'entry:' + String(n).padStart(8, '0')`** complète le nombre par des zéros pour que la liste sorte dans l’ordre : `entry:00000001`, `entry:00000002`…
- **`String(name ?? 'anónimo').slice(0, 40)`** accepte qu’il n’y ait pas de nom et le tronque.
- **`time: ctx.time`** conserve l’heure du bloc. Il n’y a pas d’autre horloge.
- **`return { entry: n }`** arrive à la page dans `receipt.result`.

Au total, elle écrit trois petites clés : très en dessous de la limite de calcul.

### `index.html`

```html
<!doctype html>
<html lang="es">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Libro de visitas</title>
<link rel="icon" href="data:,">
<style>
  body { font: 16px/1.5 system-ui, sans-serif; max-width: 560px; margin: 48px auto; padding: 0 16px; color: #16181d; background: #f6f7f9; }
  form { display: flex; gap: 8px; flex-wrap: wrap; }
  input { flex: 1; min-width: 140px; padding: 10px 12px; border: 1px solid #d0d5dd; border-radius: 8px; font: inherit; }
  button { padding: 10px 16px; border: 0; border-radius: 8px; background: #4f46e5; color: #fff; font: inherit; cursor: pointer; }
  ul { list-style: none; padding: 0; }
  li { background: #fff; border: 1px solid #e4e7ec; border-radius: 8px; padding: 10px 12px; margin: 8px 0; }
  small { color: #667085; display: block; }
  #status { color: #667085; min-height: 1.5em; }
</style>
<h1>Libro de visitas</h1>
<p>Esta web se ejecuta en tu navegador, aislada de tu wallet. Cada firma es una escritura validada por la red: una por wallet.</p>
<form id="form">
  <input name="name" placeholder="Tu nombre" maxlength="40">
  <input name="msg" placeholder="Mensaje" maxlength="280" required>
  <button>Firmar</button>
</form>
<p id="status"></p>
<ul id="list"></ul>
<script type="module">
  import * as wc from '/_/client.js';

  const $ = (id) => document.getElementById(id);

  async function load() {
    const items = await wc.list('entry:');
    $('list').replaceChildren(...items.reverse().map(({ value }) => {
      const li = document.createElement('li');
      const who = document.createElement('small');
      li.textContent = value.msg;
      who.textContent = `${value.name} · ${new Date(value.time).toLocaleString('es-ES')} · ${value.wallet.slice(0, 10)}…`;
      li.append(who);
      return li;
    }));
    if (!items.length) $('list').innerHTML = '<li>Aún no hay firmas.</li>';
  }

  $('form').onsubmit = async (ev) => {
    ev.preventDefault();
    const data = Object.fromEntries(new FormData(ev.target));
    $('status').textContent = 'Confirma la firma en la ventana de tu wallet…';
    try {
      const receipt = await wc.request('sign', data); // la logique (logic.js) décide si elle est acceptée
      if (!receipt.ok) throw new Error(receipt.error);
      ev.target.reset();
      $('status').textContent = 'Firmado.';
      load();
    } catch (e) {
      $('status').textContent = 'No se pudo firmar: ' + e.message;
    }
  };

  load();
</script>
</html>
```

Ce qu’il faut regarder :

- **Tout est dans un seul fichier** : les styles et le script sont à l’intérieur. Ils pourraient être dans des fichiers séparés du même dossier ; ce que la page ne peut pas faire, c’est charger quoi que ce soit d’extérieur au réseau.
- **`import * as wc from '/_/client.js'`** est le seul chemin qui commence par `/` : c’est la bibliothèque que sert le nœud.
- **`load()`** lit avec `wc.list('entry:')`. C’est gratuit et cela fonctionne sans portefeuille.
- **Les données sont insérées avec `textContent`**, jamais comme HTML. Le seul `innerHTML` est un texte fixe écrit par l’auteur.
- **`wc.request('sign', data)`** est appelé directement depuis l’envoi du formulaire, qui est une action de l’utilisateur : ainsi le navigateur laisse ouvrir la fenêtre.
- **`if (!receipt.ok) throw new Error(receipt.error)`** : le texte que la logique a passé à `fail` arrive dans `receipt.error`.
- **Le `catch`** recueille aussi le cas où la personne ferme la fenêtre ou celui où le navigateur la bloque.

**L’exemple du dépôt ne respecte pas un point de la liste de vérification de la fin : il ne traite pas les entrées retirées.** Si tu copies l’exemple, remplace `load()` par cette version, qui le fait. C’est une correction écrite pour ce guide : elle n’est ni dans le dépôt ni dans ses tests.

```js
  async function load() {
    const items = await wc.list('entry:');
    $('list').replaceChildren(...items.reverse().map(({ value, hidden }) => {
      const li = document.createElement('li');
      if (hidden || !value) { li.textContent = '(retirado)'; return li; }
      const who = document.createElement('small');
      li.textContent = value.msg;
      who.textContent = `${value.name} · ${new Date(value.time).toLocaleString('es-ES')} · ${value.wallet.slice(0, 10)}…`;
      li.append(who);
      return li;
    }));
    if (!items.length) $('list').innerHTML = '<li>Aún no hay firmas.</li>';
  }
```

**Deux autres choses que l’exemple d’origine ne fait pas :**

- **Il ne traite pas les entrées retirées.** Si ceux qui ont du stake retirent une signature, elle arrivera avec `value: null` et `value.msg` donnera une erreur. Ce qu’il faut faire, c’est vérifier `hidden` avant, comme expliqué dans [Le site, la signature et l’API](22-la-web-y-la-api.md).
- **Il ne lit que les 200 premières entrées** (la limite par défaut de `wc.list`). Avec plus de signatures, il faudrait en demander davantage ou paginer avec des préfixes.

### La publier

```sh
webchain deploy examples/guestbook
webchain name rent guestbook --days 30 --auto
webchain name point guestbook s1f…        # l’identifiant affiché par deploy
```

Et elle s’ouvre à `nodo/guestbook/`.

## Erreurs fréquentes

Les erreurs d’envoi (`bad_tx`, `cannot_pay_fee`, `bad_nonce`…), la personne les voit dans la fenêtre du portefeuille si tu utilises `wc.request` ; ta page ne reçoit que le reçu, `cancelled`, `not_signed`, `popup_blocked` ou `root_not_allowed`. Elles t’arrivent sous forme d’exception si tu utilises l’API, `node.call` ou le terminal.

**La fenêtre du portefeuille ne s’ouvre pas (`popup_blocked`).** `wc.request` n’a pas été appelé directement depuis un clic. Cela arrive d’ordinaire quand on attend d’abord une autre opération (`await` d’autre chose). Appelle d’abord `wc.request` et fais le reste ensuite.

**Toutes les opérations échouent avec `unsupported keyword: export`** (ou une autre erreur de syntaxe). Il y a dans la logique un `export` qui n’est pas `export function nombre(…)` en début de ligne et sans indentation (`export const`, `export async function`, `export default`), ou un `import`. La publication ne le détecte pas : le zip est publié et facturé, et ensuite tout échoue. Teste toujours une opération après avoir publié.

**`no_method`.** La logique n’a pas d’`export function` portant ce nom.

**`bad_tx` en demandant une opération.** Le nom de l’opération ne commence pas par une minuscule, ou commence par `_` : le nœud la rejette avant de l’exécuter.

**`async_logic`.** La fonction a renvoyé une promesse. La logique est synchrone.

**`out_of_gas`.** L’opération conserve trop d’un coup, ou parcourt ou réécrit une longue liste. Le plus courant est une liste qui grossit dans une seule clé : chaque opération la réécrit en entier et cela coûte chaque fois plus. Utilise une clé par élément. Cela arrive aussi si l’opération renvoie beaucoup : depuis la version 5 du protocole, le résultat consomme une unité de calcul par octet.

**La liste sort dans le désordre.** Les nombres des clés ne sont pas complétés par des zéros.

**Un chemin ne se charge pas.** Il commence par `/` et pointe vers le nœud au lieu de ton application. Utilise des chemins relatifs.

**Une image, une police ou un script externe ne se charge pas.** La page ne peut parler qu’au nœud. Mets-le dans le dossier.

**`localStorage` échoue.** Il n’est pas disponible : la page tourne isolée. Conserve dans l’espace de données du réseau ce qui doit durer, et en mémoire le reste.

**« J’ai encaissé et je n’ai pas livré ».** Cela ne peut pas se produire à l’intérieur d’une opération : l’encaissement et la livraison sont la même opération, et si la logique rejette, le paiement n’a pas lieu. Ce qui peut se produire, en revanche, c’est que ta logique accepte le paiement et **oublie de l’envoyer** avec `pay` : il reste alors dans le solde de l’application. Écris une opération pour que le titulaire puisse le sortir.

**La personne appuie sur « Ne pas signer » ou ferme la fenêtre.** `wc.request` rejette avec `not_signed` ou avec `cancelled`. Cela signifie presque toujours qu’il ne s’est rien passé sur le réseau, et le mieux est en général de n’afficher aucune erreur. Il y a une exception : si la personne a signé et que le nœud n’a pas confirmé en 20 secondes, la fenêtre montre l’erreur et reste ouverte ; à sa fermeture, ta page reçoit `cancelled`, mais l’opération a déjà été envoyée et peut être confirmée plus tard. Après un `cancelled`, relis les données avant de considérer que rien n’a été fait.

**`cannot_pay_fee` avec un solde « suffisant ».** Il faut du solde pour le pire cas des frais (avec la taille de l’opération), plus le paiement joint, même si l’on prélève moins ensuite. `detail.need` dit combien.

**`bad_nonce`.** Deux opérations du même portefeuille se sont croisées. Réessaie.

**La donnée que j’ai écrite n’apparaît pas.** Regarde `receipt.ok`. Une opération échouée renvoie aussi un reçu.

**Ma nouvelle logique ne comprend pas les anciennes données.** Publier une version ne migre rien. Lis les anciennes formes et convertis-les quand tu y touches.

## Bonnes pratiques de sécurité

**Dans la logique :**

- **Valide tout ce qui entre** : type, taille et plage, dans chaque fonction. C’est la seule barrière que personne ne peut contourner.
- **Les permissions, avec `ctx.sender`.** Jamais avec une donnée envoyée par la page.
- **Mets le portefeuille dans la clé** quand une donnée appartient à une personne. Il est plus difficile de se tromper qu’en vérifiant après coup.
- **Rien de secret dans l’espace de données.** Il est public, et les données de chaque opération le sont aussi.
- **Borne tout ce qui grandit.** Un maximum d’éléments par portefeuille, une taille maximale par texte. Ce qu’une personne peut faire grossir sans limite, quelqu’un s’en servira pour que les opérations des autres se retrouvent à court de calcul. Ne fais jamais de boucle sur une collection dont un autre décide la taille.
- **Si tu fais payer, vérifie `ctx.value`** par rapport au prix dans la logique, et décide ce qui se passe s’il arrive trop.
- **N’utilise pas `Math.random()` là où il y a un enjeu.** Celui qui signe l’opération peut calculer le résultat avant de l’envoyer.
- **Mets un frein à ce qui peut se répéter.** Les frais freinent déjà, mais ils sont faibles aujourd’hui. Un paiement joint minimal ou un temps d’attente par portefeuille aident.
- **Donne au titulaire un moyen d’enlever du contenu de son application.** C’est la meilleure façon de ne pas dépendre d’un vote du réseau.

**Dans la page :**

- **Insère toujours comme texte** (`textContent`), jamais comme HTML. Ce que tu lis a été écrit par des inconnus.
- **Tolère les entrées avec `hidden: true` et `value: null`.**
- **Ne demande ni les 24 mots ni le mot de passe.** Ta page n’en a besoin pour rien : la signature se fait dans la fenêtre du portefeuille. Une application qui les demande essaie de les voler.
- **Vérifie ce qui est évident avant de demander la signature**, pour ne pas faire payer des frais pour une opération qui va échouer.

**À la publication :**

- **Utilise un portefeuille dédié** pour publier, avec peu de solde, distinct de celui qui garde tes jetons.
- **Garde bien sa clé.** Qui la détient peut publier une nouvelle version de ton application, avec une autre logique, et déplacer le solde que l’application détient.
- **Rappelle-toi que tes utilisateurs te font confiance.** Le code est public et n’importe qui peut le lire, mais tu peux le changer quand tu veux. Dis-le si ton application gère des paiements.

## Liste de vérification avant de publier

- Chaque fonction vérifie le type et la taille de toutes les données qu’elle reçoit.
- Toute permission est vérifiée dans la logique avec `ctx.sender`.
- Rien de secret ni de personnel n’est conservé.
- La page insère les données comme texte et tolère les entrées retirées.
- Aucune opération ne conserve beaucoup, et aucune liste ne grossit dans une seule clé.
- Si l’application fait payer, tu as testé le cas où la logique rejette et tu as vu que le paiement n’a pas lieu.
- Aucun chiffre de réglage du réseau n’est écrit en dur : ils sont lus depuis `wc.status()`.
- Elle contient un `app.json` avec titre, description et icône.
- Tu l’as testée sur un réseau local avant de la publier sur le réseau en service.

**Suivant :** [Installer et maintenir un nœud](24-operar-un-nodo.md)

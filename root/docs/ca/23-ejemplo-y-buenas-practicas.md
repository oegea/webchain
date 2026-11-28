# Un exemple complet, errors freqüents i llista de comprovació

**Per a qui és:** per a qui ja ha llegit com funciona una aplicació i vol veure-la sencera, de principi a fi, abans d’escriure la seva.

**Què convé haver llegit abans:** [El model](20-desarrolladores.md), [La lògica](21-la-logica.md) i [La web, la signatura i l’API](22-la-web-y-la-api.md).

## Un llibre de visites, sencer

És l’aplicació `examples/guestbook` del repositori, tal qual. La bateria de proves del projecte la publica en una xarxa real de quatre nodes, li posa un nom i comprova que tots els nodes la serveixen igual.

Fa una sola cosa: cada wallet hi pot deixar una signatura, una única vegada.

### `app.json`

```json
{
  "title": "Libro de visitas",
  "description": "Deja tu firma. Una por wallet, y queda para siempre.",
  "icon": "icon.svg",
  "color": "#4f46e5"
}
```

És la fitxa amb què l’aplicació apareix al directori i a la finestra de signatura. `icon.svg` és un fitxer més de la carpeta.

Un apunt sobre la descripció: «queda para siempre» (queda per sempre) és el que diu aquest exemple, però no és exacte. Els qui tenen stake poden retirar o esborrar una dada. Quan escriguis la teva, no prometis permanència.

### `logic.js`

```js
// Lògica del llibre de visites. L’executen tots els validadors amb cada signatura;
// si llança un error, no s’escriu res. ctx.sender és la wallet que signa.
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

Línia a línia:

- **Les dues primeres comprovacions** validen el tipus i la mida del que arriba. Les dades venen de fora i poden ser qualsevol cosa; la pàgina també en limita la longitud, però la pàgina la pot modificar qualsevol. La barrera de debò és aquesta.
- **`db.get('by:' + ctx.sender)`** respon a «aquesta wallet ja ha signat?» amb una sola lectura, perquè la wallet forma part de la clau. No cal recórrer res.
- **`count`** és el comptador. Com que la lògica no pot llistar claus, porta el compte en una clau a part.
- **`'entry:' + String(n).padStart(8, '0')`** emplena el número amb zeros perquè la llista surti en ordre: `entry:00000001`, `entry:00000002`…
- **`String(name ?? 'anónimo').slice(0, 40)`** accepta que no vingui nom i el retalla.
- **`time: ctx.time`** desa l’hora del bloc. No hi ha cap altre rellotge.
- **`return { entry: n }`** arriba a la pàgina a `receipt.result`.

En total escriu tres claus petites: molt per sota del topall de còmput.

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
      const receipt = await wc.request('sign', data); // la lògica (logic.js) decideix si s’accepta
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

El que cal mirar:

- **Tot és en un fitxer**: estils i script van a dins. Podrien anar en fitxers a part de la mateixa carpeta; el que la pàgina no pot fer és carregar res de fora de la xarxa.
- **`import * as wc from '/_/client.js'`** és l’única ruta que comença per `/`: és la llibreria que serveix el node.
- **`load()`** llegeix amb `wc.list('entry:')`. És gratis i funciona sense wallet.
- **Les dades s’insereixen amb `textContent`**, mai com a HTML. L’únic `innerHTML` és un text fix escrit per l’autor.
- **`wc.request('sign', data)`** es crida directament des de l’enviament del formulari, que és una acció de l’usuari: així el navegador deixa obrir la finestra.
- **`if (!receipt.ok) throw new Error(receipt.error)`**: el text que la lògica va passar a `fail` arriba a `receipt.error`.
- **El `catch`** recull també que la persona tanqui la finestra o que el navegador la bloquegi.

**L’exemple del repositori no compleix un punt de la llista de comprovació del final: no tracta les entrades retirades.** Si copies l’exemple, substitueix `load()` per aquesta versió, que sí que ho fa. És una correcció escrita per a aquesta guia: no és al repositori ni a les seves proves.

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

**Dues coses més que l’exemple original no fa:**

- **No tracta les entrades retirades.** Si els qui tenen stake retiren una signatura, arribarà amb `value: null` i `value.msg` donarà un error. El que és correcte és comprovar `hidden` abans, com s’explica a [La web, la signatura i l’API](22-la-web-y-la-api.md).
- **Només llegeix les primeres 200 entrades** (el límit per defecte de `wc.list`). Amb més signatures caldria demanar-ne més o paginar amb prefixos.

### Publicar-la

```sh
webchain deploy examples/guestbook
webchain name rent guestbook --days 30 --auto
webchain name point guestbook s1f…        # l’identificador que ha imprès deploy
```

I s’obre a `nodo/guestbook/`.

## Errors freqüents

Els errors d’enviament (`bad_tx`, `cannot_pay_fee`, `bad_nonce`…) els veu la persona a la finestra de la wallet si fas servir `wc.request`; la teva pàgina només rep el rebut, `cancelled`, `not_signed`, `popup_blocked` o `root_not_allowed`. T’arriben com a excepció si fas servir l’API, `node.call` o el terminal.

**La finestra de la wallet no s’obre (`popup_blocked`).** `wc.request` no s’ha cridat directament des d’un clic. Sol passar quan abans s’espera una altra operació (`await` d’una altra cosa). Crida primer `wc.request` i fes la resta després.

**Totes les operacions fallen amb `unsupported keyword: export`** (o un altre error de sintaxi). Hi ha a la lògica un `export` que no és `export function nombre(…)` al principi d’una línia i sense sagnat (`export const`, `export async function`, `export default`), o un `import`. Publicar no ho detecta: el zip es publica i es cobra, i després falla tot. Prova sempre una operació després de publicar.

**`no_method`.** La lògica no té cap `export function` amb aquest nom.

**`bad_tx` en demanar una operació.** El nom de l’operació no comença per minúscula, o comença per `_`: el node la rebutja abans d’executar-la.

**`async_logic`.** La funció ha retornat una promesa. La lògica és síncrona.

**`out_of_gas`.** L’operació desa massa d’un cop, o recorre o reescriu una llista llarga. El més habitual és una llista que creix dins d’una sola clau: cada operació la reescriu sencera i cada vegada costa més. Fes servir una clau per element. També passa si l’operació retorna molt: des de la versió 5 del protocol, el resultat consumeix una unitat de còmput per byte.

**La llista surt desordenada.** Els números de les claus no estan emplenats amb zeros.

**Una ruta no carrega.** Comença per `/` i apunta al node en comptes de a la teva aplicació. Fes servir rutes relatives.

**Una imatge, una font o un script extern no carrega.** La pàgina només pot parlar amb el node. Posa’l a la carpeta.

**`localStorage` falla.** No està disponible: la pàgina corre aïllada. Desa al magatzem de la xarxa el que hagi de durar, i en memòria la resta.

**«He cobrat i no he lliurat».** No pot passar dins d’una operació: cobrament i lliurament són la mateixa operació, i si la lògica rebutja, el pagament no es fa. El que sí que pot passar és que la teva lògica accepti el pagament i **s’oblidi d’enviar-lo** amb `pay`: aleshores es queda al saldo de l’aplicació. Escriu una operació perquè el titular el pugui treure.

**La persona prem «No signis» o tanca la finestra.** `wc.request` rebutja amb `not_signed` o amb `cancelled`. Gairebé sempre vol dir que no ha passat res a la xarxa, i el més normal és no mostrar cap error. Hi ha una excepció: si la persona ha signat i el node no ha confirmat en 20 segons, la finestra ensenya l’error i continua oberta; en tancar-la la teva pàgina rep `cancelled`, però l’operació ja s’ha enviat i es pot confirmar després. Després d’un `cancelled`, torna a llegir les dades abans de donar res per no fet.

**`cannot_pay_fee` amb saldo «suficient».** Cal saldo per al cas pitjor de la comissió (amb la mida de l’operació), més el pagament adjunt, encara que després es cobri menys. `detail.need` diu quant.

**`bad_nonce`.** Dues operacions de la mateixa wallet s’han creuat. Reintenta-ho.

**La dada que he escrit no apareix.** Mira `receipt.ok`. Una operació fallida també retorna un rebut.

**La meva lògica nova no entén les dades antigues.** Publicar una versió no migra res. Llegeix les formes antigues i converteix-les en tocar-les.

## Bones pràctiques de seguretat

**A la lògica:**

- **Valida tot el que entra**: tipus, mida i rang, a cada funció. És l’única barrera que ningú no es pot saltar.
- **Els permisos, amb `ctx.sender`.** Mai amb una dada que enviï la pàgina.
- **Posa la wallet a la clau** quan una dada és d’una persona. És més difícil equivocar-se que comprovant després.
- **Res secret al magatzem.** És públic, i també ho són les dades de cada operació.
- **Acota tot el que creix.** Un màxim d’elements per wallet, una mida màxima per text. El que una persona pot fer créixer sense límit, algú ho farà servir perquè les operacions dels altres es quedin sense còmput. No facis mai un bucle sobre una col·lecció la mida de la qual decideix un altre.
- **Si cobres, comprova `ctx.value`** contra el preu dins de la lògica, i decideix què passa si n’arriba de més.
- **No facis servir `Math.random()` on hi hagi alguna cosa en joc.** Qui signa l’operació en pot calcular el resultat abans d’enviar-la.
- **Posa fre al que es pot repetir.** La comissió ja frena, però avui és petita. Un pagament adjunt mínim o un temps d’espera per wallet hi ajuden.
- **Dona al titular una manera de treure contingut de la seva aplicació.** És la millor manera de no dependre d’una votació de la xarxa.

**A la pàgina:**

- **Insereix sempre com a text** (`textContent`), mai com a HTML. El que llegeixes ho han escrit desconeguts.
- **Tolera entrades amb `hidden: true` i `value: null`.**
- **No demanis les 24 paraules ni la contrasenya.** La teva pàgina no les necessita per a res: la signatura passa a la finestra de la wallet. Una aplicació que les demana està intentant robar-les.
- **Comprova el que és evident abans de demanar la signatura**, per no fer pagar una comissió per una operació que fallarà.

**En publicar:**

- **Fes servir una wallet dedicada** per publicar, amb poc saldo, diferent de la que guarda els teus tokens.
- **Desa bé la seva clau.** Qui la tingui pot publicar una versió nova de la teva aplicació, amb una altra lògica, i moure el saldo que l’aplicació tingui.
- **Recorda que els teus usuaris es refien de tu.** El codi és públic i qualsevol el pot llegir, però el pots canviar quan vulguis. Digues-ho si la teva aplicació gestiona pagaments.

## Llista de comprovació abans de publicar

- Cada funció comprova el tipus i la mida de totes les dades que rep.
- Tot permís es comprova a la lògica amb `ctx.sender`.
- No es desa res secret ni personal.
- La pàgina insereix les dades com a text i tolera entrades retirades.
- Cap operació no desa gaire, i cap llista no creix dins d’una sola clau.
- Si l’aplicació cobra, has provat el cas en què la lògica rebutja i has vist que el pagament no es fa.
- No hi ha xifres d’ajustos de la xarxa escrites a mà: es llegeixen de `wc.status()`.
- Porta un `app.json` amb títol, descripció i icona.
- L’has provada en una xarxa local abans de publicar-la a la xarxa en marxa.

**Següent:** [Instal·lar i mantenir un node](24-operar-un-nodo.md)

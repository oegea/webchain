# Un exemple complet, errors frequents e lista de comprovacion

**Entà qui ei:** entà qui ja a liejut com foncione ua aplicacion e la vò veir sancera, de cap a cap, abans d’escríuer era sua.

**Qué conven auer liejut abans:** [Eth modèl](20-desarrolladores.md), [Era logica](21-la-logica.md) e [Era web, era signatura e era API](22-la-web-y-la-api.md).

## Un libre de visites, sancer

Ei era aplicacion `examples/guestbook` deth repositòri, tau quau. Era bateria de pròves deth projècte la publique en un hilat reau de quate nòdes, li met un nòm e compròve que toti es nòdes la servissen parièr.

Hè ua soleta causa: cada wallet pòt deishar ua signatura, un solet còp.

### `app.json`

```json
{
  "title": "Libro de visitas",
  "description": "Deja tu firma. Una por wallet, y queda para siempre.",
  "icon": "icon.svg",
  "color": "#4f46e5"
}
```

Ei era ficha que damb era era aplicacion apareish en directòri e ena hièstra de signatura. `icon.svg` ei un fichèr mès dera carpeta.

Ua nòta sus era descripcion: «queda para siempre» ei çò que ditz aguest exemple, mès non ei exacte. Es qu’an stake pòden retirar o esfaçar ua donada. Quan escrigues era tua, non prometes permanéncia.

### `logic.js`

```js
// Logica deth libre de visites. L’executen toti es validadors damb cada signatura;
// se lance un error, non s’escriu arren. ctx.sender ei era wallet que signe.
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

Linha a linha:

- **Es dues prumères comprovacions** validen eth tipe e era mesura de çò qu’arribe. Es donades vien de dehòra e pòden èster quinsevolha causa; era pagina tanben limite era longor, mès era pagina la pòt modificar quinsevolh. Era barrèra de vertat ei aguesta.
- **`db.get('by:' + ctx.sender)`** respon a «aguesta wallet ja a signat?» damb ua soleta lectura, pr’amor qu’era wallet hè part dera clau. Non cau recórrer arren.
- **`count`** ei eth compdador. Coma era logica non pòt listar claus, pòrte eth compde en ua clau a despart.
- **`'entry:' + String(n).padStart(8, '0')`** aumplís eth numèro damb zèros entà qu’era lista gesque en orde: `entry:00000001`, `entry:00000002`…
- **`String(name ?? 'anónimo').slice(0, 40)`** accèpte que non vengue nòm e lo retalhe.
- **`time: ctx.time`** sauve era ora deth blòc. Non i a cap d’aute relòtge.
- **`return { entry: n }`** arribe ara pagina en `receipt.result`.

En totau escriu tres claus petites: fòrça per dejós deth limit de calcul.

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
      const receipt = await wc.request('sign', data); // era logica (logic.js) decidís se s’accèpte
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

Çò que cau guardar:

- **Tot ei en un fichèr**: estils e script van laguens. Poirien anar en fichèrs a despart dera madeisha carpeta; çò qu’era pagina non pòt ei cargar arren de dehòra der hilat.
- **`import * as wc from '/_/client.js'`** ei era soleta rota que comence per `/`: ei era libreria que servís eth nòde.
- **`load()`** lieg damb `wc.list('entry:')`. Ei a gratis e foncione sense wallet.
- **Es donades s’inserissen damb `textContent`**, jamès coma HTML. Eth solet `innerHTML` ei un tèxte fixe escrit per autor.
- **`wc.request('sign', data)`** se cride dirèctament des der enviament deth formulari, qu’ei ua accion der usuari: atau eth navegador dèishe daurir era hièstra.
- **`if (!receipt.ok) throw new Error(receipt.error)`**: eth tèxte qu’era logica passèc a `fail` arribe en `receipt.error`.
- **Eth `catch`** arremasse tanben qu’era persona barre era hièstra o qu’eth navegador la bloque.

**Er exemple deth repositòri non complís un punt dera lista de comprovacion dera fin: non tracte es entrades retirades.** Se còpies er exemple, remplaça `load()` per aguesta version, qu’òc qu’ac hè. Ei ua correccion escrita entad aguesta guida: non ei en repositòri ne enes sues pròves.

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

**Dues autes causes qu’er exemple originau non hè:**

- **Non tracte es entrades retirades.** Se es qu’an stake retiren ua signatura, arribarà damb `value: null` e `value.msg` darà un error. Çò de corrècte ei comprovar `hidden` abans, coma s’explique en [Era web, era signatura e era API](22-la-web-y-la-api.md).
- **Sonque lieg es prumères 200 entrades** (eth limit per defècte de `wc.list`). Damb mès signatures calerie demanar-ne mès o paginar damb prefixi.

### Publicar-la

```sh
webchain deploy examples/guestbook
webchain name rent guestbook --days 30 --auto
webchain name point guestbook s1f…        # er identificador qu’imprimic deploy
```

E se daurís en `nodo/guestbook/`.

## Errors frequents

Es errors d’enviament (`bad_tx`, `cannot_pay_fee`, `bad_nonce`…) les ve era persona ena hièstra dera wallet s’utilizes `wc.request`; era tua pagina sonque recep eth recebut, `cancelled`, `not_signed`, `popup_blocked` o `root_not_allowed`. T’arriben coma excepcion s’utilizes era API, `node.call` o era terminau.

**Era hièstra dera wallet non se daurís (`popup_blocked`).** `wc.request` non se cridèc dirèctament des d’un clic. Sòl passar quan abans se demore ua auta operacion (`await` d’ua auta causa). Crida prumèr `wc.request` e hè era rèsta dempús.

**Totes es operacions falhen damb `unsupported keyword: export`** (o un aute error de sintaxi). I a ena logica un `export` que non ei `export function nombre(…)` ath començament d’ua linha e sense sangria (`export const`, `export async function`, `export default`), o un `import`. Publicar non ac detècte: eth zip se publique e se crube, e dempús falhe tot. Pròva tostemp ua operacion dempús de publicar.

**`no_method`.** Era logica non a ua `export function` damb aqueth nòm.

**`bad_tx` en demanar ua operacion.** Eth nòm dera operacion non comence per minuscula, o comence per `_`: eth nòde la refuse abans d’executar-la.

**`async_logic`.** Era foncion tornèc ua promesa. Era logica ei sincròna.

**`out_of_gas`.** Era operacion sauve massa d’un còp, o recor o torne a escríuer ua lista longa. Çò de mès abituau ei ua lista que creish laguens d’ua soleta clau: cada operacion la torne a escríuer sancera e cada còp còste mès. Utiliza ua clau per element. Tanben se passe s’era operacion torne fòrça: des dera version 5 deth protocòl, eth resultat consumís ua unitat de calcul per byte.

**Era lista ges desordenada.** Es numèros des claus non son aumplidi damb zèros.

**Ua rota non cargue.** Comence per `/` e apunte ath nòde en lòc d’ara tua aplicacion. Utiliza rotes relatiues.

**Ua imatge, ua hònt o un script extèrn non cargue.** Era pagina sonque pòt parlar damb eth nòde. Met-ac ena carpeta.

**`localStorage` falhe.** Non ei disponible: era pagina cor isolada. Sauva en magasèm der hilat çò qu’age de durar, e en memòria çò d’aute.

**«È cobrat e non è autrejat».** Non se pòt passar laguens d’ua operacion: cobrament e liurament son era madeisha operacion, e s’era logica refuse, eth pagament non se hè. Çò qu’òc que se pòt passar ei qu’era tua logica accèpte eth pagament e **se desbrembe d’enviar-lo** damb `pay`: alavetz se demore en sòlde dera aplicacion. Escriu ua operacion entà qu’eth titular lo pogue trèir.

**Era persona clique «Non signar» o barre era hièstra.** `wc.request` refuse damb `not_signed` o damb `cancelled`. Lèu tostemp vò díder que non s’a passat arren en hilat, e çò de normau ei non mostrar cap d’error. I a ua excepcion: s’era persona signèc e eth nòde non confirmèc en 20 segons, era hièstra mòstre er error e contunhe dubèrta; en barrar-la era tua pagina recep `cancelled`, mès era operacion ja s’envièc e se pòt confirmar dempús. Dempús d’un `cancelled`, torna a liéger es donades abans de dar arren per non hèt.

**`cannot_pay_fee` damb «pro» sòlde.** Cau sòlde entath cas pejor dera comission (damb era mesura dera operacion), mès eth pagament adjunt, encara que dempús se’n crube mens. `detail.need` ditz guaire.

**`bad_nonce`.** Dues operacions dera madeisha wallet s’an crotzat. Torna-ac a sajar.

**Era donada qu’escriuí non apareish.** Guarda `receipt.ok`. Ua operacion falhida tanben torne un recebut.

**Era mia logica naua non compren es donades antigues.** Publicar ua version non migre arren. Lieg es formes antigues e convertís-les en tocar-les.

## Bones practiques de seguretat

**Ena logica:**

- **Valida tot çò qu’entre**: tipe, mesura e reng, en cada foncion. Ei era soleta barrèra qu’arrés se pòt sautar.
- **Es permisi, damb `ctx.sender`.** Jamès damb ua donada qu’envie era pagina.
- **Met era wallet ena clau** quan ua donada ei d’ua persona. Ei mès de mau hèr enganhar-se qu’en tot comprovar dempús.
- **Arren de secrèt en magasèm.** Ei public, e ne son tanben es donades de cada operacion.
- **Limita tot çò que creish.** Un maxim d’elements per wallet, ua mesura maxima per tèxte. Çò qu’ua persona pòt hèr créisher sense limit, quauqu’un ac utilizarà entà qu’es operacions des auti se demoren sense calcul. Non hèsques jamès ua bocla sus ua colleccion qu’era sua mesura la decidís un aute.
- **Se cobres, compròva `ctx.value`** contra eth prètz laguens dera logica, e decidís qué se passe se n’arribe de mès.
- **Non utilizes `Math.random()` a on i age quauquarren en jòc.** Qui signe era operacion pòt calcular eth resultat abans d’enviar-la.
- **Met fren a çò que se pòt repetir.** Era comission ja frene, mès aué ei petita. Un pagament adjunt minim o un temps d’espèra per wallet ajuden.
- **Da ath titular ua manèra de trèir contengut dera sua aplicacion.** Ei era mielhor manèra de non depéner d’ua votacion der hilat.

**Ena pagina:**

- **Inserís tostemp coma tèxte** (`textContent`), jamès coma HTML. Çò que lieges ac escriueren desconeishudi.
- **Tolèra entrades damb `hidden: true` e `value: null`.**
- **Non demanes es 24 paraules ne era contrasenha.** Era tua pagina non n’a besonh entad arren: era signatura se hè ena hièstra dera wallet. Ua aplicacion que les demane ei en tot sajar de panar-les.
- **Compròva çò d’evident abans de demanar era signatura**, entà non hèr pagar ua comission per ua operacion que va a falhir.

**En publicar:**

- **Utiliza ua wallet dedicada** entà publicar, damb pòc sòlde, diferenta dera que sauve es tòns tokens.
- **Sauva ben era sua clau.** Qui l’age pòt publicar ua version naua dera tua aplicacion, damb ua auta logica, e mòir eth sòlde qu’era aplicacion age.
- **Rebremba qu’es tòns usuaris se fiden de tu.** Eth còdi ei public e quinsevolh lo pòt liéger, mès lo pòs cambiar quan volgues. Ditz-ac s’era tua aplicacion manege pagaments.

## Lista de comprovacion abans de publicar

- Cada foncion compròve eth tipe e era mesura de totes es donades que recep.
- Tot permís se compròve ena logica damb `ctx.sender`.
- Non se sauve arren de secrèt ne de personau.
- Era pagina inserís es donades coma tèxte e tolère entrades retirades.
- Cap d’operacion sauve fòrça, e cap de lista creish laguens d’ua soleta clau.
- S’era aplicacion crube, as provat eth cas qu’era logica i refuse e as vist qu’eth pagament non se hè.
- Non i a chifres d’ajustaments der hilat escrites a man: se liegen de `wc.status()`.
- Pòrte un `app.json` damb títol, descripcion e icòna.
- L’as provada en un hilat locau abans de publicar-la en hilat en marcha.

**Seguent:** [Installar e mantier un nòde](24-operar-un-nodo.md)

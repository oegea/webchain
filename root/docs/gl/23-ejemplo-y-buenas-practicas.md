# Un exemplo completo, erros frecuentes e lista de comprobación

**Para quen é:** para quen xa leu como funciona unha aplicación e quere vela enteira, de principio a fin, antes de escribir a súa.

**Que convén ter lido antes:** [O modelo](20-desarrolladores.md), [A lóxica](21-la-logica.md) e [A web, a sinatura e a API](22-la-web-y-la-api.md).

## Un libro de visitas, enteiro

É a aplicación `examples/guestbook` do repositorio, tal cal. A batería de probas do proxecto publícaa nunha rede real de catro nodos, ponlle un nome e comproba que todos os nodos a serven igual.

Fai unha soa cousa: cada wallet pode deixar unha sinatura, unha única vez.

### `app.json`

```json
{
  "title": "Libro de visitas",
  "description": "Deja tu firma. Una por wallet, y queda para siempre.",
  "icon": "icon.svg",
  "color": "#4f46e5"
}
```

É a ficha con que a aplicación aparece no directorio e na xanela de sinatura. `icon.svg` é un ficheiro máis do cartafol.

Un apuntamento sobre a descrición: «queda para sempre» é o que di este exemplo, pero non é exacto. Os que teñen stake poden retirar ou borrar un dato. Cando escribas a túa, non prometas permanencia.

### `logic.js`

```js
// Lóxica do libro de visitas. Execútana todos os validadores con cada sinatura;
// se lanza un erro, non se escribe nada. ctx.sender é a wallet que asina.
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

Liña a liña:

- **As dúas primeiras comprobacións** validan o tipo e o tamaño do que chega. Os datos veñen de fóra e poden ser calquera cousa; a páxina tamén limita a lonxitude, pero a páxina pode modificala calquera. A barreira de verdade é esta.
- **`db.get('by:' + ctx.sender)`** responde a «esta wallet xa asinou?» cunha soa lectura, porque a wallet forma parte da chave. Non hai que percorrer nada.
- **`count`** é o contador. Como a lóxica non pode listar chaves, leva a conta nunha chave á parte.
- **`'entry:' + String(n).padStart(8, '0')`** enche o número con ceros para que a lista saia en orde: `entry:00000001`, `entry:00000002`…
- **`String(name ?? 'anónimo').slice(0, 40)`** acepta que non veña nome e recórtao.
- **`time: ctx.time`** garda a hora do bloque. Non hai outro reloxo.
- **`return { entry: n }`** chega á páxina en `receipt.result`.

En total escribe tres chaves pequenas: moi por debaixo do tope de cómputo.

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
      const receipt = await wc.request('sign', data); // a lóxica (logic.js) decide se se acepta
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

O que hai que mirar:

- **Todo está nun ficheiro**: estilos e script van dentro. Poderían ir en ficheiros á parte do mesmo cartafol; o que a páxina non pode é cargar nada de fóra da rede.
- **`import * as wc from '/_/client.js'`** é a única ruta que empeza por `/`: é a libraría que serve o nodo.
- **`load()`** le con `wc.list('entry:')`. É gratis e funciona sen wallet.
- **Os datos insértanse con `textContent`**, nunca como HTML. O único `innerHTML` é un texto fixo escrito polo autor.
- **`wc.request('sign', data)`** chámase directamente desde o envío do formulario, que é unha acción do usuario: así o navegador deixa abrir a xanela.
- **`if (!receipt.ok) throw new Error(receipt.error)`**: o texto que a lóxica lle pasou a `fail` chega en `receipt.error`.
- **O `catch`** recolle tamén que a persoa peche a xanela ou que o navegador a bloquee.

**O exemplo do repositorio non cumpre un punto da lista de comprobación do final: non trata as entradas retiradas.** Se copias o exemplo, substitúe `load()` por esta versión, que si o fai. É unha corrección escrita para esta guía: non está no repositorio nin nas súas probas.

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

**Outras dúas cousas que o exemplo orixinal non fai:**

- **Non trata as entradas retiradas.** Se os que teñen stake retiran unha sinatura, chegará con `value: null` e `value.msg` dará un erro. O correcto é comprobar `hidden` antes, como se explica en [A web, a sinatura e a API](22-la-web-y-la-api.md).
- **Só le as primeiras 200 entradas** (o límite por defecto de `wc.list`). Con máis sinaturas habería que pedir máis ou paxinar con prefixos.

### Publicala

```sh
webchain deploy examples/guestbook
webchain name rent guestbook --days 30 --auto
webchain name point guestbook s1f…        # o identificador que imprimiu deploy
```

E ábrese en `nodo/guestbook/`.

## Erros frecuentes

Os erros de envío (`bad_tx`, `cannot_pay_fee`, `bad_nonce`…) veos a persoa na xanela da wallet se usas `wc.request`; a túa páxina só recibe o recibo, `cancelled`, `not_signed`, `popup_blocked` ou `root_not_allowed`. Chéganche como excepción se usas a API, `node.call` ou o terminal.

**A xanela da wallet non se abre (`popup_blocked`).** `wc.request` non se chamou directamente desde un clic. Adoita pasar cando antes se agarda por outra operación (`await` doutra cousa). Chama primeiro a `wc.request` e fai o resto despois.

**Todas as operacións fallan con `unsupported keyword: export`** (ou outro erro de sintaxe). Hai na lóxica un `export` que non é `export function nombre(…)` ao principio dunha liña e sen sangría (`export const`, `export async function`, `export default`), ou un `import`. Publicar non o detecta: o zip publícase e cóbrase, e despois falla todo. Proba sempre unha operación tras publicar.

**`no_method`.** A lóxica non ten unha `export function` con ese nome.

**`bad_tx` ao pedir unha operación.** O nome da operación non empeza por minúscula, ou empeza por `_`: o nodo rexéitaa antes de executala.

**`async_logic`.** A función devolveu unha promesa. A lóxica é síncrona.

**`out_of_gas`.** A operación garda demasiado dunha vez, ou percorre ou reescribe unha lista longa. O máis habitual é unha lista que medra dentro dunha soa chave: cada operación reescríbea enteira e cada vez custa máis. Usa unha chave por elemento. Tamén ocorre se a operación devolve moito: desde a versión 5 do protocolo, o resultado consome unha unidade de cómputo por byte.

**A lista sae desordenada.** Os números das chaves non están recheos con ceros.

**Unha ruta non carga.** Empeza por `/` e apunta ao nodo en vez de á túa aplicación. Usa rutas relativas.

**Unha imaxe, unha fonte ou un script externo non carga.** A páxina só pode falar co nodo. Méteo no cartafol.

**`localStorage` falla.** Non está dispoñible: a páxina corre illada. Garda no almacén da rede o que deba durar, e en memoria o demais.

**«Cobrei e non entreguei».** Non pode ocorrer dentro dunha operación: cobro e entrega son a mesma operación, e se a lóxica rexeita, o pagamento non se fai. O que si pode ocorrer é que a túa lóxica acepte o pagamento e **esqueza envialo** con `pay`: entón queda no saldo da aplicación. Escribe unha operación para que o titular poida sacalo.

**A persoa preme «Non asinar» ou pecha a xanela.** `wc.request` rexeita con `not_signed` ou con `cancelled`. Case sempre significa que non ocorreu nada na rede, e o normal é non mostrar ningún erro. Hai unha excepción: se a persoa asinou e o nodo non confirmou en 20 segundos, a xanela mostra o erro e segue aberta; ao pechala a túa páxina recibe `cancelled`, pero a operación xa se enviou e pode confirmarse despois. Tras un `cancelled`, volve ler os datos antes de dar nada por non feito.

**`cannot_pay_fee` con saldo «suficiente».** Fai falta saldo para o caso peor da comisión (co tamaño da operación), máis o pagamento adxunto, aínda que logo se cobre menos. `detail.need` di canto.

**`bad_nonce`.** Dúas operacións da mesma wallet cruzáronse. Reintenta.

**O dato que escribín non aparece.** Mira `receipt.ok`. Unha operación fallida tamén devolve un recibo.

**A miña lóxica nova non entende os datos antigos.** Publicar unha versión non migra nada. Le as formas antigas e convérteas ao tocalas.

## Boas prácticas de seguridade

**Na lóxica:**

- **Valida todo o que entra**: tipo, tamaño e rango, en cada función. É a única barreira que ninguén pode saltar.
- **Os permisos, con `ctx.sender`.** Nunca cun dato que envíe a páxina.
- **Mete a wallet na chave** cando un dato é dunha persoa. É máis difícil equivocarse que comprobando despois.
- **Nada secreto no almacén.** É público, e sono tamén os datos de cada operación.
- **Acouta todo o que medra.** Un máximo de elementos por wallet, un tamaño máximo por texto. O que unha persoa pode facer medrar sen límite, alguén o usará para que as operacións dos demais queden sen cómputo. Non fagas nunca un bucle sobre unha colección cuxo tamaño decide outro.
- **Se cobras, comproba `ctx.value`** contra o prezo dentro da lóxica, e decide que pasa se chega de máis.
- **Non uses `Math.random()` onde haxa algo en xogo.** Quen asina a operación pode calcular o resultado antes de enviala.
- **Ponlle freo ao que se pode repetir.** A comisión xa frea, pero hoxe é pequena. Un pagamento adxunto mínimo ou un tempo de espera por wallet axudan.
- **Dálle ao titular unha forma de quitar contido da súa aplicación.** É a mellor maneira de non depender dunha votación da rede.

**Na páxina:**

- **Insire sempre como texto** (`textContent`), nunca como HTML. O que les escribírono descoñecidos.
- **Tolera entradas con `hidden: true` e `value: null`.**
- **Non pidas as 24 palabras nin o contrasinal.** A túa páxina non as precisa para nada: a sinatura ocorre na xanela da wallet. Unha aplicación que as pide está a intentar roubalas.
- **Comproba o evidente antes de pedir a sinatura**, para non facer pagar unha comisión por unha operación que vai fallar.

**Ao publicar:**

- **Usa unha wallet dedicada** para publicar, con pouco saldo, distinta da que garda os teus tokens.
- **Garda ben a súa chave.** Quen a teña pode publicar unha versión nova da túa aplicación, con outra lóxica, e mover o saldo que a aplicación teña.
- **Lembra que os teus usuarios se fían de ti.** O código é público e calquera pode lelo, pero podes cambialo cando queiras. Dío se a túa aplicación manexa pagamentos.

## Lista de comprobación antes de publicar

- Cada función comproba o tipo e o tamaño de todos os datos que recibe.
- Todo permiso se comproba na lóxica con `ctx.sender`.
- Non se garda nada secreto nin persoal.
- A páxina insire os datos como texto e tolera entradas retiradas.
- Ningunha operación garda moito, e ningunha lista medra dentro dunha soa chave.
- Se a aplicación cobra, probaches o caso en que a lóxica rexeita e viches que o pagamento non se fai.
- Non hai cifras de axustes da rede escritas á man: lense de `wc.status()`.
- Trae un `app.json` con título, descrición e icona.
- Probáchela nunha rede local antes de publicala na rede en marcha.

**Seguinte:** [Instalar e manter un nodo](24-operar-un-nodo.md)

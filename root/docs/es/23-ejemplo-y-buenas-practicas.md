# Un ejemplo completo, errores frecuentes y lista de comprobación

**Para quién es:** para quien ya ha leído cómo funciona una aplicación y quiere verla entera, de principio a fin, antes de escribir la suya.

**Qué conviene haber leído antes:** [El modelo](20-desarrolladores.md), [La lógica](21-la-logica.md) y [La web, la firma y la API](22-la-web-y-la-api.md).

## Un libro de visitas, entero

Es la aplicación `examples/guestbook` del repositorio, tal cual. La batería de pruebas del proyecto la publica en una red real de cuatro nodos, le pone un nombre y comprueba que todos los nodos la sirven igual.

Hace una sola cosa: cada wallet puede dejar una firma, una única vez.

### `app.json`

```json
{
  "title": "Libro de visitas",
  "description": "Deja tu firma. Una por wallet, y queda para siempre.",
  "icon": "icon.svg",
  "color": "#4f46e5"
}
```

Es la ficha con que la aplicación aparece en el directorio y en la ventana de firma. `icon.svg` es un fichero más de la carpeta.

Un apunte sobre la descripción: «queda para siempre» es lo que dice este ejemplo, pero no es exacto. Quienes tienen stake pueden retirar o borrar un dato. Cuando escribas la tuya, no prometas permanencia.

### `logic.js`

```js
// Lógica del libro de visitas. La ejecutan todos los validadores con cada firma;
// si lanza un error, no se escribe nada. ctx.sender es la wallet que firma.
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

Línea a línea:

- **Las dos primeras comprobaciones** validan el tipo y el tamaño de lo que llega. Los datos vienen de fuera y pueden ser cualquier cosa; la página también limita la longitud, pero la página la puede modificar cualquiera. La barrera de verdad es esta.
- **`db.get('by:' + ctx.sender)`** responde a «¿esta wallet ya ha firmado?» con una sola lectura, porque la wallet forma parte de la clave. No hay que recorrer nada.
- **`count`** es el contador. Como la lógica no puede listar claves, lleva la cuenta en una clave aparte.
- **`'entry:' + String(n).padStart(8, '0')`** rellena el número con ceros para que la lista salga en orden: `entry:00000001`, `entry:00000002`…
- **`String(name ?? 'anónimo').slice(0, 40)`** acepta que no venga nombre y lo recorta.
- **`time: ctx.time`** guarda la hora del bloque. No hay otro reloj.
- **`return { entry: n }`** llega a la página en `receipt.result`.

En total escribe tres claves pequeñas: muy por debajo del tope de cómputo.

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
      const receipt = await wc.request('sign', data); // la lógica (logic.js) decide si se acepta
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

Lo que hay que mirar:

- **Todo está en un fichero**: estilos y script van dentro. Podrían ir en ficheros aparte de la misma carpeta; lo que la página no puede es cargar nada de fuera de la red.
- **`import * as wc from '/_/client.js'`** es la única ruta que empieza por `/`: es la librería que sirve el nodo.
- **`load()`** lee con `wc.list('entry:')`. Es gratis y funciona sin wallet.
- **Los datos se insertan con `textContent`**, nunca como HTML. El único `innerHTML` es un texto fijo escrito por el autor.
- **`wc.request('sign', data)`** se llama directamente desde el envío del formulario, que es una acción del usuario: así el navegador deja abrir la ventana.
- **`if (!receipt.ok) throw new Error(receipt.error)`**: el texto que la lógica pasó a `fail` llega en `receipt.error`.
- **El `catch`** recoge también que la persona cierre la ventana o que el navegador la bloquee.

**El ejemplo del repositorio no cumple un punto de la lista de comprobación del final: no trata las entradas retiradas.** Si copias el ejemplo, sustituye `load()` por esta versión, que sí lo hace. Es una corrección escrita para esta guía: no está en el repositorio ni en sus pruebas.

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

**Otras dos cosas que el ejemplo original no hace:**

- **No trata las entradas retiradas.** Si quienes tienen stake retiran una firma, llegará con `value: null` y `value.msg` dará un error. Lo correcto es comprobar `hidden` antes, como se explica en [La web, la firma y la API](22-la-web-y-la-api.md).
- **Solo lee las primeras 200 entradas** (el límite por defecto de `wc.list`). Con más firmas habría que pedir más o paginar con prefijos.

### Publicarla

```sh
webchain deploy examples/guestbook
webchain name rent guestbook --days 30 --auto
webchain name point guestbook s1f…        # el identificador que imprimió deploy
```

Y se abre en `nodo/guestbook/`.

## Errores frecuentes

Los errores de envío (`bad_tx`, `cannot_pay_fee`, `bad_nonce`…) los ve la persona en la ventana de la wallet si usas `wc.request`; tu página solo recibe el recibo, `cancelled`, `not_signed`, `popup_blocked` o `root_not_allowed`. Te llegan como excepción si usas la API, `node.call` o la terminal.

**La ventana de la wallet no se abre (`popup_blocked`).** `wc.request` no se llamó directamente desde un clic. Suele pasar cuando antes se espera a otra operación (`await` de otra cosa). Llama primero a `wc.request` y haz el resto después.

**Todas las operaciones fallan con `unsupported keyword: export`** (u otro error de sintaxis). Hay en la lógica un `export` que no es `export function nombre(…)` al principio de una línea y sin sangría (`export const`, `export async function`, `export default`), o un `import`. Publicar no lo detecta: el zip se publica y se cobra, y después falla todo. Prueba siempre una operación tras publicar.

**`no_method`.** La lógica no tiene una `export function` con ese nombre.

**`bad_tx` al pedir una operación.** El nombre de la operación no empieza por minúscula, o empieza por `_`: el nodo la rechaza antes de ejecutarla.

**`async_logic`.** La función devolvió una promesa. La lógica es síncrona.

**`out_of_gas`.** La operación guarda demasiado de una vez, o recorre o reescribe una lista larga. Lo más habitual es una lista que crece dentro de una sola clave: cada operación la reescribe entera y cada vez cuesta más. Usa una clave por elemento. También ocurre si la operación devuelve mucho: desde la versión 5 del protocolo, el resultado consume una unidad de cómputo por byte.

**La lista sale desordenada.** Los números de las claves no están rellenos con ceros.

**Una ruta no carga.** Empieza por `/` y apunta al nodo en vez de a tu aplicación. Usa rutas relativas.

**Una imagen, una fuente o un script externo no carga.** La página solo puede hablar con el nodo. Mételo en la carpeta.

**`localStorage` falla.** No está disponible: la página corre aislada. Guarda en el almacén de la red lo que deba durar, y en memoria lo demás.

**«He cobrado y no he entregado».** No puede ocurrir dentro de una operación: cobro y entrega son la misma operación, y si la lógica rechaza, el pago no se hace. Lo que sí puede ocurrir es que tu lógica acepte el pago y **se olvide de enviarlo** con `pay`: entonces se queda en el saldo de la aplicación. Escribe una operación para que el titular pueda sacarlo.

**La persona pulsa «No firmar» o cierra la ventana.** `wc.request` rechaza con `not_signed` o con `cancelled`. Casi siempre significa que no ha ocurrido nada en la red, y lo normal es no mostrar ningún error. Hay una excepción: si la persona firmó y el nodo no confirmó en 20 segundos, la ventana enseña el error y sigue abierta; al cerrarla tu página recibe `cancelled`, pero la operación ya se envió y puede confirmarse después. Tras un `cancelled`, vuelve a leer los datos antes de dar nada por no hecho.

**`cannot_pay_fee` con saldo «suficiente».** Hace falta saldo para el caso peor de la comisión (con el tamaño de la operación), más el pago adjunto, aunque luego se cobre menos. `detail.need` dice cuánto.

**`bad_nonce`.** Dos operaciones de la misma wallet se han cruzado. Reintenta.

**El dato que escribí no aparece.** Mira `receipt.ok`. Una operación fallida también devuelve un recibo.

**Mi lógica nueva no entiende los datos antiguos.** Publicar una versión no migra nada. Lee las formas antiguas y conviértelas al tocarlas.

## Buenas prácticas de seguridad

**En la lógica:**

- **Valida todo lo que entra**: tipo, tamaño y rango, en cada función. Es la única barrera que nadie puede saltarse.
- **Los permisos, con `ctx.sender`.** Nunca con un dato que envíe la página.
- **Mete la wallet en la clave** cuando un dato es de una persona. Es más difícil equivocarse que comprobando después.
- **Nada secreto en el almacén.** Es público, y lo son también los datos de cada operación.
- **Acota todo lo que crece.** Un máximo de elementos por wallet, un tamaño máximo por texto. Lo que una persona puede hacer crecer sin límite, alguien lo usará para que las operaciones de los demás se queden sin cómputo. No hagas nunca un bucle sobre una colección cuyo tamaño decide otro.
- **Si cobras, comprueba `ctx.value`** contra el precio dentro de la lógica, y decide qué pasa si llega de más.
- **No uses `Math.random()` donde haya algo en juego.** Quien firma la operación puede calcular el resultado antes de enviarla.
- **Pon freno a lo que se puede repetir.** La comisión ya frena, pero hoy es pequeña. Un pago adjunto mínimo o un tiempo de espera por wallet ayudan.
- **Da al titular una forma de quitar contenido de su aplicación.** Es la mejor manera de no depender de una votación de la red.

**En la página:**

- **Inserta siempre como texto** (`textContent`), nunca como HTML. Lo que lees lo escribieron desconocidos.
- **Tolera entradas con `hidden: true` y `value: null`.**
- **No pidas las 24 palabras ni la contraseña.** Tu página no las necesita para nada: la firma ocurre en la ventana de la wallet. Una aplicación que las pide está intentando robarlas.
- **Comprueba lo evidente antes de pedir la firma**, para no hacer pagar una comisión por una operación que va a fallar.

**Al publicar:**

- **Usa una wallet dedicada** para publicar, con poco saldo, distinta de la que guarda tus tokens.
- **Guarda bien su clave.** Quien la tenga puede publicar una versión nueva de tu aplicación, con otra lógica, y mover el saldo que la aplicación tenga.
- **Recuerda que tus usuarios se fían de ti.** El código es público y cualquiera puede leerlo, pero puedes cambiarlo cuando quieras. Dilo si tu aplicación maneja pagos.

## Lista de comprobación antes de publicar

- Cada función comprueba el tipo y el tamaño de todos los datos que recibe.
- Todo permiso se comprueba en la lógica con `ctx.sender`.
- No se guarda nada secreto ni personal.
- La página inserta los datos como texto y tolera entradas retiradas.
- Ninguna operación guarda mucho, y ninguna lista crece dentro de una sola clave.
- Si la aplicación cobra, has probado el caso en que la lógica rechaza y has visto que el pago no se hace.
- No hay cifras de ajustes de la red escritas a mano: se leen de `wc.status()`.
- Trae un `app.json` con título, descripción e icono.
- La has probado en una red local antes de publicarla en la red en marcha.

**Siguiente:** [Instalar y mantener un nodo](24-operar-un-nodo.md)

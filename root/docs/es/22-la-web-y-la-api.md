# La web, la firma y la API

**Para quién es:** para quien va a escribir la página de una aplicación, a publicarla, o a hablar con un nodo desde un programa.

**Qué conviene haber leído antes:** [El modelo](20-desarrolladores.md) y [La lógica](21-la-logica.md).

## El entorno en que corre tu página

La página se escribe como cualquier otra, a mano o con el framework que prefieras, siempre que el resultado sean ficheros estáticos. Lo que cambia es el entorno: la red lo restringe a propósito para que una aplicación no pueda perjudicar a quien la visita ni a las demás.

- **Se sirve dentro de una ruta** (`nodo/tu-app/`), no en la raíz. Enlaza tus ficheros con rutas relativas (`./style.css`). Una ruta que empiece por `/` apunta al nodo, no a tu aplicación.
- **El navegador la ejecuta aislada**, como si viniera de un origen distinto. Por eso **no tiene `localStorage` ni cookies**: es lo que impide que una aplicación lea las wallets o los datos de otra. Lo que deba recordarse entre visitas va al almacén de la red.
- **Solo puede hacer peticiones al nodo que la sirve.** No puede cargar scripts, fuentes ni imágenes de otros servidores, ni hacer peticiones a ellos. Mete en la carpeta todo lo que uses. Un `fetch` a un fichero tuyo que no existe no da un 404: rechaza con `TypeError`. Lo que el aislamiento **no** impide: enlazar o abrir otra web, o enviarle un formulario (y pasarle datos con ello). No es, por tanto, una garantía de que una aplicación no pueda sacar datos fuera.
- **No puede incrustarse en un marco** de otra página.
- Una ruta sin extensión que no exista como fichero devuelve `index.html`, así que las aplicaciones de una sola página con rutas propias funcionan. Ojo con Safari: como la página corre aislada, no deja cambiar la **ruta** con `history.pushState` o `replaceState` (lanza `SecurityError`); cambiar solo el `#fragmento` o los parámetros `?…` sí funciona. Usa rutas con `#`, o captura el error y navega de verdad con `location.assign(ruta)`.

## La librería cliente

Cada nodo sirve una librería pequeña en `/_/client.js`. No hay que incluirla en tu carpeta.

```js
import * as wc from '/_/client.js';
```

| Llamada | Qué hace |
| --- | --- |
| `wc.get(key, store?)` | Lee una clave del almacén de tu aplicación. Devuelve el valor, o `null` si no existe. |
| `wc.list(prefix, store?, limit?)` | Devuelve `[{ key, value }]` con las entradas cuya clave empieza por el prefijo, en orden alfabético. Por defecto 200; como mucho 1.000. |
| `wc.request(method, args, { value })` | Pide a la wallet de quien visita que firme una operación de tu lógica, con un pago adjunto opcional. Devuelve el recibo. |
| `wc.requestAll(ops)` | Pide firmar varias operaciones de una vez: una sola ventana y una sola contraseña, con todas a la vista y lo que consumen en total (hasta 512). `ops` es una lista de `{ method, args, value }`; se envían en ese orden. Devuelve `{ from, receipts, error }`: los recibos de las confirmadas, en su posición, y el motivo si se paró antes de acabar. |
| `wc.account()` | Pide a la persona que indique qué wallet usa. Devuelve `{ address }`. No firma nada ni cuesta nada. |
| `wc.tokens(2.5)` | Convierte tokens a unidades mínimas: `2500000`. |
| `wc.UNIT` | `1000000`: unidades por token. |
| `wc.balance(account?)` | El saldo, en unidades, de una wallet o de una aplicación. Sin argumento, el de tu aplicación. |
| `wc.info()` | `{ service, store, name }`: el identificador de tu aplicación, el de su almacén y el nombre con que se ha abierto. |
| `wc.status()` | El estado de la red: altura, token, ajustes vigentes (`params`), comisión máxima de una operación de aplicación sin contar su tamaño (`maxFee`) y las comisiones máximas y el precio por KB que aplica el nodo (`fees`). |

Para leer otro almacén, pásalo como segundo argumento. El de la propia red se llama `'root'`: `wc.get('params', 'root')`.

### Leer

```js
import * as wc from '/_/client.js';

const total = await wc.get('total');          // one value (undefined → null if it does not exist)
const posts = await wc.list('post:');         // [{ key, value }, ...] every key starting with "post:", in key order
const some  = await wc.list('post:', undefined, 20);   // at most 20 (default 200, maximum 1000)
```

Leer no pasa por los validadores: la página pregunta al nodo que la sirve y este responde con lo que tiene. Es inmediato, no consume tokens y no hace falta wallet.

`wc.get` devuelve `null` tanto si la clave no existe como si el dato está retirado. Leer el almacén de una aplicación retirada lanza un error con `code: 'hidden'`.

**Lo que lees lo escribieron desconocidos: nunca lo metas en `innerHTML`.** Usa `textContent`.

**La red no avisa cuando cambia un dato.** No hay conexiones abiertas ni suscripciones. La forma sencilla de mantener la vista al día es preguntar cada pocos segundos por la altura de la red y volver a leer solo cuando avanza:

```js
let seen = 0;
setInterval(async () => {
  const { height } = await wc.status();
  if (height !== seen) { seen = height; render(); }
}, 4000);
```

## Cómo pide firmar una aplicación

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

Lo que ocurre por dentro:

1. `wc.request` abre una **ventana de la wallet**. Esa ventana es del nodo, no de tu aplicación: tu página no puede ver ni tocar lo que hay dentro.
2. La ventana muestra **a qué aplicación va** la operación (con su identificador, que no se puede falsear; no puede saber qué página la ha abierto), qué operación es, con qué datos, el pago adjunto si lo hay, y la comisión aproximada y máxima de esa operación, con su tamaño incluido.
3. La persona elige con qué wallet firma y escribe su contraseña; en esta ventana se pide siempre (con una wallet de Ledger, confirma en el aparato). Tu página nunca ve la clave.
4. La operación se envía. Cuando el bloque es definitivo, la ventana se cierra y `wc.request` devuelve el recibo.

Cuatro cosas a tener en cuenta:

- **Tiene que llamarse desde un clic.** Los navegadores bloquean las ventanas que se abren solas. Si antes de llamar a `wc.request` esperas a otra cosa, puede fallar con `popup_blocked`.
- **Una aplicación solo puede pedir operaciones de aplicaciones**, no de la propia red. No puede pedir que alguien envíe tokens, aporte stake o vote: la ventana lo rechaza con `root_not_allowed`. Si quieres cobrar, pide un pago adjunto a tu propia aplicación.
- **Puedes pedir una operación de otra aplicación** con `wc.request(method, args, { service: 's…' })`. La ventana enseñará esa otra aplicación como destino.
- **El nombre de tu aplicación en esa ventana** sale de tu `app.json` (o, si no tiene título, de un nombre que apunte a ella), y se muestra entre comillas junto al identificador.

### El recibo

`wc.request` devuelve el recibo de la operación, más `from` (la wallet que firmó):

| Campo | Qué es |
| --- | --- |
| `ok` | `true` si la lógica aceptó la operación |
| `result` | Lo que devolvió tu función (solo si `ok`) |
| `events` | Los avisos emitidos y los movimientos de tokens (solo si `ok`) |
| `error`, `detail` | El motivo del rechazo (solo si no `ok`) |
| `gas`, `fee`, `burned`, `tip` | El cómputo usado, la comisión cobrada, la parte destruida y la que fue al proponente |
| `op` | Desde la versión 7 del protocolo: de quién es la operación (`from`, `service`, `method`, `nonce` y, si lo hubo, `value`). Va firmado con el bloque y se conserva aunque la operación se borre |
| `from` | La dirección que firmó |

### Con un pago adjunto

```js
const receipt = await wc.request('join', { name: field.value }, { value: wc.tokens(2) });
if (!receipt.ok) return alert(receipt.error);           // rejected → nothing was charged
```

«Nothing was charged» se refiere al pago: si la lógica rechaza, el pago no se hace. La comisión de la operación sí se cobra.

`value` tiene que ser un entero positivo, en unidades. Compruébalo antes de llamar: con `NaN` la librería lo descarta y la petición sale **sin pago**; con un decimal, la ventana de la wallet ignora la petición. Usa `wc.tokens(…)`.

### Saber quién es el visitante

```js
const { address } = await wc.account();                  // the user picks a wallet; nothing is signed
const member = await wc.get('member:' + address);         // what does your app know about that wallet?
```

Sirve para personalizar la vista. No demuestra nada: cualquiera puede decir que es otra wallet.

### Más de 1.000 entradas

`wc.list` devuelve como mucho 1.000 entradas por llamada y no tiene «página siguiente». Para recorrer más, pide tramos con prefijos más largos: con claves como `post:00001234`, el prefijo `post:00001` trae las entradas 1000 a 1999. Es otra razón para rellenar los números con ceros.

## Contenido retirado o borrado

Quienes tienen stake pueden votar que algo deje de servirse, y en casos graves que se borre. El operador de un nodo puede además bloquear contenido en su nodo. Tu aplicación tiene que contar con ello:

- **Una entrada retirada sigue saliendo en las listas** con su clave, con `hidden: true` y con el valor a `null`. Si tu código da por hecho que todo valor existe, fallará.

  ```js
  const posts = await wc.list('post:');
  list.replaceChildren(...posts.reverse().map(({ key, value, hidden }) => {
    const li = document.createElement('li');
    if (hidden) li.textContent = '(withdrawn by the validators)';
    else li.textContent = value.text;                               // textContent: no HTML is ever executed
    return li;
  }));
  ```

- **La retirada afecta a lo que los nodos sirven, no a lo que tu lógica ve.** Para la lógica el dato sigue existiendo: los recuentos y las reglas del tipo «ya has votado» se comportan igual. El borrado sí lo elimina.
- **Si se retira la aplicación entera**, los nodos dejan de servir su página y su almacén (responden con el código HTTP 451).
- **Una aplicación borrada no puede volver a publicarse**, y sus operaciones fallan con `erased`. Los tokens que tuviera vuelven a quien la publicó.

La mejor prevención es que quien administra la aplicación pueda borrar lo que no deba estar, y que haya una forma visible de avisarle.

## Publicar y actualizar

**Desde la web.** Con tu wallet abierta, en **Apps**, arrastra la carpeta (o un `.zip`). El navegador la empaqueta y, antes de pedirte la firma, muestra qué ficheros contiene, si incluye lógica y cuánto consumirá. Para una versión nueva, suelta la carpeta en la ficha de la aplicación.

**Desde la terminal.**

```sh
# Any machine with Node 22.7 or later
npm install -g github:oegea/webchain

webchain wallet new deploy                 # a wallet just for publishing; prints its address
#   send it a few tokens from your own wallet, then:
webchain deploy ./my-app --from deploy --node https://your-node.example
#   → prints the app id (s1f…). Keep it.
webchain deploy ./my-app --from deploy --node https://your-node.example --update s1f…   # a new version
```

Para automatizarlo (por ejemplo, en un sistema de integración continua), la clave puede llegar en la variable de entorno `WEBCHAIN_KEY` en vez de estar en un fichero. Usa para eso una wallet dedicada con poco saldo: un secreto en un servicio externo es tan seguro como ese servicio.

Lo que hay que saber:

- **Publicar es una operación** (`deploy`), firmada por tu wallet, que queda como titular. Solo ella puede publicar versiones nuevas.
- **El coste depende del tamaño comprimido**: ahora mismo, {{tokens:storagePerKb}} por KB, con un máximo de {{param:maxZipKb}} KB. Cada versión nueva se paga entera.
- **El identificador** de la aplicación empieza por `s` y sale de la operación que la creó. Su almacén principal empieza por `d`.
- En cuanto el bloque es definitivo, la aplicación responde en `nodo/<identificador>/` en todos los nodos.
- Una versión nueva sustituye página y lógica. **El almacén, el identificador, los nombres y el saldo se conservan.**
- Al empaquetar una carpeta desde la terminal se omiten los ficheros y carpetas cuyo nombre empieza por punto, y `node_modules`.

## Nombres y dominios

**Un nombre** es una dirección corta: `nodo/mi-app/` en vez de `nodo/s1f…/`.

- Según las reglas actuales, de 3 a 32 caracteres: letras minúsculas, números y guiones, empezando por letra. Hay nombres reservados (`root`, `www`, `api`, `admin`, `wallet`…).
- Se alquila por días (según las reglas actuales, hasta 365 de una vez), con renovación automática opcional. Si la renovación está activada y hay saldo, se renueva solo por el mismo periodo; si no hay saldo, la renovación se desactiva y el nombre caduca.
- El precio por día depende de la longitud. Hoy: {{tokens:nameShort}} los de 3 o 4 caracteres, {{tokens:nameMid}} los de 5 a 7 y {{tokens:nameLong}} los de 8 o más.
- Un nombre caducado queda libre, y otra persona puede alquilarlo y apuntarlo a otra aplicación. La tuya sigue accesible por su identificador.

```sh
webchain name rent my-app --days 30 --auto
webchain name point my-app s1f…
```

**Un dominio propio** (`shop.example.com`) puede abrir directamente tu aplicación. Son tres pasos:

```sh
# 1. Rent it and point it at your app
webchain domain rent shop.example.com --days 30 --auto --target s1f… --from deploy

# 2. In your DNS provider
_webchain.shop.example.com   TXT     webchain=w3f9a…        (the wallet that rented it)
shop.example.com             CNAME   your-node.example

# 3. Check
webchain domain check shop.example.com
```

- La entrada TXT del DNS prueba que el dominio es tuyo. Al pedir la comprobación (cuesta, ahora mismo, {{tokens:domainCheckFee}}), dos validadores consultan el DNS y anotan en el libro lo que vieron; con dos de acuerdo, queda comprobado. Según las reglas actuales hacen falta dos para que ninguno pueda falsearlo solo (uno, si la red solo tiene un validador).
- El CNAME dirige a los visitantes hacia un nodo. **El dominio depende del nodo al que lo apuntes**; la ruta en la red funciona en todos.
- El alquiler cuesta, ahora mismo, {{tokens:domainDay}} por día.
- Tu aplicación no necesita cambios: la librería detecta que está en un dominio propio y sabe dónde abrir la wallet.

## La API HTTP del nodo

Todo lo que muestra la web sale de aquí, en JSON y sin autenticación. La base es `https://<nodo>/_/api/`. Los importes van siempre en unidades mínimas. Los errores son códigos estables (`{ "error": "codigo", "detail": {…} }`), no frases.

### Lectura (GET)

| Ruta | Devuelve |
| --- | --- |
| `status` | El estado de la red: identificador (`chain`), token, altura, validadores, versión de protocolo, suministro, **ajustes vigentes (`params`)**, comisión máxima de una operación de aplicación sin contar su tamaño (`maxFee`), comisiones (`fees`: `perKb`, lo que paga cada KB de operación, 0 antes de la versión 5 del protocolo; `app` y `root`, la comisión máxima sin tamaño de una operación de aplicación y de una de la red; `methods`, la de cada operación de la red que tiene tope propio), la última parada (`halt`; está en curso si `halt.until` es posterior a la hora actual), software del nodo. |
| `supply` | Cuánto existe, cuánto está en stake, cuánto se creó y cuánto se destruyó. |
| `account/<dirección>` | `{ address, balance, staked, nonce, next }`. `next` es el número que debe llevar la siguiente operación de esa wallet. No valida la dirección: con cualquier texto responde 200 con ceros. |
| `stake?address=<dirección>` | El stake por nodo, quién lo aportó y, para esa dirección, el rendimiento pendiente de cobrar. |
| `apps` | Las aplicaciones publicadas, con su ficha. |
| `resolve/<nombre o identificador>` | `{ service, store }`: a qué aplicación lleva un nombre. |
| `store/<almacén>?prefix=…&limit=…` | `{ items: [{ key, value }] }`. Límite por defecto 200, máximo 1.000. Si la aplicación de ese almacén está retirada, responde HTTP 451 con el error `hidden`. |
| `store/<almacén>/<clave>` | `{ value }`; `{ value: null }` si no existe; `{ value: null, hidden: true }` si es una entrada retirada. |
| `tx/<huella>` | Una operación con su recibo y los tokens que movió. |
| `block/<altura>` | Un bloque: quién lo propuso, sus operaciones y movimientos. |
| `blocks?limit=…&before=…` | Lista de bloques, del más reciente al más antiguo. |
| `activity`, `activity?address=…`, `activity?service=…` | Las últimas operaciones: de toda la red, de una wallet o de una aplicación. Como mucho 50, sin paginación. |
| `ledger?account=…&limit=…&before=…` | Movimientos de tokens, de toda la red o de una cuenta. |
| `domain/<dominio>` | Quién ha alquilado un dominio y si está comprobado. |
| `nodes` | Los nodos que este conoce. |
| `hidden` | Lo retirado: por votación y por decisión de este nodo. |

```sh
curl https://your-node.example/_/api/status                         # the network right now
curl https://your-node.example/_/api/resolve/my-app                 # name → { service, store }
curl "https://your-node.example/_/api/store/d1f…?prefix=post:&limit=20"
curl https://your-node.example/_/api/store/d1f…/total               # one value
curl https://your-node.example/_/api/account/w3f9a…                 # balance, stake, next nonce
curl https://your-node.example/_/api/tx/9c1e…                       # an operation and its receipt
curl "https://your-node.example/_/api/activity?service=s1f…"        # the latest operations of an app
```

### Escritura (POST)

Solo hay una ruta de escritura: `POST /_/api/tx` con el cuerpo `{ "tx": { … } }`. Responde cuando el bloque es definitivo, con la operación y su recibo. Si pasan 20 segundos sin confirmarse responde `{ hash, pending: true }`, y puedes consultar después `tx/<huella>`. Reenviar la misma operación firmada no la duplica.

Una operación tiene esta forma:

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

- `from` es la dirección: una `w` seguida de la clave pública (ed25519) en hexadecimal.
- `nonce` es el valor `next` que devuelve `account/<dirección>`. Evita que una operación pueda repetirse.
- `value` es opcional: el pago adjunto, en unidades.
- `sig` es la firma ed25519, en hexadecimal, del texto canónico de `{ chain, service, method, args, from, nonce, value }`, donde `chain` es el identificador de la red que devuelve `status`. «Canónico» significa JSON con las claves de cada objeto en orden alfabético y sin espacios.

No hace falta implementarlo a mano. La misma librería funciona en Node:

```js
// From Node (a bot, a script, a server): the same library, signing with a key you hold.
import * as wc from 'webchain/src/client.js';

const node = wc.connect('https://your-node.example');
const wallet = await wc.walletFromSecret(process.env.WEBCHAIN_KEY);
const out = await node.call(wallet, 's1f…', 'post', { text: 'Hello from a script' });
console.log(out.receipt.ok, out.receipt.result);
```

(Este fragmento es el de la guía de la web. No forma parte de las pruebas automáticas tal cual; la batería del proyecto usa esas mismas funciones.)

Desde Node, pasa siempre el almacén a `node.get` y `node.list`: sin él leen el almacén `root`, no el de tu aplicación.

Desde la terminal, `webchain call <identificador> <operación> '<json>'` hace lo mismo.

### Errores al enviar

Estos los devuelve el nodo sin que la operación llegue a entrar en un bloque (no se cobra nada):

| Código | Qué significa |
| --- | --- |
| `bad_tx` | La operación está mal formada: por ejemplo, el nombre de la operación no empieza por minúscula. (Los campos que no son suyos se descartan.) |
| `bad_json` | El cuerpo de la petición no es JSON válido. |
| `blob_too_big`, `blob_mismatch` | El zip supera el tamaño máximo, o no coincide con la huella y el tamaño firmados. |
| `bad_signature` | La firma no corresponde. |
| `bad_nonce` | Llegó fuera de orden. Vuelve a leer `next` y reintenta. |
| `cannot_pay_fee` | No hay saldo libre para lo que la operación puede llegar a consumir. `detail.need` es todo lo que hace falta tener: el caso peor de la comisión, el tamaño de la operación, el alojamiento del zip si lo trae, el pago adjunto y lo que necesitan tus otras operaciones en espera en ese nodo. |
| `tx_too_big` | La operación, con sus datos y su firma, supera el máximo: 32.768 bytes sin contar el zip (antes de la versión 5 del protocolo, 32.768 caracteres). |
| `too_many_pending` | Esa wallet tiene demasiadas operaciones en espera (HTTP 429). |
| `too_slow` | Una operación anterior de esa aplicación tardó demasiado en este nodo; las siguientes esperan unos minutos (HTTP 429). (La operación lenta no recibe este error: se queda en `pending`.) |
| `queue_full` | La cola del nodo está llena (HTTP 503). |
| `body_too_big` (HTTP 413), `bad_request`, `not_found` (404) | La petición es demasiado grande, está mal construida o pide algo que no existe. |
| `slow_down` | Demasiadas peticiones seguidas desde tu conexión (HTTP 429). Espera unos segundos. |

Y estos llegan en el recibo, con `ok: false` (la operación entró en un bloque y pagó su comisión):

| Código | Qué significa |
| --- | --- |
| el texto o código de tu `fail(...)` | Tu lógica la rechazó. |
| `out_of_gas` | Agotó el cómputo: por lo que hizo, por lo que guardó o, desde la versión 5 del protocolo, por lo que intentaba devolver (el resultado, o el detalle de un error, también consumen). Reparte el trabajo en operaciones más pequeñas y devuelve menos. |
| `out_of_memory`, o el texto `out of memory` | Usó demasiada memoria (el intérprete creció por encima de 64 MB, o una sola reserva pasó de 1 MB). |
| `unsupported keyword: export` (u otro error de sintaxis) | Hay en la lógica un `export` que no es `export function` al principio de línea, o un `import`. Fallan todas las operaciones. |
| `no_method` | Tu lógica no tiene esa operación (o no está exportada como `export function`). |
| `no_service`, `no_logic` | La aplicación no existe, o no tiene lógica. |
| `insufficient_funds` | Tu aplicación quiso pagar más de lo que tiene (o, rara vez, el saldo para el pago adjunto se gastó antes en el mismo bloque). |
| `value_too_big`, `bad_key`, `bad_result`, `too_many_events` | Un valor, una clave, el resultado o los avisos se salen de los límites. |
| `foreign_store` | Tu lógica quiso escribir en un almacén que no es suyo, o leer uno que no es suyo ni `root`. |
| `reserved_event`, `bad_amount`, `bad_recipient` | Un aviso de tipo `move`, o un `pay` con un importe o un destino no válidos. |
| `async_logic` | La función devolvió una promesa. |
| `halted` | La red está en una parada de emergencia y de momento no admite operaciones. |
| `erased` | La aplicación fue borrada por votación. |

**Siguiente:** [Un ejemplo completo, errores frecuentes y lista de comprobación](23-ejemplo-y-buenas-practicas.md)

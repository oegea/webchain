# Guía para desarrolladores: el modelo

**Para quién es:** para quien sabe hacer una página web con HTML y JavaScript y quiere publicar una aplicación en la red.

**Qué conviene haber leído antes:** [Qué es webchain](01-que-es.md). Si te interesa el porqué de los costes, [Cómo funciona la red](11-como-funciona.md).

La guía tiene cuatro páginas:

1. **El modelo** (esta): qué es una aplicación aquí, qué lleva dentro y cómo probarla.
2. [La lógica](21-la-logica.md): el código que ejecutan los validadores.
3. [La web, la firma y la API](22-la-web-y-la-api.md): la página, cómo pide firmar, la API HTTP, nombres, dominios y publicar.
4. [Un ejemplo completo, errores frecuentes y lista de comprobación](23-ejemplo-y-buenas-practicas.md).

Hay además un resumen compacto en inglés, pensado para agentes de IA: [`llms.txt`](../llms.txt).

Los ejemplos tomados de la guía de la web van en inglés; los de la carpeta `examples/` del repositorio (el club, el libro de visitas), en español, tal como están allí. En estas páginas «aplicación» y «servicio» son lo mismo, igual que «operación» y «método».

## Cinco palabras antes de empezar

| Palabra | Qué es |
| --- | --- |
| **Almacén** | La lista de pares clave–valor donde una aplicación guarda sus datos. Es pública. |
| **Identificador** | El de una aplicación empieza por `s`; el de su almacén, por `d`. |
| **Titular** | La wallet que publicó la aplicación. |
| **Recibo** | Lo que devuelve la red tras ejecutar una operación: si fue bien, el resultado, y cuánto costó. |
| **Unidades mínimas** | Los importes van siempre en enteros: 1 token = 1.000.000 unidades. |

## El modelo mental

Si vienes de hacer webs con un servidor detrás, hay que cambiar tres ideas.

**No hay servidor tuyo.** Una aplicación es un fichero zip que se guarda en el libro de la red. Dentro lleva dos cosas:

- **Páginas**: HTML, CSS, JavaScript, imágenes. Los nodos las entregan tal cual al navegador de quien visita. No ejecutan nada de tu página.
- **Lógica** (opcional): un fichero JavaScript con las reglas de tu aplicación. Este sí lo ejecutan los nodos, pero dentro de una caja cerrada: sin red, sin ficheros, sin reloj propio. Lo único que puede hacer es leer y escribir en el almacén de datos de tu aplicación y mover los tokens que la aplicación tenga.

**No hay sesiones ni cuentas de usuario.** Quien usa tu aplicación se identifica con su wallet, que es la misma en todas las aplicaciones. No guardas contraseñas ni correos. Lo único que la red te garantiza es **qué wallet firmó cada operación**, y con eso se construye todo lo demás.

**Leer y escribir son cosas muy distintas.**

| | Leer | Escribir |
| --- | --- | --- |
| Quién lo hace | Tu página, preguntando al nodo | Tu lógica, ejecutada por todos los validadores |
| Cuesta | Nada | Una comisión, que paga quien firma |
| Tarda | Lo que una petición web | Hasta que el bloque es definitivo |
| Hace falta wallet | No | Sí |

Tu página no puede escribir en el almacén. Solo puede pedir, en nombre de quien firma, que se ejecute una función de tu lógica. Esa función decide.

Esto es lo que hace fiables los datos: cualquiera puede modificar tu página en su navegador, pero nadie puede modificar la lógica que ejecutan los validadores, salvo su titular, y solo publicando una versión nueva, que queda a la vista.

**Todo es público.** El almacén lo puede leer cualquiera. No guardes nada secreto ni personal.

## Qué lleva el zip

```
my-app/
  index.html      ← la página
  logic.js        ← las reglas (opcional)
  app.json        ← título, descripción, icono y color (opcional)
  app.js, style.css, logo.svg ...
```

- **`index.html`** es lo que se entrega a quien abre la aplicación. Puede ir acompañado de todos los ficheros que necesite.
- **`logic.js`** contiene las funciones que se pueden pedir desde fuera. En vez de un solo fichero puedes usar una carpeta `logic/` con varios `.js`: se unen por orden alfabético de nombre.
- **`app.json`** solo sirve para presentarla. Admite `title` (hasta 40 caracteres), `description` (hasta 160), `icon` (un fichero de imagen del propio zip) y `color` (`#rrggbb`). Todo es opcional.

El zip tiene que traer `index.html`, lógica, o las dos cosas. Una aplicación puede ser solo página (una web estática) o solo lógica (un servicio que usan otras webs o programas).

Límites del zip: como mucho 500 ficheros; el tamaño comprimido máximo es un ajuste de la red (ahora mismo, {{param:maxZipKb}} KB); y no puede abrirse a más de veinte veces su tamaño comprimido (más 1 MB), ni a más de 64 MB en total.

## La aplicación más pequeña

Un contador que cualquiera puede subir. Son dos ficheros. Este ejemplo es el de la guía que trae la propia web, y su lógica se ejecuta en la batería de pruebas del proyecto.

`my-app/index.html`:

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

`my-app/logic.js`:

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

Qué pasa cuando alguien pulsa el botón:

1. La página llama a `wc.request('add', { by: 1 })`.
2. Se abre una ventana de la wallet, que es del nodo y no de tu aplicación. La persona ve qué se le pide y firma.
3. La operación viaja a la red. Un validador la mete en un bloque; todos ejecutan `add({ by: 1 })` y comprueban que les da lo mismo.
4. Cuando el bloque es definitivo, `wc.request` devuelve el **recibo**: si fue bien, lo que devolvió tu función y quién firmó.
5. La página vuelve a leer el total.

## Probarla en tu máquina

No hace falta gastar tokens de la red real para desarrollar. Puedes levantar en tu ordenador una red completa de un solo nodo, cuyos tokens son todos tuyos.

Requisito: Node.js 22.7 o posterior.

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain init            # una red nueva en tu máquina; te pide elegir una contraseña
webchain start           # abre http://localhost:8080
```

Después, en este orden:

**1. Publica tu carpeta.** Abre otra terminal, entra en la carpeta `webchain` y repite la línea del `alias` (solo vale en la terminal donde se escribió). Las órdenes que firman te piden la contraseña que elegiste en `init`. La aplicación responde ya en `http://localhost:8080/<identificador>/`; ponerle un nombre es opcional. También puedes publicar sin terminal: en `http://localhost:8080`, en **Apps**, arrastra la carpeta.

```sh
webchain deploy ../my-app                # imprime el identificador de la aplicación (empieza por s)
webchain name rent my-app --days 30
webchain name point my-app s1f…          # el identificador que imprimió deploy
```

Las órdenes firman con la wallet fundadora de esa red local si no indicas otra con `--from`.

**2. Ten en el navegador una wallet con saldo.** Sin esto, al pulsar el botón de tu aplicación se abre la ventana de firma y no hay con qué firmar. En la terminal, `webchain wallet export founder` enseña la clave privada de la wallet fundadora. En `http://localhost:8080`, pulsa **Ya tengo una → Una clave privada** y pégala. (Si ese navegador ya tiene wallets: pulsa tu wallet, arriba, para abrir **Tus wallets**, y usa **Añadir con clave privada**.)

**3. Abre la aplicación**: `http://localhost:8080/my-app/`, y pulsa el botón.

**4. Cambia y vuelve a publicar.** Cada cambio, también de la página o de los estilos, es una publicación nueva:

```sh
webchain deploy ../my-app --update s1f…
```

Y recargas. Los datos que la aplicación ya hubiera guardado se conservan entre versiones.

No puedes abrir `index.html` directamente desde el disco para probar: la página importa `/_/client.js`, que solo existe servida por un nodo. Para maquetar sin publicar cada vez, trabaja con datos de prueba y deja la importación para el final.

## Tus usuarios necesitan tokens

Es la primera pregunta de quien viene de hacer webs corrientes, y la respuesta condiciona el diseño:

- **Leer es libre.** Quien visita tu aplicación la ve entera sin wallet y sin tokens.
- **Escribir lo paga quien firma.** La comisión sale siempre de la wallet que firma la operación. Tu aplicación no puede pagarla por sus usuarios.
- **Quien no tiene wallet** y pulsa un botón que pide firma ve la ventana de la red diciéndole que aún no tiene wallet, con un enlace para crearla.
- **De dónde sacan los tokens:** de alguien que se los envíe. Tú mismo puedes enviárselos, y tu lógica puede pagar a una wallet con `pay` desde el saldo de la aplicación. El token no se vende: se da gratis a quien lo pide para probar la red ([Primeros pasos](05-primeros-pasos.md)).

Diseña pensando que la mayoría de tus visitantes solo leerá.

**Cuánto consume en la red en marcha, con los ajustes de hoy:** publicar cuesta {{tokens:storagePerKb}} por cada KB del zip (el contador de arriba ocupa menos de 1 KB); un nombre de 5 a 7 caracteres, {{tokens:nameMid}} por día; y cada pulsación del botón, del orden de {{fee:300}}, teniendo libres {{maxfee:app}}. Para publicar hay que tener libres además {{maxfee:transfer}}. Esas cifras son las de una operación de menos de 1 KB; desde la versión 5 del protocolo, si tu aplicación envía muchos datos en una operación, cada KB adicional consume {{tokens:storagePerKb}} más.

**Si usas un empaquetador** (Vite y similares), marca `/_/client.js` como externo: lo sirve el nodo y no debe entrar en tu paquete.

## Lo que conviene saber antes de seguir

- **El código de una aplicación publicada es público** y queda en el libro con su huella. Cualquiera puede comprobar qué código exacto ejecuta la red.
- **Solo la wallet que publicó una aplicación puede publicar una versión nueva.**
- **No existe una operación para despublicar.** Puedes publicar una versión nueva vacía de contenido y dejar de apuntarle su nombre, pero las versiones anteriores siguen en el libro. Los nodos conservan el zip de la versión vigente y el de la anterior; de las más antiguas guardan solo la huella. No lo tomes como un borrado: quien copió el libro antes puede conservarlas.
- **La red puede retirar o borrar contenido.** Quienes tienen stake pueden votar que una aplicación o un dato suyo deje de servirse, y en casos graves que se borre. Tu aplicación tiene que tolerarlo; se explica en [La web, la firma y la API](22-la-web-y-la-api.md). El porqué está en [Por qué existe y qué defiende](10-valores.md).
- **Los ajustes de la red cambian.** Las comisiones, los precios y varios límites los puede cambiar una votación. No los escribas a mano en tu código: léelos del nodo (`wc.status()` devuelve los vigentes en `params`).
- **Es software experimental.** No construyas sobre él nada que no puedas permitirte perder.

**Siguiente:** [La lógica](21-la-logica.md)

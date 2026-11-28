# La lógica: el código que ejecutan los validadores

**Para quién es:** para quien va a escribir el `logic.js` de una aplicación.

**Qué conviene haber leído antes:** [El modelo](20-desarrolladores.md).

Casi todas las reglas de esta página salen de una sola exigencia: **todos los validadores tienen que obtener exactamente el mismo resultado por separado**. Por eso la lógica corre en un intérprete cerrado, sin red, sin reloj propio y sin azar real. El apartado «Determinismo» lo detalla.

## Qué es una operación de tu lógica

Cada `export function` de tu `logic.js` es una operación que se puede pedir desde fuera por su nombre.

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

(Este ejemplo es de la guía de la web y se ejecuta en las pruebas del proyecto.)

Las reglas de forma, que fija el programa:

- Tiene que ser una **declaración** `export function nombre(...)` al principio de una línea, sin sangría.
- El nombre empieza por una letra **minúscula** y solo lleva letras, números y `_` (hasta 64 caracteres). Una operación cuyo nombre no cumpla eso (o empiece por `_`) no se puede pedir desde fuera: el nodo rechaza la petición con `bad_tx`.
- Recibe **un único argumento**: el objeto de datos que envió quien firma. Siempre es un objeto, nunca una lista.
- Lo que devuelve viaja de vuelta en el recibo y queda en el libro. Tiene que poder escribirse como JSON y ocupar como mucho 16 KB; y desde la versión 5 del protocolo consume cómputo, una unidad por byte, así que no caben más bytes que unidades de cómputo le queden a la operación (el tope es, ahora mismo, de {{param:gasLimit}}). Devuelve identificadores y cifras, y deja que la página lea los datos.
- Es **síncrona**. Si devuelve una promesa, la operación falla con `async_logic`. No hay nada que esperar: todo lo que la función puede consultar está ya disponible.
- Las funciones sin `export` son auxiliares.
- Con una carpeta `logic/`, los ficheros se unen uno tras otro por orden alfabético y comparten todo.
- El código que esté fuera de las funciones se ejecuta entero en cada operación: no guardes ahí nada que deba durar. Entre una operación y la siguiente solo persiste el almacén.

**Advertencia: un `export` mal puesto rompe toda la aplicación, y publicar no avisa.** El único `export` admitido es `export function nombre(…)` al principio de una línea. Con `export const`, `export async function`, `export default` o un `export function` con sangría, **todas** las operaciones fallan con `unsupported keyword: export`; con un `import`, con `could not load module`. Con `export { a }` o `export function* a()` la operación da `no_method`. Y una línea `export function x` dentro de un comentario de bloque o de un texto se registra como una operación que no existe (al pedirla falla con `'x' is not defined`). El zip se publica sin error y se cobra. **Prueba siempre una operación después de publicar.**

**No declares en el nivel superior nada que se llame `ctx`, `db`, `fail`, `pay`, `balanceOf` o `emit`.** Según el caso, sustituye en silencio a lo que da la red o rompe todas las operaciones (`redeclaration of 'ctx'`).

## Lo que tienes a mano

Dentro de la lógica no se importa nada. El intérprete te da un objeto `ctx`, un objeto `db` y cuatro funciones.

### `ctx`: los datos de la operación

| Campo | Qué es |
| --- | --- |
| `ctx.sender` | La dirección de la wallet que firmó. La calcula la red a partir de la firma: no se puede falsear. |
| `ctx.value` | El pago adjunto a la operación, en unidades mínimas. `0` si no hay pago. |
| `ctx.owner` | La dirección de la wallet que publicó la aplicación. |
| `ctx.time` | La hora del bloque, en milisegundos. Igual en todos los validadores. |
| `ctx.height` | El número del bloque. |
| `ctx.tx` | La huella de la operación: 64 caracteres, única. Sirve como identificador si no quieres llevar un contador. |
| `ctx.service` | El identificador de tu aplicación (empieza por `s`). |
| `ctx.store` | El identificador de su almacén principal (empieza por `d`). |
| `ctx.stores` | Todos los almacenes en los que tu aplicación puede escribir. |
| `ctx.proposer` | La dirección del validador que propuso el bloque. |
| `ctx.seed` | La semilla de `Math.random()` para esta operación. |
| `ctx.protocol` | La versión de protocolo vigente. |

`ctx` es de solo lectura.

Los importes van **siempre en unidades mínimas**: 1 token = 1.000.000 unidades. Es parte del mecanismo.

### `db`: el almacén

```js
db.get(key)          // el valor guardado, o undefined si no existe
db.set(key, value)   // guarda un valor (cualquier cosa que se pueda escribir como JSON)
db.del(key)          // borra la clave
```

- Una clave es un texto de 1 a 256 caracteres.
- Un valor ocupa como mucho 64 KB, ya escrito como JSON (en la práctica manda antes el tope de cómputo).
- **No hay forma de listar claves desde la lógica.** Lo que necesites recorrer, guárdalo con un contador (`post:00000001`, `post:00000002`…) y lleva la cuenta en otra clave.
- Las tres admiten un último argumento opcional con el identificador de otro almacén: `db.get(key, store)`. Solo puedes leer tus almacenes y `'root'`; el de otra aplicación da `foreign_store`.

- `db.set(clave, undefined)` borra la clave; `db.set(clave, null)` guarda `null`. Si el argumento del almacén llega como `undefined`, se escribe en el almacén principal sin error.

### Cómo depurar

- **No hay `console.log`** ni ninguna salida propia: el intérprete no ofrece nada más que lo de esta página.
- **Un error que no sea un `fail`** (una variable que no existe, un fallo de sintaxis) también rechaza la operación, y su texto llega en `receipt.error`. Es la primera pista.
- **Para ver un valor intermedio**, devuélvelo en el resultado o déjalo en un aviso con `emit('debug', { … })`: los dos llegan en el recibo **si la operación termina bien**. Si falla, el recibo solo trae el error: para sacar un valor de una operación que falla, pásalo en el propio fallo, `fail('debug', { valor })`, y llega en `receipt.detail` (si es pequeño: desde la versión 5 del protocolo el error y su detalle también consumen cómputo, y si no queda bastante la operación falla con `out_of_gas` y el detalle se pierde).
- **Para llamar a una operación sin página**: `webchain call <identificador> <operación> '<datos en JSON>'` imprime el resultado, o solo el código del error si la operación se rechaza (no el `detail`, ni los avisos: esos se ven en el Libro o en la ruta `tx/<huella>` de la API). Hay que publicar antes; no hay forma de ejecutar la lógica sin publicarla. `webchain call` no puede adjuntar un pago: `ctx.value` solo se prueba desde la página o desde un guion.
- **Cada operación queda en el Libro** de la web, con su recibo.

### `fail(mensaje)`

Rechaza la operación. La función se detiene, **nada de lo que hubiera escrito se guarda**, y el texto llega a la página en `receipt.error`.

`fail` es una excepción corriente de JavaScript. Si la envuelves en un `try { … } catch {}`, la operación sigue y puede terminar bien. Lo mismo pasa con los errores `foreign_store` y `bad_key`. No captures lo que no pienses tratar.

```js
if (db.get('by:' + ctx.sender)) fail('esta wallet ya ha firmado el libro');
```

Puedes pasar una frase, como arriba, o un código estable con datos: `fail('too_long', { max: 500 })`. Si el primer argumento es un identificador en minúsculas (letras, números y `_`), llega como `receipt.error` y los datos, que tienen que ser un objeto, como `receipt.detail`; así tu página puede traducirlo. Un mensaje de más de 300 caracteres se recorta.

### `pay(to, amount)`

Envía tokens **del saldo de la aplicación** a una wallet o a otra aplicación. `amount` va en unidades y tiene que ser un entero positivo. Falla si la aplicación no tiene suficiente.

`pay` solo comprueba la forma del destino, no que esa aplicación exista: un pago a un identificador mal copiado se pierde. Acepta el importe como texto (`"5"`). Y una aplicación solo recibe tokens por un pago adjunto o por el `pay` de otra aplicación: un envío normal a una aplicación se rechaza con `bad_recipient`.

### `balanceOf(account)`

El saldo, en unidades, de una wallet o de una aplicación. Sin argumento, el de tu aplicación.

### `emit(type, data)`

Deja un aviso público en el recibo de la operación. No modifica el almacén. Sirve para que quien consulte el libro vea qué pasó. Una operación puede emitir hasta 64 avisos de hasta 1.024 caracteres cada uno. Superar cualquiera de los dos límites da el mismo error, `too_many_events`. Si `data` lleva un campo `type`, pisa el primer argumento. El tipo `move` está reservado a la red.

## Almacenes de datos

Cada aplicación nace con un almacén propio: una lista de pares clave–valor que guardan todos los nodos. Cualquiera puede leerlo; solo tu lógica puede escribir en él.

**No es una base de datos con consultas.** Desde la página solo se puede pedir una clave exacta, o todas las claves que empiezan por un mismo prefijo, en orden alfabético. Por eso las preguntas que tu página necesitará hacer se deciden al elegir los nombres de las claves:

```
count                       un valor suelto
post:00000042               números rellenos con ceros, para que la lista salga en orden
comment:00000042:00000003   anidado: los comentarios de la entrada 42 empiezan por "comment:00000042:"
member:w3f9a…               una entrada por wallet
vote:7:w3f9a…               «¿esta wallet ya lo ha hecho?» en una sola lectura
```

Dos reglas prácticas. Como el orden es alfabético, rellena los números con ceros: si no, «10» queda antes que «9». Y si necesitas llegar al mismo dato por dos caminos, guarda dos claves en la misma operación.

**Almacenes adicionales.** Puedes crear almacenes compartidos entre varias aplicaciones tuyas (según las reglas actuales, hasta 8 aplicaciones por almacén y 8 almacenes por aplicación) con la operación `store_create`; desde la terminal, `webchain store-create <app> [<app>…]`. Se paga aparte de la comisión: ahora mismo, {{tokens:storeCreate}}. Aparecen en `ctx.stores`.

**Leer el estado de la red.** Tu lógica puede **leer** (no escribir) el almacén de la propia red, pasando `'root'` como almacén. Así una aplicación puede, por ejemplo, dejar votar según el stake. El blog de novedades del repositorio (`examples/blog`) lo hace así:

```js
const root = (key) => db.get(key, 'root');
const power = (wallet) => root('staked:' + wallet) ?? 0;   // lo que esa wallet tiene en stake
const totalStake = () => root('staked_total') ?? 0;
```

Ten presente que los nombres de esas claves son un detalle interno de las reglas de la red, y unas reglas nuevas podrían cambiarlos.

## Identidad y permisos

Una web tradicional decide quién puede hacer qué a partir de una sesión. Aquí la red garantiza un único hecho, de forma absoluta: qué wallet firmó. Todos los permisos salen de comparar ese dato con otros que tu lógica conoce.

- **De quién es cada cosa:** guarda `ctx.sender` junto a cada dato que alguien crea.
- **Acciones del administrador:** compara `ctx.sender` con `ctx.owner`.

  ```js
  if (ctx.sender !== ctx.owner) fail('Only the publisher can open a poll.');
  ```

- **Que cada uno toque solo lo suyo:** lo más robusto es que la wallet forme parte de la clave. No hay nada que comprobar: nadie puede construir la clave de otro.

  ```js
  const key = (wallet, id) => 'note:' + wallet + ':' + String(id).padStart(6, '0');
  db.set(key(ctx.sender, id), { text: text.trim(), updated: ctx.time });
  ```

- **Nada secreto.** El almacén es público. No guardes contraseñas, claves ni datos personales. Sobre los datos personales, ver [Datos personales](16-datos-personales.md).

La página puede preguntar al visitante qué wallet usa (`wc.account()`), pero eso es lo que la persona dice, no algo que haya demostrado. Sirve para personalizar la vista, no para proteger nada. Los permisos de verdad se comprueban en la lógica.

## Pagos

Una operación puede llevar tokens adjuntos. El orden es este:

1. Quien firma ve el importe en la ventana de su wallet, destacado, antes de firmar.
2. La red mueve ese importe al saldo de tu aplicación **antes** de ejecutar tu lógica.
3. Tu lógica lo ve en `ctx.value` y decide.
4. Si tu lógica rechaza la operación (o falla por cualquier motivo), **el pago no se hace**. No existe «cobrado pero no entregado».
5. Si la acepta, el pago queda en el saldo de la aplicación hasta que tu lógica lo envíe con `pay`.

Un club con cuota de entrada (es `examples/club/logic.js`, que se prueba en la red de varios nodos del proyecto):

```js
const PRICE = 2_000_000; // 2 tokens, en unidades mínimas

export function join({ name }) {
  if (db.get('member:' + ctx.sender)) fail('Ya eres socio.');
  if (ctx.value < PRICE) fail('La cuota son 2 tokens.');
  pay(ctx.owner, ctx.value); // la cuota va a la wallet de quien publicó la app
  const n = (db.get('count') ?? 0) + 1;
  db.set('count', n);
  db.set('member:' + ctx.sender, { n, name: String(name ?? '').slice(0, 30) || 'socio', since: ctx.time });
  return { member: n };
}
```

Lo que no envíes con `pay` se queda en la aplicación. Puede ser justo lo que quieres: una tienda que retiene el pago hasta que el vendedor confirma el envío, o lo devuelve.

Un pago de una aplicación a otra solo le abona saldo: no ejecuta nada en la otra.

## Determinismo: lo que no se puede usar

Todos los validadores tienen que obtener exactamente el mismo resultado por separado. Para garantizarlo, tu lógica corre en un intérprete de JavaScript cerrado, idéntico en todos los nodos, del que se ha quitado todo lo que podría dar un resultado distinto en cada máquina.

- **No hay red.** No existe `fetch`. Si necesitas un dato de fuera (un precio, un resultado), alguien tiene que escribirlo en el almacén con una operación firmada.
- **No hay ficheros, temporizadores ni módulos.**

- **Faltan cosas que un navegador sí tiene:** no hay `Intl`, `TextEncoder`, `crypto`, `URL` ni `atob`. `toLocaleString()` existe, pero sin datos de idioma: devuelve el número sin formato.
- **No hay reloj propio.** `Date.now()` y `new Date()` devuelven la hora del bloque, la misma que `ctx.time`. Avanza de bloque en bloque, no de forma continua. La zona horaria es siempre UTC.
- **No hay azar real.** `Math.random()` funciona, pero su semilla sale del bloque: todos los validadores obtienen la misma secuencia. Peor: la semilla se calcula a partir del bloque anterior y de la propia operación, así que **quien envía la operación puede calcular el resultado de antemano** y elegir cuándo y cómo enviarla; quien propone el bloque puede además retrasarla. Vale para un juego sin nada en juego; no vale cuando alguien tiene interés en el resultado.
- **Una operación se aplica entera o no se aplica.** Si la función llama a `fail`, lanza un error o agota su cómputo, ninguno de sus cambios se guarda y ningún pago se produce.

## Límites y costes

Hay dos clases de límite. Los que son **ajustes de la red** aparecen aquí con su valor de hoy y pueden cambiar por votación. Los demás los fija el programa.

### El cómputo

Cada operación dispone de un máximo de unidades de cómputo (ahora mismo, {{param:gasLimit}}). Si las agota, falla con `out_of_gas`. Cómo se consumen lo fija el programa:

| Qué | Unidades |
| --- | --- |
| `db.get`, `balanceOf` | 5 cada una |
| `db.del` | 5, más una por cada carácter de la clave completa (desde la versión 5 del protocolo; antes, 5) |
| `db.set` | 5, más una por cada carácter de la clave completa (incluye el identificador del almacén) y del valor escrito como JSON |
| `emit` | 5, más una por cada carácter del aviso |
| `pay` | 200 |
| El trabajo del intérprete | 250 por cada tramo de proceso (unos miles de instrucciones) |
| Buscar en textos (`indexOf`, `includes`, `split`, `replace`, `match`…) | Además, según el tamaño del texto y de lo buscado |
| `return …`, `fail(código, detalle)` | Una por cada byte de lo que queda en el recibo (desde la versión 5 del protocolo; antes, nada). Si no queda cómputo para pagarlo, la operación falla con `out_of_gas` y el detalle se pierde |

La consecuencia de diseño es clara: **guarda y devuelve poco en cada operación**. Una operación no puede escribir, entre todo, más caracteres que unidades tiene el tope (ahora mismo, {{param:gasLimit}}), menos lo que gaste en lo demás. No acumules una lista dentro de una sola clave (cada vez costaría más reescribirla) y reparte lo grande en varias operaciones.

### La comisión que paga quien firma

```
comisión = comisión base + cómputo usado × precio del cómputo + tamaño
tamaño   = KB que ocupa la operación (redondeando hacia arriba) × precio por KB
```

Hoy: la base es {{tokens:baseFee}}, cada unidad de cómputo cuesta {{tokens:gasPrice}} y cada KB de operación, {{tokens:storagePerKb}} (desde la versión 5 del protocolo; el mismo precio que el zip). El tamaño es el de la operación entera tal como se firma: el nombre de la función, los datos que le pasas y la firma, en bytes. No depende de lo que haga tu lógica ni sale de su tope de cómputo. Se cobra todo **también cuando tu lógica rechaza** la operación, porque los validadores hicieron el trabajo y la operación quedó en el libro. Por eso conviene comprobar en la página lo evidente (campos vacíos, textos largos) antes de pedir la firma, y no enviar en cada operación más datos de los que hacen falta.

Quien firma necesita saldo para el caso peor (la base, el tope entero de cómputo y el tamaño), aunque del cómputo solo pague lo usado.

### Otros límites que fija el programa

| Límite | Valor |
| --- | --- |
| Longitud de una clave | 256 caracteres |
| Tamaño de un valor | 64 KB |
| Tamaño del resultado de una función | 16 KB (y lo que permita el cómputo: desde la versión 5 del protocolo, una unidad por byte) |
| Avisos por operación | 64, de 1.024 caracteres |
| Una operación entera, con sus datos y su firma (sin contar el zip) | 32 KB (32.768 bytes desde la versión 5 del protocolo; antes, caracteres) |
| Niveles de anidamiento en los datos de entrada y en el resultado | 32 |
| Memoria | Una reserva suelta de más de 1 MB falla con el texto `out of memory`; si el intérprete crece por encima de 64 MB, la operación falla con `out_of_memory` (una operación así suele ser además demasiado lenta: ver la defensa de tiempo, abajo) |
| Operaciones de una misma wallet en espera de confirmación | 16 |
| Operaciones por bloque | 100 |

Hay además una defensa que no es una regla de la red sino de cada nodo: si una operación de tu aplicación tarda demasiado tiempo real en ejecutarse, el nodo que propone no la incluye y aparta tu aplicación unos minutos. Esa operación no llega a confirmarse (quien la envió recibe `pending`), y las siguientes de tu aplicación reciben `too_slow` en ese nodo durante ese rato.

## Lógica en varios ficheros

```
my-app/
  logic/
    00-helpers.js     ← se unen por orden alfabético
    orders.js
    catalogue.js
```

Solo cuentan los `.js` que están directamente en `logic/`, no en subcarpetas. Si hay también un `logic.js` en la raíz, se une con ellos.

## Publicar una versión nueva de la lógica

Una versión nueva sustituye la página y la lógica y **deja intacto el almacén**. No hay un paso de migración: lo que guardó la versión anterior sigue ahí con la forma que tenía, y la lógica nueva tiene que saber leerla. El patrón habitual es convertir cada dato la primera vez que se toca. (Este fragmento viene de la guía de la web; a diferencia de los anteriores, no forma parte de las pruebas automáticas del proyecto.)

```js
// A new version keeps the same data. Read old shapes and write the new one as you go.
export function rename({ name }) {
  const me = db.get('member:' + ctx.sender);
  if (!me) fail('You are not a member.');
  const v2 = typeof me === 'number' ? { since: me, name: '' } : me;      // version 1 stored just a date
  db.set('member:' + ctx.sender, { ...v2, name: String(name).slice(0, 40) });
}
```

Un límite conocido que afecta a quien usa tu aplicación: una operación no fija la versión del código al que va. La titular de una aplicación puede cambiar el código entre que alguien prepara una operación y esta se ejecuta.

**Siguiente:** [La web, la firma y la API](22-la-web-y-la-api.md)

# A lóxica: o código que executan os validadores

**Para quen é:** para quen vai escribir o `logic.js` dunha aplicación.

**Que convén ter lido antes:** [O modelo](20-desarrolladores.md).

Case todas as regras desta páxina saen dunha soa esixencia: **todos os validadores teñen que obter exactamente o mesmo resultado por separado**. Por iso a lóxica corre nun intérprete pechado, sen rede, sen reloxo propio e sen azar real. O apartado «Determinismo» detállao.

## Que é unha operación da túa lóxica

Cada `export function` do teu `logic.js` é unha operación que se pode pedir desde fóra polo seu nome.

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

(Este exemplo é da guía da web e execútase nas probas do proxecto.)

As regras de forma, que fixa o programa:

- Ten que ser unha **declaración** `export function nombre(...)` ao principio dunha liña, sen sangría.
- O nome empeza por unha letra **minúscula** e só leva letras, números e `_` (ata 64 caracteres). Unha operación cuxo nome non cumpra iso (ou empece por `_`) non se pode pedir desde fóra: o nodo rexeita a petición con `bad_tx`.
- Recibe **un único argumento**: o obxecto de datos que enviou quen asina. Sempre é un obxecto, nunca unha lista.
- O que devolve viaxa de volta no recibo e queda no libro. Ten que poder escribirse como JSON e ocupar como moito 16 KB; e desde a versión 5 do protocolo consome cómputo, unha unidade por byte, así que non caben máis bytes que unidades de cómputo lle queden á operación (o tope é, agora mesmo, de {{param:gasLimit}}). Devolve identificadores e cifras, e deixa que a páxina lea os datos.
- É **síncrona**. Se devolve unha promesa, a operación falla con `async_logic`. Non hai nada que agardar: todo o que a función pode consultar está xa dispoñible.
- As funcións sen `export` son auxiliares.
- Cun cartafol `logic/`, os ficheiros únense un tras outro por orde alfabética e compárteno todo.
- O código que estea fóra das funcións execútase enteiro en cada operación: non gardes aí nada que deba durar. Entre unha operación e a seguinte só persiste o almacén.

**Advertencia: un `export` mal posto rompe toda a aplicación, e publicar non avisa.** O único `export` admitido é `export function nombre(…)` ao principio dunha liña. Con `export const`, `export async function`, `export default` ou un `export function` con sangría, **todas** as operacións fallan con `unsupported keyword: export`; cun `import`, con `could not load module`. Con `export { a }` ou `export function* a()` a operación dá `no_method`. E unha liña `export function x` dentro dun comentario de bloque ou dun texto rexístrase como unha operación que non existe (ao pedila falla con `'x' is not defined`). O zip publícase sen erro e cóbrase. **Proba sempre unha operación despois de publicar.**

**Non declares no nivel superior nada que se chame `ctx`, `db`, `fail`, `pay`, `balanceOf` ou `emit`.** Segundo o caso, substitúe en silencio o que dá a rede ou rompe todas as operacións (`redeclaration of 'ctx'`).

## O que tes á man

Dentro da lóxica non se importa nada. O intérprete dáche un obxecto `ctx`, un obxecto `db` e catro funcións.

### `ctx`: os datos da operación

| Campo | Que é |
| --- | --- |
| `ctx.sender` | O enderezo da wallet que asinou. Calcúlao a rede a partir da sinatura: non se pode falsear. |
| `ctx.value` | O pagamento adxunto á operación, en unidades mínimas. `0` se non hai pagamento. |
| `ctx.owner` | O enderezo da wallet que publicou a aplicación. |
| `ctx.time` | A hora do bloque, en milisegundos. Igual en todos os validadores. |
| `ctx.height` | O número do bloque. |
| `ctx.tx` | A pegada da operación: 64 caracteres, única. Serve como identificador se non queres levar un contador. |
| `ctx.service` | O identificador da túa aplicación (empeza por `s`). |
| `ctx.store` | O identificador do seu almacén principal (empeza por `d`). |
| `ctx.stores` | Todos os almacéns nos que a túa aplicación pode escribir. |
| `ctx.proposer` | O enderezo do validador que propuxo o bloque. |
| `ctx.seed` | A semente de `Math.random()` para esta operación. |
| `ctx.protocol` | A versión de protocolo vixente. |

`ctx` é de só lectura.

Os importes van **sempre en unidades mínimas**: 1 token = 1.000.000 unidades. É parte do mecanismo.

### `db`: o almacén

```js
db.get(key)          // o valor gardado, ou undefined se non existe
db.set(key, value)   // garda un valor (calquera cousa que se poida escribir como JSON)
db.del(key)          // borra a chave
```

- Unha chave é un texto de 1 a 256 caracteres.
- Un valor ocupa como moito 64 KB, xa escrito como JSON (na práctica manda antes o tope de cómputo).
- **Non hai forma de listar chaves desde a lóxica.** O que precises percorrer, gárdao cun contador (`post:00000001`, `post:00000002`…) e leva a conta noutra chave.
- As tres admiten un último argumento opcional co identificador doutro almacén: `db.get(key, store)`. Só podes ler os teus almacéns e `'root'`; o doutra aplicación dá `foreign_store`.

- `db.set(clave, undefined)` borra a chave; `db.set(clave, null)` garda `null`. Se o argumento do almacén chega como `undefined`, escríbese no almacén principal sen erro.

### Como depurar

- **Non hai `console.log`** nin ningunha saída propia: o intérprete non ofrece nada máis que o desta páxina.
- **Un erro que non sexa un `fail`** (unha variable que non existe, un fallo de sintaxe) tamén rexeita a operación, e o seu texto chega en `receipt.error`. É a primeira pista.
- **Para ver un valor intermedio**, devólveo no resultado ou déixao nun aviso con `emit('debug', { … })`: os dous chegan no recibo **se a operación remata ben**. Se falla, o recibo só trae o erro: para sacar un valor dunha operación que falla, pásao no propio fallo, `fail('debug', { valor })`, e chega en `receipt.detail` (se é pequeno: desde a versión 5 do protocolo o erro e o seu detalle tamén consomen cómputo, e se non queda abondo a operación falla con `out_of_gas` e o detalle pérdese).
- **Para chamar a unha operación sen páxina**: `webchain call <identificador> <operación> '<datos en JSON>'` imprime o resultado, ou só o código do erro se a operación se rexeita (non o `detail`, nin os avisos: eses vense no Libro ou na ruta `tx/<huella>` da API). Hai que publicar antes; non hai forma de executar a lóxica sen publicala. `webchain call` non pode adxuntar un pagamento: `ctx.value` só se proba desde a páxina ou desde un guión.
- **Cada operación queda no Libro** da web, co seu recibo.

### `fail(mensaje)`

Rexeita a operación. A función detense, **nada do que escribise se garda**, e o texto chega á páxina en `receipt.error`.

`fail` é unha excepción corrente de JavaScript. Se a envolves nun `try { … } catch {}`, a operación segue e pode rematar ben. O mesmo pasa cos erros `foreign_store` e `bad_key`. Non captures o que non penses tratar.

```js
if (db.get('by:' + ctx.sender)) fail('esta wallet ya ha firmado el libro');
```

Podes pasar unha frase, como arriba, ou un código estable con datos: `fail('too_long', { max: 500 })`. Se o primeiro argumento é un identificador en minúsculas (letras, números e `_`), chega como `receipt.error` e os datos, que teñen que ser un obxecto, como `receipt.detail`; así a túa páxina pode traducilo. Unha mensaxe de máis de 300 caracteres recórtase.

### `pay(to, amount)`

Envía tokens **do saldo da aplicación** a unha wallet ou a outra aplicación. `amount` vai en unidades e ten que ser un enteiro positivo. Falla se a aplicación non ten suficiente.

`pay` só comproba a forma do destino, non que esa aplicación exista: un pagamento a un identificador mal copiado pérdese. Acepta o importe como texto (`"5"`). E unha aplicación só recibe tokens por un pagamento adxunto ou polo `pay` doutra aplicación: un envío normal a unha aplicación rexéitase con `bad_recipient`.

### `balanceOf(account)`

O saldo, en unidades, dunha wallet ou dunha aplicación. Sen argumento, o da túa aplicación.

### `emit(type, data)`

Deixa un aviso público no recibo da operación. Non modifica o almacén. Serve para que quen consulte o libro vexa que pasou. Unha operación pode emitir ata 64 avisos de ata 1.024 caracteres cada un. Superar calquera dos dous límites dá o mesmo erro, `too_many_events`. Se `data` leva un campo `type`, pisa o primeiro argumento. O tipo `move` está reservado á rede.

## Almacéns de datos

Cada aplicación nace cun almacén propio: unha lista de pares chave–valor que gardan todos os nodos. Calquera pode lelo; só a túa lóxica pode escribir nel.

**Non é unha base de datos con consultas.** Desde a páxina só se pode pedir unha chave exacta, ou todas as chaves que empezan por un mesmo prefixo, en orde alfabética. Por iso as preguntas que a túa páxina precisará facer decídense ao escoller os nomes das chaves:

```
count                       un valor solto
post:00000042               números recheos con ceros, para que a lista saia en orde
comment:00000042:00000003   aniñado: os comentarios da entrada 42 empezan por "comment:00000042:"
member:w3f9a…               unha entrada por wallet
vote:7:w3f9a…               «esta wallet xa o fixo?» nunha soa lectura
```

Dúas regras prácticas. Como a orde é alfabética, enche os números con ceros: se non, «10» queda antes ca «9». E se precisas chegar ao mesmo dato por dous camiños, garda dúas chaves na mesma operación.

**Almacéns adicionais.** Podes crear almacéns compartidos entre varias aplicacións túas (segundo as regras actuais, ata 8 aplicacións por almacén e 8 almacéns por aplicación) coa operación `store_create`; desde o terminal, `webchain store-create <app> [<app>…]`. Págase á parte da comisión: agora mesmo, {{tokens:storeCreate}}. Aparecen en `ctx.stores`.

**Ler o estado da rede.** A túa lóxica pode **ler** (non escribir) o almacén da propia rede, pasando `'root'` como almacén. Así unha aplicación pode, por exemplo, deixar votar segundo o stake. O blog de novidades do repositorio (`examples/blog`) faino así:

```js
const root = (key) => db.get(key, 'root');
const power = (wallet) => root('staked:' + wallet) ?? 0;   // o que esa wallet ten en stake
const totalStake = () => root('staked_total') ?? 0;
```

Ten presente que os nomes desas chaves son un detalle interno das regras da rede, e unhas regras novas poderían cambialos.

## Identidade e permisos

Unha web tradicional decide quen pode facer que a partir dunha sesión. Aquí a rede garante un único feito, de forma absoluta: que wallet asinou. Todos os permisos saen de comparar ese dato con outros que a túa lóxica coñece.

- **De quen é cada cousa:** garda `ctx.sender` xunto a cada dato que alguén crea.
- **Accións do administrador:** compara `ctx.sender` con `ctx.owner`.

  ```js
  if (ctx.sender !== ctx.owner) fail('Only the publisher can open a poll.');
  ```

- **Que cada un toque só o seu:** o máis robusto é que a wallet forme parte da chave. Non hai nada que comprobar: ninguén pode construír a chave doutro.

  ```js
  const key = (wallet, id) => 'note:' + wallet + ':' + String(id).padStart(6, '0');
  db.set(key(ctx.sender, id), { text: text.trim(), updated: ctx.time });
  ```

- **Nada secreto.** O almacén é público. Non gardes contrasinais, chaves nin datos persoais. Sobre os datos persoais, ver [Datos persoais](16-datos-personales.md).

A páxina pode preguntarlle ao visitante que wallet usa (`wc.account()`), pero iso é o que a persoa di, non algo que demostrase. Serve para personalizar a vista, non para protexer nada. Os permisos de verdade compróbanse na lóxica.

## Pagamentos

Unha operación pode levar tokens adxuntos. A orde é esta:

1. Quen asina ve o importe na xanela da súa wallet, destacado, antes de asinar.
2. A rede move ese importe ao saldo da túa aplicación **antes** de executar a túa lóxica.
3. A túa lóxica veo en `ctx.value` e decide.
4. Se a túa lóxica rexeita a operación (ou falla por calquera motivo), **o pagamento non se fai**. Non existe «cobrado pero non entregado».
5. Se a acepta, o pagamento queda no saldo da aplicación ata que a túa lóxica o envíe con `pay`.

Un club con cota de entrada (é `examples/club/logic.js`, que se proba na rede de varios nodos do proxecto):

```js
const PRICE = 2_000_000; // 2 tokens, en unidades mínimas

export function join({ name }) {
  if (db.get('member:' + ctx.sender)) fail('Ya eres socio.');
  if (ctx.value < PRICE) fail('La cuota son 2 tokens.');
  pay(ctx.owner, ctx.value); // a cota vai á wallet de quen publicou a app
  const n = (db.get('count') ?? 0) + 1;
  db.set('count', n);
  db.set('member:' + ctx.sender, { n, name: String(name ?? '').slice(0, 30) || 'socio', since: ctx.time });
  return { member: n };
}
```

O que non envíes con `pay` queda na aplicación. Pode ser xusto o que queres: unha tenda que retén o pagamento ata que o vendedor confirma o envío, ou o devolve.

Un pagamento dunha aplicación a outra só lle aboa saldo: non executa nada na outra.

## Determinismo: o que non se pode usar

Todos os validadores teñen que obter exactamente o mesmo resultado por separado. Para garantilo, a túa lóxica corre nun intérprete de JavaScript pechado, idéntico en todos os nodos, do que se quitou todo o que podería dar un resultado distinto en cada máquina.

- **Non hai rede.** Non existe `fetch`. Se precisas un dato de fóra (un prezo, un resultado), alguén ten que escribilo no almacén cunha operación asinada.
- **Non hai ficheiros, temporizadores nin módulos.**

- **Faltan cousas que un navegador si ten:** non hai `Intl`, `TextEncoder`, `crypto`, `URL` nin `atob`. `toLocaleString()` existe, pero sen datos de idioma: devolve o número sen formato.
- **Non hai reloxo propio.** `Date.now()` e `new Date()` devolven a hora do bloque, a mesma que `ctx.time`. Avanza de bloque en bloque, non de forma continua. O fuso horario é sempre UTC.
- **Non hai azar real.** `Math.random()` funciona, pero a súa semente sae do bloque: todos os validadores obteñen a mesma secuencia. Peor: a semente calcúlase a partir do bloque anterior e da propia operación, así que **quen envía a operación pode calcular o resultado de antemán** e escoller cando e como enviala; quen propón o bloque pode ademais atrasala. Vale para un xogo sen nada en xogo; non vale cando alguén ten interese no resultado.
- **Unha operación aplícase enteira ou non se aplica.** Se a función chama a `fail`, lanza un erro ou esgota o seu cómputo, ningún dos seus cambios se garda e ningún pagamento se produce.

## Límites e custos

Hai dúas clases de límite. Os que son **axustes da rede** aparecen aquí co seu valor de hoxe e poden cambiar por votación. Os demais fíxaos o programa.

### O cómputo

Cada operación dispón dun máximo de unidades de cómputo (agora mesmo, {{param:gasLimit}}). Se as esgota, falla con `out_of_gas`. Como se consomen fíxao o programa:

| Que | Unidades |
| --- | --- |
| `db.get`, `balanceOf` | 5 cada unha |
| `db.del` | 5, máis unha por cada carácter da chave completa (desde a versión 5 do protocolo; antes, 5) |
| `db.set` | 5, máis unha por cada carácter da chave completa (inclúe o identificador do almacén) e do valor escrito como JSON |
| `emit` | 5, máis unha por cada carácter do aviso |
| `pay` | 200 |
| O traballo do intérprete | 250 por cada tramo de proceso (uns miles de instrucións) |
| Buscar en textos (`indexOf`, `includes`, `split`, `replace`, `match`…) | Ademais, segundo o tamaño do texto e do buscado |
| `return …`, `fail(código, detalle)` | Unha por cada byte do que queda no recibo (desde a versión 5 do protocolo; antes, nada). Se non queda cómputo para pagalo, a operación falla con `out_of_gas` e o detalle pérdese |

A consecuencia de deseño é clara: **garda e devolve pouco en cada operación**. Unha operación non pode escribir, entre todo, máis caracteres que unidades ten o tope (agora mesmo, {{param:gasLimit}}), menos o que gaste no demais. Non acumules unha lista dentro dunha soa chave (cada vez custaría máis reescribila) e reparte o grande en varias operacións.

### A comisión que paga quen asina

```
comisión = comisión base + cómputo usado × prezo do cómputo + tamaño
tamaño   = KB que ocupa a operación (redondeando cara arriba) × prezo por KB
```

Hoxe: a base é {{tokens:baseFee}}, cada unidade de cómputo custa {{tokens:gasPrice}} e cada KB de operación, {{tokens:storagePerKb}} (desde a versión 5 do protocolo; o mesmo prezo que o zip). O tamaño é o da operación enteira tal como se asina: o nome da función, os datos que lle pasas e a sinatura, en bytes. Non depende do que faga a túa lóxica nin sae do seu tope de cómputo. Cóbrase todo **tamén cando a túa lóxica rexeita** a operación, porque os validadores fixeron o traballo e a operación quedou no libro. Por iso convén comprobar na páxina o evidente (campos baleiros, textos longos) antes de pedir a sinatura, e non enviar en cada operación máis datos dos que fan falta.

Quen asina precisa saldo para o caso peor (a base, o tope enteiro de cómputo e o tamaño), aínda que do cómputo só pague o usado.

### Outros límites que fixa o programa

| Límite | Valor |
| --- | --- |
| Lonxitude dunha chave | 256 caracteres |
| Tamaño dun valor | 64 KB |
| Tamaño do resultado dunha función | 16 KB (e o que permita o cómputo: desde a versión 5 do protocolo, unha unidade por byte) |
| Avisos por operación | 64, de 1.024 caracteres |
| Unha operación enteira, cos seus datos e a súa sinatura (sen contar o zip) | 32 KB (32.768 bytes desde a versión 5 do protocolo; antes, caracteres) |
| Niveis de aniñamento nos datos de entrada e no resultado | 32 |
| Memoria | Unha reserva solta de máis de 1 MB falla co texto `out of memory`; se o intérprete medra por riba de 64 MB, a operación falla con `out_of_memory` (unha operación así adoita ser ademais demasiado lenta: ver a defensa de tempo, abaixo) |
| Operacións dunha mesma wallet en espera de confirmación | 16 |
| Operacións por bloque | 100 |

Hai ademais unha defensa que non é unha regra da rede senón de cada nodo: se unha operación da túa aplicación tarda demasiado tempo real en executarse, o nodo que propón non a inclúe e aparta a túa aplicación uns minutos. Esa operación non chega a confirmarse (quen a enviou recibe `pending`), e as seguintes da túa aplicación reciben `too_slow` nese nodo durante ese anaco.

## Lóxica en varios ficheiros

```
my-app/
  logic/
    00-helpers.js     ← únense por orde alfabética
    orders.js
    catalogue.js
```

Só contan os `.js` que están directamente en `logic/`, non en subcartafoles. Se hai tamén un `logic.js` na raíz, únese con eles.

## Publicar unha versión nova da lóxica

Unha versión nova substitúe a páxina e a lóxica e **deixa intacto o almacén**. Non hai un paso de migración: o que gardou a versión anterior segue aí coa forma que tiña, e a lóxica nova ten que saber lela. O patrón habitual é converter cada dato a primeira vez que se toca. (Este fragmento vén da guía da web; a diferenza dos anteriores, non forma parte das probas automáticas do proxecto.)

```js
// A new version keeps the same data. Read old shapes and write the new one as you go.
export function rename({ name }) {
  const me = db.get('member:' + ctx.sender);
  if (!me) fail('You are not a member.');
  const v2 = typeof me === 'number' ? { since: me, name: '' } : me;      // version 1 stored just a date
  db.set('member:' + ctx.sender, { ...v2, name: String(name).slice(0, 40) });
}
```

Un límite coñecido que afecta a quen usa a túa aplicación: unha operación non fixa a versión do código ao que vai. A titular dunha aplicación pode cambiar o código entre que alguén prepara unha operación e esta se executa.

**Seguinte:** [A web, a sinatura e a API](22-la-web-y-la-api.md)

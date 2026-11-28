# Era logica: eth còdi qu’executen es validadors

**Entà qui ei:** entà qui va a escríuer eth `logic.js` d’ua aplicacion.

**Qué conven auer liejut abans:** [Eth modèl](20-desarrolladores.md).

Lèu totes es règles d’aguesta pagina gessen d’ua soleta exigéncia: **toti es validadors an d’obtier exactament eth madeish resultat per separat**. Per aquerò era logica cor en un interprèt barrat, sense hilat, sense relòtge pròpri e sense azard reau. Er apartat «Determinisme» ac detalhe.

## Qué ei ua operacion dera tua logica

Cada `export function` deth tòn `logic.js` ei ua operacion que se pòt demanar des de dehòra peth sòn nòm.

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

(Aguest exemple ei dera guida dera web e s’execute enes pròves deth projècte.)

Es règles de forma, que fixe eth programa:

- A d’èster ua **declaracion** `export function nombre(...)` ath començament d’ua linha, sense sangria.
- Eth nòm comence per ua letra **minuscula** e sonque pòrte letres, numèros e `_` (enquia 64 caractèrs). Ua operacion qu’eth sòn nòm non complisque aquerò (o comence per `_`) non se pòt demanar des de dehòra: eth nòde refuse era peticion damb `bad_tx`.
- Recep **un solet argument**: er objècte de donades qu’envièc qui signe. Tostemp ei un objècte, jamès ua lista.
- Çò que torne viatge de tornada en recebut e demore en libre. S’a de poder escríuer coma JSON e ocupar coma maxim 16 KB; e des dera version 5 deth protocòl consumís calcul, ua unitat per byte, atau que non i caben mès bytes qu’unitats de calcul li demoren ara operacion (eth maxim ei, ara madeish, de {{param:gasLimit}}). Torna identificadors e chifres, e dèisha qu’era pagina liege es donades.
- Ei **sincròna**. Se torne ua promesa, era operacion falhe damb `async_logic`. Non i a arren entà demorar: tot çò qu’era foncion pòt consultar ei ja disponible.
- Es foncions sense `export` son auxiliares.
- Damb ua carpeta `logic/`, es fichèrs se junhen un darrèr er aute per orde alfabetic e ac compartissen tot.
- Eth còdi que sigue dehòra des foncions s’execute sancer en cada operacion: non i sauves arren qu’age de durar. Entre ua operacion e era seguenta sonque persistís eth magasèm.

**Avertiment: un `export` mau metut trinque tota era aplicacion, e publicar non avise.** Eth solet `export` admetut ei `export function nombre(…)` ath començament d’ua linha. Damb `export const`, `export async function`, `export default` o un `export function` damb sangria, **totes** es operacions falhen damb `unsupported keyword: export`; damb un `import`, damb `could not load module`. Damb `export { a }` o `export function* a()` era operacion da `no_method`. E ua linha `export function x` laguens d’un comentari de blòc o d’un tèxte se registre coma ua operacion que non existís (en demanar-la falhe damb `'x' is not defined`). Eth zip se publique sense error e se crube. **Pròva tostemp ua operacion dempús de publicar.**

**Non declares en nivèu superior arren que se cride `ctx`, `db`, `fail`, `pay`, `balanceOf` o `emit`.** Segons eth cas, remplace en silenci çò que da er hilat o trinque totes es operacions (`redeclaration of 'ctx'`).

## Çò qu’as a man

Laguens dera logica non s’impòrte arren. Er interprèt te da un objècte `ctx`, un objècte `db` e quate foncions.

### `ctx`: es donades dera operacion

| Camp | Qué ei |
| --- | --- |
| `ctx.sender` | Era adreça dera wallet que signèc. La calcule er hilat a compdar dera signatura: non se pòt faussar. |
| `ctx.value` | Eth pagament adjunt ara operacion, en unitats minimes. `0` se non i a pagament. |
| `ctx.owner` | Era adreça dera wallet que publiquèc era aplicacion. |
| `ctx.time` | Era ora deth blòc, en millisegons. Parièra en toti es validadors. |
| `ctx.height` | Eth numèro deth blòc. |
| `ctx.tx` | Era emprenta dera operacion: 64 caractèrs, unica. Servís coma identificador se non vòs portar un compdador. |
| `ctx.service` | Er identificador dera tua aplicacion (comence per `s`). |
| `ctx.store` | Er identificador deth sòn magasèm principau (comence per `d`). |
| `ctx.stores` | Toti es magasèms qu’era tua aplicacion i pòt escríuer. |
| `ctx.proposer` | Era adreça deth validador que prepausèc eth blòc. |
| `ctx.seed` | Era grana de `Math.random()` entad aguesta operacion. |
| `ctx.protocol` | Era version de protocòl vigenta. |

`ctx` ei de sonque lectura.

Es impòrts van **tostemp en unitats minimes**: 1 token = 1.000.000 unitats. Ei part deth mecanisme.

### `db`: eth magasèm

```js
db.get(key)          // era valor sauvada, o undefined se non existís
db.set(key, value)   // sauve ua valor (quinsevolha causa que se pogue escríuer coma JSON)
db.del(key)          // esface era clau
```

- Ua clau ei un tèxte d’1 a 256 caractèrs.
- Ua valor ocupe coma maxim 64 KB, ja escrita coma JSON (ena practica mane abans eth limit de calcul).
- **Non i a cap de manèra de listar claus des dera logica.** Çò qu’ages de besonh de recórrer, sauva-ac damb un compdador (`post:00000001`, `post:00000002`…) e pòrta eth compde en ua auta clau.
- Es tres admeten un darrèr argument opcionau damb er identificador d’un aute magasèm: `db.get(key, store)`. Sonque pòs liéger es tòns magasèms e `'root'`; eth d’ua auta aplicacion da `foreign_store`.

- `db.set(clave, undefined)` esface era clau; `db.set(clave, null)` sauve `null`. Se er argument deth magasèm arribe coma `undefined`, s’escriu en magasèm principau sense error.

### Com depurar

- **Non i a `console.log`** ne cap de gessuda pròpria: er interprèt non aufrís arren mès que çò d’aguesta pagina.
- **Un error que non sigue un `fail`** (ua variabla que non existís, ua errada de sintaxi) tanben refuse era operacion, e eth sòn tèxte arribe en `receipt.error`. Ei era prumèra pista.
- **Entà veir ua valor intermediària**, torna-la en resultat o dèisha-la en un avís damb `emit('debug', { … })`: es dus arriben en recebut **s’era operacion acabe ben**. Se falhe, eth recebut sonque pòrte er error: entà trèir ua valor d’ua operacion que falhe, passa-la en pròpri fracàs, `fail('debug', { valor })`, e arribe en `receipt.detail` (s’ei petita: des dera version 5 deth protocòl er error e eth sòn detalh tanben consumissen calcul, e se non ne demore pro era operacion falhe damb `out_of_gas` e eth detalh se pèrd).
- **Entà cridar ua operacion sense pagina**: `webchain call <identificador> <operación> '<datos en JSON>'` imprimís eth resultat, o sonque eth còdi der error s’era operacion se refuse (non eth `detail`, ne es avisi: aqueri se ven en Libre o ena rota `tx/<huella>` dera API). Cau publicar abans; non i a cap de manèra d’executar era logica sense publicar-la. `webchain call` non pòt adjuntar un pagament: `ctx.value` sonque se pròve des dera pagina o des d’un guion.
- **Cada operacion demore en Libre** dera web, damb eth sòn recebut.

### `fail(mensaje)`

Refuse era operacion. Era foncion s’arture, **arren de çò qu’auesse escrit se sauve**, e eth tèxte arribe ara pagina en `receipt.error`.

`fail` ei ua excepcion correnta de JavaScript. Se l’envolopes en un `try { … } catch {}`, era operacion contunhe e pòt acabar ben. Madeish se passe damb es errors `foreign_store` e `bad_key`. Non captures çò que non penses tractar.

```js
if (db.get('by:' + ctx.sender)) fail('esta wallet ya ha firmado el libro');
```

Pòs passar ua frasa, coma ensús, o un còdi estable damb donades: `fail('too_long', { max: 500 })`. S’eth prumèr argument ei un identificador en minuscules (letres, numèros e `_`), arribe coma `receipt.error` e es donades, qu’an d’èster un objècte, coma `receipt.detail`; atau era tua pagina lo pòt arrevirar. Un messatge de mès de 300 caractèrs se retalhe.

### `pay(to, amount)`

Envie tokens **deth sòlde dera aplicacion** entà ua wallet o entà ua auta aplicacion. `amount` va en unitats e a d’èster un entièr positiu. Falhe s’era aplicacion non n’a pro.

`pay` sonque compròve era forma deth destin, non qu’aquera aplicacion existisque: un pagament a un identificador mau copiat se pèrd. Accèpte er impòrt coma tèxte (`"5"`). E ua aplicacion sonque recep tokens per un pagament adjunt o peth `pay` d’ua auta aplicacion: un enviament normau a ua aplicacion se refuse damb `bad_recipient`.

### `balanceOf(account)`

Eth sòlde, en unitats, d’ua wallet o d’ua aplicacion. Sense argument, eth dera tua aplicacion.

### `emit(type, data)`

Dèishe un avís public en recebut dera operacion. Non modifique eth magasèm. Servís entà que qui consulte eth libre veigue qué se passèc. Ua operacion pòt eméter enquia 64 avisi d’enquia 1.024 caractèrs cadun. Passar quinsevolh des dus limits da eth madeish error, `too_many_events`. Se `data` pòrte un camp `type`, aguest remplace eth prumèr argument. Eth tipe `move` ei reservat ar hilat.

## Magasèms de donades

Cada aplicacion nèish damb un magasèm pròpri: ua lista de pars clau–valor que sauven toti es nòdes. Quinsevolh lo pòt liéger; sonque era tua logica i pòt escríuer.

**Non ei ua basa de donades damb consultes.** Des dera pagina sonque se pòt demanar ua clau exacta, o totes es claus que comencen per un madeish prefix, en orde alfabetic. Per aquerò es preguntes qu’era tua pagina aurà besonh de hèr se decidissen en causir es nòms des claus:

```
count                       ua valor soleta
post:00000042               numèros aumplidi damb zèros, entà qu’era lista gesque en orde
comment:00000042:00000003   anidat: es comentaris dera entrada 42 comencen per "comment:00000042:"
member:w3f9a…               ua entrada per wallet
vote:7:w3f9a…               «aguesta wallet ja ac a hèt?» en ua soleta lectura
```

Dues règles practiques. Coma er orde ei alfabetic, aumplís es numèros damb zèros: se non, «10» demore abans que «9». E s’as de besonh d’arribar ara madeisha donada per dus camins, sauva dues claus ena madeisha operacion.

**Magasèms addicionaus.** Pòs crear magasèms compartidi entre diuèrses aplicacions tues (segons es règles actuaus, enquia 8 aplicacions per magasèm e 8 magasèms per aplicacion) damb era operacion `store_create`; des dera terminau, `webchain store-create <app> [<app>…]`. Se pague a despart dera comission: ara madeish, {{tokens:storeCreate}}. Apareishen en `ctx.stores`.

**Liéger er estat der hilat.** Era tua logica pòt **liéger** (non escríuer) eth magasèm deth pròpri hilat, en tot passar `'root'` coma magasèm. Atau ua aplicacion pòt, per exemple, deishar votar segons er stake. Eth blòg de novetats deth repositòri (`examples/blog`) ac hè atau:

```js
const root = (key) => db.get(key, 'root');
const power = (wallet) => root('staked:' + wallet) ?? 0;   // çò qu’aquera wallet a en stake
const totalStake = () => root('staked_total') ?? 0;
```

Tie present qu’es nòms d’aqueres claus son un detalh intèrn des règles der hilat, e ues règles naues les poirien cambiar.

## Identitat e permisi

Ua web tradicionau decidís qui pòt hèr qué a compdar d’ua session. Aciu er hilat garantís un solet hèt, de manèra absoluda: quina wallet signèc. Toti es permisi gessen de comparar aquera donada damb d’autes qu’era tua logica coneish.

- **De qui ei cada causa:** sauva `ctx.sender` ath costat de cada donada que quauqu’un cree.
- **Accions der administrador:** compara `ctx.sender` damb `ctx.owner`.

  ```js
  if (ctx.sender !== ctx.owner) fail('Only the publisher can open a poll.');
  ```

- **Que cadun tòque sonque çò de sòn:** çò de mès robust ei qu’era wallet hèsque part dera clau. Non i a arren entà comprovar: arrés pòt bastir era clau d’un aute.

  ```js
  const key = (wallet, id) => 'note:' + wallet + ':' + String(id).padStart(6, '0');
  db.set(key(ctx.sender, id), { text: text.trim(), updated: ctx.time });
  ```

- **Arren de secrèt.** Eth magasèm ei public. Non i sauves contrasenhes, claus ne donades personaus. Sus es donades personaus, veir [Donades personaus](16-datos-personales.md).

Era pagina pòt preguntar ath visitant quina wallet utilize (`wc.account()`), mès aquerò ei çò qu’era persona ditz, non quauquarren qu’age demostrat. Servís entà personalizar era vista, non entà protegir arren. Es permisi de vertat se compròven ena logica.

## Pagaments

Ua operacion pòt portar tokens adjunts. Er orde ei aguest:

1. Qui signe ve er impòrt ena hièstra dera sua wallet, destacat, abans de signar.
2. Er hilat mò aqueth impòrt entath sòlde dera tua aplicacion **abans** d’executar era tua logica.
3. Era tua logica lo ve en `ctx.value` e decidís.
4. S’era tua logica refuse era operacion (o falhe per quinsevolh motiu), **eth pagament non se hè**. Non existís «cobrat mès non autrejat».
5. Se l’accèpte, eth pagament demore en sòlde dera aplicacion enquia qu’era tua logica l’envie damb `pay`.

Un club damb quòta d’entrada (ei `examples/club/logic.js`, que se pròve en hilat de diuèrsi nòdes deth projècte):

```js
const PRICE = 2_000_000; // 2 tokens, en unitats minimes

export function join({ name }) {
  if (db.get('member:' + ctx.sender)) fail('Ya eres socio.');
  if (ctx.value < PRICE) fail('La cuota son 2 tokens.');
  pay(ctx.owner, ctx.value); // era quòta va entara wallet de qui publiquèc era app
  const n = (db.get('count') ?? 0) + 1;
  db.set('count', n);
  db.set('member:' + ctx.sender, { n, name: String(name ?? '').slice(0, 30) || 'socio', since: ctx.time });
  return { member: n };
}
```

Çò que non envies damb `pay` se demore ena aplicacion. Pòt èster just çò que vòs: ua botiga que reten eth pagament enquia qu’eth venedor confirme er enviament, o lo torne.

Un pagament d’ua aplicacion a ua auta sonque li abone sòlde: non execute arren ena auta.

## Determinisme: çò que non se pòt utilizar

Toti es validadors an d’obtier exactament eth madeish resultat per separat. Entà garantir-ac, era tua logica cor en un interprèt de JavaScript barrat, identic en toti es nòdes, que se n’a trèt tot çò que poirie dar un resultat diferent en cada maquina.

- **Non i a hilat.** Non existís `fetch`. S’as de besonh d’ua donada de dehòra (un prètz, un resultat), quauqu’un l’a d’escríuer en magasèm damb ua operacion signada.
- **Non i a fichèrs, temporizadors ne moduls.**

- **Manquen causes qu’un navegador òc qu’a:** non i a `Intl`, `TextEncoder`, `crypto`, `URL` ne `atob`. `toLocaleString()` existís, mès sense donades d’idiòma: torne eth numèro sense format.
- **Non i a relòtge pròpri.** `Date.now()` e `new Date()` tornen era ora deth blòc, era madeisha que `ctx.time`. Auance de blòc en blòc, non de manèra contunha. Era zòna orària ei tostemp UTC.
- **Non i a azard reau.** `Math.random()` foncione, mès era sua grana ges deth blòc: toti es validadors obtien era madeisha sequéncia. Pejor: era grana se calcule a compdar deth blòc anterior e dera pròpria operacion, atau que **qui envie era operacion pòt calcular eth resultat d’auança** e causir quan e com enviar-la; qui prepause eth blòc la pòt ath delà retardar. Vau entà un jòc sense arren en jòc; non vau quan quauqu’un a interès en resultat.
- **Ua operacion s’aplique sancera o non s’aplique.** S’era foncion cride `fail`, lance un error o agote eth sòn calcul, cap des sòns cambis se sauve e cap de pagament se produsís.

## Limits e còsti

I a dues classes de limit. Es que son **ajustaments der hilat** apareishen aciu damb era sua valor d’aué e pòden cambiar per votacion. Es auti les fixe eth programa.

### Eth calcul

Cada operacion dispause d’un maxim d’unitats de calcul (ara madeish, {{param:gasLimit}}). Se les agote, falhe damb `out_of_gas`. Com se consumissen ac fixe eth programa:

| Qué | Unitats |
| --- | --- |
| `db.get`, `balanceOf` | 5 cada ua |
| `db.del` | 5, mès ua per cada caractèr dera clau complèta (des dera version 5 deth protocòl; abans, 5) |
| `db.set` | 5, mès ua per cada caractèr dera clau complèta (includís er identificador deth magasèm) e dera valor escrita coma JSON |
| `emit` | 5, mès ua per cada caractèr der avís |
| `pay` | 200 |
| Eth trabalh der interprèt | 250 per cada tram de procès (uns milèrs d’instruccions) |
| Cercar en tèxtes (`indexOf`, `includes`, `split`, `replace`, `match`…) | Ath delà, segons era mesura deth tèxte e de çò de cercat |
| `return …`, `fail(código, detalle)` | Ua per cada byte de çò que demore en recebut (des dera version 5 deth protocòl; abans, arren). Se non demore calcul entà pagar-ac, era operacion falhe damb `out_of_gas` e eth detalh se pèrd |

Era conseqüéncia de dessenh ei clara: **sauva e torna pòc en cada operacion**. Ua operacion non pòt escríuer, entre tot, mès caractèrs qu’unitats a eth maxim (ara madeish, {{param:gasLimit}}), mens çò que despene en çò d’aute. Non acumules ua lista laguens d’ua soleta clau (cada còp costarie mès de tornar-la a escríuer) e repartís çò de gran en diuèrses operacions.

### Era comission que pague qui signe

```
comission = comission basa + calcul utilizat × prètz deth calcul + mesura
mesura    = KB qu’ocupe era operacion (en tot arredonir entà naut) × prètz per KB
```

Aué: era basa ei {{tokens:baseFee}}, cada unitat de calcul còste {{tokens:gasPrice}} e cada KB d’operacion, {{tokens:storagePerKb}} (des dera version 5 deth protocòl; eth madeish prètz qu’eth zip). Era mesura ei era dera operacion sancera tau coma se signe: eth nòm dera foncion, es donades que li passes e era signatura, en bytes. Non depen de çò que hèsque era tua logica ne ges deth sòn maxim de calcul. Se crube tot **tanben quan era tua logica refuse** era operacion, pr’amor qu’es validadors heren eth trabalh e era operacion demorèc en libre. Per aquerò conven comprovar ena pagina çò d’evident (camps uedi, tèxtes longs) abans de demanar era signatura, e non enviar en cada operacion mès donades des que cau.

Qui signe a besonh de sòlde entath cas pejor (era basa, eth maxim sancer de calcul e era mesura), encara que deth calcul sonque pague çò d’utilizat.

### D’auti limits que fixe eth programa

| Limit | Valor |
| --- | --- |
| Longor d’ua clau | 256 caractèrs |
| Mesura d’ua valor | 64 KB |
| Mesura deth resultat d’ua foncion | 16 KB (e çò que permete eth calcul: des dera version 5 deth protocòl, ua unitat per byte) |
| Avisi per operacion | 64, de 1.024 caractèrs |
| Ua operacion sancera, damb es sues donades e era sua signatura (sense compdar eth zip) | 32 KB (32.768 bytes des dera version 5 deth protocòl; abans, caractèrs) |
| Nivèus d’anidament enes donades d’entrada e en resultat | 32 |
| Memòria | Ua resèrva soleta de mès d’1 MB falhe damb eth tèxte `out of memory`; s’er interprèt creish per dessús de 64 MB, era operacion falhe damb `out_of_memory` (ua operacion atau sòl èster ath delà massa lenta: veir era defensa de temps, enjós) |
| Operacions d’ua madeisha wallet en espèra de confirmacion | 16 |
| Operacions per blòc | 100 |

I a ath delà ua defensa que non ei ua règla der hilat senon de cada nòde: se ua operacion dera tua aplicacion tarde massa temps reau a executar-se, eth nòde que prepause non la includís e aparte era tua aplicacion ues menutes. Aquera operacion non arribe a confirmar-se (qui l’envièc recep `pending`), e es seguentes dera tua aplicacion receben `too_slow` en aqueth nòde pendent aqueth moment.

## Logica en diuèrsi fichèrs

```
my-app/
  logic/
    00-helpers.js     ← se junhen per orde alfabetic
    orders.js
    catalogue.js
```

Sonque compden es `.js` que son dirèctament en `logic/`, non en soscarpetes. Se i a tanben un `logic.js` ena arraïtz, se junh damb eri.

## Publicar ua version naua dera logica

Ua version naua remplace era pagina e era logica e **dèishe intacte eth magasèm**. Non i a un pas de migracion: çò que sauvèc era version anteriora contunhe aquiu damb era forma qu’auie, e era logica naua l’a de saber liéger. Eth patron abituau ei convertir cada donada eth prumèr còp que se tòque. (Aguest fragment ven dera guida dera web; a diferéncia des anteriors, non hè part des pròves automatiques deth projècte.)

```js
// A new version keeps the same data. Read old shapes and write the new one as you go.
export function rename({ name }) {
  const me = db.get('member:' + ctx.sender);
  if (!me) fail('You are not a member.');
  const v2 = typeof me === 'number' ? { since: me, name: '' } : me;      // version 1 stored just a date
  db.set('member:' + ctx.sender, { ...v2, name: String(name).slice(0, 40) });
}
```

Un limit coneishut qu’afècte a qui utilize era tua aplicacion: ua operacion non fixe era version deth còdi que i va. Era titulara d’ua aplicacion pòt cambiar eth còdi entre que quauqu’un prepare ua operacion e aguesta s’execute.

**Seguent:** [Era web, era signatura e era API](22-la-web-y-la-api.md)

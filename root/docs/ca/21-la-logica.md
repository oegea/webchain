# La lògica: el codi que executen els validadors

**Per a qui és:** per a qui ha d’escriure el `logic.js` d’una aplicació.

**Què convé haver llegit abans:** [El model](20-desarrolladores.md).

Gairebé totes les regles d’aquesta pàgina surten d’una sola exigència: **tots els validadors han d’obtenir exactament el mateix resultat per separat**. Per això la lògica corre en un intèrpret tancat, sense xarxa, sense rellotge propi i sense atzar real. L’apartat «Determinisme» ho detalla.

## Què és una operació de la teva lògica

Cada `export function` del teu `logic.js` és una operació que es pot demanar des de fora pel seu nom.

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

(Aquest exemple és de la guia de la web i s’executa a les proves del projecte.)

Les regles de forma, que fixa el programa:

- Ha de ser una **declaració** `export function nombre(...)` al principi d’una línia, sense sagnat.
- El nom comença per una lletra **minúscula** i només porta lletres, números i `_` (fins a 64 caràcters). Una operació el nom de la qual no compleixi això (o comenci per `_`) no es pot demanar des de fora: el node rebutja la petició amb `bad_tx`.
- Rep **un únic argument**: l’objecte de dades que va enviar qui signa. Sempre és un objecte, mai una llista.
- El que retorna viatja de tornada al rebut i queda al llibre. S’ha de poder escriure com a JSON i ocupar com a molt 16 KB; i des de la versió 5 del protocol consumeix còmput, una unitat per byte, de manera que no hi caben més bytes que unitats de còmput li quedin a l’operació (el topall és, ara mateix, de {{param:gasLimit}}). Retorna identificadors i xifres, i deixa que la pàgina llegeixi les dades.
- És **síncrona**. Si retorna una promesa, l’operació falla amb `async_logic`. No hi ha res a esperar: tot el que la funció pot consultar ja està disponible.
- Les funcions sense `export` són auxiliars.
- Amb una carpeta `logic/`, els fitxers s’uneixen l’un darrere l’altre per ordre alfabètic i ho comparteixen tot.
- El codi que estigui fora de les funcions s’executa sencer a cada operació: no hi desis res que hagi de durar. Entre una operació i la següent només persisteix el magatzem.

**Advertiment: un `export` mal posat trenca tota l’aplicació, i publicar no avisa.** L’únic `export` admès és `export function nombre(…)` al principi d’una línia. Amb `export const`, `export async function`, `export default` o un `export function` amb sagnat, **totes** les operacions fallen amb `unsupported keyword: export`; amb un `import`, amb `could not load module`. Amb `export { a }` o `export function* a()` l’operació dona `no_method`. I una línia `export function x` dins d’un comentari de bloc o d’un text es registra com una operació que no existeix (en demanar-la falla amb `'x' is not defined`). El zip es publica sense error i es cobra. **Prova sempre una operació després de publicar.**

**No declaris al nivell superior res que es digui `ctx`, `db`, `fail`, `pay`, `balanceOf` o `emit`.** Segons el cas, substitueix en silenci el que dona la xarxa o trenca totes les operacions (`redeclaration of 'ctx'`).

## El que tens a mà

Dins de la lògica no s’importa res. L’intèrpret et dona un objecte `ctx`, un objecte `db` i quatre funcions.

### `ctx`: les dades de l’operació

| Camp | Què és |
| --- | --- |
| `ctx.sender` | L’adreça de la wallet que ha signat. La calcula la xarxa a partir de la signatura: no es pot falsejar. |
| `ctx.value` | El pagament adjunt a l’operació, en unitats mínimes. `0` si no hi ha pagament. |
| `ctx.owner` | L’adreça de la wallet que va publicar l’aplicació. |
| `ctx.time` | L’hora del bloc, en mil·lisegons. Igual a tots els validadors. |
| `ctx.height` | El número del bloc. |
| `ctx.tx` | L’empremta de l’operació: 64 caràcters, única. Serveix com a identificador si no vols portar un comptador. |
| `ctx.service` | L’identificador de la teva aplicació (comença per `s`). |
| `ctx.store` | L’identificador del seu magatzem principal (comença per `d`). |
| `ctx.stores` | Tots els magatzems en què la teva aplicació pot escriure. |
| `ctx.proposer` | L’adreça del validador que va proposar el bloc. |
| `ctx.seed` | La llavor de `Math.random()` per a aquesta operació. |
| `ctx.protocol` | La versió de protocol vigent. |

`ctx` és de només lectura.

Els imports van **sempre en unitats mínimes**: 1 token = 1.000.000 unitats. És part del mecanisme.

### `db`: el magatzem

```js
db.get(key)          // el valor desat, o undefined si no existeix
db.set(key, value)   // desa un valor (qualsevol cosa que es pugui escriure com a JSON)
db.del(key)          // esborra la clau
```

- Una clau és un text d’1 a 256 caràcters.
- Un valor ocupa com a molt 64 KB, ja escrit com a JSON (a la pràctica mana abans el topall de còmput).
- **No hi ha manera de llistar claus des de la lògica.** El que necessitis recórrer, desa-ho amb un comptador (`post:00000001`, `post:00000002`…) i porta’n el compte en una altra clau.
- Totes tres admeten un últim argument opcional amb l’identificador d’un altre magatzem: `db.get(key, store)`. Només pots llegir els teus magatzems i `'root'`; el d’una altra aplicació dona `foreign_store`.

- `db.set(clave, undefined)` esborra la clau; `db.set(clave, null)` desa `null`. Si l’argument del magatzem arriba com a `undefined`, s’escriu al magatzem principal sense error.

### Com depurar

- **No hi ha `console.log`** ni cap sortida pròpia: l’intèrpret no ofereix res més que el que hi ha en aquesta pàgina.
- **Un error que no sigui un `fail`** (una variable que no existeix, una fallada de sintaxi) també rebutja l’operació, i el seu text arriba a `receipt.error`. És la primera pista.
- **Per veure un valor intermedi**, retorna’l al resultat o deixa’l en un avís amb `emit('debug', { … })`: tots dos arriben al rebut **si l’operació acaba bé**. Si falla, el rebut només porta l’error: per treure un valor d’una operació que falla, passa’l a la mateixa fallada, `fail('debug', { valor })`, i arriba a `receipt.detail` (si és petit: des de la versió 5 del protocol l’error i el seu detall també consumeixen còmput, i si no en queda prou l’operació falla amb `out_of_gas` i el detall es perd).
- **Per cridar una operació sense pàgina**: `webchain call <identificador> <operación> '<datos en JSON>'` imprimeix el resultat, o només el codi de l’error si l’operació es rebutja (no el `detail`, ni els avisos: aquests es veuen al Llibre o a la ruta `tx/<huella>` de l’API). Cal publicar abans; no hi ha manera d’executar la lògica sense publicar-la. `webchain call` no pot adjuntar un pagament: `ctx.value` només es prova des de la pàgina o des d’un guió.
- **Cada operació queda al Llibre** de la web, amb el seu rebut.

### `fail(mensaje)`

Rebutja l’operació. La funció s’atura, **res del que hagués escrit no es desa**, i el text arriba a la pàgina a `receipt.error`.

`fail` és una excepció corrent de JavaScript. Si l’embolcalles en un `try { … } catch {}`, l’operació continua i pot acabar bé. El mateix passa amb els errors `foreign_store` i `bad_key`. No capturis el que no pensis tractar.

```js
if (db.get('by:' + ctx.sender)) fail('esta wallet ya ha firmado el libro');
```

Pots passar una frase, com més amunt, o un codi estable amb dades: `fail('too_long', { max: 500 })`. Si el primer argument és un identificador en minúscules (lletres, números i `_`), arriba com a `receipt.error` i les dades, que han de ser un objecte, com a `receipt.detail`; així la teva pàgina el pot traduir. Un missatge de més de 300 caràcters es retalla.

### `pay(to, amount)`

Envia tokens **del saldo de l’aplicació** a una wallet o a una altra aplicació. `amount` va en unitats i ha de ser un enter positiu. Falla si l’aplicació no en té prou.

`pay` només comprova la forma de la destinació, no que aquesta aplicació existeixi: un pagament a un identificador mal copiat es perd. Accepta l’import com a text (`"5"`). I una aplicació només rep tokens per un pagament adjunt o pel `pay` d’una altra aplicació: un enviament normal a una aplicació es rebutja amb `bad_recipient`.

### `balanceOf(account)`

El saldo, en unitats, d’una wallet o d’una aplicació. Sense argument, el de la teva aplicació.

### `emit(type, data)`

Deixa un avís públic al rebut de l’operació. No modifica el magatzem. Serveix perquè qui consulti el llibre vegi què ha passat. Una operació pot emetre fins a 64 avisos de fins a 1.024 caràcters cadascun. Superar qualsevol dels dos límits dona el mateix error, `too_many_events`. Si `data` porta un camp `type`, trepitja el primer argument. El tipus `move` està reservat a la xarxa.

## Magatzems de dades

Cada aplicació neix amb un magatzem propi: una llista de parells clau–valor que desen tots els nodes. Qualsevol el pot llegir; només la teva lògica hi pot escriure.

**No és una base de dades amb consultes.** Des de la pàgina només es pot demanar una clau exacta, o totes les claus que comencen per un mateix prefix, en ordre alfabètic. Per això les preguntes que la teva pàgina necessitarà fer es decideixen en triar els noms de les claus:

```
count                       un valor solt
post:00000042               números emplenats amb zeros, perquè la llista surti en ordre
comment:00000042:00000003   niat: els comentaris de l’entrada 42 comencen per "comment:00000042:"
member:w3f9a…               una entrada per wallet
vote:7:w3f9a…               «aquesta wallet ja ho ha fet?» en una sola lectura
```

Dues regles pràctiques. Com que l’ordre és alfabètic, emplena els números amb zeros: si no, «10» queda abans que «9». I si necessites arribar a la mateixa dada per dos camins, desa dues claus en la mateixa operació.

**Magatzems addicionals.** Pots crear magatzems compartits entre diverses aplicacions teves (segons les regles actuals, fins a 8 aplicacions per magatzem i 8 magatzems per aplicació) amb l’operació `store_create`; des del terminal, `webchain store-create <app> [<app>…]`. Es paga a part de la comissió: ara mateix, {{tokens:storeCreate}}. Apareixen a `ctx.stores`.

**Llegir l’estat de la xarxa.** La teva lògica pot **llegir** (no escriure) el magatzem de la mateixa xarxa, passant `'root'` com a magatzem. Així una aplicació pot, per exemple, deixar votar segons l’stake. El blog de novetats del repositori (`examples/blog`) ho fa així:

```js
const root = (key) => db.get(key, 'root');
const power = (wallet) => root('staked:' + wallet) ?? 0;   // el que aquesta wallet té en stake
const totalStake = () => root('staked_total') ?? 0;
```

Tingues present que els noms d’aquestes claus són un detall intern de les regles de la xarxa, i unes regles noves els podrien canviar.

## Identitat i permisos

Una web tradicional decideix qui pot fer què a partir d’una sessió. Aquí la xarxa garanteix un únic fet, de manera absoluta: quina wallet ha signat. Tots els permisos surten de comparar aquesta dada amb d’altres que la teva lògica coneix.

- **De qui és cada cosa:** desa `ctx.sender` al costat de cada dada que algú crea.
- **Accions de l’administrador:** compara `ctx.sender` amb `ctx.owner`.

  ```js
  if (ctx.sender !== ctx.owner) fail('Only the publisher can open a poll.');
  ```

- **Que cadascú toqui només el que és seu:** el més robust és que la wallet formi part de la clau. No hi ha res a comprovar: ningú no pot construir la clau d’un altre.

  ```js
  const key = (wallet, id) => 'note:' + wallet + ':' + String(id).padStart(6, '0');
  db.set(key(ctx.sender, id), { text: text.trim(), updated: ctx.time });
  ```

- **Res secret.** El magatzem és públic. No hi desis contrasenyes, claus ni dades personals. Sobre les dades personals, vegeu [Dades personals](16-datos-personales.md).

La pàgina pot preguntar al visitant quina wallet fa servir (`wc.account()`), però això és el que la persona diu, no una cosa que hagi demostrat. Serveix per personalitzar la vista, no per protegir res. Els permisos de debò es comproven a la lògica.

## Pagaments

Una operació pot portar tokens adjunts. L’ordre és aquest:

1. Qui signa veu l’import a la finestra de la seva wallet, destacat, abans de signar.
2. La xarxa mou aquest import al saldo de la teva aplicació **abans** d’executar la teva lògica.
3. La teva lògica el veu a `ctx.value` i decideix.
4. Si la teva lògica rebutja l’operació (o falla per qualsevol motiu), **el pagament no es fa**. No existeix el «cobrat però no lliurat».
5. Si l’accepta, el pagament queda al saldo de l’aplicació fins que la teva lògica l’enviï amb `pay`.

Un club amb quota d’entrada (és `examples/club/logic.js`, que es prova a la xarxa de diversos nodes del projecte):

```js
const PRICE = 2_000_000; // 2 tokens, en unitats mínimes

export function join({ name }) {
  if (db.get('member:' + ctx.sender)) fail('Ya eres socio.');
  if (ctx.value < PRICE) fail('La cuota son 2 tokens.');
  pay(ctx.owner, ctx.value); // la quota va a la wallet de qui va publicar l’app
  const n = (db.get('count') ?? 0) + 1;
  db.set('count', n);
  db.set('member:' + ctx.sender, { n, name: String(name ?? '').slice(0, 30) || 'socio', since: ctx.time });
  return { member: n };
}
```

El que no enviïs amb `pay` es queda a l’aplicació. Pot ser justament el que vols: una botiga que reté el pagament fins que el venedor confirma l’enviament, o el torna.

Un pagament d’una aplicació a una altra només li abona saldo: no executa res a l’altra.

## Determinisme: el que no es pot fer servir

Tots els validadors han d’obtenir exactament el mateix resultat per separat. Per garantir-ho, la teva lògica corre en un intèrpret de JavaScript tancat, idèntic a tots els nodes, del qual s’ha tret tot el que podria donar un resultat diferent a cada màquina.

- **No hi ha xarxa.** No existeix `fetch`. Si necessites una dada de fora (un preu, un resultat), algú l’ha d’escriure al magatzem amb una operació signada.
- **No hi ha fitxers, temporitzadors ni mòduls.**

- **Falten coses que un navegador sí que té:** no hi ha `Intl`, `TextEncoder`, `crypto`, `URL` ni `atob`. `toLocaleString()` existeix, però sense dades d’idioma: retorna el número sense format.
- **No hi ha rellotge propi.** `Date.now()` i `new Date()` retornen l’hora del bloc, la mateixa que `ctx.time`. Avança de bloc en bloc, no de manera contínua. El fus horari és sempre UTC.
- **No hi ha atzar real.** `Math.random()` funciona, però la seva llavor surt del bloc: tots els validadors obtenen la mateixa seqüència. Pitjor: la llavor es calcula a partir del bloc anterior i de la mateixa operació, de manera que **qui envia l’operació en pot calcular el resultat per endavant** i triar quan i com enviar-la; qui proposa el bloc pot a més endarrerir-la. Val per a un joc sense res en joc; no val quan algú té interès en el resultat.
- **Una operació s’aplica sencera o no s’aplica.** Si la funció crida `fail`, llança un error o esgota el seu còmput, cap dels seus canvis no es desa i no es produeix cap pagament.

## Límits i costos

Hi ha dues classes de límit. Els que són **ajustos de la xarxa** apareixen aquí amb el seu valor d’avui i poden canviar per votació. Els altres els fixa el programa.

### El còmput

Cada operació disposa d’un màxim d’unitats de còmput (ara mateix, {{param:gasLimit}}). Si les esgota, falla amb `out_of_gas`. Com es consumeixen ho fixa el programa:

| Què | Unitats |
| --- | --- |
| `db.get`, `balanceOf` | 5 cadascuna |
| `db.del` | 5, més una per cada caràcter de la clau completa (des de la versió 5 del protocol; abans, 5) |
| `db.set` | 5, més una per cada caràcter de la clau completa (inclou l’identificador del magatzem) i del valor escrit com a JSON |
| `emit` | 5, més una per cada caràcter de l’avís |
| `pay` | 200 |
| La feina de l’intèrpret | 250 per cada tram de procés (uns milers d’instruccions) |
| Cercar en textos (`indexOf`, `includes`, `split`, `replace`, `match`…) | A més, segons la mida del text i del que es busca |
| `return …`, `fail(código, detalle)` | Una per cada byte del que queda al rebut (des de la versió 5 del protocol; abans, res). Si no queda còmput per pagar-ho, l’operació falla amb `out_of_gas` i el detall es perd |

La conseqüència de disseny és clara: **desa i retorna poc a cada operació**. Una operació no pot escriure, entre tot, més caràcters que unitats té el topall (ara mateix, {{param:gasLimit}}), menys el que gasti en la resta. No acumulis una llista dins d’una sola clau (cada vegada costaria més reescriure-la) i reparteix el que és gran en diverses operacions.

### La comissió que paga qui signa

```
comissió = comissió base + còmput usat × preu del còmput + mida
mida     = KB que ocupa l’operació (arrodonint cap amunt) × preu per KB
```

Avui: la base és {{tokens:baseFee}}, cada unitat de còmput costa {{tokens:gasPrice}} i cada KB d’operació, {{tokens:storagePerKb}} (des de la versió 5 del protocol; el mateix preu que el zip). La mida és la de l’operació sencera tal com se signa: el nom de la funció, les dades que li passes i la signatura, en bytes. No depèn del que faci la teva lògica ni surt del seu topall de còmput. Es cobra tot **també quan la teva lògica rebutja** l’operació, perquè els validadors han fet la feina i l’operació ha quedat al llibre. Per això convé comprovar a la pàgina el que és evident (camps buits, textos llargs) abans de demanar la signatura, i no enviar a cada operació més dades de les que calen.

Qui signa necessita saldo per al cas pitjor (la base, el topall sencer de còmput i la mida), encara que del còmput només pagui el que s’ha fet servir.

### Altres límits que fixa el programa

| Límit | Valor |
| --- | --- |
| Longitud d’una clau | 256 caràcters |
| Mida d’un valor | 64 KB |
| Mida del resultat d’una funció | 16 KB (i el que permeti el còmput: des de la versió 5 del protocol, una unitat per byte) |
| Avisos per operació | 64, de 1.024 caràcters |
| Una operació sencera, amb les seves dades i la seva signatura (sense comptar el zip) | 32 KB (32.768 bytes des de la versió 5 del protocol; abans, caràcters) |
| Nivells de niament en les dades d’entrada i en el resultat | 32 |
| Memòria | Una reserva solta de més d’1 MB falla amb el text `out of memory`; si l’intèrpret creix per sobre de 64 MB, l’operació falla amb `out_of_memory` (una operació així sol ser a més massa lenta: vegeu la defensa de temps, més avall) |
| Operacions d’una mateixa wallet en espera de confirmació | 16 |
| Operacions per bloc | 100 |

Hi ha a més una defensa que no és una regla de la xarxa sinó de cada node: si una operació de la teva aplicació triga massa temps real a executar-se, el node que proposa no la inclou i aparta la teva aplicació uns minuts. Aquesta operació no arriba a confirmar-se (qui la va enviar rep `pending`), i les següents de la teva aplicació reben `too_slow` en aquell node durant aquella estona.

## Lògica en diversos fitxers

```
my-app/
  logic/
    00-helpers.js     ← s’uneixen per ordre alfabètic
    orders.js
    catalogue.js
```

Només compten els `.js` que són directament a `logic/`, no en subcarpetes. Si hi ha també un `logic.js` a l’arrel, s’uneix amb ells.

## Publicar una versió nova de la lògica

Una versió nova substitueix la pàgina i la lògica i **deixa intacte el magatzem**. No hi ha cap pas de migració: el que va desar la versió anterior continua allà amb la forma que tenia, i la lògica nova ha de saber llegir-la. El patró habitual és convertir cada dada la primera vegada que es toca. (Aquest fragment ve de la guia de la web; a diferència dels anteriors, no forma part de les proves automàtiques del projecte.)

```js
// A new version keeps the same data. Read old shapes and write the new one as you go.
export function rename({ name }) {
  const me = db.get('member:' + ctx.sender);
  if (!me) fail('You are not a member.');
  const v2 = typeof me === 'number' ? { since: me, name: '' } : me;      // version 1 stored just a date
  db.set('member:' + ctx.sender, { ...v2, name: String(name).slice(0, 40) });
}
```

Un límit conegut que afecta qui fa servir la teva aplicació: una operació no fixa la versió del codi al qual va. El titular d’una aplicació pot canviar el codi entre que algú prepara una operació i aquesta s’executa.

**Següent:** [La web, la signatura i l’API](22-la-web-y-la-api.md)

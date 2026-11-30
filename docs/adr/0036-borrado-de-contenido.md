# 0036 · Borrado de contenido sin romper el libro

**Estado:** vigente. Cambia el formato del bloque: las redes anteriores no son compatibles.

## Contexto

La retirada ([0024](0024-retirada-de-contenido.md)) hace que los nodos dejen de servir un contenido, pero este
sigue en su disco. Para un contenido gravemente lesivo, o para atender de verdad el derecho de supresión, eso no
basta. El autor pidió un borrado real con estas condiciones:

- solo durante una parada de emergencia ([0035](0035-parada-de-emergencia.md)) y con un consenso muy amplio;
- solo sobre datos y código de apps, nunca sobre tokens, stake o gobierno;
- que quede constancia de que se borró y por orden de quién;
- y, sobre todo, que sea robusto: «que nadie pueda usar el mecanismo de borrado para romper la red o birlar
  tokens», y que el libro ya ejecutado siga siendo válido aunque falte el contenido, incluido el caso de una app
  cuyo código movió tokens.

El obstáculo era doble. Cada nodo reconstruía el estado re-ejecutando toda la historia, y para eso necesita el
contenido de cada operación. Y el resultado que firmaba cada bloque encadenaba los valores escritos, de modo que
quitar uno hacía imposible comprobar el bloque.

## Decisión

### Un solo libro, con dos clases de información

No hay dos cadenas. Dentro de cada bloque se distingue:

- **Lo contable**: quién firmó cada operación, su comisión, los tokens que movió, y todo lo que guarda el root
  (saldos, stake, validadores, propuestas, votos, nombres) y el núcleo (contadores de operaciones).
- **El contenido**: lo que una app guarda en su almacén, los argumentos que recibió, lo que respondió, y el zip
  de su código.

### El bloque firma huellas, no valores

```
results = sha256( anterior + { writes:   [[clave, sha256(valor)]],
                               receipts: [parte contable + movimientos + sha256(contenido del recibo)],
                               rewards, events } )
```

Como lo firmado es la huella, un valor puede eliminarse y el bloque sigue pudiendo comprobarse: la huella
permanece. De un recibo se firma por separado su parte contable (comisión, movimientos de tokens, qué claves
escribió) y la huella de lo demás.

### El acta

Cada nodo guarda, junto a cada bloque, su acta (`fx`): las escrituras, los recibos, el rendimiento emitido y los
eventos. Es el resultado de ejecutarlo. Viaja con el bloque cuando un nodo se sincroniza con otro.

### Cómo se comprueba el libro

1. Mientras el bloque esté íntegro y su ejecución no lea nada borrado, **se vuelve a ejecutar**, como siempre, y
   el resultado tiene que coincidir con el firmado. Es la comprobación más fuerte y sigue siendo la norma.
2. Si le falta un contenido, o su ejecución tocaría uno borrado, **se aplica su acta**. El núcleo no se fía de
   ella: recalcula `results` a partir del acta y lo contrasta con el del bloque, que está firmado por más de dos
   tercios del stake de entonces.

Esto resuelve el caso de la app que movió tokens. Si su código se borra, sus operaciones pasadas ya no pueden
re-ejecutarse; pero los saldos que dejaron están en el acta, con su valor, y su huella está en el resultado
firmado. Los tokens se comprueban sin necesitar el código.

### Lo que nunca puede faltar

Lo impone el núcleo, no una regla votable:

- Un valor de una clave `root/…` o `k/…` no puede faltar. Un acta donde falte invalida el bloque.
- Una operación dirigida al root, o su recibo, no pueden faltar.
- Al terminar de cargar su copia, un nodo exige que todo lo que falta esté amparado por una orden de borrado
  registrada en el propio libro (`erased:…`). Si falta un dato sin orden, se niega a arrancar.

Consecuencia: el borrado no puede cambiar un saldo, un voto ni el stake de nadie. Lo peor que puede hacer una
mayoría del 80 % es eliminar contenido de apps; con ese porcentaje ya podría cambiar todas las reglas.

### La orden

Propuesta `erase { targets, category, reason }`:

- se propone en cualquier momento y se vota durante el mismo plazo que una retirada (`flagDays`). En la primera
  versión exigía una parada de emergencia en curso; se desvinculó para poder actuar deprisa sin detener la red
  ([0035](0035-parada-de-emergencia.md), «Revisión»);
- se aprueba con el 80 % del stake;
- motivo de 80 a 1.200 caracteres, público y permanente;
- objetivos: `service` (el código de una app, con su nombre e icono, que van en el zip), `record` (un dato) o
  `store` (todos los datos de un almacén).

Al aprobarse, el root anota `erased:<tipo>:<id>[:<clave>]`, marca la app como borrada (sus operaciones pasan a
fallar con `erased`), devuelve a su titular los tokens que la app tuviera y deja el objetivo también retirado.
El núcleo elimina los datos del estado. Y cada nodo limpia su disco: sustituye por su huella los valores en las
actas anteriores, las operaciones que los escribieron y sus recibos, y elimina los zips.

De una operación borrada queda: quién la firmó, a qué servicio, cuándo, qué pagó, qué tokens movió y su huella.

### En el estado

Un nodo que carga una copia ya limpia no conoce el valor borrado: en su estado queda una lápida con la huella,
hasta que llega la orden que elimina la clave. Si una operación intermedia leyó ese valor, su bloque se aplica
desde el acta. Con el libro al día no puede quedar ninguna lápida.

## Límites

- **No se borran identificadores contables**: un nombre alquilado, un dominio, el texto de una propuesta o la
  declaración de un operador viven en el root. Se pueden retirar, no borrar.
- **Una operación fallida** no deja rastro de qué quiso escribir, así que sus argumentos no se limpian.
- **No alcanza a las copias ajenas**: quien copió el contenido antes, o un nodo con software modificado.
- **Un nodo nuevo** ya no puede re-ejecutar los bloques con contenido borrado: para esos bloques comprueba el acta
  contra lo firmado. Para todos los demás, sigue re-ejecutando.
- **Un nodo que se sincroniza** de otro que le oculta contenido sin orden lo detecta al ponerse al día, lo avisa
  y no vuelve a arrancar con esa copia; debe sincronizar de otro nodo.
- El acta duplica en disco los valores escritos.

## Alternativas descartadas

- **Recalcular la cadena** sin el contenido. Exige rehacer bloques y firmas, incluidas las de validadores que ya
  no están, y rompe la garantía de que la historia no se altera.
- **Dos libros** (tokens y contenido). Duplica el consenso; la misma separación se consigue dentro del bloque.
- **Arrancar siempre desde el acta**, sin re-ejecutar. Más simple, pero renuncia a la comprobación más fuerte
  donde sigue siendo posible.
- **Borrar solo de lo que se sirve**. Es lo que ya hace la retirada.

## Pruebas

`test/e2e.js` publica un dato y una app, para la red, ordena el borrado y comprueba en seis nodos que el contenido
desaparece de su disco, que los nodos reinician, que un nodo nuevo reconstruye el mismo estado sin haberlo visto,
y que una copia a la que le falta un dato sin orden, le falta un saldo o tiene una cifra cambiada, no arranca.

## Revisión (2026-11-29): un zip también puede faltar por estar superado

«Todo lo que falta tiene que estar amparado por una orden de borrado» deja de ser cierto para un caso: el zip de una
versión superada (o de una operación que falló) puede faltar sin orden. Lo decide el propio libro, con el mismo
código al podar y al comprobar una copia. Ver [0055](0055-poda-de-versiones-superadas.md). Para los datos y las
operaciones de las apps no cambia nada: siguen necesitando su orden.

## Revisión (2026-11-29, ronda 27): un borrado en el último bloque y una reparación

Si la orden de borrado estaba en el último bloque de un nodo y ese bloque se descartaba al repararse (`repair.js`), el
nodo quedaba con el contenido ya limpiado y sin la orden que lo justificaba: no arrancaba. Ahora, en ese caso, aparta
su fichero sin borrarlo y vuelve a pedir el libro a la red. Ver [0055](0055-poda-de-versiones-superadas.md).


## Revisión (2026-11-30): a qué alcanza una orden, y la batería de este camino

Una orden de borrado alcanza a lo escrito **antes** de ella y a nada más: los bloques anteriores enteros y, dentro de
su propio bloque, solo las operaciones que van delante. Es lo que hace el núcleo con el estado; el nodo limpiaba el
bloque de la orden entero, y una escritura posterior en ese mismo bloque dejaba a los nodos sin arrancar (ver
`docs/seguridad-lecciones.md`, «La batería del camino del acta»). La misma regla rige ahora la comprobación de
huecos: un hueco solo lo justifica una orden **posterior** a él (hora del bloque de la orden, anotada por las reglas
en `erased:…`; en el mismo bloque, el lugar de la operación).

Consecuencia que se acepta: quien vuelva a escribir un contenido después de su orden lo deja de nuevo en la red, y
hace falta otra orden. Es lo coherente con «la red no impide escribir»; lo contrario (bloquear para siempre una clave
o un almacén) sería un mecanismo nuevo, que no se añade aquí.

Este camino tiene desde hoy su batería (`test/acta.js`, dentro de `npm test`): libros generados al azar con todas las
operaciones, pasados por tres nodos reales a trozos, con la exigencia de que el estado sea el de la red en cada punto,
que nada de lo borrado quede en ningún libro, y que estén todos los zips que hacen falta y ninguno más.

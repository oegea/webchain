# 0011 · Todo movimiento de tokens queda en un libro público que cuadra con el estado

**Estado:** vigente.

## Contexto

Con la red ya funcionando, la crítica fue clara: «el listado de operaciones me parece poco entendible. No
aparece quién firma. Cuando se une un nodo veo que stakea créditos, pero no veo movimientos de tokens, quién se
los da. No me queda claro cuánto hay en circulación, cuándo se crea, a quién se le pasa. Si es público, ha de ser
auditable: ver el libro de registros, quién los ordena, quién valida, recompensas que generan, comisiones».

El caso concreto que lo destapó: dos nodos de prueba aparecían con stake y no había forma de ver de dónde había
salido. Había salido de la wallet fundadora, por línea de comandos; pero la web solo mostraba una descripción.

El estado (saldos) era correcto, pero no había **rastro**: no se podía reconstruir cómo se había llegado a él.

## Decisión

### Un único punto por el que pasan los tokens

En la lógica del root, **todo** cambio de saldo pasa por una función, `move(de, a, importe, motivo)`, que
actualiza los saldos y emite un evento. No hay otro camino para tocar un saldo.

Las cuentas del libro son:

| Cuenta | Qué es |
| --- | --- |
| `w…` | Una wallet |
| `s…` | El saldo de una app ([0012](0012-pagos-en-apps.md)) |
| `mint` | Emisión: de aquí salen los tokens nuevos |
| `burn` | Destrucción: aquí va lo que desaparece |
| `stake:<nodo>` | Lo que hay en stake en ese nodo (sigue siendo de quien lo puso) |

Y los motivos: `genesis`, `reward` (rendimiento del stake), `fee` (comisión), `transfer`, `stake`, `unstake`,
`name`, `renew`, `publish`, `store`, `app`.

### Lo que anota el núcleo

Las comisiones y el rendimiento del stake los gestiona el núcleo, no el root. El recibo de cada operación incluye
`fee`, `burned` y `tip` (lo que va al proponente), y cada bloque incluye la lista de rendimientos emitidos. Todo
ello entra en la huella del resultado que los validadores comparan, así que forma parte del consenso.

### El índice

Cada nodo reconstruye el libro a partir de los bloques: una lista ordenada de movimientos, con índices por
cuenta. No es estado de consenso (se puede regenerar), pero se deriva solo de datos que sí lo son.

El **bloque 0** recoge el génesis: la emisión inicial a la wallet fundadora y la puesta del primer stake.

### Eventos reservados

Solo el root y el núcleo pueden emitir eventos de tipo `move`. Si la lógica de una app lo intenta, la operación
se rechaza. *Antes de esta regla, una app podía emitir un `move` falso (por ejemplo, «emisión de un billón a mi
wallet»): no alteraba ningún saldo, pero el índice lo habría mostrado en el libro. Se detectó al diseñar los
pagos en apps y se corrigió.*

### Qué se puede consultar

| Dónde | Qué |
| --- | --- |
| Web → Libro → Resumen | Estado de hoy, buscador, últimos bloques y operaciones |
| Web → Libro → Suministro | Creados en el génesis + creados como rendimiento − destruidos en comisiones − destruidos en servicios = existentes; y cuánto está en wallets y en stake |
| Ficha de un bloque | Quién lo propuso, quién lo firmó, qué operaciones contiene, qué tokens se crearon y todos sus movimientos |
| Ficha de una operación | Quién la firmó, qué pidió, en qué bloque quedó, qué costó y qué tokens movió |
| Ficha de una wallet | Cada entrada y salida con su motivo |
| `/_/api/ledger`, `/_/api/supply`, `/_/api/block/<n>`, `/_/api/tx/<huella>` | Lo mismo en JSON |
| `webchain ledger [cuenta]` | Lo mismo por línea de comandos |

## Alternativas descartadas

- **Mostrar solo operaciones con una descripción.** Es lo que había, y no bastaba: una operación puede mover
  tokens de varias formas (comisión que se parte en dos, pago que se reenvía).
- **Guardar el libro dentro del estado de consenso.** Lo haría crecer sin necesidad: se deriva de los bloques.
- **Dejar que cada app anote sus propios movimientos.** Rompe la garantía de que el libro es fiel.

## Consecuencias

- **Propiedad comprobada en las pruebas:** sumando todos los movimientos del libro se obtiene exactamente el
  saldo de cada wallet, el suministro, lo destruido y el stake total. Se comprueba en la lógica del root y,
  entre nodos, en la red de varios validadores.
- Cualquier operación nueva que mueva tokens debe pasar por `move`; si no, el libro deja de cuadrar y las
  pruebas lo detectan.
- El índice vive en memoria y se reconstruye al arrancar re-ejecutando la cadena. Es deuda
  ([0015](0015-red-entre-nodos-y-persistencia.md)).
- Las operaciones siempre se muestran empezando por quién las firmó.

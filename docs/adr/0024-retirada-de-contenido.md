# 0024 · Retirada de contenido: lo pide cualquiera, lo deciden los stakers, lo aplican los nodos

**Estado:** vigente.

## Contexto

La red aloja contenido de terceros y nadie podía dejar de servirlo: ni una app fraudulenta, ni un dato personal
publicado sin permiso, ni material ilegal. Eso tiene dos consecuencias inaceptables:

- quien mantiene un nodo sirve desde su máquina cosas que no puede retirar, y por tanto no puede cumplir la ley
  de su país ni negarse a alojar un fraude; nadie razonable querría mantener un nodo así;
- una persona perjudicada por un contenido no tiene a quién pedir nada.

Petición del autor: «Que un tercero pueda reportar un registro de la red, y los stakers puedan votar si
censurarlo o no. Reportar debería tener un coste mínimo, como escribir, más una cantidad que se destine quizás a
quien vota. Es obvio que el libro general no se puede alterar ni borrar, pero se puede censurar: esos registros
siguen ahí a todos los efectos pero los nodos ya no los sirven. Puede pasar con servicios, con registros, con
datos, con lo que sea. Las apps han de estar preparadas para que un registro de sus datos pueda ser censurado.»

## Decisión

### Qué se puede retirar

| Tipo | Identificador | Efecto en los nodos |
| --- | --- | --- |
| `service` | `s…` | La app responde **451**; sus almacenes dejan de leerse; desaparece del directorio (queda solo su identificador, marcado). |
| `record` | almacén `d…` + clave | Esa entrada se devuelve con `hidden: true` y valor `null`. La clave se conserva para que la app sepa que existe. |
| `name` | nombre | Deja de resolver. |
| `domain` | dominio | Deja de abrir la app. |
| `tx` | huella de la operación | Sigue constando quién la firmó, cuándo, su coste y sus movimientos de tokens; se ocultan sus argumentos, su resultado y sus eventos. |

Una petición puede llevar entre 1 y 20 objetivos, de tipos mezclados.

### Procedimiento

Se reutiliza el gobierno por stake ([0007](0007-gobierno-por-stake.md)) con dos tipos de propuesta nuevos,
`hide` y `unhide`, que se distinguen de las demás en tres cosas:

1. **Las puede abrir cualquier wallet**, no solo quien tiene stake. Quien no tiene stake no vota.
2. **Llevan un depósito** (`reportDeposit`, 1 token por defecto), además de la comisión normal de la operación.
3. **Tienen su propio plazo** (`flagDays`, 3 días por defecto), más corto que el de un cambio de reglas.

Cada petición indica una categoría (`illegal`, `fraud`, `personal`, `other`) y un motivo escrito de 10 a 600
caracteres. Se aprueba con **más de 2/3 de todo el stake**, igual que cualquier otra decisión; con 1/3 o más en
contra se rechaza; pasado el plazo, cualquiera puede cerrarla (`close`).

Al aprobarse, la lógica del root anota `hidden:<tipo>:<id>[:<clave>] = { case, time }`. `unhide` borra la
anotación por el mismo procedimiento.

### El depósito paga a quien responde

Al cerrarse una petición —aprobada, rechazada o caducada— su depósito se reparte entre **quienes votaron**, en
proporción a su stake y **con independencia de qué votaron o de qué salió**. Si nadie votó, se destruye. Nunca
vuelve a quien la abrió.

Se eligió así porque:

- paga el trabajo de revisar, no un resultado: no hay incentivo para aprobar ni para rechazar;
- pedir retiradas en masa cuesta, tengan o no razón;
- devolver el depósito «si tenías razón» convertiría la votación en un juicio con premio, y a los votantes en
  parte interesada.

El depósito pasa por una cuenta propia del libro (`moderation`), con los motivos `report` y `review`, de modo
que se puede seguir como cualquier otro movimiento ([0011](0011-libro-de-movimientos.md)).

### Quién lo aplica: los nodos, no el consenso

La anotación `hidden:` está en la cadena, pero **la lógica de las apps no la ve**: sigue leyendo y escribiendo
sus datos como siempre. Lo que cambia es lo que cada nodo sirve por HTTP.

Es deliberado. Si un dato retirado dejase de existir para la lógica, el resultado de ejecutar una operación
dependería de un estado de moderación, y un fallo ahí partiría la red. Además rompería las reglas de las apps
(en el libro de visitas, alguien cuya firma se retira podría volver a firmar).

### Bloqueo local de cada operador

Cada nodo admite además una lista propia en `config.json`:

```json
{ "block": ["service:s1f…", "record:d1f…:entry:00000007", "name:tienda", "domain:ejemplo.com", "tx:ab12…"] }
```

Tiene el mismo efecto, solo en ese nodo y de inmediato, sin votación. `/_/api/hidden` publica las dos listas (la
votada y la local), así que lo que un operador bloquea por su cuenta también es visible.

Hace falta porque quien responde ante la ley de su país por lo que sirve su máquina es el operador, y no puede
depender de que 2/3 del stake voten a tiempo.

### En la web

- «Pedir que se retire» en la ficha de cada app, en cada entrada de datos y en cada operación.
- Pestaña **Red → Retiradas**: el procedimiento en tres pasos, las peticiones con su motivo, quién votó qué, y
  la lista de lo que ya no se sirve, con el botón para pedir que vuelva a mostrarse.
- Las apps retiradas muestran un aviso con enlace al motivo; el nodo responde con una página 451 bilingüe.
- La guía de desarrollo explica que una entrada puede llegar con `hidden: true`.

## Alternativas descartadas

- **Borrar de verdad.** Imposible sin romper la verificación: cada nodo re-ejecuta la historia.
- **Que el dato retirado desaparezca también para la lógica.** Explicado arriba: mete la moderación en el
  consenso.
- **Un moderador o un comité con nombre.** Vuelve a poner la red en manos de una persona; es lo que el gobierno
  por stake quiso evitar.
- **Umbral más bajo para retirar** (mayoría simple, o 1/3). Más ágil, pero convierte la retirada en un arma de
  una minoría. La urgencia se cubre con el bloqueo local de cada operador.
- **Devolver el depósito si la petición prospera.** Explicado arriba.
- **Peticiones gratuitas.** Cada una obliga a todos los stakers a mirarla.
- **Motivo fuera de la cadena** (un enlace). No sería auditable ni permanente.

## Consecuencias

- Los operadores pueden cumplir la ley y la red puede negarse a alojar fraude y abuso, con constancia pública de
  cada decisión. Es la base de lo que afirma la página legal ([0025](0025-marco-legal.md)).
- **Es ocultación, no borrado, y tiene límites que conviene no disimular:**
  - el contenido sigue en la cadena y viaja entre nodos al sincronizar (`/_/p2p/blocks`): quien mantenga un nodo
    lo tiene en su disco, y un nodo modificado puede servirlo;
  - el `.zip` de una app retirada sigue dentro de la operación que la publicó;
  - retirar una entrada no impide que la app escriba otra igual; para eso se retira la app;
  - el motivo de una petición es texto libre y permanente: alguien puede usarlo para publicar justo lo que se
    quería retirar. Se puede retirar esa operación (`tx`), pero ya habrá estado visible.
- **Exige más de 2/3 de todo el stake.** Si los stakers no atienden, nada se retira por votación. Hoy la wallet
  fundadora reúne casi todo el stake y decide sola.
- Una mayoría de 2/3 puede retirar cualquier cosa, también contenido legítimo. Es el mismo poder que ya tenía
  para cambiar las reglas enteras; aquí al menos queda escrito qué, quién y por qué.
- Un derecho de supresión de datos personales solo puede atenderse así: dejando de servir. La página legal lo
  advierte.
- Las apps deben tolerar entradas sin contenido. Los dos ejemplos lo hacen de forma natural (pintan lo que hay);
  una app que dé por hecho que todo valor existe fallará.
- Probado: validación de peticiones, depósito, reparto, caducidad, reversión y que el libro cuadra
  (`test/root.js`); retirada de app, dato y operación en cuatro nodos, que la lógica sigue viendo el dato,
  reversión y bloqueo local de un operador (`test/e2e.js`); el recorrido completo en la web (`test/browser.js`).

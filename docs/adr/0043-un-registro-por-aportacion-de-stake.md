# 0043 · Un registro por aportación de stake; rendimiento por acumulador (versión 3 del protocolo)

**Estado:** vigente.

## Contexto

Tres veces se pudo bloquear una operación inflando una lista ajena: los votos de una propuesta, los traslados en
tránsito y las personas que respaldan a un nodo. Las tres tenían la misma causa: un registro que contiene una lista
entera (`stakers:<nodo>`, `validators`) se lee y se reescribe completo en cada operación, así que el coste de la
operación de una wallet depende de lo que hayan hecho las demás. Subir el límite de cómputo acota el problema y no
lo quita. El autor lo dijo así: «puedes decir "ya va con 100" y que te añadan 200… piensa en cómo lo arreglaría un
entorno profesional, no hagas chapuzas».

Las redes maduras no guardan listas: en Solana cada aportación de stake es una cuenta propia; en Cosmos, cada
delegación es un registro y el rendimiento se reparte con un acumulador por validador.

## Decisión

**Un registro por cosa.**

| Registro | Contenido |
| --- | --- |
| `stk:<nodo>:<staker>` | `{ a, d }`: lo aportado y la cuenta de rendimiento de esa aportación |
| `stkn:<nodo>` | cuántas wallets tienen stake en ese nodo |
| `val:<nodo>` | stake total del nodo |
| `valn`, `valok` | cuántos nodos tienen stake y cuántos reúnen el mínimo |
| `acc:<nodo>` | rendimiento acumulado por unidad de stake (lo escribe el núcleo) |
| `rewards_pool` | rendimiento emitido y aún no cobrado |

Aportar, retirar o mover stake toca solo los registros de quien firma y los contadores del nodo.

**Rendimiento por acumulador.** El núcleo ya no escribe el saldo de cada staker en cada bloque. Por cada nodo que
firmó suma a `acc:<nodo>` lo emitido dividido entre el stake del nodo (con 18 decimales de precisión). Cada
aportación guarda `d = a × acc` en el momento de su última liquidación; lo pendiente es `(a × acc − d)`. Se paga
solo, antes de cualquier cambio en la aportación, o cuando su dueño lo pide (`claim`). Quien llega tarde no cobra
lo anterior a su llegada: su `d` nace con el acumulado de ese momento.

**Lo único que aún se recorre** son los stakers de un nodo al penalizarlo por doble firma (`report`). Para eso las
reglas pueden pedir al núcleo dos familias de registros y solo esas (`val:` y `stk:<nodo>:`), que el núcleo sirve
desde un índice en memoria mantenido con cada escritura. Por eso se conserva el máximo de 100 wallets por nodo, y
`report` tiene su límite de cómputo propio, medido con el nodo lleno (`test/gas.js`).

**Límites de cómputo de la versión 3.** Las operaciones de stake bajan de 150.000 a 50.000 (lo que necesitan las
colas propias de la wallet que firma: retiradas, cesiones, votos). Con las listas al máximo, aportar stake pasa de
12.292 a 1.193 unidades, mover de 25.047 a 6.486.

**Migración.** La lógica nueva convierte los datos antiguos en el mantenimiento de cada bloque, veinte nodos por
bloque, solo cuando rige la versión 3. Mientras existen datos antiguos el núcleo lee los dos formatos (validadores
y reparto) y las operaciones de stake responden `upgrade_pending`. Orden recomendado: activar la versión 3 y
después actualizar el root.

## Alternativas descartadas

- **Subir límites** (lo que había): acota, no arregla.
- **Multa en una sola operación con participaciones** (modelo de Cosmos): quitaría el máximo de 100 por nodo, pero
  el peso de voto de cada wallet quedaría desfasado hasta que tocase su stake, y el recuento de votos de este
  sistema es inmediato (ADR de gobierno). Se prefirió conservar el máximo y que la multa sea exacta al instante.
- **Listas enlazadas mantenidas por las reglas**: vuelven a ser un registro que crece.

## Consecuencias

- El rendimiento deja de aparecer solo en el saldo: se acumula y se cobra (botón «Cobrar» en la web,
  `webchain claim <nodo>`), o al tocar el stake.
- El libro anota la emisión hacia la cuenta «Rendimiento por cobrar» y, al cobrar, el paso a la wallet.
- Un software anterior a la versión 3 se detiene al activarse, en vez de separarse de la red.
- Lo que el redondeo no reparte (fracciones de la unidad mínima) queda en `rewards_pool`.

## Revisión tras las rondas 3 y 4 de ataque

- La penalización no paga el rendimiento pendiente: lo conserva en la cuenta de cada aportación (también cuando la
  aportación queda a cero, que se mantiene hasta que se cobra).
- Bajar un voto no reescribe la propuesta: el descuento va a `tally:<id>` y se suma con el siguiente voto o al cerrar.
- El rendimiento se emite sobre el menor entre el stake con que el nodo firmó y el que conserva.
- Con datos en el formato anterior, `report` penaliza sobre ellos, y rigen los límites de cómputo de la versión 2.
- La CLI no propone el root nuevo mientras la red no aplique la versión 3.
- Versión 3 incluye además: argumentos y resultados con más de 32 niveles de anidamiento no son válidos.


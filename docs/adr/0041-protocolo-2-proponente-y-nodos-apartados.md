# 0041 · Versión 2 del protocolo: sorteo del proponente, nodos apartados por votación y rendimiento acumulado

**Estado:** vigente en lo que toca al sorteo del proponente, al rendimiento y a las versiones. **Sustituido por [0042](0042-nada-coercitivo-cesion-por-tramos.md) en lo que toca a los nodos que no firman:** la propuesta «jail» que aquí se describe se retiró antes de usarse.

## Contexto

El autor pidió penalizar o apartar a los nodos inactivos, porque su stake sigue contando para los dos tercios que
confirman un bloque, y que el rendimiento no se quedase en un día cuando la red pasa mucho tiempo sin bloques.
Insistió en dos condiciones: que funcione igual en redes pequeñas y grandes, con mucha o poca actividad, y que no
abra agujeros.

La primera versión apartaba automáticamente al nodo que no firmase 50 bloques seguidos durante al menos 6 horas.
El propio autor preguntó si eso no era abusable. Una revisión independiente lo demostró:

- **El turno de proponer se podía amañar.** El proponente de cada bloque salía de la huella del bloque anterior, y
  quien proponía ese bloque elegía su hora: probando horas (unas 20, con el 5 % del stake) se aseguraba también
  el turno siguiente, indefinidamente. Un proponente perpetuo decide qué firmas y qué operaciones entran. En la
  prueba, un validador con el 5 % apartó a dos nodos honrados que lo habían firmado todo. Este fallo era anterior
  y era grave por sí solo, con o sin nodos apartados.
- **La cuenta de faltas no prueba inactividad.** Cada nodo confirma en cuanto reúne dos tercios y guarda solo las
  firmas que tenía en ese instante: un nodo honrado con más latencia figura en pocas actas.
- Un voto tardío podía activar una versión de protocolo dos bloques después, sin margen; y mover el stake de un
  nodo apartado permitía esquivar la penalización por doble firma.

## Decisión

### El proponente ya no depende del bloque anterior

Desde la versión 2, el sorteo (ponderado por stake) usa como semilla el origen de la red, la altura y la ronda:
datos que nadie elige. Es predecible, pero no manipulable.

### Apartar a un nodo lo deciden los stakers

No hay regla automática. La red lleva la cuenta de cuántos bloques seguidos lleva cada nodo sin figurar entre las
firmas (`misses`), y la muestra como indicio. Apartar es una propuesta de gobierno, `jail { node, reason }`, con
más de dos tercios del stake y motivo escrito.

- El stake del nodo apartado **no se toca y sigue votando**. Solo deja de contar para confirmar bloques y de rendir.
- **Tope** (`inactiveMaxPct`, 20 %): el stake apartado no puede superar ese porcentaje del que valida, así que los
  bloques los confirma siempre al menos el 80 %. Nunca se aparta al último nodo.
- El nodo vuelve con `rejoin`, firmado por su wallet.
- Quien le aportó stake puede moverlo a otro nodo (`restake`) sin pasar por la cola de retirada, pero **no antes
  de que transcurra el plazo de retirada** desde que se apartó: mientras, sigue respondiendo de una doble firma.
- Un nodo apartado no cuenta como validador a efectos de «no dejar la red sin validadores».

### Por qué no se reasigna el stake a otros nodos

El autor propuso, en vez de «reducir el quórum», ir pasando el stake del nodo inactivo a nodos activos. Para el
consenso es lo mismo: lo que cuenta es el peso relativo entre los nodos que firman. Con A 50, B 40 y C 10 caído,
apartar a C deja a A con 50/90 (55,6 %) y a B con 44,4 %; repartir los 10 de C en proporción deja a A con 55,6 y
a B con 44,4. La diferencia es que reasignar pone el stake de unas personas en nodos que no eligieron, exponiéndolas
a la penalización de esos nodos. Y el problema de fondo es el mismo en los dos casos: decidir, sin intervención
humana, que un nodo «no ha firmado», con una prueba que hoy no es fiable.

### Rendimiento acumulado

Entre dos bloques se acumula el rendimiento de hasta `rewardMaxDays` días (30 por defecto, votable), en lugar de
uno fijo. No hay bloques vacíos, así que en una red tranquila pueden pasar días entre dos bloques.

### Correcciones al mecanismo de versiones

- Una versión entra en vigor en el primer bloque que alcanza su altura **y** una hora mínima: un día desde que se
  aprobó. Así hay tiempo de anularla aunque la red produzca bloques muy deprisa.
- Si el voto decisivo llega cuando el bloque previsto ya está encima, la propuesta no se aplica.
- Anular se refiere a una aprobación concreta, no a «la versión N».
- La versión se comprueba también al aplicar un bloque desde su acta.
- Las redes nuevas nacen en la versión del software; las existentes siguen en la suya hasta que voten.

## Pendiente

- Contar las firmas que llegan después de confirmar el bloque. Sin eso no hay prueba fiable de inactividad, y
  quien firma tarde no cobra el rendimiento de ese tramo. Es condición para plantear cualquier medida automática
  (gradual o no) contra nodos inactivos.
- Que un nodo predecible como próximo proponente no sea objetivo fácil de un ataque de saturación.
- El bloque sigue sin atar el proponente a la ronda dentro de `validate` (lo comprueba la capa de consenso).

## Alternativas descartadas

- **Apartado automático por bloques y horas.** Demostrado abusable.
- **Multa por inactividad.** Castiga con dinero una prueba que no es fiable.
- **Reasignar el stake.** Equivalente para el consenso y peor para sus dueños.

## Revisión: el proponente va por turno rotatorio, no por sorteo

La semilla «origen:altura:ronda» que aquí se describe también resultó manipulable. Era pública y el resultado se
tomaba módulo el stake total, así que bastaba aportar un token y unas unidades, calculadas fuera de la red, para
barajar el sorteo a favor propio: en una red real de cuatro nodos, un validador con el 10 % propuso 14 de 14
bloques. Se sustituyó, antes de publicarse, por un **turno rotatorio ponderado** (el de Tendermint): cada validador
acumula en cada turno una prioridad igual a su stake, propone el de mayor prioridad y se le descuenta el total. No
hay azar que forzar: cada uno propone en proporción exacta a su stake, retocar el stake no da turnos de más, y un
validador nuevo empieza al final de la cola. El orden es público.

Otras dos correcciones de la misma revisión: un bloque propuesto no puede llevar una hora más de dos minutos
atrasada (fechándolo justo tras el anterior, después de días sin actividad, se dejaba sin rendimiento a quienes
firmaron antes del hueco); y las firmas tardías solo se admiten durante diez segundos tras confirmar el bloque.

## Revisión (ADR 0053, protocolo 6)

«Una versión entra en vigor en el primer bloque que alcanza su altura **y** una hora mínima» sigue siendo lo que
comprueba el núcleo, pero desde la versión 6 las reglas anotan como altura la del bloque siguiente al que aprueba:
manda solo la hora, y el día fijo pasa a ser un ajuste votable (`protocolHours`). «Si el voto decisivo llega cuando
el bloque previsto ya está encima, la propuesta no se aplica» deja de tener objeto desde la 6 (no hay bloque
previsto); antes de la 6 sigue igual. Ver [0053](0053-el-paso-de-protocolo-depende-solo-de-la-hora.md).

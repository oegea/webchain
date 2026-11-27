# 0042 · Nada coercitivo: avisos y traslado por el usuario; cesión por tramos; firmas tardías; versión urgente

**Estado:** vigente. Sustituye la parte de nodos apartados de [0041](0041-protocolo-2-proponente-y-nodos-apartados.md).

## Contexto

Tras ver que apartar nodos (automáticamente o por votación) concentraba poder en quien controla la red, el autor
fijó un criterio: «nada coercitivo en manos de la red, todo en manos del usuario». Un nodo que no firma ya se
perjudica solo (no cobra comisiones) y perjudica a quienes le dieron stake (no rinde): basta con que lo sepan y
puedan llevarse lo suyo. Pidió además la cesión de tokens por tramos, con plazos, para repartir cantidades
importantes a nuevos participantes sin que puedan deshacerse de ellas enseguida; una salida para actualizaciones
de emergencia del núcleo; y contar las firmas que llegan tarde.

## Decisión

### Nodos que no firman: se avisa, no se castiga

- Se retira la propuesta «jail», el estado «apartado» y la reactivación. La red no aparta, no multa y no mueve el
  stake de nadie.
- La red sigue llevando la cuenta de cuántos bloques seguidos lleva cada nodo sin figurar entre las firmas
  (`misses`). Con `idleBlocks` (20) bloques y `idleHours` (2) horas, la web lo marca como «no está firmando» y
  avisa a quien tiene stake en él de que esa parte no rinde.
- Con el aviso activo, **quien tiene stake en ese nodo** puede llevarlo a otro en el acto (`restake`), sin plazo
  de retirada. No sale del stake: su voto no cambia. Nadie más puede moverlo.
- Para que esto no sirva para esquivar una multa por doble firma, lo trasladado **sigue respondiendo del nodo de
  origen durante el plazo de retirada** (`moved:<nodo>`): si en ese plazo se denuncia una doble firma del nodo que
  se dejó, se descuenta igualmente de donde esté.

### Firmas tardías

Un nodo confirma un bloque en cuanto reúne dos tercios y guardaba solo las firmas que tenía en ese instante. Ahora
las que llegan después se añaden a las firmas del bloque recién confirmado, que viajan en el siguiente. Quien firmó
un poco tarde cobra su rendimiento y no consta como ausente.

### Cesión con condiciones, por tramos (`grant`)

Hasta ocho tramos por cesión, de tres clases:

| Clase | Condición |
| --- | --- |
| Libre | ninguna |
| Sin transferir | no se puede enviar ni gastar hasta su fecha; sí aportar como stake |
| Obligado a stake | nace en stake, en el nodo que se indique, y no puede retirarse hasta su fecha; sí llevarse a otro nodo |

- Lo bloqueado **no está en el saldo de la wallet**, sino en una cuenta aparte (`locks:<wallet>`): ni una comisión
  ni un pago a una app pueden tocarlo.
- No hay vigilancia ni revocación: las operaciones que romperían una condición fallan. Nadie, ni quien cedió ni la
  red, puede recuperar lo cedido ni cambiar un plazo.
- Vencido un plazo, el dueño libera lo suyo con `unlock`. El rendimiento del stake es libre desde el primer día.
- Al retirar stake sale primero el libre; la parte de origen bloqueado vuelve a lo bloqueado.
- Un tramo con condiciones es de 100 tokens como mínimo, y una wallet admite hasta 100 tramos vivos: llenar la
  lista de otro obliga a regalarle 10.000 tokens.
- Cederse a uno mismo sirve para dejar tokens fuera del saldo gastable. No protege de un robo de clave: lo retrasa.

### Versión urgente

Una versión de protocolo normal necesita más de dos tercios y entra en vigor un día después de aprobarse. Marcada
como urgente necesita el **80 %** y basta una hora. La mayoría de los arreglos no lo necesitan: las reglas del
servicio root se cambian con «upgrade», que se aplica en el acto.

### Confirmación antes de votar

Cuando un voto resultaría decisivo, o la propuesta es de las graves (borrado, parada, versión del root o del
núcleo), la web enseña antes de firmar qué porcentaje quedaría a favor y que se aplicaría en el momento.

## Límites

- La cuenta de faltas sigue dependiendo de qué firmas incluye quien propone; por eso solo sirve para avisar y para
  una decisión que toma cada cual sobre lo suyo.
- Quien traslada su stake asume el riesgo del nodo de destino además del que deja, durante el plazo de retirada.
- Una wallet con solo tokens bloqueados no puede pagar comisiones: conviene ceder también una parte libre.
- Un plazo no se puede corregir: una cesión equivocada lo es hasta su fecha.

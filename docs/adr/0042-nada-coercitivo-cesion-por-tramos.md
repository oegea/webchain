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

## Revisión tras dos ataques independientes

Antes de publicarse, dos revisiones atacaron lo anterior. Lo que cambió:

**La cesión lleva una sola condición, y es una oferta.**
- A petición del autor, una cesión tiene una condición: «sin transferir» u «obligado a stake», con un plazo en
  días. Quien quiera repartir con plazos distintos hace varias. Un envío sin condiciones es una transferencia.
- El stake obligado nace en el nodo que indica quien cede; quien lo recibe puede llevarlo a otro cuando quiera.
- Vencido el plazo, lo que se retira del stake va directo al saldo.
- **Nadie puede imponer condiciones a la wallet de otro.** Los ataques demostraron que una cesión no solicitada
  servía para hacer daño: llenar la lista de cesiones de la víctima hasta agotar el cómputo de sus operaciones, o
  cederle stake obligado en un nodo propio, penalizarlo adrede y congelar así su stake libre durante años. Ahora
  una cesión a otra wallet es una oferta (`offer:<para>:<de>`): los tokens quedan apartados hasta que se acepta
  (`grant_accept`, y entonces empieza el plazo), se rechaza (`grant_decline`) o quien la hizo la retira
  (`grant_cancel`). Cederse a uno mismo es directo.
- Lo bloqueado en stake se lleva **nodo a nodo** (`locks.at`): una penalización en un nodo solo reduce lo bloqueado
  en ese nodo.
- `unlock` ya no puede dejar libre un stake que otra cesión aún obliga a mantener.
- Quien denuncia una doble firma cobra como mucho un token: con el 10 % sin tope, penalizarse a uno mismo con un
  cómplice sacaba al saldo libre parte de un stake bloqueado.

**Llevar el stake a otro nodo.**
- Se puede siempre, no solo cuando el nodo no firma. La seguridad no depende de ese aviso.
- Lo trasladado queda **en tránsito** durante el plazo de retirada (`moved:<wallet>`): está en el nodo nuevo, rinde
  y vota, pero no puede retirarse ni volver a moverse, y responde de las penalizaciones del nodo que dejó. Se
  liquida antes de cualquier operación de esa wallet con su stake.
- La primera versión guardaba los traslados en una lista común por nodo. Con unos veinte traslados, denunciar una
  doble firma agotaba su cómputo y no se penalizaba a nadie; y moviendo y retirando se esquivaba la multa.

## Límites que quedan

- La penalización de un stake en tránsito se cobra cuando su dueño hace la siguiente operación con su stake; hasta
  entonces su peso al votar está ligeramente sobrestimado.
- El orden de proponentes es público: un ataque de saturación puede apuntar al siguiente.
- Un proponente puede dejar fuera firmas ajenas; con el turno rotatorio no puede hacerlo de forma sostenida.
- En la web, «1.000» se lee como 1 (el punto es decimal). La pantalla de revisión muestra la cifra antes de firmar.

## Revisión (ADR 0053, protocolo 6)

La versión urgente se conserva (80 % del stake), pero su hora fija pasa a ser un ajuste votable,
`protocolUrgentHours` (de fábrica 1, puede valer 0), igual que el día de la normal (`protocolHours`). Como más de
2/3 pueden bajar el plazo normal, el 80 % deja de ser la única vía rápida: ver «Un cambio que relaja» en
[0053](0053-el-paso-de-protocolo-depende-solo-de-la-hora.md).

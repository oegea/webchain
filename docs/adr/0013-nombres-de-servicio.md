# 0013 · Nombres alquilados por días con renovación automática

**Estado:** vigente.

## Contexto

Uno de los tres objetos originales de la red: «nombres de servicio, que permiten pagar para reservar un nombre
durante 24 horas. Ha de ser económico, pensando en que es como alquilar un dominio. El que alquila da una orden
para apuntarlo a un servicio. Un servicio no necesita nombre, se puede acceder por su id, pero esto es para
simplificar».

Al analizarlo salieron tres riesgos de un alquiler tan corto: robar nombres caducados para suplantar una app,
acaparar nombres baratos, y adelantarse a un registro visto en la cola.

## Decisión

Implementado en `root/logic/names.js`.

- **Formato**: de 3 a 32 caracteres, minúsculas, números y guiones, empezando por letra. Un nombre no puede
  parecerse a un id (`w…`, `s…`, `d…` seguido de hexadecimal) ni ser una palabra reservada (`root`, `api`…).
- **Alquiler por días** (de 1 a 365), con precio según la longitud: los cortos son más caros, para desincentivar
  el acaparamiento.
- **Apuntar**: el titular elige a qué servicio lleva. Puede cambiarlo cuando quiera.
- **Renovación automática**: si está activada, al llegar el día de caducidad se renueva por el mismo periodo y
  se cobra a la wallet del titular. Si no tiene saldo, la renovación se desactiva y el nombre caduca.
- **Caducado**: queda libre y otra wallet puede alquilarlo.

### Cómo se renueva sin bloques vacíos

La red no produce bloques si no hay operaciones ([0005](0005-consenso-proof-of-stake.md)), así que no hay un
reloj que dispare la renovación. Se resuelve así:

- Al alquilar, el nombre se apunta en una lista por día de caducidad (`exp:<día>`).
- Al inicio de cada bloque, el mantenimiento del root procesa las listas de los días pendientes hasta hoy.
- Para el enrutado, un nodo considera vigente un nombre si no ha caducado **o** si tiene renovación automática:
  así no deja de funcionar mientras espera al siguiente bloque.

## Alternativas descartadas

- **Alquiler fijo de 24 horas**, como en la idea inicial. Obligaba a renovar a diario; se generalizó a un número
  de días elegido por el usuario, con la renovación automática para no tener que acordarse.
- **Compra indefinida.** Favorece el acaparamiento y no da ingresos recurrentes a la red.
- **Registro en dos pasos** (compromiso y revelación) para evitar que alguien se adelante a un registro visto en
  la cola. Es lo correcto y no está hecho.
- **Periodo de gracia** tras caducar, en el que solo el antiguo titular puede recuperarlo. Tampoco está hecho.

## Consecuencias

- Tener un nombre largo cuesta 0,3 al mes con los valores por defecto.
- Un nombre que caduca puede acabar apuntando a otra app. La app original sigue accesible por su id.
- **Deuda:** sin registro en dos pasos ni periodo de gracia, un atacante atento puede quedarse con un nombre
  caducado para suplantar. Ver [0018](0018-riesgos-y-deuda.md).
- El mantenimiento recorre las listas de los días sin bloque: tras una pausa muy larga, el primer bloque hace
  más trabajo. Tiene un tope de cómputo propio y, si falla, no bloquea la red.
- Probado con el reloj simulado: un nombre con renovación automática se renueva y se cobra; uno sin ella caduca
  y otra wallet puede alquilarlo.

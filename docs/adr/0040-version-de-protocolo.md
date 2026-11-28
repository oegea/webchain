# 0040 · Versión de protocolo: cambiar las reglas del núcleo sin recrear la red

**Estado:** vigente. Resuelve el punto pendiente de [0018](0018-riesgos-y-deuda.md) sobre versiones.

## Contexto

Las reglas de la red viven en dos sitios. Las del servicio root (tokens, stake, gobierno, nombres) se cambian por
votación con una propuesta `upgrade` y nunca han dado problemas. Las del **núcleo** (cuánto cuesta el cómputo, qué
firma cada bloque, cómo se reparte el rendimiento) están en el software de cada nodo, y cambiarlas altera el
resultado de recalcular bloques ya confirmados. En una sola jornada hubo que recrear la red de pruebas cuatro
veces por cambios así. Con personas dentro, eso sería inaceptable.

## Decisión

- El software declara qué versión de las reglas del núcleo sabe aplicar (`K.PROTOCOL`). Una red nace en la 1.
- Un cambio de reglas del núcleo se programa condicionado a la versión: el software nuevo trae las reglas nuevas,
  pero aplica las anteriores mientras la red siga en la versión anterior.
- Los stakers aprueban, con más de dos tercios, la propuesta `protocol { version, height }`: la versión siguiente
  (de una en una) y el bloque desde el que rige, con un margen mínimo de 20 bloques. Queda en `protocol_next`.
- Al llegar ese bloque, el root pasa `protocol_next` a `protocol`, y el núcleo de todos los nodos aplica las reglas
  nuevas a la vez. Al recalcular el libro, cada bloque se ejecuta con la versión que regía en su altura.
- **Un nodo que no conoce la versión en vigor se detiene**: ni propone ni firma, y lo dice en su registro. Seguir
  con las reglas viejas le haría calcular otro resultado y quedarse, sin saberlo, en una cadena distinta.
- El estado del nodo (`/_/api/status`) informa de la versión vigente, la que soporta y la pendiente; la web avisa
  cuando el nodo debe actualizarse antes de un bloque.

## Cómo se usa

1. Se publica el software con la regla nueva detrás de `protocol >= N`.
2. Los operadores actualizan sus nodos. Nada cambia todavía.
3. Se vota `webchain propose protocol N <bloque>`.
4. En ese bloque, la regla entra en vigor en toda la red.

## Límites

- La red no comprueba que los nodos se hayan actualizado antes de votar: es responsabilidad de quienes votan. Si
  más de un tercio del stake no se actualiza a tiempo, la red se para hasta que lo haga.
- No hay vuelta atrás automática: revertir es aprobar otra versión que deshaga el cambio.
- La activación es por altura, no por fecha: con poca actividad, el bloque acordado puede tardar en llegar.

## Alternativas descartadas

- **Recrear la red en cada cambio.** Lo que se hacía.
- **Activar por fecha.** La hora no es igual en todos los nodos; la altura sí.
- **Que el nodo siga con las reglas viejas.** Produce una bifurcación silenciosa.

## Revisión (ADR 0053, protocolo 6)

Dos cosas de este documento ya no valen desde la versión 6: la propuesta no lleva bloque (`{ version }`), y la
activación deja de ser «por altura». Lo que aquí se anotaba como límite («con poca actividad, el bloque acordado
puede tardar en llegar») resultó ser un fallo en uso real: en una red en reposo no llegaba nunca. La alternativa
descartada «activar por fecha» se descartó con una razón que no aplica a lo que se hace ahora: la hora que cuenta
no es la del reloj de cada nodo sino **la del bloque**, que es la misma para todos y que cada validador comprueba
antes de firmar. Ver [0053](0053-el-paso-de-protocolo-depende-solo-de-la-hora.md). El uso queda: publicar el
software, actualizar los nodos, votar `webchain propose protocol N`, y la versión rige pasado el plazo.

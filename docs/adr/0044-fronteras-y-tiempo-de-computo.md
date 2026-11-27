# 0044 · Fronteras de datos con medida de forma; el tiempo real como defensa de cada nodo

**Estado:** vigente.

## Contexto

Las rondas 4, 5 y 6 de ataque encontraron tres veces el mismo fallo en sitios distintos: un dato de un tercero,
pequeño en bytes pero anidado miles de niveles, llegaba a una función que recorre el dato (serializarlo, medirlo,
calcular su huella) y agotaba la pila. Cada vez se arregló el campo señalado (argumentos, resultado, detalle de
error) y quedó otro sin cubrir (campos desconocidos de la operación).

La ronda 6 demostró además que el contador de cómputo no acota el tiempo real: cuenta instrucciones del
intérprete, y una sola instrucción (buscar un texto dentro de otro, copiar una lista, comparar dos textos) puede
trabajar sobre todo lo que quepa en memoria. Una operación de 250 unidades de cómputo ocupaba 25 segundos de CPU.

## Decisión

**1. Una sola puerta de entrada.** Todo JSON que llega de fuera (peticiones, mensajes entre nodos, respuestas de
otros nodos, manifiestos) se lee con `parseJson`, que mide el anidamiento sobre el texto antes de interpretarlo
(96 niveles; 8 donde basta). Ningún dato más profundo existe dentro del proceso, lleve el campo que lleve.

**2. Una sola puerta de salida del sandbox.** Resultado, código y detalle de error se miden (tamaño y forma) en
`done`, para éxito y para fallo.

**3. Una operación solo tiene sus campos.** Los que no son suyos no van firmados: el nodo los descarta al recibirla
y, desde la versión 3, una operación que los lleve no es válida en un bloque.

**4. Tiempo real: defensa local, no regla de la red.** El resultado de una operación tiene que ser idéntico en
todos los nodos, así que el reloj no puede decidir si una operación es válida. Pero sí qué hace cada nodo:

- al **proponer**, una operación de app que tarda más de 250 ms no entra en su bloque, y esa app queda apartada 10
  minutos en ese nodo (repetir el ataque exige publicar otra app, que cuesta);
- al **votar la propuesta de otro**, el margen es de 2,5 s por operación; pasado, no la vota (en este consenso, no
  votar una propuesta es siempre seguro: solo cuesta una ronda);
- al **aplicar un bloque ya decidido** (sincronizar, recargar) no hay reloj.

El motor solo permite cortar entre tramos de 10.000 instrucciones, así que el corte llega algo después del margen.

**5. Versión 3, para las apps:** las búsquedas en texto (`indexOf`, `includes`, `split`, `replace`…) cobran cómputo
por el producto de los tamaños antes de ejecutarse; y la memoria baja de 32 MB a 1 MB, que acota lo que una sola
instrucción puede recorrer.

## Límite conocido

Con esto, un cliente sin stake ya no puede detener la red: medido, el peor caso al proponer es de unos 2,6 s por
intento, y cada intento le cuesta publicar una app. Lo que **no** queda acotado de forma determinista es el tiempo
de una operación ya incluida en un bloque decidido: con 5.000 unidades de cómputo y 1 MB, hasta decenas de
segundos. Solo puede provocarlo un validador (que necesita el stake mínimo) y solo consigue perder su turno, porque
los demás no votan su propuesta. La solución completa es medir el cómputo dentro del motor (instrucciones
ponderadas por el tamaño de sus operandos), que exige compilar un motor propio; queda fuera de este cambio.

## Alternativas descartadas

- **Seguir tapando campos uno a uno:** es lo que falló tres veces.
- **Reloj como regla de validez:** nodos de distinta velocidad discreparían sobre el mismo bloque.
- **Quitar funciones del lenguaje a las apps** (texto, números grandes): rompe apps legítimas y no cubre los
  operadores (`+`, comparaciones, copia de listas), que tienen el mismo problema.

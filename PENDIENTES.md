# Pendientes

Lo que se ha detectado y **no** se ha hecho, para no perderlo de vista. No es un plan: es un registro. Cada punto dice
qué pasa, por qué no se ha tocado y cuál sería el arreglo de fondo (ver la regla de `CLAUDE.md`: nada de ajustes).
El detalle de cómo se encontró cada cosa está en `docs/seguridad-lecciones.md`.

Está repartido por gravedad:

| Fichero | Qué va |
| --- | --- |
| [`PENDIENTES_URGENTE.md`](PENDIENTES_URGENTE.md) | Lo que permite alterar o perder datos, provocar penalizaciones a nodos inocentes, tumbar nodos o ralentizarlos muchísimo. |
| [`PENDIENTES_MEDIO.md`](PENDIENTES_MEDIO.md) | Problemas de diseño conocidos, mitigaciones que no son arreglo de fondo y lo que queda de cada pieza central. Daño acotado, o exige stake, ser validador, 2/3 del voto o acceso a la máquina. |
| [`PENDIENTES_LEVE.md`](PENDIENTES_LEVE.md) | Observaciones menores, lo no probado, lo aplazado, y pendientes de Ledger, documentación y petición de tokens. |
| [`PENDIENTES_RESUELTO.md`](PENDIENTES_RESUELTO.md) | Lo que estuvo pendiente y ya está hecho, con el ADR que lo cerró. |

Cómo se usa:

- Algo detectado y no arreglado se anota en el fichero de su gravedad, con quién puede provocarlo y su arreglo de fondo.
- Lo que una ronda de ataque encuentre **fuera** de lo que se está cerrando se anota aquí y no retiene la
  publicación de lo que sí se ha demostrado seguro; lo urgente se aborda después, solo y con su ronda.
- Cuando algo se hace, se quita de su fichero, queda en su ADR y se apunta una línea en `PENDIENTES_RESUELTO.md`.
- El reparto entre medio y leve se hizo por apartados enteros (1 de diciembre de 2026), sacando a «urgente» los
  puntos que cumplen su criterio. Dentro de cada fichero el orden sigue siendo por tema; si un punto está en el
  fichero equivocado, se mueve.

## Siguiente versión grande (decidido por el autor)

**Quitar los máximos de nodos y de personas por nodo.** Es el primer objetivo tras cerrar la versión 1. Son las dos
primeras filas de la tabla de abajo: que validen los N nodos con más stake en vez de los primeros en llegar, y que
la multa se aplique al fondo del nodo sin recorrer a quienes aportaron. Toca el consenso y las reglas de stake: va
solo, con su ADR, sus pruebas y su propia ronda de ataque, y se despliega por versión de protocolo con migración,
sin recrear la red. Mientras tanto, quien funda la red decide a quién da tokens, y eso limita el abuso.

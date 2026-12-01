# Pendientes · resuelto

Lo que estuvo anotado como pendiente y ya está hecho, con el ADR o la ronda que lo cerró. Se empieza a llevar el
1 de diciembre de 2026: lo resuelto antes de esa fecha se quitó de la lista sin más y está en su ADR.

- ~~**Caída a mitad de sincronizar una red con contenido borrado.**~~ Resuelto con el ADR 0052: el tramo con huecos
  se incorpora de una vez, y un apagón a mitad se deshace solo al arrancar (probado con `kill -9`).
- **`unjustified` no miraba cuándo se dio la orden de borrado**: un hueco se aceptaba si la clave o el almacén tenían
  orden, aunque el contenido se hubiera escrito después. Resuelto en la revisión del ADR 0036 (2026-11-30): el hueco
  se comprueba contra la hora y la posición de la orden, y una orden alcanza solo a lo anterior a ella.
- **Disco lleno al guardar un bloque**: el nodo podía quedarse con el estado adelantado al libro o firmar dos veces
  tras una escritura corta. Resuelto en el ADR 0057 (rondas 34–36): una sola salida, libro antes que estado.
- **De una operación borrada, nada firmado decía de quién era.** Resuelto para las operaciones desde la versión 7
  del protocolo (ADR 0056: el recibo firmado lleva `op`). Lo anterior a la 7 queda como límite en
  `PENDIENTES_MEDIO.md`.

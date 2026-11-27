# Lecciones de seguridad

Lo aprendido atacando esta red durante dos días de noviembre de 2026: qué fallos aparecieron, de qué tipo eran,
cuáles se repitieron, y qué prácticas los encontraron. Está escrito para no repetirlos. Los detalles de cada
decisión están en los ADR [0038](adr/0038-revisiones-independientes.md) a
[0042](adr/0042-nada-coercitivo-cesion-por-tramos.md).

## El dato incómodo

En ese periodo se añadieron ocho piezas con consecuencias de seguridad: borrado de contenido, zips en disco,
comprobación de dominios, versiones de protocolo, nodos apartados, firmas tardías, traslado de stake y cesión con
condiciones. **En siete de las ocho, la primera versión tenía al menos un fallo grave**, y en varias también la
segunda. Ninguno llegó a publicarse sin corregir salvo los que ya existían de antes, pero ninguno lo encontraron
las pruebas escritas por quien escribió el código: los encontraron revisores independientes con el encargo de
romperlo.

De ahí sale la conclusión principal, antes que cualquier lista:

> Las pruebas propias comprueban que el código hace lo que su autor pensó. Un fallo de seguridad es, casi por
> definición, algo en lo que el autor no pensó. Hace falta otra cabeza, y con mentalidad de atacante.

## Los fallos, por familia

### 1. Fiarse de un dato que elige el adversario

Es la familia más repetida y la más grave.

| Qué pasó | El dato del que se fiaba |
| --- | --- |
| Un nombre alquilado (`i18n`) servía código en el origen de la web de la red, con acceso a las wallets | La ruta de la petición se resolvía como nombre de app antes que como fichero propio |
| Un zip quedaba guardado bajo la huella de otra app y se servía como ella | La huella declarada en los argumentos de una operación, sin comparar con los bytes |
| Un validador con el 5 % se quedaba de proponente indefinidamente (versión 1) | La huella del bloque anterior, cuya hora elegía quien lo proponía |
| Un validador con el 10 % proponía 14 de 14 bloques (primera versión 2) | El stake total, que cualquiera altera aportando unas unidades |
| Un nodo honrado quedaba «apartado por inactivo» | La lista de firmas de un bloque, que arma quien lo propone |
| Un nodo apagado un mes cobraba el mes entero | Una firma válida, sin mirar cuándo llegaba |
| Tras días sin actividad, el rendimiento iba a quien no estuvo | La hora del bloque, sin límite inferior |

**Regla.** Ante cada entrada de una decisión, preguntar: *¿quién elige este valor, y qué gana eligiéndolo?* Si lo
elige (o lo influye) alguien con interés, no sirve como base. La aleatoriedad derivada de datos públicos o
manipulables no es aleatoriedad: donde hizo falta repartir turnos, lo que funcionó fue **quitar el azar** (turno
rotatorio ponderado), no buscar una semilla mejor.

### 2. Imponer algo a un tercero sin su consentimiento

| Qué pasó | Lo que se podía imponer |
| --- | --- |
| Llenar la lista de cesiones de otra wallet hasta que sus operaciones agotaban el cómputo | Una cesión no solicitada |
| Congelar durante años el stake libre de otro | Una cesión de stake obligado en un nodo propio, penalizado adrede |
| Bloquear a todos el traslado de stake desde un nodo, o impedir que se denunciase su doble firma | Entradas en una lista compartida por nodo |
| Bloquear una hora la comprobación del dominio de otro | Una petición de comprobación sobre su reclamación |
| Apartar a un nodo honrado del quórum | Una regla automática, o un voto |

**Regla.** Toda operación que escribe en el estado de *otra* cuenta es sospechosa. O no debe poder hacerlo, o
exige aceptación, o le cuesta al que la hace más de lo que daña. Y las **estructuras compartidas** (una lista por
nodo, una cola común) son un punto de bloqueo: cada cuenta debe guardar lo suyo. Este error se cometió, se
corrigió para la cola de retirada del stake, y **se volvió a cometer** semanas después con la lista de traslados.

### 3. El cómputo como arma

| Qué pasó |
| --- |
| Una operación ocupaba un tercio de segundo de CPU en todos los validadores por media milésima de token |
| Al encarecer el cómputo para arreglarlo, aportar stake dejó de funcionar con la red llena |
| Con unos veinte traslados de stake, denunciar una doble firma agotaba su cómputo: nadie era penalizado |
| Un zip de 65 KB ocupaba 60 MB en la memoria de cada nodo |
| Servir un dominio propio recorría todo el estado en cada visita |

**Regla.** Todo bucle sobre una colección cuyo tamaño controla otro es un ataque de denegación. Antes de dar por
buena una operación, medir su coste en el **peor caso** (50 validadores, 100 stakers por nodo, listas llenas), no
en el caso de la prueba. Y las operaciones de las que depende la seguridad (denunciar, votar) no pueden tener un
coste que un tercero pueda inflar.

### 4. Arreglar una cosa y abrir otra

Varios fallos graves los introdujo la corrección de otro:

- Subir el precio del cómputo → aportar stake falla con muchos validadores.
- Pasar los zips a disco para ahorrar memoria → suplantación de apps.
- Sustituir un sorteo amañable → otro sorteo amañable de otra forma.
- Permitir mover stake sin espera → vía para esquivar la multa por doble firma.
- Limpiar el disco tras un borrado → un reinicio a medias recortaba el libro.

**Regla.** Una corrección de seguridad es código nuevo y merece la misma revisión que una función nueva. Y tras
cambiar un coste, un límite o un formato, volver a ejecutar las pruebas del peor caso, no solo las del cambio.

### 5. Estado recortado «a posteriori»

Para no recalcular en cada penalización, lo bloqueado en stake se recorta contra el stake real cuando se lee. Ese
recorte dio tres fallos: congelar stake ajeno (se recortaba contra el total y no por nodo), saltarse la obligación
de stake (una liberación no miraba la obligación), y uno propio cazado a tiempo (se recortaba *después* de haber
modificado el stake en la misma operación, y la comprobación pasaba en falso).

**Regla.** Un valor derivado que se «corrige al leer» debe leerse **antes** de modificar aquello de lo que deriva,
y con la misma granularidad que la fuente (por nodo si la fuente es por nodo). Si se puede, mejor llevar el valor
exacto que recortarlo.

### 6. Avisar en vez de impedir

Un nodo que sincronizaba una copia recortada del libro lo detectaba… y lo dejaba escrito en un registro, después de
haberla guardado. **Regla:** lo que es inválido se rechaza antes de persistir. Un aviso no es una defensa.

## Lo que sí funcionó

- **Separar lo contable del contenido.** El borrado de contenido resistió todos los intentos de alterar saldos,
  votos o stake, porque lo contable está protegido en el núcleo y no en una regla votable.
- **Los invariantes contables.** «Lo que hay en saldos, stake, bloqueado y colas suma lo emitido» se mantuvo en
  cientos de miles de operaciones aleatorias, incluso mientras fallaban otras cosas. Tener ese invariante escrito
  como prueba detecta en segundos cualquier fuga de tokens.
- **Sacar lo bloqueado del saldo.** Nadie consiguió gastar tokens bloqueados, por ninguna vía, porque no están en
  la cuenta de la que salen las comisiones y los pagos.
- **Hacer cumplir por construcción, no por vigilancia.** Las condiciones de una cesión se cumplen porque la
  operación que las rompería falla. No hay «revocar», ni «multar», ni un criterio que discutir, ni un poder que
  alguien pueda usar mal.
- **Quitar poder en lugar de limitarlo.** Las dos versiones de «apartar nodos inactivos» fueron atacables. La que
  no lo es consiste en no apartar a nadie: avisar, y que cada cual mueva lo suyo.
- **El mecanismo de versiones.** Bien acotado desde la primera revisión: una red en la versión 1 se recalcula
  byte a byte igual, y un nodo que no conoce la versión se detiene en vez de bifurcar.
- **Reutilizar lo que otros ya endurecieron.** El turno rotatorio de Tendermint, el periodo de enfriamiento del
  stake que usan Cosmos y Solana. Los diseños propios «más sencillos» fueron los que fallaron.

## Cómo se encontraron

| Método | Qué encontró |
| --- | --- |
| Pruebas escritas por el autor | Regresiones y errores de aritmética. Ningún fallo de diseño. |
| Revisor independiente, con el encargo de demostrar cada fallo con un guion ejecutable | Todos los fallos graves |
| Volver a ejecutar el guion del revisor tras corregir | Que la corrección cerraba el caso (y una vez, que se estaba probando contra una copia antigua) |
| Fuzz con invariantes | Nada nuevo en contabilidad, que es justo lo que debía decir |
| La pregunta del dueño del proyecto («¿eso no es abusable?») | Dos de los fallos de diseño, antes que el revisor |

## Lista de comprobación antes de publicar algo que toque dinero, stake o consenso

1. **¿Quién elige cada dato del que depende la decisión?** Si puede elegirlo quien se beneficia, rediseñar.
2. **¿Puede alguien hacerle esto a otra cuenta sin su consentimiento?** Si sí: aceptación, o que no pueda.
3. **¿Hay alguna lista o contador compartido?** Cada cuenta, lo suyo.
4. **¿Cuánto cuesta en el peor caso?** Medirlo con la red llena. ¿Puede un tercero encarecer la operación de otro?
5. **¿Qué pasa si la operación falla a medias?** Lo que se «liquida» en una operación que luego se revierte, no se
   ha liquidado.
6. **¿Se lee algún valor derivado después de modificar su fuente?**
7. **¿Lo inválido se rechaza antes de guardarlo?**
8. **¿Cambia el resultado de bloques ya confirmados?** Entonces va detrás de una versión de protocolo.
9. **¿Hay un invariante que se pueda comprobar con operaciones aleatorias?** Escribirlo.
10. **Revisión independiente con mentalidad de atacante, antes de publicar.** Y otra después de corregir lo que
    encuentre: la corrección es código nuevo.

## Sobre la robustez del sistema

Encontrar tantos fallos en tan poco tiempo dice dos cosas a la vez. Que el sistema, tal como se estaba ampliando,
no era robusto: se añadían mecanismos de consenso y de dinero a un ritmo al que es imposible acertar a la primera.
Y que el método de buscarlos funciona: cada ronda encontró menos y más rebuscado que la anterior, y lo esencial
(que no se puedan crear ni robar tokens) aguantó desde el principio.

La consecuencia práctica no es «más revisiones» sino **menos mecanismos**. Cada regla automática, cada poder de la
red sobre las cuentas y cada estructura compartida es superficie de ataque. Las versiones que sobrevivieron son,
sin excepción, las más simples: una condición por cesión, ningún nodo apartado, ningún sorteo. Antes de poner
valor real en esta red conviene congelar funciones, dejarla funcionar, y someter lo que hay a una auditoría
externa hecha por personas.

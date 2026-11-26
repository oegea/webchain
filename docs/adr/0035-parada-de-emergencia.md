# 0035 · Parada de emergencia y niveles de actuación

**Estado:** vigente, con dos cambios posteriores (ver «Revisión» al final). Amplía [0024](0024-retirada-de-contenido.md).

## Contexto

Hasta ahora la red tenía dos formas de actuar ante un contenido: el bloqueo que decide cada operador en su nodo y
la retirada por votación de más de dos tercios del stake. Las dos actúan sobre un contenido concreto. Faltaba una
forma de detener la actividad cuando un uso grave está en marcha y cada operación nueva agrava el daño.

El autor propuso una parada de emergencia, y fijó sus condiciones en la conversación: que pueda activarse con la
mitad del stake, que dure poco, que pueda prorrogarse, que nunca sea indefinida y que entre dos paradas tenga que
pasar un tiempo, «así impedimos bloqueos de la red». Pidió además que las peticiones vayan bien argumentadas y que
la página legal explique todos los mecanismos, de menor a mayor gravedad.

## Decisión

### La parada

Es un tipo de propuesta de gobierno, `halt`, con reglas propias:

| Regla | Valor | Ajuste |
| --- | --- | --- |
| Se activa con | la mitad del stake a favor | fijo |
| Dura | 2 horas | `haltHours` |
| Prórroga, una sola vez (`halt_extend`) | 24 horas, con más de 2/3 del stake | `haltExtendHours` |
| Espera antes de otra parada | 24 horas desde que termina | `haltCooldownHours` |

Mientras dura, el núcleo rechaza con `halted` toda operación que no sea `propose`, `vote` o `close` del servicio
root, en cualquier servicio. Así el gobierno sigue funcionando: durante la parada se puede pedir y aprobar la
retirada de lo que la motiva, o prorrogarla.

La parada se levanta sola: el estado guarda hasta cuándo dura (`halt.until`) y el núcleo compara con la hora del
bloque. No hay operación de «reanudar» que alguien pueda olvidar o bloquear.

### Por qué la mitad y no dos tercios

Una medida de emergencia tiene que poder activarse deprisa. Además, no concede un poder que no existiera: quien
controla más de un tercio del stake ya puede detener la red apagando sus nodos, porque sin dos tercios no se
confirma ningún bloque. La parada explícita exige más stake que eso, queda registrada con su motivo y con quién la
votó, y tiene plazo.

### Por qué no puede ser un bloqueo

- Nunca es indefinida: 2 h, más una única prórroga de 24 h.
- La prórroga exige el mismo acuerdo que cualquier otra decisión de la red.
- Tras una parada, la espera obligada impide encadenarlas. Con los valores de fábrica, la red puede estar parada
  como máximo 26 de cada 50 horas, y solo si más de dos tercios del stake lo aprueban cada vez.
- Los tres plazos son ajustes votables, con topes: la duración no pasa de 12 h, ni la prórroga de 72 h.

### El motivo

Proponer una parada, o su prórroga, exige un texto de entre 80 y 1.200 caracteres, y la parada, además, una
categoría. Queda publicado para siempre junto a la propuesta. Rige también el umbral de stake para proponer
([0031](0031-umbral-para-proponer.md)).

### En la web

- Red → Gobierno muestra el estado (normal, parada, en espera) y las reglas, y permite proponerla y prorrogarla.
- Mientras dura, todas las páginas muestran un aviso con la hora de fin y un enlace al motivo.
- El estado del nodo (`/_/api/status`) incluye `halt`.

### Los niveles de actuación

La página legal y la declaración del operador explican ahora tres niveles, cada uno con más alcance y más acuerdo
que el anterior: el operador en su nodo; la retirada por más de dos tercios; la parada por la mitad del stake.
La declaración por defecto añade el compromiso de promover los dos mecanismos colectivos con el stake propio,
advirtiendo de que puede no bastar.

## Lo que la parada no hace

- No impide leer: los nodos siguen sirviendo lo publicado. Para dejar de servir algo siguen haciendo falta la
  retirada o el bloqueo.
- No borra nada. El borrado efectivo de un contenido de todos los nodos está planteado como siguiente paso (por
  orden de un 80 % del stake y solo durante una parada), y exige antes cambiar cómo arrancan los nodos. Hasta que
  exista, los textos legales dicen expresamente que no existe.
- Los alquileres siguen venciendo durante una parada, y no se pueden renovar mientras dura.

## Alternativas descartadas

- **Parada indefinida con 2/3.** Fue la primera idea. Se descartó a propuesta del autor: una mayoría podría
  congelar la red sin plazo.
- **Aplicarla en el servicio root.** El root no ve las operaciones dirigidas a las apps; solo el núcleo puede
  rechazarlas todas.
- **Parar también las lecturas.** Convertiría la parada en una retirada general de todo lo publicado.

## Revisión: para qué es la parada y cuánto hay que esperar

El autor revisó dos cosas después de usarla.

**La parada deja de ser el paso previo al borrado.** Atar el borrado a una parada obligaba a detener toda la red
para actuar contra un contenido, y retrasaba justo lo que debía ser rápido. Ahora la parada queda reservada a
incidencias técnicas o de seguridad (un fallo que se está explotando, un ataque en curso), y el borrado se propone
en cualquier momento ([0036](0036-borrado-de-contenido.md)).

**La espera es proporcional a lo que duró.** Con una espera fija de 24 h, la mitad del stake podía parar la red
dos horas cada día, indefinidamente. Ahora, tras cada parada, prorrogada o no, no puede proponerse otra hasta que
pase `haltCooldownFactor` veces su duración total (3 por defecto, votable entre 1 y 10):

| Parada | Espera | La red puede estar parada, como máximo |
| --- | --- | --- |
| 2 h | 6 h | 2 de cada 8 horas |
| 2 h + 24 h de prórroga | 78 h | 26 de cada 104 horas |

En cualquier caso, una cuarta parte del tiempo como máximo, y solo si la mitad del stake (o más de dos tercios,
para prorrogar) lo aprueba cada vez. El ajuste `haltCooldownHours` desaparece; las redes que lo tenían lo pierden
al actualizar el root.

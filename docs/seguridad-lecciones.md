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
   Para toda operación de la que dependa la seguridad o el gobierno, una prueba con sus listas al máximo.
5. **¿Qué pasa si la operación falla a medias?** Lo que se «liquida» en una operación que luego se revierte, no se
   ha liquidado.
6. **¿Se lee algún valor derivado después de modificar su fuente?**
7. **¿Lo inválido se rechaza antes de guardarlo?**
8. **¿Cambia el resultado de bloques ya confirmados?** Entonces va detrás de una versión de protocolo.
9. **¿Hay un invariante que se pueda comprobar con operaciones aleatorias?** Escribirlo.
10. **¿Se fija el tipo de cada dato externo antes de usarlo?** ¿Se prueba con listas, objetos y números donde
    va un texto? ¿Hay dos lecturas de registros que podrían ser el mismo?
11. **Revisión independiente con mentalidad de atacante, antes de publicar.** Y otra después de corregir lo que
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

## Registro de rondas

Desde aquí, cada ronda de ataque independiente queda anotada: qué falló, por qué se pudo abusar y cómo puede
repetirse.

### Ronda 1 · tres fallos graves, una sola causa

Un agente nuevo, sin contexto previo y con el encargo de buscar solo lo que comprometiese la red, encontró tres
fallos. Los tres demostrados, los tres de la familia 3 (el cómputo como arma), que ya había aparecido dos veces.

| | Qué falló | Coste del ataque |
| --- | --- | --- |
| 1 | **Impunidad ante la doble firma.** Denunciar recorría a todos los que respaldan al nodo (hasta 100) y por cada uno reescribía la medida de concentración del stake. Llenando su propio nodo de wallets de un token, el tramposo hacía que la denuncia se quedase sin cómputo: no se le multaba nunca. | ~109 tokens, recuperables |
| 2 | **Congelar el stake de un tercero.** Liquidar los traslados de stake reescribía, por cada uno, la lista entera del nodo de destino. Con tres traslados a un nodo concurrido, ninguna operación de stake de esa wallet cabía ya en el límite. La víctima era quien había seguido el procedimiento recomendado. | ninguno: bastaba esperar |
| 3 | **Vetar cualquier votación.** Cada voto volvía a sumar a todos los votantes y reescribía la propuesta con la lista completa. Con 330 wallets de un token votando, el voto de un gran staker ya no entraba: ninguna propuesta podía aprobarse, tampoco la parada de emergencia ni una versión urgente. | ~330 tokens |

**Por qué se pudo abusar.** El límite de cómputo de una operación se pensó para acotar lo que gasta quien la
firma. Pero estas operaciones gastaban en proporción al tamaño de una lista que llenaba *otro*. El atacante no
necesitaba poder ni stake: solo hacer crecer una lista y dejar que la operación del honrado fallase.

**Por qué no lo vi.** Las pruebas usaban listas de tres o cuatro elementos. Había medido el peor caso de «aportar
stake con la red llena» tras el fallo anterior de esta familia, pero no lo convertí en regla para todas las
operaciones: lo apliqué donde había fallado, no donde podía fallar.

**Cómo se corrigió.**
- Votar cuesta lo mismo haya 3 votantes o 3.000: cada voto se guarda aparte con el stake con que contó, y la
  propuesta lleva solo los totales. Si el stake de un votante baja con la propuesta abierta, su voto baja con él
  (si no, votar y retirar después encogería el total sobre el que se calcula la mayoría).
- Denunciar escribe la medida de concentración una vez, no una por staker, y tiene un límite de cómputo propio y
  holgado. No se puede abusar de ese límite: exige dos firmas reales de un validador, y cada par se denuncia una vez.
- Los traslados en tránsito pasan de 16 a 4 por wallet y se liquidan leyendo y escribiendo cada nodo una vez.
- Las operaciones de stake tienen un límite de cómputo calculado para el peor caso de sus listas, que están todas
  acotadas por las reglas.

**Cómo puede repetirse.** Cada vez que una operación contenga un bucle, o lea y reescriba un registro que crece.
La pregunta que hay que hacerse ante cada operación nueva es doble: *¿de qué depende su coste?* y *¿quién controla
eso?* Si la respuesta a la segunda no es «quien la firma», hay un ataque. Señales concretas en el código:
`Object.keys(x).length` sin tope, `for (const … of Object.entries(registro))`, un registro que se reescribe entero
para cambiar un campo, y cualquier `db.set` dentro de un bucle.

**Regla que sale de aquí** (añadida a la lista de comprobación): para toda operación de la que dependa la seguridad
o el gobierno (denunciar, votar, parar, retirar lo propio), escribir una prueba con sus listas **al máximo que
permiten las reglas**, y comprobar que cabe en su límite con margen.

### Ronda 2 · un fallo crítico: se podían crear tokens

Segundo agente nuevo, con el documento de lecciones como mapa. Revisó las 26 operaciones una por una, el gobierno
con los votos separados, el reparto de rendimiento (49 ms por bloque con 50.000 aportaciones: no para la red), el
turno de proponer y las cuentas internas. Todo eso aguantó. Encontró una cosa, y era la peor posible.

**Qué falló.** Mover stake de un nodo a otro (`restake`) comprobaba que origen y destino «tuvieran forma de
dirección» y que no fuesen el mismo. Enviando como origen la dirección metida en una lista, `["w…"]`:

- la comprobación de formato la daba por buena, porque una expresión regular convierte a texto lo que recibe;
- la comparación «¿son el mismo?» decía que no, porque una lista no es igual a un texto;
- y al construir la clave del registro volvía a convertirse en texto: origen y destino eran **el mismo registro**.

La operación leía ese registro dos veces, restaba en una copia, sumaba en la otra, y la segunda escritura pisaba a
la primera. Resultado: el stake de quien firmaba se duplicaba. Cuatro veces seguidas, por dieciséis. Al retirarlo,
esos tokens llegaban al saldo. Coste: un token de stake y las comisiones.

**Por qué se pudo abusar.** Tres cosas juntas, y bastaba con romper cualquiera:

1. Validar la *forma* de un valor sin validar su *tipo*.
2. Usar el mismo valor de dos maneras con reglas de conversión distintas (comparar no convierte; concatenar sí).
3. Leer dos veces el mismo registro creyendo que eran dos, y escribir las dos copias.

**Por qué no lo vi.** Todas las pruebas, y los dos fuzz anteriores, enviaban valores del tipo correcto: direcciones
válidas, direcciones inválidas, números fuera de rango. Ninguna enviaba una lista donde va un texto. El invariante
contable no saltó porque nadie le dio la entrada que lo rompía. Es el mismo punto ciego de siempre con otra cara:
probé las entradas que yo imaginaba.

**Cómo se corrigió.** No solo en `restake`. En el servicio root, toda comprobación de formato rechaza ahora lo que
no sea un texto, de una vez y para las reglas futuras; en el núcleo, lo mismo. Y hay una prueba que toma dieciocho
operaciones de dinero y stake, cambia cada argumento por ocho valores del tipo equivocado (listas, objetos que se
convierten en el valor bueno, números donde va texto y al revés) y comprueba tras cada una que las cuentas siguen
exactas: 232 casos.

**Cómo puede repetirse.** En cualquier lenguaje con conversiones implícitas, cada vez que un dato externo se use
sin fijar antes su tipo. Señales en el código: una expresión regular aplicada a un argumento sin `typeof` delante;
`a === b` como guardia cuando después `a` y `b` se usan como texto; dos lecturas de registros cuyas claves salen de
argumentos distintos (¿y si son la misma?). Y en las pruebas: un fuzz que solo genera valores bien formados no
prueba la frontera.

**Familia nueva (7): confusión de tipos en la frontera.** Añadida a la lista de comprobación.

De paso, al escribir la prueba de peor caso aparecieron dos fallos menores propios, corregidos: una orden de borrado
con sus veinte objetivos no podía aprobarse (su aviso interno no cabía en el tamaño máximo), y un dato con clave
muy larga no podía retirarse individualmente.

### Lo que la ronda 2 deja abierto: el fallo de fondo del cómputo

Tres veces se ha podido bloquear algo inflando una lista. Se han subido los límites y hay una prueba que mide las
26 operaciones con todo al máximo, pero eso acota el problema, no lo quita: sigue habiendo registros que contienen
una lista entera (quién respalda a un nodo, qué nodos hay), y operar sobre ellos cuesta en proporción a lo llenos
que estén. El autor lo señaló con razón: «puedes decir "ya va con 100" y que te añadan 200».

La corrección de raíz es de diseño, y es la que usan las redes maduras: un registro por aportación de stake (no una
lista por nodo), el rendimiento como un acumulador por nodo que cada cual cobra por diferencia (no una escritura
por persona en cada bloque), y la multa como una reducción del fondo del nodo (no un recorrido de sus
participantes). Queda como el siguiente trabajo, por delante de cualquier otra cosa.

**Resuelto después (ADR 0043).** El stake se guarda ya en un registro por aportación y el rendimiento va por
acumulador. Con las listas al máximo, aportar stake cuesta diez veces menos y no depende de quién más haya en el
nodo. Queda una sola operación que recorre a terceros, la penalización por doble firma, con su máximo y su límite
medidos. La regla que sale de aquí: **un registro que contiene una lista de cosas de varias personas es un fallo de
diseño**, aunque tenga tope; solo son aceptables las listas propias de la wallet que firma, y acotadas.

### Ronda 3 · sobre el rediseño del stake: la penalización volvía a poder anularse

Tercer agente nuevo, contra el cambio de almacenamiento (ADR 0043). La contabilidad aguantó: 20.000 bloques de
fuzz con valores mal tipados y 2.795 penalizaciones reales, con todos los invariantes comprobados tras cada bloque
y un segundo núcleo validando; ni cobro doble, ni rendimiento de antes de llegar, ni índice desincronizado, ni
migración duplicada. Lo que falló fue, otra vez, **el coste de la única operación que recorre a terceros**.

**F0 (grave, introducido por mí en el rediseño).** Al penalizar a un nodo, cada staker cobraba en ese momento su
rendimiento pendiente, y cada pago deja un aviso. Una operación admite 64 avisos: con 62 stakers con algo
pendiente, denunciar fallaba siempre. No hacía falta atacante.
*Por qué no lo vi:* la prueba de peor caso llenaba el nodo, pero ese nodo no firmaba, así que nadie tenía nada
pendiente. Medí el peor caso de bytes y no el de avisos. *Corrección:* la penalización no paga; lo pendiente queda
anotado en la cuenta de cada aportación y se cobra como siempre.

**F1 y F2 (grave y medio).** Al bajar el stake de alguien hay que bajar sus votos abiertos. Eso reescribía la
propuesta entera, por cada staker y cada propuesta: con 100 stakers y propuestas de 7 KB, denunciar agotaba su
cómputo; y quien había votado en 8 propuestas grandes no podía retirar su stake. *Por qué se pudo abusar:* el
tamaño de la propuesta lo elige quien la escribe, y el coste lo pagaba otro. *Corrección:* el descuento se apunta
en un registro pequeño por propuesta, que se suma a los totales con el siguiente voto o al cerrar.

**F3 y F4 (medios).** El voto que aplica un cambio de ajustes recontaba todos los nodos aunque el mínimo no
cambiase, y votar no tenía margen propio. *Corrección:* se recuenta solo si cambia el mínimo; proponer, votar y
cerrar tienen su límite.

**O1/O2 (menores).** El rendimiento se emitía sobre el stake que el nodo tenía al firmar y se repartía entre el que
tiene ahora: quien se quedaba cobraba lo de quien ya se había ido a la cola de retirada. *Corrección:* se emite
sobre el menor de los dos.

**Cómo puede repetirse.** Tres señales: (1) una operación que hace «algo por cada» elemento de una lista ajena,
aunque la lista tenga tope: hay que contar todos los recursos que gasta por elemento (bytes, avisos, CPU), no uno;
(2) reescribir un registro cuyo tamaño eligió otro; (3) una prueba de peor caso en la que el estado «lleno» no
está «vivo» (nodos que no firman, propuestas pequeñas, colas vacías). La prueba de peor caso penaliza ahora a un
nodo lleno, que firma, cuyos 100 stakers tienen voto en 8 propuestas grandes.

**Queda abierto, y es de diseño (no lo he tocado, por el freeze): ocupar plazas.** Con 49 tokens se ocupan las 50
plazas de nodo (cuenta cualquier dirección con stake, no solo las que validan), y con 100 tokens las 100 plazas de
staker de un nodo ajeno. Nadie pierde fondos y el gobierno puede subir el máximo de nodos, pero bloquea la entrada
de validadores nuevos por muy poco. Ya ocurría antes del rediseño.

### Ronda 4 · la capa de nodo: un dato demasiado anidado dejaba el libro irrecorrible

Cuarto agente nuevo, esta vez también con redes reales propias. La contabilidad volvió a aguantar (15.000 bloques
de fuzz con el invariante de los votos, 1.742 penalizaciones, migración con 500 nodos, y un nodo reiniciado desde
disco y otro unido desde cero que coinciden con el resto). Los dos fallos graves estaban fuera de las reglas.

**B (crítico).** La función que da forma canónica a un dato para firmarlo y calcular su huella era recursiva, y
nadie limitaba cuántas listas anidadas podía llevar una operación. Con unos miles de niveles la función agota la
pila; pero cuántos niveles aguanta depende de la máquina y de cuánto lleve encendido el proceso. El atacante
«calentaba» los nodos con peticiones gratuitas, enviaba una operación válida de 4.800 niveles, entraba en un
bloque… y un nodo recién arrancado ya no podía leer ese bloque: ni reiniciar ni sincronizar. Coste: una comisión.
*Qué falló:* un límite de tamaño en bytes sin límite de forma, y un resultado (¿desborda o no?) que dependía del
estado de la máquina: lo contrario de determinista. *Por qué no lo vi:* nunca probé entradas válidas pero
degeneradas en su estructura; y todas las pruebas arrancan procesos frescos. *Corrección:* la forma canónica ya no
puede desbordar (si la versión rápida agota la pila, se calcula sin recursión, con el mismo resultado); los nodos
no admiten operaciones con más de 32 niveles; y desde la versión 3 una operación así no es válida en un bloque, ni
un resultado así.

**C (grave).** Un mensaje sin firma con una «altura» grande hacía que el nodo preguntase a todos sus pares, sin
límite: miles por segundo dejaban a los nodos sin responder. *Qué falló:* trabajo caro provocado por un dato sin
autenticar. *Corrección:* un solo latido a la vez y, provocado desde fuera, como mucho uno cada dos segundos.

**Migración (medios).** Instalar la lógica nueva antes de activar la versión 3 dejaba el stake en espera *y
tampoco se podía penalizar*: quien hubiese hecho trampa recogía su stake mientras tanto. *Corrección:* la
penalización funciona también sobre los datos antiguos; la CLI no deja proponer el root nuevo antes de la versión
3; con datos antiguos presentes se mantienen los límites de cómputo de la versión 2; los votos en el formato
anterior quedan anotados en la lista de cada votante al convertirse.

**A1 (medio).** La rama que dejé pagando en la ronda 3 (multa del 100 %) seguía fallando con 62 personas. Ahora una
aportación que se queda a cero conserva su rendimiento por cobrar y desaparece al cobrarlo.

**Cómo puede repetirse.** (1) Cualquier función recursiva sobre datos que vienen de fuera; cualquier límite que
mida tamaño pero no forma. (2) Cualquier comportamiento que dependa de la máquina (pila, memoria, tiempo) en un
camino que decide si un bloque es válido. (3) Cualquier trabajo que un mensaje sin firma pueda provocar más de una
vez. (4) Al arreglar un fallo, dejar una rama «que casi nunca pasa» con el comportamiento antiguo: A1 era
exactamente F0.

### Ronda 5 · el arreglo de la ronda 4 dejó una rama: tumbar todos los nodos gratis

Quinto agente nuevo. Comprobó que las dos versiones de la forma canónica coinciden en 200.000 valores aleatorios y
que el cómputo de una misma operación es idéntico entre ejecuciones. Y encontró esto:

**H1 (crítico).** En la ronda 4 puse medida de forma a los argumentos de una operación y a su resultado… pero al
resultado solo *cuando la operación tiene éxito*. Cuando falla, el recibo lleva un «detalle» del error que escribe
la propia app, y eso no se medía. Una app de un token que rechaza su operación con un detalle de 20.000 niveles:
la operación ocupa 300 bytes, pasa todos los filtros, el bloque se valida y se firma por más de dos tercios, y al
guardarlo en disco los cuatro nodos mueren a la vez. Como el bloque no llega a guardarse, al reiniciar la operación
no se ha cobrado: repetible sin coste.

**Qué falló.** Arreglé *los casos que el informe nombraba* en vez de *el punto por el que pasan todos*. El dato
hostil sale del sandbox por una sola puerta; puse el control en dos de las tres cosas que salen por ella, y en el
núcleo en vez de en la puerta. La lección de la ronda 4 («al arreglar, no dejes una rama con el comportamiento
antiguo») la escribí y la incumplí en el mismo cambio.

**Corrección.** La medida (tamaño y anidamiento) está ahora en la única salida del sandbox, para éxito y para
fallo, y vale para todas las versiones del protocolo. La prueba ejerce resultado y detalle, enormes y anidados, en
las versiones 1, 2 y 3, y comprueba el tamaño del acta.

**Cómo puede repetirse.** Cada vez que un control se pone «donde se vio el fallo» y no en la frontera por la que
entra o sale el dato. Pregunta de control tras cada arreglo: *¿por cuántos caminos llega este dato aquí, y los he
cubierto todos con una sola comprobación en su origen?* Y en las pruebas: para cada límite, probar el camino de
éxito **y** el de error.

### Ronda 6 · dos formas de parar la red gratis: otra rama sin cubrir, y el cómputo que no medía

Sexto agente nuevo, con el encargo de enumerar todas las fronteras por las que entra un dato ajeno.

**A1 (crítico): un campo desconocido en una operación.** Tras dos rondas poniendo medida de forma a campos
concretos (argumentos; resultado; detalle de error), quedaba uno: cualquier campo que la operación no tiene por qué
llevar (`tx.cualquiercosa`). No va firmado, pero viajaba en la cola y entraba en el bloque propuesto. Con 6.600
listas anidadas en 13 KB, la función que *mide el tamaño* de la operación agotaba la pila dentro del consenso: la
red se quedaba clavada, sin coste para el atacante.
*Qué falló:* es la tercera vez del mismo fallo. Seguí arreglando campos en vez de la frontera.
*Corrección:* ahora sí en la frontera. Todo JSON externo se lee por una única función que mide el anidamiento
sobre el texto antes de interpretarlo; los campos que no son de una operación se descartan al recibirla (y desde
la versión 3 la invalidan); medir un dato ya no puede agotar la pila.

**A2 (crítico): el cómputo no medía el tiempo.** El contador cuenta instrucciones del intérprete, y una sola
instrucción puede recorrer megas dentro del motor. Una operación de 250 unidades (0,00035 tokens) costaba 25
segundos de CPU a cada nodo; con una sola, la red dejaba de confirmar.
*Qué falló:* di por acotada la familia «el cómputo como arma» tras bajar el tramo de corte, midiendo solo bucles
del intérprete. No medí nunca el tiempo real del peor caso por unidad de cómputo.
*Corrección (ADR 0044):* el tiempo real pasa a ser una defensa de cada nodo (no propone ni vota operaciones
lentas; la app queda apartada un rato), y en la versión 3 las búsquedas en texto se cobran por tamaño y las apps
tienen 1 MB de memoria. Medido: de 25–50 s a un corte en 0,3–2,6 s, y la red sigue confirmando bajo el ataque.
*Límite que queda, dicho con claridad:* no hay cota determinista del tiempo de una operación ya decidida; solo un
validador puede aprovecharlo, y pierde su turno. La solución completa es medir dentro del motor.

**Cómo puede repetirse.** (1) Un mismo fallo que aparece dos veces en sitios distintos ya no es un fallo: es una
frontera sin control, y hay que buscar la puerta, no la siguiente ventana. (2) Cualquier recurso que se limita por
una medida indirecta (instrucciones por tiempo, bytes por forma, elementos por bytes) hay que medirlo también
directamente, en el peor caso, con un atacante que elige la peor relación entre ambas.

### Ronda 7 · mi arreglo de la ronda 6 no funcionaba: un cliente sin stake seguía parando la red

Séptimo agente nuevo. Verificó que la lectura de JSON externo y el descarte de campos son sólidos, y que las
versiones 1 y 2 no cambiaron de cómputo. Y demostró que la defensa de tiempo de la ronda 6 era decorativa.

**F1 (crítico).** El reloj se miraba dentro del motor, que solo deja hacerlo cada 10.000 instrucciones. Un bucle de
funciones nativas (`'ab'.repeat(250000)` tres mil veces) son muy pocas instrucciones y varios segundos: el reloj no
se miraba nunca, y el cómputo marcaba 250. Doce operaciones de 308 bytes pararon una red real de cuatro nodos más
de dos minutos; como el bloque no llegaba a decidirse, no se cobraron.
**F2.** El cobro de las búsquedas en texto se esquivaba llamando a la función sobre algo que no es texto.
**F3.** Pocas operaciones de esas por bloque sí se confirmaban, y cada arranque o sincronización las volvía a
ejecutar, sin corte: 27 s por 8 operaciones.

**Qué falló.** Yo mismo había calculado, antes de escribir el arreglo, que entre dos miradas al reloj cabían
«10.000 instrucciones × lo que quepa en memoria»; medí un caso (2,6 s), me pareció suficiente y escribí en el ADR
que la red ya no se podía parar. Afirmé una propiedad general a partir de los casos con los que diseñé la defensa.
Es la tercera ronda seguida en que el agente siguiente rompe el arreglo del anterior.

**Corrección.** La lógica de las apps, cuando hay límite de tiempo (proponer, votar una propuesta), corre en otro
hilo y el principal lo mata si no termina a tiempo: es la única forma de cortar una función nativa. Además hay un
límite por bloque (400 ms al proponer, 4 s al votar), para que lo que se confirma no pueda envenenar el libro. El
cobro de búsquedas convierte a texto antes de medir. Medido en red real con el guion del atacante: los nodos
responden en 1–2 ms durante el ataque y la operación honrada se confirma.

**Cómo puede repetirse.** Siempre que una defensa dependa de que el atacante pase por el punto donde se comprueba.
Preguntas de control: *¿qué tiene que hacer el código hostil para que mi comprobación se ejecute? ¿y si no lo
hace?* Y sobre el método: una cota que he calculado en papel y que no me gusta no se «compensa» con una medición
favorable; la medición tiene que ser del caso que el cálculo señala como peor.

### Ronda 8 · dos agentes: el hilo vigilante abrió una divergencia, y un nodo falso dejaba sin memoria a la red

Dos agentes nuevos en paralelo: uno contra el arreglo de la ronda 7 y el consenso; otro dedicado solo a carga
hostil por HTTP y a cortes en disco, que llevaban cuatro rondas sin probarse.

**Un nodo falso tumba la red por memoria (crítico, sin stake, gratis).** Cualquiera podía presentarse como nodo con
un mensaje sin firma. Si decía tener una cadena larguísima con contenido borrado, el nodo real lo descargaba todo a
memoria *para comprobarlo después*. Cuatro nodos muertos en 34 s.
*Qué falló:* guardar antes de autenticar. Lo que distingue un bloque real de uno inventado (las firmas de 2/3 del
stake) se podía comprobar bloque a bloque, y se dejaba para el final.
*Corrección:* cada bloque se comprueba según llega y solo se conserva lo imprescindible.

**Dos entornos, dos resultados (crítico).** Mi arreglo de la ronda 7 ejecutaba las apps en un hilo al proponer y
votar, y en el hilo principal al aplicar. El límite de anidamiento que saltaba era el de la pila de cada hilo, no
el del motor: una operación «salía bien» al votarse y fallaba al recargar. Con 0,003 tokens, ningún validador
podía reiniciarse.
**El motor quedaba dañado (crítico).** Cada desbordamiento de la pila de la máquina corrompía el motor, que se
reutilizaba: tras 34, todas las operaciones de todas las apps fallaban.
**El límite de memoria nunca limitó (grave).** Solo rechazaba una reserva suelta mayor que él.
*Qué falló:* traté el motor como si fuera una máquina determinista y aislada, y no lo es por sí solo: hereda la
pila del hilo que lo aloja, guarda estado entre ejecuciones y su contador de memoria no cuenta lo que yo creía. Lo
di por hecho sin una sola prueba que lo comprobase (ni «reservar N veces y exigir fallo», ni «misma operación en
los dos caminos»).
*Corrección (ADR 0044, revisión):* un solo entorno para las apps, con pila de sobra para que el límite sea el del
motor; un motor nuevo por operación; memoria medida en el motor; y un fallo del motor nunca se anota como
resultado.

**Medios.** El turno de proponer dependía de un dato que no va en el bloque (corregido en la versión 3). Las
operaciones aplazadas por tiempo retenían a las de detrás (ahora se recorre toda la cola). Un servidor llenaba la
lista de nodos conocidos con direcciones suyas (ahora un nodo es su servidor, y dos por máquina como mucho).

**Lo que aguantó, probado en vivo por primera vez:** rutas tramposas al servir apps, suplantación de dominio,
peticiones de 32 MB y lentas, matar un nodo diez veces mientras se publican apps, libro o zips dañados, borrado de
contenido con el nodo muerto a mitad, y sincronizar desde un nodo con bloques sin firmar.

**Cómo puede repetirse.** (1) Toda cosa que se guarda, se reenvía o se procesa antes de autenticarla. (2) Dos
caminos de código para «lo mismo» (aquí: ejecutar una operación): o hay uno solo, o hay una prueba que los compara.
(3) Cualquier propiedad de un componente ajeno (un motor, una librería) que la seguridad da por supuesta —que
aísla, que limita, que es determinista— necesita su propia prueba, escrita como ataque.

### Ronda 9 · la zona horaria de cada máquina entraba en el resultado; y un campo hermano sin medida

Dos agentes nuevos. El entorno de las apps rehecho en la ronda 8 aguantó (ni una divergencia por pila o memoria,
con hilos matados), y por primera vez se probó en red real el consenso con un validador malicioso: los cuatro nodos
convergieron.

**El reloj y la zona horaria (crítico; estaba desde el primer día).** Una app que pregunta la hora local recibía
la de cada máquina: un nodo en Tokio y otro en Madrid anotaban resultados distintos y se separaban. Sin mala
intención y sin stake. Usado adrede, 0,003 tokens dejaban un bloque que ningún validador podía recargar.
*Qué falló:* sustituí `Date` dentro del motor y di el tema por cerrado, sin preguntarme qué le pide el motor a la
máquina que lo aloja. Ocho rondas buscando no determinismo en mis arreglos y nadie había mirado el más viejo.
*Corrección:* en el hilo donde corren las apps, la máquina siempre responde lo mismo: hora del bloque, zona UTC.

**El código de error (grave).** Limité el detalle del error (ronda 5) y el resultado, pero el «código» admitía
700 KB. Cuatro nodos sin memoria con medio token. El ADR decía que estaba medido.
*Qué falló:* otra vez arreglé el campo señalado y no «todo lo que sale por esta puerta». Y escribí en un documento
una propiedad que no había comprobado.

**Sincronizar una red con mucho contenido borrado (grave, consecuencia del arreglo de la ronda 8).** El tope que
puse para no quedarme sin memoria contaba líneas enteras: una red legítima con 85 MB de bloques con algún hueco
dejaba fuera para siempre a cualquier nodo nuevo. Ahora se conserva solo qué falta, no el contenido.

**Doble firma impune si nadie tiene saldo (medio).** Denunciar costaba comisión. Desde la versión 3, una denuncia
con prueba válida y nueva no paga.

**Otros, corregidos:** los nodos que dejan de responder ya salen de la lista; quien envía muchas operaciones
inválidas deja de ser atendido un rato; un solo proceso por directorio de nodo; si no se puede escribir en disco,
el nodo se detiene con un mensaje claro.

**Cómo puede repetirse.** (1) Un componente ajeno no solo recibe datos de quien lo llama: también *pregunta* a su
entorno (hora, zona, idioma, azar, memoria). Cada una de esas preguntas es una entrada, y hay que listarlas todas.
(2) Un tope puesto con prisa para cerrar un ataque es un fallo nuevo si no se prueba contra el uso legítimo más
grande. (3) Lo que un documento afirma tiene que tener una prueba con su mismo enunciado.

### Ronda 10 · tres consecuencias de los arreglos de la ronda 9

Dos agentes nuevos. Lo esencial aguantó: seis semillas de 2.500 bloques de fuzz contable en protocolo 3 con un
segundo núcleo validando (conservación exacta), el inventario completo de lo que el motor pregunta a la máquina
(19 entradas; el entorno de las apps da el mismo resultado en 7 combinaciones de zona horaria, idioma y memoria),
la activación de la versión 3 (todos los nodos en el mismo bloque) y 34.000 conexiones HTTPS con nombres
aleatorios sin emitir un certificado.

**Una operación marcada como «borrada» paraba la red (crítico; arreglo de la ronda 6).** Al definir «los campos de
una operación» incluí `erased` y `hash`, que solo existen en una operación ya borrada que un nodo lee de su libro.
En una que llega de fuera no van firmados; el nodo los conservaba, el proponente la metía en su bloque y todos los
demás lo rechazaban porque un bloque con una operación «borrada» solo se comprueba con un acta que una propuesta
no trae. Gratis, y repetido para siempre porque la operación nunca salía de la cola.
*Qué falló:* una sola lista para dos cosas distintas (lo que alguien puede enviar y lo que un nodo puede leer de su
propio disco).

**Denuncias gratis sin fin (grave; arreglo de la ronda 9).** Hice gratis la denuncia «con prueba válida y nueva»,
pero «válida» solo comprobaba dos firmas de una misma wallet: no que esa wallet fuese validador. Cualquiera
fabricaba pruebas con wallets recién creadas: 2 GB de libro por hora, sin coste.
*Qué falló:* quité el coste de una operación sin comprobar que la condición que la justificaba («penaliza a
alguien») se cumplía de verdad. Ahora es gratis solo si el denunciado valida y tiene stake.

**Un corte de red de dos minutos partía la red para siempre (grave; arreglo de la ronda 9).** Hice que un nodo
olvidase a los pares que no responden, y que lo guardase en disco. Con la red cortada 90 segundos entre nodos
encendidos, todos se borraban entre sí; al volver la red, nadie sabía a quién saludar. Sin atacante.
*Qué falló:* un arreglo contra un ataque (lista llena de pares muertos) que no probé contra el fallo más corriente
de una red. Ahora un par callado solo cede su plaza si la lista está llena y llega otro.

**Menores:** el cerrojo de directorio se crea de forma exclusiva; el zip de una app ya no depende de la zona
horaria de quien lo empaqueta; una prueba impide que las reglas del root usen reloj, zona, idioma o azar de la
máquina (el root corre en el hilo principal).

**Queda como límite conocido:** los índices de historial del nodo viven en memoria y crecen con la cadena (unos
16 KB por operación), y arrancar vuelve a ejecutar todo el libro. La solución son instantáneas de estado e
historial servido desde disco.

**Cómo puede repetirse.** Las tres vienen de arreglos hechos bajo la presión de la ronda anterior. Regla que saco:
cada arreglo que *relaja* algo (acepta un campo, quita un coste, borra un dato) necesita, antes de darlo por bueno,
la pregunta inversa a la que lo motivó: *¿quién más puede usar ahora esta puerta, y qué pasa en el caso normal más
aburrido (un corte de red, un reinicio, un usuario sin saldo)?*

### Ronda 11 · la primera sin fallos graves

Dos agentes nuevos, con el patrón de las rondas anteriores como guía.

**Uno buscó diferencias entre proponer, votar, sincronizar y recargar** (de ahí salieron tres críticos): enumeró
los caminos, comparó con números y textos límite, sirvió un bloque real con una operación sustituida por su forma
«borrada» (rechazado por la comprobación de huecos), pasó un fuzz diferencial de bloque y atacó los zips. Nada
grave. Tres observaciones menores: la cola rechazaba argumentos en forma de lista y el bloque no (igualado en la
versión 3); la cola y el bloque podrían juzgar distinto una denuncia gratis justo en el bloque de cambio de versión
(solo afecta a la cola); y una caída a mitad de sincronizar una red con contenido borrado deja un libro que el
propio nodo rechaza al arrancar (se recupera volviendo a sincronizar).

**El otro volvió a las reglas y, por primera vez, a la web del usuario**: umbrales de gobierno en el borde con
stake entrando y saliendo, un fuzz nuevo de PLAZOS (nada sale antes de tiempo: 6 semillas × 2.000 bloques),
nombres y dominios, y en un navegador real: una app de terceros que intenta leer la clave del usuario recibe un
error de seguridad; un título de app con código se guarda tal cual pero la web lo escapa al pintarlo. Nada grave.

**Lo que esta ronda NO prueba.** Que no haya más fallos. Quedó sin ejercitar en vivo: el paso de la versión 2 a
la 3 con carga, máquinas de distinto tipo, un root nuevo que rompa el mantenimiento, y dos nodos mintiendo a la vez
en la verificación de un dominio. Y siguen abiertos los límites conocidos (plazas baratas, índices en memoria,
tiempo de un bloque ya decidido).

### Ronda 12 · ronda de confirmación que no confirmó: una puerta que nadie había mirado

Dos agentes nuevos, con el encargo de que la ronda no saliese limpia. No salió. El paso de la versión 2 a la 3 en
red real con carga —lo que más preocupaba de lo no probado— aguantó entero. Lo que cayó:

**El zip adjunto a una operación (dos críticos y un grave; sin stake, milésimas de token).** El adjunto no va
firmado, se admitía en cualquier operación (una transferencia con 10 MB de basura salía bien), se abría y se
guardaba en memoria antes de ejecutar la regla que lo cobra, y la cola del nodo contaba operaciones pero no bytes.
Resultado: 18 operaciones dejaban sin memoria a dos de tres validadores; una operación que *fallaba* dejaba su zip
en la memoria de todos para siempre; y un giga de libro permanente costaba 0,06 tokens.
*Qué falló:* once rondas mirando los argumentos, el resultado y los mensajes, y nadie había mirado el otro dato que
viaja con una operación. Y un principio que no estaba escrito en ningún sitio: **cada byte que entra en el libro lo
paga quien lo firma, salga bien la operación o no**.
*Corrección (de diseño, no de límites):* un adjunto solo es válido en las dos operaciones que lo usan y tiene que
ser el que la operación firma (su huella va en los argumentos); si no, la operación no entra en el bloque. El
alojamiento del zip se cobra siempre: lo cobran las reglas al publicar bien, y el núcleo en cualquier otro caso. El
zip solo se conserva en memoria si su operación salió bien. Y la cola tiene tope de bytes de adjuntos.

**Conexiones vacías (grave, sin stake, gratis).** Abrir conexiones sin enviar nada agotaba los descriptores del
proceso; la siguiente escritura de lo firmado fallaba y el nodo se detenía.
*Qué falló:* todos los cupos actúan cuando llega una petición; quien no envía ninguna no pasaba por ninguno. Y lo
más crítico (guardar lo que se firma) competía por un recurso con el tráfico público.
*Corrección:* límite de conexiones en la propia entrada, proporcional a lo que el sistema permite, cierre de las
que no dicen nada, y el libro y el registro de firmas en ficheros que ya están abiertos.

**Un corte de más de dos minutos a media votación paraba la red para siempre (grave, sin atacante).** Los nodos
comprometidos con un bloque lo volvían a proponer con su hora original; los demás lo rechazaban por atrasado.
*Qué falló:* traté la hora del bloque como parte de su validez, cuando depende del reloj de quien mira: el mismo
bloque era válido y dejaba de serlo. Es el mismo error del reloj de las apps (rondas 6–7), en el consenso.
*Corrección:* la puntualidad se juzga una vez, cuando un bloque se propone por primera vez; uno que ya reunió 2/3
de votos no se rechaza por viejo, y uno decidido se aplica siempre.

**Medios, corregidos:** borrar una app con saldo abonaba ese saldo a su dueña sin restarlo de la app (las reglas
solo descontaban a wallets); un voto en una propuesta caducada seguía ocupando hueco e impedía votar una parada de
emergencia.

**A pendientes, con su arreglo de fondo:** tras un apagón simultáneo de todos los validadores pueden quedar dos
bloques válidos en la misma altura (los nodos olvidan su compromiso al reiniciar; hacerlo bien exige un registro en
disco de todos los mensajes de consenso); un root nuevo que no compila deja la red sin poder aprobar su arreglo.

**Cómo puede repetirse.** (1) Hacer el inventario de TODO lo que viaja con cada mensaje, no solo de los campos
«principales». (2) Todo lo que se puede retener sin identificarse (una conexión, un hueco en una cola) necesita su
límite en la entrada, antes de cualquier otro control. (3) Nada que dependa del reloj de quien mira puede formar
parte de si un dato es válido: es política de cada nodo y se decide una sola vez. (4) Una ronda limpia no cierra
nada: la siguiente encontró una puerta entera.

### Ronda 13 · la web nueva aguantó; el arreglo de los adjuntos medía lo que no era

Dos agentes nuevos sobre lo cambiado desde la ronda 12. La reparación de rama (el mecanismo nuevo) aguantó: sin
2/3 reales del stake nadie consigue que un nodo descarte un bloque ni que se detenga. La hora del bloque, las
conexiones, el fuzz contable (10.000 bloques) y toda la web nueva (puente con las apps, transferencia con
restricciones, cartera, wallets, cuadre del libro) no dieron nada grave.

**Un grave: el adjunto se cobraba por los bytes que salen de leerlo, no por los que se guardan.** Lo que viaja y se
guarda en el libro es un texto en base64; leer base64 ignora todo lo que no lo es. Un zip de 131 bytes dentro de
14 MB de relleno pasaba todas las comprobaciones (misma huella, mismo tamaño declarado) y pagaba 1 KB.
*Qué falló:* enuncié bien el principio en la ronda 12 («cada byte que entra en el libro lo paga quien lo firma») y
lo apliqué a una medida que no era esa: el tamaño declarado. Entre «lo firmado» y «lo guardado» había una
conversión que admite muchas escrituras para un mismo contenido.
*Corrección:* el texto del adjunto tiene que ser exactamente la forma canónica de sus bytes. Así lo guardado queda
determinado por lo firmado, y por tanto por lo cobrado.

**Cómo puede repetirse.** Cada vez que un dato tenga más de una representación válida (codificaciones, espacios,
mayúsculas, ceros a la izquierda, orden de claves) y una comprobación se haga sobre una forma mientras se guarda o
se cobra otra. Regla: o se exige la forma canónica en la entrada, o se mide exactamente lo que se guarda.

**Menores, a `PENDIENTES.md`:** se puede crear un almacén sobre una app borrada (publicar sobre ella sí está
prohibido: camino hermano); el título de una app admite caracteres engañosos en la ventana de firma (mitigado: el
identificador real se muestra siempre); si se borra a mano `repair.json`, el tope de reparación vuelve a cero.

### Ronda 14 · cierre de la primera versión: sin fallos graves

Un agente nuevo, con un encargo deliberadamente estrecho y una sola pregunta: ¿puede alguien sin stake crear o
robar tokens, parar la red o hacer divergir a los nodos, dejar un libro irrecargable, o meter datos pagando mucho
menos de lo que ocupan? **No lo consiguió en ninguno de los cuatro.**

- **Adjuntos, a fondo:** la forma canónica resiste todas las variantes de codificación; el alojamiento se cobra una
  sola vez y nunca deja saldo negativo; un zip que miente sobre su tamaño no hace crecer la memoria.
- **Lo que la ronda 13 no probó:** la reparación de rama con dos nodos afectados a la vez en una red real de siete
  (se reparan los dos y la red sigue); el registro de firmas con la última línea a medias (vale la anterior, sin
  doble firma); un validador con el reloj diez minutos adelantado (ningún bloque mal fechado decidido).
- **Fuzz contable con adjuntos:** 6.000 bloques, conservación exacta, segundo núcleo recargando.

Tres observaciones, sin corregir y en `PENDIENTES.md`: la cola de adjuntos en espera se puede ocupar pagando; abrir
los zips de un bloque no pasa por ningún medidor de tiempo; y en una red en versión 2 un proponente puede incluir
un adjunto no canónico (las redes nuevas nacen en la 3).

**Criterio de cierre acordado con el autor.** No «cero hallazgos», que no se alcanza nunca, sino: una ronda en la
que nadie sin stake consigue robar, crear tokens, parar la red ni escribir sin pagar. A partir de aquí las rondas
se hacen cuando cambie el código (`COMO_PROBAR_SEGURIDAD.md`), no como bucle. En esta ronda no se arregló nada: a
estas alturas un hallazgo menor apuntado es más seguro que un hallazgo menor «arreglado».

**Lo que catorce rondas no demuestran.** Que no queden fallos. Todo se ha probado en una sola máquina, sin uso
real y sin una auditoría externa. Es software experimental: razonable para una red pequeña con tokens sin valor
económico; no para dinero real todavía.

### Ronda 15 · lo añadido después de cerrar la v1: operar el nodo y el Ledger

Después de la ronda 14 se añadió código que no había pasado por ninguna ronda: claves cifradas en disco, nodo en
segundo plano (`start --detach`, `stop`, `restart`), varios nombres por nodo, la app para Ledger y su integración en
la web. Dos agentes en paralelo, sobre una copia congelada del repositorio (así el trabajo en curso no les movía el
suelo): uno para la app del aparato, otro para la web del Ledger, las claves y la CLI.

**La app del aparato aguantó lo que importa:** no se consiguió que firme algo distinto de lo que enseña, ni que
firme sin confirmación, ni corromper su estado (fuzz diferencial de 2,4 millones de mensajes entre el analizador del
aparato y el del nodo, sin una sola discrepancia de interpretación). **La web frente a una app alojada hostil
también:** sin acceso al USB, sin firmas sin gesto, sin inyección. Lo grave estaba en lo más aburrido: la CLI.

**1. `webchain stop` mataba al proceso que dijera un fichero (grave).**

- *Qué falló.* `stop` y `restart` leían un número de `lock` y le enviaban SIGTERM. Tras un apagado brusco el
  fichero queda; si el sistema reutiliza el número, se mata a otro programa y la CLI dice «Nodo parado». Un número
  negativo era un grupo de procesos entero.
- *Por qué se pudo abusar.* La identidad y la vida del nodo se deducían de un dato que sobrevive al proceso. Y
  había dos lectores del mismo fichero con consecuencias distintas: el nodo se negaba a arrancar, la CLI mataba.
- *Por qué no se vio.* Se probó el caso feliz (arrancar, parar). Nadie probó «el fichero miente».
- *Arreglo de raíz.* Parar ya no pasa por un número de proceso: el nodo abre un canal de control que solo existe
  mientras vive (puerto local al azar y contraseña al azar, en `lock`, 0600) y `stop` **se lo pide**. Si nadie
  contesta con esa contraseña, no hay nodo. El número de proceso solo se usa para *negarse* a arrancar un segundo
  nodo, que es el lado seguro; nunca para matar. Una sola función, `nodeState`, para el nodo y la CLI
  (`src/control.js`). Validar «entero positivo» habría sido el arreglo-número: no cierra el reciclaje.
- *Cómo puede repetirse.* Cualquier orden que actúe sobre «lo que diga un fichero» (un PID, una ruta, un puerto)
  sin que el destinatario demuestre ser quien se cree.

**2. Una clave podía perderse al reescribirla (grave) y el cambio de contraseña podía quedar a medias (medio).**

- *Qué falló.* La CLI reescribía los ficheros de clave truncando y escribiendo después: un fallo entre medias
  dejaba un fichero de 0 bytes y la clave solo en la memoria del proceso muerto. Y `webchain password` recifraba
  clave a clave: interrumpido, dejaba unas con la contraseña vieja y otras con la nueva, sin salida desde la CLI.
- *Causa de fondo.* **Dos caminos para lo mismo** (patrón ya listado): el nodo tenía una escritura atómica y la
  usaba para su configuración; las claves, que son lo que menos se puede perder, iban por el otro camino.
- *Arreglo de raíz.* Una única función de escritura para nodo y CLI (`src/files.js`: temporal, `fsync`, renombrado,
  permisos 0600 siempre). El cambio de contraseña es todo o nada con dos tiempos (`src/keystore.js`): se escriben
  las claves recifradas al lado, se escribe un fichero que lo da por decidido, y se sustituyen; si se interrumpe,
  la siguiente orden lo termina o tira los restos. El camino normal y el de recuperación son el mismo código.
- De paso: `restart` comprueba la contraseña **antes** de parar; la contraseña pasa al nodo en segundo plano por
  una tubería y no por su entorno (donde la veía `ps`); un fichero de clave solo se abre si tiene exactamente la
  forma que escribimos (uno manipulado podía pedir horas de cálculo); y `webchain https` valida los nombres.

**3. La orden de instalación del Ledger daba al nodo de entrada ejecución en el ordenador del usuario (grave, de
diseño).**

- *Qué falló.* La web ofrecía `curl …/install.sh | sh`. El guion, la huella que comprobaba y el identificador que
  se compara en el aparato salían los tres del mismo nodo: la huella solo protegía de una descarga corrupta. Frente
  a «servir otra web», un nodo deshonesto ganaba ejecutar órdenes en la máquina del usuario.
- *Por qué no se vio.* Se razonó «tiene la misma confianza que la web», y no es verdad: una web vive dentro del
  navegador; un guion, no. Además dos textos de la interfaz afirmaban protecciones que no existían frente al nodo.
- *Arreglo de raíz.* No se ejecuta nada servido por la red. La instalación normal es desde la propia web, por USB
  (hace lo que la herramienta oficial; lo que se instala lo confirma el usuario en el aparato). La alternativa por
  terminal son las órdenes de la herramienta oficial **a la vista**; de la red solo viene el fichero de la app, que
  solo se le pasa al Ledger. Los guiones se han eliminado. El identificador de la app está también en el
  repositorio, y la web lo dice.
- *Lo que sigue siendo verdad y no tiene arreglo aquí:* quien usa un nodo de entrada deshonesto recibe la web que
  ese nodo quiera. Lo único que no puede falsificar es lo que enseña el aparato.

**4. En el aparato, quien prepara la operación elegía cómo se enseñaba (medio, de diseño).**

- *Qué falló.* Las reglas de la red ignoran los argumentos que no conocen. La app usaba «¿hay un argumento que no
  conozco?» para pasar de la vista legible («Enviar · A · Importe») a una vista en bruto, o a firma a ciegas si
  había un acento. Una transferencia podía firmarse sin ver destino ni importe, tras un aviso genérico.
- *Causa de fondo.* «Lo inesperado se degrada» en vez de «lo inesperado se rechaza». Es la familia «dos
  representaciones de lo mismo» de la ronda 13, ahora entre lo firmado y lo mostrado.
- *Arreglo de raíz.* Una sola presentación por efecto: una operación de la red que la app conoce, o encaja exactamente
  en su vista legible, o no se firma. La vista en bruto y la firma a ciegas quedan para apps de terceros.
- *Sin hacer (PENDIENTES):* que las reglas de la red rechacen argumentos desconocidos (cambio de protocolo), y que
  el identificador de cadena salga de la huella del génesis (hoy dos redes con el mismo nombre aceptan la misma
  firma).

**Menores corregidos:** una cuenta de Ledger ya no entra por una copia de seguridad (la copia no puede demostrar que
la dirección sea del aparato: se vuelve a añadir con el asistente); la web anunciaba «None» donde el aparato enseña
«null»; el número de parte de un campo largo se perdía en el título; `PROTOCOL.md` afirmaba un descarte que no
ocurría.

**Lo que enseña esta ronda.**

- El código «de operador» (ficheros, procesos, contraseñas) merece la misma desconfianza que el núcleo. Los tres
  graves estaban ahí, y los tres eran patrones ya escritos en este documento.
- «Tiene la misma confianza que X» es una afirmación que hay que probar como un ataque: ¿qué gana exactamente el
  atacante por este camino que no ganaba por X?
- Auditar sobre una copia congelada permite seguir trabajando sin romper la regla de no tocar el código auditado.

**Sin probar:** nada de lo del Ledger se ha ejecutado en un aparato físico. El instalador de la web se ha probado
contra un panel simulado al que también se conecta la herramienta oficial de Ledger (los dos envían lo mismo), no
contra el firmware real.

### Ronda 16 · el arreglo de la 15 abría una doble firma

Ronda de confirmación sobre los arreglos de la 15 y el instalador nuevo, con el encargo expreso de romperlos. No
salió limpia: **el bloqueo nuevo del directorio del nodo permitía dos nodos con la misma clave**, y el auditor lo
llevó hasta una doble firma real (dos bloques distintos a la misma altura firmados por la misma clave).

**1. Dos arranques a la vez sobre un bloqueo antiguo entraban los dos (crítico).**

- *Qué falló.* Tomar el directorio era: crear `lock` si no existe; si existe, leerlo, decidir si es un resto y
  borrarlo. Entre que B lo lee y lo borra, A ya había borrado el resto y puesto el suyo: B borraba el de A. Además el
  fichero se creaba vacío y se escribía después.
- *Por qué se pudo abusar.* **Se borraba por nombre algo que se había juzgado antes.** Tres pasos sin atomicidad.
  El código anterior a la ronda 15 tenía la misma forma; mi arreglo la heredó y la empeoró: decidir «es un resto»
  pasó de instantáneo a tardar hasta tres segundos (una consulta de red), así que la ventana se hizo enorme.
- *Por qué no se vio.* La prueba nueva arrancaba dos veces **una detrás de otra**. Nadie arrancó dos a la vez.
- *Arreglo de raíz.* No se borra ni se sustituye lo que se juzga. Los bloqueos van numerados (`lock.1`, `lock.2`…)
  y solo cuenta el más alto. Tomar el directorio es **crear el número siguiente**, ya con su contenido, en una sola
  operación que falla si existe: de dos arranques, uno gana y el otro se encuentra un dueño vivo. Los números
  menores ya no cuentan para nadie y los retira el ganador. Un nodo que sale no borra su fichero: lo marca liberado.
- *Cómo puede repetirse.* Todo «comprobar y luego actuar» sobre un nombre compartido (fichero, puerto, clave de un
  almacén). La pregunta que lo detecta: ¿qué pasa si otro hace lo mismo entre mi comprobación y mi acción?

**2. Un usuario local podía hacerse pasar por el nodo (grave).**

- *Qué falló.* El canal de control autenticaba al cliente ante el nodo (enviándole el secreto) pero no al nodo ante
  el cliente. Tras un apagón, cualquiera podía escuchar en el puerto que quedó apuntado, contestar «ok», impedir
  arrancar y parar, y recibir el secreto.
- *Causa de fondo.* La misma que el fallo que este canal venía a arreglar: **el puerto, como el número de proceso,
  sobrevive al nodo y el sistema lo reutiliza**. Cambié un dato reciclable por otro.
- *Arreglo de raíz.* El secreto no viaja: cada lado demuestra que lo tiene firmando los números al azar de esa
  conversación. Quien no lo tiene no puede decir «soy el nodo» ni aprende nada.

**3. El cambio de contraseña «todo o nada» no lo era con otra orden a la vez (medio).** Toda orden de la CLI
limpiaba los «restos» de un cambio a medias, y no podía distinguirlos de un cambio en curso: los borraba, y el
cambio terminaba diciendo «Hecho» con claves bajo dos contraseñas. *Arreglo:* nadie borra lo que no es suyo. Cada
cambio tiene un identificador que llevan sus ficheros, y decidirlo es crear un fichero que no puede existir ya.

**4. La escritura «de una vez» compartía el temporal (medio).** Dos escritores del mismo fichero usaban el mismo
`<fichero>.tmp`: escrituras que fallaban y lecturas de un fichero de 0 bytes. *Arreglo:* un temporal por escritura.

**5. Métodos de la red sin vista propia seguían firmándose a ciegas en el Ledger (medio).** El arreglo de la 15
cubría los métodos «conocidos»; los demás seguían en bruto o a ciegas, y entre ellos había operaciones con efecto
(apuntar un nombre a la app de otro). *Arreglo:* lista cerrada. Para el servicio de la red, lo que no tiene vista
propia no se firma; y una prueba compara la tabla con las reglas para que un método nuevo no se quede fuera sin
decidirlo. (Es el «campo hermano» de siempre: arreglé los conocidos y dejé el resto.)

**Menores:** la verificación de firmas de la curva aceptaba codificaciones no estrictas; con una dirección IPv6
literal no se pintaba el paso de instalar.

**Lo que enseña esta ronda.**

- La regla «el arreglo anterior es el primer objetivo» volvió a cumplirse, en código que no es el núcleo.
- Tres de los cinco hallazgos son concurrencia: dos procesos sobre el mismo directorio. Las pruebas de la ronda 15
  eran todas secuenciales. **Toda pieza que toca disco compartido necesita una prueba con varios procesos a la vez.**
- Un ADR volvió a afirmar algo sin prueba con ese enunciado («un fallo a mitad deja el fichero anterior entero»;
  no con dos escritores).

### Ronda 17 · dos arreglos recientes volvían a tener hueco; la actualización automática, sin fallo grave

Dos agentes, con el encargo de reportar **solo lo grave**. Uno sobre la actualización automática del software (ADR
0047), recién escrita. Otro sobre lo que cambió tras la ronda 16: el bloqueo numerado, el canal de control, el
cambio de contraseña y el texto simplificado del Ledger.

**Actualización automática: no se encontró nada grave.** No se consiguió que un nodo instalase código que la
cartera autorizada no publicó, ni escribir fuera de la carpeta de versiones, ni duplicar un nodo, ni sacar claves o
contraseña, ni hacer divergir a los nodos. **Límite de esta parte:** fue en buena medida por lectura; los casos de
red (varios nodos actualizándose a la vez, matar un nodo a mitad de instalar) no los ejecutó el auditor con procesos
reales. Los cubre la prueba propia (`test/actualizacion.js`), que no es un ataque independiente. No se da por
confirmado: se da por «sin hallazgos».

**1. El bloqueo numerado reutilizaba números (grave por consecuencia, difícil de provocar).**

- *Qué falló.* El arreglo de la ronda 16 decía «un número no se reutiliza» y se apoyaba en ello, pero el ganador
  **retiraba los bloqueos de número menor**, que era justo lo que lo garantizaba. Un arranque rezagado (con una foto
  antigua del directorio, esperando tres segundos a un puerto que no contestaba) creaba un número que otro ya había
  usado y retirado, y entraba con un nodo vivo. Con nodos reales, el rezagado sustituía el registro de firmas antes
  de morir en el puerto: el nodo vivo seguía firmando sin registro en disco.
- *Por qué no se vio.* Las pruebas de la ronda 16 lanzaban muchos procesos **a la vez**; todos tenían la misma foto.
  El fallo necesita fotos de **momentos distintos**. Y la cabecera del fichero afirmaba una propiedad («no se
  reutiliza») que el propio código rompía dos líneas más abajo.
- *Arreglo de raíz.* Quien crea su número **comprueba después** que es el más alto; si no, se retira. El número más
  alto del directorio nunca baja: solo se retira lo que queda por debajo del bloqueo que se acaba de juzgar, nunca
  ese. El nombre que se crea y el que se reconoce salen del mismo sitio (un número de 16 cifras se creaba y no se
  reconocía), y lo que no se puede leer ocupa su número igual.
- *Cómo puede repetirse.* Una propiedad escrita en un comentario («nunca se reutiliza», «siempre crece») que
  depende de que nadie borre algo. Si el código borra, la propiedad necesita su prueba, con escritores que llegan
  **en momentos distintos**, no solo a la vez.

**2. El Ledger firmaba una propuesta viendo distinto un dato con efecto (grave).**

- *Qué falló.* En la 0.1.3 el nombre del token y la clave de un registro, dentro de una propuesta, se enseñaban
  simplificados con pérdida (`año` y `aňo` se ven igual). Se justificó con «una propuesta no tiene efecto hasta que
  la votan 2/3 viendo el dato real». **Es falso cuando quien propone tiene él solo el umbral**: proponer vota a
  favor y, si pasa, se aplica en esa misma operación. Es el caso normal de un fundador con su stake en el Ledger. Con
  un borrado, además, irreversible.
- *Causa de fondo.* Se relajó una regla apoyándose en una propiedad de otra pieza que nadie probó como ataque. Es el
  patrón ya escrito: «un cambio que relaja algo exige preguntarse quién más usa esa puerta», y «no se afirma en un
  documento lo que no tiene una prueba con ese enunciado» (la frase estaba en tres ficheros).
- *Arreglo de raíz.* Lo que tiene efecto no se enseña con pérdida. Esos dos datos se enseñan exactos: tal cual si
  son ASCII, y si no, con el código de cada carácter (`año`). Dos valores distintos dan siempre pantallas
  distintas. Siguen pudiéndose firmar. La simplificación con pérdida queda solo para texto sin efecto (motivo de una
  propuesta, declaración de nodo).

**Aguantó:** el canal de control (repetición, reflejo, órdenes mezcladas, impostor en el puerto antiguo); dos
cambios de contraseña a la vez; 600.000 mensajes de fuzz entre aparato y web sin discrepancias; la web nueva.

**Lo que enseña.** La regla se cumple por tercera ronda seguida: el hallazgo grave es el arreglo anterior. Y las dos
veces la raíz fue una afirmación sin prueba: «el número no se reutiliza» y «una propuesta no tiene efecto hasta que
se vota».

### Ronda 18 · actualización automática y botones de la web: sin fallos graves, esta vez ejecutando

La ronda 17 había dejado la actualización automática «sin hallazgos» pero no confirmada, porque se hizo en buena
parte por lectura. Esta se encargó con una condición: **lo que no se ejecute con procesos reales no cuenta**. Cubrió
también lo añadido después: la versión publicada lleva dentro las reglas y la web, y la web ofrece proponerlas (y el
protocolo) a quien tiene stake.

**No se consiguió nada grave**, ejecutando:

- **Red real de tres nodos** (lanzador e hijo cada uno), ocho versiones publicadas. Matar el nodo y, por separado, su
  lanzador en cada fase de la instalación; dos versiones seguidas; cinco y ocho lanzadores a la vez sobre un
  directorio. Siempre un solo nodo por directorio, el registro de firmas intacto, ninguna carpeta a medias vigente.
- **La operación de publicar**, con 38 variantes mal formadas, en los tres nodos: todas rechazadas, sin divergencia.
- **El botón de reglas y web, en navegador**: redirecciones, otro zip, bytes de más o de menos, una versión nueva
  publicada con el diálogo abierto, una propuesta falsificada con la misma huella. El botón se niega y no se propone
  nada. Sin inyección en la página.
- **El gobierno**: sin stake no se propone ni se vota; nada se aplica sin sus votos, tampoco al caducar o al cerrar.

**Lo que enseña.** Dos hipótesis que el auditor había sacado leyendo eran falsas y solo lo supo al ejecutarlas. Es
el mismo argumento por el que la ronda 17 no se dio por buena: leer produce sospechas, no hallazgos ni garantías.

**Sin probar:** un `npm` de verdad, disco lleno, otras máquinas; una red con reglas anteriores; los botones firmando
con Ledger; la acción del repositorio (solo leída). Las observaciones menores están en `PENDIENTES.md`.

### Ronda 19 · «pedir tokens»: la operación gratuita dejaba escribir gratis en el libro por la firma

Ronda dedicada al mecanismo nuevo (ADR 0049, versión 4 del protocolo): una operación **gratuita** que firma una
wallet sin saldo. Se esperaba que no saliera limpia, porque las dos veces anteriores que hubo operaciones gratis se
pudo abusar de ellas. No salió limpia, pero no por donde se había reforzado.

**Aguantó todo lo que se diseñó:** 39 formas de petición mal hecha, bloques tramposos de un proponente, avalancha de
peticiones con nodos reales (una entrega por intervalo, la red no se frena, las operaciones de otros se confirman),
contabilidad exacta en 1.500 bloques, libros anteriores recargados idénticos, ajustes al límite.

**Lo que falló: una firma seguida de texto arbitrario «verificaba» (grave).**

- *Qué falló.* Una wallet sin stake ni saldo podía escribir unos 30 KB de datos arbitrarios y permanentes en el
  libro de todos los nodos, con comisión cero, en cada intervalo de entrega: bastaba añadir cualquier cosa detrás de
  la firma de su petición. Y además cobraba la entrega.
- *Por qué se pudo abusar.* La firma se comprobaba convirtiéndola de hexadecimal a bytes, y Node, al leer
  hexadecimal, **se para en el primer carácter que no lo es y da por bueno lo anterior**. La firma real seguía ahí
  delante, así que verificaba; pero el texto entero viajaba en la operación, se encadenaba en su huella y se guardaba.
  La misma firma en mayúsculas verificaba igual y daba otra huella de operación.
- *Por qué no se vio antes.* El fallo existía desde el principio para toda operación, pero una operación corriente
  paga comisión y ocupa su sitio: no era gratis. Al aparecer una operación sin comisión, el relleno pasó a ser
  gratuito. El ADR 0049 afirmaba «la forma es exacta… no hay forma de escribir gratis», y se había exigido la forma
  de los argumentos, del pago y del adjunto, pero no la de la firma. Es exactamente la lección de la ronda 13 (el
  base64 no canónico de los adjuntos) sin aplicar al campo de al lado: **el «campo hermano»**.
- *Arreglo de raíz.* Una firma tiene una sola forma: 64 bytes en hexadecimal y en minúsculas. Se exige en la propia
  función que verifica, para todo lo que se firma en la red (operaciones, votos, propuestas, pruebas de doble firma),
  no solo para la petición. Como cambia qué bloques son válidos, rige desde la versión 4 del protocolo; al
  reejecutar bloques anteriores se lee como se leía. Poner un tope al tamaño de la firma habría sido el arreglo-número:
  una firma no tiene «tamaño máximo», tiene un tamaño.
- *Cómo puede repetirse.* Cualquier dato externo que se **interpreta** en lugar de **exigirse en su forma exacta**:
  hexadecimal, base64, números escritos como texto, fechas, direcciones. Si algo va firmado o encadenado, dos
  escrituras distintas del mismo valor son dos cosas distintas para la red, y una de ellas puede llevar equipaje.

**Lo que enseña.**

- Una operación gratuita convierte en grave cualquier holgura que antes solo era fea. Antes de añadir otra, hay que
  recorrer **todos** los campos de la operación, no solo los que el mecanismo usa.
- La lista de «patrones que ya fallaron» tenía este desde la ronda 13 y volvió a pasar: una lección escrita no
  sustituye a la prueba. Queda una prueba que exige la forma exacta de la firma en todas las operaciones.

### Ronda 20 · confirmación del arreglo de la firma: limpia

Ronda de confirmación tras la 19, sobre el arreglo de la firma, «pedir tokens» entero, la página de contenido
retirado, el Markdown de la documentación (`root/md.js`, que no se había atacado nunca) y la parte web de la app del
Ledger 0.1.5. **No encontró nada grave.**

- *El arreglo aguanta.* El guion con el que la ronda 19 escribía gratis en el libro, ejecutado contra este código,
  falla en la entrada. Seis formas no canónicas de la firma se rechazan en la cola, al proponer, al validar y al
  recargar. Dos nodos honrados no discrepan: quien adelanta trabajo comprueba con manga ancha, pero la regla la pone
  `validate`, que es estricta desde la versión 4. El paso de la versión 3 a la 4 a mitad de libro se recarga idéntico.
- *El «campo hermano».* Recorridos los demás datos firmados o encadenados (direcciones, huellas, adjuntos, rondas y
  alturas de los votos): todos se exigen en su forma exacta.
- *Página de contenido retirado y Markdown.* Ningún dato de un tercero llega a su HTML; quince entradas hostiles al
  Markdown salen escapadas.

**Alcance, dicho con exactitud.** Esta ronda ejecutó contra el núcleo real en proceso y contra las pruebas del
repositorio; **no levantó nodos**. La página de contenido retirado se revisó leyendo el código y con la prueba de
navegador del repositorio, no atacándola por HTTP. El paso 3→4 con nodos reales y carga sigue sin probar.

**Dos avisos preventivos que deja** (no son fallos hoy; anotados en `PENDIENTES.md`): el título de una página en
`root/md.js` no se escapa en la fuente (hoy no se usa), y `verifyCommit` es permisivo por defecto, lo que es fácil de
usar mal en un camino nuevo.

### Ronda 21 · el tamaño se paga (protocolo 5): el cambio aguantó

Ronda propia del ADR 0050, que cambia una pieza central: desde la versión 5, todo lo que una operación deja en el
libro se paga por lo que ocupa. El origen no fue una ronda sino una pregunta de uso: «¿cuánto puedo regalar sin que
me llenen la red?». Al hacer la cuenta salió que un token compraba unos 310 MB de libro.

- *Qué falló y por qué no se vio.* La comisión no dependía del tamaño de la operación; tampoco se cobraba lo que una
  app devolvía ni las claves que borraba (143 y 292 MB por token). Veinte rondas buscaron escribir **gratis** y lo
  cerraron; ninguna midió cuánto libro compra un token. «Barato» no es «gratis», y no había prueba con ese enunciado.
- *Arreglo de raíz.* No un tope ni un precio nuevo: la regla que ya tenía el zip de una app («cada byte que entra en
  el libro lo paga quien lo firma») aplicada a la operación entera, fija y por adelantado, fuera del cómputo; y la
  regla que ya tenían las escrituras («lo que la lógica saca se paga por tamaño») aplicada a las salidas que faltaban,
  en la única salida del sandbox.
- *Lo que aguantó, ejecutado.* Ninguna operación del root se queda sin cómputo ni sin saldo con la red llena y viva
  (la más justa conserva un 48 %); contabilidad exacta en 5.177 bloques con los ajustes en sus extremos; saldo exacto
  entra y una unidad menos no; proponer = validar = recargar; un nodo con el programa anterior se detiene al llegar
  la versión 5, no bifurca; la web calcula lo mismo que el núcleo en 2.963 operaciones.
- *Lo que corrigió.* El texto de un error se medía en crudo y no como queda escrito (un carácter de control ocupa
  seis bytes): arreglado antes de publicar la versión, con su prueba. Y una cifra de `PENDIENTES.md` y del ADR
  afirmaba 4,6 MB por token por la vía más barata que queda; son 8,2: corregida.

**Lo que enseña.**

- Preguntar «¿cuánto cuesta el peor uso?» además de «¿se puede hacer gratis?». Queda como prueba permanente: cuánto
  libro compra un token por cada puerta, con los valores de fábrica.
- Un cambio de regla que aún no rige se puede corregir sin versión nueva; uno que ya rige, no. Por eso la ronda va
  antes de proponer la versión en ninguna red.
- Una cifra en un documento vale lo que mide su prueba: si la prueba usa letras de tres bytes, el documento no puede
  hablar del peor caso.

#### Lo grave de la ronda 21 no estaba en el cambio atacado: un cliente sin nada frenaba la red al 5 %

La zona «nodo» del encargo era un trámite (¿se llena la cola?, ¿se envenena una caché?). Ahí estaba lo grave, y
existía desde mucho antes del protocolo 5.

- *Qué falló.* Con 16 peticiones por minuto a dos de tres validadores, la red pasaba de 20 bloques en 20 s a 3 en
  55 s; la mitad de las operaciones de un usuario no se confirmaban y las demás tardaban 8 s. Sin stake, sin saldo y
  sin firma válida: `POST /_/api/tx` (o el mensaje de operación entre nodos) con un cuerpo de 25 MB cuyas `args` eran
  dos millones de claves cortas. El nodo respondía «demasiado grande»… después de 4,4 s de CPU en el hilo del consenso.
- *Por qué se pudo abusar.* Las entradas admiten 24 y 32 MB porque una operación puede traer el zip de una app. Y el
  nodo **interpretaba el cuerpo entero antes de aplicar la regla más barata que lo rechazaba**: leer el JSON, medir
  su anidamiento, calcular su huella (que ordena todas las claves) y, solo entonces, mirar que una operación no pasa
  de 32 KB. Interpretar JSON cuesta por pieza, no por byte: 24 MB de un texto son 13 ms; 25 MB de claves, segundos.
  Es «procesar antes de autenticar» y «el control donde se vio el fallo, no en la frontera», los dos ya escritos aquí.
- *Por qué no se vio.* Tres razones, y las tres son de método:
  1. **El cupo contaba peticiones (y bytes), no trabajo.** 120 peticiones cada 10 s parecía una defensa; 16 por minuto
     bastaban. Un cupo solo acota el daño si cada unidad que cuenta cuesta poco, y eso nadie lo había medido.
  2. **Nadie midió nunca lo que cuesta RECHAZAR.** `test/gas.js` mide el peor caso de lo que se acepta y se ejecuta.
     La ronda 8 envió «peticiones de 32 MB y lentas» y anotó que el nodo aguantaba: eran megas de texto, lo barato.
     El peor caso de un rechazo no es el cuerpo más grande, es el más caro de interpretar por byte.
  3. **La ronda 6 puso «una única puerta para todo JSON externo»** y la puerta medía una cosa (el anidamiento). Se
     dio por cerrada la frontera porque existía, sin preguntar qué más había que medir en ella.
- *Lo que apareció al recorrer TODAS las entradas con esa vara* (ninguna estaba en el informe):
  - Las **propuestas de bloque** calculaban la huella del bloque (todas sus operaciones y sus zips) antes de mirar
    quién firmaba: lo mismo, por otra puerta.
  - Lo que el nodo **pide** a otro también es una entrada. La respuesta a «dame bloques» se interpretaba entera, hasta
    64 MB, antes de mirar una firma; la de un saludo y la de un reenvío, igual; y sin tamaño declarado no había tope:
    se leía a memoria lo que el otro quisiera mandar. «El otro» es cualquiera que se presente como nodo.
  - El **cupo de bytes entre nodos** lo gastaban por igual un cuerpo de 25 MB y un voto: quien comparte origen con un
    validador lo agotaba con cuatro peticiones y los votos de ese validador dejaban de entrar.
- *Arreglo de raíz (ADR 0051).* No un tope más bajo ni un cupo más estricto (el tope de 24 MB y el cupo de 120 siguen
  como estaban). Una regla: **ninguna entrada interpreta datos de forma libre mayores que lo que las reglas permiten a
  ese dato, y lo grande se autentica antes de interpretarlo.** El zip de una operación se aparta de los bytes sin
  leerlo y lo demás tiene que caber en una operación; de una propuesta se lee primero su sobre firmado, de forma
  exacta; los bloques de otro nodo se recorren de uno en uno y se exigen sus firmas de 2/3 antes de interpretarlos; y
  toda respuesta tiene su tope mientras llega. El formato de lo que se envía no cambia: la web, la CLI y los nodos
  anteriores siguen hablando igual.
- *Medido.* El cuerpo del ataque pasa de 4.400 ms a menos de 40; nada de lo que puede enviar cualquiera ocupa el hilo
  más que eso. Con el guion del auditor en marcha la red mantiene el 100 % de su ritmo.
- *Cómo puede repetirse.*
  1. Cada vez que un límite se compruebe **después** de un trabajo que crece con lo que el límite acota. La pregunta:
     *si esto se va a rechazar, ¿cuánto he trabajado ya?* Señales en el código: un `JSON.parse`, un `JSON.stringify`,
     una huella o una ordenación por encima de la comprobación de tamaño.
  2. Cada vez que una defensa sea un **cupo**: hay que medir cuánto cuesta, en el peor caso, cada unidad que el cupo
     deja pasar. Un cupo sin esa medida es un número.
  3. Cada vez que el nodo hable primero: una **respuesta** es una entrada, y su autor puede ser cualquiera.
  4. Cada entrada nueva, o cada campo nuevo que pueda ser grande: va a la tabla del ADR 0051 y a `test/frontera.js`
     con su peor caso medido, o no entra.

Sobre el propio arreglo: la prueba nueva (`test/frontera.js`) no cubría sincronizar un libro con contenido borrado,
y el camino nuevo tenía ahí un error de los tontos. Lo cazó la batería de siempre (`test/e2e.js`), en la primera
pasada completa. Un arreglo que reescribe un camino entero se valida con todas las pruebas que ya lo recorrían, no
solo con la que se escribe para él; por eso `npm test` entero es obligatorio antes de dar nada por hecho.

**Lo que enseña.** El peor caso tiene dos mitades: lo que cuesta lo que se acepta y lo que cuesta lo que se rechaza.
La segunda no la paga nadie, así que es la primera que busca un atacante. Y una ronda encuentra más donde menos se
espera: la zona puesta en el encargo «para completar» fue la única con un hallazgo grave.

### Ronda 22 · el arreglo de la 21 abría otra forma de dejar la red sin nodos nuevos

Ronda propia del ADR 0051 (la frontera mide antes de interpretar). El fallo de la ronda 21 quedó cerrado por las dos
vías, y el fuzz diferencial del auditor no encontró diferencias entre apartar el zip y `JSON.parse`. Lo grave estaba,
otra vez, en el arreglo.

- *Qué falló.* Para autenticar un bloque antes de interpretarlo, el lector nuevo (`blockReader`) leía su altura, su
  bloque anterior y su huella de los bytes, con expresiones ancladas al orden de las claves. Un validador con el 3,2 %
  del stake proponía un bloque válido con `height` delante de `chain`. Los demás lo confirmaban y lo guardaban así.
  Desde ese bloque, ningún nodo nuevo podía sincronizar el libro y ningún nodo que hubiera estado parado podía
  ponerse al día. La red seguía «bien»: había dejado de poder crecer y de recuperar a quien se reinicia.
- *Por qué se pudo abusar.* La huella de un bloque es canónica: no depende del orden de sus claves. El consenso exige
  la huella, no los bytes. Y cada nodo guardaba el bloque como lo recibió. **La forma de lo guardado la elegía quien
  proponía**, y el lector exigía una. Dos caminos para lo mismo; la forma exacta, exigida solo en el lector.
- *Por qué no se vio.* Las pruebas del lector generaban los bloques con el mismo `build()` cuyo orden esperaba el
  lector: **el lector se probó contra su propio escritor**. Hasta escribí «argumentos que imitan firmas y huecos»
  para intentar engañarlo desde dentro de una operación, y no lo más simple: el mismo bloque escrito de otra manera
  por quien tiene derecho a escribirlo. Y el ADR afirmaba que el lector leía lo que escribe cualquier nodo «porque
  exige la forma en que todos escriben», sin una prueba con ese enunciado: era la forma en que escriben los honrados.
  La red mixta se probó con nodos honrados de las dos versiones.
- *Arreglo de raíz.* Las dos mitades. (1) Una sola forma de un bloque, una línea y un mensaje, escrita por un único
  sitio: un nodo no guarda, reenvía ni sirve lo que le llegó, sino lo que él mismo escribe después de validarlo; y al
  recargar reescribe lo que guardó una versión anterior. Lo que sobra (campos que ninguna huella cubre) no llega al
  disco. (2) El lector no depende del orden —los libros ya escritos y los nodos anteriores siguen sirviendo lo
  recibido—, rechaza una clave repetida y, una vez interpretado el bloque, se exige que diga lo mismo que se leyó de
  sus bytes. De paso se quitó un lector por bytes (`holes`), que decidía mirando cómo estaba escrito un hueco lo que
  el núcleo puede decir con exactitud.
- *Cómo puede repetirse.*
  1. Cada vez que algo se **lea de los bytes** de un dato que también se interpreta: ¿quién escribe esos bytes?, ¿le
     conviene escribirlos de otra manera?, ¿qué ve cada lector si una clave está dos veces, o en otro sitio?
  2. Cada vez que un dato tenga una huella canónica y además se guarde: lo que se guarda tiene que ser una función
     de lo autenticado, no una copia de lo recibido. (Es la ronda 13 —«o se exige la forma canónica, o se mide
     exactamente lo que se guarda»— en el bloque en vez de en el zip.)
  3. Cada vez que una prueba de un lector construya su entrada con el escritor de casa. La entrada hostil más barata
     es el mismo dato, válido, escrito de otra manera: claves en otro orden, repetidas, con escapes, con espacios,
     con campos de más.
  4. «Red mixta» no es solo versiones distintas honradas: es un malicioso con la versión que más le convenga.

**Lo que enseña.** Por cuarta vez el hallazgo grave es el arreglo anterior. Y la regla que faltaba en la lista: **un
lector que exige una forma solo es correcto si hay un único escritor que la garantiza, o si la exige también quien
autentica.**

### Ronda 23 · la comprobación miraba una descarga y el libro guardaba otra

Ronda de confirmación del ADR 0051. Confirmó lo que tenía que confirmar y encontró algo grave en una pieza que nadie
había tocado: la que decide si a una copia del libro le falta contenido «con permiso».

- *Qué confirmó.* El fallo de la ronda 22 está cerrado: el mismo bloque con las claves en otro orden, con espacios,
  con campos de más o con escapes se lee igual que con `JSON.parse`, y una clave repetida se rechaza. Apartar el zip
  de una operación sigue sin diferencias explotables y sin contaminar prototipos. La forma de los mensajes de consenso
  conserva todo lo firmado.
- *Qué halló.* Un servidor **sin stake** que se presenta como nodo y sirve el libro REAL de la red, con sus firmas de
  2/3, pero con el contenido recortado (el zip de una app, una operación, un recibo, un valor), deja a un nodo honrado
  que sincroniza de él con una copia sin ese contenido, **sin que exista ninguna orden de borrado**. El nodo queda en
  la misma altura y con el mismo `results` que la red, no registra ninguna queja, sirve 404 donde la red sirve 200, y
  al reiniciarse no arranca («la copia del libro de este nodo no es válida»). Basta recortar el zip de UNA app: sin
  su código, ningún bloque posterior que la llame se puede volver a ejecutar, y todos ellos se pueden recortar.
  Estaba en la versión publicada.
- *Por qué se pudo abusar.* Recortar no cambia la huella de un bloque (es lo que permite borrar por orden de los
  stakers), así que un bloque recortado se acepta si más adelante hay una orden que lo ampare. Para saberlo, el nodo
  «descargaba todo lo que ofrece ese par y lo comprobaba entero sobre una copia aparte» (`vetFrom`)… **volviendo a
  pedírselo**. Y guardaba la primera descarga. El servidor respondía recortado a la primera petición y entero a la
  segunda: se comprobó una copia y se guardó otra. Con una sola cara (siempre recortado) se rechazaba.
- *Por qué no se vio.* La prueba que lo cubría (`test/e2e.js`) usaba un servidor **coherente**: mentía siempre igual.
  Eso prueba que la comprobación detecta el recorte, no que lo comprobado sea lo guardado. La ronda 22 dejó ese caso
  a medias («C3») y aquí y en `PENDIENTES.md` se escribió que estaba cubierto: otra afirmación sin una prueba con ese
  enunciado. Y los tres patrones ya estaban en `CLAUDE.md` («comprobar y luego actuar», «dar por supuesta una
  propiedad de un componente ajeno», «guardar antes de autenticar»), pensados para ficheros y para el motor de las
  apps; nadie los había leído pensando en «la respuesta de un par».
- *Arreglo de raíz (ADR 0052).* No un tope ni una comparación más: **no hay segunda descarga.** Desde el primer bloque
  que no se puede volver a ejecutar no se guarda nada en el libro: los bytes que ya se tienen, y los que siguen (cada
  altura se pide una vez), se comprueban sobre un núcleo aparte y se dejan en un fichero aparte; la comprobación de
  «cada hueco tiene su orden» se hace sobre ESE fichero y es ESE fichero el que se incorpora, de una vez. Lo anterior
  se lee del libro propio. De paso desaparece el tope de memoria de `vetFrom` (un número, de la ronda 8) y un límite
  conocido: un apagón a mitad ya no deja un libro que el propio nodo rechaza (el tramo se anota antes y se deshace al
  arrancar). Un nodo que ya quedó dañado no se toca: no arranca, y dice el `mv` exacto con que recuperarlo.
- *Lo que la ronda no llegó a probar, hecho después con nodos reales:* la reescritura del libro al recargar con
  apagones en cada punto, dos arranques a la vez y un libro de 207 MB; la red mixta con la versión publicada, la
  intermedia, la actual y un validador malicioso, bajo el ataque de la ronda 21; y el uso normal con apps de 9,5 MB,
  publicación de versiones, retirada, borrado y uniones posteriores. Sin hallazgos. Cifras en el ADR 0052.
- *Cómo puede repetirse.*
  1. Cada vez que el código **vuelva a pedir** algo que ya pidió —otra petición, otra lectura de un fichero que no es
     solo suyo, otra consulta— y trate la respuesta como «lo mismo». La pregunta: *¿sobre qué bytes exactos he hecho
     la comprobación, y son esos mismos los que voy a usar?* Señal en el código: dos llamadas a la misma dirección, o
     una función de comprobar que recibe «de dónde sacarlo» en vez de «el dato».
  2. Cada vez que una prueba de «rechaza la copia mala» use una fuente que es mala siempre. La fuente hostil más
     barata es la que es honrada exactamente cuando se la mira: caras por petición, por rango pedido, por conexión,
     por «primera vez o relectura».
  3. Cada vez que comprobar algo exija ver «el resto» (aquí, la orden de borrado que viene después): lo que se guarda
     mientras tanto, o no se guarda, o se guarda donde se pueda deshacer entero.
  4. Cada vez que un documento diga «cubierto por la prueba X»: abrir X y leer contra qué adversario.

**Lo que enseña.** La ronda puesta para confirmar un arreglo encontró lo grave en lo que el arreglo daba por bueno.
Y la regla que faltaba en la lista: **lo que se comprueba tiene que ser exactamente lo que se usa; dos lecturas de
algo ajeno son dos cosas distintas.**

### Fuera de ronda · un cambio de protocolo aprobado no entraba nunca en una red en reposo (ADR 0053)

No lo encontró un ataque: lo vio el autor usando la red.

- *Qué falló.* Una versión aprobada entraba en vigor al cumplirse una altura **y** una hora. La red no produce
  bloques en reposo: pasaba el día, la altura no llegaba, y la versión no regía hasta que alguien fabricaba unas
  treinta operaciones. La web apagaba el botón de reglas y web sin decir qué faltaba.
- *Por qué no se vio.* **Nunca se probó un cambio de protocolo en una red en reposo.** Las pruebas de reglas
  avanzaban la altura con un bucle de transferencias (el estado «vivo» que la red real no tenía), y la de red real
  aprobaba la versión para «un bloque lejano» y la anulaba: ninguna hacía el cambio entero. Es la familia «peor caso
  con el estado lleno pero no vivo», al revés: aquí el caso que faltaba era el más aburrido, que no pase nada.
- *Cómo puede repetirse.* Cualquier condición que dependa del número de bloques (una altura, «N bloques después»,
  un contador por bloque) es una condición sobre la actividad, no sobre el tiempo. Antes de usar una, preguntarse qué
  pasa si la red no recibe una sola operación en una semana. Y toda decisión que «entra en vigor más tarde» necesita
  una prueba que la deje entrar sin ayudarla.
- *Arreglo.* De diseño, no de número: desde la versión 6 manda solo la hora del bloque (ADR 0053). Queda una prueba
  con nodos reales que aprueba la versión y no envía nada más (`test/protocolo.js`).

### Ronda 24 · el paquete entero, en cuatro frentes a la vez: limpia

Ronda sobre tres cambios juntos: la sincronización que comprueba lo que guarda (ADR 0052), el paso de protocolo
solo por la hora con dos plazos votables (ADR 0053, versión 6) y el desglose de la comisión en la web. **Ningún
frente encontró nada grave.**

Se hizo distinta de las anteriores, y por eso se anota el método: **cuatro auditores a la vez, cada uno con un
frente estrecho** (sincronización; gobierno y protocolo; disco, red mixta y uso normal; web y comisiones), en lugar
de uno solo con ocho zonas. En las rondas 22 y 23 un único auditor halló algo en su segunda zona, gastó ahí el
tiempo y dejó tres sin probar; esas tres han quedado cubiertas ahora por primera vez por alguien que no las escribió.

- *Sincronización.* El servidor de dos caras de la ronda 23 no consigue que se guarde nada sin comprobar, en ninguna
  variante. La sospecha de que la comprobación de huecos no mira la altura de la orden de borrado es cierta en el
  código y no es aprovechable: un hueco que la red sí sirve deja una marca en el estado que nada limpia, y se rechaza.
- *Gobierno.* Nadie sin la mayoría exigida adelanta, retrasa ni anula un cambio de versión; proponer = validar =
  recargar alrededor del instante exacto del cambio, también con relojes desviados entre nodos; los libros de las
  versiones 1 a 5 se recargan idénticos; un nodo con el programa anterior se detiene, no bifurca; aprobar una versión
  que ningún programa conoce para la red entera y es recuperable (riesgo asumido con plazo 0).
- *Disco y red mixta.* 56 apagones bruscos en momentos delicados: el nodo arranca siempre con el libro entero y sin
  firmar dos veces. Una red de la versión publicada pasa nodo a nodo a la nueva con el libro intacto.
- *Web.* 8.820 comparaciones entre lo que la web dice que se va a pagar y lo que el núcleo retiene: ninguna
  diferencia. Ningún dato de un tercero inyecta nada en la página en los 13 idiomas.

**Lo que corrige de los documentos** (afirmaciones sin su prueba): el ADR 0053 decía que quien propone puede
adelantar la entrada en vigor 10 segundos; son unos 130, porque puede fechar hasta dos minutos atrás el bloque que
aprueba. Irrelevante con plazos de horas, pero el número estaba mal.

**No probado en esta ronda:** el paso real de la versión 5 a la 6 con nodos (sí en el núcleo, y con nodos el 6→7);
disco lleno; apagón instalando una versión; un tramo de sincronización de 100 MB medido por el auditor.

**Lo que enseña.** Un auditor con muchas zonas encuentra una cosa y deja el resto; varios con una zona cada uno
tardan lo mismo que el más lento y no dejan huecos. Y la batería completa no se puede pasar a la vez que los
auditores: una prueba que se calibra por tiempo falla con la máquina cargada.

## Fuera de ronda · Las apps no funcionaban en Safari: `'self'` no vale lo mismo en todos los navegadores

**Qué falló.** La política de contenido de las apps decía `connect-src 'self'`, y las apps corren aisladas (origen
opaco). Chrome y Firefox entienden `'self'` como el servidor del que vino la página; WebKit (Safari y todo navegador
de iOS), con origen opaco, no lo hace coincidir con nada. Resultado: ninguna app podía pedir nada a su nodo, y la
ventana de firma se quedaba esperando a la app. Llevaba así desde el principio; lo vio el autor desde un iPhone.

**Por qué no se vio antes.** La batería de navegador usa solo Chrome. Es el patrón «dar por supuesta una propiedad de
un componente ajeno sin una prueba»: aquí, que los navegadores interpretan igual una política.

**El arreglo.** La política nombra además el propio servidor tal como lo pidió el navegador (cabecera `Host`), solo
si es exactamente un nombre de servidor con puerto opcional, comprobado antes de pasarlo a minúsculas.

**Auditoría acotada (un auditor, solo este cambio): nada grave.** Dos millones de cabeceras aleatorias y sockets
crudos no consiguieron añadir una directiva, otro origen ni partir la cabecera. Halló que `toLowerCase()` convertía
el signo Kelvin en «k» antes de validar (corregido: se valida primero) y que la prueba daba por buena una respuesta
sin política (corregido). Lo demás está en `PENDIENTES.md`: detrás de un proxy que no conserve el `Host` la política
nombraría el servidor interno, y no hay WebKit en la batería.

**Cómo puede repetirse.** Cualquier cabecera o API del navegador que se use para aislar (CSP, `sandbox`, permisos)
probada en un solo motor. Y cualquier dato de la petición que acabe dentro de una cabecera de respuesta.

## Ronda 25 · Poda de versiones superadas (ADR 0055): la misma pregunta hecha en dos momentos

Un auditor, sobre copia congelada, solo este cambio.

**Qué falló (grave, demostrado en red real).** La poda quita del libro el zip de una versión cuando «ya no hace
falta», y al arrancar el nodo comprobaba que cada zip que falta «no hace falta». Era el mismo código, pero preguntado
en dos momentos: la poda, cuando poda; la comprobación, al final del libro. Si una huella ya podada volvía a hacer
falta (otra app publica el mismo zip; se vuelve a proponer unas reglas rechazadas, cosa que la web ofrece), el hueco
antiguo pasaba a ser «injustificado» y **ningún nodo que hubiera podado volvía a arrancar**, ni un nodo nuevo podía
sincronizarse de ellos. Con cuatro validadores, una wallet sin stake lo consiguió por 0,014 tokens; bastaba esperar
un día (o a que una actualización automática reiniciara a todos).

**Por qué no se vio antes.** El ADR decía «un solo camino para decidirlo, para que no haya dos reglas que puedan
separarse», y era cierto para el código y falso para el dato: una decisión que depende del momento se había
comprobado contra otro momento. Las pruebas propias solo movían las versiones hacia delante. Es una variante de
«comprobar una lectura y usar otra».

**El arreglo.** Un hueco vale si su huella dejó de hacer falta **en algún momento a partir de su operación**. Es
exactamente lo que garantiza la poda al quitar un zip, y es una propiedad que, una vez cierta, lo es para siempre:
ningún bloque posterior puede invalidar una copia que era válida. La comprobación recorre el libro en orden y va
dando por buenos los huecos de cada huella cuando esa huella muere. Quien vuelve a traer la huella trae su zip, y a
esa operación sí se le exige.

**Lo demás que halló, y qué se hizo:**
- *Coste que crecía con apps × huecos* (medido: 100.000 apps, cinco minutos solo en decidir). Decidir si una huella
  hace falta recorría todos los servicios; ahora se lleva la cuenta por huella y es una consulta.
- *El borrado ordenado y la poda discrepaban* sobre qué quitar de la carpeta de zips (el borrado solo respetaba la
  versión vigente de otras apps). Ahora el borrado pregunta a lo mismo que la poda. De paso cierra un caso anterior
  a este cambio: borrar una app cuyo zip era el de una propuesta de reglas abierta lo quitaba de memoria.
- *La poda reescribía el libro antes de comprobarlo* al arrancar. Ahora primero se comprueba la copia.
- *Una operación aceptada con un zip que no es de publicar ni de proponer* (solo posible antes de la versión 3) se
  podaba y luego se rechazaba. Ahora no se toca.
- *Dos versiones de una app en un bloque* dejaban la de en medio sin podar nunca. Ahora se quita.
- *La versión publicada del programa* podía podarse si su app publicaba dos más sin anunciarlas. Ahora cuenta.
- *Reparación pendiente*: se añadió una guarda para no podar mientras el último bloque pudiera descartarse. No
  actuaba nunca: lo demostró la ronda 26, que es donde se arregla.

**Lo que queda sin arreglar, en `PENDIENTES.md`:** sincronizarse de un par podado es un tramo «todo o nada» que antes
solo ocurría tras un borrado y ahora le ocurre a todo nodo nuevo (un corte lo tira entero; el nodo no atiende
mientras lo incorpora); todos los nodos podan a la vez tras una actualización.

**Verificación.** Los cuatro guiones de red del auditor, repetidos contra el arreglo: los cuatro validadores
arrancan, el nodo nuevo sincroniza, la propuesta repetida se aprueba y el nodo reinicia. Regresión en `test/poda.js`.

**Cómo puede repetirse.** Cualquier justificación que dependa del estado («esto ya no hace falta», «esto ya caducó»,
«este validador ya no está») evaluada en un momento distinto de aquel en que se actuó. La justificación de algo
irreversible tiene que ser un hecho del pasado que el libro conserve, no una condición del presente.

## Ronda 26 · Confirmación de la poda: seguía habiendo dos caminos

Un auditor nuevo, sobre copia congelada, con el encargo de que no saliera limpia. No salió.

**Qué falló (grave, demostrado con tres validadores).** Para comprobar una copia, el nodo releía el libro y solo
interpretaba las líneas en las que aparecía cierto texto (`"root/svc:`, `"root/prop:`). El arreglo de la ronda 25
había añadido una tercera clave que cuenta (`root/release`, la versión publicada del programa) al código que decide,
y no al filtro. La operación que la escribe va sola en su bloque: la poda en vivo la veía, la comprobación se la
saltaba, y las dos cuentas se separaban. Peor: el filtro miraba texto, no escrituras, así que una transferencia con
`"root/svc:` en un campo de más hacía que una línea «tuviera fichas». Una wallet sin stake, con dos transferencias,
dejó a los tres validadores sin poder arrancar tras podar. En sentido contrario (medio): una copia sin el zip de la
versión publicada se daba por buena.

**Por qué no se vio antes.** El ADR decía «un solo camino» y había dos: el mismo código de decisión, alimentado por
dos sitios distintos, uno de ellos con un filtro. Es, literalmente, el patrón «dos caminos de código para lo mismo»,
disfrazado de optimización. Y la ronda 25 corrigió la regla sin preguntarse por dónde le llegaban los datos.

**El arreglo.** Ya no hay segunda lectura ni filtro. Hay una sola cuenta de los zips de un libro (`Zips`), que se
alimenta con cada bloque en el único punto donde un bloque se da por bueno, y de ella salen las dos cosas: qué se
poda y qué huecos están sin justificar. Para comprobar un tramo sincronizado se parte de una copia de esa cuenta y se
le dan los bloques del tramo según se validan.

**Lo otro que halló (medio, demostrado).** La protección «no podar con una reparación pendiente» de la ronda 25 era
código muerto: la marca se escribe justo antes de salir y se limpia antes de cargar. Un nodo que arrancaba con un
último bloque que la red no siguió podaba apoyándose en él, lo descartaba al repararse y ya no arrancaba. Arreglo: la
poda no se apoya nunca en el último bloque, que es el único que un nodo puede llegar a descartar; lo que dependa de
él se quita cuando tenga otro encima.

**Lo que aguantó:** la regla de la ronda 25 (un hueco vale si su huella dejó de hacer falta después). Con stake
repartido probó propuestas abiertas, rechazadas, repetidas y aprobadas, borrados ordenados mezclados con poda y
huellas que mueren y reviven: no consiguió quitar el portador de una segunda vida apoyándose en la muerte de la
primera, ni dejar a un nodo sin un zip que necesitara.

**Verificación.** Los siete guiones de esta ronda y los de la 25, repetidos contra el arreglo. Regresiones en
`test/poda.js`: la versión publicada del programa en red, la poda sin apoyarse en la punta, y la cuenta de huecos caso
a caso (incluido que clonarla a mitad da lo mismo que alimentarla seguida).

**Lo que enseña.** Una frase del ADR que nadie había convertido en prueba («un solo camino», «no se poda si…»)
resultó falsa dos veces. Y una guarda que se añade al final de un arreglo, sin prueba, hay que suponerla muerta.

**Cómo puede repetirse.** Cualquier prefiltro por texto delante de un intérprete; cualquier lista de «claves que
importan» escrita en dos sitios; cualquier decisión irreversible tomada con el último bloque.

## Ronda 27 · Tercera sobre la poda: un campo que ninguna huella cubre, y la punta otra vez

Un auditor nuevo, sobre copia congelada. Dos fallos graves, demostrados en red real.

**1. Un par sin stake estropeaba el libro de quien se sincronizaba con él.** La huella de un bloque añade, por cada
operación, la huella de su zip si lo trae (`t.blob ? …`) o la que dejó al quitarlo (`blobHash`). La pregunta era de
veracidad, y una cadena vacía es «falsa»: un bloque con `blob: ""` **y** `blobHash` tiene exactamente la misma huella
que con solo `blobHash`. El par servía los bloques podados con ese campo añadido; pasaban por auténticos, se guardaban
así, y la poda del nodo honrado —que veía «una cadena, luego hay zip»— sustituía la huella buena por la de la cadena
vacía. El nodo seguía con el estado correcto, pero su libro ya no cuadraba: no volvía a arrancar y servía bloques
inválidos. El descuido es anterior a la poda; el daño, no: antes ese campo de más no lo tocaba nadie.

*Arreglo.* En la entrada: una operación trae su zip o la marca de que no lo tiene, nunca las dos cosas
(`Kernel.validate`). Y dentro: quitar un zip lo hace una sola función, que no toca un zip vacío, y toda reescritura de
una línea comprueba que el bloque sigue teniendo su huella antes de guardarla.

**2. Una reparación podía dejar al nodo sin arrancar.** La ronda 26 puso «nunca por lo que diga el último bloque» en
la poda del fichero, y solo ahí. El borrado ordenado limpia el disco en cuanto carga la orden, aunque venga en el
último bloque; y la comprobación de una copia acepta un hueco cuya única justificación está en ese bloque. Si el nodo
se repara y descarta ese bloque (`repair.js`), la justificación desaparece. El caso del borrado es anterior a la poda.

*Arreglo.* No se puede aplazar un borrado ordenado hasta que haya otro bloque encima (en una red en reposo serían
horas, y es lo único urgente de verdad), así que se arregla por el otro lado: si en un arranque se descarta el último
bloque por reparación y la copia deja de valer, el nodo aparta su fichero, sin borrarlo, y vuelve a pedir el libro
entero. Es justo la situación en la que hacerlo es seguro: la reparación solo ocurre cuando la red tiene otro bloque
en esa altura, firmado por más de dos tercios y con otro encima.

**Lo que aguantó.** Caos con hasta 16 nodos: poda cada 250 ms, publicaciones continuas (también tres versiones en un
bloque), huellas que mueren y reviven, propuestas, borrados, apagones bruscos en bucle y nodos entrando a mitad. Todos
convergen al mismo estado y arrancan dos veces. Y un nodo sincronizado desde una copia podada, convertido en único
validador, aprueba él solo una propuesta de reglas abierta y sigue.

**Verificación.** Los guiones del auditor repetidos contra el arreglo: el par malicioso es rechazado y el nodo
sincroniza de uno honrado; tras la reparación, el nodo aparta su copia y vuelve a arrancar. Regresión en
`test/poda.js` para el zip vacío. La de la reparación no está en la batería (ver `PENDIENTES.md`).

**Lo que enseña.** Tres rondas, tres clases de fallo distintas: cuándo se decide, por dónde llegan los datos, y qué
forma se le deja tener a lo que llega. La poda hizo que todo nodo nuevo pase por un camino (sincronizar con huecos)
que antes solo se usaba tras un borrado, y ese camino tenía descuidos que nadie había pisado.

**Cómo puede repetirse.** Cualquier `if (x)` sobre un dato firmado o encadenado donde `""`, `0` o `[]` signifiquen
otra cosa que «no está». Cualquier campo que una huella no cubra y que el nodo guarde igualmente. Y toda acción
irreversible tomada con el último bloque: o no se toma, o hay un camino de vuelta que no dependa de un operador.

## Ronda 28 · Cuarta sobre la poda: la comprobación nueva detenía el nodo

Un auditor nuevo, sobre copia congelada. Un fallo grave, demostrado en red real; no alcanzable en una red nacida en
la versión 3 del protocolo o posterior.

**Qué falló.** Al limpiar una operación por una orden de borrado (`redactTx`) se quitaba también su zip, si lo traía,
sin dejar su huella; y la huella del bloque la incluye. El bloque limpiado ya no era el firmado. Solo una operación
de app anterior a la versión 3 podía traer un zip, así que hacía falta ese historial. El descuido es anterior a la
poda. Lo que lo hizo grave fue la comprobación añadida en la ronda 27 («toda reescritura comprueba que el bloque
conserva su huella»): en el borrado ordenado **lanzaba**, y el borrado corre al confirmar el bloque que trae la
orden. Todos los nodos se detenían a la vez y no volvían a arrancar.

**Por qué no se vio antes.** La comprobación era correcta; la reacción, no. Una comprobación que corre dentro de la
confirmación de un bloque no puede detener el nodo: es el patrón «poner el control donde se vio el fallo» con el
agravante de que, ahí, fallar es parar la red.

**El arreglo.** `redactTx` conserva la huella del zip, igual que la poda, y el bloque limpiado sigue siendo el
firmado. Y si aun así una línea no cuadrara al limpiarla, se deja como está y se avisa en el registro: es preferible
un contenido sin limpiar, dicho en voz alta, a un libro que no cuadra o a una red parada.

**Lo que revisó sin encontrar nada** (leyendo el código; no llegó a ejecutarlo): otras formas de dos bloques con la
misma huella (`blob` vacío solo, `blob` que no es texto, `blobHash` vacío, campos de más) y el «apartar el libro»
tras una reparación (exige una reparación real, con firmas de más de dos tercios; no hay bucle).

**Verificación.** Su guion, repetido contra el arreglo: el nodo limpia el bloque, sigue vivo y vuelve a arrancar.
Regresión en `test/poda.js`: limpiar una operación conserva la huella de su bloque, traiga o no un zip.

**Cómo puede repetirse.** Cualquier comprobación de coherencia añadida en el camino de confirmar un bloque que
reaccione lanzando. Y cualquier «forma reducida» de un dato (limpiado, podado, resumido) que no se haya comparado,
huella a huella, con el original.

## Ronda 29 · Quinta sobre la poda, ejecutada caso a caso: nada grave; un bloque recibido se guardaba como llegaba

Un auditor nuevo, con el encargo de EJECUTAR lo que la ronda 28 solo había leído: 117 alteraciones de un par
malicioso (cada una aislada: nodo nuevo que sincroniza a través de él, dos reinicios, comparación de libros línea a
línea y un tercer nodo que sincroniza del segundo), cinco contenidos distintos del bloque descartado en una
reparación, segunda reparación, sin pares y sin lanzador, un validador minoritario proponiendo bloques raros, y un
borrado ordenado mezclado con poda y con un bloque anterior a la versión 3.

**Nada grave.** Ningún nodo honrado dejó de arrancar, se bifurcó, entró en bucle ni paró. Lo que toca la huella del
bloque o el resultado firmado se rechaza; el validador malicioso no consiguió que nadie firmara sus bloques; la
reparación descarta, aparta cuando debe (solo con un borrado en el bloque descartado) y se recupera, también sin
pares y sin lanzador.

**Un fallo medio, demostrado.** Un bloque que se aplica por su acta —tras la poda, casi todos los que publican algo—
se guardaba con lo que traía. La huella del bloque y el resultado firmado no miran los campos de más de una operación
ni los de un recibo, así que un par sin stake podía hacer que el nodo que sincronizaba de él guardara y sirviera
datos que nadie firmó: un resultado inventado en un recibo, datos vueltos a meter en una operación borrada por
orden, o megas de relleno (un libro de 7 MB guardado como 271 MB, tan grande que ese nodo ya no podía servir a otro).
Saldos, stake y estado, intactos. Es la lección que ya estaba escrita («lo que se guarda lo escribe el nodo tras
validarlo, no es copia de lo recibido»), incumplida en el único camino donde el nodo no vuelve a producir el dato.

**El arreglo.** A un bloque RECIBIDO que va a aplicarse por su acta se le exige la forma exacta (`strangeForm`, en
`Kernel.validate` con `received`): los campos de un bloque, los de una operación tal como se firmó (más la huella de
su zip), los de una operación borrada, y los de un recibo entero o los de uno borrado; un recibo va sin su contenido
solo si su operación también. Se rechaza, no se recorta: el par que lo sirve está mintiendo. Lo que queda dentro de
esas formas sí lo cubren las huellas firmadas. El libro propio no pasa por esta comprobación (lo escribió este nodo).

**Lo que queda, en `PENDIENTES.md`:** un `blob: ""` añadido a una operación sin zip se sigue guardando (nueve bytes,
la huella lo trata como ausente, y no se puede rechazar sin rechazar también un caso legítimo); de una operación
borrada, quién la envió y a qué servicio no lo cubre ninguna huella (es así desde el ADR 0036); los ficheros apartados
tras una reparación no se limpian solos.

**Verificación.** Los treinta casos que se incorporaban con diferencias, repetidos contra el arreglo: rechazados con
su motivo; los que no cambian nada (claves en otro orden) siguen sincronizando al mismo estado. Regresión en
`test/poda.js`.

**Lo que enseña.** Pedir que se ejecute, caso por caso y con tabla, encontró en una ronda lo que cuatro rondas de
«busca fallos» no habían mirado. Y un camino poco usado (aplicar por acta) que pasa a ser el normal hereda de golpe
todas las comprobaciones que nunca le hicieron falta.

## Ronda 30 · Confirmación final de la poda: habría roto la red real. La poda NO se publica

Un auditor nuevo, ejecutando: una red honrada con todos los tipos de operación, libros escritos por el programa
anterior, la actualización automática real con varias versiones seguidas, y caos.

**Qué falló (grave, demostrado; alcanzable en la red real).** Una entrega de tokens (`handout_claim`, gratuita, de uso
normal) hecha con unas reglas que no son las del génesis, más dos versiones de reglas aprobadas después, más la poda:
el bloque de la entrega no se puede volver a ejecutar porque faltan las reglas de entonces, y en vez de aplicarse por
su acta lanzaba `no_logic`. Ningún nodo volvía a arrancar ni un nodo nuevo podía sincronizar. Con el lanzador y la
actualización automática cayeron los tres validadores. La red real tiene entregas así en su libro.

**La causa de fondo.** El núcleo decidía recurrir al acta al FINAL de la ejecución (un aviso que se lanza al acabar si
se tocó algo que falta). Pero la ejecución puede abortar antes, y precisamente por lo que falta: la entrega gratuita
convierte el fallo de la lógica en una operación inválida; una operación que solo podía pagar gracias a otra del
mismo bloque, cuya app ya no está, falla por no poder pagar. Este segundo caso, con una orden de borrado, es anterior
a la poda.

**El arreglo (en la rama, sin publicar).** Si la ejecución tocó un contenido que falta, cualquier fallo suyo lleva al
acta, que se contrasta con el resultado firmado. Y a los bloques anteriores a la versión 3 no se les exige la forma
exacta de las operaciones (entonces un campo de más era válido).

**Lo que salió bien.** Ningún libro honrado de esta versión trae nada que la comprobación de forma rechace (3.360
líneas de 16 nodos, más las de la batería y el caos). Un libro del programa anterior arranca con el nuevo, poda y
sirve a nodos nuevos. La actualización automática encadenada funciona sin entregas de por medio. El caos, limpio.

**La decisión.** Seis rondas seguidas han encontrado algo grave, de seis clases distintas, y la última habría dejado
la red real sin arrancar en su siguiente cambio de reglas. Cada arreglo es correcto y pequeño, pero el patrón es
claro: la poda convierte en camino normal uno (aplicar un bloque por su acta, ejecutar con contenido que falta) que
el núcleo solo recorría tras un borrado ordenado, y ese camino no está endurecido. Ganar 45 MB no vale ese riesgo. La
poda se queda en la rama `poda-versiones`, con todo lo aprendido, y no se publica hasta que ese camino tenga su
propia batería (todos los tipos de operación ejecutados con las reglas y las apps retiradas) y dos rondas seguidas
sin nada grave.

**Cómo puede repetirse.** Cualquier cambio que vuelva habitual un camino de excepción. Antes de hacerlo, ese camino
necesita la misma batería que el camino normal, no solo las pruebas del cambio.


## Fuera de ronda · La batería del camino del acta (`test/acta.js`): tres fallos anteriores a la poda, en lo publicado

Tras la ronda 30 se escribió lo que faltaba: una batería propia de «quitar contenido del libro y aplicar bloques por
su acta». No prueba combinaciones elegidas: genera libros enteros al azar (todas las operaciones de las reglas y de
las apps, varias por bloque, versiones que se superan, órdenes de borrado, redes nacidas en versiones anteriores),
los pasa por nodos de verdad a trozos y exige que el estado sea el de la red en cada punto. En su primera hora
encontró tres fallos. **Ninguno es de la poda: los tres están en el programa publicado.**

**1. Grave: una escritura detrás de una orden de borrado, en su mismo bloque, dejaba a todos los nodos sin arrancar.**
La limpieza (`scrub`) alcanzaba al bloque de la orden ENTERO. El núcleo, en cambio, saca del estado lo que hay en el
momento de la orden: una operación posterior del mismo bloque que escribe sobre el dato señalado deja contenido nuevo
y vivo. El nodo lo limpiaba de su libro, y al recargar le quedaba un dato «borrado» que ninguna orden posterior
retiraba: «hay datos borrados sin una orden que lo justifique», y no arrancaba; tampoco podía servir su copia a un
nodo nuevo. Cualquiera podía provocarlo: basta enviar una escritura sobre el dato mientras la orden se vota.
*Causa de fondo:* dos piezas (núcleo y nodo) con dos ideas distintas de a qué alcanza una orden. *Arreglo:* una
sola regla, escrita en las dos: una orden alcanza a lo escrito ANTES de ella —los bloques anteriores enteros y, en
el suyo, las operaciones que van delante— y a nada más.

**2. La misma regla, en la comprobación de huecos.** Al razonar el arreglo anterior salió su reverso: `unjustified`
daba por justificado cualquier hueco en un dato sobre el que existiera una orden, fuera de cuando fuera. Tras una
orden, un nodo sin stake podía servir una copia sin contenido escrito DESPUÉS de ella (y luego sobrescrito) y pasaba
por buena. Es el fallo de la ronda 25 con otro objeto: justificar con un hecho de otro momento. *Arreglo:* un hueco
lo justifica una orden posterior a él (por la hora que la orden deja anotada, que es la de su bloque; en su mismo
bloque, por su lugar). La batería lleva el ataque.

**3. Menor: una operación de app lenta al proponer dejaba su rastro en el bloque.** La operación se descartaba al
descubrir que tardaba demasiado, cuando ya se habían anotado su número de operación y la comisión apartada. El bloque
propuesto llevaba un resultado que nadie obtenía al validarlo y esa ronda se perdía (con una app lenta a propósito,
una ronda por validador cada diez minutos). Salió porque la batería corría con la máquina cargada. *Causa de fondo:*
«rechazar» no deshacía lo escrito; se daba por hecho que todo rechazo ocurre antes de escribir. *Arreglo:* las
escrituras de cada operación se apuntan con marcha atrás (`Journal`), y el rechazo las deshace todas, sean las que
sean. No cambia el resultado de ningún bloque válido: solo afecta a lo que un nodo propone.

**Cómo puede repetirse.** (a) Una regla de alcance («hasta dónde llega esto») escrita en dos sitios con distinta
granularidad: bloque en uno, operación en otro. (b) Una justificación que mira si algo existe y no cuándo. (c) Un
camino de salida —un rechazo, un error— que deja a medias lo que el camino normal completa. Y la lección de método:
seis rondas de ataque dirigidas no vieron el primero, que es el más grave; una batería generativa con nodos reales lo
vio en una hora. Los caminos de excepción se prueban generando, no eligiendo casos.

## Ronda 31 · Dos auditores sobre el borrado y la poda: la regla aguantó; lo que la rodea, no del todo

Sobre la rama con la batería nueva y sus tres arreglos. Un auditor contra el borrado y la aplicación por acta; otro
contra la poda, la sincronización y la actualización automática.

**Lo que aguantó.** El alcance de una orden (24 combinaciones dirigidas y 12 libros generados con unas 130 órdenes,
claves raras y almacenes compartidos); la comprobación de huecos (unas 50 copias manipuladas, todas rechazadas con su
motivo, y las legítimas aceptadas); la aplicación por acta; la marcha atrás de operaciones rechazadas (321 rechazos
en 200 bloques); la regla de la poda (640 patrones de zips quitados, ninguno aceptado al que le falte algo); 30
apagones a mitad de reescribir un libro de 71 MB; la reparación.

**Qué falló.**

- *Grave, sin stake, anterior a la poda:* de una operación borrada, cinco campos (remitente, servicio, método, número,
  pago) no los cubre ninguna huella. La defensa de la ronda 29 miraba que no hubiera campos de más, no qué había en
  los permitidos: 5 MB en `method` convertían un libro de 14 KB en uno de 15 MB que se guardaba y se propagaba. Y,
  visto al razonar el arreglo con el autor: se podía poner otra wallet como remitente. **Causa de fondo:** se
  guardaban junto a algo firmado unos datos que nada firmado respaldaba, y la comprobación se hizo por nombres de
  campo. **Arreglo:** forma exacta de cada campo; remitente y número contrastados con el acta firmada; y, desde la
  versión 7, los cinco campos dentro del recibo firmado (ADR 0056).
- *Medio, validador minoritario, anterior a la poda:* ejecutar un bloque guardaba sus zips en el núcleo en el acto,
  fuera de las escrituras que se aplican al confirmar. El zip de cada propuesta válida y nunca confirmada se quedaba
  en memoria para siempre, gratis. **Causa de fondo:** una escritura que no pasaba por el mismo camino que las demás.
  **Arreglo:** los zips de un bloque se apuntan con él y entran al confirmarlo.
- *Medio:* la poda empezaba en el primer arranque del programa nuevo y es irreversible: si esa versión fallaba, el
  programa anterior no sabía leer el libro, y la vuelta atrás del lanzador dejaba el nodo parado. **Causa de fondo:**
  un cambio de formato sin un momento acordado. **Arreglo:** la poda empieza con la versión 7, por votación.
- *Condicionado a un cambio de protocolo futuro:* un nodo atrasado con pares podados no se actualiza solo al cruzar
  el cambio. Se deja como límite conocido, con su arreglo de fondo descrito (`PENDIENTES.md`).
- *Menores:* una orden de borrado no alcanzaba al zip de la versión publicada del programa (quedaba en disco en unos
  nodos y en otros no); «las dos últimas versiones» cuenta por bloque, no por operación (el código era coherente, el
  enunciado y la batería no); el acta guardada de un bloque re-ejecutado no la comprobaba nadie hasta que la poda la
  volvía imprescindible. Los tres, arreglados.

**Cómo puede repetirse.** Una comprobación de forma que enumera qué campos se admiten y no qué puede haber dentro.
Un dato guardado «al lado» de lo firmado. Un efecto de ejecutar que no pasa por donde pasan los demás efectos. Y un
cambio irreversible en disco que empieza cuando cada nodo quiere en vez de cuando la red lo acuerda.

## Ronda 32 · La versión 7 y el ensayo del paso real: aguantó; la condición estaba en un lado de la frontera

Dos auditores sobre la versión 7 (ADR 0056). Uno contra la autoría firmada y los cambios del núcleo; otro ensayando,
con el programa publicado y el nuevo, el paso entero de una red como la real.

**Lo que aguantó.** La autoría de una operación borrada en la 7 (92 copias manipuladas en el núcleo, 12 con un
servidor falso contra un nodo real, 6.000 mutaciones al azar de la línea recibida): nadie cambió remitente, servicio,
método, número ni pago. La cuenta de números de operación no rechazó ningún libro honrado (nacidos en la 1 a la 7).
La convivencia en la 6 del programa publicado y el nuevo (1.386 bloques propuestos y validados por turnos, idénticos;
y con nodos reales). El ensayo completo: instalación automática del programa nuevo sin tocar el libro, vuelta atrás,
votación, frontera con operaciones en cola, rezagados, poda (79 MB → 21 MB), 16 apagones durante la primera poda,
nodos nuevos por pares podados y sin podar. Los arreglos de la ronda 31, verificados.

**Qué falló.**

- *Medio-grave, sin stake:* antes de la votación, un par podía servir una copia ya recortada (el zip de una operación
  fallida, o una copia podada entera) y el nodo la incorporaba. Su estado era correcto, pero su libro ya no lo leía
  el programa anterior: sin vuelta atrás, y sin haber votado nadie. **Causa de fondo:** la condición «solo desde la
  7» se puso donde se produce la poda y no en la frontera por la que entra una copia; el propio ADR lo decía. Es el
  primer patrón de la lista de CLAUDE.md, repetido. **Arreglo:** la misma condición al aceptar.
- *Sospecha leída, cerrada:* con plazo 0 la poda podía empezar apoyándose en el último bloque. Ahora «estar en la 7»
  exige un bloque de la 7 con otro encima.
- *Medio, anterior a todo esto, solo en redes con bloques de protocolo 1 y 2:* una operación con un campo de más era
  válida entonces, y el nodo la guardaba y la servía con él: megas que ninguna huella cubre. **Causa de fondo:** el
  ADR 0051 afirmaba que de las operaciones «responde la huella», y de esos campos no. **Arreglo:** de una operación
  se guarda lo que cubre su huella y nada más.
- *Menor, introducido por la 7:* el recibo repetía un nombre de servicio que solo se exigía que fuera texto (32 KB),
  sin que nadie lo pagase. **Arreglo:** desde la 7 el servicio tiene forma de servicio.
- Un documento prometía un aviso que el programa anterior no da; corregido. Y el ADR 0056 afirmaba más de lo que su
  prueba hacía; corregido.

**Cómo puede repetirse.** Atar una regla a una versión (o a cualquier condición) en el sitio que hace la cosa y no
en todos los sitios por los que la cosa puede llegar hecha. Copiar a un sitio firmado un dato cuya forma nunca se
exigió. Y escribir en un ADR «en cada…» cuando la prueba dice «en los seis primeros».

## Ronda 33 · Confirmación que no confirmó del todo: el margen era un ajuste, y la cola solo pasaba por su puerta una vez

Dos auditores nuevos. El ensayo del paso real salió limpio otra vez (83 MB → 21 MB, 12 nodos iguales; 132 copias
recortadas rechazadas antes de la 7; seis reparaciones con bifurcación real; actas dañadas a mano repuestas; varias
versiones de una app en un bloque). La batería generativa, con 156 libros más en el núcleo y 18 con nodos reales,
limpia. Dos hallazgos, los dos en lo añadido en la ronda 32.

- *Grave pero dormido (se demostró con una versión 8 simulada):* «estar en la 7» se leía de `root/protocol`, que dice
  cuándo empezó la versión VIGENTE. Con una versión 8, durante su primer bloque, un libro honrado y podado se
  rechazaba: los nodos no arrancaban ni podían sincronizar hasta que saliera otro bloque, y la red no produce bloques
  en reposo. **Causa de fondo:** leer de un dato una propiedad que nadie garantiza; y el margen de un bloque añadido
  en la ronda 32 era un número puesto sobre esa lectura, justo lo que la regla principal dice que no se haga.
  **Arreglo:** el hecho se anota donde ocurre: la cuenta de los zips registra, al verlo pasar, el primer bloque de la
  versión en que se poda, y no cambia.
- *Medio-alto, usuario normal, en el momento del paso:* la regla nueva de la 7 (el servicio tiene forma de servicio)
  deja sin validez operaciones ya admitidas. El nodo que propone las descarta; los demás se las quedaban para siempre.
  Enviando muchas justo antes de la hora se llenaba gratis la cola de un nodo, que dejaba de admitir operaciones.
  **Causa de fondo:** una puerta que solo se pasa al entrar, con las reglas de ese instante. **Arreglo:** la cola
  vuelve a pasar entera por esa misma puerta cuando cambia la versión que regirá en el bloque siguiente.
- *Menor:* una reescritura del libro que fallaba por disco lleno dejaba su fichero a medias ocupando lo que quedaba;
  y tras incorporar un tramo, limpiar y podar iban antes de recolocar el consenso. Arreglados.

**Cómo puede repetirse.** Una condición sobre el pasado («ya ocurrió X») leída de un registro que describe el
presente. Un arreglo que añade un margen. Una regla nueva que invalida algo ya aceptado, sin volver a pasar lo
aceptado por la puerta. La pregunta que faltó al añadir la regla del servicio: ¿qué pasa con lo que ya estaba dentro?

## Ronda 34 · Lo de la 33 aguantó; con el disco lleno, guardar un bloque se quedaba a medias (anterior a todo, en lo publicado)

Dos auditores. Uno contra los arreglos de la 33 y los arranques; otro, el ensayo completo del paso real por tercera
vez. El ensayo, limpio (10 nodos iguales, unos 150 arranques sin un fallo, 108 copias recortadas rechazadas, 8
reparaciones con bifurcación real, un validador sin actualizar al llegar la hora, una propuesta de reglas abierta
durante la poda). La batería, con 124 libros más en el núcleo y 13 con nodos reales, limpia. `since`/`prunes`
(1.217 copias contra un oráculo, la versión 8 simulada) y la revisión de la cola, sin fallo.

**Qué falló (ADR 0057).** Se pidió expresamente provocar fallos de escritura, y con un disco lleno de verdad:

- *Grave condicionado:* guardar un bloque eran varios pasos que podían lanzar, y quien atendía los mensajes de otros
  nodos trataba cualquier fallo como «mensaje mal formado». El mismo bloque se confirmaba dos veces: línea repetida
  en el libro, turno de proponer descuadrado, el nodo sin firmar y sin avisar, y sin poder arrancar después. El caso
  más probable, una orden de borrado, que reescribe el libro en todos los nodos a la vez.
- *Medio:* una limpieza de borrado fallida al ponerse al día no se reintentaba; el contenido seguía en disco y se
  servía a otros nodos.
- *Menores:* la revisión de la cola quitaba una operación y dejaba sin sitio a las que esa wallet tenía detrás hasta
  el bloque siguiente (dos condiciones, dos sitios que las restablecían); un temporal huérfano no se retiraba al
  arrancar; una escritura corta en el libro no se detectaba.

**La causa de fondo.** Una operación con varios efectos sin una única salida para el fallo: cada llamador decidía,
y uno decidía ignorar. Y dentro de «guardar» había trabajo que no era guardar (reescribir el libro entero), con sus
propios motivos para fallar. **Arreglo:** una sola salida (parar y decirlo), el libro antes que el estado, y limpiar
y podar fuera, como obligaciones que se apuntan y se reintentan.

**Y un fallo mío, cazado antes de salir.** El arreglo de la cola de la ronda 33 usaba una variable antes de
declararla en el camino de carga: un nodo con libro ya escrito no arrancaba. Lo vio `test/poda.js`. La prueba que
escribí para ese arreglo (`test/cola.js`) arrancaba siempre con el libro vacío.

**Cómo puede repetirse.** Un `catch` que da nombre a lo que espera («mensaje mal formado») y se traga lo demás.
Una función que hace varias cosas con efectos y deja que cada llamador trate su fallo. Un cambio probado solo desde
el estado inicial. Y, de método: los fallos de disco no los encuentra nadie que no los provoque.

## Ronda 35 · El arreglo de la 34 aguantó por dentro y falló por los bordes: dos de los fallos los puse yo

Un auditor inyectando fallos de escritura en cada punto; otro con una red viva de cuatro validadores bajo carga
(4.975 bloques, 11.426 operaciones, unas 40 caídas provocadas, seis órdenes de borrado) y el ensayo del paso real
por cuarta vez. La red viva y el ensayo, limpios: ni una línea repetida, ni un nodo que deje de firmar sin causa, ni
una discrepancia entre libros. La convivencia con el programa publicado, 2.200 bloques idénticos.

**Qué falló.**

- *Grave, sin stake, introducido en la ronda 34:* «cualquier fallo al guardar detiene el nodo» incluía pasar un zip
  a disco, que necesita un descriptor libre. Con conexiones vacías a los dos puertos de un nodo con HTTPS propio se
  agotaban todos, y la siguiente publicación de app lo apagaba. **Causa de fondo:** una regla de parada sin
  preguntarse quién más puede provocar lo que la dispara (punto 3 de la regla principal: «un cambio que relaja o
  endurece algo exige preguntarse quién más puede usar ahora esa puerta»).
- *Grave, por disco lleno, anterior:* el registro de firmas daba por apuntado un voto escrito a medias. Doble firma
  y red parada, con un disco lleno de verdad (1 de 57 llenados). **Causa de fondo:** la escritura corta se arregló
  en la ronda 34 donde se vio y no en cada sitio que no puede quedar a medias. Es el primer patrón de la lista, y
  la segunda vez en tres rondas.
- *Medio-alto, introducido en la ronda 34:* la parada salía con el código de «programa roto»; el lanzador marcaba
  la versión nueva como fallida y volvía a la anterior, que con el disco lleno se estropea. Lo vieron los dos
  auditores por separado. **Causa de fondo:** se cambió lo que hace un proceso sin mirar quién interpreta su salida,
  y ese alguien (el lanzador) es la pieza que no se actualiza sola.
- *Medios, anteriores:* la reescritura del libro tampoco comprobaba la escritura corta; y un fallo al quitar una
  marca tras incorporar un tramo dejaba a un validador en marcha, al día y sin firmar.

**Arreglo (ADR 0057, revisión).** Una función de escritura para todo lo que no puede quedar a medias. Detenerse solo
por lo imprescindible (la línea del libro y el apunte del voto, en ficheros ya abiertos). Parar con el código que el
lanzador publicado ya entiende.

**Lo que queda como límite.** Si más de dos tercios no pueden guardar un mismo bloque y el único que lo guardó no
está al volver, ese bloque se pierde: es el límite del compromiso no guardado en disco, ya escrito.

**Cómo puede repetirse.** Arreglar en un sitio lo que es de una clase. Endurecer una regla («ante la duda, parar»)
sin mirar si alguien de fuera puede sembrar la duda. Cambiar un código de salida, un mensaje o un formato que lee
otro programa que no se despliega a la vez. Y, de método: desde la ronda 32 la lógica de la poda, del borrado y de
la versión 7 no ha dado un solo fallo; lo que sale es lo que hace el nodo cuando el sistema le falla, que nunca se
había atacado. Cada arreglo ahí necesita su propia ronda.

## Ronda 36 · Tres afirmaciones del ADR 0057 que no eran del todo ciertas

La doble firma por disco lleno ya no sale (14 llenados de un disco real). El apagado con conexiones vacías, tampoco.
Red viva de cuatro validadores, 4.002 bloques con 14 órdenes de borrado y 56 reescrituras del libro: sin un defecto,
con los descriptores de cada nodo clavados en 25–27. Tres validadores en un mismo disco, 22 llenados reales: 0
bloques distintos, 0 dobles firmas. El ensayo del paso real, limpio por quinta vez.

**Qué falló: lo que el ADR decía y el código no hacía del todo.**

- *Grave, sin stake (1 de 4 intentos, con límite de 4096 descriptores):* «la línea del libro va a un fichero ya
  abierto» no valía para el primer bloque tras arrancar; y «el tope de conexiones es del nodo entero» no contaba las
  salientes. Un extraño registrado como 59 pares que no contestan, más conexiones vacías, detuvo a un validador
  recién reiniciado.
- *Grave condicionado, anterior:* «detenerse no culpa a la versión» valía en marcha y no al arrancar. Con el disco
  aún lleno al reiniciar, el lanzador marcó como fallida una versión buena (5 de 12 rearranques con tres nodos en un
  disco). Lo vieron los dos auditores.
- *Medio, anterior:* sin descriptores, el hilo de las apps no arranca y se tomaba por «operación lenta».

**Causa de fondo.** Las tres veces, una regla enunciada en general y puesta en un sitio: en la escritura y no en la
apertura; en las conexiones que llegan y no en las que salen; en la parada en marcha y no en la del arranque. Es
«poner el control donde se vio el fallo y no en la frontera» por tercera ronda seguida en la misma pieza.

**Cómo puede repetirse.** Escribir en un ADR una frase universal («ya está abierto», «del nodo entero», «no culpa a
la versión») sin recorrer todos los sitios a los que alcanza. La prueba de una frase así no es el caso que la
motivó: es buscar el caso que la desmiente.

### Fuera de ronda · el arreglo de la 36 descartaba votos, y se retiró (lo encontró `npm test`, no un auditor)

- **Qué falló.** El tope de conexiones salientes (dos en curso por par) descartaba lo que no cabía. El consenso
  repite sus mensajes en ráfaga: de tres, el tercero —el precommit de quien propone— no se repetía nunca.
- **Por qué pasó.** Un arreglo de «agotamiento» escrito mirando solo al atacante: se midió lo que cuesta un par que
  no contesta y no lo que pierde un par honrado. Y la frase «se volverá a anunciar» no tenía una prueba con ese
  enunciado (patrón ya listado en CLAUDE.md).
- **Qué se hizo.** Dos intentos de rehacerlo (cola por par; carril propio para los votos) siguieron rompiendo
  pruebas de red. Se retiró entero: el envío entre nodos es el de lo publicado, y el ataque original (anterior,
  de disponibilidad, solo demostrado con pocos descriptores) queda como límite conocido. ADR 0057, última revisión.
- **Cómo puede repetirse.** Todo límite que *descarta* necesita que alguien demuestre quién reintenta y que ese
  reintento no pasa por el mismo límite en las mismas condiciones. Y un arreglo de una pieza central metido en el
  lote de otra cosa: si hay que rehacerlo dos veces, no es de ese lote.

## Ronda 37 · Lo que se publica aguantó; lo más serio era anterior y estaba en el consenso

Dos auditores sobre `daaedbf` (poda, borrado, versión 7, ADR 0057 sin el tope de salientes).

- *Aguantó:* el plan entero 6 → votar la 7 → podar, con 24 apagones durante la primera poda, nodos nuevos desde
  cero por pares podados, 20 vueltas de carga con apagones de validadores, fallos de disco inyectados con el
  lanzador, 31 copias manipuladas contra un nodo real y la convivencia de los dos núcleos en la 6 (134
  comprobaciones). El envío entre nodos es idéntico al publicado.
- *Grave condicionado, del lote:* el programa nuevo rechaza libros que el publicado limpió «de más» tras una orden
  de borrado. **Por qué pasó:** se endureció la regla con que se lee una copia sin pasar por ella lo que el
  programa anterior ya había podido dejar en disco, y sin atarla a una versión de protocolo. Es la lección de la
  ronda 33 (una regla nueva que invalida algo ya aceptado) aplicada al libro en vez de a la cola. **Cómo puede
  repetirse:** todo cambio en «qué libro vale» necesita la prueba «un libro escrito por el programa anterior, en
  el caso que el cambio corrige, arranca con el nuevo». Queda como límite con regla operativa (PENDIENTES_MEDIO).
- *Grave condicionado, anterior (publicado):* el registro de firmas solo recuerda la altura en curso; un validador
  cuyo libro retrocede vuelve a firmar alturas ya firmadas. Demostrado con multa a un validador honrado y con una
  bifurcación permanente con un nodo dominante. **Por qué se pudo abusar:** el control estaba donde se vio el fallo
  (`votes.mute` tras una reparación) y no en la frontera (`guard`); y el libro no se asegura en disco y el voto sí.
  **Cómo puede repetirse:** cualquier registro «de la altura en curso» que proteja algo irreversible tiene que ser
  monótono. No se arregla en este lote: va a PENDIENTES_URGENTE, solo y con su ronda.
- *Corrección propia:* se había anotado que «instalar una versión ocupa el hilo del nodo»; es falso (proceso
  aparte). Era una explicación sin prueba para un fallo de la prueba de actualización cuya causa era el tope
  retirado: con la prueba en su forma estricta, 3 de 3.

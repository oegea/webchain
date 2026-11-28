# 0053 · El paso a una versión de protocolo depende solo de la hora, con dos plazos votables (protocolo 6)

**Estado:** vigente; **pendiente de su ronda de ataque**. Corrige [0040](0040-version-de-protocolo.md),
[0041](0041-protocolo-2-proponente-y-nodos-apartados.md) (altura **y** hora) y
[0042](0042-nada-coercitivo-cesion-por-tramos.md) (versión urgente), que llevan su «Revisión».
**Riesgo asumido por el autor durante la fase de red pequeña:** los plazos pueden valer 0 (ver «Riesgos asumidos»).

## Contexto

Un cambio de versión de protocolo aprobado entraba en vigor cuando se cumplían **dos** condiciones: una altura
votada en la propuesta (como mínimo 20 bloques después de proponerla) y una hora (un día desde la aprobación, o una
hora si era urgente). Pero la red no produce bloques vacíos en reposo. El autor lo vio en uso real: en una red sin
actividad la altura no avanza, y la versión aprobada no entraba nunca hasta que alguien fabricaba unas treinta
operaciones. Mientras tanto, la web apagaba el botón de proponer reglas y web sin decir qué faltaba. Y el plazo no
era configurable.

**Causa de fondo.** No es un caso suelto, es de diseño: la entrada en vigor dependía de dos relojes, y uno de ellos
(la altura) mide la *actividad* de la red, no el tiempo. El ADR 0040 ya lo anotaba como límite («con poca actividad,
el bloque acordado puede tardar en llegar») y el 0041 añadió la hora justo por el defecto contrario (con mucha
actividad la altura llegaba demasiado pronto). Con la hora ya dentro, la altura no aportaba nada: quien quiere
adelantarla fabrica bloques, y en reposo nadie la alcanza. Subir o bajar el margen de 20 bloques sería el arreglo
«de número» que la regla principal del proyecto descarta.

**Por qué no se vio.** Ninguna prueba hacía un cambio de protocolo completo en una red en reposo: las de reglas
fabricaban los bloques con un bucle, y la de red real aprobaba la versión para «un bloque lejano» y la anulaba.

## Decisión

**1. Solo cuenta la hora.** Desde la versión 6, una versión aprobada entra en vigor en **el primer bloque cuya hora
alcanza la hora anotada al aprobarla**. Desaparece el margen en bloques y la propuesta deja de llevar altura.

**2. Cómo se hace: las reglas anotan como altura la del bloque siguiente; el núcleo no cambia.** El núcleo decide
con qué versión ejecuta un bloque con una sola comprobación (`protocolAt`): altura del bloque ≥ `next.height` **y**
hora del bloque ≥ `next.notBefore`, leídas del registro `protocol_next` que escriben las reglas. Esa comprobación,
y su gemela en el mantenimiento de las reglas (`_tick`), **no se tocan**. Lo que cambia es qué anotan las reglas al
aprobar (`root/logic/governance.js`), según la versión que rige en ese bloque:

| Rige | Forma de la propuesta | `height` anotada | `notBefore` anotada |
| --- | --- | --- | --- |
| hasta la 5 | `{ version, height[, urgent] }` (forma laxa, como estaba) | la votada (≥ bloque + 20) | hora del bloque + 24 h (1 h si urgente) |
| desde la 6 | exactamente `{ version }` o `{ version, urgent: true }` | bloque que aprueba + 1 | hora del bloque + el ajuste (ver 3) |

Con `height` = bloque siguiente, la condición de altura se cumple siempre, y manda la hora. Se eligió esto frente a
que el núcleo ignore la altura desde la 6 porque así **proponer = validar = recargar por construcción**: no hay
ninguna rama nueva en la pieza que decide la versión de cada bloque, ni dos copias de una condición que mantener
iguales; el registro conserva su forma (`{ version, height, notBefore, case }`), y un libro anterior da lo mismo
porque el código que lo interpreta es el mismo. La altura anotada no es un adorno: dice algo cierto (ver 5).

**3. El plazo son dos ajustes votables**, del grupo de gobierno, en horas enteras:

| Ajuste | De fábrica | Mínimo | Máximo | Para |
| --- | --- | --- | --- | --- |
| `protocolHours` | 24 | 0 | 720 | una versión normal (más de 2/3) |
| `protocolUrgentHours` | 1 | 0 | 720 | una versión propuesta como urgente (80 %) |

Se conserva la distinción normal/urgente que ya existía (decisión del autor); cada una toma su plazo de su ajuste.
El máximo, 30 días, es el mismo que el del plazo de instalación de la cartera publicadora (0047): más no deja a la
red sin salida, porque el plazo se vuelve a votar y una versión pendiente se anula.

**No se exige que el urgente sea menor o igual que el normal.** Cada propuesta toma su ajuste tal cual. Una
restricción entre dos ajustes haría que la validez de una votación dependiera del orden en que se votan: con los
valores de fábrica, bajar el normal a 0 (lo primero que hará una red pequeña) fallaría mientras el urgente siguiera
en 1. Si alguien vota un urgente mayor que el normal, el urgente simplemente deja de tener sentido; no rompe nada.

**4. Por versión de protocolo (`K.PROTOCOL = 6`).** La versión 6 **no cambia ningún cálculo del núcleo**. Es el
número que hace del cambio de régimen un paso votado, simultáneo y visible:

- Por debajo de la 6 todo da exactamente lo mismo: los ajustes nuevos **no existen** (las reglas no los incorporan
  hasta que rige la 6: `PARAM_SINCE` en `system.js`; proponer cambiarlos da `unknown_param`), la propuesta lleva
  altura con su margen, y los plazos son 24 h y 1 h fijos. Vale también si la red adopta estas reglas *antes* que la
  versión: en la 5 se comportan como las de antes, operación a operación (probado contra las reglas de la 5).
- Desde la 6, **con las reglas que la conocen**, rige lo nuevo. Los dos ajustes aparecen en el mismo bloque en que
  coinciden por primera vez la versión 6 y estas reglas.
- Un nodo con software anterior se detiene al llegar la 6, no bifurca (es el mecanismo de siempre). Un ajuste nuevo
  solo lo conoce el software nuevo: su API, su línea de órdenes y su copia de los límites.

Con franqueza: las reglas corren en el sandbox igual en cualquier software, así que un nodo antiguo *calcularía* lo
mismo. Lo que la versión garantiza es que no quede en la red un nodo que no sabe que el régimen ha cambiado (ni lo
enseña ni lo acepta por su línea de órdenes), y que el cambio no dependa de qué reglas haya adoptado cada red.

**5. El bloque exacto.** La versión de un bloque se decide **antes** de ejecutar su primera operación, con el
estado que dejó el bloque anterior y la hora del propio bloque. Por eso una versión **nunca rige en el mismo bloque
que la aprueba**: como pronto, en el siguiente (eso es lo que dice la altura anotada). Y:

- **Con plazo 0**, `notBefore` es la hora del bloque que aprueba; la hora de un bloque es siempre posterior a la del
  anterior; luego rige **en el bloque siguiente al que la aprueba, sea cual sea su hora**. Determinista.
- **Con plazo H**, rige en el primer bloque cuya hora es ≥ hora de aprobación + H.
- **Con la red en reposo** no hay que fabricar nada. Cumplida la hora, el siguiente bloque que exista (el de la
  primera operación que alguien envíe, por la razón que sea) ya se ejecuta con la versión nueva, y el nodo ya la da
  por vigente (`status.protocol.version`, la cola de operaciones y la web usan la versión «del próximo bloque»). Lo
  único que espera a ese bloque es la anotación en el libro (`protocol` ← `protocol_next`), que no decide nada.

**6. Votar el plazo con una versión pendiente no la toca.** El plazo se lee **al aprobar** y queda anotado en
`notBefore`. Cambiar después el ajuste solo vale para las siguientes. Es lo más simple y lo más seguro: una vez
aprobada, la fecha de una versión es un dato fijo que todos pueden leer, y nada que no sea anularla la mueve. Quien
quiera otra fecha para la pendiente la anula y la vuelve a proponer: dos votaciones con la misma mayoría que hizo
falta para aprobarla.

**7. Web y línea de órdenes.**

- Gobierno enseña un aviso con lo que falta **exactamente**: solo la hora (y cuál es), o —con la regla anterior, que
  sigue rigiendo en el paso de la 5 a la 6— el bloque que hay que alcanzar, por cuál va la red y cuántos faltan, y
  que en reposo ese bloque no llega hasta que alguien envíe operaciones; o que ya rige y se anotará con el próximo
  bloque. Y junto al botón de reglas y web, por qué está apagado (`root/offers.js`: `protocolPending`).
- El diálogo de proponer y `webchain propose protocol <versión>` no piden bloque cuando rige la regla nueva
  (versión 6 **y** reglas con el ajuste: `protocolRule`). La orden con un bloque de más se rechaza con su
  explicación, sin enviar nada: no se descarta el dato en silencio.
- La pestaña de ajustes muestra los dos plazos con su ayuda (salen del registro `params_meta`, como todos).

## Seguridad

**Quitar la altura no abre nada.** La hora que cuenta es **la del bloque**, no la del reloj de quien propone: cada
validador la comprueba al votar (`validate`): posterior a la del bloque anterior, no más de `MAX_CLOCK_DRIFT` (10 s)
por delante de su propio reloj y no más de `MAX_BLOCK_AGE` (120 s) por detrás. Un bloque fechado en la hora de
entrada antes de tiempo no reúne 2/3 de firmas. Quien propone un bloque puede, como mucho:

- **adelantar** la entrada lo que los relojes honrados le toleren: 10 s;
- **retrasarla** un bloque (fechando el suyo hasta 120 s atrás, o no proponiendo): el siguiente proponente, o el
  siguiente bloque, la aplica. No puede impedirla.

La altura no protegía de nada de esto: cualquiera la adelantaba enviando operaciones, y lo único que conseguía en
una red tranquila era que la versión no entrase. El margen de 20 bloques tampoco daba tiempo a nadie (20 bloques son
segundos con actividad): el tiempo para reaccionar lo da la hora, y sigue ahí.

**Nadie sin la mayoría puede adelantar ni retrasar la entrada en vigor.** Las únicas tres formas de mover la fecha
de una versión son votaciones: aprobarla (más de 2/3; 80 % si es urgente), anularla (más de 2/3) y cambiar el plazo
(más de 2/3, y no afecta a la ya aprobada). Probado con un 23 % del stake: ni aprueba, ni anula, ni cambia el plazo.

**La forma exacta.** Desde la 6, una propuesta `protocol` con una altura, con `urgent` que no sea exactamente
`true`, o con cualquier otro campo, se rechaza (`bad_protocol`) en vez de ignorar lo que sobra: quien crea haber
fijado un bloque tiene que enterarse de que no rige. Antes de la 6 se sigue aceptando la forma laxa de siempre: un
libro anterior tiene que dar lo mismo.

**Un cambio que relaja: ¿quién más puede usar la puerta?** Antes, acortar el plazo por debajo de un día exigía el
80 % (la variante urgente). Ahora más de 2/3 pueden votar `protocolHours = 0` y después una versión normal. El 80 %
de la urgente deja de ser la única vía rápida: es una vía rápida *sin tocar el plazo de las demás*. No es una
barrera nueva que se pierda: más de 2/3 ya podían sustituir las reglas enteras en el acto (`upgrade`), incluidas
las de este mecanismo. Se anota para que no se lea «urgente = 80 %» como una garantía que no es.

## Riesgos asumidos

Como el plazo 0 de la actualización automática ([0047](0047-actualizacion-automatica-del-software.md)), se anotan
como asumidos por el autor para la fase de red pequeña, no como resueltos:

- **Con plazo 0 no hay tiempo para anular.** Una versión aprobada por error rige en el bloque siguiente. La
  anulación (`cancel`) llega tarde por definición: el primer bloque en que podría entrar ya se ejecuta con la versión
  nueva y la propuesta falla (`bad_protocol`: no hay nada pendiente). No hay vuelta atrás automática: revertir es
  publicar software y aprobar otra versión.
- **Con plazo 0, un nodo sin actualizar se detiene en el acto**, sin el día de aviso. Si más de un tercio del stake
  está en nodos sin el programa nuevo, **la red se para** hasta que se actualicen.
- **Con plazo 0, aprobar una versión que ningún programa conoce detiene la red entera**, y solo se recupera
  publicando un programa que la declare. Con 24 h había un día para anularla. Las reglas no saben qué versiones
  entiende el software (no pueden: es un dato de cada máquina); la web lo avisa antes de proponer, y nada más.
- Tiene sentido mientras los nodos son del autor y de personas con quienes habla, y se actualizan solos y a la vez.
  El valor de fábrica sigue siendo 24 h: el plazo 0 hay que votarlo.

## Alternativas descartadas

- **Bajar el margen de 20 bloques, o producir bloques vacíos cada cierto tiempo.** Lo primero es un número; lo
  segundo es un mecanismo nuevo en el consenso (y hay *freeze*) para mantener viva una condición que no aporta nada.
- **Que el núcleo ignore `next.height` desde la 6.** Más explícito, pero toca `protocolAt` y obliga a mantener
  igual su gemela de las reglas. Con la altura = bloque siguiente no hay nada que mantener igual.
- **Un solo ajuste y retirar `urgent`.** Era la primera idea (un único plazo votable lo hace innecesario); el autor
  decidió conservar las dos variantes, cada una con su plazo.
- **Exigir urgente ≤ normal.** Descartado arriba (punto 3).
- **Aplicar el plazo nuevo a la versión pendiente.** Haría que una votación de ajustes moviera la fecha de otra
  decisión ya tomada; con el plazo a 0, la activaría en el acto sin que nadie hubiera votado eso.
- **Hacerlo solo con las reglas (`upgrade`), sin versión.** Posible técnicamente; se descarta por el punto 4.

## Consecuencias

- **El paso de la 5 a la 6 se hace todavía con la regla anterior**: hay que proponerlo con un bloque (≥ 20 por
  delante), esperar un día (o una hora, urgente, con el 80 %) y que la red llegue a ese bloque, enviando operaciones
  si está en reposo. Es la última vez. Después hay que aprobar las reglas nuevas (`upgrade`) para que la regla nueva
  y los ajustes existan; hasta entonces, en la 6 con las reglas de antes, sigue rigiendo la anterior.
- **La app del Ledger no cambia.** `propose` muestra los datos de la propuesta tal cual (tipo `proposal`); la forma
  sin altura y los ajustes nuevos pasan por la misma tabla (`test/ledger-tabla.js`). No hace falta versión nueva.
- **Límite conocido:** `status.params` enseña 24 y 1 en una red donde los ajustes aún no existen (es el valor de
  fábrica que da el núcleo para lo que no está en el estado). En la 5 coincide con lo que rige; en la 6 con reglas
  antiguas, también. La pestaña de ajustes solo los lista cuando existen.
- **Límite conocido:** el aviso «ya rige; se anotará con el próximo bloque» dura lo que dure el reposo. Una
  propuesta de anulación enviada en ese intervalo falla pagando su comisión; la web deja de ofrecerla.

## Pruebas

- `test/root.js`, «Versión 6»: una red en la 5 con sus reglas de entonces pasa a la 6 con la regla anterior (y se
  fija el fallo: en reposo no entraba nunca); recibe los ajustes; 22 formas de propuesta rechazadas; en reposo basta
  la hora; votar el plazo no toca la pendiente; plazo 0 → bloque siguiente, nunca el mismo, y anular llega tarde; el
  nodo que no la conoce se detiene; urgente con su ajuste; el libro 5→6→7 se recarga idéntico; reglas nuevas en la 5
  = reglas de la 5, bloque a bloque; con un 23 % nada se mueve; un bloque fechado en la hora de entrada no es válido.
  (La «versión 7» se simula subiendo `K.PROTOCOL` en la prueba: no cambia nada en el núcleo.)
- `test/unit.js`: lo que enseña la web (`protocolPending`, `protocolRule`).
- `test/protocolo.js` (red real de 4 nodos, en `npm test`): con plazo 0 y la red en reposo, la versión rige sin
  fabricar ninguna operación; la primera que llega va en el bloque siguiente con la versión nueva; el nodo con el
  programa anterior se detiene sin bifurcar y, al actualizarse, alcanza a la red; el libro se recarga.
- `test/browser.js`: el aviso (solo la hora; y, con un estado servido a la página, el caso de los bloques que
  faltan), el botón apagado con su porqué, el diálogo sin bloque y los ajustes.
- Fuera de la batería, una vez: un mismo libro determinista de 166 bloques (versiones 1→5, con una urgente y una
  anulada) ejecutado con el núcleo anterior a este cambio y con el actual da la misma huella de resultados y de
  estado.

## Revisión (ronda 24)

La ronda de ataque de este cambio no encontró nada grave. Corrige una cifra de este documento: quien propone un
bloque no adelanta la entrada en vigor «como mucho 10 segundos» sino unos 130, porque puede fechar hasta dos minutos
atrás (`MAX_BLOCK_AGE`) el bloque que aprueba, y el plazo se cuenta desde esa hora. Con plazos de horas no cambia
nada; con plazo 0 no hay nada que adelantar.

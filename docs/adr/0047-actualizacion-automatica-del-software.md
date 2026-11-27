# 0047 · El software del nodo se actualiza solo, desde el registro, por una cartera que el stake autoriza

**Estado:** vigente. **Riesgo asumido por el autor durante la fase de red pequeña** (ver «Riesgos asumidos»).

## Contexto

Las reglas de la red y su web (el servicio root) ya se actualizan por votación: viajan en el registro y cada nodo las
aplica. El **software del nodo** (núcleo, consenso, red) no: cada operador tenía que bajarlo a mano y reiniciar. Si
una versión trae un protocolo nuevo, el nodo que no se actualiza se para.

Eso frena justo lo que el proyecto necesita ahora: que alguien pueda aceptar tener un nodo sin comprometerse a
mantenerlo. El autor lo pidió así: que el nodo se actualice solo, sin depender de GitHub como fuente (dependería de
quien controle esa cuenta), sino del propio registro; y que mientras la red sea pequeña haya una vía de publicación
continua, que el stake pueda retirar cuando quiera.

## Decisión

**1. El stake autoriza a una cartera publicadora; no vota cada versión.** Una propuesta de gobierno de tipo
`publisher`, aprobada por más de 2/3 como cualquier cambio de reglas, fija la cartera que puede publicar versiones
del software y el plazo de instalación: `{ wallet, delayHours }`. Con `wallet: null` se retira la autorización.
Sin cartera autorizada no hay actualización automática: nadie puede publicar.

- La cartera publicadora no necesita stake: solo saldo para pagar lo que publica. Está pensada para vivir como
  secreto de un sistema de integración continua.
- Aprobar o retirar la autorización sí exige stake, y se puede firmar con un Ledger.

**2. Una versión es un zip en el registro más una operación que lo señala.** No hace falta tocar el núcleo:

- La cartera publicadora publica el zip del software como una app suya (`deploy`, que ya existe: el núcleo comprueba
  huella y tamaño y el zip queda en todos los nodos).
- Después ejecuta `release { service, version }`. Las reglas comprueban que quien firma es la cartera autorizada y
  que la app es suya, y guardan `release = { codeHash, size, version, by, time, n }`.
- El zip lleva el código tal como está en el repositorio (sin `node_modules`, pruebas, documentación ni la app del
  Ledger) y el fichero que fija cada dependencia con su huella (`package-lock.json`). Pesa unos pocos MB; las
  dependencias pesarían cinco veces más.

**3. Cada nodo decide si se actualiza solo.** Ajuste del nodo `autoUpdate` (encendido por defecto; se apaga con
`webchain autoupdate off`). Un nodo con el ajuste encendido instala una versión cuando se cumple TODO esto, leído
del estado que él mismo ha validado (no de lo que le diga otro nodo):

- hay `release`, y quien la firmó (`by`) sigue siendo hoy la cartera autorizada (retirar la autorización cancela lo
  publicado y aún no instalado);
- se publicó bajo la autorización vigente, no antes (volver a autorizar a la misma cartera no resucita lo que publicó
  antes; cambiar el plazo también cancela lo pendiente, y se vuelve a publicar);
- su versión es mayor que la que el nodo ejecuta (no se retrocede);
- ha pasado el plazo `delayHours` desde que se publicó, medido con la hora de los bloques;
- el nodo no la ha marcado ya como fallida.

**4. Instalar no toca el programa en marcha ni la copia desde la que se arrancó.** Las versiones se instalan dentro
del directorio del nodo, cada una en su carpeta (`<dir>/software/<huella>/`):

1. se leen los bytes del zip del almacén del nodo y se comprueba su huella contra la del estado;
2. se desempaqueta en una carpeta temporal, rechazando rutas que salgan de ella;
3. dependencias: si el fichero que las fija es idéntico al de la versión en marcha, se reutilizan las suyas; si no,
   se instalan con `npm ci --omit=dev --ignore-scripts`, que comprueba cada paquete contra su huella y no ejecuta
   guiones de instalación;
4. se comprueba que la versión nueva arranca lo mínimo (su propia orden de ayuda termina bien y dice la versión
   esperada);
5. se apunta como vigente (`<dir>/software/current.json`, escrito de una vez, recordando la anterior);
6. el nodo espera un tiempo al azar (para que no reinicien todos a la vez) y termina con un código de salida propio.

**5. Un lanzador pequeño arranca la versión vigente y la relanza.** `webchain start` pasa a ser ese lanzador: no es
el nodo, sino quien lo ejecuta como proceso hijo.

- Arranca la versión instalada vigente si es más nueva que el programa desde el que se lanza; si no, este.
- Si el hijo termina pidiendo «reinicia» (versión nueva instalada, o la reparación de rama que ya existía), lo
  relanza. Si termina bien o por una parada pedida, el lanzador termina.
- **Vuelta atrás:** si una versión instalada termina mal tres veces seguidas a poco de arrancar, el lanzador la
  marca como fallida, vuelve a la anterior y sigue. Un nodo no reinstala una versión que marcó como fallida.
- La contraseña de las claves la tiene el lanzador en memoria y se la pasa al hijo por una tubería en cada arranque.
- El lanzador es la única pieza que no se actualiza sola: cambia cuando el operador actualiza a mano.

**6. La versión se genera sola y se publica con cada cambio en la rama principal.** Decisión del autor: nadie
numera versiones a mano.

- La versión es `mayor.menor.N`: `mayor.menor` salen de `package.json` y `N` es el número de commits de la rama.
  Siempre crece. Se sella dentro del zip al publicarlo.
- Un nodo arrancado desde una copia de git calcula su versión igual, para que una actualización hecha a mano no
  quede por detrás de una instalada automáticamente.
- La publicación la hace una acción del repositorio en cada cambio de la rama principal, **solo si** están definidos
  la variable `MAINNET_ENTRY_POINT` (nodo de entrada) y el secreto `PUBLISH_WALLET_PRIVATE_KEY` (clave de la cartera
  publicadora). Si falta cualquiera, termina bien sin publicar: un fork o un repositorio sin configurar no publica
  ni falla.

**7. Lo que ya protegía sigue igual.** Un nodo con el ajuste apagado, o en una red sin cartera autorizada, se
comporta como antes: se actualiza a mano, y se para si la red adopta un protocolo que no conoce. Un cambio de
protocolo sigue necesitando su propia votación y su altura de activación; la versión del software que lo entiende
se publica antes.

## Riesgos asumidos

Se anotan como asumidos por el autor para la fase de red pequeña, no como resueltos:

- **Quien controle la cartera publicadora ejecuta código en todos los nodos que se actualizan solos**, con los
  permisos del usuario que ejecuta el nodo, y por tanto puede leer la clave de cada nodo. Hasta ahora, 2/3 del stake
  podían romper la red pero no ejecutar nada en la máquina de un operador. Es el mayor poder que existe en el
  proyecto y cabe en un secreto de un servicio externo.
- **Todo lo que entra en la rama principal se ejecuta en todos los nodos en minutos**, sin revisión intermedia:
  publicación en cada cambio y plazo 0. Un error, o un cambio malicioso que llegue a esa rama, es una versión.
- **El plazo por defecto es 0**: una versión publicada se instala en cuanto el nodo la ve. Retirar la autorización
  no deshace lo ya instalado. Con un plazo mayor que cero, retirar la autorización a tiempo cancela la versión; el
  plazo es parte de la propuesta `publisher` y se cambia con otra votación.
- **Las dependencias no viajan en el zip.** Su contenido está fijado por huella, pero instalarlas necesita que el
  registro de paquetes externo esté disponible.
- **Todos los nodos ejecutan la misma versión a la vez**: un fallo en una versión les afecta a todos. La vuelta
  atrás cubre «no arranca»; no cubre «arranca y se comporta mal».

Recomendaciones que el software no puede imponer: ejecutar el nodo con un usuario del sistema dedicado; guardar la
clave de la cartera publicadora solo donde se publica; poner un plazo en cuanto haya más operadores que el autor.

## Alternativas descartadas

- *Que el nodo consulte GitHub.* Traslada el gobierno del software a quien controle una cuenta ajena a la red.
- *Votar cada versión por 2/3.* Es lo más seguro, pero con la red pequeña convierte cada arreglo en una votación
  manual; el autor lo descartó expresamente. Sigue siendo posible: basta retirar la autorización.
- *Meter las dependencias en el zip.* Cinco veces más peso en el registro por cada versión.
- *Un tipo de operación nuevo en el núcleo para adjuntar el zip.* Obligaría a un cambio de protocolo; publicar el
  zip como app usa lo que ya existe y ya está probado.
- *Sobrescribir el programa en marcha.* Una instalación a medias dejaría el nodo sin programa; con una carpeta por
  versión, la anterior sigue entera.
- *Plazo obligatorio.* Recomendado y descartado por el autor para esta fase; queda configurable.

## Consecuencias

- Hace falta `npm` en la máquina del nodo cuando una versión cambia sus dependencias.
- El código de cada versión publicada queda en el registro, a la vista de cualquiera con un nodo.
- La versión del software (`package.json`) pasa a tener significado: decide qué es «más nuevo».
- Es la pieza más sensible del proyecto: lleva su propia ronda de ataque antes de usarse en una red con más
  operadores que el autor.

## Revisión · La cartera publicadora solo publica; reglas, web y protocolo los propone quien tiene stake

Cada versión lleva dentro, como `root.zip`, el zip de reglas y web de su commit —el mismo, byte a byte, que arma
`webchain propose upgrade root`— y la operación `release` anota dos huellas más, que la cartera declara y las reglas
solo validan de forma: `tree` (contenido del software sin el sello de versión) y `root: { codeHash, size }`.

- **Anotarlas no propone ni aplica nada.** Proponer sigue exigiendo stake a todo el mundo, sin excepción para la
  cartera publicadora, y las reglas de gobierno y de votación no cambian.
- **La web ofrece a quien tiene stake dos acciones**, cada una solo cuando hay algo distinto de lo ya aplicado:
  proponer las reglas y la web de la **última** versión publicada (solo si la firmó la cartera autorizada hoy y bajo
  la autorización vigente, su huella no es la del root que rige y no hay ya una propuesta abierta con ella), y
  proponer el paso al protocolo que el software del nodo ya entiende.
- **Antes de proponer, el navegador descarga `root.zip` del nodo y solo sigue si su tamaño y su SHA-256 son
  exactamente los anotados en el estado.** El núcleo vuelve a comprobar el zip contra la huella firmada.
- **Las tres piezas son independientes**: puede cambiar solo el software, solo las reglas y la web, o solo el
  protocolo. Solo cuenta la última publicación.
- **`webchain release` no publica cuando nada ha cambiado** (`tree` y la huella de reglas coinciden con la última
  publicación vigente: un commit que solo toca documentación o pruebas). La versión sube con cada commit, y
  publicarla reiniciaría todos los nodos sin nada nuevo.

Descartado: que la cartera publicadora propusiera sola, con o sin retirada automática de sus propuestas anteriores.
Abría una excepción en quién puede proponer y un estado nuevo de propuesta para ahorrar una pulsación; el autor
prefirió no tocar el consenso ni las votaciones. También se descartó publicar el zip de reglas como app aparte:
sería una app con esa lógica, invocable por cualquiera.

Límites conocidos: la huella la declara la cartera (las reglas no pueden leer el zip) y el navegador se fía de su
nodo para el estado, así que un nodo de entrada que mienta a la vez sobre el estado y sobre los bytes puede hacer
proponer otro zip (se firma la huella mostrada y sigue haciendo falta 2/3); una red con reglas anteriores necesita
una propuesta manual del root antes de que esto funcione; las reglas y la web viajan duplicadas en cada versión; los
nodos reinstalan y reinician también cuando solo cambian reglas o web, porque el zip de la versión cambia. La cartera
publicadora se entiende como un mecanismo temporal, para la fase de red pequeña.

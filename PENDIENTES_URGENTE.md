# Pendientes · urgente

Parte de `PENDIENTES.md` (léelo primero: dice qué va en cada fichero). Aquí va lo que, según el criterio del autor,
no puede esperar a «cuando toque»: lo que permite **alterar o perder datos**, **provocar penalizaciones a nodos
inocentes**, **tumbar nodos** o **ralentizarlos muchísimo**. Cada punto dice quién puede provocarlo y qué exige.

Ninguno permite hoy crear, robar ni congelar fondos.

## Penalizar a un validador honrado · el primero que hay que abordar

- **Un validador cuyo libro queda por detrás de su registro de firmas vuelve a firmar en alturas donde ya firmó**
  (ronda 37, demostrado con multa real en red de prueba; anterior: está en lo publicado). El registro de firmas
  (`VoteLog.guard`, `src/consensus.js`) solo recuerda la altura en curso y trata cualquier otra como nueva, también
  una menor. Y el libro puede quedar por detrás: la línea de un bloque no se asegura en disco (`fsync`) y cada voto
  sí; además el nodo participa en el consenso desde que arranca, sin saber si está al día. Tres caminos:
  - un corte de luz que se lleve los últimos bloques del libro y no el registro de firmas;
  - el operador que sigue la instrucción del propio programa («aparta el libro y arranca») en un validador: vuelve
    a proponer y prevotar en alturas antiguas mientras sincroniza (el camino automático tras una reparación no lo
    sufre: ahí rige `votes.mute`);
  - con más de 2/3 del stake en un nodo: decide otra historia y puede quedar una bifurcación permanente (demostrado
    con dos bloques rehechos). Es el límite del «apagón simultáneo», más abajo, pero basta un solo nodo dominante.
  Quien haya escuchado los votos originales puede denunciar y el validador pierde stake (5 % en la prueba). Con la
  poda la ventana crece: resincronizar desde cero es un tramo largo con el consenso vivo en una altura vieja.
  **Mientras no se arregle:** un validador que aparta su libro para resincronizar debe hacerlo sin stake que
  valide, o con el nodo sin recibir operaciones hasta estar al día; y no poner varios validadores en un mismo disco.
  *Arreglo de fondo:* que el registro de firmas sea monótono (nunca firmar por debajo de la mayor altura firmada,
  sea cual sea el motivo del retroceso) y que la línea del bloque esté asegurada en disco antes de firmar la altura
  siguiente; y no participar en el consenso hasta estar al día. Toca el consenso: va solo, con ADR y ronda.

## Tumbar o dejar fuera un nodo

- **Las conexiones que el nodo abre hacia otros no tienen tope** (ronda 36; ADR 0057, última revisión). Cada
  operación y cada mensaje del consenso se reenvía a cada par, y un par que no contesta retiene la conexión hasta
  4 s. Quien se presenta como muchos pares que no contestan y envía operaciones puede dejar al nodo sin
  descriptores de fichero; el nodo entonces se detiene (limpio: no deja nada a medias y retoma desde su libro al
  arrancar). **Es de disponibilidad, no de integridad.** Se demostró con un límite de 4.096 descriptores; con el
  habitual de un servicio (cientos de miles) no se alcanzó: por eso las instrucciones de instalación deben pedir un
  límite alto. Está en lo publicado desde siempre. Un primer arreglo (dos en curso por par) perdía votos y se
  retiró. Arreglo de fondo, a hacer solo y con su ronda: una cola de reenvío por par, con identidad de cada
  mensaje, carril propio para el consenso y prueba de que nada honrado se pierde ni se retrasa con operaciones
  grandes en vuelo; y contar como par solo a quien ha demostrado serlo.

## Perder un bloque ya decidido

- **Si más de dos tercios del stake no pueden guardar un mismo bloque y el único que lo guardó no está al volver,
  ese bloque se pierde** (ronda 35, demostrado; ADR 0057): es el límite del «apagón simultáneo», con un camino más.
  Tres nodos en un mismo disco lo sufrirían a la vez. Arreglo de fondo: apuntar el bloque comprometido junto al voto.
- **Apagón simultáneo de todos los validadores** justo al confirmar un bloque: al reiniciar olvidan con qué bloque
  estaban comprometidos y la mayoría puede decidir otro. El nodo que guardó el primero ya se repara solo (ADR 0045),
  pero la bifurcación sigue pudiendo ocurrir. Importa con varios validadores en la misma máquina o el mismo centro
  de datos. *Arreglo de fondo* (el mismo que el punto anterior): registro en disco de todos los mensajes de
  consenso de la altura en curso (compromisos **y** los votos que los justifican). También figura en la tabla de
  problemas de diseño de `PENDIENTES_MEDIO.md`.

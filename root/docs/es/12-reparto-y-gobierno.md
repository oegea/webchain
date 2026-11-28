# Reparto y gobierno: cómo pasaría la red a otras manos

**Para quién es:** para quien quiere saber con precisión quién decide, qué tendría que pasar para que eso cambie y qué ocurre en cada paso.

**Qué conviene haber leído antes:** [El token](02-el-token.md). La parada de emergencia y la wallet publicadora, que aquí se mencionan, están explicadas en [Cómo funciona la red](11-como-funciona.md).

**Mientras el autor tenga más de dos tercios del stake, decide él.** Así empieza la red. Esta página explica qué permite cada parte del stake y qué cambiaría si se repartiera. No predice que vaya a ocurrir: no hay un plan con fechas.

## Lo que cuenta es el stake, no los tokens

Cuántos tokens existen es solo una escala. Lo que decide es **cuánto stake hay y de quién es**. Los tokens sueltos en una wallet no votan.

Según las reglas actuales, esto es lo que permite cada parte del stake. En las votaciones se mide sobre todo el stake de la red:

| Parte del stake | Qué permite |
| --- | --- |
| Un tercio o más | **Bloquear**: sin ti no se puede aprobar nada que exija más de dos tercios. |
| La mitad o más | Activar una **parada de emergencia**. |
| Más de dos tercios | **Decidir**: ajustes, reglas, versiones de protocolo, la wallet publicadora, retirar contenido. |
| 80 % o más | **Borrar** contenido y aprobar una versión de protocolo urgente. |

Estas fracciones son parte de las reglas, no ajustes. Cambiarlas exige aprobar unas reglas nuevas, cosa que a su vez pide más de dos tercios.

Entre los ajustes que decide esa mayoría están los dos de **Pedir tokens**: cuánto entrega la red a quien pide y cada cuántas horas (ahora mismo, {{tokens:handoutAmount}} cada {{param:handoutHours}} horas; con la cantidad a 0, la red no entrega). Lo que ya está en el fondo de entregas no se puede retirar: según las reglas actuales, solo sale entregándose. El mecanismo está en [Cómo funciona la red](11-como-funciona.md).

Hay un segundo umbral, distinto: para confirmar bloques hace falta más de dos tercios del stake **de los validadores**. Quien mantiene validadores que sumen un tercio o más de ese stake puede detener la confirmación de bloques dejando de firmar. Ese poder es de quien mantiene los nodos, no de quien aportó el stake.

## Qué puede hacer quien tiene más de dos tercios

Cambiar cualquier regla. Unas reglas nuevas son código nuevo y pueden cambiar cualquier cosa de ahí en adelante: los ajustes, las mayorías, cómo se crean los tokens, e incluso el saldo de una wallet o una cesión ya aceptada. No hay una imposibilidad técnica que lo impida.

Lo que no puede es hacerlo a escondidas ni cambiar lo ya ocurrido: la propuesta, el código de las reglas y los votos quedan en el libro, y el pasado del libro no se reescribe.

Lo que protege a los demás son, por tanto, dos cosas: que haga falta esa mayoría y que todo cambio quede escrito y a la vista. La protección que falta es que el stake esté repartido, y al empezar no lo está.

## Cómo empieza

Una red nace con todos sus tokens en la wallet de quien la crea. El programa, si no se le indica otra cosa, pone en stake solo el mínimo para que el primer nodo valide y deja el resto libre. Mientras el stake sea tan poco, bastaría que otra persona aportase algo más del doble para decidir ella: por eso quien crea una red tiene que aportar lo suyo antes de repartir.

De ahí en adelante no hay un plan cerrado. Es un proyecto personal. No se buscan validadores: no hay convocatoria ni condiciones publicadas. Los nodos que validan son del autor y de personas que él conoce personalmente y que forman parte del proyecto, con quienes lo ha hablado. El protocolo es abierto: cualquiera puede montar un nodo con el programa, que es libre. Repartir el gobierno de la red sigue siendo un objetivo, y se hace por esa vía: cediendo stake a personas que el autor conoce.

## El presupuesto y lo que supondría para el control

El presupuesto está en [El token](02-el-token.md), con su tabla y con el cálculo completo. Es la orientación de partida del autor: no es una regla, ni un compromiso, ni un plan con fechas. Los porcentajes son del total de tokens: 60 % para el autor en stake, 10 % de reserva, 3 % para el fondo del que salen los tokens para probar la red y 2 % libre para el autor. El stake para personas que el autor conoce no lleva cifra.

En resumen: el autor **sigue decidiendo solo** mientras tenga más de dos tercios del stake, es decir, mientras el stake de todas las demás personas juntas no llegue a la mitad del suyo. Con 60 millones suyos en stake, las demás tendrían que reunir 30 millones.

Tres cosas que pesan en ese cálculo:

- **La reserva es del autor y la gestiona él.** Sus tokens llevan la restricción «no se puede transferir» durante años: no puede gastarlos ni enviarlos antes de tiempo. Esa restricción no impide aportarlos como stake, y entonces votan con él: con 70 millones en stake, las demás personas tendrían que reunir 35.
- **El rendimiento.** El stake en un nodo que valida produce tokens nuevos para quien lo aporta, en el porcentaje que fija un ajuste (ahora mismo, el {{pct:rewardBps}} % al año), y ese rendimiento es libre. Quien tiene más stake recibe más. Si lo vuelve a aportar, su parte no baja con el tiempo.
- **Las comisiones.** Los bloques se proponen en proporción al stake de cada validador, así que lo que no se destruye de las comisiones va, sobre todo, a los nodos con más stake.

**El stake que se cede a otras personas.** Se cede a personas que el autor conoce personalmente y que forman parte del proyecto, hablándolo con ellas. No hay convocatoria, ni condiciones ni cantidades publicadas. Quien lo recibe no da nada a cambio y decide qué hacer con él. El token cedido puede llevar una restricción técnica («no se puede transferir», u «obligado a stake» durante un plazo): es una propiedad de esos tokens.

## Cómo pasaría el gobierno a otras manos

No hay un acto de traspaso. El mecanismo es el de siempre:

1. El autor cede tokens a otra persona, normalmente como «obligado a stake» hasta una fecha y en varios envíos con fechas distintas.
2. Esa persona acepta cada cesión. Desde ese instante esos tokens son suyos, están en stake y votan con ella.
3. El libro lo refleja: cualquiera puede ver cuánto stake tiene cada dirección y qué plazos lo atan.

Dos propiedades de las reglas actuales dan peso a esto:

- **No existe ninguna operación que deshaga una cesión aceptada.** Mientras alguien reúna más de dos tercios puede cambiar esas reglas; cuanto más repartido esté el stake, más acuerdo hará falta para hacerlo.
- **El autor puede ponerse la misma restricción** sobre sus propios tokens libres, que entran así en stake hasta una fecha. (Lo que ya tiene en stake tendría que recuperarlo antes y esperar el plazo.) No pierde voto, pero ya no puede sacarlos del stake. Tiene un coste: lo que tiene restricción tampoco puede cederlo hasta que venza. Por eso el presupuesto habla de vencimientos anuales: cada año queda libre un tramo que puede cederse.

Las restricciones no son una forma de retener el control para siempre: los tramos van dejando libres los tokens, y ceder stake es justo cómo pasa el gobierno a otros. Para qué más sirven está en [El token](02-el-token.md).

## Qué pasaría si el autor dejase de tener más de dos tercios

**En las votaciones:**

- Ya no podría aprobar solo ninguna propuesta que exija más de dos tercios: ni ajustes, ni reglas nuevas, ni una retirada de contenido, ni cambiar la wallet publicadora. Necesitaría que otros votasen a favor.
- Sus propuestas dejarían de aplicarse en el instante en que las presenta.
- Mientras conservase un tercio o más, **nada se aprobaría sin él**: seguiría pudiendo bloquear.
- Mientras conservase la mitad o más, podría activar solo una parada de emergencia.
- Solo al bajar de un tercio podrían los demás decidir sin contar con él, si reúnen más de dos tercios entre ellos.

Hay por tanto un tramo intermedio, entre dos tercios y un tercio, en el que nadie decide solo y el autor conserva el veto. Es lo que sale del cálculo.

**En lo que no depende del stake:**

- **La wallet publicadora.** Quien la controla publica el programa que instalan los nodos con actualización automática (ver [Cómo funciona](11-como-funciona.md)). La pone el autor. La autoriza, y puede quitarla cuando quiera, quien tenga el stake: mientras el autor decida solo, él; después, quien reúna más de dos tercios. Cada persona que mantiene un nodo puede desactivar la actualización automática en el suyo.
- **El repositorio.** El código es abierto y cualquiera puede copiarlo, pero el repositorio de referencia lo mantiene el autor.

**En la posición del autor.** La página **Legal** de la web dice que, cuando el autor deje de tener más de dos tercios, no responderá de lo que decida la red, porque ya no podrá imponer ni impedir nada. Lo segundo no es exacto: con un tercio o más todavía puede impedir, y mientras controle la wallet publicadora conserva ese otro poder. La posición del autor sobre el token y la norma europea está en [El token y la ley](15-el-token-y-la-ley.md).

**Y la red podría tomar otro rumbo.** Es una hipótesis, no un plan: con el gobierno repartido, otros podrían decidir cosas que el autor no decidiría, incluido lo que se hace con el token. Está explicado en [El token](02-el-token.md).

## Lo que esta página no puede asegurar

- Que el reparto vaya a ser el del presupuesto. Es una orientación de partida.
- Cuándo se cruzaría cada umbral, o si se cruzará. No hay calendario: no se buscan validadores, y depende de lo que se vaya viendo.
- Que el gobierno llegue a repartirse. La red puede quedarse pequeña.

Cómo está el reparto en cada momento sí se puede ver: en **Red** y en **Libro**.

**Siguiente:** [Ser validador](13-ser-validador.md)

# El token

**Para quién es:** para quien ya sabe, a grandes rasgos, qué es la red y quiere entender para qué sirve su token, cómo está repartido y quién decide.

**Qué conviene haber leído antes:** [Qué es webchain](01-que-es.md).

## Qué es: un mecanismo para regular el uso de la red

El token de esta red se llama hoy **{{token:name}}** ({{token:symbol}}). No es dinero. Es la pieza que permite que una red sin dueño no se llene de basura y que quien la sostiene pueda decidir sobre ella. El razonamiento tiene cuatro pasos.

**1. Algo tiene que limitar cuánto escribe cada uno.** En una red abierta donde publicar no costase nada, bastaría un robot para llenarla en una tarde y saturar los ordenadores que la sostienen.

**2. El programa no tiene un dueño que dé permisos.** Un servicio corriente lo resuelve con permisos y cuotas: «a ti te dejo publicar tanto». Aquí el límite es algo que cada persona puede tener, gastar y pasar a otra sin pedir permiso. Eso es el token. Al empezar, casi todos los tiene una persona, el autor. Se dan gratis: quien quiere probar la red los pide con el botón **Pedir tokens**.

**3. Por eso usar la red consume tokens.** Cada operación que se anota en el libro consume la comisión que fijan los ajustes, y de ella se destruye la parte que fija otro ajuste. Publicar una aplicación, o alquilar un nombre para que sea fácil de encontrar, también consume tokens. Quien quiera inundar la red se queda sin ellos.

**4. Quien sostiene la red recibe tokens por hacerlo.** Quien respalda con stake un nodo que firma recibe tokens nuevos, en el porcentaje que fija un ajuste: con ellos puede seguir usando la red y tiene de dónde dar a otros. Quien mantiene un nodo recibe lo que no se destruye de las comisiones de los bloques que propone. Quien no aporta stake ni mantiene un nodo no recibe nada de esto.

De ahí sale el segundo trabajo del token, que es el importante: **decidir**. Los tokens aportados como stake determinan:

- **qué nodos validan** (los que reúnen un mínimo de stake, que ahora mismo es de {{tokens:minStake}});
- **cómo funciona la red**: los ajustes, las reglas, desde qué bloque rige una versión nueva del programa del nodo y qué wallet puede publicarlo, el propio nombre del token;
- **qué contenido se retira** de la red, cuando alguien lo pide.

Cada persona vota con el peso de lo que tiene **en stake**. Los tokens que están sueltos en una wallet, sin aportar, no votan.

Así que **repartir tokens es repartir el gobierno**. Dar a alguien una cantidad grande es darle voz y voto en cómo funciona la red.

Lo que permite cada parte del stake, según las reglas actuales: un tercio o más bloquea; la mitad o más puede activar una parada de emergencia; más de dos tercios decide; el 80 % o más puede borrar contenido. El detalle está en [Reparto y gobierno](12-reparto-y-gobierno.md).

## Lo que «vale» un token

Lo que vale es lo que permite: **usar la red** y **pesar en sus decisiones**. Con eso hay que leer todo lo demás:

- Lo que **arriesga** quien aporta stake a un nodo que hace trampa no es dinero: es una parte de su capacidad de usar la red y de su voto.
- Lo que **recibe** quien aporta stake, lo mismo: más voto y, con los ajustes de hoy, margen holgado para usar la red.
- Lo que **recibe** quien prueba la red es lo que necesita para poder usarla.

## El token no se vende: se da gratis

**No se vende.** Nadie lo ofrece a cambio de dinero ni de ninguna otra contraprestación, y no tiene precio. Para el autor es un proyecto personal, no profesional: los tokens que tiene los da gratis, con los mecanismos que describe esta página (cantidades pequeñas para probar, que la red entrega sola a quien las pide; restricciones técnicas en las cesiones de stake).

**Lo que está a la vista.** A quién ha enviado tokens el autor, cuántos y con qué restricción está en el libro.

**El token es de quien lo tiene.** Con las reglas actuales, solo quien tiene un token puede moverlo. Si un tercero ofreciera el token por su cuenta, lo haría sin relación con este proyecto, y las obligaciones que la norma impone por hacerlo serían suyas. Cómo se sitúa el token frente a la norma europea está en [El token y la ley](15-el-token-y-la-ley.md).

**Si el gobierno se repartiera.** Si el stake se repartiera hasta que el autor ya no decidiera solo, las decisiones sobre la red serían de quienes entonces gobernaran. Repartir el gobierno para que la red sea más robusta implica aceptar que otros decidan otra cosa. Mientras el autor conservara un tercio o más del stake, tampoco se decidiría sin él ([Reparto y gobierno](12-reparto-y-gobierno.md)).

## Cuántos tokens nacieron y a quién fueron

Una red de este tipo se crea de una vez. En ese instante el programa pone todos los tokens iniciales en una sola wallet: la de quien crea la red, que se llama **wallet fundadora**. En esta red, quien la creó es el autor, Oriol Egea.

El programa, si no se le indica otra cosa, crea **100.000.000** de tokens. Quien crea la red puede elegir otra cifra en ese momento. Esa cifra inicial queda escrita en el primer bloque; a partir de ahí el total sube con el rendimiento y baja con lo que se destruye.

Cuántos existen hoy, cuántos están en stake y de quién cambia con cada bloque, y por eso no está escrito aquí. Está en la web: **Libro** muestra de dónde han salido y a dónde han ido los tokens, y **Red** muestra cada nodo con quién le ha aportado stake y cuánto.

Lo explica con detalle [Cómo se obtienen, se generan y se destruyen](03-como-se-obtienen.md).

## Quién decide

**Mientras el autor tenga más de dos tercios del stake, decide él.** Puede cambiar cualquier regla sin preguntar a nadie, y sus propuestas se aplican en el momento en que las presenta. Al principio vota él. Por qué empieza así está en [Qué es webchain](01-que-es.md).

Dos consecuencias:

- **Casi todo el rendimiento va a quien tiene casi todo el stake, y casi todas las comisiones al nodo que lo reúne.** Al empezar, las dos cosas son del autor. Eso cambia en la misma medida en que el stake se cede y otros nodos validan.
- **El rendimiento no reparte el gobierno: lo conserva.** Como rinde en proporción a lo que cada cual tiene, quien tiene más recibe más. Para que el gobierno cambie de manos hay que ceder stake; no ocurre solo.

La forma de que deje de decidir solo no necesita ningún mecanismo especial: consiste en ceder tokens a otras personas para que los aporten como stake. Cada cesión queda anotada en el libro.

Hay además un poder que no depende del stake: **la wallet publicadora**, la que publica el programa que instalan solos los nodos. La pone el autor, y una votación de quien tenga el stake puede quitarla. Se explica en [Qué es webchain](01-que-es.md) y, con sus riesgos, en [Cómo funciona](11-como-funciona.md).

## No hay un plan cerrado

Nadie sabe cómo será esto dentro de unos años, y esta página no lo predice. Lo que se puede decir es cómo es: un proyecto personal. No se buscan validadores: no hay convocatoria ni condiciones publicadas. Los nodos que validan son del autor y de personas que él conoce personalmente y que forman parte del proyecto, con quienes lo ha hablado. El protocolo es abierto: cualquiera puede montar un nodo con el programa, que es libre. Repartir el gobierno de la red sigue siendo un objetivo, y se hace por esa vía: cediendo stake a personas que el autor conoce.

Lo que sigue (las restricciones y el presupuesto) son las herramientas y la orientación con que se empieza.

## Tokens con restricción: una herramienta con varios usos

La red permite enviar tokens **con una restricción** que las propias reglas hacen cumplir. Hay dos, y cada envío lleva una sola. Se llaman igual que en la web:

- **«No se puede transferir»**, hasta una fecha. Los tokens son de quien los recibe, pero hasta esa fecha no puede enviarlos ni gastarlos. **Sí puede aportarlos como stake**, y entonces votan.
- **«Obligado a stake»**, hasta una fecha. Los tokens llegan ya en stake, en el nodo que indica quien los cede, y votan desde que se aceptan. Quien los recibe puede llevarlos a otro nodo (lo movido queda un plazo «en tránsito» antes de poder moverse otra vez), pero no puede sacarlos del stake hasta la fecha. Mientras estén en un nodo corren su riesgo: si ese nodo hace trampa, se pierde la parte que fije la penalización.

**Para qué sirve.** No hay un solo motivo; es un conjunto. Algunos:

- **Ceder stake por tramos**: una parte vence cada año, en vez de todo de golpe.
- **Apartar un fondo para el futuro** (la reserva) que, con las reglas actuales, nadie puede gastar antes de tiempo, tampoco el autor.
- **Comprometerse uno mismo a la vista de todos**: cualquiera puede comprobar en el libro que esos tokens no pueden moverse hasta una fecha.
- **Seguridad**: si te roban la clave, los tokens con restricción no pueden enviarse a otra wallet mientras dure el plazo.
- **Mantener la red pequeña al principio**: que el peso en las decisiones no cambie de manos más deprisa de lo que se puede acompañar. Por ejemplo: el autor cede stake a personas que conoce y estas se lo pasan enseguida a desconocidos con otra idea de la red. Estarían en su derecho, pero sería prematuro mientras el proyecto es pequeño.
- **Que el token siga sirviendo para lo que sirve**: si de golpe circularan muchos tokens libres, dejarían de limitar el uso.

Las cantidades pequeñas para usar y probar la red no llevan restricción.

Una restricción no es una forma de retener para siempre: cada tramo que vence deja libres esos tokens, y ceder stake es justo la manera de que el gobierno pase a otros.

**Cómo funciona**, según las reglas actuales:

- **Nadie puede imponerte una restricción.** Una cesión con restricción queda pendiente de que la aceptes (la web la muestra en **Cesiones pendientes**): los tokens salen de quien cede y quedan apartados hasta que tú la aceptas (y entonces empieza a contar el plazo), la rechazas, o quien la hizo la anula. Aceptar es una operación: necesitas saldo libre para su comisión.
- **Una vez aceptada, no existe ninguna operación que la deshaga.** Ni quien cedió ni nadie puede recuperar los tokens, ni acortar o alargar el plazo. Cambiar eso exigiría aprobar unas reglas nuevas, con más de dos tercios del stake y a la vista de todos.
- **Lo que tiene restricción no está en tu saldo.** Se guarda aparte, de modo que ni una comisión ni un pago pueden tocarlo.
- **El rendimiento es libre.** Lo que rindan esos tokens estando en stake va a tu saldo normal.
- **Al vencer el plazo** dejan de estar sujetos a la condición: lo que esté en stake pasa a ser stake corriente, y lo que esté parado pasa a tu saldo con el botón **Liberar lo que ya ha vencido**.
- Las reglas actuales fijan un mínimo de 100 tokens por envío con restricción y un plazo máximo de 3.650 días (diez años).

La garantía que esto da a los demás es tan fuerte como difícil sea cambiar las reglas, y eso depende de cómo esté repartido el stake.

## El presupuesto: una orientación de partida

Esto **no es una regla, ni un compromiso, ni un plan con fechas**. Es la orientación con que el autor empieza a repartir los tokens iniciales, y puede cambiar según se vaya viendo. Lo que de hecho haga queda en el libro.

Los porcentajes son siempre **del total de tokens**: un 10 % son 10 millones. El stake para otras personas no lleva cifra: no es un cupo ni una convocatoria. Es para personas que el autor conoce personalmente, y se habla con cada una.

| Parte del total | Tokens | Para qué | Cómo |
| --- | --- | --- | --- |
| 60 % | 60.000.000 | El autor, en stake sobre el primer nodo | Con restricción «obligado a stake», en varios envíos que vencen en años distintos. |
| 10 % | 10.000.000 | Reserva | En una wallet aparte del autor, «no se puede transferir» durante años. |
| 3 % | 3.000.000 | Tokens para probar la red | Cantidades pequeñas, libres, gratis: van al fondo de entregas, del que salen con el botón **Pedir tokens**. |
| 2 % | 2.000.000 | El autor, libres | Comisiones y el día a día. |
| Sin cifra | — | Stake para personas que el autor conoce | En stake; normalmente con una restricción técnica y por tramos. |

**El stake que se cede a otras personas.** Se cede a personas que el autor conoce personalmente y que forman parte del proyecto, hablándolo con ellas. No hay convocatoria, ni condiciones ni cantidades publicadas. Quien lo recibe no da nada a cambio y decide qué hacer con él. El token cedido puede llevar una restricción técnica («no se puede transferir», u «obligado a stake» durante un plazo): es una propiedad de esos tokens.

**La reserva es del autor y la gestiona él.** La restricción «no se puede transferir» le impide gastarla o enviarla antes de tiempo. No le impide aportarla como stake, y entonces vota con él.

### Cuidado al leer la tabla: son porcentajes de tokens, no de votos

Es fácil ver «60 %», recordar que hacen falta más de dos tercios (66,7 %) para decidir, y concluir que con este reparto el autor deja de decidir solo. **No es así.** Solo votan los tokens que están en stake: la reserva (mientras no se aporte), lo que se da para probar la red y lo libre del autor no votan. Lo que cuenta es qué parte **del stake** tiene cada cual.

La cuenta es sencilla. El autor decide solo mientras tenga más de dos tercios del stake, es decir, mientras el stake de todas las demás personas juntas no llegue a la mitad del suyo:

```
En stake, del autor:                              60.000.000

Stake de las demás personas, juntas:
  menos de 30.000.000   → el autor tiene más de dos tercios: sigue decidiendo solo,
                          y las demás, juntas, no pueden frenarle
  30.000.000 o más      → 60 de 90 = 66,7 %: ya no es «más de dos tercios».
                          El autor deja de decidir solo, y las demás, juntas, pueden bloquear
```

Si el autor aporta además la reserva, vota con 70 millones, y las demás personas tendrían que reunir 35.

**¿Qué tendría que pasar para que dejase de decidir solo?** Que su parte del stake baje a dos tercios o menos: que el stake que ceda a otras personas, para que lo aporten ellas, llegue a la mitad del que él conserve. No hay fecha para eso, ni se promete.

Qué ocurre en cada paso está en [Reparto y gobierno](12-reparto-y-gobierno.md).

## Tokens para quien prueba la red

Los tokens sí se pueden conseguir, y sin hablar con nadie. Quien quiera probar la red los pide con el botón **Pedir tokens** de la web, y la red se los entrega en el acto: una cantidad pequeña, la misma para cualquiera que la pida. Es gratis y sin condiciones: pedir no cuesta comisión, no se pide ningún dato, no se pregunta para qué se quieren y no se espera nada a cambio.

No son un pago por un trabajo ni llevan restricción. Sirven para probar: publicar una aplicación, alquilar un nombre, hacer unas cuantas operaciones.

**Cómo funciona:**

- **Salen de un fondo de entregas**, no de la wallet de nadie. Lo dota quien quiere, con una operación corriente (en la web, **Libro → Suministro → Dotar el fondo de entregas**). Según las reglas actuales, lo dotado no se recupera.
- **Cuánto y cada cuánto son dos ajustes** que vota el stake. Ahora mismo, la red entrega {{tokens:handoutAmount}} cada {{param:handoutHours}} horas. Si la cantidad es 0, la red no entrega y el botón no aparece.
- **Es una entrega por intervalo para toda la red**, no una por wallet: se la lleva la primera petición que llega. Si la de este intervalo ya se ha hecho, o si el fondo no tiene bastante, el botón queda apagado y la web dice por qué y, en el primer caso, desde cuándo se puede volver a pedir.
- **La red no mira quién pide** ni elige a quién entrega.
- **Queda a la vista.** Cada dotación y cada entrega es un movimiento del libro, y **Libro → Suministro** muestra cuánto hay en el fondo, cuánto se ha entregado y en cuántas veces.

**Cómo se piden:** crea una wallet (lo explica [Primeros pasos](05-primeros-pasos.md)) y pulsa **Pedir tokens** en **Inicio**. A quien crea su primera wallet, la web se lo propone al terminar.

No se buscan validadores: no hay convocatoria ni condiciones publicadas. Los nodos que validan son del autor y de personas que él conoce personalmente y que forman parte del proyecto, con quienes lo ha hablado. El protocolo es abierto: cualquiera puede montar un nodo con el programa, que es libre. El autor puede ceder stake a esas personas, normalmente con una restricción técnica. Qué es validar y qué implica está en [Ser validador](13-ser-validador.md).

**Siguiente:** [Cómo se obtienen, se generan y se destruyen](03-como-se-obtienen.md)

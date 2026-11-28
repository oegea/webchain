# El token

**Para quién es:** para quien ya sabe, a grandes rasgos, qué es la red y quiere entender para qué sirve su token, cómo está repartido y quién decide.

**Qué conviene haber leído antes:** [Qué es webchain](01-que-es.md).

## Qué es: un mecanismo para regular el uso de la red

El token de esta red se llama hoy **{{token:name}}** ({{token:symbol}}). No es dinero. Es la pieza que permite que una red sin dueño no se llene de basura y que quien la sostiene pueda decidir sobre ella. El razonamiento tiene cuatro pasos.

**1. Algo tiene que limitar cuánto escribe cada uno.** En una red abierta donde publicar no costase nada, bastaría un robot para llenarla en una tarde y saturar los ordenadores que la sostienen.

**2. El programa no tiene un dueño que dé permisos.** Un servicio corriente lo resuelve con permisos y cuotas: «a ti te dejo publicar tanto». Aquí el límite es algo que cada persona puede tener, gastar y pasar a otra sin pedir permiso. Eso es el token. Al empezar, casi todos los tiene una persona, el autor, que da pequeñas cantidades a personas de su entorno que quieren probar la red.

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

## Precio, venta, y si esto es un negocio

Esta es la pregunta que se hace cualquiera que lea con atención, así que va entera.

**Lo que el autor afirma de sí mismo.** Los tokens que tiene los da sin pedir nada a cambio. En el estado inicial de la red, él no vende tokens. Para él es un proyecto personal, no profesional, y no recibe nada a cambio. A quién ha enviado tokens, cuántos y con qué restricción está en el libro. Que no ha recibido nada a cambio es lo que él afirma: un pago hecho fuera de la red no deja rastro en ella.

**Lo que el autor no controla.** Con las reglas actuales, solo quien tiene un token puede moverlo, y lo que acuerde con otra persona fuera de la red no lo ve ni lo puede deshacer nadie. Si alguien decide vender los suyos, es su decisión, y puede tener consecuencias legales para esa persona: quien ofrezca el token al público tiene que cumplir la ley que le toque ([El token y la ley](15-el-token-y-la-ley.md)). Por eso «el token no tiene precio» describe el presente y no es una promesa: no depende del autor. Si alguien te propone comprar o vender tokens de esta red, o te promete una rentabilidad, no actúa en nombre del autor.

**Una hipótesis.** No es un plan ni una declaración de intenciones; es lo que se sigue de repartir el gobierno. Si la red creciera y el stake se repartiera hasta que el autor ya no decidiera solo, la red podría tomar otro rumbo: que haya quien ofrezca el token a cambio de dinero, que los nodos ejecuten versiones del programa que no sean las del autor, que el mantenimiento pase a otra persona. Sería una decisión de quienes entonces gobernaran, no del autor, y quien ofreciera el token tendría que cumplir la ley que le toque. Repartir el gobierno para que la red sea más robusta implica aceptar que otros decidan otra cosa. En ese escenario el autor ya no decidiría solo; mientras conservara un tercio o más del stake, tampoco se decidiría sin él ([Reparto y gobierno](12-reparto-y-gobierno.md)).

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

Nadie sabe cómo será esto dentro de unos años, y esta página no lo predice. Lo que se puede decir es cómo es. Es un proyecto personal, entre conocidos: la red la usan el autor y personas de su entorno, y los nodos los mantienen él y personas que le conocen y se lo han pedido. No se buscan validadores ni se ofrecen tokens en abierto.

Lo que sigue (las restricciones y el presupuesto) son las herramientas y la orientación con que se empieza.

## Tokens con restricción: una herramienta con varios usos

La red permite enviar tokens **con una restricción** que las propias reglas hacen cumplir. Hay dos, y cada envío lleva una sola. Se llaman igual que en la web:

- **«No se puede transferir»**, hasta una fecha. Los tokens son de quien los recibe, pero hasta esa fecha no puede enviarlos ni gastarlos. **Sí puede aportarlos como stake**, y entonces votan.
- **«Obligado a stake»**, hasta una fecha. Los tokens llegan ya en stake, en el nodo que indica quien los cede, y votan desde que se aceptan. Quien los recibe puede llevarlos a otro nodo (lo movido queda un plazo «en tránsito» antes de poder moverse otra vez), pero no puede sacarlos del stake hasta la fecha. Mientras estén en un nodo corren su riesgo: si ese nodo hace trampa, se pierde la parte que fije la penalización.

**Para qué sirve.** No hay un solo motivo; es un conjunto. Algunos:

- **Ceder a un validador por tramos**: una parte vence cada año, en vez de todo de golpe.
- **Apartar un fondo para el futuro** (la reserva) que, con las reglas actuales, nadie puede gastar antes de tiempo, tampoco el autor.
- **Comprometerse uno mismo a la vista de todos**: cualquiera puede comprobar en el libro que esos tokens no pueden moverse hasta una fecha.
- **Seguridad**: si te roban la clave, los tokens con restricción no pueden enviarse a otra wallet mientras dure el plazo.
- **Mantener la red pequeña al principio**: que no cambie de manos más deprisa de lo que se puede acompañar. Dos casos que el autor tiene presentes. Uno: cede peso a personas de confianza y estas se lo pasan enseguida a desconocidos con otra idea de la red; estarían en su derecho, pero sería prematuro mientras el proyecto es pequeño. Otro: alguien con tokens libres empieza a venderlos, o publica una aplicación para venderlos, mientras el autor todavía decide solo: no es para lo que él los da.
- **Que el token siga sirviendo para lo que sirve**: si de golpe circularan muchos tokens libres, dejarían de limitar el uso.

Las cantidades pequeñas para usar y probar la red no llevan restricción.

Una restricción no es una forma de retener para siempre: cada tramo que vence deja libres esos tokens, y ceder stake es justo la manera de que el gobierno pase a otros.

**Cómo funciona**, según las reglas actuales:

- **Nadie puede imponerte una restricción.** Un envío con restricción es una oferta: los tokens salen de quien cede y quedan apartados hasta que tú la aceptas (y entonces empieza a contar el plazo), la rechazas, o quien la hizo la anula. Aceptar es una operación: necesitas saldo libre para su comisión.
- **Una vez aceptada, no existe ninguna operación que la deshaga.** Ni quien cedió ni nadie puede recuperar los tokens, ni acortar o alargar el plazo. Cambiar eso exigiría aprobar unas reglas nuevas, con más de dos tercios del stake y a la vista de todos.
- **Lo que tiene restricción no está en tu saldo.** Se guarda aparte, de modo que ni una comisión ni un pago pueden tocarlo.
- **El rendimiento es libre.** Lo que rindan esos tokens estando en stake va a tu saldo normal.
- **Al vencer el plazo** dejan de estar sujetos a la condición: lo que esté en stake pasa a ser stake corriente, y lo que esté parado pasa a tu saldo con el botón **Liberar lo que ya ha vencido**.
- Las reglas actuales fijan un mínimo de 100 tokens por envío con restricción y un plazo máximo de 3.650 días (diez años).

La garantía que esto da a los demás es tan fuerte como difícil sea cambiar las reglas, y eso depende de cómo esté repartido el stake.

## El presupuesto: una orientación de partida

Esto **no es una regla, ni un compromiso, ni un plan con fechas**. Es la orientación con que el autor empieza a repartir los tokens iniciales, y puede cambiar según se vaya viendo. Lo que de hecho haga queda en el libro.

Los porcentajes son siempre **del total de tokens**: un 5 % son 5 millones.

| Parte del total | Tokens | Para qué | Cómo |
| --- | --- | --- | --- |
| 60 % | 60.000.000 | El autor, en stake sobre el primer nodo | Con restricción «obligado a stake», en varios envíos que vencen en años distintos. |
| 20 % | 20.000.000 | Validadores iniciales | En stake en sus propios nodos; seguramente con restricción y por tramos, según el caso. |
| 10 % | 10.000.000 | Reserva | En una wallet aparte del autor, «no se puede transferir» durante años. |
| 5 % | 5.000.000 | Validadores que lleguen más tarde | Del mismo modo. |
| 3 % | 3.000.000 | Quien pruebe la red | Cantidades pequeñas, libres, a cambio de nada. |
| 2 % | 2.000.000 | El autor, libres | Comisiones y el día a día. |

**Lo que recibe quien mantiene un nodo.** Hoy los nodos los mantienen el autor y personas que le conocen y se lo han pedido. No hay una cifra fijada para el stake que se les cede: como mucho, del orden de un 5 % o un 10 % del total, y según se vaya viendo; seguramente con restricción y por tramos. Con los ajustes de hoy, lo que rinde un stake así da para usar la red con holgura.

**El equilibrio.** Lo que se cede a quien valida es una cantidad grande, con restricción. Lo que se da a quien prueba es poco, y libre.

**La reserva es del autor y la gestiona él.** La restricción «no se puede transferir» le impide gastarla o enviarla antes de tiempo. No le impide aportarla como stake, y entonces vota con él.

### Cuidado al leer la tabla: son porcentajes de tokens, no de votos

Es fácil ver «60 %», recordar que hacen falta más de dos tercios (66,7 %) para decidir, y concluir que con este reparto el autor deja de decidir solo. **No es así.** Solo votan los tokens que están en stake. El cálculo, suponiendo que el reparto fuese exactamente el de la tabla:

```
Tokens en total:                       100.000.000

En stake, del autor:                    60.000.000
En stake, de los validadores iniciales: 20.000.000
En stake, en total:                     80.000.000   ← sobre esto se vota

No están en stake y no votan:           20.000.000   (reserva, validadores posteriores,
                                                      usuarios, y lo libre del autor)

Parte del voto del autor:   60 de 80 = 75 %   → más de dos tercios: sigue decidiendo solo
Parte de los validadores:   20 de 80 = 25 %   → menos de un tercio: juntos no pueden frenarle
```

Cuando además aporten stake los validadores posteriores: 60 de 85, el 70,6 %. Sigue siendo más de dos tercios. Y si el autor aporta la reserva: 70 de 90, el 77,8 %.

**¿Qué tendría que pasar para que dejase de decidir solo?** Que su parte del stake baje a dos tercios o menos. Con 80 millones en stake, tendría que pasar a otras personas, para que los aporten ellas, algo más de 6,66 millones (6.666.667 tokens) **de sus propios 60**. No hay fecha para eso, ni se promete.

Qué ocurre en cada paso está en [Reparto y gobierno](12-reparto-y-gobierno.md).

## Tokens para quien prueba la red

Una parte del presupuesto es para dar cantidades pequeñas y libres a quien prueba la red: publicar una aplicación, alquilar un nombre, hacer unas cuantas operaciones. En la fase actual eso ocurre dentro de un círculo reducido: personas del entorno del autor. No es una oferta abierta ni una convocatoria.

Se dan **a cambio de nada**: sin pedir dinero y sin prometer dinero. No son un pago por un trabajo. Para recibirlos solo hace falta una dirección: la red no pide correo, nombre ni ningún otro dato.

**Cómo se reciben:** basta con decirle al autor una dirección de wallet, la que empieza por `w`. No se pide ningún otro dato. Cómo crearla está en [Primeros pasos](05-primeros-pasos.md).

Los nodos de esta red los mantienen hoy el autor y personas que le conocen y se lo han pedido; no se buscan validadores. El stake que se cede a quien mantiene un nodo no es un pago: sirve para que el nodo valide (el mínimo es hoy de {{tokens:minStake}}) y, sobre todo, da voto en la red (ver [Ser validador](13-ser-validador.md)). El programa es libre: cualquiera puede descargarlo y montar su propio nodo o su propia red, y eso no es recibir tokens ni stake de esta.

**Siguiente:** [Cómo se obtienen, se generan y se destruyen](03-como-se-obtienen.md)

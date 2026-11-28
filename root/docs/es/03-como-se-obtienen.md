# Cómo se obtienen, se generan y se destruyen los tokens

**Para quién es:** para quien quiere saber de dónde salen los tokens, cómo puede llegar a tenerlos y a dónde van a parar.

**Qué conviene haber leído antes:** [Qué es webchain](01-que-es.md) y [El token](02-el-token.md).

En esta página hay cifras que son **ajustes de la red**: quien tiene stake puede cambiarlas por votación. La web las pone con el valor vigente cuando lees, y van acompañadas de «ahora mismo» u «hoy». Cuando el texto dice «según las reglas actuales», habla de algo que solo cambia si se aprueban unas reglas nuevas.

## 1. Cómo se obtienen

Si no tienes ningún token, hay dos maneras de conseguir los primeros: **pedirlos a la red** con el botón **Pedir tokens**, o **que alguien te los envíe** (las dos, en el apartado 1.1). Cuando ya tienes, hay dos maneras de recibir más: **aportarlos como stake** a un nodo (1.2) o **mantener tú un nodo que valide** (1.3). Ninguna es comprarlos.

### 1.1 Pedirlos a la red, o recibirlos de otra persona

**Pedirlos a la red.** Quien quiera probar la red pulsa **Pedir tokens** en la web y recibe en el acto una cantidad pequeña, la misma para cualquiera que la pida. Ahora mismo, la red entrega {{tokens:handoutAmount}}, y hace como mucho una entrega cada {{param:handoutHours}} horas para toda la red; si la cantidad es 0, no entrega y el botón no aparece. Es gratis y sin condiciones: pedir no cuesta comisión, no se pide ningún dato y no se espera nada a cambio. Salen de un fondo de entregas que dota quien quiere. Cómo funciona está en [El token](02-el-token.md), apartado «Tokens para quien prueba la red».

**Recibirlos de otra persona.** Cualquiera puede enviarte tokens a tu dirección. Hay dos formas:

- **Un envío normal.** Llega a tu saldo y puedes usarlo en el acto. No tienes que hacer nada.
- **Un envío con restricción** («no se puede transferir» u «obligado a stake», hasta una fecha). Queda pendiente de aceptar: no es tuyo hasta que lo aceptas. Lo verás en la web, en **Cesiones pendientes**, con los botones **Aceptar** y **Rechazar**. Lo explica [El token](02-el-token.md).

### 1.2 Aportar tu stake a un nodo

Puedes aportar tus tokens como stake al nodo de otra persona.

**Qué significa.** Es decir públicamente: «respaldo a este nodo con esta cantidad». Los tokens salen de tu saldo y quedan apuntados como respaldo de ese nodo, a tu nombre. Dos cosas importantes:

- **Siguen siendo tuyos.** Quien mantiene el nodo no puede gastarlos, moverlos ni recuperarlos por ti. Tampoco vota por ti: el voto de ese stake es tuyo.
- **Mientras están ahí no puedes gastarlos.** Para volver a usarlos tienes que recuperarlos, y eso lleva un plazo.

**Por qué la red crea un rendimiento.** Mientras el nodo que respaldas valida y firma, la red crea tokens nuevos para ti. Es la forma en que quien sostiene la red (manteniendo un nodo que firma, o respaldando a quien lo hace) recibe tokens con los que seguir usándola y de los que poder dar a otros. Con los ajustes de hoy da con holgura para usarla (el ejemplo del final lo calcula). Quien no aporta stake no lo recibe.

**No es un interés.** Nadie te lo paga con sus ganancias: son tokens que antes no existían, y se crean para todos los que tienen stake en nodos que firman, en el mismo porcentaje. Piensa en el caso extremo: si todo el mundo tuviera todos sus tokens en stake, todos recibirían lo mismo en proporción y nadie habría ganado nada frente a nadie. Lo que el rendimiento cambia es el reparto entre quien aporta y quien no: quien deja sus tokens sueltos tiene cada año una parte un poco menor del total. Y como rinde en proporción a lo que cada cual tiene, **quien tiene más stake recibe más**. Mientras casi todo el stake sea del autor, casi todo el rendimiento va a él, y casi todas las comisiones al nodo que reúne ese stake, que mantiene él; cómo está en cada momento se ve en **Red**.

**Una comparación, y dónde deja de valer.** Se parece a dejar una fianza para avalar a quien lleva las cuentas de la comunidad. Mientras lo hace bien, tu fianza está intacta y la comunidad te reconoce algo por haberla puesto. Si hace trampa, pierdes la parte que fije la penalización: por eso te conviene elegir a quién avalas. Deja de valer en dos puntos:

- **No es un depósito en un banco.** Nadie garantiza nada, no hay un fondo que te cubra y no hay a quién reclamar.
- **No hay dinero.** El token no se vende ni tiene precio. Tener más tokens es tener más voto y más margen para usar la red.

**Lo mínimo.** Según las reglas actuales, cada aportación es de 1 token como mínimo y un nodo admite stake de hasta 100 wallets distintas; si está lleno, tu operación falla (y paga su comisión). La red admite stake en un número limitado de nodos (ahora mismo, {{param:maxValidators}}). Si el nodo al que aportas no reúne el mínimo para validar, tu stake vota pero no rinde.

**El rendimiento hay que cobrarlo.** No aparece solo en tu saldo: se va acumulando a tu nombre. Pasa a tu saldo cuando pulsas **Cobrar** en la web, o automáticamente cada vez que cambias esa aportación. Mientras no lo cobras sigue siendo tuyo, pero no rinde a su vez. Si tienes stake en varios nodos, **Cobrar** firma una operación por cada uno.

**No aportes todo tu saldo.** Cobrar el rendimiento, recuperar tu stake y recoger lo recuperado son operaciones, y para firmar una operación hay que tener libre lo máximo que esa operación podría llegar a consumir, aunque luego consuma mucho menos y se te devuelva la diferencia. Ahora mismo ese máximo es de {{maxfee:stake}} para las operaciones de stake; lo que de hecho consumen ronda {{fee:1000}}. Quien aporta todo no puede ni cobrar su rendimiento hasta que reciba algo más. Cómo se calcula está en [Cómo funciona](11-como-funciona.md).

**Recuperar tu stake tiene un plazo.** (En la web el botón se llama **Retirar**.) Ocurren dos cosas distintas:

1. En el acto, esa cantidad **deja de contar**: no vota, no rinde y no ayuda a validar.
2. Hay un plazo de espera, que hoy es de {{param:unstakeDays}} días. Si es mayor que cero, los tokens no vuelven solos al terminar: tienes que recogerlos con el botón **Recoger lo disponible**.

El plazo existe para que quien haga trampa no pueda sacar su stake antes de que se le penalice. El que cuenta es el vigente en el momento en que pides recuperar: una votación posterior no alarga una espera ya empezada.

Puedes recuperar o mover tu stake aunque ese nodo esté apagado: la operación la atienden los demás. Hay dos excepciones. Si ese nodo pesa tanto que sin él la red se detiene, tu operación espera a que vuelva. Y no puedes sacar el stake del último validador que quede: la red no se deja sin ninguno.

**Mover el stake a otro nodo.** Puedes llevar tu stake de un nodo a otro sin sacarlo: sigue votando y, si el nodo nuevo valida, rindiendo. Lo que mueves queda «en tránsito» durante el mismo plazo: en ese tiempo no puedes recuperarlo ni volver a moverlo, y sigue respondiendo de una posible trampa del nodo que dejaste.

#### Qué riesgo corres

**Si el nodo hace trampa.** La única trampa que la red penaliza es la **doble firma**: que un validador firme, en el mismo intento, dos versiones distintas del mismo bloque. Es como firmar dos hojas 57 distintas: si las dos circulan, nadie sabe cuál vale. Las dos firmas son la prueba, y cualquiera puede presentarla. Cuando se presenta:

- se destruye una parte del stake de ese nodo (ahora mismo, el {{param:slashPct}} %), **de cada aportación, también de la tuya**;
- la sufre también el stake que esté en espera o en tránsito desde ese nodo en el momento en que se presenta la prueba;
- según las reglas actuales, quien presenta la prueba recibe una décima parte de lo penalizado, con un tope de 1 token; el resto se destruye.

Ese porcentaje es un ajuste: una votación puede cambiarlo mientras tu stake está dentro, y se aplica el vigente cuando se presenta la prueba.

Una doble firma puede venir de mala fe o de un error de quien mantiene el nodo (por ejemplo, arrancar dos veces el mismo nodo). A ti te cuesta lo mismo. Por eso aportar stake a un nodo es fiarse de quien lo mantiene.

**Si el nodo no firma** (está apagado, va lento o ha perdido la conexión). La red no penaliza, no aparta al nodo y no toca tu stake. Lo que pasa es más simple: el rendimiento solo se crea para los nodos que firman, así que mientras el nodo que respaldas no firma, tu stake en él no rinde. La web te avisa cuando se cumplen dos condiciones a la vez (ahora mismo, {{param:idleBlocks}} bloques seguidos sin firmar y {{param:idleHours}} horas así). Qué hacer lo decides tú: esperar, o mover tu stake a otro nodo.

La red penaliza la doble firma porque es lo único que se puede demostrar con una prueba que cualquiera comprueba. Para todo lo demás (un nodo lento, apagado o descuidado) no penaliza: avisa, y tú decides.

**Para qué sirve la penalización, si no hay dinero.** Para que la trampa quede probada en el libro y le cueste a quien la hace, y a quien le respaldó, justo aquello con lo que se decide: su peso. No es un freno tan fuerte como en una red cuyo token se compra y se vende. Al empezar valida un solo nodo, el del autor, y la red se sostiene en que quien la usa se fía de él.

### 1.3 Mantener un nodo que valida

Un nodo es un ordenador con el programa de la red, encendido y conectado. Cualquiera puede montar uno, y desde el primer momento enseña la web y los datos a quien entre por él.

Para que además **valide**, el nodo tiene que reunir un mínimo de stake a su nombre: ahora mismo, {{tokens:minStake}}. Puede aportarlo quien lo mantiene, otras personas, o una mezcla. Empieza a validar a partir del bloque siguiente a aquel en que alcanza el mínimo, y deja de hacerlo si baja de él (la red no permite quedarse sin ningún validador).

**Qué recibe quien mantiene el nodo.** Los bloques los escribe, por turnos, uno de los validadores (lo «propone»), y a cada uno le toca en proporción a su stake. Quien propone un bloque recibe, en la wallet del nodo, lo que no se destruye de las comisiones de ese bloque. Quien mantiene un nodo **no** cobra, por mantenerlo, el rendimiento del stake que otros le han aportado: ese rendimiento es de quien aportó. Si aportó stake propio, cobra el rendimiento de esa parte, como cualquiera.

Con los ajustes de hoy son cantidades pequeñas. Nadie mantiene un nodo por lo que recibe: se hace por sostener la red y por pesar en ella. No se buscan validadores: los nodos que validan son del autor y de personas que él conoce. El detalle está en [Ser validador](13-ser-validador.md).

## 2. Cómo se generan

**Los tokens nuevos solo se crean como rendimiento del stake.** No hay otra fuente con las reglas y el programa actuales. Votar no crea tokens. Proponer bloques no crea tokens (reparte comisiones que ya existían). Publicar aplicaciones tampoco.

Cómo funciona:

- Cada bloque lleva dentro las firmas de los validadores que dieron por bueno el bloque anterior.
- Por cada nodo que firmó, el programa crea tokens nuevos: un porcentaje anual del stake de ese nodo, **en proporción al tiempo transcurrido** desde el bloque anterior. El porcentaje es un ajuste: ahora mismo, el {{pct:rewardBps}} % al año. Si una votación lo pusiera a cero, no se crearía ningún token.
- Lo creado se reparte entre **quienes aportaron** stake a ese nodo, según lo que aportó cada uno.
- Depende del tiempo, no del número de bloques: fabricar muchos bloques no da más.
- Cuando no hay operaciones no se producen bloques. Si pasa mucho tiempo entre dos bloques, solo cuenta una parte de ese tiempo: hay un máximo, que ahora mismo es de {{param:rewardMaxDays}} días.

Un caso aparte, que no crea tokens: quien pide que se retire un contenido de la red (lo explica [Por qué existe y qué defiende](10-valores.md); no tiene que ver con recuperar stake) deja un depósito, y ese depósito se reparte entre los primeros que votan su petición (también quien la hizo, si tiene stake). Son tokens que ya existían y cambian de manos. Lo mismo pasa con **Pedir tokens**: no crea nada, entrega tokens que alguien puso antes en el fondo de entregas.

## 3. Cuándo se destruyen

Destruir un token (también se dice «quemarlo») es que deja de existir: el total de la red baja.

**En cada comisión.** De la comisión de cada operación se destruye la parte que fija un ajuste (ahora mismo, el {{param:burnPct}} %; una votación puede dejarla en nada o en todo) y lo demás va al nodo que propuso el bloque. Lo mismo ocurre con lo que se paga por publicar una aplicación, alquilar un nombre o un dominio, o crear un almacén de datos adicional.

**En las penalizaciones.** Lo que pierde un nodo por una doble firma se destruye, salvo la pequeña parte que recibe quien presentó la prueba.

**En restos menores.** El depósito de una petición de retirada de contenido que nadie vota se destruye, igual que las fracciones que sobran al repartir.

**Por qué el total no crece sin freno.** El rendimiento crea tokens; las comisiones destruyen tokens. Cuanto más se usa la red, más se destruye. Que el total suba o baje depende de cuál de las dos cosas pesa más en cada momento, y eso depende a su vez de dos ajustes que se votan: el porcentaje de rendimiento y la parte de las comisiones que se destruye. La web lleva la cuenta a la vista, en **Libro**: lo creado menos lo destruido es lo que existe.

## Un ejemplo con números

Este ejemplo usa **cifras inventadas**, elegidas para que la cuenta sea fácil. No son las de la red: las que rigen hoy son las que aparecen arriba con «ahora mismo».

*Supón* que el rendimiento fuese del 4 % al año, que de cada comisión se destruyese el 40 % y que la penalización por doble firma fuese del 10 %.

**El rendimiento.** Aportas 1.000 tokens a un nodo que valida y firma todos los bloques durante un año entero.

```
1.000 tokens × 4 % = 40 tokens al año
40 tokens ÷ 365 días ≈ 0,11 tokens al día
```

Al cabo del año tendrías acumulados unos 40 tokens, que pasan a tu saldo cuando los cobras. Si el nodo estuviese un mes entero sin firmar, ese mes no rendiría: unos 36,7 en vez de 40.

**La comisión.** Envías tokens a alguien y, *supón*, la operación consume 0,001 tokens.

```
0,001 tokens × 40 % = 0,0004 se destruyen
0,001 − 0,0004      = 0,0006 van al validador que propuso el bloque
```

Para hacerse una idea de la escala: con esa comisión, los 40 tokens del año dan para unas 40.000 operaciones. Con esas cifras da con holgura para usar la red y para dar a otros.

**La penalización.** El nodo donde tienes tus 1.000 tokens firma dos versiones del mismo bloque en el mismo intento, y alguien presenta la prueba.

```
1.000 tokens × 10 % = 100 tokens que pierdes
```

Te quedan 900 en stake. Lo que ya habías acumulado de rendimiento sigue siendo tuyo.

**Siguiente:** [Seguridad práctica](04-seguridad-practica.md)

# 0049 · Pedir tokens: un fondo de entregas, una entrega por intervalo en toda la red, y una petición que solo existe si prospera

**Estado:** vigente. Su ronda de ataque fue la 19 (un fallo grave, corregido: ver «Revisión») y la 20 lo confirmó.
Protocolo 4.

## Contexto

Para probar la red hacen falta unos pocos tokens, y hasta ahora solo había una forma de conseguir los primeros:
escribir al autor con una dirección. Eso obliga a pedírselos a una persona, a esperar a que conteste, y a darle un
dato (la dirección, desde un correo). El autor pidió un botón **«Pedir tokens»** en la web con estas condiciones:

- gratis del todo y sin dar ningún dato: quien pide no tiene tokens, así que no puede pagar comisión;
- una cantidad muy pequeña, **X tokens cada H horas**, con X y H como ajustes votables; con X = 0 no se puede pedir;
- los tokens salen de **un sitio concreto y limitado**: si se acaba, no se entrega nada;
- **queda registro** de cuánto se ha entregado por esta vía;
- si no ha pasado el tiempo mínimo, no se puede pedir **y no se cobra nada a nadie**.

Lo delicado es lo primero. En esta red toda operación que entra en el libro la paga quien la firma, salga bien o
mal; es lo que impide escribir en el libro sin coste (`docs/seguridad-lecciones.md`, rondas 10 y 12). La única
excepción era la denuncia de una doble firma, y la primera versión de esa excepción permitió escribir 2 GB por hora
gratis, porque la condición que justificaba no cobrar no se comprobaba de verdad (ronda 10). Una operación que
puede firmar **cualquier wallet recién creada, sin saldo**, es la versión más peligrosa de ese mismo problema.

## Decisión

**1. Un fondo, no la wallet de nadie.** Las reglas no sacan tokens de la wallet de una persona sin su firma. Hay un
**fondo de entregas** en el estado del root (`handout = { pool, given, count, last }`) que cualquiera dota con una
operación corriente y pagada, `handout_fund({ amount })`. No hay operación para sacar lo dotado: lo dado, dado. El
saldo del fondo entra en la ecuación de suministro como cualquier otro saldo retenido por las reglas (lo emitido =
saldos + bloqueado + stake + colas + ofertas + rendimiento por cobrar + fondo de entregas), y cada dotación y cada
entrega son movimientos del libro con su concepto (`handout_fund`, `handout`) y la cuenta `handout`.

**2. El límite es global, no por wallet.** `handout_claim({})` entrega `handoutAmount` a quien firma si y solo si
el ajuste es mayor que 0, han pasado `handoutHours` horas (hora de bloque) desde la última entrega, y el fondo
tiene al menos esa cantidad. **Una entrega en toda la red por intervalo.** Crear wallets es gratis, así que un
límite por wallet no limita nada; con el límite global, del fondo no sale más que X cada H horas, pida quien pida
y cuantas veces pida. No se pregunta ni se comprueba nada sobre quien pide.

**3. Dos ajustes votables**, como los demás: `handoutAmount` (por defecto **0, desactivado**; máximo 1.000 tokens)
y `handoutHours` (por defecto 24; entre 1 y 8.760). Una red anterior los recibe, desactivados, con el primer bloque
de las reglas nuevas (`ADDED_PARAMS`, como los anteriores).

**4. La petición es gratis, y no existe si no puede prosperar** (núcleo, **protocolo 4**). Es la regla que lo
sostiene todo:

> Una operación `root.handout_claim` **solo es válida si, en ese punto del bloque, prospera.** Si prospera no paga
> comisión (ni base ni cómputo) ni necesita saldo. Si no prospera, no es una operación fallida: no es una operación.

Consecuencias, cada una con su prueba:

- **En un bloque** (`#execute`): la petición se ejecuta antes de anotar nada, ni siquiera el nonce. Si las reglas
  la rechazan (ajuste a 0, intervalo, fondo corto, red parada, reglas que no la conocen), la operación es inválida:
  quien propone la omite, y un bloque que la lleve no lo vota nadie. Si prospera, ese mismo resultado es el que se
  aplica: no se ejecuta dos veces.
- **La forma es exacta**: `{ service, method, args: {}, from, nonce }`. Un argumento, un pago, un zip o un campo de
  más la invalidan.
- **Una por bloque**, lo imponga o no el fichero de reglas vigente: la segunda es inválida sin ejecutarse.
- **Tope de cómputo propio y fijo** (`K.HANDOUT_GAS`, 5.000; la operación gasta unas 600): como no se paga, no
  depende de ningún ajuste votable.
- **Quién decide si prospera son las reglas, ejecutadas una sola vez por el núcleo.** No hay una segunda copia de
  sus condiciones en el núcleo que pueda discrepar.
- **En la cola de un nodo** (`admit`, `prune` en `src/node.js`): el nodo pregunta al núcleo
  (`kernel.claimProblem`), que ejecuta, sin aplicar nada, un bloque que llevase solo esa operación **por el mismo
  camino por el que se validan los bloques propuestos**. No es otra comprobación: es la misma. Además, como lo que
  no cuesta nada a quien lo envía necesita su límite en la entrada (ronda 12): en la cola de un nodo cabe **una**
  petición; tras cada bloque se vuelve a comprobar y, si ya no prosperaría, se descarta y se le dice a quien
  esperaba; y un «no» que no depende de quién pide se recuerda mientras no cambie el estado, para que una avalancha
  de peticiones sin futuro no haga ejecutar las reglas una y otra vez.
- **El nonce** funciona como siempre: una wallet nueva empieza en 0, la petición lleva el 1, y una petición ya
  atendida no se repite.

Antes del protocolo 4 nada de esto existe: `handout_claim` es una operación corriente que las reglas rechazan con
`no_method` (y paga, como cualquier operación desconocida), y `handout_fund` lo mismo. Un libro anterior se
recalcula igual. Los dos órdenes de adopción son seguros y están probados: reglas nuevas con protocolo 3 (las
reglas se niegan mirando `ctx.protocol`) y protocolo 4 con reglas anteriores (la petición no prospera porque las
reglas no la conocen, luego no existe).

**5. API, web y CLI.** `/_/api/status` da `handout: { amount, hours, pool, given, count, last, next }` (`amount` es
0 mientras la red no esté en el protocolo 4) y `supply.handout`. En la web, el botón **Pedir tokens** aparece en
la pantalla de la wallet solo si `amount > 0`, dice cuánto entrega y, si ahora no se puede, por qué; a quien crea
su primera wallet se le ofrece en la bienvenida. El registro del fondo y «Dotar el fondo de entregas» están en
Libro › Suministro. CLI: `webchain handout`, `handout fund <cantidad>`, `handout claim`.

## Alternativas descartadas

- **Sacar de la wallet fundadora (o de «una wallet concreta») directamente.** Sería la primera regla de la red que
  mueve tokens de la wallet de una persona sin su firma, y convertiría esa wallet en parte del mecanismo: si su
  dueña la vacía, la mueve o la pierde, cambia el comportamiento de la red. Con un fondo, quien quiere dotar firma
  una vez y ahí acaba su papel.
- **Límite por wallet** («cada wallet puede pedir una vez al día»). Crear wallets es gratis: no limita nada. Mil
  wallets vacían cualquier fondo en un bloque.
- **Que lo haga un nodo con una clave en un servidor** (el servicio de siempre: una web que envía tokens con una
  clave caliente). Es un punto central que alguien tiene que mantener y proteger, con una clave con saldo en una
  máquina conectada; decide una persona a quién atiende; y las defensas habituales contra el abuso (captcha,
  cuenta, IP) son justo los datos que no se quieren pedir.
- **Cobrar la comisión al fondo.** Entonces cada petición, prospere o no, costaría algo al fondo: quien enviase
  peticiones sin parar lo vaciaría en comisiones sin entregar un token. Es lo que el autor señaló («alguien podría
  spamear la petición y vaciarla en un momento»). Con comisión cero y petición inexistente si no prospera, no hay
  nada que vaciar.
- **Admitir la petición fallida como operación gratuita** (anotada en el libro con su error). Es escribir en el
  libro gratis: la ronda 10, otra vez.
- **Duplicar en el núcleo las condiciones de las reglas** para decidir sin ejecutarlas. Dos caminos para lo mismo
  (`CLAUDE.md`): el día que las reglas cambien, discrepan.
- **Una prueba de trabajo o un coste simbólico para pedir.** No hace falta: el ritmo de salida ya está acotado por
  X/H, y cualquier coste lo es también para la persona a la que se quiere ayudar.
- **Sortear la entrega entre quienes piden.** Toda aleatoriedad de esta red sale de datos que alguien elige
  (lección 1): se ha preferido una regla sin azar, aunque favorezca a quien llega antes.

## Consecuencias

- Quien no tiene tokens puede conseguir los primeros sin hablar con nadie, si la red los entrega y el fondo tiene.
- El fondo solo baja a razón de X cada H horas: un fondo de F tokens dura, como poco, F ÷ X intervalos de H horas.
- Hay una segunda operación que no paga comisión. Su coste para la red está acotado por construcción: como mucho
  una por bloque y por intervalo, de tamaño fijo, con cómputo fijo.
- `K.PROTOCOL` pasa a 4: las redes nuevas nacen en él; las existentes lo adoptan con la propuesta de protocolo de
  siempre y, aparte, instalan las reglas con `propose upgrade root`.
- La app del Ledger todavía no firma estas dos operaciones (pendiente de la 0.1.5): la web lo dice a quien lo
  intenta con una cuenta de Ledger.

## Límites conocidos

- **Un programa puede llevarse todas las entregas.** Gana la primera petición válida de cada intervalo, y un
  programa que pida en el instante exacto llegará antes que una persona. Es así a propósito: impedirlo exigiría
  saber quién pide. Lo que cuesta está acotado: X cada H horas, ni un token más, hasta que el fondo se acabe o el
  stake baje X a 0. No rompe nada; hace que el botón le sirva de poco a una persona, y entonces la respuesta es de
  gobierno (bajar X, o dejar de dotar), no técnica.
- **Quien propone el bloque va primero.** Un validador puede incluir su propia petición antes que las demás, y
  elegir la hora del bloque dentro del margen que los demás aceptan (unos segundos) para que valga antes. Mismo
  coste acotado. No se ha intentado evitar: es la misma ventaja que tiene quien propone en cualquier red.
- **El intervalo corre con la hora de los bloques**, y sin operaciones no hay bloques: en una red en reposo la
  siguiente entrega vale en cuanto alguien la pide pasado el plazo (la cola calcula con la hora que tendría el
  bloque), pero el «disponible a partir de» de la web sale del reloj de quien mira.
- **Una petición por nodo en espera, y gana la del nodo que propone.** Dos personas que pidan a la vez por nodos
  distintos pueden ser admitidas las dos; una entra y a la otra se le dice que llegó tarde. Si piden por el mismo
  nodo, a la segunda se le dice en el acto.
- **La caché del «no» en la cola supone que la respuesta de las reglas no depende de quién pide.** Es cierto con
  las reglas actuales. Si unas reglas futuras la hicieran depender de quien pide, un nodo podría rechazar en su
  cola, durante un bloque, una petición que sí habría prosperado. Nunca al revés, y nunca en un bloque: ahí decide
  siempre el núcleo.
- **Comprobar una petición cuesta ejecutar las reglas** (unos 10 ms en la máquina de desarrollo: el mantenimiento
  del bloque y la petición). La cola lo hace como mucho una vez por petición admitida y una vez por bloque para
  recordar el «no».
- **`K.HANDOUT_GAS` es un número** medido con `test/gas.js` (12 % de uso). Si unas reglas futuras hicieran más
  cara la petición, dejaría de prosperar (falla hacia el lado seguro: nadie puede pedir) hasta subirlo por versión
  de protocolo.
- **Lo dotado no se recupera**, tampoco si el stake desactiva las entregas para siempre. Recuperarlo exigiría unas
  reglas nuevas, aprobadas por 2/3.
- **Sin probar:** un aparato Ledger (no las firma); máquinas distintas; el paso del protocolo 3 al 4 en una red
  real con carga (está probado en el núcleo, no con nodos); una red real cuyas reglas sean las anteriores.

## Revisión (ronda 19)

La ronda de ataque de este mecanismo encontró que se podía escribir gratis en el libro rellenando el campo de la
firma de la petición: la firma se leía como hexadecimal «hasta donde se pueda», y lo que venía detrás viajaba con la
operación. La afirmación de este documento («la forma es exacta») no cubría ese campo.

Decisión: **una firma tiene una sola forma** (64 bytes en hexadecimal, en minúsculas), y se exige en la función que
verifica (`isSig`, `verify` en `src/crypto.js`), para todo lo firmado en la red. Rige desde la versión 4 del
protocolo; los bloques anteriores se reejecutan con la lectura antigua. La entrada de un nodo la exige siempre.

## Revisión (ADR 0050, protocolo 5)

Este documento decía que la segunda operación gratuita tiene un coste «acotado por construcción… de tamaño fijo». Era
cierto para `handout_claim` (290 bytes como mucho, medido) pero la **primera** operación gratuita, la denuncia de una
doble firma, admitía argumentos de más que nadie miraba: hasta 32 KB de relleno sin coste por denuncia. Desde la
versión 5 la denuncia es gratuita solo en su forma exacta (1.002 bytes como mucho), y toda operación que paga comisión
paga además por los bytes que ocupa ([0050](0050-el-tamano-de-una-operacion-se-paga.md)).

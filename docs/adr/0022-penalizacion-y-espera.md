# 0022 · Penalización por doble firma y espera al retirar stake

**Estado:** vigente, con dos cambios posteriores en [0026](0026-endurecimiento.md): el stake en espera lo recoge
su dueño con `withdraw` (ya no se devuelve solo), y el validador recuerda lo que firmó tras un reinicio. Resuelve en parte el riesgo más grave que figuraba en [0018](0018-riesgos-y-deuda.md).

## Contexto

El consenso por stake ([0005](0005-consenso-proof-of-stake.md)) se sostiene en que atacar cueste. Hasta ahora
no costaba: un validador podía firmar dos bloques distintos a la misma altura (el ataque con el que se intenta
partir la red) sin perder nada, y el stake se retiraba al instante, así que aunque se le penalizase podría
haberlo sacado antes.

## Decisión

### Qué se considera prueba

Dos votos del **mismo validador**, de la **misma fase** (prevoto o precompromiso), para la **misma altura y
ronda**, por **bloques distintos**, ambos con firma válida. Es evidencia objetiva: no depende de quién la
presente ni de cuándo.

Votar por bloques distintos en rondas distintas es legítimo (así avanza el consenso cuando un proponente falla)
y no es prueba de nada.

### Quién la comprueba

La lógica del root no puede verificar firmas (corre en un intérprete sin criptografía). Lo hace **el núcleo**,
antes de ejecutar la operación `report`: si la prueba es válida, pasa a la lógica una marca (`ctx.evidence`) que
solo él puede poner; si no, la operación se rechaza con `bad_evidence`. Es el mismo patrón que la comprobación
de los `.zip` adjuntos.

### Qué pasa al aceptarla

En `root/logic/stake.js`:

- se destruye un porcentaje del stake de ese nodo (`slashPct`, **5 %** por defecto), repartido en proporción
  entre quienes lo pusieron;
- **también del stake que estuviera en espera de retirada** de ese nodo;
- quien presenta la prueba recibe una décima parte de lo penalizado; el resto se destruye;
- se anota para no penalizar dos veces la misma falta (misma altura, ronda y fase);
- todo queda en el libro con el motivo `slash`.

### Quién la presenta

Cualquiera puede. En la práctica lo hacen los nodos: cuando el consenso recibe un segundo voto distinto de un
validador, con firma válida, el nodo firma y envía la denuncia automáticamente con su propia wallet. Necesita
saldo para la comisión; si no lo tiene, lo deja en su registro.

### Espera al retirar

Retirar stake ya no es inmediato:

1. El importe **deja de contar al instante**: ni valida, ni rinde, ni vota.
2. Queda retenido en una cuenta de espera durante `unstakeDays` (**3 días** por defecto).
3. Pasado el plazo, el mantenimiento del siguiente bloque lo devuelve a su dueño.

Durante la espera sigue expuesto a penalización. Con el plazo a cero, la retirada vuelve a ser inmediata.

### Redes existentes

Los dos ajustes nuevos los incorpora la propia lógica al activarse, como se hizo con los dominios
([0019](0019-dominios-propios.md)).

## Alternativas descartadas

- **Penalizar también la inactividad** (un validador que no firma). Castiga los fallos honestos y es fácil de
  provocar atacando la conexión de un nodo. Se dejó fuera a propósito; un nodo inactivo simplemente deja de
  cobrar.
- **Destruir todo el stake.** Desproporcionado para una red donde la doble firma puede venir de un error de
  operación (el mismo nodo arrancado dos veces).
- **Penalizar solo al operador.** Quien pone stake en un nodo lo respalda; si no arriesga nada, no tiene motivo
  para elegir bien. Es el mismo criterio que en otras redes.
- **Que solo los validadores puedan denunciar.** No hay motivo: la prueba se verifica sola.
- **Verificar las firmas en la lógica del root.** Exigiría exponer criptografía al intérprete.

## Consecuencias

- Atacar la red firmando doble ya cuesta, y no se puede huir retirando el stake antes.
- **Quien pone stake en el nodo de otro asume su riesgo.** La web lo dice junto al formulario.
- Retirar stake tarda tres días. Es fricción deliberada.
- **Lo que sigue sin cubrir:**
  - Solo se penaliza la doble firma de votos. Proponer dos bloques distintos en la misma ronda no se penaliza.
  - Un validador que se reinicia a mitad de una altura no recuerda qué firmó, y podría firmar dos veces sin
    mala intención. Los nodos deberían persistir su último voto. Con esta decisión, ese fallo pasa a costar
    dinero: es lo siguiente que conviene arreglar.
  - La detección depende de que algún nodo vea los dos votos. Un atacante que los enseñe a mitades distintas de
    la red puede retrasar la detección, no evitarla si los nodos se comunican.
  - El porcentaje es fijo por falta; no crece si participan muchos validadores a la vez, como hacen otras redes.
- Probado: solo vale como prueba el par correcto (se rechazan el mismo voto dos veces, rondas distintas, firma
  ajena, otro validador, altura imposible); se destruye el 5 % incluido el stake en espera; quien denuncia cobra
  el 10 %; no se penaliza dos veces; el libro sigue cuadrando; el consenso detecta la doble firma; y la espera
  de retirada se cumple.
- **No probado:** una doble firma real entre nodos en marcha (haría falta un nodo modificado para hacer trampa).

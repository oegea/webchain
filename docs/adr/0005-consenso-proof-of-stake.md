# 0005 · Proof of stake con finalidad inmediata (Tendermint)

**Estado:** vigente.

## Contexto

El primer prototipo tenía un solo validador que sellaba un bloque por operación. Se pidió expresamente lo
contrario: «no quiero un prototipo de un solo validador; han de poder unirse más nodos, y cada nodo debe atender
peticiones y validar. Ha de ser sencillo pero seguro». La inspiración declarada era Solana: proof of stake,
votaciones por stake, quema de token.

## Decisión

Consenso BFT por stake siguiendo el algoritmo de Tendermint («The latest gossip on BFT consensus»), implementado
en `src/consensus.js`.

- **Validadores**: los nodos con stake igual o superior al mínimo. El conjunto que valida la altura *h* es el
  que resulta tras el bloque *h − 1*.
- **Proponente**: por cada altura y ronda se sortea uno, con probabilidad proporcional a su stake. El sorteo es
  determinista (se deriva de la huella del bloque anterior y del número de ronda).
- **Dos fases de voto**: prevoto y precompromiso. Un bloque es **definitivo** cuando lo precompromete más de 2/3
  del stake. No hay reorganizaciones.
- **Validar es re-ejecutar**: cada validador ejecuta el bloque propuesto y compara una huella del resultado
  (escrituras, recibos, recompensas y eventos) con la que declara el bloque. Si no coincide, vota en contra.
- **Bloqueo**: quien ve 2/3 de prevotos por un bloque queda comprometido con él en esa altura; solo cambia si ve
  2/3 de prevotos por otro en una ronda posterior. Es lo que impide que se confirmen dos bloques distintos.
- **Tiempos de espera** crecientes por ronda: si el proponente no aparece, se pasa a la siguiente.
- Cada bloque lleva las firmas del anterior (`lastCommit`): sirven para pagar el rendimiento del stake y para
  que un nodo nuevo verifique la cadena.

### Sin bloques vacíos

Si no hay operaciones pendientes no se producen bloques. Los temporizadores solo se arman cuando hay algo que
hacer (una operación en cola o actividad de consenso). Así la cadena no crece en reposo y el libro no se llena
de páginas en blanco.

### Tolerancia

Aguanta hasta 1/3 del stake caído o malicioso. Con menos de 2/3 activo **se detiene sin bifurcarse**, y continúa
cuando vuelve el quórum. Está probado con 4 validadores: cae uno y la red sigue; caen dos y se para; vuelve uno
y la operación pendiente se confirma.

## Alternativas descartadas

- **Proof of History y ejecución paralela de Solana.** Son optimizaciones de rendimiento que aquí no hacen falta
  y multiplican la complejidad.
- **Una sola ronda de voto.** Más simple, pero sin la fase de bloqueo dos proponentes en rondas distintas pueden
  conseguir 2/3 cada uno: bifurcación.
- **Cadena más larga (estilo Nakamoto) con stake.** No da finalidad inmediata, y para una red que sirve
  aplicaciones interesa que «confirmado» signifique definitivo.
- **HotStuff u otros.** Válidos; se eligió Tendermint por ser el más documentado y directo de implementar.

## Consecuencias

- Una operación confirmada es definitiva en uno o dos segundos en una red local.
- Hace falta más de 2/3 del stake en línea para avanzar. Quien controle más de 1/3 puede detener la red, aunque
  no pueda falsear nada.
- **Deuda grave:** no hay penalización de stake (slashing). Un validador que firma dos bloques distintos en la
  misma altura no pierde nada, y el stake se retira al instante. Sin eso, el coste de atacar es bajo. Ver
  [0018](0018-riesgos-y-deuda.md).
- Un validador que se reinicia a mitad de una altura no recuerda qué firmó. Los demás ignoran un segundo voto
  suyo para la misma ronda, pero conviene persistir el último voto firmado.
- Los mensajes de consenso viajan por HTTP sin garantía de entrega; cada nodo reenvía los suyos cada segundo
  mientras hay actividad.

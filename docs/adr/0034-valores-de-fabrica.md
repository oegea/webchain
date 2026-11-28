# 0034 · Valores de fábrica de una red nueva: cuántos tokens, cuánto stake y por qué

**Estado:** vigente. Sustituye los valores iniciales de [0008](0008-economia.md).

## Contexto

El autor preguntó qué parámetros pondría por defecto para que: nadie pueda quitarle el control de la red de un
día para otro, sin que el token quede «hiperdevaluado»; operar sea barato, en proporción parecida a Solana; y no
se quede sin tokens publicando sus propias apps.

Al revisarlo apareció un problema del reparto original: la red nacía con 1.000 millones de tokens libres en la
wallet fundadora y solo 1 millón en stake. El control no depende de cuántos tokens existen, sino de cuántos están
en stake: con ese reparto, quien recibiera 2 millones «para publicar» y los aportase como stake pasaba a tener la
mayoría que decide.

## Decisión

### La regla

Para decidir solo hacen falta más de dos tercios del stake. Si quien funda tiene S en stake, los demás no pueden
sumar más de S/2 sin quitarle esa mayoría. Luego **lo que protege el control es tener en stake mucho más de lo
que se reparte**.

### Los valores

| Ajuste | Antes | Ahora | Motivo |
| --- | --- | --- | --- |
| Tokens con que nace la red | 1.001.000.000 | **100.000.000** | Cifras legibles. El tamaño es solo una escala. |
| Stake inicial del primer nodo | 1.000.000 | **60.000.000** | Nadie alcanza un tercio sin recibir 30 millones del fundador. |
| Libres en la wallet fundadora | 1.000.000.000 | **40.000.000** | Para publicar, repartir y dotar a futuros validadores. |
| Stake mínimo para validar | 1.000 | **10.000** | Ser validador exige una cantidad que solo se obtiene por cesión. |
| Rendimiento anual del stake | 5 % | **3 %** | Menos emisión; es además lo que más recuerda a un producto financiero ([0025](0025-marco-legal.md)). |
| Espera al retirar stake | 3 días | **7 días** | Más margen para penalizar y para reaccionar. |

El resto no cambia: una operación consume unas 0,0005, publicar cuesta 0,001 por KB, un nombre largo 0,01 al día.

Al crear una red, `webchain init --supply <total> --stake <stake>` fija el total y cuánto de él respalda al primer
nodo; el resto queda libre.

### Qué significa en la práctica

- Con 40 millones libres, publicar cien apps de 10 MB consume unos 1.000 tokens, y una operación 0,0005. Quien
  funda no se queda sin tokens.
- A una persona que solo va a publicar le bastan 100 tokens para años. Está cinco órdenes de magnitud por debajo
  de lo que haría falta para disputar el gobierno.
- Para incorporar un validador hay que cederle al menos 10.000.

### Frente a Solana

En proporción al total, una operación cuesta aquí unas sesenta veces más que en Solana, y guardar datos, menos.
No se baja la comisión: los tokens no tienen precio, así que para quien usa la red es irrelevante, y es lo que
frena el abuso.

## Alternativas descartadas

- **Mantener 1.000 millones.** No aporta nada y hace más probable el reparto peligroso (mucho libre, poco en
  stake).
- **Todo en stake desde el génesis.** Quien funda no tendría con qué publicar ni qué ceder sin retirar stake, y
  retirar tarda siete días.
- **Un tope a lo que puede aportar una wallet.** Se esquiva con varias wallets.

## Consecuencias

- Las redes ya creadas no cambian: los ajustes viven en su cadena y se modifican por votación. El reparto inicial
  no se puede cambiar después; sí se puede aportar más stake.
- Las pruebas fijan sus propios valores para no depender de los de fábrica.
- Ceder el gobierno ([0021](0021-naturaleza-del-proyecto.md)) sigue siendo repartir tokens para que otros aporten
  stake: con estas cifras, hace falta ceder al menos 30 millones para dejar de decidir en solitario.

## Revisión (posición actual sobre el reparto)

Este documento describe el reparto y la incorporación de validadores como se planteaban entonces. La posición actual es otra: el token no se vende y se da gratis a quien lo pide para probar la red; no se buscan validadores ni hay convocatoria, y el stake solo se cede a personas que el autor conoce personalmente, hablándolo con ellas, sin condiciones ni cantidades publicadas. El protocolo es abierto y cualquiera puede montar un nodo. Está explicada en `root/docs/es/02-el-token.md`, `root/docs/es/13-ser-validador.md` y `root/docs/es/15-el-token-y-la-ley.md`.

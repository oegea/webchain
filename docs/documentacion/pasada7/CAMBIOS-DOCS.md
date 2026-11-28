# Pasada 7 · cambios en `root/docs/es/` respecto al commit `d04777e` (la versión ya traducida)

Tres cambios de fondo, los tres decididos por el autor:

1. **Los tokens se piden con el botón «Pedir tokens»** de la web, no escribiendo al autor. La red los entrega sola, desde un fondo de entregas, una cantidad cada cierto número de horas (dos ajustes votables).
2. **El presupuesto público ya no lleva cifra en el stake para otras personas** (páginas 02 y 12).
3. **La palabra «oferta» desaparece** de todo lo que se refiera a cesiones con restricción. Solo queda, como término de la norma («oferta pública», «oferente», «ofertar»), en `15-el-token-y-la-ley.md` y en la página Legal de la web.

Este documento da, por fichero, cada tramo que cambia con su texto anterior y su texto nuevo **exactos** (sacados de la diferencia real, no reescritos a mano). «NUEVO» = tramo añadido; «QUITADO» = tramo que desaparece; «CAMBIA» = se sustituye. Los bloques van entre `~~~~` porque algunos contienen bloques de código.

## Antes de traducir: reglas de esta pasada

- **Marcadores nuevos.** Aparecen `{{tokens:handoutAmount}}` y `{{param:handoutHours}}` en las páginas 02, 03, 05, 11 y 12 (una vez cada uno en cada página). Se copian tal cual. `node test/docs.js` falla mientras una traducción no tenga exactamente los mismos marcadores que la página española.
- **Enlaces internos nuevos.** La 05 gana un enlace a `02-el-token.md`; la 12, uno a `11-como-funciona.md`; la 15, uno a `02-el-token.md`. La prueba compara también los enlaces internos con los de la página española.
- **Ningún título de página (`# …`) cambia**: `root/docs/index.json` y `docs/documentacion/titulos/` no se tocan. Cambian dos títulos interiores: en la 03, «1.1 Recibirlos de otra persona» pasa a «1.1 Pedirlos a la red, o recibirlos de otra persona»; en la 11 hay un apartado nuevo, «Pedir tokens». Ningún enlace apunta a esas anclas.
- **Nombres de la interfaz.** Lo que va en negrita es el texto de un botón o de un rótulo y tiene que coincidir con `root/i18n/<idioma>.js`: **Pedir tokens** = `handout.title`; **Dotar el fondo de entregas** = `handout.fund`; **Suministro** = `ledger.tab.supply`; **Cesiones pendientes** = `hold.offers` (clave que cambia en esta pasada: ver `CAMBIOS-I18N.md`); **Tu wallet está lista** = `create.done.title`; **Tu wallet está vacía.** = `home.empty.title`; **Ver mi dirección** = `home.empty.cta`.
- **Vocabulario (viene del análisis legal; no es estilo):**
  - «pedir» / «petición»: nunca el equivalente de «reclamar» (*claim*), ni «airdrop», ni «faucet» / «grifo», ni «reparto», «campaña», «regalo», «bonus», «giveaway».
  - «gratis»: sin ningún matiz de promoción.
  - «fondo de entregas», «entrega», «dotar el fondo»: palabras neutras. Nada de «recompensa», «incentivo» o «premio».
  - No se añade nunca «todavía», «por ahora» o «de momento» delante de «no se vende» o «no tiene precio». No aparece ninguna mención a precio, mercado, cotización o valor en dinero.
  - Los ajustes votables no llevan cifra fija: donde el español pone un marcador, la traducción pone el mismo marcador.
- **La palabra de «oferta» en cada idioma.** Donde el español decía «oferta» para una cesión pendiente, la traducción tenía su equivalente (en inglés, *offer*; etc.). Hay que quitarlo igual que en español: la cesión con restricción es una «cesión» (o «envío con restricción») «pendiente de aceptar», y se «envía», «acepta», «rechaza» o «retira». El término de la norma («oferta pública», «oferente», «ofertar») se conserva **solo** en la página 15 y en las claves `legal.*`, con la palabra que use la versión oficial del Reglamento (UE) 2023/1114 en esa lengua.
- **Prueba permanente.** `test/docs.js` tiene un bloque nuevo, «Vocabulario: «oferta» solo aparece como término de la norma», con una lista `VETADOS` por idioma. La española está rellena; **las otras doce están vacías a propósito**. Al terminar tu idioma, añade ahí su término (una expresión regular por forma, o un texto literal en las lenguas sin separación de palabras) y comprueba que `node test/docs.js` pasa: vigila `root/i18n/<idioma>.js` (todas las claves menos `legal.*`) y `root/docs/<idioma>/` (todas las páginas menos la 15). Cuidado con los falsos positivos: el verbo corriente («el nodo no ofrece HTTPS», *the node offers HTTPS*) no se veta en español; elige el patrón de tu lengua con el mismo criterio y, si el nombre y el verbo coinciden (como *offer* en inglés), decide con el autor si se reescriben también esos usos.
- **Lo que no se traduce:** `root/docs/llms.txt` (está solo en inglés y ya está actualizado en esta pasada) y los `README`.

Páginas con más cambio, que conviene releer enteras después de traducir: **02** (presupuesto y «Tokens para quien prueba la red»), **05** (apartado 2), **11** (apartado nuevo «Pedir tokens») y **15**.

## 01-que-es.md

### 01-que-es · 1 · CAMBIA

Antes:

~~~~
Al empezar, casi todos los tokens los tiene una persona, el autor. Los da gratis: quien quiera probar la red puede pedírselos.
~~~~

Ahora:

~~~~
Al empezar, casi todos los tokens los tiene una persona, el autor. Se dan gratis: quien quiera probar la red los pide con el botón **Pedir tokens**.
~~~~


## 02-el-token.md

Cambia una frase del paso 2, dos del apartado «El token no se vende», una viñeta de las restricciones, **la tabla del presupuesto y todo el cálculo que la sigue** (se reescribe sin la cifra del stake para otras personas: el orden de las filas cambia y desaparecen dos) y el apartado «Tokens para quien prueba la red».

### 02-el-token · 1 · CAMBIA

Antes:

~~~~
**2. El programa no tiene un dueño que dé permisos.** Un servicio corriente lo resuelve con permisos y cuotas: «a ti te dejo publicar tanto». Aquí el límite es algo que cada persona puede tener, gastar y pasar a otra sin pedir permiso. Eso es el token. Al empezar, casi todos los tiene una persona, el autor, que los da gratis a quien se los pide para probar la red.
~~~~

Ahora:

~~~~
**2. El programa no tiene un dueño que dé permisos.** Un servicio corriente lo resuelve con permisos y cuotas: «a ti te dejo publicar tanto». Aquí el límite es algo que cada persona puede tener, gastar y pasar a otra sin pedir permiso. Eso es el token. Al empezar, casi todos los tiene una persona, el autor. Se dan gratis: quien quiere probar la red los pide con el botón **Pedir tokens**.
~~~~

### 02-el-token · 2 · CAMBIA

Antes:

~~~~
**No se vende.** Nadie lo ofrece a cambio de dinero ni de ninguna otra contraprestación, y no tiene precio. Para el autor es un proyecto personal, no profesional: los tokens que tiene los da gratis, con los mecanismos que describe esta página (cantidades pequeñas para probar; restricciones técnicas en las cesiones de stake).
~~~~

Ahora:

~~~~
**No se vende.** Nadie lo ofrece a cambio de dinero ni de ninguna otra contraprestación, y no tiene precio. Para el autor es un proyecto personal, no profesional: los tokens que tiene los da gratis, con los mecanismos que describe esta página (cantidades pequeñas para probar, que la red entrega sola a quien las pide; restricciones técnicas en las cesiones de stake).
~~~~

### 02-el-token · 3 · CAMBIA

Antes:

~~~~
**El token es de quien lo tiene.** Con las reglas actuales, solo quien tiene un token puede moverlo. Si un tercero ofreciera el token por su cuenta, lo haría sin relación con este proyecto, y las obligaciones que la norma impone a quien lo oferta serían suyas. Cómo se sitúa el token frente a la norma europea está en [El token y la ley](15-el-token-y-la-ley.md).
~~~~

Ahora:

~~~~
**El token es de quien lo tiene.** Con las reglas actuales, solo quien tiene un token puede moverlo. Si un tercero ofreciera el token por su cuenta, lo haría sin relación con este proyecto, y las obligaciones que la norma impone por hacerlo serían suyas. Cómo se sitúa el token frente a la norma europea está en [El token y la ley](15-el-token-y-la-ley.md).
~~~~

### 02-el-token · 4 · CAMBIA

Antes:

~~~~
- **Nadie puede imponerte una restricción.** Un envío con restricción queda pendiente de que lo aceptes (la web lo llama «oferta»): los tokens salen de quien cede y quedan apartados hasta que tú la aceptas (y entonces empieza a contar el plazo), la rechazas, o quien la hizo la anula. Aceptar es una operación: necesitas saldo libre para su comisión.
~~~~

Ahora:

~~~~
- **Nadie puede imponerte una restricción.** Una cesión con restricción queda pendiente de que la aceptes (la web la muestra en **Cesiones pendientes**): los tokens salen de quien cede y quedan apartados hasta que tú la aceptas (y entonces empieza a contar el plazo), la rechazas, o quien la hizo la anula. Aceptar es una operación: necesitas saldo libre para su comisión.
~~~~

### 02-el-token · 5 · CAMBIA

Antes:

~~~~
Los porcentajes son siempre **del total de tokens**: un 5 % son 5 millones. Las partidas de stake para otras personas no son cupos ni algo que se ofrezca: son para personas que el autor conoce personalmente, y se habla con cada una.
~~~~

Ahora:

~~~~
Los porcentajes son siempre **del total de tokens**: un 10 % son 10 millones. El stake para otras personas no lleva cifra: no es un cupo ni una convocatoria. Es para personas que el autor conoce personalmente, y se habla con cada una.
~~~~

### 02-el-token · 6 · QUITADO

Antes:

~~~~
| 20 % | 20.000.000 | Stake para personas que el autor conoce y que mantienen un nodo | En stake; normalmente con una restricción técnica y por tramos. |
~~~~

### 02-el-token · 7 · CAMBIA

Antes:

~~~~
| 5 % | 5.000.000 | Stake para otras personas que el autor conozca, más adelante | Del mismo modo. |
| 3 % | 3.000.000 | Quien pida tokens para probar la red | Cantidades pequeñas, libres, gratis. |
~~~~

Ahora:

~~~~
| 3 % | 3.000.000 | Tokens para probar la red | Cantidades pequeñas, libres, gratis: van al fondo de entregas, del que salen con el botón **Pedir tokens**. |
~~~~

### 02-el-token · 8 · NUEVO

Ahora:

~~~~
| Sin cifra | — | Stake para personas que el autor conoce | En stake; normalmente con una restricción técnica y por tramos. |
~~~~

### 02-el-token · 9 · CAMBIA

Antes:

~~~~
Es fácil ver «60 %», recordar que hacen falta más de dos tercios (66,7 %) para decidir, y concluir que con este reparto el autor deja de decidir solo. **No es así.** Solo votan los tokens que están en stake. El cálculo, suponiendo que el reparto fuese exactamente el de la tabla:
~~~~

Ahora:

~~~~
Es fácil ver «60 %», recordar que hacen falta más de dos tercios (66,7 %) para decidir, y concluir que con este reparto el autor deja de decidir solo. **No es así.** Solo votan los tokens que están en stake: la reserva (mientras no se aporte), lo que se da para probar la red y lo libre del autor no votan. Lo que cuenta es qué parte **del stake** tiene cada cual.
~~~~

### 02-el-token · 10 · CAMBIA

Antes:

~~~~
```
Tokens en total:                       100.000.000

En stake, del autor:                    60.000.000
En stake, de otras personas:            20.000.000
En stake, en total:                     80.000.000   ← sobre esto se vota
~~~~

Ahora:

~~~~
La cuenta es sencilla. El autor decide solo mientras tenga más de dos tercios del stake, es decir, mientras el stake de todas las demás personas juntas no llegue a la mitad del suyo:
~~~~

### 02-el-token · 11 · CAMBIA

Antes:

~~~~
No están en stake y no votan:           20.000.000   (reserva, lo de más adelante,
                                                      usuarios, y lo libre del autor)
~~~~

Ahora:

~~~~
```
En stake, del autor:                              60.000.000
~~~~

### 02-el-token · 12 · CAMBIA

Antes:

~~~~
Parte del voto del autor:   60 de 80 = 75 %   → más de dos tercios: sigue decidiendo solo
Parte de las otras personas: 20 de 80 = 25 %  → menos de un tercio: juntas no pueden frenarle
~~~~

Ahora:

~~~~
Stake de las demás personas, juntas:
  menos de 30.000.000   → el autor tiene más de dos tercios: sigue decidiendo solo,
                          y las demás, juntas, no pueden frenarle
  30.000.000 o más      → 60 de 90 = 66,7 %: ya no es «más de dos tercios».
                          El autor deja de decidir solo, y las demás, juntas, pueden bloquear
~~~~

### 02-el-token · 13 · CAMBIA

Antes:

~~~~
Si además se aportase el otro 5 %: 60 de 85, el 70,6 %. Sigue siendo más de dos tercios. Y si el autor aporta la reserva: 70 de 90, el 77,8 %.
~~~~

Ahora:

~~~~
Si el autor aporta además la reserva, vota con 70 millones, y las demás personas tendrían que reunir 35.
~~~~

### 02-el-token · 14 · CAMBIA

Antes:

~~~~
**¿Qué tendría que pasar para que dejase de decidir solo?** Que su parte del stake baje a dos tercios o menos. Con 80 millones en stake, tendría que pasar a otras personas, para que los aporten ellas, algo más de 6,66 millones (6.666.667 tokens) **de sus propios 60**. No hay fecha para eso, ni se promete.
~~~~

Ahora:

~~~~
**¿Qué tendría que pasar para que dejase de decidir solo?** Que su parte del stake baje a dos tercios o menos: que el stake que ceda a otras personas, para que lo aporten ellas, llegue a la mitad del que él conserve. No hay fecha para eso, ni se promete.
~~~~

### 02-el-token · 15 · CAMBIA

Antes:

~~~~
Los tokens sí se pueden conseguir. Quien quiera probar la red puede pedírselos al autor: solo hace falta decirle una dirección de wallet. Recibe una cantidad pequeña, más o menos la misma para todos, gratis y sin condiciones: no se pide ni se guarda nada más, no se pregunta para qué se quieren y no se espera nada a cambio. El autor puede no atender una petición.
~~~~

Ahora:

~~~~
Los tokens sí se pueden conseguir, y sin hablar con nadie. Quien quiera probar la red los pide con el botón **Pedir tokens** de la web, y la red se los entrega en el acto: una cantidad pequeña, la misma para cualquiera que la pida. Es gratis y sin condiciones: pedir no cuesta comisión, no se pide ningún dato, no se pregunta para qué se quieren y no se espera nada a cambio.
~~~~

### 02-el-token · 16 · CAMBIA

Antes:

~~~~
**Cómo se piden:** escribe al autor (por correo a `imoriol@duck.com`, o en `https://github.com/oegea/webchain`, que es público) indicando una dirección de wallet, la que empieza por `w`. Cómo crearla está en [Primeros pasos](05-primeros-pasos.md).
~~~~

Ahora:

~~~~
**Cómo funciona:**

- **Salen de un fondo de entregas**, no de la wallet de nadie. Lo dota quien quiere, con una operación corriente (en la web, **Libro → Suministro → Dotar el fondo de entregas**). Según las reglas actuales, lo dotado no se recupera.
- **Cuánto y cada cuánto son dos ajustes** que vota el stake. Ahora mismo, la red entrega {{tokens:handoutAmount}} cada {{param:handoutHours}} horas. Si la cantidad es 0, la red no entrega y el botón no aparece.
- **Es una entrega por intervalo para toda la red**, no una por wallet: se la lleva la primera petición que llega. Si la de este intervalo ya se ha hecho, o si el fondo no tiene bastante, el botón queda apagado y la web dice por qué y, en el primer caso, desde cuándo se puede volver a pedir.
- **La red no mira quién pide** ni elige a quién entrega.
- **Queda a la vista.** Cada dotación y cada entrega es un movimiento del libro, y **Libro → Suministro** muestra cuánto hay en el fondo, cuánto se ha entregado y en cuántas veces.

**Cómo se piden:** crea una wallet (lo explica [Primeros pasos](05-primeros-pasos.md)) y pulsa **Pedir tokens** en **Inicio**. A quien crea su primera wallet, la web se lo propone al terminar.
~~~~


## 03-como-se-obtienen.md

El apartado 1.1 cambia de título y empieza ahora por «Pedirlos a la red»; el párrafo que mandaba escribir al autor desaparece.

### 03-como-se-obtienen · 1 · CAMBIA

Antes:

~~~~
Si no tienes ningún token, hoy hay una sola manera de conseguir los primeros: **que alguien te los envíe** (apartado 1.1). Cuando ya tienes, hay dos maneras de recibir más: **aportarlos como stake** a un nodo (1.2) o **mantener tú un nodo que valide** (1.3). Ninguna es comprarlos.
~~~~

Ahora:

~~~~
Si no tienes ningún token, hay dos maneras de conseguir los primeros: **pedirlos a la red** con el botón **Pedir tokens**, o **que alguien te los envíe** (las dos, en el apartado 1.1). Cuando ya tienes, hay dos maneras de recibir más: **aportarlos como stake** a un nodo (1.2) o **mantener tú un nodo que valide** (1.3). Ninguna es comprarlos.
~~~~

### 03-como-se-obtienen · 2 · CAMBIA

Antes:

~~~~
### 1.1 Recibirlos de otra persona
~~~~

Ahora:

~~~~
### 1.1 Pedirlos a la red, o recibirlos de otra persona
~~~~

### 03-como-se-obtienen · 3 · CAMBIA

Antes:

~~~~
Cualquiera puede enviarte tokens a tu dirección. Hay dos formas:
~~~~

Ahora:

~~~~
**Pedirlos a la red.** Quien quiera probar la red pulsa **Pedir tokens** en la web y recibe en el acto una cantidad pequeña, la misma para cualquiera que la pida. Ahora mismo, la red entrega {{tokens:handoutAmount}}, y hace como mucho una entrega cada {{param:handoutHours}} horas para toda la red; si la cantidad es 0, no entrega y el botón no aparece. Es gratis y sin condiciones: pedir no cuesta comisión, no se pide ningún dato y no se espera nada a cambio. Salen de un fondo de entregas que dota quien quiere. Cómo funciona está en [El token](02-el-token.md), apartado «Tokens para quien prueba la red».
~~~~

### 03-como-se-obtienen · 4 · CAMBIA

Antes:

~~~~
- **Un envío normal.** Llega a tu saldo y puedes usarlo en el acto. No tienes que hacer nada.
- **Un envío con restricción** («no se puede transferir» u «obligado a stake», hasta una fecha). Queda pendiente de aceptar (la web lo llama **oferta**): no es tuyo hasta que lo aceptas. La verás en la web, en **Ofertas pendientes**, con los botones **Aceptar** y **Rechazar**. Lo explica [El token](02-el-token.md).
~~~~

Ahora:

~~~~
**Recibirlos de otra persona.** Cualquiera puede enviarte tokens a tu dirección. Hay dos formas:
~~~~

### 03-como-se-obtienen · 5 · CAMBIA

Antes:

~~~~
Los tokens sí se pueden conseguir. Quien quiera probar la red puede pedírselos al autor: solo hace falta decirle una dirección de wallet. Recibe una cantidad pequeña, más o menos la misma para todos, gratis y sin condiciones: no se pide ni se guarda nada más, no se pregunta para qué se quieren y no se espera nada a cambio. El autor puede no atender una petición. Cómo pedirlos está en [El token](02-el-token.md), apartado «Tokens para quien prueba la red».
~~~~

Ahora:

~~~~
- **Un envío normal.** Llega a tu saldo y puedes usarlo en el acto. No tienes que hacer nada.
- **Un envío con restricción** («no se puede transferir» u «obligado a stake», hasta una fecha). Queda pendiente de aceptar: no es tuyo hasta que lo aceptas. Lo verás en la web, en **Cesiones pendientes**, con los botones **Aceptar** y **Rechazar**. Lo explica [El token](02-el-token.md).
~~~~

### 03-como-se-obtienen · 6 · CAMBIA

Antes:

~~~~
Un caso aparte, que no crea tokens: quien pide que se retire un contenido de la red (lo explica [Por qué existe y qué defiende](10-valores.md); no tiene que ver con recuperar stake) deja un depósito, y ese depósito se reparte entre los primeros que votan su petición (también quien la hizo, si tiene stake). Son tokens que ya existían y cambian de manos.
~~~~

Ahora:

~~~~
Un caso aparte, que no crea tokens: quien pide que se retire un contenido de la red (lo explica [Por qué existe y qué defiende](10-valores.md); no tiene que ver con recuperar stake) deja un depósito, y ese depósito se reparte entre los primeros que votan su petición (también quien la hizo, si tiene stake). Son tokens que ya existían y cambian de manos. Lo mismo pasa con **Pedir tokens**: no crea nada, entrega tokens que alguien puso antes en el fondo de entregas.
~~~~


## 05-primeros-pasos.md

El apartado 2 se reescribe entero (dos maneras: pedirlos a la red, o que alguien los envíe) y la tabla de saldo libre gana una fila.

### 05-primeros-pasos · 1 · CAMBIA

Antes:

~~~~
Una wallet recién creada está vacía. La web te lo dice (**Tu wallet está vacía.**) y te ofrece **Ver mi dirección**.
~~~~

Ahora:

~~~~
Una wallet recién creada está vacía. El token no se vende: se da gratis. Hay dos maneras de conseguir los primeros.

**Pedirlos a la red.** Es gratis y sin condiciones: no cuesta comisión, no hay nada que rellenar y no se espera nada a cambio.

1. En **Inicio**, busca el recuadro **Pedir tokens**. Dice cuánto entrega la red y cada cuánto (ahora mismo, {{tokens:handoutAmount}} cada {{param:handoutHours}} horas, como mucho, entre todas las wallets). Si acabas de crear tu primera wallet, la web te lo propone ahí mismo, en la pantalla **Tu wallet está lista**.
2. Pulsa **Pedir tokens**. La petición la firma tu wallet.
3. En unos segundos verás el aviso de lo que has recibido, el saldo en **Tu wallet** y el movimiento en **Tu actividad**.

La red hace una entrega por intervalo para todas las wallets, y se la lleva la primera petición que llega. Si el botón está apagado, el recuadro dice por qué: la entrega de este intervalo ya se ha hecho (y desde cuándo se puede volver a pedir), o el fondo de entregas no tiene tokens suficientes. Si la cantidad que entrega la red es 0, el recuadro no aparece: la web te dice **Tu wallet está vacía.** y te propone **Ver mi dirección**. Cómo funciona está en [El token](02-el-token.md).

**Que te los envíe alguien que ya tenga.**
~~~~

### 05-primeros-pasos · 2 · CAMBIA

Antes:

~~~~
3. Dásela a quien vaya a enviarte tokens.
~~~~

Ahora:

~~~~
3. Dásela a quien vaya a enviarte tokens. Cuando lleguen, verás el saldo en **Tu wallet** y el movimiento en **Tu actividad**.
~~~~

### 05-primeros-pasos · 3 · CAMBIA

Antes:

~~~~
El token no se vende: se da gratis. Los tokens sí se pueden conseguir. Quien quiera probar la red puede pedírselos al autor: solo hace falta decirle una dirección de wallet. Recibe una cantidad pequeña, más o menos la misma para todos, gratis y sin condiciones: no se pide ni se guarda nada más, no se pregunta para qué se quieren y no se espera nada a cambio. El autor puede no atender una petición. Para escribirle: `imoriol@duck.com`, o `https://github.com/oegea/webchain` (esto último es público).
~~~~

Ahora:

~~~~
Ten en cuenta:
~~~~

### 05-primeros-pasos · 4 · CAMBIA

Antes:

~~~~
Cuando lleguen, verás el saldo en **Tu wallet** y el movimiento en **Tu actividad**.

**Si te envían tokens con una restricción**, no llegan a tu saldo: aparecen en **Ofertas pendientes**, con lo que te ofrecen y los botones **Aceptar** y **Rechazar**. Lee la condición y el plazo antes de aceptar. Para aceptar necesitas algo de saldo libre, porque es una operación y paga comisión.
~~~~

Ahora:

~~~~
**Si te envían tokens con una restricción**, no llegan a tu saldo: aparecen en **Cesiones pendientes**, con la condición, el plazo y los botones **Aceptar** y **Rechazar**. Lee la condición y el plazo antes de aceptar. Para aceptar necesitas algo de saldo libre, porque es una operación y paga comisión.
~~~~

### 05-primeros-pasos · 5 · CAMBIA

Antes:

~~~~
| Aportar o recuperar stake, cobrar el rendimiento, aceptar una oferta | {{maxfee:stake}} | del orden de {{fee:1000}} |
~~~~

Ahora:

~~~~
| Aportar o recuperar stake, cobrar el rendimiento, aceptar una cesión | {{maxfee:stake}} | del orden de {{fee:1000}} |
| Pedir tokens | nada | nada: no paga comisión |
~~~~


## 10-valores.md

### 10-valores · 1 · CAMBIA

Antes:

~~~~
Al empezar, eso es un objetivo y no un hecho. Para publicar hacen falta tokens, y casi todos los tiene el autor, que los da gratis a quien se los pide. Mientras sea así, publicar aquí depende de una persona. Dejaría de depender de ella en la medida en que los tokens estuvieran en más manos.
~~~~

Ahora:

~~~~
Al empezar, eso es un objetivo y no un hecho. Para publicar hacen falta tokens, y casi todos los tiene el autor; se dan gratis a quien los pide. Mientras sea así, publicar aquí depende de una persona. Dejaría de depender de ella en la medida en que los tokens estuvieran en más manos.
~~~~


## 11-como-funciona.md

Fila nueva en «Tipos de operación», segunda excepción de comisión, topes de cómputo, **apartado nuevo «Pedir tokens»** (antes de «El gobierno») y una frase en «Versiones de protocolo». Los nombres `handout_fund`, `handout_claim`, `handoutAmount` y `handoutHours` son código: no se traducen.

### 11-como-funciona · 1 · CAMBIA

Antes:

~~~~
| Cesiones con restricción | Ofrecer, aceptar, rechazar o anular una cesión; aportar como stake lo bloqueado; liberar lo vencido | Quien cede y quien recibe |
~~~~

Ahora:

~~~~
| Cesiones con restricción | Enviar, aceptar, rechazar o anular una cesión; aportar como stake lo bloqueado; liberar lo vencido | Quien cede y quien recibe |
| Pedir tokens | Dotar el fondo de entregas; pedir la entrega del intervalo | Dotar, cualquier wallet con saldo; pedir, cualquier wallet, también sin saldo |
~~~~

### 11-como-funciona · 2 · CAMBIA

Antes:

~~~~
Toda operación consume una comisión con dos partes (la única excepción, según el programa actual, es la denuncia válida de una doble firma, que es gratis):
~~~~

Ahora:

~~~~
Toda operación consume una comisión con dos partes (hay dos excepciones, según el programa actual: la denuncia válida de una doble firma y la petición de tokens que prospera, que son gratis):
~~~~

### 11-como-funciona · 3 · CAMBIA

Antes:

~~~~
| Enviar, nombres, dominios, publicar, rechazar o anular una cesión | 25.000 unidades |
| Las de stake; ofrecer o aceptar una cesión | 50.000 unidades |
~~~~

Ahora:

~~~~
| Enviar, nombres, dominios, publicar, rechazar o anular una cesión, dotar el fondo de entregas | 25.000 unidades |
| Las de stake; enviar o aceptar una cesión | 50.000 unidades |
~~~~

### 11-como-funciona · 4 · CAMBIA

Antes:

~~~~
Si el ajuste general fuese mayor que el tope de la fila, vale el ajuste.
~~~~

Ahora:

~~~~
Si el ajuste general fuese mayor que el tope de la fila, vale el ajuste. Pedir tokens es aparte: su tope es fijo, de 5.000 unidades, y no depende de ningún ajuste, porque no paga comisión.
~~~~

### 11-como-funciona · 5 · NUEVO

Ahora:

~~~~
## Pedir tokens

Para probar la red hacen falta unos pocos tokens. La red los entrega sola a quien los pide, desde un **fondo de entregas**. Son dos operaciones.

**Dotar el fondo** (`handout_fund`). El fondo es un saldo que guardan las reglas, no la wallet de nadie. Cualquiera puede pasarle tokens de su saldo libre con una operación corriente, que paga su comisión. Según las reglas actuales no hay operación que saque lo dotado: solo sale entregándose.

**Pedir** (`handout_claim`). Entrega a quien la firma la cantidad que fija un ajuste (`handoutAmount`; ahora mismo, {{tokens:handoutAmount}}) si se cumplen tres condiciones:

- ese ajuste es mayor que 0;
- han pasado, desde la última entrega, las horas que fija otro ajuste (`handoutHours`; ahora mismo, {{param:handoutHours}}), medidas con la hora de los bloques;
- el fondo tiene al menos esa cantidad.

**Una entrega por intervalo, en toda la red.** El límite no es por wallet, porque crear wallets no cuesta nada y un límite así no limitaría: es una entrega para toda la red en cada intervalo, y se la lleva la primera petición que llega. Del fondo no sale más que esa cantidad por intervalo, pida quien pida. Las reglas no miran quién pide.

**Pedir es gratis, y una petición que no puede prosperar no existe.** Esto es parte del mecanismo (lo fija el programa, desde la versión 4 del protocolo). Una petición solo es válida si, en ese punto del bloque, prospera; entonces no paga comisión ni necesita saldo, de modo que puede firmarla una wallet recién creada. Si no prosperaría (el ajuste está a 0, no ha pasado el intervalo, el fondo no tiene bastante, la red está en parada de emergencia), no es una operación fallida: el nodo no la admite, no entra en ningún bloque y no deja nada anotado. Así nadie puede escribir en el libro sin coste. Además, en un bloque entra como mucho una petición, que no lleva argumentos, pago ni fichero, y su cómputo tiene un tope fijo.

**Los ajustes.** Son los dos citados, y se votan como los demás. El programa admite una cantidad de 0 a 1.000 tokens y un intervalo de 1 a 8.760 horas. Con la cantidad a 0 no se puede pedir, y la web no muestra el botón **Pedir tokens**.

**A la vista.** Cada dotación y cada entrega es un movimiento del libro. En la web, **Libro → Suministro** muestra lo que hay en el fondo, lo entregado en total, el número de entregas y la última, y tiene el botón **Dotar el fondo de entregas**.

Antes de la versión 4 del protocolo estas dos operaciones no existen.
~~~~

### 11-como-funciona · 6 · CAMBIA

Antes:

~~~~
Las reglas del **núcleo** (cómo se calcula el cómputo, qué hace válido un bloque) no pueden cambiar de golpe: todos los nodos tienen que aplicar las mismas en cada bloque, y un bloque antiguo tiene que seguir dando el mismo resultado al volver a ejecutarlo. Por eso van numeradas. La versión que rige hoy, y hasta cuál entiende el programa del nodo por el que entras, se ven en la web, en **Red → Gobierno**.
~~~~

Ahora:

~~~~
Las reglas del **núcleo** (cómo se calcula el cómputo, qué hace válido un bloque) no pueden cambiar de golpe: todos los nodos tienen que aplicar las mismas en cada bloque, y un bloque antiguo tiene que seguir dando el mismo resultado al volver a ejecutarlo. Por eso van numeradas. La versión que rige hoy, y hasta cuál entiende el programa del nodo por el que entras, se ven en la web, en **Red → Gobierno**. El programa actual entiende hasta la versión 4, que añadió la petición gratuita de tokens y exige que toda firma venga en una única forma exacta.
~~~~


## 12-reparto-y-gobierno.md

Un párrafo nuevo sobre los dos ajustes de «Pedir tokens» y el presupuesto sin la cifra del stake para otras personas.

### 12-reparto-y-gobierno · 1 · NUEVO

Ahora:

~~~~
Entre los ajustes que decide esa mayoría están los dos de **Pedir tokens**: cuánto entrega la red a quien pide y cada cuántas horas (ahora mismo, {{tokens:handoutAmount}} cada {{param:handoutHours}} horas; con la cantidad a 0, la red no entrega). Lo que ya está en el fondo de entregas no se puede retirar: según las reglas actuales, solo sale entregándose. El mecanismo está en [Cómo funciona la red](11-como-funciona.md).
~~~~

### 12-reparto-y-gobierno · 2 · CAMBIA

Antes:

~~~~
El presupuesto está en [El token](02-el-token.md), con su tabla y con el cálculo completo. Es la orientación de partida del autor: no es una regla, ni un compromiso, ni un plan con fechas. Los porcentajes son del total de tokens: 60 % para el autor en stake, 20 % de stake para personas que el autor conoce y que mantienen un nodo, 10 % de reserva, 5 % de stake para otras personas que conozca más adelante, 3 % para quien pida tokens para probar la red y 2 % libre para el autor.
~~~~

Ahora:

~~~~
El presupuesto está en [El token](02-el-token.md), con su tabla y con el cálculo completo. Es la orientación de partida del autor: no es una regla, ni un compromiso, ni un plan con fechas. Los porcentajes son del total de tokens: 60 % para el autor en stake, 10 % de reserva, 3 % para el fondo del que salen los tokens para probar la red y 2 % libre para el autor. El stake para personas que el autor conoce no lleva cifra.
~~~~

### 12-reparto-y-gobierno · 3 · CAMBIA

Antes:

~~~~
En resumen, si el reparto fuese exactamente ese: el autor tendría 60 de los 80 millones en stake, el 75 %, y **seguiría decidiendo solo**. Dejaría de hacerlo al pasar a otras personas, para que los aporten ellas, algo más de 6,66 millones (6.666.667 tokens) de sus propios 60.
~~~~

Ahora:

~~~~
En resumen: el autor **sigue decidiendo solo** mientras tenga más de dos tercios del stake, es decir, mientras el stake de todas las demás personas juntas no llegue a la mitad del suyo. Con 60 millones suyos en stake, las demás tendrían que reunir 30 millones.
~~~~

### 12-reparto-y-gobierno · 4 · CAMBIA

Antes:

~~~~
- **La reserva es del autor y la gestiona él.** Sus tokens llevan la restricción «no se puede transferir» durante años: no puede gastarlos ni enviarlos antes de tiempo. Esa restricción no impide aportarlos como stake, y entonces votan con él: 70 de 90, el 77,8 %.
~~~~

Ahora:

~~~~
- **La reserva es del autor y la gestiona él.** Sus tokens llevan la restricción «no se puede transferir» durante años: no puede gastarlos ni enviarlos antes de tiempo. Esa restricción no impide aportarlos como stake, y entonces votan con él: con 70 millones en stake, las demás personas tendrían que reunir 35.
~~~~


## 13-ser-validador.md

### 13-ser-validador · 1 · CAMBIA

Antes:

~~~~
**Saldo libre en la wallet del nodo.** El nodo firma por su cuenta la comprobación de dominios, que consume comisión (denunciar una doble firma es gratis). Con los ajustes de hoy basta muy poco: cada comprobación necesita libres {{maxfee:transfer}}.
~~~~

Ahora:

~~~~
**Saldo libre en la wallet del nodo.** El nodo firma por su cuenta la comprobación de dominios, que consume comisión (denunciar una doble firma es gratis). Con los ajustes de hoy basta muy poco: cada comprobación necesita libres {{maxfee:transfer}}. Ese saldo se lo envía a la dirección del nodo quien lo mantiene, o cualquiera; vale para ello lo que entrega la red con **Pedir tokens**.
~~~~


## 15-el-token-y-la-ley.md

Página legal: tradúcela con especial cuidado y sin añadir ni quitar matices. Desaparece la aclaración sobre el doble sentido de «oferta» (ya no hace falta). La entrega es ahora automática: nadie elige a quién se entrega, y no se pide ningún dato.

### 15-el-token-y-la-ley · 1 · CAMBIA

Antes:

~~~~
Una palabra antes de empezar: lo que la web llama «ofertas» (**Ofertas pendientes**) son envíos con restricción pendientes de aceptar; no tienen que ver con la «oferta pública» de la norma. Y lo que esta documentación llama «rendimiento» es lo que la norma llama «recompensa».
~~~~

Ahora:

~~~~
Una palabra antes de empezar: lo que esta documentación llama «rendimiento» es lo que la norma llama «recompensa».
~~~~

### 15-el-token-y-la-ley · 2 · CAMBIA

Antes:

~~~~
Los tokens sí se pueden conseguir. Quien quiera probar la red puede pedírselos al autor: solo hace falta decirle una dirección de wallet. Recibe una cantidad pequeña, más o menos la misma para todos. Es gratis y sin condiciones: no se pide ni se guarda nada más, no se pregunta para qué se quieren y no se espera nada a cambio. El autor puede no atender una petición.
~~~~

Ahora:

~~~~
Los tokens sí se pueden conseguir. Quien quiera probar la red los pide con el botón **Pedir tokens** de la web, y la red los entrega automáticamente: una cantidad pequeña, la misma para cualquiera que la pida, que sale de un fondo dotado voluntariamente. Es gratis y sin condiciones: pedir no cuesta comisión, no se pide ningún dato, no se pregunta para qué se quieren y no se espera nada a cambio. Nadie elige a quién se entrega: las reglas atienden la primera petición de cada intervalo, sin mirar de quién es. Cuánto se entrega y cada cuánto son ajustes de la red; el mecanismo está en [El token](02-el-token.md).
~~~~

### 15-el-token-y-la-ley · 3 · CAMBIA

Antes:

~~~~
MiCA regula las ofertas públicas de criptoactivos en su título II, que exige, entre otras cosas, que quien oferta sea una persona jurídica y publique un «libro blanco de criptoactivos». Ese título no se aplica cuando «el criptoactivo se oferte gratuitamente» (artículo 4, apartado 3, letra a). La norma precisa cuándo una entrega no es gratuita: cuando quien recibe debe facilitar datos personales a cambio, o cuando quien entrega recibe de él honorarios, comisiones u otros beneficios a cambio del criptoactivo. Aquí no ocurre ninguna de las dos cosas.
~~~~

Ahora:

~~~~
MiCA regula las ofertas públicas de criptoactivos en su título II, que exige, entre otras cosas, que quien oferta sea una persona jurídica y publique un «libro blanco de criptoactivos». Ese título no se aplica cuando «el criptoactivo se oferte gratuitamente» (artículo 4, apartado 3, letra a). La norma precisa cuándo una entrega no es gratuita: cuando quien recibe debe facilitar datos personales a cambio, o cuando quien entrega recibe de él honorarios, comisiones u otros beneficios a cambio del criptoactivo. Aquí no ocurre ninguna de las dos cosas: para pedir basta una wallet, que cada cual crea en su navegador sin dar nombre, correo ni ningún otro dato, y no se paga nada, ni siquiera la comisión de esa operación.
~~~~



## Añadido después (cambio de interfaz: el desglose de la wallet pasa a la página de wallets)

`05-primeros-pasos.md`, dos frases:
- Antes: «En **Inicio** aparecen en el apartado **Tu stake**.» → Ahora: «En **Inicio**, el recuadro **Tu wallet** los resume en una línea; el desglose, nodo a nodo, está en la página de wallets (botón **Ver todas mis wallets**), en el apartado **Detalle** de la wallet en uso.»
- Antes: «1. En **Inicio**, bajo **Tu wallet**, busca **Rendimiento por cobrar**.» → Ahora: «1. En **Inicio**, en el recuadro **Tu wallet**, pulsa **Ver el detalle** y busca **Rendimiento por cobrar**.»
Los rótulos son las claves `home.all_wallets`, `home.detail` y `wallets.detail` de cada idioma (ya traducidas en `root/i18n/<idioma>.js`): úsalos tal cual.

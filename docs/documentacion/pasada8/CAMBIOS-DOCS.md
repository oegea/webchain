# Pasada 8 · lo que hay que corregir en `root/docs/` por el cobro del tamaño de las operaciones

Un solo cambio de fondo ([ADR 0050](../../adr/0050-el-tamano-de-una-operacion-se-paga.md), protocolo 5): **cada
operación paga, además de la comisión base y el cómputo, por los bytes que ocupa en el libro**, al precio del ajuste
`storagePerKb` (el mismo del zip de una app), por KB y redondeando hacia arriba. Es un cargo fijo, que se conoce antes
de ejecutar, no sale del cómputo y se cobra prospere o no. Las dos operaciones gratuitas siguen siéndolo.

**En esta pasada no se ha editado ninguna página de `root/docs/`** (ni `llms.txt`). Este documento es la lista de lo
que hoy describe la comisión y hay que corregir, fichero por fichero, con la frase actual exacta y el texto nuevo
propuesto en español. Los números de línea son los del commit sobre el que se hizo el cambio.

## Antes de escribir: lo que hay que saber

- **Los marcadores ya dan la cifra nueva.** Con la red en la versión 5, `{{fee:N}}` vale base + N × precio del
  cómputo **+ 1 KB**, y `{{maxfee:app|transfer|stake|vote}}` vale la comisión máxima de esa operación **+ 1 KB** (lo
  que ocupa una operación corriente). Con la red en la versión 4 valen lo de antes. No hay marcadores nuevos: el
  precio por KB es `{{tokens:storagePerKb}}`, que ya existe. Las tablas que usan esos marcadores no hay que
  tocarlas; hay que tocar **las frases y las fórmulas que explican de dónde sale la cifra**.
- **La redacción tiene que valer en la versión 4 y en la 5**, porque las páginas viajan con las reglas y la web y
  pueden aprobarse antes o después que el protocolo. Fórmula propuesta en todo el documento: «desde la versión 5 del
  protocolo».
- **Cifras medidas** (valores de fábrica), por si se quieren citar: una transferencia consume 0,001728 (antes
  0,000728); con 30 KB de argumentos, 0,031728; hay que tener libres 0,0261 para enviar (antes 0,0251).
- **No cambia:** quién recibe la comisión (se destruye `burnPct` y el resto va a quien propone), que publicar una
  app se paga por KB de zip, ni las dos operaciones gratuitas.
- **Vocabulario:** «lo que ocupa en el libro», «tamaño de la operación». No «almacenamiento» (ya se usa para los
  almacenes de las apps) ni «gas».

## `es/11-como-funciona.md` (la página que define la comisión; es la que más cambia)

**1. Línea 67–71, apartado «La comisión».** Hoy:

~~~~
Toda operación consume una comisión con dos partes (hay dos excepciones, según el programa actual: la denuncia válida de una doble firma y la petición de tokens que prospera, que son gratis):

```
comisión = comisión base + cómputo usado × precio del cómputo
```
~~~~

Propuesto:

~~~~
Toda operación consume una comisión con tres partes (hay dos excepciones, según el programa actual: la denuncia de una doble firma, si es válida y no lleva nada de más, y la petición de tokens que prospera, que son gratis):

```
comisión = comisión base + cómputo usado × precio del cómputo + tamaño
tamaño   = KB que ocupa la operación en el libro (redondeando hacia arriba) × precio por KB
```
~~~~

**2. Tras la línea 74** (después de «**El cómputo** mide el trabajo…»), añadir un tercer punto:

~~~~
- **El tamaño** es lo que la operación ocupa en el libro: su texto completo, con sus datos y su firma, medido en bytes. Se paga por KB, redondeando hacia arriba, al mismo precio que el zip de una aplicación: ahora mismo, {{tokens:storagePerKb}} por KB. Una operación corriente ocupa menos de 1 KB y paga 1 KB. Es parte del mecanismo desde la versión 5 del protocolo; antes, el tamaño no se cobraba.
~~~~

**3. Línea 87, «Por eso **el tamaño importa**: guardar mucho cuesta mucho.»** Sigue siendo cierta (habla de lo que
la lógica escribe). Conviene añadir detrás:

~~~~
Y lo que viaja con la operación también: sus datos se pagan por KB aunque la lógica no los use.
~~~~

**4. Líneas 100–106, «Qué saldo libre hace falta».** Hoy:

~~~~
**Qué saldo libre hace falta.** Para poder firmar una operación tienes que tener libre lo máximo que podría llegar a consumir (el «caso peor» de su comisión):

```
caso peor = comisión base + tope de cómputo de esa operación × precio del cómputo
```

Se te aparta esa cantidad, se ejecuta la operación y se te devuelve lo que no se usó. Solo se consume lo usado, que suele ser mucho menos. Pero sin el caso peor libre, la operación ni siquiera entra.
~~~~

Propuesto:

~~~~
**Qué saldo libre hace falta.** Para poder firmar una operación tienes que tener libre lo máximo que podría llegar a consumir (el «caso peor» de su comisión):

```
caso peor = comisión base + tope de cómputo de esa operación × precio del cómputo + tamaño
```

Se te aparta esa cantidad y se ejecuta la operación. Del cómputo se te devuelve lo que no se usó, que suele ser casi todo. El tamaño no se devuelve: es fijo y se sabe antes de ejecutar. Sin el caso peor libre, la operación ni siquiera entra. Si la operación trae el zip de una aplicación, hay que tener libre además lo que cuesta ese zip.
~~~~

**5. Línea 108, «**Con los ajustes de hoy:**»**, añadir tras la tabla (línea 116):

~~~~
Las cifras de la tabla son las de una operación de menos de 1 KB, que es lo normal. Una operación con muchos datos consume, y necesita libres, {{tokens:storagePerKb}} más por cada KB adicional.
~~~~

**6. Línea 118.** Hoy: «La ventana de firma de una aplicación enseña el máximo («nunca más de…»). En las operaciones
de la propia web solo se ve la comisión aproximada.» Sigue valiendo; el máximo que enseña incluye ya el tamaño de esa
operación. Sin cambio obligado.

**7. Línea 127, «Publicar una aplicación…».** Añadir al final:

~~~~
Es el mismo precio por KB que paga el tamaño de cualquier operación.
~~~~

**8. Línea 154, «Qué pasa si una operación falla».** Hoy: «- **La comisión se cobra igualmente**: la base más el
cómputo que llegó a usar. Los validadores hicieron el trabajo de ejecutarla.» Propuesto:

~~~~
- **La comisión se cobra igualmente**: la base, el cómputo que llegó a usar y el tamaño entero. Los validadores hicieron el trabajo de ejecutarla y la operación quedó anotada en el libro.
~~~~

**9. Línea 98** (pedir tokens «no paga comisión»): sin cambio. **Línea 176:** sin cambio.

**10. Línea 227, versiones de protocolo.** Hoy termina: «El programa actual entiende hasta la versión 4, que añadió
la petición gratuita de tokens y exige que toda firma venga en una única forma exacta.» Propuesto:

~~~~
El programa actual entiende hasta la versión 5. La 4 añadió la petición gratuita de tokens y exige que toda firma venga en una única forma exacta; la 5 cobra a cada operación lo que ocupa en el libro.
~~~~

## `es/05-primeros-pasos.md`

**Línea 77.** Hoy: «Cada operación consume la comisión que fijan los ajustes. Pero para poder firmarla tienes que
tener libre lo máximo que esa operación podría llegar a consumir, aunque luego consuma mucho menos y se te devuelva
la diferencia. Con los ajustes de hoy:». Propuesto:

~~~~
Cada operación consume la comisión que fijan los ajustes: una parte por el trabajo que da a la red y otra por lo que ocupa en el libro. Pero para poder firmarla tienes que tener libre lo máximo que esa operación podría llegar a consumir, aunque luego consuma mucho menos y se te devuelva la diferencia. Con los ajustes de hoy:
~~~~

**Línea 87.** Hoy: «…Por eso conviene no dejar nunca la wallet a cero ni aportar todo como stake.» Añadir detrás:

~~~~
Al enviar, la web ya descuenta ese margen: lo máximo que te deja enviar es tu saldo menos lo que hay que tener libre para esa operación, y en la wallet queda lo que no se llegó a consumir.
~~~~

La tabla (líneas 79–85) usa marcadores: no se toca.

## `es/03-como-se-obtienen.md`

**Línea 44, «No aportes todo tu saldo».** Sin cambio de texto (las cifras salen de marcadores). Opcional, al final:
«Al aportar, la web ya no te deja aportar más de lo que te permite conservar ese margen.»

**Línea 126, «La comisión. Envías tokens a alguien y, *supón*, la operación consume 0,001 tokens.»** Es un supuesto y
sigue siendo del orden correcto (con los valores de fábrica, enviar consume unos 0,0017). Sin cambio obligado.

## `es/01-que-es.md` y `es/02-el-token.md`

**01, línea 81 (glosario, «Comisión»)** y **02, línea 15**: hablan de «la comisión que fijan los ajustes» sin dar la
fórmula. Siguen siendo ciertas. Opcional en 01:81, tras «…y se le acaban.»:

~~~~
Cuanto más ocupa una operación, más consume.
~~~~

## `es/13-ser-validador.md` y `es/24-operar-un-nodo.md`

**13, línea 30** y **24, línea 228**: «cada comprobación necesita libres {{maxfee:transfer}}». El marcador ya lleva
el KB. Sin cambio. **13:30** dice «denunciar una doble firma es gratis»: sigue siendo cierto para la denuncia que
firma el nodo por su cuenta.

**24, línea 300.** Hoy: «Uno largo se publica en varias operaciones, hasta 8, y cada una paga su comisión.» Propuesto:

~~~~
Uno largo se publica en varias operaciones, hasta 8, y cada una paga su comisión, que incluye lo que ocupa ese trozo de texto.
~~~~

## `es/20-desarrolladores.md`

**Línea 177.** Hoy: «…y cada pulsación del botón, del orden de {{fee:300}}, teniendo libres {{maxfee:app}}. Para
publicar hay que tener libres además {{maxfee:transfer}}.» Los marcadores ya incluyen el KB. Añadir:

~~~~
Esas cifras son las de una operación de menos de 1 KB; si tu aplicación envía muchos datos en una operación, cada KB adicional consume {{tokens:storagePerKb}} más.
~~~~

## `es/21-la-logica.md`

**Líneas 227–235, «La comisión que paga quien firma».** Hoy:

~~~~
```
comisión = comisión base + cómputo usado × precio del cómputo
```

Hoy: la base es {{tokens:baseFee}} y cada unidad de cómputo cuesta {{tokens:gasPrice}}. Se cobra **también cuando tu lógica rechaza** la operación, porque los validadores hicieron el trabajo. Por eso conviene comprobar en la página lo evidente (campos vacíos, textos largos) antes de pedir la firma.

Quien firma necesita saldo para el caso peor (la base más el tope entero), aunque solo pague lo usado.
~~~~

Propuesto:

~~~~
```
comisión = comisión base + cómputo usado × precio del cómputo + tamaño
tamaño   = KB que ocupa la operación (redondeando hacia arriba) × precio por KB
```

Hoy: la base es {{tokens:baseFee}}, cada unidad de cómputo cuesta {{tokens:gasPrice}} y cada KB de operación, {{tokens:storagePerKb}} (desde la versión 5 del protocolo; el mismo precio que el zip). El tamaño es el de la operación entera tal como se firma: el nombre de la función, los datos que le pasas y la firma, en bytes. No depende de lo que haga tu lógica ni sale de su tope de cómputo. Se cobra todo **también cuando tu lógica rechaza** la operación, porque los validadores hicieron el trabajo y la operación quedó en el libro. Por eso conviene comprobar en la página lo evidente (campos vacíos, textos largos) antes de pedir la firma, y no enviar en cada operación más datos de los que hacen falta.

Quien firma necesita saldo para el caso peor (la base, el tope entero de cómputo y el tamaño), aunque del cómputo solo pague lo usado.
~~~~

**Línea 245 (tabla de límites).** Hoy: «| Datos que viajan con una operación (sin contar el zip) | 32 KB |». Propuesto:

~~~~
| Datos que viajan con una operación (sin contar el zip) | 32 KB (32.768 caracteres; se pagan por los bytes que ocupan) |
~~~~

## `es/22-la-web-y-la-api.md`

**Línea 35.** Hoy: «| `wc.status()` | El estado de la red: altura, token, ajustes vigentes (`params`), comisión máxima
(`maxFee`). |». Propuesto:

~~~~
| `wc.status()` | El estado de la red: altura, token, ajustes vigentes (`params`), comisión máxima de una operación de aplicación (`maxFee`) y las comisiones máximas y el precio por KB que aplica el nodo (`fees`). |
~~~~

**Línea 83.** Hoy termina: «…el pago adjunto si lo hay, y la comisión aproximada y máxima.» Propuesto:

~~~~
…el pago adjunto si lo hay, y la comisión aproximada y máxima de esa operación, con su tamaño incluido.
~~~~

**Línea 222 (`status`).** Añadir tras «comisión máxima (`maxFee`)»:

~~~~
, **comisiones (`fees`: `perKb`, lo que paga cada KB de operación, 0 antes de la versión 5 del protocolo; `app` y `root`, la comisión máxima sin tamaño de una operación de aplicación y de una de la red; `methods`, la de cada operación de la red que tiene tope propio)**
~~~~

**Línea 301 (`cannot_pay_fee`).** Hoy: «No hay saldo libre para el caso peor de la comisión. `detail.need` da el caso
peor más el pago adjunto (sin contar otras operaciones tuyas en espera ni el alojamiento de un zip).» **Ha dejado de
ser cierto**: ahora `need` es todo lo que hace falta. Propuesto:

~~~~
| `cannot_pay_fee` | No hay saldo libre para lo que la operación puede llegar a consumir. `detail.need` es todo lo que hace falta tener: el caso peor de la comisión, el tamaño de la operación, el alojamiento del zip si lo trae, el pago adjunto y lo que necesitan tus otras operaciones en espera en ese nodo. |
~~~~

## `es/23-ejemplo-y-buenas-practicas.md`

**Línea 194.** Hoy: «**`cannot_pay_fee` con saldo «suficiente».** Hace falta saldo para el caso peor de la comisión,
más el pago adjunto, aunque luego se cobre menos.» Propuesto:

~~~~
**`cannot_pay_fee` con saldo «suficiente».** Hace falta saldo para el caso peor de la comisión (con el tamaño de la operación), más el pago adjunto, aunque luego se cobre menos. `detail.need` dice cuánto.
~~~~

**Línea 213.** Hoy: «La comisión ya frena, pero hoy es pequeña.» Sigue siendo cierto. Sin cambio.

**Línea 221.** «Comprueba lo evidente antes de pedir la firma…»: sin cambio.

## `es/12-reparto-y-gobierno.md`, `es/15-el-token-y-la-ley.md`, `es/16-datos-personales.md`

Nombran la comisión sin describir cómo se calcula. Sin cambio. (15:27, «Es lo que consume cada operación, igual para
todos»: sigue siendo cierto: la regla es la misma para todos; lo que varía es el tamaño de cada operación. Si se
quiere precisar: «con la misma regla para todos».)

## `llms.txt` (solo en inglés; texto propuesto aquí en español, para traducir al escribirlo)

- **Línea 14–17 (cabecera):** añadir que el protocolo 5 cobra el tamaño de cada operación y que lo marcado
  «protocol 5» no se volvió a ejecutar para este fichero.
- **Línea 41:** `maxFee (worst-case fee of one app operation)` → añadir `fees` (`perKb`, `app`, `root`, `methods`).
- **Línea 52, `baseFee`:** sin cambio.
- **Línea 57, `storagePerKb`:** hoy «units per KB (rounded up) of zip, charged on every publish and every update».
  Nuevo: «unidades por KB (redondeando hacia arriba) de zip, cobradas en cada publicación y actualización; desde el
  protocolo 5, también por KB de cada operación (8.1)».
- **Líneas 724–726 (ventana de firma):** hoy «an approximate fee (`baseFee + 300 × gasPrice`…) and "the fee will
  never exceed `maxFee`"» y «wallets with less than `value + maxFee` are disabled». Nuevo: la comisión aproximada es
  `baseFee + 300 × gasPrice + tamaño de esa operación`; el máximo es `fees.app + tamaño`; se deshabilitan las wallets
  con menos de `value + fees.app + tamaño`.
- **Línea 829:** `maxFee = baseFee + gasLimit × gasPrice` sigue siendo cierto (no incluye tamaño). Añadir la
  descripción de `fees`.
- **Línea 983 (`cannot_pay_fee`):** igual que 22:301: `need` incluye ya todo (caso peor, tamaño, zip, `value` y las
  operaciones en espera).
- **Líneas 1088–1118 (8.1, la fórmula).** Nuevo bloque:

  ```
  fee     = baseFee + gasUsed × gasPrice + size   (+ hosting, solo en el caso de 8.2)
  size    = ceil(bytes de la operación / 1024) × storagePerKb     desde el protocolo 5; antes, 0
            bytes = JSON de la operación en UTF-8, sin el zip y con la firma
  ```

  «Las operaciones rechazadas antes de ejecutar la lógica (`no_method`, `no_service`, …) usan 0 de cómputo y pagan
  `baseFee` **más su tamaño**.» Y el saldo libre necesario:

  ```
  required free balance = maxFee(esta operación) + size(esta operación) + alojamiento del zip, si lo trae + value
                          + por cada operación de esa wallet ya en la cola del nodo: maxFee(app) + su size
  ```

  «`size` es fijo: se conoce antes de ejecutar, no consume `gasLimit` y se cobra entero, acepte o rechace la lógica.»
  Y en «How to show a cost to a user»: leer `status.fees` y sumar el tamaño; `status.maxFee` ya no es el techo de una
  operación con muchos datos.
- **Línea 1138 (8.3):** «free balance ≥ `maxFee` (+ `value`)» → «≥ `maxFee` + tamaño (+ `value`)».
- **Líneas 1172–1173 (8.4, `root.report`):** añadir «desde el protocolo 5, solo si la operación tiene exactamente la
  forma `{ a, b }` con los seis campos de cada voto; con cualquier cosa de más es una operación corriente, que paga».
- **Líneas 1687–1690 y los volcados con `fee` (149, 161, 901–908, 966):** se capturaron en protocolo 3; hay que
  decir que con el protocolo 5 cada `fee` sube en el tamaño (1.000 unidades por operación corriente con los ajustes
  de fábrica), o recapturarlos.
- **Línea 2099 (ejemplo de app):** «The signer also needs `st.maxFee` free» → `st.maxFee` más el tamaño de la
  operación (`st.fees.perKb` por KB).
- **Líneas 2207 y 2213 (tabla de problemas):** igual que 23:194.
- **Línea 2251 (lo no ejecutado):** añadir lo marcado «protocol 5».

## Segunda parte del mismo cambio: lo que una operación saca, y el límite en bytes

También desde la versión 5 del protocolo (mismo ADR 0050):

- **Devolver cuesta cómputo.** El resultado de una operación, y el error con su detalle cuando falla, consumen una
  unidad de cómputo por cada **byte** de lo que queda en el recibo. Si no queda cómputo para pagarlo, la operación
  falla con `out_of_gas`, sin detalle. Con el `gasLimit` de fábrica una operación no puede devolver más de unos
  4,7 KB.
- **Borrar un dato paga su clave**: 5 unidades más una por carácter de la clave completa, igual que escribir.
- **El máximo de datos de una operación son 32.768 bytes**, no caracteres.
- **La denuncia de una doble firma solo es gratis si hay penalización** (`slashPct` mayor que 0) y si la operación
  tiene exactamente la forma de una denuncia.

### `es/11-como-funciona.md`

**Línea 67 (las dos excepciones).** Ya propuesto arriba; con esta parte queda: «la denuncia de una doble firma, si
es válida, no lleva nada de más y la penalización no está a cero».

**Líneas 80–81, tabla de cómputo.** Hoy:

~~~~
| Cada lectura o borrado en el almacén | 5 |
| Cada escritura en el almacén | 5, más una por cada carácter de la clave completa (con el identificador del almacén delante) y del valor tal como se guarda |
~~~~

Propuesto:

~~~~
| Cada lectura en el almacén | 5 |
| Cada escritura en el almacén | 5, más una por cada carácter de la clave completa (con el identificador del almacén delante) y del valor tal como se guarda |
| Cada borrado en el almacén | 5, más una por cada carácter de la clave completa (desde la versión 5 del protocolo; antes, 5) |
| Lo que la operación devuelve, o el error y su detalle si falla | Una por cada byte de lo que queda en el recibo (desde la versión 5 del protocolo; antes, nada) |
~~~~

**Línea 87.** Tras «Por eso **el tamaño importa**: guardar mucho cuesta mucho.», además de la frase ya propuesta:

~~~~
Devolver mucho, también: lo que una operación responde queda en el libro igual que lo que guarda.
~~~~

**Línea 227 (versiones).** La frase propuesta arriba para la versión 5 queda: «la 5 cobra a cada operación lo que
ocupa en el libro y lo que deja en su recibo».

### `es/21-la-logica.md`

**Línea 32.** Hoy: «- Lo que devuelve viaja de vuelta en el recibo. Tiene que poder escribirse como JSON y ocupar como
mucho 16 KB.» Propuesto:

~~~~
- Lo que devuelve viaja de vuelta en el recibo y queda en el libro. Tiene que poder escribirse como JSON y ocupar como mucho 16 KB; y desde la versión 5 del protocolo consume cómputo, una unidad por byte, así que con el tope de hoy ({{param:gasLimit}} unidades) no caben más de unos pocos KB. Devuelve identificadores y cifras, y deja que la página lea los datos.
~~~~

**Línea 218 (tabla de cómputo).** Hoy: «| `db.get`, `db.del`, `balanceOf` | 5 cada una |». Propuesto:

~~~~
| `db.get`, `balanceOf` | 5 cada una |
| `db.del` | 5, más una por cada carácter de la clave completa (desde la versión 5 del protocolo; antes, 5) |
| `return …`, `fail(código, detalle)` | Una por cada byte de lo que queda en el recibo (desde la versión 5 del protocolo; antes, nada). Si no queda cómputo para pagarlo, la operación falla con `out_of_gas` y el detalle se pierde |
~~~~

**Línea 243 (tabla de límites).** Hoy: «| Tamaño del resultado de una función | 16 KB |». Propuesto:

~~~~
| Tamaño del resultado de una función | 16 KB (y lo que permita el cómputo: una unidad por byte) |
~~~~

**Línea 245.** Sustituye a lo propuesto más arriba para esta misma línea:

~~~~
| Datos que viajan con una operación (sin contar el zip) | 32 KB (32.768 bytes desde la versión 5 del protocolo; antes, caracteres) |
~~~~

### `es/22-la-web-y-la-api.md`

**Línea 302.** Hoy: «| `tx_too_big` | Los datos superan el máximo. |». Propuesto:

~~~~
| `tx_too_big` | Los datos superan el máximo: 32.768 bytes por operación, sin contar el zip. |
~~~~

**Línea 314.** Hoy: «| `out_of_gas` | Agotó el cómputo. Reparte el trabajo en operaciones más pequeñas. |». Propuesto:

~~~~
| `out_of_gas` | Agotó el cómputo: por lo que hizo, por lo que guardó o por lo que intentaba devolver (el resultado, o el detalle de un error, también consumen). Reparte el trabajo en operaciones más pequeñas y devuelve menos. |
~~~~

### `es/23-ejemplo-y-buenas-practicas.md`

**Línea 180, «`out_of_gas`».** Añadir al final:

~~~~
También ocurre si la operación devuelve mucho: desde la versión 5 del protocolo, el resultado consume una unidad de cómputo por byte.
~~~~

### `es/13-ser-validador.md`

**Línea 30**, «denunciar una doble firma es gratis»: sigue siendo cierto con la penalización de hoy. Si se quiere
precisar: «denunciar una doble firma es gratis mientras la penalización no esté a cero».

### `llms.txt`

- **Línea 283** («at most 16,384 characters of JSON») y **557, 559, 1321, 2186**: añadir que, desde el protocolo 5,
  el valor devuelto y el error con su detalle consumen 1 unidad de cómputo por byte de su JSON en UTF-8, y que si no
  alcanza el cómputo la operación falla con `out_of_gas` sin detalle. En 2186 (`fail('debug', { value })` para
  depurar): el detalle se pierde si no cabe en el cómputo.
- **Línea 439** (tabla de `fail`): añadir la fila del caso nuevo: detalle que no cabe en el cómputo → `out_of_gas`,
  sin detalle.
- **Línea 521** (`db.get`, `db.del`, `balanceOf` | 5 each): `db.del` pasa a `5 + caracteres de la clave completa`
  desde el protocolo 5. Añadir la fila del valor devuelto y del error.
- **Línea 980** (`tx_too_big`: «over 32,768 characters of JSON without the zip»): desde el protocolo 5, 32.768
  **bytes** (UTF-8).
- **Línea 1316** (`out_of_gas`): añadir «o devuelve demasiado».
- **Líneas 1172–1173** (`root.report`): además de la forma exacta, «y solo si `slashPct` es mayor que 0».
- **Los números de cómputo de los ejemplos ejecutados** (394, 2.454, `gas 250`, 1196, 433…) se capturaron en el
  protocolo 3: en el 5 suben en los bytes de lo que cada operación devuelve, y en la clave de lo que borra.

## Lo que NO hay que tocar

- Las tablas con `{{fee:…}}` y `{{maxfee:…}}` (03:44, 05:81–85, 11:112–116, 13:30, 20:177, 24:228): el valor lo pone
  la web y ya incluye el KB cuando la red lo cobra.
- Todo lo que dice que pedir tokens y denunciar una doble firma son gratis.
- Los precios de nombres, dominios y almacenes.

## Textos de la web que ya se han cambiado (para que la documentación diga lo mismo)

- `costs.how.size` (nuevo, 13 idiomas; solo se enseña si la red cobra el tamaño): «Además, cada operación paga por lo
  que ocupa en el libro: {price} por cada KB o fracción, el mismo precio que el zip de una app. Una operación corriente
  ocupa menos de 1 KB. Esta parte es fija: se cobra entera aunque la operación sea rechazada.»
- `param.storagePerKb.help` (13 idiomas): «Coste de publicar cada KB de una app. Desde la versión 5 de las reglas del
  núcleo, es también lo que paga cada operación por cada KB que ocupa en el libro.»

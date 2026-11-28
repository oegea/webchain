# 0050 · Lo que una operación mete en el libro se paga: su tamaño, por KB al precio del zip; y lo que saca, del cómputo

**Estado:** vigente. Su ronda de ataque fue la 21 (sin fallos graves en este cambio: ver «Revisión»). Protocolo 5.

## Contexto

Al dimensionar «pedir tokens» (ADR 0049) se midió cuánto libro compra un token. Una operación puede ocupar hasta
32 KB (`K.MAX_TX_BYTES`, sin contar el zip) y pagaba `baseFee` más el cómputo que gastase. Sus bytes no se
cobraban. El zip de una app sí (`storagePerKb` por KB). Medido con el núcleo real y los valores de fábrica
(`test/root.js`, «Lo que ocupa una operación en el libro se paga»):

| Operación | Versión 4 | Versión 5 |
| --- | --- | --- |
| Transferencia normal (menos de 1 KB) | 0,000728 | 0,001748 |
| La misma con 30 KB de relleno en un argumento que la regla no mira | 0,000728 | 0,031748 |
| Método que no existe, con 30 KB de argumentos (entra como fallida) | 0,0001 | 0,031131 |
| Libro que compra 1 token metiendo datos en operaciones, en el peor caso | unos 310 MB | 1,016 MB (cota: 1,024) |
| Publicar una versión del software (zip de 5.640 KB, dos operaciones) | 5,642296 | 5,644705 |

Y al revisar el arreglo apareció la otra mitad: lo que una operación **saca** al libro. Una app propia, que cuesta
publicar milésimas de token, bastaba (`test/root.js`, bloque 6 de esa sección):

| Operación de 290 bytes a una app propia | Deja en el libro | Versión 4 | Versión 5 |
| --- | --- | --- | --- |
| Devuelve 16.000 letras de tres bytes | 49.909 bytes | 0,00035 (143 MB por token) | falla con `out_of_gas`; 0,0061 |
| Falla con un detalle de 16.000 letras de tres bytes | 49.917 bytes | 0,00035 (143 MB por token) | falla con `out_of_gas`, sin detalle; 0,0061 |
| Borra 900 claves largas que no existen | 1.415.590 bytes | 0,00485 (292 MB por token) | falla con `out_of_gas`; 0,0061 |

Las rondas 12 y 13 ya habían enunciado el principio («cada byte que entra en el libro lo paga quien lo firma, salga
bien la operación o no») y lo habían aplicado al zip adjunto. Al cuerpo de la operación no.

## Causa de fondo

No es un caso suelto. La comisión tenía dos componentes, y ninguno medía lo que la operación **ocupa**:

- `baseFee` es una cantidad fija por operación, igual para una de 300 bytes que para una de 32.000;
- el cómputo mide lo que la lógica **hace**. Un argumento que la regla no mira no cuesta cómputo, y una operación
  que falla antes de ejecutar nada (método inexistente, servicio inexistente, red parada) gasta cero.

Lo que se guarda para siempre en el libro de todos los nodos es la operación entera, tal como llegó, la mire la
lógica o no. Faltaba el tercer componente.

Del lado de la salida la regla sí existía, pero estaba aplicada a medias. Lo que la lógica deja en el acta de un
bloque consume cómputo por su tamaño: escribir un dato (`5 + clave + valor`) y emitir un aviso (`5 + texto`). Tres
salidas se quedaron fuera: el **resultado** que devuelve la operación, el **error y su detalle** cuando falla, y la
**clave de un dato que se borra** (que queda anotada en el acta exista o no el dato, y pagaba 5 unidades fuese
cual fuese). Las rondas 5 y 9 pusieron medida a esa salida («todo lo que sale por esta puerta»); nadie le puso
precio. Es la misma familia que las rondas 12, 13 y 19 (relleno en el zip, en el
base64 del zip, en la firma): en cada una se cerró el campo por el que entraba el relleno. Esta vez se cobra la
operación entera, que es la frontera: el campo por el que entre deja de importar.

## Decisión

**1. Una sola regla para todo lo que una operación deja en el libro.** Desde la versión 5 del protocolo, cada
operación paga por sus bytes al precio del ajuste que ya paga el zip:

```
tamaño = ceil(bytes de la operación / 1024) × storagePerKb
```

Es la fórmula y el redondeo de `blobCost` y de la regla `deploy` (una sola función en el núcleo, `storageFee`). No
se añade un ajuste: el precio de guardar un KB en el libro es uno, lo ocupe un zip o un argumento, y lo mueve la
misma votación.

- **Qué bytes.** Los del JSON de la operación sin su zip y con su firma, **en UTF-8**, que es exactamente lo que se
  escribe en la línea del bloque (`txBytes` en `src/kernel.js`, `jsonBytes` en `src/crypto.js`). No los caracteres:
  una letra no latina es un carácter y hasta tres bytes, y cobrar por caracteres habría sido repetir la ronda 13
  («el adjunto se cobraba por una medida que no era lo guardado»). El límite de tamaño pasa a usar esa misma medida
  (punto 8).
- **Redondeo.** Hacia arriba, por KB. Ninguna operación paga 0 por tamaño mientras el precio sea mayor que 0: la más
  pequeña paga 1 KB. Con los valores de fábrica, una operación corriente (menos de 1 KB) paga 0,001 tokens más.
- **Con `storagePerKb` a 0** no se cobra tamaño (ni zip). Es una decisión del stake, como cualquier ajuste.

**2. Fijo y por adelantado.** El cargo depende solo de la operación tal como se firmó y del ajuste vigente en ese
bloque. Se conoce antes de ejecutar nada.

- **No sale del presupuesto de cómputo.** `gasLimit` no cambia, ni para las apps ni para las operaciones del root
  con límite propio (`ROOT_GAS_*`); la lógica dispone del mismo cómputo y gasta el mismo (`test/gas.js`: mismos
  límites en las versiones 4 y 5, y una operación con el relleno máximo gasta el mismo cómputo que sin él, con la red
  llena). Las veces que una operación «se quedó sin presupuesto» (rondas 1 a 3) fue porque algo ajeno a quien firma
  consumía su cómputo. Aquí no hay nada que un tercero pueda inflar: el tamaño de una operación lo decide quien la
  firma.
- **Se aparta entero antes de ejecutar**, junto a la comisión máxima, y se cobra entero al final, prospere o no. La
  lógica no puede gastar lo apartado.
- **Para entrar en un bloque hay que poder pagar `comisión máxima + tamaño + zip`.** Si no, `cannot_pay_fee` con
  esa cifra en `need`.

**3. Mismo destino que la comisión y que el zip.** El tamaño se suma a la comisión de la operación (`fee` del
recibo): se destruye la parte que fija `burnPct` y el resto va a quien propone el bloque. Es lo que ya pasaba con el
alojamiento del zip, lo cobren las reglas (`charge` en `root/logic/00-core.js`) o el núcleo. La ecuación de
suministro no cambia: no hay cuenta nueva.

**4. Un solo camino.** La suma está en `#execute`, que es el camino de proponer, de validar y de recargar. Lo demás
la toma de ahí:

- `kernel.sizeCost(tx)` y `kernel.due(tx)` (comisión máxima + tamaño + zip) para la cola del nodo (`admit` y
  `prune` en `src/node.js`). `test/root.js` compara `due` con la cifra que exige un bloque, operación por operación.
- `kernel.fees()` → `/_/api/status` → `fees: { perKb, app, root, methods }`: la comisión máxima de cada operación
  y el precio por KB (0 mientras no rija la versión 5). La web deja de copiar tablas del núcleo, y los marcadores
  `{{maxfee:…}}` de la documentación enseñan lo que diga el nodo también durante una migración de stake (estaba
  anotado en `PENDIENTES.md`).
- En la web, `root/fees.js` (`opBytes`, `holdFor`, `feeHint`) hace la cuenta con lo que publica el nodo.
  `test/unit.js` la compara con `kernel.due` en 504 casos.

**5. Las dos operaciones gratuitas siguen siéndolo, y su tamaño está acotado por su forma.**

- `handout_claim`: su forma ya era exacta (`{ service, method, args: {}, from, nonce, sig }`, firma de 128
  caracteres desde la versión 4). Ocupa como mucho **290 bytes**.
- `report` (denuncia de doble firma): **no estaba acotada.** Las reglas y la comprobación de la prueba miran seis
  campos de cada voto e ignoran lo demás: un argumento de más, o un campo de más dentro de un voto, viajaba gratis
  (hasta 32 KB por denuncia; fijado en la prueba, para la versión 4). Desde la versión 5 la denuncia es gratuita
  solo en su forma exacta: `args` es exactamente `{ a, b }` y cada voto exactamente
  `{ t, height, round, block, from, sig }` (`Kernel.exactReport`). Así ocupa como mucho **1.002 bytes**. Una
  denuncia con algo de más sigue siendo válida, pero es una operación corriente: paga comisión y tamaño. La que
  firma un nodo al ver una doble firma (`onEvidence` en `src/node.js`) ya tenía la forma exacta.

**6. Lo que sale del sandbox al recibo consume cómputo por sus bytes.** Desde la versión 5, en la única salida del
sandbox (`done` en `src/vm.js`), para éxito y para fallo:

```
cómputo += bytes del resultado                       si prospera
cómputo += bytes del error + bytes de su detalle     si falla
```

Bytes de lo que queda en el recibo tal como se guarda (JSON en UTF-8, `jsonBytes`). Si con eso se supera el límite de
cómputo, la operación falla como cualquier otra que lo agota: `out_of_gas`, sin detalle, sin resultado y sin
escrituras, pagando el límite entero. Ese error es fijo: no puede llevar texto de la app.

- **No es un cargo nuevo, es la regla que ya había** (lo que la lógica saca se paga del cómputo por tamaño)
  aplicada a las salidas que faltaban. Por eso va en el cómputo y no en el cargo fijo del punto 2: el tamaño de la
  salida no se conoce antes de ejecutar.
- **Por bytes y no por caracteres**, porque son salidas que hasta ahora no pagaban nada: no hay operación existente
  a la que se le encarezca un cobro previo. Las escrituras y los avisos siguen pagando por carácter (ver «Límites»).
- **Las operaciones del root no se quedan sin presupuesto.** Medido con la red llena y viva (`test/gas.js`, que
  ahora anota lo que cada operación deja en su recibo): la que más, `release`, 332 bytes; ninguna gasta en ello más
  de un 2 % de su límite, y las 30 conservan más de un 30 % de margen (la más justa sigue siendo `report`, al 48 %).
  Ningún resultado del root crece con una lista ajena: son importes, identificadores y fechas. Sus errores con
  detalle llevan números; el único que repite un texto de quien firma es `unknown_param` (la clave que envió en su
  propia propuesta), que paga quien lo provoca.
- **Las apps: devolver mucho cuesta cómputo.** Con el `gasLimit` de fábrica (5.000) una operación no puede devolver
  más de unos 4,7 KB (1.580 letras de tres bytes), ni fallar con un detalle mayor. El límite de 16 KB del resultado
  sigue ahí, pero con los ajustes de fábrica el cómputo corta antes. Es un cambio de comportamiento para una app que
  devolviese listados grandes desde una operación; leer datos no es una operación y no cambia (`wc.get`, `wc.list`).
  Los ejemplos del repositorio y las apps de las pruebas devuelven resultados pequeños y no cambian de resultado.
- **Los recibos que no pasan por el sandbox** los escribe el núcleo con forma fija: `no_service`, `erased`,
  `no_logic`, `blob_missing`, `bad_evidence`, `halted { until }`, `insufficient_funds { missing }`,
  `value_too_big`. No llevan nada de quien firma. `no_method { method }` sí pasa por la salida y paga sus bytes (el
  nombre del método, de 64 caracteres como mucho, ya viaja en la operación).

**7. Borrar un dato paga su clave**, como escribirlo: `5 + clave`. La clave borrada queda en el acta (en las
escrituras del bloque y en la lista de claves tocadas del recibo). En el root cambia el cómputo de las operaciones
que borran en unas decenas de unidades (una transferencia, de 656 a 682 con la salida incluida).

**8. El límite de tamaño de una operación usa la misma medida que el cobro.** Desde la versión 5, `MAX_TX_BYTES`
son 32.768 **bytes** de lo guardado (`txBytes`), no caracteres. Antes una operación «de 32 KB» con letras de tres
bytes ocupaba 96. La cola del nodo pregunta al núcleo (`kernel.tooBig`), así que usa la medida vigente. Lo que deja
de caber: una operación con más de unos 10.800 caracteres de tres bytes. Nada del repositorio se acerca: una parte
de la declaración de nodo son 3.500 caracteres, y el motivo de una propuesta, 1.200.

**9. La denuncia solo es gratuita si hay castigo.** Con `slashPct` a 0 (lo puede votar el stake) una denuncia
válida no penaliza a nadie, y un validador podía firmar dos veces en tantas rondas como quisiera para que cualquiera
escribiese gratis 1 KB por cada una. La denuncia es gratis para que una doble firma no quede impune por falta de
saldo; sin penalización no hay nada que garantizar. Desde la versión 5, con `slashPct` a 0 la denuncia vale pero es
una operación corriente. Con penalización, cada denuncia gratuita le cuesta al denunciado ese porcentaje de su
stake: con los valores de fábrica, al menos 500 tokens la primera por 1 KB de libro.

**10. Versión de protocolo.** `K.PROTOCOL` pasa a 5. Antes de la 5, `sizeCost` vale 0 y la denuncia gratuita se
juzga como se juzgaba, la salida no consume cómputo, borrar cuesta 5 y el límite cuenta caracteres: todo da lo mismo. Las redes nuevas nacen en la 5; las existentes la adoptan con la propuesta
de protocolo de siempre.

## Alternativas descartadas

- **Subir `baseFee`.** Es el arreglo-número. Para que 30 KB costasen lo que un zip de 30 KB habría que multiplicarla
  por 300, y entonces una transferencia de 300 bytes pagaría como una de 30 KB. No relaciona el coste con lo
  ocupado.
- **Un ajuste propio para el tamaño de las operaciones.** Dos precios para lo mismo (un KB de libro). Con el más
  barato de los dos se haría el relleno: si el KB de operación costase menos, se troceaba el contenido en
  operaciones; si costase más, se metía en un zip. Y serían dos números que votar y que mantener coherentes.
- **Bajar el tope de tamaño** (`MAX_TX_BYTES`). Rompe usos legítimos (una declaración de nodo, una propuesta con su
  motivo, una app que guarda un texto) y solo divide el problema por un número.
- **Cobrarlo como cómputo** (unidades por byte dentro de `gasLimit`). Es lo que el autor pidió no repetir: una
  operación del root con argumentos largos se quedaría sin presupuesto, y el coste dependería de `gasPrice`, no del
  precio de guardar.
- **Prorratear por byte** (`ceil(bytes × storagePerKb / 1024)`). Una transferencia pagaría 0,0003 en vez de 0,001.
  Se descarta por tener la misma fórmula que el zip, que es lo que hace que sea una sola regla; si el escalón de
  1 KB molesta, se cambia en los dos sitios a la vez, por versión de protocolo.
- **Medir en caracteres**, como el límite. Se cobraría un tercio de lo guardado con letras de tres bytes.
- **Que las reglas rechacen los argumentos que no declaran.** Es una medida complementaria (queda en
  `PENDIENTES.md`), no un sustituto: no cubre el método inexistente, ni las apps, ni un argumento declarado y largo.
- **Cobrar la salida como un cargo fijo apartado de antemano** (los 16 KB del límite del resultado, devolviendo lo no
  usado). Obligaría a tener libres 0,016 tokens más para cualquier operación, y serían dos reglas para lo mismo:
  lo escrito y lo avisado, del cómputo; lo devuelto, de otro sitio.
- **Bajar `MAX_RESULT`.** El arreglo-número: con 1 KB seguirían siendo 3 KB gratis por operación.
- **Pasar también escrituras y avisos a bytes.** Triplicaría el cómputo de operaciones que hoy funcionan con texto
  no latino (una declaración de nodo, el motivo de una propuesta) y reabriría «la operación se queda sin
  presupuesto». Queda como límite acotado.
- **Cobrar el tamaño a las operaciones gratuitas.** La denuncia tiene que poder firmarla un nodo sin saldo (ronda
  9), y quien pide tokens no tiene. Se acota su forma.

## Efectos en el uso normal

- **Cada operación corriente cuesta 0,001 tokens más** con los valores de fábrica (1 KB), más unas decenas de
  unidades por lo que deja en su recibo. Enviar pasa de 0,000728 a 0,001748.
- **Lo que hay que tener libre no cambia por la salida**: es cómputo, y la comisión máxima ya lo cubre.
- **Usuario con poco saldo.** Lo que hay que tener libre para firmar sube en el tamaño: para una transferencia, de
  0,0251 a 0,0261. Quien no llega recibe `cannot_pay_fee` con la cifra exacta.
- **«Enviar todo».** La web calculaba lo máximo enviable como `saldo − maxFee`, con el `maxFee` de una operación de
  app (0,0051), cuando una transferencia retiene 0,0251: enviar el máximo que la web dejaba fallaba ya antes de este
  cambio, con `insufficient_funds` y cobrando comisión. Ahora es `saldo − holdFor(esa operación)`: la comisión
  máxima de esa operación (la que publica el nodo) más su tamaño. Probado en el núcleo, con nodos reales y en el
  navegador. Tras enviarlo todo queda en la wallet lo retenido y no gastado (menos de una comisión máxima): es
  consecuencia de retener el caso peor, y ya era así.
- **Aportar stake.** El diálogo comparaba el importe con el saldo, sin contar la comisión. Ahora descuenta lo que hay
  que tener libre.
- **Ventana de firma de una app.** «Nunca más de…» y el saldo necesario incluyen el tamaño de esa operación.
- **Votar, cobrar el rendimiento, retirar stake, alquilar un nombre, firmar con Ledger:** una operación de menos de
  1 KB cada una; pagan 1 KB. La app del Ledger no enseña la comisión y no cambia.
- **Publicar una app:** el zip se paga como antes; la operación `deploy` (unos 360 bytes), 1 KB más.
- **La wallet que publica versiones del software** (`webchain release`, la acción de CI): dos operaciones, 0,0024
  tokens más por versión sobre 5,64. Ni la CLI ni `src/release.js` calculan el saldo necesario: si falta, el nodo
  responde `cannot_pay_fee` con la cifra.
- **Declaración de nodo** (hasta 8 partes de unos 3,5 KB): cada parte paga sus 4 KB.
- **Documentación:** `{{fee:N}}` y `{{maxfee:…}}` llevan sumado el KB de una operación corriente cuando la red está
  en la versión 5, y los máximos son los que publica el nodo.
- **Orden de adopción.** El protocolo va primero (lo exige `webchain propose upgrade`). Entre que rige la versión 5
  y se aprueba la web nueva, la web anterior calcula lo que hay que tener sin el tamaño: quien apure su saldo al
  límite verá el `cannot_pay_fee` del nodo, con la cifra correcta. Nada más cambia en ese intervalo.
- **Una red que se queda en la versión 4** con este software: no cobra tamaño, `fees.perKb` es 0 y la web se
  comporta como antes.

## Límites conocidos

- **Escrituras, borrados y avisos pagan por carácter, no por byte, y una clave queda anotada dos veces** (en las
  escrituras del bloque y en la lista de claves del recibo). Con letras de tres bytes, lo guardado es hasta seis
  veces lo pagado en claves y tres en valores y avisos. Está acotado por el límite de cómputo de la operación.
  Medido en la versión 5 con los valores de fábrica, buscando el mejor caso para quien quiere llenar el libro: **8,2
  MB por token** con escrituras o borrados de claves largas hechas de caracteres de control (4,6 con letras de tres
  bytes, que es lo que se midió al principio: ver la revisión de la ronda 21, abajo), 2,6 con avisos; por el
  resultado o el error, lo mismo que una operación mínima. Antes eran 292. No se cambia aquí (ver alternativas). *Arreglo de fondo:* cobrar por
  bytes lo que de verdad queda en el acta, subiendo a la vez los límites de las operaciones del root que escriben
  texto, con su medida de peor caso; por versión de protocolo.
- **Un bloque ocupa algo que nadie paga:** su cabecera y las firmas de quienes lo confirman (unos 200 bytes por
  validador). Un bloque con una sola operación mínima ocupa 1,9 KB con un validador (1,4 MB por token) y más de
  10 KB con cincuenta. No se puede acelerar: hay un bloque cuando toca, y cada uno exige al menos una operación
  pagada.
- **El zip se cobra por sus bytes y se guarda en base64** (un tercio más). Ya era así; el precio por KB es del zip,
  no de su codificación.
- **La denuncia gratuita con penalización minúscula.** Si el stake votase un `minStake` de unas pocas unidades, la
  penalización de un nodo podría redondearse a 0 con `slashPct` mayor que 0, y sus denuncias serían gratis sin
  coste para él. Exige que la mayoría vote un mínimo de stake sin sentido.
- **La cola del nodo estima** lo que una wallet necesita para sus operaciones en espera con una comisión corriente
  por cada una (ya era así) más su tamaño exacto. La cifra que decide es la del bloque.
- **La cola del nodo mide los bytes de cada operación una sola vez**, al admitirla (`sizeCostOf` en `src/node.js`):
  medir tras cada bloque una cola llena de operaciones de 32 KB costaba entre 0,2 y 0,3 s por bloque. Se apoya en
  que la cola no modifica las operaciones que guarda. En un bloque no hay caché: se mide siempre.
- **En el bloque exacto del cambio de versión**, la cola (que mira la hora actual) y el bloque (que mira la suya)
  pueden juzgar distinto si se cobra tamaño. Solo afecta a si una operación entra en la cola en ese instante.
- **Sin probar:** el paso de la versión 4 a la 5 con nodos reales (necesita un día de margen; probado en el núcleo,
  con el cambio a mitad de libro y un fuzz a caballo); máquinas distintas; un aparato Ledger.
- **Que un libro anterior da lo mismo** se comprobó de dos maneras: una prueba permanente (un libro que pasa por
  las versiones 1 a 5 y se recarga idéntico, con las comisiones de cada versión fijadas) y, una vez y a mano, el
  núcleo del commit anterior validando 665 bloques (1.398 operaciones con relleno, zips, denuncias, peticiones y una
  app que devuelve, falla, borra, escribe y avisa en grande, por las versiones 1 a 4) construidos por el nuevo: mismos recibos y mismas huellas. Sigue sin haber un libro de
  referencia guardado en el repositorio (`PENDIENTES.md`).

## Revisión (ronda 21)

La ronda de ataque de este cambio no encontró nada grave en él. Dos correcciones:

- El texto de un error se cobraba por sus bytes en crudo y no por los que ocupa escrito en el recibo, a diferencia
  del resultado y del detalle. Ahora las tres salidas se miden igual. Corregido antes de que la versión 5 rija en
  ninguna red.
- La vía más barata que queda (escrituras, borrados y avisos, que pagan por carácter) no es de 4,6 MB por token sino
  de unos 8,2, con claves hechas de caracteres de control. Sigue acotada por el límite de cómputo y sigue anotada en
  `PENDIENTES.md` con su arreglo de fondo.

## Revisión: el desglose a la vista (con el ADR 0053)

La web enseña la comisión por partes, antes de firmar y después de pagar (`root/fees.js`: `quote` y `paid`; se
pintan en `root/state.js`). Antes: base fija, cómputo máximo, lo que ocupa la operación y el zip, diciendo qué se
cobra entero (base, tamaño, zip) y qué es un tope (cómputo). Después: base, cómputo consumido, tamaño, zip, y cuánto
se destruyó y cuánto fue a quien propuso el bloque.

El recibo guarda el total, el cómputo, lo destruido y lo que fue al proponente; **no** guarda las partes de tamaño
y de zip, ni los ajustes vigentes en aquel bloque. No se añaden al recibo (cambiaría lo que firma cada bloque: versión
de protocolo, y no lo justifica una pantalla). La web las calcula con los ajustes de hoy y **solo las enseña si
suman exactamente la comisión del recibo**; si no (los ajustes han cambiado desde entonces), lo dice y enseña solo
lo cierto. Una operación anterior a la versión 5 cuadra sin parte de tamaño, y no se le enseña. Límite conocido: una
coincidencia numérica entre dos repartos distintos (p. ej. tras cambiar dos ajustes de forma que se compensen) daría
por bueno un desglose que no fue; no afecta a ningún saldo. `test/unit.js` comprueba, con operaciones reales en las
versiones 4, 5 y 6, que el presupuesto suma lo que exige el núcleo y que base + cómputo + tamaño + zip = comisión.

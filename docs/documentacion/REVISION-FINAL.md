# Revisión final de la documentación en español, antes de traducir

Texto revisado: las 16 páginas de `root/docs/es/` y `root/docs/index.json`, tal como están hoy. No se ha tocado
ninguna página ni nada del repositorio salvo este fichero. No se han lanzado `npm test` ni `npm run test:web`, ni se
ha levantado ningún nodo: todo lo que sigue sale de **leer** el código y los textos, y así se indica donde importa.

Veredictos: **FALSO** · **INEXACTO** · **ENGAÑOSO** (cierto a medias, u omisión que lleva a una idea falsa) ·
**NO DEMOSTRABLE** · **CIFRA FIJA** · **CLASE MAL TRATADA** (un ajuste o una intención contados como mecanismo, una
frase que deja de ser cierta con el ajuste a 0 o al máximo, o una promesa) · **CONTRADICE A OTRA PÁGINA**.

Solo figura lo que hay que cambiar. Una misma causa repetida en varias páginas se cuenta una vez, en la primera
página donde aparece, y se citan las demás.

## Alcance real de esta revisión

| Qué | Cómo se ha comprobado |
| --- | --- |
| 01, 02, 12, 15, 16 | Enteras, afirmación a afirmación, contra el código y `root/i18n/es.js` |
| 03, 04, 05, 10, 11, 13, 14 | Leídas enteras; comprobadas las objeciones de `REVISION-HECHOS-2.md` y lo nuevo |
| 20, 21, 22, 23 | **No releídas enteras.** Comprobado, línea a línea, que cada objeción de `REVISION-HECHOS-2.md` está corregida, y buscado en ellas todo lo que toca a 15 y 16 (retirada, borrado, aislamiento, datos personales). Los ejemplos de código no se han vuelto a ejecutar |
| MiCA | Texto oficial en español del Reglamento (UE) 2023/1114, tomado de la copia del DOUE que publica el BOE (`https://www.boe.es/buscar/doc.php?id=DOUE-L-2023-80808`). EUR-Lex no entrega el texto a un cliente automático y la dirección del rulebook de ESMA que probé no existe |
| El estado de la red en marcha | No comprobado: cuánto stake hay hoy, de quién, si hay wallet publicadora |
| La web en un navegador | No abierta. Los nombres de botones salen de `root/i18n/es.js` y de las vistas |

## Recuento por tipo (parte A)

| Veredicto | Páginas |
| --- | --- |
| FALSO | 3 |
| INEXACTO | 20 |
| ENGAÑOSO | 11 |
| NO DEMOSTRABLE | 5 |
| CIFRA FIJA | 0 |
| CLASE MAL TRATADA | 6 |
| CONTRADICE A OTRA PÁGINA | 7 |
| **Total** | **52** |

Aparte: 10 puntos de coherencia entre páginas y 14 contradicciones entre la documentación y la página **Legal** de la
web (`root/i18n/es.js`), que no son fallos de las páginas pero se traducirían con ellas.

## Veredicto por página

| Página | Veredicto | Lo que la separa de «lista» |
| --- | --- | --- |
| 01 Qué es webchain | CASI | La lista de partes dice «10 a 14»; el porqué del rendimiento; «no hay un dueño que reparta permisos» |
| 02 El token | CASI | «Sería lícito»; «es el stake que el nodo necesita»; «una parte de ella se destruye» |
| 03 Cómo se obtienen | CASI | Hereda el porqué del rendimiento; «firma dos bloques a la vez» |
| 04 Seguridad práctica | CASI | Una precisión sobre qué reinicia los 15 minutos |
| 05 Primeros pasos | CASI | «Los tokens no se compran», dicho sin sujeto |
| 10 Valores | CASI | «deja de entregarse»; «una marca que no permite reconstruirlo» |
| 11 Cómo funciona | LISTA | Solo una frase suelta fuera de sitio (coherencia, C4) |
| 12 Reparto y gobierno | CASI | La restricción «sobre su propio stake»; «garantía plena» |
| 13 Ser validador | CASI | «de sobra», que depende de un ajuste |
| 14 Seguridad del proyecto | CASI | «se hace una ronda cuando cambia el código»: el visor de estas páginas no la ha tenido |
| **15 El token y la ley** | **NO LISTA** | Qué exime el apartado 2; «ficha de servicio»; «eso basta por sí solo»; las 150 personas; la gratuidad |
| **16 Datos personales** | **NO LISTA** | Dónde se pide la retirada y qué exige; qué deja de entregarse; qué alcanza el borrado |
| 20 Desarrolladores | LISTA | — |
| 21 La lógica | LISTA | — |
| 22 La web y la API | LISTA | — |
| 23 Ejemplo | LISTA | — |

## Los cinco más graves

1. **15 l. 31 y l. 38-39: qué exime el apartado 2 del artículo 4.** El texto dice que exime «de redactar, notificar y
   publicar el libro blanco y de las reglas sobre comunicaciones publicitarias». El Reglamento exime solo de las
   letras b), c), d) y f). Siguen en pie la **a) (ser persona jurídica)**, la e) (redactar las comunicaciones
   publicitarias conforme al artículo 7) y la g). El autor es una persona física: las dos exenciones del apartado 2
   no le sirven ni de refuerzo. Y «ficha de servicio» no es el término de la versión española: es **«ficha de
   consumo»** (15.5, 15.6).
2. **15 l. 27, l. 35 y l. 38: la primera línea de defensa está sobrevalorada y la segunda, incompleta.** «Eso basta
   por sí solo» descansa en que no hay oferta porque no hay precio, pero la definición de oferta pública no exige
   precio, y por eso existe la exención de lo gratuito. La de las 150 personas se apoya en «un grupo reducido de
   personas conocidas», mientras 02, 03 y 05 invitan públicamente a «quien quiera probar la red», en una web que va
   a estar en trece idiomas. Y la gratuidad no trata tres cosas que las otras páginas cuentan: los validadores
   reciben a cambio de mantener un nodo, casi todas las comisiones van al nodo del autor, y los únicos dos canales
   para pedir tokens (correo y GitHub) entregan un dato personal (15.4, 15.8, 15.10, 15.11).
3. **16 l. 50 y 10 l. 59: «la retirada impide que los nodos entreguen el contenido».** El nodo sigue entregando el
   libro crudo, con lo retirado dentro, a cualquiera que lo pida por la ruta de sincronización
   (`src/node.js:869-879`, sin autenticación). Y el borrado no alcanza a nombres, dominios ni al texto de las
   operaciones de la propia red, y deja a la vista quién firmó, en qué aplicación y una huella sin sal
   (`src/kernel.js:47`), que para un teléfono o un DNI se adivina por fuerza bruta (16.2, 16.3, 10.2).
4. **La documentación nueva y la página Legal dicen cosas contrarias en catorce puntos**, y 12, 15 y 16 remiten a
   Legal «para más detalle». Las más serias: 02 dice que ofrecer el token por dinero «sería lícito» y Legal que el
   proyecto «rechaza» que se venda; 12 dice que no hay plan ni fecha y Legal que el objetivo es descentralizar «lo
   antes posible»; Legal dice que «no puede borrarse», que las aplicaciones no pueden «enviar nada a servidores
   ajenos» y que el operador bloquea «de inmediato» (sección «Contradicciones con la página Legal»).
5. **16 l. 35-38: los tres caminos para retirar un dato.** «Cualquiera puede presentar una petición desde Red →
   Retiradas»: hace falta wallet, tokens para el depósito y la comisión (que hoy hay que pedir al autor), la
   petición se presenta desde la ficha del contenido, y su motivo queda público para siempre. Y hoy los tres caminos
   acaban en la misma persona, cosa que 10 dice y 16 calla (16.1, 16.4, 16.5).

Les siguen: 01 l. 32 da por cerrada la parte del proyecto en la página 14, cuando llega a la 16 (01.1); el porqué del
rendimiento («para no perder peso») no se sostiene, y es justo lo que un lector atento pregunta (01.4); y 14 l. 42
dice que se hace una ronda de ataque cuando cambia el código, cuando el visor que enseña estas páginas está, según
`PENDIENTES.md:129-132`, pendiente de la suya (14.1).

---

# Parte A · Hechos

## 01 · Qué es webchain — **CASI**

1. **l. 31-33** «**Para empezar** (01 a 05) […] **El proyecto por dentro** (10 a 14): valores, funcionamiento,
   reparto del gobierno, ser validador y seguridad. **Para programadores** (20 a 23).» → **FALSO** (desfasado).
   `root/docs/index.json` tiene en esa parte siete páginas, de la 10 a la 16: faltan *El token y la ley* y *Datos
   personales*. Además, los nombres en negrita no son los de la web (`root/i18n/es.js:2251-2255`: «Para quien llega
   de nuevas», «Para quien quiere entender o sostener el proyecto», «Para desarrolladores»), y los números no se ven
   en ningún sitio de la web salvo en la dirección: la navegación enseña solo títulos (`root/views-docs.js`).
   *Propuesta:* «Esta documentación tiene tres partes: **Para quien llega de nuevas** (qué es, el token, cómo se
   consiguen tokens, cómo cuidar tu wallet y los primeros pasos); **Para quien quiere entender o sostener el
   proyecto** (valores, funcionamiento, reparto del gobierno, ser validador, seguridad, el token y la ley, y datos
   personales); y **Para desarrolladores**.» Lo mismo en `10` l. 5 y `11` l. 5 («las páginas 01 a 05» → «las páginas
   de la primera parte»).

2. **l. 41** «Aquí no hay un dueño que reparta permisos.» · **02 l. 13** «En esta red no hay nadie que pueda hacer
   eso.» → **CONTRADICE A OTRA PÁGINA**.
   `10` l. 13: «los primeros hay que pedírselos a quien los tiene: en la práctica, al autor. Mientras sea así,
   publicar aquí depende de que una persona quiera dártelos». `05` l. 35 dice lo mismo. Al nacer la red todos los
   tokens están en una wallet (`root/logic/system.js:11-15`; `bin/webchain.js:173-186`).
   *Propuesta:* «El diseño no necesita un dueño que reparta permisos: el límite es algo que cada persona puede tener,
   gastar y pasar a otra. Al empezar, eso es más un objetivo que un hecho: los primeros tokens los da una persona, el
   autor.»

3. **l. 43** «En ningún momento pones euros.» → **ENGAÑOSO**.
   La misma página (l. 156) y `02` l. 45 dicen que «no tiene precio» describe el presente y no depende del autor. La
   frase solo es cierta de lo que hace el autor.
   *Propuesta:* «El autor no lo vende: para conseguirlo de él no pones euros.»

4. **l. 99** «Existe para que quien deja sus tokens comprometidos sosteniendo la red no pierda peso frente a quien
   los tiene sueltos.» · **02 l. 17** (título del paso 4) · **03 l. 31** → **ENGAÑOSO** (el razonamiento no se
   sostiene).
   Sin rendimiento nadie pierde peso: los tokens sueltos no votan (`01` l. 119; `root/logic/governance.js:56`) y, si
   el ajuste es cero, no se crea nada para nadie (`src/kernel.js:393`). El rendimiento no evita una pérdida: hace
   **ganar** parte del total a quien aporta, a costa de quien no. `03` l. 33 lo dice así dos párrafos después
   («quien deja sus tokens sueltos pesa cada año un poco menos»), con lo que el motivo y su explicación se
   contradicen. Y «pesa» significa ahí «parte del total de tokens», cuando en el resto de la documentación «peso» es
   el voto, que los tokens sueltos no tienen.
   *Propuesta (01):* «Existe para compensar a quien deja sus tokens comprometidos: no puede gastarlos y los expone a
   la penalización. Como solo se crean para quien aporta stake, quien aporta va teniendo una parte mayor del total
   que quien no.» *En 02, paso 4:* «**Quien compromete sus tokens para sostener la red recibe algo por hacerlo.**»
   *En 03 l. 33:* «…quien deja sus tokens sueltos tiene cada año una parte un poco menor del total.»

5. **l. 113** «Lo que sostiene la red en su comienzo es, sobre todo, que quienes validan son pocas personas que se
   conocen.» · **03 l. 73** → **NO DEMOSTRABLE**, y choca con `02` l. 61-65 y `13` l. 16.
   Al empezar no validan «pocas personas»: valida un nodo, el del autor (`bin/webchain.js:173-186` crea la red con un
   validador; `13` l. 16: «mientras un nodo reúna más de dos tercios del stake que valida, sus firmas bastan»).
   `FUENTES.md` l. 349 reconoce que la frase no es del autor.
   *Propuesta:* «Al empezar valida un solo nodo, el del autor, y la red se sostiene en que quien la usa se fía de él.
   Si se suman otros validadores, serán al principio pocas personas que se conocen. El stake sirve hoy para saber
   cuánto pesa cada uno.»

6. **l. 139** «Es así al principio porque, si no, la red no podría arrancar» · **02 l. 61** · **10 l. 17** ·
   **12 l. 7** → **ENGAÑOSO**.
   Para arrancar hace falta un primer validador. No hace falta que una sola wallet reciba todos los tokens ni que
   una persona tenga más de dos tercios: el reparto inicial y los validadores iniciales son listas
   (`root/logic/system.js:11-15`), y es `webchain init` quien por defecto pone una sola wallet y un solo nodo. Es una
   elección, no una necesidad técnica. (`REVISION-HECHOS-2.md`, 02.4, ya quitó «No puede ser de otro modo» de 02;
   la idea ha vuelto con otra frase a cuatro páginas.)
   *Propuesta:* «Empieza así porque así crea la red el programa si no se le indica otra cosa, y así lo eligió el
   autor: alguien tiene que poner el primer nodo y tomar las primeras decisiones.»

7. **l. 27** «todos enseñan la misma web y los mismos datos» → **INEXACTO** (menor).
   La l. 55 lo dice bien: «salvo lo que quien mantiene un nodo haya decidido no mostrar en el suyo»
   (`src/node.js:654-657`). También `05` l. 13.
   *Propuesta:* añadir «(salvo lo que cada uno haya decidido no mostrar en el suyo)».

Comprobado y correcto: la cuenta de los nueve vecinos (siete firmas; catorce para dos versiones; cinco dobles; con
cinco de nueve basta una), `src/kernel.js:249-262`; las tres capas y la wallet publicadora
(`governance.js:199-213`, `:283-289`); «el pasado no se cambia votando» (`kernel.js:585`); todos los marcadores.

## 02 · El token — **CASI**

1. **l. 43** «Lo que ha hecho desde el principio está en el libro y puede comprobarse.» → **NO DEMOSTRABLE**.
   El libro enseña a quién ha enviado tokens. No puede enseñar que no los haya vendido: un pago hecho fuera de la red
   no deja rastro, como reconoce la propia web (`es.js:1127`: «tampoco pueden saberlo»).
   *Propuesta:* «A quién ha enviado tokens, cuántos y con qué restricción está en el libro y puede comprobarse. Que
   no ha recibido nada a cambio es lo que él afirma.»

2. **l. 45** «El token es de quien lo tiene, y solo esa persona puede moverlo.» → **CONTRADICE A OTRA PÁGINA**.
   `01` l. 135 y `12` l. 28: quien reúne más de dos tercios puede aprobar reglas que cambien «el saldo de una wallet
   o una cesión ya aceptada». Mientras el autor decida solo, «solo esa persona puede moverlo» es cierto de las reglas
   actuales, no de lo posible.
   *Propuesta:* «Con las reglas actuales, solo quien tiene un token puede moverlo, y lo que acuerde con otra persona
   fuera de la red no lo ve ni lo puede deshacer nadie.»

3. **l. 47** «**Una hipótesis lejana.** […] Sería lícito.» → **ENGAÑOSO**, y contradice la página Legal.
   «Lejana» es un pronóstico. «Sería lícito» afirma una legalidad que `15` l. 62 condiciona: quien ofrezca el token
   al público asume las obligaciones de MiCA, entre ellas ser persona jurídica y publicar un libro blanco (art. 4.1).
   Y la página Legal dice lo contrario del tono de este párrafo: «Este proyecto rechaza que el token […] se venda por
   dinero» y quien lo ofrezca lo hace «en contra del espíritu de la red» (`es.js:1126`, `:1128`).
   *Propuesta:* «**Una hipótesis.** […] Sería una decisión de quienes entonces gobernaran, no del autor. Quien
   ofreciera el token tendría que cumplir la ley que le toque ([El token y la ley](15-el-token-y-la-ley.md)).» Y
   decidir cuál de los dos textos vale: «sería legítimo» (02) o «rechaza» (Legal).

4. **l. 47** «En ese escenario, lo que quisiera el autor sería lo de menos.» → **CONTRADICE A OTRA PÁGINA**.
   `12` l. 75-79 y l. 83: entre dos tercios y un tercio el autor conserva el veto, y mientras controle la wallet
   publicadora conserva ese otro poder.
   *Propuesta:* «En ese escenario el autor ya no decidiría solo; mientras conservara un tercio o más, tampoco se
   decidiría sin él ([Reparto y gobierno](12-reparto-y-gobierno.md)).»

5. **l. 162** «Tampoco es un pago: es el stake que el nodo necesita para validar» → **ENGAÑOSO**.
   El mínimo para validar es un ajuste que vale 10.000 tokens si no se cambia (`src/params.js:96`). Lo que la l. 124
   prevé para un validador es «entre un 5 % y un 10 % del total»: de 5 a 10 millones, entre 500 y 1.000 veces ese
   mínimo. Lo que se cede no es lo necesario para validar: es voto.
   *Propuesta:* «El autor tampoco lo plantea como un pago: es stake, que sirve para que el nodo valide (el mínimo es
   hoy de {{tokens:minStake}}) y, sobre todo, da voto en la red.»

6. **l. 36** «más voto, y margen de sobra para usar la red» · **l. 124** «Solo con lo que rinde ese stake ya se puede
   usar la red de sobra.» → **CLASE MAL TRATADA**.
   Depende de dos ajustes: con `rewardBps` a 0 el stake no rinde nada, y con comisiones altas «de sobra» deja de
   valer (`params.js:91-95`). También `13` l. 40.
   *Propuesta:* «Con los ajustes de hoy, lo que rinde ese stake da para usar la red con holgura.»

7. **l. 15** «consume la comisión que fijan los ajustes, y una parte de ella se destruye» · **l. 17** «la red crea
   tokens nuevos en proporción a su stake» → **CLASE MAL TRATADA**.
   Es la construcción que `REVISION-HECHOS-2.md` (01.5) pidió quitar: con `burnPct` a 0 no se destruye nada y con
   `rewardBps` a 0 no se crea nada. `01` l. 79 y l. 99 ya lo dicen bien.
   *Propuesta:* «…y de ella se destruye la parte que fija otro ajuste.» · «…la red crea tokens nuevos en proporción a
   su stake, en el porcentaje que fija un ajuste.»

8. **l. 88** «que nadie pueda gastar antes de tiempo, tampoco el autor» → **INEXACTO** (menor).
   Cierto con las reglas actuales (`root/logic/locks.js:24-25`); la l. 101 recuerda que cambiarlas exige más de dos
   tercios, que hoy tiene él.
   *Propuesta:* «…que con las reglas actuales nadie puede gastar antes de tiempo, tampoco el autor.»

Repetidas aquí y contadas en 01: 01.2 (l. 13), 01.4 (l. 17) y 01.6 (l. 61).

Comprobado y correcto: 100.000.000 por defecto y solo el mínimo en stake (`bin/webchain.js:173`); las dos
restricciones, la oferta que hay que aceptar, el plazo que cuenta desde la aceptación, lo bloqueado fuera del saldo,
100 tokens y 3.650 días (`locks.js:36-38`, `:58-93`, `:104-108`); el nodo lo indica quien cede (`locks.js:85`); la
cuenta entera (75 %, 25 %, 70,6 %, 77,8 %, 6.666.667); las fracciones de l. 29 (`governance.js:336-337`).

## 12 · Reparto y gobierno — **CASI**

1. **l. 65** «**El autor puede ponerse la misma restricción** sobre su propio stake, hasta una fecha.» → **INEXACTO**.
   Una cesión a uno mismo sale del **saldo libre** y entra en stake (`locks.js:86`, `:67-74`). No existe operación
   que ate un stake ya aportado: `PENDIENTES.md:317-319` lo anota como aplazado («Hoy el fundador tiene que retirar
   una parte, esperar el plazo y volver a aportarla enviándosela a sí mismo con la restricción»).
   *Propuesta:* «**El autor puede ponerse la misma restricción** sobre sus propios tokens libres, que entran así en
   stake hasta una fecha. (Lo que ya tiene en stake tendría que recuperarlo antes y esperar el plazo.)»

2. **l. 64** «la garantía plena llega cuando nadie los tiene» → **INEXACTO**.
   No hay garantía plena: cualquier grupo que sume más de dos tercios puede cambiar esas reglas (l. 28 de la misma
   página).
   *Propuesta:* «Mientras alguien reúna más de dos tercios puede cambiar esas reglas; cuanto más repartido esté el
   stake, más acuerdo hará falta para hacerlo.»

3. **l. 36** «pone en stake solo el mínimo para que el primer nodo valide y deja el resto libre» → **ENGAÑOSO**
   (omisión).
   Falta la consecuencia, que `FUENTES.md` l. 169 da por documentada y ya no está en ninguna página: con tan poco en
   stake, quien reciba tokens **libres** por más del doble de ese stake y los aporte pasa a tener más de dos tercios
   (con 10.000 en stake, bastan 20.001). «Mientras el autor tenga más de dos tercios» depende de que aporte lo suyo
   antes de repartir.
   *Propuesta:* añadir «Mientras el stake sea tan poco, bastaría que otra persona aportase algo más del doble para
   decidir ella: por eso el autor aporta lo suyo antes de repartir.» (Si el autor ya lo ha hecho, decirlo.)

Repetida aquí y contada en 01: 01.6 (l. 7). La cita de la página Legal (l. 86) es fiel (`es.js:1161`) y está bien
matizada; lo que choca con Legal va en su sección.

Comprobado y correcto: la tabla de fracciones; el segundo umbral sobre el stake de los validadores; la reserva que
vota si se aporta (`locks.js:154-166`); «no existe ninguna operación que deshaga una cesión aceptada».

## 15 · El token y la ley — **NO LISTA**

Texto del Reglamento usado (versión española oficial):

> **Art. 3.1.5** «criptoactivo»: una representación digital de un valor o de un derecho que puede transferirse y
> almacenarse electrónicamente, mediante la tecnología de registro distribuido o una tecnología similar.
> **Art. 3.1.9** «ficha de consumo»: un tipo de criptoactivo utilizado únicamente para dar acceso a un bien o un
> servicio prestado por su emisor.
> **Art. 3.1.12** «oferta pública»: una comunicación a personas, de cualquier forma y por cualquier medio, que
> presenta información suficiente sobre los términos de la oferta y los criptoactivos que se ofertan de modo que
> permite a potenciales titulares decidir si adquieren dichos criptoactivos.
> **Art. 4.1** No se ofertará al público […] a menos que quien lo oferte: a) sea una persona jurídica; b) haya
> elaborado el […] libro blanco […]; c) haya notificado el libro blanco […]; d) haya publicado el libro blanco […];
> e) haya elaborado las comunicaciones publicitarias, si las hubiere, […] de conformidad con el artículo 7; f) haya
> publicado las comunicaciones publicitarias, si las hubiere, […]; g) reúna los requisitos para los oferentes
> establecidos en el artículo 14.
> **Art. 4.2** El apartado 1, letras b), c), d) y f), no se aplicará a […]: a) una oferta a menos de 150 personas
> físicas o jurídicas por Estado miembro, cuando estas personas actúen por cuenta propia; b) cuando a lo largo de un
> período de 12 meses, que comienza al principio de la oferta, la contraprestación total de la oferta pública de un
> criptoactivo en la Unión no exceda de 1 000 000 EUR, o la cantidad equivalente en otra moneda oficial o en
> criptoactivos; c) […] inversores cualificados […].
> **Art. 4.3** El presente título no se aplicará a las ofertas públicas […] cuando concurra alguna de las
> circunstancias siguientes: a) el criptoactivo se oferte gratuitamente; b) el criptoactivo se cree automáticamente
> como recompensa por el mantenimiento del registro distribuido o la validación de operaciones; c) la oferta se
> refiera a una ficha de consumo que proporcione acceso a un bien o servicio que exista o esté en funcionamiento;
> d) […] red limitada de comerciantes […]. A los efectos de la letra a) […], no se considerará que un criptoactivo
> se oferta gratuitamente cuando los compradores deban facilitar o comprometerse a facilitar datos personales al
> oferente a cambio de dicho criptoactivo, ni cuando el oferente […] reciba de los potenciales titulares […]
> cualquier tipo de honorarios, comisiones u otros beneficios monetarios o no monetarios a cambio del mencionado
> criptoactivo.
> **Art. 4.4** Las excepciones enumeradas en los apartados 2 y 3 no se aplicarán cuando el oferente, u otra persona
> que actúe en su nombre, dé a conocer en cualquier comunicación su intención de solicitar la admisión a negociación.

1. **Título** (y `index.json`) «por qué, en esta fase, no se aplican las obligaciones de MiCA» → **ENGAÑOSO**.
   El título afirma como hecho lo que el cuerpo presenta, bien, como «la lectura que el autor hace de la norma».
   Ninguna autoridad lo ha dicho. En la navegación el título se corta en los dos puntos, pero en la portada y en la
   cabecera sale entero.
   *Propuesta:* «El token y la ley: por qué el autor entiende que, en esta fase, no le alcanzan las obligaciones de
   MiCA».

2. **l. 13** «Regula tres actividades, y obliga a quien las realiza» → **INEXACTO**.
   El art. 2.1 incluye también la **emisión**, y el Reglamento regula además a los emisores de fichas referenciadas a
   activos y de dinero electrónico (títulos III y IV) y el abuso de mercado, que alcanza a cualquier persona (título
   VI). Para un token como este, lo dicho es lo que importa, pero no es todo lo que la norma regula.
   *Propuesta:* «Para un criptoactivo como este, las obligaciones nacen de tres actividades, y recaen en quien las
   realiza:».

3. **l. 23** «El token **no se vende**.» · **l. 24** «No se ha solicitado en ninguna plataforma» · **l. 25** «Nadie
   custodia los tokens de otro […], nadie los cambia por dinero» → **NO DEMOSTRABLE**, y contradice `02` l. 45 («Lo
   que el autor no controla»).
   El autor puede afirmar lo que hace él. La página Legal lo dice con sujeto: «El proyecto no custodia […]»
   (`es.js:1119`).
   *Propuesta:* «El autor no lo vende: no lo entrega a cambio de dinero ni de otra contraprestación…» · «El autor no
   la ha solicitado ni ha comunicado la intención de hacerlo, y no le consta que nadie lo haya hecho.» · «El autor no
   custodia tokens de nadie (cada persona guarda sus claves), no los cambia […]; no le consta que nadie lo haga.»

4. **l. 27** «Eso basta por sí solo.» → **ENGAÑOSO** (afirma más seguridad jurídica de la que el texto permite).
   La definición del art. 3.1.12 no exige precio ni contraprestación: es «una comunicación […] que presenta
   información suficiente sobre los términos de la oferta». Que una entrega gratuita puede ser oferta pública lo
   prueba el propio art. 4.3.a), que la exime: si no lo fuera, la exención sobraría. Y `02` l. 154-160 y `05` l. 37
   son una comunicación pública de cómo conseguir el token (a quién escribir y qué enviar). La base real de la página
   es el art. 4.3.a) y b), no la ausencia de oferta.
   *Propuesta:* «El autor entiende que con eso no hay oferta pública. Es la parte más discutible del razonamiento,
   porque la norma no exige que haya precio para que haya oferta; por eso lo que sigue no es un añadido, sino la
   base: aunque entregar tokens fuese «ofrecerlos», el Reglamento deja fuera de sus requisitos…»

5. **l. 31** «Las del **apartado 2** solo eximen de **redactar, notificar y publicar el libro blanco** y de las
   reglas sobre comunicaciones publicitarias; el resto de requisitos del artículo sigue en pie.» · **l. 38**, columna
   «Qué exime» → **INEXACTO**, y calla lo que más importa.
   El apartado 2 exime de las letras b), c), d) y f): el libro blanco y la **publicación** de las comunicaciones
   publicitarias. **Quedan en pie la a), la e) y la g)**: ser persona jurídica, redactar las comunicaciones
   publicitarias conforme al artículo 7, y los requisitos del artículo 14. No exime, por tanto, «de las reglas sobre
   comunicaciones publicitarias». Y la letra a) es decisiva aquí: el autor es una persona física, de modo que una
   oferta suya que solo contara con el apartado 2 incumpliría el apartado 1.
   *Propuesta:* «Las del **apartado 2** solo eximen del libro blanco (redactarlo, notificarlo y publicarlo) y de
   publicar las comunicaciones publicitarias. Siguen en pie los demás requisitos, entre ellos **que quien ofrece sea
   una persona jurídica**. El autor es una persona física: estas dos exenciones, por sí solas, no le bastarían.» Y en
   la tabla: «Solo las letras b), c), d) y f) del apartado 1».

6. **l. 37** «(ficha de servicio)» · **l. 75** «punto 9 (ficha de servicio)» → **FALSO** (el término).
   La versión española dice **«ficha de consumo»** (art. 3.1.9, 4.3.c) y 4.6). La descripción sí es fiel («una ficha
   que solo da acceso a un servicio que presta su emisor»), y la reserva de que encaja mal está bien puesta.
   *Propuesta:* «ficha de consumo» en los dos sitios. **Para la traducción:** en cada idioma, tomar el término de la
   versión oficial del Reglamento en ese idioma, no traducir el español.

7. **l. 36** «Es exactamente el rendimiento del stake» → **NO DEMOSTRABLE** (afirma más de lo que el texto permite).
   La norma habla de recompensa «por el mantenimiento del registro distribuido o la validación de operaciones». Aquí
   lo creado no va a quien mantiene el nodo ni valida, sino a quien lo respalda con stake
   (`src/kernel.js:388-391`: «El operador del nodo cobra las comisiones de los bloques que propone, no este
   rendimiento»). Que respaldar equivalga a «mantener o validar» es una interpretación. Además, la exención cubre
   los tokens creados así, no los 100.000.000 iniciales.
   *Propuesta:* «El autor entiende que es el caso del rendimiento del stake (lo que la norma llama recompensa): lo
   crean las reglas, de forma automática. Hay una diferencia que conviene decir: no lo recibe quien mantiene el nodo,
   sino quien lo respalda. Esta exención cubre solo los tokens creados así, no los iniciales.»

8. **l. 38** «En la fase inicial los tokens se dan a un grupo reducido de personas conocidas, muy por debajo de esa
   cifra en cualquier país.» → **CONTRADICE A OTRA PÁGINA**, y no demostrable.
   `02` l. 156, `03` l. 20, `05` l. 37 y `13` l. 93: se dan «a quien quiera probar la red», con una invitación
   pública a escribir. El umbral cuenta a quién se dirige la oferta («una oferta a menos de 150 personas […] por
   Estado miembro»), no cuántos acaban recibiendo, y esa invitación va a publicarse en trece idiomas.
   *Propuesta:* quitar la fila, o dejarla así: «No encaja mientras la invitación a pedir tokens sea pública, como lo
   es en esta documentación. Encajaría solo en las cesiones a validadores, que se acuerdan persona a persona.» (Y aun
   así, ver 15.5.)

9. **l. 39** «**Oferta cuyo importe total en la Unión no supera 1.000.000 € en doce meses**» · «Que alguien empezara a
   recibir dinero por los tokens por encima de ese límite.» → **INEXACTO**.
   El texto habla de la **contraprestación total** de la oferta, en un período de doce meses «que comienza al
   principio de la oferta», y cuenta también lo recibido «en otra moneda oficial o en criptoactivos». Y no es que
   «alguien» reciba dinero: es la contraprestación de esa oferta.
   *Propuesta:* «**Oferta cuya contraprestación total en la Unión no pasa de 1.000.000 € (o su equivalente en otra
   moneda o en criptoactivos) en los doce meses siguientes a su comienzo**» · «Que la oferta recibiera
   contraprestación por encima de ese límite.»

10. **l. 35** «Quien da tokens para que otro pueda usar la red no recibe nada a cambio.» → **ENGAÑOSO** (omite dos
    cosas que las otras páginas cuentan).
    Primera: el 25 % del presupuesto es para validadores (`02` l. 118-120), que los reciben «por acuerdo con el
    autor» para mantener un nodo (`13` l. 7, l. 44). Que eso no sea un «beneficio no monetario a cambio» hay que
    argumentarlo; la página solo habla de quien prueba la red. Segunda: `02` l. 65 dice que casi todas las comisiones
    de quien usa la red van al nodo del autor, y la palabra de la norma es, literalmente, «comisiones». No se pagan a
    cambio del token, sino por usar la red, y una parte se destruye; pero un lector que conozca el artículo lo verá,
    y la página no lo menciona.
    *Propuesta:* añadir en esa celda o debajo de la tabla: «Dos cosas que conviene mirar de frente. Las cesiones a
    validadores se hacen para que mantengan un nodo: el autor entiende que eso no es una contraprestación para él,
    porque el nodo sostiene la red y no le presta un servicio a él; es la parte menos clara. Y las comisiones que
    paga quien usa la red van, en parte, al nodo que propone cada bloque, que hoy es casi siempre el del autor: se
    pagan por usar la red, en tokens y no a cambio de recibirlos.»

11. **l. 47** «para recibir tokens **no se exige ningún dato personal**: ni nombre, ni correo […]. Puedes pedirlos por
    el canal que prefieras […] y el autor no lo guarda ni lo usa para nada más que contestarte.» → **CONTRADICE A
    OTRA PÁGINA**.
    `02` l. 160 y `05` l. 37 ofrecen dos canales, correo y GitHub, y los dos entregan al autor un dato personal: una
    dirección de correo o una cuenta. `05` l. 40 lo reconoce («Al pedirlos unes tu identidad a tu dirección»; «si
    escribes en GitHub, lo sabrá cualquiera»). `05` l. 39 añade «conviene decir para qué los quieres», y `13` l. 95,
    para validadores, «ayuda que cuentes quién eres, dónde estaría la máquina». «No lo guarda» no se puede sostener
    de un buzón de correo, y es falso de un aviso público en GitHub. La distinción entre «exigir» y «elegir un canal»
    es defendible, pero la página la da por resuelta.
    *Propuesta:* «Para recibir tokens no se exige identificarse: basta una dirección de wallet. Hoy los dos canales
    para pedirlos son el correo y GitHub, y los dos dejan ver un contacto; el autor entiende que eso no es «exigir
    datos personales a cambio», porque no condiciona la entrega a quién seas, pero es el punto débil de esta
    exención. El autor se propone no usar ese contacto para nada más que contestar. Lo que escribas en GitHub es
    público.» Y valorar un canal que no deje ningún dato.

12. **l. 60** «Y se compromete a esto: **[…] lo anunciará antes en esta web y cumplirá las obligaciones que MiCA
    imponga** […] antes de seguir adelante.» → **CLASE MAL TRATADA** (una promesa sobre el futuro).
    Va contra la regla del autor, y contra la página Legal, que dice de la frase equivalente que «describe la
    situación actual, no un compromiso para el futuro» (`es.js:1129`); Legal no recoge este compromiso. Además, como
    persona física el autor no puede cumplir el art. 4.1.a) sin constituir antes una persona jurídica.
    *Propuesta:* «Su intención, si alguna de estas exenciones dejara de aplicarse a lo que él hace, es no seguir
    adelante sin cumplir antes lo que MiCA exija (entre otras cosas, que quien ofrece sea una persona jurídica y
    publique un libro blanco), y decirlo en esta web.»

13. **l. 62** «Ni el autor ni la red pueden impedirlo ni responden por ello.» → **CONTRADICE A OTRA PÁGINA**.
    `01` l. 135 y `12` l. 28: quien tiene más de dos tercios puede aprobar reglas que cambien cualquier cosa, también
    un saldo. Y «ni responden por ello» es una conclusión jurídica a favor de quien la escribe, dada como hecho.
    *Propuesta:* «Con las reglas actuales, ni el autor ni la red pueden impedir lo que dos personas acuerden fuera de
    la red. El autor entiende que no responde de ello.»

14. **l. 64** «serían ellos quienes realizarían esa actividad y quienes responderían de ella» → **NO DEMOSTRABLE**.
    *Propuesta:* «el autor entiende que serían ellos…».

15. **l. 68** «El Reglamento deja fuera los servicios de criptoactivos prestados sin ningún intermediario.» →
    **INEXACTO**.
    No está en el articulado: es el **considerando 22** («Cuando los servicios de criptoactivos se presten de manera
    totalmente descentralizada sin recurrir a un intermediario, no deben entrar en el ámbito de aplicación»). No
    figura en «Citas».
    *Propuesta:* «El considerando 22 del Reglamento dice que no deben entrar en su ámbito los servicios…», y añadirlo
    a «Citas».

16. **l. 5** «La página **Legal** de la web […] desarrolla lo mismo con más detalle y con las citas completas.» →
    **FALSO**.
    Es al revés. Legal cita el art. 3.1 puntos 5 y 12, el art. 4.1, el 4.3 letras a) y b), el 4.4 y el título V
    (`es.js:1121`). No menciona el apartado 2, ni la letra c), ni la ficha de consumo, ni el compromiso de l. 60.
    *Propuesta:* «La página **Legal** de la web expone la misma posición, con menos detalle.»

Bien enunciado, sin objeción: la definición amplia de criptoactivo y que el token encaja; el apartado 3 («Todo el
título II»); el párrafo sobre cuándo no hay gratuidad; el apartado 4; que el rendimiento es automático
(`src/kernel.js:388-425`); que la red no pide ningún dato para recibir (`root/logic/tokens.js:3-8`, una transferencia
solo lleva dirección e importe); la reserva sobre la «ficha»; no acogerse a la descentralización. No aparece «no soy
abogado» ni equivalente: «debe contrastarla con un profesional del derecho» es un consejo al lector, no una excusa.

Una palabra con dos sentidos: `02` l. 100 y `03` l. 18 llaman **«oferta»** a un envío con restricción, y la web
tiene **Ofertas pendientes**. En esta página «oferta» es la del Reglamento. Conviene una frase: «(No confundir con
las «ofertas» de la web, que son envíos con restricción pendientes de aceptar.)»

## 16 · Datos personales — **NO LISTA**

1. **l. 38** «Cualquiera puede presentar una petición de retirada desde **Red → Retiradas**.» → **INEXACTO**.
   En esa pestaña hay un botón **Pedir una retirada** que lleva al buscador (`root/views-network.js:190`;
   `es.js:1275-1276`: «Busca la app, el nombre, el dominio o el dato, y pulsa «Pedir retirada»»). La petición se
   presenta desde la ficha del contenido (**Pedir que se retire esta app**, **este dato**…: `es.js:1234-1236`). Y no
   es «cualquiera»: hace falta una wallet con tokens para el depósito y la comisión (`governance.js:369-372`;
   `10` l. 76), que hoy hay que pedir al autor.
   *Propuesta:* «Cualquier persona con una wallet y tokens para el depósito (ahora mismo, {{tokens:reportDeposit}})
   y la comisión puede pedir la retirada: se busca el contenido, se abre su ficha y se pulsa **Pedir que se
   retire**. Las peticiones se ven y se votan en **Red → Retiradas**. Si no tienes wallet, usa el primer camino.»

2. **l. 50** «La retirada impide que los nodos entreguen el contenido» · **10 l. 59** «deja de mostrarse y de
   entregarse» → **INEXACTO** (leído en el código; no ejecutado).
   Lo retirado deja de salir en la web y en las rutas de lectura (`src/node.js:655-664`, `:839-841`, `:954-961`).
   Pero el nodo sigue entregando el libro crudo, con ese contenido dentro, a cualquiera que lo pida por la ruta con
   que se sincronizan los nodos (`/_/p2p/blocks`, `src/node.js:869-879`, sin autenticación ni filtro). Vale igual
   para lo que un operador bloquea en su nodo.
   *Propuesta:* «La retirada hace que los nodos dejen de mostrar el contenido en la web y en sus consultas. Sigue
   dentro del libro, que cada nodo entrega entero a quien se lo pide para sincronizarse: quien sepa buscarlo ahí lo
   encuentra. Solo el borrado lo quita.»

3. **l. 27** «Lo que publicas (aplicaciones, nombres, lo que escribes en una aplicación) | Sí, mientras la red no lo
   retire o lo borre» · **l. 49** (solo direcciones y movimientos «no se pueden borrar») · **10 l. 65** «una marca
   que no permite reconstruirlo» → **INEXACTO**.
   El borrado solo alcanza al código de una aplicación, a un dato suyo o a un almacén (`governance.js:175`). Un
   nombre, un dominio, o el texto de una operación de la propia red (el motivo de una petición, la declaración de un
   operador, una propuesta) solo pueden retirarse (`src/kernel.js:37`, `:585`). Y de lo borrado queda: qué dirección
   firmó, en qué aplicación, con qué operación y cuándo, más una huella calculada sin sal (`kernel.js:47`). Para un
   dato corto y adivinable (un teléfono, un DNI) esa huella permite comprobar por fuerza bruta cuál era.
   *Propuesta (16, «Lo que no se puede deshacer»):* añadir «**El borrado solo alcanza a lo que guardan las
   aplicaciones.** Un nombre, un dominio o el texto de una operación de la propia red solo pueden retirarse.» y
   «**De lo borrado queda rastro:** qué dirección lo escribió, en qué aplicación y cuándo, y una huella. Con un dato
   corto, como un teléfono, quien lo sospeche puede comprobarlo contra esa huella.» *En 10 l. 65:* «…conserva solo
   su huella, que sirve para comprobar que el resto del libro no ha cambiado (y que, para un dato corto, permite
   comprobar una sospecha).»

4. **l. 43** «Al pedirla se indica el motivo» → **INEXACTO** (omisión).
   El motivo es un texto de 10 a 600 caracteres que queda en el libro y no se puede borrar. La web lo avisa
   (`es.js:1197`: «Quedará a la vista de todos, para siempre. No incluyas datos personales»); esta página, que es
   donde alguien llega con ese problema, no.
   *Propuesta:* «Al pedirla se elige un motivo («Datos personales» es uno) y se explica por escrito. Esa explicación
   queda a la vista de todos para siempre: no repitas en ella el dato que quieres retirar.»

5. **l. 35** «ninguno depende de una empresa» → **ENGAÑOSO** (omisión).
   `10` l. 111 lo dice y aquí falta: mientras el autor tenga más de dos tercios (y más del 80 %), la retirada y el
   borrado los decide él solo, y si además solo valida su nodo, el primer camino también es él.
   *Propuesta:* «Ninguno depende de una empresa. Al empezar, los tres dependen en la práctica de una persona, el
   autor, que tiene casi todo el stake ([Valores](10-valores.md)).»

6. **l. 37** «Su declaración, en la página Legal, dice cómo contactarle.» · **l. 67** → **INEXACTO**.
   La declaración es voluntaria (`es.js:1580`: «otros nodos pueden tener otra, o ninguna»; `10` l. 73: «Si ha
   publicado una declaración»).
   *Propuesta:* «Si ha publicado su declaración, está al principio de la página **Legal** de ese nodo y dice cómo
   contactarle. Si no, escribe al autor.»

7. **l. 25** «la usa unos segundos, en memoria y transformada, para frenar abusos» → **INEXACTO** (menor).
   Los cupos sí usan un resumen con una clave que se renueva cada 10 segundos (`src/node.js:1088-1094`). Pero el
   tope de conexiones por origen guarda la dirección **tal cual**, en memoria, mientras la conexión está abierta
   (`node.js:1124-1135`). No se escribe en disco ni en los registros (comprobado: ningún `log(` de `node.js` lleva
   la dirección de un visitante). Y la frase vale para el programa: un proxy que el operador ponga delante
   (`webchain https --proxy`, `bin/webchain.js:317`) o su proveedor pueden llevar sus propios registros.
   *Propuesta:* «El programa del nodo no la guarda en disco ni lleva registro de visitas; la tiene en memoria
   mientras dura tu conexión y, para los cupos, unos segundos y transformada. Lo que haga la máquina o el proveedor
   de quien mantiene el nodo no depende del programa.»

8. **l. 22** «Tus claves y tus 24 palabras | No salen de tu navegador, donde están cifradas | Nadie más» →
   **ENGAÑOSO**.
   `04` l. 51: con la wallet desbloqueada «la clave en uso está abierta en esa pestaña» (`root/vault.js:158-160`).
   `04` l. 121: un nodo deshonesto puede servir una web que se quede con las claves. «Nadie más» no admite ninguna
   de las dos.
   *Propuesta:* «La red no las recibe ni las guarda: están en tu navegador, cifradas con tu contraseña mientras la
   wallet está bloqueada | Nadie más, si el nodo por el que entras es honrado ([Seguridad
   práctica](04-seguridad-practica.md))».

9. **l. 61** «Aquí se atiende de las tres maneras descritas arriba: no pidiendo datos, retirando y borrando.» →
   **INEXACTO**.
   Las tres «descritas arriba» son otras: el operador en su nodo, la retirada y el borrado.
   *Propuesta:* «Aquí se atiende de tres maneras: no pidiendo datos, dejando de mostrar (en un nodo o en toda la
   red) y borrando.»

10. **l. 14** «Quien decide que un dato personal se escriba en la red es quien responde de haberlo publicado.» ·
    **l. 16** «la ley lo trata como un tratamiento de datos del que respondes tú» → **CLASE MAL TRATADA**.
    Son la posición del autor (la de `es.js:1603`), dichas como hecho cuarenta líneas antes del apartado que avisa
    de que lo es.
    *Propuesta:* «El autor entiende que quien decide que un dato personal se escriba en la red es quien responde de
    haberlo publicado.» · «…la ley, por regla general, lo trata como un tratamiento de datos del que respondes tú.»

Comprobado y correcto: la red no pide nombre, correo ni teléfono; no hay cookies (ninguna en `src/` ni en `root/`;
las aplicaciones corren sin almacenamiento, `src/node.js:35-36`); direcciones y movimientos se conservan siempre;
cada operador puede bloquear en su nodo (`node.js:654`); «Datos personales» es uno de los motivos del formulario
(`es.js:1192`); el borrado exige el 80 % (`governance.js:335-336`); lo que la página «no afirma» coincide con
`es.js:1614`.

## 03 · Cómo se obtienen — **CASI**

Las cinco objeciones de `REVISION-HECHOS-2.md` están corregidas (l. 33, l. 53, l. 59, l. 97, l. 103).

1. **l. 135** «El nodo donde tienes tus 1.000 tokens firma dos bloques a la vez» → **INEXACTO** (menor).
   La misma página (l. 59) y las demás dicen «dos versiones distintas del mismo bloque, en el mismo intento».
   *Propuesta:* «…firma dos versiones del mismo bloque en el mismo intento…»

Repetidas aquí y contadas en 01: 01.4 (l. 31 y l. 33) y 01.5 (l. 73). El ejemplo numérico está bien hecho (40;
0,11; 36,7; 0,0004 y 0,0006; 40.000; 100).

## 04 · Seguridad práctica — **CASI**

Las cuatro objeciones de `REVISION-HECHOS-2.md` están corregidas (l. 33, l. 51).

**El bloqueo a los 15 minutos (l. 51).** La frase describe lo que hace hoy la web: el plazo se comprueba cada 20
segundos con la pestaña abierta (`root/app.js:365`) y cada vez que se va a usar la wallet (`root/flows.js:62-69`);
pasado, la wallet se bloquea y la siguiente operación pide la contraseña. Hay prueba en navegador con ese enunciado
(`test/browser.js:131-138`; no lanzada por mí). Queda una precisión:

1. **l. 51** «Cada operación que firmas reinicia ese plazo.» → **INEXACTO** (menor).
   Lo reinician tres cosas: entrar en la wallet (`flows.js:20-23`), una operación **confirmada** (`flows.js:100-102`:
   una rechazada no lo renueva) y **recargar la página** (`root/vault.js:168-173`). Moverse por la web sin firmar no
   lo reinicia. «Sin usarla» significa, pues, sin firmar ni recargar.
   *Propuesta:* «…o pasen 15 minutos sin firmar nada: entonces se bloquea sola (puede tardar unos segundos más) y la
   siguiente operación vuelve a pedir la contraseña. Cada operación que se confirma, y cada recarga de la página,
   reinician ese plazo.»
   No comprobado: qué pasa al cerrar la pestaña y volver a abrirla con «reabrir pestaña cerrada». Algunos
   navegadores recuperan entonces lo que la pestaña guardaba, y la wallet seguiría desbloqueada hasta agotar los 15
   minutos. Convendría probarlo antes de afirmar sin matices «o cierres la pestaña».

## 05 · Primeros pasos — **CASI**

Las cuatro objeciones de `REVISION-HECHOS-2.md` están corregidas (l. 79, l. 91, l. 100, l. 115).

1. **l. 37** «Los tokens no se compran.» → **CONTRADICE A OTRA PÁGINA**.
   `02` l. 45: que no tenga precio «no depende del autor».
   *Propuesta:* «El autor no vende tokens.»

Lo que choca con 15 (los dos canales, «conviene decir para qué los quieres») está contado en 15.11.

## 10 · Valores — **CASI**

Las objeciones FALSO y CLASE de `REVISION-HECHOS-2.md` (10.1 a 10.8) están corregidas (l. 47, l. 51, l. 53, l. 60,
l. 65, l. 73, l. 80, l. 84, l. 86).

1. **l. 59** «El contenido deja de mostrarse y de entregarse, pero sigue en la copia del libro de cada nodo.» →
   **INEXACTO**. Ver 16.2.
   *Propuesta:* «El contenido deja de mostrarse, pero sigue en la copia del libro de cada nodo, y esa copia se
   entrega entera a quien la pide para sincronizarse.»

2. **l. 65** «conserva solo una marca que no permite reconstruirlo» → **INEXACTO**. Ver 16.3.

Repetida aquí y contada en 01: 01.6 (l. 17).

## 11 · Cómo funciona la red — **LISTA**

Las cinco objeciones de `REVISION-HECHOS-2.md` están corregidas (l. 90, l. 110, l. 115, l. 229, l. 250). Sin
objeciones de hecho nuevas. Queda una frase fuera de sitio (coherencia, C4).

## 13 · Ser validador — **CASI**

Las objeciones de `REVISION-HECHOS-2.md` están corregidas (l. 26, l. 30, l. 44, l. 46, l. 88).

1. **l. 40** «Solo con lo que rinde el stake de un validador ya se puede usar la red de sobra.» → **CLASE MAL
   TRATADA**. Ver 02.6.
   *Propuesta:* «Con los ajustes de hoy, lo que rinde el stake de un validador da para usar la red con holgura.»

## 14 · Seguridad del proyecto — **CASI**

Las dos objeciones de `REVISION-HECHOS-2.md` están corregidas (l. 34, l. 36). Siguen siendo dieciocho rondas
(`docs/seguridad-lecciones.md:863`).

1. **l. 42** «Desde entonces se hace una ronda cuando cambia el código.» → **INEXACTO**.
   El visor que enseña estas páginas (`root/md.js` y el cambio en `src/node.js`) está publicado y, según el propio
   proyecto, sin ronda: `docs/adr/0048-documentacion-en-markdown.md:3` («Pendiente de su ronda de ataque») y
   `PENDIENTES.md:129-132`. Tampoco consta ronda del arreglo del bloqueo a los 15 minutos.
   *Propuesta:* «Desde entonces, la regla es hacer una ronda cuando cambia el núcleo, el nodo, el sandbox o las
   reglas. No todo lo añadido la ha tenido ya: el visor que enseña esta documentación está pendiente de la suya.» Y
   añadirlo a «Hay piezas menos probadas que otras» (l. 47).

2. **l. 50** «una red pequeña cuyos tokens no tienen valor monetario» → **CLASE MAL TRATADA** (menor).
   *Propuesta:* «…cuyos tokens hoy no tienen valor monetario…»

## 20 a 23 · Desarrolladores — **LISTAS**

Todas las objeciones de `REVISION-HECHOS-2.md` están corregidas: 20.1 (`20` l. 70, los 64 MB), 20.2 (`20` l. 16);
21.1 (`21` l. 82, «si la operación termina bien»), 21.2 (`21` l. 215), 21.3 (`21` l. 74), 21.4 (`21` l. 94), 21.5
(`21` l. 76), 21.6 (`21` l. 124), 21.7 (`21` l. 237); 22.1 (`22` l. 218), 22.2 (`22` l. 315), 22.3 (`22` l. 316),
22.4 (`22` l. 313), 22.5 (`22` l. 295), 22.7 (`22` l. 85), 22.8 (`22` l. 182), 22.9 (`22` l. 300); 23.1 (`23`
l. 168), 23.2 (`23` l. 213). 20.3 (los marcadores no se resolvían) ya no vale: existe el visor y su prueba
(`root/views-docs.js`, `root/md.js`, `test/docs.js`).

No contradicen a 15 ni a 16: `22` l. 13 dice bien lo que el aislamiento no impide, y `21` l. 154 pide no guardar
datos personales.

## Coherencia entre las 16 páginas

Los dieciséis títulos coinciden, letra por letra, con `root/docs/index.json`.

- **C1 · Las partes y sus números.** `01` l. 31-33 (ver 01.1), `10` l. 5 y `11` l. 5 hablan de «01 a 05» y «10 a
  14». La web no enseña números, y la segunda parte llega a la 16.
- **C2 · Nombres de los enlaces.** A la página 10 se la llama siempre «Valores»; su título es «Por qué existe y qué
  defiende». `16` l. 5 llama «Qué es esto» a «Qué es webchain». `22` l. 321 llama «Un ejemplo completo y lista de
  comprobación» a «Un ejemplo completo, errores frecuentes y lista de comprobación».
- **C3 · Nadie enlaza a 15 ni a 16**, salvo el «Siguiente» de 14 y de 15. `02` l. 45 remite a Legal donde debería
  remitir a 15; `10` l. 33, `04` l. 117 y `21` l. 154 hablan de datos personales sin remitir a 16; `01` l. 166
  tampoco.
- **C4 · «Operador».** `16` dice «operador» seis veces sin definirlo, para un público que es «cualquiera». Las
  páginas 01 a 05, 10 y 12 dicen «quien mantiene un nodo». `11` l. 42 lo define con una frase suelta entre dos
  párrafos que no tienen que ver («Aquí «operador» es quien mantiene un nodo.»). Usar en 16 «quien mantiene el
  nodo», y en 11 llevar la definición junto a su primer uso (la tabla de l. 61).
- **C5 · «Oferta»**: envío con restricción (02, 03, 05, la web) frente a oferta pública (15). Ver el final de 15.
- **C6 · «Rendimiento», «recompensa», «retribución».** La documentación dice «rendimiento»; 15 se apoya en que es
  una «recompensa» en el sentido de la norma; Legal dice «retribución» (`es.js:1109`, `:1441`). 15 debe decir una
  vez que son lo mismo.
- **C7 · «Peso»**: voto (toda la documentación) frente a parte del total de tokens (`03` l. 33). Ver 01.4.
- **C8 · Cómo se piden los tokens.** `02` y `05`: correo o GitHub. `15` l. 47: «por el canal que prefieras». Ver
  15.11.
- **C9 · Qué sostiene la red al principio.** `01` l. 113 y `03` l. 73: «pocas personas que se conocen». `02` l. 65
  y `13` l. 16: un nodo, el del autor. Ver 01.5.
- **C10 · Qué hace una retirada.** `10`, `16` y la página Legal: «dejar de servir», «de entregar». `22` l. 143,
  más prudente: «afecta a lo que los nodos sirven». Ver 16.2.

Coinciden en todas las páginas: las fracciones del stake, la cuenta del presupuesto, la doble firma («en el mismo
intento», salvo 03.1), el depósito y sus veinte votantes, a quién van las comisiones, el plazo a cero, y los
contactos (`imoriol@duck.com`, `https://github.com/oegea/webchain`).

## Contradicciones con la página Legal de la web

No son fallos de las páginas: en casi todas, la documentación es la que acierta. Pero 12, 15 y 16 remiten a Legal
«con más detalle», y Legal también se traduce. Conviene corregir Legal antes de traducir nada. Las dos primeras eran
conocidas (`PENDIENTES.md:278` anota la primera).

| # | Legal (`root/i18n/es.js`) | Documentación | Qué dice el código |
| --- | --- | --- | --- |
| L1 | `legal.data.1` (l. 1166): «público y permanente: […] no puede borrarse» · `legal.data.4` (l. 1169): «Como nada puede borrarse del registro, el derecho de supresión […] solo puede atenderse dejando de servir el dato» | `16` l. 39 y l. 61; `10` l. 65: existe el borrado | Existe (`governance.js:240-256`). Legal se contradice además a sí misma (`legal.gdpr.e.2`, l. 1609) |
| L2 | `legal.gdpr.a.1` (l. 1594): «sin poder enviar nada a servidores ajenos a la red» · `legal.gdpr.f.1` (l. 1612): «no pueden enviar información a terceros» | `16` l. 31; `04` l. 113; `22` l. 13: sí pueden, con un enlace, una ventana o un formulario | `src/node.js:35-36`: `allow-forms`, `allow-popups`, y nada limita el destino de un formulario |
| L3 | `legal.gdpr.e.2` (l. 1609), `legal.gdpr.f.1` (l. 1612), `legal.takedown.more.1` (l. 1147): el operador deja de servir «de inmediato», «un medio inmediato» | `10` l. 47; `13` l. 61: editar una lista y reiniciar el nodo | `src/node.js:654`: la lista se lee al arrancar |
| L4 | `legal.gdpr.e.3` (l. 1610): la retirada «está al alcance de cualquiera y sin coste de entrada» | `10` l. 51 y l. 76: wallet y depósito | `governance.js:369-372` |
| L5 | `legal.takedown.1` (l. 1141): lo retirado, «nadie accede a él a través de la red» | (16 y 10 dicen lo mismo: ver 16.2) | `src/node.js:869-879` |
| L6 | `legal.takedown.li4` (l. 1146): el depósito «se reparte entre quienes votaron» · `mod.report.text` (l. 1199): «no se devuelve» | `10` l. 53: entre los veinte primeros; quien pide con stake lo recupera | `governance.js:57`, `:162`, `:378` |
| L7 | `legal.trade.1` (l. 1126): «Este proyecto rechaza que el token […] se venda por dinero» · `legal.trade.3` (l. 1128): «en contra del espíritu de la red» | `02` l. 47: «Sería lícito»; l. 91: «sería legítimo» | — |
| L8 | `legal.resp.b.2` (l. 1160): «Su objetivo declarado es que la red se descentralice […] lo antes posible» | `02` l. 150: «No hay fecha para eso, ni se promete»; `12` l. 7 y l. 93-94: «no hay un plan con fechas», «puede quedarse pequeña» | — |
| L9 | `legal.resp.b.3` (l. 1161): al bajar de dos tercios «carece de capacidad para imponer o impedir decisión alguna» | `12` l. 75 y l. 86: con un tercio o más sí puede impedirlas | `governance.js:337` |
| L10 | `legal.who.author.d` (l. 1098): el autor «no recibe pago alguno por el uso de la red» | `02` l. 65: casi todas las comisiones van al nodo que reúne el stake, que es del autor | `src/kernel.js:544` |
| L11 | `legal.token.2` (l. 1109): «Solo se obtiene de dos maneras» (rendimiento o cesión) | `03`: también las comisiones de quien propone, el reparto del depósito y la parte de quien denuncia | `kernel.js:544`; `governance.js:157-172`; `stake.js:229-233` (esta última, según `FUENTES.md`) |
| L12 | `legal.token.b.li4` (l. 1120): dos supuestos «que describen con exactitud cómo se obtienen aquí» | 15.7: no es exacto para el rendimiento | `kernel.js:388-391` |
| L13 | `legal.token.b.cite` (l. 1121): no cita el art. 4.2 ni el 4.3.c) | `15`: los usa y remite a Legal «con las citas completas» (15.16) | — |
| L14 | `legal.trade.4` (l. 1129): «no un compromiso para el futuro» | `15` l. 60: «se compromete a esto» (15.12) | — |

---

# Parte B · Comprensión

## Dani, 34 años, desarrollador web: 01, 02 y 03 de corrido

**(i) ¿Para qué sirve el token y por qué hace falta?** — *Se contesta con seguridad.*
«Es el límite de uso. Si escribir fuera gratis un bot llenaría la red, y como no hay una empresa que dé cuotas, la
cuota es algo que tienes y gastas. Y si lo dejas en stake, votas.» Lo saca de `01`: «Eso es el token: una unidad que
mide cuánto puedes usar la red. Funciona como un bono de viajes», y «Sirve para dos cosas: cubrir la **comisión** de
cada operación y, puesto en **stake**, dar peso al decidir».
Una duda que le queda: «Dicen que no hay un dueño que reparta permisos, pero los tokens se los tengo que pedir por
correo al autor. Eso es un dueño repartiendo permisos.» (01.2)

**(ii) ¿Qué es aportar stake, de dónde sale lo que se recibe y por qué existe?** — *El qué y el de dónde, con
seguridad. El porqué, con dudas.*
«Apartas tokens para avalar un nodo; siguen siendo tuyos y votas con ellos, pero no los gastas y si el nodo firma
doble pierdes un trozo.» (`01`: «apartar tokens tuyos y apuntarlos como respaldo de un nodo».) «Lo que recibes no te
lo paga nadie: lo imprime la red.» (`01`: «No te lo paga nadie: son tokens que antes no existían».) Eso lo entiende
a la primera, y el caso extremo de `03` («si todo el mundo tuviera todos sus tokens en stake […] nadie habría ganado
nada frente a nadie») es lo mejor de las tres páginas.
El porqué no le cuadra: «Dicen que existe para que yo "no pierda peso" frente a quien no aporta. Pero si no hubiera
rendimiento yo no perdería nada: los que no aportan no votan. Dos párrafos después dicen que quien no aporta "pesa
cada año un poco menos". Entonces no es para que yo no pierda: es para que yo gane y ellos pierdan. Es la inflación
de cualquier cadena con staking, contada al revés.» Y: «Insisten en que no es un interés, pero es un tanto por
ciento al año sobre lo que dejo. Entiendo la diferencia que hacen (no sale de las ganancias de nadie); no me
convence que por eso no lo sea.» (01.4)

**(iii) ¿Quién decide hoy y qué tendría que pasar para que cambie?** — *Con seguridad lo primero; lo segundo, con
seguridad sobre el papel y con dudas sobre hoy.*
«Hoy decide el autor, solo.» (`01` y `02`: «Mientras el autor tenga más de dos tercios del stake, decide él».) «Para
que deje de hacerlo tiene que pasar a otros más de 6,66 millones de sus 60 para que los pongan en stake ellos.»
(`02`: «Que su parte del stake baje a dos tercios o menos […] 6.666.667 tokens de sus propios 60. No hay fecha para
eso, ni se promete».) El aviso «son porcentajes de tokens, no de votos» le evita el error que iba a cometer.
Dudas: «Esa cuenta es "si el reparto fuese el de la tabla". ¿Cuánto hay hoy en stake de verdad? Me mandan a mirar
**Red**. Y aunque baje de dos tercios, hay una "wallet publicadora" que sigue siendo suya, que entiendo a medias: sé
que es un poder grande, no sé qué puede hacerme a mí, que no tengo nodo.» Lo del veto entre dos tercios y un tercio
no está en estas tres páginas: lo descubre, si llega, en la 12.

**(iv) ¿Qué arriesga quien aporta stake si el token no tiene precio, y para qué sirve entonces la penalización?** —
*Se contesta con seguridad.*
«Arriesgo saldo para usar la red y votos, no dinero.» (`01`: «Lo que el token da aquí: margen para usar la red y
peso en sus decisiones. No se arriesga dinero».) «Y la multa no es para dar miedo, porque reconocen que aquí da
poco: es para que la trampa quede escrita y le quite al tramposo los votos con los que la repetiría.» (`01`: «para
que la trampa quede probada en el libro y le cueste a quien la hace justo aquello con lo que podría repetirla, su
peso».) Agradece que digan «Aquí ese freno es débil».
Lo que le chirría: «Dicen que la red se sostiene porque los validadores son pocos y se conocen, y luego que al
principio casi todo es del autor. ¿Son pocos o es uno? Y si es uno, ¿quién le penaliza a él?» (01.5)

**(v) ¿Es una inversión, o el negocio de alguien?** — *Lo que el autor afirma, con seguridad. El fondo, con dudas.*
«Me dicen que no: que no lo vende, que lo da gratis, que es un proyecto personal.» (`01`: «No es una inversión ni un
negocio»; `02`: «él no vende tokens».) «Pero también me dicen que el precio no depende de él, que hay un tanto por
ciento al año, que él tiene casi todo, y que en una "hipótesis lejana" otros podrían venderlo y "sería lícito". Y
que pone restricciones para que nadie empiece a venderlos "mientras el autor todavía decide solo", que sería
"delicado". Yo esto lo he visto: hoy no vale nada y nadie promete nada; el día que alguien lo liste, el que tiene el
60 % es él. No digo que mienta. Digo que la página me da ella sola los argumentos para pensarlo.» La frase que más
le tranquiliza: «Que «no tenga precio» describe el presente y no es una promesa».

**Lo que Dani no encuentra en 01 a 03:** cuánto stake hay hoy y de quién, dicho con un número y no con «míralo en
Red»; y qué gana el autor con todo esto. La respuesta honrada a lo segundo está repartida («proyecto personal»,
«casi todas las comisiones» son suyas, «sostener la red y pesar en ella»), pero no está junta en ningún sitio.

## Laia, 22 años, estudiante de Derecho: 02 («Precio, venta, y si esto es un negocio»), 12 y 15

**Evasivas**

- `02` l. 91: «sería, como poco, delicado». ¿Delicado para quién, y por qué? Lo que no dice: mientras el autor
  decide solo, una venta hecha por un tercero se le podría atribuir a él y a su exención por gratuidad. Que lo diga.
- `02` l. 47: «En ese escenario, lo que quisiera el autor sería lo de menos.» Se quita de en medio antes de tiempo:
  la 12 explica que con un tercio conserva el veto, y con la wallet publicadora, otro poder.
- `02` l. 47: «habría, simplemente, personas que ofrecen el token». Ese «simplemente» hace mucho trabajo.
- `12` l. 86: «Es su posición, expuesta para que se pueda contrastar; no es una regla.» La página acaba de demostrar
  que la frase de Legal («ni impedirlas») no es cierta entre un tercio y dos tercios, y en vez de corregirla la deja
  como «posición».
- `15` l. 47: «das a conocer ese contacto porque eliges ese canal, no porque sea un requisito». Con dos canales y
  los dos con contacto, la elección es entre dos formas de darlo.
- `15` l. 62: «Ni el autor ni la red pueden impedirlo ni responden por ello.» Una conclusión jurídica a favor de
  quien la escribe, dada como hecho.

**Promesas implícitas**

- `02` l. 124 y `12` l. 52: «Lo que recibiría un validador. Como mucho entre un 5 % y un 10 % del total.» Leído por
  quien piensa montar un nodo, es una oferta de retribución con cifra.
- `02` l. 124: «Solo con lo que rinde ese stake ya se puede usar la red de sobra.» · l. 126: «Quien valida recibe
  mucho».
- `12` l. 64: «la garantía plena llega cuando nadie los tiene».
- `15` l. 60: «se compromete a esto: […] cumplirá las obligaciones que MiCA imponga». Es una promesa expresa, y de
  cumplimiento dudoso: una persona física no puede ofrecer al público con arreglo al art. 4.1.

**Frases que suenan a excusa**

- `02` l. 61, `12` l. 7: «Si no fuera así, la red no podría arrancar». Para arrancar hace falta un primer validador,
  no que una persona tenga más de dos tercios sin fecha de salida. Repetida en cuatro páginas, suena a coartada.
- `02` l. 43: «porque detrás hay ordenadores suyos, y hay que usarlos con responsabilidad». No explica por qué eso
  lleva a ceder con restricciones.
- `15` l. 27: «Eso basta por sí solo.» Si bastara, la mitad de la página sobraría.
- `15` l. 38: «muy por debajo de esa cifra en cualquier país». ¿Quién lo ha contado?

**Frases que suenan a publicidad**

- `02` l. 43: «gratis, de buena fe y sin pedir nada a cambio». Tres maneras de decir lo mismo; «de buena fe» es un
  juicio sobre uno mismo.
- `02` l. 43: «Lo que ha hecho desde el principio está en el libro y puede comprobarse.» El libro no enseña si hubo
  dinero por fuera.
- `15` l. 69: «hecha con cuidado y con las citas a la vista». · l. 68: «y esta página prefiere decirlo».
- `15`, título: «por qué […] no se aplican». Un título de abogado de parte para una página que dice no ser un
  dictamen.

**Lo que Laia reconoce como bien hecho:** `02` l. 45 («describe el presente y no es una promesa: no depende del
autor»), el recuadro «son porcentajes de tokens, no de votos», `12` «Lo que esta página no puede asegurar», y que 15
empiece admitiendo que el token **sí** es un criptoactivo y que la exención de la ficha «se cita como apoyo, no como
base». Su veredicto sobre 15: «El razonamiento serio es el artículo 4.3.a), y está al final de una cadena que
empieza diciendo que no hace falta. Lo pondría primero, con sus tres puntos débiles a la vista (validadores,
comisiones, canal de petición), y quitaría las dos exenciones del apartado 2, que a una persona física no le
sirven.»

## Las diez frases más difíciles de leer

1. **`14` l. 36** (87 palabras): «Los fallos se agrupan en siete familias, que el proyecto usa ahora como lista de
   comprobación: fiarse de un dato que elige el adversario; imponer algo a un tercero […]; y aceptar un dato de un
   tipo distinto del esperado.»
   *Alternativa:* una lista numerada de siete líneas, cada una con su ejemplo de cinco palabras.

2. **`11` l. 90** (60 palabras): «Las de la propia red tienen, como mínimo, estos topes fijados por el programa (o el
   del ajuste, si fuese mayor): 25.000 unidades para enviar, nombres, dominios, publicar, y rechazar o anular una
   cesión; 50.000 […]; 400.000 para denunciar una doble firma.»
   *Alternativa:* una tabla de cuatro filas (operaciones, tope mínimo) y debajo: «Si el ajuste general fuese mayor
   que el tope de la fila, vale el ajuste.»

3. **`01` l. 109**: «…se destruye la parte que fija un ajuste del stake del nodo que lo hace, también de la que le
   aportaron otras personas.» («un ajuste del stake» se lee como una sola cosa.)
   *Alternativa:* «Las dos firmas son la prueba. Al nodo que lo hace se le destruye una parte de su stake, también
   de lo que le aportaron otras personas. Cuánto, lo fija un ajuste.»

4. **`01` l. 127**: «Lo instala quien mantiene cada nodo; lo que se vota es desde qué bloque rigen sus novedades
   cuando cambian el resultado de un bloque.»
   *Alternativa:* «Lo instala quien mantiene cada nodo. Solo se vota una cosa: cuando una versión nueva cambia cómo
   se calcula un bloque, a partir de qué bloque empiezan todos a aplicarla.»

5. **`11` l. 158**: «…un porcentaje (ahora mismo, el {{param:proposeShare}} %) de lo que tiene un participante
   «típico». «Típico» es aquí una media en la que cada participante cuenta en proporción a su propio stake: con el
   stake repartido a partes iguales entre N personas, es lo que tiene cada una; si una sola lo tiene casi todo, es
   casi todo.»
   *Alternativa:* «El mínimo sube cuanto más concentrado está el stake. Dos ejemplos: si diez personas tienen lo
   mismo, basta el {{param:proposeShare}} % de lo que tiene una; si una persona lo tiene casi todo, hace falta el
   {{param:proposeShare}} % de lo que tiene ella.»

6. **`10` l. 84**: «…el programa de cada nodo rechaza una copia del libro a la que le falte un saldo, un voto o una
   operación de la propia red, o a la que le falte un contenido sin una orden de borrado anotada en el propio
   libro.»
   *Alternativa:* «Cada nodo comprueba la copia del libro que recibe. La rechaza si le falta un saldo, un voto o una
   operación de la propia red. Y si le falta un contenido, solo la acepta cuando el libro mismo lleva la orden de
   borrarlo.»

7. **`10` l. 98** (54 palabras): «El autor está en contra, y el diseño lo dificulta cuando el stake está repartido
   (al empezar no lo está; más abajo se dice qué supone): retirar algo de toda la red exige más de dos tercios del
   stake, cada medida exige más acuerdo cuanto más grave es, y todo queda a la vista.»
   *Alternativa:* «El autor está en contra. El diseño lo dificulta de tres maneras: retirar algo de toda la red
   exige más de dos tercios del stake; cuanto más grave es la medida, más acuerdo pide; y todo queda a la vista.
   Esas barreras valen cuando el stake está repartido. Al empezar no lo está: más abajo se dice qué supone.»

8. **`15` l. 31**: «Las del **apartado 3 del artículo 4** dejan la oferta **fuera de todo el título** que regula
   estas ofertas. Las del **apartado 2** solo eximen de **redactar, notificar y publicar el libro blanco** y de las
   reglas sobre comunicaciones publicitarias; el resto de requisitos del artículo sigue en pie.» («Título» y «libro
   blanco» sin explicar; y además inexacta, 15.5.)
   *Alternativa:* «Las primeras (apartado 3 del artículo 4) sacan la entrega de toda esta parte del Reglamento: no
   se le aplica ninguno de sus requisitos. Las segundas (apartado 2) solo ahorran el «libro blanco», que es el
   folleto informativo que la norma obliga a publicar; lo demás sigue exigiéndose, empezando por que quien ofrece
   sea una persona jurídica.»

9. **`12` l. 86** (dos frases, 90 palabras): «La página **Legal** […] recoge que, desde el momento en que deja de
   reunir esa mayoría, declina la responsabilidad por las decisiones que adopte la red, con el argumento de que ya
   no puede imponerlas ni impedirlas. Conviene leer ese «ni impedirlas» junto a lo dicho arriba: mientras conserve
   un tercio o más sí puede impedirlas, y mientras controle la wallet publicadora conserva ese otro poder.»
   *Alternativa:* «La página **Legal** dice que, cuando el autor deje de tener más de dos tercios, no responderá de
   lo que decida la red, porque ya no podrá imponer ni impedir nada. Lo segundo no es exacto: con un tercio o más
   todavía puede impedir, y mientras controle la wallet publicadora conserva ese otro poder.»

10. **`03` l. 53**: «Hay dos excepciones: si sin ese nodo la red no puede confirmar bloques, tu operación espera a
    que pueda; y las reglas no dejan recuperar o mover el stake que dejaría a la red sin ningún validador.»
    *Alternativa:* «Hay dos excepciones. Si ese nodo pesa tanto que sin él la red se detiene, tu operación espera a
    que vuelva. Y no puedes sacar el stake del último validador que quede: la red no se deja sin ninguno.»

Jerga sin explicar que conviene resolver antes de traducir: «libro blanco» y «título» (15), «operador» (16), «caso
peor» (11, donde 03 y 05 dicen «lo máximo que podría consumir»), «intento» (01, 03: es la «ronda» de 11) y
«hardware» (`04` l. 88).

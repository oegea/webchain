# Revisión de hechos · segunda pasada

Texto revisado: `root/docs/es/*.md` (14 páginas) y `root/docs/llms.txt`, tal como están hoy, enteros (no solo lo
que cambió desde la primera pasada). Cada afirmación comprobable se ha contrastado con el código; las económicas y
de gobierno, además, **ejecutándolas** contra el núcleo real (ver «Qué se ejecutó»). No se ha tocado ninguna página
ni nada del repositorio salvo este fichero.

Veredictos: **FALSO** · **INEXACTO** · **ENGAÑOSO** (cierto a medias u omisión que lleva a una idea falsa) ·
**NO DEMOSTRABLE** (no hay en el repositorio nada que lo respalde) · **CIFRA FIJA** (un ajuste votable escrito a
mano o dado por supuesto) · **CLASE MAL TRATADA** (un ajuste o una intención contados como mecanismo, o una frase
que deja de ser cierta con el ajuste a 0 o al máximo) · **PENDIENTE DE LA PASADA 1**.

Solo figura lo que hay que cambiar. Lo que no aparece se ha comprobado y es correcto.

## Recuento por tipo

| Veredicto | 01 a 14 | 20 a 23 y `llms.txt` | Total |
| --- | --- | --- | --- |
| FALSO | 2 | 0 | 2 |
| ENGAÑOSO | 2 | 2 | 4 |
| INEXACTO | 32 | 18 | 50 |
| CLASE MAL TRATADA | 10 | 3 | 13 |
| CIFRA FIJA | 2 | 3 | 5 |
| NO DEMOSTRABLE | 1 | 2 | 3 |
| PENDIENTE DE LA PASADA 1 | 0 | 0 | 0 |
| **Total** | **49** | **28** | **77** |

De los 50 «INEXACTO», más de la mitad son menores (una omisión o una palabra). Una misma causa repetida en varias
páginas se cuenta una vez por página.

## Veredicto por página

| Página | Veredicto | Lo que la separa de «lista» |
| --- | --- | --- |
| 01 Qué es | CASI | Qué se vota del programa; la intención contada como protección; marcadores sin lector |
| 02 El token | CASI | A quién van las comisiones; dos frases demasiado rotundas sobre el nacimiento |
| 03 Cómo se obtienen | CASI | El depósito; a quién van las comisiones |
| 04 Seguridad práctica | **NO LISTA** | Los 15 minutos no se cumplen con la pestaña abierta |
| 05 Primeros pasos | CASI | El plazo a cero; el «máximo» que la web no enseña |
| 10 Valores | **NO LISTA** | «El depósito no se devuelve» es falso para quien tiene stake; «en el acto»; los saldos |
| 11 Cómo funciona | CASI | Topes de cómputo; una omisión en los límites conocidos |
| 12 Reparto y gobierno | CASI | La intención contada como protección |
| 13 Ser validador | CASI | «Cien tokens sobran»; puertos de HTTPS |
| 14 Seguridad del proyecto | CASI | Calla dos fallos graves de la ronda 17 |
| 20 Desarrolladores | CASI | Falta el tope de 64 MB |
| 21 La lógica | CASI | Depurar con `emit` no sirve cuando la operación falla |
| 22 La web y la API | CASI | Varias precisiones de la referencia |
| 23 Ejemplo | CASI | Casi lista |
| `llms.txt` | CASI | Topes del root; depurar con `emit` |

## Los cinco más graves

1. **Los marcadores no los resuelve nadie.** No existe el código que sustituye `{{…}}` ni una vista que enseñe estas
   páginas. Ejecutado contra un nodo propio: `/docs/es/*.md` se sirve crudo, como `application/octet-stream`, con los
   marcadores a la vista. Toda la regla «ajuste votable → marcador» descansa en una pieza que no está (01.7, 20.3).
2. **04 l. 43: la wallet no se bloquea sola a los 15 minutos.** El plazo solo se comprueba al recargar la página; con
   la pestaña abierta sigue firmando sin contraseña indefinidamente. Lo dice también la web, sin prueba (04.1).
3. **10 l. 49: «El depósito no se devuelve».** Quien pide una retirada teniendo stake vota al presentarla y entra en
   el reparto; quien decide solo lo recupera entero (ejecutado). Es el caso de hoy (10.1).
4. **01 l. 131, 10 l. 82, 12 l. 32: una intención contada como protección.** «Que el stake vaya dejando de estar en
   una sola mano» figura entre «lo que protege a los demás», en páginas que dicen que hoy no ocurre (01.2). Junto a
   ella, `01` y `02` dicen que el programa de los nodos se decide votando, y no es así (01.1).
5. **14 l. 34: el resumen de las rondas 15 a 18 calla dos fallos graves de la 17**, uno de ellos en lo que el Ledger
   enseña al firmar (14.1).

Les siguen de cerca: depurar con `emit('debug')` no funciona justo cuando la operación falla (21.1, L.2); los topes
de cómputo del root no son fijos (11.1, L.1); y borrar una aplicación sí mueve un saldo (01.3, 10.2).

---

## 01 · Qué es webchain — **CASI**

1. **l. 115** «Las reglas de la red (cuánto consume una operación, qué programa ejecutan los nodos, qué contenido
   deja de mostrarse) […] Se cambian por **votación**» · **l. 127** «**Quién lo cambia:** quien tiene stake,
   votando.» → **INEXACTO**.
   Qué programa ejecuta un nodo no se vota. Lo instala quien lo mantiene, o lo instala solo el nodo con lo que
   publique la wallet publicadora (`src/update.js:89-104`, `root/logic/apps.js:67-84`). El stake vota dos cosas
   distintas: a qué wallet autoriza (`root/logic/governance.js:283-286`) y desde qué bloque rige una versión nueva de
   las reglas del núcleo (`governance.js:231-239`). Un cambio del programa que no altera el resultado de un bloque no
   pasa por ninguna votación. La propia l. 123 y la página 11 lo cuentan bien; aquí se contradice.
   *Propuesta (l. 115):* «Las reglas de la red (cuánto consume una operación, con qué reglas se anota un bloque, qué
   contenido deja de mostrarse) no las fija una empresa.» *Propuesta (l. 127):* «**Quién lo cambia:** quien tiene
   stake, votando. Hay una excepción que conviene conocer: el programa que instalan los nodos lo publica una wallet
   autorizada por votación, sin votar cada versión (lo explica *Cómo funciona*).»

2. **l. 131** «Lo que protege a los demás son tres cosas: que haga falta esa mayoría, que todo cambio quede escrito
   […] y que el stake vaya dejando de estar en una sola mano.» → **CLASE MAL TRATADA**.
   Las dos primeras son mecanismo (`governance.js:336`; el libro). La tercera no es una regla ni un hecho: es la
   intención del autor, y ocho líneas más abajo (l. 137-139) la misma página dice que hoy no se cumple. Contada entre
   «lo que protege», el lector entiende que ya protege. Se repite en `10` l. 82 y `12` l. 32.
   *Propuesta:* «Lo que protege a los demás son dos cosas: que haga falta esa mayoría y que todo cambio quede escrito
   en el libro, a la vista de cualquiera. La protección que falta es que el stake esté repartido: hoy no lo está, y
   que llegue a estarlo es una intención del autor, no una regla.»

3. **l. 129** «los mecanismos para retirar o borrar un contenido nunca alcanzan a los saldos» → **INEXACTO**.
   Borrar una aplicación mueve su saldo a quien la publicó (`governance.js:244-250`). **Ejecutado:** una app con 5
   tokens queda a 0 y su titular recibe 5. Y retirar un nombre se lo quita a quien pagó por él (`governance.js:273`).
   Lo que sí es cierto, y lo impone el núcleo, es que no alcanzan a lo que guarda el root (`src/kernel.js:37`,
   `:529-533`).
   *Propuesta:* «Retirar o borrar un contenido no puede crear ni destruir tokens, ni tocar el saldo, el stake o los
   votos de una wallet. (Si se borra una aplicación, los tokens que esta tuviera pasan a quien la publicó.)»

4. **l. 107** «Firmar dos bloques distintos para la misma página del libro es **la trampa**» → **INEXACTO**.
   La prueba exige dos votos del mismo validador para la misma altura, **la misma ronda** y la misma fase
   (`src/kernel.js:310-317`). Un validador honrado puede firmar bloques distintos para la misma altura en intentos
   distintos (`src/consensus.js:262-270`; lo dice `11` l. 38). Igual en `03` l. 59 y `13` l. 44.
   *Propuesta:* «Firmar dos bloques distintos para la misma página del libro **en el mismo intento** es la trampa…»

5. **l. 79** «Una parte de cada comisión se destruye (deja de existir) y el resto va al nodo que anotó la operación»
   → **CLASE MAL TRATADA**.
   La parte es el ajuste `burnPct`, de 0 a 100 (`src/params.js:94`; `src/kernel.js:542-544`). Con 0 no se destruye
   nada; con 100 no va nada al nodo. La frase no lleva marcador ni «ahora mismo». Misma construcción en `02` l. 15,
   `03` l. 101, `11` l. 100 y `13` l. 34 (estas sí llevan marcador, pero «una parte… y el resto» falla en los extremos).
   *Propuesta:* «De cada comisión se destruye la parte que fija un ajuste (ahora mismo, el {{param:burnPct}} %; una
   votación puede dejarla en nada o en todo) y lo demás va al nodo que propuso el bloque.»

6. **l. 95** «recuperarlos lleva un plazo» · **l. 99** «el programa crea unos pocos tokens nuevos para ti» →
   **CLASE MAL TRATADA**.
   Son los ajustes `unstakeDays` (0 a 60; con 0 vuelven en el acto, `root/logic/stake.js:145-149`) y `rewardBps` (0 a
   5.000, es decir, del 0 % al 50 % anual, `params.js:95`).
   *Propuesta:* «…recuperarlos puede llevar un plazo (lo fija un ajuste)…» y «…el programa crea tokens nuevos para ti,
   en el porcentaje anual que fija un ajuste (puede ser cero).»

7. **l. 25** «{{site:url}}» · **l. 121** «la web pone el valor vigente cuando lees» → **NO DEMOSTRABLE**.
   En el repositorio no hay ningún código que sustituya los marcadores `{{…}}` ni que muestre estas páginas: ni en
   `root/*.js`, ni en `src/`, ni en `bin/` (búsqueda de `{{`, `docs/es` y `llms.txt`: solo aparece `root/dev-examples.js:362-364`,
   que es otra cosa). **Ejecutado contra un nodo propio:** las sirve crudas, como cualquier fichero del root (`src/node.js:775-806`), con
   los marcadores a la vista y, al no tener `.md` tipo propio (`node.js:25-29`), como `application/octet-stream`. La
   frase será cierta cuando exista ese lector; ahora no tiene nada detrás, ni prueba.
   *Propuesta:* no cambiar el texto, pero no publicarlo hasta que exista el lector y una prueba que compruebe que cada
   marcador usado se resuelve (ver «Marcadores»).

## 02 · El token — **CASI**

1. **l. 63** «Casi todo el rendimiento y casi todas las comisiones van hoy a quien tiene casi todo el stake. […] los
   bloques los proponen los validadores en proporción a su stake.» → **INEXACTO**.
   El rendimiento sí va a quien aporta (`src/kernel.js:399-415`). Las comisiones van a la wallet **del nodo** que
   propone (`kernel.js:544`), aporte quien aporte el stake de ese nodo. Solo coinciden si quien tiene el stake
   mantiene además el nodo. `12` l. 63 lo dice bien («a los nodos con más stake»). Mismo defecto en `03` l. 33.
   *Propuesta:* «Casi todo el rendimiento va hoy a quien tiene casi todo el stake, y casi todas las comisiones al nodo
   que lo reúne, que hoy mantiene la misma persona.»

2. **l. 17** «Quien mantiene un nodo que firma, o quien lo respalda aportando stake, recibe tokens» → **INEXACTO**.
   Por firmar, quien mantiene el nodo no recibe nada: recibe la parte no destruida de las comisiones de los bloques
   que **propone** (tokens que ya existían), y solo si hay operaciones. **Ejecutado:** tras un día validando y
   firmando, el saldo de la wallet del nodo es 0; lo creado está a nombre de quien aportó.
   *Propuesta:* «Quien respalda con stake un nodo que firma recibe tokens nuevos; quien mantiene el nodo recibe una
   parte de las comisiones de los bloques que propone.»

3. **l. 22** «**qué reglas rigen**: los ajustes, las reglas, el programa que ejecutan los nodos» → **INEXACTO**. Ver 01.1.
   *Propuesta:* «…los ajustes, las reglas, desde qué bloque rige una versión nueva del programa y qué wallet puede
   publicarlo, el propio nombre del token.»

4. **l. 43** «van a una sola wallet […] No puede ser de otro modo: en el primer instante no hay nadie más.» →
   **INEXACTO**.
   Es lo que hace `webchain init` (`bin/webchain.js:185`), no una imposibilidad: el reparto inicial es una lista y el
   programa emite a cada wallet que figure en ella (`root/logic/system.js:11`).
   *Propuesta:* «El programa los pone todos en una sola wallet: la de quien crea la red…» (sin «No puede ser de otro modo»).

5. **l. 45** «Quien crea la red puede elegir otra cifra en ese momento; después ya no se puede cambiar.» →
   **INEXACTO**.
   Lo que queda fijado es la cifra del primer bloque. El total cambia en cada bloque (rendimiento y destrucción) y,
   como dice `01` l. 131, unas reglas nuevas podrían crear tokens.
   *Propuesta:* «…en ese momento. Esa cifra inicial queda escrita en el primer bloque; a partir de ahí el total sube
   con el rendimiento y baja con lo que se destruye.»

6. **l. 73** «Quien los recibe puede llevarlos a otro nodo cuando quiera» → **INEXACTO**.
   Lo movido queda en tránsito el plazo de espera y en ese tiempo no puede volver a moverse (`stake.js:333-337`;
   **ejecutado:** el segundo traslado falla), con un máximo de 4 traslados en tránsito por wallet (`stake.js:28`, `:341`).
   `03` l. 55 lo explica; aquí y en `13` l. 42 falta.
   *Propuesta:* «…puede llevarlos a otro nodo (lo movido queda un plazo «en tránsito» antes de poder moverse otra vez)…»

7. **l. 123** «al menos 6,7 millones» (y `12` l. 57) → **INEXACTO** (redondeo).
   **Ejecutado** con 80 millones en stake: con 53.333.334 el autor aprueba solo; con 53.333.333, no. La cifra exacta
   es 6.666.667 tokens; «al menos 6,7» pide 33.333 de más.
   *Propuesta:* «algo más de 6,66 millones (6.666.667 tokens)».
   El resto de la cuenta es correcto y está ejecutado: 60 de 80 aprueba en el acto; 60 de 85 = 70,6 %; 70 de 90 = 77,8 %
   aprueba; se vota sobre todo el stake de la red (`staked_total`), incluido el de nodos que no validan, y hace falta
   **más** de 2/3 de ese total, no de los votos emitidos (`governance.js:332-337`).

## 03 · Cómo se obtienen, se generan y se destruyen — **CASI**

1. **l. 95** «ese depósito se reparte entre los primeros que votan su petición. Son tokens de quien hizo la petición
   que cambian de manos.» · **l. 105** → **INEXACTO**. Ver 10.1: quien pide con stake vota en la misma operación y
   entra en el reparto; si es el único que vota, lo recupera entero.
   *Propuesta:* «…se reparte entre los primeros que votan su petición (también quien la hizo, si tiene stake).»

2. **l. 33** «casi todo el rendimiento y casi todas las comisiones iban a él» → **INEXACTO**. Ver 02.1.

3. **l. 59** «que un validador firme dos bloques distintos para el mismo lugar del libro» → **INEXACTO**. Ver 01.4:
   añadir «en el mismo intento».

4. **l. 53** «Puedes recuperar o mover tu stake aunque ese nodo esté apagado: la operación la atienden los demás.» →
   **INEXACTO** (dos casos que faltan).
   Si el nodo apagado suma un tercio o más del stake que valida, la red no confirma nada (`kernel.js:261`; `11` l. 42)
   y tu operación espera. Y las reglas rechazan la retirada o el traslado que dejaría a la red sin ningún validador
   (`stake.js:138`, `:343`, código `last_validator`).
   *Propuesta:* añadir «…salvo que sin él la red no pueda confirmar bloques (ver *Cómo funciona*)».

5. **l. 101** «La comisión de cada operación se parte en dos: una parte se destruye […] y el resto va al validador»
   → **CLASE MAL TRATADA**. Ver 01.5 (con `burnPct` a 0 o a 100 no «se parte en dos»).

## 04 · Seguridad práctica — **NO LISTA**

1. **l. 43** «se firman **sin volver a pedirla**, hasta que la bloquees, cierres la pestaña o pasen 15 minutos sin
   usarla» → **FALSO** (lo de los 15 minutos, con la pestaña abierta).
   El plazo solo se mira al **cargar la página** (`root/vault.js:161-167`, llamado una única vez en `root/app.js:351`).
   Mientras la pestaña sigue abierta sin recargar, la wallet en uso vive en memoria (`st.active`, `root/flows.js:20-24`)
   y nada la bloquea: no hay ningún temporizador que la suelte (los únicos sitios que la vacían son «bloquear» y
   «quitar wallet», `flows.js:229`, `:671`). Una pestaña dejada abierta dos horas firma sin pedir contraseña. La
   propia web dice lo mismo que la documentación (`root/i18n/es.js:444`) y tampoco tiene prueba: `test/browser.js:322`
   solo comprueba que tras recargar sigue desbloqueada.
   *Propuesta (mientras el código sea este):* «…hasta que la bloquees o cierres la pestaña. Si recargas la página
   pasados 15 minutos sin usarla, vuelve a pedirla; con la pestaña abierta y sin recargar **no se bloquea sola**. Si
   te apartas del ordenador, bloquéala.» Y anotar en `PENDIENTES.md` la diferencia entre lo que dice la web y lo que hace.

2. **l. 43** «Si alguien se sienta ante tu ordenador o copia los datos de tu navegador, sin la contraseña solo ve un
   texto ilegible.» → **INEXACTO**.
   Fuera del cifrado quedan la lista de tus wallets con nombre y dirección (`vault.js:51`) y el sello (`vault.js:145`).
   Y mientras la sesión está abierta, la clave de la wallet en uso está **sin cifrar** en el almacenamiento de la
   pestaña (`vault.js:157`).
   *Propuesta:* «…sin la contraseña no puede leer tus claves (sí ve qué direcciones tienes). Con la wallet
   desbloqueada no hay protección: la clave en uso está abierta en esa pestaña.»

3. **l. 25** «la primera siempre, y las siguientes que hayas usado» → **INEXACTO**.
   Se recuperan en orden y se para en la primera que no tenga actividad (`vault.js:88-90`): si no usaste la 2 y sí la
   3, la 3 no aparece. «Usada» es tener saldo, stake u operaciones firmadas (`flows.js:147`); una wallet que solo
   tiene tokens con restricción o una oferta pendiente no cuenta. La frase siguiente («se vuelve a crear con Nueva
   cuenta») lo arregla, pero conviene decir el porqué.
   *Propuesta:* «…la primera siempre, y las siguientes, por orden, mientras tengan saldo, stake u operaciones. Si
   alguna no aparece, créala otra vez con **Nueva cuenta**: sale la misma.»

4. **l. 43** «La web la pide para entrar en una wallet.» · **l. 43** «(La ventana que abren las aplicaciones […] sí
   la pide cada vez.)» → **INEXACTO** (menor): con una wallet de Ledger no se pide contraseña en ningún caso
   (`flows.js:51-53`; `app.js`, ventana de firma). Añadir «salvo las de un Ledger, que se confirman en el aparato».

Lo demás de la página está comprobado: aislamiento de las aplicaciones (`src/node.js:33-34`: sin peticiones ni cargas
de fuera; sí enlaces, ventanas y formularios), rechazo de operaciones de la red pedidas por una app (`app.js`,
`root_not_allowed`), qué operaciones enseñan resumen (`flows.js`), mínimo de 8 caracteres (`flows.js:17`), copia
cifrada con la frase dentro y sin las wallets de Ledger (`vault.js:101-135`), y lo del Ledger contra `PENDIENTES.md:95-121`.

## 05 · Primeros pasos — **CASI**

1. **l. 76** «Hay un plazo de espera, que hoy es de {{param:unstakeDays}} días; cuando ha pasado, aparece como **ya
   disponible** […] y la recoges con **Recoger lo disponible**.» → **CLASE MAL TRATADA**.
   Con el ajuste a 0 (su mínimo) los tokens vuelven al saldo en la misma operación y no hay nada que recoger
   (`stake.js:145-149`). `03` l. 49 ya lo dice bien.
   *Propuesta:* copiar la condición de `03`: «…Si ese plazo es mayor que cero, cuando ha pasado aparece como…».

2. **l. 66** «La web lo indica como «máximo» o «nunca más de».» → **INEXACTO**.
   Solo la ventana de firma de las aplicaciones enseña el tope («nunca más de», «La comisión nunca pasará de»:
   `es.js:573`, `:807`; `app.js:303`). Al enviar, la web enseña «unos …» (`flows.js:302`), y al aportar, cobrar,
   recoger o votar no enseña ningún máximo. La palabra «máximo» no se usa para comisiones. Igual en `11` l. 96.
   *Propuesta:* «La ventana de firma de una aplicación lo indica («nunca más de…»); en las operaciones de la propia
   web solo verás la comisión aproximada.»

3. **l. 85** «Pulsa **Cobrar**. Se firma al pulsar» → **INEXACTO** (menor): se firma una operación, y se paga una
   comisión, **por cada nodo** en que tengas rendimiento pendiente (`flows.js:816-821`).

4. **l. 100** «el depósito de quien hizo la petición se reparte entre los primeros que votan» → **INEXACTO**. Ver 10.1.

Los pasos 1 a 7 coinciden con los flujos reales (`flows.js:101-137` crear; `:243-307` enviar y restricciones;
`:692-737` stake; `:816-822` cobrar y recoger; `:852-866` votar) y todos los nombres en negrita existen tal cual en
`root/i18n/es.js` (lista en «Qué se ejecutó»). «1.000» y «1,000» se leen como 1: `root/state.js:35-41`.

## 10 · Valores — **NO LISTA**

1. **l. 49** «**El depósito no se devuelve**, prospere o no la petición. […] se reparte entre los primeros veinte que
   voten» → **FALSO** para quien pide teniendo stake.
   Quien propone con stake vota a favor en la misma operación (`governance.js:378`) y por tanto es el primero de los
   veinte (`governance.js:322`, `:162-169`). **Ejecutado:** quien tiene más de 2/3 pide una retirada, se aprueba en el
   acto y recupera el depósito **entero** (su saldo baja solo la comisión, 0,001716). Es justo el caso que la página
   describe en «El límite de hoy». Quien pide sin stake sí lo pierde (ejecutado: −1 más la comisión).
   *Propuesta:* «**El depósito no vuelve a quien pide sin stake**, prospere o no la petición: se reparte entre los
   primeros veinte que voten, en proporción a su stake. Quien pide teniendo stake vota al presentarla y entra en ese
   reparto; si nadie más vota, lo recupera entero. Hoy eso significa que a quien decide solo, pedir una retirada no
   le cuesta el depósito.»

2. **l. 80** «Ninguno de estos mecanismos alcanza a los saldos. Retirar, borrar o parar no pueden […] tocar un saldo»
   · **l. 105** «Ninguno alcanza a los tokens» → **INEXACTO**. Ver 01.3 (borrar una app mueve su saldo a su titular:
   ejecutado). Y la parada sí alcanza, temporalmente, a todos: mientras dura nadie puede enviar ni recuperar stake
   (`kernel.js:489-490`; ejecutado: `halted`).
   *Propuesta:* «…no pueden crear tokens ni quitar a una wallet su saldo, su stake o su voto. Dos precisiones: si se
   borra una aplicación, lo que tuviera pasa a quien la publicó; y durante una parada nadie puede mover nada.»

3. **l. 69** «Puede dejar de servirlo en su nodo en el acto.» → **INEXACTO**.
   La lista `block` de `config.json` existe (`src/node.js:649-652`), pero se lee **una vez, al arrancar**
   (`node.js:122`): bloquear exige editar el fichero y reiniciar el nodo. No hay orden para hacerlo en caliente
   (`webchain block` está aplazado: `PENDIENTES.md:304`). `13` l. 59 sí dice «al arrancar».
   *Propuesta:* «Puede dejar de servirlo en su nodo sin esperar a nadie (tiene que reiniciarlo).»

4. **l. 82** «Lo que protege a los demás es que haga falta esa mayoría, que todo cambio quede escrito y a la vista, y
   que el stake vaya dejando de estar en una sola mano.» → **CLASE MAL TRATADA**. Ver 01.2.

5. **l. 76** «la mitad del stake puede detener la red durante unas horas» → **CIFRA FIJA** (sin marcador).
   La duración son dos ajustes: `haltHours` (1 a 12) y, con prórroga, `haltExtendHours` (1 a 72): hasta 84 horas.
   *Propuesta:* «…puede detener la red un tiempo limitado (ahora mismo, {{param:haltHours}} horas).»

6. **l. 47** «deja un depósito (ahora mismo, {{tokens:reportDeposit}}) que frena las peticiones en masa» →
   **CLASE MAL TRATADA**: el ajuste admite 0 (`params.js:101`) y entonces ni hay depósito ni frena nada.
   *Propuesta:* «…deja el depósito que fija un ajuste (ahora mismo, {{tokens:reportDeposit}}), pensado para frenar las
   peticiones en masa.»

7. **l. 56** «**Una retirada se puede deshacer** con otra votación.» → **INEXACTO** (omisión menor): pedir que algo
   vuelva a mostrarse también deja depósito (`governance.js:349`, `:369-372`; ejecutado).

8. **Vía 3 (l. 59-63)** no dice quién puede proponer un borrado → **INEXACTO** (omisión): a diferencia de la
   retirada, solo quien tiene stake y llega al mínimo para proponer (`governance.js:351-352`; ejecutado: `not_staker`).

## 11 · Cómo funciona — **CASI**

1. **l. 88** «Las de la propia red tienen topes más altos, fijados por el programa […]: 25.000 unidades para enviar
   tokens, 50.000 para las de stake y las cesiones con restricción, y 150.000 para proponer y votar.» → **INEXACTO**.
   El tope es el mayor entre el ajuste y el fijo (`kernel.js:151`): con `gasLimit` por encima de 25.000 (admite hasta
   50.000) enviar tiene el del ajuste (**ejecutado:** 50.000). Rechazar y anular una cesión tienen 25.000, no 50.000
   (`params.js:69`; ejecutado). Faltan: denunciar, 400.000; y nombres, dominios, publicar y la declaración, 25.000.
   *Propuesta:* «Las de la propia red tienen, como mínimo, estos topes fijados por el programa (o el del ajuste, si es
   mayor): 25.000 unidades para enviar, nombres, dominios y publicar; 50.000 para las de stake y para ofrecer o
   aceptar una cesión; 150.000 para proponer, votar y cerrar.»

2. **l. 96** «La web te lo enseña antes de firmar como «máximo» o «nunca más de».» → **INEXACTO**. Ver 05.2.

3. **l. 214** «la lista de pendientes del proyecto pide una ronda propia antes de usarla en una red con más
   operadores que el autor» → **INEXACTO** (fuente).
   Eso lo dice el ADR (`docs/adr/0047-actualizacion-automatica-del-software.md:128`). `PENDIENTES.md:17-22` dice que
   ya ha pasado dos rondas (17 y 18) y enumera lo que falta.
   *Propuesta:* «Aun así, el documento de esa decisión pide…».

4. **l. 220** «Según esa lista, ninguno de los problemas de diseño conocidos permite a alguien sin mayoría de stake
   crear, robar ni congelar tokens.» → **ENGAÑOSO** (omisión).
   La frase de `PENDIENTES.md:131` se refiere a la tabla. En el mismo apartado hay un punto que el resumen no recoge
   y que sí afecta a tokens de un tercero: el identificador de la red lo elige quien la crea y es lo único de la red
   que entra en lo que se firma, así que quien convenza a alguien de usar su misma clave en otra red con el mismo
   identificador obtiene firmas válidas en esta (`PENDIENTES.md:149-153`).
   *Propuesta:* añadir en «De confianza»: «**No uses la misma clave en otra red.** Una red creada con el mismo
   identificador que esta acepta las mismas firmas.»

5. **l. 100** «una parte se destruye […] y el resto va al validador» → **CLASE MAL TRATADA**. Ver 01.5.

Comprobado y correcto: la tabla de cómputo (`src/vm.js:111-125`, `:147-151`, `:173`, `:199`; `params.js:42`, `:55`,
`:70`), el caso peor y la devolución (`kernel.js:153`, `:463`, `:480`, `:543`), qué pasa al fallar (`kernel.js:478`,
`:540-541`), la operación inválida (`:455-463`), las mayorías y plazos de la tabla (`governance.js:336-337`, `:376`),
«un tercio o más en contra» (ejecutado), la parada (ejecutado: 2 h, prórroga hasta 26 h, lapso de espera), la versión
de protocolo (`governance.js:216-239`; `kernel.js:133-140`), la actualización automática (`update.js:89-104`;
`src/launcher.js:14`, `:34`; `bin/webchain.js:178`, `:202`, `:370-391`) y los límites conocidos contra `PENDIENTES.md`.
Las cifras «aportar stake usó unas 1.200 unidades y cobrar unas 800» se han reproducido: 1.146 y 735.

## 12 · Reparto y gobierno — **CASI**

1. **l. 32** «Lo que protege a los demás, por tanto, es […] y que el stake vaya dejando de estar en una sola mano.» →
   **CLASE MAL TRATADA**. Ver 01.2.

2. **l. 57** «al menos 6,7 millones» → **INEXACTO** (redondeo). Ver 02.7.

3. **l. 62** «El stake produce tokens nuevos para quien lo aporta (ahora mismo, el {{pct:rewardBps}} % al año)» →
   **CLASE MAL TRATADA**: con el ajuste a 0 no produce nada, y solo produce en un nodo que valida y firma.
   *Propuesta:* «El stake en un nodo que firma produce tokens nuevos para quien lo aporta, en el porcentaje que fija
   un ajuste (ahora mismo, el {{pct:rewardBps}} % al año)…»

La tabla de fracciones, la cuenta (ejecutada), el punto de partida (`bin/webchain.js:174-185`), la reserva
(ejecutado: lo «no se puede transferir» se aporta como stake y vota), la cesión irrevocable (ejecutado: `no_offer`
al intentar anularla tras aceptar) y la cita de la página Legal (`es.js:1161`) son correctos.

## 13 · Ser validador — **CASI**

1. **l. 28** «La documentación del programa dice que cien tokens sobran.» → **CIFRA FIJA**.
   Es cierto con los ajustes por defecto: el caso peor de la operación que firma el nodo es
   `baseFee + 25.000 × gasPrice` = 0,0251 tokens. Pero `baseFee` y `gasPrice` son votables (hasta 1.000 tokens y 1
   token por unidad: `params.js:91-92`), y con otros valores cien tokens pueden no llegar ni para una.
   *Propuesta:* «Con los ajustes de hoy basta muy poco: cada comprobación necesita libres {{tokens:baseFee}} más
   25.000 unidades de cómputo al precio vigente.»

2. **l. 86** «`webchain status` enseña el número del último bloque, los validadores y los nodos conocidos» →
   **INEXACTO** (menor): enseña **cuántos** validadores y cuántos pares hay, no cuáles (`es.js:709`; `bin/webchain.js:348-350`).

3. **l. 24** «Un nodo escucha por defecto en el puerto 8080. […] (`webchain https tu-dominio.example`)» → **INEXACTO**
   (omisión): esa orden cambia el puerto del nodo al 80 y añade el 443 (`bin/webchain.js:341-344`), que en la mayoría
   de sistemas exigen permisos especiales. Conviene decirlo junto al consejo de usar un usuario dedicado.

4. **l. 42** «puedes mover ese stake a otro nodo» · **l. 44** «para el mismo lugar del libro» → ver 02.6 y 01.4.

Comprobado: la lista `block` de `config.json` existe con esas cinco formas, se lee al arrancar y se muestra en
`/_/api/hidden` y en **Red → Retiradas** (`src/node.js:649-656`, `:944`; `root/views-network.js:206`); la declaración
(`root/logic/statements.js:18-35`; `bin/webchain.js:283-305`; exige haber propuesto un bloque: `system.js:94`); la
actualización automática activada al nacer (`bin/webchain.js:178`, `:202`); `join` pide contraseña y enseña la
dirección (`bin/webchain.js:194-206`); Node ≥ 22.7 (`package.json`); «cien tokens» (`README.md:524`).

## 14 · Seguridad del proyecto — **CASI**

1. **l. 34** «La 15 encontró tres problemas graves […] y ninguno en lo que firma el aparato. La 16 encontró que el
   arreglo de la 15 abría la puerta a una doble firma. La 17 y la 18 no encontraron nada grave en la actualización
   automática» → **ENGAÑOSO** (omisión).
   Leído así, desde la ronda 15 lo único grave fue la doble firma de la 16. El registro dice más:
   la 16 encontró además que un usuario local podía hacerse pasar por el nodo (grave,
   `docs/seguridad-lecciones.md:775`); y la 17, fuera de la actualización automática, encontró **dos graves**: el
   bloqueo numerado reutilizaba números (`:823`) y **el Ledger firmaba una propuesta enseñando distinto un dato con
   efecto** (`:841`), que es precisamente «lo que firma el aparato». El título de la ronda es «dos arreglos recientes
   volvían a tener hueco» (`:810`).
   *Propuesta:* «…La 16 encontró que el arreglo de la 15 abría la puerta a una doble firma, y otro fallo grave en las
   herramientas del nodo. La 17 encontró dos fallos graves más en arreglos recientes (uno de ellos, que el Ledger
   podía firmar una propuesta enseñando distinto un dato con efecto) y nada grave en la actualización automática,
   aunque trabajó en buena parte leyendo el código. La 18, ya ejecutando, tampoco encontró nada grave en ella.»

2. **l. 36** «corregir un dato después de haberlo usado» → **INEXACTO** (menor).
   La familia 5 es «Estado recortado a posteriori»: un valor derivado que se corrige al leerlo, leído después de
   cambiar aquello de lo que depende (`seguridad-lecciones.md:86-95`).
   *Propuesta:* «corregir un dato derivado al leerlo, después de haber cambiado aquello de lo que depende».

Comprobado: dieciocho rondas (`seguridad-lecciones.md:167-863`), siete familias (la séptima, `:246`), la 11 primera
sin graves (`:546`), la 12 con dos críticos en el adjunto (`:568-580`), la 14 como cierre y su criterio (`:638-659`),
los tres graves de la 15 (`:676`, `:692`, `:707`) y el método contra `COMO_PROBAR_SEGURIDAD.md` y `CLAUDE.md`.

## 20 · Desarrolladores: el modelo — **CASI**

| # | Cita | Veredicto | Qué dice el código | Redacción propuesta |
| --- | --- | --- | --- | --- |
| 20.1 | l. 70 «no puede abrirse a mucho más de veinte veces su tamaño comprimido» | **INEXACTO** (omisión) | Hay además un tope absoluto de 64 MB abiertos (`src/params.js:16`, `src/blobs.js:18`). Para cualquier zip de más de unos 3,2 MB el límite real es ese, no las 20 veces. `llms.txt` l. 51 sí lo dice. | «…no puede abrirse a más de veinte veces su tamaño comprimido (más 1 MB), ni a más de 64 MB en total.» |
| 20.2 | l. 16 «Los ejemplos de código llevan sus comentarios y textos en inglés […] son los mismos fragmentos que usan la guía de la web y las pruebas» | **INEXACTO** (menor) | El club de `21` y el libro de visitas de `23` salen de `examples/` y están en español. Los de `root/dev-examples.js` sí están en inglés. | «Los ejemplos tomados de la guía de la web van en inglés; los de `examples/` (club, libro de visitas), en español, tal como están en el repositorio.» |
| 20.3 | l. 14, l. 164 y todos los `{{…}}` | **NO DEMOSTRABLE** | No hay lector que los sustituya (ver 01.7). **Ejecutado:** `/docs/es/21-la-logica.md` se sirve como `application/octet-stream` con los marcadores crudos. | Implementarlo, con su prueba, antes de publicar. |

Ejecutado y correcto: el contador entero, `deploy`, `name rent`, `name point`, `deploy --update`, `wallet export
founder`, `/my-app/`, la redirección sin barra final, la omisión de ficheros con punto y de `node_modules`.

## 21 · La lógica — **CASI**

| # | Cita | Veredicto | Qué dice el código | Redacción propuesta |
| --- | --- | --- | --- | --- |
| 21.1 | l. 81 «devuélvelo en el resultado o déjalo en un aviso con `emit('debug', { … })`: los dos llegan en el recibo» | **ENGAÑOSO** | **Ejecutado:** solo si la operación sale bien. Si falla, que es cuando se depura, el recibo no lleva ni resultado ni avisos: `emit('debug',{x:42}); fail('nope')` da `{ ok:false, error:'nope' }` (`src/vm.js:83`, `src/kernel.js:549`). Además `webchain call` imprime solo el resultado (`bin/webchain.js:566-568`). | «…los dos llegan en el recibo **si la operación termina bien**. Si falla, el recibo solo trae el error: para sacar un valor de una operación que falla, pásalo en el propio fallo, `fail('debug', { valor })`, y llega en `receipt.detail`. `webchain call` imprime el resultado, no los avisos: esos se ven en el Libro o en `tx/<huella>`.» |
| 21.2 | l. 214 «Con el tope de hoy, una operación no puede escribir mucho más que unos pocos KB entre todo.» | **CIFRA FIJA** (derivada de `gasLimit`) | **Ejecutado:** con 5.000 caben 4.700 caracteres y 5.000 no; con 50.000 (el máximo) cabe un valor de 49.000; con 1.000 (el mínimo), menos de 750. | «Una operación no puede escribir, entre todo, más caracteres que unidades tiene el tope (ahora mismo, {{param:gasLimit}}), menos lo que gaste en lo demás.» |
| 21.3 | l. 73 y l. 231 «Un valor ocupa como mucho 64 KB» | **INEXACTO** (menor) | El límite existe (`src/vm.js:121`), pero ningún `gasLimit` admisible deja llegar a él. **Ejecutado con 50.000:** 49.800 caracteres ya dan `out_of_gas`. | Añadir: «(en la práctica manda antes el tope de cómputo)». |
| 21.4 | l. 93 «un código estable con datos […] los datos como `receipt.detail`» | **INEXACTO** (menor) | **Ejecutado:** solo si los datos son un objeto. `fail('code', 5)` da `error: "code 5"` sin `detail` (`src/vm.js:62-66`). El código admite como mucho 64 caracteres. | «…y los datos, **que tienen que ser un objeto**, como `receipt.detail`.» |
| 21.5 | l. 75 «`db.get(key, store)`» (y `22` l. 314) | **INEXACTO** (menor) | **Ejecutado:** leer un almacén que no es propio ni `'root'` falla con `foreign_store` (`src/vm.js:106`). La página no lo dice. | Añadir: «Solo puedes leer tus almacenes y `'root'`; el de otra aplicación da `foreign_store`.» |
| 21.6 | l. 123 «Tiene un coste (ahora mismo, {{tokens:storeCreate}})» | **CIFRA FIJA** (falsa con 0) | `storeCreate` admite 0 (`src/params.js:113`). | «Se paga aparte de la comisión: ahora mismo, {{tokens:storeCreate}}.» |
| 21.7 | l. 236 `out_of_memory` | **NO DEMOSTRABLE** en uso normal | **Ejecutado:** unos 70 MB dan `out_of_memory` solo con el límite local de tiempo ampliado. Con los 100 ms por defecto (`src/params.js:31`) tardó 143 ms: el nodo no la incluyó y apartó la aplicación 10 minutos. | Añadir: «(una operación así suele ser además demasiado lenta: ver la defensa de tiempo, abajo)». |

Ejecutado y correcto, incluidos los apartados nuevos: la advertencia de `export`/`import` (cinco variantes: se
publican sin error y después fallan todas las operaciones, con `unsupported keyword: export` o `expecting '('`);
`bad_tx` con mayúscula o con `_`; los 16 KB del resultado (16.384 pasa, 16.385 da `bad_result`); los 32 niveles; 64
avisos de 1.024 caracteres; la clave de 256 y la vacía; **«no hay `console`»** (`'console' is not defined`); el
error de una variable inexistente y el de sintaxis, en `receipt.error`; el reloj y `Math.random()`, **calculado antes
de enviar e idéntico**; todas las cifras de cómputo; `pay`, `balanceOf`, el pago rechazado que no se hace; el noveno
almacén, que falla; leer `'root'`; la paginación por prefijo. La tabla de `ctx` no lista `seed` ni `protocol`, que
también llegan.

## 22 · La web, la firma y la API — **CASI**

| # | Cita | Veredicto | Qué dice el código | Redacción propuesta |
| --- | --- | --- | --- | --- |
| 22.1 | l. 218 `status` … «parada en curso» | **INEXACTO** | `status.halt` es «la parada en curso **o la última que hubo**» (`root/logic/governance.js:26`, `src/node.js:927`): sigue con valor al terminar. | «la última parada (`halt`; está en curso si `halt.until` es posterior a la hora actual)». |
| 22.2 | l. 314 «`foreign_store` · Tu lógica quiso escribir en un almacén que no es suyo.» | **INEXACTO** | Ver 21.5: también al leer. | «…quiso escribir en un almacén que no es suyo, o leer uno que no es suyo ni `root`.» |
| 22.3 | l. 313, fila de límites | **INEXACTO** (incompleta) | **Ejecutado:** existen además `reserved_event`, `bad_amount` y `bad_recipient` (`src/vm.js:154`, `:164`, `:171-172`). `llms.txt` l. 275 sí los lista. | Añadir una fila con los tres. |
| 22.4 | l. 312 «`insufficient_funds` · No hay saldo para el pago adjunto…» | **INEXACTO** (menor) | **Ejecutado:** con saldo 6.000 y pago 2.000 el nodo rechaza en la puerta con `cannot_pay_fee`, `need: 7100` (`src/node.js:387`). `insufficient_funds` por el pago solo sale si otra operación de la misma wallet gasta antes en el mismo bloque (`src/kernel.js:495`). | «`insufficient_funds` · Tu aplicación quiso pagar más de lo que tiene (o, rara vez, el saldo para el pago adjunto se gastó antes en el mismo bloque).» |
| 22.5 | l. 295 «`detail.need` dice cuánto hace falta» | **INEXACTO** (menor) | `need` es el caso peor más el pago. No suma lo que la comprobación sí exige: el caso peor de cada operación en espera y el alojamiento del zip (`src/node.js:387`). | «`detail.need` da el caso peor más el pago adjunto (sin contar otras operaciones tuyas en espera ni el alojamiento de un zip).» |
| 22.6 | l. 90 «El nombre de tu aplicación en esa ventana sale de tu `app.json`» | **INEXACTO** (menor) | Sin `title`, la ventana muestra un nombre alquilado que apunte a la aplicación (`root/app.js:275`). | «…sale de tu `app.json` (o, si no lo tiene, de un nombre que apunte a ella)…» |
| 22.7 | l. 85 «Tres cosas a tener en cuenta» | **INEXACTO** (trivial) | Siguen cuatro viñetas. | «Cuatro cosas…» |
| 22.8 | l. 182 «(hasta 365 de una vez)», l. 181 formato y reservados, l. 205 «Hacen falta dos» | **CLASE MAL TRATADA** (menor) | Son constantes de las reglas (`root/logic/names.js:5-9`, `:43`; `root/logic/domains.js:23`, `:100`). `11` sí lo etiqueta. | Anteponer «según las reglas actuales». |
| 22.9 | l. 286-300, errores al enviar | **INEXACTO** (incompleta, menor) | Faltan `body_too_big` (413, `src/node.js:47`), `bad_request` (`src/crypto.js:64`) y `not_found` (404). | Añadirlos o decir «entre otros». |

Ejecutado contra un nodo propio y correcto: las 17 rutas GET; `POST tx` y su respuesta; la firma hecha a mano
siguiendo la página (aceptada); el campo de más, descartado; `bad_json`, `bad_tx`, `bad_signature`, `bad_nonce`,
`tx_too_big`, `cannot_pay_fee`, `blob_mismatch`; la cabecera de aislamiento, literal; la ruta sin extensión, que
lleva a `index.html`; el fragmento de Node; todas las órdenes de terminal; el dato retirado, visible para la lógica,
y el borrado, no; la aplicación borrada (`erased`, no se vuelve a publicar, saldo devuelto a su titular).

## 23 · Ejemplo y buenas prácticas — **CASI**

| # | Cita | Veredicto | Qué dice el código | Redacción propuesta |
| --- | --- | --- | --- | --- |
| 23.1 | l. 156, l. 174, l. 176 «`bad_tx` al pedir una operación», «`cannot_pay_fee`…», «`bad_nonce`…» | **INEXACTO** (menor) | Con `wc.request` esos errores no llegan a la página: los enseña la ventana de la wallet, que sigue abierta (`root/app.js:334-337`); la página solo recibe el recibo, `cancelled`, `not_signed`, `popup_blocked` o `root_not_allowed`. Llegan como excepción con la API, `node.call` o la terminal. Leído, no probado en navegador. | Añadir al principio de «Errores frecuentes»: «Los errores de envío los verás en la ventana de la wallet si usas `wc.request`, y como excepción si usas la API, `node.call` o la terminal.» |
| 23.2 | l. 193 «La comisión ya frena, pero es pequeña.» | **CIFRA FIJA** (juicio sobre un ajuste) | `baseFee` admite hasta 1.000 tokens (`src/params.js:91`). | «…pero hoy es pequeña.» |

Ejecutado y correcto: `logic.js`, `index.html` y `app.json` son idénticos byte a byte a `examples/guestbook`; `sign`
en sus cuatro casos; 567 unidades de cómputo, por debajo del tope incluso en su mínimo.

## `llms.txt` — **CASI**

| # | Cita | Veredicto | Qué dice el código | Redacción propuesta |
| --- | --- | --- | --- | --- |
| L.1 | l. 151-152 «root operations have higher fixed compute limits: 25,000 transfer, 50,000 stake/grants, 150,000 propose/vote» | **INEXACTO** | No son fijos: es el mayor entre el ajuste, 25.000 y el propio (`src/kernel.js:150-151`). **Ejecutado con `gasLimit` 50.000:** el caso peor de `transfer` pasa a 50.100. 25.000 vale para toda operación del root sin tope propio (también `deploy`, `name_*`, `domain_*`, `store_create`, `grant_decline`, `grant_cancel`); `close`, 150.000; `report`, 400.000 (`src/params.js:69`). | «root operations use max(gasLimit, 25,000); stake/unstake/withdraw/restake/claim/grant/grant_accept/unlock use at least 50,000; propose/vote/close at least 150,000. A `deploy` therefore needs baseFee + max(gasLimit, 25,000) × gasPrice + hosting as free balance.» |
| L.2 | l. 138-139 «To inspect values, return them or `emit('debug', {...})`» | **ENGAÑOSO** | Ver 21.1 (ejecutado). | «…(both only reach the receipt when the operation SUCCEEDS; on failure use `fail('debug', {...})` → `receipt.detail`).» |
| L.3 | l. 118 «Writes are allowed only to the app's own stores. Reading the network store is allowed» | **INEXACTO** (menor) | Ver 21.5. | Añadir: «Reading any other app's store fails with `foreign_store`.» |
| L.4 | l. 7 «the token is not sold and has no price» | **CLASE MAL TRATADA** (menor) | Las páginas en español lo fechan («a día de hoy»); no es mecanismo. | «as of this writing the token is not sold and has no price». |
| L.5 | l. 15-16 «MECHANISM — fixed by the node software […] Everything in this file is mechanism unless marked SETTING» | **CLASE MAL TRATADA** (menor) | Mezcla el programa del nodo con las reglas del root, que se sustituyen con una votación de más de 2/3 sin programa nuevo (nombres, 365 días, 8 almacenes, dos comprobaciones de dominio, operaciones del root). | «MECHANISM — fixed either by the node software (changes with a new protocol version) or by the network rules (the `root` service, replaced by a >2/3 vote).» Marcar con «(rules)» la sección de operaciones del root. |
| L.6 | l. 153 «The fee is charged whether the operation succeeds or fails.» | **INEXACTO** (omisión, menor) | **Ejecutado:** un `deploy` que falla cobra además el alojamiento: comisión 1.100 = 100 + 1.000 (`src/kernel.js:540-541`). | Añadir: «A failed `deploy` is also charged the hosting of its zip.» |
| L.7 | l. 229 `status … halt` | **INEXACTO** (menor) | Ver 22.1. | «halt (current or LAST halt; in force only if `halt.until > now`)». |

Sin objeciones: identificadores, reglas del zip, globales (incluida `ctx.seed`), contabilidad del cómputo, política de
aislamiento, firmas de `wc.*`, forma del recibo, rutas, firma, operaciones del root con lo que devuelven, los 15
nombres reservados, la CLI y los dos ejemplos (iguales a `examples/` salvo comentarios, ejecutados). **No contiene
ningún `{{…}}` ni valores de ajustes** y se sirve crudo como `text/plain` (ejecutado): correcto.

---

## Pendiente de la pasada 1

Las 16 objeciones **FALSO** o **ENGAÑOSO** de `REVISION-HECHOS-1.md` sobre estas páginas están corregidas en el
texto actual: 1.1, 1.2, 1.4, 2.1, 2.5, 3.4, 3.7, 4.1, 4.4, 4.7, 5.1, 5.4, 10.1, 10.2, 13.3 (hoy página 12) y 14.3.
Dos de ellas dejan un resto, que arriba figura como hallazgo nuevo y no como pendiente: 10.1 (el borrado de una app
sí mueve un saldo: 01.3 y 10.2) y 3.4/5.4 (el «máximo» que la web no enseña: 05.2).

En las páginas 20 a 23 y en `llms.txt` tampoco queda ninguna: las diez (20.1, 21.1, 21.2, 22.1, 23.1, 23.2, 23.3,
L.1, L.2 y L.3 de la primera pasada) están corregidas, y las que tenían prueba ejecutable se han vuelto a ejecutar
contra el texto actual.

**No queda ninguna objeción FALSO o ENGAÑOSO de la primera pasada sin corregir.**

## Coherencia entre páginas

- **Quién se lleva las comisiones.** `02` l. 63 y `03` l. 33: «a quien tiene el stake». `03` l. 79, `12` l. 63 y `13`
  l. 34: al nodo que propone. Vale lo segundo (`kernel.js:544`).
- **Bloquear en un nodo.** `10` l. 69: «en el acto». `13` l. 59: «al arrancar». Vale lo segundo.
- **El depósito.** `01` l. 115, `03` l. 95, `05` l. 100 y `10` l. 49 dicen lo mismo, y los cuatro omiten que quien
  pide con stake entra en el reparto.
- **Qué se vota del programa del nodo.** `01` l. 115 y `02` l. 22 («el programa que ejecutan los nodos»), frente a
  `01` l. 123, `11` l. 17 y l. 200-204, que lo cuentan bien.
- **«Lo que protege a los demás».** La misma frase, con la intención contada como protección, en `01` l. 131, `10`
  l. 82 y `12` l. 32.
- **La doble firma.** `01`, `03` y `13` dicen «el mismo lugar del libro»; `11` l. 38 ya distingue los intentos.
- **El Ledger.** `04` l. 73 dice que lo que tiene efecto se enseña exacto (cierto hoy, `PENDIENTES.md:116-121`); `14`
  l. 34 calla que una ronda encontró lo contrario y se corrigió.
- **El plazo a cero.** `03` l. 49 lo contempla; `05` l. 76, `01` l. 95 y `04` l. 35 y l. 119 no.

- **Topes de cómputo del root.** `11` l. 88 y `llms.txt` l. 151 comparten la misma inexactitud (11.1, L.1).
- **Depurar con `emit`.** `21` l. 81 y `llms.txt` l. 138, el mismo error (21.1, L.2).
- **Errores de recibo.** `llms.txt` l. 275 lista `reserved_event`, `bad_amount` y `bad_recipient`; `22` l. 313 no (22.3).
- **Límite del zip abierto.** `llms.txt` l. 51 dice los 64 MB; `20` l. 70 los omite (20.1).
- **«No se vende».** `llms.txt` l. 7 lo afirma sin fecha; las páginas en español dicen «a día de hoy» (L.4).
- Mayorías, plazos, restricciones, penalización, rendimiento y parada: `llms.txt` solo afirma «más de 2/3 para los
  ajustes», la retirada y el borrado por votación y el error `halted`. No contradice a las páginas en español.

## Marcadores (páginas 01 a 14)

Todos los nombres existen en `src/params.js` y la unidad de cada marcador es la correcta (`{{tokens:…}}` solo en
ajustes de tipo `token`; `{{pct:…}}` solo en `rewardBps`, que va en puntos básicos; `{{param:…}}` en enteros y
porcentajes). **Ninguno se resuelve hoy: no existe el código que los sustituye** (ver 01.7).

| Marcador | Tipo | Por defecto | Mín. | Máx. | Dónde | ¿Cierta la frase con 0 y con el máximo? |
| --- | --- | --- | --- | --- | --- | --- |
| `{{param:burnPct}}` | pct | 50 | 0 | 100 | 01:121 · 03:101 · 11:100 · 13:34 | **No**: «una parte… y el resto» falla en 0 y en 100 (01.5) |
| `{{param:slashPct}}` | pct | 5 | 0 | 100 | 03:61 · 05:71 · 13:44 | **No** en 0: «se destruye una parte», «pierdes una parte». Con 100 es todo, no «una parte» |
| `{{pct:rewardBps}}` | bps | 300 → 3 | 0 | 5.000 → 50 | 03:90 · 12:62 · 13:35 | 03 sí (lo dice). 12 **no** en 0 (12.3). 13 queda «el 0 % al año»: cierto pero vacío |
| `{{tokens:minStake}}` | token | 10.000 | 0,000001 | 1.000.000.000 | 02:21 · 03:77 · 11:23 · 13:26 | Sí |
| `{{param:maxValidators}}` | int | 50 | 1 | 500 | 03:40 · 11:224 | Sí |
| `{{param:unstakeDays}}` | int | 7 | 0 | 60 | 03:49 · 05:76 | 03 sí. 05 **no** en 0 (05.1) |
| `{{param:voteDays}}` | int | 7 | 1 | 60 | 11:153-157 | Sí |
| `{{param:flagDays}}` | int | 3 | 1 | 30 | 10:51 · 11:158-159 | Sí |
| `{{tokens:reportDeposit}}` | token | 1 | 0 | 1.000 | 10:47 | **No** en 0 (10.6) |
| `{{param:proposeShare}}` | pct | 10 | 0 | 100 | 11:143 | Sí (con 0 sigue haciendo falta tener stake: `governance.js:351`) |
| `{{param:idleBlocks}}` | int | 20 | 1 | 100.000 | 03:69 | Sí |
| `{{param:idleHours}}` | int | 2 | 0 | 720 | 03:69 | Sí |
| `{{param:haltHours}}` | int | 2 | 1 | 12 | 11:160 · 11:178 | Sí |
| `{{param:haltExtendHours}}` | int | 24 | 1 | 72 | 11:161 · 11:178 | Sí |
| `{{param:haltCooldownFactor}}` | int | 3 | 1 | 10 | 11:178 | Sí |
| `{{param:rewardMaxDays}}` | int | 30 | 1 | 365 | 03:93 | Sí (ejecutado: 100 días de hueco rinden 30) |
| `{{param:gasLimit}}` | int | 5.000 | 1.000 | 50.000 | 11:88 | **No** por encima de 25.000: la frase siguiente da por fijo el tope de enviar (11.1) |
| `{{param:maxZipKb}}` | int | 10.240 | 16 | 16.384 | 11:104 | Sí |
| `{{tokens:baseFee}}` | token | 0,0001 | 0 | 1.000 | 11:72 | La frase sí; ver abajo las que dependen de ella |
| `{{tokens:gasPrice}}` | token | 0,000001 | 0 | 1 | 11:73 | Ídem |
| `{{tokens:storagePerKb}}` | token | 0,001 | 0 | 1.000 | 11:104 | Sí |
| `{{tokens:storeCreate}}` | token | 0,05 | 0 | 1.000 | 11:104 | Sí |
| `{{tokens:nameShort}}` | token | 1 | 0 | 100.000 | 11:112 | Sí |
| `{{tokens:nameMid}}` | token | 0,1 | 0 | 100.000 | 11:113 | Sí |
| `{{tokens:nameLong}}` | token | 0,01 | 0 | 100.000 | 11:114 | Sí |
| `{{tokens:domainDay}}` | token | 0,05 | 0 | 100.000 | 11:115 | Sí |
| `{{tokens:domainCheckFee}}` | token | 0,1 | 0 | 1.000 | 11:116 | Sí |
| `{{token:name}}` · `{{token:symbol}}` | — | Crédito · CRED | — | — | 01:71 · 02:9 | Sí (se cambian por votación: `governance.js:128-132`, `:282`) |
| `{{site:url}}` | — | — | — | — | 01:25 · 05:11 | Depende del lector que no existe |

**Frases sin marcador que dependen de un ajuste** (dejan de ser ciertas en un extremo):

- Con `baseFee` y `gasPrice` a 0 (los dos lo admiten) ninguna operación cuesta nada, y dejan de ser ciertas: `01` l. 79
  y `02` l. 15 («quien quiera inundar la red se queda sin ellos»), `02` l. 77 y `05` l. 41 («para aceptarla necesitas
  algo de saldo libre»), `03` l. 44, `05` l. 66 y l. 87, `11` l. 66 («toda operación paga una comisión»). Con los
  máximos, «una comisión pequeña» / «una cantidad pequeña» (`01` l. 79, `02` l. 15, `05` l. 66) tampoco. Basta una
  frase general en `01` («todo esto vale mientras los ajustes de comisión no sean cero») o decir «la comisión que
  fijan los ajustes».
- `unstakeDays` a 0: `01` l. 95, `04` l. 35 y l. 119 (01.6, 05.1).
- `rewardBps` a 0: `01` l. 99, `02` l. 17 y l. 72-73 («producen rendimiento»), `13` l. 35.
- `slashPct` a 0: `01` l. 95 y l. 107, `02` l. 35 y l. 73, `03` l. 35 («pierdes una parte»).
- Duración de la parada: `10` l. 76 (10.5). Saldo del nodo: `13` l. 28 (13.1).

No hay ninguna cifra de ajuste escrita a mano en las páginas 01 a 14 salvo las dos señaladas (10.5 y 13.1). Las demás
cifras fijas del texto son constantes de las reglas o del programa, y el texto las presenta como tales: 1 token por
aportación y 100 wallets por nodo (`stake.js:25-26`), 100 tokens y 3.650 días por cesión (`locks.js:36-38`), tope de 1
token al denunciante (`stake.js:231`), veinte votantes (`governance.js:57`), 8 propuestas abiertas (`:58`), 365 días
de alquiler (`names.js:43`), 0 a 720 horas (`governance.js:205`), un día y una hora (`governance.js:238`), 80 %, 2/3 y
mitad (`:336`), 100.000.000 al nacer (`bin/webchain.js:174`), 15 minutos y 8 caracteres (web).

### Marcadores de 20 a 23

| Marcador | Dónde | Tipo | Por defecto | Mín. | Máx. | ¿Cierta la frase con 0 y con el máximo? |
| --- | --- | --- | --- | --- | --- | --- |
| `{{param:maxZipKb}}` | 20:70 · 22:171 | int | 10.240 | 16 | 16.384 | Sí |
| `{{param:gasLimit}}` | 21:203 | int | 5.000 | 1.000 | 50.000 | Sí; la frase vecina de l. 214, no (21.2) |
| `{{tokens:storeCreate}}` | 21:123 | token | 0,05 | 0 | 1.000 | **No** en 0: «Tiene un coste» (21.6) |
| `{{tokens:baseFee}}` | 21:222 | token | 0,0001 | 0 | 1.000 | Sí |
| `{{tokens:gasPrice}}` | 21:222 | token | 0,000001 | 0 | 1 | Sí |
| `{{tokens:storagePerKb}}` | 22:171 | token | 0,001 | 0 | 1.000 | Sí |
| `{{tokens:nameShort}}` · `nameMid` · `nameLong` | 22:183 | token | 1 · 0,1 · 0,01 | 0 | 100.000 | Sí |
| `{{tokens:domainCheckFee}}` | 22:205 | token | 0,1 | 0 | 1.000 | Sí |
| `{{tokens:domainDay}}` | 22:207 | token | 0,05 | 0 | 100.000 | Sí |

`23` y `llms.txt` no usan marcadores, y no hay ninguno dentro de un bloque de código. Cifras que dependen de un
ajuste y van sin marcador: 21.2 y 23.2. Las demás (16 KB, 64 KB, 256, 64 y 1.024, 32 KB, 32 niveles, 16 operaciones en
espera, 20 s, 500 ficheros) son constantes del programa, bien presentadas.

**Qué produciría el lector para cada tipo** solo está definido en `docs/documentacion/FUENTES.md` (l. 17-43):
`param`, el número; `tokens`, el importe con el símbolo; `pct`, los puntos básicos entre 100. No hay código que lo haga.

## Intención del autor (clase c)

Bien tratada en `02` (presupuesto, reserva, tokens para probar), `10` l. 21 y l. 98, `12` (plan, criterios, «lo que
esta página no puede asegurar») y `13` («La fase actual»): todas dicen que es intención y no regla, y ninguna promete
nada sobre el futuro ni sobre el valor del token. No aparece «no soy abogado» ni equivalente. El presupuesto coincide
con `README.md:459-473`; el fin didáctico, con `docs/adr/0021-naturaleza-del-proyecto.md:18`; no fijar calendario,
con `0021:87`.

La única intención contada como si fuera un hecho o una protección es la de 01.2 (repetida en `10` y `12`).

## Qué se ejecutó

Guion temporal fuera del repositorio:
`/private/tmp/claude-501/-Users-oriolegea-Development-webchain/d562f67b-c088-4b85-a07c-44d1a868f53d/scratchpad/rev2-padre/eco.mjs`.
Crea redes en memoria con el núcleo real (`src/kernel.js`) y las reglas reales (`root/`), protocolo 3, ajustes por
defecto, y aplica bloques firmados. No abre puertos ni escribe en el repositorio.

| Qué | Resultado |
| --- | --- |
| Cómputo real: enviar · aportar · aportar otra vez · cobrar · recuperar · proponer · votar | 652 · 1.146 · 1.325 · 735 · 1.159 · 1.010 · 1.024 unidades |
| Topes por operación (`kernel.gasLimit`) | enviar, nombres, publicar, declaración, rechazar y anular cesión: 25.000 · stake, cobrar, ofrecer y aceptar cesión, liberar: 50.000 · proponer, votar, cerrar: 150.000 · denunciar: 400.000 · con `gasLimit` = 50.000, enviar pasa a 50.000 |
| Sobre qué se vota | Stake total 15.000 con solo 10.000 en nodos que validan: 10.000 a favor queda **abierta** (2/3 justos no bastan); el voto de quien tiene stake en un nodo que no valida cuenta y la aprueba |
| Aprobación instantánea | Con 10.001 de 15.001, la propuesta se aprueba y el ajuste cambia en la misma operación |
| Presupuesto, 80 M en stake | 60 M: aprobada · 53.333.334: aprobada · 53.333.333: abierta (y ese mismo autor sí activa solo una parada; el 33,33 % restante votando en contra la rechaza) · 53,3 M: abierta |
| Reserva | 70 de 90 M: aprobada |
| Depósito de retirada | Pide quien tiene más de 2/3: aprobada, y su saldo baja solo la comisión (recupera el depósito). Pide una wallet sin stake: −1 token y comisión. Volver a mostrar también cobra depósito. Borrar lo propone una wallet sin stake: `not_staker` |
| «No se puede transferir» | Oferta: nada llega al saldo. Segunda oferta a la misma wallet: `offer_pending`. Aceptada: lo bloqueado no está en el saldo; enviarlo o aportarlo como stake corriente: `insufficient_funds`; `stake_locked`: vale y vota; se puede sacar del stake y vuelve a lo bloqueado; liberar antes de vencer: `nothing_to_unlock`; tras vencer: pasa al saldo. 99 tokens: `grant_too_small`. 3.651 días: `bad_grant` |
| «Obligado a stake» | No vota hasta aceptar; aceptada: vota; sacarla del stake: `stake_committed`; moverla a otro nodo: vale; moverla otra vez enseguida: falla (en tránsito); anular tras aceptar: `no_offer`; tras vencer: se puede sacar. Autocesión del autor: aceptada en el acto, y no puede sacar lo obligado |
| Rendimiento | 10.000 en un nodo que firma, un día al 3 %: 0,8219 a nombre de quien aportó; saldo de la wallet del nodo: 0. Stake en un nodo bajo el mínimo: vota y no rinde. Un día sin firmar: no rinde, el stake queda intacto y la red lleva la cuenta (`misses`). Hueco de 100 días: rinde 30 (24,66). Cobrar pasa lo acumulado al saldo |
| Penalización (5 %) | Cada aportación pierde el 5 %; quien denuncia recibe 1 token y no paga comisión; lo que estaba en espera durante la denuncia la sufre al recogerlo; lo que estaba en tránsito desde ese nodo, al volver a operar; lo que ya había cumplido su plazo antes de la denuncia, aunque no se hubiera recogido, **no** |
| Borrar una app con saldo | Saldo de la app 5 → 0; su titular +5 |
| Parada | Media o más: activa, 2 h; enviar y recuperar stake: `halted` (y pagan la comisión base); prórroga: 26 h; otra parada justo al terminar: `halt_cooldown` |
| Nombre retirado | Deja de existir; nadie puede alquilarlo mientras siga retirado (`withdrawn`); al volver a mostrarlo queda libre y lo alquila otro |

**Páginas 20 a 23 y `llms.txt`**, en
`/private/tmp/claude-501/-Users-oriolegea-Development-webchain/d562f67b-c088-4b85-a07c-44d1a868f53d/scratchpad/rev-hechos-2/`:

- `run.mjs` (el de la primera pasada, contra el texto actual): contador, `post`, club, `rename`, fragmentos sueltos,
  límites, las cinco variantes de `export`/`import`, comparación byte a byte con `examples/`, comisiones y casos
  peores (5.100 · 25.100 · 50.100 · 150.100). Todo coincide con el texto.
- `run2.mjs`: `console`, errores que no vienen de `fail`, `emit('debug')` con éxito y con fallo, 24 globales, `Date`,
  `Math.random()` precalculado, claves, profundidad, avisos, resultado, almacenes ajenos, `balanceOf` y `pay`
  inválidos, formas de `fail`, cómputo de las búsquedas en texto, sintaxis rota, app sin lógica, zip sin entrada, una
  red con `gasLimit` 50.000, nueve `store_create`, publicar una versión sin ser titular.
- `run3.mjs`: memoria, con el límite local de tiempo por defecto y ampliado solo en ese proceso; el aviso de 1.024 y
  de 1.025 caracteres; `try/catch` (`out_of_gas` no se esquiva; un `fail` sí se puede capturar); paginación por prefijo.
- `run4.mjs`: retirar y borrar un dato y una aplicación; reglas de nombres.
- `http.mjs`, contra **un nodo propio** (puerto 39417, datos en esa misma carpeta, arrancado con `start --detach` y
  parado con `webchain stop`; puerto libre al acabar): las rutas de la API de `20` y `22`, la firma a mano, los
  errores de envío y cómo se sirven `/docs/llms.txt` y `/docs/es/*.md`.
- `cmp.mjs` y `cmp2.mjs`: los bloques de `20` a `22` son idénticos a `root/dev-examples.js`.

Solo leído en esa parte: todo lo que ocurre en un navegador (ventana de firma, `popup_blocked`, `cancelled`,
`not_signed`, `root_not_allowed`, publicar arrastrando); `too_many_pending`, `queue_full`, `slow_down`, `too_slow`
como respuesta HTTP, `blob_too_big`, `pending` a los 20 s; el 451 y `hidden: true` en las listas.

**Páginas 01 a 14.** Solo leído (no ejecutado): la web (`root/app.js`, `flows.js`, `vault.js`, `hd.js`, `state.js`, `views-home.js`,
`views-network.js`, `views-help.js`) y sus textos (`root/i18n/es.js`); el nodo (`src/node.js`), el consenso
(`src/consensus.js`), la actualización (`src/update.js`, `src/launcher.js`) y la CLI (`bin/webchain.js`);
`PENDIENTES.md`, `docs/seguridad-lecciones.md`, `README.md` y los ADR 0021 y 0047.

Nombres de la web citados en negrita en 01 a 14 y comprobados uno a uno contra `root/i18n/es.js`: Inicio, Apps,
Nombres, Libro, Red, Legal, Tu wallet, Tus wallets, Tu actividad, Tu stake, Recibir, Enviar, Para, Cantidad, Revisar,
¿Todo correcto?, Enviar ahora, Aplicar restricciones, No se puede transferir, Obligado a stake, Ofertas pendientes,
Aceptar, Rechazar, Liberar lo que ya ha vencido, Crear mi wallet · 1 minuto, Tu frase de recuperación, Las he
apuntado. Sé que nadie legítimo me las pedirá nunca., Ya las tengo, Comprobemos que las tienes, Comprobar, Crea tu
contraseña maestra, Tu wallet está lista, Empezar, Ya tengo una, Mis 24 palabras de recuperación, Una clave privada,
Un fichero de copia (.json), Un Ledger (Nano S Plus), Tu wallet está vacía., Ver mi dirección, Nueva cuenta, Ver mi
frase de recuperación, Copia de seguridad, Exportar copia cifrada, Usar un Ledger, Firmar, Pagar y firmar, No firmar,
Validadores, Gobierno, Retiradas, Aportar stake, Retirar, Recoger lo disponible, Tu stake en espera de retirada, ya
disponible, Mover mi stake a otro nodo, valida, le falta stake, no está firmando, Quién lo respalda, Rendimiento por
cobrar, Cobrar, Revisar y votar, Votar a favor, Votar en contra, Firmar mi voto, Software de los nodos, «Sign
operation», «Reject operation». Todos existen tal cual.

## Lo que NO se ha podido comprobar

- **El estado de la red en marcha.** «Casi todo el stake era de su autor» (`01` l. 139, `02` l. 61, `03` l. 33, `10`
  l. 107, `11` l. 167), «quien la creó es el autor» (`02` l. 43), «quienes validan son pocas personas y se sabe
  quiénes son» (`01` l. 111), si existe wallet publicadora: nada de eso está en el repositorio. Las páginas lo fechan
  y remiten a **Red**, que es lo correcto.
- **La web en un navegador.** Los nombres de botones y pantallas se han comprobado contra los textos y el código de
  las vistas, no abriendo la web: no se ha lanzado `npm run test:web`. Dónde cae cada bloque en la página («al final»,
  «arriba», «bajo Tu wallet») es lectura de código.
- **El Ledger en un aparato**, y la prueba del 27 de noviembre de 2026: solo consta en `PENDIENTES.md:102`.
- **HTTPS y certificados**, y el arranque por `systemd`.
- **Las intenciones del autor** y sus datos de contacto (correo y repositorio): se dan por buenos.
- **Redes con protocolo 1 o 2**: todo se ha ejecutado en protocolo 3, que es en el que nace una red nueva
  (`bin/webchain.js:187`). En una red anterior cambian los topes de cómputo, el tope del rendimiento y la denuncia gratis.
- **Que los marcadores se resuelvan**: no hay con qué (01.7).
- **`npm install -g github:oegea/webchain` e `import 'webchain/src/client.js'`** como paquete instalado: sin red. El
  fragmento se ejecutó importando `src/client.js` por su ruta. Que el repositorio sea público no consta.
- **Dominios propios de extremo a extremo** (DNS real).
- **`too_many_pending`** por ejecución (el intento dio `bad_nonce` por una carrera del propio guion).
- No se han lanzado `npm test` ni `npm run test:web`, como se pidió.

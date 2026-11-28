# Revisión de hechos 1 · documentación nueva (`root/docs/es/*.md`, `root/docs/llms.txt`)

Revisión en solo lectura: cada afirmación comprobable se ha contrastado con el código, no con `FUENTES.md`. Los
fragmentos de lógica se han ejecutado contra el núcleo real (ver «Qué se ejecutó»). Aquí solo aparece **lo que hay
que cambiar**. Las líneas de los `.md` son las de la redacción revisada; las del código, las del repositorio a
28-11-2026.

Veredictos: **FALSO** · **INEXACTO** · **ENGAÑOSO** (cierto a medias u omisión que lleva a una idea falsa) ·
**NO DEMOSTRABLE** · **CIFRA FIJA** (debe ser marcador) · **CLASE** (mecanismo / ajuste / intención mal tratada).

## Los cinco más graves

1. **«Ninguna votación puede crear tokens falsos ni quitárselos a nadie»** (01 l. 89; 10 l. 72 y l. 95; y, derivado,
   «ni la red puede recuperar una cesión aceptada», 02 l. 66 y 13 l. 85). **Falso, ejecutado.** Una propuesta
   `upgrade` aprobada por más de 2/3 sustituye las reglas enteras (`root/logic/governance.js:287-290`), y el núcleo no
   impone ninguna invariante contable a las reglas nuevas. En la prueba, tras un `upgrade` aprobado en el acto por
   quien tenía más de 2/3, una operación emitió 1.000.000 de tokens y otra dejó a cero el saldo de una wallet ajena.
   Lo cierto es más estrecho: la **retirada, el borrado y la parada** no alcanzan a las cuentas, y el **pasado** del
   libro no se puede reescribir. La propia página 02 (l. 37) dice que quien tiene 2/3 «puede cambiar cualquier regla».
2. **«Las aplicaciones no pueden enviar datos a servidores de fuera de la red»** (04 l. 93; 22 l. 13; `llms.txt`
   l. 167). **Falso.** `docs/adr/0009-apps-por-ruta-aisladas.md:81` lo reconoce: «La política no impide que una app
   saque datos por navegación». La política (`src/node.js:33-34`) permite además `allow-popups`, `allow-forms` (sin
   `form-action`) y navegar la propia página. Importa para el neófito: una app que dibuje una pantalla falsa y
   consiga que escriba su contraseña o sus palabras **sí** puede sacarlas.
3. **El recorrido para crear la wallet está en otro orden** (05 l. 17-21). El código muestra primero las 24 palabras
   (paso 1/3), luego la comprobación (2/3) y **al final** la contraseña con el sello (3/3): `root/flows.js:115-136`.
   La página 04 (l. 21) lo dice bien; la 05, que es la que se sigue con la pantalla delante, no.
4. **`export async function`, `export const`, `export default`, `import` o un `export function` con sangría no es que
   «no se reconozcan»: rompen TODAS las operaciones de la app** (21 l. 27; 23 l. 152; `llms.txt` l. 72-73).
   Ejecutado: el zip se publica sin error (y se cobra), y después cualquier operación, también las bien escritas,
   falla con `unsupported keyword: export` (o `expecting '('` con `import`). Causa: `src/vm.js:203` solo quita
   `export` delante de `function` al principio de línea.
5. **«Antes de cada firma la web enseña un resumen»** (04 l. 86) y **«la web pide la contraseña… para firmar»**
   (04 l. 43). Ninguna de las dos es cierta en la web de la red. Cobrar, recoger, rechazar una oferta, alquilar un
   nombre y votar (salvo voto decisivo o propuesta grave) firman al pulsar, sin resumen (`root/flows.js:816-822`,
   `:877`, `:544-548`, `:851-866`). Y con la wallet desbloqueada la web firma **sin volver a pedir la contraseña**
   durante 15 minutos desde el último uso (`root/flows.js:20-24`, `:84-96`; `root/vault.js:150-168`).

## Recuento por tipo

| Tipo | Nº |
| --- | --- |
| FALSO | 8 |
| ENGAÑOSO | 18 |
| INEXACTO | 40 |
| NO DEMOSTRABLE | 8 |
| CIFRA FIJA QUE DEBE SER MARCADOR | 1 |
| CLASE MAL TRATADA | 7 |
| **Total** | **82** |

(Una misma falta repetida en varias páginas se cuenta una vez por página.)

---

## 01 · Qué es webchain

| # | Cita | Veredicto | Qué dice el código | Redacción propuesta |
| --- | --- | --- | --- | --- |
| 1.1 | l. 89 «ninguna votación puede crear tokens falsos, quitarle tokens a alguien ni borrar del libro una transferencia o un voto» | **FALSO** (la primera mitad) | Las reglas se sustituyen enteras con una propuesta `upgrade` de más de 2/3 (`governance.js:287-290`); el núcleo ejecuta las reglas nuevas sin comprobar que conserven saldos (`src/kernel.js:280-298`, `:523-526`). **Ejecutado:** tras el `upgrade`, emisión de 1.000.000 y saldo ajeno a cero. Lo que sí impone el núcleo: el borrado no alcanza a lo del root (`kernel.js:37`, `:529-533`, `:579-585`) y una copia del libro a la que falte algo contable se rechaza (`src/node.js:287`, `:362-363`). | «Lo que **no** se puede cambiar es el pasado: ninguna votación puede borrar del libro una transferencia, un voto o una decisión ya anotados, y retirar o borrar contenido nunca toca los saldos. Pero las reglas hacia delante sí se votan: quien reúna más de dos tercios del stake puede aprobar unas reglas nuevas, y unas reglas nuevas pueden cambiar cualquier cosa, también cómo se crean o se mueven los tokens. Quedaría a la vista en el libro.» |
| 1.2 | l. 65 «Los tokens siguen siendo tuyos, pero mientras están ahí no puedes gastarlos.» | **ENGAÑOSO** (omisión) | Si el nodo hace doble firma se destruye `slashPct` de cada aportación (`stake.js:210-223`); retirar tiene plazo `unstakeDays` (`stake.js:139-153`). Es la primera definición de «stake» que lee un neófito. | Añadir: «Puedes perder una parte si ese nodo hace trampa, y recuperarlos lleva un plazo. Lo explica *Cómo se obtienen*.» |
| 1.3 | l. 77 «Votar no da tokens» | **INEXACTO** | El depósito de una petición de retirada se reparte entre los primeros 20 votantes con stake (`governance.js:158-172`). Las páginas 03 (l. 90) y 10 (l. 47) lo cuentan. | «Votar no crea tokens. (Hay una excepción menor: el depósito de una petición de retirada se reparte entre quienes la votan.)» |
| 1.4 | l. 33 «si el nodo de Ana se apaga, entras por el de Luis y sigues donde estabas» | **ENGAÑOSO** | Las wallets viven en el `localStorage` del origen de cada nodo (`root/vault.js:8-14`): en el nodo de Luis no están. La página 04 (l. 53) lo dice. | «…entras por el de Luis y encuentras la misma web y los mismos datos. Tu wallet tendrás que recuperarla ahí con tus 24 palabras: se guarda en el navegador, para cada dirección web.» |
| 1.5 | l. 31 «Todos los nodos guardan lo mismo y sirven lo mismo» | **INEXACTO** | Un operador puede bloquear contenido en su nodo (`src/node.js:652-656`), como explica la página 10. | «…y sirven lo mismo, salvo lo que el operador de un nodo haya decidido no servir en el suyo (ver *Valores*).» |
| 1.6 | l. 95 «A día de hoy esa es la situación de esta red: su autor tiene la mayor parte.» | **NO DEMOSTRABLE** | Es un dato de la red en marcha, no del código. `FUENTES.md` lo admite («No comprobado contra la red en marcha»). El día que cambie, la página miente. | «Cuando se escribió esta página (fecha), el autor tenía la mayor parte. Cómo está hoy se ve en **Red**, nodo a nodo.» O un marcador calculado. |
| 1.7 | l. 106 «No hay nada que comprar. El token no se vende.» · l. 110 «El token no tiene precio» | **CLASE** (intención como hecho) | No hay nada en el código que lo impida; 02 l. 86 reconoce que dos personas pueden acordar un pago fuera. | «A día de hoy el autor no lo vende y no está en ningún mercado.» (y quitar «no tiene precio» como hecho en 01, 02 l. 21, 03 l. 38 y 12 l. 38). |
| 1.8 | l. 71 «validadores que suman más de dos tercios del stake» | **INEXACTO** (menor) | Es 2/3 del stake **de los validadores** (`kernel.js:249-262`), no de todo el stake; el gobierno sí cuenta todo (`governance.js:332`). | «…más de dos tercios del stake de los validadores.» |

comprobado sin objeciones: 21 afirmaciones.

## 02 · El token

| # | Cita | Veredicto | Qué dice el código | Redacción propuesta |
| --- | --- | --- | --- | --- |
| 2.1 | l. 66 «Ni quien cedió ni la red pueden recuperar los tokens, ni acortar o alargar el plazo.» · l. 72 «No hay que creer a nadie» | **ENGAÑOSO** | Cierto con las reglas actuales (no existe operación que lo haga, `locks.js:24-25`). Pero las reglas se cambian con más de 2/3 (ver 1.1), y la página dice que hoy una persona los tiene. Además una penalización sí destruye parte de lo bloqueado en stake (`locks.js:43-48`). | «Con las reglas actuales, nadie puede recuperarlos ni cambiar el plazo: no existe la operación. Cambiar eso exigiría aprobar unas reglas nuevas con más de dos tercios del stake, a la vista de todos.» |
| 2.2 | l. 43 «…y que describe lo que se propone hacer en esta red» · «los 100 millones iniciales» | **NO DEMOSTRABLE** | `README.md:422-473` presenta el presupuesto como «A proposal, to adapt» para **quien funde una red**, no como plan del autor para esta. Que esta red naciera con 100 millones es el valor por defecto de `init` (`bin/webchain.js:174`), no un dato comprobado. | Que el autor lo confirme. Si es su intención: «El autor ha dicho que se propone seguirlo en esta red». Y «los tokens iniciales (100 millones, si la red se creó con el valor por defecto; el dato real está en **Libro**)». |
| 2.3 | l. 78 «Una parte de los tokens se reserva para darlos gratis» · l. 80 «Para pedirlos basta con dar tu dirección» | **CLASE** | Ninguna regla reserva nada: es el 3 % del presupuesto orientativo. Escrito como hecho y casi como compromiso. | «El autor se propone ceder gratis cantidades pequeñas a quien quiera probar la red. Es su intención, no una regla. Para recibirlos solo hace falta una dirección.» |
| 2.4 | l. 69 «Al vencer el plazo son tokens corrientes.» | **INEXACTO** | Lo que está parado no pasa solo al saldo: hay que firmar `unlock` (`locks.js:143-151`; botón «Liberar lo que ya ha vencido», `es.js:1854`). Lo que está en stake pasa a ser stake corriente. | «Al vencer el plazo dejan de estar sujetos a la condición: lo que esté en stake es stake corriente, y lo que esté parado pasa a tu saldo con el botón **Liberar lo que ya ha vencido**.» |
| 2.5 | l. 61 «Obligado a stake… Votan y rinden desde el primer momento.» | **ENGAÑOSO** (omisión) | Desde que se acepta, ese stake responde de una doble firma del nodo que eligió **quien cede** (`locks.js:72-74`, `stake.js:210-223`). Y aceptar es una operación: hace falta **saldo libre** para su comisión de caso peor (0,0501 tokens con los ajustes por defecto; `params.js:69`, `kernel.js:153`), y lo bloqueado no sirve para pagarla. | Añadir: «Mientras estén en ese nodo corren su riesgo: si hace doble firma, pierdes una parte. Puedes llevarlos a otro. Para aceptar una oferta necesitas algo de saldo libre para la comisión.» |
| 2.6 | l. 84 «no se entrega a cambio de dinero ni de ninguna otra cosa» | **INEXACTO** (incoherente con 05 l. 32) | 05 dice que se consiguen «colaborando como validador»; `README.md:10` igual. | Unificar. P. ej.: «no se vende ni se entrega a cambio de dinero». Y en 05, «o porque alguien te los cede para que valides». |

comprobado sin objeciones: 25 afirmaciones.

## 03 · Cómo se obtienen, se generan y se queman

| # | Cita | Veredicto | Qué dice el código | Redacción propuesta |
| --- | --- | --- | --- | --- |
| 3.1 | l. 58 «la sufre igualmente el stake que estaba en espera de retirada o en tránsito desde ese nodo cuando ocurrió» | **INEXACTO** | Cuenta el momento en que **se aplica la penalización** (cuando alguien presenta la prueba), y solo si cae dentro del plazo de espera o de tránsito: `s.time >= e.from && s.time <= e.at` (`stake.js:158-162`, `:302-311`). Una doble firma denunciada después del plazo no alcanza a lo ya recogido. | «…la sufre también el stake que esté en espera de retirada o en tránsito desde ese nodo en el momento en que se presenta la prueba.» |
| 3.2 | l. 59 «recibe una décima parte de lo penalizado, con un tope de 1 token» · l. 40 «hasta 100 wallets distintas» | **CLASE** | Son constantes de las reglas (`stake.js:231`, `:25-26`), no del programa del nodo. La frase no dice que las fijan las reglas actuales (en l. 40 sí se dice de «1 token»). | «Según las reglas actuales, …» en las dos. |
| 3.3 | l. 19 «…recibe la parte de las comisiones de ese bloque que no se destruye. Nada más» | **INEXACTO** | También recibe la parte no destruida de los pagos por servicios (lo dice l. 96), y los nodos que responden a una comprobación de dominio se reparten su comisión (`domains.js:73-81`). | Quitar «Nada más:» y dejar «Quien mantiene un nodo **no** cobra, por mantenerlo, el rendimiento…». |
| 3.4 | l. 42-47 (cobrar, retirar, recoger) | **ENGAÑOSO** (omisión) | Para firmar cualquiera de esas operaciones hay que tener **libre** el caso peor de su comisión: con los ajustes por defecto, 0,0501 tokens (`ROOT_GAS_V3`, `params.js:69`; `kernel.js:463`), aunque luego se cobre ~0,001 (**ejecutado**: aportar stake costó 0,001243; cobrar, 0,000829). Quien aporta todo su saldo no puede ni cobrar ni retirar hasta que reciba más. | Añadir en «Manera 2»: «No aportes todo: para cobrar, retirar o recoger necesitas saldo libre que cubra el caso peor de la comisión, que es bastante más de lo que al final se cobra (ver *Cómo funciona*).» |
| 3.5 | l. 108-126 ejemplo con «3 %», «50 %», «5 %» | **CIFRA FIJA** | Son exactamente los valores por defecto de `rewardBps`, `burnPct` y `slashPct` (`params.js:94-98`). Aunque se avise de que son «supuestas», el lector las tomará por las reales, y dejarán de coincidir sin que nadie lo note. | Usar cifras que no coincidan con ningún valor por defecto (p. ej. 4 %, 40 %, 10 %), o calcular el ejemplo con marcadores. |
| 3.6 | l. 74 «A día de hoy, el autor cede tokens gratis a quien quiere probar la red, sin pedir nada a cambio.» | **CLASE** | Conducta del autor escrita como hecho. | «El autor se propone ceder…; es su intención para esta etapa.» |
| 3.7 | l. 56-58 (riesgo) y l. 25-30 | **ENGAÑOSO** (omisión menor) | Un nodo que no llega al mínimo no valida, y su stake **no rinde** (solo se emite para quien firmó, `kernel.js:399-415`), aunque sí vota. | Añadir en «Lo mínimo»: «Si el nodo al que aportas no reúne el mínimo, tu stake vota pero no rinde.» |
| 3.8 | l. 17 «deja de hacerlo si baja de él» | **INEXACTO** (menor) | Las reglas rechazan la retirada que dejaría la red sin validadores (`last_validator`, `stake.js:138`) y el núcleo conserva el conjunto anterior si no quedase ninguno (`kernel.js:204`). | «…y deja de hacerlo si baja de él (la red no permite quedarse sin ningún validador).» |

comprobado sin objeciones: 36 afirmaciones.

## 04 · Seguridad práctica

| # | Cita | Veredicto | Qué dice el código | Redacción propuesta |
| --- | --- | --- | --- | --- |
| 4.1 | l. 93 «**No pueden** enviar datos a servidores de fuera de la red.» | **FALSO** | `docs/adr/0009:81`. La CSP corta peticiones y cargas (`connect-src 'self'`), pero no la navegación, las ventanas nuevas (`allow-popups`) ni el envío de formularios (`allow-forms`, sin `form-action`): `src/node.js:33-34`. | «**No pueden** hacer peticiones a otros servidores ni cargar nada de fuera. Sí pueden abrir un enlace o una ventana hacia otra web, y con eso sacar lo que tú escribas en ellas: no escribas nunca tu contraseña ni tus palabras en una aplicación.» |
| 4.2 | l. 95 «te enseña qué aplicación lo pide» | **INEXACTO** | La ventana **no puede saber** quién la abrió; enseña a qué servicio **va** la operación (`root/app.js:269-276`). `wc.request` admite `opts.service` (`src/client.js:143-147`): la app A puede pedirte firmar (y pagar) una operación de la app B. La página 22 (l. 81) lo dice bien. | «te enseña **a qué aplicación va** la operación (no cuál la ha pedido), qué operación, con qué datos y cuánto pagas». |
| 4.3 | l. 43 «La web la pide para entrar en una wallet y para firmar» | **INEXACTO** | Desbloqueada, la web de la red firma sin volver a pedirla (`flows.js:84-96`); la sesión, clave incluida, vive en `sessionStorage` y se renueva con cada uso (`vault.js:155-167`). Solo la ventana que abren las apps la pide en cada firma (`app.js:306`, `:327`). | «La web la pide para entrar en una wallet. Una vez dentro, las operaciones que hagas en la web de la red se firman sin volver a pedirla, hasta que la bloquees, cierres la pestaña o pasen 15 minutos sin usarla. Si te apartas del ordenador, bloquéala.» |
| 4.4 | l. 86 «Antes de cada firma la web enseña un resumen» | **FALSO** | Sin resumen: cobrar (`flows.js:816-821`), recoger (`:822`), rechazar o retirar una oferta (`:877-878`), alquilar o apuntar un nombre (`:544-549`), renovación automática (`:832`, `:844`), liberar (`:867`), votar una propuesta corriente (`:860-865`). | «Los envíos, las cesiones, aportar o retirar stake y publicar enseñan un resumen antes de firmar. Otras acciones (cobrar, recoger, alquilar un nombre, un voto corriente) se firman al pulsar el botón.» |
| 4.5 | l. 25 «con las 24 palabras recuperas todas tus cuentas» · l. 59 | **INEXACTO** | Recupera la primera siempre y las siguientes **mientras tengan actividad**, parando en la primera sin saldo, operaciones ni stake, con un máximo de 20 (`vault.js:84-98`, `flows.js:147`). Una cuenta sin usar, o detrás de una sin usar, no vuelve sola. | «…recuperas la primera cuenta y las siguientes que hayas usado. Si falta alguna, se vuelve a crear con **Nueva cuenta**: sale la misma.» |
| 4.6 | l. 80 «Si tu Ledger usa las mismas 24 palabras…, las cuentas son las mismas.» | **NO DEMOSTRABLE** | Mismo esquema por diseño (`root/hd.js:1-3`, `ledger/README.md:13`), pero `PENDIENTES.md:108` lo lista como **sin probar en hardware**. | «Por diseño…, deberían ser las mismas; no se ha comprobado en un aparato real.» |
| 4.7 | l. 69 «el aparato enseña en su propia pantalla qué va a firmar» · l. 71 «tiene que coincidir exactamente o el aparato no firma» | **ENGAÑOSO** | Operaciones de **apps** con texto que la pantalla no dibuja se firman **a ciegas**: el aparato enseña solo una huella (`root/ledger.js:353-383`; `es.js:2128-2129`; `PENDIENTES.md:116`). Y el aparato no «coincide» con nada: enseña lo que firma, y quien compara y rechaza eres tú. | «…enseña lo que va a firmar. Excepción: una operación de una aplicación con tildes u otros símbolos se firma a ciegas (el aparato avisa y enseña solo una huella). Si lo que enseña no es lo que esperas, rechaza.» |
| 4.8 | l. 78 «…y en un único Nano S Plus físico (instalación, alta de una cuenta y un envío)» | **NO DEMOSTRABLE** (fuentes que se contradicen) | `PENDIENTES.md:102` dice eso, con la app 0.1.3. `ledger/README.md:9` dice «never on a physical device», y la versión que ofrece la web es la 0.1.4 (`ledger/README.md:41`). | Aclarar con el autor. Si vale lo de PENDIENTES: «…en un único aparato físico, con una versión anterior de la app». Y corregir el README del Ledger. |
| 4.9 | l. 60 «**Wallets → Copia de seguridad → Exportar copia cifrada**» | **INEXACTO** | No hay ningún menú «Wallets» (`root/index.html:16-20`). La página se llama **Tus wallets** (`es.js:443`) y se abre pulsando el recuadro de tu wallet, arriba. | «Pulsa tu wallet (arriba) para abrir **Tus wallets**; al final, **Copia de seguridad → Exportar copia cifrada**.» (también en 05 l. 88-89 y 20 l. 139) |
| 4.10 | l. 63 «Las cuentas de un Ledger no viajan en la copia» | **INEXACTO** (menor) | Sí van en el fichero (dirección y número, `vault.js:101-103`); lo que ocurre es que al importar se descartan (`vault.js:126`). | «Las cuentas de un Ledger no se recuperan de la copia:…» |

Sugerencia sin veredicto: en «Qué pasa si las pierdes» (l. 33) falta decir que, con la contraseña, la web las vuelve a
enseñar (**Ver mi frase de recuperación**, `es.js:469`; `flows.js:198-202`).

comprobado sin objeciones: 31 afirmaciones.

## 05 · Primeros pasos

| # | Cita | Veredicto | Qué dice el código | Redacción propuesta |
| --- | --- | --- | --- | --- |
| 5.1 | l. 18-20: 2. contraseña y sello · 3. frase · 4. comprobación | **FALSO** (orden) | `createFlow` (`flows.js:115-136`): 1/3 frase, 2/3 comprobación, 3/3 contraseña con el sello. | Reordenar: 2. **Tu frase de recuperación** · 3. **Comprobemos que las tienes** · 4. **Crea tu contraseña maestra** (con el sello) · 5. **Tu wallet está lista**. |
| 5.2 | l. 80 «La web te enseña qué porcentaje quedaría a favor… Confirma con **Firmar mi voto**.» | **INEXACTO** | Ese diálogo solo sale si el voto es decisivo o la propuesta es de las graves (borrado, parada, reglas, protocolo, cartera publicadora): `flows.js:858-864`. En las demás (ajustes, nombre del token, retiradas) el voto se firma al pulsar. | «En las propuestas de más alcance, o si tu voto es el que decide, la web te enseña antes… y confirmas con **Firmar mi voto**. En las demás, el voto se firma al pulsar.» |
| 5.3 | l. 82 «Votar no da tokens.» | **INEXACTO** | Ver 1.3. Y l. 84 habla justo de las retiradas, donde sí se reparte el depósito. | Igual que 1.3. |
| 5.4 | l. 58 «Deja siempre algo de saldo libre» · l. 46 «una comisión pequeña» · l. 36 (aceptar una oferta) | **ENGAÑOSO** (omisión) | Ver 3.4. Casos peores con los ajustes por defecto (**ejecutado**, `kernel.maxFee`): enviar 0,0251; stake, retirar, recoger, cobrar, cesiones 0,0501; proponer y votar 0,1501. Con 0,02 tokens libres un envío ni entra (**ejecutado**: `cannot_pay_fee`). La web deja aportar todo el saldo (`flows.js:704`). | «Deja saldo libre: para firmar una operación hay que tener el caso peor de su comisión, bastante mayor que lo que se cobra. La web lo indica como "máximo". Sin ese margen no podrás cobrar, votar, retirar ni aceptar una oferta.» Idealmente con un marcador calculado. |
| 5.5 | l. 32 «A día de hoy se consiguen pidiéndoselos a alguien… (el autor los cede gratis…) o colaborando como validador.» | **CLASE** | Intención del autor como hecho; y choca con 02 l. 84 (ver 2.6). | «El autor se propone cederlos gratis a quien quiera probar la red (es su intención, no una regla).» |
| 5.6 | l. 56 «Desde ese momento esos tokens votan y, mientras el nodo firme, rinden.» | **INEXACTO** | Rinden si el nodo **valida** (reúne el mínimo) y firma; ver 3.7. | «…y rinden mientras el nodo valide y firme.» |
| 5.7 | l. 42 «En **Cantidad**» · «el punto es el separador decimal» | **INEXACTO** (menor) | La etiqueta es «Cantidad (CRED)» (`es.js:554`). Coma y punto valen los dos como decimal (`state.js:35-41`): «1,000» también es 1. | «En **Cantidad (…)**… Ojo: no escribas separador de miles; tanto "1.000" como "1,000" se leen como 1.» |
| 5.8 | l. 88-89 «**Wallets → …**» | **INEXACTO** | Ver 4.9. | Ver 4.9. |

comprobado sin objeciones: 36 afirmaciones (58 nombres de botón y pantalla contrastados con `root/i18n/es.js`).

## 10 · Valores

| # | Cita | Veredicto | Qué dice el código | Redacción propuesta |
| --- | --- | --- | --- | --- |
| 10.1 | l. 72 «No se pueden crear tokens falsos ni quitárselos a nadie… Ni quien tiene más stake, ni todos juntos.» · l. 95 «Quien reúna una mayoría… no puede quedarse con nada.» | **FALSO** | Ver 1.1 (ejecutado). El título «Lo que ninguna votación puede tocar» solo es cierto de la retirada, el borrado y la parada, y del pasado del libro. | Título: «Lo que retirar y borrar no pueden tocar». Texto: «Ninguno de estos mecanismos alcanza a las cuentas… Otra cosa son las reglas mismas: se cambian con más de dos tercios, y unas reglas nuevas pueden cambiar cualquier cosa hacia delante. Por eso importa tanto cómo está repartido el stake.» |
| 10.2 | l. 53 «Una retirada se puede deshacer con otra votación.» · l. 54 «Retirar no toca las cuentas.» · l. 94 | **ENGAÑOSO** | Retirar un **nombre** se lo quita a quien lo tenía (`governance.js:273`), que pierde lo que pagó por él; «volver a mostrarlo» solo permite alquilarlo de nuevo. **Ejecutado:** tras retirar y deshacer, el registro del nombre sigue sin existir. | Añadir: «Excepción: un nombre retirado se le quita a quien lo tenía. Deshacer la retirada lo deja libre para alquilarlo otra vez, no se lo devuelve.» |
| 10.3 | l. 64 «solo se admiten operaciones de gobierno» | **INEXACTO** | También la denuncia de doble firma (`kernel.js:490`). | «…solo se admiten operaciones de gobierno y denuncias de doble firma.» |
| 10.4 | l. 47 «se reparte entre los primeros que voten» | **INEXACTO** (menor) | Entre los primeros 20 que votaron y tienen stake, en proporción a su stake (`governance.js:57`, `:158-172`). Quien pide la retirada teniendo stake vota al proponer y cuenta como primer votante: **ejecutado**, recuperó su propio depósito. | «…entre los primeros veinte que voten, según su stake (reglas actuales).» |

Sugerencia: l. 64 «un tiempo proporcional a lo que duró» es el ajuste `haltCooldownFactor`; puede llevar
`{{param:haltCooldownFactor}}` («ahora mismo, … veces lo que duró»).

comprobado sin objeciones: 27 afirmaciones.

## 11 · Cómo funciona

| # | Cita | Veredicto | Qué dice el código | Redacción propuesta |
| --- | --- | --- | --- | --- |
| 11.1 | l. 63 «Toda operación paga una comisión» | **INEXACTO** | Desde la versión 3, una denuncia de doble firma válida y no presentada antes no paga (`kernel.js:266-278`, `:461-462`, `:541`). | «…salvo la denuncia válida de una doble firma, que es gratis.» |
| 11.2 | l. 77 «5, más una por cada carácter de la clave y del valor» | **INEXACTO** (incoherente con 21 l. 195) | `spend(K.GAS_CALL + full.length + value.length)` con `full = "<almacén>/<clave>"` y el valor ya en JSON (`vm.js:118-122`). **Ejecutado:** `db.set('ab','cd')` = 37. | Copiar la fila de 21: «…de la clave completa (con el identificador del almacén) y del valor escrito como JSON». Y añadir la fila de búsquedas en texto, que aquí falta. |
| 11.3 | l. 108 «Estos pagos se reparten igual que una comisión» | **INEXACTO** | No vale para la última fila de la tabla: la comprobación de dominio va a los nodos que responden (`domains.js:73-81`), como dice la propia fila. | «Los alquileres se reparten igual que una comisión…» |
| 11.4 | l. 39 «quien controle más de un tercio del stake puede detener la red» | **INEXACTO** | Basta **un tercio justo** (hace falta *más* de 2/3 para confirmar, `consensus.js:233`), y quien puede es quien **opera** nodos con ese stake de validadores, no quien lo aportó. | «…quien opere validadores que sumen un tercio o más del stake que valida puede detenerla». |
| 11.5 | l. 155 «A día de hoy, con el stake concentrado, eso es lo que ocurre con las propuestas del autor.» | **NO DEMOSTRABLE** | Estado de la red en marcha. | «Mientras una sola persona tenga esa mayoría (cómo está hoy se ve en **Red**), eso es lo que ocurre con sus propuestas.» |
| 11.6 | l. 154 «el cambio entra en vigor en ese mismo bloque» | **INEXACTO** (menor) | Una versión de protocolo aprobada no rige hasta su bloque y su hora (`governance.js:238`); la página lo explica en l. 173. | «…(salvo una versión de protocolo, que espera a su bloque).» |
| 11.7 | l. 184 «de 0 a 720; si no se indica, 0» | **CLASE** (menor) | Constante de las reglas (`governance.js:205-212`), sin decirlo. | «(según las reglas actuales, de 0 a 720…)» |

comprobado sin objeciones: 64 afirmaciones.

## 12 · Ser validador

| # | Cita | Veredicto | Qué dice el código | Redacción propuesta |
| --- | --- | --- | --- | --- |
| 12.1 | l. 28 «(denunciar una doble firma, anotar la comprobación de un dominio) y paga sus comisiones» | **INEXACTO** | La denuncia es gratis (ver 11.1); la anotación de dominio sí paga (`src/node.js:766-769`). | «…anotar la comprobación de un dominio, que paga comisión. (Denunciar una doble firma es gratis.)» |
| 12.2 | l. 84 «A día de hoy la red es pequeña…» · l. 26 «a día de hoy, solo se consigue porque alguien te la cede» | **NO DEMOSTRABLE** (menor) | Estado de la red; bien enmarcado como fase, pero sin fecha. | Poner la fecha de redacción, o remitir a **Red**. |

comprobado sin objeciones: 27 afirmaciones.

## 13 · Reparto y gobierno

| # | Cita | Veredicto | Qué dice el código | Redacción propuesta |
| --- | --- | --- | --- | --- |
| 13.1 | l. 17 «Más de 1/3 · Bloquear» · l. 94 «Mientras conserve más de 1/3» | **INEXACTO** (incoherente con 11 l. 156) | Se bloquea con **un tercio o más**: aprobar exige `yes*3 > total*2` y se rechaza con `no*3 >= total` (`governance.js:336-337`). | «Un tercio o más.» |
| 13.2 | l. 17 «si tu stake está en validadores, detener la confirmación de bloques dejando de firmar» · l. 13 «Todas se miden sobre el stake total de la red» | **INEXACTO** | Firma la clave del **nodo**, no quien aporta el stake; y el umbral del consenso es sobre el stake de los validadores (`kernel.js:207`, `:249-262`), no sobre todo el stake. | «Y quien **opera** validadores que sumen un tercio o más del stake que valida puede detener la confirmación de bloques.» |
| 13.3 | l. 85 «Una cesión aceptada no se puede revocar. Ni quien cedió ni la red pueden recuperarla.» | **ENGAÑOSO** | Ver 2.1. Aquí pesa más: se presenta como lo que hace del traspaso «más que una promesa», en la misma página que explica que hoy el autor decide solo. | «Con las reglas actuales… Mientras alguien reúna más de dos tercios puede cambiar esas reglas; la garantía plena llega cuando nadie los tiene.» |
| 13.4 | l. 32 «la propuesta del autor para los 100 millones iniciales» · l. 102 «Mientras siga siendo del autor» | **NO DEMOSTRABLE** | Ver 2.2. Que exista hoy una cartera publicadora y sea del autor es estado de la red (`status.publisher`). | Ver 2.2. «Quién es hoy la cartera publicadora se ve en **Red → Gobierno**.» |

comprobado sin objeciones: 22 afirmaciones (tabla y cuentas del 75 % y 70,6 % coinciden con `README.md:459-473`).

## 14 · Seguridad del proyecto

| # | Cita | Veredicto | Qué dice el código | Redacción propuesta |
| --- | --- | --- | --- | --- |
| 14.1 | l. 38 «Los fallos se agrupan en unas pocas familias: [cinco]» | **INEXACTO** | `docs/seguridad-lecciones.md` tiene siete: faltan «estado recortado a posteriori» (l. 86) y «avisar en vez de impedir» (l. 97); la quinta citada es la 7 (l. 246). | «…en siete familias; entre ellas:…» o listar las siete. |
| 14.2 | l. 36 «La 15 encontró tres problemas graves en las herramientas del operador» | **INEXACTO** | Dos en las herramientas del operador (l. 676, 692) y uno en la orden de instalación del Ledger, que afectaba al ordenador del **usuario** (l. 707). | «…tres problemas graves: dos en las herramientas del operador y uno en la instalación del Ledger…» |
| 14.3 | l. 22 (qué es grave) y l. 35 | **ENGAÑOSO** (omisión) | `COMO_PROBAR_SEGURIDAD.md:50`: lo que «exige mayoría de stake es medio o menor». Las rondas no prueban qué puede hacer quien tiene la mayoría, y hoy la tiene una persona. | Añadir en «Qué no garantiza»: «Las rondas buscan lo que puede hacer alguien **sin** mayoría de stake. Lo que puede hacer quien la tiene (cambiar las reglas) no es un fallo: es el diseño.» |

comprobado sin objeciones: 19 afirmaciones.

## 20 · Desarrolladores: el modelo

| # | Cita | Veredicto | Qué dice el código | Redacción propuesta |
| --- | --- | --- | --- | --- |
| 20.1 | l. 38 «nadie puede modificar la lógica que ejecutan los validadores» | **ENGAÑOSO** | Quien la publicó sí: con una versión nueva (`apps.js:9-15`), incluso entre la firma y la ejecución (lo dice 21 l. 255). | «…nadie salvo quien la publicó, y solo publicando una versión nueva, que queda a la vista.» |
| 20.2 | l. 33 «(en una red local, uno o dos segundos)» | **NO DEMOSTRABLE** | No medido en esta revisión; no hay prueba con ese enunciado. | Quitar la cifra o citar la medida. |
| 20.3 | l. 139 «**Wallets → Añadir con clave privada**» | **INEXACTO** | Ver 4.9 (el botón sí se llama así, `es.js:464`). | Ver 4.9. |

comprobado sin objeciones: 28 afirmaciones.

## 21 · La lógica

| # | Cita | Veredicto | Qué dice el código | Redacción propuesta |
| --- | --- | --- | --- | --- |
| 21.1 | l. 27 «Una función flecha exportada o una `export async function` no se reconocen como operaciones.» · l. 33 «No hay `import`.» | **ENGAÑOSO** | **Ejecutado:** con cualquiera de ellas en el fichero (también `export default`, `import …` o un `export function` con sangría) el zip se publica y **todas** las operaciones fallan con `unsupported keyword: export` (`expecting '('` con `import`). `vm.js:203` solo quita el `export` de `export function` al principio de línea; `exportsOf` (`vm.js:43-45`) no avisa. | «El único `export` admitido es `export function nombre(…)` al principio de una línea. Cualquier otro (`export const`, `export async function`, `export default`), un `export function` con sangría o un `import` hacen que **todas** las operaciones de la aplicación fallen, aunque publicarla no dé error. Prueba siempre una operación tras publicar.» |
| 21.2 | l. 181 «el validador que propone el bloque puede influir en ella» | **ENGAÑOSO** | La semilla es `sha256(bloque anterior + huella de la operación)` (`kernel.js:506`). **Quien firma** conoce las dos cosas antes de enviar (en una red en reposo el bloque anterior no cambia) y puede probar variantes hasta que le salga el resultado que quiere. Es peor que lo que dice la frase. | «…y **quien envía la operación puede calcular el resultado de antemano** y elegir cuándo y cómo enviarla; quien propone el bloque puede además retrasarla.» |
| 21.3 | l. 227 «Quien la envió recibe `too_slow`.» | **INEXACTO** | La operación lenta se descarta al proponer (`kernel.js:517-521`, `consensus.js:92`) y nadie avisa a quien espera (`node.js:325`): a los 20 s recibe `{ hash, pending: true }`. `too_slow` lo reciben las **siguientes** operaciones de esa app en ese nodo (`node.js:373`). | «Esa operación no llega a confirmarse (quien la envió recibe `pending`), y las siguientes de tu aplicación reciben `too_slow` en ese nodo durante unos minutos.» |
| 21.4 | l. 223 «El intérprete rechaza una reserva suelta de más de 1 MB…» (con 22 l. 301) | **INEXACTO** | **Ejecutado:** una reserva de 2 MB falla con el texto `out of memory` (del motor), no con `out_of_memory`, que solo sale si el motor crece por encima de 64 MB (`vmworker.js:63`). | Decir los dos textos: «falla con `out of memory` (una reserva de más de 1 MB) o con `out_of_memory` (el motor pasa de 64 MB)». |
| 21.5 | l. 110 «hasta 8 aplicaciones por almacén y 8 almacenes por aplicación» | **CLASE** (menor) | Constantes de las reglas (`apps.js:27`, `:32`), no del programa. | «(según las reglas actuales, hasta 8…)» |

comprobado sin objeciones: 61 afirmaciones.

## 22 · La web, la firma y la API

| # | Cita | Veredicto | Qué dice el código | Redacción propuesta |
| --- | --- | --- | --- | --- |
| 22.1 | l. 13 «No puede cargar scripts, fuentes ni imágenes de otros servidores, ni enviar datos fuera.» | **FALSO** (la última parte) | Ver 4.1. | «…ni hacer peticiones a otros servidores. Sí puede enlazar o abrir otra web (y pasarle datos en la dirección).» |
| 22.2 | l. 285 «`bad_tx` · …o lleva campos que no son suyos» | **INEXACTO** | El nodo los **descarta** al recibirla (`cleanTx`, `crypto.js:80`; `node.js:369`); solo invalida dentro de un bloque (`kernel.js:444`). | «`bad_tx` · La operación está mal formada (los campos que no son suyos se descartan).» |
| 22.3 | l. 281-293 tabla de errores al enviar | **INEXACTO** (incompleta) | Faltan `blob_too_big` y `blob_mismatch` (`node.js:378`, `:395-396`), `bad_json` (`:1112`) y `hidden` con HTTP 451 al leer el almacén de una app retirada (`:952`). | Añadirlos. |
| 22.4 | l. 301 «`out_of_memory` · Usó demasiada memoria.» · l. 291 «`too_slow`» | **INEXACTO** | Ver 21.4 y 21.3. | Ver 21.4 y 21.3. |
| 22.5 | l. 220 «`{ value }`, o `{ value: null }` si no existe» | **INEXACTO** (menor) | Una entrada retirada devuelve `{ value: null, hidden: true }` (`node.js:955`). | Añadirlo. |

comprobado sin objeciones: 72 afirmaciones (las 17 rutas de la API, la forma de la firma y todas las llamadas de
`wc.*` existen tal cual).

## 23 · Ejemplo y buenas prácticas

| # | Cita | Veredicto | Qué dice el código | Redacción propuesta |
| --- | --- | --- | --- | --- |
| 23.1 | l. 152 «**`no_method`.** …o su nombre no empieza por minúscula.» | **FALSO** | **Ejecutado:** un método que no empieza por minúscula (o empieza por `_`) no pasa de la puerta del nodo: `bad_tx`, sin recibo (`params.js:132`, `node.js:370`). | «Si el nombre no empieza por minúscula, el nodo rechaza la operación con `bad_tx`.» |
| 23.2 | l. 152 «…es `async`…» | **ENGAÑOSO** | Ver 21.1: esa da `no_method`, y las demás de la app fallan con `unsupported keyword: export`. | Añadir una entrada: «**Todas las operaciones fallan con `unsupported keyword: export`.** Hay en la lógica un `export` que no es `export function` al principio de línea.» |
| 23.3 | l. 188 «Quien propone el bloque puede influir en el resultado.» | **ENGAÑOSO** | Ver 21.2. | «Quien firma puede calcular el resultado antes de enviar.» |

comprobado sin objeciones: 29 afirmaciones (`logic.js`, `index.html` y `app.json` son idénticos a `examples/guestbook`).

## `llms.txt`

| # | Cita | Veredicto | Qué dice el código | Redacción propuesta |
| --- | --- | --- | --- | --- |
| L.1 | l. 167 «No external scripts, fonts, images or requests.» | **FALSO** (como garantía) | Ver 4.1. | «…or fetch/XHR requests. Navigation, popups and form posts to other sites are NOT blocked.» |
| L.2 | l. 72-73 «…are NOT operations.» | **ENGAÑOSO** | Ver 21.1 (ejecutado). | «…are not operations AND BREAK THE WHOLE LOGIC: every call fails with `unsupported keyword: export`. Deploy does not detect it. Same for `import` and for an indented `export function`.» |
| L.3 | l. 108 «(the proposer can influence it)» | **ENGAÑOSO** | Ver 21.2. `ctx.seed = sha256(prevBlockHash + txHash)`. | «…the SENDER can compute it before sending; never use it where value is at stake.» |
| L.4 | l. 131 «a single allocation over 1 MB is refused» · l. 258 lista de errores | **INEXACTO** | Ver 21.4: el error es el texto `out of memory`. | Añadirlo a la lista. |
| L.5 | l. 250 «No other fields are allowed.» | **INEXACTO** | Ver 22.2. | «Other fields are dropped by the node (and make a block invalid).» |
| L.6 | l. 133-134 «…(`too_slow`)» | **INEXACTO** (menor) | Ver 21.3. | Ver 21.3. |

comprobado sin objeciones: 97 afirmaciones (identificadores, contabilidad del cómputo, firmas de la librería, tabla
de operaciones del root, lista de nombres reservados y CSP coinciden con el código; no contiene valores de ajustes).

---

## Coherencia entre páginas

| Tema | Dónde | Qué pasa |
| --- | --- | --- |
| Orden al crear la wallet | 04 l. 21 ↔ 05 l. 18-20 | 04 bien, 05 mal (5.1). |
| «Votar no da tokens» | 01 l. 77, 05 l. 82 ↔ 03 l. 90, 10 l. 47 | Las dos últimas explican el reparto del depósito (1.3). |
| Qué puede una mayoría | 01 l. 89, 10 l. 72 ↔ 02 l. 37 | «Ninguna votación puede…» frente a «puede cambiar cualquier regla» (1.1). |
| Coste de `db.set` | 11 l. 77 ↔ 21 l. 195 | 21 es la exacta (11.2). |
| Umbral para bloquear | 13 l. 17 y l. 94 («más de 1/3») ↔ 11 l. 156 («un tercio o más») | Vale «un tercio o más» (13.1). |
| Qué enseña la ventana de firma | 04 l. 95 («quién lo pide») ↔ 22 l. 81 («a qué aplicación va») | Vale 22 (4.2). |
| Cambiar de nodo de entrada | 01 l. 33 («sigues donde estabas») ↔ 04 l. 53 | Vale 04 (1.4). |
| A cambio de qué se dan tokens | 02 l. 84 («de ninguna otra cosa») ↔ 05 l. 32 («colaborando como validador») | Unificar (2.6). |
| «El token no tiene precio» | 01 l. 110, 02 l. 21, 03 l. 38, 12 l. 38 ↔ 02 l. 84-86 | Solo 02 l. 84 lo trata como intención «a día de hoy» (1.7). |
| Cuándo se pide la contraseña | 04 l. 43 ↔ 22 l. 82 | 22 habla de la ventana de las apps, donde sí se pide siempre (4.3). |

## Marcadores

Todos los nombres existen en `src/params.js` (`META`, l. 90-118) con la unidad indicada. **No hay en el repositorio
ningún código que sustituya `{{…}}`**: no se ha podido ver cómo queda una página servida. La lectura con el valor por
defecto se ha hecho a mano.

| Marcador | Parámetro | Unidad real | Valor por defecto | Se leería |
| --- | --- | --- | --- | --- |
| `{{param:burnPct}}` (×4) | `burnPct` | % entero | 50 | «el 50 %» |
| `{{param:slashPct}}` (×3) | `slashPct` | % entero | 5 | «el 5 %» |
| `{{param:proposeShare}}` | `proposeShare` | % entero | 10 | «el 10 %» |
| `{{pct:rewardBps}}` (×3) | `rewardBps` | puntos básicos | 300 | «3 % al año» |
| `{{param:unstakeDays}}` (×2) | `unstakeDays` | días | 7 | «7 días» |
| `{{param:voteDays}}` (×5) | `voteDays` | días | 7 | «7 días» |
| `{{param:flagDays}}` (×3) | `flagDays` | días | 3 | «3 días» |
| `{{param:rewardMaxDays}}` | `rewardMaxDays` | días | 30 | «30 días» |
| `{{param:idleBlocks}}` | `idleBlocks` | bloques | 20 | «tras 20 bloques seguidos» |
| `{{param:idleHours}}` | `idleHours` | horas | 2 | «y 2 horas» |
| `{{param:haltHours}}` (×2) | `haltHours` | horas | 2 | «2 horas» |
| `{{param:haltExtendHours}}` (×2) | `haltExtendHours` | horas | 24 | «24 horas más» |
| `{{param:maxValidators}}` (×2) | `maxValidators` | nodos | 50 | «(ahora mismo, 50)» |
| `{{param:gasLimit}}` (×2) | `gasLimit` | unidades de cómputo | 5.000 | «5.000 unidades» |
| `{{param:maxZipKb}}` (×3) | `maxZipKb` | KB | 10.240 | «10.240 KB» |
| `{{tokens:minStake}}` (×4) | `minStake` | unidades mínimas | 10.000.000.000 | «10.000 CRED» |
| `{{tokens:baseFee}}` (×2) | `baseFee` | unidades mínimas | 100 | «0,0001 CRED» |
| `{{tokens:gasPrice}}` (×2) | `gasPrice` | unidades por unidad de cómputo | 1 | «0,000001 CRED» |
| `{{tokens:reportDeposit}}` | `reportDeposit` | unidades mínimas | 1.000.000 | «1 CRED» |
| `{{tokens:domainCheckFee}}` (×2) | `domainCheckFee` | unidades mínimas | 100.000 | «0,1 CRED» |
| `{{tokens:storagePerKb}}` (×2) | `storagePerKb` | unidades por KB | 1.000 | «0,001 CRED por cada KB» |
| `{{tokens:storeCreate}}` (×2) | `storeCreate` | unidades mínimas | 50.000 | «0,05 CRED» |
| `{{tokens:nameShort}}` (×2) | `nameShort` | unidades por día | 1.000.000 | «1 CRED» |
| `{{tokens:nameMid}}` (×2) | `nameMid` | unidades por día | 100.000 | «0,1 CRED» |
| `{{tokens:nameLong}}` (×2) | `nameLong` | unidades por día | 10.000 | «0,01 CRED» |
| `{{tokens:domainDay}}` (×2) | `domainDay` | unidades por día | 50.000 | «0,05 CRED» |
| `{{token:name}}`, `{{token:symbol}}` (×2 cada uno) | `root/token` | texto | Crédito, CRED | «**Crédito**… **CRED**» |

Observaciones:

- `{{pct:…}}` no estaba en el encargo: lo añadió el redactor (lo dice `FUENTES.md`). Hay que implementarlo o cambiarlo.
- Frases que dejan de ser ciertas con valores que una votación puede poner: `unstakeDays = 0` (mínimo admitido): con 0
  no hay espera ni «Recoger» (`stake.js:145-150`), y 03 l. 44-49 y 05 l. 60 lo dan por hecho; `rewardBps = 0`: no se
  crea ningún token (`kernel.js:393`) y 03 §2 diría «0 % al año»; con valor 1, «1 días» y «1 horas».
- No hay marcadores dentro de bloques de código.
- Ajuste sin marcador: `haltCooldownFactor` (10 l. 64, descrito sin cifra; correcto, pero puede llevarlo).
- El valor por defecto de `unstakeDays` es 7 en `src/params.js:99` y 3 en `root/logic/system.js:23` (redes antiguas
  que lo incorporan después) y en los `?? 3` de la web. No afecta a las páginas (usan marcador), sí a quien escriba
  «por defecto».
- Cifras fijas buscadas a la inversa: la única que coincide con valores por defecto es el ejemplo de 03 (3.5). Las
  demás son constantes del núcleo (bien presentadas como «lo fija el programa») o de las reglas; estas últimas sin
  la etiqueta «reglas actuales» en 3.2, 10.4, 11.7 y 21.5.

## Intención del autor (clase c)

- Nunca aparece «no soy abogado». No hay promesas sobre el valor futuro del token (02 l. 84 lo niega expresamente).
- Presentado como hecho y debe ser intención: 2.3, 3.6, 5.5, 1.7.
- Estado de la red en marcha escrito como hecho, sin fecha ni marcador: 1.6, 11.5, 12.2, 13.4.
- El presupuesto 60/20/10/5/3/2 coincide con el README, pero el README lo ofrece a cualquier fundador; que sea el
  plan del autor para esta red no consta en el repositorio (2.2, 13.4).
- Contacto: `https://github.com/oegea/webchain` consta en `README.md:38`; `imoriol@duck.com` solo consta en
  `docs/legal/declaracion-operador-es.txt`.

## Sobre `FUENTES.md`

- «Ninguna votación puede crear tokens ni alterar lo contable» cita `kernel.js` l. 22-37 y 570-599 y `governance.js`
  l. 38-43: esas líneas prueban que **el borrado** no alcanza a lo contable. No dicen nada del `upgrade`.
- «Votar no da tokens» cita que no hay emisión en `cast`; no mira `settle` (`governance.js:158-172`).

## Qué se ejecutó

Guion: `/private/tmp/claude-501/-Users-oriolegea-Development-webchain/d562f67b-c088-4b85-a07c-44d1a868f53d/scratchpad/rev-hechos/run.mjs`
(resultado en `resultado.json`, misma carpeta). Monta un núcleo en proceso como `test/root.js` (un validador,
ajustes por defecto, versión de protocolo 3), extrae los bloques de código **tal cual** de los `.md` y los publica
y llama como operaciones firmadas. Sin nodos, sin puertos, sin escribir en el repositorio.

**Ejecutados contra el núcleo real:**

- 20: `logic.js` del contador (`add`, aceptado y rechazado).
- 21: `post`; el club (`join` con pago justo, corto, de más y sin pago: el pago rechazado no se hace y la comisión
  sí se cobra); `rename` (migración); los fragmentos sueltos (leer `root`, clave por wallet, `ctx.owner`,
  `fail` con código y con texto de 400 caracteres); y cada límite de la página: 65 avisos, `emit('move')`, resultado
  de 17 KB, valor de 70 KB, clave de 257, bucle infinito, promesa, escribir en `root`, `pay` sin saldo, 40 niveles,
  reloj y azar, `ctx` de solo lectura, ausencia de `fetch`/`setTimeout`/`require`, orden de unión de `logic/`,
  estado global entre operaciones, y las cifras de cómputo (`db.set`, `emit`, lecturas, función vacía = 250).
- 23 y `llms.txt`: `sign` del libro de visitas; `join` y `post` del club; `post`.
- Comparación byte a byte: 23 ↔ `examples/guestbook`; `llms.txt` ↔ `examples/guestbook` y `examples/club`
  (iguales salvo comentarios); 20, 21 y 22 ↔ `root/dev-examples.js` (`LOGIC.counter`, `LOGIC.post`, `CODE.migrate`,
  `read`, `write`, `account`, `node`, `cli`, `domain`, `curl`: idénticos).
- Afirmaciones: comisión y caso peor por tipo de operación; rendimiento de un día; mínimo por aportación; `upgrade`
  que emite y que quita saldo; retirar un nombre y deshacerlo; reparto del depósito; petición y borrado sin stake;
  operación durante una parada (`halted`, cobra la comisión base).

**Solo leídos, no ejecutados:** todo el HTML y el JavaScript de página (20, 22, 23, `llms.txt`): `wc.get`, `wc.list`,
`wc.request`, `wc.account`, `wc.status`, la ventana de firma y los códigos `popup_blocked`, `cancelled`,
`not_signed`, `root_not_allowed` se han contrastado con `src/client.js` y `root/app.js`, no en un navegador. El
fragmento de Node (`wc.connect(...).call`) y las órdenes de terminal y `curl` se han contrastado con
`src/client.js`, `bin/webchain.js` y `src/node.js`, sin lanzarlos.

## Lo que NO se ha podido comprobar

- **La red en marcha**: quién tiene el stake, cuántos tokens nacieron, si hay cartera publicadora, si el autor cede
  tokens. Nada de eso está en el código.
- **La sustitución de marcadores**: no existe todavía.
- **El navegador**: aislamiento de las apps, bloqueo de ventanas, que el sello aparezca en cada petición de
  contraseña (leído en `flows.js`, no visto), la salida de datos por navegación (consta en el ADR 0009, no la he
  reproducido).
- **La API HTTP con un nodo real**: rutas y respuestas leídas en `src/node.js`; no se ha levantado ningún nodo.
- **Tiempos**: «uno o dos segundos», «en minutos», «un minuto» para crear la wallet.
- **Ledger**: nada en aparato ni en emulador; solo lectura de `root/ledger*.js`, `ledger/README.md` y `PENDIENTES.md`
  (que se contradicen, ver 4.8).
- **`npm install -g github:oegea/webchain`** y que el repositorio público exista en esa dirección (no se ha salido a
  la red).
- **Actualización automática y HTTPS**: leído (`src/update.js`, `src/launcher.js`), no ejecutado.
- **El texto de las rondas**: se han contrastado titulares y recuentos con `docs/seguridad-lecciones.md`, no cada
  hallazgo. Nota: `CLAUDE.md` habla de «once rondas» y el documento registra dieciocho.
- Los recuentos «sin objeciones» son de afirmaciones distintas revisadas una a una, contadas a mano: tómense como
  aproximados.

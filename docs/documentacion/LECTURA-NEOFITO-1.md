# Lectura de neófito · ronda 1

Lectura hecha **sin mirar el código ni ningún otro fichero del repositorio**: solo `root/docs/es/01`–`05`, `10`–`14` y, al
final y solo por estructura, `20`–`23`. Las citas van con página y línea (`03:L37`). Los marcadores `{{…}}` se han leído
como «un número».

Las propuestas de redacción que afirman algo sobre el funcionamiento llevan la marca **(a verificar)**: están escritas
por alguien que no sabe cómo funciona, a partir de lo que dicen las propias páginas. Si la frase propuesta es falsa, el
hallazgo sigue valiendo: es lo que el lector ha entendido.

## Resumen

- La documentación es, en conjunto, clara y poco habitual en su franqueza. Las páginas 03, 04, 13 y 14 se entienden casi
  a la primera.
- **La prueba de comprensión se supera en tres de cuatro preguntas y falla en la tercera** (quién decide y cómo
  cambia): con solo 01–03, el lector concluye que el presupuesto del autor (60 %) le deja por debajo de dos tercios. Es
  falso, y la corrección está en la página 13.
- Hay un hueco de razonamiento que ven los tres lectores: **si el token no tiene precio, ¿qué pierde quien hace trampa
  y para qué quiere nadie el rendimiento?** El texto da las piezas pero no cierra el argumento.
- Hay un hueco práctico que bloquea a cualquiera: **en ninguna página aparece la dirección web de un nodo**.
- Siete palabras tienen dos o más sentidos en el texto (`retirar`, `dirección`, `registro`, `cartera`/`wallet`,
  `cuenta`/`wallet`, `presupuesto`, `bloque`).

---

# A. Páginas 01–05, leídas por tres personas

## A.0 Términos: primera aparición y si ya estaban explicados

Vale para los tres lectores; la última columna dice a quién frena.

| Término | Primera aparición | ¿Explicado antes? | A quién frena |
| --- | --- | --- | --- |
| criptomoneda | 01:L3 «haber usado nunca una criptomoneda» | Nunca se define. Aceptable aquí. | Marta |
| servidor | 01:L47 «usuario y contraseña en un servidor» | **Nunca.** La página evita la palabra con cuidado en L9 («un ordenador concreto») y luego la usa tres veces (L47, L93, L112). | Marta |
| aplicación | 01:L37 «quién publicó qué aplicación» | **Nunca en 01–05.** La página empieza hablando de «página web» y pasa a «aplicación» sin decir que son lo mismo o en qué se diferencian. | Marta, Laia |
| firmar (sentido técnico) | 01:L17 «la firma una mayoría amplia» (analogía) | Se define en L51. Correcto. | — |
| bloque, cadena de bloques | 01:L37 | Se definen ahí mismo. Correcto. | — |
| tokens | 01:L43 «Enviar tokens a otra persona es una operación» | **No.** «Token» se define en L55, dos apartados después. | Marta |
| votar | 01:L37 «quién votó qué» | Se define en L75. Tolerable. | — |
| clave | 01:L47 | Se define ahí («una clave secreta que solo tienes tú»). En 04:L61 pasa a llamarse «clave privada» sin aviso. | Marta |
| «un cálculo» | 01:L47 «De esa clave sale, mediante un cálculo» | No, pero no hace falta. | — |
| comisión | 01:L59 | Se define ahí. Correcto. | — |
| destruir / quemar | 01:L86 «qué parte de cada comisión se destruye» | **No.** Por qué se destruye algo no se dice hasta 03:L92. «Quemar» aparece en el título de un enlace (02:L31) antes de 03. | Marta, Dani |
| stake | 01:L63 | Se define ahí. Correcto. | — |
| «pesa la opinión» | 01:L67 | ¿Opinión sobre qué? Validar y votar aún no se han presentado. | Marta |
| validar, validador | 01:L69 | Se define ahí. | — |
| «hace trampa» | 01:L73 «lo pierde en parte si hace trampa» | **No.** Qué trampa, hasta 03:L55. | Los tres |
| dos tercios | 01:L71 | Nunca se dice **por qué** dos tercios en 01–05. | Dani, Laia |
| prueba de participación | 01:L73 | Se define ahí, en una frase. Ver A.2. | Dani |
| reglas / programa / mecanismo / ajustes | 01:L77, L85–86 | Se presentan dos clases (mecanismo y ajustes); 02:L70 añade una tercera sin avisar («Son parte de las reglas, no ajustes»). Ver B.2. | Dani, Laia |
| cifrada | 01:L104 «se guarda cifrada en tu navegador» | No. Medio explicado en 04:L43. | Marta |
| código abierto | 01:L111 | Nunca. | Marta |
| extensión del navegador | 01:L99 | Nunca. | Marta |
| rendimiento, «rinden» | 02:L31 «(el rendimiento del stake)», 02:L60 «votan y rinden» | **No.** 01 no dice en ningún sitio que el stake produzca nada. Se usa en cuatro líneas de 02 y una decena de veces en 03 §1 antes de explicarse en 03 §2. | **Dani** |
| alquilar un nombre | 02:L11 | No. Se explica en 22 (página de programadores). | Marta |
| `webchain init`, «orden del programa» | 02:L25 | No. | Marta |
| wallet fundadora | 02:L25 | Se define ahí. | — |
| README | 02:L43 | Nunca. | Marta, Laia |
| «tramos anuales», «bloqueada» | 02:L47 (tabla) | **No.** La explicación está en el apartado siguiente y la razón, en su última frase (L74). | Los tres |
| proponer un bloque | 03:L19 «proponen los bloques por turnos» | **No.** 01 solo dijo que validar es «comprobar y firmar». Quién escribe el bloque no se había dicho. | Dani |
| doble firma | 03:L55 | Se define ahí. | — |
| «en tránsito» | 03:L51 | Se define ahí. | — |
| depósito / petición de retirada (de contenido) | 03:L90 | **No.** Se explica en 10. | Los tres |
| inflación | 03:L102 | Nunca. | Marta, Laia |
| cuenta (de wallet) | 04:L25 «todas tus cuentas» | **No.** No se dice qué relación hay entre cuenta, wallet y dirección. | Los tres |
| Ledger | 04:L23 «los aparatos Ledger» | No; se explica 40 líneas después (L67). | Marta |
| aplicaciones alojadas | 04:L51 | No. | Marta |
| HTTPS | 04:L77 | Nunca. | Marta |
| «dirección de un nodo» | 05:L11 | Se entiende, pero **no se da ninguna**. | Los tres |
| desplegar | 10:L17, L27 | No aparece en 01–05. | — |
| huella | 10:L58 «una huella matemática» | Nunca para el lector general. | Marta, Laia |
| consenso | No aparece en las páginas leídas. | — | — |

**Palabras con dos sentidos** (el fallo de vocabulario más dañino, porque el lector no sabe que no ha entendido):

| Palabra | Sentido 1 | Sentido 2 (y más) |
| --- | --- | --- |
| retirar / retirada | Sacar stake de un nodo (03:L44 «Retirar tiene un plazo») | Dejar de servir un contenido (01:L77, 02:L17, 03:L90 y L100 «petición de retirada»). En 03 conviven a 50 líneas. En 05, «**Retirar**» (botón de stake, L60) y «**Red → Retiradas**» (contenido, L84) están en la misma página. |
| dirección | La de la wallet (01:L47) | La web de un nodo (04:L53 «la dirección por la que entras», 04:L111, 05:L11). En 04, L84 dice «Comprueba la dirección antes de enviar» y L111 «Fijarte en la dirección de la barra del navegador». |
| registro | El libro (01:L35 «Registro compartido») | Logs (12:L30 «mirar registros»), «registro de firmas» (12:L45), «registro de pendientes» (11:L197), «registro de paquetes» (11:L196), «registro TXT» (22). |
| cartera / wallet | — | 11:L57 y L184 «cartera publicadora… nombra una wallet». Dos palabras para lo mismo. |
| cuenta / wallet | 01: wallet = una clave | 04: de 24 palabras salen «cuentas»; «tus wallets» en plural; el menú se llama **Wallets**. |
| presupuesto | El reparto de tokens del autor (02:L41) | El tope de cómputo de una operación (11:L114 «se queda sin presupuesto», 14:L38). |
| bloque | Página del libro (01:L37) | 04:L43 «solo ve un bloque ilegible». |
| red | El conjunto de nodos | 02:L49 «Reserva, como red de seguridad». |

---

## A.1 Marta, 58 años, administrativa

### 01 · Qué es webchain

**Lo que funciona.** «El problema de partida» (L9–11) se entiende entero y sin una sola palabra técnica. La comunidad de
vecinos (L17) es la mejor explicación de toda la documentación. «Leer no es una operación: leer no cambia nada, no se
anota y no cuesta nada» (L43) la tranquiliza. El buzón y la llave (L49) también.

**Dónde se pierde.**

- L37: «quién publicó qué aplicación». Hasta aquí todo iba de «páginas web». Nadie le ha dicho qué es una aplicación
  aquí. Falta una frase: «una aplicación es una página web que además guarda datos: un foro, una encuesta, una lista».
- L43: «Enviar tokens a otra persona». No sabe qué es un token; se lo dicen doce líneas más abajo.
- L47: «Aquí no hay usuario y contraseña en un servidor». No sabe qué es un servidor. La página lo había esquivado bien
  en L9.
- L57: «No es una moneda que alguien te venda: es una pieza del mecanismo, y sirve para dos cosas que vemos a
  continuación.» Sigue leyendo y encuentra cuatro apartados (Comisión, Stake, Validar, Votar). **No sabe cuáles son las
  dos cosas.** Tiene que volver atrás.
- L67: «la red necesita saber cuánto pesa la opinión de cada uno». ¿Opinión sobre qué? Aún no se ha dicho que se decida
  nada.
- L79–89, «Lo que lees aquí es "cómo es hoy"»: es el tramo más abstracto de la página y llega justo cuando acaba de
  tragar once definiciones. «No pesan lo mismo» (L83) no se entiende: ¿pesar como el stake? La frase «El programa de
  cada nodo rechaza cualquier copia del libro a la que le falte o le cambie algo de eso» (L89) hay que leerla dos veces.
- L95: «la red es "de muchos" en su construcción pero no todavía en su gobierno». Dos lecturas. Lo que quiere decir es:
  «los ordenadores son de varios, pero las decisiones las toma uno».
- L97–106, «Qué prometía "web3"»: no ha oído nunca «web3». El apartado contesta a una objeción que ella no tiene. Las
  cuatro decisiones (L103–106) sí le sirven; el párrafo histórico, no.
- L105: «Solo los necesitas para escribir.» Hasta ahora se decía «pedir una operación». ¿Escribir un comentario cuesta?

**La analogía de los vecinos: dónde deja de valer, y el texto no lo dice.** En una comunidad todos los vecinos firman;
aquí «no todos los nodos validan» (L71). Y en una comunidad Marta piensa en «un vecino, un voto»; aquí pesa lo que cada
uno ha puesto. Lo curioso es que la analogía **aguanta** si se estira bien: en una comunidad de propietarios el voto
pesa según el coeficiente de cada piso. El texto no lo aprovecha.

**La analogía del buzón** funciona. Le falta un matiz que el propio texto da 60 líneas después (L112): el buzón es de
cristal, cualquiera ve lo que hay dentro.

**Preguntas que se hace y no encuentra.**

- «¿Esto me cuesta dinero?» El texto dice «No hay nada que comprar» (L106) pero nunca la frase directa: no pagas euros
  en ningún momento.
- «Si no se compran, ¿cómo los consigo?» 01 no lo dice ni enlaza. La respuesta está en 03:L74 y 05:L32.
- «¿Para qué querría yo usar esto?» No hay un solo ejemplo de aplicación concreta en 01–05. Se habla de «publicar una
  aplicación» pero nunca de qué aplicaciones hay ni qué haría ella con una.
- «"Puede fallar, cambiar o reiniciarse, y lo guardado puede perderse" (L111): ¿también mis tokens?»

**Tono.** Respetuoso, sin condescendencia. «Mucha gente se quedó en la puerta, y con razón» (L99) le cae bien aunque no
sepa de qué puerta se habla.

### 02 · El token

**Lo que funciona.** «Hace dos trabajos, y el segundo es el importante» (L9): por fin sabe cuáles eran las dos cosas.
«Repartir tokens es repartir el gobierno» (L21) es memorable. «Nadie puede imponerte una restricción» (L65).

**Dónde se pierde.**

- L25: «se crea con una orden del programa (`webchain init`)». No sabe qué es una orden ni por qué se la enseñan.
- L27–29: el apartado se titula «Cuántos nacieron y a quién fueron» y **no lo contesta para esta red**. Dice lo que hace
  el programa «si no se le indica otra cosa» y que lo de hoy «no está escrito en este documento». Sale sin saber cuántos
  hay.
- L31: «(el rendimiento del stake)». Primera vez que oye que el stake rinde.
- Tabla L45–52: «Bloqueada por tramos anuales», «"Debe seguir en stake"», «"no transferible"», «con el mismo patrón»,
  «saldo de los nodos». Cinco expresiones sin explicar. La tabla va **antes** del apartado que las explica. Además las
  etiquetas no coinciden con las de después: «Debe seguir en stake» (L48) pasa a ser «Obligado a stake» (L61), y «no
  transferible» (L49) pasa a ser «No se puede transferir» (L60).
- L74: «Por eso el presupuesto habla de tramos anuales y no de un único plazo largo: lo bloqueado tampoco se puede
  ceder, y ceder es justo la manera de pasar el gobierno a otros.» Tres lecturas. Es la respuesta a una duda que le
  surgió treinta líneas antes.
- L80: «Para pedirlos basta con dar tu dirección». **¿A quién?** No hay nombre, correo ni botón. El contacto está al
  final de la página 05.

**Preguntas sin respuesta.** «¿Quién es el fundador, el mismo que el autor?» (se usan los dos nombres; nunca se dice
«el autor es el fundador de esta red»). «¿Cuántos tokens necesito para probar?»

### 03 · Cómo se obtienen

**Lo que funciona.** «Ninguna es comprarlos» (L11). La fianza (L32). «Retirar tiene un plazo», con sus dos pasos
numerados (L44–47). El ejemplo con números del final (L104–132) es lo mejor de la página; ojalá estuviera antes.

**Dónde se pierde.**

- El orden. La página dice «Hay tres maneras de llegar a tener tokens» y empieza por montar un nodo y por aportar un
  stake **que ya tienes**. La única manera que le sirve a quien no tiene nada es la tercera (L67). Lee 55 líneas
  pensando «pero yo no tengo ninguno».
- L19: «Nada más: quien mantiene un nodo **no** cobra, por mantenerlo, el rendimiento del stake que otros le han
  aportado.» Dos lecturas, y «rendimiento» sigue sin definirse.
- L55: «que es la manera de intentar partir la red en dos». ¿Y eso qué es? En términos del libro de actas: que haya dos
  páginas 57 distintas, cada una firmada, y nadie sepa cuál vale.
- L63: «tras {{param:idleBlocks}} bloques seguidos y {{param:idleHours}} horas». Con dos números ahí no sabe si son las
  dos condiciones o cualquiera de ellas, ni cuánto dura un bloque.
- L86: «Si la red pasa mucho tiempo sin bloques (cuando no hay operaciones no se producen), el tiempo que cuenta entre
  dos bloques tiene un tope». Dos lecturas.
- L90: «cuando alguien pide que se retire un contenido deja un depósito». Acaba de aprender que «retirar» es sacar el
  stake. No sabe qué es retirar un contenido ni quién lo pide.
- L102: «Por qué eso contiene la inflación». No sabe qué es la inflación de algo que no tiene precio.

**Preguntas sin respuesta.** «Si el nodo donde puse mis tokens se apaga para siempre, ¿los recupero?» El texto dice que
no rinden (L63) y que puede moverlos, pero no dice de forma expresa que retirar funciona aunque ese nodo esté apagado.
«¿Los 30 tokens del ejemplo son mucho o poco?» No hay ninguna referencia de para qué alcanzan.

### 04 · Seguridad práctica

**Lo que funciona.** Es la página que mejor le habla. «No existe "he olvidado mi contraseña"» (L16). «Nadie legítimo te
las pedirá nunca» (L37). El apartado «Qué hacer si algo va mal» (L115–122) responde justo lo que preguntaría.

**Dónde se pierde.**

- L25: «la cuenta 1, la cuenta 2, la cuenta 3». ¿Una cuenta es una wallet? ¿Tengo una wallet con varias cuentas o varias
  wallets? En 01 la wallet era «una clave». Aquí de un número salen «tantas claves como quieras».
- L33, «Qué pasa si las pierdes»: bien contestado. Le queda una duda: «¿puedo volver a verlas en la web para copiarlas
  otra vez?» No se dice.
- L43: «solo ve un bloque ilegible». «Bloque» ya significaba otra cosa.
- L53: «Las wallets viven en el navegador y en la dirección por la que entras. Si entras a la red por otro nodo (otra
  dirección web), ese navegador no tiene ahí tus wallets». Tres lecturas. Y contradice lo que entendió en 01:L31–33
  («si el nodo de Ana se apaga, entras por el de Luis y sigues donde estabas»). Sigues donde estabas, pero sin wallet
  hasta que la recuperas.
- L65–80, «Usar un Ledger»: quince líneas sobre un aparato que no tiene. Falta una frase que le dé permiso para
  saltárselo.
- L98: «Lo que la identifica de verdad es el código que aparece junto a él». ¿Qué código? ¿Con qué lo comparo?
- L110: «Entrar por un nodo de alguien en quien confíes, o por el tuyo propio.» No conoce a nadie que tenga uno.

### 05 · Primeros pasos

**Lo que funciona.** Los pasos numerados con los nombres de los botones. El aviso de «1.000» (L42). «Deja siempre algo
de saldo libre» (L58).

**Dónde se atasca.**

- **L11: «Abre en tu navegador la dirección de un nodo de la red.» ¿Cuál?** No hay ninguna en 01–05. Aquí se acaba su
  recorrido.
- No hay un paso «usar una aplicación». Se pasa de crear la wallet a enviar, aportar stake y votar. Lo primero que
  haría una persona normal (abrir una aplicación y escribir algo en ella) no está.
- L32: «pidiéndoselos a alguien que ya tenga (… el contacto está al final de esta página)». Al final hay un correo.
  ¿Qué escribo? ¿Cuántos pido?
- L42: «"1.000" se lee como 1». Pero toda la documentación escribe «1.000 tokens» y «100.000.000» con punto de millar
  (02:L27, 03:L110). La propia guía usa la notación contra la que avisa.
- L58: «algo de saldo libre». ¿Cuánto es algo?

---

## A.2 Dani, 34 años, desarrollador web (cree que el token es para especular)

Es el lector por el que existe esta documentación, así que aquí va lo más importante.

### 01 · Qué es webchain

**Lo que funciona.** La definición de stake por necesidad y no por jerga: «no puede contar personas (una persona puede
crear mil direcciones en un minuto). Cuenta stake» (L67). Es exactamente el argumento que le faltaba, y está dicho en
dos frases. «Leer no es una operación». La separación mecanismo / ajustes / intenciones (L85–87).

**Dónde no le llega.**

- **«Prueba de participación» se despacha en una frase** (L73): «participa en las decisiones quien ha puesto algo en
  juego, y lo pierde en parte si hace trampa». Dani viene de oír «staking = te dan un interés por dejar tus monedas».
  La frase no desmonta esa idea ni la menciona. Y deja dos huecos:
  1. **¿Qué trampa?** No se dice hasta 03:L55.
  2. **¿Qué se pierde, si el token no tiene precio?** L57 dice «No es una moneda»; L110 dice «no tiene precio». Entonces
     lo que se «pone en juego» no vale nada, y el freno no frena. El texto tiene la respuesta repartida (el token da
     voto y margen para usar la red: 03:L38) pero **nunca junta las dos cosas**. Para alguien que programa, este es el
     salto lógico que invalida todo lo demás.
- **01 no dice que el stake rinda.** El apartado Stake (L63–67) solo habla de respaldo y de peso. Dani, que ha oído que
  el staking «da un porcentaje», no encuentra el porcentaje y sospecha que se lo esconden. Aparece de pasada en 02:L31.
- **¿Por qué dos tercios?** (L71). No se explica en 01–05. La razón está en 11:L39, a medias.
- **¿Quién escribe el bloque?** L71 dice que validar es «comprobar que cada bloque nuevo cumple las reglas, y
  firmarlo». ¿Quién lo ha hecho? «Proponer» aparece en 03:L19 sin presentación.
- L85 pone como ejemplo de mecanismo «que hace falta más de dos tercios del stake para cambiar una regla. Lo fija el
  programa». L89: «Lo que **no** se puede cambiar así es el pasado: ninguna votación puede crear tokens falsos, quitarle
  tokens a alguien…». Y L85: el programa «solo cambia si quienes tienen stake aprueban, por votación, un programa
  nuevo». Dani junta las tres: **si una votación puede aprobar un programa nuevo, ¿qué impide que el programa nuevo
  quite tokens?** El texto afirma un imposible sin decir qué lo sostiene.
- «¿En qué se diferencia de Ethereum?» El apartado web3 (L97–106) solo compara la experiencia de uso. Lo que distingue
  al proyecto según estas páginas (aloja la web entera, el token no se vende, se puede retirar contenido) está ahí pero
  no se presenta como comparación. Tampoco hay una línea sobre «sin minería».

### 02 · El token

**Lo que funciona.** «Hace dos trabajos, y el segundo es el importante» (L9). «Los tokens que están sueltos en una
wallet, sin aportar, no votan» (L19). «Mientras una sola persona reúna más de dos tercios del stake…» (L37): sin
maquillar. «La operación que rompería la condición, sencillamente, falla» (L72): frase de programador.

**Dónde no le llega.**

- **La tabla del presupuesto (L45–52) induce a un error.** Lee «60 % el fundador», recuerda «más de dos tercios para
  decidir», calcula 60 < 66,7 y concluye: «con este reparto el autor deja de mandar solo». **Es lo contrario de lo que
  dice 13:L50** («60 / 80 = 75 % → sigue decidiendo solo»). El porcentaje de la tabla es de tokens; el voto es de stake.
  El texto lo dice en L19, pero nadie hace la cuenta por él, y la tabla empuja a la cuenta equivocada. Ver la prueba de
  comprensión.
- «Votan y rinden» (L60, L61), «El rendimiento es libre» (L68): cuarto uso de una palabra que aún no se ha explicado.
- L58: «Ceder muchos tokens de golpe tiene un riesgo evidente: quien los recibe podría deshacerse de ellos al día
  siguiente». Para Dani no es evidente: **si no valen nada, ¿qué más da?** «Deshacerse» y «no puede venderse» (L72)
  hablan de venta en una página que dice que no se vende. El riesgo real, que el texto no nombra, parece ser otro: que
  el voto cedido acabe en manos de un desconocido.
- L70: «Son parte de las reglas, no ajustes: cambiarlos exige aprobar unas reglas nuevas.» En 01 solo había «mecanismo»
  (el programa) y «ajustes». ¿«Reglas» es el programa? ¿Otra cosa? Hasta 11:L13–14 no se sabe.
- L27: «Quien crea la red puede elegir otras cifras». ¿Y en **esta** red qué eligió? Se le manda a mirar la web.

**Preguntas sin respuesta.** «¿Cuánto stake hay hoy y cuánto es del autor?» «¿Ha cedido ya algo?» «¿Ha bloqueado ya lo
suyo o solo "puede" (L74)?»

### 03 · Cómo se obtienen

**Lo que funciona.** L78: «los tokens nuevos solo se crean como rendimiento del stake. No hay otra fuente.» Es la
respuesta directa a «¿de dónde sale el rendimiento?», y está bien. L85: «Depende del tiempo, no del número de bloques».
El apartado «Qué riesgo corres» entero. «A ti te cuesta lo mismo» (L61). El ejemplo numérico.

**Dónde no le llega.**

- **La frase clave está demasiado comprimida** (L37): «Como se crean para quienes tienen stake, lo que cambia es el
  reparto: quien aporta stake gana peso frente a quien no lo aporta.» Aquí está todo lo que Dani necesita para dejar de
  pensar en «interés», y pasa en veinte palabras. Falta el caso límite que lo hace evidente: si todos aportan todo,
  todos reciben el mismo porcentaje y nadie gana nada frente a nadie.
- **Falta el «para qué».** El texto explica cómo se crea el rendimiento y nunca **por qué la red lo crea**. L32 lo roza
  («la comunidad te reconoce algo por haberla puesto»). Sin el motivo, el rendimiento parece un regalo, y un regalo
  periódico en porcentaje es exactamente lo que Dani llama especulación.
- **Falta una medida de para qué sirve un token.** El ejemplo da 30 tokens al año y una comisión de 0,0005. Nadie hace
  la división: 30 tokens son unas 60.000 operaciones. Esa cifra convierte «rendimiento» en «margen para usar la red»
  mejor que cualquier párrafo.
- L19, «Qué gana quien mantiene el nodo»: comisiones diminutas de un token sin precio. **¿Por qué montaría alguien un
  nodo?** La respuesta (no es por dinero) está en 10 y en 12:L38, no aquí.
- L40: «Un nodo admite stake de hasta 100 wallets distintas». ¿Y si está lleno? ¿Falla mi operación? ¿Pago comisión?
- L42: ¿el rendimiento acumulado y sin cobrar rinde a su vez? No se dice.
- L57: el porcentaje de penalización es un ajuste («ahora mismo»). **¿Puede una votación subirlo mientras mi stake está
  dentro?** ¿Y alargar el plazo de retirada (L47)? Con el autor por encima de dos tercios, la respuesta le importa.
- L65: «nada coercitivo en manos de la red. Avisa, y tú decides.» Ocho líneas después de explicar que la red destruye
  un porcentaje de tu stake por la falta de otro. Suena a lema pegado encima de su excepción.
- L102, «Por qué eso contiene la inflación»: el título afirma y el párrafo dice «depende». Además «inflación» supone un
  precio.

### 04 y 05

**Lo que funciona.** «Qué significa fiarse del nodo por el que entras» (04:L102–113): poco habitual que una
documentación lo diga. La lista de lo que puede y no puede una aplicación (04:L92–96). El aviso «Si tu voto es el que
hace que se apruebe… se aplica en ese mismo momento» (05:L80).

**Dónde no le llega.**

- **El sello (04:L51) frente al nodo deshonesto (04:L106).** El sello «se guarda en tu navegador». Si el nodo por el que
  entro es el que me sirve la web, la web falsa de ese nodo está en la misma dirección web y, por lo que sé de
  navegadores, podría leer el sello y pintarlo. Entonces **¿de qué protege el sello?** Parece proteger de las
  aplicaciones alojadas y de otros sitios, no del nodo. El texto no relaciona los dos apartados, y un desarrollador
  hace la pregunta en diez segundos.
- 05:L52–53: «Elige un nodo.» ¿Con qué criterio? Solo se dice «fiarte de quien lo mantiene». No se dice qué mirar en la
  tarjeta (si firma, cuánto stake tiene, quién es, si ha publicado una declaración).
- 05:L41: «65 caracteres». Bien. ¿Hay comprobación de errores de tecleo en la dirección? No se dice.

---

## A.3 Laia, 22 años, estudiante de derecho (busca la trampa)

### 01 · Qué es webchain

**Lo que la desarma.** L95: «A día de hoy esa es la situación de esta red: su autor tiene la mayor parte.» L110–114,
«Qué no es». L118: «no la ha auditado nadie externo y casi todo se ha probado en una sola máquina». No esperaba leer
esto y le sube la confianza.

**Dónde encuentra hilo del que tirar.**

- **«A día de hoy».** L95, y luego 02:L84 («A día de hoy, el token no se vende»), 03:L74, 05:L32, 12:L26. Cada
  «a día de hoy» sobre el precio o la venta lo lee como una puerta que se deja abierta. El texto dice que el autor «no
  promete que vaya a valer algo» (02:L84). **No dice si se compromete a no venderlo él.** Son cosas distintas y ella lo
  nota.
- L110: «No es una inversión.» Y a continuación tres páginas con el vocabulario de un folleto financiero: rendimiento,
  rinde, cobrar, interés, fianza, depósito, inflación, presupuesto, reserva, «{{pct:rewardBps}} % al año», tokens
  «bloqueados por tramos» (lo que en una emisión de tokens se llama *vesting*). El contenido lo desmiente, pero el
  vocabulario pesa.
- L89: «ninguna votación puede crear tokens falsos, quitarle tokens a alguien». Y 03:L57: una parte del stake «se
  destruye… también de la tuya». La penalización **es** quitarle tokens a alguien, y su porcentaje es un ajuste que se
  vota. La frase de L89 necesita su excepción.
- L112: «todo lo que haces con ella es público y queda unido a ella para siempre». Una estudiante de derecho piensa en
  el derecho de supresión. La página no enlaza ningún texto legal. 13:L105 menciona «el texto legal de la web» sin
  enlace.
- L111: «ideado y desarrollado por Oriol Egea». Bien que haya nombre. ¿Dónde vive, bajo qué ley, quién responde?

**Tono.** La documentación se llama a sí misma honesta muchas veces: «Estado actual, sin adornos» (01:L116), «Para qué
sirve de verdad» (02:L7), «conviene mirarlo de frente» (02:L37), «Una comparación honesta» (03:L32), «Qué es una wallet
de verdad» (04:L9), «dichos claramente» (11:L190), «dicha tal cual» (12:L82), «Lo honrado es contar» (14:L30), «conviene
no esconder» (10:L97). Una vez convence; nueve veces, a quien busca la trampa le suena a insistencia. La franqueza ya
está en el contenido: no necesita el rótulo.

### 02 · El token

**Lo que la desarma.** L37 entero. L43: «**no es una regla del programa**… el programa no le obliga a cumplirla». L86:
el párrafo del límite técnico («Nadie… puede impedir que dos personas acuerden por su cuenta, fuera de la red, un pago
a cambio de un envío»).

**Dónde encuentra la trampa, o lo que parece una.**

- **«¿Qué impide al autor quedarse con todo?»** La respuesta honrada es «nada», y el texto casi lo dice (L37, L43). Pero
  la tabla (L45–52) suma a favor del autor más de lo que aparenta: 60 % en stake, 2 % libre y una reserva del 10 % «en
  una wallet aparte» (L49). **¿De quién es la clave de esa wallet aparte?** Si es del autor, controla el 72 %. Y según
  L60, lo «no transferible» «sí puede aportarlos como stake, y entonces votan»: la reserva puede votar.
- L74: «El fundador **puede** atarse las manos igual.» ¿Puede, o lo ha hecho? El condicional en una frase sobre
  garantías es justo donde ella mira.
- L78: los tokens gratis «No son un pago por un trabajo ni una recompensa por un servicio». Y 05:L32: se consiguen
  «pidiéndoselos a alguien… o **colaborando como validador**». ¿Entonces sí se dan a cambio de algo? Las dos frases no
  casan. Para una jurista la diferencia entre donación y contraprestación no es un matiz.
- L84: «no se entrega a cambio de dinero ni de ninguna otra cosa». Misma tensión con el 20 % para «validadores
  iniciales» (L48), que lo reciben por montar un nodo.
- L27–29: preguntada «cuántos nacieron y a quién fueron», la página responde con lo que hace el programa por defecto y
  remite a la web. Suena a evasiva aunque no lo sea. La web puede poner la cifra aquí, como hace con los ajustes.

### 03 · Cómo se obtienen

**Lo que la desarma.** L36: «Nadie garantiza nada, no hay un fondo que te cubra y no hay a quién reclamar.» L61. El
ejemplo de la penalización (L126–132).

**Dónde tira del hilo.**

- **«¿Quién se lleva el dinero?»** No hay dinero, pero sí hay un flujo: las comisiones van a quien propone el bloque
  (L19) en proporción al stake, y el rendimiento a quien tiene stake (L84). El autor tiene casi todo el stake. Por
  tanto, **a día de hoy casi todas las comisiones y casi todo el rendimiento van al autor.** El texto no lo dice en
  01–05. Lo dice, con otras palabras, 13:L63 («Quien tiene más stake recibe más. Si lo vuelve a aportar, su peso
  relativo no baja con el tiempo»).
- L37 dice que el rendimiento hace que «quien aporta stake gana peso frente a quien no lo aporta». Ella lo completa: y
  quien más tiene, más gana. El mecanismo **conserva** la mayoría de quien ya la tiene. Tampoco se dice aquí.
- L65: «nada coercitivo en manos de la red», tras la penalización y con la retirada de contenidos a la vuelta de la
  esquina. Lo anota como eslogan.
- L59: «quien presenta la prueba recibe una décima parte de lo penalizado, con un tope de 1 token». Correcto y claro.
- L90: el depósito de una petición de retirada «se reparte entre los primeros que votan». Se paga por votar, no por
  examinar; lo retoma en 10.

### 04 y 05

- 04:L7: «Todo lo que sigue son consejos. Nadie te obliga a seguirlos». Lo lee como descargo de responsabilidad. Lo es,
  y está bien que esté, pero es la única frase de la página con ese aire.
- 04:L75: «**La app no es oficial.** No está en el catálogo de Ledger ni la ha revisado Ledger.» Le parece correcto que
  se diga, y a la vez es una recomendación de instalar algo no revisado en un aparato de seguridad. El texto no dice a
  quién **no** se lo recomienda.
- 05:L95: el único contacto es un correo personal y un repositorio. No hay aviso legal, política de privacidad ni
  condiciones enlazadas desde 01–05.

**Su veredicto tras 01–05.** No encuentra una estafa: no hay nada que comprar y no hay a quién pagar. Encuentra un
proyecto de una persona que hoy lo controla todo, lo dice, y promete intenciones. Lo que le falta para creerlo es
(1) el estado de hoy en cifras, (2) si existe o no un compromiso de no vender, y (3) de quién es la reserva.

---

## A.4 Prueba de comprensión (tras 01–03, como lo contaría Dani a un amigo)

> 1. «El token no es para comprar ni vender: sirve para pagar una comisión mínima cada vez que escribes algo en la red
>    (para que nadie la llene de basura) y, sobre todo, para votar.»
> 2. «Aportar stake es apartar tokens y ponerlos a nombre de un nodo: siguen siendo tuyos, no los puedes gastar
>    mientras estén ahí, y cuentan como tu voto y como respaldo para que ese nodo pueda validar.»
> 3. «Mientras ese nodo firma, el programa crea tokens nuevos para ti, un porcentaje al año; no te los paga nadie, se
>    crean de la nada, y los tienes que cobrar tú.»
> 4. «Las reglas las decide quien tiene stake, con más de dos tercios; ahora mismo el autor lo tiene casi todo y manda
>    solo, pero tiene un plan para quedarse con el 60 % y repartir el resto, así que **dejará de tener los dos
>    tercios**.»
> 5. «El riesgo es que si tu nodo firma dos bloques para el mismo sitio te destruyen un porcentaje, aunque no sea culpa
>    tuya; si el nodo se cae no pierdes nada, solo dejas de ganar; y para sacar los tokens hay que esperar unos días.»

**Resultado, pregunta por pregunta:**

| Pregunta | ¿Se contesta con seguridad solo con 01–03? | Comentario |
| --- | --- | --- |
| (i) Para qué sirve el token | **Sí.** | 02:L9–21 lo deja claro. |
| (ii) Qué es aportar stake y de dónde salen los tokens que se ganan | **Sí el qué y el de dónde; no el porqué.** | Sé que los crea el programa (03:L78–84). No sé **para qué** los crea, ni qué gano de verdad con ellos si no valen dinero. La frase que lo explicaría (03:L37) no la habría sabido repetir. |
| (iii) Quién decide y cómo cambia con el tiempo | **No. He contestado mal.** | La frase 4 de arriba es **falsa** según 13:L50 y L61: con el presupuesto cumplido el autor tendría el 75 % del stake y seguiría decidiendo solo; bajar de dos tercios exige que ceda parte de su propio 60 %. Con 01–03 se llega a la conclusión contraria porque la tabla de 02 da porcentajes de tokens y el voto es de stake. Tampoco se sabe con 01–03 que no hay calendario (13:L110), que entre 2/3 y 1/3 el autor conserva el veto (13:L98), ni que el rendimiento mantiene su peso (13:L63). |
| (iv) Qué riesgo corre quien aporta stake | **Sí lo principal.** | Doble firma, inactividad y plazo quedan claros. No sé contestar: si el porcentaje de penalización puede subirse por votación con mi stake dentro; si puedo retirar con el nodo apagado; qué pasa con mi stake si la red «se reinicia» (01:L111). |

**El fallo más importante de la documentación, por tanto:** la página 02 deja creer que el presupuesto del autor
reparte el gobierno, y la página que lo desmiente es la 13, que la mayoría no leerá.

---

# B. Páginas 10–14

## B.1 Preguntas generales

**¿Cada página dice para quién es y qué hay que haber leído?** Sí, las cinco, con el mismo formato. Un detalle: 10:L5
dice «la parte 1». Es la primera vez que se habla de «partes»; ninguna página explica que la documentación tiene tres
(01–05, 10–14, 20–23) ni hay un índice. El salto de numeración de 05 a 10 no se explica.

**¿El orden es el mejor?** Casi. Propuesta: **10, 11, 13, 12, 14.** La 13 (reparto y gobierno) interesa a todo lector y
continúa la 11; la 12 (ser validador) es para muy pocos y hoy corta el hilo entre las dos. Además, lo esencial de la 13
(la cuenta 60/80 y la tabla de qué permite cada fracción) tiene que estar ya en la 02.

**Repeticiones.**

| Qué | Dónde | Juicio |
| --- | --- | --- |
| Tabla del presupuesto | 02:L45–52 y 13:L34–41 | 13 la titula «con más detalle» y tiene **menos** columnas que 02. Sobra una; en 13 basta enlazar y pasar a la cuenta. |
| Mayorías (2/3, 80 %, mitad) | 10:L49, L58, L64, L93; 11:L139–149; 13:L15–20 | Tres veces. La tabla de 13 es la más clara («qué permite cada parte del stake») y debería ser la única; las otras, enlazar. |
| Parada de emergencia | 10:L62–64 y 11:L148–149 | En 10 está fuera de sitio: la propia página dice que «no actúa sobre contenidos». |
| Límites conocidos / lo no probado | 01:L118, 11:L201–226, 14:L42–49 | Aceptable: cada una a su nivel. |
| Doble firma | 03:L55–61 y 12:L42–45 | Aceptable: lector distinto. |
| «Podrá mantenerlo con fines didácticos» | 10:L21 y 13:L111 | Aceptable. |
| Destino de la comisión | 03:L96 y 11:L90 | Aceptable. |

**Cosas que deberían estar antes.**

- 13:L11 «Lo que cuenta es el stake, no los tokens» y la cuenta de L45–59 → a 02.
- 13:L63 (el rendimiento mantiene el peso del que más tiene) → a 03.
- 11:L13–14 (núcleo y reglas son dos cosas que cambian de forma distinta) → una frase en 01, donde se presentan
  «mecanismo» y «ajustes».
- 11:L155 («si quien propone tiene por sí solo la mayoría necesaria, la propuesta se aprueba y se aplica en el instante
  en que la presenta») → a 01 o 02. Es la descripción más concreta de qué significa hoy «el autor decide solo».
- 12:L38 («Lo que se gana aquí es peso en la red y margen para usarla, no dinero») → a 03, Manera 1.

## B.2 Página 10 · Valores

**Lo que funciona.** Los tres niveles (L39–60): «Cada nivel alcanza más que el anterior y exige, por eso, un acuerdo
más amplio» es una idea que se retiene. «Retirar no es borrar» y «Retirar no toca las cuentas» (L53–54). «Cuando las
leyes no coinciden» (L76–82) es el mejor razonamiento de la página. El último párrafo (L97) no esconde el límite.

**¿Razona con rigor por qué se puede retirar material, o suena a eslogan?** Las dos cosas, mezcladas.

- La **tercera** razón (L31: quien mantiene un nodo «vive en algún lugar y responde ante sus leyes») es la única que es
  un argumento completo: de ella se sigue que el operador necesita poder bloquear. Debería ir primera.
- La **primera** (L27) explica por qué habrá contenido dañino, no por qué la red debe poder retirarlo.
- La **segunda** (L29) acaba en una frase de efecto: «no sería neutral; sería cómplice por diseño». Se afirma, no se
  razona. Un lector escéptico responde: «¿una carretera es cómplice?».
- El cierre (L33) es un eslogan: «Una red distribuida que no pudiera moderarse no protegería la libertad de nadie.
  Sería inservible para quien la mantiene y peligrosa para quien la sufre.» La primera frase no se sigue de nada
  anterior.
- L11: «Se parece más a una universidad que a una gran corporación.» Publicidad. No añade información.
- L9–13: el arranque es el tramo más evangelizador de toda la documentación («una de las cosas valiosas que trajo
  internet», «merecen una infraestructura»).

**Contradicciones internas que Laia encontraría.**

1. L13: «la red no tiene una empresa que la controle… y lo que publicas no depende de que un tercero quiera seguir
   alojándolo.» En presente. Hoy depende de una persona (L97). Es la única promesa en presente de la página que el
   propio texto desmiente más abajo.
2. L86: «ninguna persona puede retirar nada de la red por su cuenta». L97: «mientras una sola persona tenga más de dos
   tercios del stake, esa persona puede aprobar una retirada sola». Once líneas de distancia.
3. L88: «Hay cosas sobre las que no existe un desacuerdo razonable: … la incitación al odio…, el acoso, el fraude». Y
   L78: «Lo que un tribunal ordena retirar en un país puede ser una publicación legítima en otro.» La incitación al
   odio es precisamente el caso de manual en que los ordenamientos discrepan.
4. L88: «el criterio con que nace la red es actuar, y deprisa». El mecanismo es una votación de
   {{param:flagDays}} días con más de dos tercios. «Deprisa» solo vale mientras decide uno.
5. L88: «La lista no es cerrada». Entonces el mecanismo no limita los motivos: dos tercios pueden retirar cualquier
   cosa por cualquier motivo. La lista es el criterio del autor, no una regla. La página separa muy bien «regla» e
   «intención» en otras partes y aquí no.

**Preguntas sin respuesta.**

- **¿Cómo pide una retirada quien no es usuario?** L47: «Cualquier persona con una wallet». La víctima de un acoso tiene
  que crear una wallet, conseguir tokens (pidiéndoselos al autor) y dejar un depósito. ¿Hay otra vía? L41 dice que al
  operador «alguien le ha avisado»: ¿cómo se le avisa? (12:L55 habla de una «declaración» con «cómo avisarte», pero
  aquí no se enlaza ni se dice dónde se ve.)
- **¿El depósito se devuelve alguna vez?** L47 dice que se reparte entre los primeros que voten «sea cual sea su voto y
  el resultado». O sea: quien pide una retirada justa también lo pierde. No se dice con esas palabras. ¿Cuántos son
  «los primeros»?
- L47: el depósito «paga el trabajo de examinar la petición». Paga votar, no examinar.
- L58: «el 80 % de todo el stake». ¿Por qué 80 y no otra cifra?
- L64: «la mitad del stake puede detener la red». ¿La mitad exacta o más de la mitad? «Un tiempo proporcional a lo que
  duró»: ¿en qué proporción?
- L72: «Ni quien tiene más stake, ni todos juntos.» Mismo hueco que en 01: ¿y aprobando un programa nuevo?

**Términos.** «desplegar» (L17, L27: es la primera vez), «huella matemática» (L58), «almacenes» (L60), «dominio» (L47).

## B.3 Página 11 · Cómo funciona

**Lo que funciona.** «¿Por qué dos rondas y no una?» (L35). «Con menos, **se detiene**: no confirma nada, pero tampoco
se parte en dos» (L39). La distinción entre operación fallida e inválida (L116–125). El apartado de actualización
automática es de una franqueza poco común (L180: «el mayor poder que existe en el proyecto»). L155 es la frase más
informativa de toda la documentación sobre el estado de hoy.

**¿Explica cuánto cuesta una operación de forma que se entienda?** La fórmula sí (L66). **El coste, no.** Con los
marcadores sustituidos sabré la comisión base y el precio de la unidad, pero **no cuántas unidades usa una operación
corriente**. No puedo contestar «¿cuánto cuesta enviar tokens?» ni «¿cuánto cuesta escribir un comentario de 200
letras?». La tabla de unidades (L74–80) está escrita para quien programa («almacén», «aviso público», «intérprete»,
«tramo de proceso (unos miles de instrucciones)»). Falta lo que 03 sí tiene: un ejemplo con cifras.

**¿Y qué pasa si se queda sin presupuesto?** Lo que ocurre está bien explicado (L118–123): se revierte entera, se cobra
la comisión, queda anotada como fallida. Faltan tres cosas:

- **La palabra.** El título del apartado dice «se queda sin presupuesto» (L114) y el cuerpo dice «agota su tope de
  cómputo» (L116); «presupuesto» no vuelve a aparecer en la página. Y en 02/13 «presupuesto» es el reparto de tokens
  del autor. Conviene un solo nombre.
- **Qué ve el usuario y qué puede hacer.** ¿Reintentar sirve? (Parece que no: volvería a agotarse.) ¿De quién es la
  culpa? (De la aplicación.) ¿Le puede pasar en una transferencia normal?
- **El caso peor en cifras** (L86). «Tienes que tener saldo para el caso peor (la comisión base más el tope entero)» se
  entiende, pero sin el número no sé si el caso peor es 0,01 tokens o 50. 05:L58 pide dejar «algo de saldo libre»:
  aquí debería decirse cuánto.

L125: «fuera de orden» no se explica.

**Vocabulario: aquí el lector descubre que le faltaba una capa.** L13–14 dice que el programa tiene dos partes, núcleo y
reglas, y a la vez que «Las reglas no están en el núcleo: son una aplicación más, alojada en la red, que se llama
**root**». ¿Las reglas son parte del programa o son una aplicación? Dos lecturas. Y obliga a reinterpretar todo lo
anterior, que hablaba de «el programa» (01:L85) y de «las reglas actuales» (02:L70) sin distinguir. Hay en realidad
tres cosas con tres maneras de cambiar, y ninguna página las pone juntas:

| | Cómo cambia (según lo leído) |
| --- | --- |
| Ajustes | Votación, más de 2/3, en el acto |
| Reglas de la red (root) | Votación, más de 2/3, en el acto |
| Núcleo | Programa nuevo instalado en cada nodo + votación de versión de protocolo, con un día de margen |

**Otros puntos.**

- L57: «Solo la cartera publicadora autorizada». Primer uso; se explica 130 líneas después (L184). Y «cartera» es
  «wallet» con otro nombre.
- L131: «un porcentaje… de lo que tiene un participante "típico"». ¿Media, mediana? No puedo saber si puedo proponer.
- L173: «alcanza esa altura». «Altura» no se ha definido.
- L192: «Sin esto, dos tercios del stake podían estropear la red, pero no ejecutar nada en la máquina de un operador.»
  El pasado («podían») y el «Sin esto» obligan a dos lecturas.
- L193: «Ese poder cabe en un secreto. Si la publicación se automatiza, la clave de la cartera vive en un servicio
  externo.» Críptico para quien no sabe qué es un sistema de publicación automática.
- L194: «Un error, o un cambio malicioso que llegue a publicarse, es una versión.» Críptico.
- L197: «el registro de pendientes del proyecto pide una ronda propia». El lector no sabe qué es una ronda hasta la
  página 14.
- **¿Hay hoy una cartera publicadora autorizada? ¿De quién es? ¿Con qué plazo?** No se dice. 13:L102 lo da a entender
  («Mientras siga siendo del autor»). Es el dato de hoy más importante de la sección.
- L212: «Unas reglas nuevas mal hechas… podrían dejar fallando todas las operaciones de la red, incluida la votación
  que las arreglaría.» ¿Y entonces? No se dice cuál sería la salida.
- L203: «fondos». Palabra financiera en una red sin dinero.
- **Longitud.** Es la página más larga (228 líneas) y sirve a tres lectores: quien quiere entender el acuerdo entre
  nodos, quien quiere saber qué cuesta (los programadores llegan aquí desde 20:L5) y quien quiere entender el gobierno.
  Los costes merecerían página propia.

## B.4 Página 12 · Ser validador

**Lo que funciona.** «Mantener un nodo y gobernar la red son cosas distintas» (L16). Las causas reales de doble firma,
con nombre (L44–45). «Esa cantidad, a día de hoy, solo se consigue porque alguien te la cede» (L26). «La fase actual,
dicha tal cual» (L84) dice sin rodeos que hoy se busca gente cercana.

**¿Deja claro qué arriesga quien se mete?** Los riesgos técnicos, sí (L42–53). Faltan:

- **El compromiso que adquiere.** Según 02:L48 y 13:L79, un validador inicial recibe tokens «obligado a stake» liberados
  por tramos a lo largo de años. Esta página no lo menciona. ¿A qué me comprometo al aceptar? ¿Puedo apagar el nodo al
  año? ¿Qué pasa entonces con esos tokens? (Por 02:L61 deduzco que siguen en stake y puedo moverlos a otro nodo, pero
  aquí no está.)
- **La responsabilidad legal** (L55) es el riesgo más serio para una persona real y ocupa tres líneas: «responde de
  ello según la ley del lugar donde vive». No se dice **cómo** se bloquea un contenido ni cómo se publica la
  declaración (no hay orden ni pantalla), ni cómo se entera el operador de que tiene algo que bloquear.
- **Qué máquina.** «Un servidor pequeño basta» (L20). ¿Cuánta memoria, cuánto disco, cuánto cuesta al mes?
- **Cuánto saldo libre** necesita la wallet del nodo (L28).

**¿Y cómo contactar?** L86: «escribe por GitHub: `https://github.com/oegea/webchain`». ¿Abriendo una incidencia pública?
05:L95 y 14:L59 dan además un correo; aquí no. Quien se ofrece a montar un nodo quizá no quiera hacerlo en público.
Tampoco se dice qué contar en el mensaje.

## B.5 Página 13 · Reparto y gobierno

**Lo que funciona.** Es la página que Dani y Laia necesitaban. La tabla «Parte del stake / Qué permite» (L15–20). La
cuenta 60/80 (L45–52). «Con este presupuesto, el autor no deja de decidir solo» (L61). El tramo intermedio con veto
(L98: «No es un defecto escondido: es lo que sale de las cuentas»). «Lo que esta página no puede asegurar» (L107–111).

**Problemas.**

- **La cuenta olvida la reserva.** L46–48 suma 60 + 20 = 80 millones en stake. Pero la reserva del 10 % es «no
  transferible» (L38), y según 02:L60 lo no transferible «sí puede aportarlos como stake, y entonces votan». Si la
  reserva es del autor y la aporta: 70 / 90 = 77,8 %. ¿De quién es la reserva y votará? No se dice.
- **El README como autoridad.** «el propio README advierte» (L28), «la cuenta que hace el README» (L43), «El README lo
  dice así, y pide elegir ese momento a propósito» (L61), «También del README» (L67). El lector no ha visto ese
  documento. Y como el README habla a cualquiera que funde una red y aquí el fundador es el autor, «pide elegir ese
  momento» no se sabe quién se lo pide a quién.
- **Falta el hoy.** Toda la página es «si el presupuesto se cumple». ¿Qué parte del stake tiene el autor ahora? ¿Se ha
  hecho ya alguna cesión? «Se comprueba en el libro» (L32) traslada el trabajo al lector.
- L69: «Ceder stake a personas, no a wallets.» Bonito y críptico.
- L18 «La mitad» / L95 «Mientras conserve la mitad»: ¿la mitad justa o más?
- L105: «El texto legal de la web recoge que…». Sin enlace. Es la frase con más consecuencias jurídicas de la
  documentación.

## B.6 Página 14 · Seguridad del proyecto

**Lo que funciona.** L11: decir que el revisor es «un agente de inteligencia artificial nuevo en cada ronda» y que «No
es una auditoría». L33: «Varias rondas rompieron el arreglo de la ronda anterior. Es el dato más incómodo y el más
útil». L44: «Dieciocho rondas en las que casi cada una encontró algo dicen sobre todo que la siguiente puede encontrar
más.» La lista «Qué incluir en el aviso» (L66–72) es directamente utilizable.

**Problemas.**

- **L44: «El criterio de cierre que se acordó no fue "cero hallazgos", que no se alcanza nunca.» ¿Y cuál fue?** La frase
  abre la pregunta y no la contesta. Tampoco se sabe entre quiénes «se acordó» en un proyecto de una persona.
- L35: «Según el README, no encontró forma de…». En su propia página de seguridad, el proyecto cita su README como
  fuente ajena. Suena a no querer firmar la afirmación.
- L28: «dieciocho rondas», escrito a mano. Se quedará viejo.
- L38: las «familias» de fallos («confundir tipos de datos en la frontera») son para quien programa.
- L76: «la respuesta puede tardar». ¿Días, semanas?
- Jerga sin explicar: «guion» (L16), «commit» (L70), «hallazgo».

---

# C. Páginas 20–23 (solo estructura)

**¿Se entiende el modelo mental antes de entrar en detalles?** Sí, y es lo mejor resuelto de toda la documentación.
20:L18–41 da tres ideas, una tabla leer/escribir y la frase que lo ata todo: «cualquiera puede modificar tu página en
su navegador, pero nadie puede modificar la lógica que ejecutan los validadores». Después viene la aplicación mínima
entera (dos ficheros) y «Qué pasa cuando alguien pulsa el botón» en cinco pasos. Un programador web sale de la página
20 sabiendo qué va a escribir.

La progresión 20 (modelo) → 21 (lógica) → 22 (página y API) → 23 (ejemplo y errores) es correcta. «Errores frecuentes»
(23) es muy útil y está bien que sea por síntoma.

**Lo que echaría en falta para escribir mi primera aplicación.**

1. **Mis usuarios necesitan tokens para escribir. ¿De dónde los sacan?** Es la primera pregunta de producto de
   cualquiera que venga de hacer webs, y no está. ¿Puede la aplicación pagar la comisión por ellos? Si no, decirlo.
2. **Un paso que falta en el recorrido local.** 20:L123–140 lleva a `http://localhost:8080/my-app/`. Lo siguiente que
   hago es pulsar «+1». Se abre la ventana de la wallet y no tengo ninguna con saldo. La solución está **después**, en
   L144, como comentario suelto («Para usar la web de esa red con saldo, exporta la clave…»). Debe ser un paso numerado
   antes de abrir la aplicación.
3. **Cómo depurar la lógica.** ¿Hay `console.log`? ¿Dónde veo un error que no sea un `fail`? ¿Puedo probar una función
   sin publicar? No he visto ningún apartado.
4. **El ciclo de trabajo.** «Cambias un fichero, vuelves a publicar… y recargas» (20:L146). ¿Cada cambio de CSS es una
   publicación? ¿Puedo abrir `index.html` directamente mientras maqueto? (El `import` de `/_/client.js` sugiere que
   no.)
5. **Cuánto cuesta de verdad.** Hay fórmulas y marcadores, pero ningún recibo real. Enseñar el recibo de `add` (cómputo
   usado y comisión) y el coste de publicar el contador de ejemplo daría la escala.
6. **La red de verdad.** 22 usa `--node https://your-node.example`. Mismo hueco que en 05: no hay ninguna dirección
   real, ni se dice cómo conseguir los tokens para publicar.
7. **¿Puedo despublicar mi aplicación?** Sé que la red puede retirarla. No sé si yo puedo.
8. **Qué ve quien llega sin wallet.** El modelo dice que leer es libre; no dice qué experiencia tiene un visitante que
   pulsa un botón que pide firma.
9. **Más de 1.000 entradas.** `wc.list` devuelve como mucho 1.000. ¿Cómo se pagina?
10. **Un glosario breve** al principio de 20: recibo, almacén, titular, identificador (`s…`, `d…`), unidades mínimas.

**Detalles de estructura.**

- 20:L5 pide haber leído solo 01. Pero 20:L155 habla de stake y de retirar contenido, y la lógica puede leer el stake
  (21). Suficiente con 01; bien.
- Los comentarios y textos de los ejemplos están en inglés dentro de una página en español (20:L80–98, 21:L13–21).
  Si es deliberado (comparten código con la guía de la web y con las pruebas), una línea que lo diga evita la extrañeza.
- 21 es más referencia que guía; está bien así, pero el apartado «Determinismo» (hacia el final) explica el porqué de
  casi todas las reglas de forma del principio. Dos líneas suyas al inicio de 21 ayudarían.
- 22 mezcla tres lectores (quien escribe la página, quien publica, quien usa la API desde un programa). La API HTTP al
  final está bien colocada.

---

# Los 20 cambios que más mejorarían la comprensión

Ordenados por efecto. Cada uno con página, cita y redacción alternativa.

### 1. Decir en la página 02 que el presupuesto no quita la mayoría al autor (02:L45–54)

**Cita:** la tabla, y debajo «La página Reparto y gobierno explica qué supone cada tramo para el control de la red.»

**Propuesta**, justo debajo de la tabla:

> **Cuidado al leer esta tabla: los porcentajes son de tokens, no de votos.** Solo votan los tokens que están en
> stake. Si el presupuesto se cumpliera tal cual, habría 80 millones en stake (los 60 del fundador y los 20 de los
> validadores iniciales), y 60 de 80 es el 75 %: más de dos tercios. **Con este reparto el autor sigue decidiendo
> solo.** Dejará de hacerlo cuando ceda parte de su propio 60 %, y no hay fecha fijada para eso. La cuenta completa está
> en [Reparto y gobierno](13-reparto-y-gobierno.md).

### 2. Dar la dirección de un nodo (05:L11; también 04:L110 y 22)

**Cita:** «Abre en tu navegador la dirección de un nodo de la red.»

**Propuesta:**

> Si estás leyendo esto dentro de la web de la red, ya estás en un nodo: su dirección web es la que ves en la barra del
> navegador, y el menú de arriba es el de la red. Si lo estás leyendo en otro sitio, los nodos públicos que hay hoy
> están en *(lista o enlace que mantenga el proyecto)*.

### 3. Cerrar el argumento «no tiene precio, pero se pone en juego» (01:L73)

**Cita:** «participa en las decisiones quien ha puesto algo en juego, y lo pierde en parte si hace trampa.»

**Propuesta (a verificar: es el argumento tal como lo ha reconstruido el lector):**

> A esta forma de decidir quién valida se la llama «prueba de participación» (*proof of stake*). La idea: para firmar
> bloques hay que tener tokens apartados, y si un validador firma dos versiones distintas de la misma página del libro
> (la única trampa que se castiga), el programa destruye una parte.
>
> ¿Y qué se pierde, si el token no tiene precio? Lo que el token da aquí: **voto** en las decisiones y **margen** para
> usar la red. No es el freno de una red cuyo token vale dinero, y no se pretende que lo sea: hoy la red se apoya, sobre
> todo, en que quienes validan son pocas personas que se conocen.
>
> Si has oído que el «staking» es «dejar tus monedas y que te den un interés», aquí no es eso. Lo explica
> [Cómo se obtienen](03-como-se-obtienen.md).

### 4. Presentar el rendimiento donde se presenta el stake, con su porqué (01:L65)

**Cita:** «Los tokens siguen siendo tuyos, pero mientras están ahí no puedes gastarlos.»

**Propuesta**, a continuación **(a verificar el motivo)**:

> Mientras el nodo que respaldas hace su trabajo, el programa crea unos pocos tokens nuevos para ti. A eso se le llama
> **rendimiento**. No te lo paga nadie: son tokens que antes no existían. Existe para que tenga sentido dejar los
> tokens en stake, que es lo que sostiene la red, en vez de tenerlos sueltos.

### 5. Desplegar la frase clave sobre el rendimiento (03:L37)

**Cita:** «Son tokens nuevos que crea el programa. Como se crean para quienes tienen stake, lo que cambia es el reparto:
quien aporta stake gana peso frente a quien no lo aporta.»

**Propuesta:**

> **El rendimiento no es un interés que alguien te paga con sus ganancias.** Son tokens nuevos que crea el programa, y
> los crea para todos los que tienen stake, en el mismo porcentaje. Piensa en el caso extremo: si todo el mundo tuviera
> todos sus tokens en stake, todos recibirían lo mismo en proporción y nadie habría ganado nada frente a nadie. Lo que
> el rendimiento cambia es el reparto entre quien aporta y quien no: el que deja sus tokens sueltos pesa cada año un
> poco menos. Y como rinde en proporción a lo que cada cual tiene, **quien tiene más stake recibe más: el rendimiento no
> reparte el gobierno, lo conserva.**

### 6. Decir quién recibe hoy el rendimiento y las comisiones (03, tras L88)

**Cita:** «Quién lo cobra y cuándo: quien aportó el stake…»

**Propuesta (a verificar):**

> A día de hoy casi todo el stake es del autor. Por tanto casi todo el rendimiento que se crea, y casi todas las
> comisiones que no se destruyen, van a él. Se puede comprobar en **Libro** y en **Red**.

### 7. Poner en 02 las cifras de esta red (02:L27–29)

**Cita:** «Lo que hay hoy en esta red (…) no está escrito en este documento porque cambia con cada bloque.»

**Propuesta:** que la web sustituya marcadores también aquí:

> En esta red nacieron {{…}} tokens. Ahora mismo existen {{…}}, de los que {{…}} están en stake. De ese stake, el
> {{…}} % es de la wallet fundadora, que es la del autor. Estas cifras las pone la web en el momento en que lees; el
> detalle está en **Libro** y en **Red**.

Y una frase, la primera vez que aparece «fundador»: «En esta red, el fundador es el autor, Oriol Egea.»

### 8. Dejar de usar «retirar» para dos cosas (03:L44, L90, L100; 05:L60, L84; 01:L77)

**Cita:** «Retirar tiene un plazo» (stake) y «cuando alguien pide que se retire un contenido deja un depósito».

**Propuesta:** reservar «retirar» para el contenido, que es el nombre del mecanismo de gobierno, y decir **«sacar
stake»** (o «recuperar») para lo otro. Si los botones de la web ya se llaman **Retirar**, entonces lo contrario: decir
siempre **«retirada de contenido»** con las tres palabras. En 03:L90:

> Una matización: la red permite pedir, por votación, que un contenido deje de mostrarse (lo explica
> [Valores](10-valores.md); no tiene que ver con sacar stake). Quien lo pide deja un depósito…

### 9. Separar «dirección» y «dirección web», y «wallet» y «cuenta» (04:L25, L53, L84, L111)

**Cita:** «Las wallets viven en el navegador y en la dirección por la que entras.»

**Propuesta:**

> **Tus wallets se guardan en un navegador concreto y para una dirección web concreta.** Si entras por otro nodo (que
> tiene otra dirección web) o desde otro navegador, verás la misma red y los mismos saldos, pero tus wallets no estarán
> ahí: tendrás que traerlas con tus 24 palabras o con una copia.

Y en 04:L25, antes de «la cuenta 1, la cuenta 2»:

> En la web, cada clave con su dirección se llama **cuenta** o **wallet**, indistintamente. De tus 24 palabras salen
> todas las que quieras.

En todo el texto: «dirección» a secas solo para la de la wallet; «dirección web» para la del nodo. «Cartera
publicadora» → «wallet publicadora». En 04:L43, «un bloque ilegible» → «un texto ilegible».

### 10. Explicar qué sostiene «ninguna votación puede…» (01:L89 y 10:L72)

**Cita:** «ninguna votación puede crear tokens falsos, quitarle tokens a alguien ni borrar del libro una transferencia
o un voto.»

**Propuesta (a verificar; el lector no sabe cuál es la respuesta, solo que falta):**

> Lo que **no** se puede cambiar votando es el pasado ni las cuentas: ninguna votación puede crear tokens falsos,
> quitárselos a alguien ni borrar del libro una transferencia o un voto. Lo impide la parte del programa que está
> instalada en cada nodo, que una votación no puede sustituir: para cambiarla, cada persona que mantiene un nodo
> tendría que instalar un programa distinto. (Hay dos matices. La penalización por doble firma sí destruye tokens, y su
> porcentaje es un ajuste. Y los nodos que tienen activada la actualización automática instalan lo que publique una
> wallet autorizada: es el mayor poder que hay en el proyecto y se explica en
> [Cómo funciona](11-como-funciona.md).)

### 11. Reordenar la página 03: primero recibir (03:L11–74)

**Cita:** «Hay tres maneras de llegar a tener tokens.»

**Propuesta:**

> Si no tienes ningún token, hoy solo hay una manera de conseguir los primeros: **que alguien te los envíe**
> (apartado 1). Cuando ya tienes, hay dos maneras de que aumenten: **aportarlos como stake** a un nodo (apartado 2) o
> **mantener tú un nodo que valide** (apartado 3). Ninguna es comprarlos.

Y pasar la actual «Manera 3» al primer lugar.

### 12. Quitar el lema de su sitio actual (03:L65)

**Cita:** «Este es un principio de la red: nada coercitivo en manos de la red. Avisa, y tú decides.»

**Propuesta:**

> La red solo castiga una cosa, la doble firma, porque es la única que se puede demostrar con una prueba que cualquiera
> comprueba. Para todo lo demás (un nodo lento, apagado o descuidado) no castiga: avisa, y tú decides.

### 13. Decir cuál es el riesgo real de ceder de golpe (02:L58)

**Cita:** «Ceder muchos tokens de golpe tiene un riesgo evidente: quien los recibe podría deshacerse de ellos al día
siguiente, o usarlos de una forma que nadie esperaba.»

**Propuesta (a verificar):**

> Ceder muchos tokens es ceder muchos votos, y quien los recibe podría pasárselos a un tercero al día siguiente, o
> sacarlos del stake y dejar de sostener la red. Para que una cesión grande sea un compromiso y no solo un gesto, la red
> permite enviar tokens **con una restricción**…

### 14. Decir si hay o no compromiso de no vender (02:L84)

**Cita:** «A día de hoy, el token no se vende… El autor no promete que vaya a valer algo, ni ahora ni más adelante.»

**Propuesta:** una de las dos, la que sea cierta:

> El autor se compromete a no vender tokens ni a entregarlos a cambio de dinero, ahora y más adelante. Es un compromiso
> personal, no una regla del programa: lo que haga queda en el libro.

o bien:

> El autor no vende tokens ni tiene intención de hacerlo. No es un compromiso para siempre: si eso cambiara, se diría
> aquí.

Y deshacer la contradicción entre 02:L78 («No son un pago por un trabajo») y 05:L32 («o colaborando como validador»):

> …o, si vas a mantener un nodo, acordándolo con el autor: en ese caso lo que se cede no es un pago, sino el stake que
> el nodo necesita para validar.

### 15. Añadir a 05 lo primero que haría cualquiera (05, entre §2 y §3; y L32)

**Propuesta**, nuevo apartado:

> ## Usar una aplicación
>
> 1. Ve a **Apps** y abre una. Leer no necesita wallet ni tokens.
> 2. Cuando hagas algo que la aplicación tenga que guardar (publicar un mensaje, votar en una encuesta), se abrirá una
>    ventana de la red, no de la aplicación, con tu **sello**. Te enseña qué aplicación lo pide, qué vas a firmar y
>    cuánto cuesta.
> 3. Escribe tu contraseña para firmar. En unos segundos queda guardado.

Y en L32, cómo pedir tokens:

> Para pedir tokens de prueba, escribe al autor (el correo está al final) con tu dirección, la que empieza por `w`. No
> hace falta más. Con {{…}} tokens puedes hacer miles de operaciones.

### 16. Dar el coste de una operación con cifras (11:L59–86)

**Cita:** «comisión = comisión base + cómputo usado × precio del cómputo»

**Propuesta**, tras la tabla de unidades (cifras **a rellenar** por quien las conoce; el lector no las tiene):

> **Tres ejemplos, con los valores de hoy.**
>
> | Operación | Cómputo que usa | Comisión |
> | --- | --- | --- |
> | Enviar tokens a otra wallet | … unidades | … |
> | Escribir un comentario de 200 letras en una aplicación | unas … unidades | … |
> | El caso peor: una operación que agota su tope | {{param:gasLimit}} unidades | … |
>
> Esa última cifra es el saldo que tienes que tener libre para poder enviar cualquier operación a una aplicación,
> aunque luego pagues mucho menos.

Y en L114–123, lo que falta para el usuario:

> Si una operación agota su tope de cómputo, lo verás como una operación fallida con el motivo «sin cómputo». No sirve
> repetirla: volvería a agotarlo. Casi siempre es un defecto de la aplicación (intenta hacer demasiado de una vez), no
> algo que tú hayas hecho mal. Enviar tokens, aportar stake o votar no pueden agotar su tope.

Usar un solo nombre, «tope de cómputo», también en el título (11:L114) y en 14:L38: «presupuesto» ya significa otra cosa.

### 17. Rehacer el razonamiento de la página 10 (10:L25–33 y L84–88)

**Propuesta para L25–33**, con la razón fuerte primero y sin las frases de efecto:

> **Primera: quienes sostienen la red son personas, y responden.** Quien mantiene un nodo entrega desde su máquina lo
> que la red aloja, vive en algún lugar y está sujeto a sus leyes. Si no pudiera dejar de servir un contenido, la única
> forma de cumplir una orden sería apagar el nodo. Una red así solo podrían sostenerla quienes estuvieran dispuestos a
> incumplir la ley.
>
> **Segunda: hay contenidos que dañan a personas concretas**, y ese daño dura mientras el contenido se sirve: una
> suplantación, una campaña de acoso, datos personales publicados sin permiso. Poder dejar de servirlo es lo único que
> lo detiene.
>
> **Tercera: va a ocurrir.** Hoy cualquiera genera una aplicación en minutos; una estafa se publica con la misma
> facilidad que un blog.
>
> El coste de esta decisión es real: el mismo mecanismo que retira una estafa puede retirar algo legítimo si lo vota
> una mayoría suficiente. El resto de la página explica qué se ha hecho para que eso sea difícil y quede a la vista.

**Para L86** («ninguna persona puede retirar nada de la red por su cuenta»):

> el diseño lo dificulta a propósito: retirar algo de toda la red exige más de dos tercios del stake (hoy los reúne una
> sola persona, el autor; ver el final de esta página), cada medida exige más acuerdo cuanto más grave es, y todo queda
> a la vista.

**Para L88** («Hay cosas sobre las que no existe un desacuerdo razonable… actuar, y deprisa»):

> El mecanismo no fija qué motivos valen: lo decide en cada caso quien vota, con el motivo por escrito. El criterio que
> el autor declara para sus propios votos es retirar lo que casi todos los ordenamientos persiguen: el terrorismo y la
> violencia organizada, el daño a menores, el acoso, el fraude y la exposición de datos personales sin consentimiento.
> En otros casos, como el discurso de odio, las leyes no coinciden, y vale lo dicho arriba sobre los niveles.

Quitar L11 «Se parece más a una universidad que a una gran corporación.» Y en L13, pasar a intención lo que hoy no es
un hecho: «Por eso la red está construida para no tener una empresa que la controle…».

### 18. Contestar en 10 cómo pide una retirada quien no usa la red (10:L47)

**Cita:** «Cualquier persona con una wallet puede pedir que algo se retire de **toda** la red»

**Propuesta (a verificar):**

> Si no usas la red y has encontrado en ella algo que te perjudica, tienes dos caminos. El más rápido: escribir a quien
> mantiene el nodo por el que lo has visto (su contacto está en *(dónde)*); puede dejar de servirlo en su nodo en el
> acto. El otro: pedir la retirada en toda la red, para lo que hace falta una wallet y un depósito de
> {{tokens:reportDeposit}}, que no se devuelve aunque la petición prospere: se reparte entre los primeros … que voten.

### 19. Completar «Ser validador»: compromiso, máquina y contacto (12:L20, L55, L86)

**Propuesta para L86:**

> Si quieres colaborar o ser validador, escribe al autor: por correo a `imoriol@duck.com`, o abriendo una incidencia en
> `https://github.com/oegea/webchain` (esto último es público). Cuenta quién eres, dónde estaría la máquina y cuánto
> tiempo puedes mantenerla.

**Nuevo párrafo en «Qué arriesgas» (a verificar):**

> **El compromiso.** El stake que necesitas te lo cede alguien, normalmente como «obligado a stake» hasta una fecha. Al
> aceptarlo, esos tokens son tuyos y no puedes sacarlos del stake hasta esa fecha. Si antes dejas de mantener el nodo,
> no pierdes nada: puedes mover ese stake a otro nodo. Pero mientras siga en un nodo apagado, cuenta para los dos
> tercios y no firma.

Y en L20, cifras: memoria, disco y coste mensual orientativo de «un servidor pequeño»; en L55, la orden o la pantalla
con que se bloquea un contenido y se publica la declaración.

### 20. Un mapa de la documentación y un solo vocabulario para lo que cambia (01:L19 y L83–87; 11:L13)

**Propuesta para el final de «La idea» (01):**

> Esta documentación tiene tres partes. **Para empezar** (páginas 1 a 5): qué es, el token, cómo se consiguen, cómo
> cuidar tu wallet y los primeros pasos. **El proyecto por dentro** (10 a 14): valores, funcionamiento, validadores,
> reparto del gobierno y seguridad. **Para programadores** (20 a 23). Si solo vas a leer una página más, que sea
> [El token](02-el-token.md).

**Propuesta para 01:L85–86**, tres capas en vez de dos **(a verificar)**:

> - **El núcleo.** El programa que cada persona instala en su nodo: comprueba firmas, lleva las cuentas y rechaza lo
>   que no cuadra. Cambiarlo exige que cada nodo instale un programa nuevo, además de una votación.
> - **Las reglas.** Cómo funciona el stake, qué mayorías hacen falta, cómo es la web. Están guardadas en la propia red
>   y se sustituyen por votación, con más de dos tercios.
> - **Los ajustes.** Números dentro de las reglas (una comisión, un plazo). Se cambian por votación cualquier día; por
>   eso la web pone aquí su valor de hoy.
> - **Las intenciones del autor.** …

Con esto, «Son parte de las reglas, no ajustes» (02:L70) y «las reglas actuales» (03:L40, 05:L54) dejan de ser un
acertijo.

---

## Cambios menores (fuera de los veinte)

- **01:L37**, definir aplicación: «quién publicó qué aplicación (una aplicación es una página web que además guarda
  datos: un foro, una encuesta)».
- **01:L43**, mover «Token» antes de «Operación», o escribir «Enviar tokens (la unidad de la red; se explica enseguida)».
- **01:L57**, nombrar las dos cosas: «…y sirve para dos cosas: pagar la **comisión** de cada operación y, puesto en
  **stake**, dar peso al decidir. Son los dos apartados siguientes.»
- **01:L17**, estirar la analogía: «Y, como en una comunidad de propietarios, la firma de cada vecino no pesa igual:
  pesa según su coeficiente. Aquí el coeficiente es el stake.»
- **01:L47 y L93**, «servidor» → «el ordenador de una empresa», como en L9.
- **01:L95 y 02:L37**, «de muchos en su construcción pero no en su gobierno» → «los ordenadores son de varios, pero las
  decisiones las toma una persona».
- **01:L106**, añadir: «Se consigue pidiéndolo; ver [Cómo se obtienen](03-como-se-obtienen.md).»
- **01:L111**, precisar: «…y lo guardado, también los tokens, puede perderse».
- **02:L25**, quitar `webchain init` de una página para no programadores, o pasarlo a paréntesis final.
- **02:L45–52**, mover la tabla detrás de «Tokens bloqueados» y usar los mismos nombres que la web («Obligado a stake»,
  «No se puede transferir»). Aclarar «como mucho un 5 % cada uno» (¿del total?) y decir de quién es la wallet de la
  reserva y si votará. «red de seguridad» → «colchón».
- **02:L74**, «El fundador puede atarse las manos igual» → decir si lo ha hecho.
- **02:L80**, «basta con dar tu dirección» → «…al autor (contacto en [Primeros pasos](05-primeros-pasos.md))».
- **03:L19**, presentar «proponer»: «Los bloques los escribe, por turnos, uno de los validadores (se dice que lo
  "propone"); los demás lo comprueban y lo firman.»
- **03:L55**, traducir «partir la red en dos»: «…es como firmar dos páginas 57 distintas del libro: si las dos
  circulan, nadie sabe cuál vale».
- **03:L57**, decir si el porcentaje de penalización y el plazo de retirada pueden cambiarse con mi stake dentro.
- **03:L63**, «bloques seguidos y horas»: decir si son las dos condiciones a la vez.
- **03:L63**, añadir: «Puedes sacar o mover tu stake aunque ese nodo esté apagado: la operación la atiende cualquier
  otro nodo» **(a verificar)**.
- **03:L102**, título → «Por qué el total no crece sin freno», o quitar «inflación».
- **03:L117**, añadir tras «unos 30 tokens»: «Con la comisión del ejemplo de abajo, 30 tokens dan para unas 60.000
  operaciones.»
- **04:L51**, decir de qué protege el sello y de qué no: «El sello te protege de una aplicación o de otro sitio que
  imite la pantalla de la contraseña. No te protege del propio nodo por el que entras (ver más abajo)» **(a verificar)**.
- **04:L65**, primera línea del apartado Ledger: «Si no tienes un Ledger, puedes saltarte este apartado.»
- **04:L98**, decir con qué se compara el código de una aplicación.
- **05:L42**, o cambiar el aviso o la notación del resto de la documentación (que escribe «1.000 tokens»).
- **05:L52**, criterios para elegir nodo: que esté firmando, quién lo mantiene, si ha publicado su declaración.
- **05:L58 y 12:L28**, cifra para «algo de saldo libre».
- **10:L62–64**, llevar la parada de emergencia a 11 y dejar aquí una línea.
- **11:L131**, definir «típico».
- **11:L184**, decir si hoy hay wallet publicadora, de quién es y con qué plazo.
- **11:L212**, decir cuál sería la salida si unas reglas rotas bloquean la votación.
- **13:L28, L43, L61, L67**, quitar las cuatro referencias al README y afirmar en nombre propio.
- **13:L34–41**, quitar la tabla repetida o hacer honor a «con más detalle».
- **13:L105**, enlazar el texto legal.
- **14:L44**, decir cuál fue el criterio de cierre.
- **14:L35**, «Según el README, no encontró…» → «No encontró…».
- **Tono, en todas**: quitar los rótulos de franqueza («sin adornos», «de verdad», «honesta», «dicha tal cual»,
  «Lo honrado es», «dichos claramente»). El contenido ya lo es.
- **20:L123–146**, convertir «exporta la clave de la wallet fundadora» en paso numerado antes de abrir la aplicación.

## Lo que no hay que romper al corregir

- 01:L9–17: el problema de partida y los vecinos.
- 01:L67: por qué se cuenta stake y no personas.
- 01:L108–118: «Qué no es» y «Estado actual».
- 02:L19–21: lo suelto no vota; repartir tokens es repartir el gobierno.
- 02:L65–72: las reglas de las restricciones, en frases cortas.
- 03:L44–49: retirar en dos pasos, con su porqué.
- 03:L53–63: «Qué riesgo corres».
- 03:L104–132: el ejemplo con números.
- 04:L13–17, L33–37, L115–122.
- 04:L102–113: fiarse del nodo.
- 05: la forma de pasos numerados con los nombres de los botones.
- 10:L39–60 y L76–82: los niveles y las leyes que no coinciden.
- 11:L35–41 y L116–125.
- 13:L15–20, L45–61, L88–98, L107–111.
- 14:L9–11, L30–36, L42–49, L64–72.
- 20:L18–41 y L105–111: el modelo mental y los cinco pasos del clic.

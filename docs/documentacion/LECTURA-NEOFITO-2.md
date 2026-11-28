# Lectura de neófito (2): dónde no se entiende la documentación

Lector sin conocimientos previos del proyecto. Solo se han leído, en este orden, las páginas de `root/docs/es/`:
01–03 (y, antes de seguir, se ha fijado la prueba de comprensión), 04–05, 10–14 y 20–23. No se ha mirado código ni
ningún otro fichero. Los marcadores `{{…}}` se han leído como «un número» o «una dirección web».

Lo marcado **(a verificar)** afirma algo sobre el funcionamiento que este lector no puede comprobar.

## Resumen en diez líneas

- La documentación es honrada hasta un punto poco habitual: dice quién manda hoy, hace la cuenta del 75 % y admite
  que dos tercios pueden «vaciar un saldo». Eso es lo que mejor funciona, y a Laia la desarma.
- El nudo de Dani (stake sin precio) **no queda desatado**: la mecánica se entiende; el *porqué* del rendimiento y de
  la penalización, no. La frase que lo resuelve existe (01, «Tampoco es el freno…»), pero está escondida y en negativo.
- Hay tres evasivas que una lectora escéptica ve en el acto: «esta página no lo afirma» (02 y 11), «el programa no
  fija de quién es esa clave» (02 y 12), y la ausencia de qué haría el autor si aparece un mercado.
- El mayor poder del proyecto (la wallet publicadora, página 11) no aparece en 01–05, donde se contesta «quién decide».
- Marta entiende la idea y el «no es dinero», y abandona en «Validar» y en las tres capas de 01.
- Las páginas de programadores (20–23) son las mejores del conjunto: modelo mental antes que detalle.

---

## Prueba de comprensión (tras leer SOLO 01–03)

### Dani, contándoselo a un amigo

**(i) Para qué sirve el token y por qué hace falta.**
«No es una moneda, es un cupo de uso. Cada cosa que escribes en la red gasta un poquito de token, y así nadie puede
llenarla de spam con un bot, porque se queda sin. En un servicio normal eso lo arregla el dueño dando cuentas y
límites; aquí no hay dueño, así que el límite tiene que ser algo que tengas tú y puedas pasar a otro sin pedir
permiso. Además, si lo bloqueas en un nodo, es tu voto. No se compra: te lo tiene que dar alguien.»

- **Con seguridad.**
- Frases que lo permiten: 01, «El límite tiene que ser algo que cada persona pueda **tener, gastar y pasar a otra sin
  pedir permiso a nadie**. Eso es el token» y «quien quiera llenar el libro de basura tiene que gastar tokens para
  hacerlo, y se le acaban».

**(ii) Qué es aportar stake y de dónde salen los tokens que se reciben.**
«Apartas tokens y los apuntas como respaldo al nodo de alguien. Siguen siendo tuyos y el voto es tuyo, pero no puedes
gastarlos y sacarlos lleva un plazo. Mientras ese nodo firma bloques, el programa crea tokens nuevos para ti, un tanto
por ciento al año: no te los paga nadie, salen de la nada, y hay que darle a "Cobrar". Como se crean para todos los
que tienen stake en el mismo porcentaje, en realidad nadie gana frente a otro que también lo tenga: el que pierde peso
es el que no lo tiene. Lo que no te sé decir es para qué hace falta crearlos.»

- **La mecánica, con seguridad; el motivo, con dudas.**
- Frases que lo permiten: 03, «son tokens que antes no existían, y se crean para todos los que tienen stake en nodos
  que firman, en el mismo porcentaje» y «**Los tokens nuevos solo se crean como rendimiento del stake**».
- La duda: el motivo que se da tres veces («es la manera de que quien sostiene la red pueda seguir usándola») lo
  desmiente el propio ejemplo de 03: «los 40 tokens del año dan para unas 40.000 operaciones». Nadie necesita
  rendimiento para «seguir usándola». El motivo verdadero parece estar en otra frase («quien deja sus tokens sueltos
  pesa cada año un poco menos»), pero el texto no lo presenta como el motivo.

**(iii) Quién decide las reglas hoy y qué tendría que pasar para que cambie.**
«Hoy decide una persona, el autor, Oriol Egea, porque tiene casi todo el stake, y con más de dos tercios lo que
propones se aprueba en el momento. Para que cambie tiene que ceder tokens suyos a otra gente y que esa gente los ponga
en stake, hasta que él baje a dos tercios o menos. Con su propio plan de reparto seguiría mandando (75 %); tendría que
ceder además unos 6,7 millones de sus 60. No hay fecha. Y el rendimiento no lo arregla solo, porque rinde más quien
más tiene.»

- **Con seguridad.** Es lo mejor explicado de las tres páginas.
- Frases que lo permiten: 02, «**Mientras una sola persona reúna más de dos tercios del stake, esa persona puede
  cambiar cualquier regla sin preguntar a nadie**» y «tendría que pasar a otras personas […] al menos 6,7 millones
  **de sus propios 60**. No hay fecha fijada para eso».

**(iv) Qué arriesga quien aporta stake, si el token no tiene precio.**
«Dinero no. Si el nodo que respaldas firma dos bloques distintos para el mismo sitio, te queman un porcentaje de lo
que tenías ahí, aunque tú no hayas hecho nada: pierdes voto y saldo para usar la red. Y mientras tanto lo tienes
bloqueado, y el porcentaje de castigo lo pueden cambiar votando con tu stake dentro. Ahora, si me preguntas por qué
eso iba a asustar a alguien que quiera hacer trampa… el propio texto dice que no es ese el freno, que lo que aguanta
la red es que los validadores son pocos y conocidos. Entonces no acabo de ver para qué está el castigo.»

- **El qué, con seguridad; el para qué, con dudas.**
- Frases que lo permiten: 02, «Lo que **arriesga** quien aporta stake a un nodo que hace trampa no es dinero: es una
  parte de su capacidad de usar la red y de su voto»; 01, «Tampoco es el freno que tiene una red cuyo token se compra
  y se vende, y no se pretende que lo sea».

**(v) Si esto es una inversión o un negocio de alguien.**
«Inversión, hoy, no: no se vende, no tiene precio y te lo dicen sin rodeos; si alguien te lo ofrece, no es del
proyecto. Negocio… ahí dudo. Dicen que es un experimento de una persona y con código abierto. Pero esa persona tiene
casi todo, su plan le deja el 62 % y quizá la reserva, y casi todo lo que la red reparte va a él. Y admiten que nada
impide que la gente se los venda por fuera. Repiten "a día de hoy" cada vez que hablan del precio. Lo que no dicen es
qué hará él si un día los tokens valen algo.»

- **Con dudas.** Contesto el «hoy» con seguridad; el «y mañana» no puedo.
- Frases que lo permiten: 01, «**No es una inversión.** A día de hoy el token no se vende ni tiene precio, y nadie
  promete que vaya a tenerlo». La que abre la duda: 02, «Con las reglas actuales nadie puede impedir que dos personas
  acuerden por su cuenta, fuera de la red, un pago a cambio de un envío».

**Balance de Dani:** contesta las cinco; dos con seguridad plena (i, iii); tres con dudas (el *motivo* del
rendimiento, el *sentido* de la penalización, y el futuro económico del autor). Ninguna en blanco.

### Marta, con sus palabras

**(i)** «Es como un bono de viajes: cada vez que escribes algo en esas páginas gastas un poquito, para que no venga un
listo a llenarlo todo de porquería. No son euros, no pagas nada de tu bolsillo. Lo que no entiendo es por qué luego
dicen que "pagas una comisión", si no es dinero.»
— **Con seguridad** (01, «En ningún momento pagas euros» y el párrafo «Imagina una red abierta donde publicar no
costase nada»). Le estorba la palabra «pagar».

**(iii)** «Ahora manda el que lo ha hecho, un tal Oriol, porque casi todo lo tiene él; eso lo dicen claro. Para que
cambie tiene que ir repartiendo entre más gente. Lo de los dos tercios y la cuenta del 75 % ya me pierde.»
— **El quién, con seguridad; el cómo, con dudas** (01, «casi todo el stake era de su autor»; 02, «consiste en ceder
tokens a otras personas»). No distingue «tokens» de «stake», que es justo de lo que depende la cuenta.

**(v)** «Dicen que no es para ganar dinero y que no hay que comprar nada. Vale. Pero no sé qué saca él de esto, ni
para qué me serviría a mí.»
— **Con dudas.** Las dos preguntas que se hace («¿qué gana él?», «¿para qué lo quiero yo?») no tienen respuesta en
01–03. La segunda sí la tiene en 10 («para quien aprende por su cuenta, para quien enseña, para un grupo de
investigación, una asociación o un medio pequeño»), adonde Marta no llegará.

---

## A. Páginas 01–05, por persona

### Palabras con dos sentidos (vale para las tres personas)

El glosario de 01 afirma: «Cada palabra tiene en toda la documentación un solo sentido: este». No se cumple en:

| Palabra | Sentido 1 | Sentido 2 (cita) |
| --- | --- | --- |
| **reglas** | La capa intermedia (glosario) | Todo lo votable: 01, «Las reglas de la red (cuánto consume una operación, qué programa ejecutan los nodos, qué contenido deja de mostrarse)»; 02, «**qué reglas rigen**: los ajustes, las reglas, el programa» (las reglas contienen a las reglas). |
| **votar** | Decidir con stake | Operación de una app (01, «votar, otra»; 05, «votar en una encuesta») y firmar bloques (11, «vota por él; si no, vota en blanco»). |
| **firmar** | Tú marcas una operación | Los validadores dan por bueno un bloque («un nodo que firma»). En 23, además, «firmar el libro de visitas». |
| **retirar** | Solo contenido (glosario) | El botón de recuperar stake: 03, «(En la web el botón se llama **Retirar**.)»; 05, «**Tu stake en espera de retirada**» junto a «**Red → Retiradas**». El texto lo avisa, pero la colisión está en la web. |
| **cobrar** | Tú recibes rendimiento | Se te cobra: 03, mismo párrafo, «lo que al final se cobra» y «no puede ni cobrar». |
| **página** | Página web / de esta documentación | Bloque: 01, «Firmar dos bloques distintos para la misma página del libro» (si bloque = página, son dos páginas para la misma página). |
| **nacer** | Creación inicial (02, «Cuántos nacieron») | Llegar ya bloqueados: 02, «Los tokens nacen ya en stake» (dos líneas después de decir que solo se crean por rendimiento). |
| **cuenta** | Wallet (glosario) | «número de cuenta», «cuentas y cuotas», «hace la cuenta», y 04: «Una wallet no es una cuenta en un servidor». |
| **programa** | Programa del nodo | Bots («programas automáticos»); y «el programa crea tokens» antes de definirse cuál. |
| **clave** | Clave secreta de la wallet | Para quien usa banca, «clave» = contraseña; 04 maneja a la vez clave, clave privada, contraseña maestra y 24 palabras. |
| **a nombre de** | 01, «ponerlos a nombre de un nodo» | 03, «quedan anotados a tu nombre en ese nodo». Dos titulares distintos para lo mismo. |

Sinónimos sin avisar: ceder / enviar / dar / repartir / transferir; destruir / quemar; penalizar / castigar / multar;
«quien mantiene un nodo» / «operador» (11 y 13, nunca definido); autor / quien creó la red / wallet fundadora;
aplicación / servicio (20–22).

### 01 · Qué es webchain

**Marta**
- Sin explicar al usarse: «token», «wallet» y «validador» aparecen en el índice («el token, cómo se consiguen tokens,
  cómo cuidar tu wallet […] ser validador») antes de cualquier definición; «las sirve cualquier nodo» («servir»);
  «alquilar un nombre» nunca se explica en 01–05, aunque el menú tiene **Nombres**.
- Hay que leer dos veces: «Todos los nodos guardan lo mismo y enseñan lo mismo, salvo lo que quien mantiene un nodo
  haya decidido no mostrar en el suyo».
- Interrupción que asusta, en medio de un concepto: «(Tu wallet, que se explica enseguida, se guarda en tu navegador
  para cada dirección web: en el nodo de Luis tendrás que traerla […])». Todavía no sabe qué es una wallet.
- Punto de abandono: «¿Por qué dos tercios y no la mitad? […] dos grupos de más de dos tercios comparten por fuerza
  más de un tercio de ese stake, y ese tercio tendría que haber firmado los dos». Falta un ejemplo con vecinos.
- Segundo punto de abandono: las tres capas («una votación que diga desde qué bloque rige»). Para ella sobra en la 01.
- «pagar la comisión» frente a «En ningún momento pagas euros»: para Marta pagar es dinero.
- Pregunta sin respuesta: «¿y yo para qué quiero esto?» y «¿hay algo ya hecho que pueda mirar?».
- Tono: correcto, sin condescendencia. La página promete «No hace falta saber programar» y lo cumple hasta «Stake».
- **Funciona:** el problema de partida («Si publicas algo en el ordenador de otro, quien decide es el otro»), la
  comunidad de vecinos, el coeficiente, el buzón de cristal, «Leer no es una operación».

**Dani**
- No hay ningún puente con lo que ya conoce. «Hay otras redes con libro compartido y token» evita nombrar Bitcoin y
  Ethereum; él se pregunta «¿y aquí quién mina?» y «¿esto es el staking de Ethereum o no?». Una frase lo resolvería.
- El nudo: «Tampoco es el freno que tiene una red cuyo token se compra y se vende, y no se pretende que lo sea: a día
  de hoy la red se apoya, sobre todo, en que quienes validan son pocas personas y se sabe quiénes son». Es la frase
  más importante para él y está en negativo, al final de un apartado, y sin decir cuántos son ni dónde se ve.
- Salto lógico: «Es la manera de que quien sostiene la red pueda seguir usándola y decidiendo sobre ella». ¿Por qué
  iba a dejar de poder usarla?
- Analogía que no dice dónde falla: el coeficiente. En una finca sale del piso que compraste y no se regala; aquí lo
  reparte una persona. «Más abajo se explica de dónde sale» remite a 70 líneas después.
- «El programa crea unos pocos tokens nuevos»: ¿qué programa? («programa del nodo» se define 25 líneas más abajo).
- **Funciona:** «la red no puede contar personas (una persona puede crear mil direcciones en un minuto). Cuenta
  stake» —es la mejor frase de la página para él—; el apartado «Por qué hace falta un token»; «Qué no es».

**Laia**
- «A día de hoy» acompaña cada mención del precio (al menos seis veces en 01–03). Lo lee como «todavía»: promesa
  implícita o puerta abierta. «Nadie promete que vaya a tenerlo» no es «no lo tendrá».
- «su autor» (sección «Quién decide hoy») aparece sin nombre; el nombre llega más tarde, en «Qué no es». No hay ni
  una línea sobre quién es ni cómo contactarle en esta página.
- «se sabe quiénes son» [los validadores]: ¿dónde? ¿cuántos? Dos párrafos después se dice que casi todo el stake es
  de una persona. ¿Hay hoy más de un validador?
- El paréntesis de «Votar» («Hay un caso menor en que quien vota recibe algo […]») le suena a incentivo por votar
  retiradas y aquí no se puede valorar; se repite en 03, 05 y 10.
- «**Quién lo cambia:** quien tiene stake, votando» resulta incompleto leído después de la 11 (wallet publicadora).
- **Funciona, y mucho:** «también crear tokens o vaciar un saldo. No hay una imposibilidad técnica que lo impida»;
  «esa persona decide sola»; «No es anónima», «No es privada», «No es una red donde "nada se puede quitar"»; «casi
  todo se ha probado en una sola máquina». Buscaba la trampa y el texto se la enseña antes.

### 02 · El token

**Marta**
- La página deja de ser para ella en «Tokens con restricción»: «lo que esté parado pasa a tu saldo» («parado» es
  nuevo), «Los tokens nacen ya en stake», y la cuenta «60 de 80 = 75 %».
- «Presupuesto» para un reparto de tokens: para ella presupuesto es dinero.
- **Funciona:** los cuatro pasos numerados, «repartir tokens es repartir el gobierno», a quién pedirlos.

**Dani**
- Paso 4: «**Por eso** quien sostiene la red recibe tokens». No se sigue del paso 3 (que usar consume tokens).
- «De ahí sale el segundo trabajo del token, que es el importante: **decidir**». ¿De dónde? El argumento («no se
  pueden contar personas») está en 01 y aquí no se recuerda.
- «Porque es la misma idea del principio aplicada al arranque» hay que releerlo; «Así quien la usa puede seguir
  usándola mientras crece» no se entiende.
- Sujeto perdido: «esa persona era el autor. Tiene además dos consecuencias…» (¿quién o qué «tiene»?).
- «Hay un límite técnico que conviene conocer»: lo que sigue no es un límite técnico, es que el token es transferible
  y por tanto puede acabar teniendo precio. Dicho así lo entendería a la primera.
- **Funciona:** el aviso «son porcentajes de tokens, no de votos» y el bloque de la cuenta. Es exactamente el error
  que él habría cometido. «El rendimiento no reparte el gobierno: lo conserva».

**Laia**
- Evasiva 1: «Si lo ha hecho, y con qué fechas, se ve en el libro; esta página no lo afirma». El autor escribe la
  página y sabe si lo ha hecho.
- Evasiva 2: «El programa no fija de quién es esa clave» (la reserva). El plan es del autor: puede decir quién la
  tendrá. Con la reserva, el autor llegaría al 77,8 %, y eso sí lo dice el texto.
- Inconsistencia: «Las cifras de esta red (cuántos nacieron, cuántos existen […]) no están escritas aquí porque
  cambian con cada bloque», pero cuántos nacieron no cambia («después ya no se puede cambiar»), y la tabla usa
  100.000.000 como si fuera el dato.
- No se dice en qué estado está el plan en la fecha de la página: ¿se ha hecho algún envío? «no un hecho ya
  ejecutado» no es lo mismo que «no se ha empezado».
- «Dar a alguien una cantidad grande no es hacerle un regalo económico»: cierto solo «a día de hoy»; la frase no
  lleva esa cautela y las del precio sí.
- Pedir tokens por correo revela al autor qué dirección es tuya, y por GitHub a todo el mundo. La 01 avisa: «Quien
  llegue a saber que esa dirección es tuya verá toda su actividad». Aquí solo se dice «(esto último es público)», sin
  sacar la consecuencia.
- Falta la pregunta central: qué hará el autor con sus tokens si aparece quien los compre.
- **Funciona:** «Casi todo el rendimiento y casi todas las comisiones van hoy a quien tiene casi todo el stake»;
  «sigue decidiendo solo»; «No hay fecha fijada para eso»; «nada en el programa le obliga a cumplirlo».

### 03 · Cómo se obtienen, se generan y se destruyen

**Marta**
- «caso peor» es una expresión rara y sin cifra: «bastante más de lo que al final se cobra». ¿Cuánto dejo?
- «alquilar un nombre o un dominio, o crear un almacén de datos adicional»: tres cosas sin explicar.
- **Funciona:** «Es como firmar dos páginas 57 distintas»; el ejemplo con números; «avisa, y tú decides».

**Dani**
- «**No es un interés.** Nadie te lo paga con sus ganancias»: en el staking que él conoce tampoco. La diferencia real
  (aquí no hay precio) no se enuncia como tal; no se le dice «el mecanismo es el mismo que conoces».
- El ejemplo contradice el motivo declarado: 40 tokens = 40.000 operaciones. «Eso es lo que significa aquí
  "rendimiento": margen para usar la red» no explica por qué crear tanto margen.
- «mientras tu nodo no firma, tu stake en él no rinde»: «tu nodo» es el nodo que respaldas, no uno tuyo. En un
  apartado dirigido a quien no tiene nodo, confunde.
- «(la red no permite quedarse sin ningún validador)»: ¿cómo? Paréntesis sin explicación.
- «Si pasa mucho tiempo entre dos bloques, solo cuenta una parte de ese tiempo»: hay que leerlo dos veces.
- Pregunta sin respuesta: ¿por qué el rendimiento no es cero, si el propio texto dice que podría serlo?
- **Funciona:** «Una comparación, y dónde deja de valer» es el modelo a seguir con todas las analogías; «quien deja
  sus tokens sueltos pesa cada año un poco menos»; la separación trampa / inactividad; el plazo «para que quien haga
  trampa no pueda sacar su stake antes de que se le penalice».

**Laia**
- «Ese porcentaje es un ajuste: una votación puede cambiarlo mientras tu stake está dentro». Con una persona con
  mayoría, eso significa que puede subirlo a voluntad; el texto no une las dos frases.
- «Nadie mantiene un nodo por lo que recibe: se hace por sostener la red». Afirmación categórica sobre motivos
  ajenos; tono de convicción más que de descripción.
- Quien presenta la prueba de una doble firma cobra; el depósito de una retirada se reparte entre quienes votan. Con
  el stake concentrado, ambas cosas van al mismo sitio; aquí no se recuerda.
- **Funciona:** «No es un depósito en un banco. Nadie garantiza nada […] no hay a quién reclamar»; «A ti te cuesta lo
  mismo» (mala fe o error); las cifras del ejemplo declaradas «inventadas».

### 04 · Seguridad práctica

**Marta**
- Cuatro secretos con nombres parecidos y sin un cuadro que los separe: clave secreta, 24 palabras / frase de
  recuperación, contraseña maestra, clave privada. Más el sello y la copia cifrada.
- Contradicción aparente: «Una wallet no es una cuenta en un servidor» y, catorce líneas después, «una cuenta es una
  wallet». «Servidor» es además una palabra que la 01 evitó con cuidado.
- Contradicción aparente: «**Nunca** […] en un fichero del ordenador» y después «se descarga un fichero `.json` con
  tus wallets (y tu frase)». Falta decir «sin cifrar».
- Jerga sin explicar: «cifradas», «HTTPS», «perfil de navegador», «huella», «se firma a ciegas», «ordenador
  comprometido», «emulador», «hardware», «repositorio». «los aparatos Ledger» se nombra en «Las 24 palabras» antes
  del apartado que explica qué es.
- Hay que leer dos veces: «la primera siempre, y las siguientes que hayas usado. Si falta alguna que no habías usado,
  se vuelve a crear con **Nueva cuenta**: sale la misma».
- «Entrar por un nodo de alguien en quien confíes, o por el tuyo propio»: no conoce a nadie. Y «que sea la que
  esperas»: ¿cuál debe esperar? No hay forma indicada de saber qué direcciones web son nodos legítimos.
- La lista de aplicaciones alterna «No pueden / No pueden / Sí pueden / No pueden / Sí pueden / Sí pueden»: cuesta
  retenerla. Mejor dos listas.
- **Funciona:** «No existe "he olvidado mi contraseña"»; «Nadie legítimo te las pedirá nunca»; cómo guardar las
  palabras; «Qué hacer si algo va mal», caso por caso; «Si no tienes un Ledger, puedes saltarte este apartado».

**Dani**
- «(no cuál la ha pedido: eso no puede saberlo)» pide releer; se entiende mejor en 22.
- El detalle del Ledger («el Nano S Plus del autor, el 27 de noviembre de 2026») es de cuaderno de laboratorio, pero
  le da confianza.
- **Funciona:** la distinción entre lo que protege el sello y lo que no; «Tu navegador no tiene forma de comprobar
  por sí solo que la web recibida es la aprobada».

**Laia**
- «Lo hecho no se deshace. Un envío confirmado es definitivo», frente a 01: unas reglas nuevas pueden «vaciar un
  saldo» y la red puede «empezar de cero». Definitivo para ti, no para quien tiene dos tercios.
- «Usar la web con cabeza»: único título con un punto paternalista.
- **Funciona:** es la página que menos vende. «La app no es oficial», «Está poco probada», «No se la recomendamos a
  quien no quiera…», «No te protege del propio nodo por el que entras».

### 05 · Primeros pasos

**Marta**
- El atasco real está entre el paso 2 y el 3: «Envíasela a alguien que tenga tokens y quiera cederte algunos». No se
  dice cuánto tardará, cuántos recibirá, para qué le alcanzan, ni qué puede hacer mientras.
- «tanto "1.000" como "1,000" se leen como 1»: alarma, y no dice cómo se escriben los decimales.
- El paso 5 (aportar stake) no recuerda para qué querría hacerlo ella.
- «caso peor», otra vez sin cifra.
- **Funciona:** los nombres exactos de los botones, la numeración, el aviso de que los botones pueden cambiar, «65
  caracteres», «Compara el principio y el final» (en 04).

**Dani**
- Nada que le frene. Echa de menos saber cuántos tokens pedir para publicar una aplicación.

**Laia**
- «Tu voto es público y queda en el libro»: bien dicho. Que el depósito se reparta «entre los primeros que votan»
  vuelve a aparecer sin el «sea cual sea su voto» que solo está en 10.
- **Funciona:** «es su intención para esta etapa, no una regla», repetido donde toca.

---

## B. Páginas 10–14

**¿Dicen al principio para quién son y qué hay que haber leído?** Sí, las cinco, con el mismo formato. Bien.

**¿El orden es bueno?** Sí, con dos reparos:
- La 12 es la continuación natural de la 02 y exige la 11 (larga y técnica) solo por la parada de emergencia y la
  wallet publicadora. Quien venga de 02 con la pregunta «¿y cuándo deja de mandar?» tiene que cruzar 3.900 palabras.
- En la 13, «La fase actual» está al final. Es lo primero que necesita saber quien se plantea ser validador.

**Repeticiones.**
- La cuenta 60/80 = 75 % está casi literal en 02 y en 12 (también la reserva, 77,8 %). Una debería remitir a la otra.
- «No hay una imposibilidad técnica que lo impida. Lo que protege a los demás…» aparece casi igual en 01, 10 y 12.
- El paréntesis del depósito repartido entre votantes: 01, 03, 05 y 10. Sobra en 01 y en 03.

**Cosas que deberían ir antes.**
- La **wallet publicadora** (11: «el mayor poder que existe en el proyecto») no se menciona en 01–05. La 01 contesta
  «**Quién lo cambia:** quien tiene stake, votando», y la 11 dice que este poder es «distinto del que da el stake».
- «Para quién está pensado» (10) debería asomar en 01.
- La tabla de fracciones de 12 (un tercio bloquea, la mitad para, dos tercios deciden, 80 % borra) es lo más claro
  de toda la documentación sobre gobierno; la 02 la necesita, al menos en una línea.

### 10 · Valores

- **¿Razona con rigor por qué se puede retirar material?** En lo esencial, sí. La primera razón es un argumento
  completo, con su reducción al absurdo: «Una red así solo podrían sostenerla quienes estuvieran dispuestos a
  incumplir la ley». La segunda es concreta. La tercera («va a ocurrir») no es una razón para poder retirar, sino la
  constatación de que el problema es real; es la más floja. El coste se reconoce sin adornos: «el mismo mecanismo
  que retira una estafa puede retirar algo legítimo».
- **¿Quién lo decide?** Muy claro: tres vías, alcance creciente, acuerdo creciente. «Retirar no es borrar» y «Retirar
  no toca los saldos» son precisiones útiles. «**El mecanismo no fija qué motivos valen** […] Dos tercios del stake
  pueden retirar cualquier contenido por cualquier motivo» es rigor, no eslogan.
- **Dónde suena a eslogan o se contradice:**
  - «publicar sin pedir permiso […] es valioso», cuando hoy los tokens para publicar hay que pedírselos al autor
    (01: «Los primeros se consiguen pidiéndolos»). Es la contradicción más visible de la página.
  - «El proyecto está en contra [de la censura], y el diseño lo dificulta a propósito», y cuatro párrafos después:
    «esa persona puede aprobar una retirada sola y en el acto». El texto lo resuelve («El límite de hoy»), pero la
    frase inicial debería llevar ya el «cuando el stake esté repartido».
  - «El proyecto» como sujeto de opiniones, cuando es una persona (14: «el proyecto lo mantiene una persona»).
- **Preguntas sin respuesta:** quién puede pedir que se vuelva a mostrar algo retirado y qué cuesta; si se avisa a
  quien publicó; a quién va el depósito cuando un solo votante tiene casi todo el stake.
- **Funciona:** «Si no usas la red y algo en ella te perjudica» (dos caminos sin wallet); «Cuando las leyes no
  coinciden»; el criterio del autor presentado como criterio propio.

### 11 · Cómo funciona

- **¿Se entiende cuánto cuesta una operación?** La estructura sí: fórmula, tabla de unidades, tope, «caso peor»,
  devolución de lo no usado. Lo que falta es **una cuenta hecha en tokens**. El lector tiene la base, el precio por
  unidad y las unidades («unas 1.200», «unas 800», «300»), pero nadie multiplica por él, y no hay cifra para la
  operación más común (enviar). «unos miles de instrucciones» es vago, aunque basta.
- **¿Se entiende qué pasa si se agota?** Sí, y es de lo mejor de la página: se revierte entera, la comisión se cobra,
  queda anotada como fallida, «No sirve repetirla: volvería a agotarlo», «Casi siempre es un defecto de la
  aplicación». La distinción fallida / inválida («Esa no entra en ningún bloque y no cobra nada») es clara. (El
  texto habla de «tope de cómputo»; «presupuesto» se reserva al plan del autor, y eso es coherente.)
- **Dónde no se entiende:**
  - «Quién puede proponer»: el párrafo del participante «típico» hay que leerlo dos veces y no saca la consecuencia
    de hoy: si uno lo tiene casi todo, ¿puede proponer alguien más? **(a verificar)**
  - Términos sin definir: «cola», «operador», «altura» (se define más abajo de su primer uso implícito), «zip»,
    «voto en blanco», «root», «núcleo».
  - «votar» se usa para el consenso (prevoto) y para el gobierno en la misma página.
  - «Si hoy hay una wallet publicadora, cuál es y con qué plazo […] Esta página no lo afirma»: misma evasiva que 02.
- Es larga (unas 3.900 palabras) y mezcla tres públicos: quien usa (costes), el curioso (consenso), quien mantiene
  un nodo (actualización automática).
- **Funciona:** «¿Por qué dos rondas y no una?»; «se detiene: no confirma nada, pero tampoco se parte en dos»; la
  sección de actualización automática, que expone el riesgo antes que la comodidad; «Límites conocidos».

### 12 · Reparto y gobierno

- **¿Deja claro quién decide hoy?** A medias. Lo deduce quien ha leído 02. La página no lo dice con una frase propia
  al principio; en «Lo que esta página no puede asegurar» se retira a «se ve en **Red** y en **Libro**». Bastaría
  repetir la frase fechada de 01.
- **¿Deja claro cómo pasaría el gobierno a otros?** Sí: «No hay un acto de traspaso», tres pasos, y sobre todo «Qué
  pasa cuando el autor deja de tener más de dos tercios», con el tramo intermedio de veto: «nadie decide solo y el
  autor conserva el veto. Es lo que sale de las cuentas». Es la sección más útil para Laia.
- **Problemas:**
  - Contradicción interna: «declina la responsabilidad […] con el argumento de que ya no puede imponerlas **ni
    impedirlas**», y unas líneas antes: «Mientras conserve un tercio o más, **nada se aprueba sin él**».
  - «El punto de partida» termina en un consejo para quien crea una red («lo prudente es aportar primero la parte
    propia y repartir después»), no para quien lee; y no dice si aquí se hizo así.
  - «El proyecto descartó fijar un calendario»: ¿quién es «el proyecto»?
- **Funciona:** la tabla de fracciones; «Una red donde una wallet tiene el 95 % no es gobierno compartido»; la lista
  final de lo que no se puede asegurar.

### 13 · Ser validador

- **¿Qué arriesga quien se mete?** Muy claro, y en buen orden: compromiso, doble firma (con las dos causas reales por
  descuido), inactividad, clave, actualización automática, y «**Tu responsabilidad.** Es el riesgo más serio para
  una persona real».
- **¿Qué fase vive el proyecto?** Lo dice, pero al final. **¿Cómo contactar?** Sí, con lo que conviene contar.
- **Problemas:**
  - «Ningún validador decide solo» contradice a 01 y 02 mientras un nodo reúna más de dos tercios. **(a verificar)**
  - «el proyecto no ha publicado cifras de memoria ni de disco»: honrado, pero el candidato no puede decidir.
  - «fichero de firmas del nodo»: se prohíbe restaurarlo sin decir cómo se llama ni dónde está.
- **Funciona:** «Mantener un nodo y gobernar la red son cosas distintas»; «El programa no vigila el contenido por
  ti»; «las claves son entonces tan seguras como ese sitio».

### 14 · Seguridad del proyecto

- **¿Dice cómo avisar de un fallo?** Sí, completo: dos vías (cuál es privada), qué incluir, dónde probar, y lo que
  no hay («no hay un equipo de guardia ni un programa de recompensas»).
- Es la página más convincente del bloque porque cuenta lo que salió mal: «La 12, pensada para confirmarlo, no lo
  confirmó»; «Dieciocho rondas en las que casi cada una encontró algo dicen sobre todo que la siguiente puede
  encontrar más»; y aclara que el revisor es «un agente de inteligencia artificial nuevo en cada ronda».
- Reparos menores: «montar una red local es cuestión de dos órdenes» no dice cuáles ni enlaza a 20; «el
  identificador del cambio en el repositorio» es jerga para quien no programa.

---

## C. Páginas 20–23 (programador web que no conoce esto)

**¿Se entiende el modelo mental antes de los detalles?** Sí, y muy bien. «No hay servidor tuyo», «No hay sesiones ni
cuentas de usuario», la tabla Leer / Escribir, y «Tu página no puede escribir en el almacén. Solo puede pedir […] que
se ejecute una función de tu lógica. Esa función decide». Después, la aplicación mínima y los cinco pasos de lo que
ocurre al pulsar. «Tus usuarios necesitan tokens» responde la primera objeción antes de que se formule.

**¿Podría escribir mi primera app siguiendo los pasos?** En una red local, casi seguro que sí. Dónde tropezaría:

1. **«(en otra terminal)»** (20). El `alias webchain=…` se definió en la primera terminal; en la segunda no existe, y
   además hay que estar en la carpeta `webchain` para que `../my-app` signifique algo. Primer error garantizado.
   **(a verificar)**
2. **Dos formas de instalar** sin relacionarlas: `git clone` + `alias` (20, 13) y `npm install -g github:…` (22).
3. **El nombre parece obligatorio** en 20; según 22 la aplicación ya responde en `nodo/<identificador>/`.
4. **No sé cuánto cuesta en la red real.** Ningún ejemplo en tokens de publicar el contador, alquilar un nombre 30
   días o pulsar el botón. Ni cuántos tokens pedir.
5. **`--node https://your-node.example`**: no se dice qué nodo usar en la red real.
6. **La vía fácil (arrastrar la carpeta en Apps)** está en 22 y no se menciona en 20.
7. **Contraseñas:** `init` pide una; no se dice si `deploy` la pedirá cada vez, ni dónde queda la clave de
   `wallet new deploy`.
8. **Empaquetadores:** se admite «el framework que prefieras», pero no cómo tratar `import … from '/_/client.js'`
   en un empaquetador (habrá que marcarlo como externo). Tampoco si hay `sessionStorage`. **(a verificar)**
9. **El «ejemplo completo» (23) lleva un fallo declarado**: «No trata las entradas retiradas […] `value.msg` dará un
   error», y la lista de comprobación exige justo eso. Quien copie el ejemplo copia el fallo.

**Qué más falta o chirría.**
- `webchain call <identificador> <operación>` (21) frente a `webchain call <servicio> <método>` (22): aplicación /
  servicio y operación / método / función son lo mismo con tres nombres.
- 22: «Tres cosas a tener en cuenta:» y siguen cuatro.
- 21: la advertencia del `export` parte en dos la lista de «reglas de forma».
- «huella» (20) y «nonce» (22) sin definir; para este público es leve.
- No hay un «hola mundo» solo con `index.html`, sin lógica, que sería el primer paso más corto.

**Lo que funciona especialmente:** «Cómo depurar»; el diseño de claves por prefijo; el aviso sobre `Math.random()`;
«No existe "cobrado pero no entregado"»; las dos tablas de errores separadas por «se cobra / no se cobra»; «Errores
frecuentes».

---

## Lista priorizada de cambios (15)

**1. [01, «Validar»] Decir en positivo qué sostiene hoy la red.**
Cita: «Tampoco es el freno que tiene una red cuyo token se compra y se vende, y no se pretende que lo sea: a día de
hoy la red se apoya, sobre todo, en que quienes validan son pocas personas y se sabe quiénes son.»
Alternativa: «Hay que ser claros con lo que esto significa. En una red cuyo token se compra y se vende, perder stake
es perder dinero, y ese miedo es lo que frena a quien valida. Aquí el token no tiene precio, así que ese freno es
débil: quien hace trampa pierde voto y capacidad de uso, nada más. Lo que hoy sostiene la red no es el stake: es que
quienes validan son pocas personas conocidas (cuántas y quiénes se ve en **Red**). El stake sirve hoy, sobre todo,
para una cosa: saber cuánto pesa el voto de cada uno.» **(a verificar)**

**2. [01, tras «La idea» y en «Qué se ha hecho distinto»] Para quién es, y un puente para quien conoce otras redes.**
Cita: «Hay otras redes con libro compartido y token.»
Alternativa (a): tras «Eso es, en esencia, lo que hace esta red»: «Está pensada para quien quiere publicar algo
pequeño —unos apuntes, una encuesta, el tablón de una asociación— sin depender de una plataforma.»
Alternativa (b): «Si has usado Bitcoin o Ethereum: esto es una cadena de bloques con prueba de participación, como
Ethereum hoy. No hay minería: los bloques los escriben por turnos los nodos que tienen stake. "Aportar stake" es lo
que allí se llama *staking* o delegar, y el "rendimiento" es lo que allí llaman recompensa. La diferencia no está en
el mecanismo, sino en que aquí el token no se compra ni se vende: lo que allí es rentabilidad, aquí es solo más voto
y más capacidad de uso.» **(a verificar)**

**3. [02, paso 4; y las frases gemelas de 01 y 03] Dar el motivo real del rendimiento.**
Cita: «**4. Por eso quien sostiene la red recibe tokens.** […] es la forma de que quien participa pueda seguir usando
la red y decidiendo sobre ella.»
Alternativa: «**4. Quien compromete sus tokens no debe perder peso por hacerlo.** Quien aporta stake no puede gastar
esos tokens y carga con el riesgo de la penalización. A cambio, el programa crea tokens nuevos en proporción a su
stake. El efecto no es "ganar": es que, con el tiempo, pesa un poco más quien tiene sus tokens comprometidos y un
poco menos quien los tiene sueltos. No hace falta para pagar comisiones (con muy pocos tokens se hacen miles de
operaciones): es una regla sobre quién pesa.» **(a verificar que esa es la intención del diseño)**

**4. [01, «Lo que lees aquí es "cómo es hoy"»] Nombrar el poder que no depende del stake.**
Cita: «**Quién lo cambia:** quien tiene stake, votando.»
Alternativa: «**Quién lo cambia:** quien tiene stake, votando. Con una excepción que conviene conocer desde el
principio: el programa de los nodos puede actualizarse solo con lo que publique una wallet concreta (la "wallet
publicadora"), si una votación la ha autorizado. Quien controla esa wallet cambia el programa de los nodos que se
actualizan solos sin una votación por cada versión. Si existe hoy y de quién es se ve en **Red → Gobierno**; lo
explica [Cómo funciona](11-como-funciona.md).» **(a verificar)**

**5. [02 y 11] Sustituir «esta página no lo afirma» por el hecho, fechado.**
Citas: 02, «Si lo ha hecho, y con qué fechas, se ve en el libro; esta página no lo afirma.» · 02, «El programa no
fija de quién es esa clave.» · 11, «Si hoy hay una wallet publicadora, cuál es y con qué plazo […] Esta página no lo
afirma.»
Alternativa 02: «Cuando se escribió esta página (noviembre de 2026), el autor [había / no había] hecho esos envíos
[con vencimientos en …]. Cómo está hoy se ve en el **Libro**.»
Alternativa reserva: «La clave de la wallet de reserva la tiene [el autor]. A efectos de voto, por tanto, la reserva
cuenta como suya mientras no la ceda.»
Alternativa 11: «Cuando se escribió esta página, [no había ninguna wallet publicadora autorizada / la wallet
publicadora era del autor, con un plazo de N horas]. Cómo está hoy se ve en **Red → Gobierno**.»
**(a verificar: completar los corchetes con el hecho)**

**6. [02, «Lo que "vale" un token»] Contestar qué hará el autor si aparece un mercado.**
Cita: «Si alguien te propone comprar o vender tokens de esta red, te los presenta como una oportunidad o te promete
una rentabilidad, no actúa en nombre de este proyecto.»
Añadir: «¿Y el autor? Tiene la mayoría de los tokens, así que la pregunta es legítima. Su intención declarada es [no
vender tokens ni aceptar dinero por cederlos]. Es una intención, como todas las de esta documentación: nada en el
programa se lo impide. Lo comprobable es que cada envío suyo queda en el libro.»
**(a verificar: solo si el autor lo suscribe; si no, decir expresamente que no asume ese compromiso)**
Y cambiar «Hay un límite técnico que conviene conocer» por «Hay algo que el proyecto no controla».

**7. [10, «De dónde parte»] Reconocer que hoy sí hay que pedir permiso.**
Cita: «publicar sin pedir permiso —un texto, una herramienta, el trabajo de un grupo— es valioso».
Añadir a continuación: «Hoy esto es un objetivo, no un hecho. Para publicar hacen falta tokens, y los primeros hay
que pedírselos a quien los tenga: en la práctica, al autor. Mientras sea así, publicar aquí depende de que una
persona quiera cedértelos. Deja de depender de ella en la medida en que los tokens estén en más manos.»
Y en «La posición sobre la censura»: «El proyecto está en contra, y el diseño lo dificulta **cuando el stake está
repartido**; hoy no lo está, y más abajo se dice qué supone.»

**8. [12, «En la posición del autor»] Quitar la contradicción con el veto.**
Cita: «declina la responsabilidad por las decisiones que adopte la red, con el argumento de que ya no puede
imponerlas ni impedirlas.»
Alternativa: «…con el argumento de que ya no puede imponerlas. Conviene leerlo junto a lo dicho arriba: mientras
conserve un tercio o más sí puede impedirlas (nada se aprueba sin él), y mientras controle la wallet publicadora
conserva ese otro poder.» **(a verificar con el texto de la página Legal)**

**9. [13] La fase, arriba; y corregir «Ningún validador decide solo».**
Cita: «Un bloque es definitivo cuando lo firman validadores con más de dos tercios del stake que valida. Ningún
validador decide solo.»
Alternativa: «…del stake que valida. Con el stake repartido, ningún validador decide solo. Hoy no es así: mientras
un nodo reúna más de dos tercios del stake que valida, sus firmas bastan para confirmar un bloque, y sin él la red
se detiene.» **(a verificar)**
Añadir tras «Qué conviene haber leído antes»: «**En qué fase está esto:** una red pequeña, en pruebas. Hoy se entra
como validador por acuerdo con el autor, que cede el stake mínimo a personas de su confianza. El contacto está al
final de la página.»

**10. [01, «Validar»] Explicar los dos tercios con vecinos.**
Cita: «¿Por qué dos tercios y no la mitad? Porque con esa cifra dos bloques distintos no pueden ser definitivos a la
vez sin que se note: dos grupos de más de dos tercios comparten por fuerza más de un tercio de ese stake, y ese
tercio tendría que haber firmado los dos. Firmar dos bloques distintos para la misma página del libro es **la
trampa**…»
Alternativa: «¿Por qué dos tercios y no la mitad? Imagina nueve vecinos con el mismo coeficiente: una página vale con
siete firmas. Para que valieran dos páginas 57 distintas harían falta siete firmas en cada una, catorce en total, y
solo hay nueve vecinos: al menos cinco tendrían que haber firmado las dos. Esas firmas dobles quedan a la vista de
todos. Si bastase la mitad más uno (cinco de nueve), con que un solo vecino firmase las dos ya habría dos páginas
válidas. Firmar dos versiones distintas de la misma página del libro es **la trampa**…»

**11. [01, 02, 03] Paquete de términos (cinco frases).**
- 01: «ponerlos a nombre de un nodo» → «apuntarlos como respaldo de un nodo. Siguen a tu nombre: quien mantiene el
  nodo no puede tocarlos ni vota con ellos». Glosario: «Tokens tuyos apartados como respaldo de un nodo».
- 01, «Votar»: «Las reglas de la red (cuánto consume una operación, qué programa ejecutan los nodos, qué contenido
  deja de mostrarse)» → «Cómo funciona la red (cuánto consume una operación, con qué reglas se decide, qué programa
  ejecutan los nodos) y qué contenido deja de mostrarse».
- 02: «**qué reglas rigen**: los ajustes, las reglas, el programa…» → «**cómo funciona la red**: los ajustes, las
  reglas, el programa…».
- 02: «Los tokens nacen ya en stake» → «Los tokens llegan ya en stake».
- 02: «(cuántos nacieron, cuántos existen, cuántos están en stake y de quién) no están escritas aquí porque cambian
  con cada bloque» → «Con esta red nacieron [100.000.000] de tokens. Cuántos existen hoy, cuántos están en stake y
  de quién cambia con cada bloque, y por eso no está escrito aquí». **(a verificar la cifra)**
- 03: «mientras tu nodo no firma, tu stake en él no rinde» → «mientras el nodo que respaldas no firma…».

**12. [04, al principio] Un cuadro con los secretos, y dos frases que se contradicen.**
Citas: «Una wallet no es una cuenta en un servidor.» · «Nunca en una foto, en la nube, en un correo, en un chat ni
en un fichero del ordenador.»
Añadir tras «Qué es una wallet»:
«Hay tres cosas secretas, y no son lo mismo (en el banco "clave" y "contraseña" son sinónimos; aquí no):

| Qué | Para qué sirve | Si la pierdes |
| --- | --- | --- |
| **Las 24 palabras** | Lo recuperan todo, en cualquier navegador. Van en papel. | Si además pierdes el navegador, no hay remedio. |
| **La contraseña maestra** | Abre tus wallets en este navegador. | Se rehace con las 24 palabras. |
| **La clave privada** | El secreto de una sola wallet. Solo te importa si añadiste una "con clave privada". | Esa wallet se pierde. |»

Alternativas: «Una wallet no es una cuenta de usuario guardada en el ordenador de una empresa (aunque la web la llame
a veces "cuenta")». · «…ni en un fichero sin cifrar del ordenador». **(a verificar el cuadro)**

**13. [05, paso 2] Decir qué esperar al pedir tokens, y cómo se escriben los decimales.**
Cita: «3. Envíasela a alguien que tenga tokens y quiera cederte algunos.»
Alternativa: «3. Envíasela a alguien que tenga tokens y quiera cederte algunos. Hoy, en la práctica, es el autor (su
contacto está aquí abajo). Ten en cuenta tres cosas. Es una persona, no un servicio: puede tardar [unos días] en
contestar. Al escribirle sabrá que esa dirección es tuya, y por GitHub lo sabrá cualquiera: si te importa, pide con
una wallet distinta de la que vayas a usar después. Y mientras esperas puedes hacer todo lo que no necesita tokens:
abrir aplicaciones y consultar el **Libro** y la **Red**. Lo habitual es recibir [N] tokens, que dan para [publicar
una aplicación pequeña y varios cientos de operaciones].» **(a verificar los corchetes)**
En el paso 4.3, añadir: «Los decimales se escriben con punto o con coma: 1.5 o 1,5.» **(a verificar)**

**14. [03, 05 y 11] Poner cifra al «caso peor» y hacer una cuenta en tokens.**
Cita (03): «para firmar una operación hay que tener libre el **caso peor** de su comisión, que es bastante más de lo
que al final se cobra».
Alternativa: «para firmar una operación hay que tener libre lo máximo que esa operación podría llegar a consumir,
aunque luego consuma mucho menos y se te devuelva la diferencia. Ahora mismo ese máximo es de {{tokens:…}} para las
operaciones de stake. Regla práctica: deja siempre libres al menos {{tokens:…}}.» **(a verificar que existan esos
marcadores; si no, crearlos)**
En 11, tras la fórmula del caso peor, un ejemplo: «Enviar tokens, hoy: usa unas [N] unidades, así que cuesta
{{tokens:baseFee}} + [N] × {{tokens:gasPrice}} = [X]. Para poder firmarlo tienes que tener libres {{tokens:baseFee}}
+ 25.000 × {{tokens:gasPrice}} = [Y].» **(a verificar)**

**15. [20, «Probarla en tu máquina»] Que el primer paso no falle, y decir cuánto cuesta de verdad.**
Cita: «**1. Publica tu carpeta y dale un nombre** (en otra terminal):»
Alternativa: «**1. Publica tu carpeta.** Abre otra terminal, entra en la carpeta `webchain` y repite la línea del
`alias` (solo vale en la terminal donde se escribió). […] La aplicación ya responde en
`http://localhost:8080/s1f…/`. Ponerle un nombre es opcional: […]. También puedes publicar sin terminal: en
`http://localhost:8080`, en **Apps**, arrastra la carpeta.» **(a verificar)**
Añadir a «Tus usuarios necesitan tokens»: «**Cuánto cuesta en la red real, hoy:** publicar este contador (menos de
1 KB), unos [X]; un nombre de seis letras durante 30 días, [Y]; cada pulsación del botón, del orden de [Z].»
**(a verificar)**
Y, fuera de la redacción: corregir en 23 el `load()` del ejemplo para que compruebe `hidden`, en vez de avisar de
que no lo hace.

---

## Veredicto por página

| Página | Veredicto | Motivo en una línea |
| --- | --- | --- |
| 01 Qué es | **CASI** | Honrada y bien armada; pierde a Marta en «Validar» y en las tres capas, y no desata el nudo de Dani (cambios 1, 2, 4, 10). |
| 02 El token | **CASI** | La cuenta del 75 % es ejemplar; fallan el paso 4, las dos evasivas y el silencio sobre un posible mercado (3, 5, 6). |
| 03 Cómo se obtienen | **CASI** (cerca de LISTA) | Mecánica clara y buen ejemplo; el motivo del rendimiento no convence y el «caso peor» no tiene cifra (3, 14). |
| 04 Seguridad práctica | **CASI** | Contenido excelente y nada vendedor; a Marta le faltan el cuadro de secretos y menos jerga (12). |
| 05 Primeros pasos | **CASI** (cerca de LISTA) | Se puede seguir; el hueco está en la espera de los primeros tokens (13). |
| 10 Valores | **CASI** | Razona con rigor; «sin pedir permiso» choca con la realidad de hoy (7). |
| 11 Cómo funciona | **CASI** | Explica bien el fallo por tope; falta una cuenta en tokens y sobra una evasiva (5, 14). |
| 12 Reparto y gobierno | **CASI** | El tramo de veto está muy bien; contradicción en la responsabilidad y no afirma el «hoy» (8). |
| 13 Ser validador | **CASI** | Riesgos muy claros; la fase va al final y «ningún validador decide solo» no es cierto hoy (9). |
| 14 Seguridad del proyecto | **LISTA** | Dice cómo avisar y qué no garantiza. |
| 20 El modelo | **CASI** | El mejor modelo mental del conjunto; el paso «en otra terminal» puede fallar a la primera (15). |
| 21 La lógica | **LISTA** | Completa y ordenada. |
| 22 La web y la API | **LISTA** | Retoques menores («Tres cosas» que son cuatro; servicio / aplicación). |
| 23 Ejemplo | **CASI** | El ejemplo «completo» incumple su propia lista de comprobación. |

Ninguna página está NO LISTA para su público declarado. Para el perfil de Marta, la 02 a partir de «Tokens con
restricción» y la 01 a partir de «Validar» sí lo estarían: convendría decirle al principio de la 01 hasta dónde le
basta leer («Si solo quieres usar la red, te basta con llegar hasta "Wallet y dirección" y saltar a Primeros pasos»).

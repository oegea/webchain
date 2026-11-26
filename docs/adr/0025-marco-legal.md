# 0025 · Marco legal: una página razonada, y qué puede y qué no puede afirmar

**Estado:** vigente. Amplía y en parte sustituye el apartado «Sobre la regulación» de
[0021](0021-naturaleza-del-proyecto.md).

## Contexto

El autor pidió una política legal «bien hecha» que:

- razone por qué esto no es un producto financiero, sino una red que varias personas, físicas o jurídicas,
  deciden respaldar colaborativamente para desplegar aplicaciones web;
- diga que el proyecto se niega a que la red se use para especular o a que los tokens se vendan por dinero;
- explique a quien visita desde la UE por qué el token no es un instrumento financiero ni queda sujeto a MiCA,
  citando la norma;
- prohíba los usos ilícitos y explique que los validadores tienen herramientas para moderar;
- recoja la posición del autor: es el creador de la tecnología y no su proveedor, y declina responsabilidad
  desde que deja de reunir la mayoría de stake capaz de decidir (2/3).

0021 había optado por no hacer afirmaciones jurídicas en la web. Esa prudencia dejaba sin respuesta preguntas
legítimas de quien llega: ¿esto es legal?, ¿quién responde?, ¿a quién pido que retiren algo?

## Decisión

Una página `#/legal`, parte de la web del root, en los mismos idiomas que el resto, enlazada desde el pie, desde
«Acerca de» y desde la pestaña de retiradas. Diez apartados:

1. Qué es esta red.
2. Quién interviene (autor, operadores, stakers, quien publica, quien usa) y de qué responde cada uno.
3. Por qué el token no es un producto financiero.
4. Sobre la compraventa y la especulación.
5. Qué no se tolera.
6. Cómo se retira contenido ([0024](0024-retirada-de-contenido.md)).
7. Quién responde de qué: del contenido, del gobierno de la red y del token.
8. Datos y privacidad.
9. Sin garantías.
10. Cambios en este texto.

### Cómo está argumentado el apartado del token

Se cita la norma y se razona sobre hechos comprobables, en este orden:

- **No es un instrumento financiero** (Directiva 2014/65/UE, art. 4.1.15 y anexo I sección C; art. 4.1.44): no
  representa participación, deuda ni derecho a beneficios pagados por un emisor, y no se negocia.
- **MiCA** (Reglamento (UE) 2023/1114). La página **reconoce que el token encaja en la definición de
  criptoactivo** del art. 3.1.5, que es amplísima. Negarlo sería el punto más débil de todo el texto. Lo que se
  sostiene es que el Reglamento no regula la existencia de un criptoactivo sino tres conductas —oferta al
  público, admisión a negociación, prestación de servicios— y que ninguna se da. Subsidiariamente, se citan las
  exenciones del art. 4.3: a) ofrecidos gratuitamente y b) creados automáticamente como recompensa por mantener
  el registro o validar.
- **Qué cambiaría la conclusión**: que alguien lo ofrezca al público o pida su admisión a negociación (el art.
  4.4 retira las exenciones en ese caso).
- **No se invoca la exclusión de los servicios «totalmente descentralizados»** (considerando 22). Mientras una
  sola wallet tenga la mayoría del stake, no sería cierto, y la página lo dice.

### Responsabilidad: tres planos que no deben mezclarse

Durante la redacción el autor precisó: «una cosa es el contenido y su censura; otra, la responsabilidad porque
la red decida empezar a vender el token y actualicen el root para ello. En el momento en que yo ya no soy dueño
de la red, si empiezan a ofertar el token, deberían ser ellos los responsables». El apartado 7 se organizó en
consecuencia:

- **Contenido.** Responde quien publica. Cada operador responde de lo que sirve su nodo, y tiene medios para
  retirarlo. Se apoya en el esquema del Reglamento (UE) 2022/2065 (arts. 6, 8 y 16).
- **Gobierno.** Decide quien reúne más de 2/3 del stake. El autor declina responsabilidad por las decisiones de
  la red desde que deja de reunir esa mayoría, por dos principios: es creador y no proveedor, y el gobierno
  queda efectivamente en manos de terceros.
- **Token.** Si quienes gobiernen deciden ofrecerlo o comercializarlo, son ellos, como oferentes, quienes asumen
  las obligaciones. El autor no participará.

Junto a la declaración del autor, la página muestra **en vivo** qué porcentaje del stake reúne la wallet
fundadora y dice expresamente si la declaración es ya aplicable o todavía no. Hoy no lo es.

### Reglas de redacción

- Afirmaciones de hecho, comprobables en la propia red, y citas de artículos concretos.
- Se dice lo que el proyecto *sostiene* y por qué; no se promete un resultado ante una autoridad.
- No se publica ningún dato de contacto personal. El canal para avisos es el repositorio público.
- El texto forma parte del servicio root: solo cambia por votación, y queda constancia de cada versión.

## Alternativas descartadas

- **Mantener la reserva de 0021 y no razonar nada.** Deja al visitante sin respuestas y al operador sin marco.
- **Afirmar que el token «no es un criptoactivo».** Falso con la definición del Reglamento en la mano.
- **Afirmar que MiCA no aplica por ser una red descentralizada.** No es cierto mientras el stake esté
  concentrado.
- **Términos de uso con aceptación obligatoria** (casilla antes de usar la red). No hay prestador con quien
  contratar, y la red se puede usar sin pasar por esta web.
- **Un documento aparte, fuera de la red.** Cambiaría sin votación y sin rastro.

## Consecuencias

- Quien llega encuentra qué es esto, qué no se tolera y cómo pedir una retirada.
- **Límites que este registro deja escritos, porque la página no puede resolverlos por sí sola:**
  - Una declaración unilateral no determina quién responde: lo determinan los hechos y, llegado el caso, una
    autoridad o un juez. La página sirve para dejar constancia de la posición y de los hechos en que se apoya.
  - Lo que el autor haya hecho mientras controlaba la red no se traspasa al ceder el control. La cesión vale
    hacia adelante.
  - «Ceder la mayoría a terceros de confianza» debe ser real: si quienes la reciben actúan siguiendo
    instrucciones del autor, o este conserva la capacidad de recuperarla, el control sigue siendo suyo de hecho.
    Cuanto más repartido y más independiente, más sólido el argumento.
  - Mantener un nodo es alojar contenido, con o sin mayoría de stake: el autor responde del suyo como cualquier
    otro operador.
  - El rendimiento del stake es el punto que más se parece a un producto financiero. Se explica como retribución
    por respaldar la validación; reducirlo o suprimirlo es un ajuste que se cambia por votación.
  - Las exenciones del art. 4.3 de MiCA y su lectura por las autoridades nacionales pueden evolucionar. Las citas
    se contrastaron con el texto consolidado y el reglamento interactivo de la ESMA; conviene que un profesional
    las revise antes de abrir la red a terceros.
- Si los hechos cambian, el texto deja de ser cierto y hay que cambiarlo: es parte de lo que se vota.
- La lista de usos prohibidos compromete a los validadores a atender las peticiones de retirada.

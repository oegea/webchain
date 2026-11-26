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

### Apartado 8, ampliado: datos personales y RGPD

A petición del autor («una argumentación bien hecha, citando jurisprudencia real, que defienda mi punto de vista
frente a otras redes distribuidas establecidas que operan dentro de la Unión»), el apartado 8 pasa de cuatro
párrafos a una exposición en siete partes: qué datos trata la red y cuáles no; si una dirección de wallet es un
dato personal; quién decide cada tratamiento; con qué base jurídica; el derecho de supresión; la comparación con
otras redes; y lo que el texto no afirma.

**Fuentes, comprobadas una a una antes de citarlas.** Solo se citan resoluciones cuya existencia, fecha y
sentido se verificaron:

| Fuente | Para qué se cita |
| --- | --- |
| TJUE, *Lindqvist*, C-101/01 (6.11.2003) | Publicar en internet datos de terceros es un tratamiento, y no una actividad doméstica: responde quien publica. |
| TJUE, *Google Spain*, C-131/12 (13.5.2014) | La tutela puede consistir en impedir el acceso a una información sin eliminarla de su origen. |
| TJUE, *Breyer*, C-582/14 (19.10.2016) | El concepto de dato personal es relativo a los medios de quien lo tiene; y garantizar el funcionamiento de un sitio es un interés legítimo. |
| TJUE, *Fashion ID*, C-40/17 (29.7.2019) | La responsabilidad se limita a las operaciones cuyos fines y medios se determinan realmente. |
| TJUE, *Scania*, C-319/22 (9.11.2023) | Mismo criterio relativo, aplicado a un identificador técnico. |
| TJUE, *EDPS contra SRB*, C-413/23 P (4.9.2025) | Un dato seudonimizado no es personal en todos los casos ni para cualquier persona. |
| CEPD, Directrices 02/2025, v. 2.0 (7.7.2026) | Leídas en su texto: ap. 26 (clave pública), 35 (datos en claro), 42 a 45 (papel de los nodos; la tecnología no es por sí un tratamiento), 50 (la imposibilidad técnica no excusa) y 103 (supresión). |

**Cómo está argumentado**, y por qué así:

- **No se afirma que la jurisprudencia declare lícita una red como esta.** No existe tal sentencia, y el texto lo
  dice. Las sentencias se citan por lo que resuelven, como piezas de un razonamiento propio.
- **Se cita también lo que no favorece.** Las directrices del CEPD desaconsejan guardar datos personales en una
  cadena, recomiendan redes con permiso y advierten de que los nodos pueden ser responsables cuando ejercen una
  influencia decisiva. Omitirlo habría sido la forma más rápida de que el apartado no resistiera una lectura
  informada.
- **La supresión se presenta como lo que es:** el punto donde la tecnología encaja peor. Se explica qué se
  ofrece (no pedir datos; dejar de servir) y se dice expresamente que no se sostiene que dejar de servir
  equivalga siempre a suprimir.
- **La comparación con otras redes** subraya lo que el autor quería destacar: aquí las solicitudes de retirada
  se atienden, cada operador puede cumplir en su jurisdicción con las autoridades y con los derechos de las
  personas, y eso forma parte de las reglas y del software, no de la voluntad de una empresa. Se evita afirmar
  qué hace o no cada red concreta: se habla «por lo general».
- **Se apoya en hechos del propio software**, que la batería de pruebas comprueba: el nodo no guarda direcciones
  IP ([0033](0033-declaracion-del-operador-pie-y-api.md)) y las apps no pueden conectar con servidores ajenos
  ([0030](0030-https-dominio-verificado-y-aislamiento.md)).

Límites: la sentencia *EDPS contra SRB* se verificó por su referencia oficial y por comentarios de varios
despachos, no leyendo su texto íntegro; y *Scania*, *Fashion ID*, *Google Spain* y *Lindqvist* se citan por su
doctrina conocida. Antes de usar este apartado frente a terceros conviene que un profesional contraste cada
cita con el texto de la sentencia.

### Sin compromisos de futuro sobre la venta de tokens

Las primeras versiones decían que el autor «no venderá» tokens, que «no participará» en una oferta futura y que
no pedir la admisión a negociación era «un compromiso expreso». El autor pidió retirarlo: no quiere
comprometerse a algo que no puede garantizar. Si la red creciera, él hubiese dejado de gobernarla y sus tokens
llegasen a tener valor, buscaría venderlos, cumpliendo entonces lo que la ley exija.

El texto pasa a describir **la situación actual**: a día de hoy el autor no vende tokens ni los ofrece al
público a cambio de dinero, servicios ni otra contraprestación; no se ha solicitado la admisión a negociación ni
se ha anunciado la intención de hacerlo. Y dice expresamente que eso describe el presente, no el futuro, y que
si cambia, el texto cambiará y quien ofrezca tokens asumirá sus obligaciones.

Es más honesto y no debilita el razonamiento: las exenciones en que se apoya dependen de lo que se hace, no de
lo que se promete. Lo único que las retira es comunicar la intención de solicitar la admisión a negociación, y
eso sigue sin ocurrir.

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

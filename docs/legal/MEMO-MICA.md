> **Nota del repositorio (29-11-2026).** Análisis jurídico encargado por el autor para fijar su posición; se guarda aquí
> por decisión suya. Es un análisis de trabajo, con sus dudas y riesgos a la vista, no un dictamen. La posición que se
> publica en la web está en `root/docs/<idioma>/15-el-token-y-la-ley.md` y en la página Legal. Un hecho ha cambiado
> desde que se escribió: los tokens para probar la red ya no se piden por un medio de contacto sino con un botón de la
> propia web, sin intervención del autor y sin ningún dato (ADR 0049); donde el memo habla de correo o GitHub, léase así.

# MEMO — El token de la red frente a MiCA y normas vecinas (UE / España)

Fecha de cierre de la investigación: 28 de noviembre de 2026.
Destinatario: el autor del proyecto. Las partes A, B y E son solo para él; la parte C es el texto propuesto para la web.

## Cómo leer este documento

Cada afirmación lleva una etiqueta de la clase de respaldo que tiene:

| Etiqueta | Significado |
| --- | --- |
| **[NORMA]** | Texto articulado de una norma (literal, versión oficial en español) |
| **[CONSIDERANDO]** | Considerando de la norma (sirve para interpretar; no es articulado) |
| **[AUTORIDAD]** | Criterio publicado por ESMA, Comisión Europea, CNMV, CEPD u otra autoridad (no vinculante salvo que se diga) |
| **[SENTENCIA]** | Sentencia del TJUE |
| **[DOCTRINA]** | Comentario de despachos, blogs profesionales o académicos |
| **[ANALOGÍA]** | Razonamiento propio de este memo; no lo ha dicho nadie con autoridad |

Lo que no he podido leer directamente en la fuente primaria se marca como **(no verificado en fuente primaria)**. No hay ninguna cita ni número de asunto que no haya leído en su texto, salvo donde se indica.

Hechos sobre los que se razona: los del encargo, con las precisiones posteriores del autor, que separan dos planos:

- **Plano (a), validadores = pacto privado.** El autor cede stake a personas que conoce personalmente y que forman parte del proyecto, por acuerdo individual, sin convocatoria ni oferta al público; puede ceder con restricciones técnicas («no transferible», «debe seguir en stake durante un plazo»); no exige que el receptor mantenga un nodo.
- **Plano (b), tokens para probar = disponibles para quien los pida.** Una cantidad pequeña, más o menos la misma para todos, sin pedir nada a cambio, sin pedir ni guardar datos personales, sin preguntar para qué. El autor puede negarse, pero no condiciona.

---

## Resumen ejecutivo

1. **El token es un «criptoactivo» de MiCA** (art. 3.1.5) del tipo «distinto de fichas referenciadas a activos o fichas de dinero electrónico». No es una «ficha de consumo» pura (también da voto). El autor es, con toda probabilidad, su **«emisor»** (controló la creación: considerando 20) y, cuando entrega tokens a quien los pide, hace algo que la norma trata como **«oferta pública» gratuita**. La posición no puede descansar en negar esto.
2. **La base firme es el art. 4.3.a):** cuando el criptoactivo «se oferte gratuitamente», **todo el título II** («El presente título no se aplicará») queda fuera, incluida la exigencia de ser persona jurídica y el libro blanco. El considerando 26 lo dice con más fuerza: «ningún requisito del presente Reglamento debe aplicarse». La Comisión Europea, en el Q&A 2671 de ESMA (actualizado el 21-05-2026), confirma que quien cumple las condiciones del art. 4.3 «no está obligado a elaborar un libro blanco».
3. **No he encontrado ningún Q&A de ESMA, ni criterio de la CNMV, ni sentencia, que interprete la gratuidad del art. 4.3.a)** (airdrops, «datos personales», «otros beneficios»). Todo lo que hay sobre eso es doctrina de despachos y analogía. El respaldo de la letra de la norma es fuerte; el de su interpretación en los puntos finos (correo de contacto, comisiones de red, nodo del receptor), no existe todavía.
4. **El autor no presta servicios de criptoactivos**: respaldo fuerte (definiciones; considerando 93 sobre validadores; considerando 83 sobre software de monederos; Q&A 2067 de la Comisión sobre staking propio; Q&A 2417 sobre el envío de tokens propios).
5. **El argumento «no hay oferta pública» es el más débil** y conviene no usarlo como base: el criterio consolidado de ESMA en folletos (Q&A 978, actualizado el 09-09-2026) dice que la entrega gratuita en la que el receptor **decide si acepta** sí es una oferta, «por contraprestación cero». Y el considerando 15 del Reglamento de folletos trata como ofertas (exentas) las dirigidas «a familiares o amistades personales».
6. **Lo que haría perder la posición** depende casi todo del autor: comunicar intención de admisión a negociación (art. 4.4), recibir algo a cambio (dinero, datos, tareas, compromisos), o prestar un servicio (custodiar claves ajenas, cambiar tokens). Lo que hagan terceros no le convierte en oferente, pero sí cambia el entorno (ver B).
7. **Dos correcciones urgentes en la web actual** (detalle en E): hoy afirma «No hay oferta al público» y «Sus tokens no se ofrecen al público», y «no hay emisor». Las tres frases son más de lo que el análisis sostiene.

---

## 1. Textos (transcripción literal, español oficial)

Fuente de todo este apartado: Reglamento (UE) 2023/1114, DOUE L 150 de 9.6.2023, copia oficial del BOE: <https://www.boe.es/doue/2023/150/L00040-00205.pdf> (ficha: <https://www.boe.es/buscar/doc.php?id=DOUE-L-2023-80808>; EUR-Lex: <https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32023R1114>). Transcrito del PDF del BOE; solo se han deshecho los guiones de fin de línea.

### 1.1 Artículo 3, apartado 1 (definiciones) **[NORMA]**

> 5) «criptoactivo»: una representación digital de un valor o de un derecho que puede transferirse y almacenarse electrónicamente, mediante la tecnología de registro distribuido o una tecnología similar;

> 9) «ficha de consumo»: un tipo de criptoactivo utilizado únicamente para dar acceso a un bien o un servicio prestado por su emisor;

> 10) «emisor»: una persona física o jurídica u otra empresa que emite criptoactivos;

> 12) «oferta pública»: una comunicación a personas, de cualquier forma y por cualquier medio, que presenta información suficiente sobre los términos de la oferta y los criptoactivos que se ofertan de modo que permite a potenciales titulares decidir si adquieren dichos criptoactivos;

> 13) «oferente»: la persona física o jurídica, u otra empresa, o el emisor, que oferta al público criptoactivos;

> 15) «proveedor de servicios de criptoactivos»: una persona jurídica u otra empresa cuya actividad o negocio consiste en la prestación profesional de uno o varios servicios de criptoactivos a clientes y que está autorizada a prestar servicios de criptoactivos de conformidad con el artículo 59;

> 16) «servicio de criptoactivos»: cualquiera de los servicios y actividades, en relación con cualquier criptoactivo, que se enumera a continuación:
> a) custodia y administración de criptoactivos por cuenta de clientes;
> b) gestión de una plataforma de negociación de criptoactivos;
> c) canje de criptoactivos por fondos;
> d) canje de criptoactivos por otros criptoactivos;
> e) ejecución de órdenes relacionadas con criptoactivos por cuenta de clientes;
> f) colocación de criptoactivos;
> g) recepción y transmisión de órdenes relacionadas con criptoactivos por cuenta de clientes;
> h) asesoramiento en materia de criptoactivos;
> i) gestión de carteras de criptoactivos;
> j) prestación de servicios de transferencia de criptoactivos por cuenta de clientes;

Otras definiciones útiles del mismo artículo:

> 17) «custodia y administración de criptoactivos por cuenta de clientes»: la guarda o el control, por cuenta de clientes, de criptoactivos o de los medios de acceso a esos criptoactivos, en su caso en forma de claves criptográficas privadas;

> 22) «colocación de criptoactivos»: la comercialización, en nombre o por cuenta del oferente o de una parte vinculada al oferente, de criptoactivos a compradores;

> 26) «prestación de servicios de transferencia de criptoactivos por cuenta de clientes»: la prestación de servicios de transferencia, por cuenta de una persona física o jurídica, de criptoactivos de una dirección o cuenta de registro distribuido a otra;

> 45) «datos personales»: los datos personales tal como se definen en el artículo 4, punto 1, del Reglamento (UE) 2016/679;

(El punto 45 importa: «datos personales», en el art. 4.3, es el concepto del RGPD, no uno propio.)

### 1.2 Artículo 4 completo **[NORMA]**

> **Artículo 4. Ofertas públicas de criptoactivos distintos de fichas referenciadas a activos o fichas de dinero electrónico**
>
> 1. No se ofertará al público un criptoactivo distinto de una ficha referenciada a activos o de una ficha de dinero electrónico en la Unión a menos que quien lo oferte:
> a) sea una persona jurídica;
> b) haya elaborado el correspondiente libro blanco de criptoactivos de conformidad con el artículo 6;
> c) haya notificado el libro blanco de criptoactivos de conformidad con el artículo 8;
> d) haya publicado el libro blanco de criptoactivos de conformidad con el artículo 9;
> e) haya elaborado las comunicaciones publicitarias, si las hubiere, en relación con dicho criptoactivo de conformidad con el artículo 7;
> f) haya publicado las comunicaciones publicitarias, si las hubiere, en relación con dicho criptoactivo de conformidad con el artículo 9;
> g) reúna los requisitos para los oferentes establecidos en el artículo 14.
>
> 2. El apartado 1, letras b), c), d) y f), no se aplicará a ninguno de los siguientes tipos de ofertas públicas de criptoactivos distintos de fichas referenciadas a activos o fichas de dinero electrónico:
> a) una oferta a menos de 150 personas físicas o jurídicas por Estado miembro, cuando estas personas actúen por cuenta propia;
> b) cuando a lo largo de un período de 12 meses, que comienza al principio de la oferta, la contraprestación total de la oferta pública de un criptoactivo en la Unión no exceda de 1 000 000 EUR, o la cantidad equivalente en otra moneda oficial o en criptoactivos;
> c) la oferta de un criptoactivo dirigida exclusivamente a inversores cualificados y en la que solo dichos inversores cualificados puedan ser titulares de los criptoactivos.
>
> 3. El presente título no se aplicará a las ofertas públicas de criptoactivos distintos de fichas referenciadas a activos o fichas de dinero electrónico cuando concurra alguna de las circunstancias siguientes:
> a) el criptoactivo se oferte gratuitamente;
> b) el criptoactivo se cree automáticamente como recompensa por el mantenimiento del registro distribuido o la validación de operaciones;
> c) la oferta se refiera a una ficha de consumo que proporcione acceso a un bien o servicio que exista o esté en funcionamiento;
> d) el titular del criptoactivo solo tenga derecho a utilizarlo a cambio de bienes y servicios en una red limitada de comerciantes con acuerdos contractuales con el oferente.
>
> A los efectos de la letra a) del párrafo primero, no se considerará que un criptoactivo se oferta gratuitamente cuando los compradores deban facilitar o comprometerse a facilitar datos personales al oferente a cambio de dicho criptoactivo, ni cuando el oferente de un criptoactivo reciba de los potenciales titulares de dicho criptoactivo cualquier tipo de honorarios, comisiones u otros beneficios monetarios o no monetarios a cambio del mencionado criptoactivo.
>
> Cuando, por cada período de 12 meses a partir del comienzo de la oferta pública inicial, la contraprestación total de la oferta pública de un criptoactivo en la Unión en las circunstancias a que se refiere el párrafo primero, letra d), exceda de 1 000 000 EUR, el oferente enviará una notificación a la autoridad competente que contenga una descripción de la oferta y explique por qué la oferta está exenta de lo dispuesto en el presente título en virtud del párrafo primero de la letra d).
>
> Sobre la base de la notificación a que se refiere el párrafo tercero, la autoridad competente adoptará una decisión debidamente justificada cuando considere que la actividad no puede acogerse a una exención como red limitada con arreglo al párrafo primero, letra d), e informará de ello al oferente.
>
> 4. Las excepciones enumeradas en los apartados 2 y 3 no se aplicarán cuando el oferente, u otra persona que actúe en su nombre, dé a conocer en cualquier comunicación su intención de solicitar la admisión a negociación de un criptoactivo distinto de una ficha referenciada a activos o de una ficha de dinero electrónico.
>
> 5. No se requerirá una autorización como proveedor de servicios de criptoactivos en virtud del artículo 59 para la custodia y administración de criptoactivos por cuenta de clientes ni para la prestación de servicios de transferencia de criptoactivos en relación con aquellos criptoactivos cuyas ofertas públicas estén exentas en virtud del apartado 3 del presente artículo, a menos que:
> a) exista otra oferta pública del mismo criptoactivo y dicha oferta no se beneficie de la exención, o
> b) el criptoactivo ofertado se admita en una plataforma de negociación.
>
> 6. Cuando la oferta pública del criptoactivo, distinto de una ficha referenciada a activos o de una ficha de dinero electrónico, se refiera a una ficha de consumo que proporcione acceso a bienes y servicios que aún no existan o aún no estén operativos, la duración de la oferta pública, de acuerdo con la descripción del libro blanco de criptoactivos, no excederá de 12 meses a partir de la fecha de publicación del libro blanco de criptoactivos.
>
> 7. Toda oferta pública del criptoactivo distinto de una ficha referenciada a activos o de una ficha de dinero electrónico, que se realice con posterioridad, se considerará una oferta pública separada a la que son de aplicación los requisitos del apartado 1, sin perjuicio de la posible aplicación de los apartados 2 o 3 a la oferta pública posterior.
>
> No se exigirá ningún libro blanco de criptoactivos adicional a ninguna oferta pública del criptoactivo distinto de una ficha referenciada a activos o de una ficha de dinero electrónico, realizada con posterioridad, siempre que se haya publicado un libro blanco de criptoactivos de conformidad con los artículos 9 y 12 y la persona responsable de su elaboración autorice por escrito su uso.
>
> 8. Cuando la oferta pública de un criptoactivo distinto de una ficha referenciada a activos o de una ficha de dinero electrónico esté exenta de la obligación de publicar un libro blanco de criptoactivos con arreglo a los apartados 2 o 3, pero dicho libro se elabore de forma voluntaria, será de aplicación el presente título.

### 1.3 Considerandos **[CONSIDERANDO]**

**Ofertas gratuitas, recompensas por validación y fichas de consumo — considerando 26:**

> (26) Con el fin de garantizar un enfoque proporcionado, ningún requisito del presente Reglamento debe aplicarse a las ofertas públicas de criptoactivos, distintos de fichas referenciadas a activos o fichas de dinero electrónico, que se ofrezcan gratuitamente o que se creen automáticamente como recompensa por el mantenimiento de un registro distribuido o la validación de operaciones en el contexto de un mecanismo de consenso. Además, no debe aplicarse requisito alguno cuando las ofertas de fichas de consumo den acceso a un bien o servicio existente que permita al titular obtener el bien o utilizar el servicio, ni cuando el titular de los criptoactivos tenga derecho a utilizarlos a cambio de bienes y servicios en una red limitada de comerciantes con acuerdos contractuales con el oferente. Tales exenciones no deben incluir los criptoactivos que representen mercancías almacenadas que el comprador no tenga intención de recoger tras la compra. Tampoco debe aplicarse la exención de red limitada a los criptoactivos que suelen estar diseñados para una red de proveedores de servicios en continuo crecimiento. La autoridad competente debe evaluar la exención de red limitada cada vez que una oferta, o el valor agregado de más de una oferta, supere un determinado umbral, lo que significa que una nueva oferta no debe beneficiarse automáticamente de una exención de una oferta anterior. Dichas exenciones deben dejar de aplicarse cuando el oferente, u otra persona que actúe en su nombre, comunique la intención de solicitar la admisión a negociación o los criptoactivos exentos sean admitidos a negociación.

Dos observaciones: (i) **los considerandos no desarrollan cuándo una oferta deja de ser gratuita**; la regla de los datos personales y de los «honorarios, comisiones u otros beneficios» está solo en el articulado (art. 4.3, párrafo segundo). No hay considerando que la explique. (ii) El final del considerando 26 va más lejos que el art. 4.4: dice que las exenciones «deben dejar de aplicarse» también cuando «los criptoactivos exentos sean admitidos a negociación», sin precisar por iniciativa de quién. El articulado (art. 4.4) solo recoge la comunicación de la intención por «el oferente, u otra persona que actúe en su nombre». Prevalece el articulado, pero el considerando es un riesgo interpretativo (ver apartado 7 y B).

**Tipos de criptoactivo y fichas de consumo — considerando 18 (final):**

> […] Por último, el tercer tipo son los criptoactivos que no son ni «fichas referenciadas a activos» ni «fichas de dinero electrónico», y cubre una gran variedad de criptoactivos, incluidas las fichas de consumo.

**Activos no transferibles — considerando 17:**

> (17) Los activos digitales que no pueden transferirse a otros titulares no entran en la definición de criptoactivos. Por consiguiente, los activos digitales que solo sean aceptados por el emisor o el oferente y que sean técnicamente imposibles de transferir directamente a otros titulares deben quedar excluidos del ámbito de aplicación del presente Reglamento. Entre los ejemplos de tales activos digitales cabe citar los programas de fidelización en los que los puntos por fidelidad pueden intercambiarse por beneficios solo con el emisor u oferente de dichos puntos.

**Emisor — considerando 20:**

> (20) […] Los emisores de criptoactivos son las entidades que controlan la creación de criptoactivos.

**Proveedor de servicios — considerando 21 (final):**

> […] Toda persona que preste profesionalmente servicios de criptoactivos de conformidad con el presente Reglamento debe considerarse un «proveedor de servicios de criptoactivos».

**Servicios totalmente descentralizados, «sin intermediario» y emisor no identificable — considerando 22:**

> (22) El presente Reglamento debe aplicarse a las personas físicas y jurídicas y a determinadas otras empresas, así como a los servicios y actividades de criptoactivos que realicen, presten o controlen, directa o indirectamente, también cuando parte de dichas actividades o servicios se lleven a cabo de forma descentralizada. Cuando los servicios de criptoactivos se presten de manera totalmente descentralizada sin recurrir a un intermediario, no deben entrar en el ámbito de aplicación del presente Reglamento. El presente Reglamento incluye los derechos y las obligaciones aplicables a los emisores de criptoactivos, los oferentes y las personas que soliciten la admisión a negociación de criptoactivos, así como a los proveedores de servicios de criptoactivos. Cuando los criptoactivos no tengan un emisor identificable no deben entrar en el ámbito de aplicación de los títulos II, III o IV del presente Reglamento. No obstante, los proveedores de servicios de criptoactivos que presten servicios en relación con tales criptoactivos deben entrar en el ámbito de aplicación del presente Reglamento.

**Por qué se exige persona jurídica — considerando 23:**

> (23) Para garantizar que toda oferta pública de criptoactivos distintos de fichas referenciadas a activos o de fichas de dinero electrónico, que puedan tener un uso financiero y toda admisión a negociación de criptoactivos en una plataforma de negociación de criptoactivos (en lo sucesivo, «admisión a negociación») en la Unión sean objeto del seguimiento y la supervisión adecuados por parte de las autoridades competentes, se requiere que todos los oferentes o personas que soliciten la admisión a negociación sean personas jurídicas.

**Exenciones del apartado 2 — considerando 27:**

> (27) Con miras a garantizar un enfoque proporcionado, los requisitos del presente Reglamento de elaborar y publicar un libro blanco de criptoactivos no deben aplicarse a las ofertas de criptoactivos distintos de fichas referenciadas a activos o fichas de dinero electrónico dirigidas a menos de 150 personas por Estado miembro, o dirigidas exclusivamente a inversores cualificados que vayan a ser los únicos potenciales titulares de esos criptoactivos. Las pymes y las empresas emergentes no han de estar sujetas a cargas administrativas excesivas y desproporcionadas. En consecuencia, es preciso establecer una exención de la obligación de elaborar un libro blanco de criptoactivos cuando la contraprestación total de una oferta pública de criptoactivos distintos de fichas referenciadas a activos o fichas de dinero electrónico en la Unión no exceda de 1 000 000 EUR a lo largo de un período de 12 meses.

**Admisión a negociación y publicación de precios no son, por sí, oferta — considerando 28:**

> (28) La mera admisión a negociación o la publicación de los precios de compra y venta no debe considerarse, en sí o por sí misma, una oferta pública de criptoactivos. Dicha admisión o publicación solo debe constituir una oferta pública de criptoactivos cuando incluya una comunicación que constituya una oferta pública con arreglo al presente Reglamento.

**Protección de consumidores en ofertas exentas — considerando 29:**

> (29) Aunque algunas ofertas de criptoactivos distintos de fichas referenciadas a activos o fichas de dinero electrónico están exentas de diversas obligaciones del presente Reglamento, la normativa de la Unión que garantiza la protección de los consumidores, como la Directiva 2005/29/CE del Parlamento Europeo y del Consejo o la Directiva 93/13/CEE del Consejo, incluida toda obligación de información que en ellos se recoja, sigue siendo aplicable a las ofertas públicas de criptoactivos cuando impliquen una relación entre empresa y consumidor.

**Software de monederos no custodiados — considerando 83 (frase final):**

> […] Los proveedores de equipos o programas informáticos de monederos no custodiados por terceros no deben entrar en el ámbito de aplicación del presente Reglamento.

**Validadores, nodos y mineros — considerando 93 (inicio):**

> (93) Un proveedor de prestación de servicios de transferencia de criptoactivos ha de ser una entidad que transfiera, por cuenta de un cliente, criptoactivos de una dirección o cuenta de registro distribuido a otra. Tal servicio de transferencia no debe incluir a los validadores, nodos o mineros que puedan formar parte de la confirmación de una operación y la actualización del estado del registro distribuido subyacente. […]

**Ámbito territorial.** No hay un considerando que lo desarrolle para las ofertas; lo fija el articulado **[NORMA]**:

> Artículo 2.1. El presente Reglamento se aplicará a toda persona física o jurídica y a determinadas empresas que participen en la emisión, la oferta pública y la admisión a negociación de criptoactivos o que presten servicios relacionados con los criptoactivos en la Unión.

y el art. 4.1 («No se ofertará al público […] en la Unión»). El considerando 31 solo reparte la competencia de notificación (Estado miembro del domicilio social; para oferentes de terceros países, el Estado donde pretendan ofrecer). El autor reside en España y su web está en 13 idiomas: está dentro del ámbito territorial sin discusión. La Comisión, en el Q&A 2671 **[AUTORIDAD]**, habla de «the limited territorial scope of MiCA» para concluir que la «admisión a negociación» del art. 4.4 es la que se produce en una plataforma operada por un proveedor establecido en la Unión (ver apartado 7).

---

## 2. Alcance de la exención de gratuidad del art. 4.3.a)

### 2.1 ¿Excluye todo el título II?

**Sí, por el texto.** **[NORMA]** El art. 4.3 empieza: «El presente título no se aplicará a las ofertas públicas […] cuando […] a) el criptoactivo se oferte gratuitamente». El «presente título» es el título II (arts. 4 a 15): cae el art. 4.1 entero —incluida la letra a), «sea una persona jurídica»—, el libro blanco (arts. 6, 8, 9, 12), las comunicaciones publicitarias (art. 7), el desistimiento (art. 13), las obligaciones del art. 14 y la responsabilidad del art. 15.

Contraste que lo confirma **[NORMA]**: el apartado 2 dice otra cosa («El apartado 1, letras b), c), d) y f), no se aplicará»), es decir, deja en pie las letras a), e) y g). El legislador distinguió deliberadamente entre eximir de unas letras (apartado 2) y sacar del título (apartado 3).

**[CONSIDERANDO]** El considerando 26 va más allá: «ningún requisito del presente Reglamento debe aplicarse».

**[AUTORIDAD]** Comisión Europea, Q&A de ESMA n.º 2671 (publicado 09-05-2025; respuesta actualizada el 21-05-2026), <https://www.esma.europa.eu/publications-data/questions-answers/2671>: «The offeror can benefit from the exemptions provided in Articles 4(2) and 4(3) provided that the conditions laid down therein are respected. Consequently, in those cases offerors are not under an obligation to draw a white paper for that crypto-asset.» La respuesta se ocupa del libro blanco, no de la persona jurídica; sobre esta última solo hay el texto.

**[AUTORIDAD] (no verificado en fuente primaria)** La FMA austriaca, en su página sobre emisión de criptoactivos distintos de ART/EMT, recoge —según el extracto que devuelve el buscador; la página rechaza el acceso automatizado (HTTP 403)— que una oferta gratuita está exenta y que «Ein Angebot gilt dabei nicht als kostenlos, wenn im Tausch dafür personenbezogene Daten zur Verfügung gestellt werden müssen (Artikel 4 Abs 3 lit a MiCAR)». Es una reproducción de la norma, no una interpretación. <https://www.fma.gv.at/querschnittsthemen/markets-in-crypto-assets-regulation-micar/emission-von-anderen-kryptowerten-als-art-oder-emt-und-deren-zulassung/>

**[DOCTRINA]** Osborne Clarke («Utility Token nach MiCAR», extracto del buscador, no leído entero): el título II, incluida la obligación de libro blanco, no se aplica en absoluto en ciertos supuestos, «etwa wenn der Kryptowert kostenlos angeboten wird». <https://www.osborneclarke.com/de/insights/utility-token-nach-micar>

**Límite que queda [NORMA]:** el art. 4.8 («pero dicho libro se elabore de forma voluntaria, será de aplicación el presente título»). No publiques nada que se llame o parezca un «libro blanco de criptoactivos».

### 2.2 Qué dice el párrafo que define cuándo no es gratuita

Literal en 1.2. Tiene dos ramas, y las dos exigen un intercambio («a cambio de»):

1. «cuando los compradores **deban facilitar o comprometerse a facilitar** datos personales **al oferente a cambio de** dicho criptoactivo»;
2. «cuando el oferente […] **reciba de los potenciales titulares** […] cualquier tipo de honorarios, comisiones u otros beneficios monetarios o no monetarios **a cambio del** mencionado criptoactivo».

Tres elementos textuales que sostienen la posición del autor **[NORMA + ANALOGÍA en su aplicación]**:

- **«deban»**: es una exigencia del oferente, no cualquier dato que llegue a su conocimiento.
- **«a cambio de»** (dos veces): hace falta relación de contraprestación, no mera coincidencia.
- **«reciba de los potenciales titulares»**: el beneficio tiene que venir del receptor y llegar al oferente.

### 2.3 Cómo lo interpretan ESMA, la Comisión y los supervisores

**No he encontrado ningún Q&A de ESMA ni de la Comisión sobre airdrops, «free offers», «personal data» u «other benefits» en el art. 4.3 de MiCA.** Revisé (i) los Q&A relevantes en la web de ESMA uno a uno (2067, 2071, 2342, 2417, 2551, 2552, 2607, 2654, 2671), (ii) un índice de terceros con 57 Q&A de ESMA sobre MiCA (<https://www.headlesslaw.com/mica/level-3/q-and-a/esma>; puede no estar completo), y (iii) varias búsquedas web dirigidas. Tampoco he encontrado criterio de la CNMV (su documento «Preguntas y respuestas Reglamento MiCA» de 15-12-2025 trata solo de proveedores de servicios: <https://www.cnmv.es/docportal/Legislacion/FAQ/FAQ_MICA.pdf>), ni de BaFin, AMF, AFM, Banco de Irlanda o MFSA. El único Q&A que roza el art. 4.3 es el 2671, citado arriba.

Lo que hay es doctrina de despachos, y es **restrictiva** **[DOCTRINA]**:

- Axis Advisory / Croke Fairchild (D. Lopez Kurtz, E. Elisar), «Are Airdrops Actually Exempt Under MiCA?», 15-07-2025, <https://crokefairchild.com/2025/07/are-airdrops-actually-exempt-under-mica/>: sostienen que las direcciones de wallet «while pseudonymous, may be identifiable if linked to ancillary data»; que, por analogía con una sentencia del TJUE en materia de daños del RGPD, «non-monetary benefits under MiCA need not meet a materiality threshold», de modo que «any value derived by the offeror may suffice to disqualify an airdrop from exemption»; que no minimizar datos (por ejemplo, registrar IP) «could result in the airdrop being classified as a non-free offer»; y que «Even informal statements, such as a tweet hinting at future exchange listings, may trigger» el art. 4.4. El artículo no cita ninguna guía de ESMA. Es la lectura más dura que he encontrado; conviene tomarla como el peor caso razonable.
- Otras guías de despachos (resúmenes del buscador, no leídas enteras) coinciden en que un airdrop condicionado a tareas («retweet, follow, KYC, registration») puede no ser gratuito.

### 2.4 ¿Una dirección de wallet es «dato personal» a esos efectos?

- **[NORMA]** MiCA remite al RGPD (art. 3.1.45). El RGPD define dato personal como información sobre persona física «identificada o identificable».
- **[AUTORIDAD]** CEPD, Directrices 02/2025 sobre blockchain, versión 2.0 adoptada el 7-07-2026, <https://www.edpb.europa.eu/system/files/2026-07/edpb_guidelines_202502_blockchain_v2_en.pdf>, glosario, ap. 137: «A wallet address/account/public key is an identifier linked to a cryptographic key pair in a blockchain network. This identifier qualifies as personal data under Article 4 GDPR **when it can be associated with an identified or identifiable natural person**». Y ap. 26: «If the user is a natural person and those public keys can be used to identify the individuals by means reasonably likely to be used […] then those identifiers qualify as personal data.» Es decir: **no siempre, pero sí cuando quien la trata puede vincularla a una persona.**
- **[SENTENCIA]** TJUE, Sala Primera, 4-09-2025, C-413/23 P, *SEPD/JUR* (<https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:62023CJ0413>), ap. 82: «la existencia de información adicional que permita identificar al interesado no implica, por sí sola, que deba considerarse que los datos seudonimizados constituyen, de cualquier forma y para cualquier persona, datos personales»; ap. 76-77: para quien dispone de la información adicional siguen siendo personales; para quien recibe solo el seudónimo pueden no serlo si no puede razonablemente reidentificar. (Interpreta el Reglamento 2018/1725, cuyo concepto de dato personal es el mismo del RGPD.)

**Aplicación [ANALOGÍA]:** si al autor le llega **solo** una dirección recién creada, sin nombre, correo ni otro dato que la vincule a alguien, es defendible que para él no es un dato personal. Si le llega **junto con** un correo o un usuario de GitHub, la combinación sí lo es. Por eso el punto débil no es la dirección, sino el canal.

Y aunque la dirección fuese dato personal, quedaría el argumento textual más fuerte: **no se facilita «a cambio de» el criptoactivo; es el destino de la entrega.** Apoyo por analogía en una norma hermana:

- **[NORMA, de otra directiva → ANALOGÍA]** La fórmula del art. 4.3 («faciliten o se comprometan a facilitar datos personales») es casi idéntica a la del art. 3.1 de la Directiva (UE) 2019/770, de contenidos y servicios digitales (<https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32019L0770>), que sí aclara el límite: se aplica cuando el consumidor «facilite o se comprometa a facilitar datos personales al empresario, **salvo cuando los datos personales facilitados por el consumidor sean tratados exclusivamente por el empresario con el fin de suministrar los contenidos o servicios digitales** […] y el empresario no trate esos datos para ningún otro fin». Su considerando 25 añade que no se aplica cuando «el empresario recabe datos personales exclusivamente para suministrar contenidos o servicios digitales». MiCA no contiene esa salvedad expresa, y nadie con autoridad ha dicho que deba leerse así; pero es el modelo legislativo evidente, y da la pauta de conducta: **el único dato que se recibe es el imprescindible para entregar, y no se usa ni se guarda para nada más.**

### 2.5 ¿Que el receptor contacte por correo por decisión propia es «exigir»?

No hay criterio de autoridad. **[ANALOGÍA]**

- A favor: el texto dice «deban facilitar […] a cambio de». Un correo es el medio que el receptor elige para pedir; el autor no pide identidad, no la comprueba, no la conserva y no condiciona nada a ella. Con la pauta de la Directiva 2019/770, un dato que solo sirve para atender la petición no es contraprestación.
- En contra: si el **único** camino para conseguir tokens obliga de hecho a revelar un correo o una cuenta de GitHub (ambos datos personales), un supervisor estricto puede decir que el receptor «debe» facilitarlos. La doctrina restrictiva citada iría por ahí.
- **Conclusión práctica:** el riesgo se elimina casi del todo si existe **al menos un canal que no exija identidad** (ver A, «haz»), y si los mensajes se borran tras la entrega. Mientras el correo o GitHub sean los únicos canales, este es un punto débil real, aunque de probabilidad baja.

### 2.6 ¿Las comisiones de red que el receptor paga después, y que cobra un validador que es el propio oferente, son «comisiones o beneficios a cambio»?

No hay criterio de autoridad. **[ANALOGÍA]**, con cuatro razones a favor del autor:

1. **No son «a cambio del criptoactivo».** La comisión retribuye la inclusión de una operación en un bloque; la paga cualquier usuario, haya recibido sus tokens del autor o de otro, y la cobra quien propone el bloque, sea quien sea.
2. **Se pagan en el propio token entregado y una parte se destruye.** El autor nunca puede recibir del receptor más que una fracción de lo que él mismo le regaló. Económicamente es la devolución parcial de un regalo, no un precio.
3. **No es condición de la entrega.** El receptor puede no usar nunca los tokens.
4. El criterio de ESMA sobre «contraprestación oculta» en folletos (Q&A 978, abajo) mira si la entrega gratuita **sustituye** a un beneficio cuantificable que el receptor habría recibido en otra forma. Aquí no sustituye a nada.

En contra: la letra dice «cualquier tipo de […] comisiones u otros beneficios monetarios o no monetarios», y la doctrina restrictiva sostiene que no hay umbral de importancia. Mientras el autor sea el proponente de casi todos los bloques, la imagen «regalo tokens y me vuelven comisiones» existe. Se debilita sola a medida que haya más validadores; y se debilitaría del todo si la parte destruida fuese el 100 % (decisión de diseño que no recomiendo tomar por este motivo: sería un ajuste, y el argumento ya es defendible).

**Valoración:** defendible con solidez; no respaldado por autoridad.

---

## 3. ¿Hay siquiera «oferta al público»?

### 3.1 Origen de la definición

**[NORMA]** MiCA art. 3.1.12 (arriba) copia casi palabra por palabra el art. 2.d) del Reglamento (UE) 2017/1129, de folletos (<https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32017R1129>):

> d) «oferta pública de valores»: una comunicación a personas, de cualquier forma y por cualquier medio, que presenta información suficiente sobre los términos de la oferta y los valores que se ofertan de modo que permita a un inversor decidir la adquisición o suscripción de dichos valores. Esta definición también será aplicable a la colocación de valores a través de intermediarios financieros;

Diferencias: MiCA dice «potenciales titulares» en lugar de «un inversor», y «decidir si adquieren» en lugar de «decidir la adquisición o suscripción». Ninguna de las dos definiciones exige precio, ni un número mínimo de destinatarios, ni que la comunicación sea «pública» en sentido coloquial: basta una «comunicación a personas».

### 3.2 Interpretación consolidada en folletos: entregas gratuitas

**[AUTORIDAD]** ESMA, Q&A n.º 978 «Free offers» (antes Q&A 4.2 del documento ESMA31-62-1258; respuesta actualizada el 09-09-2026), <https://www.esma.europa.eu/publications-data/questions-answers/978>:

> «ESMA considers that where securities are generally allotted free of charge no prospectus should be required. In the case of allocations of securities (which are almost invariably free of charge) where there is no element of choice on the part of the recipient, including no right to repudiate the allocation, there is no "offer of securities to the public" within the meaning of Article 2(d) of the Prospectus Regulation. This is because the definition refers to a communication containing "sufficient information to enable an investor to decide to purchase or subscribe for the securities". Where no decision is made by the recipient of the securities, there is no offer for the purposes of the Prospectus Regulation. […]
> Offers of free shares, where the recipient decides whether to accept the offer, are regarded as an offer for zero consideration. As such, they would fall within the exemption under Article 3(2) of the Prospectus Regulation, and accordingly a PR approved prospectus may not be required.
> This analysis does not prevent Competent Authorities from assessing whether an offer, presented as an offer of free shares, in fact disguises a 'hidden' consideration. However, if the shares are expressly offered in the place of quantifiable financial benefits in another form, then it might be appropriate to identify consideration to the value of the benefits that the employee would otherwise have been entitled to receive.»

Tres consecuencias para este caso **[ANALOGÍA, sobre criterio de autoridad]**:

1. **Entrega sin elección del receptor = no hay oferta.** Un envío no solicitado que llega al saldo sin que el receptor decida nada encaja aquí.
2. **Entrega gratuita que el receptor decide aceptar = sí hay oferta, por contraprestación cero.** Es exactamente el plano (b) (quien pide, decide adquirir) y también el envío con restricción que el receptor acepta o rechaza en la web. **Con el criterio de ESMA, esto es una oferta.** En folletos la consecuencia es benigna (exención por importe); en MiCA la consecuencia equivalente es el art. 4.3.a).
3. **Los supervisores pueden buscar «contraprestación oculta».** Es la prueba que hay que superar siempre.

### 3.3 El propio MiCA trata las entregas gratuitas como ofertas públicas

**[NORMA]** El art. 4.3 dice que el título no se aplica «a las **ofertas públicas** […] cuando […] el criptoactivo **se oferte** gratuitamente». **[CONSIDERANDO]** El 26 habla de «ofertas públicas de criptoactivos […] que se ofrezcan gratuitamente». El legislador da por hecho que una entrega gratuita puede ser oferta pública, y la exime. Sostener «como es gratis, no es oferta» va contra la estructura de la norma.

### 3.4 Sentencias del TJUE sobre el concepto

**Sobre MiCA: no he encontrado ninguna sentencia del TJUE** (el Reglamento se aplica al título II desde el 30-12-2024; art. 149).

**Sobre «oferta pública» en folletos**, una pertinente:

**[SENTENCIA]** TJUE, Sala Segunda, 17-09-2014, C-441/12, *Almer Beheer y Daedalus Holding* (<https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:62012CJ0441>). Venta ejecutiva de valores anunciada en prensa. El Tribunal:

- reconoce la amplitud de la definición (ap. 28): «Habida cuenta de la amplitud de la definición del concepto de "oferta pública de valores" […] no puede excluirse de entrada que una venta ejecutiva […] pueda quedar incluida en dicho concepto»;
- pero la interpreta por su finalidad (ap. 33): «con la publicación de un folleto se pretende, por un lado, permitir a los inversores evaluar los riesgos ligados a las operaciones de oferta pública y de admisión a cotización de valores, de tal modo que se les permita tomar una decisión con conocimiento de causa, y, por otro lado, garantizar que el funcionamiento apropiado de los mercados de que se trata no se vea alterado»;
- y excluye la operación porque (ap. 36) «el objeto de las ventas ejecutivas no es la participación en una actividad económica en el mercado de valores», contraponiéndola (ap. 37) a «la venta de valores clásica, cuyo objetivo es captar capitales»; conclusión (ap. 45): «no se inscribe entre los objetivos perseguidos por la Directiva sobre folletos y, por tanto, no queda incluida en su ámbito de aplicación».

**Valor para este caso [ANALOGÍA]:** el TJUE acepta que una operación que encaja en la letra de la definición quede fuera cuando es ajena a la finalidad de la norma (protección de quien arriesga dinero; captación de capital). Una entrega gratuita de un token sin precio para probar una red no capta capital ni expone a nadie a perder una inversión. Es un argumento de refuerzo serio, pero es analogía: la sentencia trata de ventas judiciales, no de regalos, y de la Directiva de folletos, no de MiCA.

No he encontrado otras sentencias del TJUE que interpreten el concepto de «oferta pública» de forma útil aquí, ni ninguna sobre «a título gratuito» en este contexto. No cito otras.

### 3.5 Plano (a): ¿un pacto privado con personas determinadas es «oferta pública»?

Hay que decirlo sin adornos: **la estructura de la norma juega en contra de sostener que no lo es.**

- **[NORMA]** La definición no exige que la comunicación sea al público en general: «una comunicación a personas, de cualquier forma y por cualquier medio». Y el art. 4.2.a) exime (solo del libro blanco) la oferta «a menos de 150 personas físicas o jurídicas por Estado miembro»: si las ofertas a pocas personas no fueran «ofertas públicas», esa exención no haría falta.
- **[CONSIDERANDO, del Reglamento de folletos]** Considerando 15 del Reglamento 2017/1129: «En el caso de que una oferta de valores se dirija exclusivamente a un círculo reducido de inversores no cualificados, la elaboración de un folleto representa una carga desproporcionada […]. Esto debe ser aplicable, por ejemplo, a las ofertas dirigidas a familiares o amistades personales de los directivos de una empresa.» En el sistema de folletos, la «colocación privada» a amigos y familia **es** una oferta, exenta de folleto por el art. 1.4.b) (menos de 150 personas). No está fuera del concepto.
- **Consecuencia:** en MiCA la exención equivalente (art. 4.2.a) **no** quita la exigencia de persona jurídica. Por tanto, para el plano (a) **el pacto privado no basta por sí solo**; lo que le saca del título II es, otra vez, la gratuidad.

Lo que sí puede sostenerse a favor de que no hay oferta en el plano (a), de más a menos sólido **[ANALOGÍA]**:

1. **Falta la «comunicación que presenta información suficiente sobre los términos de la oferta».** Si no se publica nada sobre cesión de stake a validadores (ni condiciones, ni cantidades, ni cómo pedirlo) y lo que hay es una conversación entre personas que montan juntas un proyecto, no hay una comunicación con «términos» dirigida a «potenciales titulares». Es un acuerdo entre participantes de un mismo proyecto, más parecido al reparto inicial entre cofundadores que a una colocación.
2. **Finalidad (Almer Beheer):** no se capta capital ni se invita a nadie a asumir un riesgo de inversión.
3. **Si el envío no deja elección** (envío normal, sin aceptación), Q&A 978: no hay oferta. Pero los envíos con restricción se aceptan o rechazan en la web, así que ahí sí hay elección.

**Valoración:** argumento subsidiario. No lo pondría por escrito en la web como base («no es oferta pública porque es privado»); sí describiría el hecho (acuerdos directos entre personas que se conocen, sin convocatoria).

### 3.6 Plano (b): ¿publicar la invitación en la web la convierte en «oferta pública»?

**Probablemente sí, en el sentido técnico de la norma**, y conviene asumirlo: una página que dice a quién escribir, qué indicar y qué se recibe es «una comunicación a personas […] que presenta información suficiente sobre los términos de la oferta […] de modo que permite a potenciales titulares decidir si adquieren». Con el Q&A 978, además, el receptor «decide». **Es irrelevante mientras sea gratuita**: el art. 4.3.a) está escrito precisamente para ofertas públicas gratuitas. La consecuencia práctica es de redacción: la web **no debe afirmar** que el token «no se ofrece al público»; debe decir que **no se vende** y que **se da gratis**.

---

## 4. Art. 4.3.b): criptoactivo creado automáticamente como recompensa

**[NORMA]** «el criptoactivo se cree automáticamente como recompensa por el mantenimiento del registro distribuido o la validación de operaciones». **[CONSIDERANDO]** 26: «[…] o la validación de operaciones en el contexto de un mecanismo de consenso».

**Alcance.**

- Cubre los tokens **nuevos** que crean las reglas. No cubre la entrega de tokens que ya existían (los iniciales): para esos, solo la letra a).
- La norma define la exención por **cómo nace** el criptoactivo («se cree automáticamente como recompensa por…»), no por **quién** lo recibe. No dice «entregado al validador».
- ¿Cubre a quien aporta stake sin operar el nodo? **No he encontrado criterio de ESMA, EBA, Comisión ni CNMV que lo resuelva.** Lo que hay:
  - **[AUTORIDAD]** Comisión Europea, Q&A de ESMA n.º 2067 (20-06-2024), <https://www.esma.europa.eu/publications-data/questions-answers/2067>: «In its narrow meaning, staking is the process of immobilising crypto-assets to support the operations of proof-of-stake […] consensus mechanisms in exchange for the granting of validator privileges that can generate block rewards. MiCA does not contain provisions specific to staking. It does not therefore prohibit staking, and staking as such is not subject to specific requirements or licensing.» Y distingue el staking propio («crypto asset holders engage themselves directly on a proprietary basis with the distributed ledger protocol to stake their assets») de los **servicios** de staking, que son los que requieren autorización porque «the crypto assets, or the private keys giving access to them, are held by the staking service provider in custody». No menciona el art. 4.3.b), pero describe el staking directo con el protocolo como actividad no regulada.
  - **[AUTORIDAD]** EBA/ESMA, informe conjunto del art. 142 MiCA (16-01-2025), <https://www.eba.europa.eu/sites/default/files/2025-01/5fe168a2-e5a6-41a1-a1b4-87a35ecebb5c/Joint%20Report%20on%20recent%20developments%20in%20crypto-assets%20%28Art%20142%20MiCAR%29.pdf>: analiza staking y préstamo; es descriptivo y no fija criterio sobre el art. 4.3.b) (busqué «airdrop», «free of charge» y «4(3)» en el texto: sin resultados).
  - **[DOCTRINA]** regulatingcrypto.com, «The MiCAR Chronicles – Is staking in or out of scope?» (21-06-2024), <https://regulatingcrypto.com/the-micar-chronicles-staking-in-or-out-of-scope/>: sostiene que el art. 4.3.b) exime la creación de criptoactivos mediante staking y que «When a validator only stakes its own crypto, all is fine and MiCAR doesn't care», pero que el validador que recibe criptoactivos de delegadores **en custodia** presta un servicio regulado. Esa segunda parte presupone custodia; aquí no la hay (el stake sigue siendo de quien lo aporta y solo él lo mueve).
- **Aplicación [ANALOGÍA]:** en esta red el rendimiento lo crean las reglas, en proporción al stake y al tiempo, para quien respalda un nodo que firma; nadie lo reparte ni decide a quién. Respaldar con stake es parte del mecanismo de consenso (determina quién valida y con qué peso). La lectura natural del texto lo cubre. Además, en rigor, respecto del rendimiento **nadie «oferta» nada**: no hay comunicación de un oferente, lo asigna el protocolo.

**Valoración:** norma clara para el supuesto central; extensión a quien aporta stake sin operar nodo, por texto y analogía, sin autoridad que la confirme ni la niegue.

**Lo que NO es el art. 4.3.b):** no ampara que el operador de un nodo custodie stake ajeno ni que cobre una comisión por gestionar el staking de otros. Eso sería el «staking-as-a-service» del Q&A 2067 y del Q&A 2607 (<https://www.esma.europa.eu/publications-data/questions-answers/2607>).

---

## 5. ¿Es el autor «emisor», «oferente» o «proveedor de servicios de criptoactivos»?

### 5.1 Emisor: probablemente sí

**[NORMA]** art. 3.1.10; **[CONSIDERANDO]** 20: «Los emisores de criptoactivos son las entidades que controlan la creación de criptoactivos». Todos los tokens iniciales nacieron en la wallet del autor, que escribió las reglas que crean los demás. **No es defendible la vía del «emisor no identificable»** del considerando 22 (la Comisión la aplica, en el Q&A 2552, <https://www.esma.europa.eu/publications-data/questions-answers/2552>, a criptoactivos sin emisor identificable; aquí lo hay y firma la web).

Ser emisor de un criptoactivo del título II **no genera por sí obligaciones**: el título II obliga a quien **oferta al público** o **solicita la admisión a negociación** (arts. 4 y 5). **[NORMA]**

### 5.2 Oferente: sí en el plano (b); la exención lo neutraliza

**[NORMA]** art. 3.1.13: «la persona física o jurídica, u otra empresa, o el emisor, que oferta al público criptoactivos». La definición admite expresamente que el oferente sea una **persona física**; lo que el art. 4.1.a) prohíbe es ofertar sin ser persona jurídica **cuando el título II se aplica**. Con gratuidad, no se aplica.

### 5.3 Proveedor de servicios: no

**[NORMA]** Hace falta (i) prestar alguno de los diez servicios del art. 3.1.16, (ii) «a clientes», (iii) de forma «profesional» como «actividad o negocio». Recorrido:

| Servicio | ¿Se da? | Por qué |
| --- | --- | --- |
| Custodia y administración | No | Cada uno guarda sus claves (art. 3.1.17 exige «guarda o control, por cuenta de clientes»). El stake aportado sigue bajo la clave de quien lo aporta. |
| Plataforma de negociación | No | No hay sistema que reúna intereses de compra y venta. |
| Canje por fondos / por otros criptoactivos | No | El autor no compra ni vende. |
| Ejecución / recepción y transmisión de órdenes | No | No hay órdenes de compra o venta. |
| Colocación | No | Es comercializar «en nombre o por cuenta del oferente […] a compradores»: lo hace un tercero para el oferente, y a compradores. |
| Asesoramiento / gestión de carteras | No | No hay recomendaciones personalizadas ni mandatos. |
| Transferencia por cuenta de clientes | No | Ver abajo. |

**¿Operar un nodo validador es un servicio de criptoactivos?** **[CONSIDERANDO]** 93: el servicio de transferencia «no debe incluir a los validadores, nodos o mineros que puedan formar parte de la confirmación de una operación y la actualización del estado del registro distribuido subyacente». **[AUTORIDAD]** Q&A 2067 (Comisión): el staking como tal no requiere licencia; solo el servicio de staking con custodia. **[AUTORIDAD]** Q&A 2417 (ESMA, 18-06-2026), <https://www.esma.europa.eu/publications-data/questions-answers/2417>: «Where an issuer, in the context of the primary issuance of its token, sends the issued crypto-assets to the wallet/account of the persons having purchased them, they are not conducting transfer services or custody services on behalf of another person.» Enviar tus propios tokens a otro no es un servicio de transferencia.

**¿Publicar software libre lo es?** **MiCA no tiene una regla general sobre software de código abierto ni sobre desarrolladores** (no la hay en el articulado ni en los considerandos; no he encontrado Q&A que lo trate). Lo que hay: **[CONSIDERANDO]** 83, «Los proveedores de equipos o programas informáticos de monederos no custodiados por terceros no deben entrar en el ámbito de aplicación del presente Reglamento»; y la estructura de la norma **[NORMA]**, que regula actividades (ofertar, solicitar admisión, prestar servicios), no la escritura de programas. El informe EBA/ESMA del art. 142 describe el carácter de código abierto del software DeFi (ap. 61-62) como un hecho con riesgos técnicos, sin atribuir a sus autores la condición de proveedores. **[ANALOGÍA]:** escribir y publicar el programa, y que la web del proyecto incluya un monedero no custodiado (las claves se crean y guardan en el navegador), no es ninguno de los diez servicios.

**[AUTORIDAD]** Dato adicional: una persona física no puede ser proveedor autorizado. Q&A 2342 (ESMA, 12-12-2024), <https://www.esma.europa.eu/publications-data/questions-answers/2342>: «Natural persons and trusts/trustees cannot be considered as "other undertakings" for the purpose of authorisation as a CASP.» Corolario: si el autor empezase a prestar un servicio, no podría regularizarlo como persona física.

**No se usa la vía «totalmente descentralizado»** (considerando 22). La Comisión dice en el Q&A 2671 que se valora «on a case-by-case basis by the competent authorities»; con una persona que reúne la mayoría del stake no se sostiene, y no hace falta porque no se presta ningún servicio.

---

## 6. Art. 4.2: qué deja en pie

**[NORMA]** «El apartado 1, letras b), c), d) y f), no se aplicará […]». Quedan en pie:

- **a) ser persona jurídica;**
- e) elaborar las comunicaciones publicitarias conforme al art. 7;
- g) cumplir los requisitos del art. 14 (honestidad, comunicación imparcial, conflictos de interés, seguridad de sistemas).

Confirmado con el texto: **el art. 4.2 sigue exigiendo ser persona jurídica.** **[CONSIDERANDO]** El 27 solo habla de eximir «de elaborar y publicar un libro blanco». **No conviene apoyarse en el art. 4.2** (ni en «menos de 150 personas» ni en «hasta 1 000 000 EUR»): quien lo invoca reconoce que su oferta está dentro del título II y que le falta la letra a). Tampoco como argumento subsidiario escrito en la web.

---

## 7. Qué haría perder la posición

### 7.1 Art. 4.4: intención de admisión a negociación

**[NORMA]** Las exenciones de los apartados 2 y 3 caen «cuando el oferente, u otra persona que actúe en su nombre, dé a conocer **en cualquier comunicación** su intención de solicitar la admisión a negociación».

- Alcanza a cualquier comunicación: web, redes, chat, charla, correo. **[DOCTRINA]** Croke Fairchild: hasta un tuit insinuando un futuro listado.
- Alcanza a quien «actúe en su nombre»: un validador amigo que hable como parte del proyecto podría contar.
- **[AUTORIDAD]** Comisión, Q&A 2671: «admission to trading referred to in Article 4(4) MiCA is to be understood as an admission to trading on a trading platform operated by a crypto-asset service provider established in the Union». Es decir, en rigor el art. 4.4 se refiere a plataformas de la Unión. **No conviene apoyarse en ese matiz**: cualquier mención a cotizar, en cualquier sitio, destruye además la imagen de «no es inversión».
- **[CONSIDERANDO]** El 26 añade «o los criptoactivos exentos sean admitidos a negociación». El articulado no lo recoge como causa de pérdida para el oferente; sí aparece en el art. 4.5.b) para otro efecto (custodia y transferencia). Riesgo interpretativo, no regla.

### 7.2 Ofertas posteriores no exentas (art. 4.7)

**[NORMA]** «Toda oferta pública […] que se realice con posterioridad, se considerará una oferta pública separada a la que son de aplicación los requisitos del apartado 1, sin perjuicio de la posible aplicación de los apartados 2 o 3 a la oferta pública posterior.»

- Cada oferta se juzga por separado. Una venta posterior **no** hace retroactivamente ilícitas las entregas gratuitas anteriores **[NORMA: «oferta pública separada»]**.
- Pero si el propio autor vendiera después, un supervisor podría ver las entregas gratuitas previas como parte de una misma operación («contraprestación oculta», Q&A 978). **[ANALOGÍA]**

### 7.3 Que un tercero venda u ofrezca los tokens

- **¿Quién es el oferente?** **[NORMA]** art. 3.1.13: quien «oferta al público». Si un receptor ofrece sus tokens a cambio de dinero mediante una comunicación con información suficiente, **el oferente es él**, y su oferta es «separada» (art. 4.7). Las obligaciones del art. 4.1 serían suyas.
- **¿Afecta al autor?** Directamente no, salvo que el tercero actúe «en su nombre» (art. 4.4) o por su cuenta. Indirectamente sí:
  - **[NORMA]** art. 4.5: la exención de autorización para custodia y transferencia de criptoactivos exentos cae si «exista otra oferta pública del mismo criptoactivo y dicha oferta no se beneficie de la exención» o si «el criptoactivo ofertado se admita en una plataforma de negociación». Hoy no afecta al autor (no custodia ni transfiere por cuenta de nadie), pero afectaría a cualquiera que lo hiciera.
  - **[NORMA]** art. 5.2: si una plataforma admite el token por iniciativa propia, es **el operador de la plataforma** quien debe cumplir el art. 5.1 (libro blanco incluido). **[AUTORIDAD]** Q&A 2552 lo confirma y precisa que no se aplica cuando no hay emisor identificable; aquí lo hay, así que la plataforma necesitaría el libro blanco y acudiría al autor.
  - **[AUTORIDAD]** Q&A 2671: «listing of crypto-assets on decentralised exchanges in the Union, could amount to an offer to the public». Quien abra un *pool* en un DEX puede ser oferente.
  - Con mercado y precio cambian, de hecho, todos los juicios de valor: lo que el autor regala «vale», las comisiones que recibe su nodo «valen», y el título VI (abuso de mercado, arts. 86 y ss.) pasa a aplicarse a criptoactivos admitidos a negociación, con el autor como persona con información y con la mayoría del stake.
- **Las restricciones «no transferible» y «debe seguir en stake»** sirven precisamente para reducir este riesgo en las cesiones grandes.

### 7.4 Otros modos de perderla (por conducta propia)

- Pedir o aceptar cualquier cosa a cambio: dinero, otros criptoactivos, trabajo, difusión, registro, un formulario con datos, un compromiso.
- Elaborar voluntariamente algo que funcione como «libro blanco de criptoactivos» (art. 4.8).
- Empezar a custodiar claves o stake de otros, o a cambiar tokens (título V).
- Presentar el token como inversión (ver apartado 9, MiFID).

---

## 8. Si mañana quisiera hacerlo «en regla»

### 8.1 Requisitos del oferente de un criptoactivo del título II **[NORMA]**

1. **Ser persona jurídica** (art. 4.1.a).
2. **Libro blanco de criptoactivos** (art. 6 y anexo I). Contenido: información sobre el oferente; sobre el emisor si es distinto; sobre el proyecto; sobre la oferta pública; sobre el criptoactivo; sobre los derechos y obligaciones vinculados; sobre la tecnología subyacente; sobre los riesgos; y sobre los principales efectos adversos sobre el clima del mecanismo de consenso. Debe ser información «imparcial, clara y no engañosa», sin «ninguna afirmación sobre el valor futuro», con las advertencias del art. 6.5 (puede perder su valor, puede no ser negociable ni líquido…), la declaración de primera página del art. 6.3, una **declaración del órgano de dirección** (art. 6.6), un resumen (art. 6.7), fecha e índice, en una lengua oficial del Estado de origen o en una de uso habitual en finanzas internacionales (art. 6.9), y **en formato de lectura mecánica** (art. 6.10).
3. **Notificación** a la autoridad competente del Estado miembro de origen (art. 8.1), con la explicación de por qué no es instrumento financiero, ni ficha de dinero electrónico ni ficha referenciada a activos (art. 8.4), **al menos 20 días hábiles antes de la publicación** (art. 8.5). **No hay aprobación previa** (art. 8.3: «Las autoridades competentes no exigirán la aprobación previa»).
4. **Publicación** en su sitio web, a más tardar al inicio de la oferta, mientras los criptoactivos estén en manos del público (art. 9); versiones anteriores disponibles diez años (art. 12.9).
5. **Comunicaciones publicitarias** (art. 7): identificables como tales, imparciales, coherentes con el libro blanco, con mención del libro blanco, web, teléfono y correo, y la declaración literal del art. 7.1.e). Ninguna antes de publicar el libro blanco (art. 7.2).
6. **Obligaciones de conducta** (art. 14) y, según el caso, publicación del resultado o del número de unidades en circulación (art. 10), salvaguarda de fondos captados (art. 10.3), **derecho de desistimiento de 14 días** de los titulares minoristas que **compren** (art. 13), y modificación del libro blanco ante hechos nuevos (art. 12).
7. **Responsabilidad** (art. 15): el oferente «y los miembros de su órgano de administración, dirección o supervisión serán responsables frente al titular del criptoactivo de cualquier pérdida sufrida» por información incompleta, no imparcial, no clara o engañosa; las cláusulas que la excluyan carecen de efecto (art. 15.2). La carga de la prueba es del titular (art. 15.4).

### 8.2 En España

- **[NORMA]** Autoridad competente: CNMV (Ley 6/2023, de los Mercados de Valores y de los Servicios de Inversión, art. 251.h), <https://www.boe.es/buscar/act.php?id=BOE-A-2023-7053>).
- **[AUTORIDAD]** CNMV, «Comunicado al sector sobre la entrada en aplicación del Reglamento MiCA: periodo transitorio y obligaciones de notificación a la CNMV contempladas en el título II», 19-12-2024, <https://www.cnmv.es/webservices/verdocumento/ver?t=%7B1928c29b-ce0e-4616-ba1a-fd1c67f0aec9%7D>: las notificaciones del título II se hacen «a través de su página web, en la "Zona abierta" de la Sede Electrónica (sede.cnmv.gob.es) […] dirigiendo la documentación al Departamento de Mercados Primarios»; se notifica el libro blanco, las comunicaciones publicitarias si la CNMV las pide, la explicación de la calificación, la lista de Estados de acogida y la fecha de inicio; «al menos, 20 días hábiles antes de la publicación»; «deberá estar firmada digitalmente por una persona debidamente apoderada». El formato normalizado lo fija el Reglamento de Ejecución (UE) 2024/2984, aplicable desde el 23-12-2025 (lectura mecánica). Un resumen de prensa menciona un buzón de consultas del título II, consultastituloIImica@cnmv.es **(no verificado en fuente primaria)**.
- **¿Tasa de la CNMV por la notificación? No la he encontrado.** Otros supervisores cobran una tasa de presentación: la FMA austriaca, 750 EUR; la autoridad estonia, 1 000 EUR **(datos de extractos de búsqueda; no verificados en fuente primaria)**.

### 8.3 ¿Vale una asociación o una cooperativa?

- **[NORMA]** El título II dice solo «persona jurídica», sin restringir la forma (a diferencia del título V, que habla de «persona jurídica u otra empresa» y exige autorización). En Derecho español son personas jurídicas: las asociaciones (Código Civil, art. 35, <https://www.boe.es/buscar/act.php?id=BOE-A-1889-4763>; Ley Orgánica 1/2002, art. 5.2: «Con el otorgamiento del acta adquirirá la asociación su personalidad jurídica y la plena capacidad de obrar», <https://www.boe.es/buscar/act.php?id=BOE-A-2002-5852>), las cooperativas (Ley 27/1999, art. 7: «Con la inscripción adquirirá personalidad jurídica», <https://www.boe.es/buscar/act.php?id=BOE-A-1999-15681>) y las sociedades de capital.
- **No he encontrado criterio de ESMA ni de la CNMV que limite la forma jurídica del oferente del título II.** Por el texto, las tres valen. **[ANALOGÍA]:** el considerando 23 justifica la exigencia en que la oferta sea objeto de «seguimiento y supervisión adecuados»; una asociación sin patrimonio ni órgano de dirección estable cumple la letra, pero el art. 6.6 exige una declaración del «órgano de dirección» y el art. 15 hace responsables a sus miembros: la forma no aísla a las personas de la responsabilidad por el libro blanco.
- La EDPB, por su parte, «strongly encourages the establishment of a consortium or any other type of legal entities among the nodes» para redes públicas sin permisos (Directrices 02/2025, ap. 44). Es otra razón, de protección de datos, que empuja hacia una entidad.

### 8.4 Costes orientativos

- No hay tasa a nivel de la Unión. **[DOCTRINA]** CMS (guía sobre MiCAR, extracto): los costes son tasas nacionales más honorarios jurídicos y de consultoría.
- Una cifra que circula —redactar el libro blanco costaría entre 4 500 y 87 000 USD por emisión, atribuida a la evaluación de impacto de la Comisión— **no la he podido verificar en el documento de la Comisión**; tómala como orden de magnitud de segunda mano.
- A eso se suma constituir y mantener la persona jurídica, y generar el fichero en formato de lectura mecánica (iXBRL) según el Reglamento de Ejecución (UE) 2024/2984.
- **No he encontrado una horquilla fiable de honorarios en España.**

---

## 9. Otras normas que podrían rozar

### 9.1 MiFID II (instrumento financiero)

- **[NORMA]** MiCA no se aplica a criptoactivos que sean instrumentos financieros (art. 2.4.a). Si el token lo fuera, se aplicaría el régimen de valores (folleto, MiFID), más gravoso.
- **[AUTORIDAD]** ESMA, «Directrices sobre las condiciones y los criterios para la calificación de los criptoactivos como instrumentos financieros», ESMA75453128700-1323, versión española de 19-03-2025, <https://www.esma.europa.eu/sites/default/files/2025-03/ESMA75453128700-1323_Guidelines_on_the_conditions_and_criteria_for_the_qualification_of_CAs_as_FIs_ES.pdf>:
  - ap. 22: «los criptoactivos que concedan derechos de gobernanza únicamente sobre cuestiones técnicas o cambios operativos, como actualizaciones de protocolos y ajustes de tarifas, sin otorgar a los titulares ninguna influencia sobre las decisiones de gobernanza corporativa, no deberán conferir derechos equivalentes a las acciones».
  - ap. 62: «aunque una ficha de consumo pueda ir acompañada de derechos de gobernanza (es decir, de gobernanza de los criptoactivos), no debe reproducir los derechos vinculados a los instrumentos financieros […]. Lo mismo es aplicable a los criptoactivos acompañados de una expectativa de beneficios. […] dicha expectativa de un beneficio futuro no bastará por sí misma para considerar un criptoactivo como instrumento financiero».
  - Directriz 9 (ap. 74 y ss.): en los híbridos prevalece el fondo sobre la etiqueta; si cumple los criterios de instrumento financiero, lo es.
- **Aplicación:** el token no da participación en capital, ni crédito contra nadie, ni dividendo; el voto versa sobre reglas y ajustes de la red (lo que ESMA llama gobernanza técnica u operativa); el rendimiento lo crean las reglas y no lo paga un emisor. **No es instrumento financiero** con estos criterios. Respaldo: norma + criterio de autoridad directo. Lo que lo pondría en riesgo: atribuir al token derechos sobre ingresos de una entidad, o venderlo con promesa de beneficio derivado del esfuerzo de un promotor.

### 9.2 Prevención del blanqueo

- **[NORMA]** Ley 10/2010, art. 2.1.z), en la redacción dada por el Real Decreto-ley 25/2026, de 29 de septiembre (en vigor desde el 1-10-2026): son sujetos obligados «Los proveedores de servicios de criptoactivos», definidos (art. 1.6) por remisión al art. 3.1, puntos 15 y 16, de MiCA, con la excepción del asesoramiento. <https://www.boe.es/buscar/act.php?id=BOE-A-2010-6737>
- **Aplicación:** un particular que regala tokens o que opera un nodo no es proveedor de servicios de criptoactivos (apartado 5.3) y, por tanto, **no es sujeto obligado**. Lo sería quien custodiase claves ajenas o cambiase tokens por dinero. Las reglas de información en transferencias (Reglamento (UE) 2023/1113) obligan a proveedores, no a particulares que envían desde su propia wallet. Respaldo: norma.

### 9.3 Publicidad de criptoactivos (Circular 1/2022 de la CNMV)

- **Está derogada.** **[NORMA]** Circular 1/2024, de 17 de diciembre, de la CNMV, artículo único: «Queda expresamente derogada la Circular 1/2022, de 10 de enero […] relativa a la publicidad sobre criptoactivos presentados como objeto de inversión» (BOE 27-12-2024, en vigor el 28-12-2024), <https://boe.es/boe/dias/2024/12/27/pdfs/BOE-A-2024-27149.pdf>. Su preámbulo explica que, con MiCA, «le está vedado a los Estados miembros legislar sobre la materia».
- Hoy la publicidad se rige por el art. 7 de MiCA (título II), que **no se aplica** a ofertas exentas por el art. 4.3. Aun vigente, la Circular solo alcanzaba a criptoactivos «presentados como objeto de inversión», que no es el caso.
- **Queda la normativa general**: si hubiera una relación empresa-consumidor, las Directivas 2005/29/CE y 93/13/CEE (considerando 29 de MiCA). Un particular que regala un token en un proyecto personal no es, en principio, un «comerciante» **[ANALOGÍA]**; pero lo que la web afirme debe ser veraz en todo caso.

### 9.4 Fiscalidad (solo apuntar)

- La Dirección General de Tributos tiene consultas sobre *airdrops* (V0648-24, de 11-04-2024, y la anterior V1948-21) y sobre staking (V1766-22), reseñadas en boletines de despachos (p. ej. Uría, <https://www.uria.com/es/publicaciones/newsletter/1794-tributario>). **No he leído su texto**; los resúmenes indican que la recepción gratuita se trata como ganancia patrimonial por el **valor de mercado** al recibir, y el rendimiento de staking como rendimiento de capital mobiliario.
- Con un token **sin precio ni mercado**, el valor de mercado es hoy difícilmente distinto de cero, pero esto no lo ha dicho la DGT para este caso. Si apareciese un precio, cambiaría para todos (autor incluido: rendimiento del stake y comisiones). No lo desarrollo; es un punto para consultar llegado el momento. **No pongas nada de fiscalidad en la web.**

---

## 10. RGPD: lo esencial para una red pública

**[AUTORIDAD]** CEPD, *Guidelines 02/2025 on processing of personal data through blockchain technologies*, versión 2.0, adoptada el 7-07-2026 tras consulta pública (la 1.1 era de 8-04-2025), <https://www.edpb.europa.eu/system/files/2026-07/edpb_guidelines_202502_blockchain_v2_en.pdf>.

**Lo que exigen (lenguaje de «must»):**

- La tecnología no excusa: «technical impossibility cannot be invoked to justify non-compliance with GDPR requirements» (ap. 50).
- Minimización y limitación del plazo: «controllers must ensure the application of the principles of data minimisation and storage limitation, and the effective exercise of data subjects' rights like erasure and rectification» (ap. 9).
- Supresión y oposición **desde el diseño**: «The rights to erasure and to object must be complied with by design» (ap. 102); «personal data needs to be erased or rendered anonymous in the event of an objection […] or a request for erasure» (Recomendación 16, ap. 125).
- Información: «Data controllers must inform data subjects in clear terms on the rationale of the processing, the existence of their rights and the modalities to exercise them», en el momento en que alguien va a escribir datos en la cadena y también en la web (Recomendación 3, ap. 110).
- Art. 25.2 RGPD: por defecto, los datos personales no deben hacerse accesibles a un número indeterminado de personas sin intervención del interesado (ap. 49; Recomendación 10, ap. 118).

**Lo que recomiendan (lenguaje de «should»):**

- No guardar datos personales en la cadena: «In general, it is not advisable to store personal data on the blockchain, and it should not be stored in the content of transactions» (ap. 48); el texto en claro «is strongly discouraged» (ap. 35); guardar fuera de la cadena todo dato personal adicional a los identificadores de las operaciones (Recomendación 2, ap. 109).
- Documentar por qué una blockchain es necesaria y proporcionada, qué tipo, qué medidas (Recomendación 1, ap. 108).
- Preferir cadenas con permisos: «organisations should favour permissioned blockchains» (ap. 40). Una cadena pública solo «if public access to the blockchain is necessary for at least one of the purposes of the processing» (ap. 49).
- En redes públicas sin permisos, donde los nodos pueden ser (co)responsables, «the EDPB strongly encourages the establishment of a consortium or any other type of legal entities among the nodes» (ap. 44).
- Si no hay solución técnica para respetar el plazo de conservación, «then no personal data should be stored on the chain» (Recomendación 11, ap. 120).
- Evaluación de impacto cuando proceda (sección 4.9); gobernanza de cambios de software documentada (Recomendaciones 8 y 14); procedimiento ante vulnerabilidades (Recomendación 7).

**¿Es coherente «no exigir datos + advertir + poder retirar y borrar»?**

- **Coherente** con las recomendaciones 2, 3, 4 y 10: no pedir datos (minimización), advertir antes de escribir que todo es público (información), y no publicar datos sin intervención del interesado.
- **Insuficiente por sí sola** en tres puntos:
  1. *Identificadores.* Las direcciones y las firmas quedan en la cadena para siempre. La EDPB admite que estén («the identifiers already present on-chain in transaction metadata») pero exige que, ante una solicitud de supresión, el dato pueda «be effectively rendered anonymous», lo que presupone que lo que queda en la cadena no identifica directamente y que se borra todo dato externo que permita vincularlo (ap. 103). **No guardar nada fuera de la cadena que vincule direcciones con personas es, por tanto, parte esencial de la defensa**, y encaja con lo que conviene para MiCA.
  2. *«Retirar y borrar».* Vale si la retirada **borra de verdad** el contenido de las copias de los nodos, o lo hace irrecuperable; no si solo deja de servirse. Hay que comprobar qué hace exactamente el mecanismo y decir en la web solo eso.
  3. *Quién responde.* El autor escribe las reglas, publica la web y tiene la mayoría del stake: es difícil que no sea responsable (o corresponsable) del tratamiento. **[SENTENCIA]** No puede acogerse a la excepción doméstica del art. 2.2.c) RGPD: TJUE, 6-11-2003, C-101/01, *Lindqvist*, ap. 47: la excepción «contempla únicamente las actividades que se inscriben en el marco de la vida privada o familiar de los particulares; evidentemente, no es éste el caso de un tratamiento […] consistente en la difusión de dichos datos por Internet de modo que resulten accesibles a un grupo indeterminado de personas» (<https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:62001CJ0101>).
- **Falta documental:** un texto breve que explique por qué la red es pública y sin permisos (Recomendación 1) y cómo se atiende una solicitud de supresión.

---

# A. La mejor posición jurídica defendible

Ordenada de más fuerte a más débil. Para cada argumento: hechos que lo sostienen, respaldo real y conducta que lo conserva.

### A.1 No se presta ningún servicio de criptoactivos — *muy fuerte*

- **Fuente:** MiCA art. 3.1, puntos 15, 16, 17 y 26 **[NORMA]**; considerandos 83 y 93 **[CONSIDERANDO]**; Q&A 2067 (Comisión) y 2417 (ESMA) **[AUTORIDAD]**.
- **Hechos:** cada uno guarda sus claves; el stake aportado no sale del control de quien lo aporta; no hay cambio, plataforma, órdenes ni asesoramiento; validar no es un servicio de transferencia; enviar tokens propios tampoco.
- **Conducta:** nunca tener claves o tokens de otro «para guardárselos»; no ofrecerse a hacer staking por nadie; no cobrar a quien aporta stake una parte de su rendimiento; no cambiar tokens por dinero ni por otros criptoactivos; no recomendar a personas concretas qué hacer con sus tokens.

### A.2 El token no es un instrumento financiero — *muy fuerte*

- **Fuente:** MiCA art. 2.4.a) **[NORMA]**; Directrices de ESMA de 19-03-2025, ap. 22 y 62 **[AUTORIDAD]**.
- **Hechos:** sin derechos económicos frente a nadie; voto solo sobre reglas y ajustes de la red.
- **Conducta:** no vincular el token a ingresos de ninguna entidad; no prometer beneficio.

### A.3 No se ha solicitado ni anunciado la admisión a negociación — *fuerte, y depende solo del autor*

- **Fuente:** MiCA arts. 4.4 y 5 **[NORMA]**; considerandos 26 y 28 **[CONSIDERANDO]**; Q&A 2671 **[AUTORIDAD]**.
- **Conducta:** silencio total sobre plataformas, listados, precio, liquidez y «cuando cotice», en cualquier canal y por cualquier persona que hable por el proyecto.

### A.4 Plano (b): los tokens para probar la red se ofertan gratuitamente; el título II no se aplica — *fuerte en la letra; sin interpretación de autoridad en los matices*

- **Fuente:** MiCA art. 4.3.a) y su párrafo segundo **[NORMA]**; considerando 26 **[CONSIDERANDO]**; Q&A 2671 **[AUTORIDAD, solo sobre el efecto de la exención]**; Q&A 978 de folletos **[AUTORIDAD, por analogía: oferta por contraprestación cero y prueba de la contraprestación oculta]**; Directiva 2019/770 art. 3.1 **[ANALOGÍA]**.
- **Hechos:** no se cobra; no se pide dato alguno salvo la dirección de destino; no se condiciona; misma cantidad para todos; no se pregunta el uso.
- **Puntos débiles conocidos:** el canal de contacto (2.5) y las comisiones que vuelven al nodo del autor (2.6).
- **Conducta:** la lista «haz / no hagas» de abajo.

### A.5 El rendimiento del stake lo crean las reglas: art. 4.3.b) — *fuerte para el supuesto central*

- **Fuente:** MiCA art. 4.3.b) **[NORMA]**; considerando 26 **[CONSIDERANDO]**; Q&A 2067 **[AUTORIDAD, staking directo no regulado]**; extensión a quien aporta stake sin operar nodo **[ANALOGÍA + DOCTRINA dividida]**.
- **Conducta:** que el rendimiento siga siendo automático y proporcional, sin que nadie pueda asignarlo a su criterio; no crear tokens por ninguna otra vía (ni «premios», ni «incentivos», ni reparto discrecional por reglas nuevas).

### A.6 Plano (a): la cesión de stake a validadores conocidos también es gratuita — *defendible; más discutible que A.4*

- **Fuente:** MiCA art. 4.3.a), párrafo segundo **[NORMA]**; resto **[ANALOGÍA]**.
- **Razonamiento.** El párrafo exige que el oferente «reciba de los potenciales titulares» un beneficio «a cambio del» criptoactivo.
  - *Que el receptor vaya a mantener un nodo* no es, en sí, algo que el autor «reciba a cambio»: es el uso que el receptor decide dar a lo recibido; el autor no lo exige, y el nodo sirve a la red y a su propio operador (que cobra las comisiones de los bloques que propone), no al autor. **Pero** si la entrega se pacta como «te doy stake y tú mantienes un nodo», eso **sí** se parece a un intercambio (un compromiso de hacer a cambio del token), y la descentralización es un objetivo declarado del autor. Aquí está el punto más discutible de toda la posición.
  - *La restricción técnica* («no transferible» / «debe seguir en stake durante un plazo») es un límite de lo que se da, no algo que el autor recibe. Regalar algo con una limitación de uso no lo convierte en oneroso. Además, la restricción juega **a favor** de la finalidad de la norma: impide la reventa y la aparición de un mercado. Matiz: «debe seguir en stake» produce un efecto que al autor le interesa (seguridad de la red, reparto del voto); es un beneficio difuso para la red, no un beneficio recibido «del» titular «a cambio». Defendible; no garantizado.
- **Conducta que lo conserva:** que mantener el nodo sea decisión del receptor y nunca condición ni promesa; que la restricción sea solo técnica y temporal; que no haya documento, mensaje ni página que diga «a cambio de», «con el compromiso de», «si mantienes»; que el receptor pueda rechazar el envío.

### A.7 Plano (a), subsidiario: un acuerdo entre personas determinadas no es la «oferta pública» de la norma — *débil; no usarlo como base*

- **Fuente:** MiCA art. 3.1.12 **[NORMA, cuya letra más bien lo contradice]**; *Almer Beheer* **[SENTENCIA, por analogía]**; en contra: art. 4.2.a) de MiCA y considerando 15 del Reglamento de folletos.
- **Conducta:** no publicar condiciones, cantidades ni procedimiento para recibir stake como validador; que no exista «comunicación» alguna con «términos».

### A.8 «No hay decisión de adquirir, luego no hay oferta» — *el más débil; solo vale para envíos no solicitados*

- **Fuente:** Q&A 978 **[AUTORIDAD]**, que lo limita a entregas «where there is no element of choice on the part of the recipient». Quien pide tokens, o acepta un envío con restricción, elige.
- **Conducta:** no afirmar en la web que «no hay oferta al público».

### Argumentos que NO deben usarse

| Argumento | Por qué no |
| --- | --- |
| Art. 4.2 (menos de 150 personas; hasta 1 000 000 EUR) | Deja en pie la exigencia de persona jurídica. Invocarlo es reconocer que falta. |
| «Servicios totalmente descentralizados» (considerando 22) | El autor reúne la mayoría del stake; y no hace falta. |
| «Emisor no identificable» (considerando 22) | El autor es identificable y controló la creación. |
| «Ficha de consumo» (art. 4.3.c) | La definición exige «únicamente» acceso a un servicio «prestado por su emisor»; el token además da voto, y el servicio lo prestan los nodos. |
| «No es un criptoactivo» | Lo es. |

## Lista práctica: haz / no hagas

### Para los dos planos

**Haz**
- Mantén una frase fija y verdadera: «el token no se vende; se da gratis».
- Publica en la web qué cambiaría la posición y el compromiso de anunciarlo y cumplir antes.
- Si constituyes una persona jurídica o decides ofrecer el token por algo a cambio: primero el anuncio y las obligaciones (persona jurídica, libro blanco notificado a la CNMV con 20 días hábiles), después la oferta.
- Conserva para ti (no en la web) una nota fechada de cómo has actuado: que nunca cobraste, que no guardas datos, qué restricciones usas. Sin nombres ni direcciones.

**No hagas**
- No aceptes nada a cambio de tokens: ni dinero, ni otros criptoactivos, ni trabajo, ni difusión, ni «a cambio de que pruebes y me cuentes».
- No hables de precio, valor, mercado, liquidez, cotización, plataformas, «listado», «cuando se pueda comprar», en ningún canal. Tampoco en privado con validadores.
- No llames a nada «libro blanco», «whitepaper», «tokenomics», «airdrop», «faucet», «recompensas por participar», «programa de incentivos».
- No publiques cifras de rendimiento como reclamo («gana un X % al año»). Explicar el parámetro en la documentación técnica es otra cosa.
- No custodies claves ni tokens ajenos; no hagas de intermediario entre dos personas que quieran pasarse tokens.
- No dejes que nadie hable «en nombre del proyecto» de admisión a negociación.

### Plano (b): tokens para quien los pida

**Haz**
- Da **la misma cantidad pequeña a todo el que pide**. La igualdad hace visible que no se retribuye nada.
- Pide **solo la dirección de wallet**. Dilo así en la invitación: «basta con indicar una dirección».
- Ofrece **al menos un canal que no obligue a identificarse**. El correo y GitHub pueden seguir, pero no como únicos. Lo ideal es un medio en el que solo llegue la dirección (por ejemplo, una petición hecha desde la propia web o la propia red, sin registro de IP).
- **Borra el mensaje** de petición en cuanto envíes los tokens, y no lleves lista de quién pidió ni desde qué contacto. Solo así es cierto «no se guarda ningún dato».
- Reserva el derecho a no atender una petición, dicho sin condiciones: «el autor puede no atender una petición».

**No hagas**
- No preguntes quién es, de dónde escribe ni para qué quiere los tokens.
- No pidas que rellene nada, siga una cuenta, dé una estrella en GitHub, se una a un canal, pruebe algo o informe de errores.
- No des más a quien «aporta más» al proyecto: eso es retribuir.
- No respondas con publicidad ni apuntes el contacto para avisos futuros.
- No pongas plazo, cupo ni «primeros N»: generan urgencia y aspecto de campaña.

**Redacción más segura de la invitación** (modelo):

> **Tokens para probar la red.** Si quieres probarla y no tienes tokens, pídelos: indica una dirección de wallet por [medio de contacto]. Recibirás una cantidad pequeña, la misma para todos. Es gratis y sin condiciones: no se pide ningún otro dato, no se pregunta para qué los quieres y no se espera nada a cambio. El mensaje no se conserva. El autor puede no atender una petición.

Notas: (i) «pídelos» mejor que «consíguelos» o «reclama»; (ii) no usar la palabra «oferta»; (iii) puede decirse la cantidad si es fija, pero nunca acompañada de equivalencia en dinero; (iv) esta invitación es, técnicamente, una oferta pública gratuita: no lo niegues en ningún sitio.

### Plano (a): validadores

**Haz**
- Trátalo como lo que es: acuerdos directos con personas que conoces y que participan en el proyecto.
- Di en la web el hecho: no hay convocatoria; los validadores actuales son personas con quienes el autor lo ha acordado; el protocolo es abierto y cualquiera puede montar un nodo.
- Usa la restricción técnica en las cesiones grandes y preséntala como lo que es: un límite del token cedido.
- Deja que el receptor decida si acepta el envío y si mantiene o no un nodo.

**No hagas**
- No publiques condiciones, cantidades, requisitos ni un procedimiento «para ser validador y recibir stake».
- No formules el acuerdo como intercambio («te doy stake **a cambio de** que mantengas un nodo»; «stake **para quien** valide»). Ni por escrito ni en un chat.
- No hagas firmar ni aceptar compromisos a quien recibe stake (disponibilidad, permanencia, acatar reglas de contenido). Hoy la página Legal dice que quienes se incorporan como validadores lo hacen «aceptándolas»: ver E.
- No pactes que te devuelvan nada: ni comisiones, ni rendimiento, ni voto.
- No amplíes este cauce a desconocidos que llegan por la web. Para ellos existe el plano (b) y el protocolo abierto.

---

# B. Riesgos reales (solo para el autor)

Probabilidad y gravedad son estimaciones mías, no datos.

| # | Riesgo | Probabilidad | Gravedad | De quién depende |
| --- | --- | --- | --- | --- |
| 1 | **Un tercero crea un mercado**: un receptor vende tokens, abre un *pool* en un DEX o una plataforma lo admite por su cuenta. | Baja hoy; media si la red crece. No la controlas. | Media-alta. El oferente o el operador sería ese tercero (arts. 3.1.13, 4.7, 5.2; Q&A 2671), pero aparece un precio: tus regalos y tus comisiones pasan a «valer», la plataforma necesita un libro blanco y te lo pedirá, el título VI (abuso de mercado) entra en juego contigo como mayor tenedor, y cambia la fiscalidad de todos. El considerando 26 («o los criptoactivos exentos sean admitidos a negociación») da pie a que un supervisor discuta tus exenciones. | Terceros. Mitigas con restricciones en cesiones grandes, cantidades pequeñas en el plano (b) y no dar nunca señal de apoyo. |
| 2 | **Un supervisor no acepta la gratuidad en el plano (a)**: entiende que ceder stake a quien mantiene un nodo, con obligación de seguir en stake, es entregar a cambio de un beneficio no monetario. Consecuencia: oferta pública sin ser persona jurídica (art. 4.1.a). | Baja (sin dinero, sin perjudicados, círculo cerrado, nada publicado). | Alta en teoría: infracción grave del art. 307.1.a) de la Ley 6/2023, multa de hasta 700 000 EUR para persona física (art. 323.1.b); en la práctica, lo esperable sería un requerimiento de cese (art. 323.1, 2.º). | De ti: de cómo se formulen y documenten esos acuerdos. |
| 3 | **Protección de datos**: una reclamación ante la AEPD de alguien cuyos datos acaban en la red, o que pide supresión y no se le puede atender. Eres responsable identificable, sin excepción doméstica (*Lindqvist*), en una red pública sin permisos, que es el modelo que la EDPB desaconseja. | Baja-media; se activa por reclamación. | Media. | De ti (diseño de la retirada y borrado, textos de aviso, no guardar vínculos) y de lo que publiquen terceros. |
| 4 | **Un supervisor no acepta la gratuidad en el plano (b)** por el canal: el único modo de pedir obliga a dar un correo o un usuario de GitHub. | Muy baja. | La misma que el n.º 2. | De ti. Se elimina con un canal sin identidad y borrado. |
| 5 | **Las comisiones que vuelven a tu nodo** se leen como «comisiones recibidas de los titulares». | Muy baja. | La misma que el n.º 2. | Disminuye sola al haber más validadores. |
| 6 | **Afirmaciones inexactas en la web** («no hay oferta al público», «no hay emisor», «no se ofrecen al público»). Si alguien las contrasta con el Q&A 978 o el considerando 20, restan crédito a todo lo demás y pueden presentarse como información engañosa. | Media mientras sigan publicadas. | Baja-media. | De ti. Se corrige con E. |
| 7 | **Alguien del entorno habla de más** (precio, listado, «esto va a valer»). Art. 4.4 si actúa «en su nombre». | Baja. | Alta: pérdida de todas las exenciones del art. 4.3. | De ti y de tus validadores: díselo expresamente. |
| 8 | **Fiscal**: si aparece un valor de mercado, las entregas y el rendimiento tienen consecuencias que hoy no tienen. | Ligada al n.º 1. | Media. | Terceros. |

Lo que **no** veo como riesgo real hoy: ser considerado proveedor de servicios; que el token sea instrumento financiero; ser sujeto obligado de blanqueo.

**Una advertencia de método.** Sobre el corazón de la posición (qué es «gratuitamente» en los casos límite) **no existe hoy ningún pronunciamiento de autoridad**. Eso corta en los dos sentidos: nadie ha dicho que el autor esté fuera de la exención, y nadie ha dicho que esté dentro. La posición es sólida porque los hechos son limpios, no porque esté confirmada. Antes de ceder stake fuera del círculo cercano o de que la red tenga un uso apreciable, merece una consulta formal a la CNMV (buzón del título II) o un dictamen.

---

# C. Textos propuestos para la web

## C.i Página de documentación: «El token y la ley»

*(≈ 850 palabras sin contar la lista de citas.)*

> # El token y la ley
>
> webchain es un proyecto personal y experimental: una red distribuida que aloja aplicaciones web, escrita por una persona, con el programa publicado como software libre. Esta página explica cómo se sitúa su token frente a la norma europea sobre criptoactivos, el Reglamento (UE) 2023/1114 (MiCA), con las citas a la vista. Describe hechos; vale mientras esos hechos se mantengan, y al final dice qué los cambiaría.
>
> ## Qué es el token para la norma
>
> MiCA define «criptoactivo» de forma muy amplia, y el token de esta red encaja en esa definición (artículo 3, apartado 1, punto 5). No es una «ficha referenciada a activos» ni una «ficha de dinero electrónico»: no pretende mantener un valor estable. Tampoco es un instrumento financiero: no representa una participación en nada, ni un crédito contra nadie, y el voto que da versa sobre las reglas técnicas de la red.
>
> Para un criptoactivo así, la norma no impone obligaciones por existir. Las impone a quien realiza alguna de tres actividades: ofertarlo al público, solicitar su admisión a negociación o prestar servicios sobre él de forma profesional.
>
> ## El token no se vende
>
> Nadie lo ofrece a cambio de dinero ni de ninguna otra contraprestación. No tiene precio. No hay preventa ni intermediarios.
>
> ## Cómo se consigue: se da gratis
>
> Los tokens sí se pueden conseguir. Quien quiera probar la red puede pedirlos al autor indicando una dirección de wallet. Recibirá una cantidad pequeña, la misma para todos. Es gratis y sin condiciones: no se pide ningún otro dato, no se pregunta para qué se quieren y no se espera nada a cambio. El mensaje no se conserva. El autor decide a su criterio y puede no atender una petición.
>
> MiCA regula las ofertas públicas de criptoactivos en su título II, que exige, entre otras cosas, que quien oferta sea una persona jurídica y publique un «libro blanco de criptoactivos». Ese título no se aplica cuando «el criptoactivo se oferte gratuitamente» (artículo 4, apartado 3, letra a). La norma precisa cuándo una entrega no es gratuita: cuando quien recibe debe facilitar datos personales a cambio, o cuando quien entrega recibe de él honorarios, comisiones u otros beneficios a cambio del criptoactivo. Aquí no ocurre ninguna de las dos cosas.
>
> Usar la red consume una comisión mínima en tokens. Una parte se destruye y el resto va al nodo que propone el bloque, sea de quien sea. Es el coste de cada operación, igual para todos, y no una condición para recibir tokens.
>
> ## El rendimiento lo generan las reglas
>
> Los tokens nuevos nacen de una sola manera: las reglas de la red los crean automáticamente para quien aporta stake a un nodo que valida. Nadie los reparte a su criterio. La norma deja también fuera de su título II el criptoactivo que «se cree automáticamente como recompensa por el mantenimiento del registro distribuido o la validación de operaciones» (artículo 4, apartado 3, letra b).
>
> ## No se prestan servicios
>
> Nadie custodia tokens ni claves de otra persona: cada cual guarda las suyas, y el stake aportado sigue siendo de quien lo aporta. Nadie cambia tokens por dinero ni por otros criptoactivos, ni gestiona una plataforma de negociación, ni asesora sobre ellos. Validar operaciones no es uno de los servicios que la norma regula (considerando 93), y publicar el programa tampoco.
>
> ## Validadores
>
> No se buscan validadores: no hay convocatoria ni condiciones publicadas. Los nodos que validan hoy son del autor y de personas que conoce, con quienes lo ha acordado directamente. El autor puede cederles stake, normalmente con una restricción técnica (no transferible, o en stake durante un plazo).
>
> El protocolo es abierto: cualquiera puede montar un nodo con el software libre, y un nodo valida cuando reúne el stake mínimo que fijan las reglas. Repartir el gobierno de la red sigue siendo un objetivo, y se persigue por esa vía.
>
> ## Admisión a negociación
>
> El autor no ha solicitado la admisión a negociación del token en ninguna plataforma ni tiene intención de hacerlo.
>
> ## Qué cambiaría esto
>
> - Que el token se ofertase a cambio de dinero o de cualquier otra contraprestación.
> - Que se solicitase su admisión a negociación, o se comunicase la intención de hacerlo: en ese momento dejan de aplicarse las exenciones citadas (artículo 4, apartado 4).
> - Que alguien prestase servicios sobre el token de forma profesional.
>
> Quien oferta al público un criptoactivo fuera de esas exenciones es el «oferente», y debe, entre otras cosas, ser una persona jurídica, elaborar un libro blanco de criptoactivos y notificarlo a la autoridad competente, que en España es la Comisión Nacional del Mercado de Valores. Esas obligaciones son de quien realiza la oferta. Si un tercero ofreciera el token por su cuenta, lo haría sin relación con este proyecto.
>
> ## Compromiso
>
> Si la posición del autor cambia —si decide ofertar el token de otro modo, o si constituye una persona jurídica para el proyecto—, lo anunciará en esta web y cumplirá las obligaciones que correspondan antes de hacerlo.
>
> ## Citas
>
> Reglamento (UE) 2023/1114 del Parlamento Europeo y del Consejo, de 31 de mayo de 2023, relativo a los mercados de criptoactivos:
>
> - artículo 3, apartado 1: punto 5 («criptoactivo»), punto 12 («oferta pública»), punto 13 («oferente»), puntos 15 y 16 (proveedor y servicios de criptoactivos);
> - artículo 4, apartado 1 (requisitos para ofertar al público);
> - artículo 4, apartado 3, letras a) y b), y su párrafo segundo (cuándo una oferta no es gratuita);
> - artículo 4, apartado 4 (pérdida de las exenciones);
> - considerando 26 (ofertas gratuitas y recompensas por validación) y considerando 93 (validadores y nodos).
>
> Texto oficial: <https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32023R1114>

**Condiciones de veracidad de este texto** (no van a la web):

- «El mensaje no se conserva» y «no se pide ningún otro dato» solo pueden publicarse si es verdad (borrado efectivo; canal que no exija más).
- «ni tiene intención de hacerlo» es una declaración de presente. Si prefieres no comprometer intención, deja «ni ha comunicado intención alguna de hacerlo».
- «publicar el programa tampoco» se apoya en la estructura de la norma y en el considerando 83; no hay cita expresa sobre software libre, por eso el texto no pone una.
- El texto no afirma que «no hay oferta pública» ni que «no hay emisor», a propósito.
- La frase sobre el instrumento financiero resume el apartado 9.1; la página Legal ya la desarrolla.

## C.ii Párrafos equivalentes para la página Legal

*(Sustituyen a los actuales `legal.token.b.*`, `legal.token.c.*` y `legal.trade.4`; ver E para las frases concretas que deben desaparecer.)*

> **El token y el Reglamento MiCA**
>
> El Reglamento (UE) 2023/1114, relativo a los mercados de criptoactivos (MiCA), define «criptoactivo» de forma amplia, y el token de esta red encaja en esa definición. El Reglamento no impone obligaciones por el hecho de que un criptoactivo exista ni por escribir el programa que lo hace posible: las impone a quien lo oferta al público, a quien solicita su admisión a negociación y a quien presta servicios sobre él de forma profesional.
>
> **El token no se vende; se da gratis.** Nadie lo ofrece a cambio de dinero ni de otra contraprestación, y no tiene precio. Quien quiera probar la red puede pedir tokens al autor indicando una dirección de wallet; recibirá una cantidad pequeña, la misma para todos, sin condiciones: no se piden otros datos ni se espera nada a cambio. El autor decide a su criterio. El título II del Reglamento, que regula las ofertas públicas de criptoactivos y exige a quien oferta ser una persona jurídica y publicar un libro blanco de criptoactivos, no se aplica cuando el criptoactivo se oferta gratuitamente (artículo 4, apartado 3, letra a).
>
> **El rendimiento lo generan las reglas.** Los tokens nuevos solo se crean, de forma automática, para quien aporta stake a un nodo que valida. El Reglamento excluye igualmente del título II el criptoactivo que se crea automáticamente como recompensa por el mantenimiento del registro distribuido o la validación de operaciones (artículo 4, apartado 3, letra b).
>
> **No se prestan servicios de criptoactivos.** Cada persona guarda sus claves. El proyecto no custodia tokens de nadie, no los cambia por dinero ni por otros criptoactivos, no gestiona una plataforma de negociación, no ejecuta ni transmite órdenes y no asesora sobre ellos.
>
> **No se ha solicitado la admisión a negociación** del token en ninguna plataforma, ni se ha comunicado intención alguna de hacerlo.
>
> **Validadores.** No se buscan validadores ni hay convocatoria. Los nodos que validan son del autor y de personas que conoce, con quienes lo ha acordado directamente. El protocolo es abierto y cualquiera puede montar un nodo con el software libre.
>
> **Qué cambiaría esta situación.** Que el token se ofertase a cambio de una contraprestación, que se solicitase su admisión a negociación o se comunicase la intención de hacerlo (artículo 4, apartado 4), o que alguien prestase servicios sobre él de forma profesional. Quien ofertase el token al público fuera de las exenciones sería oferente en el sentido del Reglamento y asumiría las obligaciones que este impone, entre ellas ser una persona jurídica y notificar un libro blanco de criptoactivos a la autoridad competente. Si lo hiciera un tercero, lo haría por su cuenta y sin relación con este proyecto.
>
> **Compromiso.** Si la posición del autor cambia, o si constituye una persona jurídica para el proyecto, lo anunciará en esta web y cumplirá las obligaciones que correspondan antes de hacerlo.
>
> *Reglamento (UE) 2023/1114: artículo 3, apartado 1, puntos 5, 12, 13, 15 y 16; artículo 4, apartados 1, 3 —letras a) y b) y párrafo segundo— y 4; considerandos 26 y 93.*

---

# D. Fuentes y lo que no encontré

## D.1 Fuentes consultadas (leídas en su texto salvo indicación)

**Normas**

- Reglamento (UE) 2023/1114 (MiCA), versión española. BOE/DOUE: <https://www.boe.es/doue/2023/150/L00040-00205.pdf> · <https://www.boe.es/buscar/doc.php?id=DOUE-L-2023-80808> · <https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32023R1114> · ESMA Interactive Single Rulebook, art. 4: <https://www.esma.europa.eu/publications-and-data/interactive-single-rulebook/mica/article-4-offers-public-crypto-assets-other>
- Reglamento (UE) 2017/1129 (folletos), art. 1.4, art. 2.d), considerandos 14 y 15: <https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32017R1129> (leído en la copia de la Oficina de Publicaciones, `publications.europa.eu/resource/celex/32017R1129`).
- Directiva (UE) 2019/770, art. 3.1 y considerandos 24-25: <https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32019L0770>
- Ley 6/2023, de los Mercados de Valores y de los Servicios de Inversión, arts. 251.h), 307 y 323: <https://www.boe.es/buscar/act.php?id=BOE-A-2023-7053>. Nota: el art. 307 cita los artículos de MiCA con la numeración de la propuesta («artículos 4 a 13»), no con la del texto final.
- Ley 10/2010, de prevención del blanqueo, arts. 1 y 2.1.z), redacción del Real Decreto-ley 25/2026: <https://www.boe.es/buscar/act.php?id=BOE-A-2010-6737>
- Circular 1/2024 de la CNMV (deroga la Circular 1/2022): <https://boe.es/boe/dias/2024/12/27/pdfs/BOE-A-2024-27149.pdf>
- Código Civil, art. 35: <https://www.boe.es/buscar/act.php?id=BOE-A-1889-4763> · Ley Orgánica 1/2002, art. 5: <https://www.boe.es/buscar/act.php?id=BOE-A-2002-5852> · Ley 27/1999, art. 7: <https://www.boe.es/buscar/act.php?id=BOE-A-1999-15681>

**Criterios de autoridades**

- ESMA Q&A (web de ESMA; las respuestas señaladas son de la Comisión Europea):
  - 978, Free offers (folletos), act. 09-09-2026: <https://www.esma.europa.eu/publications-data/questions-answers/978>
  - 2067, staking (Comisión), 20-06-2024: <https://www.esma.europa.eu/publications-data/questions-answers/2067>
  - 2071, transferencias (Comisión), 20-06-2024: <https://www.esma.europa.eu/publications-data/questions-answers/2071>
  - 2342, personas físicas como proveedores, 12-12-2024: <https://www.esma.europa.eu/publications-data/questions-answers/2342>
  - 2417, envío de tokens propios en la emisión, 18-06-2026: <https://www.esma.europa.eu/publications-data/questions-answers/2417>
  - 2551, oferta por cuenta del emisor y colocación (Comisión), 18-02-2026: <https://www.esma.europa.eu/publications-data/questions-answers/2551>
  - 2552, plataformas y criptoactivos sin emisor identificable (Comisión), 18-02-2026: <https://www.esma.europa.eu/publications-data/questions-answers/2552>
  - 2607, staking por cuenta propia de un proveedor, 09-07-2025: <https://www.esma.europa.eu/publications-data/questions-answers/2607>
  - 2654, libros blancos de tokens admitidos antes del 30-12-2024, 14-10-2025: <https://www.esma.europa.eu/publications-data/questions-answers/2654>
  - 2671, exenciones del art. 4.2 y 4.3 y ámbito territorial (Comisión), act. 21-05-2026: <https://www.esma.europa.eu/publications-data/questions-answers/2671>
- ESMA, Directrices sobre la calificación de criptoactivos como instrumentos financieros (ES, 19-03-2025): <https://www.esma.europa.eu/sites/default/files/2025-03/ESMA75453128700-1323_Guidelines_on_the_conditions_and_criteria_for_the_qualification_of_CAs_as_FIs_ES.pdf>
- ESMA, Q&A sobre el Reglamento de folletos (documento histórico ESMA31-62-1258): <https://www.esma.europa.eu/sites/default/files/library/esma31-62-1258_prospectus_regulation_qas.pdf>
- EBA/ESMA, informe conjunto art. 142 MiCA (16-01-2025): enlace en el apartado 4.
- CNMV, Comunicado de 19-12-2024 (título II): <https://www.cnmv.es/webservices/verdocumento/ver?t=%7B1928c29b-ce0e-4616-ba1a-fd1c67f0aec9%7D>
- CNMV, Preguntas y respuestas Reglamento MiCA (15-12-2025): <https://www.cnmv.es/docportal/Legislacion/FAQ/FAQ_MICA.pdf>
- CEPD, Guidelines 02/2025, v2.0 (07-07-2026): <https://www.edpb.europa.eu/system/files/2026-07/edpb_guidelines_202502_blockchain_v2_en.pdf>

**Sentencias (TJUE)**

- C-441/12, *Almer Beheer y Daedalus Holding*, Sala Segunda, 17-09-2014: <https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:62012CJ0441>
- C-413/23 P, *SEPD/JUR*, Sala Primera, 04-09-2025: <https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:62023CJ0413>
- C-101/01, *Lindqvist*, 06-11-2003: <https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:62001CJ0101>
- (Las tres leídas en la copia de la Oficina de Publicaciones, `publications.europa.eu/resource/celex/…`, porque EUR-Lex rechazaba la descarga automatizada. No transcribo los ECLI porque no figuraban en la copia leída. La sentencia *Breyer*, C-582/14, se cita solo a través de lo que de ella dice C-413/23 P.)

**Doctrina y comentarios**

- Axis Advisory / Croke Fairchild, «Are Airdrops Actually Exempt Under MiCA?» (15-07-2025): <https://crokefairchild.com/2025/07/are-airdrops-actually-exempt-under-mica/> (leído mediante resumen automático de la página, con citas literales).
- regulatingcrypto.com, «The MiCAR Chronicles – Is staking in or out of scope?» (21-06-2024): <https://regulatingcrypto.com/the-micar-chronicles-staking-in-or-out-of-scope/> (ídem).
- Solo por extracto del buscador, sin leer el texto: Osborne Clarke, «Utility Token nach MiCAR»; FMA (Austria), página sobre emisión de criptoactivos; CMS, guía sobre MiCAR; Uría Menéndez, boletín tributario sobre consultas de la DGT; índice de Q&A de headlesslaw.com.

## D.2 Lo que busqué y NO encontré

1. **Ningún Q&A de ESMA ni de la Comisión sobre airdrops, ofertas gratuitas, «datos personales» u «otros beneficios» del art. 4.3 de MiCA.** (El buscador interno de Q&A de ESMA no fue accesible; la comprobación se hizo Q&A a Q&A y con un índice de terceros que puede no estar completo.)
2. **Ningún criterio de la CNMV sobre el título II más allá del procedimiento de notificación**; nada sobre ofertas gratuitas ni sobre la forma de la persona jurídica.
3. **Ningún criterio de BaFin, AMF, AFM, Banco de Irlanda o MFSA sobre airdrops** bajo MiCA. De la FMA austriaca, solo un extracto que reproduce la norma.
4. **Ninguna sentencia del TJUE sobre MiCA.** Ninguna sobre «a título gratuito» en este contexto.
5. **Ningún criterio de autoridad sobre si el art. 4.3.b) cubre a quien aporta stake sin operar un nodo.**
6. **Ninguna regla ni Q&A de MiCA sobre software de código abierto o sus desarrolladores**, fuera del considerando 83.
7. **Ningún criterio sobre si las comisiones de red que percibe un validador-oferente rompen la gratuidad.**
8. **Ninguna doctrina académica** (revistas, SSRN, comentarios al Reglamento) sobre estos puntos; solo comentarios de despachos y blogs.
9. **Ninguna doctrina española** sobre la gratuidad del art. 4.3.a).
10. **La tasa de la CNMV** por notificar un libro blanco, y **una horquilla fiable de costes** en España. La cifra atribuida a la evaluación de impacto de la Comisión no la verifiqué.
11. **El texto de las consultas de la DGT** sobre airdrops y staking (solo reseñas).
12. No comprobé si la Comisión ha publicado ya su informe del art. 142 de MiCA sobre finanzas descentralizadas, ni si hay propuestas de reforma de MiCA en curso que afecten al art. 4.

---

# E. Lista de comprobación para revisar los textos de la web (13 idiomas)

Regla general: **la web describe hechos y cita la norma; no formula conclusiones jurídicas que el análisis no sostiene, y no usa vocabulario de mercado.**

## E.1 Frases o ideas que NO deben aparecer, y cómo decirlas

| # | No debe aparecer | Por qué | Dilo así |
| --- | --- | --- | --- |
| 1 | «No hay oferta al público» / «los tokens no se ofrecen al público» / «no toma parte en ninguna oferta» | La invitación a pedir tokens es, técnicamente, una oferta pública gratuita (art. 4.3; considerando 26; Q&A 978). Negarlo contradice la propia web. | «El token no se vende. Se da gratis a quien lo pide.» |
| 2 | «No hay condiciones que comunicar ni decisión de compra posible» | La definición no exige compra; quien pide, decide adquirir. | Suprimir. |
| 3 | «No hay emisor» / «no hay emisor que pueda pagarlos» | El autor controló la creación (considerando 20). | «Nadie paga ese rendimiento: lo crean las reglas.» |
| 4 | «MiCA no se aplica» / «el token está fuera de MiCA» / «no es un criptoactivo» | Es un criptoactivo; lo que no se aplica es el título II a las ofertas gratuitas. | «El título II del Reglamento no se aplica cuando el criptoactivo se oferta gratuitamente (art. 4.3.a).» |
| 5 | «Es legal» / «cumple MiCA» / «está exento» / «sin riesgo legal» como afirmación rotunda | Ninguna autoridad se ha pronunciado. | Describir el hecho y citar el artículo. |
| 6 | Apoyarse en «menos de 150 personas» o «menos de 1 000 000 EUR» (art. 4.2) | Deja en pie la persona jurídica. | No mencionarlo como base. (Puede explicarse en la documentación que existe y que no se usa; mejor omitirlo.) |
| 7 | «Totalmente descentralizado», «sin responsable», «nadie controla la red» | Falso hoy (mayoría del stake) y roza el considerando 22. | «Cada persona guarda sus claves.» / «El programa es software libre.» |
| 8 | «Ficha de consumo» / «utility token» como calificación del token | No lo es «únicamente». | «Sirve para pagar la comisión de cada operación y, aportado como stake, para decidir.» |
| 9 | Cualquier mención a precio, valor, cotización, mercado, liquidez, listado, plataforma, *exchange*, DEX, «cuando cotice», «todavía no tiene precio», «hoy no tiene precio» | Art. 4.4 y apariencia de inversión. «Hoy» y «todavía» sugieren un mañana con precio. | «No tiene precio.» / «No se vende.» |
| 10 | «Comprar», «vender», «adquirir», «inversor», «invertir», «rentabilidad», «interés», «beneficio», «ganar», «ingresos pasivos», «APY», «% anual» como reclamo | Vocabulario de producto financiero. | «Recibir», «pedir», «dar», «ceder», «rendimiento del stake», «las reglas crean». El parámetro puede explicarse en la documentación técnica, sin tono de reclamo. |
| 11 | «Airdrop», «faucet»/«grifo», «reparto», «campaña», «recompensa por participar», «incentivos», «programa de embajadores», «gana tokens» | Sugiere contraprestación por tareas o distribución masiva promocional. | «Tokens para probar la red.» |
| 12 | «Libro blanco», «whitepaper», «tokenomics» para documentos propios | Art. 4.8: un libro blanco voluntario activa el título II. | «Documentación», «cómo funciona». |
| 13 | «Regístrate», «déjanos tu correo», «únete a la lista», «síguenos para recibir» ligado a tokens | Datos personales a cambio. | «Indica una dirección de wallet.» |
| 14 | «A cambio de», «para quien», «si mantienes», «con el compromiso de» junto a entrega de tokens o stake | Rompe la gratuidad. | «Sin condiciones.» |
| 15 | «Buscamos validadores», «hazte validador y recibe stake», «requisitos para validar», cantidades o condiciones de cesión de stake | Convierte el pacto privado en comunicación al público con términos, y sugiere intercambio. | «No se buscan validadores ni hay convocatoria. El protocolo es abierto: cualquiera puede montar un nodo.» |
| 16 | «Quienes se incorporan como validadores lo hacen aceptando [las reglas]» | Presenta una aceptación de compromisos ligada a ser validador (y, de hecho, a recibir stake). | «Quien mantiene un nodo decide qué sirve en él y responde de ello; puede dejar de servir un contenido sin acuerdo de nadie.» |
| 17 | «El autor decide caso a caso si le da tokens» | Sugiere selección por algún criterio (¿a cambio de qué?). | «Recibirá una cantidad pequeña, la misma para todos. El autor puede no atender una petición.» |
| 18 | «Cantidades grandes para quien va a validar» / distinguir en público «tokens de prueba» y «tokens para validar» con cantidades | Publica términos del plano (a). | Solo el hecho: «El autor puede ceder stake a personas con quienes lo ha acordado, normalmente con una restricción técnica.» |
| 19 | «Staking service», «delega en nuestro nodo», «nosotros hacemos el staking por ti», «el nodo gestiona tu stake» | Es el servicio de staking del Q&A 2067. | «Aportas stake a un nodo; sigue siendo tuyo y solo tú lo mueves.» |
| 20 | «Guardamos tus tokens / tus claves», «recupera tu cuenta», «soporte» sobre tokens | Custodia. | «Cada persona guarda sus claves; nadie puede recuperarlas.» |
| 21 | «Te recomendamos aportar a…», «el mejor nodo para tu stake» | Asesoramiento. | Información neutra y objetiva. |
| 22 | «Depósito», «ahorro», «garantizado», «seguro», «sin riesgo» | Lenguaje bancario. | «Nadie garantiza nada.» |
| 23 | «No soy abogado», «esto no es asesoramiento jurídico», «consulta a un profesional» y equivalentes | Requisito del autor. | «Esta página describe hechos y cita la norma.» |
| 24 | «No guardamos ningún dato» si el correo o GitHub conservan el mensaje | Sería falso. | Solo si es verdad: «El mensaje no se conserva.» Si no: «Solo hace falta una dirección de wallet.» |
| 25 | «Anónimo», «imposible de rastrear», «no hay datos personales en la red» | La EDPB trata direcciones como datos personales cuando son vinculables. | «Todo lo que se escribe en la red es público. No escribas datos personales.» |
| 26 | «Se puede borrar todo» / «derecho al olvido garantizado» | Solo si el mecanismo borra de verdad. | Describir exactamente lo que hace la retirada. |
| 27 | Promesas a futuro del proyecto: «próximamente», «hoja de ruta» del token, «fase 2: mercado» | Expectativa de valor. | Describir solo lo que existe. |
| 28 | «Oferta(s)» para funciones de la interfaz («Ofertas pendientes») junto a textos legales | Choque con «oferta pública». La documentación ya lo aclara; en 13 idiomas la aclaración se pierde con facilidad. | Valorar «Envíos pendientes de aceptar». (Sugerencia; es un cambio de interfaz.) |

## E.2 Cadenas concretas localizadas en la versión española actual

(Vistas en `/Users/oriolegea/Development/webchain/root/i18n/es.js` y en `/Users/oriolegea/Development/webchain/root/docs/es/`; no he modificado nada. Las equivalentes existen en los otros 12 idiomas.)

| Clave o fichero | Texto actual | Problema (n.º de E.1) |
| --- | --- | --- |
| `about.notice.text` | «Sus tokens no se ofrecen al público ni se entregan a cambio de contraprestación alguna» | 1 |
| `legal.token.b.li1` | «No hay oferta al público. […] Aquí no hay condiciones que comunicar ni decisión de compra posible, porque el token no se vende.» | 1, 2 |
| `legal.token.b.2` | «Ninguna de las tres se da aquí» (incluye «ofrecer criptoactivos al público») | 1 |
| `legal.token.b.li4` | «Incluso si se entendiera que la entrega de tokens constituye una oferta…» | Invertir el orden: la gratuidad es la base, no el argumento subsidiario. |
| `legal.token.a.2` | «porque no hay emisor que pueda pagarlos» | 3 |
| `legal.trade.4` | «no vende tokens ni los ofrece al público […] y no toma parte en ninguna oferta» | 1 |
| `legal.token.c.2` | párrafo sobre «totalmente descentralizada» | Correcto en el fondo; puede suprimirse (no hace falta exponerlo). |
| `legal.use.3` | «Quienes se incorporan como validadores lo hacen aceptándolas» | 16 |
| `faq.invest.a` | «Los tokens no se venden ni se entregan a cambio de nada» | Correcto. Añadir que sí se pueden pedir gratis. |
| `welcome.small` | «sin nada que comprar» | Correcto. |
| `root/docs/es/15-el-token-y-la-ley.md` | «El autor entiende que entregar tokens gratis a quien los pide no es la oferta que la norma quiere regular. Es la parte más discutible…»; apartado «Tercero…»; «No es un dictamen […] conviene contrastar con un profesional del derecho» | Sustituir por C.i (1, 17, 18, 23). |
| `root/docs/es/15-…` | «los que se ceden a quien va a validar (cantidades grandes, con restricción, a alguien que mantiene un nodo)» | 15, 18 |
| `root/docs/es/03-como-se-obtienen.md` §1.1 | «decide caso a caso si le da una cantidad pequeña» | 17 |
| `root/docs/es/03-…` §1.2 | «El autor no vende el token, y hoy no tiene precio.» | 9 («hoy») |
| `root/docs/es/03-…` §1.2 y §2 | «el {{pct:rewardBps}} % al año»; ejemplo «4 % al año» | 10: admisible como explicación técnica; comprobar que en ninguna pantalla aparece como reclamo. |
| `root/docs/es/03-…` §1.3 y `13-ser-validador.md` | Cómo montar un nodo y reunir el mínimo de stake | Correcto mientras describa el protocolo abierto y **no** diga cómo pedir stake al autor. Revisar el fichero 13 con el punto 15. |
| `root/docs/es/02-el-token.md`, «Tokens para quien prueba la red» | (no leído) | Revisar con la redacción modelo de A y los puntos 13, 17 y 24. |

## E.3 Comprobaciones al barrer los 13 idiomas

1. **Términos oficiales de MiCA en cada lengua.** Usa los de la versión oficial del Reglamento en esa lengua para «oferta pública», «oferente», «libro blanco de criptoactivos», «admisión a negociación», «ficha de consumo» (EUR-Lex permite cambiar de lengua en el mismo documento). Para las lenguas sin versión oficial (catalán, euskera, gallego, occitano, japonés, ruso, chino), traduce desde el español manteniendo el mismo término en todas las páginas.
2. **«Gratis» no debe traducirse por algo que sugiera promoción** («de regalo», «bonus», «giveaway», «赠送活动»).
3. **«Rendimiento» no debe convertirse en «interés», «yield», «rentabilidad», «return», «利息», «доход».**
4. **«Pedir» no debe convertirse en «reclamar» (*claim*)**: es vocabulario de airdrop.
5. **Ningún idioma debe añadir «todavía», «por ahora», «de momento» delante de «no se vende» o «no tiene precio».**
6. **Coherencia entre páginas:** la invitación a pedir tokens, la página Legal, la FAQ y el aviso de portada deben decir lo mismo: no se vende; se da gratis; sin condiciones; no se buscan validadores; el protocolo es abierto.
7. **Pantallas, no solo documentos:** botones, avisos, mensajes de error, textos de ayuda y metadatos (`<title>`, descripción, `llms.txt`).
8. **Fuera de la web:** el README del repositorio, la descripción en GitHub, los mensajes de *commit* públicos y cualquier perfil en redes siguen las mismas reglas (el art. 4.4 dice «en cualquier comunicación»).

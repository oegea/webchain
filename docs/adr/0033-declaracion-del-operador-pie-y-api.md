# 0033 · Declaración legal de cada operador, pie reducido y explorador de la API

**Estado:** vigente. Amplía [0025](0025-marco-legal.md).

## Contexto

Tres peticiones del autor:

- «En el pie no tiene sentido que haya tantas cosas. Gobierno ya se ve desde Red; Libro ya está arriba. “Cómo
  funciona por dentro” es una página de ayuda: quizás podría estar más arriba, en forma de navegación. Legal
  estaría bien que fuese lo primero. La API está bien, pero molaría algo tipo Swagger para ver las peticiones
  que hay.»
- «Me falta que un operador pueda añadir un texto arriba de todo del apartado legal, por si quiere hacer
  declaraciones en su nombre: que su nodo opera bajo la jurisdicción de España y de la UE, a título personal y
  sin contraprestación; que no puede controlar proactivamente el contenido pero se compromete a retirar lo
  ilícito con la máxima celeridad, aunque el gobierno de la red no lo haya decidido o haya votado en contra;
  que puede dejar de servir contenido pero no alterar las reglas de la red; y que operar un nodo no significa
  tener la mayoría del stake. Que se configure por cada wallet que gestiona un nodo, publicándolo en el
  registro, y que la página legal lo busque. Y que solo puedan publicar las wallets con nodo.»
- «¿Puedes darme un mensaje por defecto para jurisdicción española? ¿Es factible de acuerdo a la ley?»

## Decisión

### Declaración del operador, en la cadena

Una operación nueva del root, `statement({ text })`, guarda `stmt:<nodo> = { text, time }`.

- **Solo la wallet de un nodo con stake** puede publicarla, y solo la suya. La red no conoce otros nodos: uno que
  solo sirve, sin stake, no figura en ningún registro.
- Entre 40 y 3.500 caracteres (lo que cabe en una operación). Texto plano; una línea en blanco separa párrafos.
- Con texto vacío, se retira.
- Se publica desde la terminal del nodo (`webchain statement <fichero>`, que firma con la wallet del nodo) o
  desde la página legal, si la wallet activa en el navegador es la de un nodo.

**La página legal muestra, antes de su primer apartado, la declaración del nodo que la está sirviendo**, con la
dirección del nodo, la fecha y una nota que delimita su alcance: la ha escrito quien opera ese nodo, solo le
compromete a él, y no es una declaración de la red. Quien entra por otro nodo ve la de ese otro, o ninguna.

Va en la cadena, y no en la configuración del nodo, porque así es pública, fechada, firmada por la wallet del
nodo y consultable desde cualquier otro nodo.

### Un texto por defecto para España

`docs/legal/declaracion-operador-es.txt`: nueve puntos, pensados para quien opera un nodo a título personal
desde España. Dice quién opera y bajo qué jurisdicción; que no hay precio ni ingresos; qué hace el nodo y qué no
puede hacer su operador; el compromiso de retirada; su alcance; que operar un nodo no es gobernar la red; cómo
avisar; qué datos recibe; y el marco legal que tiene presente.

Sobre su encaje legal, lo que se tuvo en cuenta al redactarlo:

- **El compromiso de retirada no es una concesión: es la condición de la exención.** Quien aloja contenido ajeno
  no responde de él mientras no tenga conocimiento efectivo de su ilicitud y, cuando lo tiene, actúe con
  diligencia para retirarlo o impedir el acceso (art. 16 de la Ley 34/2002; art. 6 del Reglamento (UE)
  2022/2065). Comprometerse a hacerlo **aunque la red no lo haya decidido** es coherente con eso: la obligación
  es del operador, no de la red, y cada operador tiene el medio para cumplirla (el bloqueo en su nodo,
  [0024](0024-retirada-de-contenido.md)).
- **No se promete retirar «cualquier cosa que alguien comunique».** El texto condiciona la retirada a una
  notificación «suficientemente precisa y fundamentada» o a una orden de autoridad. Prometer más obligaría al
  operador, por su propia declaración, a retirar ante cualquier aviso abusivo.
- **«Sin contraprestación» se formuló con cuidado.** El operador sí recibe tokens. El texto dice lo que es
  cierto: no hay precio ni ingresos, y los tokens que el protocolo asigna no se venden ni tienen valor de
  mercado.
- **Una declaración no excluye por sí sola la responsabilidad.** Sirve para dejar constancia de quién es el
  operador, qué puede y qué no puede hacer, y cómo contactarle; lo que cuenta después es que cumpla lo que dice.
- **Operar no es gobernar.** El texto separa las dos cosas: el operador responde de su nodo; las reglas las
  decide el stake, que puede haberlo aportado cualquiera.

### La declaración, reescrita y por partes

El autor señaló que la primera redacción era demasiado sintética para un texto legal («hablas del stake sin
introducirlo») y que el razonamiento sobre el RGPD lo quería, sobre todo, en su declaración como operador
español.

- **El texto por defecto pasa de nueve puntos a diez apartados explicados** (unos 10.400 caracteres). Empieza
  por decir qué es el documento, presenta la red, los nodos y el stake antes de usarlos, y explica el porqué de
  cada límite: por qué el operador no puede borrar, por qué su obligación no depende de la votación, qué consigue
  una retirada y qué no. El apartado 9 recoge, en primera persona y referida a ese nodo, la posición sobre
  protección de datos con las mismas fuentes que el texto legal de la red ([0025](0025-marco-legal.md)).
- **Una declaración así no cabe en una operación**, así que se publica en hasta ocho partes de 3.500 caracteres
  (`stmt:<nodo>:<n>`), y `stmt:<nodo>` guarda cuántas son. El comando y el formulario de la web trocean el texto
  por párrafos sin partir ninguno. Un párrafo escrito en mayúsculas se muestra como encabezado.
- Mientras se publican las partes de una declaración nueva puede verse, durante unos segundos, una mezcla con la
  anterior.

### Pie reducido y consulta en la cabecera

El pie pasa de nueve enlaces a cuatro, con **Legal el primero**: Legal · Acerca de · API · versión del root.

Lo demás ya estaba en el menú (Libro, Gobierno dentro de Red) o es material de consulta, que sube a la cabecera:
un botón de ayuda junto al buscador lleva a un grupo de cuatro páginas con una barra común —**Ayuda · Cómo
funciona por dentro · Crear una app · API**—.

### Explorador de la API

`#/api`: las 17 peticiones del nodo, cada una desplegable, con su descripción, sus parámetros ya rellenados con
valores reales de la red, un botón **Probar** que la ejecuta contra el propio nodo y muestra la respuesta (estado,
tiempo, tamaño y el JSON), y el comando `curl` equivalente. La única que no se puede probar es el envío de una
operación, que requiere firma: se muestra la forma de su cuerpo.

### El nodo no guarda direcciones IP

El autor pidió que, por defecto, el nodo no guardase direcciones IP, para poder decirlo en su declaración.

Ya era así en disco: el nodo no escribe registros de acceso, y la batería lo comprueba (tras cientos de
peticiones, ningún fichero de ningún nodo contiene la dirección de quien le habló). Lo único que hacía con una
IP era contarla en memoria durante diez segundos para limitar abusos ([0026](0026-endurecimiento.md)). Ahora ni
eso: cuenta un resumen de la dirección mezclado con una clave aleatoria que se renueva y se olvida en cada
ventana.

Lo que se puede afirmar, y lo que no:

- **Se puede decir que el nodo no almacena direcciones IP ni registros de visitas, y que no pide datos.**
- **No se puede decir que no trata ningún dato personal.** Recibir una IP para responder ya es tratarla, aunque
  sea un instante. Y, sobre todo, las direcciones de wallet y lo que la gente escribe en la red pueden ser datos
  personales: la normativa europea considera personal cualquier dato que se refiera a una persona identificable,
  también cuando está bajo un seudónimo que puede llegar a atribuírsele, y una dirección de wallet lo es en
  cuanto alguien la relaciona con su dueño. Además, lo escrito no se puede borrar, solo dejar de servir.
- Quien ponga un proxy delante (por ejemplo, para HTTPS) debe mirar qué registra ese proxy: eso ya no depende
  del nodo.

La declaración por defecto lo dice así, sin prometer de más.

## Alternativas descartadas

- **La declaración en `config.json` del nodo.** Más simple, pero no queda fechada ni firmada, y solo se ve
  entrando por ese nodo.
- **Que cualquier wallet con stake pueda publicar una declaración.** Quien aporta stake no sirve contenido; quien
  lo sirve es el nodo.
- **Una declaración común para todos los operadores**, dentro del texto legal de la red. Cada operador está en un
  país y asume lo que quiere asumir.
- **Generar una especificación OpenAPI y cargar Swagger UI.** Es una dependencia grande para diecisiete
  peticiones de lectura; el explorador propio usa los textos y el diseño de la web.
- **Mantener Ayuda y la página técnica en el pie.** Nadie las encuentra ahí.

## Consecuencias

- Quien entra por un nodo sabe quién lo opera, bajo qué ley y cómo avisarle.
- **La declaración es texto libre y permanente.** Un operador puede escribir en ella lo que quiera. Hoy no puede
  retirarse por votación (el procedimiento solo alcanza a los almacenes de las apps); el operador sí puede
  cambiarla o quitarla.
- La declaración va en un solo idioma, el que elija el operador.
- **El texto por defecto conviene que lo revise un profesional antes de usarlo en un nodo público.** Hay
  obligaciones que una declaración no cubre y que dependen de si la actividad se considera económica (los datos
  de identificación del art. 10 de la Ley 34/2002) y, para quien aloja, de la normativa europea (un punto de
  contacto, y explicar a quien publicó un contenido por qué se retira, cosa que con wallets anónimas no es
  posible más allá del registro público de lo bloqueado).
- El explorador de la API hay que mantenerlo a mano cuando el nodo gana o cambia una petición.

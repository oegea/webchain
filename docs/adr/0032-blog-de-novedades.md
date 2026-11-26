# 0032 · El blog de novedades: una app independiente gobernada por el stake, y lectura del estado de la red desde las apps

**Estado:** vigente.

## Contexto

Petición del autor: «Estaría bien tener una aplicación aparte que fuese el blog de novedades, que se enlazase
desde root, pero que fuese una app independiente. Que las entradas las propusieran las mismas wallets que pueden
proponer cambios de gobierno. Las propuestas de publicación se aprueban en la propia interfaz de la app. La
configuración del blog también: qué porcentaje de stake ha de votar a favor para aprobar una entrada, para
retirar un comentario… También debe ser configurable lo que cuesta comentar, comisión más pago, para evitar
spam. Y no me queda claro quién recibirá los tokens que se paguen por comentar.»

Hasta ahora una app solo veía su propio almacén. No podía saber quién tiene stake, así que no podía gobernarse
con el censo de la red.

## Decisión

### Las apps pueden leer el estado público de la red

La lógica de una app puede **leer** el almacén del root (`db.get(clave, 'root')`). Sigue sin poder escribir en
él, y sigue sin poder leer ni escribir el almacén de otra app.

Ese almacén ya era público: cualquiera lo consulta por la API. Lo nuevo es que la lógica, que es lo que decide,
también lo ve. Con ello una app puede dar peso a cada wallet según su stake (`staked:<wallet>`,
`staked_total`), aplicar el mismo mínimo que el gobierno (`staked_sq`, `params`), o consultar nombres y apps.

Es un cambio en lo que todos los nodos calculan igual: los nodos deben actualizarse a la vez.

### Qué es el blog

`examples/blog`: una app corriente, publicada como cualquier otra y enlazada desde el pie de la web del root con
el nombre `blog`. No tiene privilegios, y **quien la publica no tiene ningún poder dentro de ella**: todo lo
deciden las reglas de su lógica.

| Acción | Quién | Cómo se decide |
| --- | --- | --- |
| Proponer una entrada | Quien puede proponer cambios de gobierno ([0031](0031-umbral-para-proponer-y-listas-de-votacion.md)) | Se publica cuando vota a favor el `approvePct` del stake (50 %) |
| Comentar | Cualquier wallet | Paga la comisión de la red más `commentFee` (0,005 tokens) |
| Borrar un comentario propio | Su autor | Inmediato |
| Pedir retirar una entrada o un comentario | Cualquiera con stake | Se retira con el `removePct` del stake (34 %) |
| Cambiar la configuración | Quien puede proponer cambios de gobierno | Se aplica con el `configPct` del stake (67 %) |

Todo se propone y se vota **dentro del blog**, en su pestaña de propuestas; no pasa por el gobierno de la red.
Los porcentajes se cuentan sobre todo el stake de la red, y el peso de cada voto es el stake que esa wallet tiene
en cada recuento: quien retira su stake deja de pesar.

Configurable por votación: los tres porcentajes, los días de votación, el pago por comentar y la longitud máxima
de un comentario, cada uno con sus límites.

### A quién va el pago por comentar

**A quien escribió la entrada comentada.** Se eligió así porque:

- no crea un fondo común que luego haya que gobernar;
- no beneficia a quien publicó la app;
- retribuye a quien aporta contenido que la red ha aprobado.

El pago es un freno contra el ruido, no una fuente de ingresos: por defecto son 0,005 tokens. Si la lógica
rechaza el comentario, no se cobra.

### Cómo se presenta

El blog se presenta como **una sección más de la web de la red**, no como otra web. Las dos primeras versiones no
lo conseguían (diseño propio, texto explicando su mecánica, enlace escondido en el pie, sin idiomas ni tema), y
el autor lo señaló.

- **Mismo diseño, mismos iconos y mismos textos.** La página importa del root su hoja de estilos (`/style.css`),
  sus iconos (`/ui.js`) y sus traducciones (`/i18n.js`). Sus textos propios (`blog.*`) viven en los diccionarios
  del root, así que está en los **trece idiomas**. Para que una app aislada pueda cargar esos módulos, el nodo
  sirve los ficheros de la web del root con permiso de lectura entre orígenes; son públicos.
- **La misma cabecera:** marca, secciones, bloque actual, buscador, selector de idioma, botón de tema y wallet.
- **Idioma y tema.** Una app aislada no puede leer ni guardar preferencias en el navegador
  ([0030](0030-https-dominio-verificado-y-aislamiento.md)). Se resuelven pasándolas en la dirección: la web
  enlaza al blog con `?lang=…&theme=…`; el blog las aplica, permite cambiarlas con los mismos botones y las
  devuelve en sus enlaces de vuelta; la web las recoge, las guarda y limpia la dirección.
- **Se llega desde el menú principal** del root, junto a Inicio, Apps, Nombres, Libro y Red, y la portada de la
  web muestra la última noticia.
- **No explica su mecánica a quien solo lee.** La portada dice «El canal oficial de noticias de la red» y lista
  las noticias. Proponer, votar e identificarse aparecen solo en las pestañas de propuestas y configuración.

Lo que esto cuesta: el blog depende de los nombres de clase, de los iconos y de las claves de texto del root. Es
deliberado (es el blog oficial), pero un cambio en ellos obliga a revisar el blog. Otra app cualquiera puede
hacer lo mismo para parecerse a la web de la red; eso incluye a quien quiera imitarla, y es un motivo más para
que la ventana de firma, que no controla ninguna app, sea la que muestre siempre lo que se firma.

### El registro de cada noticia

Petición del autor: «Me gustaría que cada post mostrase qué wallet lo escribió y el registro de su propuesta y
registros relacionados en el libro: wallet que propone, con enlace; stakes que votaron a favor y en contra; y
los registros que apuntan al post y que, si se censuran, provocan que el post se borre.»

Bajo cada noticia hay una ficha, **Registro de esta noticia**, con:

- quién la propuso, con enlace a su wallet en el libro;
- su propuesta: número, fecha y enlace a la operación que la abrió;
- cuándo se aprobó, con qué porcentaje del stake y cuál hacía falta, y la operación cuyo voto la aprobó;
- quién votó a favor y quién en contra, cada wallet enlazada y con el stake que tiene hoy;
- **en el libro**: los tres registros del almacén del blog en que se apoya (`post:<nº>`, `body:<nº>`,
  `prop:<nº>`), cada uno enlazado al visor de datos de la web, donde se puede pedir su retirada. Se avisa de
  cuáles importan: si la red retira el registro de la noticia o el de su texto, la noticia deja de mostrarse;
  retirar la propuesta no la afecta;
- las operaciones relacionadas: la propuesta, los votos, los comentarios y las peticiones de retirada.

Para ello, la lógica guarda la huella de la operación que propuso cada entrada y la de la que la aprobó. Los
votos y comentarios se localizan con la actividad reciente de la app que da el nodo (las últimas 50
operaciones): en una noticia antigua con mucha actividad posterior, esa lista puede estar incompleta. El número
de votantes por propuesta baja a 40, porque cada voto reescribe la propuesta y con más no cabría en el cómputo
de una operación.

### Cómo está hecho

- El texto de una entrada se guarda una sola vez, al proponerla (`body:<nº>`); la entrada publicada lo
  referencia. Así votar no reescribe el texto y cabe en el cómputo de una operación (hasta 3.500 caracteres).
- La página inserta todo como texto: lo que escriban terceros no se ejecuta. Reconoce párrafos y subtítulos.
- La interfaz está en español e inglés; el contenido, en el idioma en que se escriba.

## Alternativas descartadas

- **Meter el blog en el servicio root.** Crecería el root, y cada entrada sería una decisión de gobierno de la
  red. Como app aparte demuestra, además, que una app puede gobernarse con el stake.
- **Que publique quien desplegó la app.** Sería el blog de una persona.
- **Pago por comentar destinado a un fondo del blog**, repartible por votación. Más gobierno para muy poco
  dinero. Es un cambio de una línea si se prefiere.
- **Destruir el pago.** Las apps no pueden destruir tokens; solo el root.
- **Comentar gratis.** Con una comisión de fracciones de céntimo, el blog se llenaría de ruido.
- **Exponer a las apps una función `stakeOf()`** en vez de leer el almacén del root. Más limpio, pero fija una
  interfaz; leer las claves es más general.

## Consecuencias

- La red tiene dónde contar sus novedades sin depender de una web externa ni de una persona.
- **El código del blog lo puede actualizar la wallet que lo publicó**, como en cualquier app. Sus reglas dicen
  que no manda, pero puede publicar una versión con otras reglas. Para que sea de verdad de la red, haría falta
  que una app pudiera pertenecer al gobierno (como el root). Pendiente; mientras tanto, la huella de cada versión
  queda en el libro y cualquiera puede comprobar qué código corre.
- **El root enlaza la app que tenga el nombre `blog`.** En una red nueva, quien lo alquile primero decide a qué
  apunta. Si alguien lo usa mal, el nombre se le puede retirar por votación
  ([0028](0028-buscador-stake-y-guia.md)).
- Las claves del almacén del root pasan a ser una interfaz que las apps usan. Cambiar su forma en una versión
  nueva del root puede romper apps: hay que tratarlas como estables.
- Los votos se recuentan en cada voto, hasta 100 votantes por propuesta. Suficiente para esta red; no para miles.
- Quien propone una entrada con casi todo el stake la publica solo. Es el estado actual del gobierno, no un
  defecto del blog.
- Probado: reglas del blog, pagos y recuentos (`test/root.js`); que una app lee el root y no puede escribirlo
  (`test/unit.js`); y el recorrido completo en navegador: proponer, publicar, comentar pagando y ver la
  configuración (`test/browser.js`).

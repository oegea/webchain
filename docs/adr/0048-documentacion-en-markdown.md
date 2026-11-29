# 0048 · La documentación son páginas en Markdown que la web convierte tratándolas como dato

**Estado:** vigente. Pendiente de su ronda de ataque (toca `src/node.js` y añade un conversor a la web del root).

## Contexto

La ayuda, los principios, la explicación técnica y la guía para desarrolladores vivían como textos sueltos en
`root/i18n/` (cientos de claves por idioma) montados a mano en `root/views-help.js` y `root/views-dev.js`, detrás de un
botón de la cabecera. La documentación nueva está escrita como páginas completas en Markdown (`root/docs/es/*.md`),
con **marcadores** (`{{param:voteDays}}`, `{{tokens:minStake}}`…) allí donde el texto cita un valor que la red puede
cambiar por votación (`docs/documentacion/FUENTES.md`).

Esos ficheros viajan en el zip del root y los sirve cada nodo. El contenido es nuestro, pero llega al navegador por
el mismo camino que cualquier otro fichero de la red, y la página que lo pinta es la que tiene acceso a las wallets.

## Decisiones

1. **Un conversor propio y pequeño (`root/md.js`), sin HTML incrustado.** Entiende el subconjunto que usan las
   páginas (títulos, párrafos, negrita, cursiva, código, listas, citas, tablas, bloques de código, enlaces) y
   **escapa todo lo demás**: si un fichero trae `<script>`, se ve escrito. Un enlace solo lo es si va a `https://`,
   `http://`, `mailto:` o a otra página de la documentación (`x.md` → `#/docs/x`, con ancla opcional); cualquier otro
   destino (`javascript:`, `data:`, rutas del nodo) se queda como texto. El control está en la frontera por la que el
   texto se convierte en HTML, no en cada página.
2. **Los marcadores se resuelven al pintar, como texto.** `markerValue` / `resolveMarkers` son funciones puras que
   reciben lo que ya da `/_/api/status` y los formatos de la web (`num`, `dec`, `money` de `root/state.js`): un
   importe se ve igual que en el resto de páginas, con el símbolo vigente y en el idioma del usuario. El valor se
   inserta ya escapado y **no se vuelve a leer como Markdown** (el nombre del token lo decide una votación). Un
   marcador desconocido, o cuyo ajuste no existe, se ve como «[valor no disponible]»; el valor 0 se enseña. Dentro del
   código (`` ` `` y bloques) no se sustituye nada.
3. **El orden y los títulos salen de un índice (`root/docs/index.json`)**: partes → páginas con `file` y `title` por
   idioma. Añadir una página es añadir el fichero y una línea. El título está también en el `# título` del fichero;
   se repite en el índice para que la portada, la navegación lateral y «Anterior / Siguiente» no tengan que descargar
   todas las páginas, y `test/docs.js` comprueba que los dos coinciden. Que una página exista en un idioma es que el
   índice tenga su título en ese idioma (y la prueba comprueba que el fichero está): la web no sondea con peticiones
   que fallan.
4. **Idiomas: `root/docs/<idioma>/<página>.md`; si falta, se enseña la española con un aviso** en el idioma del
   usuario. Los textos de la interfaz de la sección (títulos de las partes, avisos) sí están en los 13 idiomas.
5. **Anclas:** cada título de nivel 2 en adelante lleva un `id` derivado de su texto, con prefijo (`doc-…`) para que
   un título no pueda ocupar el `id` de una pieza de la página. La dirección es `#/docs/<página>/<ancla>`; el ancla no
   depende de los valores de la red (los marcadores no cuentan). En una traducción, las anclas son las de su texto.
6. **El nodo sirve `.md` como `text/markdown` y `/llms.txt` como alias de `/docs/llms.txt`.** El tipo se añade a la
   tabla general (`TYPES`); el alias es una tabla de direcciones convencionales de la raíz, solo para la web del root.
7. **Lo anterior no se borra todavía.** `#/help` lleva a `#/docs`; la ayuda de antes queda en `#/help/faq` y, con
   principios, técnica, guía y «Acerca de», se enlaza desde la portada («Páginas anteriores») hasta que la
   documentación nueva esté traducida. `#/help/ledger` sigue donde estaba.

## Alternativas descartadas

- **Una librería de Markdown.** La web del root no tiene dependencias, y las librerías aceptan HTML incrustado por
  defecto: habría que confiar en que su saneado es completo (una propiedad de un componente ajeno).
- **Convertir a HTML al publicar.** El zip llevaría HTML ya hecho que el navegador insertaría sin poder distinguirlo
  de uno manipulado, y los marcadores tendrían que resolverse igualmente en el navegador.
- **Sustituir los marcadores en el texto antes de convertirlo.** Un valor votado (`token.name`) pasaría por el
  conversor como Markdown y podría introducir enlaces.
- **Leer los títulos solo de los ficheros.** Pintar la portada exigiría descargar las 16 páginas.

## Consecuencias y límites conocidos

- El conversor no es CommonMark: lo que no reconoce se ve como texto. Es deliberado.
- Los límites de cómputo de `{{maxfee:transfer|stake|vote}}` (25.000, 50.000 y 150.000) están copiados en
  `root/md.js` porque la web no importa el núcleo; `test/docs.js` los compara con `K.ROOT_GAS` y `K.ROOT_GAS_V3` y con
  `Kernel.maxFee`. Mientras una red conserve stake en el formato anterior (`ROOT_GAS_BY_METHOD`), el máximo real de
  las operaciones de stake es mayor que el que la página enseña (ver `PENDIENTES.md`).
- Los números siguen el formato de la web: en español, `5000` va sin punto (regla del idioma para cuatro cifras) y
  `10.240` con él. `FUENTES.md` pedía «separador de miles»; se ha preferido que coincida con el resto de la web.
- Una página nueva en español aparece sin traducir en los otros doce idiomas, con aviso.

## Revisión (2026-11-28): la portada ya no enlaza las páginas anteriores

La documentación nueva está traducida a los 13 idiomas, que era la condición del punto 7. Se quita de la portada el
bloque «Páginas anteriores» (`#docs-old` en `root/views-docs.js`) y sus textos (`docs.old.*`). Las rutas de esas
páginas (`#/help/faq`, `#/principles`, `#/tech`, `#/dev`, `#/about`) siguen existiendo: solo dejan de enlazarse desde
ahí. Retirarlas del todo, con sus textos de `root/i18n/`, queda pendiente.

En la misma pasada se añade la página `10b-libertades-y-limites` (el nombre conserva el orden de lectura sin
renumerar: `10-` < `10b-` < `11-`, que es lo que comprueba `test/docs.js`).

## Revisión (2026-11-29): se retiran las páginas anteriores

Las páginas de consulta anteriores (`#/help/faq`, `#/principles`, `#/tech`, `#/dev`, `#/about`) dejan de existir: se
quitan sus vistas (`root/views-dev.js` y casi todo `root/views-help.js`), la barra de pestañas que las unía y sus
387 textos por idioma. Causa: seguían enlazadas desde la portada, la bienvenida, Apps y el pie, de modo que la web
enseñaba dos documentaciones, y la antigua ya no se mantenía.

- Cada dirección antigua lleva a la página de la documentación que la sustituye (tabla `MOVED` en `root/app.js`),
  para que un enlace guardado no acabe en «no encontrado».
- Se quedan `#/help/ledger` (lleva un botón que abre el asistente), `#/legal` y `#/api` (el explorador), que no
  son texto de consulta duplicado. La página de la API vuelve a la documentación con unas migas.
- Las lógicas de ejemplo de la guía antigua pasan a `test/ejemplos-logica.js`: se siguen ejecutando contra las reglas.

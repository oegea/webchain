# Segunda vuelta de traducción: poner tu idioma al día con el español definitivo

El español ha cambiado desde lo que tradujiste (commit `aeb16f3`): nueva posición del autor (el token se da gratis y
sin condiciones a quien lo pide; no se buscan validadores; proyecto personal) y correcciones técnicas en las páginas
para desarrolladores. Tu trabajo: que `root/docs/<idioma>/*.md` y `root/i18n/<idioma>.js` de TUS idiomas digan
exactamente lo mismo que el español actual. Siguen valiendo TODAS las reglas de `docs/documentacion/ENCARGO-TRADUCCION.md`.

## 1. Páginas de documentación
- Mira qué cambió: `git diff aeb16f3 -- root/docs/es/` y la guía `docs/documentacion/pasada6/CAMBIOS-DOCS.md`.
- Para cada página cambiada, actualiza la tuya: retraduce los párrafos nuevos o modificados, quita los eliminados,
  y retraduce ENTERAS las que la guía marca como reescritas (la 15 seguro). Las páginas que no cambian en español
  (04 y 11) no se tocan salvo por el punto 3.
- El `# título` de la 15 cambia («El token y la ley»): actualiza la página y `docs/documentacion/titulos/<idioma>.json`
  (y cualquier otro título que haya cambiado en español: compáralos con `root/docs/index.json`, campo `title.es`).
  No edites `root/docs/index.json`.
- Términos legales de la 15 en la versión oficial de tu idioma (regla 5 del primer encargo).

## 2. Textos de la web
- Aplica `docs/documentacion/pasada6/CAMBIOS-I18N.md` (claves de `es.js` que han cambiado → texto nuevo en español)
  en `root/i18n/<idioma>.js`: traduce el texto nuevo completo de cada clave, con la terminología de ese idioma.
  Mismas claves y variables `{…}`; apóstrofo tipográfico ’ dentro de los valores.
- Además compara: para cada clave que difiera entre `git show aeb16f3:root/i18n/es.js` y el `es.js` actual, tu idioma
  debe reflejar el texto actual (la guía puede haberse dejado alguna).

## 3. Unificación entre idiomas (todos igual)
- Los bloques ``` SIN etiqueta de lenguaje que contienen texto explicativo y no código (cálculo del voto en 02,
  ejemplos numéricos en 03, fórmulas en 11 y 21, árboles de ficheros y lista de claves en 20 y 21): el texto en
  lenguaje natural va TRADUCIDO; identificadores, nombres de fichero, cifras y símbolos, intactos. (Si tu idioma los
  dejó en español, tradúcelos ahora.)
- Una misma cosa, una misma palabra en todas tus páginas (revisa las faltas de uniformidad que tú mismo señalaste).

## 4. Vocabulario que no debe aparecer en ningún texto de tu idioma
«airdrop», «faucet», «whitepaper/libro blanco» referido a esta documentación, reclamos de ganancia, precio, mercado o
inversión; «buscamos validadores», «únete como validador» o equivalentes; la cesión de stake formulada como «a cambio
de» algo. Si lo encuentras en `root/i18n/<idioma>.js` o en tus páginas y el español ya no lo dice, corrígelo.

## 5. Comprobación
Tu guion de la primera vuelta contra el español ACTUAL: mismos marcadores (con repeticiones), mismos destinos de
enlace, mismos títulos por nivel, mismas filas de tabla, mismos bloques de código (salvo comentarios y los bloques del
punto 3). `node test/i18n.js` en verde. Y `node test/docs.js`: debe dejar de quejarse de tus idiomas (si se queja de
otros, no es tuyo).

Sin commits; no toques ficheros de otros idiomas ni nada más; no lances `npm test` ni `npm run test:web`.
Informe de 8 líneas: páginas actualizadas, claves i18n cambiadas, resultado de las comprobaciones, dudas.

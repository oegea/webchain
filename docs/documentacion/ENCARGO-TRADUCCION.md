# Encargo de traducción de la documentación

Repo: `/Users/oriolegea/Development/webchain`. Origen: las 16 páginas de `root/docs/es/*.md` (español, ya revisadas).
Destino: para cada idioma que te toque, `root/docs/<idioma>/<mismo-nombre>.md` (mismos 16 nombres de fichero).

## Reglas
1. **Traducción fiel y natural**, de buen divulgador nativo, no literal. Mismo contenido, mismo orden, mismos
   apartados, mismas tablas y listas. No añadas, quites ni «mejores» afirmaciones. Tuteo o el tratamiento que ya use
   ese idioma en `root/i18n/<idioma>.js` (míralo). Tono: explicativo, sobrio, sin publicidad.
2. **Intocable, byte a byte:** los marcadores `{{…}}` (p. ej. `{{param:burnPct}}`, `{{tokens:minStake}}`,
   `{{pct:rewardBps}}`, `{{token:symbol}}`, `{{site:url}}`, `{{fee:800}}`, `{{maxfee:vote}}`): mismos y en el mismo
   número, colocados donde la frase lo pida; los destinos de los enlaces (`(02-el-token.md)`, `(../llms.txt)`,
   URLs, `mailto:`); los bloques de código y el código en línea (nombres de funciones, órdenes, rutas, claves,
   códigos de error): NO se traducen; sí se traducen los comentarios dentro del código si los hay en español, sin
   tocar el código. Los nombres de fichero no cambian.
3. **Nombres de botones, pestañas y pantallas de la web** (en negrita en el original, p. ej. **Tus wallets**,
   **Red → Retiradas**, **Cobrar**): usa el texto EXACTO que tiene la web en ese idioma. Búscalo en
   `root/i18n/<idioma>.js` por la misma clave que en `root/i18n/es.js` (localiza el texto español en `es.js`, mira su
   clave, y toma el valor de esa clave en tu idioma). No lo traduzcas por tu cuenta.
4. **Terminología** coherente con `root/i18n/<idioma>.js` (cómo llama ese idioma a wallet, stake, nodo, libro,
   comisión, rendimiento, retirada, etc.). «Aportar stake» y sus equivalentes ya establecidos.
5. **Términos legales** (páginas 15 y 16): «ficha de consumo», «libro blanco», «oferta pública», «admisión a
   negociación», «criptoactivo», «datos personales», «responsable del tratamiento», «derecho de supresión»: usa los
   de la versión OFICIAL del Reglamento (UE) 2023/1114 (MiCA) y del RGPD en ese idioma (EUR-Lex existe en ca? no:
   para catalán, gallego, euskera y occitano no hay versión oficial de la UE: usa el término asentado en ese idioma y,
   la primera vez, pon entre paréntesis el término oficial en español). Para ruso, chino y japonés no hay versión
   oficial: usa el término técnico habitual y, la primera vez, el inglés oficial entre paréntesis («utility token»,
   «crypto-asset white paper»…).
6. Nunca aparece «no soy abogado» ni equivalente. Nada de promesas sobre el futuro que no estén en el original.
7. El `# título` de cada página, traducido. Además escribe `docs/documentacion/titulos/<idioma>.json` con
   `{ "<nombre-de-fichero-sin-.md>": "<título exacto, igual que el # de la página>", … }` (16 entradas). NO edites
   `root/docs/index.json` (lo hago yo con esos ficheros).
8. **Comprueba tu trabajo** con un guion (fuera del repo, o `node -e`): para cada página, que el conjunto de
   marcadores (con repeticiones), el de destinos de enlace y el de bloques de código (contenido idéntico salvo
   comentarios traducidos) coinciden con la página española; que hay el mismo número de títulos `#`/`##`/`###` y de
   filas en cada tabla. Corrige hasta que coincida.

## Segunda tarea: correcciones a la página Legal
Aplica `docs/documentacion/LEGAL-CORRECCIONES.md` en `root/i18n/<idioma>.js` para tus idiomas (cada idioma es un
fichero distinto: no toques los de otros). Conserva claves y variables. Valores entre comillas simples: dentro del
valor usa el apóstrofo tipográfico ’ (nunca la comilla recta). Al final `node test/i18n.js` debe pasar (si falla por
un idioma que no es tuyo, dímelo y sigue).

## Prohibido
Commits; tocar otros ficheros; lanzar `npm test` o `npm run test:web`; tocar nodos o puertos.

## Entrega
Informe de 10 líneas: páginas traducidas por idioma, resultado de tus comprobaciones, términos dudosos (con lo que
elegiste y por qué), nombres de botones que no encontraste en el i18n de ese idioma, y claves de Legal corregidas.

# 0027 · Trece idiomas, cargados bajo demanda

**Estado:** vigente. Amplía [0014](0014-errores-e-idiomas.md).

## Contexto

La interfaz estaba en español e inglés. Petición del autor: «Me gustaría que todo el entorno estuviese traducido
a muchos idiomas: español, lenguas cooficiales de España, inglés, alemán, italiano, francés, chino, japonés,
ruso, aranés… Quiero que la app no tenga fronteras.»

La base ya lo permitía ([0014](0014-errores-e-idiomas.md)): la red solo devuelve códigos y todos los textos
viven en un diccionario por idioma. Faltaban tres cosas: los diccionarios, no cargarlos todos a la vez, y una
forma de elegir entre más de dos.

## Decisión

### Idiomas

| Código | Idioma | | Código | Idioma |
| --- | --- | --- | --- | --- |
| `es` | Español (original) | | `fr` | Français |
| `ca` | Català | | `de` | Deutsch |
| `gl` | Galego | | `it` | Italiano |
| `eu` | Euskara | | `pt` | Português |
| `oc` | Aranés | | `ru` | Русский |
| `en` | English | | `zh` | 简体中文 |
| | | | `ja` | 日本語 |

Cada uno es un fichero `root/i18n/<código>.js` con exactamente las mismas claves que el español.

### El español es el original

- Es el único diccionario que va siempre cargado, y el respaldo si a otro idioma le faltase un texto.
- Las traducciones se hicieron de forma automática a partir de él, con un mismo encargo para todas (términos,
  tono, qué no se traduce) y una comprobación mecánica de claves, variables y saltos de línea.
- **En la página legal, cualquier idioma distinto del español muestra un aviso: si una traducción difiere del
  original, prevalece la versión en español** ([0025](0025-marco-legal.md)).

### Carga bajo demanda

Cada diccionario pesa del orden de 90 KB. `root/i18n.js` importa de forma estática solo el español; los demás se
cargan (`import()` dinámico) al elegirlos, en la web y en el CLI. `setLang()` pasa a ser asíncrona.

### Elegir idioma

- **Al llegar**: el idioma guardado; si no hay, el primero de la lista de preferencias del navegador que exista.
- **Cambiar**: el botón de la cabecera abre una lista con cada idioma escrito en su propio idioma.
- **CLI**: `--lang`, o las variables `WEBCHAIN_LANG`, `LC_ALL`, `LC_MESSAGES`, `LANG`.

### Fechas y números

Cada idioma lleva su configuración regional para formatear fechas e importes. El aranés usa la del catalán,
porque los navegadores no traen formatos para el occitano y coinciden.

### La prueba

`test/i18n.js` recorre todos los ficheros de `root/i18n/` y exige: que estén registrados; mismas claves y
variables que el español; ningún texto vacío; y que no queden demasiados textos idénticos al español (señal de
traducción a medias). La prueba de navegador cambia a cada idioma y comprueba que carga y que la portada no
desborda.

## Alternativas descartadas

- **Cargar todos los idiomas siempre.** Más de un megabyte para mostrar uno.
- **Detectar el idioma por la ubicación.** El navegador ya dice qué idiomas prefiere la persona.
- **Una librería de internacionalización** con plurales y géneros. Los textos se redactaron para no depender de
  la forma plural («días: 3»); no compensa la dependencia.
- **Traducir solo la interfaz y dejar la página legal en español.** Dejaría fuera justo lo que más conviene
  entender; se tradujo, con el aviso de que prevalece el original.
- **Idiomas de derecha a izquierda (árabe, hebreo) en esta ronda.** Requieren revisar toda la maquetación, no
  solo traducir. Pendiente.

## Consecuencias

- El paquete del root crece: once diccionarios más. Sigue muy por debajo del límite de publicación.
- **Las traducciones son automáticas y no las ha revisado ningún hablante nativo.** Es el principal riesgo de
  calidad, sobre todo en euskera y aranés (lenguas con menos recursos) y en los textos legales. Cualquiera puede
  corregir un fichero y proponer la versión nueva del root.
- Decisiones de los traductores que conviene conocer: «wallet» se traduce donde hay un término asentado
  (portefeuille, carteira, zorro, кошелёк, 钱包, ウォレット) y se deja tal cual en el resto; «retirar contenido» en
  alemán es «sperren» y en japonés 配信停止, porque el verbo más directo sugiere borrado; los ejemplos de nombres y
  dominios se adaptaron a cada idioma, siempre en letras latinas; y las normas de la UE llevan su denominación
  oficial donde existe (no la hay en catalán, gallego, euskera, aranés, ruso, chino ni japonés).
- En aranés hay términos poco asentados que debería revisar un hablante: «provediment» (suministro),
  «logiciau» (software), «sòlde» (saldo), «contrasenha», «nautada» (altura de bloque), además de los textos
  legales.
- Tres textos van seguidos de algo que añade el código (el nombre de un nodo o un enlace). Fuerzan el orden de
  la frase; en euskera, japonés y chino se resolvieron con dos puntos. Convendría convertirlos en textos con
  variable.
- Cada texto nuevo debe añadirse en trece ficheros; la prueba falla si falta en alguno.
- Solo se comprueba en navegador que cada idioma carga y que la portada no desborda; no se revisa cada pantalla
  en cada idioma. Los idiomas con palabras largas (alemán, ruso, euskera) son los candidatos a botones apretados.
- Lo que no se traduce: las 24 palabras de la frase de recuperación (lista inglesa estándar, para que la wallet
  sea compatible), las apps de terceros, y la página 451 del nodo (español e inglés).

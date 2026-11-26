# 0023 · Ficha de presentación de las apps, contactos y prueba de navegador en el repositorio

**Estado:** vigente.

## Contexto

Tres carencias señaladas al revisar la interfaz pensando en quien llega nuevo:

- **El directorio de apps era una lista de identificadores.** Una app sin nombre aparecía como `s7f3a…`, y con
  nombre, solo con él. No había forma de saber qué era cada cosa antes de abrirla.
- **Enviar tokens exigía copiar y pegar 65 caracteres**, también para destinatarios habituales.
- **La prueba que conducía un navegador real no estaba en el repositorio**: era un guion de trabajo. Era la
  laguna más seria de la estrategia de pruebas ([0017](0017-estrategia-de-pruebas.md)).

## Decisión

### Ficha de una app: `app.json`

Un fichero opcional en la raíz de la app:

```json
{
  "title": "Mi tienda",
  "description": "Camisetas hechas a mano.",
  "icon": "icono.svg",
  "color": "#4f46e5"
}
```

- El nodo lo lee del `.zip` ya publicado, lo valida y lo ofrece en `/_/api/apps` junto al resto de apps.
- Límites: el fichero, 4 KB; título, 40 caracteres; descripción, 160; el icono debe ser una imagen que exista en
  el propio `.zip`; el color, hexadecimal de seis cifras.
- Si falta o está mal formado, la app se muestra como antes: con un icono generado a partir de su identificador.
- **No forma parte del consenso.** Es presentación: cada nodo la deriva del `.zip`, que sí está en la cadena, y
  todos obtienen lo mismo.

Se usa en el directorio, en la ficha de la app, en las listas de actividad y en la ventana de firma. Al publicar,
la revisión previa indica si la app trae ficha.

### Contactos

Se puede poner nombre a una dirección ajena desde su ficha. Ese nombre aparece en lugar de la dirección en toda
la web, y el diálogo de envío ofrece los contactos junto a las wallets propias.

Los contactos **solo viven en ese navegador** (almacenamiento del origen del root). No se guardan en la red, que
es pública.

### La prueba de navegador, en el repositorio

`test/browser.js`, que se lanza con `npm run test:web`:

- levanta su propia red de tres validadores en puertos y directorios temporales;
- arranca Chrome sin interfaz y lo conduce por el protocolo de DevTools, sin dependencias;
- recorre lo que haría una persona: bienvenida, creación guiada con 24 palabras, añadir una wallet con clave,
  derivar otra cuenta, enviar con revisión, exportar e importar una copia cifrada, recuperar con la frase,
  publicar una app soltando sus ficheros, alquilar un nombre, abrir la app, firmar y pagar desde ella, entrar
  sin firmar, ver sus datos, la guía, un dominio propio, la ayuda, la página técnica, la sesión tras recargar,
  el sello, el libro completo, una propuesta de gobierno, el cambio de nombre del token, idioma, tema y
  desbordes en cuatro anchos de escritorio y en móvil;
- comprueba que no hay errores en la consola del navegador;
- con `SHOTS=./carpeta` guarda una captura de cada pantalla.

No forma parte de `npm test` porque necesita Chrome instalado; si no lo encuentra, lo dice y termina sin fallar.

## Alternativas descartadas

- **Guardar título y descripción en la cadena**, como campos del registro del servicio. Cambiarlos exigiría una
  operación propia y los metería en el consenso sin necesidad: ya van dentro del `.zip`.
- **Que la web descargue el `app.json` de cada app.** Una petición por app; el nodo ya tiene los ficheros en
  memoria.
- **Contactos guardados en la red**, para tenerlos en cualquier dispositivo. Serían públicos: quién conoce a
  quién.
- **Un nombre global por wallet** (como los nombres de servicio). Interesante, y es otro proyecto.
- **Código QR para recibir.** Útil en móvil, pero exige un generador de códigos que la web del root, sin
  dependencias, tendría que incluir entero. Pendiente.
- **Puppeteer o Playwright.** Añadirían una dependencia pesada para lo que se resuelve con unas decenas de líneas
  sobre el protocolo de DevTools.

## Consecuencias

- El directorio se entiende de un vistazo, y quien publica controla cómo se ve su app.
- Una app puede ponerse el título y el icono que quiera, también imitando a otra. La dirección sigue siendo lo
  único que la identifica; la ventana de firma muestra siempre el identificador junto al título.
- Los iconos son imágenes de terceros servidas dentro de la web del root. Se cargan como imagen (no ejecutan
  código), pero es contenido ajeno en la portada.
- Los contactos se pierden al cambiar de navegador. No van en la copia de seguridad de wallets; podrían.
- La prueba de navegador tarda del orden de un minuto y medio, y usa puertos fijos.
- **Fallo real que destapó la batería al ampliarla:** un nodo recién reiniciado no conocía a sus pares, así que
  una operación recibida en ese momento no se reenviaba a nadie y esperaba a que ese nodo fuese proponente.
  Ahora los nodos recuerdan a sus pares entre reinicios y reanuncian periódicamente lo que tienen pendiente.

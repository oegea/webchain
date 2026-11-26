# 0016 · Las apps se publican como .zip dentro de la cadena; se empaquetan en el navegador

**Estado:** vigente.

## Contexto

Desde el principio un servicio era «un fichero .zip» con límites de tamaño, y se pagaba por lo que ocupa. Dos
preguntas quedaban abiertas: cómo llega ese `.zip` a todos los validadores, y cómo lo sube una persona.

Sobre lo segundo, la petición fue: «la forma de subir el .zip molaría que fuese muy Netlify: servicios hiper
sencillos, fáciles de publicar e intuitivos».

## Decisión

### El .zip viaja dentro de la operación

Publicar es una operación al root (`deploy`) con el `.zip` adjunto. La operación firmada contiene la **huella**
(SHA-256) y el **tamaño** del fichero; el fichero en sí no entra en la firma, pero el núcleo comprueba, antes de
ejecutar nada, que coincide con lo firmado. La huella del bloque incluye la del adjunto, así que todos los
nodos reciben exactamente el mismo.

Comprobaciones del núcleo:

- el tamaño coincide y no supera el máximo (`maxZipKb`, 1024 KB por defecto);
- es un `.zip` válido, con como mucho 500 ficheros y 8 MB descomprimido (se mira el tamaño declarado antes de
  descomprimir, para evitar bombas de compresión);
- no contiene rutas que salgan del directorio;
- trae `index.html` o lógica en la raíz.

Como el `.zip` está en un bloque, **cualquier nodo que sincronice la cadena lo tiene**. No hay red de
distribución de ficheros aparte.

### Identidad de un servicio

- Su id es `s` más 24 caracteres de la huella de la operación que lo creó. No depende del contenido: se puede
  actualizar conservando el id.
- Cada servicio nace con su almacén (`d` más los mismos 24 caracteres). Se pueden crear almacenes adicionales
  compartidos entre servicios del mismo titular.
- Actualizar es volver a publicar indicando el id: cambia la huella del código y sube la versión. Los datos del
  almacén se conservan.
- Solo el titular actualiza. El root no se actualiza así, sino por votación ([0007](0007-gobierno-por-stake.md)).

### Publicar arrastrando

En la web, se arrastra **la carpeta de la app** (o un `.zip`, o se eligen ficheros):

1. Se descartan ficheros ocultos y `node_modules`.
2. Si se arrastró una carpeta, esa carpeta pasa a ser la raíz.
3. Se empaqueta **en el navegador** (`root/zip.js`: un lector y un escritor de `.zip` sin librerías, con la
   compresión del propio navegador).
4. Antes de confirmar se muestra una revisión: si trae web, si trae reglas, cuántos ficheros, cuánto pesa, y el
   coste exacto en el propio botón de publicar.

Desde la línea de comandos, `webchain deploy <carpeta>` hace lo mismo con un empaquetado reproducible (mismo
contenido, misma huella).

## Alternativas descartadas

- **Guardar los ficheros fuera de la cadena** (IPFS o similar) y anotar solo la huella. Reduce el tamaño de la
  cadena pero introduce el problema de la disponibilidad: un validador no puede ejecutar una lógica que no
  tiene.
- **Exigir un `.zip` ya hecho.** Es lo que había; funciona, pero es un paso manual que mucha gente hace mal
  (comprimir la carpeta en vez de su contenido).
- **Una librería de compresión en el navegador.** La web del root no tiene dependencias externas y la política
  de contenido solo permite cargar código del propio nodo; la API de compresión del navegador basta.

## Consecuencias

- Publicar es arrastrar una carpeta y confirmar; tarda segundos y la app queda disponible en todos los nodos.
- **La cadena crece con cada publicación** (hasta 1 MB por versión) y las versiones antiguas no se borran. Es
  deuda: ver [0008](0008-economia.md) sobre el alquiler del almacenamiento.
- El caso «el `index.html` está dentro de una subcarpeta del zip» se detecta y se explica, pero no se corrige
  solo.
- Probado: el `.zip` creado en el navegador lo abre el nodo con el contenido intacto; publicación desde la web
  eligiendo ficheros; y todos los rechazos (zip ausente, que no coincide con lo firmado, no válido).
- **No probado en navegador:** el arrastre real de una carpeta (sí la selección de ficheros, que usa el mismo
  código de empaquetado).

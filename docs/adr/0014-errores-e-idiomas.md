# 0014 · La red devuelve códigos; cada interfaz pone los textos en su idioma

**Estado:** vigente.

## Contexto

Todo se había escrito en español, incluidos los mensajes de error que devolvía la lógica del root desde dentro
de la cadena («saldo insuficiente: faltan 500»). La observación: «los literales los veo hardcoded a español
cuando esto debería ser multilingüe».

Tener textos en un idioma dentro de la cadena es un problema doble: una red no tiene idioma, y cambiar una frase
exigiría publicar una versión nueva del root.

## Decisión

### La red habla en códigos

La lógica rechaza con un **código estable** y, si hace falta, datos:

```js
fail('insufficient_funds', { missing: 500 });
```

El recibo de la operación lleva `error` (el código) y `detail` (los datos). El núcleo, el intérprete y la API
del nodo hacen lo mismo (`bad_signature`, `out_of_gas`, `not_found`…).

Regla para distinguirlos: si el mensaje tiene forma de identificador (minúsculas, números y guiones bajos), es
un código; si no, es texto libre. **Las apps pueden rechazar con su propio texto** («Ya eres socio.»), que se
muestra tal cual. Es lo que recomienda la guía para developers: las apps son de sus autores y hablan a sus
usuarios como quieran.

### Los textos viven en la interfaz

- `root/i18n/es.js` y `root/i18n/en.js`: un diccionario plano por idioma, con las mismas claves.
- `root/i18n.js`: `t(clave, variables)`, y `errorText(código, datos)` para explicar un error (formatea los
  importes que vengan en los datos).
- La web y la línea de comandos usan el mismo diccionario. La web recuerda el idioma elegido; el CLI acepta
  `--lang` o la variable de entorno.
- Los ajustes de la red se guardan en la cadena sin nombre ni explicación: solo valor por defecto, límites,
  grupo y tipo. Su nombre lo pone cada idioma (`param.<ajuste>`).
- Los textos con elementos intercalados (un enlace, un importe) se componen por trozos, respetando el orden de
  cada idioma.

### Formato

Los números y las fechas se muestran según el idioma elegido. Al escribir un importe se admite coma o punto como
separador decimal.

### Una prueba que lo vigila

`test/i18n.js` comprueba que:

- todos los idiomas tienen las mismas claves y las mismas variables en cada una;
- toda cadena del código con forma de clave existe en el diccionario;
- todo código de error que pueden devolver la lógica del root, el núcleo, el intérprete y el nodo tiene
  explicación;
- todos los ajustes de red y todos los motivos del libro tienen nombre.

## Alternativas descartadas

- **Mensajes en inglés dentro de la cadena**, traducidos a mano en la interfaz. Sigue atando el texto a la
  cadena.
- **Una librería de internacionalización.** No aporta nada a este tamaño y añadiría una dependencia a la web
  del root, que hoy no tiene ninguna.
- **Traducción automática en el cliente.** Poco fiable para importes y términos técnicos.

## Consecuencias

- Añadir un idioma es copiar un fichero, traducirlo y registrarlo; la prueba avisa de lo que falte.
- Cambiar una frase no toca la cadena.
- Los textos de las apps de terceros no se traducen: son de cada app.
- **Limitación conocida:** la guía para developers tiene los ejemplos de código con comentarios solo en español.
- El código fuente y sus comentarios están en español; los identificadores, en inglés.

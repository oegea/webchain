# 0030 · HTTPS automático en los nodos, dominio verificado antes de alquilarlo y aislamiento de apps comprobado

**Estado:** vigente. Amplía [0019](0019-dominios-propios.md) y [0009](0009-apps-por-ruta-aisladas.md).

## Contexto

Tres preguntas del autor:

- «Lo del HTTPS no me queda claro cómo iría, no parece intuitivo. ¿Quizás un nodo puede ofrecerse como almacén
  responsable y privado de un certificado, y cobrar por ello un precio que fija el propio nodo? Aunque los
  certificados caducarán cada vez más pronto. ¿Pueden ellos actuar como intermediarios de Let's Encrypt? Ha de
  ser fácil.»
- «¿Cuándo se verifica el TXT del dominio? Debería ser condición *sine qua non* para añadir el dominio.»
- «¿Las webs no tienen cookies ni localStorage? ¿Cómo garantizas que eso se cumple? Hay que evitar que las webs,
  dado que se sirven en el mismo dominio, se ataquen entre ellas.»

## Decisión

### HTTPS: lo pone el nodo, solo

Quien añade un dominio **no sube ni gestiona ningún certificado, ni da ningún dato**. Apunta el dominio a un
nodo con un registro en su DNS, y ese nodo se encarga: pide el certificado a Let's Encrypt la primera vez que
llega una visita y lo renueva cuando le quedan menos de 30 días. Que los certificados duren cada vez menos deja
de importar, porque nadie los toca a mano.

**«Delegar» el dominio en un nodo es exactamente eso: el registro CNAME** (o A). No hay nada más que anotar ni
que pagar, y se cambia de nodo cambiando el registro. La web lista los nodos conocidos, con su nombre para
copiarlo y si ofrecen HTTPS (`/_/api/nodes`), y cada dominio muestra tres comprobaciones: que es tuyo (TXT), a
qué nodo apunta y si ese nodo le pone HTTPS.

Para el operador es un comando, una vez:

```sh
webchain https nodo.ejemplo.com     # opcional: --email yo@ejemplo.com
webchain start
```

A partir de ahí el propio nodo (`src/https.js`) escucha en el puerto 443 y:

- al llegar una conexión, mira el nombre que pide. Solo emite certificado para **su propio nombre** y para los
  **dominios verificados que apuntan a una app**; para cualquier otro, rechaza la conexión. Así nadie puede
  hacerle pedir certificados de dominios ajenos;
- responde por el puerto 80 a la comprobación de la autoridad de certificación, y redirige a HTTPS lo demás;
- guarda cada certificado y su clave en `certs/`, legibles solo por el operador, y los reutiliza;
- limita las emisiones (20 por hora) y espera diez minutos tras un fallo antes de reintentar un nombre.

**Sobre el correo.** Let's Encrypt no exige una dirección de correo: es un contacto opcional de la cuenta, y la
cuenta es del operador del nodo, no de quien añade el dominio. Si el operador no indica correo, no se envía
ninguno. No se usa uno ficticio. Lo que sí conviene saber es que todo certificado emitido queda en registros
públicos de transparencia: que un dominio usa HTTPS es público, como ya lo es su DNS.

**Dependencia.** La emisión usa el paquete `acme-client`, que es una dependencia del proyecto: se instala con
el resto al preparar un nodo (`npm install`), sin ningún paso aparte. Es la tercera dependencia en ejecución,
junto al intérprete y al compresor; se aceptó porque implementa un protocolo criptográfico que no conviene
escribir a mano.

**Qué registros crear.** La web no deja nada a la intuición: para cada nodo muestra los registros exactos, con
tipo, nombre y valor, y un botón para copiar el valor. Para un subdominio, un CNAME hacia el nombre del nodo;
para el dominio principal, que no admite CNAME, un registro A hacia la dirección del nodo (el nodo la averigua y
la publica en `/_/api/nodes`).

**Alternativa con proxy.** `webchain https <nombre> --proxy` no activa el HTTPS del nodo, sino que escribe la
configuración de un proxy (Caddy) para ponerlo delante. El proxy pregunta al nodo (`/_/api/tls`) antes de pedir
cada certificado, con la misma regla. En ese caso los límites de tráfico por origen
([0026](0026-endurecimiento.md)) usan la dirección que anota el proxy, y solo se confía en ella cuando la
conexión viene de la propia máquina.

### El dominio se verifica antes de alquilarlo

«Añadir un dominio» es ahora un diálogo en tres pasos:

1. **Qué dominio.**
2. **Demostrar que es tuyo.** Se muestra el registro TXT que hay que crear (`_webchain.<dominio>` con
   `webchain=<tu wallet>`). Al pulsar «Comprobar ahora», el nodo consulta el DNS en ese momento. **Si no ve el
   registro con esa wallet, no se pasa de aquí**, y explica si falta o si indica otra wallet.
3. **Alquilarlo** y elegir a qué app lleva, con el estado del HTTPS a la vista.

La consulta «en el momento» se salta la memoria de DNS del nodo, con un máximo de una consulta cada cinco
segundos por dominio.

**Por qué la condición está en la web y no en el consenso.** Los validadores no pueden consultar el DNS dentro
de una operación: cada uno podría obtener una respuesta distinta y no se pondrían de acuerdo
([0002](0002-web-estatica-y-logica-determinista.md)). Por eso la red sigue admitiendo, técnicamente, una
operación de alquiler enviada a mano sin verificar. No es un agujero: un alquiler sin registro TXT **no hace
nada** (ningún nodo sirve ese dominio ni pide su certificado), y varias wallets pueden reclamar el mismo dominio
sin estorbarse, porque manda el DNS. Lo único que consigue quien se salta el paso es consumir sus tokens.

### Aislamiento entre apps: quién lo garantiza y cómo se comprueba

Todas las apps se sirven desde la misma dirección que la wallet. Lo que las separa es una orden que el nodo
envía al navegador con cada fichero de una app (la cabecera `Content-Security-Policy` con `sandbox`): el
navegador la ejecuta en un **origen propio y vacío**, distinto en cada carga. Lo garantiza, pues, el navegador
de quien visita, no la buena fe de la app.

La prueba de navegador lo verifica ahora desde dentro de una app real, en Chrome:

| Intento | Resultado |
| --- | --- |
| `localStorage` / `sessionStorage` | bloqueado |
| cookies | bloqueado |
| `indexedDB` | bloqueado |
| registrar un *service worker* | bloqueado |
| conectar con un servidor ajeno | bloqueado |
| origen que ve la página | `null` |

Consecuencias: una app no puede leer las wallets (que están en el almacenamiento del origen del nodo), ni dejar
nada que otra app lea, ni instalarse para interceptar otras rutas, ni enviar datos fuera de la red. Tampoco
puede incrustar la wallet en un marco: el nodo lo prohíbe.

## Lo que no se pudo hacer

**Que la ventana de firma diga qué app la ha abierto.** Se intentó, y se retiró: una app aislada no revela su
dirección ni su origen a la ventana que abre (el navegador entrega un origen `null` y ninguna referencia). No
hay señal fiable de quién pide, y cualquier dato que enviase la propia app sería falsificable. Por eso la
ventana muestra lo único cierto: **a qué servicio va dirigida la operación**, qué hace, con qué datos y cuánto
consume, con un aviso expreso cuando va dirigida a la propia red (por ejemplo, una transferencia).

## Alternativas descartadas

- **Que el titular suba su certificado y el nodo lo guarde en privado**, cobrando por ello. Obliga a cada
  persona a conseguir y renovar certificados (cada vez más a menudo) y al nodo a custodiar claves privadas
  ajenas. La emisión automática es más simple para todos y no deja secretos de terceros en el nodo.
- **Un precio por nodo para servir un dominio.** Razonable como incentivo, pero añade un pago aparte, con su
  propio vencimiento, entre el titular y un nodo concreto. El alquiler del dominio ya se paga a la red. Queda
  como posibilidad si los operadores lo piden.
- **Escribir a mano el protocolo de emisión de certificados** en lugar de usar un paquete probado. Es
  criptografía que no se puede verificar aquí de extremo a extremo.
- **Un correo ficticio para la cuenta de Let's Encrypt.** No hace falta ninguno.
- **Anotar en la cadena a qué nodo se delega un dominio.** El DNS ya lo dice, y es lo que de verdad manda.
- **Verificar el DNS en el consenso.** Imposible sin romper el determinismo.
- **Subdominio por app** para aislarlas por origen real. Se descartó en su día
  ([0009](0009-apps-por-ruta-aisladas.md)); el aislamiento por `sandbox` da la misma separación con rutas.

## Consecuencias

- Para quien publica, un dominio con HTTPS son tres pasos guiados y un registro CNAME; no ve un certificado.
- El dominio depende del nodo al que se apunta: si ese nodo cae, el dominio deja de responder (la ruta en la
  red, no). Se puede apuntar a varios nodos con varios registros.
- **La emisión con Let's Encrypt no se ha probado**: exige un nodo público con un dominio real. Está probado todo lo demás, en un nodo real y con certificados de prueba firmados
  por el propio nodo: que emite para su nombre y para el dominio verificado, que se niega para los demás, que
  guarda y reutiliza el certificado y que responde a la comprobación por HTTP. Hay que validarlo en el primer
  nodo público.
- El nodo necesita los puertos 80 y 443, lo que en muchos sistemas requiere permisos de administrador.
- Un operador sin HTTPS sigue pudiendo servir dominios por HTTP; la web lo advierte.
- El aislamiento depende de que el nodo envíe la cabecera. Un nodo malicioso podría no enviarla, igual que
  podría servir una wallet falsa: es el riesgo de confiar en un nodo ajeno, ya recogido en
  [0026](0026-endurecimiento.md).
- Una app puede seguir pidiendo la firma de operaciones de otra app o de la red. La defensa es que la ventana
  de firma, que no controla la app, muestra siempre lo que se firma.

## Apps de hasta 10 MB

El tamaño máximo de una app publicada pasa de 1 MB a **10 MB** (ajuste `maxZipKb`, que se vota; en las redes
nuevas es el valor por defecto). El propio servicio root, con sus trece idiomas, ocupaba ya 0,7 MB. Para que
quepa se amplían el tamaño máximo de una operación recibida (24 MB) y el del contenido descomprimido (64 MB).

Lo que cuesta: cada app se guarda para siempre en todos los nodos y viaja en un bloque. Publicar 10 MB consume
unos 10 tokens con el precio por defecto, que es lo que modera el abuso; si la cadena crece demasiado, el precio
por KB es el ajuste que hay que subir.

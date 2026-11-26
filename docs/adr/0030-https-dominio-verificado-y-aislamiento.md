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

Quien añade un dominio **no sube ni gestiona ningún certificado**. Apunta el dominio a un nodo y ese nodo se
encarga: pide el certificado a Let's Encrypt la primera vez que llega una visita y lo renueva antes de que
caduque. Que los certificados duren cada vez menos deja de importar, porque nadie los toca a mano.

Para el operador es un comando:

```sh
webchain https nodo.ejemplo.com --email yo@ejemplo.com
caddy run --config .webchain/Caddyfile
```

`webchain https` escribe la configuración de un proxy (Caddy) que se pone delante del nodo, y anota en
`config.json` que el nodo ofrece HTTPS (`https`), que está detrás de un proxy (`proxy`) y su dirección pública.
El proxy hace el trabajo de certificados; el nodo decide **para qué dominios**:

- antes de pedir un certificado, el proxy pregunta al nodo (`/_/api/tls?domain=…`);
- el nodo solo responde que sí para su propio nombre y para los dominios **verificados que apuntan a una app**.

Así nadie puede hacer que un nodo pida certificados de dominios que no le corresponden.

La web lo dice en cada dominio: «HTTPS: lo pone este nodo» o «este nodo no lo ofrece para dominios».

Con un proxy delante, todas las peticiones llegan al nodo desde la propia máquina. Los límites de tráfico por
origen ([0026](0026-endurecimiento.md)) usan entonces la dirección que anota el proxy, y solo se confía en ella
cuando la conexión viene de la misma máquina.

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
- **Un cliente ACME dentro del nodo**, sin proxy. Evitaría instalar Caddy, pero es un protocolo criptográfico
  que no se puede probar aquí de extremo a extremo; mejor apoyarse en una herramienta que lo hace bien.
- **Verificar el DNS en el consenso.** Imposible sin romper el determinismo.
- **Subdominio por app** para aislarlas por origen real. Se descartó en su día
  ([0009](0009-apps-por-ruta-aisladas.md)); el aislamiento por `sandbox` da la misma separación con rutas.

## Consecuencias

- Para quien publica, un dominio con HTTPS son tres pasos guiados y un registro CNAME; no ve un certificado.
- El dominio depende del nodo al que se apunta: si ese nodo cae, el dominio deja de responder (la ruta en la
  red, no). Se puede apuntar a varios nodos con varios registros.
- **El HTTPS automático no se ha probado con un Caddy real ni con Let's Encrypt**: se prueba que el nodo genera
  la configuración y que responde correctamente a la pregunta del proxy. Hay que validarlo en el primer nodo
  público.
- Un operador sin HTTPS sigue pudiendo servir dominios por HTTP; la web lo advierte.
- El aislamiento depende de que el nodo envíe la cabecera. Un nodo malicioso podría no enviarla, igual que
  podría servir una wallet falsa: es el riesgo de confiar en un nodo ajeno, ya recogido en
  [0026](0026-endurecimiento.md).
- Una app puede seguir pidiendo la firma de operaciones de otra app o de la red. La defensa es que la ventana
  de firma, que no controla la app, muestra siempre lo que se firma.

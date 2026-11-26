# 0001 · Cada nodo sirve toda la red por HTTP

**Estado:** vigente.

## Contexto

El objetivo del proyecto es una red que sirva aplicaciones «con las que se interactúa de forma fácil por HTTP».
La referencia mental era un explorador tipo Solscan, pero simplificado, y la idea de que entrar al dominio de un
nodo fuese entrar a la red: si visitas una wallet ves sus movimientos, si visitas una app se te sirve la app.

En la mayoría de redes existentes el nodo habla un protocolo propio (RPC binario o JSON-RPC pensado para
programas) y hacen falta piezas aparte para que una persona vea algo: un explorador, un gateway, una extensión de
wallet. Eso multiplica los puntos de entrada y la complejidad, que es justo lo que queríamos evitar («la
simplicidad es la clave»).

## Decisión

Un nodo es un servidor HTTP y nada más de cara al exterior. Por el mismo puerto sirve:

| Ruta | Qué entrega |
| --- | --- |
| `/` y cualquier ruta no reconocida | La web del servicio root (portada, wallet, libro, gobierno) |
| `/<nombre>/…` o `/<id-de-servicio>/…` | La app de ese servicio |
| `/_/api/…` | API JSON de lectura y envío de operaciones |
| `/_/client.js` | Librería cliente para apps |
| `/_/p2p/…` | Mensajes entre nodos (génesis, bloques, consenso) |

El prefijo `/_/` queda reservado al sistema: ningún nombre de servicio puede empezar por `_`, así que no hay
colisión posible. Además, `nodo/<wallet>`, `nodo/<nº de bloque>` y `nodo/<huella de operación>` abren su ficha
directamente, porque sus formatos no pueden confundirse con un nombre (un nombre empieza por letra y no supera
los 32 caracteres; un id tiene un patrón fijo).

Todos los nodos sirven exactamente lo mismo. No hay nodo «principal» ni gateway.

## Alternativas descartadas

- **Protocolo P2P propio (libp2p, QUIC, gossip binario) + gateway HTTP aparte.** Es lo estándar y escala mejor,
  pero añade una segunda pila de red que mantener y depurar. Para el tamaño al que aspira el proyecto ahora, HTTP
  entre nodos es suficiente y se puede inspeccionar con `curl`. Ver [0015](0015-red-entre-nodos-y-persistencia.md).
- **Explorador como aplicación separada.** Rompe la idea de «entrar al nodo es entrar a la red» y obliga a
  desplegar dos cosas.

## Consecuencias

- Un nodo se prueba y se depura con un navegador y `curl`. No hay herramientas propias que aprender.
- Quien visita un nodo confía en él para lo que le enseña: hoy el navegador no verifica que la web o los datos
  servidos coincidan con lo que dice la cadena. El hash del código de cada servicio está en la cadena y se expone
  en cabeceras (`x-webchain-code`), pero falta la verificación automática en el cliente. Ver
  [0018](0018-riesgos-y-deuda.md).
- El operador de un nodo sirve contenido de terceros. Las listas de bloqueo se plantearon como política local de
  cada nodo sobre lo que sirve por HTTP, nunca como regla de consenso (sería un mecanismo de censura de la red).
  No están implementadas.
- HTTP entre nodos es «mejor esfuerzo»: no hay conexiones persistentes ni garantía de entrega. El consenso lo
  compensa reenviando sus mensajes periódicamente.

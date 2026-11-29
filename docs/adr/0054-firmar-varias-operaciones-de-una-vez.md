# 0054 · Una app puede pedir la firma de varias operaciones de una vez

**Estado:** vigente. Solo toca la web de la red y la librería cliente; el núcleo, las reglas y el consenso no cambian.

## Contexto

Una operación no pasa de 32 KB. Una app que guarda algo más grande (una foto) tiene que repartirlo en varias
operaciones, y cada `wc.request` abría la ventana de la wallet y pedía la contraseña: una foto de 600 KB eran
29 ventanas y 29 contraseñas. El autor lo descartó al verlo: así no se puede usar.

El límite de 32 KB por operación es del núcleo y se queda como está: subirlo sería un cambio de protocolo, y lo
que acota (lo que cuesta admitir, reenviar y ejecutar una operación) no tiene que ver con cuántas veces se
escribe una contraseña.

## Decisión

**La ventana de firma acepta una petición con varias operaciones (`batch`) y las firma con una sola contraseña.**
La librería cliente ofrece `wc.requestAll(ops)`.

- **Lo que se firma es lo que se ve.** La ventana enseña cuántas son, una línea por operación (su método y lo que
  ocupa) que se abre para ver sus datos enteros, y el mismo recuadro de comisión que una operación suelta —estimada,
  máxima y de dónde sale la máxima (base, cómputo, lo que ocupa)—, con cada parte sumada. El saldo exigido es esa suma.
- **Las mismas puertas que una sola.** Todas van al servicio que se muestra en la cabecera; no puede ser el de la
  red (`root_not_allowed`), y cada operación pasa la misma comprobación de forma que una petición suelta. Como mucho
  512 por petición.
- **Se envían en orden, sin esperar un bloque por cada una.** Cada operación se firma con su número de orden y la
  siguiente no se firma hasta que el nodo ha admitido la anterior (su `next` ya la cuenta). Hay como mucho 8 sin
  confirmar, por debajo del tope de 16 operaciones en espera por wallet.
- **Si algo falla, se deja de enviar** y la app recibe los recibos que haya y el motivo. Lo ya enviado sigue su
  curso: no hay «todo o nada». La app tiene que estar hecha para eso (en `examples/piclink`, la ficha de la foto es la
  última operación y la lógica la rechaza si falta alguna parte).
- **Con un Ledger** cada operación se sigue confirmando en el aparato: ahí no hay contraseña que ahorrar.

## Alternativas descartadas

- *Subir el tamaño máximo de una operación.* Cambio de protocolo en una pieza central, para resolver un problema
  que es de la interfaz.
- *Que la wallet recuerde la contraseña entre ventanas.* Deja la clave abierta para la siguiente app que pida algo,
  sin que se vea qué.
- *Operaciones atómicas (todas o ninguna).* Sería un mecanismo nuevo del núcleo.

## Límites conocidos

- Una app puede pedir de golpe hasta 512 operaciones: quien firma sin mirar gasta más que con una sola. La suma
  máxima está a la vista y es lo que se exige tener libre.
- No hay vuelta atrás de lo ya enviado si una operación posterior falla.
- No tiene todavía una prueba permanente en la batería de navegador (anotado en `PENDIENTES.md`); se probó a mano
  con `examples/piclink`: 3 y 29 operaciones con una firma.

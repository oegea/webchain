# 0012 · Una operación puede llevar un pago adjunto que la lógica de la app ve y reenvía

**Estado:** vigente.

## Contexto

Hasta aquí solo el servicio root movía tokens. Se pidió que una app pudiese «pedir a un usuario que haga un pago
a una wallet para desbloquear una operación» y «verificarlo automáticamente para desbloquear al usuario acceso a
determinadas partes de la interfaz».

El punto delicado es **quién verifica el pago**. Si lo comprueba la web de la app, cualquiera puede saltárselo.
Si el usuario hace primero una transferencia y luego la app «mira si ha llegado», hay dos operaciones separadas:
se puede pagar y no recibir, o reutilizar un mismo pago.

## Decisión

### Pago adjunto

Una operación puede llevar un campo `value`: un importe en unidades mínimas. **Va dentro de la firma**, así que
nadie puede cambiarlo. No se admite en operaciones al root (que ya tiene `transfer`).

Al ejecutar la operación, el núcleo:

1. comprueba que quien firma tiene ese importe (además de la comisión);
2. lo pasa de su wallet al **saldo del servicio**, de forma provisional;
3. ejecuta la lógica, que ve el importe en `ctx.value`;
4. si la lógica termina bien, el pago y sus escrituras se aplican juntos; **si la lógica rechaza, el pago no se
   hace** y solo se cobra la comisión.

No existe el estado «cobrado pero no entregado».

### Qué puede hacer la lógica con el dinero

| Función | Qué hace |
| --- | --- |
| `ctx.value` | Lo que el usuario ha pagado en esta operación |
| `ctx.owner` | La wallet que publicó la app |
| `pay(destino, importe)` | Envía tokens del saldo de la app a una wallet o a otra app |
| `balanceOf(cuenta)` | Saldo de una cuenta; sin argumento, el de la app |

`pay` solo puede gastar el saldo de la propia app. Cada pago queda en el libro con el motivo `app`.

El caso típico, completo en `examples/club/`:

```js
const PRICE = 2_000_000;                         // 2 tokens

export function join() {
  if (db.get('member:' + ctx.sender)) fail('Ya eres socio.');
  if (ctx.value < PRICE) fail('La cuota son 2 tokens.');
  pay(ctx.owner, ctx.value);                     // la cuota va al titular
  db.set('member:' + ctx.sender, { since: ctx.time });
}
```

### Desde la web de la app

```js
const recibo = await wc.request('join', {}, { value: wc.tokens(2) });
```

La ventana de la wallet muestra el pago en grande, el coste total (pago + comisión), el saldo de cada wallet y
lo que le quedará. Las wallets que no llegan aparecen deshabilitadas.

Para reconocer más tarde a quien ya pagó, la app pregunta al usuario qué wallet usa (`wc.account()`, sin firma
ni coste) y lee su almacén.

## Alternativas descartadas

- **Transferir primero y que la app lo compruebe después.** Dos pasos sin atomicidad, y la lógica tendría que
  recorrer el libro para verificarlo.
- **Que el pago vaya directamente a una wallet indicada por la web.** La web no es de fiar; el destino lo debe
  decidir la lógica, que es pública y la ejecutan todos.
- **Cuentas de depósito por usuario dentro de la app.** Más complejo, y no necesario para el caso de uso.

## Consecuencias

- Una app puede cobrar entradas, suscripciones o ventas con una docena de líneas, y la comprobación la hacen
  todos los validadores.
- **Hay que explicarlo bien a quien desarrolla:** «desbloquear» significa que la lógica permite ciertas
  operaciones a quien pagó. Lo que la app guarda es público: ocultar contenido en la web no lo protege. La guía
  de la web lo dice expresamente.
- Si la lógica no reenvía el pago, se queda en el saldo de la app, que solo su lógica puede mover. Una app sin
  operación de retirada lo dejaría bloqueado; la ficha de la app muestra ese saldo.
- Una app no puede transferirse tokens con una operación normal del root (las transferencias solo van a
  wallets); solo recibe por pagos adjuntos o desde otra app.
- Probado: pago insuficiente rechazado sin cobrarse; pago válido que llega al titular y desbloquea; saldo
  insuficiente; pago rebajado tras firmar (firma inválida); y que el libro sigue cuadrando.

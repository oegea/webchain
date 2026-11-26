# 0004 · Leer es gratis y sin consenso; escribir es una operación firmada

**Estado:** vigente.

## Contexto

En el diseño inicial se cobraba al servicio por cada petición atendida y se recompensaba al nodo que la servía.
Eso abría dos abusos: un nodo puede inventarse peticiones para cobrarlas, y cualquiera puede vaciar el saldo de
un servicio ajeno con tráfico.

Se propuso que cada petición fuese firmada por una wallet y que el nodo que la atiende se asignase al azar. Firmar
ayuda, pero sola no basta: un nodo puede crear mil wallets gratis y firmarse peticiones a sí mismo. Además, una
navegación normal del navegador no puede ir firmada, y se perdería el «abro una URL y funciona».

## Decisión

Dos clases de petición, como en Solana:

| | Lectura | Escritura |
| --- | --- | --- |
| Quién la hace | Cualquiera, sin wallet | Una wallet, que la firma |
| Quién la ejecuta | El nodo al que entras | Todos los validadores |
| Pasa por consenso | No | Sí |
| Coste | Ninguno | Comisión según el cómputo usado |
| Puede cambiar el estado | No | Sí |

Una **operación** (transacción) tiene siempre la misma forma: «la wallet W llama a la operación M del servicio S
con estos datos». Enviar tokens, alquilar un nombre, publicar una app o votar son todas llamadas al servicio
root. No hay tipos especiales de transacción.

```
{ service, method, args, from, nonce, value?, sig }
```

- `from` es la clave pública (ed25519) de quien firma; la firma cubre todo lo demás, incluida la red (`chain`)
  para que no se pueda reutilizar en otra.
- `nonce` es un contador por wallet: evita repetir una operación y fija el orden.
- `value` es un pago adjunto opcional ([0012](0012-pagos-en-apps.md)).
- Un `.zip` puede viajar adjunto (`blob`): no va en la firma, pero sí su huella y su tamaño.

Para enviar una operación la wallet debe tener disponible la **comisión máxima** (comisión base + límite de
cómputo × precio). Se reserva antes de ejecutar y se devuelve lo no usado. Si la lógica rechaza la operación, la
comisión se cobra igualmente: así abusar cuesta dinero.

## Alternativas descartadas

- **Cobrar por petición de lectura.** Es lo que se podía falsear. Los nodos sirven lecturas como parte de su
  trabajo; cada uno puede limitar el tráfico que acepta (no implementado).
- **Asignar al azar el nodo que atiende.** Para escrituras es justo lo que hace el consenso (el proponente se
  sortea por stake). Para lecturas no se puede imponer: el nodo lo elige el usuario al escribir la URL.
- **Que pague el servicio en vez del usuario.** Útil (patrocinar a los usuarios), pero reabre el vaciado de
  saldo. No se ha hecho; podría añadirse con un tope por wallet.

## Consecuencias

- No hay nada que inventar: una lectura no genera cobro y una escritura cuesta y va firmada.
- Para una app, «guardar» implica que el usuario tenga wallet y algo de saldo. Es la fricción principal para un
  usuario nuevo; la web la suaviza con una guía de primeros pasos, pero no desaparece.
- Las lecturas las sirve un único nodo sin prueba criptográfica. Ver [0018](0018-riesgos-y-deuda.md).
- Una operación rechazada cobra comisión. Las interfaces deben validar antes de enviar cuando puedan.

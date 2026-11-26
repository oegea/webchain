# 0008 · Token con 6 decimales, comisiones por cómputo, quema y rendimiento por tiempo para quien pone el stake

**Estado:** vigente. Varias partes sustituyen a versiones anteriores, que se explican abajo.

## Contexto

Requisitos que fueron apareciendo:

- «Me inspira la idea de Solana de destruir token con cada operación y dar recompensas a quien colabora con la
  red.»
- «Me gustaría que por defecto la red fuese sanamente barata. No me gustaría una app que cueste un dineral usar.»
- «¿Cómo se deciden las comisiones, lo que cuesta escribir?»
- «El nombre y el símbolo del crédito principal deberían ser configurables.»
- Y, al repartir nodos entre amigos: el rendimiento del stake debe ser para quien pone el stake; quien opera el
  nodo se lleva la recompensa por procesar.

## Decisión

### Unidades

El token tiene **6 decimales**. Internamente todo son enteros en unidades mínimas (1 token = 1.000.000
unidades), para que no haya errores de coma flotante y todos los nodos calculen igual. El nombre y el símbolo
se eligen al crear la red y se cambian por votación; por defecto, «Crédito» y `CRED`.

*Antes:* no había decimales y una transferencia costaba 213 unidades enteras, con lo que «barato» no tenía
sentido.

### Comisión de una operación

```
comisión = comisión base + cómputo usado × precio del cómputo
```

El cómputo se mide igual en todos los nodos ([0003](0003-interprete-quickjs-wasm.md)). La wallet debe tener
disponible la comisión máxima (`comisión base + límite de cómputo × precio`), que se reserva y se devuelve en lo
no usado. Se cobra aunque la lógica rechace la operación.

### Reparto de cada pago

De toda comisión y de todo pago a la red por un servicio (alquilar un nombre, publicar una app, crear un
almacén):

- un porcentaje se **destruye** (`burnPct`, 50 % por defecto);
- el resto va al **validador que propone el bloque**.

### Rendimiento del stake

Por cada nodo que firmó el bloque anterior se emite:

```
stake del nodo × rendimiento anual × tiempo transcurrido / un año
```

y se reparte **entre quienes pusieron ese stake**, en proporción a lo que puso cada uno. El tiempo transcurrido
se cuenta desde el bloque anterior, con un tope de un día. Es la única forma de crear tokens después del génesis.

*Antes (1):* la recompensa era una cantidad fija por bloque. Como los bloques solo se producen cuando hay
operaciones, un validador podía fabricar bloques con operaciones propias y cobrar la recompensa: le salía
rentable. Al ligarla al tiempo, fabricar bloques no da nada.

*Antes (2):* el rendimiento iba a la dirección del nodo. Eso significaba que, al poner stake en el nodo de un
amigo, el rendimiento se lo quedaba él. Ahora va a quien pone el stake; el operador cobra las comisiones.

### Valores por defecto

Definidos en `src/params.js`, con mínimo y máximo para cada uno:

| Ajuste | Valor | En la práctica |
| --- | --- | --- |
| Comisión base | 0,0001 | |
| Precio del cómputo | 0,000001 por unidad | Enviar ≈ 0,0005; que una app guarde algo ≈ 0,0004 |
| Límite de cómputo | 5.000 unidades | Comisión máxima 0,0051 |
| Parte que se destruye | 50 % | |
| Rendimiento anual del stake | 5 % | |
| Stake mínimo para validar | 1.000 | |
| Publicar, por KB | 0,001 | Una app de 100 KB: 0,1 |
| Nombre largo / medio / corto, por día | 0,01 / 0,1 / 1 | Un nombre largo: 0,3 al mes |
| Almacén adicional | 0,05 | |
| Días para votar | 7 | |

Suministro inicial: 1.000.000.000 para la wallet fundadora, más el stake del primer nodo (1.000.000).

## Alternativas descartadas

- **Mercado de comisiones** (subasta por espacio en el bloque). Innecesario sin congestión, y complica la
  experiencia: el usuario no sabría cuánto va a pagar.
- **Comisión de operador** sobre el rendimiento (como en Solana). Razonable para incentivar a operar nodos con
  stake ajeno. Se dejó en cero por decisión expresa; se puede añadir como ajuste.
- **Cobrar por tiempo de proceso** (el diseño original). No es verificable ni igual entre máquinas.
- **Pagar almacenamiento una sola vez para siempre.** Es lo que hay, y es deuda: ver consecuencias.

## Consecuencias

- La red es barata por defecto y todo precio es un ajuste que se cambia por votación.
- El suministro tiene dos fuerzas opuestas: el rendimiento lo aumenta (hasta un 5 % anual del stake) y la quema
  lo reduce con el uso. Todo queda en el libro ([0011](0011-libro-de-movimientos.md)).
- **Deuda:** lo publicado y lo escrito se paga una vez y ocupa para siempre en todos los nodos. Hará falta un
  alquiler periódico o caducidad.
- El stake recién puesto empieza a rendir en el bloque siguiente; el reparto usa quién tiene stake en el momento
  de pagar, no en el de firmar. Es una simplificación que puede favorecer a quien entra justo antes de un bloque
  tras una pausa larga (acotado por el tope de un día).
- **Aviso regulatorio:** esto no es asesoramiento legal. Mientras el token se reparta gratis para pruebas no
  debería haber obligaciones como oferta pública; aparecen al venderlo, listarlo o promocionarlo como inversión.
  En la UE aplica MiCA y conviene asesorarse antes de cualquiera de esos pasos.

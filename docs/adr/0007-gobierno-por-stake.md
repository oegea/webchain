# 0007 · La red se gobierna por votación de stake, sin wallet con poderes

**Estado:** vigente. Sustituye a la «wallet root», que llegó a implementarse.

## Contexto

En la primera versión multi-nodo había una **wallet root**: titular del servicio root, podía publicar versiones
nuevas y cambiar los ajustes de la red desde la web. Era práctico, y se pidió así al principio.

Al verlo funcionar surgió la duda: «tener una root wallet significa centralizar la gestión en una persona». Es
un punto único de control (quien tenga esa clave cambia las reglas) y de fallo (si se pierde o la roban). Además
contradice lo que la red promete en su portada, y debilita el argumento de que la red no es de nadie.

Después apareció la preocupación contraria: «no quiero que el día de mañana, si esto va bien, me tengan que
autorizar cambios de root». Es decir, descentralizar sin perder la capacidad de dirigir el proyecto al inicio.

## Decisión

No existe ninguna wallet con poderes especiales. Todo cambio en la red es una **propuesta** que se aplica cuando
la aprueba **más de 2/3 de todo el stake**. Implementado en `root/logic/governance.js`.

### Qué se puede proponer

| Tipo | Cambia |
| --- | --- |
| `params` | Ajustes de la red (comisiones, rendimiento, precios, límites). Se validan contra sus límites al proponer. |
| `token` | Nombre y símbolo del token. |
| `upgrade` | El servicio root. El `.zip` de la versión nueva viaja con la propuesta. |

### Cómo se vota

- Solo proponen y votan las wallets con stake.
- **El voto es de quien pone el stake, no de quien opera el nodo.** Si pongo stake de mi wallet en el nodo de
  otra persona, el peso de voto es mío.
- Cada voto pesa lo que esa wallet tiene en stake **en el momento del recuento**. El recuento se rehace con cada
  voto: si alguien retira stake después de votar, su voto pesa menos.
- Quien propone vota a favor automáticamente.
- Se aprueba y se aplica en el acto cuando los votos a favor superan 2/3 del stake total.
- Se cierra como rechazada cuando los votos en contra alcanzan 1/3 (ya no puede llegar a 2/3).
- Caduca a los `voteDays` días (7 por defecto).
- Se guarda el valor anterior de lo que se cambia, para mostrar «antes → después».

### La wallet fundadora

Recibe los tokens iniciales y pone el stake del primer nodo. No tiene ningún otro privilegio: pesa lo que tenga
en stake, como cualquiera. El titular del servicio root es la cadena literal `governance`.

### Sobre la soberanía del proyecto

La separación entre **operar un nodo** y **votar** es lo que permite repartir responsabilidad sin ceder el
control. Si varias personas levantan nodos y el stake lo pone el fundador desde su wallet:

- ellos reparten la carga de validar y cobran las comisiones de los bloques que proponen;
- el fundador conserva el 100 % del voto y cobra el rendimiento de su stake ([0008](0008-economia.md)).

El fundador deja de decidir solo únicamente cuando otras wallets acumulan más de 1/3 del stake, lo que solo
ocurre si reparte tokens y sus dueños los ponen en stake. El ritmo de descentralización lo marca él.

Con todo el stake en una mano, proponer equivale a aprobar: un solo paso, como con la wallet root, pero por un
mecanismo que cualquiera puede verificar en el libro.

## Alternativas descartadas

- **Mantener la wallet root.** Descartada por lo dicho en el contexto.
- **Clave de emergencia** que pueda reapuntar el root sin votación. Es una puerta trasera: el mismo punto único
  de fallo con otro nombre.
- **Un voto por validador.** Invita a multiplicar nodos para ganar votos.
- **Que vote el operador del nodo por el stake que recibe** (delegación al estilo de otras redes). Quitaría al
  fundador el control al repartir la operación entre amigos, que es justo lo que no se quería.
- **Plazo de espera entre aprobar y aplicar.** Deseable para versiones del root (da tiempo a reaccionar). No
  está hecho: hoy se aplica al instante.

## Consecuencias

- Cualquier cambio de reglas deja rastro público: quién lo propuso, quién votó qué y con qué peso.
- **Riesgo operativo:** quien opere nodos que sumen más de 1/3 del stake puede detener la red negándose a
  firmar, aunque el stake no sea suyo. No puede cambiar reglas ni mover tokens, y el dueño puede retirarle el
  stake; pero al principio conviene que los nodos propios sumen más de 2/3.
- **Sin vuelta atrás:** una versión del root aprobada y defectuosa puede dejar el gobierno inservible (no se
  podría aprobar la corrección). Propuesta pendiente: que un umbral bajo (por ejemplo 1/3) pueda volver a la
  versión anterior, que es la dirección segura.
- Con stake muy repartido puede costar alcanzar 2/3 de participación. Es el precio de exigir consenso amplio
  para cambiar las reglas.
- Probado: sin stake no se puede proponer; 50 % no basta y 50 % + 20 % sí; un 50 % en contra cierra la
  propuesta; caducidad; cambio de token; y actualización del root con la red funcionando después.

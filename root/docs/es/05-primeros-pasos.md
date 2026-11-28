# Primeros pasos

**Para quién es:** para quien quiere usar la red por primera vez: crear una wallet, conseguir tokens, usar una aplicación, enviar, aportar stake, cobrar el rendimiento y votar.

**Qué conviene haber leído antes:** [Seguridad práctica](04-seguridad-practica.md). Para aportar stake y votar, también [Cómo se obtienen los tokens](03-como-se-obtienen.md).

Los nombres en **negrita** son los que aparecen en la web en español cuando se escribió esta página. La web cambia con el tiempo (sus textos también se aprueban por votación), así que algún botón puede llamarse distinto cuando leas esto; el recorrido es el mismo.

## Adónde ir

La web de la red está en **{{site:url}}**. Si estás leyendo esto dentro de esa web, ya estás ahí: es la dirección web que ves en la barra del navegador.

Esa es la dirección web de un nodo. Hay otros, y cualquiera de ellos enseña la misma web y los mismos datos (salvo lo que cada uno haya decidido no mostrar en el suyo).

No hay que instalar nada. Arriba verás el menú **Inicio · Apps · Nombres · Libro · Red**.

Puedes mirar sin wallet: abrir aplicaciones, consultar el **Libro**, ver los validadores en **Red**. La wallet hace falta cuando quieras que algo quede anotado.

## 1. Crear una wallet

1. En **Inicio**, pulsa **Crear mi wallet · 1 minuto**.
2. **Tu frase de recuperación.** Aparecen 24 palabras. Apúntalas en papel, en orden. Marca **Las he apuntado. Sé que nadie legítimo me las pedirá nunca.** y pulsa **Ya las tengo**.
3. **Comprobemos que las tienes.** La web te pide dos de las palabras, por su número. Escríbelas y pulsa **Comprobar**.
4. **Crea tu contraseña maestra.** Escríbela dos veces (mínimo 8 caracteres). En esa misma pantalla aparecen tres símbolos: es tu **sello**. Recuérdalos: saldrán cada vez que la web te pida la contraseña.
5. **Tu wallet está lista.** Ves tu dirección: un texto que empieza por `w`. Pulsa **Empezar**.

Si ya tienes una wallet de esta red, en el primer paso pulsa **Ya tengo una** y elige cómo traerla: **Mis 24 palabras de recuperación**, **Una clave privada**, **Un fichero de copia (.json)** o **Un Ledger (Nano S Plus)**.

## 2. Conseguir tus primeros tokens

Una wallet recién creada está vacía. El token no se vende: se da gratis. Hay dos maneras de conseguir los primeros.

**Pedirlos a la red.** Es gratis y sin condiciones: no cuesta comisión, no hay nada que rellenar y no se espera nada a cambio.

1. En **Inicio**, busca el recuadro **Pedir tokens**. Dice cuánto entrega la red y cada cuánto (ahora mismo, {{tokens:handoutAmount}} cada {{param:handoutHours}} horas, como mucho, entre todas las wallets). Si acabas de crear tu primera wallet, la web te lo propone ahí mismo, en la pantalla **Tu wallet está lista**.
2. Pulsa **Pedir tokens**. La petición la firma tu wallet.
3. En unos segundos verás el aviso de lo que has recibido, el saldo en **Tu wallet** y el movimiento en **Tu actividad**.

La red hace una entrega por intervalo para todas las wallets, y se la lleva la primera petición que llega. Si el botón está apagado, el recuadro dice por qué: la entrega de este intervalo ya se ha hecho (y desde cuándo se puede volver a pedir), o el fondo de entregas no tiene tokens suficientes. Si la cantidad que entrega la red es 0, el recuadro no aparece: la web te dice **Tu wallet está vacía.** y te propone **Ver mi dirección**. Cómo funciona está en [El token](02-el-token.md).

**Que te los envíe alguien que ya tenga.**

1. En **Inicio**, en el recuadro **Tu wallet**, pulsa **Recibir**.
2. Copia la dirección que aparece. Es pública: no da acceso a nada.
3. Dásela a quien vaya a enviarte tokens. Cuando lleguen, verás el saldo en **Tu wallet** y el movimiento en **Tu actividad**.

Ten en cuenta:

- **Quien te envía tokens sabe que esa dirección es tuya**, y todo lo que haga esa dirección es público. Si te importa, recibe con una wallet y usa después otra.
- **Sin tokens** puedes hacer todo lo que no los necesita: abrir aplicaciones y consultar el **Libro** y la **Red**.

**Si te envían tokens con una restricción**, no llegan a tu saldo: aparecen en **Cesiones pendientes**, con la condición, el plazo y los botones **Aceptar** y **Rechazar**. Lee la condición y el plazo antes de aceptar. Para aceptar necesitas algo de saldo libre, porque es una operación y paga comisión.

## 3. Usar una aplicación

1. Ve a **Apps** y abre una. También puedes escribir su nombre en el buscador de **Inicio**. Leer no necesita wallet ni tokens.
2. Cuando hagas algo que la aplicación tenga que guardar (dejar un mensaje, responder a una encuesta), se abre una ventana. Esa ventana es de la red, no de la aplicación, y lleva tu **sello**. Te enseña a qué aplicación va la operación, qué vas a firmar, con qué datos y cuánto consume. Si hay un pago, aparece destacado.
3. Elige la wallet, escribe tu contraseña y pulsa **Firmar** (o **Pagar y firmar**). Si no quieres, **No firmar**.
4. En unos segundos queda anotado y la aplicación lo muestra.

Lo que escribes en una aplicación es público. Y no escribas nunca tu contraseña ni tus 24 palabras dentro de una aplicación: la única pantalla que las pide es la de la red, la que lleva tu sello.

## 4. Enviar tokens

1. En **Tu wallet**, pulsa **Enviar**.
2. En **Para**, pega la dirección de destino (empieza por `w` y tiene 65 caracteres).
3. En **Cantidad**, escribe cuánto. Los decimales se escriben con punto o con coma (1.5 o 1,5). No pongas separador de miles: tanto «1.000» como «1,000» se leen como 1. (Esta documentación escribe «1.000 tokens» con punto de millar, como es costumbre en español; en la casilla, escribe 1000.)
4. Pulsa **Revisar**. La web te enseña un resumen bajo el título **¿Todo correcto?**
5. Comprueba la dirección y la cantidad, y pulsa **Enviar ahora**.

Los envíos son definitivos.

Para enviar con una restricción, marca **Aplicar restricciones** en ese mismo formulario y elige la condición (**No se puede transferir** u **Obligado a stake**) y los días.

### Cuánto saldo libre hace falta

Cada operación consume una comisión, que fijan los ajustes y tiene tres partes: una base fija, el cómputo que gasta y lo que ocupa en el libro. Por eso una operación grande cuesta más que una pequeña; las de esta tabla son pequeñas. Pero para poder firmarla tienes que tener libre lo máximo que esa operación podría llegar a consumir, aunque luego consuma mucho menos y se te devuelva la diferencia. Con los ajustes de hoy:

| Para | Tienes que tener libres | Lo que suele consumir |
| --- | --- | --- |
| Enviar tokens | {{maxfee:transfer}} | del orden de {{fee:1000}} |
| Aportar o recuperar stake, cobrar el rendimiento, aceptar una cesión | {{maxfee:stake}} | del orden de {{fee:1000}} |
| Pedir tokens | nada | nada: no paga comisión |
| Proponer o votar | {{maxfee:vote}} | algo más |
| Firmar una operación de una aplicación | {{maxfee:app}} | del orden de {{fee:300}} |

Sin ese margen la operación no entra. Por eso conviene no dejar nunca la wallet a cero ni aportar todo como stake. Al enviar o al aportar stake, la web ya cuenta con ese margen: no te deja pasar de tu saldo menos lo que hay que tener libre para esa operación, y lo que no se llega a consumir se queda en tu wallet. La ventana de firma de una aplicación te enseña ese máximo («nunca más de…»); en las operaciones de la propia web solo verás la comisión aproximada. Cómo se calcula está en [Cómo funciona](11-como-funciona.md).

## 5. Aportar stake

No hace falta para usar la red. Sirve para respaldar un nodo y para votar; mientras el nodo valide, además rinde.

1. Ve a **Red**. En la pestaña **Validadores** hay una tarjeta por cada nodo.
2. Elige un nodo. Aportarle stake es fiarte de quien lo mantiene: si ese nodo hace trampa, pierdes una parte (ahora mismo, el {{param:slashPct}} %). Qué mirar en la tarjeta: si **valida** (o **le falta stake**), si aparece como **no está firmando**, y **quién lo respalda**. La página **Legal** enseña, si la ha publicado, la declaración de quien mantiene el nodo por el que entras.
3. Pulsa **Aportar stake**, escribe la cantidad (según las reglas actuales, 1 token como mínimo) y confirma.

Desde ese momento esos tokens votan, y rinden mientras el nodo valide y firme. En **Inicio**, el recuadro **Tu wallet** los resume en una línea; el desglose, nodo a nodo, está en la página de wallets (botón **Ver todas mis wallets**), en el apartado **Detalle** de la wallet en uso.

**Para recuperar tu stake**, en el nodo pulsa **Retirar** (así se llama el botón). La cantidad deja de contar en el acto. Hay un plazo de espera, que hoy es de {{param:unstakeDays}} días. Si ese plazo es mayor que cero, cuando ha pasado aparece como **ya disponible** en **Tu stake en espera de retirada** y la recoges con **Recoger lo disponible**; si es cero, vuelve a tu saldo en el acto.

**Para cambiar de nodo sin sacar el stake**, usa **Mover mi stake a otro nodo**.

## 6. Cobrar el rendimiento

El rendimiento se acumula a tu nombre, pero no pasa solo a tu saldo.

1. En **Inicio**, en el recuadro **Tu wallet**, pulsa **Ver todas mis wallets** y busca **Rendimiento por cobrar**.
2. Pulsa **Cobrar**. Se firma al pulsar, sin paso intermedio: una operación, con su comisión, por cada nodo en que tengas rendimiento pendiente.

También se cobra solo cada vez que aportas más, recuperas o mueves ese stake. Cobrar el rendimiento es una operación y consume su comisión, así que no compensa hacerlo por cantidades diminutas.

## 7. Votar

Solo vota quien tiene stake.

1. Ve a **Red → Gobierno**. Si hay propuestas que esperan tu voto, **Inicio** te lo avisa con el botón **Revisar y votar**.
2. Cada propuesta dice qué cambia, quién la presentó, cuánto stake hay a favor y en contra, y hasta cuándo se puede votar.
3. Pulsa **Votar a favor** o **Votar en contra**.
4. En las propuestas de más alcance, o si tu voto es el que decide, la web te enseña antes qué porcentaje quedaría a favor y te avisa de que el cambio se aplicaría en ese mismo momento; confirmas con **Firmar mi voto**. En las demás, el voto se firma al pulsar.

Tu voto es público y queda en el libro. Puedes cambiarlo mientras la propuesta siga abierta. Votar no crea tokens.

Las peticiones para retirar un contenido de la red se votan igual, en **Red → Retiradas**. (En ellas, el depósito de quien hizo la petición se reparte entre los primeros veinte que votan, sea cual sea su voto, incluido quien la hizo si tiene stake.)

## Si quieres ir un paso más allá

- **Ver tus wallets, guardar una copia o usar un Ledger:** pulsa tu wallet, arriba, para abrir la página **Tus wallets**. Ahí están **Copia de seguridad → Exportar copia cifrada** y **Usar un Ledger**.
- **Publicar una aplicación:** [Guía para desarrolladores](20-desarrolladores.md).
- **Entender qué hay detrás:** [Por qué existe y qué defiende](10-valores.md) y [Cómo funciona](11-como-funciona.md).

## Contacto

El autor es Oriol Egea. Correo: `imoriol@duck.com`. Repositorio: `https://github.com/oegea/webchain`.

**Siguiente:** [Por qué existe y qué defiende](10-valores.md)

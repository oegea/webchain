# 0026 · Revisión de seguridad: lo que se podía abusar y cómo se cerró

**Estado:** vigente. Cierra varios puntos de [0018](0018-riesgos-y-deuda.md) y de
[0022](0022-penalizacion-y-espera.md).

## Contexto

Revisión de la red buscando lo que alguien con malas intenciones, y poco dinero, podría hacer. Criterio: en una
red donde escribir cuesta céntimos, **cualquier estructura compartida que crezca con las operaciones de un
tercero es un punto de ataque**.

## Lo encontrado y lo decidido

### 1. Una lista común de retiradas de stake que cualquiera podía llenar

Las retiradas en espera de todas las wallets se guardaban en una sola clave (`unbonding`). Cada valor tiene un
tamaño máximo; un atacante podía poner y retirar stake en cantidades mínimas hasta llenarla, y desde ese momento
**nadie más podía retirar su stake**. Además, el mantenimiento de cada bloque la recorría entera.

*Decisión:* cada wallet guarda su propia cola (`unbond:<wallet>`, máximo 16 entradas) y recoge lo suyo con una
operación (`withdraw`) cuando ha pasado el plazo. No queda nada común que llenar ni que recorrer. Una red
anterior migra sola su lista antigua.

La penalización del stake en espera, que antes recorría esa lista, pasa a ser diferida: cada penalización se
anota en `slashes:<nodo>` y se descuenta cuando el dueño recoge, si ocurrió mientras esperaba.

### 2. Aportaciones de stake minúsculas

El mapa `stakers:<nodo>` crecía con cada wallet que pusiera stake, aunque fuese una unidad mínima. Llenarlo
impedía a los demás poner stake en ese nodo y encarecía el reparto del rendimiento en cada bloque.

*Decisión:* aportación mínima de 1 token y máximo de 100 wallets por nodo. Ocupar los 100 huecos de un nodo
sigue siendo posible y cuesta 100 tokens inmovilizados; es una molestia acotada, no un bloqueo de la red.

### 3. Listas de caducidad sin límite y mantenimiento sin tope

Todo lo que caducaba un mismo día se apuntaba en una clave (`exp:<día>`), y el mantenimiento renovaba todo de
una vez. Alquilar miles de nombres con la misma fecha llenaba la clave (nadie más podía alquilar ese día) y, de
caber, hacía que un bloque tuviese que procesarlos todos.

*Decisión:* listas por tramos de 100 (`exp:<día>:<n>`) y un mantenimiento que procesa como mucho 60 entradas por
bloque y recuerda por dónde iba. Las listas antiguas se siguen leyendo. Para ello, el mantenimiento del núcleo
dispone de más margen de eventos que una operación corriente.

### 4. Un validador que se reinicia podía firmar dos veces

Señalado en 0022: tras un reinicio a mitad de bloque, el nodo no recordaba qué había firmado y podía firmar otra
cosa en la misma ronda. Desde que la doble firma se penaliza, ese despiste costaba stake.

*Decisión:* el nodo guarda en disco (`votes.json`) lo que firma **antes** de enviarlo. Al volver, si ya firmó
algo en esa altura, fase y ronda, repite exactamente eso. También cubre no proponer dos bloques en la misma
ronda.

### 5. Cualquiera podía hacer que un nodo hablase con direcciones arbitrarias

Bastaba anunciar una dirección para que el nodo la añadiese como par y empezase a enviarle mensajes: servía para
usarlo contra terceros o contra su red interna, y para llenar su lista de pares.

*Decisión:* antes de aceptar un par se le pregunta su estado y se comprueba que es de la misma cadena. Máximo de
64 pares y de 16 comprobaciones simultáneas.

### 6. Sin límites de tráfico

*Decisión:* tope de peticiones por dirección de origen en ventanas de 10 segundos, con margen distinto para la
web (1.200), el envío de operaciones (120) y los mensajes entre nodos (30.000); y un máximo de 16 operaciones en
cola por wallet, para que una sola no ocupe la cola de todos.

### 7. ¿Se puede gastar proceso sin pagarlo?

Se probó el intérprete con lo que suele escapar a un contador de pasos: una expresión regular de coste
exponencial, cadenas que se duplican, ordenar millones de elementos y serializar estructuras enormes. Los cuatro
casos se cortan en menos de 200 ms, por límite de cómputo o de memoria. No hizo falta cambiar nada; queda como
comprobación hecha.

### 8. Una ruta mal codificada devolvía error interno

Una dirección con `%` mal formado provocaba un 500. Ahora es un 400.

## Lo que sigue abierto

Ordenado por gravedad.

1. **El navegador confía en el nodo.** Quien opera un nodo puede servir una web modificada y capturar la
   contraseña maestra de quien entre por él. El sello personal ayuda contra una copia en otro dominio, no contra
   el propio nodo. Es el riesgo más serio para usuarios. Para importes relevantes: nodo propio.
2. **Una versión defectuosa del root no tiene vuelta atrás**, ni hay plazo entre aprobar y aplicar. Con el stake
   concentrado, una sola firma cambia todas las reglas al instante.
3. **El stake está concentrado.** Todas las garantías de «más de 2/3» equivalen hoy a una wallet.
4. **Los límites de tráfico son por dirección de origen.** Detrás de un proxy todas las peticiones parecen venir
   del mismo sitio (hay que configurarlo aparte), y un atacante con muchas direcciones los esquiva. Frenan el
   abuso casual, no un ataque distribuido.
5. **Los mensajes entre nodos no van autenticados** más allá de las firmas de su contenido. Un par aceptado puede
   enviar basura que cuesta verificar.
6. **Doble propuesta sin penalizar** y sin prueba real de doble firma entre nodos en marcha.
7. **Un nodo puede ocupar los 100 huecos de stake de otro** (apartado 2).
8. **Lo retirado sigue en la cadena** ([0024](0024-retirada-de-contenido.md)).
9. **Suplantación entre apps:** una app puede copiar el título y el icono de otra. La ventana de firma muestra
   siempre el identificador; no hay verificación de apps.
10. **Todo el estado en memoria** y re-ejecución completa al arrancar: una cadena grande es, por sí misma, una
    forma de dejar fuera a nodos modestos.

## Alternativas descartadas

- **Liberar las retiradas automáticamente**, como antes. Obliga a una estructura común ordenada por fecha; que
  cada cual recoja lo suyo es más simple y no se puede atacar.
- **Aplicar la penalización al stake en espera en el momento.** Exige recorrer las colas de todos.
- **Lista de pares cerrada** (solo validadores). Impediría que un nodo nuevo se una sin permiso.
- **Prueba de trabajo o pago por petición de lectura.** Rompe que leer sea libre
  ([0004](0004-lecturas-gratis-escrituras-firmadas.md)).

## Consecuencias

- Ninguna estructura del root crece ya sin límite por acción de un tercero: o es propia de cada wallet, o va por
  tramos, o tiene tope.
- Retirar stake tiene ahora dos pasos (pedir y, pasado el plazo, recoger). La web muestra el botón cuando hay
  algo disponible.
- Los cambios del root se aplican a una red existente por votación, sin reiniciarla; los del nodo (pares,
  límites, memoria de votos) exigen actualizar el software de cada nodo.
- Probado en `test/root.js`: colas por wallet, espera, penalización diferida, mínimos, tramos de caducidad,
  mantenimiento acotado y memoria de votos tras un reinicio. La verificación de pares y los límites de tráfico se
  ejercitan en la red de cinco nodos, pero no tienen una prueba de ataque específica.

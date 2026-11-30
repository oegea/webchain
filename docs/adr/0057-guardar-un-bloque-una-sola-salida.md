# 0057 · Guardar un bloque: una sola salida si no se puede, y limpiar y podar fuera

Fecha: 2026-12-01 · Estado: aceptada (pendiente de su ronda de ataque)

## Contexto

La ronda 34 provocó fallos de escritura con un disco lleno de verdad. Guardar un bloque eran varios pasos seguidos
dentro de una función: aplicar el estado, añadir la línea al libro, actualizar índices, pasar zips a disco y, si el
bloque traía una orden de borrado, reescribir el libro entero para limpiarlo. Cualquiera podía lanzar. Y quien la
llamaba decidía qué hacer con el fallo: el camino que atiende mensajes de otros nodos envolvía todo en «mensaje mal
formado: se ignora». Resultado, demostrado con el programa sin tocar:

- el consenso no llegaba a pasar de altura y volvía a confirmar el mismo bloque con el mensaje siguiente: la línea
  quedaba dos veces en el libro, el turno de proponer de ese nodo dejaba de coincidir con el de la red, el nodo
  seguía en marcha sin firmar y sin avisar, y al reiniciar no arrancaba («el bloque no encadena»);
- una limpieza fallida mientras el nodo se ponía al día no se reintentaba: el contenido que los stakers ordenaron
  borrar seguía en su fichero y lo servía a otros nodos.

Es anterior a la poda y está en el programa publicado. No lo provoca un atacante: lo dispara la falta de sitio. Pero
el caso más probable es justo una orden de borrado —limpiar exige una copia entera del libro y llega a todos los
nodos en el mismo bloque—, que es cuando menos se puede fallar.

## Decisión

1. **Guardar un bloque tiene una sola salida si falla: el nodo se detiene.** `commit` envuelve todo el guardado
   (`store`); cualquier fallo termina en `halt`, que lo dice («NODO DETENIDO: no se ha podido guardar el bloque N…»)
   y sale. No sube a quien llamó: ya no hay un «quien llamó» que pueda decidir otra cosa. Al arrancar, el nodo se
   rehace desde su libro. Sale con código 1: el lanzador no lo relanza en bucle contra un disco lleno.
2. **El libro antes que el estado.** Primero se añade la línea; solo después cambia el estado en memoria. Si la
   línea no se puede escribir, no ha cambiado nada. La línea se escribe entera o lanza (`Book.append` insiste ante
   una escritura corta); una última línea a medias se descarta al volver a cargar.
3. **Limpiar un borrado y podar no son parte de guardar.** Reescriben el fichero entero y pueden fallar sin que el
   bloque valga menos.
   - *Borrado ordenado:* es una obligación. La orden se apunta como pendiente y se intenta; si falla, sigue apuntada
     y se reintenta cada minuto y al arrancar (la orden está en el libro: al cargar se vuelven a apuntar todas). El
     nodo avisa. Desde que el bloque se confirma, el contenido ya no está en el estado ni lo sirve la API.
   - *Poda:* es ahorro. Si falla, se reintenta en la siguiente pasada.
4. **Un fallo del sistema al atender un mensaje del consenso no es un mensaje mal formado:** detiene el nodo por la
   misma salida.
5. Una reescritura que falla no deja su temporal, y un temporal huérfano de un apagón se retira al cargar.

## Alternativas descartadas

- **Reintentar el guardado en el sitio.** Tras un fallo a medias el proceso no sabe qué pasos se hicieron; repetirlos
  es lo que duplicaba la línea.
- **Deshacer el estado en memoria si falla el libro.** Es un segundo camino (hacer / deshacer) que hay que mantener
  igual que el primero; parar y rehacer desde el libro usa el camino de siempre, el de arrancar.
- **Detener el nodo también si no puede limpiar un borrado.** Con el disco lleno tampoco podría limpiarlo al
  arrancar: se quedaría parado sin haber borrado nada. En marcha, al menos deja de servirlo por la API y lo limpia en
  cuanto hay sitio.
- **Reservar sitio de antemano.** Un número, y no garantiza nada contra lo que escriba otro proceso.

## Límites conocidos

- **Con el disco lleno, el contenido de una orden de borrado sigue en el fichero de ese nodo hasta que haya sitio**,
  y hasta entonces ese nodo lo entrega a quien le pida esos bloques para sincronizar (quien los recibe sí lo limpia
  al recibir la orden). No se puede quitar de un fichero que no se puede reescribir. El aviso sale en el registro
  del nodo; nadie más se entera.
- Si a más de un tercio del stake le falta sitio a la vez, la red se para hasta que lo tengan. Ahora se detienen
  diciéndolo y vuelven a arrancar; antes quedaban sin poder arrancar.
- `halt` se llama también al cargar el libro si algo de ese guardado falla (pasar un zip a disco): el nodo no arranca
  y dice por qué.

## Pruebas

`test/disco.js` (en `npm test`), con dos nodos reales y un fallo de escritura inyectado sin tocar el programa: una
orden de borrado que no se puede limpiar no detiene el nodo ni se pierde, y se cumple al reintentar sin reiniciar y
también al arrancar; un bloque que no se puede guardar detiene el nodo con su aviso, deja el libro intacto y, con
sitio, el nodo vuelve y alcanza a la red. La ronda 34 lo demostró además con una imagen de disco llena de verdad y
con una red de cuatro validadores.

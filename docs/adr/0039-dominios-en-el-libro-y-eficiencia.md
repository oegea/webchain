# 0039 · Dominios comprobados en el libro, nodos que no sirven de trampolín y menos memoria

**Estado:** vigente. Sigue a [0038](0038-revisiones-independientes.md); cambia la verificación de [0030](0030-https-dominio-verificado-aislamiento.md).

## Contexto

De las revisiones de 0038 quedaban tres puntos de seguridad en el servidor del nodo (peticiones a direcciones
arbitrarias, mensajes grandes sin límite por origen, consultas DNS a demanda) y la lista de mejoras de velocidad y
eficiencia sin riesgo para el consenso. El autor pidió, además, una forma concreta de resolver las consultas DNS:
que la comprobación de un dominio tenga una comisión mínima para el nodo que la hace, que quede en el registro
(«compruebo el TXT a esta hora y me da esto») y que la hagan dos nodos, para que uno solo no pueda falsearla. Y
que los nodos no puedan usarse para atacar redes ni generar tráfico ilegítimo.

## Decisión

### 1 · La titularidad de un dominio consta en el libro

Antes, cada nodo consultaba el DNS por su cuenta al servir un dominio, y cualquiera podía forzarle a consultar el
de cualquier dominio. Ahora:

- `domain_check { domain, wallet? }`: quien quiere que se compruebe una reclamación paga `domainCheckFee` (0,1
  por defecto). Por defecto, la propia; también la de otra wallet, que es como se impugna.
- `domain_attest { domain, wallet, ok, seen }`: cada nodo validador consulta el registro TXT y anota, con su firma,
  si señala a esa wallet y qué vio exactamente. Solo puede hacerlo un nodo que valida y que ha propuesto algún
  bloque.
- Con **dos nodos de acuerdo** se decide (uno, si la red solo tiene uno): comprobada (`domok:`) o no. La comisión
  se reparte entre los que respondieron; si nadie responde en una hora, se puede pedir otra y la anterior se
  devuelve.
- El dominio se sirve según lo que consta en el libro: igual en todos los nodos y sin consultar el DNS al servir.
- Una reclamación comprobada lo sigue estando hasta que alguien paga otra comprobación y dos nodos dicen que no.

Los nodos solo consultan el DNS del TXT cuando hay una comprobación pagada, en fila y como mucho una vez cada diez
segundos por dominio. La wallet del nodo necesita algo de saldo para anotar su respuesta.

Límite: dos nodos deshonestos de acuerdo pueden dar por buena una reclamación falsa. Sus respuestas quedan a la
vista, con lo que dijeron ver, y cualquiera puede impugnarla.

### 2 · Un nodo no es un trampolín

- Solo comprueba como par una dirección de internet: nunca la propia máquina, redes privadas, enlace local ni
  metadatos de nube (salvo que él mismo sea local, como en pruebas). Cada dirección, una vez cada diez minutos, y
  con un cupo por minuto.
- No sigue redirecciones y acota el tamaño de lo que lee.
- Los mensajes entre nodos tienen un cupo de bytes por origen; sin tamaño declarado solo cabe uno pequeño.

### 3 · Menos memoria

- `blocks.jsonl` deja de estar en memoria: se guarda dónde empieza cada línea y se lee del fichero cuando hace
  falta (`src/book.js`). Era la mitad del consumo.
- El zip de cada app se guarda en disco por su huella; en memoria quedan su lógica y, con un tope, los ficheros de
  las apps que se están visitando.
- La limpieza de un borrado reescribe el fichero en una sola pasada; los borrados hallados al cargar se limpian
  juntos al terminar.

### 4 · Más velocidad

- Las operaciones que llegan juntas entran en el mismo bloque.
- Los ficheros se sirven comprimidos y con huella (ETag): lo que el navegador ya tiene no se reenvía.
- Índices para los movimientos de una operación y de un bloque; el libro se pagina sin construir listas.
- La firma comprobada al admitir una operación no se repite al ejecutarla; al sincronizar se reintenta si la
  conexión caducó; comprobar una copia con huecos parte de una copia del estado.

## Aplazado

Dejar de compilar la lógica en cada operación (la mejora mayor de velocidad, con riesgo para el consenso), arrancar
desde una instantánea del estado, guardar las firmas una sola vez, difundir por huellas entre nodos, y ordenar las
claves del estado para listar sin recorrerlo.

## Consecuencias

- `?fresh=1` deja de existir en la consulta de un dominio; la orden `webchain domain check` pide la comprobación
  y `webchain domain status` la muestra.
- Quien opera un nodo validador debe mantener algo de saldo en la wallet del nodo.
- Un dominio alquilado no funciona hasta que dos nodos lo comprueban (segundos, si el registro ya está en el DNS).

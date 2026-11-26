# 0015 · Red entre nodos por HTTP, sincronización por re-ejecución y cadena en un fichero

**Estado:** vigente, con deuda conocida. Son las decisiones más provisionales del proyecto.

## Contexto

Había que pasar de un nodo a varios con el menor número de piezas nuevas, y poder probar una red completa en una
sola máquina («te pediré que valides la app end2end levantando varios nodos en local»).

## Decisión

### Red entre nodos

Todo va por HTTP, en el mismo puerto que sirve la web:

| Ruta | Para qué |
| --- | --- |
| `GET /_/p2p/genesis` | Un nodo nuevo obtiene el génesis |
| `POST /_/p2p/hello` | Presentarse y recibir la lista de pares y la altura del otro |
| `POST /_/p2p/msg` | Entregar una operación o un mensaje de consenso |
| `GET /_/p2p/blocks?from=N` | Pedir bloques a partir de una altura |

- **Descubrimiento**: cada nodo conoce al menos a uno (el que usó para unirse). Cada pocos segundos se presenta
  a sus pares y aprende los que ellos conocen.
- **Difusión**: una operación o un mensaje nuevo se reenvía a todos los pares; los ya vistos se descartan.
- **Sin garantía de entrega**: el consenso reenvía sus propios mensajes cada segundo mientras hay actividad, y
  el latido periódico detecta si otro nodo va por delante.

### Unirse y sincronizar

`webchain join <url>` descarga el génesis y crea la clave del nodo. Al arrancar, pide los bloques que le faltan
y, para cada uno:

1. comprueba que encadena con el anterior;
2. comprueba que lo firma más de 2/3 del stake **del conjunto de validadores que él mismo ha calculado** hasta
   ahí;
3. **lo re-ejecuta** y compara la huella del resultado.

No se fía de nadie: reconstruye todo el estado ejecutando la cadena desde el principio.

### Persistencia

- Cada nodo guarda `blocks.jsonl`: una línea por bloque con sus firmas.
- **El estado no se guarda**: al arrancar se re-ejecuta la cadena completa.
- Los `.zip` de las apps viajan dentro de las operaciones que los publican, así que están en ese mismo fichero
  ([0016](0016-publicacion-de-apps.md)).
- El libro y los demás índices se reconstruyen en memoria.

### Configuración de un nodo

Un directorio con `genesis.json`, `node.json` (la clave del nodo), `config.json` (puerto, URL pública y pares) y
`blocks.jsonl`. Al recrear una red sobre un directorio existente se conservan las claves.

## Alternativas descartadas

- **libp2p u otra pila P2P.** Lo correcto a escala; demasiado para ahora ([0001](0001-red-http-first.md)).
- **Base de datos embebida para el estado** (LevelDB, SQLite). Necesaria más adelante. Re-ejecutar es más simple
  y, de paso, comprueba en cada arranque que la ejecución sigue siendo determinista.
- **Instantáneas de estado firmadas** para que un nodo nuevo no re-ejecute todo. Pendiente.

## Consecuencias

- Una red de varios nodos se levanta en local con dos órdenes por nodo, y se inspecciona con `curl`.
- **Deuda, de más a menos urgente:**
  - El descubrimiento no está autenticado: cualquiera puede anunciarse como par, y un nodo enviará mensajes a
    las URLs que le digan.
  - No hay límites de tráfico ni de tamaño de cola por origen.
  - El arranque tarda más cuanto más larga es la cadena, y toda ella vive en memoria.
  - Un cambio en el núcleo que altere el resultado de ejecutar bloques antiguos impide re-ejecutar la cadena
    existente. Durante el desarrollo esto obligó a recrear la red local varias veces. Antes de tener una red
    real hacen falta **versiones del protocolo**: que el núcleo sepa ejecutar cada bloque con las reglas
    vigentes en su altura.
- Probado con cinco nodos: unión, nodo que cae y se pone al día, nodo que se une tarde y reconstruye todo, y
  reinicio desde disco; todos terminan con la misma huella de estado.

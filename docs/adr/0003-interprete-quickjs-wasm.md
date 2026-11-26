# 0003 · La lógica se ejecuta en QuickJS compilado a WebAssembly, con cómputo medido

**Estado:** vigente.

## Contexto

Tras [0002](0002-web-estatica-y-logica-determinista.md) hacía falta un ejecutor para la lógica de los servicios
que cumpliese tres cosas a la vez:

1. **Determinista**: mismas entradas, mismo resultado y mismo coste en cualquier nodo.
2. **Aislado**: el código de un tercero no puede tocar nada del nodo. Se insistió en que «es importante que esta
   lógica se ejecute muy aislada para evitar maliciosos».
3. **Sencillo de usar**: quien escribe una app no debería aprender un lenguaje de contratos.

## Decisión

La lógica se escribe en JavaScript y se ejecuta dentro de **QuickJS compilado a WebAssembly** (paquete
`quickjs-emscripten`). Implementación en `src/vm.js`.

### Qué ve la lógica

Nada salvo lo que el núcleo le pasa:

| Disponible | Qué es |
| --- | --- |
| `db.get/set/del(clave)` | Su almacén (y solo los almacenes a los que está adscrita) |
| `ctx.sender`, `ctx.value`, `ctx.owner` | Quién firma, pago adjunto y titular del servicio |
| `ctx.time`, `ctx.height`, `ctx.seed`, `ctx.tx` | Hora y altura del bloque, semilla y huella de la operación |
| `fail(mensaje)` | Rechaza la operación |
| `emit(tipo, datos)` | Deja constancia pública en el recibo |
| `pay(destino, importe)`, `balanceOf(cuenta)` | Pagos desde el saldo del servicio ([0012](0012-pagos-en-apps.md)) |

No existen `require`, `process`, `fetch`, temporizadores ni `WebAssembly`. Hay una prueba que lo comprueba.

### Determinismo

- `Date` se sustituye: sin argumentos devuelve la hora del bloque. `Date.now()` también.
- `Math.random` se sustituye por un generador sembrado con `ctx.seed` (derivada del bloque anterior y de la
  operación). Es previsible para quien propone el bloque: **no vale para sorteos con dinero**.
- No se admite lógica asíncrona (una función que devuelva una promesa se rechaza).

### Cómputo medido («gas»)

Cada operación tiene un límite de cómputo (ajuste `gasLimit`). Se cuenta:

- 5 unidades por cada acceso al almacén;
- 1 unidad por cada byte escrito (clave + valor) y por cada byte de evento;
- 200 unidades por cada pago;
- 10 unidades por cada tramo de CPU: el intérprete llama a un manejador de interrupción cada cierto número de
  operaciones internas, y ese manejador suma y corta al superar el límite.

El corte por interrupción no se puede capturar con `try/catch`. Además hay límite de memoria (32 MB) y de pila.
Las pruebas cubren bucle infinito, bucle infinito dentro de `try/catch`, bomba de memoria y recursión infinita.

### Operaciones públicas

Las operaciones invocables son las `export function` del fichero. Las que empiezan por `_` solo las puede llamar
el núcleo (génesis y mantenimiento del root). El nombre de operación de una transacción debe empezar por letra
minúscula, así que una `_operación` ni siquiera entra en un bloque.

### Varias fuentes

La lógica puede ser `logic.js` o varios ficheros en `logic/`, que el nodo une por orden alfabético antes de
ejecutar. Se añadió porque la lógica del root en un solo fichero era difícil de leer e iterar.

## Alternativas descartadas

- **Contenedores o microVMs.** Ver [0002](0002-web-estatica-y-logica-determinista.md).
- **`vm` de Node o `isolated-vm`.** No son deterministas entre versiones de V8 ni permiten contar instrucciones
  de forma reproducible, y `vm` no es una frontera de seguridad.
- **Exigir WebAssembly directamente** (Rust, Go, AssemblyScript). Es más eficiente y permite contar instrucciones
  con exactitud, pero obliga a una cadena de compilación. Queda como ampliación: el mismo núcleo podría aceptar
  un `.wasm`.
- **Un lenguaje de contratos propio.** Contradice la sencillez.

## Consecuencias

- Escribir la lógica de una app es escribir funciones JavaScript normales. El mismo intérprete puede ejecutarse
  en el navegador para simular una operación antes de enviarla (no está hecho).
- **Deuda conocida:** el recuento por interrupción es de grano grueso (un tramo equivale a muchas operaciones
  internas) y depende de la versión exacta de QuickJS. Todos los nodos deben ejecutar la misma versión del
  paquete; un cambio de versión es un cambio de consenso. Hoy se comprueba que el recuento es idéntico entre
  ejecuciones y entre procesos de una misma máquina, no entre arquitecturas distintas.
- Una única llamada nativa muy cara (por ejemplo, una expresión regular patológica) podría consumir tiempo sin
  pasar por el contador. La memoria está acotada, pero conviene revisarlo antes de abrir la red.
- Se crea un intérprete nuevo por operación (milisegundos). Suficiente para ahora; limita el rendimiento a
  unas decenas o cientos de operaciones por segundo.

# 0002 · Web estática en el navegador + lógica determinista en los validadores

**Estado:** vigente. Sustituye al diseño inicial (un contenedor por petición), que llegó a implementarse.

## Contexto

### El diseño inicial

La idea de partida era: un servicio es un `.zip` con un ejecutable que escucha en el puerto 80; por cada petición
HTTP el nodo arranca un entorno muy aislado, le entrega la petición, recoge la respuesta y lo apaga. Se pagaba
por lo que ocupa el zip y por el tiempo de proceso de cada petición. Daba igual el lenguaje (JavaScript, Python,
binario compilado).

Se implementó tal cual: un contenedor Docker por petición, sin red, con disco de solo lectura, 64 MB de memoria,
sin privilegios y con corte a 1 segundo. Un proceso auxiliar dentro del contenedor arrancaba el servicio, esperaba
a que escuchase en el puerto 80, le pasaba la petición y devolvía la respuesta. Funcionó con un servicio en
Node, otro en Python y uno malicioso (que quedó cortado y cobrado).

### Por qué no bastaba

Al analizarlo salieron cuatro problemas, los dos primeros graves:

1. **La ejecución no era verificable.** Un proceso arbitrario no es determinista: ve el reloj, el azar, los
   hilos, la arquitectura de la máquina. Otro validador no puede repetir la ejecución y comprobar que da lo
   mismo. El nodo que atendía podía mentir en la respuesta, en el tiempo cobrado y en lo que escribía.
2. **Las peticiones se podían inventar.** Si un nodo cobra por petición servida, puede fabricar peticiones a un
   servicio para cobrarle; y cualquiera puede vaciar el saldo de un servicio ajeno a base de tráfico.
3. **Arranque en frío.** Un contenedor por petición tardaba unos 300 ms de proceso y hasta 0,8 s de latencia
   total. Con un límite de 1 s iba justo.
4. **Aislamiento.** Un contenedor comparte núcleo con el nodo, y Docker tiene historial de fugas. Aislar binarios
   arbitrarios con garantías exige microVMs, que es mucha más complejidad.

Se barajó parchear (N nodos ejecutan y se compara el resultado; peticiones firmadas; asignar el nodo al azar),
pero la propuesta que lo resolvió fue otra: **que lo que ve el usuario se ejecute en su propio navegador** y que
los nodos solo ejecuten las escrituras.

## Decisión

Un servicio (app) es un `.zip` con dos partes, ambas opcionales:

- **Web estática** (`index.html` y sus ficheros). El nodo la entrega tal cual y **se ejecuta en el navegador del
  visitante**. Leer datos es una llamada a la API del nodo.
- **Lógica** (`logic.js`, o varios ficheros en `logic/`). Cada `export function` es una operación. Cuando llega
  una operación firmada, **todos los validadores** ejecutan esa función con las mismas entradas (el estado del
  almacén, los datos de la operación, quién firma, y la hora y altura del bloque) y deben obtener exactamente el
  mismo resultado. Si la función lanza un error, no se escribe nada.

La lógica debe ser determinista: no ve reloj real, azar real ni red. Ver [0003](0003-interprete-quickjs-wasm.md).

## Alternativas descartadas

- **Mantener Docker y verificar por comparación** («si los validadores no coinciden, se deniega; con X
  denegaciones, lista negra»). Es un mecanismo real (lo usa Hyperledger Fabric), pero:
  - si la lógica puede legítimamente dar resultados distintos, no se puede saber si discrepa un validador
    tramposo o la propia lógica, y entonces no se le puede penalizar, que es lo que sostiene el proof of stake;
  - una lógica maliciosa puede discrepar a propósito para dividir a los validadores;
  - una lista negra automática es un arma: quien encuentre una entrada que hace discrepar a un servicio puede
    tumbarlo.

  Se conserva la comparación como **red de seguridad** (un validador que obtiene otro resultado no vota el
  bloque), no como permiso para ser no determinista.
- **Registro «tonto»**: el almacén acepta cualquier registro firmado y las reglas las aplica el navegador al leer.
  Es lo más simple, pero no permite hacer cumplir reglas en la red (por ejemplo, que nadie envíe tokens que no
  tiene), y el propio servicio root las necesita.
- **WebAssembly para la interfaz.** No hace falta: la interfaz puede ser una web normal. WebAssembly solo se
  necesita donde los validadores ejecutan.

## Consecuencias

A favor:

- Desaparece Docker del nodo: sin arranques en frío, sin límite de 1 s, sin fugas de contenedor. El navegador es
  el sandbox de la interfaz.
- Servir ficheros no genera cobro, así que no hay peticiones que inventar ni saldos que vaciar.
- Lo que se ejecuta en los validadores es repetible y, por tanto, auditable.

En contra:

- Se pierde el contrato «cualquier binario en el puerto 80». La lógica se escribe en JavaScript (o, más
  adelante, en cualquier cosa que compile a WebAssembly).
- No hay código de servidor por visitante: ni renderizado en servidor ni respuestas calculadas para clientes que
  no sean un navegador.
- El navegador descarga los datos y calcula él. Para almacenes grandes harán falta lecturas por rangos.
- Un servicio no puede guardar secretos (su código y sus datos son públicos) ni llamar a servicios de fuera.
  Las llamadas al exterior quedaron fuera a propósito: cada validador haría la llamada (N correos, N cobros) y
  la respuesta no sería verificable. Si se añaden, será como operación explícita donde los validadores comparan
  la respuesta.

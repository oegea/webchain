# 0006 · Las reglas de la red son un servicio más (root); el núcleo es mínimo

**Estado:** vigente.

## Contexto

Una idea central del proyecto: «que el propio sistema principal para cobrar el token, dar recompensas, validar
nuevos bloques, etc., pueda ser un servicio root per se, de forma que cuando saquemos un update de la propia red
empujemos una nueva versión a la red». La analogía era la de un cargador de arranque que da paso a un sistema
operativo.

Hay precedentes: en Polkadot/Substrate la lógica de la cadena es un binario guardado en la propia cadena, y en
Internet Computer la red se actualiza por votación.

## Decisión

Separar dos capas:

### El núcleo (`src/`), que no cambia sin actualizar el software de los nodos

Lo mínimo que no puede vivir dentro de un servicio:

- firmas y formato de operaciones y bloques;
- el intérprete y el recuento de cómputo;
- el consenso;
- el cobro de la comisión (para que no dependa de una lógica que podría fallar o quedarse sin cómputo);
- la emisión del rendimiento del stake;
- la comprobación de los `.zip` adjuntos;
- el servidor HTTP y la red entre nodos.

### El servicio root (`root/`), que es un servicio como cualquier otro

- Su **lógica** (`root/logic/`) lleva saldos, stake, nombres, registro de servicios y almacenes, ajustes de la
  red y gobierno. Se ejecuta en el mismo intérprete que cualquier app.
- Su **web** es lo que se ve al entrar a un nodo.
- Se actualiza publicando una versión nueva, que todos los nodos pasan a ejecutar a la vez
  ([0007](0007-gobierno-por-stake.md)).

### El contrato entre ambos

El núcleo le da al root un único privilegio: **leer y escribir ciertas claves de su almacén**, cuyo significado
conocen los dos.

| Clave en el almacén `root` | Qué es | Quién la usa |
| --- | --- | --- |
| `bal:<cuenta>` | Saldo de una wallet o de un servicio | Núcleo (comisiones, rendimiento, pagos) y root |
| `params` | Ajustes de la red | Núcleo (precios, límites) y root |
| `validators` | Stake total de cada nodo | Núcleo (conjunto de validadores) |
| `stakers:<nodo>` | Quién puso cuánto en cada nodo | Núcleo (reparto del rendimiento) |
| `svc:<id>` | Registro de un servicio (titular, huella del código, almacenes) | Núcleo (qué código ejecutar y servir) |
| `name:<nombre>` | Un nombre de servicio | Nodo (enrutado) |
| `supply`, `burned`, `token` | Suministro, destruido y datos del token | Núcleo y nodo |

El núcleo llama a dos operaciones internas del root: `_genesis` al crear la red y `_tick` al inicio de cada
bloque (mantenimiento: renovación de nombres). Si `_tick` falla, se ignora y la red sigue.

Los ajustes tienen valores por defecto y límites definidos en `src/params.js`. Si lo guardado en `params` no es
un entero dentro de sus límites, el núcleo usa el valor por defecto: un root defectuoso no puede dejar a la red
con precios absurdos. Y si el conjunto de validadores quedase vacío, el núcleo conserva el anterior.

## Alternativas descartadas

- **Todo en el núcleo.** Más sencillo y rápido, pero cada cambio de reglas exige que todos los operadores
  actualicen su software a la vez: un fork coordinado.
- **Todo en el root, incluido el cobro de comisiones.** Más elegante, pero si la lógica del root falla o agota
  su cómputo, la red no podría ni cobrar ni avanzar.

## Consecuencias

- Cambiar una regla (cómo se alquila un nombre, qué se puede proponer) es publicar una versión del root, sin
  tocar los nodos.
- El contrato de claves es una interfaz que hay que respetar: una versión del root que cambie el significado de
  `bal:` o `validators` rompe la red.
- **Deuda:** no hay vuelta atrás automática. Si se aprueba una versión del root defectuosa, hoy la única salida
  es que los operadores actualicen el software del nodo. Ver [0018](0018-riesgos-y-deuda.md).
- El root recorre algunos registros completos (por ejemplo, el mapa de validadores). Vale mientras el número de
  validadores sea pequeño.

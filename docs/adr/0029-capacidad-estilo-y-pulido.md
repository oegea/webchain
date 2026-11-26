# 0029 · Cuánto aguanta la red, cómo se escriben las páginas técnicas y un ritmo visual único

**Estado:** vigente.

## Contexto

Tres observaciones del autor tras usar la red:

- «¿Cuántas operaciones puede llegar a gestionar esta red? Molaría que fuese rápida y capaz, salvando las
  distancias, como Solana.»
- «No me gusta el estilo con que escribes lo de desarrollo: es poco explicativo. En legal me pasa lo mismo. Es un
  estilo sintetizador que está bien para personas neófitas, pero en páginas técnicas conviene ser específico y
  explicativo.»
- «La UI a ratos está poco pulida: cosas que deberían estar alineadas y no lo están, los márgenes… En el texto
  legal el texto salta de línea sin llegar al final, pero las tablas o el aviso de la distribución sí llegan de
  punta a punta. Queda raro.» Y, en concreto, las tarjetas de los validadores.

## Capacidad: lo medido

`npm run bench` (`test/bench.js`) levanta cuatro validadores reales en una sola máquina y los carga. En un
portátil (Apple M1 Pro, 8 núcleos), con los cuatro nodos compartiendo procesador:

| Medida | Resultado |
| --- | --- |
| Transferencias confirmadas | ≈ 175 por segundo |
| Escrituras en una app | ≈ 170 por segundo |
| Cadencia bajo carga | un bloque cada 0,3–0,45 s, con 60–100 operaciones |
| Una operación suelta, red en reposo | definitiva en ≈ 0,02 s (misma máquina) |
| Lecturas | ≈ 16.700 por segundo entre los cuatro nodos |
| Núcleo aislado, transferencias | ≈ 450 por segundo y núcleo (2,2 ms cada una) |
| Núcleo aislado, escrituras de app | ≈ 1.770 por segundo y núcleo (0,56 ms cada una) |

Lectura de esos números:

- **Las lecturas no pasan por el consenso** y escalan añadiendo nodos. Para servir webs, que es para lo que nace
  la red, es la cifra que más importa.
- **La finalidad es inmediata**: una operación confirmada no se revierte. No hay que esperar varios bloques.
- **Las escrituras están limitadas por el proceso, no por la red.** Cada validador ejecuta cada operación en un
  intérprete nuevo. Una transferencia tarda cuatro veces más que una escritura de app porque pasa por la lógica
  del root, que es grande y se analiza entera en cada llamada.
- En máquinas separadas (un nodo por máquina) cabe esperar del orden de 250–300 transferencias por segundo, a
  cambio de la latencia de red entre ellas, que aquí es cero. **No se ha medido en una red distribuida.**

### Frente a Solana

Salvando las distancias, que son muchas: Solana procesa miles de operaciones por segundo porque ejecuta en
paralelo las que no tocan los mismos datos, compila los programas a código nativo y exige a los validadores
máquinas de centro de datos. Esta red ejecuta en serie, interpreta JavaScript y cabe en un servidor modesto.
Está un orden de magnitud por debajo en escrituras, y lo está por elecciones deliberadas de simplicidad
([0003](0003-interprete-quickjs-wasm.md)).

### Qué subiría la cifra, por orden de rendimiento por esfuerzo

1. **No analizar el código en cada operación.** Compilar la lógica de cada servicio una vez y reutilizar el
   resultado. Solo en el root, las transferencias pasarían de 2,2 ms a algo cercano a 0,5 ms. Cambia el recuento
   de cómputo, así que exige una versión del protocolo ([0018](0018-riesgos-y-deuda.md), punto 9).
2. **Bloques más grandes.** El máximo es de 100 operaciones. Subirlo reparte mejor el coste fijo del consenso por
   bloque, a costa de algo de latencia.
3. **Ejecución en paralelo** de las operaciones que tocan almacenes distintos. Es lo que da el salto de verdad, y
   lo más delicado: todos los nodos deben repartir el trabajo exactamente igual.
4. **Estado en disco** en lugar de en memoria, para que el tamaño de la red no dependa de la RAM.

No se ha hecho ninguna en esta ronda: las cuatro tocan lo que todos los nodos deben calcular idéntico, y no
conviene mezclarlas con cambios de interfaz. Queda la medición reproducible para saber de dónde se parte.

### Límites por origen ajustables

Los topes de tráfico por dirección de origen ([0026](0026-endurecimiento.md)) hacían imposible medir desde una
sola máquina, y son una decisión de cada operador. Ahora se pueden ajustar en `config.json` (`"rate"`).

## Estilo de escritura: dos registros

Hasta ahora toda la web usaba el mismo registro: frases cortas, lo mínimo. Se mantiene donde alguien llega sin
saber nada (portada, wallets, ayuda, diálogos). En las **páginas técnicas y legales** se adopta otro:

- cada párrafo explica **qué** ocurre, **por qué** es así y **qué consecuencia práctica** tiene;
- se dan los detalles concretos (valores, límites, qué devuelve cada función, qué pasa cuando falla);
- se reconocen los límites en el mismo sitio donde se explica la ventaja;
- nada de listas telegráficas donde hace falta un razonamiento.

Se reescribieron con ese criterio la guía de desarrollo (≈ 140 textos) y el texto legal (≈ 65), en español, y
después se tradujeron de nuevo a los otros doce idiomas. El texto legal gana cinco párrafos: el propósito no
lucrativo, la objeción del rendimiento del stake, el alcance de la exención por gratuidad, la cesión del
gobierno como hecho comprobable y una advertencia sobre la madurez de la red.

## Pulido visual

### Un ritmo vertical único

Cada componente traía su propio margen, y dos bloques seguidos quedaban pegados o desiguales según cuáles
fueran. Ahora hay una regla: entre dos bloques de una página hay siempre la misma separación (`--gap`), y dentro
de una rejilla las tarjetas no llevan margen propio.

Eso era, en concreto, el fallo de las tarjetas de validadores: una regla general («una tarjeta tras otra lleva
margen superior») desplazaba todas menos la primera dentro de la rejilla.

### Páginas de lectura

La guía, el texto legal, la ayuda, la página técnica y «Acerca de» comparten una disposición: **una sola columna
de 760 px** para todo —texto, tablas, avisos y código—, de modo que nada sobresale, y el índice de apartados a
la derecha, fijo mientras se lee. En pantallas estrechas el índice vuelve arriba.

## Alternativas descartadas

- **Optimizar el intérprete ahora.** Explicado arriba.
- **Publicar una cifra teórica** en lugar de una medida. Es lo habitual y no dice nada.
- **Un solo registro, más largo, en toda la web.** Quien llega nuevo no debe leer tres párrafos para enviar
  tokens.
- **Limitar el ancho solo del texto** (lo que había). Deja tablas y avisos a otro ancho.
- **Centrar la columna de lectura.** El contenido saltaría de sitio al pasar de una página normal a una de
  lectura.

## Consecuencias

- Hay una cifra de capacidad, reproducible, y un orden claro de qué mejorar.
- La guía y el texto legal son bastante más largos. Mantenerlos al día en trece idiomas cuesta más.
- Las traducciones siguen siendo automáticas y sin revisión nativa ([0027](0027-trece-idiomas.md)); en el texto
  legal prevalece el español.
- La medición es de una máquina. Antes de prometer una cifra a nadie hay que repetirla con nodos en redes
  distintas.

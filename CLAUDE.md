# webchain · guía de trabajo

Red PoS (consenso estilo Tendermint) que aloja apps web y se gobierna por stake. Node.js ≥ 22.7, ESM.

## Antes de tocar nada: lee esto

- **`docs/seguridad-lecciones.md`** — treinta y siete rondas de ataque independiente: qué falló, por qué se pudo abusar y cómo
  puede repetirse. Es de lectura obligada antes de cambiar núcleo, nodo, sandbox o reglas. Si un cambio se parece a
  algo de ese documento, el fallo ya está descrito ahí.
- **`COMO_PROBAR_SEGURIDAD.md`** — el método: rondas de ataque independiente hasta que salen limpias, cómo se
  redacta el encargo, qué se considera grave y qué se hace con cada hallazgo.
- **`PENDIENTES.md`** — lo detectado y no hecho, repartido por gravedad: `PENDIENTES_URGENTE.md` (alterar o perder
  datos, penalizar a inocentes, tumbar o ralentizar mucho un nodo), `PENDIENTES_MEDIO.md`, `PENDIENTES_LEVE.md` y
  `PENDIENTES_RESUELTO.md`. Si detectas algo y no lo arreglas, va al de su gravedad. Lo que una ronda encuentre
  fuera de lo que se está cerrando se anota ahí y no retiene la publicación de lo que sí se ha demostrado seguro.
- **`docs/adr/`** — una decisión por documento, con contexto, alternativas descartadas y límites conocidos. Toda
  decisión nueva lleva su ADR; si corrige una anterior, se añade una sección «Revisión» a la anterior.

## Regla principal: arreglos de raíz, no ajustes

Un fallo es un síntoma. Antes de arreglarlo hay que decidir, **por escrito** (en el ADR o en el mensaje del commit):

1. **¿Cuál es la causa de fondo?** ¿Es un caso suelto, o un problema de diseño que produce una familia de casos?
2. **¿El arreglo es un número?** Subir un límite, añadir un tope, ajustar un parámetro o tapar el campo señalado es
   sospechoso por definición. En las rondas 4–10, cada arreglo así lo rompió la ronda siguiente; los que cambiaron el
   diseño (un registro por aportación, una única puerta de entrada, un único entorno para las apps) aguantaron.
3. **Si es de diseño, se replantea el diseño**, ponderando sus efectos: qué más depende de eso, qué pasa en el uso
   normal más aburrido (un corte de red, un reinicio, un usuario sin saldo, una red grande y una pequeña) y qué
   puerta nueva abre. Un cambio que *relaja* algo (acepta un campo, quita un coste, borra un dato) exige preguntarse
   quién más puede usar ahora esa puerta.
4. **Si el arreglo de fondo es demasiado grande para ahora**, no se disfraza: se deja el fallo documentado como
   límite conocido, con la solución de fondo descrita, y se decide con el autor cuándo se aborda. Una mitigación
   temporal se etiqueta como tal en el código y en el ADR.
5. **Un cambio de fondo en una pieza central reabre el riesgo.** Va solo (no mezclado con otros), con su ADR, sus
   pruebas y su propia ronda de ataque antes de darlo por bueno.

Patrones que ya han fallado aquí y no se repiten:

- Poner el control «donde se vio el fallo» en vez de en la frontera por la que entra o sale el dato (éxito **y** error).
- Dos caminos de código para lo mismo (proponer / votar / sincronizar / recargar; hilo / en línea): o uno solo, o una
  prueba que los compara.
- Actuar sobre lo que diga un fichero o un dato ajeno (un PID, un guion servido por la red, una dirección en una
  copia) sin que el destinatario demuestre ser quien se cree.
- Interpretar con manga ancha un dato que va firmado o encadenado (hexadecimal, base64, números como texto) en vez
  de exigirlo en su forma exacta. Y, al añadir una operación gratuita, revisar solo los campos que usa: hay que
  recorrerlos todos.
- Comprobar y luego actuar sobre un nombre compartido (leer un fichero, decidir, borrarlo): otro puede haber
  actuado entre medias. Se crea de forma exclusiva o no se toca. Y toda pieza que toca disco compartido lleva una
  prueba con varios procesos a la vez.
- Dar por supuesta una propiedad de un componente ajeno (que aísla, que limita, que es determinista) sin una prueba
  escrita como ataque.
- Leer de los bytes de un dato una forma (un orden de claves, una posición) que nadie garantiza. Un lector que exige
  una forma solo es correcto si hay un único escritor que la garantiza, o si la exige también quien autentica. Lo que
  se guarda o se reenvía lo escribe el propio nodo tras validarlo, no es una copia de lo recibido; y un lector se
  prueba con el mismo dato escrito de otra manera (otro orden, claves repetidas, escapes, campos de más), no con lo
  que escribe su propio escritor.
- Guardar, reenviar o procesar algo antes de autenticarlo.
- Comprobar una lectura y usar otra. Lo que se comprueba tiene que ser exactamente lo que se usa: dos lecturas de
  algo ajeno (dos peticiones al mismo par, dos lecturas de un fichero compartido) son dos cosas distintas. Y la
  prueba de «rechaza la copia mala» necesita una fuente que mienta distinto cada vez, no una que mienta siempre igual.
- Comprobar un límite después de un trabajo que crece con lo que el límite acota (interpretar megas y luego decir
  «demasiado grande»), o defenderse con un cupo sin haber medido lo que cuesta cada unidad que deja pasar. Lo que
  cuesta **rechazar** se mide igual que lo que cuesta aceptar; y una **respuesta** que el nodo pide es una entrada.
- Afirmar en un documento algo que no tiene una prueba con ese mismo enunciado.
- Listas de cosas de varias personas dentro de un solo registro.
- Pruebas de peor caso con el estado «lleno» pero no «vivo» (nodos que no firman, colas vacías).

## Mapa

| Parte | Dónde |
| --- | --- |
| Núcleo (estado, ejecución de bloques, versiones de protocolo) | `src/kernel.js`, `src/params.js` |
| Sandbox de la lógica y su alojamiento en un hilo | `src/vm.js`, `src/vmhost.js`, `src/vmworker.js` |
| Consenso | `src/consensus.js` |
| Nodo: HTTP, red entre nodos, sincronización, índices | `src/node.js` |
| Frontera de red: lo que llega de fuera se mide sobre sus bytes antes de interpretarlo (ADR 0051) | `src/wire.js` |
| Libro y zips en disco | `src/book.js`, `src/blobs.js` |
| Versión del software, actualización automática, lanzador (`webchain start`) y empaquetado de versiones | `src/version.js`, `src/update.js`, `src/launcher.js`, `src/release.js`, `.github/workflows/publish.yml` |
| Firma, huellas, lectura de JSON externo | `src/crypto.js` |
| Operar el nodo: claves cifradas, escritura de una vez, canal de control (parar sin matar por PID) | `src/keystore.js`, `src/files.js`, `src/control.js` |
| Ledger: app del aparato; en la web, protocolo, USB, instalador y asistente | `ledger/`; `root/ledger*.js`, `root/secp256k1.js` |
| Reglas de la red (servicio «root», corren en el sandbox) | `root/logic/*.js` |
| Web del root y textos en 13 idiomas | `root/*.js`, `root/i18n/` |
| CLI | `bin/webchain.js` |

Las reglas del núcleo que cambian el resultado de un bloque van siempre detrás de una **versión de protocolo**
(`K.PROTOCOL`, `protocolAt`): un bloque antiguo tiene que seguir dando lo mismo.

## Pruebas

- `npm test` — unitarias, instalador del Ledger, órdenes de operador, reglas, peor caso de cómputo, idiomas, frontera de red (peor caso de cada entrada, el ataque de la ronda 21 contra 3 nodos y los servidores de dos caras de la ronda 23) red real de 4 nodos, y la batería del borrado y la poda (`test/acta.js`: libros generados al azar, pasados por nodos reales; `ACTA_SEMILLAS=12` para una pasada larga). **Obligatoria antes de dar
  nada por hecho**: la validación es siempre con varios nodos.
- `npm run test:web` — la web en navegador. No lanzarla a la vez que `npm test`.
- Cada fallo corregido deja una prueba de regresión que reproduce el ataque, y el guion del atacante se vuelve a
  ejecutar contra el arreglo.
- Las pruebas llaman a las cosas por lo que comprueban, en español.

## Seguridad: cómo se trabaja

- Los cambios en núcleo, nodo, sandbox o reglas pasan por una ronda de ataque de un agente independiente, con
  `docs/seguridad-lecciones.md` como mapa. Lo que encuentre se anota allí: qué falló, por qué se pudo abusar, cómo
  puede repetirse.
- No se modifica el código mientras una auditoría está en marcha.
- Los agentes de ataque trabajan en solo lectura, levantan sus propios nodos en puertos y directorios propios, y
  **nunca** matan procesos por patrón (`pkill`, `killall`): solo los PID que lanzaron.
- No se saltan comprobaciones de seguridad del entorno (claves de host de SSH, etc.).

## Convenciones

- Todo en español: código comentado, mensajes, documentación, commits. Commits sin línea de coautoría.
- Todo texto de interfaz existe en los 13 idiomas (`root/i18n/`; `node test/i18n.js` lo comprueba).
- Simplicidad: una transferencia, una condición. Nada coercitivo en manos de la red: avisos, y el usuario decide.
- Estilo explicativo en páginas técnicas y legales; se dice «aportar stake».
- Hay *freeze* de mecanismos nuevos: mientras dure, solo se tocan fallos detectados.

## Límites conocidos

Están en `PENDIENTES.md` y sus ficheros por gravedad, con su arreglo de fondo. La primera versión se cierra sin tocarlos: se empieza con una red
pequeña y se levantan, si hace falta, por versión de protocolo.

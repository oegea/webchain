# Decisiones de arquitectura (ADR)

Cada documento recoge una decisión: en qué contexto se tomó, qué se decidió, qué alternativas se descartaron y
por qué, y qué consecuencias tiene (incluidas las malas). Están en el orden en que fueron apareciendo los problemas.

Un ADR no se reescribe cuando la decisión cambia: se marca como **sustituido** y se enlaza al que lo reemplaza. Así
queda constancia de por qué se probó algo y por qué se abandonó.

| Nº | Decisión | Estado |
| --- | --- | --- |
| [0001](0001-red-http-first.md) | Cada nodo sirve toda la red por HTTP | Vigente |
| [0002](0002-web-estatica-y-logica-determinista.md) | Web estática en el navegador + lógica determinista en los validadores (en lugar de contenedores por petición) | Vigente; sustituye al diseño inicial |
| [0003](0003-interprete-quickjs-wasm.md) | La lógica se ejecuta en QuickJS compilado a WebAssembly, con cómputo medido | Vigente |
| [0004](0004-lecturas-gratis-escrituras-firmadas.md) | Leer es gratis y sin consenso; escribir es una operación firmada | Vigente |
| [0005](0005-consenso-proof-of-stake.md) | Proof of stake con finalidad inmediata (Tendermint) | Vigente |
| [0006](0006-root-como-servicio.md) | Las reglas de la red son un servicio más (root); el núcleo es mínimo | Vigente |
| [0007](0007-gobierno-por-stake.md) | La red se gobierna por votación de stake, sin wallet con poderes | Vigente; sustituye a la wallet root |
| [0008](0008-economia.md) | Token con 6 decimales, comisiones por cómputo, quema y rendimiento por tiempo para quien pone el stake | Vigente |
| [0009](0009-apps-por-ruta-aisladas.md) | Las apps se sirven por ruta y el navegador las aísla | Vigente; sustituye a los subdominios |
| [0010](0010-wallets.md) | Wallets derivadas de 24 palabras, bóveda cifrada en el navegador y copia exportable | Vigente |
| [0011](0011-libro-de-movimientos.md) | Todo movimiento de tokens queda en un libro público que cuadra con el estado | Vigente |
| [0012](0012-pagos-en-apps.md) | Una operación puede llevar un pago adjunto que la lógica de la app ve y reenvía | Vigente |
| [0013](0013-nombres-de-servicio.md) | Nombres alquilados por días con renovación automática | Vigente |
| [0014](0014-errores-e-idiomas.md) | La red devuelve códigos; cada interfaz pone los textos en su idioma | Vigente |
| [0015](0015-red-entre-nodos-y-persistencia.md) | Red entre nodos por HTTP, sincronización por re-ejecución y cadena en un fichero | Vigente, con deuda conocida |
| [0016](0016-publicacion-de-apps.md) | Las apps se publican como .zip dentro de la cadena; se empaquetan en el navegador | Vigente |
| [0017](0017-estrategia-de-pruebas.md) | Cuatro niveles de pruebas, incluida una red real de varios nodos | Vigente |
| [0018](0018-riesgos-y-deuda.md) | Riesgos conocidos y lo que falta, ordenado por gravedad | Vivo: se actualiza |
| [0019](0019-dominios-propios.md) | Dominios propios: alquiler en la cadena, verificación por DNS en cada nodo | Vigente |
| [0020](0020-sello-sesion-y-ayuda.md) | Sello personal contra pantallas falsas, sesión de pestaña y ayuda en dos niveles | Vigente |
| [0021](0021-naturaleza-del-proyecto.md) | Qué es el proyecto, qué no es y a dónde va su gobierno | Vigente |
| [0022](0022-penalizacion-y-espera.md) | Penalización por doble firma y espera al retirar stake | Vigente |
| [0023](0023-ficha-de-apps-y-contactos.md) | Ficha de presentación de las apps, contactos y prueba de navegador en el repositorio | Vigente |
| [0024](0024-retirada-de-contenido.md) | Retirada de contenido: lo pide cualquiera, lo deciden los stakers, lo aplican los nodos | Vigente |
| [0025](0025-marco-legal.md) | Marco legal: una página razonada, y qué puede y qué no puede afirmar | Vigente |
| [0026](0026-endurecimiento.md) | Revisión de seguridad: lo que se podía abusar y cómo se cerró | Vigente |
| [0027](0027-trece-idiomas.md) | Trece idiomas, cargados bajo demanda | Vigente |
| [0028](0028-buscador-stake-y-guia.md) | Buscador de la red, stake por tarjetas, nombres y dominios retirados, y guía con ejemplos probados | Vigente |
| [0029](0029-capacidad-estilo-y-pulido.md) | Cuánto aguanta la red, cómo se escriben las páginas técnicas y un ritmo visual único | Vigente |
| [0030](0030-https-dominio-verificado-y-aislamiento.md) | HTTPS automático en los nodos, dominio verificado antes de alquilarlo y aislamiento de apps comprobado | Vigente |
| [0031](0031-umbral-para-proponer-y-listas-de-votacion.md) | Stake mínimo para proponer según la concentración, y listas de votación navegables | Vigente |
| [0032](0032-blog-de-novedades.md) | El blog de novedades: una app independiente gobernada por el stake, y lectura del estado de la red desde las apps | Vigente |
| [0033](0033-declaracion-del-operador-pie-y-api.md) | Declaración legal de cada operador, pie reducido y explorador de la API | Vigente |
| [0034](0034-valores-de-fabrica.md) | Valores de fábrica de una red nueva: cuántos tokens, cuánto stake y por qué | Vigente |
| [0035](0035-parada-de-emergencia.md) | Parada de emergencia y niveles de actuación | Vigente |
| [0036](0036-borrado-de-contenido.md) | Borrado de contenido sin romper el libro | Vigente |
| [0037](0037-libertad-y-limites.md) | Libertad y límites: la posición del proyecto sobre moderación | Vigente |
| [0038](0038-revisiones-independientes.md) | Revisiones independientes de seguridad, velocidad, eficiencia e interfaz | Vigente |
| [0039](0039-dominios-en-el-libro-y-eficiencia.md) | Dominios comprobados en el libro, nodos que no sirven de trampolín y menos memoria | Vigente |
| [0040](0040-version-de-protocolo.md) | Versión de protocolo: cambiar las reglas del núcleo sin recrear la red | Vigente |
| [0041](0041-protocolo-2-proponente-y-nodos-apartados.md) | Versión 2 del protocolo: sorteo del proponente, nodos apartados por votación y rendimiento acumulado | Vigente |
| [0042](0042-nada-coercitivo-cesion-por-tramos.md) | Nada coercitivo: avisos y traslado por el usuario; cesión por tramos; firmas tardías; versión urgente | Vigente |
| [0043](0043-un-registro-por-aportacion-de-stake.md) | Un registro por aportación de stake; rendimiento por acumulador (versión 3 del protocolo) | Vigente |
| [0044](0044-fronteras-y-tiempo-de-computo.md) | Fronteras de datos con medida de forma; el tiempo real como defensa de cada nodo | Vigente |
| [0045](0045-adjuntos-conexiones-hora-y-reparacion.md) | Lo que viaja con una operación; conexiones; la hora de un bloque; reparación de un nodo en otra rama | Vigente |
| [0046](0046-operar-el-nodo-e-instalar-en-el-ledger.md) | Parar un nodo, guardar sus claves e instalar la app del Ledger sin fiarse de lo que no puede demostrarse | Vigente |
| [0047](0047-actualizacion-automatica-del-software.md) | El software del nodo se actualiza solo, desde el registro, por una cartera que el stake autoriza | Vigente |
| [0048](0048-documentacion-en-markdown.md) | La documentación son páginas en Markdown que la web convierte tratándolas como dato; marcadores con los valores vigentes de la red | Vigente; pendiente de su ronda de ataque |
| [0049](0049-pedir-tokens.md) | Pedir tokens: un fondo de entregas dotado voluntariamente, una entrega por intervalo en toda la red, y una petición gratuita que solo existe si prospera (protocolo 4) | Vigente (rondas 19 y 20) |
| [0050](0050-el-tamano-de-una-operacion-se-paga.md) | Lo que ocupa una operación en el libro se paga: un cargo fijo por KB, al precio del zip, que no sale del cómputo; la denuncia gratuita, en su forma exacta (protocolo 5) | Vigente (ronda 21) |
| [0051](0051-la-frontera-mide-antes-de-interpretar.md) | La frontera de red mide antes de interpretar: el zip de una operación se aparta sin leerlo, una propuesta y un bloque ajeno se autentican antes de interpretarse, y toda respuesta tiene su tope | Vigente (rondas 22 y 23) |
| [0052](0052-lo-que-se-comprueba-es-lo-que-se-guarda.md) | Lo que se comprueba es exactamente lo que se guarda: al sincronizar un tramo con contenido borrado no hay segunda descarga; se comprueba y se incorpora, de una vez, el mismo fichero | Vigente; pendiente de su ronda de ataque |
| [0049](0049-pedir-tokens.md) | Pedir tokens: un fondo de entregas dotado voluntariamente, una entrega por intervalo en toda la red, y una petición gratuita que solo existe si prospera (protocolo 4) | Vigente; pendiente de su ronda de ataque |
| [0050](0050-el-tamano-de-una-operacion-se-paga.md) | Lo que ocupa una operación en el libro se paga: un cargo fijo por KB, al precio del zip, que no sale del cómputo; la denuncia gratuita, en su forma exacta (protocolo 5) | Vigente; pendiente de su ronda de ataque |
| [0051](0051-la-frontera-mide-antes-de-interpretar.md) | La frontera de red mide antes de interpretar: el zip de una operación se aparta sin leerlo, una propuesta y un bloque ajeno se autentican antes de interpretarse, y toda respuesta tiene su tope | Vigente; pendiente de su ronda de ataque |
| [0053](0053-el-paso-de-protocolo-depende-solo-de-la-hora.md) | El paso a una versión de protocolo depende solo de la hora: sin margen en bloques, con dos plazos votables (normal y urgente) que pueden valer 0 (protocolo 6) | Vigente; pendiente de su ronda de ataque |

## Cómo añadir uno

Copia la estructura de cualquiera: **Estado · Contexto · Decisión · Alternativas descartadas · Consecuencias**.
Escribe el contexto como lo contarías a alguien que llega nuevo: qué problema había y qué se sabía en ese momento.

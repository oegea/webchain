# 0038 · Revisiones independientes de seguridad, velocidad, eficiencia e interfaz

**Estado:** vigente. Actualiza [0018](0018-riesgos-y-deuda.md) y [0026](0026-endurecimiento.md).

## Contexto

El autor pidió revisar por separado seguridad, velocidad y eficiencia, con la seguridad por delante («puede ser
fatal»), y comprobar que la web permite usar todas las opciones de la red. Propuso que lo hicieran agentes
independientes. Se lanzaron cinco revisiones en paralelo, sin acceso de escritura al repositorio, cada una con
redes temporales propias: seguridad del núcleo y el gobierno; seguridad del nodo, la web y las wallets; velocidad;
eficiencia y escalabilidad; y cobertura de la interfaz. Se les pidió demostrar cada hallazgo con una prueba y
separar lo demostrado de lo plausible.

## Lo que se comprobó y resistió

- No se halló forma de crear, robar, duplicar o congelar tokens. Una prueba aleatoria mantuvo siempre cuadrada la
  contabilidad (suministro, stake, concentración).
- El borrado no permite alterar saldos, votos ni stake, ni que un nodo acepte un libro falseado en lo contable.
- Sin divergencias entre validadores; sin repetición de firmas entre redes; umbrales de voto correctos.
- Una app no escribe fuera de su almacén, y los eventos de movimiento o de borrado que emita no tienen efecto.
- La web escapa los textos de terceros; los ficheros de una app no salen de su zip; la ventana de firma valida
  origen y emisor; los ficheros de claves tienen permisos restrictivos.

## Corregido

| Gravedad | Hallazgo | Corrección |
| --- | --- | --- |
| Crítica | Alquilando el nombre `i18n` se servía `/i18n/es.js`, que la web importa en cada carga: código ajeno con acceso a las wallets del navegador | El nodo da prioridad a los ficheros del root sobre cualquier nombre; los nombres de sus carpetas quedan reservados |
| Alta | Una operación ocupaba un tercio de segundo de CPU en todos los validadores por media milésima de token | El tramo de CPU pasa de 10 a 250 unidades (el uso normal consume uno); el máximo votable del límite baja de 5.000.000 a 50.000 |
| Alta | Con ese cambio, aportar stake fallaba con muchos validadores o stakers | Las operaciones del root tienen su propio límite (`ROOT_GAS`) |
| Alta | Un zip de 65 KB se abría a 60 MB en la memoria de cada nodo | No puede abrirse a más de 20 veces su tamaño, más 1 MB |
| Alta | Con el fichero del libro por encima de 512 MB el nodo no arrancaba | Se lee y se escribe línea a línea |
| Media | Un nodo aceptaba de otro una copia con contenido ausente sin orden de borrado, y solo avisaba tras guardarla | Ante un bloque con huecos, descarga todo lo ofrecido, lo comprueba en un núcleo aparte y, si no está justificado, lo descarta y deja ese par |
| Media | Un borrado a medias podía recortar el fichero al arrancar | Durante la carga no se reescribe |
| Media | La declaración de operador la publicaba cualquiera que aportase stake a una dirección propia, y la perdía quien se quedaba sin stake | La publica la wallet que haya propuesto algún bloque (`wasnode:`); retirarla, siempre |
| Media | En la web: borrar un almacén o una app estaba bloqueado; durante una parada se enviaban operaciones que se rechazaban cobrando; elegir destino sin seleccionar desapuntaba; Costes dejaba proponer sin llegar al mínimo | Corregidos |
| Baja | Durante una parada no se podía denunciar una doble firma | `report` se admite durante la parada |

Las correcciones del coste del cómputo cambian el resultado de cada operación: las redes anteriores no son
compatibles.

## Pendiente

### Seguridad

1. `/_/p2p/hello` hace que el nodo pida la URL que se le indique (sondeo de redes internas): validar destino.
2. `/_/p2p/msg` acepta 32 MB sin autenticar y reenvía: bajar el tope y autenticar a los pares.
3. `domain/<host>?fresh=1` fuerza consultas DNS de cualquier host: limitar.
4. La wallet desbloqueada permanece 15 minutos en claro en la sesión del navegador.
5. El nodo ejecuta las operaciones en su único hilo: aislar la ejecución en otro hilo, con tiempo máximo.
6. El bloque no ata el proponente a la ronda (solo exige que sea validador).
7. La comprobación de una copia con huecos reejecuta el libro propio entero.

### Velocidad (medido en un M1 Pro, 4 validadores, misma máquina)

Hoy: unas 150 operaciones por segundo, 20 ms una operación suelta; lecturas simples a más de 26.000 por segundo.

1. Agrupar varias operaciones por bloque: de 141 a 307 op/s con un cambio mínimo.
2. Comprimir los ficheros de la web y permitir su caché: la portada pasa de 527 a 166 KB.
3. Índices para las consultas que recorren el libro o el estado: de 6 a 250 veces más rápidas.
4. No verificar cada firma dos veces; reintentar al sincronizar (hoy pierde 27 de 90 segundos).
5. Mensajes entre nodos por lotes y con conexiones reutilizadas: escrituras de app de ~120 a ~650 op/s.
6. Dejar de compilar la lógica en cada operación (es el 84 % del coste): la mejora mayor, y la única con riesgo
   para el consenso. Los prototipos llegaron a más de 1.000 op/s con todo junto.

### Eficiencia

Un nodo guarda toda la historia en memoria (7,6 KB por bloque) y la recalcula al arrancar (6 ms por bloque).

1. No mantener el libro entero en memoria (la mitad del consumo).
2. Guardar en disco los zips de las apps.
3. No guardar las firmas dos veces (41 % de cada bloque) y comprimir el fichero (queda en el 16 %).
4. Arrancar desde una instantánea local del estado.
5. Difundir por huellas: publicar una app de 10 MB mueve hoy 374 MB entre 4 nodos.
6. El rendimiento del stake anota una entrada por persona y bloque: acumularlo por nodo.

### Interfaz

Crear un almacén adicional, un paso de revisión antes de votar o de proponer ajustes, una orden para el bloqueo
local del operador, la ayuda de la terminal, y el coste al renovar un nombre.

## Notas

- Los informes completos, con sus pruebas, quedaron fuera del repositorio (carpeta temporal de trabajo).
- La revisión de la superficie web no dispuso de navegador: el fallo crítico se demostró a nivel de peticiones.
- Las medidas de velocidad se tomaron en una sola máquina, sin latencia de red real.

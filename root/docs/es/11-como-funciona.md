# Cómo funciona la red

**Para quién es:** para quien quiere entender el mecanismo completo sin leer el código: cómo se decide un bloque, qué cuesta cada cosa, cómo se gobierna y dónde están los límites.

**Qué conviene haber leído antes:** las páginas 01 a 05, y [Valores](10-valores.md).

En esta página, cuando una cifra es un **ajuste** de la red (algo que una votación puede cambiar), aparece con su valor de hoy. Cuando algo es parte del **mecanismo** (lo fija el programa; cambiarlo exige aprobar un programa nuevo), se dice así.

## Las piezas

En [Qué es webchain](01-que-es.md) se presentaron tres capas que cambian de forma distinta. Aquí van con su nombre técnico:

| Capa | Qué es | Cómo cambia |
| --- | --- | --- |
| **Ajustes** | Los números de la red (comisiones, plazos, precios). | Una votación con más de 2/3. Se aplican en el acto. |
| **Reglas y web** (el servicio **root**) | Quién tiene cuánto, el stake, los nombres, el gobierno, y la propia web. Están guardadas en la red como una aplicación más, sin dueño. | Una votación con más de 2/3 las sustituye enteras. Se aplican en el acto. |
| **Programa del nodo** (el **núcleo**) | Lo que está instalado en cada máquina: comprueba firmas, arma y valida bloques, se pone de acuerdo con los demás, ejecuta las reglas y la lógica de las aplicaciones, y cobra las comisiones. | Cada nodo instala el programa nuevo, y una votación fija desde qué bloque rigen sus reglas nuevas (la «versión de protocolo»). |

Encima están **las aplicaciones** que publica la gente.

## Nodos y validadores

Cualquier nodo guarda una copia completa del libro y la sirve a quien entra por él. Un nodo es además **validador** cuando el stake aportado a su nombre alcanza el mínimo (ahora mismo, {{tokens:minStake}}). El conjunto de validadores se recalcula con cada bloque.

El peso de un validador es su stake. Todas las mayorías de las que habla esta página son mayorías **de stake**, no de número de nodos. Para confirmar un bloque cuenta el stake de los validadores; para una votación de gobierno, todo el stake de la red.

## Cómo se decide un bloque

La red usa un procedimiento conocido (el de Tendermint) que tiene una propiedad valiosa: un bloque confirmado es definitivo. No hay versiones alternativas del libro que compitan.

Para cada bloque:

1. **Propuesta.** A un validador le toca proponer. El turno es rotatorio y ponderado: a la larga cada validador propone en proporción a su stake, y el orden es público. El proponente toma operaciones de las que esperan turno en su nodo, las ejecuta y difunde el bloque con el resultado.
2. **Primera ronda (prevoto).** Cada validador ejecuta el bloque por su cuenta. Si obtiene exactamente el mismo resultado y el bloque cumple las reglas, firma un sí; si no, firma un «ninguno». (Esto no es la votación de gobierno, que es otra cosa y se explica más abajo.)
3. **Segunda ronda (precompromiso).** Si un validador ve que más de dos tercios del stake que valida dijeron sí a ese bloque en la primera ronda, se compromete con él y lo firma otra vez.
4. **Confirmación.** Cuando más de dos tercios del stake se han comprometido, el bloque es definitivo. Todos los nodos aplican su resultado.

¿Por qué dos rondas y no una? Porque la segunda es la que impide que dos bloques distintos consigan mayoría a la vez: quien se ha comprometido con un bloque no vota por otro en ese mismo lugar del libro, salvo que vea una mayoría nueva en un intento posterior.

**Si el proponente no aparece**, los demás esperan un tiempo y pasan al siguiente intento, con otro proponente. Los tiempos de espera crecen en cada intento.

Aquí «operador» es quien mantiene un nodo.

**Si cae un nodo**, la red sigue mientras quede en línea más de dos tercios del stake. Con menos, **se detiene**: no confirma nada, pero tampoco se parte en dos. Cuando vuelve el stake suficiente, continúa. De aquí sale una consecuencia: quien mantenga validadores que sumen un tercio o más del stake que valida puede detener la red, aunque no pueda falsear nada.

**Si no hay operaciones**, no se producen bloques. El libro no crece en reposo.

## Tipos de operación

| Familia | Qué hace | Quién puede |
| --- | --- | --- |
| Transferir | Envía tokens a otra dirección | Cualquier wallet con saldo |
| Stake | Aportar, recuperar, recoger lo recuperado, mover a otro nodo, cobrar el rendimiento | Cualquier wallet |
| Denuncia de doble firma | Presenta dos firmas contradictorias de un validador | Cualquiera; en la práctica lo hacen los nodos solos |
| Cesiones con restricción | Ofrecer, aceptar, rechazar o anular una cesión; aportar como stake lo bloqueado; liberar lo vencido | Quien cede y quien recibe |
| Nombres | Alquilar por días un nombre, apuntarlo a una aplicación, activar la renovación | Cualquier wallet |
| Dominios | Alquilar un dominio propio, apuntarlo, pedir que se compruebe | Cualquier wallet; la comprobación la anotan los validadores |
| Publicar aplicaciones | Publicar una aplicación o una versión nueva; crear un almacén adicional | Cualquier wallet; una versión nueva, solo su titular |
| Operaciones de una aplicación | Lo que la lógica de cada aplicación permita | Según decida esa lógica |
| Gobierno | Proponer, votar, cerrar una propuesta caducada | Proponer y votar, quien tiene stake; pedir la retirada de un contenido, cualquiera |
| Declaración del operador | Publicar el texto legal de un nodo | La wallet de un nodo que haya propuesto algún bloque |
| Versión del programa | Señalar una versión nueva del programa del nodo | Solo la wallet publicadora autorizada (se explica más abajo) |

## Cómo se decide lo que cuesta una operación

### La comisión

Toda operación consume una comisión con dos partes (la única excepción, según el programa actual, es la denuncia válida de una doble firma, que es gratis):

```
comisión = comisión base + cómputo usado × precio del cómputo
```

- **La comisión base** se paga siempre. Ahora mismo es de {{tokens:baseFee}}.
- **El cómputo** mide el trabajo que la operación da a los validadores, en unidades. Se cuenta igual en todos los nodos. Ahora mismo cada unidad cuesta {{tokens:gasPrice}}.

Cómo se cuenta el cómputo es parte del mecanismo (lo fija el programa):

| Qué | Unidades |
| --- | --- |
| Cada lectura o borrado en el almacén | 5 |
| Cada escritura en el almacén | 5, más una por cada carácter de la clave completa (con el identificador del almacén delante) y del valor tal como se guarda |
| Cada aviso público que emite la operación | 5, más una por cada carácter |
| Cada pago que hace la lógica de una aplicación | 200 |
| El trabajo de ejecutar la lógica | 250 por cada tramo de proceso (unos miles de instrucciones) |
| Buscar dentro de un texto, en la lógica de una aplicación | Además, según el tamaño del texto y de lo buscado |

Por eso **el tamaño importa**: guardar mucho cuesta mucho.

Cada operación tiene un **tope de cómputo**: lo máximo que puede usar. Para las operaciones de las aplicaciones es un ajuste (ahora mismo, {{param:gasLimit}} unidades). Las de la propia red tienen, como mínimo, estos topes fijados por el programa (o el del ajuste, si fuese mayor): 25.000 unidades para enviar, nombres, dominios, publicar, y rechazar o anular una cesión; 50.000 para las de stake y para ofrecer o aceptar una cesión; 150.000 para proponer, votar y cerrar una propuesta; 400.000 para denunciar una doble firma.

**Qué saldo libre hace falta.** Para poder firmar una operación tienes que tener libre el **caso peor** de su comisión:

```
caso peor = comisión base + tope de cómputo de esa operación × precio del cómputo
```

Se te aparta esa cantidad, se ejecuta la operación y se te devuelve lo que no se usó. Solo se consume lo usado, que suele ser mucho menos. Pero sin el caso peor libre, la operación ni siquiera entra.

**Con los ajustes de hoy:**

| Operación | Unidades que suele usar | Lo que consume | Lo que hay que tener libre |
| --- | --- | --- | --- |
| Una operación corriente de una aplicación (la estimación que usa la web) | 300 | {{fee:300}} | {{maxfee:app}} |
| Aportar stake (medido en una prueba: 1.146) | unas 1.200 | {{fee:1200}} | {{maxfee:stake}} |
| Cobrar el rendimiento (medido: 735) | unas 800 | {{fee:800}} | {{maxfee:stake}} |
| Enviar tokens (no medido; del mismo orden) | — | — | {{maxfee:transfer}} |
| Proponer o votar | — | — | {{maxfee:vote}} |

La ventana de firma de una aplicación enseña el máximo («nunca más de…»). En las operaciones de la propia web solo se ve la comisión aproximada.


### A dónde va

De cada comisión se destruye la parte que fija un ajuste (ahora mismo, el {{param:burnPct}} %; puede ser nada o todo) y lo demás va a la wallet del nodo que propuso el bloque.

### Alojar una aplicación

Publicar una aplicación es guardar su fichero comprimido (un zip) en el libro de todos los nodos. Se paga por tamaño: ahora mismo, {{tokens:storagePerKb}} por cada KB, con un máximo de {{param:maxZipKb}} KB por aplicación. Una versión nueva se paga entera otra vez. Crear un almacén de datos adicional cuesta, ahora mismo, {{tokens:storeCreate}}.

### Nombres y dominios

Se alquilan por días (como mucho 365 de una vez, según las reglas actuales). Precios de hoy, por día:

| Qué | Precio por día |
| --- | --- |
| Nombre de 3 o 4 caracteres | {{tokens:nameShort}} |
| Nombre de 5 a 7 caracteres | {{tokens:nameMid}} |
| Nombre de 8 o más caracteres | {{tokens:nameLong}} |
| Dominio propio | {{tokens:domainDay}} |
| Pedir que se compruebe un dominio | {{tokens:domainCheckFee}} (una vez; se reparte entre los nodos que responden) |

Los alquileres se reparten igual que una comisión: se destruye la parte que fija ese ajuste y lo demás va al nodo que propone el bloque.

### Pagos a una aplicación

Una operación dirigida a una aplicación puede llevar un pago adjunto. Ese pago no es una comisión: va al saldo de la aplicación, y su lógica decide qué hacer con él (lo explica la [guía para desarrolladores](20-desarrolladores.md)).

## Qué pasa si una operación falla o agota su tope de cómputo

Una operación puede fallar por tres motivos: porque las reglas la rechazan (no tienes saldo, el nombre ya está cogido), porque la lógica de una aplicación la rechaza, o porque **agota su tope de cómputo**.

En los tres casos pasa lo mismo:

- **Se revierte entera.** Nada de lo que hubiera escrito se guarda. Los pagos que hubiera hecho no se producen. Si llevaba un pago adjunto, no llega a hacerse. Nunca queda un estado a medias.
- **La comisión se cobra igualmente**: la base más el cómputo que llegó a usar. Los validadores hicieron el trabajo de ejecutarla.
- **Si traía un zip** (publicar una aplicación), el alojamiento de ese zip se cobra igualmente, porque el zip ya viajó y quedó anotado en el bloque.
- Queda anotada en el libro como fallida, con el motivo.

**Visto desde quien usa una aplicación.** Si una operación agota su tope de cómputo, aparece como fallida con ese motivo. No sirve repetirla: volvería a agotarlo. Casi siempre es un defecto de la aplicación, que intenta hacer demasiado de una vez, y no algo que tú hayas hecho mal.

Distinto es una operación **inválida**: mal firmada, sin saldo para el caso peor, o fuera de orden (las operaciones de una wallet van numeradas, y una que llega con un número que no toca se rechaza). Esa no entra en ningún bloque y no cobra nada.

## El gobierno

### Quién puede proponer

Proponer un cambio de reglas exige tener stake, y un mínimo que depende de lo repartido que esté: un porcentaje (ahora mismo, el {{param:proposeShare}} %) de lo que tiene un participante «típico». «Típico» es aquí una media en la que cada participante cuenta en proporción a su propio stake: con el stake repartido a partes iguales entre N personas, es lo que tiene cada una; si una sola lo tiene casi todo, es casi todo. Así, con el stake muy repartido el mínimo es muy bajo, y si unos pocos concentran casi todo, sube: mientras una persona lo tenga casi todo, solo puede proponer cambios de reglas quien tenga una parte apreciable de lo que tiene ella. La web te dice en **Red → Gobierno** cuánto hace falta y cuánto tienes. Evita que alguien con una participación insignificante llene la red de propuestas.

Pedir la retirada de un contenido no exige stake: lo puede hacer cualquiera, dejando un depósito.

### Tipos de propuesta, mayorías y plazos

Las mayorías se calculan sobre **todo el stake de la red**, no sobre los votos emitidos: no votar equivale a no apoyar. Las mayorías las fijan las reglas actuales; cambiarlas exige aprobar unas reglas nuevas. Los plazos que llevan valor de hoy son ajustes.

| Propuesta | Qué decide | Mayoría | Plazo para votar |
| --- | --- | --- | --- |
| Ajustes | Cambia uno o varios ajustes de la red | Más de 2/3 | {{param:voteDays}} días |
| Nombre del token | Cambia el nombre y el símbolo | Más de 2/3 | {{param:voteDays}} días |
| Reglas y web | Sustituye el servicio root por una versión nueva | Más de 2/3 | {{param:voteDays}} días |
| Versión de protocolo | Fija desde qué bloque rige la siguiente versión de las reglas del núcleo | Más de 2/3 (80 % si es urgente) | {{param:voteDays}} días |
| Wallet publicadora | Autoriza, o deja de autorizar, la wallet que publica el programa del nodo | Más de 2/3 | {{param:voteDays}} días |
| Retirar un contenido / volver a mostrarlo | Los nodos dejan de servirlo, o vuelven a hacerlo | Más de 2/3 | {{param:flagDays}} días |
| Borrar un contenido | Los nodos lo eliminan de su disco | 80 % | {{param:flagDays}} días |
| Parada de emergencia | Detiene la red {{param:haltHours}} horas | La mitad o más | 1 día |
| Prórroga de la parada | La alarga {{param:haltExtendHours}} horas, una sola vez | Más de 2/3 | Mientras dure la parada |

### Cómo transcurre una votación

- **Proponer es votar a favor.** Quien propone con stake vota a favor en la misma operación.
- **Se aplica en el acto.** En cuanto los votos a favor alcanzan la mayoría, el cambio entra en vigor en ese mismo bloque, en todos los nodos (salvo una versión de protocolo, que espera a su bloque). No se espera al final del plazo.
- De las dos cosas juntas sale una consecuencia importante: **si quien propone tiene por sí solo la mayoría necesaria, la propuesta se aprueba y se aplica en el instante en que la presenta**, sin que nadie más vote. Mientras el autor tenga esa mayoría, eso es lo que ocurre con sus propuestas; cómo está en cada momento se ve en **Red**.
- **Se rechaza en el acto** cuando los votos en contra hacen imposible alcanzar la mayoría (un tercio o más en contra, en el caso general).
- **Se puede cambiar el voto** mientras la propuesta siga abierta.
- **El voto sigue al stake.** Si recuperas stake con una propuesta abierta, tu voto en ella baja en la misma medida.
- Si acaba el plazo sin decisión, la propuesta caduca.
- Las reglas actuales limitan a 8 las propuestas abiertas en las que una wallet puede tener voto a la vez.

Qué contenido se puede retirar o borrar, y por qué, está en [Valores](10-valores.md).

### La parada de emergencia

Ante un fallo que se está explotando o un ataque en curso, la mitad o más del stake puede detener la red. Mientras dura (ahora mismo, {{param:haltHours}} horas), solo se admiten operaciones de gobierno y denuncias de doble firma; lo ya publicado se sigue pudiendo leer. Se levanta sola. Puede prorrogarse una única vez (ahora mismo, {{param:haltExtendHours}} horas más), y para eso hacen falta más de dos tercios. Al terminar no puede activarse otra hasta que pase un tiempo proporcional a lo que duró (ahora mismo, {{param:haltCooldownFactor}} veces). Esos límites existen para que la parada no sirva para bloquear la red. No actúa sobre ningún contenido.

## Versiones de protocolo

Las reglas del **núcleo** (cómo se calcula el cómputo, qué hace válido un bloque) no pueden cambiar de golpe: todos los nodos tienen que aplicar las mismas en cada bloque, y un bloque antiguo tiene que seguir dando el mismo resultado al volver a ejecutarlo. Por eso van numeradas. La versión que rige hoy, y hasta cuál entiende el programa del nodo por el que entras, se ven en la web, en **Red → Gobierno**.

Cambiar de versión funciona así:

1. Se publica un programa nuevo, que trae las reglas nuevas pero sigue aplicando las de siempre.
2. Los operadores actualizan sus nodos.
3. Quien tiene stake vota a partir de qué bloque rigen las nuevas. Las versiones van de una en una.
4. Aprobada, entra en vigor en el primer bloque que alcanza ese número (la «altura» de un bloque es su número de orden en el libro) **y** cuando ha pasado al menos un día desde la aprobación: hay margen para reaccionar, y para anularla con otra votación.
5. Desde ese bloque, todos los nodos aplican las reglas nuevas a la vez. **Un nodo que no se haya actualizado se detiene solo**, en vez de seguir con las reglas viejas y quedarse en un libro distinto sin saberlo.

Para un arreglo que no puede esperar existe la variante **urgente**: basta una hora en vez de un día, pero exige el 80 % del stake.

## Actualización automática del programa

El programa del nodo puede actualizarse solo. Es cómodo, y es también **el mayor poder que existe en el proyecto**, así que conviene entenderlo entero.

**Cómo funciona.**

- El stake no vota cada versión. Autoriza a **una wallet publicadora**: una propuesta de gobierno, aprobada por más de dos tercios, nombra una wallet y cuántas horas esperan los nodos antes de instalar lo que publique (según las reglas actuales, de 0 a 720; si no se indica, 0). Sin wallet autorizada no hay actualizaciones automáticas.
- **Quién la controla.** La wallet publicadora la pone el autor. La autoriza, y puede quitarla cuando quiera, quien tenga el stake: al principio, él mismo. Cuál es en cada momento y con qué plazo se ve en la web, en **Red → Gobierno**, en el apartado **Software de los nodos**.
- Una versión es un zip guardado en el libro más una operación que lo señala. Las reglas solo aceptan esa operación de la wallet autorizada, y solo con un número de versión mayor que el anterior.
- **Cada nodo decide por su cuenta.** Un nodo con la opción activada instala una versión cuando, según el libro que él mismo ha validado, quien la publicó sigue siendo la wallet autorizada, la versión es más nueva que la suya y ha pasado el plazo. El operador puede desactivarlo cuando quiera (`webchain autoupdate off`). Los nodos nuevos nacen con la opción **activada**.
- La wallet publicadora solo publica el programa. No propone ni aplica nada: las reglas de la red y las versiones de protocolo siguen exigiendo una votación.
- Si una versión instalada no llega a arrancar (muere tres veces seguidas en su primer minuto), el nodo vuelve a la anterior.

**Los riesgos.**

- **Quien controla la wallet publicadora ejecuta código en todos los nodos que se actualizan solos**, con los permisos del usuario que ejecuta el nodo, y por tanto puede leer la clave de ese nodo. Es un poder distinto del que da el stake: dos tercios del stake pueden cambiar las reglas de la red, pero no ejecutar un programa en la máquina de quien mantiene un nodo. La wallet publicadora sí.
- **Ese poder depende de una sola clave.** Si la publicación se automatiza (que cada cambio del programa se publique solo), esa clave tiene que estar guardada en el servicio externo que lo hace, y es tan segura como ese servicio.
- **Con plazo cero, lo que se publica se instala enseguida**, sin revisión intermedia. Un error, o un cambio malicioso que llegue a publicarse, se instala igual que cualquier otra versión. Quitar la autorización no desinstala lo ya instalado; con un plazo mayor que cero, quitarla a tiempo sí anula una versión.
- **Todos los nodos ejecutan la misma versión a la vez.** La vuelta atrás cubre «no arranca»; no cubre «arranca y se comporta mal».
- Las dependencias del programa no viajan en el zip: su contenido está fijado, pero instalarlas necesita un servicio externo de paquetes.
- **Es la pieza más reciente y la menos rodada.** Dos rondas de ataque (qué son se explica en [Seguridad del proyecto](14-seguridad-del-proyecto.md)) la revisaron sin encontrar nada grave; una de ellas, en buena parte leyendo el código, lo que no es una confirmación. Aun así, el documento que recoge esa decisión pide una ronda propia antes de usarla en una red con más operadores que el autor, parte de lo añadido después no ha tenido ronda, y la publicación automática desde el repositorio no se ha ejecutado nunca.

Lo que el programa no puede imponer y cada operador decide: ejecutar el nodo con un usuario del sistema dedicado, pedir un plazo mayor que cero en cuanto haya más operadores que el autor, y desactivar la actualización automática si prefiere revisar cada versión.

## Límites conocidos

Resumen de lo que el propio proyecto tiene anotado como no resuelto. Según esa lista, ninguno de los problemas de diseño conocidos permite a alguien sin mayoría de stake crear, robar ni congelar tokens.

**De diseño, aplazados a la siguiente versión grande:**

- **Plazas de nodo por orden de llegada.** La red admite stake en un número limitado de nodos (ahora mismo, {{param:maxValidators}}) y cuenta cualquier dirección con stake, valide o no. Alguien podría ocupar las plazas con muy poco para que no entren validadores nuevos, hasta que una votación suba el máximo.
- **Máximo de 100 wallets con stake por nodo.** Con poco se pueden llenar las plazas de un nodo ajeno.
- **El cómputo cuenta instrucciones, no tiempo.** Hay operaciones que tardan más de lo que su cómputo sugiere. Cada nodo se defiende con límites de tiempo real al proponer y al votar, pero no es una medida exacta.
- **Arrancar un nodo vuelve a ejecutar todo el libro**, y el historial se guarda en memoria: con un libro largo, tarda y ocupa.
- **Un apagón simultáneo de todos los validadores** justo al confirmar un bloque puede dejar el libro bifurcado. El nodo afectado se repara solo al reiniciar, pero la bifurcación puede ocurrir. Por eso conviene que los validadores estén en máquinas y proveedores distintos.
- **Unas reglas nuevas mal hechas**, aprobadas por error, podrían dejar fallando todas las operaciones de la red, incluida la votación que las arreglaría. Hoy no hay prevista una salida dentro de la propia red para ese caso.
- **Una aplicación puede cambiar su código** entre que alguien prepara una operación y esta se ejecuta.

**De confianza:**

- **Tu navegador se fía del nodo por el que entras.** Un nodo deshonesto puede servirte una web manipulada (ver [Seguridad práctica](04-seguridad-practica.md)).
- **No uses la misma clave en otra red.** Una red creada con el mismo identificador que esta acepta las mismas firmas.
- **Solo se penaliza la doble firma.** Un validador que no participa no pierde nada, salvo lo que deja de ganar.

**No probado:**

- Máquinas de distinto tipo ejecutando el mismo libro: casi todo se ha probado en una sola máquina.
- Cortes de red que partan a los validadores en dos mitades; un disco realmente lleno; emisión real de certificados HTTPS.
- Uso real con muchas personas.

La lista completa, con el arreglo de fondo previsto para cada punto, está en el fichero `PENDIENTES.md` del repositorio.

**Siguiente:** [Reparto y gobierno](12-reparto-y-gobierno.md)

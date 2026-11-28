# Cómo probamos la seguridad

El método con el que se ha puesto a prueba esta red, para repetirlo tras cada cambio importante. No es una lista de
fallos (eso está en `docs/seguridad-lecciones.md`) sino **el procedimiento**: rondas de ataque independiente, una
tras otra, hasta que salen limpias.

## La idea

Quien escribe el código prueba lo que imagina. Un atacante prueba lo que no se imaginó: una lista donde va un texto,
un dato anidado veinte mil veces, un nodo en otra zona horaria. Por eso las pruebas propias no bastan y cada ronda la
hace **alguien que no ha escrito el código y no conoce el arreglo anterior más que por los documentos**.

En la práctica: un agente nuevo en cada ronda, sin memoria de las anteriores, con el encargo de romper la red y
demostrarlo.

## Una ronda, paso a paso

1. **Congelar.** Mientras dura la ronda no se toca el código. El agente trabaja en solo lectura.
   Si hay que seguir trabajando mientras tanto, el agente audita una **copia congelada** del repositorio
   (`git archive` a una carpeta aparte) y el trabajo nuevo queda fuera de esa ronda.
2. **Encargo.** Se lanza un agente nuevo (o dos en paralelo, ver más abajo) con el encargo descrito en «El encargo».
3. **Informe.** El agente entrega un informe con cada hallazgo, su gravedad, el guion que lo demuestra y su salida
   real. Distingue lo demostrado de lo sospechado, y dice qué probó sin encontrar nada y qué no llegó a probar.
4. **Verificar.** Cada hallazgo grave se reproduce antes de creerlo: se ejecuta el guion del agente contra el código
   actual.
5. **Arreglar de raíz.** Antes de tocar: ¿cuál es la causa de fondo?, ¿el arreglo es un número? (ver `CLAUDE.md`).
   Si el arreglo de fondo es demasiado grande, no se disfraza: va a `PENDIENTES.md`.
6. **Prueba de regresión.** Cada fallo corregido deja una prueba propia que reproduce el ataque.
7. **Todo en verde.** `npm test` (incluye red real de 4 nodos) y `npm run test:web`. Nunca las dos a la vez.
8. **Repetir el ataque.** Se vuelve a ejecutar el guion del agente, en red real si lo era, y se comprueba que ya no
   funciona. Si el guion imprime un texto fijo («la red se paró»), se miran los datos, no la frase.
9. **Anotar.** En `docs/seguridad-lecciones.md`: qué falló, por qué se pudo abusar, por qué no se vio antes, cómo se
   corrigió y cómo puede repetirse. Si cambia una decisión, se revisa su ADR.
10. **Guardar** en un commit que explique el fallo, y **lanzar la ronda siguiente con un agente nuevo**.

Se repite hasta que una ronda no encuentra nada grave. Después, una o dos rondas más de confirmación, con el encargo
expreso de que no salga limpia.

## Qué es «grave»

Cualquier cosa que permita:

- crear o destruir tokens, o robar o congelar fondos o stake de otro;
- romper las cuentas (lo emitido ≠ saldos + bloqueado + stake + colas + ofertas + rendimiento por cobrar);
- saltarse un plazo (retirada, tránsito, cesión) o falsear una votación;
- parar la red o un nodo con poco coste, sobre todo sin stake;
- que nodos honrados calculen resultados distintos;
- que un libro válido no se pueda recargar o sincronizar;
- bloquear las operaciones de otros.

Lo que solo molesta, cuesta caro al atacante o exige mayoría de stake es medio o menor: se anota y se decide.

## El encargo

Cada encargo es autónomo: el agente no sabe nada más que lo que lee. Lleva siempre:

- **Qué es el proyecto y dónde está cada cosa**, en cuatro líneas.
- **Reglas estrictas:**
  - no modificar nada del repositorio; sin commits;
  - no tocar los nodos del usuario ni sus directorios (se le dice qué puertos y qué procesos son);
  - levantar sus propios nodos en un rango de puertos propio y en directorios temporales;
  - **nunca matar procesos por patrón** (`pkill`, `killall`): solo los PID que él lanzó; comprobar al final que no
    queda nada escuchando en su rango;
  - no lanzar las baterías completas (levantan redes); sí las de reglas, unitarias y peor caso;
  - nada de peticiones a Internet.
- **Lectura obligada:** `docs/seguridad-lecciones.md` entero y los ADR que toquen. Y qué es lo conocido que no debe
  reportar (lo que está en `PENDIENTES.md`).
- **El objetivo:** fallos graves **demostrados con un guion que se ejecute**, no sospechas.
- **Las zonas**, concretas, con ideas de ataque de partida («no te limites a ellas»).
- **La entrega:** informe con gravedad, fichero y líneas, causa, guion y salida real, corrección propuesta; qué probó
  sin hallar nada; qué no probó.
- **Material reutilizable** de rondas anteriores: arneses, librería para montar redes, fuzz con invariantes.

## Cómo elegir las zonas de cada ronda

Lo que más ha rendido, por orden:

1. **El arreglo de la ronda anterior.** De la ronda 4 a la 10, el fallo grave fue casi siempre consecuencia del
   arreglo anterior. El primer objetivo de cada ronda es romperlo.
2. **El campo o camino «hermano»** del que se arregló: si se limitó el resultado, mirar el detalle del error; si se
   limitó el detalle, mirar el código.
3. **Diferencias entre caminos** que deberían dar lo mismo: proponer, votar, sincronizar, recargar.
4. **Lo que la ronda anterior declaró no probado.** Si una zona lleva varias rondas sin probarse porque los agentes
   agotan el tiempo en otra, se le dedica un agente solo para ella.
5. **Inventarios completos** en vez de casos: todas las fronteras por las que entra un dato ajeno; todo lo que un
   componente ajeno le pregunta a la máquina.
6. **Volver a lo que lleva tiempo aguantando**, con ojos nuevos y todo lo aprendido.

## Herramientas que hay que mantener vivas

- **Fuzz contable con invariantes exactos**: miles de bloques de operaciones aleatorias (también mal tipadas), con
  todas las cuentas comprobadas tras cada bloque y un segundo núcleo validando.
- **Fuzz de plazos**: nada sale antes de tiempo.
- **Fuzz diferencial de bloque**: proponer = votar = sincronizar = recargar desde cero.
- **Peor caso de cómputo** (`test/gas.js`): todas las listas al máximo y el estado «vivo» (nodos que firman, votos
  abiertos, colas llenas), midiendo cada operación.
- **Redes reales de prueba**: varios nodos en la misma máquina, con reenviadores para cortar la red, servidores que se
  hacen pasar por nodo y apps hostiles.
- **Navegador real** para la web.

Cuando una regla cambia, el fuzz se actualiza con ella: una comprobación antigua da falsos positivos y se acaba
ignorando.

## Lo aprendido sobre el propio método

- **Un agente por ronda se queda corto.** Dos en paralelo, con zonas y puertos distintos, cubren el doble y no se
  pisan.
- **Reparto de tiempo explícito.** «Una prueba real por zona antes de profundizar en ninguna», o el agente gasta todo
  en lo primero que encuentra.
- **Atacante y nodos en la misma máquina** distorsionan las pruebas de carga: el informe tiene que decir cuánto del
  efecto es del entorno.
- **Los guiones de los agentes tienen fallos**: procesos que dejan vivos, cuentas mal hechas. Se revisan y se limpia
  después (por PID).
- **Una ronda limpia no demuestra que no haya fallos**: demuestra que ese agente, con ese encargo, no los encontró.
  Por eso se anota siempre lo que no se probó, y por eso hay rondas de confirmación.
- **No se afirma en un documento lo que no tiene una prueba con ese mismo enunciado.** Dos veces un ADR dijo que algo
  estaba acotado y no lo estaba.

## Cuándo hay que hacer rondas

- Antes de publicar una versión.
- Tras cualquier cambio en núcleo, consenso, nodo, motor de las apps o reglas de la red.
- Tras cualquier rediseño de una pieza central: va solo, con su ADR, y con su propia ronda antes de darlo por bueno.

## Historial

Veintitrés rondas hasta hoy: diecinueve encontraron algo grave y cuatro salieron limpias (11, 14, 18 y 20). Once
rondas hasta la primera sin fallos graves; la 14 cerró la primera versión; la 15 cubrió lo añadido después (operar el
nodo y el Ledger), la 16 rompió un arreglo de la 15 y la 17 uno de la 16; la 18 atacó la actualización automática con
procesos reales, sin hallazgos graves; la 19 encontró un fallo grave en «pedir tokens» y la 20 confirmó su arreglo; la
21 atacó el cobro por tamaño, que aguantó, y halló que un cliente sin nada frenaba la red; la 22 encontró un fallo
grave en el arreglo de la 21; y la 23, de confirmación, halló que al sincronizar se comprobaba una descarga y se
guardaba otra. El detalle, ronda a ronda, en `docs/seguridad-lecciones.md`; por familias, en `SECURITY.md`.

# 0046 · Parar un nodo, guardar sus claves e instalar la app del Ledger sin fiarse de lo que no puede demostrarse

**Estado:** vigente.

## Contexto

Tras cerrar la primera versión se añadieron las claves cifradas en disco, el nodo en segundo plano y el Ledger. La
ronda 15 de ataque (`docs/seguridad-lecciones.md`) encontró tres fallos graves, los tres en código «de operador», y
un problema de diseño en la app del aparato. Tenían una causa común: **actuar sobre algo que no ha demostrado ser lo
que se cree** (un número de proceso en un fichero, un guion servido por la red, una dirección dentro de una copia,
una operación con datos que nadie mira).

## Decisiones

**1. A un nodo se le pide que pare; no se mata a un número.** El nodo, al arrancar, abre un canal de control en
`127.0.0.1`, en un puerto que elige el sistema, protegido por una contraseña al azar. Puerto, contraseña y número de
proceso quedan en `<dir>/lock` (0600). El canal existe exactamente mientras el proceso vive.

- `stop` y `restart` envían «para» por ese canal. Si nadie contesta con esa contraseña, no hay nodo, diga lo que
  diga el fichero.
- El número de proceso solo sirve para **negarse a arrancar**: si el canal no contesta pero existe un proceso con
  ese número, no se arranca un segundo nodo (podría ser un nodo ocupado, o de una versión anterior) y se le dice al
  operador. Negarse es el lado seguro: dos nodos con la misma clave pueden firmar dos bloques a la misma altura.
- Hay una sola respuesta a «¿hay nodo aquí?» (`nodeState` en `src/control.js`), para el nodo y para la CLI.

**2. Todo fichero que no se puede perder se escribe de una vez.** Una única función (`src/files.js`): a un temporal,
asegurado en disco, renombrado encima; siempre 0600. La usan el nodo y la CLI para claves, configuración y registro
de firmas. Un fallo a mitad deja el fichero anterior entero.

**3. Cambiar la contraseña es todo o nada.** Recifrar son varios ficheros. Se escriben al lado (`*.rekey`), se
escribe `rekey.commit` (desde ahí el cambio está decidido) y se sustituyen. Cualquier orden posterior termina un
cambio decidido o tira los restos de uno que no llegó a decidirse. No hay un camino «normal» y otro «de
recuperación»: el normal es preparar y luego recuperar.

**4. Un fichero de clave es un dato que viene de disco.** Solo se abre si tiene exactamente la forma que escribimos,
con el coste de scrypt dentro de un margen. «Formato inesperado» y «contraseña incorrecta» se dicen por separado.

**5. La contraseña del nodo en segundo plano viaja por una tubería**, no por el entorno del proceso.

**6. La red no sirve nada que se ejecute fuera del navegador.** La app del Ledger se instala desde la propia web por
USB (WebHID): la web abre con el panel del aparato el mismo canal que la herramienta oficial de Ledger y le envía el
guion de carga publicado. No hay secreto de Ledger ni de la red de por medio; lo que protege al usuario es lo que el
aparato le enseña y le pide (permitir el instalador, identificador de la app, PIN). La alternativa por terminal son
las órdenes de la herramienta oficial, visibles; de la red solo baja el fichero de la app.

- La curva secp256k1, que WebCrypto no trae, está escrita en `root/secp256k1.js` (la web no carga código de fuera).
  No maneja nada del usuario: claves al azar de un solo uso para un canal por el que viaja una app pública.
- El instalador se prueba contra un panel simulado. Para que eso valga algo, **la herramienta oficial de Ledger se
  conecta al mismo simulador** y este descifra de ella y de la web exactamente el mismo guion
  (`test/ledger-oficial.mjs`).

**7. Una cuenta de Ledger solo entra en la bóveda preguntando al aparato.** Una copia de seguridad no puede
demostrar que una dirección sea del aparato, así que al importar una copia esas cuentas no entran: se avisa y se
vuelven a añadir con el asistente.

**8. En el aparato, una operación de la red tiene una sola presentación.** Si el método es de los que la app conoce,
o encaja exactamente en su vista legible o no se firma. La vista en bruto y la firma a ciegas quedan para apps de
terceros y métodos sin vista propia.

## Alternativas descartadas

- *Validar que el número de `lock` sea un entero positivo.* Cierra el caso de los grupos de procesos y deja intacto
  el de fondo: un número reciclado.
- *Un socket Unix en el directorio del nodo.* Es lo natural, pero su ruta tiene un límite corto (unos cien
  caracteres) y un directorio de nodo puede estar en cualquier sitio.
- *Una clave maestra del directorio que cifre las demás* (el cambio de contraseña sería una sola escritura). Más
  limpio, pero cambia el formato de claves de redes que ya existen. El cambio en dos tiempos da la misma garantía
  sin tocar el formato.
- *Mantener `curl | sh` «porque tiene la misma confianza que la web».* No la tiene: la web vive dentro del navegador.
- *Traer una librería de curvas.* Sería una dependencia servida por la red para ~150 líneas que se pueden comparar
  con la implementación de Node en cada ejecución de las pruebas.
- *Marcar las cuentas de Ledger importadas como «sin comprobar».* Más estados y más pantallas para algo que se
  rehace en medio minuto con el aparato delante.
- *Mantener la vista en bruto para operaciones de la red con datos inesperados.* Es lo que permitía firmar una
  transferencia sin ver destino ni importe.

## Consecuencias y límites conocidos

- Un nodo arrancado con una versión anterior no se puede parar con la CLI nueva (su `lock` no tiene canal): la CLI
  lo dice y da la orden manual. Desaparece al reiniciarlo una vez.
- `stop` no para un nodo que aún está recargando el libro y no atiende su canal: lo dice y hay que repetir.
- **Nada del Ledger se ha ejecutado en un aparato físico.** El instalador reproduce a la herramienta oficial contra
  un modelo del panel, no contra el firmware. Lo que falta por comprobar está en `PENDIENTES.md`.
- El instalador no verifica que el aparato sea auténtico (la herramienta oficial tampoco).
- Con un Ledger no se firman operaciones de la red con texto no ASCII ni con argumentos inesperados.
- Quien usa un nodo de entrada deshonesto sigue recibiendo la web que ese nodo quiera; lo único que no puede
  falsificar es la pantalla del aparato. El identificador de la app está también en el repositorio.
- Sin hacer, por ser cambios de núcleo: que las reglas rechacen argumentos desconocidos y que el identificador de
  cadena salga del génesis (`PENDIENTES.md`).

## Revisión (ronda 16)

Las decisiones 1, 2 y 3 estaban mal resueltas tal como se escribieron arriba; la ronda 16 lo demostró
(`docs/seguridad-lecciones.md`). Lo que queda vigente:

- **Decisión 1, bloqueo del directorio.** «Si nadie contesta, el fichero es un resto y se retira» era comprobar y
  luego actuar: dos arranques a la vez podían entrar los dos (doble firma). Ahora los bloqueos van **numerados**
  (`lock.<n>`) y solo cuenta el más alto. Tomar el directorio es crear el siguiente número con su contenido dentro,
  en una operación que falla si existe. Nunca se borra ni se sustituye el fichero que se está juzgando; los de
  número menor los retira quien acaba de ganar; quien sale marca el suyo como liberado.
- **Decisión 1, canal.** El secreto no se envía. Nodo y cliente intercambian números al azar y cada uno demuestra
  que tiene el secreto con un HMAC sobre ellos y la orden. Un programa que ocupe un puerto antiguo no puede pasar por
  nodo ni aprende el secreto.
- **Decisión 2.** El temporal de cada escritura tiene nombre propio. Con uno compartido, dos escritores del mismo
  fichero se lo pisaban. La afirmación «un fallo a mitad deja el fichero anterior entero» tiene ahora una prueba
  con dos procesos escribiendo y un tercero leyendo.
- **Decisión 3.** Ninguna orden borra ficheros de un cambio de contraseña que no es el suyo. Cada cambio lleva un
  identificador; decidirlo es crear `rekey.commit` (no sustituirlo), así que solo uno puede estar decidido.
- **Decisión 8.** Lista cerrada: para el servicio de la red, un método sin vista propia tampoco se firma. Y el texto
  libre sin efecto (una declaración, el motivo de una propuesta) se enseña simplificado en vez de rechazarse, con el
  título avisándolo: con un Ledger se puede firmar todo lo que la web deja hacer.

Límites nuevos, conocidos: tras un apagón, si el sistema ha dado el número del nodo muerto a otro programa, el nodo
no arranca hasta que el operador borra el fichero que se le indica (ante la duda no se arranca). Un usuario local
puede ocupar las pocas conexiones del canal y retrasar un `stop`. Los ficheros de un cambio de contraseña que murió
antes de decidirse se quedan en disco.

## Revisión (ronda 17)

- **Bloqueo numerado.** La revisión anterior dejaba que el ganador retirase todos los bloqueos de número menor, y con
  ello un número ya usado volvía a quedar libre: un arranque rezagado podía crearlo y entrar. Ahora: quien crea su
  número comprueba después que es el más alto y, si no lo es, se retira; solo se retira lo que queda por debajo del
  bloqueo que se acaba de juzgar. El número más alto del directorio nunca baja.
- **Decisión 8, texto simplificado.** Simplificar con pérdida solo vale para texto sin efecto (motivo de una
  propuesta, declaración de nodo). El nombre del token y la clave de un registro en una propuesta tienen efecto, y
  una propuesta puede aplicarse en la misma operación si quien la firma tiene el umbral: se enseñan exactos, con el
  código de cada carácter que la pantalla no dibuja. Lo que se dijo en la revisión anterior («no tienen efecto hasta
  que se vota») era falso.

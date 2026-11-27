# 0045 · Lo que viaja con una operación; conexiones; la hora de un bloque; reparación de un nodo en otra rama

**Estado:** vigente.

## Contexto

La ronda 12 de ataque (`docs/seguridad-lecciones.md`) encontró tres problemas de diseño y un cuarto que se decidió
no prevenir sino reparar.

## Decisiones

**1. El zip adjunto a una operación.** No va firmado por sí mismo: lo que se firma es su huella y su tamaño, dentro
de los argumentos de las dos únicas operaciones que lo usan (publicar una app; proponer un root nuevo). Por tanto:

- Un adjunto en cualquier otra operación, o que no es el que la operación dice, **invalida la operación**: no entra
  en un bloque (versión 3) y el nodo no la admite en su cola.
- **Cada byte que entra en el libro lo paga quien lo firma, salga bien la operación o no.** Para llevar un zip hay
  que poder pagar su alojamiento. Lo cobran las reglas cuando se publica bien; en cualquier otro caso (la operación
  falla, o era una propuesta de root nuevo) lo cobra el núcleo junto con la comisión.
- El zip solo se conserva en memoria si su operación salió bien.
- La cola de un nodo tiene tope de bytes de adjuntos, y un adjunto en espera por wallet.

**2. Conexiones.** Quien no ha enviado nada no ha pasado por ningún cupo: el límite está en la propia entrada. Un
nodo acepta como mucho la mitad de los descriptores que su sistema le da, un octavo de eso por origen, y cierra lo
que lleva medio minuto en silencio. Y lo más crítico que hace —guardar lo que firma y lo que decide— escribe en
ficheros que ya están abiertos: no depende de que quede un descriptor libre.

**3. La hora de un bloque no forma parte de su validez.** Que un bloque no venga fechado en el futuro ni muy atrás
depende del reloj de quien mira; es política de voto. Se juzga **una vez**, cuando el bloque se propone por primera
vez. Uno que se vuelve a proponer porque ya reunió 2/3 de votos no se rechaza por viejo, y uno decidido se aplica
siempre. (Antes, un corte de más de dos minutos a media votación paraba la red para siempre.)

**4. Reparar un nodo que se quedó solo en una rama** (`src/repair.js`). Tras un apagón simultáneo de todos los
validadores, un nodo puede conservar un bloque que la red no siguió. En vez de prevenirlo (ver alternativas), se
repara. El nodo descarta su último bloque solo si:

1. otro nodo le ofrece un bloque distinto para esa altura, que parte del mismo bloque anterior;
2. con firmas de más de 2/3 del stake que validaba esa altura;
3. y al menos un bloque más encima, también con 2/3 (dos bloques firmados en una altura son un empate; el que
   tiene continuación es el que la red siguió);
4. solo el último bloque, y nunca una altura igual o inferior a la última que ya reparó. Ese tope se guarda en
   disco y solo sube: sin él las reparaciones se encadenarían hacia atrás y, para alturas antiguas, bastarían las
   firmas de quienes validaban entonces: reescribir la historia bloque a bloque.

No se deshace nada en caliente: se anota en disco y el nodo se detiene; al arrancar quita ese bloque del libro
antes de cargar nada y sigue por el camino normal. En la altura reparada el nodo no vuelve a firmar (ya firmó ahí
otro bloque). Un nodo en producción corre bajo un supervisor que lo vuelve a arrancar.

## Lo que el stake puede y no puede hacer con esto

Dos tercios del stake haciendo trampa pueden sustituir el bloque más reciente de un nodo que aún no tenía
continuación (firmando dos bloques en la misma altura). No pueden tocar nada anterior. No es un poder nuevo: quien
tiene 2/3 ya decide qué se aprueba; lo que cambia es que el nodo afectado sigue a la mayoría en vez de atascarse.

## Alternativas descartadas

- **Guardar en disco con qué bloque está comprometido cada nodo.** Sin guardar también los votos que justifican ese
  compromiso, tras un reinicio general todos quedarían comprometidos sin poder demostrarlo y la red se pararía.
  Hacerlo bien es un registro en disco de todos los mensajes de consenso: queda en `PENDIENTES.md`.
- **Deshacer el bloque en caliente.** Estado, índices, cachés y consenso tendrían que revertirse a mano.
- **Retroceder más de un bloque.** Abre la reescritura de la historia.

## Límites

- No evita la bifurcación; la cura. Si ninguna rama tiene 2/3, no decide nada.
- Si el bloque de la red cambia quién valida, la comprobación de la continuación puede no reconocer sus firmas y no
  activarse. Falla hacia el lado seguro.
- Las conexiones desde muchas direcciones distintas pueden llenar el total: eso lo resuelve un proxy o un
  cortafuegos delante.

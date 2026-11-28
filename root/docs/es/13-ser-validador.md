# Ser validador

**Para quién es:** para quien se plantea mantener un nodo que valide, o quiere saber qué supone antes de ofrecerse.

**Qué conviene haber leído antes:** [Cómo se obtienen los tokens](03-como-se-obtienen.md), [Cómo funciona la red](11-como-funciona.md) y [Reparto y gobierno](12-reparto-y-gobierno.md).

**En qué fase está esto:** una red pequeña, en pruebas, casi de uso personal. Se entra como validador por acuerdo con el autor, que cede el stake a personas de su confianza. El contacto está al final de la página.

## Qué es validar

Un validador es un nodo con stake suficiente a su nombre. Hace dos cosas:

- **Propone bloques cuando le toca.** Toma operaciones pendientes, las ejecuta y difunde el bloque.
- **Comprueba y firma los bloques de los demás.** Ejecuta cada bloque propuesto por su cuenta y lo firma solo si obtiene exactamente el mismo resultado.

Un bloque es definitivo cuando lo firman validadores con más de dos tercios del stake que valida. Con el stake repartido, ningún validador decide solo. Al empezar no es así: mientras un nodo reúna más de dos tercios del stake que valida, sus firmas bastan para confirmar un bloque, y sin él la red se detiene.

Mantener un nodo y gobernar la red son cosas distintas. El voto lo tiene quien **aporta** el stake, no quien mantiene la máquina. Si otras personas aportan stake a tu nodo, votan ellas con lo suyo.

## Qué hace falta

**Una máquina encendida de forma estable.** Para una red pequeña basta una máquina modesta; el proyecto no ha publicado cifras de memoria ni de disco. Ten en cuenta dos límites actuales: al arrancar, el nodo vuelve a ejecutar todo el libro, y guarda el historial en memoria, así que las necesidades crecen con el uso.

**Node.js 22.7 o posterior**, y el programa del repositorio.

**Conexión estable y una dirección web a la que los demás puedan llegar.** Un nodo escucha por defecto en el puerto 8080. Para un nodo público conviene un dominio y conexión segura (HTTPS): el programa pide y renueva los certificados solo (`webchain https tu-dominio.example`), una vez que el dominio apunta a la máquina. Esa orden pasa el nodo a los puertos 80 y 443, que en la mayoría de sistemas exigen permisos especiales: tenlo en cuenta al ejecutarlo con un usuario dedicado.

**Stake.** El nodo valida cuando reúne el mínimo: ahora mismo, {{tokens:minStake}}. Puede aportarlo quien lo mantiene, otras personas o una mezcla. Hoy esa cantidad solo se consigue porque alguien te la cede.

**Saldo libre en la wallet del nodo.** El nodo firma por su cuenta la comprobación de dominios, que consume comisión (denunciar una doble firma es gratis). Con los ajustes de hoy basta muy poco: cada comprobación necesita libres {{maxfee:transfer}}.

**Tiempo y ganas de mantenerlo.** Es un programa experimental: habrá que actualizar, mirar lo que el nodo va anotando y reaccionar si algo falla.

## Qué recibes

- **Lo que no se destruye de las comisiones de los bloques que propones** (ahora mismo se destruye el {{param:burnPct}} %). Llega a la wallet del nodo. Propones en proporción al stake de tu nodo.
- **El rendimiento del stake que tú mismo hayas aportado**, en el porcentaje que fija un ajuste (ahora mismo, el {{pct:rewardBps}} % al año), mientras tu nodo valide y firme. El rendimiento del stake que te aporten otros es de ellos.
- **Voto**, en proporción a tu propio stake.

Lo que se recibe aquí es peso en la red y margen para usarla, no dinero. Con los ajustes de hoy, lo que rinde el stake de un validador da para usar la red con holgura.

## Qué arriesgas y a qué te comprometes

**El compromiso.** El stake que necesitas te lo cede alguien. No hay una cifra fijada (como mucho, del orden de un 5 % o un 10 % del total de tokens, y según se vaya viendo); seguramente como «obligado a stake» y por tramos, según el caso. Al aceptarlo, esos tokens son tuyos y no puedes sacarlos del stake hasta esa fecha. Si antes dejas de mantener el nodo no los pierdes: puedes mover ese stake a otro nodo (lo movido queda un plazo «en tránsito» antes de poder moverse otra vez). Pero mientras siga en un nodo apagado, cuenta para los dos tercios y no firma, y no rinde.

**La doble firma.** Si tu nodo firma, en el mismo intento, dos versiones distintas del mismo bloque, cualquiera puede presentar las dos firmas como prueba, y se destruye una parte del stake del nodo (ahora mismo, el {{param:slashPct}} %): del tuyo **y del de quienes te lo aportaron**. No hace falta mala fe. Las causas habituales son descuidos:

- arrancar dos nodos con la misma clave (`node.json`);
- restaurar una copia antigua del fichero de firmas del nodo (`votes.log`, en el directorio del nodo) en un validador en marcha.

**La inactividad.** Si tu nodo no firma, no hay penalización y nadie lo aparta. Pero mientras no firma, su stake no rinde, tú no propones bloques, y la web avisa a quienes te aportaron stake de que su parte no está rindiendo. Pueden llevárselo a otro nodo cuando quieran.

Hay además un efecto sobre todos: el stake de un nodo caído sigue contando para los dos tercios que hacen falta. Con bastantes nodos caídos, la red se detiene.

**La clave del nodo.** Tiene que estar en la máquina, porque el nodo firma con ella. Si se filtra, alguien puede firmar en nombre de tu nodo y provocar una penalización.

**La actualización automática.** Si la dejas activada (lo está por defecto), quien controle la wallet publicadora ejecuta código en tu máquina. Léelo antes en [Cómo funciona](11-como-funciona.md), y ejecuta el nodo con un usuario del sistema dedicado.

**Tu responsabilidad.** Es el riesgo más serio para una persona real. Quien mantiene un nodo entrega desde su máquina lo que aloja la red, y responde de ello según la ley del lugar donde vive. Para eso tienes dos herramientas:

- **Bloquear un contenido en tu nodo**, tú solo. Se hace añadiendo el contenido a la lista `block` del fichero `config.json` del nodo, con una de estas formas: `service:<identificador de la aplicación>`, `record:<almacén>:<clave>`, `name:<nombre>`, `domain:<dominio>` o `tx:<huella de la operación>`. El nodo lee esa lista al arrancar (hay que reiniciarlo para que el cambio tenga efecto), y la muestra públicamente.
- **Publicar tu declaración**: bajo qué ley operas, a qué te comprometes y cómo avisarte de un contenido. Aparece al principio de la página **Legal** para quien entra por tu nodo. Se publica desde esa misma página con la wallet del nodo, o con `webchain statement fichero.txt`. Puede hacerlo un nodo que haya propuesto al menos un bloque.

Cómo te enteras de que hay algo que bloquear: porque alguien te avisa por el contacto que hayas publicado, o porque te lo exige una autoridad. El programa no vigila el contenido por ti.

## Cómo se monta, en resumen

El fichero `README.md` del repositorio tiene el paso a paso. A grandes rasgos:

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain join https://un-nodo-de-la-red.example --url https://tu-nodo.example
webchain start
```

`join` te pide elegir una contraseña (protege la clave del nodo en el disco) y te muestra **la dirección del nodo**. El nodo descarga el libro, lo comprueba volviendo a ejecutarlo y empieza a servir. Para que valide, alguien tiene que aportar stake a esa dirección hasta llegar al mínimo.

Para un nodo estable, deja que lo arranque el sistema (el `README.md` trae un ejemplo). Ten presente que un nodo que arranca sin nadie delante necesita su contraseña de algún sitio, y las claves son entonces tan seguras como ese sitio.

## Cómo se mantiene

- **Actualizar.** Por defecto el nodo se actualiza solo con lo que publique la wallet autorizada. Puedes verlo y cambiarlo con `webchain autoupdate status`, `off` y `on`. A mano: `git pull && npm ci` y `webchain restart`.
- **Las versiones de protocolo tienen fecha.** Cuando se aprueba una, tu nodo tiene que estar actualizado antes del bloque en que entra en vigor. Si no, se detiene solo hasta que lo actualices.
- **Copias.** Guarda copia del directorio del nodo, pero **nunca restaures un fichero de firmas antiguo** en un validador en marcha: podría volver a firmar algo que ya firmó.
- **Mirar.** `webchain status` enseña el número del último bloque y cuántos validadores y nodos conocidos hay; `webchain logs`, lo que el nodo va anotando. En la web, **Red** muestra si tu nodo está firmando.
- **Repartir el riesgo.** No pongas varios validadores en la misma máquina ni en el mismo proveedor.

## La fase actual

La red empieza pequeña, y lo que se busca es ponerla a prueba a pequeña escala. Empieza con un nodo, el del autor. En esta fase el autor decide caso a caso a quién da tokens para probarla, y suma, sobre todo, nodos de personas de confianza cercana. No hay un plan cerrado sobre lo que vendrá después.

El autor está abierto a cualquier mensaje. Si quieres colaborar o ser validador, escríbele: por correo a `imoriol@duck.com`, o en `https://github.com/oegea/webchain` (esto último es público). Ayuda que cuentes quién eres, dónde estaría la máquina y cuánto tiempo puedes mantenerla.

**Siguiente:** [Seguridad del proyecto](14-seguridad-del-proyecto.md)

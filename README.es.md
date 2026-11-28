<p align="center"><img src="root/logo.svg" width="96" alt="webchain"></p>

# webchain

Una red colaborativa y descentralizada para servir sitios web y aplicaciones de forma libre. Cada nodo responde
por HTTP y sirve lo mismo: la web del servicio root (wallet, apps, libro y gobierno de la red), las apps
publicadas y una API. Todo se gestiona desde la web.

**Es un experimento técnico y personal, no un producto financiero.** Sus tokens no se venden: se dan gratis.
Miden el uso para que nadie sature la red, y deciden quién valida y quién vota. Quien quiera probar la red los pide
con el botón «Pedir tokens» de la web: la red entrega una cantidad pequeña desde un fondo dotado voluntariamente,
sin pedir ningún dato ni esperar nada a cambio (cuánto y cada cuánto son ajustes que vota el stake).

Ideada y desarrollada por [Oriol Egea](https://github.com/oegea). Repartir el gobierno de la red sigue siendo un
objetivo, y se hace cediendo stake a personas que el autor conoce; si la red no crece, el autor podrá mantenerlo
con fines didácticos. No se buscan validadores ni hay convocatoria: los nodos que validan son del autor y de
personas que conoce. El protocolo es abierto y cualquiera puede montar un nodo. Más en [docs/adr/0021](docs/adr/0021-naturaleza-del-proyecto.md).

## Cómo funciona

- **Wallet**: par de claves ed25519. Firma todo lo que cambia el estado. Las cuentas se derivan de una frase de
  24 palabras (BIP-39 + SLIP-0010, ruta `m/44'/7765'/n'/0'`), y también se pueden añadir claves sueltas.
- **Servicio (app)**: un `.zip` con una web estática (`index.html`), que se ejecuta en el navegador del visitante,
  y opcionalmente una lógica (`logic.js` o una carpeta `logic/`), que ejecutan todos los validadores con cada escritura.
- **Almacén de datos**: clave-valor adscrito a uno o varios servicios. Solo lo modifica la lógica de esos servicios.
- **Nombre de servicio**: se alquila por días (con renovación automática opcional) y apunta a un servicio:
  `<nodo>/nombre/`. Sin nombre, el servicio sigue accesible por su id: `<nodo>/<id>/`.
- **Dominio propio**: un dominio convencional (`midominio.com`) que abre directamente una app. Se alquila por
  días; cada nodo comprueba en el DNS (registro `TXT _webchain.<dominio>` = `webchain=<wallet>`) que es de quien
  lo alquiló.
- **Servicio root**: es un servicio más (`root/`). Su lógica lleva saldos, stake, nombres, servicios, ajustes y
  gobierno; su web es lo que ves al entrar a un nodo. **No tiene dueño**: solo cambia por votación.

Leer es gratis y no pasa por consenso. Escribir es una operación firmada: «la wallet W llama a la operación M del
servicio S».

### Consenso

Proof of stake con finalidad inmediata (algoritmo de Tendermint): por cada bloque se sortea un proponente según
su stake, los validadores re-ejecutan el bloque y votan en dos fases, y el bloque es definitivo con más de 2/3
del stake. La red aguanta hasta 1/3 del stake caído; con menos de 2/3 activo se detiene sin bifurcarse.
No se producen bloques si no hay operaciones.

### Gobierno

Nadie manda solo. Cambiar los ajustes de la red, el nombre del token o el propio servicio root requiere una
propuesta aprobada por más de 2/3 de todo el stake. Cada wallet vota con el peso de lo que tiene en stake, y lo
conserva aunque lo ponga en el nodo de otro: quien opera un nodo no vota por quienes le confían su stake.
La wallet fundadora recibe los tokens iniciales y nada más.

### Retirada de contenido

Nada se borra de la cadena, pero los nodos pueden dejar de servir algo: una app, una entrada de sus datos, un
nombre, un dominio o el contenido de una operación. Cualquier wallet puede pedirlo dejando un depósito, que se
reparte entre los stakers que respondan con su voto; se aprueba con más de 2/3 del stake y se puede revertir
igual. Cada operador puede además bloquear contenido en su propio nodo (`"block"` en `config.json`). Las apps
deben contar con que una entrada llegue con `hidden: true` y sin valor.

```sh
webchain propose hide '{"targets":[{"kind":"service","id":"s…"}],"category":"fraud","reason":"Suplanta a otra web."}'
webchain vote 7 yes
```

Detalle en [docs/adr/0024](docs/adr/0024-retirada-de-contenido.md); el marco legal, en la página **Legal** de la
web y en [docs/adr/0025](docs/adr/0025-marco-legal.md); la primera revisión de seguridad, en
[docs/adr/0026](docs/adr/0026-endurecimiento.md). Después ha habido 23 rondas de ataque independiente (19 con algún
fallo grave, 4 limpias): qué falló en cada una está en [docs/seguridad-lecciones.md](docs/seguridad-lecciones.md) y,
resumido por familias, en [SECURITY.md](SECURITY.md).

### Economía

El token (nombre y símbolo configurables al crear la red) tiene 6 decimales. Cada operación paga
`comisión base + cómputo × precio del cómputo`; el cómputo se mide igual en todos los nodos. Una parte de cada
pago se destruye y el resto va al validador que propone el bloque. Además, por cada nodo que firma se emite un
rendimiento anual sobre su stake, proporcional al tiempo, que cobra **quien puso ese stake** (no quien opera el
nodo): es la única forma de crear tokens nuevos.

Con los valores por defecto (`src/params.js`) una operación corriente cuesta unas 0,0004, publicar 100 KB cuesta
0,1 y un nombre largo 0,3 al mes.

### El libro

Todo movimiento de tokens queda anotado: de qué cuenta a cuál, cuánto y por qué. Las cuentas son wallets, `mint`
(emisión), `burn` (destrucción) y `stake:<nodo>`. Sumando los movimientos se obtiene exactamente el estado, y las
pruebas lo comprueban. La web (pestaña Libro) y la API lo muestran por bloque, por operación y por cuenta.

### Lógica de un servicio

```js
// logic.js — cada "export function" es una operación que una wallet puede firmar
export function sign({ name, msg }) {
  if (!msg) fail('empty_message');                          // rechazar: no se escribe nada
  if (db.get('by:' + ctx.sender)) fail('already_signed');
  db.set('by:' + ctx.sender, { name, msg, time: ctx.time });
  return { ok: true };
}
```

Se ejecuta en un intérprete de JavaScript compilado a WebAssembly (QuickJS), sin acceso a ficheros, red ni
procesos. Dispone de `db.get/set/del`, `ctx` (`sender`, `value`, `owner`, `time`, `height`…), `fail(mensaje)`,
`pay(destino, importe)`, `balanceOf(cuenta)` y `emit(tipo, datos)`. `Date` y `Math.random` son deterministas. El cómputo y la memoria están limitados.

La lógica del root está en `root/logic/`, un fichero por tema (tokens, stake, nombres, apps, gobierno).

### Cobrar desde una app

Una operación puede llevar un pago adjunto y firmado. Llega al saldo de la app antes de ejecutar su lógica, que
lo ve en `ctx.value` y decide: reenviarlo con `pay()`, anotar que ese usuario ha pagado… Si la lógica rechaza la
operación, el pago no se hace. Una app no puede anotar movimientos de tokens por su cuenta ni gastar más de lo
que tiene. Ejemplo completo en `examples/club/` (cuota de entrada y tablón solo para socios).

```js
export function join() {
  if (ctx.value < 2_000_000) fail('La cuota son 2 tokens.');
  pay(ctx.owner, ctx.value);
  db.set('member:' + ctx.sender, { since: ctx.time });
}
```

### Web de un servicio

```js
import * as wc from '/_/client.js';
const entradas = await wc.list('entry:');            // lectura directa, gratis
await wc.request('sign', { name, msg });             // abre la wallet del usuario para que firme
await wc.request('join', {}, { value: wc.tokens(2) });   // con un pago adjunto
const { address } = await wc.account();              // qué wallet usa, sin firmar nada
```

Las apps se sirven por ruta (`nodo/nombre/`), en el mismo dominio que la wallet. Para que no puedan tocarla, el
nodo las envía con una política que hace que el navegador las ejecute en un origen aislado: sin acceso al
almacenamiento del dominio ni a las páginas del root, y sin poder conectar con nada fuera de la red. A cambio,
una app no dispone de `localStorage` ni cookies: su estado vive en su almacén. Ejemplo en `examples/guestbook/`.

La web del nodo incluye una guía completa para quien quiere publicar (Apps → Cómo crear una app), y para
publicar basta arrastrar la carpeta de la app: se empaqueta en el navegador y se revisa antes de confirmar.

### Idiomas

La red solo devuelve códigos de error estables; los textos los pone cada interfaz. La web y el CLI están en
trece idiomas (`root/i18n/`): español, català, galego, euskara, aranés, English, français, Deutsch, italiano,
português, русский, 简体中文 y 日本語. El español es el original; los demás se cargan al elegirlos. Para añadir
uno: copiar `es.js`, traducirlo y registrarlo en `root/i18n.js`
([docs/adr/0027](docs/adr/0027-trece-idiomas.md)).

## Uso

Requisitos: Node ≥ 22.7. `npm install`.

```sh
alias webchain="node bin/webchain.js"

webchain init --token "Crédito" --symbol CRED    # red nueva: génesis, nodo validador y wallet fundadora
webchain start                                   # http://localhost:8080
webchain wallet export founder                   # clave privada para añadir la wallet fundadora en la web
```

A partir de ahí, desde la web: crear wallets, enviar, publicar apps, alquilar nombres y dominios, poner stake,
proponer y votar cambios, y revisar el libro. La web trae ayuda para quien empieza (Ayuda), una explicación
técnica con la referencia de la API (Cómo funciona por dentro) y una guía para crear apps. El CLI ofrece lo mismo (`webchain --help`, `--lang en`).

### HTTPS

```sh
webchain https nodo.ejemplo.com     # una vez; el nodo usará los puertos 80 y 443
webchain start
```

El nodo pide y renueva solo los certificados: el suyo y el de cada dominio verificado que apunte a una app. Quien
añade un dominio no gestiona nada: lo apunta al nodo con un CNAME. Con `--proxy` se genera en su lugar la
configuración de un proxy (Caddy) para ponerlo delante
([docs/adr/0030](docs/adr/0030-https-dominio-verificado-y-aislamiento.md)).

### Añadir nodos

```sh
webchain join http://localhost:8080 --dir .nodo2 --port 8081
webchain start --dir .nodo2
```

El nodo nuevo descarga la cadena, la verifica re-ejecutándola y sirve la red de inmediato. Para que además valide,
pon stake en su dirección. En producción, arranca cada nodo con su dirección pública: `--url https://nodo.com`.

## Pruebas

```sh
npm test
```

| Fichero | Qué comprueba |
| --- | --- |
| `test/unit.js` | Aislamiento y determinismo del intérprete; renovaciones; recompensas; frase de 24 palabras contra implementaciones de referencia |
| `test/root.js` | La lógica del root: libro que cuadra con el estado, stake, penalización, rendimiento, apps, nombres, dominios, pagos, gobierno por 2/3, token |
| `test/i18n.js` | Mismas claves en todos los idiomas; ningún texto ni código de error sin traducir |
| `test/e2e.js` | Red de 5 nodos en local: unión, stake, reglas, despliegue, pagos, dominios, gobierno, libro, caídas, pérdida de quórum, reinicio |
| `test/browser.js` | La web en Chrome real contra una red de 3 validadores (`npm run test:web`; necesita Chrome) |

## Código

| Ruta | Qué es |
| --- | --- |
| `src/kernel.js` | Núcleo: estado, cobro del cómputo, ejecución y validación de bloques |
| `src/vm.js` | Intérprete aislado y determinista para la lógica |
| `src/consensus.js` | Consenso por stake |
| `src/node.js` | Servidor HTTP, enrutado, API, índices del libro, cola de operaciones y red entre nodos |
| `src/client.js` | Librería cliente (navegador y Node), servida en `/_/client.js` |
| `src/params.js` | Constantes del núcleo y ajustes de red con sus valores por defecto |
| `root/logic/` | Reglas de la red, un fichero por tema |
| `root/*.js` | Web del root: `app.js` (arranque), `state.js`, `flows.js`, `views-*.js`, `vault.js`, `hd.js`, `zip.js`, `ui.js` |
| `root/i18n/` | Textos por idioma |
| `bin/webchain.js` | CLI |

## Decisiones de arquitectura

Cada decisión importante, con su contexto, las alternativas descartadas y lo que cuesta, está en
[`docs/adr/`](docs/adr/README.md). Lo que falta y los riesgos conocidos, ordenados por gravedad, en
[`docs/adr/0018-riesgos-y-deuda.md`](docs/adr/0018-riesgos-y-deuda.md).

## Licencia

[MIT](LICENSE). Puedes usar, modificar y redistribuir el software, también para levantar tu propio nodo o tu propia red.

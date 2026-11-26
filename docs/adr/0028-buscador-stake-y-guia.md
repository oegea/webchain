# 0028 · Buscador de la red, stake por tarjetas, nombres y dominios que se retiran de verdad, y una guía con ejemplos que se prueban

**Estado:** vigente. Amplía [0024](0024-retirada-de-contenido.md) y [0016](0016-publicacion-de-apps.md).

## Contexto

Tras probar la retirada de contenido, el autor señaló cuatro cosas:

- «La forma de pedir la retirada de un servicio es buscando la ficha de la app, pero a día de hoy cuesta mucho
  buscar fichas. La navegabilidad entre creaciones de apps, alquileres de dominios, etc., para llegar a un
  registro concreto, hay que mejorarla mucho.»
- «¿Se puede censurar un dominio también para quitárselo a quien lo tiene alquilado? Eso se debería.»
- «La interfaz para aportar stake a un nodo es muy fea y poco intuitiva, y encima me dice que no tiene la
  operación.» Y sobre el vocabulario: nada de «meter» ni verbos descuidados.
- «La página de developer tendría que explicarlo mejor. Me falta chicha: más ejemplos, muy específicos, y cosas
  como desplegar tu app automáticamente desde GitHub Actions. Un dev ha de poder empezar ultra fácil.»

## Decisión

### Un buscador para todo (`#/find`)

Una sola página, con acceso desde la cabecera, que lista **todo lo que hay en la red**: apps (también las
retiradas, marcadas), sus almacenes de datos, nombres y dominios. Se filtra al escribir y por tipo. Si lo
escrito es una dirección, la huella de una operación o un número de bloque, lleva directo a ese registro.

Cada fila ofrece lo mismo: **Abrir**, **Ficha** y **Pedir retirada**. Así, pedir una retirada ya no exige
saber dónde está la ficha: se busca y se pulsa.

Además:

- la tarjeta de una app, en cualquier lista, tiene un botón aparte que lleva a su ficha (antes solo abría la app);
- la ficha muestra los dominios que la abren y el botón de retirada, visible;
- en la actividad, el nombre o dominio de una operación enlaza a su registro;
- los buscadores de la portada y del libro, si no encuentran una coincidencia exacta, llevan aquí en vez de dar
  error;
- la pestaña de retiradas empieza con «Pedir una retirada», que lleva al buscador.

### Un nombre o dominio retirado se pierde

Hasta ahora, retirar un nombre o dominio solo hacía que los nodos dejasen de resolverlo: su titular lo
conservaba y podía seguir renovándolo. Ahora, en la lógica del root:

- **Nombre:** al aprobarse la retirada, el registro se elimina. Deja de ser de quien lo tenía.
- **Dominio:** queda bloqueado: no abre la app, no se puede apuntar, no se renueva y no se cobra renovación.
- **Ambos:** nadie puede alquilarlos mientras sigan retirados (`withdrawn`). Volver a mostrarlos por votación
  los deja libres; no se devuelven al titular anterior.

No se devuelve lo pagado por el alquiler.

*Por qué el dominio no se elimina como el nombre:* puede haber varias reclamaciones de un mismo dominio (una por
wallet), y la lógica no puede enumerarlas. Bloquear el dominio entero las inutiliza todas.

### Stake: una tarjeta por nodo

La pantalla de validadores deja de ser una tabla seguida de un formulario genérico con dos botones:

- **Tu stake**, arriba: cuánto tienes aportado, qué rinde al año, tu peso al votar y las retiradas en espera,
  con el botón para recogerlas.
- **Una tarjeta por nodo:** si valida o cuánto le falta, su stake, su peso, tu aportación y quién lo respalda.
  Cada tarjeta tiene sus dos acciones, **Aportar stake** y **Retirar**.
- Cada acción abre su propio diálogo, con lo que hay que saber antes (saldo disponible, rendimiento, días de
  espera, riesgo de penalización) y validación del importe.

**El fallo «no tiene la operación».** El formulario antiguo distinguía «aportar» de «retirar» por el botón que
se pulsaba, usando una función del navegador que no todos tienen. Donde faltaba, la operación viajaba sin
nombre y la red respondía que no existía. Con un diálogo por acción, el nombre de la operación ya no depende
del navegador.

**Vocabulario.** En español se dice «aportar stake» en toda la interfaz. En las traducciones nuevas se pidió el
verbo cuidado de cada idioma; en catalán, gallego y francés los textos antiguos aún usan el equivalente de
«poner», pendiente de unificar.

### La guía, en seis páginas

`#/dev` pasa de una página con ocho apartados a seis páginas:

1. **Empezar:** una app completa en dos ficheros y cuatro pasos; cómo probarla en una red local.
2. **La web y los datos:** leer, cómo nombrar claves, pintar sin riesgo de inyección, refrescar, saber quién
   visita, pedir una firma y qué errores pueden llegar.
3. **La lógica:** qué es determinista y por qué, lo que hay disponible, permisos, cuánto consume una operación,
   varios ficheros y versiones nuevas.
4. **Ejemplos completos:** notas por wallet, encuesta, blog con comentarios, club de pago, tienda con pedidos y
   reembolso, y sorteo.
5. **Publicar:** arrastrando, desde la terminal, **automáticamente desde GitHub Actions** (y GitLab) y con
   dominio propio.
6. **Referencia:** funciones, límites con su valor actual, API HTTP, uso desde un programa, contenido retirado
   y lista de comprobación.

Tres reglas:

- **Los ejemplos de lógica se ejecutan en las pruebas.** Viven en `root/dev-examples.js`; `test/root.js` publica
  cada uno en una red de bolsillo y comprueba su comportamiento, pagos y reembolsos incluidos. Un ejemplo que
  deje de funcionar rompe la batería.
- **El código va en inglés**, como es costumbre, y es el mismo en todos los idiomas; se traduce la explicación.
- Cada bloque de código lleva el nombre del fichero y un botón para copiarlo.

### Publicar desde una automatización

El CLI acepta la clave de la wallet en la variable `WEBCHAIN_KEY`, sin ficheros en disco:

```sh
WEBCHAIN_KEY=… webchain deploy . --update s1f… --node https://nodo.example
```

Es lo que usa el flujo de GitHub Actions de la guía. Se recomienda una wallet solo para publicar, con poco
saldo: quien tenga esa clave puede publicar versiones de la app y gastar ese saldo, nada más.

## Alternativas descartadas

- **Un buscador en el servidor.** El nodo ya entrega las listas; filtrar en el navegador basta para una red de
  este tamaño. No escalará a decenas de miles de registros (ver consecuencias).
- **Devolver el nombre retirado a su titular al revertir.** Convertiría la reversión en una restitución; se
  prefirió que quede libre.
- **Reembolsar el alquiler de lo retirado.** Premiaría alquilar para suplantar.
- **Un permiso de «solo publicar»** para la clave de la automatización. Sería mejor que una wallet aparte, pero
  exige delegación de permisos en la lógica del root. Pendiente.
- **Una acción de GitHub empaquetada** (`uses: oegea/webchain-deploy`). Más corto de escribir, pero es otro
  artefacto que mantener; tres líneas de `run` son transparentes.
- **Ejemplos como repositorios aparte.** Se desincronizan; en la guía y probados no pueden.

## Consecuencias

- Cualquier registro se alcanza desde la cabecera en dos pasos, y pedir una retirada ya no requiere conocer la
  red.
- El buscador descarga hasta 1.000 registros de cada tipo y filtra en el navegador. Con una red grande quedará
  incompleto y lento: hará falta búsqueda en el nodo.
- Retirar un nombre es ahora irreversible para su titular. Una mayoría de 2/3 puede quitar un nombre a
  cualquiera; queda escrito por qué y quién lo votó.
- La guía instala el CLI con `npm install -g github:oegea/webchain`: depende de que el repositorio sea público (hoy es privado: hasta que se abra, esos comandos solo le funcionan a su autor)
  para quien la sigue, y de Node 22.7 o posterior. No hay paquete publicado en npm.
- El sorteo de ejemplo usa azar derivado del bloque. La guía advierte de que el validador que propone puede
  influir en él.
- 186 textos nuevos, traducidos a los trece idiomas de forma automática, sin revisión nativa
  ([0027](0027-trece-idiomas.md)).
- Probado: nombres y dominios retirados (`test/root.js`); los ocho ejemplos de lógica (`test/root.js`);
  publicación con `WEBCHAIN_KEY`, y que una clave ajena no puede (`test/e2e.js`); guía, buscador y stake en
  navegador (`test/browser.js`). El flujo de GitHub Actions en sí no se ha ejecutado en GitHub: se ha probado el
  comando que lanza.

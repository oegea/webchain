# 0021 · Qué es el proyecto, qué no es y a dónde va su gobierno

**Estado:** vigente. Es una decisión de planteamiento, no técnica; condiciona cómo se describe todo lo demás.

## Contexto

La web, al explicar los costes, usaba el lenguaje habitual de las redes de este tipo: «comisión», «cuesta»,
«moneda». Su autor pidió corregir el planteamiento:

- Es **una red colaborativa y descentralizada pensada para servir sitios web de forma libre**.
- Los tokens se obtienen **siendo validador o recibiéndolos de la comunidad** para empezar.
- La red se ha creado como **experimento técnico, no para especular**. «Ya hay muchas redes para especular; aquí
  hemos querido llevar el blockchain a cualquier tipo de usuario de forma intuitiva y con una utilidad clara».
- El token **no es un mecanismo de especulación ni se entrega por contraprestación económica**.
- La tecnología ha sido ideada y desarrollada por **Oriol Egea** ([github.com/oegea](https://github.com/oegea)).
- El objetivo es que **el gobierno y la titularidad de la red sean asumidos por otras personas de forma
  gradual**, hasta ceder su control completo siguiendo las normas del sistema. Eso, si la red crece; si no, el
  autor puede mantener el gobierno con fines didácticos. En todo caso se busca incorporar a otras personas como
  validadores.

## Decisión

### Cómo se describe el proyecto

En la web, el README y la documentación:

| En lugar de | Se dice |
| --- | --- |
| «cuesta», «pagar» | «consume»: guardar algo consume una cantidad mínima de tokens |
| «moneda» | «la unidad de la red» |
| «comprar tokens» | no existe: no se venden |
| «usar la red cuesta dinero» | «no se compra nada»; leer es libre y guardar consume tokens que no se venden |

La función del token se explica por lo que hace: **medir el uso** para que nadie pueda saturar la red, y
**decidir quién valida y quién vota**.

Se mantiene el vocabulario técnico donde describe un mecanismo (comisión, stake, rendimiento), porque es el que
permite entender y auditar la red, pero sin presentarlo como un producto financiero.

### Una página «Acerca de»

`#/about`, enlazada desde la bienvenida y el pie de todas las páginas:

1. **Qué es**.
2. **Qué no es**: ni producto financiero, ni inversión, ni servicio con garantías; los tokens no se venden ni se
   entregan a cambio de nada.
3. **Para qué sirven los tokens** y cómo se consiguen.
4. **Quién está detrás** y el compromiso de traspaso gradual del gobierno.
5. **Cómo está repartido hoy**: el porcentaje del stake que ha puesto la wallet fundadora, calculado en vivo a
   partir del libro. Es la medida honesta de cuánto queda por descentralizar.
6. **Cómo participar** como validador.
7. **Aviso**.

Las preguntas frecuentes incluyen «¿Es esto una inversión? ¿Puedo comprar tokens?», «¿Quién ha hecho esto y
quién lo controla?» y «¿Puedo participar como validador?».

### El traspaso del gobierno ya tiene mecanismo

No hace falta inventar nada: el gobierno es por stake ([0007](0007-gobierno-por-stake.md)). Ceder el control es
repartir tokens a otras personas y que los pongan en stake; cuando la wallet fundadora baje de 2/3 del stake deja
de poder decidir sola, y cuando otros superen 2/3 pueden decidir sin ella. Cada paso queda en el libro.

### Sobre la regulación

El autor entiende que, al no ofrecerse el token al público ni entregarse a cambio de contraprestación, y al no
estar pensado como inversión, el proyecto no constituye una oferta de criptoactivos. **La web lo expresa así:
como lo que el proyecto entiende, apoyado en hechos comprobables, y no como una conclusión jurídica.**

Esta redacción es deliberada. Afirmar de forma categórica que una norma «no aplica» es una declaración legal
que solo puede sostener un profesional, y una web que la hace por su cuenta se expone más que una que describe
con exactitud lo que hace y lo que no. Los hechos que sí se pueden afirmar, y de los que depende esa postura,
son:

- los tokens no se venden;
- no se entregan a cambio de dinero ni de ninguna otra contraprestación;
- no hay preventa, mercado ni intermediarios promovidos por el proyecto;
- no se promete valor ni rentabilidad;
- es un proyecto de experimentación técnica, de código abierto.

## Alternativas descartadas

- **Dejar el lenguaje financiero habitual.** Es más familiar para quien viene de otras redes, pero describe mal
  el proyecto y atrae la expectativa equivocada.
- **Quitar el token.** La red necesita algo escaso para limitar el abuso y para decidir quién valida; sin eso,
  cualquiera podría saturarla o controlarla creando identidades gratis.
- **Afirmar en la web que la regulación no aplica.** Descartado por lo explicado arriba.
- **Un calendario fijo de traspaso del gobierno.** Prematuro: depende de que haya personas dispuestas a validar.

## Consecuencias

- Quien llega entiende desde la portada que no hay nada que comprar.
- El compromiso de traspaso es público y verificable: la página «Acerca de» muestra el reparto real.
- **Si los hechos cambian, la postura cambia.** Si en algún momento los tokens se vendieran, se listaran en un
  mercado o se promocionaran como inversión, todo lo anterior dejaría de ser cierto y habría que buscar
  asesoramiento jurídico antes de hacerlo.
- El proyecto no controla lo que terceros hagan con los tokens (por ejemplo, intercambiarlos entre sí). La web
  lo advierte: si alguien ofrece comprarlos o venderlos, no tiene que ver con el proyecto.
- El rendimiento del stake y el vocabulario de «stake» siguen pareciéndose al de un producto financiero. Se
  explican como lo que son (el incentivo para mantener un nodo), pero es el punto donde la descripción exige
  más cuidado.
- Mientras la wallet fundadora tenga casi todo el stake, «descentralizada» describe la arquitectura, no todavía
  el gobierno. La web no lo oculta.

## Revisión (posición actual sobre el reparto)

Este documento describe el reparto y la incorporación de validadores como se planteaban entonces. La posición actual es otra: el token no se vende y se da gratis a quien lo pide para probar la red; no se buscan validadores ni hay convocatoria, y el stake solo se cede a personas que el autor conoce personalmente, hablándolo con ellas, sin condiciones ni cantidades publicadas. El protocolo es abierto y cualquiera puede montar un nodo. Está explicada en `root/docs/es/02-el-token.md`, `root/docs/es/13-ser-validador.md` y `root/docs/es/15-el-token-y-la-ley.md`.

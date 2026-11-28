# Correcciones a los textos de la página Legal y afines (`root/i18n/*.js`)

Salen de la revisión final de la documentación: son frases de la web que contradicen al código o a la documentación
nueva. Para cada clave: el problema y la frase o el fragmento nuevo EN ESPAÑOL. En cada idioma se corrige el mismo
fragmento dentro del texto existente de esa clave (no se reescribe el párrafo entero salvo que se indique), con la
terminología que ya usa ese idioma. Las variables `{…}` del texto original se conservan tal cual.

| Clave | Problema | Qué debe decir (español) |
| --- | --- | --- |
| `legal.data.1` | Dice que lo guardado «no puede borrarse»; existe el borrado | Párrafo entero: «Todo lo que se guarda en la red es público. Lo que guardan las aplicaciones solo puede borrarse con una votación del 80 % del stake, y de lo borrado queda rastro; las direcciones de wallet y los movimientos de tokens no se borran nunca. No escribas en ella datos personales, tuyos o de otras personas.» |
| `legal.data.4` | «Como nada puede borrarse del registro…» | Párrafo entero: «El derecho de supresión que reconoce la normativa de protección de datos se atiende dejando de mostrar el dato y, en los casos graves, borrándolo de los nodos, mediante el procedimiento del apartado 6. Ninguna de las dos cosas alcanza a las copias que alguien haya hecho antes, ni a las direcciones y movimientos. Es una limitación propia de esta tecnología, y es preferible conocerla antes de usarla que descubrirla después.» |
| `legal.gdpr.a.1` | «sin poder enviar nada a servidores ajenos a la red» | Sustituir ese final por: «se ejecutan aisladas: no pueden hacer peticiones a servidores ajenos a la red, aunque sí abrir un enlace, una ventana o un formulario hacia otra web.» |
| `legal.gdpr.f.1` | «no pueden enviar información a terceros»; «un medio inmediato en cada nodo» | «las aplicaciones no pueden hacer peticiones a terceros»; «un medio en cada nodo, que depende solo de quien lo mantiene» |
| `legal.gdpr.e.2` y `legal.takedown.more.1` | el operador deja de servirlo «de inmediato» | «sin esperar a nadie (tiene que reiniciar su nodo)» |
| `legal.gdpr.e.3` | la retirada «está al alcance de cualquiera y sin coste de entrada» | «pedirla a quien mantiene un nodo está al alcance de cualquiera; pedirla a toda la red exige una wallet, un depósito y la comisión» |
| `legal.takedown.1` | lo retirado, «nadie accede a él a través de la red» | «deja de mostrarse en la web y en las consultas; sigue en el libro, que cada nodo entrega entero a quien se lo pide» |
| `legal.takedown.li4` | el depósito «se reparte entre quienes votaron» | «se reparte entre los primeros veinte que votaron, según su stake, incluido quien la pidió si tiene stake» |
| `mod.report.text` | «…y no se devuelve» | «…que se reparte entre los primeros veinte que voten (también tú, si tienes stake)» |
| `legal.trade.1` y `legal.trade.3` | «Este proyecto rechaza que el token se venda…»; «en contra del espíritu de la red» | Idea a expresar en lugar de esas frases: «El autor no vende el token ni lo presenta como inversión. Lo que haga cada cual con los suyos no depende de él; quien lo ofrezca al público lo hace por su cuenta y asume las obligaciones legales que le correspondan.» |
| `legal.resp.b.2` | «Su objetivo declarado es que la red se descentralice… lo antes posible» | Sustituir esa frase por: «No hay un plan con fechas: la red empieza pequeña, y el gobierno pasaría a otras personas en la medida en que reciban stake.» |
| `legal.resp.b.3` | al bajar de dos tercios «carece de capacidad para imponer o impedir decisión alguna» | «deja de poder imponer decisiones; mientras conserve un tercio o más aún puede impedirlas, y mientras controle la wallet publicadora conserva ese otro poder» |
| `legal.who.author.d` | «no recibe pago alguno por el uso de la red» | «no cobra en dinero por el uso de la red; mientras su nodo proponga los bloques, recibe en tokens la parte de las comisiones que no se destruye» |
| `legal.token.2` | «Solo se obtiene de dos maneras» | «Se crea de una sola manera, el rendimiento del stake; y se recibe además por cesión de otro participante, por las comisiones de los bloques que se proponen y por repartos menores que fijan las reglas.» |
| `legal.token.b.li4` | dos supuestos «que describen con exactitud cómo se obtienen aquí» | «que el autor entiende que describen cómo se obtienen aquí, con la salvedad de que el rendimiento lo recibe quien respalda un nodo, no solo quien lo mantiene» |
| `legal.token.b.cite` | no cita el art. 4.2 ni el 4.3.c) | Añadir a la lista: «artículo 4, apartado 2, y apartado 3, letra c)» |
| `legal.token.c.2` | «mientras una sola wallet reúna la mayoría del stake… El apartado 7 muestra la situación real en cada momento» (ese resumen ya no existe) | «mientras una sola persona reúna la mayoría del stake, el gobierno de la red no está descentralizado, aunque su arquitectura lo esté.» (sin la frase sobre el apartado 7) |
| `legal.trade.4` | «no un compromiso para el futuro» | Añadir al final: «El autor sí asume un compromiso sobre su propia conducta: si lo que hace dejara de estar cubierto, lo anunciará antes en esta web y cumplirá las obligaciones que correspondan antes de seguir.» |
| `help.stake.a` y `validators.yours.help` | el rendimiento «se abona en tu wallet con cada bloque» | El rendimiento se acumula mientras el nodo valida y hay que cobrarlo (botón «Cobrar»); no llega solo a la wallet |
| `wallets.lead` | (comprobar) «se bloquea sola tras 15 minutos sin actividad» | Es cierto ahora; precisar «sin usarla» si el idioma lo permite |

Notas:
- Si en un idioma la clave no contiene la frase problemática (porque se tradujo de otra forma), ajusta el sentido.
- No cambies claves ni variables; no añadas ni quites claves. `node test/i18n.js` debe seguir en verde.

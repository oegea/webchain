# Pasada 7 · cambios en `root/i18n/es.js` respecto al commit `d04777e`

Por clave: texto anterior y texto nuevo **exactos**. Las claves no cambian de nombre (siguen llamándose `offers.*`, `err.offer_pending`, `grant.review.offer`…: son identificadores del código), ni cambian sus variables `{…}`: `node test/i18n.js` exige las mismas claves y las mismas variables en los 13 idiomas.

Dos motivos de cambio:

- **«Pedir tokens».** Los tokens ya no se piden al autor: se piden con el botón, y la red los entrega sola. Claves: `home.empty.text`, `faq.get.a`, `about.token.3`, `legal.token.b.li1`.
  - `home.empty.text` solo se ve cuando la red **no** está entregando (por eso dice «Ahora mismo no las hay»): cuando entrega, en su lugar sale el recuadro «Pedir tokens».
  - `legal.token.b.li1` es de la página Legal: tradúcela con especial cuidado. Aquí sí se conserva el término de la norma (el final de la clave, sobre el título II, no cambia).
- **Fuera «oferta».** Una cesión con restricción pendiente de aceptar ya no se llama «oferta» en ningún sitio, y los avisos de Gobierno y del CLI sobre proponer reglas ya no dicen que la web «ofrece». En tu idioma, quita el equivalente que usaras (también donde el español no lo llevaba y tu traducción sí). Claves: `grant.text`, `grant.review.offer`, `offers.in`, `offers.out`, `offers.cancel`, `err.offer_pending`, `err.no_offer`, `why.grant_back`, `acct.offers`, `cli.offered`, `cli.grant_back`, `hold.offers`, `send.restrict.hint`, `send.restrict.offered`, `cli.release.root_old_rules`, `software.help.root`.
  - `hold.offers` («Cesiones pendientes») es el rótulo que citan `send.restrict.offered` y la documentación (páginas 02, 03 y 05): tiene que ser idéntico en los tres sitios.
  - Repasa además, en tu idioma, las claves que en español no llevaban la palabra pero pueden llevarla en la traducción: `offers.in.help`, `offers.accept.title`, `offers.accept.text`, `hold.offers.out.help`, `grant.*`, `send.restrict.*`, `cli.grant_accepted`.

Vocabulario y prueba permanente (lista `VETADOS` de `test/docs.js`): ver `CAMBIOS-DOCS.md`, «Antes de traducir». Lo esencial: «pedir», nunca «reclamar» (*claim*); nunca «airdrop», «faucet» o «grifo»; «gratis» sin matiz de promoción; nada de precio ni de mercado.

Otras claves nuevas que puedas ver en `es.js` (`home.all_wallets`, `home.detail`, `home.todo`, `home.total`, `wallets.detail`, `hold.summary2`) **no son de esta pasada**: las añadió otro trabajo, ya con sus trece traducciones.

## Claves que cambian

### `home.empty.text`

Antes:

~~~~
Puedes abrir cualquier app, pero para guardar algo o publicar necesitas unos pocos {token}. No se compran: se dan gratis. Pídeselos al autor indicando tu dirección.
~~~~

Ahora:

~~~~
Puedes abrir cualquier app, pero para guardar algo o publicar necesitas unos pocos {token}. No se compran: la red los da gratis con el botón «Pedir tokens», que aparece aquí cuando hay entregas. Ahora mismo no las hay. También puede enviártelos quien ya tenga: dale tu dirección.
~~~~

### `faq.get.a`

Antes:

~~~~
No se compran: se dan gratis. Si quieres probar la red, pídeselos al autor indicando tu dirección de wallet (empieza por "w" y es pública). Recibirás una cantidad pequeña, sin condiciones.
~~~~

Ahora:

~~~~
No se compran: se dan gratis. Si quieres probar la red, pulsa «Pedir tokens» en Inicio: la red entrega una cantidad pequeña, la misma para cualquiera que la pida, sin condiciones y sin pedir ningún dato. Cuánto entrega y cada cuánto son ajustes que vota el stake; si la cantidad está a cero, el botón no aparece.
~~~~

### `about.token.3`

Antes:

~~~~
Se dan gratis: quien quiera probar la red puede pedírselos al autor indicando una dirección de wallet. Los tokens nuevos los crean las reglas para quien aporta stake a un nodo que valida.
~~~~

Ahora:

~~~~
Se dan gratis: quien quiera probar la red los pide con el botón «Pedir tokens», sin dar ningún dato. Los tokens nuevos los crean las reglas para quien aporta stake a un nodo que valida.
~~~~

### `legal.token.b.li1`

Antes:

~~~~
El token no se vende; se da gratis. Nadie lo ofrece a cambio de dinero ni de otra contraprestación, y no tiene precio. Quien quiera probar la red puede pedir tokens al autor indicando una dirección de wallet; recibe una cantidad pequeña, más o menos la misma para todos, sin condiciones: no se pide ni se guarda nada más y no se espera nada a cambio. El autor puede no atender una petición. El título II del Reglamento, que regula las ofertas públicas de criptoactivos y exige a quien oferta ser una persona jurídica y publicar un libro blanco de criptoactivos, no se aplica cuando el criptoactivo se oferta gratuitamente (artículo 4, apartado 3, letra a).
~~~~

Ahora:

~~~~
El token no se vende; se da gratis. Nadie lo ofrece a cambio de dinero ni de otra contraprestación, y no tiene precio. Quien quiera probar la red pide tokens con el botón «Pedir tokens» de esta web, y la red entrega automáticamente una cantidad pequeña, la misma para cualquiera que la pida, desde un fondo dotado voluntariamente. No hay condiciones: pedir no cuesta comisión, no se pide ningún dato, no se elige a quién se entrega y no se espera nada a cambio. El título II del Reglamento, que regula las ofertas públicas de criptoactivos y exige a quien oferta ser una persona jurídica y publicar un libro blanco de criptoactivos, no se aplica cuando el criptoactivo se oferta gratuitamente (artículo 4, apartado 3, letra a).
~~~~

### `grant.text`

Antes:

~~~~
Lo que cedes pasa a ser de quien lo recibe, con una condición que la red hace cumplir durante el plazo que indiques. Es una oferta: quien la recibe tiene que aceptarla, y hasta entonces puedes retirarla. Una vez aceptada, nadie, ni tú, puede cambiarla ni recuperar lo cedido. Para enviar sin condiciones, usa «Enviar». Para repartir con plazos distintos, haz varias cesiones.
~~~~

Ahora:

~~~~
Lo que cedes pasa a ser de quien lo recibe, con una condición que la red hace cumplir durante el plazo que indiques. Queda pendiente: quien la recibe tiene que aceptarla, y hasta entonces puedes retirarla. Una vez aceptada, nadie, ni tú, puede cambiarla ni recuperar lo cedido. Para enviar sin condiciones, usa «Enviar». Para repartir con plazos distintos, haz varias cesiones.
~~~~

### `grant.review.offer`

Antes:

~~~~
Los tokens salen ahora de tu saldo y quedan apartados hasta que quien los recibe acepte. Mientras no acepte, puedes retirar la oferta. Aceptada, no se puede deshacer, y el plazo cuenta desde ese día.
~~~~

Ahora:

~~~~
Los tokens salen ahora de tu saldo y quedan apartados hasta que quien los recibe acepte. Mientras no acepte, puedes retirar la cesión. Aceptada, no se puede deshacer, y el plazo cuenta desde ese día.
~~~~

### `offers.in`

Antes:

~~~~
{from} te ofrece una cesión:
~~~~

Ahora:

~~~~
{from} te ha enviado una cesión, pendiente de que la aceptes:
~~~~

### `offers.out`

Antes:

~~~~
Oferta pendiente para {to}:
~~~~

Ahora:

~~~~
Cesión pendiente para {to}:
~~~~

### `offers.cancel`

Antes:

~~~~
Retirar la oferta
~~~~

Ahora:

~~~~
Retirar la cesión
~~~~

### `err.offer_pending`

Antes:

~~~~
ya hay una oferta tuya pendiente para esa wallet: espera a que la acepte o la rechace, o retírala
~~~~

Ahora:

~~~~
ya hay una cesión tuya pendiente para esa wallet: espera a que la acepte o la rechace, o retírala
~~~~

### `err.no_offer`

Antes:

~~~~
no hay ninguna oferta pendiente de esa wallet
~~~~

Ahora:

~~~~
no hay ninguna cesión pendiente de esa wallet
~~~~

### `why.grant_back`

Antes:

~~~~
Oferta de cesión rechazada o retirada
~~~~

Ahora:

~~~~
Cesión rechazada o retirada
~~~~

### `acct.offers`

Antes:

~~~~
Ofertas de cesión pendientes
~~~~

Ahora:

~~~~
Cesiones pendientes de aceptar
~~~~

### `cli.offered`

Antes:

~~~~
Oferta hecha: {amount}, apartados hasta que la acepten. Puedes retirarla con "webchain grant-cancel <wallet>".
~~~~

Ahora:

~~~~
Cesión enviada: {amount}, apartados hasta que la acepten. Puedes retirarla con "webchain grant-cancel <wallet>".
~~~~

### `cli.grant_back`

Antes:

~~~~
Oferta deshecha: {amount} vuelven a quien los ofreció.
~~~~

Ahora:

~~~~
Cesión deshecha: {amount} vuelven a quien los cedía.
~~~~

### `hold.offers`

Antes:

~~~~
Ofertas pendientes
~~~~

Ahora:

~~~~
Cesiones pendientes
~~~~

### `send.restrict.hint`

Antes:

~~~~
Una sola restricción por envío, de {min} como mínimo. Quien lo recibe tiene que aceptarla; hasta entonces puedes retirar la oferta.
~~~~

Ahora:

~~~~
Una sola restricción por envío, de {min} como mínimo. Quien lo recibe tiene que aceptarla; hasta entonces puedes retirar la cesión.
~~~~

### `send.restrict.offered`

Antes:

~~~~
Oferta enviada. Falta que quien la recibe la acepte. La tienes en tu cartera, en «Ofertas pendientes».
~~~~

Ahora:

~~~~
Cesión enviada. Falta que quien la recibe la acepte. La tienes en tu cartera, en «Cesiones pendientes».
~~~~

### `cli.release.root_old_rules`

Antes:

~~~~
Aviso: las reglas vigentes en la red son anteriores y no han anotado la huella de las reglas y la web de esta versión ({hash}), así que la web no podrá ofrecerlas. Propónlas una vez a mano: webchain propose upgrade root. A partir de ahí se anotará.
~~~~

Ahora:

~~~~
Aviso: las reglas vigentes en la red son anteriores y no han anotado la huella de las reglas y la web de esta versión ({hash}), así que la web no podrá mostrar el botón para proponerlas. Propónlas una vez a mano: webchain propose upgrade root. A partir de ahí se anotará.
~~~~

### `software.help.root`

Antes:

~~~~
Cada versión trae también las reglas de la red y esta web. Esas no se aplican solas: la wallet publicadora solo anota su huella. Si son distintas de las vigentes, quien tiene stake puede proponerlas arriba, en esta página, y el stake las vota como cualquier cambio de reglas. Lo mismo con el protocolo: cuando el software entiende uno más nuevo que el que usa la red, aquí se ofrece proponer el paso.
~~~~

Ahora:

~~~~
Cada versión trae también las reglas de la red y esta web. Esas no se aplican solas: la wallet publicadora solo anota su huella. Si son distintas de las vigentes, quien tiene stake puede proponerlas arriba, en esta página, y el stake las vota como cualquier cambio de reglas. Lo mismo con el protocolo: cuando el software entiende uno más nuevo que el que usa la red, aquí aparece el botón para proponer el paso.
~~~~

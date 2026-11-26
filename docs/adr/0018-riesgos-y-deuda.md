# 0018 · Riesgos conocidos y lo que falta

**Estado:** vivo. Se actualiza cuando algo se resuelve o aparece algo nuevo.

Este documento no recoge una decisión, sino lo que **no** se ha decidido o no se ha hecho todavía, ordenado por
gravedad. Sirve para no engañarse sobre el estado del proyecto: funciona como red de pruebas entre gente de
confianza; no está lista para custodiar valor ni para operar con desconocidos.

## Graves: afectan a la seguridad de la red

### 1. La penalización de stake es parcial

*Resuelto en lo principal* ([0022](0022-penalizacion-y-espera.md)): la doble firma de votos se penaliza y el
stake retirado queda en espera unos días.

*Lo que falta:* penalizar la doble propuesta y una doble firma real probada entre nodos en marcha. Que un
validador recuerde lo que firmó tras un reinicio ya está resuelto ([0026](0026-endurecimiento.md)).

### 2. Una versión defectuosa del root no tiene vuelta atrás

Si se aprueba una versión del servicio root con un fallo en el gobierno, no se podría aprobar la corrección.
Hoy la única salida es que los operadores actualicen el software del nodo de forma coordinada.

*Qué haría falta:* conservar la versión anterior y que un umbral bajo de stake (por ejemplo 1/3) pueda volver a
ella; y un plazo entre aprobar y aplicar una versión.

### 3. La red entre nodos está abierta

*Resuelto en parte* ([0026](0026-endurecimiento.md)): los pares se comprueban antes de aceptarlos y hay límites
de tráfico por origen y de operaciones en cola por wallet.

*Lo que falta:* los mensajes entre nodos no van autenticados más allá de las firmas de su contenido, y los
límites por dirección de origen no frenan un ataque distribuido.

### 4. El navegador confía en el nodo

Quien opera un nodo puede servir una web del root modificada (y robar la contraseña maestra de quien entre por
él) o datos falsos. La huella del código de cada servicio está en la cadena, pero el navegador no la comprueba.

*Qué haría falta:* pruebas de estado verificables en el cliente, o una extensión/monedero que no dependa de la
web servida. Mientras tanto: para importes serios, nodo propio.

## Importantes: afectan a usuarios

### 5. Suplantación de la wallet desde una app

Las apps se sirven en el mismo dominio que la wallet ([0009](0009-apps-por-ruta-aisladas.md)). No pueden
tocarla, pero sí dibujar una pantalla falsa que pida la contraseña maestra; la barra de direcciones mostrará el
dominio del nodo. No tiene solución técnica completa con rutas.

*Mitigado, no resuelto:* cada usuario tiene un sello de tres símbolos que solo la web real puede mostrar
([0020](0020-sello-sesion-y-ayuda.md)). Depende de que el usuario se fije.

### 6. Nombres caducados

Sin registro en dos pasos ni periodo de gracia, alguien puede quedarse con un nombre recién caducado y apuntarlo
a una app que suplante a la original ([0013](0013-nombres-de-servicio.md)).

### 7. Lo publicado ocupa para siempre

Se paga una vez por publicar o escribir, y queda en todos los nodos indefinidamente
([0008](0008-economia.md), [0016](0016-publicacion-de-apps.md)).

### 8. Recuento de cómputo de grano grueso

Depende de la versión exacta del intérprete, y una llamada nativa muy cara podría no contarse
([0003](0003-interprete-quickjs-wasm.md)).

### 8 bis. Dominios propios: dependen de un nodo y de su DNS

Un dominio propio apunta a un nodo concreto y cada nodo verifica el DNS por su cuenta
([0019](0019-dominios-propios.md)). Si ese nodo cae, el dominio cae; y el certificado TLS es cosa del operador.

## De escala y mantenimiento

### 9. Sin versiones del protocolo

Un cambio en el núcleo que altere el resultado de ejecutar bloques antiguos rompe la cadena existente. Durante el
desarrollo se ha resuelto recreando la red local; con una red real no se puede.

*Primer paso dado:* los ajustes iniciales forman parte del génesis de cada red, y la lógica del root incorpora
por sí misma los ajustes añadidos después. Con eso, la función de dominios llegó a una red ya existente por
votación, sin recrearla. Falta lo mismo para cambios del núcleo.

### 10. Todo en memoria y re-ejecución completa

El estado, la cadena y los índices viven en memoria; un nodo nuevo re-ejecuta todo
([0015](0015-red-entre-nodos-y-persistencia.md)).

### 11. Un solo intérprete, una operación cada vez

Suficiente para decenas o cientos de operaciones por segundo.

## Funcionalidad pendiente

- Llamadas entre servicios.
- Operaciones patrocinadas por la app (que pague ella la comisión de sus usuarios).
- Llamadas al exterior verificadas por comparación entre validadores.
- Listas de bloqueo locales por nodo.
- Comisión del operador sobre el rendimiento del stake.
- Lecturas por rangos y con paginación en almacenes grandes.
- Aceptar lógica en WebAssembly además de JavaScript.

## Legal

El proyecto no ha recibido asesoramiento jurídico. Su posición razonada, con las normas en que se apoya y sus
límites, está en [0025](0025-marco-legal.md), y el modo de retirar contenido en
[0024](0024-retirada-de-contenido.md). Su planteamiento (experimento técnico; tokens que no se
venden ni se entregan a cambio de nada) y la forma de expresarlo están en
[0021](0021-naturaleza-del-proyecto.md). Si esos hechos cambiasen —venta, listado en un mercado, promoción como
inversión— habría que asesorarse antes. Quien opera un nodo sirve contenido de terceros.

## Lo que ya se resolvió y por qué figura aquí

Para que no vuelva a aparecer:

| Problema | Cómo se resolvió |
| --- | --- |
| Ejecución no verificable (contenedor por petición) | Lógica determinista ([0002](0002-web-estatica-y-logica-determinista.md)) |
| Peticiones inventadas y vaciado de saldo | Lecturas gratis, escrituras firmadas ([0004](0004-lecturas-gratis-escrituras-firmadas.md)) |
| Apps que comparten origen con la wallet | Aislamiento por el navegador ([0009](0009-apps-por-ruta-aisladas.md)) |
| Recompensa fija por bloque, explotable fabricando bloques | Rendimiento por tiempo ([0008](0008-economia.md)) |
| Rendimiento del stake para el operador en vez de para quien lo pone | Reparto entre quienes pusieron el stake ([0008](0008-economia.md)) |
| Wallet con poder para cambiar las reglas | Gobierno por stake ([0007](0007-gobierno-por-stake.md)) |
| Una app podía falsear movimientos en el libro | Eventos reservados ([0011](0011-libro-de-movimientos.md)) |
| Doble firma sin coste y retirada de stake inmediata | Penalización y espera ([0022](0022-penalizacion-y-espera.md)) |
| Operación atascada en un nodo recién reiniciado | Pares recordados y reanuncio de lo pendiente ([0023](0023-ficha-de-apps-y-contactos.md)) |
| La prueba de navegador no estaba en el repositorio | `npm run test:web` ([0023](0023-ficha-de-apps-y-contactos.md)) |
| Listas comunes que un tercero podía llenar para bloquear a los demás | Colas por wallet, tramos y topes ([0026](0026-endurecimiento.md)) |
| Nadie podía dejar de servir un contenido | Retirada por votación y bloqueo local ([0024](0024-retirada-de-contenido.md)) |
| No se veía de dónde salían los tokens | Libro de movimientos ([0011](0011-libro-de-movimientos.md)) |

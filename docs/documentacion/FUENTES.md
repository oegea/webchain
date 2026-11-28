# Fuentes de cada afirmación

Documento de trabajo para quien revise la documentación contra el código. No es una página para lectores.

**Clase** de cada afirmación:

- **a** · mecanismo: lo fija el programa (núcleo o reglas del root). Solo cambia con una versión nueva aprobada por votación.
- **b** · ajuste de la red: parámetro de `src/params.js` (`META`), votable con más de 2/3. En el texto va siempre con marcador.
- **c** · intención del autor o estado de hecho declarado: no es una regla.

Las líneas son las del repositorio en el momento de redactar; si el fichero ha cambiado, busca por el texto citado.

## Marcadores usados

| Marcador | Parámetro (`src/params.js`, `META`) | Unidad real del parámetro | Qué debe mostrar la web |
| --- | --- | --- | --- |
| `{{param:burnPct}}` | `burnPct` (l. 94) | porcentaje entero (`pct`) | el número, p. ej. `50` (el texto pone « %») |
| `{{param:slashPct}}` | `slashPct` (l. 98) | porcentaje entero (`pct`) | el número |
| `{{param:proposeShare}}` | `proposeShare` (l. 102) | porcentaje entero (`pct`) | el número |
| `{{pct:rewardBps}}` | `rewardBps` (l. 95) | **puntos básicos** (`bps`): 300 = 3 % | el valor dividido entre 100, p. ej. `3`. **Marcador añadido por mí**: el encargo no definía uno para puntos básicos (ver informe). |
| `{{param:unstakeDays}}` | `unstakeDays` (l. 99) | días (`int`) | el número (el texto pone «días») |
| `{{param:voteDays}}` | `voteDays` (l. 100) | días (`int`) | el número |
| `{{param:flagDays}}` | `flagDays` (l. 110) | días (`int`) | el número |
| `{{param:rewardMaxDays}}` | `rewardMaxDays` (l. 104) | días (`int`) | el número |
| `{{param:idleBlocks}}` | `idleBlocks` (l. 105) | bloques (`int`) | el número |
| `{{param:idleHours}}` | `idleHours` (l. 106) | horas (`int`) | el número |
| `{{param:haltHours}}` | `haltHours` (l. 107) | horas (`int`) | el número |
| `{{param:haltExtendHours}}` | `haltExtendHours` (l. 108) | horas (`int`) | el número |
| `{{param:maxValidators}}` | `maxValidators` (l. 97) | nodos (`int`) | el número |
| `{{param:gasLimit}}` | `gasLimit` (l. 93) | unidades de cómputo (`int`) | el número |
| `{{param:maxZipKb}}` | `maxZipKb` (l. 111) | KB (`int`) | el número (el texto pone «KB») |
| `{{tokens:minStake}}` | `minStake` (l. 96) | unidades mínimas (`token`) | importe en tokens con símbolo |
| `{{tokens:baseFee}}` | `baseFee` (l. 91) | unidades mínimas (`token`) | importe en tokens con símbolo |
| `{{tokens:gasPrice}}` | `gasPrice` (l. 92) | unidades mínimas por unidad de cómputo (`token`) | importe en tokens con símbolo |
| `{{tokens:reportDeposit}}` | `reportDeposit` (l. 101) | unidades mínimas (`token`) | importe en tokens con símbolo |
| `{{tokens:domainCheckFee}}` | `domainCheckFee` (l. 103) | unidades mínimas (`token`) | importe en tokens con símbolo |
| `{{tokens:storagePerKb}}` | `storagePerKb` (l. 112) | unidades mínimas por KB (`token`) | importe en tokens con símbolo |
| `{{tokens:storeCreate}}` | `storeCreate` (l. 113) | unidades mínimas (`token`) | importe en tokens con símbolo |
| `{{tokens:nameShort}}` | `nameShort` (l. 114) | unidades mínimas por día (`token`) | importe en tokens con símbolo |
| `{{tokens:nameMid}}` | `nameMid` (l. 115) | unidades mínimas por día (`token`) | importe en tokens con símbolo |
| `{{tokens:nameLong}}` | `nameLong` (l. 116) | unidades mínimas por día (`token`) | importe en tokens con símbolo |
| `{{tokens:domainDay}}` | `domainDay` (l. 117) | unidades mínimas por día (`token`) | importe en tokens con símbolo |
| `{{token:name}}`, `{{token:symbol}}` | `root/token` (propuesta `token`, `governance.js` l. 128-132, 282) | texto | nombre y símbolo vigentes |

No se usan `{{days:…}}` ni `{{hours:…}}`: todos los parámetros de plazo están ya en días u horas enteros, no en milisegundos.

Parámetros de `META` no mencionados con marcador: `haltCooldownFactor` (se describe sin cifra).

## Parte 1

| Afirmación | Fuente | Clase |
| --- | --- | --- |
| Todos los nodos sirven lo mismo por HTTP | `README.md` l. 5-7; `src/node.js` l. 1028-1073 | a |
| Leer no cuesta ni pasa por consenso | `docs/adr/0004`; `src/node.js` l. 951-960 | a |
| La dirección es `w` + 64 hex (65 caracteres), sale de la clave pública | `src/params.js` l. 128; `src/client.js` l. 38-42 | a |
| Un bloque es definitivo con más de 2/3 del stake firmándolo | `src/kernel.js` l. 249-262 (`power * 3 > total * 2`) | a |
| Valida el nodo cuyo stake total ≥ `minStake` | `src/kernel.js` l. 197-205; `root/logic/stake.js` l. 50-57 | a (el umbral, b) |
| Votar no crea tokens; es una operación con comisión. Excepción: reparto del depósito de una petición de retirada | `governance.js` l. 294-346, 400-406; `settle`, l. 157-172; `src/kernel.js` l. 541 | a |
| Retirar, borrar y parar no alcanzan a lo contable; el pasado del libro no se reescribe | `src/kernel.js` l. 22-37, 529-533, 570-599 (`protectedKey`, `#replay`); `governance.js` l. 38-43 | a |
| Quien reúne más de 2/3 puede aprobar reglas nuevas que cambien cualquier cosa hacia delante (también emitir o vaciar un saldo) | `governance.js` l. 287-290 (`upgrade`); `src/kernel.js` l. 280-298 (el núcleo no impone invariantes contables a las reglas). Ejecutado en `REVISION-HECHOS-1.md` (1.1) | a |
| Parte de cada comisión se destruye (`burnPct`) | `src/kernel.js` l. 541-546; `root/logic/00-core.js` l. 57-61 | a (el porcentaje, b) |
| El autor tiene hoy la mayor parte del stake | `root/i18n/es.js` `legal.token.c.2`, `legal.warranty.3`; `docs/adr/0021` (Consecuencias). **No comprobado contra la red en marcha.** | c |
| Se entra con navegador normal, la wallet se crea en la página | `root/flows.js` l. 30-135; `root/vault.js` | a |
| Sin wallet se pueden abrir apps | `root/i18n/es.js` `welcome.look_hint` (l. 117) | a |
| El token no se vende; sin promesa de valor | `README.md` l. 9-11; `docs/adr/0021`; `es.js` `legal.trade.4` | c |
| El nodo ve desde qué conexión llegas | `es.js` `legal.data.3`; el nodo no guarda IP: `src/node.js` l. 1087-1092 | a |
| Una red nueva nace con 100.000.000 tokens y el mínimo en stake, si no se indica otra cosa | `bin/webchain.js` l. 174-185; `README.md` l. 397-409 | a (valor por defecto del programa) |
| Todos los tokens iniciales van a la wallet fundadora | `root/logic/system.js` l. 5-16; `bin/webchain.js` l. 185 | a |
| El reparto inicial no se puede cambiar después | `README.md` l. 408-409; `docs/adr/0034` (Consecuencias) | a |
| Presupuesto 60/20/10/5/3/2 | `README.md` l. 459-468 | c |
| Dos restricciones: «no transferible» y «obligado a stake»; una por envío | `root/logic/locks.js` l. 1-14, 83-93 | a |
| Una cesión a otra wallet es una oferta que hay que aceptar; se puede rechazar o retirar | `locks.js` l. 16-22, 86-121 | a |
| Aceptada, nadie puede revocarla ni cambiar el plazo | `locks.js` l. 24-25 (no existe operación que lo haga) | a |
| Lo bloqueado no está en el saldo | `locks.js` l. 27-28, 76 | a |
| El rendimiento de lo bloqueado en stake es libre | `stake.js` l. 60-65 (`move('rewards', staker…)` al saldo) | a |
| Mínimo 100 tokens por cesión; máximo 3.650 días | `locks.js` l. 36, 38, 61-63 | a (constantes de las reglas, no parámetros) |
| «Obligado a stake» puede cambiarse de nodo pero no retirarse | `locks.js` l. 174-197; `stake.js` l. 281-285 | a |
| Cederse a uno mismo es directo | `locks.js` l. 86 | a |
| Se reservan tokens para darlos gratis a quien prueba | `README.md` l. 436, 467; encargo del autor | c |
| Los tokens solo los mueve quien tiene la clave | `src/kernel.js` l. 455 (`verifyTx`) | a |
| El nodo empieza a validar tras el bloque en que alcanza el mínimo | `src/kernel.js` l. 665-666 (`commit`) | a |
| Turno de proponer proporcional al stake | `src/kernel.js` l. 209-246 | a |
| Quien propone recibe la parte de la comisión no destruida | `src/kernel.js` l. 542-544; `00-core.js` l. 57-61 | a |
| El operador no cobra el rendimiento del stake ajeno | `src/kernel.js` l. 388-391, 399-423 | a |
| El stake sigue siendo de quien lo aporta; el operador no vota por él | `stake.js` l. 2-3, 11 (`staked:<staker>`); `governance.js` l. 56 | a |
| Mínimo 1 token por aportación | `stake.js` l. 25, 103 | a |
| Máximo 100 wallets con stake por nodo | `stake.js` l. 26, 79 | a |
| Máximo de nodos con stake (`maxValidators`) | `stake.js` l. 90 | b |
| El rendimiento se acumula y se cobra con `claim` o al tocar la aportación | `stake.js` l. 21-24, 60-65, 76-85, 109-117 | a |
| Al retirar, deja de contar al instante y espera `unstakeDays`; hay que recogerlo (`withdraw`) | `stake.js` l. 119-155, 165-186 | a (el plazo, b) |
| Mover stake: en tránsito durante el plazo de retirada, responde del nodo de origen | `stake.js` l. 281-351 | a |
| Doble firma: se destruye `slashPct` de cada aportación del nodo | `stake.js` l. 188-239; `src/kernel.js` l. 308-317 | a (el porcentaje, b) |
| También sufre la penalización lo que está en espera o en tránsito | `stake.js` l. 158-162, 300-326 | a |
| Quien denuncia cobra una décima parte, con tope de 1 token; el resto se destruye | `stake.js` l. 229-233 | a |
| La inactividad no se multa; solo se lleva la cuenta y se avisa | `system.js` l. 101-125; `docs/adr/0042` | a |
| Un nodo que no firma no rinde | `src/kernel.js` l. 399 (solo los de `lastCommit.sigs`) | a |
| El aviso de la web usa `idleBlocks` e `idleHours` | `root/views-home.js` l. 64 | b |
| Los tokens nuevos solo se crean como rendimiento (además del génesis) | `src/kernel.js` l. 388-425; `system.js` l. 11-13 (únicos `mint`); `es.js` `supply.rewards.help` | a |
| Rendimiento = stake × `rewardBps` × tiempo ÷ (10.000 × año) | `src/kernel.js` l. 396-400 | a (el porcentaje, b) |
| Tope de tiempo entre bloques `rewardMaxDays` | `src/kernel.js` l. 396 | b |
| Sin operaciones no hay bloques | `docs/adr/0005` («Sin bloques vacíos») | a |
| El depósito de una petición de retirada se reparte entre los primeros 20 votantes, por stake; sin votantes se destruye | `governance.js` l. 57, 157-172 | a |
| Los pagos por servicios (publicar, nombres, dominios, almacén) se parten igual: quema y proponente | `00-core.js` l. 57-61; `apps.js`, `names.js`, `domains.js` (`charge`) | a |
| Ejemplo numérico (3 %, 50 %, 5 %) | Cifras supuestas; coinciden con los valores por defecto de `src/params.js` l. 94, 95, 98 | ejemplo hipotético |
| Wallets cifradas con la contraseña (PBKDF2 310.000 + AES-GCM) | `root/vault.js` l. 27-40 | a |
| Contraseña de 8 caracteres como mínimo | `es.js` `pw.short` (l. 477). **Tomado del texto de la web, no de la comprobación en `flows.js`.** | a |
| Bloqueo a los 15 minutos o al cerrar la pestaña | `vault.js` l. 150-166 | a |
| 24 palabras (BIP-39), cuentas derivadas `m/44'/7765'/n'/0'` | `root/hd.js` l. 1-3, 19, 55-58 | a |
| Las wallets añadidas con clave no salen de la frase | `vault.js` l. 82-85 | a |
| El sello: tres símbolos guardados en el navegador | `vault.js` l. 134-144 | a |
| Las wallets se guardan por dirección de nodo | `vault.js` l. 12-14 (`localStorage`); `es.js` `faq.down.a` | a |
| La copia cifrada incluye frase y wallets; no las cuentas de Ledger | `vault.js` l. 107-132 | a |
| Ledger: solo Nano S Plus, navegadores Chromium, HTTPS, app no oficial, probada en un aparato | `README.md` l. 593-627; `PENDIENTES.md` (sección Ledger) | a / estado |
| Una app no puede pedir operaciones del root | `root/app.js` l. 258-267 | a |
| Una app corre aislada y solo habla con el nodo | `src/node.js` l. 30-34 (`CSP_APP`) | a |
| El nombre de la app lo pone su autor; lo fiable es el identificador | `root/app.js` l. 273-276, 289 | a |
| El navegador se fía del nodo de entrada | `PENDIENTES.md` l. «Quien usa un nodo de entrada deshonesto…»; `es.js` `tech.limits.2` | a |
| Nombres de botones y pantallas | `root/i18n/es.js` (claves `welcome.*`, `create.*`, `pw.*`, `send.*`, `common.send/receive`, `stake.*`, `validators.*`, `vote.confirm.*`, `gov.vote_*`, `offers.*`, `wallets.opt.*`, `hw.opt.use`, `network.tab.*`, `nav.*`); orden del alta: `root/flows.js` l. 30-135. **No comprobado en un navegador.** | a |
| «1.000» se lee como 1 | `docs/adr/0042` («Límites que quedan») | a |

## Parte 2

| Afirmación | Fuente | Clase |
| --- | --- | --- |
| Tres razones para poder retirar; posición sobre moderación | `docs/adr/0037`; `es.js` `prin.why.*` | c (posición del proyecto) |
| El operador puede bloquear contenido en su nodo; la lista es pública | `src/node.js` l. 647-656, 944 (`config.block`, `/_/api/hidden`) | a |
| Retirada: la pide cualquiera con depósito `reportDeposit`; se vota `flagDays`; más de 2/3 | `governance.js` l. 349-376, 336 | a (depósito y plazo, b) |
| Se puede retirar app, dato, nombre, dominio u operación; hasta 20 objetivos; motivo de 10 a 600 caracteres | `governance.js` l. 134-155 | a |
| Una retirada se deshace con `unhide` | `governance.js` l. 276 | a |
| Borrado: 80 %, irreversible, solo código de app, dato o almacén | `governance.js` l. 174-184, 240-256, 335-336 | a |
| Parada: mitad del stake; dura `haltHours`; una prórroga de `haltExtendHours` con más de 2/3; espera proporcional | `governance.js` l. 16-26, 185-192, 257-267, 336 | a (duraciones, b) |
| Durante la parada solo proponer, votar, cerrar y denunciar | `src/kernel.js` l. 486-490 | a |
| «Lo que decide cada persona» (por qué nodo entra, a qué nodo aporta, qué vota) | Deducido de `restake` (`stake.js` l. 328) y de que cualquier nodo sirve la red. **No existe en el código un filtro por usuario de lo que ve**; ver informe. | a |
| Un nodo rechaza un libro al que falte algo contable | `src/kernel.js` l. 570-588 | a |
| Núcleo y root como piezas distintas | `docs/adr/0006`; `src/kernel.js` l. 78-83 | a |
| Propuesta, prevoto, precompromiso, 2/3, bloqueo | `src/consensus.js` l. 128-133, 262-284; `docs/adr/0005` | a |
| Con menos de 2/3 en línea la red se detiene sin bifurcarse | `docs/adr/0005` («Tolerancia») | a |
| Tabla de operaciones | `export function` de `root/logic/*.js` | a |
| comisión = base + cómputo × precio | `src/kernel.js` l. 153, 541 | a (base y precio, b) |
| Cómputo: 5 por acceso; escritura 5 + longitud de clave completa y valor; aviso 5 + longitud; pago 200; 250 por tramo | `src/params.js` l. 42, 55, 70; `src/vm.js` l. 98, 111-125, 147-157, 161-173 | a |
| Tope de cómputo de apps = `gasLimit`; el root tiene los suyos | `src/kernel.js` l. 145-152; `params.js` l. 59-69 | b / a |
| Se aparta la comisión máxima y se devuelve lo no usado | `src/kernel.js` l. 462-463, 480, 541-543 | a |
| Alojamiento: `ceil(tamaño/1024) × storagePerKb`; máximo `maxZipKb` | `root/logic/apps.js` l. 7; `src/kernel.js` l. 329, 337-340 | a (cifras, b) |
| Precios de nombres por longitud (≤4, 5-7, ≥8), por día; máximo 365 días | `root/logic/names.js` l. 12-15, 44-45 | a (precios, b) |
| Dominio: `domainDay` por día; comprobación `domainCheckFee` repartida entre nodos que responden | `root/logic/domains.js` l. 38-53, 70-108 | a (precios, b) |
| Operación fallida: se revierte, paga base + cómputo usado; el pago adjunto no se hace | `src/kernel.js` l. 492-506, 523-525, 541-552; `src/vm.js` l. 83 | a |
| Si traía zip y falla, se cobra el alojamiento | `src/kernel.js` l. 473-476, 538-541 | a |
| Operación inválida no entra ni paga | `src/kernel.js` l. 441-463, 554-557 | a |
| Mínimo para proponer: `proposeShare` % × Σstake² ÷ stake total | `governance.js` l. 97-111, 351-352 | a (porcentaje, b) |
| Mayorías: >2/3 general; mitad para parada; 80 % borrado y protocolo urgente; sobre el stake total | `governance.js` l. 332-339 | a |
| Rechazo anticipado (≥1/3 en contra, en general) | `governance.js` l. 337 | a |
| Plazos: `voteDays`; `flagDays` para retirada y borrado; 1 día para parada; la prórroga, lo que dure la parada | `governance.js` l. 376 | b / a |
| Proponer con stake vota a favor y puede aplicarse en el acto | `governance.js` l. 378, 338 | a |
| El voto se puede cambiar; baja si baja el stake | `governance.js` l. 316-331, 60-95 | a |
| Máximo 8 propuestas abiertas con voto por wallet | `governance.js` l. 58, 326-327 | a |
| Tipos de propuesta | `governance.js` l. 5-14, 30, 38 | a |
| Protocolo: de una en una; margen de 20 bloques; entra por altura y por hora (un día; una hora si urgente con 80 %); anulable | `governance.js` l. 215-239; `src/kernel.js` l. 133-140 | a |
| Un nodo sin actualizar se detiene al activarse una versión | `src/kernel.js` l. 382-383, 636 | a |
| Actualización automática: cartera publicadora, plazo 0-720 h, cada nodo decide, vuelta atrás tras tres muertes en un minuto | `governance.js` l. 199-213, 283-286; `root/logic/apps.js` (`release`); `README.md` l. 256-312 | a |
| `init` y `join` dejan la actualización automática activada | `bin/webchain.js` l. 178, 200 | a |
| Riesgos de la actualización automática | `README.md` l. 356-373; `docs/adr/0047`; `PENDIENTES.md` (sección ADR 0047) | a / estado |
| «Dos rondas la revisaron» frente a «necesita ronda propia» | `README.md` l. 644-648 frente a `PENDIENTES.md` («No ha pasado su ronda de ataque»). **Contradicción entre documentos**; ver informe. | estado |
| Límites conocidos | `PENDIENTES.md` secciones 1 y 4 | estado |
| Requisitos de un nodo (Node ≥ 22.7, puerto 8080, HTTPS automático) | `README.md` l. 35, 144-180 | a |
| El nodo firma por su cuenta denuncias y comprobaciones de dominio y necesita saldo | `src/node.js` l. 738-773; `docs/adr/0022` | a |
| Causas habituales de doble firma | `README.md` l. 137-142 | a |
| Fase actual: red pequeña, personas de confianza, abierto a mensajes | Encargo del autor; `es.js` `about.join.*`, `faq.join.a` | c |
| Cuenta del 75 % y del 70,6 % | `README.md` l. 470-473 (aritmética sobre el presupuesto) | c |
| Con poco stake inicial, repartir antes de aportar permite que otro supere en votos | `README.md` l. 491-515 | a |
| Tabla de fracciones del stake (1/3, mitad, 2/3, 80 %) | `README.md` l. 411-418; `governance.js` l. 335-337 | a |
| El autor declina responsabilidad al bajar de 2/3 | `es.js` `legal.resp.b.3` | c |
| No hay calendario de traspaso | `docs/adr/0021` (Alternativas descartadas) | c |
| Dieciocho rondas; qué encontró cada tramo | `README.md` l. 636-654; `docs/seguridad-lecciones.md` (registro de rondas 1-16 leído por titulares; 17 y 18, solo por el README) | estado |
| Los revisores son agentes de IA nuevos en cada ronda | `COMO_PROBAR_SEGURIDAD.md` l. 13-14 | estado |
| Pasos de una ronda y definición de «grave» | `COMO_PROBAR_SEGURIDAD.md` l. 16-47 | estado |
| Contacto para avisos | Encargo del autor (`imoriol@duck.com`; GitHub) | c |

## Parte 3

| Afirmación | Fuente | Clase |
| --- | --- | --- |
| Estructura del zip; `index.html` y/o lógica; `logic/` unido por orden alfabético | `src/blobs.js` `parseBlob` | a |
| 500 ficheros; 64 MB abiertos; razón 20× + 1 MB | `src/params.js` l. 15-17; `src/blobs.js` | a |
| `app.json`: título 40, descripción 160, icono, color | `src/node.js` l. 812-832 | a |
| Operación = `export function` al inicio de línea; nombre `^[a-z][A-Za-z0-9_]{0,63}$`; `_` no invocable | `src/vm.js` l. 43-45, 86; `src/params.js` l. 132; `src/kernel.js` l. 441 | a |
| `args` es un objeto; profundidad máxima 32 | `src/kernel.js` l. 441-444; `params.js` l. 51 | a |
| Función síncrona (`async_logic`); resultado ≤ 16 KB | `src/vm.js` l. 35-39, 206; `params.js` l. 74 | a |
| `ctx`: sender, value, owner, time, height, tx, service, store, stores, proposer, seed | `src/kernel.js` l. 292, 386, 506 | a |
| `db.get/set/del`, `fail`, `pay`, `balanceOf`, `emit` | `src/vm.js` l. 10-40 (PRELUDE) | a |
| Clave ≤ 256; valor ≤ 64 KB; 64 avisos de 1.024 | `src/vm.js` l. 107, 121, 150; `params.js` l. 72-76 | a |
| `fail(código, detalle)` → `error` y `detail`; texto libre recortado a 300 | `src/vm.js` l. 18, 62-67, 82 | a |
| La lógica puede leer el almacén `root` | `src/vm.js` l. 101-109 | a |
| `store_create`: 1-8 apps, ≤ 8 almacenes por app | `root/logic/apps.js` (`store_create`) | a |
| El pago adjunto entra en la app antes de ejecutar y no se hace si falla | `src/kernel.js` l. 491-500, 524 | a |
| `Date` = hora del bloque, UTC; `Math.random` con semilla del bloque | `src/vm.js` l. 25-34; `src/vmworker.js` l. 16-36 | a |
| Cobro de búsquedas en texto | `src/vm.js` l. 47-59, 196-201 | a |
| Memoria: 1 MB por reserva, 64 MB totales | `src/params.js` l. 20-27; `src/vmworker.js` l. 60-63 | a |
| `too_slow`: defensa local del nodo | `src/params.js` l. 29-37; `src/kernel.js` l. 451, 517-521 | a |
| 16 operaciones pendientes por wallet; 100 por bloque; 32 KB por operación | `src/params.js` l. 9-13 | a |
| Página aislada: sin `localStorage`, solo habla con el nodo | `src/node.js` l. 30-34 | a |
| Ruta sin extensión → `index.html` | `src/node.js` l. 778-779 | a |
| Librería cliente y sus funciones | `src/client.js` | a |
| Ventana de firma: qué muestra; rechaza operaciones del root | `root/app.js` l. 244-343 | a |
| Códigos `cancelled`, `popup_blocked`, `not_signed` | `src/client.js` l. 121, 131; `root/app.js` l. 312 | a |
| Recibo: `ok`, `result`, `events`, `error`, `detail`, `gas`, `fee`, `burned`, `tip` | `src/kernel.js` l. 547-552 | a |
| Entrada retirada: clave, `value: null`, `hidden: true`; almacén de app retirada → 451 | `src/node.js` l. 951-960, 658 | a |
| App borrada: `erased`, no se republica, su saldo vuelve al titular | `root/logic/apps.js` (`deploy`); `governance.js` l. 244-250; `src/kernel.js` l. 285 | a |
| Rutas de la API | `src/node.js` l. 917-1025 | a |
| `POST tx` espera hasta 20 s | `src/node.js` l. 983-994 | a |
| Forma y firma de una operación | `src/client.js` l. 18-24, 54-62 | a |
| Errores de admisión | `src/node.js` (`admit`: `bad_nonce`, `bad_signature`, `bad_tx`, `blob_too_big`, `cannot_pay_fee`, `tx_too_big`, `too_many_pending`, `too_slow`, `queue_full`); l. 1109 (`slow_down`) | a |
| Nombres: 3-32 caracteres, reservados, renovación automática | `root/logic/names.js` | a |
| Dominio: TXT `_webchain.<dominio>` = `webchain=<wallet>`; dos nodos (uno si solo hay uno) | `root/logic/domains.js` l. 1-20, 102; `src/node.js` l. 667-688 | a |
| Órdenes de la CLI (`deploy`, `--update`, `name`, `domain`, `store-create`, `call`, `WEBCHAIN_KEY`) | `bin/webchain.js` l. 143-145, 496-523, 565-568 | a |
| La CLI omite ficheros con punto y `node_modules` al empaquetar | `src/blobs.js` `dirEntries` | a |
| Ejemplo del contador (`helloHtml`, `LOGIC.counter`) | `root/dev-examples.js`; su lógica se ejecuta en las pruebas según la cabecera del fichero | a |
| Ejemplos `post`, `notes` (fragmento), `poll` (fragmento) | `root/dev-examples.js` (`LOGIC`) | a |
| Fragmentos `migrate`, `node`, `cli`, `domain`, `curl`, `live`, `render`, `write` | `root/dev-examples.js` (`CODE`): **no se ejecutan en las pruebas** | a |
| `examples/guestbook` y `examples/club` | ficheros del repositorio; usados en `test/e2e.js` l. 20-21, 176-193 | a |
| Lectura del stake desde una app | `examples/blog/logic.js` l. 30-33 | a |

## Segunda pasada (tras LECTURA-NEOFITO-1 y REVISION-HECHOS-1)

Cambios de nombre de fichero: `12-reparto-y-gobierno.md` (antes 13) y `13-ser-validador.md` (antes 12).

### Marcadores añadidos

| Marcador | Origen | Unidad | Qué debe mostrar la web |
| --- | --- | --- | --- |
| `{{site:url}}` | Definido por el coordinador | texto | La dirección web del nodo desde el que se lee (01, 05) |
| `{{param:haltCooldownFactor}}` | `src/params.js` l. 109 | factor entero | el número («… veces») (11) |

Frases revisadas para valor 0: `unstakeDays` (03, 05: «hay un plazo de espera, que hoy es de … días»; «si es mayor que cero…») y `rewardBps` (03: «si una votación lo pusiera a cero, no se crearía ningún token»).

### Afirmaciones nuevas o corregidas

| Afirmación | Fuente | Clase |
| --- | --- | --- |
| El 2/3 de un bloque se mide sobre el stake de los validadores; el de gobierno, sobre todo el stake | `src/kernel.js` l. 249-262; `governance.js` l. 332 | a |
| Por qué 2/3: dos mayorías de más de 2/3 comparten más de 1/3, que habría firmado doble | Razonamiento sobre `kernel.js` l. 261 y `stake.js` l. 188-239; `docs/adr/0005` | a |
| Bloquea «un tercio o más»; parada «la mitad o más»; borrado «80 % o más» | `governance.js` l. 336-337 | a |
| «No se puede transferir» sí puede aportarse como stake y entonces vota (la reserva) | `root/logic/locks.js` l. 4-7, 154-166 (`stake_locked` → `putStake` → `setStaked`) | a |
| Cuenta 60/80 = 75 %; 60/85 = 70,6 %; con reserva 70/90 = 77,8 %; ceder ≥ 6,7 M para bajar a 2/3 | Aritmética sobre el presupuesto (`README.md` l. 459-473) | c |
| El presupuesto es el plan orientativo del autor para esta red | Confirmado por el autor a través del coordinador (no consta en el repositorio) | c |
| Casi todo el stake era del autor al escribir (noviembre de 2026) | `es.js` `legal.token.c.2`; no comprobado contra la red | c / estado |
| Al vencer: lo parado pasa al saldo con «Liberar lo que ya ha vencido» | `locks.js` l. 143-151; `es.js` l. 1854 | a |
| Aceptar una oferta exige saldo libre para la comisión | `kernel.js` l. 462-463; `params.js` l. 69 (`grant_accept`) | a |
| Topes de cómputo del root: 25.000 (enviar), 50.000 (stake, cesiones), 150.000 (proponer, votar) | `src/params.js` l. 59, 69; `src/kernel.js` l. 145-153 | a |
| «Operación corriente» de app = 300 unidades según la web | `root/state.js` l. 42 (`feeHint`) | a |
| Aportar stake usó ~1.200 unidades y cobrar ~800 | Medido por el revisor (`REVISION-HECHOS-1.md`, 3.4); no reejecutado por mí | medida |
| El plazo de espera que cuenta es el del momento de pedir recuperar; la penalización, la vigente al presentar la prueba | `stake.js` l. 139-153, 206, 158-162 | a |
| Se puede recuperar o mover stake con el nodo apagado | `stake.js` (`unstake`, `restake` no dependen del nodo); lo ejecutan los validadores en línea | a |
| Nodo lleno (100 wallets): la operación falla y paga comisión | `stake.js` l. 79; `kernel.js` l. 541 | a |
| El rendimiento pendiente no rinde a su vez | `kernel.js` l. 400-411 (se emite sobre `val:<nodo>`) | a |
| Un nodo sin el mínimo no rinde, pero su stake vota | `kernel.js` l. 399 (solo firmantes); `governance.js` l. 56 | a |
| No se permite quedarse sin validadores | `stake.js` l. 138; `kernel.js` l. 204 | a |
| El aviso de inactividad exige las dos condiciones a la vez | `root/views-home.js` l. 64 | a (umbrales, b) |
| Orden del alta: frase, comprobación, contraseña con sello | `root/flows.js` l. 115-136 | a |
| La web firma sin volver a pedir contraseña durante 15 min; la ventana de las apps la pide siempre | `flows.js` l. 20-24, 84-96; `vault.js` l. 150-168; `root/app.js` l. 306, 327 | a |
| Qué acciones firman sin resumen | `flows.js` l. 544-548, 816-822, 851-866, 877 (según `REVISION-HECHOS-1.md` 4.4; comprobadas l. 851-866) | a |
| El sello no protege del nodo de entrada | `vault.js` l. 134-144 (`localStorage` del mismo origen) | a |
| Recuperar con la frase: la primera wallet y las siguientes con actividad, hasta 20 | `vault.js` l. 84-98 | a |
| Página «Tus wallets», no menú «Wallets» | `es.js` l. 443; `root/app.js` l. 201-213 | a |
| Las apps no hacen peticiones fuera, pero sí navegación, ventanas y formularios | `src/node.js` l. 33-34; `docs/adr/0009` (l. 81, citado por el revisor) | a |
| La ventana de firma enseña a qué app va, no cuál la pide; `opts.service` | `root/app.js` l. 269-276; `src/client.js` l. 143-147 | a |
| Ledger: probado en un aparato físico el 27-11-2026 (instalación, alta, una transferencia) | `PENDIENTES.md` (sección Ledger); confirmado por el autor | estado |
| Ledger: firma a ciegas en operaciones de apps con texto no ASCII | `PENDIENTES.md` («La firma a ciegas sigue disponible…»); `root/ledger.js` (citado por el revisor) | a |
| Depósito: primeros 20 votantes con stake, por stake; no se devuelve | `governance.js` l. 57, 157-172 | a |
| Retirar un nombre se lo quita al titular; deshacerlo no lo devuelve | `governance.js` l. 273, 276 | a |
| Vías sin wallet: escribir al operador (declaración en Legal) o aviso en el repositorio | `es.js` `legal.takedown.more.2`, `legal.op.*` | a / c |
| Durante la parada: gobierno y denuncias | `kernel.js` l. 490 | a |
| «Típico» = media ponderada por stake (Σs²/total) | `governance.js` l. 97-111 | a |
| Denuncia válida de doble firma: gratis | `kernel.js` l. 266-278, 461-462 | a |
| Bloqueo local: `config.json` → `block`, leído al arrancar; formatos | `src/node.js` l. 647-652 | a |
| Declaración del operador: página Legal o `webchain statement` | `root/logic/statements.js`; `es.js` l. 1769 | a |
| «Cien tokens sobran» para el nodo | `README.md` l. 524 | c (recomendación) |
| Criterio de cierre de la v1 | `docs/seguridad-lecciones.md` l. 654-657 | estado |
| Siete familias de fallos; ronda 15: dos + uno | `docs/seguridad-lecciones.md` l. 24-97, 246, 676-707 | estado |
| `export` mal puesto o `import` rompen toda la lógica; publicar no avisa | `src/vm.js` l. 43-45, 203; ejecutado por el revisor (21.1) | a |
| Nombre de operación inválido → `bad_tx` en el nodo | `src/params.js` l. 132; `src/kernel.js` l. 441 | a |
| `Math.random`: semilla = sha256(bloque anterior + huella de la operación) | `src/kernel.js` l. 506; `src/vm.js` l. 27-28 | a |
| Operación lenta: `pending` para quien la envió; `too_slow` para las siguientes | `src/kernel.js` l. 517-521; `src/node.js` (según revisor, 21.3) | a |
| `out of memory` (reserva > 1 MB) frente a `out_of_memory` (> 64 MB) | `src/vmworker.js` l. 63; ejecutado por el revisor (21.4) | a |
| No hay `console` en la lógica | `src/vm.js` (PRELUDE no lo define). **No ejecutado.** | a |
| La comisión la paga siempre quien firma; una app no puede pagarla | `src/kernel.js` l. 463, 480 | a |
| No hay operación para despublicar una app | `root/logic/apps.js` (solo `deploy`, `store_create`, `release`) | a |
| Sin wallet, la ventana de firma ofrece crearla | `root/app.js` l. 291, 311; `es.js` `sign.no_wallet` | a |
| `wc.list` sin cursor: paginar por prefijos | `src/node.js` l. 957-959; `src/kernel.js` l. 115-120 | a |

## Tercera pasada (tras REVISION-HECHOS-2, LECTURA-NEOFITO-2 y los criterios del autor)

### Tabla exacta de marcadores (sustituye a las anteriores)

No existe todavía el código que los sustituye. Esto es lo que debe hacer.

| Marcador | De dónde sale | Unidad del dato | Cómo se formatea | Si vale 0 |
| --- | --- | --- | --- | --- |
| `{{site:url}}` | Dirección web del nodo que sirve la página (`status.url`) | texto | tal cual | — |
| `{{token:name}}`, `{{token:symbol}}` | `status.token` | texto | tal cual | — |
| `{{param:X}}` | `status.params.X`, para ajustes de tipo `int` y `pct` | entero | número con separador de miles español; **sin unidad** (el texto ya pone « %», «días», «horas», «KB», «unidades», «veces») | `0` |
| `{{pct:rewardBps}}` | `status.params.rewardBps` | puntos básicos | valor ÷ 100, con coma decimal si hace falta (300 → `3`; 250 → `2,5`); sin « %» | `0` |
| `{{tokens:X}}` | `status.params.X`, para ajustes de tipo `token` | unidades mínimas | importe en tokens (÷ 1.000.000, sin ceros de relleno) seguido del símbolo: `0,0001 CRED` | `0 CRED` |
| `{{fee:N}}` (N entero: 300, 800, 1000, 1200) | `baseFee + N × gasPrice` | unidades mínimas | como `{{tokens:…}}` | `0 CRED` |
| `{{maxfee:app}}` | `status.maxFee` = `baseFee + gasLimit × gasPrice` | unidades mínimas | como `{{tokens:…}}` | `0 CRED` |
| `{{maxfee:transfer}}` | `baseFee + max(gasLimit, 25000) × gasPrice` | unidades mínimas | como `{{tokens:…}}` | `0 CRED` |
| `{{maxfee:stake}}` | `baseFee + max(gasLimit, 25000, 50000) × gasPrice` | unidades mínimas | como `{{tokens:…}}` | `0 CRED` |
| `{{maxfee:vote}}` | `baseFee + max(gasLimit, 25000, 150000) × gasPrice` | unidades mínimas | como `{{tokens:…}}` | `0 CRED` |

`{{fee:N}}` y `{{maxfee:…}}` son **nuevos en esta pasada** (los pidió la lectura de neófito: «el caso peor con su cifra»). Las constantes 25.000, 50.000 y 150.000 son `K.ROOT_GAS` y `K.ROOT_GAS_V3` (`src/params.js` l. 59, 69); la fórmula es `Kernel.gasLimit` / `maxFee` (`src/kernel.js` l. 145-153). Si el lector puede llamar al núcleo, lo exacto es `kernel.maxFee(params, 'root', 'transfer' | 'stake' | 'vote')`.

Parámetros usados con `{{param:…}}`: `burnPct`, `slashPct`, `proposeShare` (%); `unstakeDays`, `voteDays`, `flagDays`, `rewardMaxDays` (días); `idleHours`, `haltHours`, `haltExtendHours` (horas); `idleBlocks` (bloques); `maxValidators` (nodos); `gasLimit` (unidades de cómputo); `maxZipKb` (KB); `haltCooldownFactor` (veces).
Con `{{tokens:…}}`: `minStake`, `baseFee`, `gasPrice`, `reportDeposit`, `domainCheckFee`, `storagePerKb`, `storeCreate`, `nameShort`, `nameMid`, `nameLong`, `domainDay`.

Frases que siguen dependiendo de que un ajuste no sea 0, cubiertas por la advertencia general de `01` («Algunos pueden valer cero…»): las que dicen que la comisión limita el uso.

### Afirmaciones nuevas o corregidas en la tercera pasada

| Afirmación | Fuente (comprobada por mí salvo que se diga) | Clase |
| --- | --- | --- |
| El programa del nodo no se vota versión a versión; se vota la wallet publicadora y desde qué bloque rige un protocolo | `governance.js` l. 199-239, 283-286; `apps.js` (`release`). `src/update.js` no releído (citado por el revisor) | a |
| La wallet no se bloquea sola con la pestaña abierta; el plazo de 15 min solo se mira al cargar | `root/app.js` l. 351; `root/vault.js` l. 150-166; `root/flows.js` l. 20-24 y búsqueda de temporizadores (ninguno) | a |
| Fuera del cifrado quedan la lista de wallets y el sello; la clave en uso está en `sessionStorage` | `vault.js` l. 51, 144-145, 155-157 | a |
| Recuperación por orden, parando en la primera wallet sin actividad | `vault.js` l. 84-98. «Actividad = saldo, stake u operaciones»: `flows.js` l. 147, **no releída** | a |
| El depósito entra también a quien pide con stake; solo, lo recupera entero | `governance.js` l. 162-169, 322, 378 (lectura); la ejecución es del revisor | a |
| Borrar una app mueve su saldo al titular; durante una parada no se mueve nada | `governance.js` l. 244-250; `kernel.js` l. 486-490 | a |
| Bloquear en un nodo exige reiniciarlo | `src/node.js` l. 652 (`blocked` se crea una vez). `node.js` l. 122 no releída | a |
| Pedir que algo vuelva a mostrarse también deja depósito; proponer un borrado exige stake | `governance.js` l. 349-352, 369-372 | a |
| Doble firma: misma altura, misma ronda y misma fase | `kernel.js` l. 308-317 | a |
| Las comisiones van a la wallet del nodo que propone | `kernel.js` l. 544 | a |
| Topes del root: máximo entre el ajuste, 25.000 y el propio; 400.000 para denunciar | `kernel.js` l. 145-152; `params.js` l. 59, 69 | a |
| Medidas 1.146 y 735 unidades | Del revisor (REVISION-HECHOS-2); no reejecutadas | medida |
| La web solo enseña «nunca más de» en la ventana de firma de apps | `root/app.js` l. 302-303; `es.js` l. 573, 807. `flows.js` l. 302 no releída | a |
| «Cobrar» firma una operación por nodo | `root/flows.js` l. 823 (comentario) | a |
| Decimales con punto o coma | `root/state.js` l. 34-41 (`parseAmount`) | a |
| Traslado: en tránsito, y máximo 4 por wallet | `stake.js` l. 28, 333-341 | a |
| 6.666.667 tokens | Aritmética: más de 2/3 de 80.000.000 es 53.333.334 | c |
| `webchain https` pasa el nodo a los puertos 80 y 443 | `bin/webchain.js` l. 341-344 | a |
| `webchain status` da recuentos | `bin/webchain.js` l. 348-350 | a |
| Rondas 16, 17 y 18 | `docs/seguridad-lecciones.md` l. 775, 810-875 (titulares en negrita) | estado |
| El ADR 0047 pide ronda propia; `PENDIENTES.md` dice que ya pasó dos | `docs/adr/0047` l. 128; `PENDIENTES.md` l. 19-21 | estado |
| Misma firma válida en otra red con el mismo identificador | `PENDIENTES.md` (apartado 1, «El identificador de cadena…») | a |
| `emit` y el resultado no llegan si la operación falla; `detail` solo si es objeto | `src/vm.js` l. 62-66, 83 | a |
| Leer el almacén de otra app: `foreign_store` | `src/vm.js` l. 103-109 | a |
| `status.halt` es la parada en curso o la última | `governance.js` l. 26; `src/node.js` l. 927 | a |
| `body_too_big`, `bad_request` | `src/node.js` l. 47; `src/crypto.js` l. 64 | a |
| Zip abierto: 20× + 1 MB y 64 MB | `src/params.js` l. 15-16; `src/blobs.js` | a |
| Un `deploy` fallido cobra el alojamiento | `kernel.js` l. 538-541 | a |
| Quién decide, cómo empieza, lo que recibiría un validador, usos de la restricción, la reserva es del autor, la wallet publicadora la pone el autor, precio/venta/hipótesis | Criterios del autor, transmitidos por el coordinador (A–H) | c |
| «Lo que sostiene la red al principio es que quienes validan son pocas personas que se conocen» | Redacción propia a partir del criterio B («abierta a conocidos»); **no dicho literalmente por el autor** | c |
| No se avisa a quien publicó un contenido cuando se pide su retirada | `governance.js` `propose` (solo `emit('gov')`) | a |

## Cuarta pasada (tras REVISION-FINAL)

| Afirmación | Fuente | Clase |
| --- | --- | --- |
| Texto de MiCA (arts. 3.1.5, 3.1.9 «ficha de consumo», 3.1.12, 4.1, 4.2, 4.3, 4.4, considerando 22) | Citas de `REVISION-FINAL.md`, tomadas por el revisor de la copia del BOE. **No contrastado por mí con el texto oficial.** | norma |
| La lectura legal de la página 15 y el compromiso del autor | Directrices del autor transmitidas por el coordinador | c |
| Retirar no quita el contenido del libro: `/_/p2p/blocks` entrega las líneas crudas, sin filtro | `src/node.js`, ruta `p2p/blocks` (l. 866-878 en mi lectura; 869-879 según el revisor) | a |
| Borrar solo alcanza a `service`, `record` y `store` | `root/logic/governance.js` l. 175 (`ERASABLE`); `src/kernel.js` l. 37 (`protectedKey`) | a |
| De lo borrado queda: quién firmó, servicio, método, nonce, huella de la operación; del valor, su sha256 sin sal | `src/kernel.js` l. 40-51 (`redactTx`, `redactReceipt`, `resultsOf`) | a |
| La retirada se pide desde la ficha del contenido; «Pedir una retirada» lleva al buscador; el motivo queda público | `root/views-home.js` l. 243, 332, 357; `root/views-ledger.js` l. 130; `root/views-network.js` l. 190; `es.js` `mod.ask.help`, `mod.report.*`, `mod.reason.hint` | a |
| El plazo de 15 min: se comprueba cada 20 s y al usar la wallet; lo renuevan una operación confirmada y recargar | `root/app.js` l. 365; `root/flows.js` l. 60-69, 100-102. `vault.js` l. 168-173 no releída | a |
| IP: en memoria mientras dura la conexión; resumen con clave que rota para los cupos | Cupos: `src/node.js` l. 1087-1092 (leído). Tope de conexiones (l. 1124-1135): **del revisor, no releído** | a |
| El visor de la documentación está pendiente de ronda | `PENDIENTES.md` l. 129-132 | estado |
| La autorrestricción sale del saldo libre | `root/logic/locks.js` l. 67-78, 86 | a |
| Con poco stake inicial, quien aporte más del doble decide | Aritmética sobre `governance.js` l. 336 | a |
| Al empezar valida un nodo, el del autor | `bin/webchain.js` `init` (un validador); estado de la red no comprobado | a / estado |

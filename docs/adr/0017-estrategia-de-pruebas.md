# 0017 · Cuatro niveles de pruebas, incluida una red real de varios nodos

**Estado:** vigente.

## Contexto

Dos peticiones marcaron cómo se prueba:

- «Para hacer testing te pediré que valides la app end2end levantando varios nodos en local. Cada nodo debe
  atender peticiones y validar.»
- «¿Tiene tests esto que has hecho, todo el ecosistema?»

En una red de consenso, lo que más importa no se puede comprobar con un solo proceso: que varios nodos llegan al
mismo estado, que la red aguanta caídas y que no se bifurca.

## Decisión

`npm test` ejecuta cuatro ficheros, sin marco de pruebas (solo `node:assert`), y cada comprobación imprime una
frase que describe lo que garantiza.

### 1. `test/unit.js` — piezas sueltas

- **Intérprete**: sin acceso a ficheros, red, procesos ni temporizadores; misma entrada, mismo resultado y mismo
  coste; reloj y azar deterministas; corte de bucles infinitos (también dentro de `try/catch`), bombas de
  memoria, recursión infinita, escritura fuera de su almacén, lógica asíncrona y exceso de eventos.
- **Renovación de nombres** con el reloj simulado.
- **Frase de 24 palabras y derivación de cuentas**, comparadas con dos implementaciones de referencia.
- **Empaquetado en el navegador**: lo que crea `root/zip.js` lo abre el nodo.

### 2. `test/root.js` — la lógica del root, sin red

Monta una red de bolsillo (un núcleo, un validador) y firma operaciones reales. Comprueba tokens y libro, stake,
rendimiento, apps y nombres, pagos en apps, gobierno y token. La más importante: **sumando todos los movimientos
del libro sale exactamente el estado**.

### 3. `test/i18n.js` — traducciones

Mismas claves y variables en todos los idiomas; ningún texto ni código de error sin traducir
([0014](0014-errores-e-idiomas.md)).

### 4. `test/e2e.js` — una red de cinco nodos

Arranca procesos reales del nodo en puertos locales y directorios temporales, y recorre:

1. red nueva con un nodo; se unen tres más;
2. stake: los nuevos pasan a validar; los bloques llevan firmas de más de 2/3;
3. wallets creadas con el código del navegador; envíos visibles desde otro nodo;
4. reglas: gastar lo que no se tiene, operación manipulada;
5. app publicada por un nodo, escrita por otro y leída en un tercero;
6. app de pago: pago rechazado que no se cobra, pago válido que llega al titular;
7. nombre y app servida por ruta, con su política de aislamiento, en todos los nodos;
8. gobierno: sin stake no se propone; cambio de ajustes; versión nueva del root;
9. rendimiento del stake para quien lo puso;
10. libro: creado − destruido = existente, igual en todos los nodos;
11. **cae 1 de 4 validadores**: la red sigue;
12. **caen 2 de 4**: no se confirma nada y no se bifurca; al volver uno, la operación pendiente se confirma;
13. el nodo caído vuelve y se pone al día;
14. un nodo nuevo se une tarde y reconstruye todo;
15. reinicio desde disco.

Termina comprobando que los cinco nodos tienen la misma altura y la misma huella de estado.

### 5. `test/browser.js` — la web en un navegador real (`npm run test:web`)

Conduce Chrome sin interfaz, por el protocolo de DevTools, contra una red local de tres validadores que levanta
la propia prueba. Recorre lo que haría una persona y comprueba que no hay errores de consola. Va aparte de
`npm test` porque necesita Chrome. Detalle en [0023](0023-ficha-de-apps-y-contactos.md).

*Durante un tiempo este guion no estuvo en el repositorio; era la principal laguna de esta estrategia.*

## Alternativas descartadas

- **Simular la red en un solo proceso.** Más rápido, pero no prueba lo que de verdad puede fallar: la red entre
  procesos, la persistencia y el reinicio.
- **Un marco de pruebas.** No aporta a este tamaño; la salida legible es más útil.

## Consecuencias

- La batería completa tarda del orden de un minuto.
- Las pruebas de la red usan puertos fijos (9300 y siguientes): no se pueden lanzar dos a la vez.
- **Deuda:** probar el arrastre real de una carpeta y el voto con varias wallets desde la web; una doble firma
  real entre nodos; un dominio con DNS real; y que el recuento de cómputo coincide entre arquitecturas distintas.
- Regla de trabajo: tras cambiar núcleo, consenso, nodo o root, se ejecuta `npm test`; tras cambiar la web, se
  prueba además en un navegador real.

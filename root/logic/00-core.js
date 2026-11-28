// Lógica del servicio root: el "sistema operativo" de la red. Se reparte en varios ficheros de esta
// carpeta, que el núcleo une por orden alfabético antes de ejecutarlos:
//
//   00-core.js     utilidades y el libro de movimientos (este fichero)
//   tokens.js      enviar tokens
//   stake.js       poner y retirar stake
//   names.js       nombres de servicio
//   domains.js     dominios propios apuntados a una app
//   apps.js        publicar servicios y almacenes
//   governance.js  propuestas y votos de los stakers
//   handout.js     pedir tokens: el fondo de entregas
//   system.js      génesis y mantenimiento (solo los llama el núcleo)
//
// Cada "export function" es una operación que una wallet puede firmar. Para rechazarla se llama a
// fail(código, { datos }): el código es estable y cada interfaz lo traduce a su idioma.

// Ninguna comprobación de formato acepta algo que no sea un texto. En JavaScript, una expresión regular convierte
// a texto lo que recibe: una lista con una dirección dentro (["w…"]) «tiene forma de dirección», pero no es igual
// (===) a esa dirección, y sin embargo al usarla como parte de una clave vuelve a convertirse en ella. Con eso se
// pudo mover stake de un nodo a sí mismo y duplicarlo. Se cierra aquí, para todas las reglas presentes y futuras:
// en este servicio, `expresión.test(x)` es falso si x no es un texto.
const regexTest = RegExp.prototype.test;
RegExp.prototype.test = function test(x) { return typeof x === 'string' && regexTest.call(this, x); };

const DAY = 86400000;
const WALLET = /^w[0-9a-f]{64}$/;

const params = () => db.get('params');
const bal = (a) => db.get('bal:' + a) ?? 0;
// Registros que empiezan por un prefijo, como [clave, valor]. Solo dos familias: 'val:' y 'stk:<nodo>:'.
const dbList = (prefix) => JSON.parse(__list(String(prefix)));
const dayOf = (t) => Math.floor(t / DAY);
const int = (n, min, code) => { if (!Number.isSafeInteger(n) || n < min) fail(code); return n; };

// TODO movimiento de tokens pasa por aquí y queda anotado en el libro público.
// Una cuenta es una wallet ("w…"), "mint" (emisión), "burn" (destrucción) o "stake:<nodo>".
// Tienen saldo propio las wallets y las apps («s…»). Las demás cuentas (emisión, destrucción, stake de un nodo…)
// son etiquetas del libro. Antes solo se descontaba a las wallets: devolver a su dueña el saldo de una app borrada
// lo abonaba sin restarlo de la app.
const HOLDS = (a) => WALLET.test(a) || /^s[0-9a-f]{24}$/.test(a);
function move(from, to, amount, why) {
  if (amount <= 0) return;
  if (HOLDS(from)) {
    const b = bal(from);
    if (b < amount) fail('insufficient_funds', { missing: amount - b });
    db.set('bal:' + from, b - amount);
  }
  if (HOLDS(to)) db.set('bal:' + to, bal(to) + amount);
  if (from === 'mint') db.set('supply', (db.get('supply') ?? 0) + amount);
  if (to === 'burn') {
    db.set('supply', db.get('supply') - amount);
    db.set('burned', (db.get('burned') ?? 0) + amount);
  }
  emit('move', { from, to, amount, why });
}

// Pago a la red por un servicio: una parte se destruye y el resto va al validador que propone el bloque.
function charge(payer, amount, why) {
  const burn = Math.floor((amount * params().burnPct) / 100);
  move(payer, 'burn', burn, why);
  move(payer, ctx.proposer, amount - burn, why);
}

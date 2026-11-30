// Constantes del núcleo ("loader"). No cambian sin actualizar el software de los nodos.
export const K = {
  DECIMALS: 6,
  UNIT: 1_000_000, // unidades mínimas por token
  ROOT: 'root', // id del servicio root y de su almacén
  DAY_MS: 86_400_000,
  YEAR_MS: 365 * 86_400_000,

  MAX_TX_BYTES: 32 * 1024, // sin contar el zip. Bytes de lo que se guarda desde la versión 5; antes, caracteres
  // Lo que puede ocupar EN LA RED una operación válida, sin su zip (docs/adr/0051). No es otro límite de la operación
  // (ese es el de arriba, y lo aplica el núcleo): es hasta dónde lee un nodo antes de saber si lo que le envían es
  // una operación. Tres veces el límite cubre las dos medidas que ha tenido: 32.768 caracteres, que en UTF-8 son
  // como mucho el triple de bytes (antes de la versión 5), y 32.768 bytes, que escritos con escapes `\uXXXX` por un
  // cliente que no envía UTF-8 son como mucho el triple (desde la 5).
  MAX_TX_WIRE: 3 * 32 * 1024,
  MAX_VOTE_WIRE: 1024, // un voto de consenso ocupa unos 350 bytes; un mensaje entre nodos que no es operación ni propuesta no pasa de esto
  MAX_BLOCK_TXS: 100,
  MAX_MEMPOOL: 2000,
  MAX_MEMPOOL_BLOB_BYTES: 48 * 1024 * 1024, // zips en espera en la cola de un nodo, entre todos
  MAX_PENDING_PER_WALLET: 16, // operaciones en cola de una misma wallet
  RATE: { web: 1200, tx: 120, p2p: 30_000 }, // peticiones por origen cada 10 s
  MAX_RATIO: 20, // un zip no puede abrirse a más de 20 veces su tamaño (más 1 MB): lo que se paga es el zip, lo que ocupa memoria es lo abierto
  MAX_UNZIPPED: 64 * 1024 * 1024, // una app de 10 MB comprimida puede ocupar varias veces más al abrirla
  MAX_FILES: 500,

  // Intérprete de lógica
  VM_MEMORY: 32 * 1024 * 1024,
  // Desde la versión 3, para las apps (no para el root): menos memoria, porque el contador de cómputo cuenta
  // instrucciones y una sola instrucción puede trabajar sobre todo lo que quepa en memoria.
  VM_MEMORY_APP: 1024 * 1024,
  // El límite anterior solo rechaza una reserva suelta mayor que él: muchas reservas menores pasan. La memoria total
  // se mide de verdad en la instancia del motor (una nueva por operación, que nace con 16 MB): desde la versión 3,
  // una operación de app que la hace crecer por encima de esto falla.
  APP_MEM_BYTES: 64 * 1024 * 1024,
  NATIVE_UNIT: 1024, // una unidad de cómputo por cada tantos caracteres recorridos por una búsqueda nativa en texto
  // No es una regla de la red, sino una defensa de cada nodo al PROPONER: una operación de una app que tarda más
  // que esto no entra en su bloque, y esa app queda apartada un rato en este nodo.
  SLOW_TX_MS: 100,
  SLOW_BLOCK_MS: 400, // y entre todas las operaciones de apps de un bloque que propone (las que no caben esperan al siguiente)
  // Al votar la propuesta de otro: diez veces más margen, para que un nodo más lento no rechace bloques honrados.
  // Quien propone un bloque con una operación así de lenta pierde su turno, no detiene a los demás.
  SLOW_VOTE_MS: 1000,
  SLOW_VOTE_BLOCK_MS: 4000,
  SLOW_APP_MS: 10 * 60_000,
  VM_STACK: 256 * 1024,
  // Por cada tramo de CPU del intérprete (unas 3.000 instrucciones, ~0,7 ms). Una operación normal consume un solo
  // tramo. Con 10 unidades por tramo, el límite de 5.000 permitía a una operación ocupar la CPU de todos los
  // validadores un tercio de segundo por media milésima de token; con 250, unos 12 ms.
  GAS_TICK: 250,
  // Versión de las reglas del núcleo que este software sabe aplicar. Lo que el núcleo calcula (cuánto cuesta el
  // cómputo, qué firma cada bloque, cómo se reparte el rendimiento) no puede cambiar sin más: una red en marcha
  // dejaría de poder recalcular su libro. Cada cambio de ese tipo se numera aquí y solo entra en vigor a partir del
  // bloque que la red vote (ver «Versión de protocolo» en src/kernel.js y root/logic/governance.js).
  //   2 · el proponente sale de un turno rotatorio ponderado, no de un sorteo (no se puede amañar); la red lleva la
  //       cuenta de qué nodos no firman; tope ajustable al rendimiento acumulado; la versión entra en vigor por
  //       altura Y por hora.
  //   3 · un registro por aportación de stake; medida de forma de las operaciones; adjuntos; denuncia gratuita.
  //   4 · pedir tokens: `root.handout_claim` solo es válida en un bloque si prospera, y entonces no paga comisión
  //       ni necesita saldo; como mucho una por bloque (docs/adr/0049).
  //   5 · cada operación paga por los bytes que ocupa en el libro, al precio del ajuste `storagePerKb` (el mismo
  //       que paga el zip de una app): un cargo fijo, conocido antes de ejecutarla, que no sale de su presupuesto de
  //       cómputo y se cobra prospere o no. El límite de tamaño de una operación pasa a medirse en esos mismos bytes.
  //       Lo que sale del sandbox al recibo (resultado, error y su detalle) consume cómputo por sus bytes, y borrar
  //       un dato paga su clave. La denuncia gratuita de una doble firma se exige en su forma exacta y solo si hay
  //       penalización (docs/adr/0050).
  //   6 · el paso a una versión nueva depende solo de la hora: desaparece el margen en bloques (la red no produce
  //       bloques en reposo, y la altura acordada podía no llegar nunca) y el plazo deja de ser fijo: lo dan dos
  //       ajustes votables, `protocolHours` (24) y `protocolUrgentHours` (1). El núcleo no calcula nada distinto: la
  //       regla está en root/logic/governance.js, que desde la 6 anota como altura la del bloque siguiente. El número
  //       sirve para que el cambio de régimen sea un paso votado y a la vez en todos los nodos, y para que un nodo
  //       cuyo software no conoce esos ajustes se detenga en vez de seguir (docs/adr/0053).
  //   7 · el recibo de cada operación lleva, firmado con el resultado del bloque, de quién es: remitente, servicio,
  //       método, número y pago (`op`). De una operación borrada por orden solo queda su huella, que sin sus datos no
  //       se puede recalcular: hasta la 6, esos campos se guardaban sin que nada firmado los cubriera, y quien servía
  //       una copia podía atribuir la operación a otra wallet. Y desde la 7 los nodos retiran de su libro los zips de
  //       versiones superadas (ADR 0055): cambia de forma irreversible lo que cada nodo guarda y sirve, así que
  //       empieza para todos a la vez, por votación, y no con el primer arranque de un programa (docs/adr/0056).
  PROTOCOL: 7,
  MAX_DEPTH: 32, // niveles de anidamiento admitidos en los argumentos y el resultado de una operación (versión 3)
  ACC_SCALE: 10n ** 18n, // precisión del rendimiento acumulado por unidad de stake (igual que SCALE en root/logic/stake.js)
  MAX_BLOCK_AGE: 120_000, // un bloque propuesto no puede llevar una hora más antigua que esto (admite varias rondas)
  LATE_SIG_MS: 10_000, // margen para sumar a un bloque las firmas que llegan después de confirmarlo
  GAS_CALL: 5, // por cada acceso al almacén
  // Límite de cómputo de una operación dirigida al root. Su lógica la fija la red por votación, no quien firma, y
  // algunas operaciones leen listas largas (los validadores, quienes respaldan un nodo): con el límite general,
  // aportar stake fallaba al llegar a unas decenas de validadores.
  ROOT_GAS: 25_000,
  // Desde la versión 2. Algunas operaciones del root leen y reescriben listas cuyo tamaño está acotado por las
  // reglas (los 100 stakers de un nodo, los validadores) pero es grande: con el límite general, quien inflase esas
  // listas hacía que la operación de un tercero se quedase sin cómputo. Denunciar una doble firma no puede fallar
  // por eso (y no se puede abusar de su límite: exige dos firmas reales de un validador, y cada una se denuncia
  // una vez). Las de stake tienen margen para el peor caso.
  ROOT_GAS_BY_METHOD: { report: 400_000, propose: 100_000, vote: 100_000, close: 100_000, stake: 150_000, unstake: 150_000, withdraw: 150_000, restake: 150_000, stake_locked: 150_000, unlock: 150_000, grant: 150_000, grant_accept: 150_000 },
  // Desde la versión 3 el stake se guarda en un registro por aportación y ninguna operación recorre listas ajenas,
  // salvo denunciar una doble firma (los stakers del nodo, con un máximo). El resto vuelve a un límite bajo: el que
  // hace falta para las colas propias de la wallet que firma (sus retiradas en espera, sus cesiones, sus votos).
  ROOT_GAS_V3: { report: 400_000, propose: 150_000, vote: 150_000, close: 150_000, stake: 50_000, unstake: 50_000, withdraw: 50_000, restake: 50_000, claim: 50_000, stake_locked: 50_000, unlock: 50_000, grant: 50_000, grant_accept: 50_000 },
  // Desde la versión 4. Pedir tokens no paga comisión (la absorbe la red): su cómputo tiene un tope propio y fijo, que no
  // depende de ningún ajuste votable. La operación lee dos registros y escribe dos (medido en test/gas.js).
  HANDOUT_GAS: 5_000,
  GAS_PAY: 200, // por cada pago que hace la lógica de una app
  SYSTEM_GAS: 2_000_000, // llamadas del propio núcleo (génesis, mantenimiento)
  MAX_KEY: 256,
  MAX_VALUE: 64 * 1024,
  MAX_RESULT: 16 * 1024,
  MAX_EVENTS: 64,
  MAX_EVENT: 1024,

  // Consenso (ms)
  TIMEOUT_PROPOSE: 3000,
  TIMEOUT_VOTE: 1500,
  TIMEOUT_STEP: 500, // incremento por ronda
  MAX_CLOCK_DRIFT: 10_000,
};

// Ajustes de la red. Viven en el almacén del servicio root y solo cambian por votación de los stakers.
// Los importes van en unidades mínimas: 1 token = 1.000.000 unidades. Los textos de cada ajuste
// (nombre y explicación) no van aquí: los pone cada interfaz en su idioma (root/i18n).
// [valor por defecto, mínimo, máximo, grupo, tipo]
const T = 1_000_000;
const META = {
  baseFee: [100, 0, 1000 * T, 'fees', 'token'],
  gasPrice: [1, 0, T, 'fees', 'token'],
  gasLimit: [5_000, 1_000, 50_000, 'fees', 'int'], // el tope acota lo que una votación puede dejar gastar a una operación (~0,13 s)
  burnPct: [50, 0, 100, 'fees', 'pct'],
  rewardBps: [300, 0, 5_000, 'rewards', 'bps'],
  minStake: [10_000 * T, 1, 1_000_000_000 * T, 'validators', 'token'],
  maxValidators: [50, 1, 500, 'validators', 'int'],
  slashPct: [5, 0, 100, 'validators', 'pct'],
  unstakeDays: [7, 0, 60, 'validators', 'int'],
  voteDays: [7, 1, 60, 'gov', 'int'],
  reportDeposit: [T, 0, 1000 * T, 'gov', 'token'],
  proposeShare: [10, 0, 100, 'gov', 'pct'],
  domainCheckFee: [100_000, 0, 1_000_000_000, 'names', 'token'],
  rewardMaxDays: [30, 1, 365, 'rewards', 'int'],
  idleBlocks: [20, 1, 100_000, 'validators', 'int'],
  idleHours: [2, 0, 720, 'validators', 'int'],
  haltHours: [2, 1, 12, 'gov', 'int'],
  haltExtendHours: [24, 1, 72, 'gov', 'int'],
  haltCooldownFactor: [3, 1, 10, 'gov', 'int'],
  flagDays: [3, 1, 30, 'gov', 'int'],
  // Horas entre que se aprueba una versión de protocolo y su entrada en vigor (desde la versión 6; docs/adr/0053):
  // la normal y la urgente (que exige el 80 % del stake). Con 0 rige desde el bloque siguiente al que la aprueba.
  // No se exige que la urgente sea menor que la normal: cada una toma su ajuste tal cual.
  protocolHours: [24, 0, 720, 'gov', 'int'],
  protocolUrgentHours: [1, 0, 720, 'gov', 'int'],
  maxZipKb: [10_240, 16, 16_384, 'apps', 'int'],
  storagePerKb: [1_000, 0, 1000 * T, 'apps', 'token'],
  storeCreate: [50_000, 0, 1000 * T, 'apps', 'token'],
  nameShort: [T, 0, 100_000 * T, 'names', 'token'],
  nameMid: [100_000, 0, 100_000 * T, 'names', 'token'],
  nameLong: [10_000, 0, 100_000 * T, 'names', 'token'],
  domainDay: [50_000, 0, 100_000 * T, 'names', 'token'],
  // Pedir tokens (docs/adr/0049): cuánto entrega la red a quien lo pide y cada cuántas horas, como mucho, hace una
  // entrega. Con 0 no se puede pedir. Sale de un fondo dotado voluntariamente; el tope acota lo que una votación
  // puede dejar salir de ese fondo por intervalo.
  handoutAmount: [0, 0, 1000 * T, 'handout', 'token'],
  handoutHours: [24, 1, 8760, 'handout', 'int'],
};

export const DEFAULT_PARAMS = Object.fromEntries(Object.entries(META).map(([k, v]) => [k, v[0]]));
export const PARAMS_META = Object.fromEntries(Object.entries(META).map(([k, [def, min, max, group, kind]]) => [k, { def, min, max, group, kind }]));
export const DEFAULT_TOKEN = { name: 'Crédito', symbol: 'CRED' };

// Comprobaciones de formato. Solo dan por bueno un TEXTO: una expresión regular convierte a texto lo que recibe, y
// una lista con una dirección dentro pasaría por dirección.
const strict = (r) => ({ source: r.source, test: (x) => typeof x === 'string' && r.test(x) });
const RAW_RE = {
  wallet: /^w[0-9a-f]{64}$/,
  service: /^(root|s[0-9a-f]{24})$/,
  store: /^(root|d[0-9a-f]{24})$/,
  hash: /^[0-9a-f]{64}$/,
  method: /^[a-z][A-Za-z0-9_]{0,63}$/,
};
export const RE = Object.fromEntries(Object.entries(RAW_RE).map(([k, r]) => [k, strict(r)]));

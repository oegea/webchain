#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { K, RE, DEFAULT_PARAMS, PARAMS_META } from '../src/params.js';
import { newWallet, signTx, sha256 } from '../src/crypto.js';
import { walletFromSecret } from '../src/client.js';
import { zipDir } from '../src/blobs.js';
import { seal, unseal, isSealed, prepareRekey, finishRekey } from '../src/keystore.js';
import { writeJson, environmentFailure, environmentHint } from '../src/files.js';
import { t, setLang, getLocale, errorText } from '../root/i18n.js';
import { protocolRule } from '../root/offers.js';
import { softwareVersion, isNewer, ROOT } from '../src/version.js';

const argv = process.argv.slice(2);
// La versión del programa, y nada más: es lo que comprueba el nodo antes de dar por buena una versión recién
// instalada (src/update.js). No lee ningún directorio ni pide nada.
if (argv.length === 1 && argv[0] === '--version') { console.log(softwareVersion()); process.exit(0); }
const flags = {};
const args = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith('--')) flags[argv[i].slice(2)] = argv[i + 1] === undefined || argv[i + 1].startsWith('--') ? true : argv[++i];
  else args.push(argv[i]);
}
await setLang(typeof flags.lang === 'string' ? flags.lang : null, process.env.WEBCHAIN_LANG, process.env.LC_ALL, process.env.LC_MESSAGES, process.env.LANG, 'es');

const dir = path.resolve(flags.dir ?? '.webchain');
const die = (msg) => { console.error('Error: ' + msg); process.exit(1); };
// Con un Node más viejo que el que pide `package.json` (`engines.node`, «>=mayor.menor») no se empieza nada: sin esto,
// cada orden falla donde le toca y con un mensaje que no nombra la causa (un Node sin `fetch` daba «no se puede
// obtener el génesis»). El mínimo se lee de `package.json`: está escrito en un solo sitio.
{
  const pide = /^>=(\d+)\.(\d+)$/.exec(JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).engines?.node ?? '');
  const [mayor, menor] = process.versions.node.split('.').map(Number);
  if (pide && (mayor < +pide[1] || (mayor === +pide[1] && menor < +pide[2]))) die(t('cli.node_old', { need: `${pide[1]}.${pide[2]}`, have: process.versions.node }));
}
// Un cambio de contraseña que se interrumpió después de quedar decidido se termina antes de leer ninguna clave.
if (fs.existsSync(dir)) finishRekey(dir);
const say = (key, vars) => console.log(t(key, vars));
const file = (...p) => path.join(dir, ...p);
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const saveJson = writeJson; // de una vez (src/files.js): un fallo a mitad deja el fichero anterior, nunca uno vacío
const keep = (f, make) => (fs.existsSync(f) ? readJson(f) : make()); // reutiliza claves existentes
const hasNode = () => fs.existsSync(file('genesis.json'));
const nodeUrl = () => (typeof flags.node === 'string' ? flags.node : hasNode() ? readJson(file('config.json')).url : 'http://localhost:8080').replace(/\/$/, '');
const need = (v, what) => v ?? die(t('cli.need', { what: t('cli.what.' + what) }));
// ── Claves en disco, cifradas con la contraseña de este directorio (src/keystore.js) ──
// La contraseña llega, por este orden: de un fichero (--password-file), de la variable WEBCHAIN_PASSWORD, o
// preguntándola en el terminal. Las dos primeras son para arrancar un nodo sin nadie delante; entonces la seguridad
// es la de donde se guarde esa contraseña.
const ask = (text) => new Promise((resolve) => {
  if (!process.stdin.isTTY) return resolve(null);
  // Se lee tecla a tecla, sin eco: la pregunta queda escrita y lo que se teclea no se ve. (Con `readline` la
  // pregunta se borraba de la pantalla al empezar a esperar la respuesta.)
  process.stderr.write(text + ' ');
  const input = process.stdin;
  let typed = '';
  const done = (value) => { input.setRawMode(false); input.pause(); input.off('data', onData); process.stderr.write('\n'); resolve(value); };
  const onData = (chunk) => {
    for (const ch of chunk.toString('utf8')) {
      if (ch === '\r' || ch === '\n') return done(typed);
      if (ch === '\u0003') { input.setRawMode(false); process.stderr.write('\n'); process.exit(130); } // Ctrl+C
      if (ch === '\u007f' || ch === '\b') typed = typed.slice(0, -1);
      else if (ch >= ' ') typed += ch;
    }
  };
  input.setRawMode(true);
  input.resume();
  input.on('data', onData);
});
// WEBCHAIN_PASSWORD_FD es para el nodo en segundo plano: quien lo lanza (`start --detach`) le pasa la contraseña por
// una tubería, que se lee una vez. Así no queda en el entorno del proceso, donde la verían `ps` y sus procesos hijos.
let piped;
const fromPipe = () => {
  if (piped === undefined) { const fd = Number(process.env.WEBCHAIN_PASSWORD_FD); piped = Number.isInteger(fd) && fd > 2 ? fs.readFileSync(fd, 'utf8') : null; }
  return piped;
};
const given = () => (typeof flags['password-file'] === 'string' ? fs.readFileSync(flags['password-file'], 'utf8').replace(/\r?\n$/, '') : fromPipe() ?? process.env.WEBCHAIN_PASSWORD);
// Abre una clave del disco; un fichero que no es de los nuestros y una contraseña equivocada se dicen por separado.
const open = (stored, pw, where) => { try { return unseal(stored, pw); } catch (e) { die(e.message === 'bad_format' ? t('cli.pw.format', { file: where }) : t('cli.pw.wrong')); } };
let cachedPassword = null;
const walletFiles = () => [file('node.json'), ...(fs.existsSync(file('wallets')) ? fs.readdirSync(file('wallets')).filter((x) => x.endsWith('.json')).map((x) => file('wallets', x)) : [])].filter((f) => fs.existsSync(f));
// La contraseña con la que ya están cifradas las claves de este directorio (comprobada contra una de ellas).
async function password() {
  if (cachedPassword !== null) return cachedPassword;
  const pw = given() ?? await ask(t('cli.pw.ask'));
  if (pw == null) die(t('cli.pw.needed'));
  const sample = walletFiles().find((f) => isSealed(readJson(f)));
  if (sample) open(readJson(sample), pw, sample);
  return (cachedPassword = pw);
}
// La contraseña para cifrar: la de siempre si ya hay claves cifradas; si no, se elige ahora (dos veces).
async function passwordToSeal() {
  if (cachedPassword !== null) return cachedPassword;
  if (walletFiles().map(readJson).some(isSealed)) return password();
  let pw = given();
  if (pw == null) {
    pw = await ask(t('cli.pw.new'));
    if (pw == null) die(t('cli.pw.needed'));
    if (pw !== await ask(t('cli.pw.repeat'))) die(t('cli.pw.mismatch'));
  }
  if (pw.length < 8) die(t('cli.pw.short'));
  return (cachedPassword = pw);
}
const storedWallet = (alias) => (alias === 'node' && fs.existsSync(file('node.json')) ? readJson(file('node.json')) : fs.existsSync(file('wallets', alias + '.json')) ? readJson(file('wallets', alias + '.json')) : die(t('cli.no_wallet', { alias })));
// Abre una wallet para firmar con ella o para enseñar su clave: pide la contraseña si está cifrada.
async function loadWallet(alias) {
  const stored = storedWallet(alias);
  if (!isSealed(stored)) { console.error(t('cli.pw.plain')); return stored; }
  return open(stored, await password(), alias);
}
const saveWallet = async (f, w) => saveJson(f, isSealed(w) ? w : seal(w, await passwordToSeal()));
const toAddress = (s) => (RE.wallet.test(s) ? s : s === 'node' ? readJson(file('node.json')).address : storedWallet(s).address); // la dirección no está cifrada
// Un nombre de máquina de Internet, tal cual: etiquetas de letras, cifras y guiones separadas por puntos.
const HOSTNAME = /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9-]{2,63}$/;
const int = (s, what) => { const n = Number(s); if (!Number.isSafeInteger(n) || n <= 0) die(t('cli.bad_value', { what: t('cli.what.' + what), value: s })); return n; };
// Los importes se escriben en tokens (hasta 6 decimales) y viajan en unidades mínimas.
const units = (s) => {
  if (!/^\d+(\.\d{1,6})?$/.test(String(s))) die(t('cli.bad_value', { what: t('cli.what.amount'), value: s }));
  const [whole, frac = ''] = String(s).split('.');
  const n = Number(whole) * K.UNIT + Number(frac.padEnd(K.DECIMALS, '0'));
  if (!Number.isSafeInteger(n) || n <= 0) die(t('cli.bad_value', { what: t('cli.what.amount'), value: s }));
  return n;
};
let symbol = '';
const locale = getLocale;
const cred = (n) => `${(n / K.UNIT).toLocaleString(locale(), { maximumFractionDigits: K.DECIMALS })}${symbol ? ' ' + symbol : ''}`;
const config = () => {
  const port = Number(flags.port ?? 8080);
  return { port, url: typeof flags.url === 'string' ? flags.url.replace(/\/$/, '') : `http://localhost:${port}` };
};

async function api(pathname, body) {
  let res;
  try {
    res = await fetch(`${nodeUrl()}/_/api/${pathname}`, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : undefined);
  } catch {
    die(t('cli.no_node', { url: nodeUrl() }));
  }
  const data = await res.json();
  if (!res.ok) die(errorText(data.error ?? `HTTP ${res.status}`, data.detail, cred));
  return data;
}
async function status() {
  const s = await api('status');
  symbol = s.token.symbol;
  return s;
}

/** Firma con una wallet local, envía y espera a que la red confirme. Sale con error si la red lo rechaza. */
// La wallet que firma: en automatizaciones (CI) la clave puede llegar por la variable WEBCHAIN_KEY, sin ficheros en disco.
let signing;
const signer = async () => (signing ??= process.env.WEBCHAIN_KEY && !flags.from ? await walletFromSecret(process.env.WEBCHAIN_KEY).catch(() => die(t('cli.bad_key'))) : await loadWallet(flags.from ?? 'founder'));
async function send(service, method, callArgs, blob) {
  const wallet = await signer();
  const { chain } = await status();
  const { next } = await api('account/' + wallet.address);
  const out = await api('tx', { tx: signTx(chain, { service, method, args: callArgs, nonce: next, blob }, wallet) });
  if (out.pending) die(t('cli.pending', { hash: out.hash }));
  if (!out.receipt.ok) die(t('cli.rejected', { reason: errorText(out.receipt.error, out.receipt.detail, cred), fee: cred(out.receipt.fee) }));
  return out;
}

const packed = (src) => {
  const p = path.resolve(src);
  if (!fs.existsSync(p)) die(t('cli.no_path', { path: p }));
  return fs.statSync(p).isDirectory() ? zipDir(p) : fs.readFileSync(p);
};
const showProposal = (r) => say('cli.proposal', { id: r.id, status: t('gov.status.' + r.status), pct: r.total ? ((r.yes / r.total) * 100).toFixed(1) : '0' });

const [cmd, sub] = args;
const rest = args.slice(2);

if (!cmd || flags.help) {
  say('cli.help');
} else if (cmd === 'init') {
  if (hasNode()) die(t('cli.net_exists', { dir }));
  const node = keep(file('node.json'), newWallet);
  const founder = keep(file('wallets', 'founder.json'), newWallet);
  const symbolFlag = typeof flags.symbol === 'string' ? flags.symbol.toUpperCase() : undefined;
  if (symbolFlag && !/^[A-Z0-9]{2,8}$/.test(symbolFlag)) die(t('err.bad_token'));
  const SUPPLY = String(flags.supply ?? '100000000'), STAKE = String(flags.stake ?? DEFAULT_PARAMS.minStake / K.UNIT); // por defecto, lo justo para que el primer nodo valide
  if (units(SUPPLY) <= units(STAKE)) die(t('cli.bad_value', { what: '--supply', value: SUPPLY }));
  await saveWallet(file('node.json'), node);
  await saveWallet(file('wallets', 'founder.json'), founder);
  saveJson(file('config.json'), { ...config(), peers: [], autoUpdate: true });
  saveJson(file('genesis.json'), {
    chain: 'webchain-' + crypto.randomBytes(3).toString('hex'), time: Date.now(), founder: founder.address,
    token: { ...(typeof flags.token === 'string' ? { name: flags.token } : {}), ...(symbolFlag ? { symbol: symbolFlag } : {}) },
    // La red nace con SUPPLY tokens (--supply). De ellos, STAKE (--stake) respaldan al primer nodo y el resto queda
    // libre en la wallet fundadora. Por defecto, 100 millones con 60 en stake: quien funda conserva la mayoría que
    // decide mientras no reparta más de la mitad de su stake.
    alloc: { [founder.address]: units(SUPPLY) - units(STAKE) }, validators: { [node.address]: units(STAKE) },
    params: DEFAULT_PARAMS, meta: PARAMS_META, // los ajustes con los que nace la red
    protocol: K.PROTOCOL, // y la versión de las reglas del núcleo: la de este software
    rootBlob: zipDir(fileURLToPath(new URL('../root', import.meta.url))).toString('base64'),
  });
  say('cli.created', { dir });
  say('cli.founder', { address: founder.address });
  say('cli.autoupdate.default');
  say('cli.next_start');
} else if (cmd === 'join') {
  if (hasNode()) die(t('cli.net_exists', { dir }));
  const peer = need(sub, 'peer').replace(/\/$/, '');
  let genesis;
  try { genesis = await (await fetch(`${peer}/_/p2p/genesis`)).json(); } catch (e) {
    // Con la causa: sin ella, un DNS que no resuelve, un certificado rechazado y un Node sin `fetch` dan el mismo mensaje.
    const causa = e?.cause?.code ?? e?.cause?.message ?? e?.message ?? String(e);
    die(`${t('cli.no_genesis', { peer })} (${causa})`);
  }
  const node = keep(file('node.json'), newWallet);
  await saveWallet(file('node.json'), node);
  saveJson(file('genesis.json'), genesis);
  saveJson(file('config.json'), { ...config(), peers: [peer], autoUpdate: true });
  say('cli.join_ready', { chain: genesis.chain });
  say('cli.node_address', { address: node.address });
  say('cli.autoupdate.default');
  say('cli.join_next');
} else if (cmd === 'stop' || cmd === 'restart' || (cmd === 'start' && flags.detach) || cmd === 'logs') {
  // El nodo en segundo plano. No es un supervisor: si el proceso muere o la máquina se reinicia, no vuelve solo
  // (para eso, systemd o similar; ver README). La contraseña se pide aquí y pasa al proceso en memoria: no se
  // escribe en disco.
  // Lo que se lanza es el LANZADOR (src/launcher.js), y el nodo es su proceso hijo: quien toma el directorio y
  // atiende el canal de control es el nodo. `stop` se lo pide al nodo; el nodo termina con 0 y el lanzador con él.
  if (!hasNode()) die(t('cli.not_here'));
  const logFile = file('node.log');
  const { nodeState, requestStop, readLock } = await import('../src/control.js');
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  if (cmd === 'logs') {
    console.log(fs.existsSync(logFile) ? fs.readFileSync(logFile, 'utf8').split('\n').slice(-(flags.lines ? int(flags.lines, 'amount') : 40)).join('\n') : '');
  } else {
    // Antes de parar nada: si después hay que arrancar, la contraseña tiene que ser la buena (un `restart` con la
    // contraseña equivocada dejaría el nodo parado).
    if (cmd !== 'stop') await loadWallet('node');
    if (cmd !== 'start') {
      // Parar es PEDÍRSELO al nodo por su canal de control (src/control.js). Aquí no se mata ningún proceso: el
      // número que hay en `lock` puede ser hoy de otro programa.
      const before = await requestStop(dir);
      if (before.state === 'unknown') die(t('cli.bg.unknown', { pid: before.pid }));
      if (before.state === 'none' && cmd === 'stop') die(t('cli.bg.not_running'));
      if (before.state === 'running') {
        let now = before;
        for (let i = 0; i < 150 && now.state !== 'none'; i++) { await sleep(100); now = await nodeState(dir); }
        if (now.state !== 'none') die(t('cli.bg.still', { pid: before.pid }));
        say('cli.bg.stopped', { pid: before.pid });
      }
    }
    if (cmd !== 'stop') {
      const now = await nodeState(dir);
      if (now.state === 'running') die(t('cli.bg.already', { pid: now.pid }));
      if (now.state === 'unknown') die(t('cli.bg.unknown', { pid: now.pid }));
      if (flags.port || flags.url) saveJson(file('config.json'), { ...readJson(file('config.json')), ...config() });
      const { spawn } = await import('node:child_process');
      const out = fs.openSync(logFile, 'a', 0o600);
      // La contraseña pasa al lanzador por una tubería (descriptor 3), no por su entorno; y él, igual, al nodo.
      // Por otra tubería (descriptor 4) el lanzador dice el número de proceso de cada nodo que arranca: es la única
      // forma de saber cuál es EL NUESTRO sin fiarse de un fichero (otro arranque a la vez tendría su propio nodo).
      const { WEBCHAIN_PASSWORD: _env, WEBCHAIN_NEW_PASSWORD: _new, WEBCHAIN_PASSWORD_FD: _fd, ...env } = process.env;
      const child = spawn(process.execPath, [fileURLToPath(import.meta.url), 'start', '--dir', dir, ...(typeof flags.lang === 'string' ? ['--lang', flags.lang] : [])], { detached: true, stdio: ['ignore', out, out, 'pipe', 'pipe'], env: { ...env, WEBCHAIN_LAUNCHER_FD: '4', ...(cachedPassword !== null ? { WEBCHAIN_PASSWORD_FD: '3' } : {}) } });
      child.stdio[3].on('error', () => {});
      child.stdio[3].end(cachedPassword ?? '');
      let told = '', nodePid = null;
      child.stdio[4].on('error', () => {});
      child.stdio[4].on('data', (c) => { told = (told + c).slice(-64); const last = told.split('\n').filter((x) => /^\d{1,15}$/.test(x)).pop(); if (told.endsWith('\n') && last) nodePid = Number(last); });
      child.unref();
      // Ha arrancado cuando el bloqueo vigente del directorio es el del nodo que ha lanzado NUESTRO lanzador (lo
      // crea el nodo al abrir su canal de control) y no está liberado.
      const ours = () => { const l = readLock(dir); return nodePid !== null && l?.pid === nodePid && !l.released; };
      for (let i = 0; i < 300 && !ours() && child.exitCode === null; i++) await sleep(100);
      if (!ours()) die(t('cli.bg.failed', { log: logFile }));
      child.stdio[3].destroy();
      child.stdio[4].destroy();
      say('cli.bg.started', { pid: nodePid, log: logFile });
    }
  }
} else if (cmd === 'start') {
  if (!hasNode()) die(t('cli.not_here'));
  if (flags.port || flags.url) saveJson(file('config.json'), { ...readJson(file('config.json')), ...config() });
  if (!flags.child) {
    // `webchain start` es el lanzador (src/launcher.js): arranca el nodo como proceso hijo —la versión instalada
    // vigente, si es más nueva que este programa— y lo relanza cuando termina pidiéndolo. La contraseña se
    // comprueba aquí, antes de lanzar nada, y pasa al nodo por una tubería en cada arranque.
    await loadWallet('node');
    const { runLauncher } = await import('../src/launcher.js');
    const report = Number(process.env.WEBCHAIN_LAUNCHER_FD);
    process.exit(await runLauncher({ dir, password: cachedPassword, args: typeof flags.lang === 'string' ? ['--lang', flags.lang] : [], reportFd: Number.isInteger(report) && report > 2 ? report : null }));
  }
  // `start --child`: el nodo, tal cual. Lo ejecuta el lanzador; a mano no se relanza ni se actualiza solo.
  const { startNode } = await import('../src/node.js');
  // Un fichero del nodo dañado (libro, configuración, registro de firmas) no arranca: se dice cuál y por qué.
  // Si el nodo no puede guardar lo que firma o lo que decide (disco lleno, sin permiso), se detiene: es lo seguro.
  // Y si lo que falla es el SISTEMA (sin sitio, sin ficheros que abrir), también al arrancar: se dice y se sale con 0,
  // igual que en marcha (ver `environmentFailure`, src/files.js). Con otro código, a poco de arrancar, el lanzador
  // daba por rota una versión buena y la descartaba para siempre (ronda 36).
  const environment = (e) => { if (!environmentFailure(e)) return; console.error(`NODO DETENIDO: el sistema no deja trabajar al nodo (${e.message}). No es un fallo de esta versión del programa. ${environmentHint(e)}.`); process.exit(0); };
  process.on('uncaughtException', (e) => { if (process.env.WEBCHAIN_DEBUG) throw e; environment(e); console.error(`NODO DETENIDO: ${e.message}`); process.exit(1); });
  const nodeWallet = await loadWallet('node'); // la clave del nodo se abre aquí y solo vive en memoria
  try { await startNode({ dir, wallet: nodeWallet, supervised: true }); } catch (e) { if (process.env.WEBCHAIN_DEBUG) throw e; environment(e); die(e instanceof SyntaxError ? `${file('config.json')}: ${e.message}` : e.message); }
} else if (cmd === 'statement') {
  // Publica (o retira, con --remove) la declaración legal del operador de este nodo. La firma la wallet del nodo.
  if (!hasNode()) die(t('cli.https.no_node'));
  flags.from ??= 'node';
  let fee = 0;
  if (flags.remove) fee = (await send('root', 'statement', { text: null })).receipt.fee;
  else {
    // Un texto largo se publica en varias operaciones, partido por párrafos.
    const split = (text) => {
  const out = [''];
  for (const par of text.replace(/\r/g, '').trim().split(/\n\s*\n/)) {
    if (par.length > 3400) throw new Error('long_paragraph');
    if (out.at(-1) && out.at(-1).length + par.length + 2 > 3400) out.push('');
    out[out.length - 1] += (out.at(-1) ? '\n\n' : '') + par;
  }
  return out;
};
    let parts;
    try { parts = split(fs.readFileSync(need(sub, 'path'), 'utf8')); } catch { die(t('err.bad_statement')); }
    if (parts.length > 8) die(t('err.bad_statement'));
    for (let i = 0; i < parts.length; i++) fee += (await send('root', 'statement', { text: parts[i], part: i + 1, parts: parts.length })).receipt.fee;
  }
  say(flags.remove ? 'cli.statement.removed' : 'cli.statement', { fee: cred(fee) });
} else if (cmd === 'https') {
  // Activa HTTPS en este nodo. Por defecto lo hace el propio nodo: pide los certificados a Let's Encrypt y los
  // renueva solo. Con --proxy, en cambio, deja preparada la configuración de un proxy (Caddy) que se pone delante.
  if (!hasNode()) die(t('cli.https.no_node'));
  const clean = (h) => h.toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
  const host = clean(need(sub, 'domain'));
  // Más nombres para el mismo nodo (p. ej. el dominio sin «www»): webchain https www.ejemplo.com ejemplo.com
  const aliases = [...new Set(rest.map(clean).filter((h) => h && h !== host))];
  for (const h of [host, ...aliases]) if (!HOSTNAME.test(h)) die(t('cli.bad_value', { what: t('cli.what.domain'), value: h }));
  const conf = { ...readJson(file('config.json')), aliases };
  const email = typeof flags.email === 'string' ? flags.email : conf.email;
  if (flags.proxy) {
    const caddyfile = `# Generado por "webchain https ${host} --proxy". Ejecuta:  caddy run --config ${file('Caddyfile')}
{
${email ? `\temail ${email}\n` : ''}\ton_demand_tls {
\t\task http://127.0.0.1:${conf.port}/_/api/tls
\t}
}

# Cualquier dominio que llegue: solo se pide certificado si el nodo responde que le corresponde.
https:// {
\ttls {
\t\ton_demand
\t}
\treverse_proxy 127.0.0.1:${conf.port}
}

http:// {
\tredir https://{host}{uri} permanent
}
`;
    fs.writeFileSync(file('Caddyfile'), caddyfile);
    saveJson(file('config.json'), { ...conf, url: 'https://' + host, https: true, proxy: true, ...(email ? { email } : {}) });
    say('cli.https', { host, file: file('Caddyfile') });
  } else {
    // La autoridad de certificación comprueba el nombre por el puerto 80: el nodo debe escuchar ahí.
    const port = flags.port ? Number(flags.port) : 80;
    const { proxy: _dropped, ...rest } = conf;
    saveJson(file('config.json'), { ...rest, url: 'https://' + host, https: true, port, httpsPort: flags['https-port'] ? Number(flags['https-port']) : 443, ...(email ? { email } : {}) });
    say('cli.https.auto', { host, port });
  }
} else if (cmd === 'status') {
  const s = await status();
  say('cli.status1', { chain: s.chain, height: s.height, validators: s.validators.length, peers: s.peers.length, token: `${s.token.name} (${s.token.symbol})` });
  say('cli.status2', { total: cred(s.supply.total), staked: cred(s.supply.staked), burned: cred(s.supply.burned), state: s.results.slice(0, 16) });
} else if (cmd === 'wallet' && sub === 'new') {
  const alias = need(rest[0], 'alias');
  if (!/^[a-z0-9_-]+$/i.test(alias)) die(t('cli.bad_value', { what: t('cli.what.alias'), value: alias }));
  if (fs.existsSync(file('wallets', alias + '.json'))) die(t('cli.wallet_exists', { alias }));
  const w = newWallet();
  await saveWallet(file('wallets', alias + '.json'), w);
  console.log(`${alias}: ${w.address}`);
} else if (cmd === 'wallet' && sub === 'import') {
  // Guarda en este directorio, cifrada como las demás, una clave privada que ya existe (p. ej. la de la cartera
  // publicadora, en un sistema de integración continua). La clave se lee de la variable WEBCHAIN_IMPORT_KEY o de la
  // entrada estándar; NUNCA de un argumento, que quedaría a la vista en la lista de procesos y en el historial.
  const alias = need(rest[0], 'alias');
  if (!/^[a-z0-9_-]+$/i.test(alias)) die(t('cli.bad_value', { what: t('cli.what.alias'), value: alias }));
  if (rest.length > 1) die(t('cli.import.no_arg'));
  if (fs.existsSync(file('wallets', alias + '.json'))) die(t('cli.wallet_exists', { alias }));
  const secret = process.env.WEBCHAIN_IMPORT_KEY ?? (process.stdin.isTTY ? await ask(t('cli.import.ask')) : fs.readFileSync(0, 'utf8'));
  const w = await walletFromSecret(String(secret ?? '')).catch(() => die(t('cli.bad_key')));
  await saveWallet(file('wallets', alias + '.json'), w);
  console.log(`${alias}: ${w.address}`);
} else if (cmd === 'autoupdate') {
  // La actualización automática del software en ESTE nodo (docs/adr/0047). Es un ajuste local: vale al momento,
  // también con el nodo en marcha, y no hay que reiniciarlo.
  if (!hasNode()) die(t('cli.not_here'));
  const conf = readJson(file('config.json'));
  if (sub === 'on' || sub === 'off') {
    saveJson(file('config.json'), { ...conf, autoUpdate: sub === 'on' });
    say('cli.autoupdate.' + sub);
  } else if (!sub || sub === 'status') {
    say(conf.autoUpdate !== false ? 'cli.autoupdate.is_on' : 'cli.autoupdate.is_off');
    let s = null;
    try { const res = await fetch(`${nodeUrl()}/_/api/status`); if (res.ok) s = await res.json(); } catch { /* el nodo no está en marcha */ }
    if (!s) say('cli.autoupdate.no_node', { version: softwareVersion() });
    else {
      say('cli.autoupdate.version', { version: s.software ?? '?' });
      say(s.publisher ? 'cli.autoupdate.publisher' : 'cli.autoupdate.no_publisher', { wallet: s.publisher?.wallet, hours: s.publisher?.delayHours });
      say(s.release ? 'cli.autoupdate.release' : 'cli.autoupdate.no_release', { version: s.release?.version, date: s.release ? new Date(s.release.time).toLocaleString(locale()) : '', hash: s.release?.codeHash });
      // Las reglas y la web que trae esa versión: su huella, y si son ya las vigentes. (Una versión publicada con
      // reglas anteriores no la lleva anotada.)
      if (s.release) say(!s.release.root ? 'cli.autoupdate.root_none' : s.release.root.codeHash === s.root?.codeHash ? 'cli.autoupdate.root_same' : 'cli.autoupdate.root_new', { hash: s.release.root?.codeHash, current: s.root?.codeHash });
    }
  } else die(t('cli.need', { what: 'on | off | status' }));
} else if (cmd === 'release') {
  // Publica como versión del software el commit en el que está esta copia de git (docs/adr/0047): arma el zip
  // (src/release.js), lo publica como app de la cartera que firma y lo señala con `release`. Solo puede hacerlo la
  // cartera que el stake ha autorizado. Si ya está publicada esa versión o una mayor, no hace nada. Tampoco si el
  // contenido es el mismo que el de la última publicación vigente (un commit que solo toca documentación o pruebas):
  // la versión siempre sube, y publicarla haría reinstalar y reiniciar a todos los nodos sin nada nuevo.
  // Con la versión viaja el zip de reglas y web del commit (`root.zip`, dentro del zip) y se anota su huella: esta
  // orden NO lo propone. Lo propone, si quiere, quien tiene stake (la web lo ofrece), y el stake lo vota.
  const { buildRelease } = await import('../src/release.js');
  let rel;
  try { rel = buildRelease(); } catch (e) { die(e.key ? t(e.key, e.vars) : e.message); }
  const s = await status();
  const prev = (await api('store/root/release')).value;
  if (prev && !isNewer(rel.version, prev.version)) { say('cli.release.nothing', { version: rel.version, current: prev.version }); process.exit(0); }
  const publisher = (await api('store/root/publisher')).value;
  // «Vigente» es lo mismo que mira cada nodo antes de instalar (src/update.js): la publicó la cartera autorizada hoy,
  // bajo la autorización de hoy. Con lo publicado por otra cartera, o antes, no se compara: hay que publicar.
  const inForce = prev && publisher && prev.by === publisher.wallet && Number.isSafeInteger(publisher.since) && prev.time >= publisher.since;
  if (inForce && prev.tree === rel.tree && prev.root?.codeHash === rel.root.codeHash) { say('cli.release.unchanged', { version: rel.version, current: prev.version }); process.exit(0); }
  if (rel.dirty) console.error(t('cli.release.dirty'));
  const wallet = await signer();
  // Antes de pagar por publicar el zip: si esta cartera no es la autorizada, `release` iba a fallar después.
  if (publisher?.wallet !== wallet.address) die(t('err.not_publisher'));
  if (rel.files > K.MAX_FILES || rel.zip.length > s.params.maxZipKb * 1024) die(t('cli.release.too_big', { files: rel.files, maxFiles: K.MAX_FILES, kb: Math.ceil(rel.zip.length / 1024), maxKb: s.params.maxZipKb }));
  // La app que lleva las versiones: la que se diga, o la que esta cartera ya usó la última vez; si no, una nueva.
  const mine = async (id) => { const svc = RE.service.test(id) ? (await api('store/root/' + encodeURIComponent('svc:' + id))).value : null; return svc && svc.owner === wallet.address && !svc.erased ? svc : null; };
  let service = typeof flags.service === 'string' ? flags.service : prev?.by === wallet.address ? prev.service : undefined;
  let svc = service ? await mine(service) : null;
  if (service && !svc) { if (typeof flags.service === 'string') die(t('err.not_app_owner')); service = undefined; }
  if (!svc || svc.codeHash !== rel.codeHash) {
    const { receipt } = await send('root', 'deploy', { codeHash: rel.codeHash, size: rel.zip.length, ...(service ? { service } : {}) }, rel.zip.toString('base64'));
    service = receipt.result.service;
  }
  const { receipt: noted } = await send('root', 'release', { service, version: rel.version, tree: rel.tree, root: { codeHash: rel.root.codeHash, size: rel.root.size } });
  say('cli.release.done', { version: rel.version, hash: rel.codeHash, service });
  // Unas reglas anteriores a esto aceptan la operación pero no anotan la huella: la web no podrá ofrecerlas.
  say(noted.result.root?.codeHash === rel.root.codeHash ? (rel.root.codeHash === s.root?.codeHash ? 'cli.release.root_same' : 'cli.release.root') : 'cli.release.root_old_rules', { hash: rel.root.codeHash });
} else if (cmd === 'password') {
  // Pone contraseña a las claves de este directorio que aún estén en claro, o la cambia si ya la tienen.
  const files = walletFiles();
  if (!files.length) die(t('cli.not_here'));
  const stored = files.map(readJson);
  const current = stored.some(isSealed) ? await password() : null;
  const opened = stored.map((w, i) => open(w, current, files[i]));
  cachedPassword = null;
  let next = process.env.WEBCHAIN_NEW_PASSWORD;
  if (next == null) {
    next = await ask(t('cli.pw.new'));
    if (next == null) die(t('cli.pw.needed'));
    if (next !== await ask(t('cli.pw.repeat'))) die(t('cli.pw.mismatch'));
  }
  if (next.length < 8) die(t('cli.pw.short'));
  // Todas o ninguna (src/keystore.js): si esto se interrumpe, quedan todas con la contraseña de antes o todas con la nueva.
  try { prepareRekey(dir, files.map((f, i) => ({ file: path.relative(dir, f).split(path.sep).join('/'), stored: seal(opened[i], next) }))); } catch (e) { if (e.message === 'rekey_in_progress') die(t('cli.pw.busy')); throw e; }
  finishRekey(dir);
  say('cli.pw.changed', { n: files.length });
} else if (cmd === 'wallet' && sub === 'list') {
  await status();
  for (const f of fs.existsSync(file('wallets')) ? fs.readdirSync(file('wallets')).filter((x) => x.endsWith('.json')) : []) {
    const w = readJson(file('wallets', f));
    const a = await api('account/' + w.address);
    console.log(`${f.replace(/\.json$/, '').padEnd(12)} ${w.address}  ${cred(a.balance)}${a.staked ? `  · stake ${cred(a.staked)}` : ''}`);
  }
} else if (cmd === 'wallet' && sub === 'export') {
  const w = await loadWallet(need(rest[0], 'alias'));
  say('cli.address', { address: w.address });
  say('cli.secret', { secret: w.secret });
  say('cli.secret_warn');
} else if (cmd === 'transfer') {
  const r = await send('root', 'transfer', { to: toAddress(need(sub, 'recipient')), amount: units(rest[0]) });
  say('cli.sent', { height: r.height, fee: cred(r.receipt.fee) });
} else if (cmd === 'handout') {
  // Pedir tokens (docs/adr/0049): estado del fondo de entregas, dotarlo o pedir la entrega del intervalo.
  //   webchain handout · webchain handout fund <cantidad> · webchain handout claim
  if (sub === 'fund') {
    const r = await send('root', 'handout_fund', { amount: units(rest[0]) });
    say('cli.handout.funded', { pool: cred(r.receipt.result.pool), height: r.height, fee: cred(r.receipt.fee) });
  } else if (sub === 'claim') {
    const r = await send('root', 'handout_claim', {});
    say('cli.handout.claimed', { amount: cred(r.receipt.result.amount), height: r.height });
  } else if (!sub) {
    const h = (await status()).handout;
    say(h.amount > 0 ? 'cli.handout.status' : 'cli.handout.off', { amount: cred(h.amount), hours: h.hours, pool: cred(h.pool), given: cred(h.given), count: h.count });
    if (h.amount > 0 && h.next > Date.now()) say('cli.handout.next', { date: new Date(h.next).toLocaleString(locale()) });
  } else die(t('cli.need', { what: 'fund <importe> | claim' }));
} else if (cmd === 'stake' || cmd === 'unstake') {
  const r = await send('root', cmd, { node: toAddress(need(sub, 'node')), amount: units(rest[0]) });
  console.log(t('cli.stake', { stake: cred(r.receipt.result.stake) }) + (r.receipt.result.validates ? t('cli.validates') : ''));
  if (cmd === 'unstake' && r.receipt.result.available > Date.now()) say('cli.unbonding', { date: new Date(r.receipt.result.available).toLocaleString(locale()) });
} else if (cmd === 'grant') {
  // Cede tokens con una condición: webchain grant <wallet> <cantidad> --days N [--stake --on <nodo>]
  //   sin --stake: no se pueden transferir durante N días.   con --stake: nacen en stake en ese nodo, obligados N días.
  const args = { to: toAddress(need(sub, 'recipient')), amount: units(need(rest[0], 'amount')), days: int(need(typeof flags.days === 'string' ? flags.days : undefined, 'days'), 'days') };
  if (flags.stake) Object.assign(args, { stake: true, node: toAddress(need(typeof flags.on === 'string' ? flags.on : undefined, 'node')) }); // --on, no --node: ese ya indica a qué nodo conectarse
  const { receipt } = await send('root', 'grant', args);
  if (!receipt.result.accepted) say('cli.offered', { amount: cred(receipt.result.amount) });
  else say(flags.stake ? 'cli.granted.stake' : 'cli.granted', { amount: cred(receipt.result.amount), date: new Date(receipt.result.until).toLocaleDateString(locale()) });
} else if (cmd === 'grant-accept' || cmd === 'grant-decline') {
  // Aceptar o rechazar una cesión que te han ofrecido: webchain grant-accept <de quién>
  const { receipt } = await send('root', cmd === 'grant-accept' ? 'grant_accept' : 'grant_decline', { from: toAddress(need(sub, 'recipient')) });
  say(cmd === 'grant-accept' ? 'cli.grant_accepted' : 'cli.grant_back', { amount: cred(receipt.result.amount) });
} else if (cmd === 'grant-cancel') {
  const { receipt } = await send('root', 'grant_cancel', { to: toAddress(need(sub, 'recipient')) });
  say('cli.grant_back', { amount: cred(receipt.result.amount) });
} else if (cmd === 'unlock') {
  const { receipt } = await send('root', 'unlock', {});
  say('cli.unlocked', { amount: cred(receipt.result.unlocked) });
} else if (cmd === 'restake') {
  // Lleva tu stake de un nodo que no está firmando a otro, sin esperar el plazo de retirada.
  const r = await send('root', 'restake', { from: toAddress(need(sub, 'node')), to: toAddress(need(rest[0], 'node')), ...(rest[1] ? { amount: units(rest[1]) } : {}) });
  say('cli.restaked', { amount: cred(r.receipt.result.amount) });
} else if (cmd === 'claim') {
  // Cobra el rendimiento acumulado de tu stake en un nodo.
  const r = await send('root', 'claim', { node: toAddress(need(sub, 'node')) });
  say('stake.claimed', { amount: cred(r.receipt.result.claimed) });
} else if (cmd === 'withdraw') {
  const r = await send('root', 'withdraw', {});
  say('validators.withdrawn', { amount: cred(r.receipt.result.withdrawn) });
} else if (cmd === 'deploy') {
  const buf = packed(need(sub, 'path'));
  const callArgs = { codeHash: sha256(buf), size: buf.length };
  if (typeof flags.update === 'string') callArgs.service = flags.update;
  const { receipt } = await send('root', 'deploy', callArgs, buf.toString('base64'));
  say(flags.update ? 'cli.updated' : 'cli.published', { service: receipt.result.service });
  if (receipt.result.store) say('cli.store', { store: receipt.result.store });
  say('cli.cost', { cost: cred(receipt.result.cost + receipt.fee), bytes: buf.length });
} else if (cmd === 'store-create') {
  // Crea un almacén de datos adicional para una o varias apps propias (de 1 a 8): webchain store-create <app> [<app>…]
  const { receipt, height } = await send('root', 'store_create', { services: [need(sub, 'service'), ...rest] });
  say('cli.store_created', { store: receipt.result.store });
  say('cli.block_fee', { height, fee: cred(receipt.fee) });
} else if (cmd === 'name' && sub === 'rent') {
  const { receipt } = await send('root', 'name_rent', { name: need(rest[0], 'name'), days: flags.days ? int(flags.days, 'days') : 30, auto: !!flags.auto });
  console.log(t('cli.rented', { name: receipt.result.name, date: new Date(receipt.result.expires).toLocaleDateString(locale()), cost: cred(receipt.result.cost) }) + (receipt.result.auto ? t('cli.auto') : ''));
} else if (cmd === 'name' && sub === 'point') {
  await send('root', 'name_point', { name: need(rest[0], 'name'), target: need(rest[1], 'service') });
  say('cli.pointed', { name: rest[0], target: rest[1], url: `${nodeUrl()}/${rest[0]}/` });
} else if (cmd === 'domain' && sub === 'check') {
  // Pide a la red que compruebe en el DNS que el dominio es de quien lo reclama. Lo hacen dos nodos.
  const { receipt } = await send('root', 'domain_check', { domain: need(rest[0], 'domain'), ...(typeof flags.wallet === 'string' ? { wallet: toAddress(flags.wallet) } : {}) });
  say('cli.domain_check', { domain: rest[0], need: receipt.result.need, fee: cred(receipt.result.fee) });
} else if (cmd === 'domain' && sub === 'rent') {
  const founderOrFrom = storedWallet(flags.from ?? 'founder'); // solo hace falta su dirección
  const { receipt } = await send('root', 'domain_rent', { domain: need(rest[0], 'domain').toLowerCase(), days: flags.days ? int(flags.days, 'days') : 30, auto: !!flags.auto, ...(typeof flags.target === 'string' ? { target: flags.target } : {}) });
  console.log(t('cli.rented', { name: receipt.result.domain, date: new Date(receipt.result.expires).toLocaleDateString(locale()), cost: cred(receipt.result.cost) }) + (receipt.result.auto ? t('cli.auto') : ''));
  say('cli.domain_dns', { record: `_webchain.${receipt.result.domain}`, value: `webchain=${founderOrFrom.address}`, node: new URL(nodeUrl()).host });
} else if (cmd === 'domain' && sub === 'point') {
  await send('root', 'domain_point', { domain: need(rest[0], 'domain').toLowerCase(), target: need(rest[1], 'service') });
  console.log(`${rest[0]} → ${rest[1]}`);
} else if (cmd === 'domain' && sub === 'status') {
  const d = await api('domain/' + need(rest[0], 'domain').toLowerCase());
  const seen = d.claims.flatMap((c) => (c.check ? [...c.check.yes, ...c.check.no].flatMap((a) => a.seen) : []));
  say(d.service ? 'cli.domain_ok' : 'cli.domain_pending', { domain: d.domain, service: d.service ?? '', record: d.record, txt: [...new Set(seen)].join(', ') || '—' });
} else if (cmd === 'propose') {
  // Los cambios en la red los proponen y aprueban los stakers.
  let out;
  if (sub === 'params') out = await send('root', 'propose', { kind: 'params', data: JSON.parse(need(rest[0], 'json')) });
  else if (sub === 'token') out = await send('root', 'propose', { kind: 'token', data: { name: need(rest[0], 'tokenName'), symbol: need(rest[1], 'symbol').toUpperCase() } });
  else if (sub === 'upgrade') {
    // El root de este software guarda el stake en el formato de la versión 3: primero se activa esa versión.
    const st = await (await fetch(`${nodeUrl()}/_/api/status`)).json();
    if ((st.protocol?.version ?? 1) < K.PROTOCOL && !flags.force) die(t('cli.upgrade_needs_protocol', { version: K.PROTOCOL }));
    const buf = packed(need(rest[0], 'path')); out = await send('root', 'propose', { kind: 'upgrade', data: { codeHash: sha256(buf), size: buf.length } }, buf.toString('base64')); }
  else if (sub === 'protocol') {
    // Nueva versión de las reglas del núcleo. Hasta la versión 5 (o con unas reglas que no conocen el plazo votable)
    // la propuesta fija un bloque; desde la 6 no lleva bloque: entra en vigor cuando pasa el plazo de su ajuste.
    let data = { cancel: true };
    if (rest[0] !== 'cancel') {
      const version = int(need(rest[0], 'version'), 'version');
      const st = await api('status'), meta = (await api('store/root/params_meta')).value;
      const hours = flags.urgent ? st.params.protocolUrgentHours ?? 1 : st.params.protocolHours ?? 24;
      if (protocolRule(st, meta) === 'time') {
        if (rest[1] !== undefined) die(t('cli.protocol_no_height', { hours }));
        data = { version, ...(flags.urgent ? { urgent: true } : {}) };
        say('cli.protocol_timed', { version, hours });
      } else data = { version, height: int(need(rest[1], 'height'), 'height'), ...(flags.urgent ? { urgent: true } : {}) };
    }
    out = await send('root', 'propose', { kind: 'protocol', data });
  }
  else if (['halt', 'halt_extend', 'erase'].includes(sub)) out = await send('root', 'propose', { kind: sub, data: JSON.parse(need(rest[0], 'json')) }); // parada de emergencia y borrado
  else if (sub === 'publisher') {
    // Autoriza a una cartera a publicar las versiones del software del nodo, o retira la autorización (none).
    const who = need(rest[0], 'publisher');
    const hours = flags['delay-hours'] === undefined ? 0 : Number(flags['delay-hours']);
    if (flags['delay-hours'] === true || !Number.isSafeInteger(hours) || hours < 0 || hours > 720) die(t('cli.bad_value', { what: t('cli.what.hours'), value: String(flags['delay-hours']) }));
    out = await send('root', 'propose', { kind: 'publisher', data: { wallet: who === 'none' ? null : toAddress(who), delayHours: hours } });
  }
  else if (sub === 'hide' || sub === 'unhide') out = await send('root', 'propose', { kind: sub, data: JSON.parse(need(rest[0], 'json')) }); // retirar o volver a mostrar contenido
  else die(t('cli.need', { what: 'params | token | upgrade | protocol | publisher | hide | unhide | halt | halt_extend | erase' }));
  showProposal(out.receipt.result);
} else if (cmd === 'vote') {
  const { receipt } = await send('root', 'vote', { id: int(need(sub, 'proposal'), 'proposal'), yes: /^(yes|si|sí|y|s)$/i.test(need(rest[0], 'vote')) });
  showProposal(receipt.result);
} else if (cmd === 'proposals') {
  for (const { value: p } of (await api('store/root?prefix=prop:')).items) showProposal(p);
} else if (cmd === 'ledger') {
  // El libro: movimientos de tokens de toda la red, o de una cuenta.
  await status();
  const account = sub ? (/^(mint|burn|handout$|stake:)/.test(sub) ? sub : toAddress(sub)) : null;
  const { items } = await api(`ledger?limit=${Number(flags.limit) || 30}${account ? '&account=' + encodeURIComponent(account) : ''}`);
  const name = (a) => (RE.wallet.test(a) ? a.slice(0, 10) + '…' : a.startsWith('stake:') ? 'stake:' + a.slice(6, 14) + '…' : a).padEnd(16);
  for (const m of items.reverse()) console.log(`#${String(m.height).padEnd(5)} ${name(m.from)} → ${name(m.to)} ${cred(m.amount).padStart(24)}  ${t('why.' + m.why)}`);
} else if (cmd === 'call') {
  const { receipt, height } = await send(need(sub, 'service'), need(rest[0], 'method'), rest[1] ? JSON.parse(rest[1]) : {});
  say('cli.block_fee', { height, fee: cred(receipt.fee) });
  console.log(JSON.stringify(receipt.result, null, 2));
} else {
  say('cli.help');
  process.exit(1);
}

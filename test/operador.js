// Lo que hace quien opera un nodo desde la CLI, con procesos de verdad: claves en disco, cambio de contraseña y
// nodo en segundo plano (start --detach, stop, restart). Regresiones de la ronda 15 (docs/seguridad-lecciones.md).
// Desde el ADR 0047, `webchain start` es el lanzador y el nodo es su proceso hijo: quien toma el directorio (y sale
// en `lock`) es el nodo. Donde estas pruebas miraban «el proceso arrancado», miran ahora los dos.
import assert from 'node:assert/strict';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { seal, unseal, prepareRekey, finishRekey } from '../src/keystore.js';
import { writeAtomic } from '../src/files.js';
import { readLock, nodeState, requestStop } from '../src/control.js';

const BIN = fileURLToPath(new URL('../bin/webchain.js', import.meta.url));
const S = fs.mkdtempSync(path.join(os.tmpdir(), 'webchain-op-'));
const PORT = Number(process.env.OP_PORT ?? 9461);
const PW = 'contraseña-de-prueba', PW2 = 'otra-contraseña-distinta';
const dir = path.join(S, 'n');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// La CLI, con la contraseña que se diga. Devuelve { status, out } sin lanzar.
const cli = (args, { pw = PW, env = {} } = {}) => {
  const r = spawnSync('node', [BIN, '--dir', dir, '--lang', 'es', ...args], { encoding: 'utf8', env: { ...process.env, WEBCHAIN_PASSWORD: pw, ...env } });
  return { status: r.status, out: r.stdout + r.stderr };
};
const good = (args, opts) => { const r = cli(args, opts); assert.equal(r.status, 0, args.join(' ') + ' → ' + r.out); return r.out; };
const keyFiles = () => ['node.json', ...fs.readdirSync(path.join(dir, 'wallets')).map((f) => 'wallets/' + f)].filter((f) => f.endsWith('.json'));
const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const opens = (f, pw) => { try { unseal(read(f), pw); return true; } catch { return false; } };
const mode = (f) => (fs.statSync(path.join(dir, f)).mode & 0o777).toString(8);
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
const parentOf = (pid) => Number(spawnSync('ps', ['-o', 'ppid=', '-p', String(pid)], { encoding: 'utf8' }).stdout.trim());
// Los procesos que son UN NODO de este directorio (no su lanzador): `… start --dir <dir> --child`.
const nodeProcs = () => spawnSync('ps', ['-axo', 'pid=,command='], { encoding: 'utf8' }).stdout.split('\n').filter((l) => l.includes(`--dir ${dir} --child`)).map((l) => Number(l.trim().split(/\s+/)[0]));
let n = 0;
const ok = (name) => { n += 1; console.log('  ✓ ' + name); };
const mine = []; // procesos lanzados aquí, para no dejar ninguno
// El bloqueo vigente es el fichero `lock.<n>` de número más alto. Para simular uno, se escribe con un número mayor.
const lockFiles = () => fs.readdirSync(dir).filter((f) => /^lock(\.\d+)?$/.test(f));
const fakeLock = (text) => { for (const f of lockFiles()) fs.unlinkSync(path.join(dir, f)); fs.writeFileSync(path.join(dir, 'lock.900'), text); };
const noLock = () => { for (const f of lockFiles()) fs.unlinkSync(path.join(dir, f)); };

try {
  console.log('Claves en disco');
  good(['init', '--port', String(PORT)]);
  good(['wallet', 'new', 'ahorros']);
  assert.deepEqual(keyFiles().map(mode), ['600', '600', '600']); ok('las claves nacen cifradas y solo las lee su dueño');
  {
    // Una escritura que falla no puede llevarse por delante el fichero que había (antes: se truncaba y luego se escribía).
    const f = path.join(S, 'solo-lectura'); fs.mkdirSync(f); fs.writeFileSync(path.join(f, 'clave.json'), 'la de antes');
    fs.chmodSync(f, 0o500);
    assert.throws(() => writeAtomic(path.join(f, 'clave.json'), 'la nueva'));
    fs.chmodSync(f, 0o700);
    assert.equal(fs.readFileSync(path.join(f, 'clave.json'), 'utf8'), 'la de antes'); ok('si la escritura falla, queda el fichero anterior entero');
  }

  console.log('Cambiar la contraseña: todas las claves o ninguna');
  good(['password'], { env: { WEBCHAIN_NEW_PASSWORD: PW2 } });
  assert.ok(keyFiles().every((f) => opens(f, PW2) && !opens(f, PW))); ok('cambio normal: todas con la nueva');
  {
    // Interrumpido ANTES de quedar decidido: hay claves recifradas a medio escribir, pero ninguna original tocada.
    const open = unseal(read('node.json'), PW2);
    writeAtomic(path.join(dir, 'node.json.rekey.0123456789abcdef'), JSON.stringify(seal(open, 'a-medias-123')));
    assert.match(good(['wallet', 'export', 'ahorros'], { pw: PW2 }), /w[0-9a-f]{64}/);
    assert.ok(keyFiles().every((f) => opens(f, PW2))); ok('interrumpido antes de decidirse: sigue valiendo la de antes');
    // Interrumpido DESPUÉS de quedar decidido, con una sola clave ya sustituida: la siguiente orden lo termina.
    const files = keyFiles();
    prepareRekey(dir, files.map((f) => ({ file: f, stored: seal(unseal(read(f), PW2), PW) })));
    const id = JSON.parse(fs.readFileSync(path.join(dir, 'rekey.commit'), 'utf8')).id;
    fs.renameSync(path.join(dir, `${files[0]}.rekey.${id}`), path.join(dir, files[0]));
    assert.ok(opens(files[0], PW) && opens(files[1], PW2), 'el estado mixto que dejaba el fallo');
    assert.match(good(['wallet', 'export', 'ahorros']), /w[0-9a-f]{64}/);
    assert.ok(keyFiles().every((f) => opens(f, PW) && !opens(f, PW2)) && !fs.existsSync(path.join(dir, 'rekey.commit'))); ok('interrumpido después de decidirse: la siguiente orden lo termina, todas con la nueva');
    assert.equal(finishRekey(dir), 0); ok('terminar dos veces no hace nada');
  }
  {
    // Ronda 16: otras órdenes de la CLI a la vez que un cambio de contraseña (un supervisor que reintenta, un cron)
    // borraban las claves recifradas a medio preparar, y el cambio quedaba mezclado diciendo «Hecho».
    for (let i = 0; i < 6; i++) good(['wallet', 'new', 'extra' + i]);
    let stop = false;
    const noise = (async () => { while (!stop) await new Promise((r) => spawn('node', [BIN, '--dir', dir, '--help'], { stdio: 'ignore' }).on('close', r)); })();
    const change = (from, to) => new Promise((r) => { const p = spawn('node', [BIN, '--dir', dir, '--lang', 'es', 'password'], { env: { ...process.env, WEBCHAIN_PASSWORD: from, WEBCHAIN_NEW_PASSWORD: to } }); let out = ''; p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { out += d; }); p.on('close', (status) => r({ status, out })); });
    for (const [from, to] of [[PW, PW2], [PW2, PW], [PW, PW2], [PW2, PW]]) {
      const r = await change(from, to);
      assert.equal(r.status, 0, r.out);
      assert.ok(keyFiles().every((f) => opens(f, to)), 'la CLI dice «Hecho» y quedan claves con la contraseña anterior');
    }
    stop = true; await noise;
    ok('con otras órdenes de la CLI ejecutándose a la vez, el cambio sigue siendo completo');
    // Dos cambios a la vez: gane quien gane, todas las claves acaban con UNA de las dos contraseñas.
    const [a, b] = await Promise.all([change(PW, 'primera-de-dos-1'), change(PW, 'segunda-de-dos-2')]);
    const now = ['primera-de-dos-1', 'segunda-de-dos-2', PW].filter((pw) => keyFiles().every((f) => opens(f, pw)));
    assert.equal(now.length, 1, 'claves con contraseñas mezcladas: ' + a.out + b.out);
    good(['password'], { pw: now[0], env: { WEBCHAIN_NEW_PASSWORD: PW } });
    ok('dos cambios de contraseña a la vez no dejan claves mezcladas');
    for (let i = 0; i < 6; i++) fs.unlinkSync(path.join(dir, `wallets/extra${i}.json`));
    {
      // Dos escritores del mismo fichero (el nodo y la CLI sobre config.json): nunca se lee uno a medias.
      const f = path.join(S, 'compartido.json'); writeAtomic(f, '{"n":0}');
      const writer = `import('${new URL('../src/files.js', import.meta.url)}').then(({ writeAtomic }) => { const end = Date.now() + 2500; let n = 0; while (Date.now() < end) writeAtomic(${JSON.stringify(f)}, JSON.stringify({ n: ++n, pad: 'x'.repeat(2000) })); })`;
      const ws = [0, 1].map(() => new Promise((r) => { const p = spawn('node', ['-e', writer], { stdio: ['ignore', 'ignore', 'pipe'] }); let err = ''; p.stderr.on('data', (d) => { err += d; }); p.on('close', (status) => r({ status, err })); }));
      let bad = 0, reads = 0;
      const until = Date.now() + 2300;
      while (Date.now() < until) { try { JSON.parse(fs.readFileSync(f, 'utf8')); } catch { bad += 1; } reads += 1; if (reads % 200 === 0) await sleep(1); }
      const done = await Promise.all(ws);
      assert.ok(done.every((w) => w.status === 0), 'una escritura ha fallado: ' + done.map((w) => w.err).join(''));
      assert.equal(bad, 0, `${bad} lecturas de un fichero a medias, de ${reads}`); ok(`dos procesos escribiendo el mismo fichero: ninguna escritura falla y ${reads} lecturas lo ven siempre entero`);
    }
  }
  {
    // Una clave antigua en claro y legible por todos: al ponerle contraseña queda solo para su dueño.
    const open = unseal(read('wallets/ahorros.json'), PW);
    fs.writeFileSync(path.join(dir, 'wallets/vieja.json'), JSON.stringify(open)); fs.chmodSync(path.join(dir, 'wallets/vieja.json'), 0o644);
    good(['password'], { env: { WEBCHAIN_NEW_PASSWORD: PW } });
    assert.equal(mode('wallets/vieja.json'), '600'); assert.ok(opens('wallets/vieja.json', PW) && read('wallets/vieja.json').sealed); ok('cifrar una clave antigua en claro también le quita los permisos de lectura ajenos');
    fs.unlinkSync(path.join(dir, 'wallets/vieja.json'));
  }
  {
    // Un fichero de clave manipulado para que abrirlo cueste horas (scrypt con p enorme) se rechaza sin calcular nada.
    const real = read('wallets/ahorros.json');
    fs.writeFileSync(path.join(dir, 'wallets/lenta.json'), JSON.stringify({ ...real, sealed: { ...real.sealed, p: 200000 } }));
    const t0 = Date.now(); const r = cli(['wallet', 'export', 'lenta']);
    assert.ok(r.status !== 0 && /formato/.test(r.out) && Date.now() - t0 < 5000, r.out); ok('una clave con parámetros de cifrado fuera de lo que escribimos se rechaza al momento, y no como «contraseña incorrecta»');
    fs.unlinkSync(path.join(dir, 'wallets/lenta.json'));
    assert.ok(/contraseña/.test(cli(['wallet', 'export', 'ahorros'], { pw: 'equivocada-1' }).out)); ok('una contraseña equivocada se sigue diciendo como tal');
  }

  console.log('Nodo en segundo plano');
  good(['start', '--detach']);
  const lock = readLock(dir);
  assert.ok(lock?.token && lock.port && alive(lock.pid)); mine.push(lock.pid);
  assert.equal((await nodeState(dir)).state, 'running'); ok('arranca y contesta por su canal de control');
  {
    const env = spawnSync('ps', ['eww', '-o', 'command=', '-p', String(lock.pid)], { encoding: 'utf8' }).stdout;
    assert.ok(env.includes('webchain.js') && !env.includes(PW), 'la contraseña se ve en el entorno del proceso');
    // …ni en los de su lanzador, que es quien se la pasa por una tubería.
    const launcher = parentOf(lock.pid); mine.push(launcher);
    const envL = spawnSync('ps', ['eww', '-o', 'command=', '-p', String(launcher)], { encoding: 'utf8' }).stdout;
    assert.ok(envL.includes('webchain.js') && !envL.includes('--child') && env.includes('--child') && !envL.includes(PW), 'la contraseña se ve en el entorno del lanzador');
    ok('la contraseña no queda en el entorno ni en los argumentos del proceso');
    assert.ok(!fs.readFileSync(path.join(dir, 'node.log'), 'utf8').includes(PW)); ok('ni en el registro');
  }
  assert.ok(/ya hay un nodo/.test(cli(['start', '--detach']).out)); assert.equal(readLock(dir).pid, lock.pid); ok('un segundo arranque se niega');
  {
    const r = cli(['restart'], { pw: 'equivocada-1' });
    assert.ok(r.status !== 0 && alive(lock.pid) && (await nodeState(dir)).state === 'running', r.out); ok('restart con la contraseña equivocada no para el nodo');
  }
  good(['restart']);
  const second = readLock(dir);
  assert.ok(second.pid !== lock.pid && !alive(lock.pid) && alive(second.pid)); mine.push(second.pid); ok('restart: para el anterior y arranca otro');
  assert.match(good(['stop']), /parado/);
  assert.ok(!alive(second.pid) && readLock(dir).released && (await nodeState(dir)).state === 'none'); ok('stop: el nodo para porque se le pide, y deja su bloqueo marcado como liberado');
  assert.ok(/no hay ningún nodo/.test(cli(['stop']).out)); ok('stop sin nodo: lo dice');

  console.log('El fichero lock no decide a quién se para');
  {
    // Un programa ajeno que «hereda» el número de proceso apuntado en lock (o un lock manipulado).
    const other = spawn('sleep', ['60'], { stdio: 'ignore' }); mine.push(other.pid);
    for (const [what, text] of [['de una versión anterior (solo el número)', String(other.pid)], ['con el formato actual', JSON.stringify({ v: 2, pid: other.pid, port: 9, token: 'ab'.repeat(32) })], ['con el formato de la ronda 15', JSON.stringify({ pid: other.pid, port: 9, token: 'ab'.repeat(32) })]]) {
      fakeLock(text);
      const r = cli(['stop']);
      assert.ok(r.status !== 0 && alive(other.pid), 'stop ha matado un proceso ajeno: ' + r.out);
      const r2 = cli(['restart']);
      assert.ok(r2.status !== 0 && alive(other.pid), 'restart ha matado un proceso ajeno: ' + r2.out);
      assert.ok(cli(['start', '--detach']).status !== 0, 'ante la duda no se arranca un segundo nodo');
      ok(`lock ${what} que apunta a un proceso ajeno: stop y restart no lo tocan, y no se arranca encima`);
    }
    for (const text of ['-1', '-' + other.pid, '0', '1e3', '{"pid":-1,"port":1,"token":"x"}', 'basura']) {
      fakeLock(text);
      assert.ok(/no hay ningún nodo/.test(cli(['stop']).out), text);
    }
    assert.ok(alive(other.pid)); ok('un lock con números negativos (grupos de procesos) o basura no para a nadie');
    // Ronda 16: un usuario local, sin acceso al directorio, escucha en el puerto que quedó apuntado tras un apagón y
    // contesta «ok» a todo. No puede hacerse pasar por el nodo (no tiene el secreto) ni se le envía el secreto.
    {
      const got = [];
      const fake = net.createServer((sock) => { sock.on('error', () => {}); sock.on('data', (d) => { got.push(String(d)); sock.write('ok\n'); }); sock.write('ok\n'); });
      await new Promise((r) => fake.listen(0, '127.0.0.1', r));
      const token = 'cd'.repeat(32);
      fakeLock(JSON.stringify({ v: 2, pid: 999999, port: fake.address().port, token }));
      assert.equal((await nodeState(dir)).state, 'none');
      assert.ok(/no hay ningún nodo/.test(cli(['stop']).out));
      assert.ok(!got.join('').includes(token), 'el secreto del canal ha viajado a quien escuchaba'); ok('un impostor en el puerto de un bloqueo antiguo no pasa por nodo y no recibe el secreto');
      fake.close();
    }
    other.kill();
    // Resto de un apagado brusco: el proceso ya no existe. Se arranca sin más.
    fakeLock('999999');
    good(['start', '--detach']); mine.push(readLock(dir).pid);
    assert.equal((await nodeState(dir)).state, 'running'); ok('un bloqueo de un proceso que ya no existe no impide arrancar');
    // Muerte brusca del nodo: su fichero queda, su canal no. No hay nodo.
    const dead = readLock(dir).pid;
    process.kill(dead, 'SIGKILL'); for (let i = 0; i < 50 && alive(dead); i++) await sleep(100);
    assert.ok(lockFiles().length >= 1 && (await nodeState(dir)).state === 'none'); ok('tras una muerte brusca queda el fichero, pero nadie contesta: no hay nodo');
  }

  console.log('Ronda 16: muchos arranques a la vez sobre un bloqueo antiguo');
  {
    // El fallo: «leer el fichero, decidir que es un resto y borrarlo» dejaba pasar a dos. Ahora tomar el directorio es
    // crear el número siguiente, y solo uno puede. Se prueba la pieza (muchos procesos) y el nodo entero.
    const holder = `import('${new URL('../src/control.js', import.meta.url)}').then(async (c) => { try { await c.holdDirectory(process.argv[1], { onStop() { process.exit(0); } }); console.log('DENTRO'); setTimeout(() => {}, 4000); } catch (e) { console.log('FUERA'); } })`;
    for (let round = 0; round < 12; round++) {
      const d = path.join(S, 'carrera' + round); fs.mkdirSync(d);
      fs.writeFileSync(path.join(d, round % 2 ? 'lock' : 'lock.7'), round % 3 ? '999999' : JSON.stringify({ v: 2, pid: 999999, port: 9, token: 'ef'.repeat(32) }));
      const procs = Array.from({ length: 8 }, () => spawn('node', ['-e', holder, d], { stdio: ['ignore', 'pipe', 'ignore'] }));
      for (const p of procs) mine.push(p.pid);
      const outs = await Promise.all(procs.map((p) => new Promise((r) => { let out = ''; p.stdout.on('data', (x) => { out += x; if (/DENTRO|FUERA/.test(out)) r(out.trim()); }); p.on('close', () => r(out.trim())); })));
      const inside = outs.filter((o) => o === 'DENTRO').length;
      assert.equal(inside, 1, `ronda ${round}: han tomado el directorio ${inside} procesos a la vez`);
      const winner = procs[outs.indexOf('DENTRO')];
      assert.equal(readLock(d).pid, winner.pid, 'el bloqueo vigente no es el del que está dentro');
      for (const p of procs) p.kill('SIGKILL');
    }
    ok('8 procesos a la vez sobre un bloqueo antiguo, 12 veces: siempre entra exactamente uno, y el bloqueo es el suyo');
    {
      // Ronda 17: un arranque REZAGADO. A mira el directorio y se queda esperando (el puerto del bloqueo antiguo lo
      // ocupa un programa que le acepta la conexión y calla). Mientras, B entra y sale, y C entra y retira lo anterior:
      // el número que A iba a crear vuelve a estar libre. A no puede entrar con C vivo.
      let first = true;
      const mute = net.createServer((sock) => { sock.on('error', () => {}); if (first) first = false; else sock.destroy(); });
      await new Promise((r) => mute.listen(0, '127.0.0.1', r));
      const d = path.join(S, 'rezagado'); fs.mkdirSync(d);
      fs.writeFileSync(path.join(d, 'lock.3'), JSON.stringify({ v: 2, pid: 999999, port: mute.address().port, token: 'ab'.repeat(32) }));
      const holdFor = (ms) => `import('${new URL('../src/control.js', import.meta.url)}').then(async (c) => { try { await c.holdDirectory(process.argv[1], { onStop() { process.exit(0); } }); console.log('DENTRO'); setTimeout(() => process.exit(0), ${ms}); } catch (e) { console.log('FUERA'); } })`;
      const launch = (ms) => { const p = spawn('node', ['-e', holdFor(ms), d], { stdio: ['ignore', 'pipe', 'ignore'] }); mine.push(p.pid); p.said = new Promise((r) => { let out = ''; p.stdout.on('data', (x) => { out += x; if (/DENTRO|FUERA/.test(out)) r(out.trim()); }); p.on('close', () => r(out.trim())); }); p.gone = new Promise((r) => p.on('close', r)); return p; };
      const A = launch(8000); await sleep(500);                 // A ya tiene su foto (lock.3) y espera al puerto mudo
      const B = launch(150); assert.equal(await B.said, 'DENTRO'); await B.gone; // B entra (lock.4) y sale: liberado
      const C = launch(8000); assert.equal(await C.said, 'DENTRO');             // C entra (lock.5)
      assert.equal(await A.said, 'FUERA', 'un arranque rezagado ha entrado con otro nodo vivo');
      assert.equal(readLock(d).pid, C.pid);
      const D = launch(8000); assert.equal(await D.said, 'FUERA');              // y nadie más entra mientras C viva
      for (const p of [A, C, D]) p.kill('SIGKILL');
      mute.close();
      ok('un arranque rezagado (con una foto antigua del directorio) no entra cuando otro ya ha tomado el relevo');
    }
    {
      // Un bloqueo con un número enorme, o que no es un fichero, ocupa su número: ni se vuelve invisible ni deja entrar a dos.
      for (const [what, plant] of [['número de 15 cifras', (d) => fs.writeFileSync(path.join(d, 'lock.999999999999999'), '999999')], ['un directorio en el número siguiente', (d) => { fs.writeFileSync(path.join(d, 'lock.4'), '999999'); fs.mkdirSync(path.join(d, 'lock.5')); }]]) {
        const d = path.join(S, 'raro' + what.length); fs.mkdirSync(d); plant(d);
        const procs = [0, 1].map(() => spawn('node', ['-e', holder, d], { stdio: ['ignore', 'pipe', 'ignore'] }));
        for (const p of procs) mine.push(p.pid);
        const outs = await Promise.all(procs.map((p) => new Promise((r) => { let out = ''; p.stdout.on('data', (x) => { out += x; if (/DENTRO|FUERA/.test(out)) r(out.trim()); }); p.on('close', () => r(out.trim())); })));
        assert.ok(outs.filter((o) => o === 'DENTRO').length <= 1, `${what}: han entrado dos`);
        for (const p of procs) p.kill('SIGKILL');
      }
      ok('un bloqueo con un número enorme o que no es un fichero no deja entrar a dos');
    }
    // El nodo entero: 4 «webchain start» a la vez sobre el bloqueo que dejó la muerte brusca de arriba.
    const errs = [];
    const starts = Array.from({ length: 4 }, (_, i) => { const p = spawn('node', [BIN, '--dir', dir, '--lang', 'es', 'start'], { stdio: ['ignore', 'ignore', 'pipe'], env: { ...process.env, WEBCHAIN_PASSWORD: PW } }); errs[i] = ''; p.stderr.on('data', (x) => { errs[i] += x; }); return p; });
    for (const p of starts) mine.push(p.pid);
    await sleep(6000);
    // Cada «webchain start» es un lanzador con su nodo como hijo: queda UN lanzador y UN nodo, que es su hijo y el dueño del bloqueo.
    const up = starts.filter((p) => p.exitCode === null && alive(p.pid));
    assert.equal(up.length, 1, `quedan ${up.length} lanzadores vivos`);
    const running = nodeProcs();
    assert.equal(running.length, 1, `quedan ${running.length} nodos vivos con la misma clave`);
    assert.equal(readLock(dir).pid, running[0]); assert.equal(parentOf(running[0]), up[0].pid); assert.equal((await nodeState(dir)).state, 'running');
    // Los demás se han quedado en la puerta: ninguno ha llegado a tocar el registro de firmas, el libro ni el puerto.
    starts.forEach((p, i) => { if (p !== up[0]) assert.match(errs[i], /ya hay un nodo en marcha|podría ser un nodo/, 'un arranque de más ha pasado de la puerta: ' + errs[i]); });
    ok('4 «webchain start» a la vez: un solo nodo vivo, con su bloqueo; los otros tres no pasan de la puerta');
    good(['stop']);
    for (let i = 0; i < 50 && (alive(up[0].pid) || alive(running[0])); i++) await sleep(100);
    assert.ok(!alive(up[0].pid) && !alive(running[0]) && nodeProcs().length === 0);
  }

  console.log('Nombres del nodo');
  for (const bad of ['ejemplo.com;rm', 'a b.com', '-x.com', 'ejemplo..com', 'x'.repeat(70) + '.com']) assert.ok(cli(['https', 'www.ejemplo.com', bad, '--proxy']).status !== 0, bad);
  assert.ok(cli(['https', 'mal_nombre', '--proxy']).status !== 0);
  good(['https', 'WWW.Ejemplo.com', 'ejemplo.com', '--proxy']);
  assert.deepEqual(read('config.json').aliases, ['ejemplo.com']); ok('webchain https solo admite nombres de máquina bien formados');

  console.log('Unirse a una red');
  {
    // Un par que no responde: el mensaje dice POR QUÉ no se ha podido (aquí, un nombre que no existe), y no se crea nada.
    const nuevo = path.join(S, 'nuevo');
    const sinPar = spawnSync('node', [BIN, '--dir', nuevo, '--lang', 'es', 'join', 'http://no-existe.invalid'], { encoding: 'utf8' });
    assert.notEqual(sinPar.status, 0);
    assert.match(sinPar.stderr, /no se puede obtener el génesis de http:\/\/no-existe\.invalid \(\S.*\)/, sinPar.stderr);
    assert.ok(!fs.existsSync(nuevo)); ok('webchain join contra un par que no responde dice la causa y no crea nada');

    // Un Node más viejo que el que pide package.json: se simula con una copia del programa que pide uno más nuevo que
    // el que hay. La orden no llega a empezar (ni pide el génesis) y el mensaje nombra las dos versiones.
    const raiz = fileURLToPath(new URL('..', import.meta.url)), copia = path.join(S, 'copia');
    fs.mkdirSync(copia);
    for (const d of ['bin', 'src', 'root']) fs.cpSync(path.join(raiz, d), path.join(copia, d), { recursive: true });
    if (fs.existsSync(path.join(raiz, 'node_modules'))) fs.symlinkSync(path.join(raiz, 'node_modules'), path.join(copia, 'node_modules'));
    const pkg = JSON.parse(fs.readFileSync(path.join(raiz, 'package.json'), 'utf8'));
    assert.match(pkg.engines.node, /^>=\d+\.\d+$/, 'engines.node tiene que ser «>=mayor.menor»: es lo que lee la CLI');
    fs.writeFileSync(path.join(copia, 'package.json'), JSON.stringify({ ...pkg, engines: { node: '>=999.1' } }));
    const viejo = spawnSync('node', [path.join(copia, 'bin', 'webchain.js'), '--dir', nuevo, '--lang', 'es', 'join', 'http://no-existe.invalid'], { encoding: 'utf8' });
    assert.notEqual(viejo.status, 0);
    assert.ok(viejo.stderr.includes(`hace falta Node.js 999.1 o superior, y este es ${process.versions.node}`), viejo.stderr);
    assert.ok(!/génesis/.test(viejo.stderr) && !fs.existsSync(nuevo)); ok('con un Node más viejo que el que pide package.json, la CLI lo dice y no empieza nada');
  }
  console.log(`\noperador: ${n} comprobaciones, TODO CORRECTO`);
} finally {
  try { await requestStop(dir); } catch { /* no hay nodo */ } // si algo falló a medias: al nodo se le pide que pare, por su canal
  for (const pid of mine) try { process.kill(pid, 'SIGKILL'); } catch { /* ya no está */ }
  fs.rmSync(S, { recursive: true, force: true });
}

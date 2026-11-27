// Lo que hace quien opera un nodo desde la CLI, con procesos de verdad: claves en disco, cambio de contraseña y
// nodo en segundo plano (start --detach, stop, restart). Regresiones de la ronda 15 (docs/seguridad-lecciones.md).
import assert from 'node:assert/strict';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { seal, unseal, prepareRekey, finishRekey } from '../src/keystore.js';
import { writeAtomic } from '../src/files.js';
import { readLock, nodeState } from '../src/control.js';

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
let n = 0;
const ok = (name) => { n += 1; console.log('  ✓ ' + name); };
const mine = []; // procesos lanzados aquí, para no dejar ninguno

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
    writeAtomic(path.join(dir, 'node.json.rekey'), JSON.stringify(seal(open, 'a-medias-123')));
    assert.match(good(['wallet', 'export', 'ahorros'], { pw: PW2 }), /w[0-9a-f]{64}/);
    assert.ok(!fs.existsSync(path.join(dir, 'node.json.rekey')) && keyFiles().every((f) => opens(f, PW2))); ok('interrumpido antes de decidirse: sigue valiendo la de antes y no quedan restos');
    // Interrumpido DESPUÉS de quedar decidido, con una sola clave ya sustituida: la siguiente orden lo termina.
    const files = keyFiles();
    prepareRekey(dir, files.map((f) => ({ file: f, stored: seal(unseal(read(f), PW2), PW) })));
    fs.renameSync(path.join(dir, files[0] + '.rekey'), path.join(dir, files[0]));
    assert.ok(opens(files[0], PW) && opens(files[1], PW2), 'el estado mixto que dejaba el fallo');
    assert.match(good(['wallet', 'export', 'ahorros']), /w[0-9a-f]{64}/);
    assert.ok(keyFiles().every((f) => opens(f, PW) && !opens(f, PW2)) && !fs.existsSync(path.join(dir, 'rekey.commit'))); ok('interrumpido después de decidirse: la siguiente orden lo termina, todas con la nueva');
    assert.equal(finishRekey(dir), 0); ok('terminar dos veces no hace nada');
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
    assert.ok(env.includes('webchain.js') && !env.includes(PW), 'la contraseña se ve en el entorno del proceso'); ok('la contraseña no queda en el entorno ni en los argumentos del proceso');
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
  assert.ok(!alive(second.pid) && !fs.existsSync(path.join(dir, 'lock'))); ok('stop: el nodo para porque se le pide, y retira su fichero');
  assert.ok(/no hay ningún nodo/.test(cli(['stop']).out)); ok('stop sin nodo: lo dice');

  console.log('El fichero lock no decide a quién se para');
  {
    // Un programa ajeno que «hereda» el número de proceso apuntado en lock (o un lock manipulado).
    const other = spawn('sleep', ['60'], { stdio: 'ignore' }); mine.push(other.pid);
    for (const [what, text] of [['de una versión anterior (solo el número)', String(other.pid)], ['con el formato actual', JSON.stringify({ pid: other.pid, port: 9, token: 'ab'.repeat(32) })]]) {
      fs.writeFileSync(path.join(dir, 'lock'), text);
      const r = cli(['stop']);
      assert.ok(r.status !== 0 && alive(other.pid), 'stop ha matado un proceso ajeno: ' + r.out);
      const r2 = cli(['restart']);
      assert.ok(r2.status !== 0 && alive(other.pid), 'restart ha matado un proceso ajeno: ' + r2.out);
      assert.ok(cli(['start', '--detach']).status !== 0, 'ante la duda no se arranca un segundo nodo');
      ok(`lock ${what} que apunta a un proceso ajeno: stop y restart no lo tocan, y no se arranca encima`);
    }
    for (const text of ['-1', '-' + other.pid, '0', '1e3', '{"pid":-1,"port":1,"token":"x"}', 'basura']) {
      fs.writeFileSync(path.join(dir, 'lock'), text);
      assert.ok(/no hay ningún nodo/.test(cli(['stop']).out), text);
    }
    assert.ok(alive(other.pid)); ok('un lock con números negativos (grupos de procesos) o basura no para a nadie');
    other.kill();
    // Resto de un apagado brusco: el proceso ya no existe. Se arranca sin más.
    fs.writeFileSync(path.join(dir, 'lock'), '999999');
    good(['start', '--detach']); mine.push(readLock(dir).pid);
    assert.equal((await nodeState(dir)).state, 'running'); ok('un lock de un proceso que ya no existe no impide arrancar');
    // Muerte brusca del nodo: su fichero queda, su canal no. No hay nodo.
    const dead = readLock(dir).pid;
    process.kill(dead, 'SIGKILL'); for (let i = 0; i < 50 && alive(dead); i++) await sleep(100);
    assert.ok(fs.existsSync(path.join(dir, 'lock')) && (await nodeState(dir)).state === 'none'); ok('tras una muerte brusca queda el fichero, pero nadie contesta: no hay nodo');
    fs.unlinkSync(path.join(dir, 'lock'));
  }

  console.log('Nombres del nodo');
  for (const bad of ['ejemplo.com;rm', 'a b.com', '-x.com', 'ejemplo..com', 'x'.repeat(70) + '.com']) assert.ok(cli(['https', 'www.ejemplo.com', bad, '--proxy']).status !== 0, bad);
  assert.ok(cli(['https', 'mal_nombre', '--proxy']).status !== 0);
  good(['https', 'WWW.Ejemplo.com', 'ejemplo.com', '--proxy']);
  assert.deepEqual(read('config.json').aliases, ['ejemplo.com']); ok('webchain https solo admite nombres de máquina bien formados');
  console.log(`\noperador: ${n} comprobaciones, TODO CORRECTO`);
} finally {
  for (const pid of mine) try { process.kill(pid, 'SIGKILL'); } catch { /* ya no está */ }
  fs.rmSync(S, { recursive: true, force: true });
}

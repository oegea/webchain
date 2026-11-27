// HTTPS automático del nodo. El operador no gestiona certificados: el nodo pide uno la primera vez que alguien
// llega por un nombre que le corresponde (el suyo, o un dominio verificado que apunta a una app), lo guarda y lo
// renueva antes de que caduque.
//
//   dir/certs/<nombre>.json   { key, cert, expires }   certificado y su clave, solo legibles por el operador
//   dir/certs/account.pem     clave de la cuenta del nodo en la autoridad de certificación
//
// Quién emite el certificado es intercambiable ("issuer"):
//   · "acme" (por defecto): Let's Encrypt, mediante el paquete acme-client. La autoridad comprueba que el nodo
//     controla el nombre pidiéndole por HTTP (puerto 80) un fichero que solo él puede servir: de eso se ocupa
//     challenge().
//   · "selfsigned": certificados firmados por el propio nodo con openssl. Solo para pruebas: ningún navegador
//     los acepta.
import fs from 'node:fs';
import path from 'node:path';
import tls from 'node:tls';
import https from 'node:https';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const DAY = 86_400_000;
const RENEW_BEFORE = 30 * DAY; // se renueva cuando quedan menos de 30 días
const RETRY_AFTER = 10 * 60_000; // tras un fallo, no se reintenta ese nombre durante 10 minutos
const MAX_PER_HOUR = 20; // tope de certificados nuevos por hora, por si alguien apunta muchos dominios de golpe

export function startHttps({ dir, config, allowed, handler, log = () => {} }) {
  const store = path.join(dir, 'certs');
  fs.mkdirSync(store, { recursive: true, mode: 0o700 });
  const file = (host) => path.join(store, host + '.json');
  const contexts = new Map(); // nombre → { ctx, expires }
  const pending = new Map(); // nombre → promesa de emisión en curso
  const failed = new Map(); // nombre → hasta cuándo no reintentar
  const tokens = new Map(); // desafíos HTTP en curso: token → respuesta
  let issuedAt = [];

  const expiry = (cert) => new Date(new crypto.X509Certificate(cert).validTo).getTime();
  const use = (host, rec) => { const entry = { ctx: tls.createSecureContext({ key: rec.key, cert: rec.cert }), expires: rec.expires }; contexts.set(host, entry); return entry; };

  async function issueAcme(host) {
    let acme;
    try { acme = (await import('acme-client')).default; } catch { throw new Error('falta el paquete acme-client: ejecuta "npm install" en la carpeta del nodo'); }
    const accountFile = path.join(store, 'account.pem');
    if (!fs.existsSync(accountFile)) fs.writeFileSync(accountFile, await acme.crypto.createPrivateKey(), { mode: 0o600 });
    const client = new acme.Client({ directoryUrl: typeof config.acme === 'string' && config.acme.startsWith('http') ? config.acme : acme.directory.letsencrypt.production, accountKey: fs.readFileSync(accountFile) });
    const [key, csr] = await acme.crypto.createCsr({ commonName: host });
    const cert = await client.auto({
      csr, email: config.email, termsOfServiceAgreed: true, challengePriority: ['http-01'],
      challengeCreateFn: async (authz, challenge, keyAuthorization) => { tokens.set(challenge.token, keyAuthorization); },
      challengeRemoveFn: async (authz, challenge) => { tokens.delete(challenge.token); },
    });
    return { key: key.toString(), cert: cert.toString() };
  }
  function issueSelfSigned(host) {
    const tmp = fs.mkdtempSync(path.join(store, 'tmp-'));
    try {
      execFileSync('openssl', ['req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes', '-keyout', path.join(tmp, 'k'), '-out', path.join(tmp, 'c'), '-days', String(config.selfSignedDays ?? 90), '-subj', '/CN=' + host, '-addext', 'subjectAltName=DNS:' + host], { stdio: 'ignore' });
      return { key: fs.readFileSync(path.join(tmp, 'k'), 'utf8'), cert: fs.readFileSync(path.join(tmp, 'c'), 'utf8') };
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  }

  async function issue(host) {
    const now = Date.now();
    if ((failed.get(host) ?? 0) > now) throw new Error('reintento aplazado');
    issuedAt = issuedAt.filter((t) => now - t < 3_600_000);
    if (issuedAt.length >= MAX_PER_HOUR) throw new Error('demasiados certificados en la última hora');
    issuedAt.push(now);
    try {
      const made = config.acme === 'selfsigned' ? issueSelfSigned(host) : await issueAcme(host);
      const rec = { ...made, expires: expiry(made.cert) };
      fs.writeFileSync(file(host), JSON.stringify(rec), { mode: 0o600 });
      log(`certificado emitido para ${host} (hasta ${new Date(rec.expires).toISOString().slice(0, 10)})`);
      return use(host, rec);
    } catch (e) {
      failed.set(host, now + RETRY_AFTER);
      log(`no se pudo obtener el certificado de ${host}: ${e.message}`);
      throw e;
    }
  }

  /** Certificado para un nombre, emitiéndolo si hace falta. Lanza si el nombre no corresponde a este nodo. */
  async function contextFor(name) {
    const host = String(name ?? '').toLowerCase();
    if (!/^[a-z0-9.-]{1,253}$/.test(host)) throw new Error('nombre no válido');
    let entry = contexts.get(host);
    if (!entry && fs.existsSync(file(host))) { try { entry = use(host, JSON.parse(fs.readFileSync(file(host), 'utf8'))); } catch { /* fichero dañado: se emite otro */ } }
    if (entry && entry.expires > Date.now() + DAY) return entry.ctx; // el vigente sirve aunque el dominio ya no corresponda: caducará solo
    if (!(await allowed(host))) throw new Error('nombre ajeno a este nodo');
    if (!pending.has(host)) pending.set(host, issue(host).finally(() => pending.delete(host)));
    return (await pending.get(host)).ctx;
  }

  // Renovación: una vez al día se revisan los certificados guardados; los que caducan pronto y siguen
  // correspondiendo al nodo se vuelven a pedir. Los que ya no corresponden se dejan caducar y se borran.
  async function renew() {
    for (const f of fs.readdirSync(store).filter((x) => x.endsWith('.json'))) {
      const host = f.slice(0, -5);
      try {
        const rec = JSON.parse(fs.readFileSync(file(host), 'utf8'));
        if (rec.expires - Date.now() > RENEW_BEFORE) continue;
        if (await allowed(host)) { if (!pending.has(host)) await issue(host); } else if (rec.expires < Date.now()) { fs.rmSync(file(host)); contexts.delete(host); }
      } catch { /* se reintentará mañana */ }
    }
  }
  const timer = setInterval(renew, DAY);
  timer.unref();
  setTimeout(renew, 30_000).unref();

  const server = https.createServer({ SNICallback: (name, cb) => { contextFor(name).then((ctx) => cb(null, ctx), (e) => cb(e)); } }, handler);
  server.on('tlsClientError', () => { /* conexiones para nombres ajenos o clientes que cortan: no es un error del nodo */ });

  return {
    server,
    server,
    listen: (port) => new Promise((resolve, reject) => server.once('error', reject).listen(port, resolve)),
    /** Respuesta al desafío HTTP de la autoridad de certificación, o undefined si ese token no es nuestro. */
    challenge: (token) => tokens.get(token),
    renew,
    status: () => ({ certs: fs.readdirSync(store).filter((x) => x.endsWith('.json')).map((x) => x.slice(0, -5)) }),
    close: () => { clearInterval(timer); server.close(); },
  };
}

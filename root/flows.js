// Lo que el usuario puede HACER: sesión, firma, wallets, enviar, publicar, proponer y votar.
// Cada flujo es una secuencia de pasos en el diálogo; si el usuario cancela, se lanza cancel().
import * as wc from '/_/client.js';
import * as hd from './hd.js';
import * as V from './vault.js';
import * as zip from './zip.js';
import { t, getLocale } from './i18n.js';
import { nodeList } from './views-home.js';
import { rootOffer, releaseRootBytes, protocolRule } from './offers.js';
import { $, $$, html, icon, avatar, note, ask, closeDialog, copyText, download, raw } from './ui.js';
import { ledgerSign, ledgerWizard, ledgerCheck } from './ledger-ui.js';
import { th, appIcon, short, statementOf, splitStatement, node, st, RE, UNIT, sym, num, cred, money, when, parseAmount, feeHint, holdFor, feeQuote, feeDone, errOf, who, labelOf, directory, plain, contacts, setContact , setContacts, readContacts } from './state.js';

export const cancel = () => new Error('cancel');
export const keep = () => new Error('keep'); // la acción no cambió nada: no hace falta repintar
const clean = (s) => String(s).trim().slice(0, 30) || 'Wallet';
const pw2 = (x) => (x.a.length < 8 ? t('pw.short') : x.a !== x.b ? t('pw.mismatch') : null);

// ── Sesión y firma ──────────────────────────────────────────────────────────
function activate(w) {
  st.active = w;
  V.saveSession(w); // sigue desbloqueada en esta pestaña durante unos minutos
  if (w) V.remember(w.address);
}
// El sello personal acompaña a toda petición de contraseña: una pantalla falsa no puede mostrarlo.
const sealBox = () => html`<div class="seal"><span>${V.mySeal()}</span><small>${t('seal.hint')}</small></div>`;

/** Pide la contraseña maestra (o la crea la primera vez) y devuelve la bóveda abierta. */
export async function authorize(reason, step) {
  if (!V.exists()) {
    const v = await ask({
      step, title: t('pw.create.title'), text: t('pw.create.text'), ok: t('common.save'),
      body: html`<div class="seal big"><span>${V.mySeal()}</span><small>${t('seal.new')}</small></div>`,
      fields: [{ name: 'a', label: t('pw.master'), type: 'password', autocomplete: 'new-password' }, { name: 'b', label: t('pw.repeat'), type: 'password', autocomplete: 'new-password' }],
      validate: pw2,
    });
    if (!v) throw cancel();
    return { password: v.a, vault: V.empty() };
  }
  let vault;
  const v = await ask({
    step, title: t('pw.master'), text: reason, ok: t('pw.unlock'), body: sealBox(),
    fields: [{ name: 'a', label: t('pw.master'), type: 'password', autocomplete: 'current-password' }],
    validate: async (x) => { try { vault = await V.open(x.a); return null; } catch { return t('pw.wrong'); } },
  });
  if (!v) throw cancel();
  return { password: v.a, vault };
}

async function unlock(address) {
  // Una cuenta de Ledger no tiene nada cifrado aquí: se entra sin contraseña. La llave es el aparato, al firmar.
  const hw = V.wallets().find((x) => x.address === address && x.origin === 'ledger');
  if (hw) { activate(hw); return hw; }
  const { vault } = await authorize(t('pw.for.enter', { label: labelOf(address) }));
  const w = vault.wallets.find((x) => x.address === address);
  if (!w) throw new Error(t('wallets.gone'));
  activate(w);
  return w;
}

/** Bloquea la wallet en uso si ha pasado su plazo. Devuelve true si la ha bloqueado. */
export function lockIfExpired() {
  if (!st.active || !V.sessionExpired()) return false;
  activate(null);
  return true;
}

export async function ensureActive() {
  lockIfExpired();
  if (st.active) return st.active;
  const list = V.wallets();
  if (!list.length) { location.hash = '#/'; throw new Error(t('wallets.need_one')); }
  return unlock(list.some((x) => x.address === V.remembered()) ? V.remembered() : list[0].address);
}

/**
 * La única puerta por la que se firma y se envía una operación, la pida la web o una app. Con una wallet del
 * navegador firma aquí; con una de Ledger, el mismo mensaje se firma en el aparato. Devuelve lo que responde el nodo.
 */
export async function signAndSend(w, service, method, args = {}, blob, value) {
  if (w.origin !== 'ledger') { note('busy', t('tx.confirming')); return node.call(w, service, method, args, blob, value); }
  const signed = await ledgerSign(w, { service, method, args, value });
  closeDialog();
  note('busy', t('tx.confirming'));
  if (blob) signed.blob = blob;
  const res = await node.api('tx', { tx: signed });
  if (res.pending) throw Object.assign(new Error('pending'), { code: 'pending' });
  return res;
}

/**
 * Firma y envía varias operaciones seguidas de la misma wallet (ADR 0054). Cada una se firma con su número de
 * orden y la siguiente no se firma hasta que el nodo ha admitido la anterior (su número ya cuenta en `next`): así
 * llegan en orden sin esperar un bloque por cada una. Hay como mucho AHEAD sin confirmar, por debajo del tope de
 * operaciones en espera por wallet. Devuelve { receipts, error }: si algo falla se deja de enviar, y lo ya enviado
 * sigue su curso.
 */
const AHEAD = 8;
export async function sendMany(w, service, ops, onStep = () => {}) {
  const receipts = new Array(ops.length).fill(null);
  const flying = [];
  let error = null;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let i = 0; i < ops.length && !error; i++) {
    const { method, args, value } = ops[i];
    let nonce, signed;
    try {
      nonce = (await node.account(w.address)).next;
      signed = w.origin === 'ledger' ? await ledgerSign(w, { service, method, args, value }) : await wc.signTx(st.S.chain, { service, method, args, nonce, value }, w);
      if (w.origin === 'ledger') closeDialog();
    } catch (e) { error = e.message === 'cancel' ? 'not_signed' : e.code ?? e.message; break; }
    onStep(i + 1);
    let settled = false;
    flying.push(node.api('tx', { tx: signed }).then((res) => { if (res.pending) error ??= 'pending'; else { receipts[i] = res.receipt; if (!res.receipt.ok) error ??= res.receipt.error; } }, (e) => { error ??= e.code ?? e.message; }).finally(() => { settled = true; }));
    // Admitida: el número de orden siguiente ya es otro. (O ya se resolvió: confirmada o rechazada en la puerta.)
    for (let k = 0; k < 120 && !settled && !error; k++) { if ((await node.account(w.address).catch(() => null))?.next > signed.nonce) break; await sleep(250); }
    if (flying.length >= AHEAD) await flying.shift();
  }
  await Promise.all(flying);
  return { receipts, error };
}

/** Firma con la wallet activa, envía y espera a que la red lo confirme. Devuelve el resultado de la operación. */
export async function tx(service, method, args, blob) {
  const w = await ensureActive();
  // Durante una parada de emergencia la red solo admite operaciones de gobierno: no se envía nada más, para no
  // pagar la comisión de una operación que se rechazaría.
  if (st.S.halt?.until > Date.now() && !(service === 'root' && ['propose', 'vote', 'close', 'report'].includes(method))) throw new Error(t('err.halted'));
  closeDialog();
  let res;
  try { res = await signAndSend(w, service, method, args, blob); } catch (e) { note(null); throw e.message === 'cancel' ? e : new Error(errOf(e)); }
  if (!res.receipt.ok) throw new Error(t('tx.rejected', { reason: errOf(res.receipt) }));
  // «Hecho · comisión X», con sus partes. Para medir lo que ocupó hace falta la operación tal como quedó firmada: se
  // pide al nodo; si no la da, se enseña solo el total.
  const made = await node.api('tx/' + res.receipt.tx).catch(() => null);
  note('ok', feeDone(made?.tx, res.receipt));
  V.saveSession(st.active);
  return res.receipt.result;
}

// ── Wallets ─────────────────────────────────────────────────────────────────
const wordsGrid = (words) => html`<ol class="words">${words.map((w) => html`<li>${w}</li>`)}</ol>`;

async function createFlow() {
  let password = null;
  let vault = null;
  if (V.exists()) {
    ({ password, vault } = await authorize(t('pw.for.add')));
    if (vault.phrase) {
      const v = await ask({ title: t('create.next.title'), text: t('create.next.text'), fields: [{ name: 'label', label: t('common.name'), value: t('wallets.account_n', { n: vault.next + 1 }) }], ok: t('common.create') });
      if (!v) throw cancel();
      const w = await V.deriveNext(vault, clean(v.label));
      await V.save(password, vault);
      activate(w);
      return note('ok', t('create.next.done', { label: w.label }));
    }
  }
  const phrase = await hd.newMnemonic();
  const words = phrase.split(' ');
  if (!await ask({ step: [1, 3], title: t('create.phrase.title'), text: t('create.phrase.text'), body: wordsGrid(words), fields: [{ type: 'check', name: 'ok', label: t('create.phrase.check') }], ok: t('create.phrase.ok') })) throw cancel();
  const a = Math.floor(Math.random() * 12);
  const b = 12 + Math.floor(Math.random() * 12);
  const checked = await ask({
    step: [2, 3], title: t('create.verify.title'), text: t('create.verify.text'), ok: t('create.verify.ok'),
    fields: [{ name: 'a', label: t('create.verify.word', { n: a + 1 }) }, { name: 'b', label: t('create.verify.word', { n: b + 1 }) }],
    validate: (x) => (x.a.trim().toLowerCase() === words[a] && x.b.trim().toLowerCase() === words[b] ? null : t('create.verify.wrong')),
  });
  if (!checked) throw cancel();
  if (!password) ({ password, vault } = await authorize(null, [3, 3]));
  vault.phrase = phrase;
  vault.next = 0;
  const w = await V.deriveNext(vault, vault.wallets.length ? t('wallets.account_n', { n: 1 }) : t('wallets.main'));
  await V.save(password, vault);
  activate(w);
  // Quien acaba de crear su primera wallet no tiene tokens con los que probar nada: si la red los entrega ahora
  // mismo, se le ofrece pedirlos aquí.
  const h = st.S.handout;
  const offer = !!h && h.amount > 0 && h.pool >= h.amount && h.next <= Date.now();
  const want = await ask({
    title: t('create.done.title'), noCancel: !offer, ok: offer ? t('handout.title') : t('create.done.ok'), cancelText: t('handout.later'),
    body: html`<div class="done"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="23"/><path d="m15 27 8 8 14-16"/></svg></div>
      <p class="lead">${t('create.done.text', { token: sym() })}</p><div class="addr">${avatar(w.address)}<code>${w.address}</code></div>
      ${offer ? html`<p class="hint" id="handout-offer">${t('handout.text', { amount: money(h.amount), hours: num(h.hours) })}</p>` : ''}`,
  });
  if (offer && want) await handoutClaim();
}

// ── Pedir tokens (docs/adr/0049) ─────────────────────────────────────────────
// Sin formularios ni datos: firma la wallet activa y la red entrega, si puede. No cuesta comisión ni hace falta
// saldo. Si no se puede (otra petición llegó antes, el fondo está vacío), la red lo dice y no ha pasado nada.
// (Con una cuenta de Ledger, igual que con cualquier otra: la app del aparato las conoce desde la 0.1.5.)
async function handoutClaim() {
  await ensureActive();
  const r = await tx('root', 'handout_claim', {});
  note('ok', t('handout.done', { amount: money(r.amount) }));
}
// Dotar el fondo: como un envío, con su revisión. Lo dotado no se recupera.
async function handoutFund() {
  const w = await ensureActive();
  const acc = await node.account(w.address);
  let amount;
  const v = await ask({
    title: t('handout.fund'), text: t('handout.fund.text'), ok: t('send.review'),
    fields: [{ name: 'amount', label: t('send.amount', { token: sym() }), inputmode: 'decimal', placeholder: '0', hint: t('send.from', { label: w.label, balance: money(acc.balance) }) }],
    validate: (x) => {
      amount = parseAmount(x.amount);
      if (!amount) return t('send.bad_amount');
      if (amount + holdFor({ service: 'root', method: 'handout_fund', args: { amount }, from: w.address, nonce: acc.next }) > acc.balance) return t('send.too_much', { balance: money(acc.balance) });
      return null;
    },
  });
  if (!v) throw cancel();
  const sure = await ask({
    title: t('handout.fund.review'), danger: true, ok: t('handout.fund.ok'),
    body: html`<div class="review"><div class="big">${cred(amount)} <small>${sym()}</small></div>
      <dl class="kv"><dt>${t('send.to')}</dt><dd>${t('acct.handout')}</dd></dl>
      ${feeQuote({ service: 'root', method: 'handout_fund', args: { amount }, from: w.address, nonce: acc.next })}
      <p class="hint">${t('handout.fund.final')}</p></div>`,
  });
  if (!sure) throw cancel();
  await tx('root', 'handout_fund', { amount });
  note('ok', t('handout.funded', { amount: money(amount) }));
}

async function restoreFlow() {
  const v = await ask({
    title: t('restore.title'), text: t('restore.text'), ok: t('restore.ok'),
    fields: [{ name: 'phrase', label: t('restore.label'), type: 'textarea', rows: 4, placeholder: t('restore.placeholder') }],
    validate: async (x) => { const problem = await hd.checkMnemonic(x.phrase); return problem ? t('phrase.' + problem.code, problem) : null; },
  });
  if (!v) throw cancel();
  const { password, vault } = await authorize(t('pw.for.save'));
  const added = await V.restore(vault, v.phrase, async (a) => { const acc = await node.account(a); return acc.balance > 0 || acc.nonce > 0 || acc.staked > 0; }, (n) => t('wallets.account_n', { n }));
  await V.save(password, vault);
  if (added.length) activate(added[0]);
  note('ok', added.length ? t('restore.done', { n: added.length }) : t('restore.none'));
}

async function importKeyFlow() {
  let made;
  const v = await ask({
    title: t('importkey.title'), text: t('importkey.text'), ok: t('common.add'),
    fields: [{ name: 'label', label: t('common.name'), placeholder: t('importkey.placeholder') }, { name: 'secret', label: t('wallets.secret'), type: 'password' }],
    validate: async (x) => { try { made = await wc.walletFromSecret(x.secret); return null; } catch { return t('importkey.bad'); } },
  });
  if (!v) throw cancel();
  const { password, vault } = await authorize(t('pw.for.save'));
  let w;
  try { w = await V.addKey(vault, clean(v.label), made.secret); } catch { throw new Error(t('wallets.duplicate')); }
  await V.save(password, vault);
  activate(w);
  note('ok', t('importkey.done', { label: w.label }));
}

async function exportFlow() {
  const { vault } = await authorize(t('pw.for.export'));
  const v = await ask({
    title: t('export.title'), text: t(vault.phrase ? 'export.text_phrase' : 'export.text', { n: vault.wallets.length }), ok: t('export.ok'),
    fields: [{ name: 'a', label: t('export.pw'), type: 'password', autocomplete: 'new-password' }, { name: 'b', label: t('pw.repeat'), type: 'password', autocomplete: 'new-password' }],
    validate: pw2,
  });
  if (!v) throw cancel();
  download(`webchain-wallets-${new Date().toISOString().slice(0, 10)}.json`, await V.backup(v.a, vault));
  note('ok', t('export.done'));
}

async function importBackupFlow() {
  let incoming;
  const v = await ask({
    title: t('importfile.title'), text: t('importfile.text'), ok: t('common.import'),
    fields: [{ name: 'file', label: t('importfile.file'), type: 'file', accept: '.json,application/json' }, { name: 'pw', label: t('export.pw'), type: 'password' }],
    validate: async (x) => { try { incoming = await V.readBackup(await x.file.text(), x.pw); return null; } catch (e) { return t('importfile.' + e.message); } },
  });
  if (!v) throw cancel();
  const { password, vault } = await authorize(t('pw.for.save'));
  const before = vault.wallets.length;
  const { added, skipped } = await V.merge(vault, incoming);
  await V.save(password, vault);
  if (!st.active && vault.wallets.length) activate(vault.wallets[before] ?? vault.wallets[0]);
  note('ok', added ? t('importfile.done', { n: added }) : t('importfile.none'));
  if (skipped) note('warn', t('restore.ledger_skipped', { n: skipped }));
}

async function showPhrase() {
  const { vault } = await authorize(t('pw.for.phrase'));
  if (!vault.phrase) throw new Error(t('phrase.none'));
  await ask({ title: t('create.phrase.title'), text: t('phrase.warn'), body: wordsGrid(vault.phrase.split(' ')), ok: t('common.done'), noCancel: true });
}

async function showKey({ address }) {
  if (V.wallets().find((x) => x.address === address)?.origin === 'ledger') throw new Error(t('hw.nokey'));
  const { vault } = await authorize(t('pw.for.key'));
  const w = vault.wallets.find((x) => x.address === address);
  await ask({
    title: t('key.title', { label: w.label }), text: t('key.text'), ok: t('common.done'), noCancel: true,
    body: html`<div class="addr"><code id="secret">${w.secret}</code><button type="button" class="ghost small" data-act="copy" data-value="${w.secret}" data-what="${t('key.copied')}">${icon('copy')}</button></div>`,
  });
}

async function renameFlow({ address }) {
  const v = await ask({ title: t('rename.title'), fields: [{ name: 'label', label: t('common.name'), value: labelOf(address) }], ok: t('common.save') });
  if (!v) throw cancel();
  const { password, vault } = await authorize(t('pw.for.save'));
  vault.wallets.find((x) => x.address === address).label = clean(v.label);
  await V.save(password, vault);
  if (st.active?.address === address) st.active.label = clean(v.label);
}

async function removeFlow({ address }) {
  const w = V.wallets().find((x) => x.address === address);
  if (!await ask({ title: t('remove.title', { label: w.label }), danger: true, ok: t('remove.ok'), text: t(w.origin === 'frase' ? 'remove.text_phrase' : w.origin === 'ledger' ? 'remove.text_ledger' : 'remove.text_key') })) throw cancel();
  const { password, vault } = await authorize(t('pw.for.confirm'));
  vault.wallets = vault.wallets.filter((x) => x.address !== address);
  await V.save(password, vault);
  if (st.active?.address === address) activate(null);
}

// ── Enviar, recibir, publicar ───────────────────────────────────────────────
// Lo que se cede y con qué condición, en una frase. Lo usan la revisión de un envío con restricciones y la aceptación.
const grantTerms = (g) => {
  const date = new Date(Date.now() + g.days * 86400000).toLocaleDateString(getLocale(), { dateStyle: 'long' });
  return html`<ul class="list"><li>${g.stake ? th('grant.sum.stake', { amount: money(g.amount), days: g.days, date, node: who(g.node) }) : t('grant.sum.hold', { amount: money(g.amount), days: g.days, date })}</li></ul>`;
};
const MIN_GRANT = 100 * UNIT; // mínimo de un envío con restricciones (lo fija la red: locks.js)

// Una única interfaz para transferir. Sin marcar «Aplicar restricciones» es un envío corriente. Marcada, el envío
// lleva UNA condición (sin transferir, u obligado a estar en stake, durante unos días): la red lo trata como una
// cesión, que quien recibe tiene que aceptar. A la propia wallet solo se puede enviar con restricciones.
async function sendFlow() {
  const w = await ensureActive();
  const acc = await node.account(w.address);
  const mine = new Set(V.wallets().map((x) => x.address));
  const others = [...V.wallets().filter((x) => x.address !== w.address), ...Object.entries(contacts()).filter(([a]) => !mine.has(a)).map(([address, label]) => ({ address, label }))].slice(0, 12);
  const vals = (await node.api('stake')).validators;
  const nodes = Object.entries(vals).sort((a, b) => b[1] - a[1]).map(([n, v]) => [n, `${labelOf(n) ?? n.slice(0, 10) + '…'} · ${money(v)}`]);
  let to;
  let amount;
  let grant = null; // con restricciones: lo que se firmará como cesión
  const v = await ask({
    title: t('send.title', { token: sym() }), text: t('send.from', { label: w.label, balance: money(acc.balance) }), ok: t('send.review'),
    body: others.length ? html`<div class="chips"><small>${t('send.to_mine')}</small>${others.map((o) => html`<button type="button" class="chip" data-fill="${o.address}">${avatar(o.address)}${o.label}</button>`)}</div>` : '',
    fields: [
      { name: 'to', label: t('send.to'), placeholder: t('send.to_placeholder') },
      { name: 'amount', label: t('send.amount', { token: sym() }), inputmode: 'decimal', placeholder: '0' },
      { name: 'restrict', label: t('send.restrict'), type: 'check', optional: true },
      { name: 'kind', label: t('grant.kind'), type: 'select', value: 'hold', options: [['hold', t('grant.kind.hold')], ['stake', t('grant.kind.stake')]], hint: `${t('grant.kind.hint')} ${t('send.restrict.hint', { min: money(MIN_GRANT) })}` },
      { name: 'days', label: t('grant.days'), type: 'number', value: '365' },
      { name: 'node', label: t('grant.node'), type: 'select', value: nodes[0]?.[0] ?? '', options: nodes, hint: t('grant.node.hint') },
    ],
    onOpen: (form) => {
      $$('[data-fill]', form).forEach((b) => { b.onclick = () => { form.elements.to.value = b.dataset.fill; form.elements.amount.focus(); }; });
      // Las opciones de la restricción solo se ven con la casilla marcada; el nodo, solo si obliga a estar en stake.
      const e = form.elements;
      const sync = () => { for (const n of ['kind', 'days', 'node']) e[n].closest('label').hidden = !e.restrict.checked || (n === 'node' && e.kind.value !== 'stake'); };
      e.restrict.onchange = sync; e.kind.onchange = sync;
      sync();
    },
    validate: (x) => {
      to = x.to.trim();
      amount = parseAmount(x.amount);
      grant = null;
      if (!RE.wallet.test(to)) return t('send.bad_address');
      if (x.restrict !== 'on' && to === w.address) return t('send.same');
      if (!amount) return t('send.bad_amount');
      // Lo máximo que se puede enviar es el saldo menos lo que hay que tener libre para firmar ESTA operación: su
      // comisión máxima (la de una cesión es mayor que la de un envío) y lo que ocupa en el libro.
      const days = Number(x.days);
      const op = x.restrict === 'on'
        ? { method: 'grant', args: { to, amount, days, ...(x.kind === 'stake' ? { stake: true, node: x.node } : {}) } }
        : { method: 'transfer', args: { to, amount } };
      if (amount + holdFor({ service: 'root', ...op, from: w.address, nonce: acc.next }) > acc.balance) return t('send.too_much', { balance: money(acc.balance) });
      if (x.restrict !== 'on') return null;
      if (amount < MIN_GRANT) return t('err.grant_too_small', { min: money(MIN_GRANT) });
      if (!Number.isInteger(days) || days < 1 || days > 3650) return t('send.restrict.bad_days');
      if (x.kind === 'stake' && !RE.wallet.test(x.node ?? '')) return t('stake.bad_node');
      grant = { to, amount, days, ...(x.kind === 'stake' ? { stake: true, node: x.node } : {}) };
      return null;
    },
  });
  if (!v) throw cancel();
  if (grant) {
    // Con restricciones: se enseña en claro qué se envía y con qué condición, y que quien recibe tiene que aceptarla.
    const sure = await ask({ title: t('grant.review'), danger: true, ok: t('grant.ok'), text: t(to === w.address ? 'grant.review.text' : 'grant.review.offer'),
      body: html`<div class="addr">${avatar(to)}<code>${to}</code></div>${grantTerms(grant)}${feeQuote({ service: 'root', method: 'grant', args: grant, from: w.address, nonce: acc.next })}` });
    if (!sure) throw cancel();
    const r = await tx('root', 'grant', grant);
    if (!r.accepted) note('ok', t('send.restrict.offered'));
    return;
  }
  const sure = await ask({
    title: t('send.confirm.title'), ok: t('send.confirm.ok'),
    body: html`<div class="review"><div class="big">${cred(amount)} <small>${sym()}</small></div>
      <dl class="kv"><dt>${t('send.to')}</dt><dd>${who(to)}<br><code class="tiny">${to}</code></dd></dl>
      ${feeQuote({ service: 'root', method: 'transfer', args: { to, amount }, from: w.address, nonce: acc.next })}
      <p class="hint">${t('send.final')}</p></div>`,
  });
  if (!sure) throw cancel();
  await tx('root', 'transfer', { to, amount });
}

async function receiveFlow() {
  const w = await ensureActive();
  await ask({
    title: t('receive.title', { label: w.label }), text: t('receive.text'), ok: t('common.done'), noCancel: true,
    body: html`<div class="addr">${avatar(w.address)}<code>${w.address}</code></div><button type="button" class="ghost wide" data-act="copy" data-value="${w.address}" data-what="${t('common.address_copied')}">${icon('copy')} ${t('common.copy_address')}</button>`,
  });
}

/** Diálogo para elegir un .zip, con su coste. Devuelve sus bytes y el servicio a actualizar (si lo hay). */
async function pickZip({ title, text, options, service }) {
  let bytes;
  const p = st.S.params;
  const v = await ask({
    title, text, ok: t('publish.ok'),
    fields: [{ name: 'zip', label: t('publish.file'), type: 'file', accept: '.zip,application/zip' }, ...(options?.length ? [{ name: 'service', label: t('publish.what'), type: 'select', value: service ?? '', options }] : [])],
    body: html`<p class="hint" id="cost">${t('publish.price', { price: money(p.storagePerKb), max: num(p.maxZipKb) })}</p>`,
    onOpen: (form) => {
      form.elements.zip.onchange = () => {
        const f = form.elements.zip.files[0];
        if (f) $('#cost', form).textContent = t('publish.cost', { kb: num(Math.ceil(f.size / 1024)), cost: money(Math.ceil(f.size / 1024) * p.storagePerKb + feeHint()) });
      };
    },
    validate: async (x) => { bytes = new Uint8Array(await x.zip.arrayBuffer()); return bytes.length > p.maxZipKb * 1024 ? t('publish.too_big', { max: num(p.maxZipKb) }) : null; },
  });
  if (!v) throw cancel();
  return { bytes, service: v.service || undefined, args: { codeHash: await wc.sha256(bytes), size: bytes.length }, blob: wc.toBase64(bytes) };
}

// ── Publicar una app soltando su carpeta, sus ficheros o un .zip ────────────
const IGNORED = /(^|\/)(\.[^/]*|node_modules|Thumbs\.db)(\/|$)/;

/** Ficheros de un arrastre (carpetas incluidas) → [{ path, file }]. */
export async function filesFromDrop(dataTransfer) {
  const entries = [...dataTransfer.items].map((i) => i.webkitGetAsEntry?.()).filter(Boolean);
  if (!entries.length) return [...dataTransfer.files].map((file) => ({ path: file.name, file }));
  const out = [];
  const walk = async (entry, prefix) => {
    if (entry.isFile) out.push({ path: prefix + entry.name, file: await new Promise((ok, no) => entry.file(ok, no)) });
    else if (entry.isDirectory) {
      const reader = entry.createReader();
      for (;;) { // readEntries entrega el contenido por tandas
        const batch = await new Promise((ok, no) => reader.readEntries(ok, no));
        if (!batch.length) break;
        for (const e of batch) await walk(e, prefix + entry.name + '/');
      }
    }
  };
  for (const e of entries) await walk(e, '');
  return out;
}
export const filesFromInput = (input) => [...input.files].map((file) => ({ path: file.webkitRelativePath || file.name, file }));

// Deja listo el paquete: si es un .zip se usa tal cual; si son ficheros, se empaquetan aquí.
async function buildPackage(list) {
  let files = list.filter((f) => !IGNORED.test(f.path));
  if (!files.length) throw new Error(t('drop.nothing'));
  if (files.length === 1 && /\.zip$/i.test(files[0].path)) {
    const bytes = new Uint8Array(await files[0].file.arrayBuffer());
    let entries;
    try { entries = zip.inspect(bytes); } catch { throw new Error(t('err.bad_zip')); }
    return { bytes, entries };
  }
  // Si todo cuelga de una misma carpeta (se arrastró la carpeta), esa carpeta es la raíz de la app.
  const first = files[0].path.split('/')[0];
  if (files.every((f) => f.path.includes('/') && f.path.split('/')[0] === first)) files = files.map((f) => ({ ...f, path: f.path.slice(first.length + 1) }));
  const packed = await Promise.all(files.map(async (f) => ({ path: f.path, bytes: new Uint8Array(await f.file.arrayBuffer()) })));
  return { bytes: await zip.pack(packed), entries: packed.map((f) => ({ name: f.path, size: f.bytes.length })) };
}

/** Revisa lo que se va a publicar (qué trae, cuánto pesa y cuánto cuesta) y lo publica. */
export async function publishFiles(list, service) {
  await ensureActive();
  note('busy', t('drop.packing'));
  let pkg;
  try { pkg = await buildPackage(list); } finally { note(null); }
  const p = st.S.params;
  const names = pkg.entries.map((e) => e.name);
  const hasWeb = names.includes('index.html');
  const hasLogic = names.some((n) => n === 'logic.js' || /^logic\/[^/]+\.js$/.test(n));
  if (!hasWeb && !hasLogic) throw new Error(t(names.some((n) => /(^|\/)index\.html$/.test(n)) ? 'drop.nested' : 'err.missing_entry'));
  if (pkg.bytes.length > p.maxZipKb * 1024) throw new Error(t('publish.too_big', { max: num(p.maxZipKb) }));
  const kb = Math.ceil(pkg.bytes.length / 1024);
  const mine = service ? [] : (await directory()).filter((a) => a.owner === st.active.address);
  const check = (ok, text) => html`<li class="${ok ? 'yes' : 'no'}">${icon(ok ? 'check' : 'spark')}<span>${text}</span></li>`;
  const v = await ask({
    title: t(service ? 'publish.update_title' : 'publish.title'), ok: t('publish.ok_cost', { cost: money(kb * p.storagePerKb + feeHint()) }),
    body: html`<ul class="checks">
        ${check(hasWeb, t(hasWeb ? 'drop.has_web' : 'drop.no_web'))}
        ${check(hasLogic, t(hasLogic ? 'drop.has_logic' : 'drop.no_logic'))}
        ${check(names.includes('app.json'), t(names.includes('app.json') ? 'drop.has_card' : 'drop.no_card'))}
        ${check(true, t('drop.size', { n: num(names.length), kb: num(kb) }))}
      </ul>
      <details class="help"><summary>${t('drop.files_list')}</summary><ul class="filelist">${pkg.entries.slice(0, 200).map((e) => html`<li><code>${e.name}</code><small>${num(e.size)} B</small></li>`)}</ul></details>
      ${feeQuote({ service: 'root', method: 'deploy', args: { codeHash: 'f'.repeat(64), size: pkg.bytes.length, service: 's' + 'f'.repeat(24) } }, { zipBytes: pkg.bytes.length })}`,
    fields: mine.length ? [{ name: 'service', label: t('publish.what'), type: 'select', value: '', options: [['', t('publish.new')], ...mine.map((a) => [a.id, t('publish.update', { app: a.label })])] }] : [],
  });
  if (!v) throw cancel();
  const target = service || v.service || undefined;
  const args = { codeHash: await wc.sha256(pkg.bytes), size: pkg.bytes.length };
  const r = await tx('root', 'deploy', target ? { ...args, service: target } : args, wc.toBase64(pkg.bytes));
  location.hash = '#/app/' + r.service;
}

// ── Gobierno: proponer y votar ──────────────────────────────────────────────
function govNote(r) {
  note('ok', t(r.status === 'passed' ? 'gov.note.passed' : r.status === 'open' ? 'gov.note.open' : 'gov.note.closed', { id: r.id, pct: r.total ? ((r.yes / r.total) * 100).toFixed(1) : '0' }));
}
async function propose(kind, data, blob) { govNote(await tx('root', 'propose', { kind, data }, blob)); }

async function proposeToken() {
  await ensureActive();
  const v = await ask({
    title: t('gov.token.title'), text: t('gov.token.text'), ok: t('gov.propose'),
    fields: [{ name: 'name', label: t('gov.token.name'), value: st.S.token.name }, { name: 'symbol', label: t('gov.token.symbol'), value: st.S.token.symbol }],
    validate: (x) => (x.name.trim().length < 2 || x.name.trim().length > 32 || !/^[A-Za-z0-9]{2,8}$/.test(x.symbol.trim()) ? t('err.bad_token') : null),
  });
  if (!v) throw cancel();
  await propose('token', { name: v.name.trim(), symbol: v.symbol.trim().toUpperCase() });
}

// Versión de las reglas del núcleo: la siguiente a la vigente, desde un bloque. Los nodos deben tener ya el software
// que la entiende: el que no lo tenga cuando llegue ese bloque se detiene hasta actualizarse.
// Desde la versión 6 (con las reglas que la conocen) la propuesta no lleva bloque: la versión entra en vigor cuando pasa,
// desde que se aprueba, el plazo de su ajuste (el normal o el urgente). Antes, se pide el bloque.
const PROTOCOL_MARGIN = 30; // regla anterior: bloques de margen entre la propuesta y la entrada en vigor (la red exige 20)
async function proposeProtocol() {
  await ensureActive();
  const [S, meta] = await Promise.all([node.status(), node.get('params_meta', 'root')]);
  st.S = S;
  const pr = S.protocol ?? { version: 1, supported: 1 };
  const version = pr.version + 1;
  if (protocolRule(S, meta) === 'time') {
    const hours = S.params.protocolHours ?? 24, urgentHours = S.params.protocolUrgentHours ?? 1;
    const v = await ask({
      title: t('gov.protocol.ask.title'), text: t('gov.protocol.ask.text_timed', { hours }), ok: t('gov.propose'),
      body: html`${version > pr.supported ? html`<div class="card tip warn">${icon('shield')}<span>${t('gov.protocol.ask.unsupported_timed', { version, supported: pr.supported })}</span></div>` : ''}
        ${hours === 0 ? html`<div class="card tip warn" id="protocol-now">${icon('shield')}<span>${t('gov.protocol.ask.now')}</span></div>` : ''}`,
      fields: [
        { name: 'version', label: t('gov.protocol.ask.version'), value: String(version), readonly: true, hint: t('gov.protocol.ask.version.hint', { now: pr.version, supported: pr.supported }) },
        { name: 'urgent', label: t('gov.protocol.ask.urgent_timed', { hours: urgentHours }), type: 'check', optional: true },
      ],
    });
    if (!v) throw cancel();
    await propose('protocol', { version, ...(v.urgent === 'on' ? { urgent: true } : {}) });
    return;
  }
  const v = await ask({
    title: t('gov.protocol.ask.title'), text: t('gov.protocol.ask.text'), ok: t('gov.propose'),
    body: version > pr.supported ? html`<div class="card tip warn">${icon('shield')}<span>${t('gov.protocol.ask.unsupported', { version, supported: pr.supported })}</span></div>` : '',
    fields: [
      { name: 'version', label: t('gov.protocol.ask.version'), value: String(version), readonly: true, hint: t('gov.protocol.ask.version.hint', { now: pr.version, supported: pr.supported }) },
      { name: 'height', label: t('gov.protocol.ask.height'), type: 'number', autofocus: true, hint: t('gov.protocol.ask.height.hint', { now: num(st.S.height), min: num(st.S.height + PROTOCOL_MARGIN) }) },
      { name: 'urgent', label: t('gov.protocol.ask.urgent'), type: 'check', optional: true },
    ],
    validate: (x) => (Number.isSafeInteger(Number(x.height)) && Number(x.height) >= st.S.height + PROTOCOL_MARGIN ? null : t('gov.protocol.ask.bad_height', { min: num(st.S.height + PROTOCOL_MARGIN) })),
  });
  if (!v) throw cancel();
  await propose('protocol', { version, height: Number(v.height), ...(v.urgent === 'on' ? { urgent: true } : {}) });
}
// Anular la versión aprobada que aún no ha entrado en vigor (por si se aprobó por error o los nodos no llegan).
async function proposeProtocolCancel() {
  await ensureActive();
  const next = st.S.protocol?.next;
  if (!next) throw new Error(t('err.bad_protocol'));
  const ok = await ask({ title: t('gov.title.protocol_cancel', { version: next.version }), text: t('gov.protocol.cancel.help', { version: next.version }), ok: t('gov.propose') });
  if (!ok) throw cancel();
  await propose('protocol', { cancel: true });
}

// Quién publica el software de los nodos (docs/adr/0047): una wallet, o ninguna, y las horas que espera cada nodo
// antes de instalar una versión. El diálogo dice sin rodeos qué se autoriza: ejecutar código en los nodos que se
// actualizan solos.
async function proposePublisher() {
  await ensureActive();
  const cur = st.S.publisher;
  const v = await ask({
    title: t('gov.publisher.ask.title'), text: t('gov.publisher.ask.text'), ok: t('gov.propose'), danger: true,
    fields: [
      { name: 'wallet', label: t('gov.publisher.ask.wallet'), value: cur?.wallet ?? '', optional: true, hint: t('gov.publisher.ask.wallet.hint') },
      { name: 'delay', label: t('gov.publisher.ask.delay'), type: 'number', value: String(cur?.delayHours ?? 0), hint: t('gov.publisher.ask.delay.hint') },
    ],
    validate: (x) => ((x.wallet.trim() === '' || /^w[0-9a-f]{64}$/.test(x.wallet.trim())) && /^\d{1,3}$/.test(String(x.delay).trim()) && Number(x.delay) <= 720 ? null : t('gov.publisher.ask.bad')),
  });
  if (!v) throw cancel();
  await propose('publisher', { wallet: v.wallet.trim() || null, delayHours: Number(v.delay) });
}

// Almacén de datos adicional, para quien publica apps: separa datos o los comparte entre varias apps del mismo titular.
async function storeCreate({ service }) {
  await ensureActive();
  const me = st.active.address;
  const apps = (await directory()).filter((a) => a.owner === me);
  if (!apps.length) throw new Error(t('store.create.none'));
  const picked = (x) => apps.filter((a) => x['app_' + a.id] === 'on').map((a) => a.id);
  const v = await ask({
    title: t('store.create'), text: t('store.create.text'), ok: t('store.create.ok', { price: money(st.S.params.storeCreate + feeHint()) }),
    body: html`<p class="hint">${t('store.create.which')}</p>`,
    fields: apps.slice(0, 40).map((a) => ({ name: 'app_' + a.id, label: `${a.title ?? a.label} · ${short(a.id)}`, type: 'check', value: a.id === service || apps.length === 1, optional: true })),
    validate: (x) => (picked(x).length < 1 || picked(x).length > 8 ? t('store.create.pick') : null),
  });
  if (!v) throw cancel();
  const r = await tx('root', 'store_create', { services: picked(v) });
  note('ok', t('store.created'));
  location.hash = '#/store/' + r.store;
}

async function proposeUpgrade() {
  await ensureActive();
  const z = await pickZip({ title: t('gov.upgrade.title'), text: t('gov.upgrade.text') });
  await propose('upgrade', z.args, z.blob);
}

// Proponer las reglas y la web que trae la última versión publicada del software (docs/adr/0047). La cartera
// publicadora solo anotó su huella; aquí una wallet con stake las propone como cualquier `upgrade`. El zip se baja de
// este nodo y SOLO se propone si su tamaño y su SHA-256 son los que dice el estado de la red (root/offers.js): si el
// nodo, o lo que haya por medio, sirve otros bytes, no se propone nada.
async function proposeReleaseRoot() {
  await ensureActive();
  // Con el estado de ahora, no con el de cuando se pintó la página: solo cuenta la última publicación.
  const [S, props] = await Promise.all([node.status(), node.list('prop:', 'root', 500)]);
  const offer = rootOffer(S, props.map((x) => x.value));
  if (!offer) throw new Error(t('gov.release_root.gone'));
  if (offer.protocolFirst) throw new Error(t('gov.release_root.protocol_first', { version: offer.protocolFirst }));
  const ok = await ask({ title: t('gov.release_root.button'), text: t('gov.release_root.ask', { version: offer.version }), ok: t('gov.propose'),
    body: html`<ul class="changes"><li>${t('app.code')}: <code class="tiny">${offer.codeHash}</code></li><li>${num(offer.size)} bytes</li></ul>` });
  if (!ok) throw cancel();
  let bytes;
  try {
    bytes = await releaseRootBytes(offer, async (path) => {
      const res = await fetch(wc.rootOrigin + path, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return new Uint8Array(await res.arrayBuffer());
    }, wc.sha256);
  } catch (e) { throw new Error(t(e.code === 'mismatch' ? 'gov.release_root.mismatch' : 'gov.release_root.unavailable')); }
  // Lo que se firma es la huella anotada en el estado; los bytes ya se ha comprobado que son los suyos.
  await propose('upgrade', { codeHash: offer.codeHash, size: offer.size }, wc.toBase64(bytes));
}

// Los nodos responden a una comprobación de dominio en unos segundos: la página se vuelve a pintar para mostrarlo.
function watchCheck() {
  for (const ms of [3000, 7000, 14000, 25000]) setTimeout(() => { if (/^#\/(names|domain)/.test(location.hash) && !document.querySelector('#dialog')?.open) window.dispatchEvent(new HashChangeEvent('hashchange')); }, ms);
}

const cleanHost = (s) => String(s).trim().toLowerCase().replace(/^https?:\/\//, '').replace(/[/:].*$/, '');

// ── Formularios de las páginas ──────────────────────────────────────────────
export const forms = {
  async goto(v) {
    const q = v.q.trim().toLowerCase().replace(/^\/+|\/+$/g, '');
    if (!q) throw cancel();
    if ((await node.api('resolve/' + encodeURIComponent(q))).service) { location.href = `/${q}/`; throw keep(); }
    location.hash = '#/find/' + encodeURIComponent(q); // no es el nombre de una app: se busca en toda la red
    throw keep();
  },
  async search(v) { location.hash = '#/find/' + encodeURIComponent(v.q.trim()); throw keep(); },
  async rent(v) {
    const name = v.name.trim().toLowerCase();
    if (!RE.name.test(name)) throw new Error(t('err.bad_name'));
    await tx('root', 'name_rent', { name, days: Number(v.days), auto: v.auto === 'on' });
  },
  async point(v) { await tx('root', 'name_point', { name: v.name, target: v.target || null }); },
  async domain(v) {
    const domain = v.domain.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    await tx('root', 'domain_rent', { domain, days: Number(v.days), auto: v.auto === 'on', ...(v.target ? { target: v.target } : {}) });
  },
  async dpoint(v) { await tx('root', 'domain_point', { domain: v.domain, target: v.target || null }); },
  // Buscador del libro: una wallet, una operación, un bloque o el nombre de una app.
  async find(v) {
    const q = v.q.trim();
    if (!q) throw cancel();
    if (RE.wallet.test(q)) location.hash = '#/address/' + q;
    else if (/^#?\d+$/.test(q)) location.hash = '#/block/' + q.replace('#', '');
    else if (RE.hash.test(q)) location.hash = '#/tx/' + q;
    else if (RE.service.test(q)) location.hash = '#/app/' + q;
    else {
      const { service } = await node.api('resolve/' + encodeURIComponent(q.toLowerCase()));
      location.hash = service ? '#/app/' + service : '#/find/' + encodeURIComponent(q);
    }
    throw keep();
  },
  // Cambiar los ajustes es una propuesta: se aplica cuando la aprueba más de 2/3 del stake.
  async params(v) {
    const meta = await node.get('params_meta', 'root');
    const patch = {};
    for (const [k, val] of Object.entries(v)) {
      const m = meta[k];
      const n = m.kind === 'token' ? parseAmount(val, true) : m.kind === 'bps' ? Math.round(Number(String(val).replace(',', '.')) * 100) : Number(val);
      if (n === null || !Number.isSafeInteger(n)) throw new Error(t('costs.bad_value', { name: t('param.' + k) }));
      if (n !== st.S.params[k]) patch[k] = n;
    }
    if (!Object.keys(patch).length) throw new Error(t('costs.no_change'));
    await propose('params', patch);
    location.hash = '#/network/gov';
  },
};

// ── Acciones de los botones ─────────────────────────────────────────────────
export const acts = {
  create: createFlow,
  restore: restoreFlow,
  importKey: importKeyFlow,
  // Ledger: el asistente completo, añadir otra cuenta de un aparato ya preparado y ver su estado.
  ledgerSetup: () => ledgerWizard({ authorize, activate }),
  ledgerAdd: () => ledgerWizard({ startAt: 5, authorize, activate }),
  ledgerCheck: async ({ address }) => { await ledgerCheck(V.wallets().find((x) => x.address === address)); throw keep(); },
  importBackup: importBackupFlow,
  exportBackup: exportFlow,
  showPhrase,
  showKey,
  rename: renameFlow,
  remove: removeFlow,
  send: sendFlow,
  receive: receiveFlow,
  handoutClaim,
  handoutFund,
  publish: () => { location.hash = '#/apps'; throw keep(); },
  proposeToken,
  proposeUpgrade,
  proposeReleaseRoot,
  proposeProtocol,
  proposeProtocolCancel,
  proposePublisher,
  storeCreate,
  // Parada de emergencia: detener la red unas horas. Exige un motivo desarrollado: es una medida excepcional.
  // Elegir a qué app lleva un nombre o un dominio: se ven las apps propias, con su icono, su título y su dirección.
  async pickTarget({ what, id, current }) {
    await ensureActive();
    const me = st.active.address;
    const apps = (await directory()).filter((x) => x.owner === me);
    const option = (value, inner) => html`<label class="pick"><input type="radio" name="target" value="${value}" ${value === (current ?? '') ? raw('checked') : ''}>${inner}</label>`;
    const v = await ask({
      title: t('pick.title', { what: id }), text: t(apps.length ? 'pick.text' : 'pick.none'), ok: t('common.save'),
      body: html`<div class="picks">${apps.map((a) => option(a.id, html`${appIcon(a.id, 'lg')}<span class="what"><b>${a.title ?? a.label}</b><small>${a.description ?? (a.names.length ? `${location.host}/${a.names[0]}` : t('apps.unnamed'))}</small></span>`))}
        ${option('', html`<span class="what"><b>${t('names.no_target')}</b><small>${t('pick.no_target.help')}</small></span>`)}</div>`,
    });
    if (!v) throw cancel();
    if (v.target === undefined || v.target === (current ?? '')) return; // sin elegir nada, o lo mismo: no se envía nada
    await tx('root', what === 'domain' ? 'domain_point' : 'name_point', { [what === 'domain' ? 'domain' : 'name']: id, target: v.target || null });
  },
  async proposeHalt() {
    await ensureActive();
    const p = st.S.params, vars = { hours: p.haltHours ?? 2, extend: p.haltExtendHours ?? 24, factor: p.haltCooldownFactor ?? 3 };
    const v = await ask({
      title: t('halt.ask.title'), text: t('halt.ask.text', vars), ok: t('halt.ask.ok'),
      fields: [
        { name: 'category', label: t('mod.category'), type: 'select', value: 'other', options: ['other', 'illegal', 'fraud', 'personal'].map((c) => [c, t('mod.cat.' + c)]) },
        { name: 'reason', label: t('halt.reason'), type: 'textarea', rows: 6, placeholder: t('halt.reason.placeholder'), hint: t('halt.reason.hint') },
      ],
      validate: (x) => (x.reason.trim().length < 80 || x.reason.length > 1200 ? t('err.bad_halt_reason') : null),
    });
    if (!v) throw cancel();
    await propose('halt', { category: v.category, reason: v.reason.trim() });
  },
  // Borrado: eliminar un contenido del disco de todos los nodos. Solo durante una parada, y con el 80 % del stake.
  async proposeErase() {
    await ensureActive();
    const v = await ask({
      title: t('erase.ask.title'), text: t('erase.ask.text'), ok: t('erase.ask.ok'),
      fields: [
        { name: 'kind', label: t('erase.what'), type: 'select', value: 'record', options: ['record', 'store', 'service'].map((k) => [k, t('erase.kind.' + k)]) },
        { name: 'id', label: t('erase.id'), placeholder: 'd… / s…', hint: t('erase.id.hint') },
        { name: 'key', label: t('erase.key'), hint: t('erase.key.hint'), optional: true },
        { name: 'category', label: t('mod.category'), type: 'select', value: 'illegal', options: ['illegal', 'fraud', 'personal', 'other'].map((c) => [c, t('mod.cat.' + c)]) },
        { name: 'reason', label: t('erase.reason'), type: 'textarea', rows: 6, placeholder: t('erase.reason.placeholder'), hint: t('halt.reason.hint') },
      ],
      validate: (x) => (!(x.kind === 'service' ? /^s[0-9a-f]{24}$/ : /^d[0-9a-f]{24}$/).test(x.id.trim()) || (x.kind === 'record' && !x.key.trim()) ? t('err.bad_erase')
        : x.reason.trim().length < 80 || x.reason.length > 1200 ? t('err.bad_halt_reason') : null),
    });
    if (!v) throw cancel();
    const target = v.kind === 'record' ? { kind: 'record', id: v.id.trim(), key: v.key.trim() } : { kind: v.kind, id: v.id.trim() };
    await propose('erase', { targets: [target], category: v.category, reason: v.reason.trim() });
  },
  async proposeHaltExtend() {
    await ensureActive();
    const p = st.S.params, vars = { hours: p.haltHours ?? 2, extend: p.haltExtendHours ?? 24, factor: p.haltCooldownFactor ?? 3 };
    const v = await ask({
      title: t('halt.extend.title', vars), text: t('halt.extend.text', vars), ok: t('halt.extend.ok'),
      fields: [{ name: 'reason', label: t('halt.reason'), type: 'textarea', rows: 6, placeholder: t('halt.extend.placeholder'), hint: t('halt.reason.hint') }],
      validate: (x) => (x.reason.trim().length < 80 || x.reason.length > 1200 ? t('err.bad_halt_reason') : null),
    });
    if (!v) throw cancel();
    await propose('halt_extend', { reason: v.reason.trim() });
  },
  use: ({ address }) => unlock(address),
  lock: () => { activate(null); },
  // Pedir que algo deje de mostrarse. Lo deciden los stakers; quien lo pide deja un depósito.
  async report({ kind, id, key, undo }) {
    await ensureActive();
    const p = st.S.params;
    const v = await ask({
      title: t(undo ? 'mod.undo.title' : 'mod.report.title'), ok: t(undo ? 'mod.undo.ok' : 'mod.report.ok', { deposit: money(p.reportDeposit ?? 1000000) }),
      text: t(undo ? 'mod.undo.text' : 'mod.report.text', { deposit: money(p.reportDeposit ?? 1000000), days: p.flagDays ?? 3 }),
      body: html`<div class="addr"><span class="tag">${t('mod.kind.' + kind)}</span><code>${key ? `${key}` : id}</code></div>`,
      fields: [
        ...(undo ? [] : [{ name: 'category', label: t('mod.category'), type: 'select', value: 'illegal', options: ['illegal', 'fraud', 'personal', 'other'].map((c) => [c, t('mod.cat.' + c)]) }]),
        { name: 'reason', label: t('mod.reason'), type: 'textarea', rows: 4, placeholder: t('mod.reason.placeholder'), hint: t('mod.reason.hint') },
      ],
      validate: (x) => (x.reason.trim().length < 10 ? t('err.bad_reason') : null),
    });
    if (!v) throw cancel();
    const target = key ? { kind, id, key } : { kind, id };
    govNote(await tx('root', 'propose', { kind: undo ? 'unhide' : 'hide', data: { targets: [target], category: v.category ?? 'other', reason: v.reason.trim() } }));
    location.hash = '#/network/mod';
  },
  // Aportar stake a un nodo, o retirarlo. Cada acción tiene su propio diálogo, con lo que hay que saber antes.
  async stakeAdd({ node: target }) {
    await ensureActive();
    const p = st.S.params;
    const acc = await node.account(st.active.address);
    const v = await ask({
      title: t('stake.add.title'), ok: t('stake.add.ok'),
      text: t('stake.add.text', { rate: p.rewardBps / 100 }),
      body: html`<div class="facts3"><div><small>${t('stake.have')}</small><b>${money(acc.balance)}</b></div><div><small>${t('validators.yield')}</small><b>${p.rewardBps / 100} %</b></div><div><small>${t('stake.wait')}</small><b>${t('stake.days', { days: p.unstakeDays ?? 3 })}</b></div></div>
        ${feeQuote({ service: 'root', method: 'stake', args: { node: target ?? acc.address, amount: Math.max(acc.balance, UNIT) }, from: acc.address, nonce: acc.next })}`,
      fields: [
        ...(target ? [] : [{ name: 'node', label: t('validators.node_address'), placeholder: 'w…', hint: t('stake.node.hint') }]),
        { name: 'amount', label: t('send.amount', { token: st.S.token.symbol }), inputmode: 'decimal', autofocus: true, hint: t('stake.add.hint', { pct: p.slashPct ?? 5 }) },
      ],
      validate: (x) => (!target && !RE.wallet.test(x.node.trim()) ? t('stake.bad_node') : !parseAmount(x.amount) ? t('send.bad_amount') : parseAmount(x.amount) < UNIT ? t('err.stake_too_small') : parseAmount(x.amount) + holdFor({ service: 'root', method: 'stake', args: { node: target ?? x.node.trim(), amount: parseAmount(x.amount) }, from: acc.address, nonce: acc.next }) > acc.balance ? t('stake.too_much') : null),
    });
    if (!v) throw cancel();
    const amount = parseAmount(v.amount);
    const r = await tx('root', 'stake', { node: target ?? v.node.trim(), amount });
    note('ok', t(r.validates ? 'stake.added.validates' : 'stake.added', { amount: money(amount) }));
  },
  // Llevar a otro nodo el stake que se tiene en un nodo apartado, sin esperar el plazo de retirada.
  async restake({ node: from, mine }) {
    await ensureActive();
    const vals = (await node.api('stake')).validators;
    const misses = (await node.get('misses', 'root')) ?? {};
    const jailed = new Set(Object.keys(misses).filter((n) => misses[n].n >= (st.S.params.idleBlocks ?? 20))); // no a otro que tampoco firma
    const options = Object.entries(vals).filter(([n]) => n !== from && !jailed.has(n)).sort((a, b) => b[1] - a[1]).map(([n, s]) => [n, `${labelOf(n) ?? n.slice(0, 10) + '…'} · ${money(s)}`]);
    if (!options.length) throw new Error(t('validators.restake.none'));
    const v = await ask({ title: t('validators.restake'), text: t('validators.restake.text', { amount: money(Number(mine)) }), ok: t('validators.restake.ok'),
      fields: [{ name: 'to', label: t('validators.restake.to'), type: 'select', value: options[0][0], options }] });
    if (!v) throw cancel();
    // Con un Ledger el importe va escrito: el aparato solo firma lo que puede enseñar entero (sin importe, la red
    // movería «todo lo que se pueda», y eso no cabe en una pantalla que diga la cifra).
    await tx('root', 'restake', { from, to: v.to, ...(st.active?.origin === 'ledger' ? { amount: Number(mine) } : {}) });
  },
  async stakeOut({ node: target, mine }) {
    await ensureActive();
    const p = st.S.params;
    const v = await ask({
      title: t('stake.out.title'), ok: t('stake.out.ok'), danger: true,
      text: t('stake.out.text', { days: p.unstakeDays ?? 3 }),
      body: html`<div class="facts3"><div><small>${t('stake.yours_here')}</small><b>${money(Number(mine))}</b></div><div><small>${t('stake.wait')}</small><b>${t('stake.days', { days: p.unstakeDays ?? 3 })}</b></div></div>`,
      fields: [{ name: 'amount', label: t('send.amount', { token: st.S.token.symbol }), inputmode: 'decimal', value: plain(Number(mine)), autofocus: true }],
      validate: (x) => (!parseAmount(x.amount) ? t('send.bad_amount') : parseAmount(x.amount) > Number(mine) ? t('stake.out.too_much') : null),
    });
    if (!v) throw cancel();
    const r = await tx('root', 'unstake', { node: target, amount: parseAmount(v.amount) });
    note('ok', t('stake.out.done', { date: when(r.available) }));
  },
  async addDomain() {
    await ensureActive();
    const me = st.active.address;
    const p = st.S.params;
    // 1 · Qué dominio
    const a = await ask({ title: t('domains.add.title'), step: [1, 3], text: t('domains.add.text'), ok: t('common.continue'),
      fields: [{ name: 'domain', label: t('domains.add.field'), placeholder: t('domains.placeholder'), autofocus: true }],
      validate: (x) => (/^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/.test(cleanHost(x.domain)) ? null : t('err.bad_domain')) });
    if (!a) throw cancel();
    const domain = cleanHost(a.domain);
    // 2 · Demostrar que es tuyo: se crea el registro TXT. Lo comprobarán dos nodos de la red, una vez alquilado.
    const b = await ask({ title: t('domains.prove.title'), step: [2, 3], text: t('domains.prove.text', { domain }), ok: t('common.continue'),
      body: html`<dl class="kv dnsrec"><dt>${t('domains.rec.type')}</dt><dd><code>TXT</code></dd><dt>${t('domains.rec.name')}</dt><dd><code>_webchain.${domain}</code></dd>
        <dt>${t('domains.rec.value')}</dt><dd><code>webchain=${me}</code> <button type="button" class="ghost small icon" data-act="copy" data-value="webchain=${me}">${icon('copy')}</button></dd></dl>
        <p class="hint">${t('domains.prove.why')}</p>`,
      validate: async () => ((await node.api(`domain/${domain}`)).withdrawn ? t('err.withdrawn') : null) });
    if (!b) throw cancel();
    // 3 · Alquilarlo y decidir a dónde lleva
    const apps = (await directory()).filter((x) => x.owner === me);
    const c = await ask({ title: t('domains.rent.title'), step: [3, 3], ok: t('domains.rent'),
      text: t('domains.rent.text', { domain, price: money(p.domainDay ?? 50000), fee: money(p.domainCheckFee ?? 100000) }),
      body: html`<p class="hint">${t('domains.nodes.help', { domain })}</p>${nodeList((await node.api('nodes').catch(() => ({ nodes: [] }))).nodes, domain)}<p class="hint">${t('domains.nodes.https_help')}</p>`,
      fields: [
        { name: 'days', label: t('names.days'), type: 'number', value: '30' },
        { name: 'target', label: t('names.points_to'), type: 'select', value: apps[0]?.id ?? '', options: [['', t('names.no_target')], ...apps.map((x) => [x.id, x.title ?? x.label])] },
        { name: 'auto', label: t('names.auto'), type: 'check', value: true, optional: true },
      ],
      validate: (x) => (Number.isInteger(Number(x.days)) && Number(x.days) >= 1 && Number(x.days) <= 365 ? null : t('err.bad_days')) });
    if (!c) throw cancel();
    await tx('root', 'domain_rent', { domain, days: Number(c.days), auto: !!c.auto, ...(c.target ? { target: c.target } : {}) });
    // Y se pide a la red que compruebe el registro: lo consultan dos nodos y lo anotan en el libro.
    await tx('root', 'domain_check', { domain });
    watchCheck();
  },
  // Pedir (otra vez) que la red compruebe el registro TXT de un dominio. De cualquiera: sirve también para impugnar.
  async domainCheck({ domain, wallet }) {
    await ensureActive();
    await tx('root', 'domain_check', { domain, ...(wallet ? { wallet } : {}) });
    watchCheck();
  },
  // Probar una petición de la API desde su explorador: se hace de verdad y se muestra la respuesta.
  async tryApi({ i }) {
    const box = $$('#endpoints .ep')[Number(i)];
    let path = box.dataset.path;
    const query = new URLSearchParams();
    for (const input of $$('input', box)) {
      const v = input.value.trim();
      if (input.dataset.in === 'path') path = path.replace(`{${input.name}}`, encodeURIComponent(v));
      else if (v) query.set(input.name, v);
    }
    const url = `/_/api/${path}${query.size ? '?' + query : ''}`;
    const out = $('.epout', box);
    const started = performance.now();
    const res = await fetch(url);
    const text = await res.text();
    let pretty = text;
    try { pretty = JSON.stringify(JSON.parse(text), null, 2); } catch { /* no es JSON */ }
    $('.epurl', box).textContent = `curl ${location.origin}${url}`;
    out.hidden = false;
    out.textContent = `HTTP ${res.status} · ${Math.round(performance.now() - started)} ms · ${text.length} bytes\n\n${pretty.length > 6000 ? pretty.slice(0, 6000) + '\n…' : pretty}`;
    throw keep();
  },
  // La declaración legal del operador de un nodo: la publica la wallet del propio nodo.
  async statement({ node: address }) {
    const cur = await statementOf(address);
    const v = await ask({ title: t('legal.op.edit'), text: t('legal.op.edit.text'), ok: t('legal.op.publish'),
      fields: [{ name: 'text', label: t('legal.op.field'), type: 'textarea', rows: 14, value: cur?.text ?? '', optional: true, hint: t('legal.op.cli') }],
      validate: (x) => { if (!x.text.trim()) return null; if (x.text.trim().length < 40) return t('err.bad_statement'); try { return splitStatement(x.text).length > 8 ? t('legal.op.too_long') : null; } catch { return t('legal.op.too_long'); } } });
    if (!v) throw cancel();
    if (!v.text.trim()) { await tx('root', 'statement', { text: null }); return; }
    // Un texto largo se publica por partes: una firma por cada una.
    const parts = splitStatement(v.text);
    for (let i = 0; i < parts.length; i++) await tx('root', 'statement', { text: parts[i], part: i + 1, parts: parts.length });
  },
  closeCase: async ({ id }) => { govNote(await tx('root', 'close', { id: Number(id) })); },
  // Cobrar el rendimiento acumulado: una operación por cada nodo en que hay algo pendiente.
  async claim() {
    const { pending } = await node.api('stake?address=' + st.active.address);
    let total = 0;
    for (const n of Object.keys(pending).sort()) total += (await tx('root', 'claim', { node: n })).claimed;
    note('ok', t('stake.claimed', { amount: money(total) }));
  },
  withdraw: async () => { const r = await tx('root', 'withdraw', {}); note('ok', t('validators.withdrawn', { amount: money(r.withdrawn) })); },
  // Poner nombre a una dirección ajena, para reconocerla y enviarle sin copiar y pegar.
  async contact({ address }) {
    const v = await ask({ title: t('contact.title'), text: t('contact.text'), fields: [{ name: 'label', label: t('common.name'), value: contacts()[address] ?? '' }], ok: t('common.save') });
    if (!v) throw cancel();
    setContact(address, clean(v.label));
    note('ok', t('contact.saved'));
  },
  // Añadir a mano o cambiar un contacto: nombre y dirección. Al cambiar la dirección, el contacto anterior desaparece.
  async contactAdd({ address } = {}) {
    const old = address && contacts()[address] ? address : null;
    const v = await ask({
      title: t(old ? 'contacts.edit' : 'contacts.add'), text: t('contact.text'), ok: t('common.save'),
      fields: [{ name: 'label', label: t('common.name'), value: old ? contacts()[old] : '' }, { name: 'address', label: t('contacts.address'), value: old ?? '', placeholder: 'w…' }],
      validate: (x) => { const a = x.address.trim().toLowerCase(); return !RE.wallet.test(a) ? t('contacts.bad_address') : V.wallets().some((w) => w.address === a) ? t('contacts.own') : !x.label.trim() ? t('contacts.no_name') : null; },
    });
    if (!v) throw cancel();
    const a = v.address.trim().toLowerCase();
    if (old && old !== a) setContact(old, null);
    setContact(a, clean(v.label));
    note('ok', t('contact.saved'));
  },
  contactEdit: ({ address }) => acts.contactAdd({ address }),
  contactsExport() {
    download(`webchain-contacts-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ type: 'webchain-contacts', version: 1, contacts: contacts() }, null, 2));
    note('ok', t('export.done'));
  },
  // Cargar una copia SUSTITUYE la lista: se dice antes, con cuántos hay y cuántos trae el fichero.
  async contactsImport() {
    let incoming;
    const v = await ask({
      title: t('contacts.import'), text: t('contacts.import.text', { n: Object.keys(contacts()).length }), ok: t('contacts.import.ok'), danger: true,
      fields: [{ name: 'file', label: t('importfile.file'), type: 'file', accept: '.json,application/json' }],
      validate: async (x) => { try { if (x.file.size > 1_000_000) throw new Error('bad'); incoming = readContacts(await x.file.text()); return null; } catch { return t('contacts.import.bad'); } },
    });
    if (!v) throw cancel();
    setContacts(incoming);
    note('ok', t('contacts.imported', { n: Object.keys(incoming).length }));
  },
  uncontact: ({ address }) => { setContact(address, null); note('ok', t('contact.removed')); },
  newSeal: () => { V.newSeal(); note('ok', t('seal.changed')); },
  dauto: ({ domain, auto }) => tx('root', 'domain_auto', { domain, auto: !!auto }),
  async drenew({ domain }) {
    const v = await ask({ title: t('names.renew.title', { name: domain }), fields: [{ name: 'days', label: t('names.days'), type: 'number', value: 30 }], ok: t('names.rent') });
    if (!v) throw cancel();
    await tx('root', 'domain_rent', { domain, days: Number(v.days) });
  },
  copy: async ({ value, what }) => { await copyText(value, what ?? t('common.copied')); throw keep(); },
  async have() {
    const v = await ask({ title: t('have.title'), ok: t('common.continue'), fields: [{ name: 'how', label: t('have.label'), type: 'select', value: 'restore', options: [['restore', t('have.phrase')], ['importKey', t('have.key')], ['importBackup', t('have.file')], ['ledgerSetup', t('have.ledger')]] }] });
    if (!v) throw cancel();
    await acts[v.how]();
  },
  auto: ({ name, auto }) => tx('root', 'name_auto', { name, auto: !!auto }),
  async renew({ name }) {
    const v = await ask({ title: t('names.renew.title', { name }), fields: [{ name: 'days', label: t('names.days'), type: 'number', value: 30 }], ok: t('names.rent') });
    if (!v) throw cancel();
    await tx('root', 'name_rent', { name, days: Number(v.days) });
  },
  // Votar. Antes de firmar se enseña qué pasa si el voto resulta decisivo: hay decisiones que se aplican en el acto.
  async vote({ id, yes }) {
    await ensureActive();
    const prop = await node.get('prop:' + Number(id), 'root');
    const acc = await node.account(st.active.address);
    const total = st.S.supply.staked || 1;
    const after = ((prop?.yes ?? 0) + (yes === '1' ? acc.staked ?? 0 : 0)) / total;
    const need = prop?.kind === 'halt' ? 0.5 : prop?.kind === 'erase' || (prop?.kind === 'protocol' && prop.data.urgent) ? 0.8 : 2 / 3;
    const decisive = yes === '1' && after >= need;
    const serious = ['erase', 'halt', 'halt_extend', 'upgrade', 'protocol', 'publisher'].includes(prop?.kind);
    if (decisive || serious) {
      const ok = await ask({ title: t(yes === '1' ? 'vote.confirm.yes' : 'vote.confirm.no', { id }), danger: decisive && serious, ok: t('vote.confirm.ok'),
        text: `${t('gov.kind.' + prop.kind)}. ${t(decisive ? 'vote.confirm.decisive' : 'vote.confirm.counts', { pct: (after * 100).toFixed(1) })}${decisive && prop.kind === 'erase' ? ' ' + t('vote.confirm.erase') : ''}` });
      if (!ok) throw cancel();
    }
    govNote(await tx('root', 'vote', { id: Number(id), yes: yes === '1' }));
  },
  async unlock() { await ensureActive(); await tx('root', 'unlock', {}); },
  // Una cesión con condiciones es una oferta: quien la recibe la acepta o la rechaza; quien la hizo puede retirarla.
  async grantAccept({ from }) {
    await ensureActive();
    const o = await node.get(`offer:${st.active.address}:${from}`, 'root');
    if (!o) throw new Error(t('err.no_offer'));
    const ok = await ask({ title: t('offers.accept.title'), ok: t('offers.accept'), text: t('offers.accept.text'), body: grantTerms(o) });
    if (!ok) throw cancel();
    await tx('root', 'grant_accept', { from });
  },
  async grantDecline({ from }) { await ensureActive(); await tx('root', 'grant_decline', { from }); },
  async grantCancel({ to }) { await ensureActive(); await tx('root', 'grant_cancel', { to }); },
  async stakeLocked({ max }) {
    await ensureActive();
    const vals = (await node.api('stake')).validators;
    const nodes = Object.entries(vals).sort((a, b) => b[1] - a[1]).map(([n, v]) => [n, `${labelOf(n) ?? n.slice(0, 10) + '…'} · ${money(v)}`]);
    const v = await ask({ title: t('locks.stake'), text: t('locks.stake.text', { max: money(Number(max)) }), ok: t('stake.add.ok'),
      fields: [{ name: 'amount', label: t('col.amount'), value: plain(Number(max)) }, { name: 'node', label: t('grant.node'), type: 'select', value: nodes[0]?.[0] ?? '', options: nodes }],
      validate: (x) => { try { return parseAmount(x.amount, true) > 0 ? null : t('err.bad_amount'); } catch { return t('err.bad_amount'); } } });
    if (!v) throw cancel();
    await tx('root', 'stake_locked', { node: v.node, amount: parseAmount(v.amount, true) });
  },
  async defaults() {
    const meta = await node.get('params_meta', 'root');
    for (const [k, m] of Object.entries(meta)) $(`form[data-form=params] [name=${k}]`).value = m.kind === 'token' ? plain(m.def) : m.kind === 'bps' ? m.def / 100 : m.def;
    note('ok', t('costs.defaults_loaded'));
    throw keep();
  },
};

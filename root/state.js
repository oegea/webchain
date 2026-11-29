// Estado compartido de la web y piezas que usan todas las vistas: formato de importes,
// cómo se muestra una cuenta, una operación o un movimiento del libro.
import * as wc from '/_/client.js';
import * as F from './fees.js';
import * as V from './vault.js';
import { t, parts, errorText, getLocale } from './i18n.js';
import { html, raw, out, icon, avatar } from './ui.js';

export const node = wc.connect('');
export const st = { S: null, active: null }; // S: estado de la red · active: wallet desbloqueada (solo en memoria)
export const RE = { wallet: /^w[0-9a-f]{64}$/, service: /^(root|s[0-9a-f]{24})$/, hash: /^[0-9a-f]{64}$/, name: /^[a-z][a-z0-9-]{2,31}$/ };
export const UNIT = 1_000_000;

// ── Formato ─────────────────────────────────────────────────────────────────
const locale = getLocale;
const nf = (max) => new Intl.NumberFormat(locale(), { maximumFractionDigits: max });
export const sym = () => st.S.token.symbol;
export const num = (n) => nf(0).format(n ?? 0);
export const dec = (n) => nf(2).format(n ?? 0); // un número con decimales si los tiene (2,5), en el formato del idioma
export const cred = (units) => nf(Math.abs(units) >= 1000 * UNIT ? 2 : 6).format((units ?? 0) / UNIT);
export const amt = (units) => html`<span class="amt">${cred(units)} <small>${sym()}</small></span>`;
export const money = (units) => `${cred(units)} ${sym()}`;
export const pct = (part, total) => (total ? `${nf(1).format((part / total) * 100)} %` : '—');
export const short = (s) => (s.length > 16 ? `${s.slice(0, 7)}…${s.slice(-5)}` : s);
export const when = (ts) => new Date(ts).toLocaleString(locale(), { dateStyle: 'medium', timeStyle: 'medium' });
export const day = (ts) => new Date(ts).toLocaleDateString(locale(), { dateStyle: 'medium' });
const comma = () => (1.5).toLocaleString(locale()).includes(',');
export const plain = (units) => { const s = String(units / UNIT); return comma() ? s.replace('.', ',') : s; }; // para rellenar campos
export function ago(ts) {
  const s = Math.max(0, (Date.now() - ts) / 1000);
  if (s < 60) return t('time.now');
  if (s < 3600) return t('time.min', { n: Math.floor(s / 60) });
  if (s < 86400) return t('time.hours', { n: Math.floor(s / 3600) });
  return day(ts);
}
/** "12,5" o "12.5" → unidades mínimas. null si no es un importe válido. */
export function parseAmount(str, allowZero = false) {
  const s = String(str).trim().replace(/\s/g, '').replace(',', '.');
  if (!/^\d+(\.\d{1,6})?$/.test(s)) return null;
  const [a, b = ''] = s.split('.');
  const n = Number(a) * UNIT + Number(b.padEnd(6, '0'));
  return Number.isSafeInteger(n) && (n > 0 || allowZero) ? n : null;
}
// Comisiones: lo que cuesta una operación corriente y lo que hay que tener libre para firmarla (root/fees.js).
// `op` es { service, method, args, value, from, nonce }; sin él, feeHint da el de una operación de menos de 1 KB.
export const feeHint = (op) => F.feeHint(st.S, op);
export const holdFor = (op) => F.holdFor(st.S, op);

// El desglose de una comisión, a la vista. Las cuentas son de root/fees.js (`quote`, `paid`): aquí solo se pintan.
// Cada caja lleva sus cifras en `data-parts` y `data-total` (unidades mínimas), para que las pruebas comprueben que
// lo que se enseña suma.
const feeRow = (label, amount, cls = '') => html`<div class="feerow ${cls}"><span>${label}</span><b>${money(amount)}</b></div>`;
/**
 * Antes de firmar: lo máximo que puede costar la operación, por partes, diciendo qué se cobra entero (la base, lo que
 * ocupa y el zip) y qué es un tope del que se devuelve lo no gastado (el cómputo). `zipBytes`: tamaño del .zip, si lleva.
 */
export function feeQuote(op, { zipBytes = 0 } = {}) {
  // Con varias operaciones (firma de una vez, ADR 0054) cada parte del desglose es la suma de la de todas.
  const list = Array.isArray(op) ? op : [op];
  const qs = list.map((o) => F.quote(st.S, o, zipBytes));
  const add = (k) => qs.reduce((n, x) => n + (x[k] ?? 0), 0);
  const q = list.length === 1 ? qs[0] : { ...qs[0], total: add('total'), base: add('base'), gasMax: add('gasMax'), size: add('size'), zip: add('zip'), kb: add('kb'), zipKb: add('zipKb'), gasUnits: qs.some((x) => x.gasUnits === null) ? null : add('gasUnits') };
  const est = list.reduce((n, o) => n + F.feeHint(st.S, o, zipBytes), 0);
  return html`<div class="feebox" data-fee="quote" data-total="${q.total}" data-est="${est}" data-parts="${[q.base, q.gasMax, q.size, q.zip].join(' ')}">
    <div class="feetop">
      ${feeRow(t('fee.q.est'), est, 'est')}
      ${feeRow(html`${t('fee.q.total')} <em class="upto">${t('fee.q.hold')}</em>`, q.total, 'total')}
    </div>
    <div class="feehead">${t('fee.q.title')}</div>
    ${feeRow(html`${t('fee.base')} <em>${t('fee.whole')}</em>`, q.base)}
    ${feeRow(html`${t('fee.gas_max', { units: q.gasUnits === null ? '—' : num(q.gasUnits) })} <em class="upto">${t('fee.upto')}</em>`, q.gasMax)}
    ${q.perKb > 0 ? feeRow(html`${t('fee.size', { kb: num(q.kb), price: money(q.perKb) })} <em>${t('fee.whole')}</em>`, q.size) : ''}
    ${q.zipKb ? feeRow(html`${t('fee.zip', { kb: num(q.zipKb), price: money(q.zipPerKb) })} <em>${t('fee.whole')}</em>`, q.zip) : ''}
    <small>${t('fee.q.note')}</small></div>`;
}
/**
 * Después: en qué se fue la comisión de una operación hecha (`tx` como la sirve el nodo, y su recibo). Si los
 * ajustes han cambiado desde entonces y las partes no suman el total del recibo, se dice y solo se enseña lo cierto.
 */
export function feePaid(tx, receipt, proposer) {
  const f = F.paid(st.S, tx, receipt);
  if (f.free) return html`<div class="feebox" data-fee="paid" data-total="0" data-parts="">${feeRow(t('fee.total'), 0, 'total')}<small>${t('fee.free')}</small></div>`;
  return html`<div class="feebox" data-fee="paid" data-total="${f.total}" data-parts="${f.exact ? [f.base, f.gasCost, f.size, f.zip].join(' ') : ''}" data-split="${f.burned} ${f.tip}">
    ${f.exact ? html`${feeRow(t('fee.base'), f.base)}
    ${feeRow(t('fee.gas_used', { units: num(f.gas), price: money(f.gasPrice) }), f.gasCost)}
    ${f.size > 0 ? feeRow(t('fee.size', { kb: num(f.kb), price: money(f.perKb) }), f.size) : ''}
    ${f.zip > 0 ? feeRow(t('fee.zip', { kb: num(f.zipKb), price: money(f.zipPerKb) }), f.zip) : ''}` : ''}
    ${feeRow(t('fee.total'), f.total, 'total')}
    ${feeRow(t('tx.fee_burned'), f.burned, 'sub')}
    ${feeRow(html`${t('tx.fee_tip')}${proposer ? html` → ${who(proposer)}` : ''}`, f.tip, 'sub')}
    ${f.exact ? '' : html`<small>${t('fee.inexact', { gas: num(f.gas) })}</small>`}</div>`;
}
/** El aviso tras pagar: «Hecho · comisión X», con sus partes si se pueden dar con exactitud. */
export function feeDone(tx, receipt) {
  const done = t('tx.done', { fee: money(receipt.fee) });
  const f = tx ? F.paid(st.S, tx, receipt) : null;
  if (!f || !f.exact) return done;
  const parts = [[t('fee.s.base'), f.base], [t('fee.s.gas'), f.gasCost], [t('fee.s.size'), f.size], [t('fee.s.zip'), f.zip]].filter(([, v], i) => i < 2 || v > 0);
  return `${done} = ${parts.map(([k, v]) => `${k} ${cred(v)}`).join(' + ')}`;
}
export const errOf = (receiptOrError) => errorText(receiptOrError.error ?? receiptOrError.code ?? receiptOrError.message, receiptOrError.detail, money);
/** Texto con {huecos} en los que se intercalan elementos (enlaces, importes) respetando el orden de cada idioma. */
export const th = (key, vars = {}) => raw(parts(key, vars).map((p) => out('text' in p ? p.text : p.value)).join(''));

// ── Quién es quién ──────────────────────────────────────────────────────────
// Contactos: nombres que el usuario pone a direcciones ajenas. Solo viven en este navegador.
export const contacts = () => { try { return JSON.parse(localStorage.getItem('wc.contacts')) ?? {}; } catch { return {}; } };
export function setContact(address, label) {
  const all = contacts();
  if (label) all[address] = label; else delete all[address];
  try { localStorage.setItem('wc.contacts', JSON.stringify(all)); } catch { /* sin almacenamiento */ }
}
/** Sustituye la lista entera (al cargar una copia). */
export function setContacts(all) { try { localStorage.setItem('wc.contacts', JSON.stringify(all)); } catch { /* sin almacenamiento */ } }
/**
 * Lee una copia de contactos y la exige en su forma exacta: un fichero ajeno es un dato, no algo de fiar.
 * Devuelve { dirección: nombre } o lanza. Límites: 1 MB de fichero y 2000 contactos.
 */
export function readContacts(text) {
  if (typeof text !== 'string' || text.length > 1_000_000) throw new Error('bad');
  let j; try { j = JSON.parse(text); } catch { throw new Error('bad'); }
  const c = j?.contacts;
  if (j?.type !== 'webchain-contacts' || j.version !== 1 || !c || typeof c !== 'object' || Array.isArray(c)) throw new Error('bad');
  const out = {};
  const keys = Object.keys(c);
  if (keys.length > 2000) throw new Error('bad');
  for (const a of keys) {
    const label = c[a];
    if (!RE.wallet.test(a) || typeof label !== 'string' || !label.trim() || label.length > 30) throw new Error('bad');
    out[a] = label.trim();
  }
  return out;
}
/** ¿Es una cuenta de Ledger de este navegador? Su clave está en el aparato. */
export const isLedger = (a) => V.wallets().some((w) => w.address === a && w.origin === 'ledger');
/** Distintivo que acompaña al nombre de una cuenta de Ledger allí donde aparece. */
export const hwTag = (a) => (isLedger(a) ? html` <span class="hwtag" title="${t('hw.tag.title')}">${icon('ledger')}</span>` : '');
export const labelOf = (a) => V.wallets().find((w) => w.address === a)?.label ?? contacts()[a];
// Ficha de presentación de cada app (título, descripción, icono, color), si la trae.
export const manifests = new Map();
/** Icono de una app: el suyo si lo trae, su color si lo indica, o uno generado a partir de su id. */
export function appIcon(id, cls = '') {
  const m = manifests.get(id);
  if (m?.icon) return html`<img class="av sq ${cls}" src="/${id}/${m.icon}" alt="" loading="lazy">`;
  if (m?.color) return html`<span class="av sq ${cls}" style="background:${m.color}"></span>`;
  return avatar(id, 'sq ' + cls);
}
export const who = (a) => (a ? html`<a class="person" href="#/address/${a}" title="${a}">${avatar(a)}<span>${labelOf(a) ?? short(a)}</span>${hwTag(a)}</a>` : '—');
export const appLink = (id, name) => html`<a class="person" href="#/app/${id}" title="${id}">${appIcon(id)}<span>${id === 'root' ? 'root' : name ?? manifests.get(id)?.title ?? short(id)}</span></a>`;
/** Una cuenta del libro: una wallet, la emisión, la destrucción o el stake de un nodo. */
export function acct(a) {
  if (a === 'mint') return html`<a class="tag mint" href="#/ledger/moves/mint">${t('acct.mint')}</a>`;
  if (a === 'burn') return html`<a class="tag burn" href="#/ledger/moves/burn">${t('acct.burn')}</a>`;
  if (a === 'moderation') return html`<a class="tag" href="#/network/mod">${t('acct.moderation')}</a>`;
  if (a === 'domaincheck') return html`<span class="tag">${t('acct.domaincheck')}</span>`;
  if (a === 'offers') return html`<span class="tag">${t('acct.offers')}</span>`;
  if (a === 'rewards') return html`<span class="tag">${t('acct.rewards')}</span>`;
  if (a === 'handout') return html`<a class="tag" href="#/ledger/moves/handout">${t('acct.handout')}</a>`;
  if (a === 'unbonding') return html`<a class="tag" href="#/ledger/moves/unbonding">${t('acct.unbonding')}</a>`;
  if (a?.startsWith('stake:')) return html`<a class="tag" href="#/ledger/moves/${a}">${t('acct.stake')}</a> ${who(a.slice(6))}`;
  if (a?.startsWith('locked:')) return html`<span class="tag">${t('acct.locked')}</span> ${who(a.slice(7))}`;
  if (RE.service.test(a ?? '')) return html`<span class="tag">${t('acct.app')}</span> ${appLink(a)}`;
  return who(a);
}

// ── Operaciones ─────────────────────────────────────────────────────────────
/** Qué hizo una operación, como frase que sigue al nombre de quien la firmó. */
export function describe(e) {
  const { service, method, args: a } = e.tx;
  const r = e.receipt.result ?? {};
  if (service !== 'root') return th(e.tx.value ? 'op.app_pay' : 'op.app', { app: appLink(service), method: html`<code>${method}</code>`, amount: e.tx.value ? amt(e.tx.value) : '' });
  switch (method) {
    case 'transfer': return th('op.transfer', { amount: amt(a.amount), to: who(a.to) });
    case 'handout_claim': return th('op.handout_claim', { amount: r.amount ? amt(r.amount) : '' });
    case 'handout_fund': return th('op.handout_fund', { amount: amt(a.amount) });
    case 'stake': return th('op.stake', { amount: amt(a.amount), node: who(a.node ?? e.tx.from) });
    case 'unstake': return th('op.unstake', { amount: amt(a.amount), node: who(a.node ?? e.tx.from) });
    case 'name_rent': return th('op.name_rent', { name: html`<a href="#/find/${a.name}"><b>${a.name}</b></a>`, days: a.days });
    case 'name_point': return a.target ? th('op.name_point', { name: html`<b>${a.name}</b>`, app: appLink(a.target) }) : th('op.name_unpoint', { name: html`<b>${a.name}</b>` });
    case 'name_auto': return th(a.auto ? 'op.name_auto_on' : 'op.name_auto_off', { name: html`<b>${a.name}</b>` });
    case 'deploy': return a.service ? th('op.deploy_update', { app: appLink(a.service) }) : th('op.deploy_new', { app: r.service ? appLink(r.service) : '' });
    case 'domain_rent': return th('op.domain_rent', { name: html`<a href="#/find/${a.domain}"><b>${a.domain}</b></a>`, days: a.days });
    case 'domain_point': return a.target ? th('op.name_point', { name: html`<b>${a.domain}</b>`, app: appLink(a.target) }) : th('op.name_unpoint', { name: html`<b>${a.domain}</b>` });
    case 'domain_auto': return th(a.auto ? 'op.name_auto_on' : 'op.name_auto_off', { name: html`<b>${a.domain}</b>` });
    case 'report': return th('op.report', { node: who(a.a?.from), amount: r.slashed ? amt(r.slashed) : '' });
    case 'store_create': return t('op.store_create');
    case 'propose': return th('op.propose', { what: t('gov.kind.' + a.kind), id: r.id ? html`<a href="#/network/gov/${r.id}">#${r.id}</a>` : '' });
    case 'vote': return th(a.yes ? 'op.vote_yes' : 'op.vote_no', { id: html`<a href="#/network/gov/${a.id}">#${a.id}</a>` });
    default: return th('op.other', { method: html`<code>${method}</code>` });
  }
}
const KIND = { handout_claim: 'receive', handout_fund: 'send', domain_rent: 'globe', domain_point: 'globe', domain_auto: 'globe', report: 'shield', transfer: 'send', stake: 'shield', unstake: 'shield', name_rent: 'tag', name_point: 'tag', name_auto: 'tag', deploy: 'grid', propose: 'users', vote: 'users' };

/** Lista de operaciones: siempre quién firmó, qué hizo, cuándo, en qué bloque y cuánto pagó. */
export function feed(items, empty, me) {
  if (!items.length) return html`<div class="card empty">${empty}</div>`;
  return html`<div class="card feed">${items.map((e) => {
    const x = e.tx;
    const incoming = me && x.service === 'root' && x.method === 'transfer' && x.args.to === me && x.from !== me;
    const delta = e.receipt.ok && x.service === 'root' && x.method === 'transfer' && me ? (incoming ? x.args.amount : x.from === me ? -x.args.amount : 0) : 0;
    return html`<div class="row" data-href="#/tx/${e.hash}">
      <span class="ic ${e.receipt.ok ? '' : 'bad'}">${icon(incoming ? 'receive' : x.service === 'root' ? KIND[x.method] ?? 'spark' : 'grid')}</span>
      <span class="what"><span class="line">${who(x.from)} ${describe(e)}</span>
        <small>${ago(e.time)} · <a href="#/block/${e.height}">${t('feed.block', { n: num(e.height) })}</a> · ${t('feed.fee', { fee: money(e.receipt.fee) })}${e.receipt.ok ? '' : html` · <b class="neg">${t('feed.rejected')}: ${errOf(e.receipt)}</b>`}</small></span>
      ${delta ? html`<span class="delta ${delta > 0 ? 'pos' : 'neg'}">${delta > 0 ? '+' : '−'}${cred(Math.abs(delta))}</span>` : ''}</div>`;
  })}</div>`;
}

/** Tabla de movimientos del libro. Con "me", el importe lleva signo desde el punto de vista de esa cuenta. */
export function movesTable(items, { me, empty } = {}) {
  if (!items.length) return html`<div class="card empty">${empty ?? t('ledger.no_moves')}</div>`;
  return html`<div class="card flush"><table class="moves"><tr><th>${t('col.block')}</th><th>${t('col.from')}</th><th></th><th>${t('col.to')}</th><th class="num">${t('col.amount')}</th><th>${t('col.why')}</th><th></th></tr>
    ${items.map((m) => html`<tr><td><a href="#/block/${m.height}">#${num(m.height)}</a></td><td>${acct(m.from)}</td><td class="arrow">${icon('arrow')}</td><td>${acct(m.to)}</td>
      <td class="num ${me ? (m.to === me ? 'pos' : 'neg') : ''}">${me ? (m.to === me ? '+' : '−') : ''}${cred(m.amount)}</td><td>${t('why.' + m.why)}</td>
      <td>${m.tx ? html`<a href="#/tx/${m.tx}">${t('ledger.see_op')}</a>` : html`<small>${t('ledger.by_network')}</small>`}</td></tr>`)}</table></div>`;
}

// Tarjeta de una app: pulsarla abre la app; el botón de la derecha lleva a su ficha (titular, datos, actividad).
export const appCard = (a) => html`<div class="app" data-name="${a.label} ${a.title ?? ''} ${a.names.join(' ')}">
  <a class="go" href="${a.path}" title="${location.host}${a.path}">${appIcon(a.id, 'lg')}<span class="what"><b>${a.title ?? a.label}</b><small>${a.description ?? (a.names.length ? `${location.host}/${a.names[0]}` : t('apps.unnamed'))}</small></span></a>
  <a class="info" href="#/app/${a.id}" title="${t('find.record.app')}" aria-label="${t('find.record.app')}">${icon('file')}</a></div>`;
export const tiles = (items) => html`<div class="tiles">${items.map(([k, v, href]) => (href ? html`<a class="tile" href="${href}"><b>${v}</b><span>${k}</span></a>` : html`<div class="tile"><b>${v}</b><span>${k}</span></div>`))}</div>`;
export const table = (head, rows, empty) => (rows.length
  ? html`<div class="card flush"><table><tr>${head.map((h) => html`<th>${h}</th>`)}</tr>${rows.map((r) => html`<tr>${r.map((c) => html`<td>${c}</td>`)}</tr>`)}</table></div>`
  : html`<div class="card empty">${empty ?? t('common.nothing')}</div>`);
export const tabs = (base, current, list) => html`<div class="tabs">${list.map(([id, label]) => html`<a href="#/${base}${id ? '/' + id : ''}" class="${current === id ? 'on' : ''}">${label}</a>`)}</div>`;
/** Camino de vuelta: Libro › Bloque #5 › Operación. El último elemento es la página actual. */
export const crumbs = (list) => html`<nav class="crumbs">${list.map(([label, href], i) => html`${i ? html`<span>›</span>` : ''}${href ? html`<a href="${href}">${label}</a>` : html`<b>${label}</b>`}`)}</nav>`;
/** Explicación desplegable para quien quiere entender un concepto sin salir de la página. */
export const help = (key) => html`<details class="help"><summary>${icon('spark')} ${t(key + '.q')}</summary><p>${t(key + '.a')}</p></details>`;
export const notFound = () => html`<div class="card hero"><h1>${t('nf.title')}</h1><p class="lead">${t('nf.text')}</p><a class="btn" href="#/">${t('nf.home')}</a></div>`;

/** La declaración legal publicada por un nodo: { text, time }, o null. Une sus partes. */
export async function statementOf(address) {
  const meta = await node.get('stmt:' + address, 'root');
  if (!meta) return null;
  if (typeof meta.text === 'string') return meta; // formato de las primeras declaraciones
  const parts = await Promise.all(Array.from({ length: meta.parts }, (_, i) => node.get(`stmt:${address}:${i + 1}`, 'root')));
  return { text: parts.filter(Boolean).join('\n\n'), time: meta.time };
}
export const splitStatement = (text) => {
  const out = [''];
  for (const par of text.replace(/\r/g, '').trim().split(/\n\s*\n/)) {
    if (par.length > 3400) throw new Error('long_paragraph');
    if (out.at(-1) && out.at(-1).length + par.length + 2 > 3400) out.push('');
    out[out.length - 1] += (out.at(-1) ? '\n\n' : '') + par;
  }
  return out;
};

/** Apps publicadas y nombres vigentes, cruzados. */
export async function directory(all = false) { // all: incluye también las apps retiradas (marcadas con hidden)
  const [svcs, names, cards] = await Promise.all([node.list('svc:', 'root', 1000), node.list('name:', 'root', 1000), node.api('apps').catch(() => ({ apps: [] }))]);
  for (const c of cards.apps) manifests.set(c.id, c);
  const live = names.filter((n) => n.value.expires > Date.now() || n.value.auto).map((n) => ({ name: n.key.slice(5), ...n.value }));
  const apps = svcs.filter((s) => s.key !== 'svc:root' && (all || !manifests.get(s.key.slice(4))?.hidden)).map((s) => {
    const id = s.key.slice(4);
    const its = live.filter((n) => n.target === id).map((n) => n.name);
    const m = manifests.get(id) ?? {};
    return { id, ...s.value, names: its, label: its[0] ?? short(id), path: `/${its[0] ?? id}/`, hidden: !!m.hidden, title: m.title, description: m.description, color: m.color };
  }).sort((a, b) => (b.names.length ? 1 : 0) - (a.names.length ? 1 : 0) || a.label.localeCompare(b.label));
  apps.names = live;
  return apps;
}

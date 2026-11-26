// Documentación para quien quiere publicar una app. Los ejemplos de código son los mismos en todos los idiomas.
import { t } from './i18n.js';
import { html, icon } from './ui.js';
import { st, money, num, th, crumbs, feeHint } from './state.js';

const CODE = {
  tree: `mi-app/
  index.html      ${'←'} web
  logic.js        ${'←'} reglas (opcional)
  app.json        ${'←'} título, descripción, icono y color (opcional)
  app.js, estilo.css, logo.svg ...`,
  card: `{
  "title": "Mi tienda",
  "description": "Camisetas hechas a mano.",
  "icon": "icono.svg",
  "color": "#4f46e5"
}`,
  read: `import * as wc from '/_/client.js';

const total = await wc.get('count');        // un valor
const posts = await wc.list('post:');       // [{ key, value }, ...] con ese prefijo`,
  logic: `// logic.js
export function post({ text }) {
  if (!text) fail('Escribe algo.');                       // rechaza: no se guarda nada
  const n = (db.get('posts') ?? 0) + 1;
  db.set('posts', n);
  db.set('post:' + n, { text, by: ctx.sender, time: ctx.time });
  return { n };                                           // llega a tu web en el recibo
}`,
  write: `boton.onclick = async () => {
  const recibo = await wc.request('post', { text: campo.value });
  if (!recibo.ok) return alert(recibo.error);
  console.log(recibo.result.n, recibo.from);              // resultado y wallet que firmó
};`,
  account: `const { address } = await wc.account();                  // el usuario elige wallet; no firma nada
const ficha = await wc.get('member:' + address);          // ¿qué sabe tu app de esa wallet?`,
  payLogic: `// logic.js
const PRICE = 2_000_000;                                  // 2 tokens (1 token = 1.000.000 unidades)

export function join() {
  if (db.get('member:' + ctx.sender)) fail('Ya eres socio.');
  if (ctx.value < PRICE) fail('La cuota son 2 tokens.');  // ctx.value: lo que el usuario ha pagado
  pay(ctx.owner, ctx.value);                              // lo envía a quien publicó la app
  db.set('member:' + ctx.sender, { since: ctx.time });
}`,
  payWeb: `boton.onclick = async () => {
  const recibo = await wc.request('join', {}, { value: wc.tokens(2) });
  if (!recibo.ok) return alert(recibo.error);             // si se rechaza, no se ha cobrado nada
  mostrarZonaDeSocios(recibo.from);
};

// Más tarde, para saber si quien entra ya pagó:
const { address } = await wc.account();
if (await wc.get('member:' + address)) mostrarZonaDeSocios(address);`,
};
const code = (src) => html`<pre class="code"><code>${src}</code></pre>`;
const ref = (rows) => html`<div class="card flush"><table class="ref">${rows.map(([a, b]) => html`<tr><td><code>${a}</code></td><td class="wrap">${b}</td></tr>`)}</table></div>`;
const sec = (n, id, body) => html`<section class="doc" id="dev-${id}"><h2><span class="n">${n}</span>${t(`dev.${id}.title`)}</h2>${body}</section>`;
const p = (key, vars) => html`<p>${th(key, vars)}</p>`;
const c = (s) => html`<code>${s}</code>`;

export const views = {
  async dev() {
    const S = st.S;
    const toc = ['what', 'web', 'read', 'write', 'who', 'pay', 'publish', 'ref'];
    return html`
      ${crumbs([[t('nav.apps'), '#/apps'], [t('dev.title')]])}
      <h1>${t('dev.title')}</h1><p class="lead">${t('dev.lead')}</p>
      <div class="chips filter">${toc.map((id, i) => html`<a class="chip" href="#/dev" data-scroll="dev-${id}">${i + 1}. ${t(`dev.${id}.title`)}</a>`)}</div>

      ${sec(1, 'what', html`${p('dev.what.1')}${code(CODE.tree)}${p('dev.what.2', { index: c('index.html'), logic: c('logic.js') })}${p('dev.what.3', { file: c('app.json') })}${code(CODE.card)}
        <div class="facts">
          <div><b>${t('dev.what.f1.title')}</b><span>${t('dev.what.f1.text')}</span></div>
          <div><b>${t('dev.what.f2.title')}</b><span>${t('dev.what.f2.text')}</span></div>
          <div><b>${t('dev.what.f3.title')}</b><span>${t('dev.what.f3.text')}</span></div>
        </div>`)}

      ${sec(2, 'web', html`${p('dev.web.1')}
        <ul class="list"><li>${th('dev.web.li1', { ex: c('./estilo.css') })}</li><li>${th('dev.web.li2', { ls: c('localStorage') })}</li><li>${t('dev.web.li3')}</li><li>${th('dev.web.li4', { lib: c('/_/client.js') })}</li></ul>`)}

      ${sec(3, 'read', html`${p('dev.read.1')}${code(CODE.read)}${p('dev.read.2')}${p('dev.read.3', { hidden: c('hidden: true'), nul: c('null') })}`)}

      ${sec(4, 'write', html`${p('dev.write.1', { logic: c('logic.js') })}${code(CODE.logic)}
        <ul class="list"><li>${th('dev.write.li1', { x: c('export function') })}</li><li>${th('dev.write.li2', { x: c('ctx.sender') })}</li><li>${th('dev.write.li3', { x: c('fail(...)') })}</li><li>${t('dev.write.li4')}</li></ul>
        ${p('dev.write.2')}${code(CODE.write)}${p('dev.write.3', { fee: money(feeHint()) })}`)}

      ${sec(5, 'who', html`${p('dev.who.1')}${code(CODE.account)}${p('dev.who.2')}`)}

      ${sec(6, 'pay', html`${p('dev.pay.1')}${code(CODE.payLogic)}${code(CODE.payWeb)}
        <ul class="list"><li>${t('dev.pay.li1')}</li><li>${th('dev.pay.li2', { pay: c('pay(destino, importe)'), owner: c('ctx.owner') })}</li><li>${t('dev.pay.li3')}</li><li>${t('dev.pay.li4')}</li></ul>
        <div class="card tip">${icon('grid')}<span>${t('dev.pay.example')}</span></div>`)}

      ${sec(7, 'publish', html`${p('dev.publish.1', { apps: html`<a href="#/apps">${t('nav.apps')}</a>` })}
        <ul class="list"><li>${t('dev.publish.li1', { price: money(S.params.storagePerKb), max: num(S.params.maxZipKb) })}</li><li>${th('dev.publish.li2', { url: c(`${location.host}/<id>/`) })}</li><li>${t('dev.publish.li3')}</li><li>${th('dev.publish.li4', { cmd: c('webchain deploy ./mi-app') })}</li></ul>`)}

      ${sec(8, 'ref', html`
        <h3>${th('dev.ref.client', { lib: c('/_/client.js') })}</h3>
        ${ref([['wc.get(clave)', t('dev.ref.get')], ['wc.list(prefijo)', t('dev.ref.list')], ['wc.request(op, datos, { value })', t('dev.ref.request')], ['wc.account()', t('dev.ref.account')],
    ['wc.tokens(2.5)', t('dev.ref.tokens')], ['wc.balance(cuenta)', t('dev.ref.balance')], ['wc.info()', t('dev.ref.info')], ['wc.status()', t('dev.ref.status')]])}
        <h3>${th('dev.ref.logic', { logic: c('logic.js') })}</h3>
        ${ref([['db.get(clave) · db.set(clave, valor) · db.del(clave)', t('dev.ref.db')], ['ctx.sender', t('dev.ref.sender')], ['ctx.value', t('dev.ref.value')], ['ctx.owner', t('dev.ref.owner')],
    ['ctx.time · ctx.height', t('dev.ref.time')], ['fail(mensaje)', t('dev.ref.fail')], ['pay(destino, importe)', t('dev.ref.pay')], ['balanceOf(cuenta)', t('dev.ref.balanceOf')], ['emit(tipo, datos)', t('dev.ref.emit')]])}
        <p class="hint">${t('dev.ref.limits', { gas: num(S.params.gasLimit) })}</p>`)}`;
  },
};

// Explorador de la API del nodo: cada petición con sus parámetros, un botón para probarla y la respuesta real.
import { t } from './i18n.js';
import { html, icon } from './ui.js';
import { node, st, th, crumbs } from './state.js';

// [método, ruta con {parámetros}, clave de la descripción, parámetros de consulta]
// Los valores de ejemplo salen de la red en ese momento, para que "Probar" funcione sin escribir nada.
const ENDPOINTS = [
  ['GET', 'status', 'tech.api.status'],
  ['GET', 'supply', 'tech.api.supply'],
  ['GET', 'nodes', 'api.d.nodes'],
  ['GET', 'apps', 'api.d.apps'],
  ['GET', 'account/{wallet}', 'tech.api.account'],
  ['GET', 'store/{store}', 'tech.api.store', ['prefix', 'limit']],
  ['GET', 'store/{store}/{key}', 'tech.api.key'],
  ['GET', 'resolve/{name}', 'tech.api.resolve'],
  ['GET', 'domain/{domain}', 'tech.api.domain'],
  ['GET', 'blocks', 'tech.api.blocks', ['limit', 'before']],
  ['GET', 'block/{height}', 'tech.api.block'],
  ['GET', 'tx/{hash}', 'tech.api.tx'],
  ['GET', 'activity', 'tech.api.activity', ['address', 'service']],
  ['GET', 'ledger', 'tech.api.ledger', ['account', 'limit', 'before']],
  ['GET', 'hidden', 'api.d.hidden'],
  ['GET', 'tls', 'api.d.tls', ['domain']],
  ['POST', 'tx', 'tech.api.send'],
];
const BODY = `{
  "tx": {
    "service": "root",
    "method": "transfer",
    "args": { "to": "w…", "amount": 1000000 },
    "from": "w…",
    "nonce": 1,
    "sig": "…"
  }
}`;

export const views = {
  async api() {
    const S = st.S;
    const recent = (await node.api('activity').catch(() => ({ items: [] }))).items[0];
    const sample = { wallet: S.founder, store: 'root', key: 'supply', name: 'blog', domain: 'example.com', height: S.height, hash: recent?.hash ?? '', prefix: 'name:', limit: '5', before: '', address: S.founder, service: 'root', account: S.founder };
    return html`
      ${crumbs([[t('docs.title'), '#/docs'], [t('api.title')]])}
      <h1>${t('api.title')}</h1><p class="lead">${th('api.lead', { base: html`<code>${location.origin}/_/api/</code>` })}</p>
      <div id="endpoints">${ENDPOINTS.map(([verb, path, key, query = []], i) => {
    const params = [...path.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
    return html`<details class="card ep" data-verb="${verb}" data-path="${path}">
          <summary><span class="tag ${verb === 'POST' ? 'warn' : 'ok'}">${verb}</span><code class="eppath">/_/api/${path}${query.length ? '?' + query.map((q) => q + '=').join('&') : ''}</code><small>${t(key)}</small></summary>
          ${verb === 'POST' ? html`<p class="hint">${t('api.post')}</p><pre>${BODY}</pre>` : html`
          ${params.length || query.length ? html`<div class="epparams">${[...params.map((p) => [p, true]), ...query.map((q) => [q, false])].map(([name, required]) => html`<label class="field"><span>${name}${required ? ' *' : ''}</span><input name="${name}" data-in="${required ? 'path' : 'query'}" value="${required || ['prefix', 'limit'].includes(name) && path.startsWith('store') || name === 'limit' ? sample[name] ?? '' : ''}" spellcheck="false" autocomplete="off"></label>`)}</div>` : ''}
          <div class="cta"><button type="button" class="primary small" data-act="tryApi" data-i="${i}">${icon('arrow')} ${t('api.try')}</button><code class="tiny epurl"></code></div>
          <pre class="epout" hidden></pre>`}
        </details>`;
  })}</div>
      <p class="hint">${t('tech.api.note')}</p>`;
  },
};

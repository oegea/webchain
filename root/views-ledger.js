// Vistas para AUDITAR la red: el libro. Todo lo que ha pasado, quién lo firmó, quién lo validó,
// qué tokens se movieron, cuáles se crearon y cuáles se destruyeron.
import { t } from './i18n.js';
import { html, icon, avatar } from './ui.js';
import * as V from './vault.js';
import { node, st, RE, sym, num, cred, amt, money, pct, when, ago, th, who, acct, labelOf, contacts, describe, feed, movesTable, table, tabs, tiles, notFound, errOf, directory, appCard, crumbs, help, feePaid } from './state.js';

const TABS = () => [['', t('ledger.tab.summary')], ['blocks', t('ledger.tab.blocks')], ['ops', t('ledger.tab.ops')], ['moves', t('ledger.tab.moves')], ['supply', t('ledger.tab.supply')]];
const finder = () => html`<form class="search slim" data-form="find">${icon('search')}<input name="q" placeholder="${t('ledger.find')}" autocomplete="off" spellcheck="false"><button class="primary small">${t('ledger.find_go')}</button></form>`;
const top = (cur) => html`<h1>${t('nav.ledger')}</h1><p class="lead">${t('ledger.lead')}</p>${tabs('ledger', cur, TABS())}`;
const accountName = (a) => (a === 'mint' ? t('acct.mint') : a === 'burn' ? t('acct.burn') : a === 'handout' ? t('acct.handout') : a.startsWith('stake:') ? `${t('acct.stake')} ${labelOf(a.slice(6)) ?? a.slice(6, 14) + '…'}` : labelOf(a) ?? a.slice(0, 10) + '…');
const json = (path) => html`<p><a class="hint" href="/_/api/${path}" target="_blank" rel="noopener">${icon('file')} ${t('ledger.raw')}</a></p>`;
const query = () => new URLSearchParams(location.hash.split('?')[1] ?? '');
const blockRows = (blocks) => table([t('col.block'), t('col.when'), t('block.proposed'), t('block.signed'), t('col.ops'), t('block.fees'), t('block.rewards')], blocks.map((b) => [
  html`<a href="#/block/${b.height}"><b>#${num(b.height)}</b></a>`, ago(b.time), b.height ? who(b.proposer) : html`<span class="tag">${t('block.genesis')}</span>`,
  b.height ? t('block.n_of_m', { n: b.signers.length, m: b.validators }) : '—', num(b.txs.length), b.summary.fees ? cred(b.summary.fees) : '—', b.summary.rewards ? cred(b.summary.rewards) : '—']));
const section = (n, title, hint) => html`<h2 class="numbered"><span class="n">${n}</span>${title}</h2>${hint ? html`<p class="hint">${hint}</p>` : ''}`;

// Bytes en la unidad que se lee mejor (de mil en mil).
const diskSize = (b) => { const u = ['B', 'KB', 'MB', 'GB', 'TB']; let i = 0; while (b >= 1000 && i < u.length - 1) { b /= 1000; i += 1; } return `${num(i && b < 100 ? Math.round(b * 10) / 10 : Math.round(b))} ${u[i]}`; };

export const views = {
  async ledger(tab = '', account) {
    const S = st.S;
    if (tab === 'supply') {
      const s = S.supply;
      const row = (sign, label, amount, helpText, cls = '') => html`<div class="eq ${cls}"><span class="sign">${sign}</span><span class="what"><b>${label}</b><small>${helpText}</small></span><span class="num">${amt(amount)}</span></div>`;
      return html`${top('supply')}
        ${section(1, t('supply.h1'), t('supply.h1.help'))}
        <div class="card eqs">
          ${row('+', t('supply.genesis'), s.minted.genesis, th('supply.genesis.help', { date: when(S.genesisTime), founder: who(S.founder) }))}
          ${row('+', t('supply.rewards'), s.minted.rewards, t('supply.rewards.help', { rate: S.params.rewardBps / 100 }))}
          ${row('−', t('supply.burned_fees'), s.burnedBy.fees, t('supply.burned_fees.help', { pct: S.params.burnPct }))}
          ${row('−', t('supply.burned_services'), s.burnedBy.services, t('supply.burned_services.help'))}
          ${row('=', t('supply.total'), s.total, t('supply.total.help'), 'total')}
        </div>
        <div class="cta"><a class="btn" href="#/ledger/moves/mint">${t('supply.see_minted')}</a><a class="btn" href="#/ledger/moves/burn">${t('supply.see_burned')}</a></div>
        ${section(2, t('supply.where'), t('supply.where.help'))}
        ${tiles([[t('supply.circulating'), amt(s.circulating)], [t('supply.staked'), amt(s.staked), '#/network'], [t('supply.staked_pct'), pct(s.staked, s.total)]])}
        ${(() => {
          // El registro del fondo de entregas (docs/adr/0049): cuánto tiene, cuánto ha entregado, en cuántas veces.
          const h = S.handout;
          if (!h) return '';
          return html`${section(3, t('acct.handout'), t('handout.record.help'))}
            <div id="handout-record">${tiles([[t('handout.pool'), amt(h.pool)], [t('handout.given'), amt(h.given)], [t('handout.count'), num(h.count)], [t('handout.last'), h.last ? when(h.last) : t('handout.never')]])}</div>
            <p class="hint" id="handout-rate">${h.amount > 0 ? t('handout.rate', { amount: money(h.amount), hours: num(h.hours) }) : t('handout.rate.off')}</p>
            <div class="cta"><button class="btn" data-act="handoutFund">${t('handout.fund')}</button><a class="btn" href="#/ledger/moves/handout">${t('handout.see_moves')}</a></div>`;
        })()}
        ${json('supply')}`;
    }
    if (tab === 'moves') {
      const before = query().get('before');
      const q = `ledger?limit=50${account ? '&account=' + encodeURIComponent(account) : ''}${before ? '&before=' + before : ''}`;
      const r = await node.api(q);
      return html`${top('moves')}
        <p class="hint">${account ? th('ledger.moves_of', { account: html`<b>${accountName(account)}</b>`, n: num(r.total), all: html`<a href="#/ledger/moves">${t('ledger.see_all')}</a>` }) : t('ledger.moves_help', { n: num(r.total) })}</p>
        ${help('help.accounts')}
        ${movesTable(r.items, { me: account })}
        <div class="cta">${r.next !== null ? html`<a class="btn" href="#/ledger/moves${account ? '/' + account : ''}?before=${r.next}">${t('ledger.older')}</a>` : ''}</div>${json(q)}`;
    }
    if (tab === 'ops') {
      const act = await node.api('activity');
      return html`${top('ops')}<p class="hint">${t('ledger.ops_help')}</p>${feed(act.items, t('ledger.no_ops'))}${json('activity')}`;
    }
    if (tab === 'blocks') {
      const before = query().get('before');
      const { blocks } = await node.api(`blocks?limit=25${before ? '&before=' + before : ''}`);
      return html`${top('blocks')}<p class="hint">${t('ledger.blocks_help')}</p>${blockRows(blocks)}
        <div class="cta">${blocks.length && blocks.at(-1).height > 0 ? html`<a class="btn" href="#/ledger/blocks?before=${blocks.at(-1).height}">${t('ledger.older')}</a>` : ''}</div>${json('blocks')}`;
    }

    // Resumen: el estado de hoy y por dónde empezar a mirar.
    const [{ blocks }, act] = await Promise.all([node.api('blocks?limit=5'), node.api('activity')]);
    return html`${top('')}
      ${finder()}
      ${tiles([[t('ledger.t.block'), html`#${num(S.height)}`, '#/block/' + S.height], [t('ledger.t.ops'), num(S.counts.ops), '#/ledger/ops'], [t('ledger.t.moves'), num(S.counts.moves), '#/ledger/moves'],
    [t('ledger.t.supply'), amt(S.supply.total), '#/ledger/supply'], [t('supply.staked'), amt(S.supply.staked), '#/network'], [t('validators.count'), num(S.validators.length), '#/network'],
        ...(Number.isSafeInteger(S.book?.bytes) ? [[t('ledger.t.size'), diskSize(S.book.bytes)]] : [])])}
      ${section(1, t('ledger.how'))}
      <div class="steps3">
        <a class="card" href="#/ledger/blocks"><b>${t('ledger.how.1.title')}</b><p>${t('ledger.how.1.text')}</p></a>
        <a class="card" href="#/ledger/ops"><b>${t('ledger.how.2.title')}</b><p>${t('ledger.how.2.text')}</p></a>
        <a class="card" href="#/ledger/moves"><b>${t('ledger.how.3.title')}</b><p>${t('ledger.how.3.text')}</p></a>
      </div>
      ${section(2, t('ledger.last_blocks'))}${blockRows(blocks)}<p class="hint"><a href="#/ledger/blocks">${t('ledger.all_blocks')}</a></p>
      ${section(3, t('ledger.last_ops'))}${feed(act.items.slice(0, 6), t('ledger.no_ops'))}<p class="hint"><a href="#/ledger/ops">${t('ledger.all_ops')}</a></p>`;
  },

  async block(n) {
    const b = /^\d+$/.test(n ?? '') ? await node.api('block/' + n).catch(() => null) : null;
    if (!b) return notFound();
    const s = b.summary;
    const rewards = b.moves.filter((m) => m.why === 'reward');
    const nav = html`<div class="cta">${b.height > 0 ? html`<a class="btn" href="#/block/${b.height - 1}">← #${num(b.height - 1)}</a>` : ''}${b.height < b.last ? html`<a class="btn" href="#/block/${b.height + 1}">#${num(b.height + 1)} →</a>` : ''}</div>`;
    const trail = crumbs([[t('nav.ledger'), '#/ledger'], [t('ledger.tab.blocks'), '#/ledger/blocks'], [`#${num(b.height)}`]]);
    if (b.height === 0) {
      return html`${trail}<div class="head"><div><h1>${t('block.genesis_title')}</h1><p class="lead">${when(b.time)} · ${t('block.genesis_lead')}</p></div>${nav}</div>
        <div class="card"><dl class="kv"><dt>${t('block.network')}</dt><dd>${st.S.chain}</dd><dt>${t('block.founder')}</dt><dd>${who(st.S.founder)}</dd><dt>${t('block.created')}</dt><dd>${amt(s.minted)}</dd><dt>${t('col.hash')}</dt><dd class="mono tiny">${b.hash}</dd></dl></div>
        ${section(1, t('block.moves'), t('block.genesis_moves'))}${movesTable(b.moves)}${json('block/0')}`;
    }
    return html`${trail}
      <div class="head"><div><h1>${t('block.title', { n: num(b.height) })}</h1><p class="lead">${when(b.time)}</p></div>${nav}</div>
      ${tiles([[t('col.ops'), num(b.txs.length)], [t('block.fees'), amt(s.fees)], [t('block.burned'), amt(s.burned)], [t('block.rewards'), amt(s.rewards)]])}
      ${section(1, t('block.who'))}
      <div class="card"><dl class="kv">
        <dt>${t('block.proposed')}</dt><dd>${who(b.proposer)}<small>${t('block.proposed.help', { tips: money(s.tips) })}</small></dd>
        <dt>${t('block.signed')}</dt><dd><span class="people">${b.signers.map((x) => who(x))}</span><small>${t('block.signed.help', { n: b.signers.length, m: b.validators })}</small></dd>
        <dt>${t('block.round')}</dt><dd>${b.round === 0 ? t('block.round0') : t('block.round_n', { n: b.round + 1 })}</dd></dl></div>
      ${section(2, t('block.ops'))}${feed(b.txs, t('block.no_ops'))}
      ${rewards.length ? html`${section(3, t('block.rewards_title'), t('block.rewards.help', { rate: st.S.params.rewardBps / 100 }))}
        ${table([t('block.reward_to'), t('block.reward_node'), t('col.amount')], rewards.map((m) => [who(m.to), m.node ? who(m.node) : '—', amt(m.amount)]))}` : ''}
      ${section(rewards.length ? 4 : 3, t('block.moves'), t('block.moves.help'))}${movesTable(b.moves)}
      <details class="card"><summary>${t('block.tech')}</summary><dl class="kv"><dt>${t('col.hash')}</dt><dd class="mono tiny">${b.hash}</dd><dt>${t('block.prev')}</dt><dd class="mono tiny"><a href="#/block/${b.height - 1}">${b.prev}</a></dd></dl></details>
      ${json('block/' + b.height)}`;
  },

  async tx(hash) {
    const e = RE.hash.test(hash ?? '') ? await node.api('tx/' + hash).catch(() => null) : null;
    if (!e) return notFound();
    const r = e.receipt;
    const isApp = e.tx.service !== 'root';
    return html`
      ${crumbs([[t('nav.ledger'), '#/ledger'], [t('feed.block', { n: num(e.height) }), '#/block/' + e.height], [t('tx.crumb')]])}
      <h1>${t(r.ok ? 'tx.title_ok' : 'tx.title_bad')}</h1><p class="lead">${when(e.time)}</p>
      <div class="card sentence"><span class="ic ${r.ok ? '' : 'bad'}">${icon(r.ok ? 'check' : 'spark')}</span><span>${who(e.tx.from)} ${describe(e)}</span></div>
      ${e.hidden ? html`<div class="card tip warn">${icon('shield')}<span>${t(e.erased ? 'erase.gone.tx' : 'mod.gone.tx')}</span><a class="btn" href="#/network/mod">${t('mod.see')}</a></div>` : ''}
      ${r.ok ? '' : html`<div class="card tip warn">${icon('shield')}<span><b>${t('tx.why_rejected')}</b> ${errOf(r)}. ${t('tx.rejected_note')}</span></div>`}
      ${section(1, t('tx.who'))}
      <div class="card"><dl class="kv">
        <dt>${t('tx.signed_by')}</dt><dd>${who(e.tx.from)}<code class="tiny">${e.tx.from}</code><small>${t('tx.signed.help', { n: e.tx.nonce })}</small></dd>
        <dt>${t('tx.asked')}</dt><dd>${th('tx.asked.text', { method: html`<code>${e.tx.method}</code>`, service: isApp ? html`<a href="#/app/${e.tx.service}">${e.tx.service}</a>` : html`<a href="#/app/root">root</a>` })}<pre>${JSON.stringify(e.tx.args, null, 2)}</pre>
          ${e.tx.value ? html`<small>${t('tx.with_value', { amount: money(e.tx.value) })}</small>` : ''}${e.tx.blobBytes ? html`<small>${t('tx.with_zip', { bytes: num(e.tx.blobBytes) })}</small>` : ''}</dd>
        <dt>${t('tx.included')}</dt><dd><a href="#/block/${e.height}">${t('feed.block', { n: num(e.height) })}</a> · ${th('tx.proposed_by', { who: who(e.proposer) })}</dd>
        ${r.ok ? html`<dt>${t('tx.result')}</dt><dd><pre>${JSON.stringify(r.result, null, 2)}</pre></dd>` : ''}</dl></div>
      ${section(2, t('tx.cost'))}
      <div class="card" id="tx-cost">${feePaid(e.tx, r, e.proposer)}
        ${r.ok && e.tx.blobBytes && e.tx.service === 'root' && e.tx.method === 'deploy' ? html`<p class="hint">${t('fee.zip_apart', { kb: num(Math.ceil(e.tx.blobBytes / 1024)) })}</p>` : ''}</div>
      ${section(3, t('tx.moves'), t('tx.moves.help'))}${movesTable(e.moves, { empty: t('tx.no_moves') })}
      <details class="card"><summary>${t('tx.raw')}</summary><pre>${JSON.stringify({ hash, tx: e.tx, receipt: r }, null, 2)}</pre></details>
      ${json('tx/' + hash)}
      ${e.hidden ? '' : html`<p class="hint"><a href="#/network/mod" data-act="report" data-kind="tx" data-id="${hash}">${icon('shield')} ${t('mod.report.tx')}</a></p>`}`;
  },

  async address(a) {
    if (!RE.wallet.test(a ?? '')) return notFound();
    const [acc, act, apps, stakes, led] = await Promise.all([node.account(a), node.api('activity?address=' + a), directory(), node.api('stake').then((x) => x.validators), node.api('ledger?limit=30&account=' + a)]);
    const owned = apps.filter((s) => s.owner === a);
    return html`
      ${crumbs([[t('nav.ledger'), '#/ledger'], [labelOf(a) ?? t('address.title')]])}
      <div class="head"><div class="title">${avatar(a, 'xl')}<div><h1>${labelOf(a) ?? t('address.title')}</h1><button class="addrline" data-act="copy" data-value="${a}" data-what="${t('common.address_copied')}"><code>${a}</code>${icon('copy')}</button></div></div>
        ${V.wallets().some((w) => w.address === a) ? '' : contacts()[a] ? html`<button class="ghost" data-act="uncontact" data-address="${a}">${t('contact.remove')}</button>` : html`<button class="ghost" data-act="contact" data-address="${a}">${icon('plus')} ${t('contact.save')}</button>`}</div>
      ${tiles([[t('address.balance', { token: sym() }), cred(acc.balance)], [t('address.staked'), cred(acc.staked)], [t('address.signed'), num(acc.nonce)],
    ...(stakes[a] ? [[t('address.node_stake'), cred(stakes[a]), '#/network']] : []), ...(a === st.S.founder ? [[t('address.role'), t('address.founder')]] : [])])}
      ${a === st.S.founder ? html`<p class="hint">${t('address.founder.help')}</p>` : ''}
      ${owned.length ? html`<h2>${t('address.apps')}</h2><div class="apps">${owned.map(appCard)}</div>` : ''}
      ${section(1, t('address.moves'), t('address.moves.help'))}
      ${movesTable(led.items, { me: a, empty: t('address.no_moves') })}
      ${led.total > led.items.length ? html`<p><a href="#/ledger/moves/${a}">${t('address.all_moves', { n: num(led.total) })}</a></p>` : ''}
      ${section(2, t('address.ops'), t('address.ops.help'))}${feed(act.items, t('address.no_ops'), a)}`;
  },
};

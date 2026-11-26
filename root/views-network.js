// Vistas de cómo se SOSTIENE y se GOBIERNA la red: validadores, propuestas y costes.
import * as V from './vault.js';
import { t } from './i18n.js';
import { html, raw, icon, avatar } from './ui.js';
import { node, st, sym, num, cred, amt, money, pct, plain, day, when, ago, feeHint, th, who, table, tabs, tiles, help } from './state.js';

const head = (cur) => html`<h1>${t('nav.network')}</h1><p class="lead">${th('network.lead', { node: who(st.S.node) })}</p>
  ${tabs('network', cur, [['', t('network.tab.validators')], ['gov', t('network.tab.gov')], ['mod', t('network.tab.mod')], ['costs', t('network.tab.costs')]])}`;
const showParam = (m, v) => (m.kind === 'token' ? money(v) : m.kind === 'bps' ? `${v / 100} %` : m.kind === 'pct' ? `${v} %` : num(v));

function proposalCard(p, meta, me, myPower) {
  const total = p.status === 'open' ? st.S.supply.staked : p.total;
  const yes = total ? (p.yes / total) * 100 : 0;
  const no = total ? (p.no / total) * 100 : 0;
  const change = p.kind === 'params'
    ? html`<ul class="changes">${Object.entries(p.data).map(([k, v]) => html`<li>${t('param.' + k)}: ${p.before && meta[k] ? html`<s>${showParam(meta[k], p.before[k])}</s> → ` : ''}<b>${meta[k] ? showParam(meta[k], v) : v}</b></li>`)}</ul>`
    : p.kind === 'token' ? html`<ul class="changes"><li>${t('gov.token.name')}: ${p.before ? html`<s>${p.before.name}</s> → ` : ''}<b>${p.data.name}</b></li><li>${t('gov.token.symbol')}: ${p.before ? html`<s>${p.before.symbol}</s> → ` : ''}<b>${p.data.symbol}</b></li></ul>`
      : html`<ul class="changes"><li>${t('app.code')}: <code class="tiny">${p.data.codeHash}</code></li><li>${num(p.data.size)} bytes</li></ul>`;
  const mine = me ? p.votes[me] : undefined;
  return html`<div class="card prop ${p.status}">
    <div class="row"><b>#${p.id} · ${t('gov.kind.' + p.kind)}</b><span class="tag ${p.status === 'passed' ? 'ok' : p.status === 'open' ? '' : 'burn'}">${t('gov.status.' + p.status)}</span><span class="grow"></span><small>${th('gov.by', { who: who(p.by), date: day(p.created) })}</small></div>
    ${change}
    <div class="bar" title="${t('gov.needs')}"><i class="yes" style="width:${yes}%"></i><i class="no" style="width:${no}%"></i><u></u></div>
    <small>${t('gov.tally', { yes: yes.toFixed(1), no: no.toFixed(1) })}${p.status === 'open' ? ` · ${t('gov.until', { date: day(p.expires) })}` : ''}</small>
    <div class="voters">${Object.entries(p.votes).map(([a, v]) => html`<span>${who(a)} <span class="tag ${v ? 'ok' : 'burn'}">${t(v ? 'gov.voted_yes' : 'gov.voted_no')}</span></span>`)}</div>
    ${p.status === 'open' && myPower > 0 ? html`<div class="cta">
      <button class="${mine === true ? 'ghost' : 'primary'} small" data-act="vote" data-id="${p.id}" data-yes="1">${icon('check')} ${t('gov.vote_yes')}</button>
      <button class="ghost small" data-act="vote" data-id="${p.id}" data-yes="0">${t('gov.vote_no')}</button>
      <small>${mine === undefined ? t('gov.your_weight', { pct: pct(myPower, total) }) : t('gov.you_voted', { vote: t(mine ? 'gov.voted_yes' : 'gov.voted_no') })}</small></div>` : ''}
  </div>`;
}

export const views = {
  async network(tab = '') {
    const S = st.S;
    const me = st.active?.address;
    const p = S.params;

    if (tab === 'gov') {
      const [props, meta, acc] = await Promise.all([node.list('prop:', 'root', 500), node.get('params_meta', 'root'), me ? node.account(me) : null]);
      const list = props.map((x) => x.value).filter((x) => x.kind !== 'hide' && x.kind !== 'unhide').sort((a, b) => b.id - a.id);
      const power = acc?.staked ?? 0;
      return html`${head('gov')}
        <div class="steps3">
          <div class="card"><span class="n">1</span><b>${t('gov.step1.title')}</b><p>${t('gov.step1.text')}</p></div>
          <div class="card"><span class="n">2</span><b>${t('gov.step2.title')}</b><p>${t('gov.step2.text')}</p></div>
          <div class="card"><span class="n">3</span><b>${t('gov.step3.title')}</b><p>${t('gov.step3.text', { days: p.voteDays })}</p></div>
        </div>
        <div class="card tip">${icon('users')}<span>${power > 0 ? th('gov.power', { amount: amt(power), pct: pct(power, S.supply.staked) }) : t(me ? 'gov.no_power' : 'gov.no_wallet')}</span></div>
        <h2>${t('gov.new')}</h2>
        <div class="options">
          <a class="option" href="#/network/costs">${icon('gear')}<b>${t('gov.new.params')}</b><small>${t('gov.new.params.help')}</small></a>
          <button class="option" data-act="proposeToken">${icon('tag')}<b>${t('gov.new.token')}</b><small>${t('gov.new.token.help', { name: S.token.name, symbol: S.token.symbol })}</small></button>
          <button class="option" data-act="proposeUpgrade">${icon('up')}<b>${t('gov.new.upgrade')}</b><small>${t('gov.new.upgrade.help', { n: S.root.version })}</small></button>
        </div>
        <h2>${t('gov.list')}</h2>
        ${list.length ? list.map((x) => proposalCard(x, meta, me, power)) : html`<div class="card empty">${t('gov.none')}</div>`}
        <h2>${t('gov.root')}</h2>
        <div class="card"><dl class="kv"><dt>${t('block.network')}</dt><dd>${S.chain}</dd><dt>${t('gov.token')}</dt><dd>${S.token.name} (${S.token.symbol})</dd>
          <dt>${t('app.version')}</dt><dd>${S.root.version}</dd><dt>${t('app.code')}</dt><dd class="mono tiny">${S.root.codeHash}</dd></dl>
          <p class="hint">${t('gov.root.help')}</p></div>`;
    }

    // Retirada de contenido: lo que se ha pedido retirar, lo que se ha decidido y lo que ya no se sirve.
    if (tab === 'mod') {
      const [props, acc, gone] = await Promise.all([node.list('prop:', 'root', 500), me ? node.account(me) : null, node.api('hidden')]);
      const power = acc?.staked ?? 0;
      const cases = props.map((x) => x.value).filter((x) => x.kind === 'hide' || x.kind === 'unhide').sort((a, b) => b.id - a.id);
      const target = (x) => html`<li><span class="tag">${t('mod.kind.' + x.kind)}</span> ${x.kind === 'service' ? html`<a class="mono" href="#/app/${x.id}">${x.id}</a>` : x.kind === 'tx' ? html`<a class="mono" href="#/tx/${x.id}">${x.id.slice(0, 16)}…</a>` : x.kind === 'record' ? html`<a class="mono" href="#/store/${x.id}">${x.key}</a>` : html`<b>${x.id}</b>`}</li>`;
      const parse = (ref) => { const [kind, id, ...rest] = ref.split(':'); return { kind, id, ...(rest.length ? { key: rest.join(':') } : {}) }; };
      return html`${head('mod')}
        <div class="steps3">
          <div class="card"><span class="n">1</span><b>${t('mod.step1.title')}</b><p>${t('mod.step1.text', { deposit: money(p.reportDeposit ?? 1000000) })}</p></div>
          <div class="card"><span class="n">2</span><b>${t('mod.step2.title')}</b><p>${t('mod.step2.text', { days: p.flagDays ?? 3 })}</p></div>
          <div class="card"><span class="n">3</span><b>${t('mod.step3.title')}</b><p>${t('mod.step3.text')}</p></div>
        </div>
        <div class="card tip">${icon('search')}<span><b>${t('mod.ask')}</b> ${t('mod.ask.help')}</span><a class="btn primary" href="#/find">${t('mod.ask')}</a></div>
        <p class="hint">${t('mod.effect.name')}</p>
        ${help('help.mod')}
        <p class="hint">${th('mod.legal', { link: html`<a href="#/legal">${t('legal.title')}</a>` })}</p>
        <h2>${t('mod.cases')}</h2>
        ${cases.length ? cases.map((c) => { const total = c.status === 'open' ? S.supply.staked : c.total; const yes = total ? (c.yes / total) * 100 : 0; const no = total ? (c.no / total) * 100 : 0; const mine = me ? c.votes[me] : undefined; const late = c.status === 'open' && Date.now() > c.expires; return html`<div class="card prop ${c.status}">
          <div class="row"><b>#${c.id} · ${t('mod.case.' + c.kind)}</b><span class="tag ${c.status === 'passed' ? 'ok' : c.status === 'open' ? '' : 'burn'}">${t('gov.status.' + c.status)}</span><span class="tag">${t('mod.cat.' + c.data.category)}</span><span class="grow"></span><small>${th('gov.by', { who: who(c.by), date: day(c.created) })}</small></div>
          <ul class="changes">${c.data.targets.map(target)}</ul>
          <p class="reason">«${c.data.reason}»</p>
          <div class="bar" title="${t('gov.needs')}"><i class="yes" style="width:${yes}%"></i><i class="no" style="width:${no}%"></i><u></u></div>
          <small>${t('gov.tally', { yes: yes.toFixed(1), no: no.toFixed(1) })}${c.status === 'open' ? ` · ${t('gov.until', { date: day(c.expires) })}` : ''}</small>
          <div class="voters">${Object.entries(c.votes).map(([a, v]) => html`<span>${who(a)} <span class="tag ${v ? 'ok' : 'burn'}">${t(v ? 'gov.voted_yes' : 'gov.voted_no')}</span></span>`)}</div>
          ${late ? html`<div class="cta"><button class="ghost small" data-act="closeCase" data-id="${c.id}">${t('mod.close')}</button><small>${t('mod.close.help')}</small></div>`
    : c.status === 'open' && power > 0 ? html`<div class="cta">
            <button class="${mine === true ? 'ghost' : 'primary'} small" data-act="vote" data-id="${c.id}" data-yes="1">${icon('check')} ${t(c.kind === 'hide' ? 'mod.vote_hide' : 'mod.vote_show')}</button>
            <button class="ghost small" data-act="vote" data-id="${c.id}" data-yes="0">${t('mod.vote_no')}</button>
            <small>${mine === undefined ? t('gov.your_weight', { pct: pct(power, total) }) : t('gov.you_voted', { vote: t(mine ? 'gov.voted_yes' : 'gov.voted_no') })}</small></div>` : ''}
        </div>`; }) : html`<div class="card empty">${t('mod.none')}</div>`}
        <h2>${t('mod.hidden')}</h2>
        <p class="hint">${t('mod.hidden.help')}</p>
        ${table([t('mod.what'), t('mod.by_case'), ''], gone.voted.map((h) => { const x = parse(h.ref); return [html`<span class="tag">${t('mod.kind.' + x.kind)}</span> <code class="tiny">${x.key ?? x.id}</code>`, html`#${h.case} · ${day(h.time)}`,
    power > 0 ? html`<button class="ghost small" data-act="report" data-undo="1" data-kind="${x.kind}" data-id="${x.id}" ${x.key ? raw(`data-key="${x.key.replace(/"/g, '&quot;')}"`) : ''}>${t('mod.undo')}</button>` : '']; }), t('mod.hidden.none'))}
        ${gone.local.length ? html`<h2>${t('mod.local')}</h2><p class="hint">${t('mod.local.help')}</p>${table([t('mod.what')], gone.local.map((ref) => [html`<code class="tiny">${ref}</code>`]))}` : ''}`;
    }

    if (tab === 'costs') {
      const [meta, acc] = await Promise.all([node.get('params_meta', 'root'), me ? node.account(me) : null]);
      const can = (acc?.staked ?? 0) > 0;
      const groups = {};
      for (const [k, m] of Object.entries(meta)) (groups[m.group] ??= []).push([k, m]);
      const input = (k, m) => {
        const dis = can ? '' : raw('disabled');
        if (m.kind === 'token') return html`<div class="unit"><input name="${k}" inputmode="decimal" value="${plain(p[k])}" ${dis} required><span>${sym()}</span></div>`;
        if (m.kind === 'bps') return html`<div class="unit"><input name="${k}" type="number" min="${m.min / 100}" max="${m.max / 100}" step="0.01" value="${p[k] / 100}" ${dis} required><span>${t('costs.per_year')}</span></div>`;
        return html`<div class="unit"><input name="${k}" type="number" min="${m.min}" max="${m.max}" step="1" value="${p[k]}" ${dis} required>${m.kind === 'pct' ? html`<span>%</span>` : ''}</div>`;
      };
      return html`${head('costs')}
        <h2>${t('costs.now')}</h2>
        <div class="facts">
          <div><b>~${money(feeHint())}</b><span>${t('costs.fact.op')}</span></div>
          <div><b>${money(p.storagePerKb * 100)}</b><span>${t('costs.fact.app')}</span></div>
          <div><b>${money(p.nameLong * 30)}</b><span>${t('costs.fact.name')}</span></div>
        </div>
        <div class="card"><b>${t('costs.how.title')}</b><p class="hint">${t('costs.how.text', { base: money(p.baseFee), burn: p.burnPct, rest: 100 - p.burnPct })}</p></div>
        <div class="card tip">${icon(can ? 'users' : 'lock')}<span>${t(can ? 'costs.can' : 'costs.cannot')}</span>${can ? '' : html`<a class="btn" href="#/network/gov">${t('network.tab.gov')}</a>`}</div>
        <h2>${t('gov.new.token')}</h2>
        <div class="card row token-row">${icon('tag')}<span class="what"><b>${S.token.name} · ${S.token.symbol}</b><small>${t('gov.new.token.help', { name: S.token.name, symbol: S.token.symbol })}</small></span>
          ${can ? html`<button type="button" class="ghost small" data-act="proposeToken">${icon('edit')} ${t('costs.propose')}</button>` : ''}</div>
        <form data-form="params">
          ${Object.entries(groups).map(([g, items]) => html`<h2>${t('group.' + g)}</h2><div class="card params">${items.map(([k, m]) => html`<label class="field"><span>${t('param.' + k)}</span>${input(k, m)}<small>${t('param.' + k + '.help')} ${t('costs.default', { value: showParam(m, m.def) })}</small></label>`)}</div>`)}
          ${can ? html`<div class="cta sticky"><button class="primary">${t('costs.propose')}</button><button type="button" class="ghost" data-act="defaults">${t('costs.defaults')}</button></div>` : ''}
        </form>`;
    }

    const [all, stakes, queue] = await Promise.all([node.get('validators', 'root'), node.list('stakers:', 'root', 1000), me ? node.get('unbond:' + me, 'root') : null]);
    const leaving = queue ?? [];
    const ready = leaving.some((e) => e.at <= Date.now());
    // stakers:<nodo> → { staker: importe }: quién puso el stake de cada nodo
    const backers = {};
    for (const s of stakes) backers[s.key.slice(8)] = Object.entries(s.value).sort((a, b) => b[1] - a[1]);
    const mine = me ? Object.entries(backers).filter(([, list]) => list.some(([staker]) => staker === me)).map(([n, list]) => [n, list.find(([staker]) => staker === me)[1]]) : [];
    const myTotal = mine.reduce((sum, [, v]) => sum + v, 0);
    return html`${head('')}
      <div class="card sentence"><span class="ic">${icon('check')}</span><span>${t('network.ok', { n: num(S.validators.length), when: ago(S.time) })} <a href="#/about">${t('network.join')}</a></span></div>
      ${tiles([[t('validators.count'), num(S.validators.length)], [t('supply.staked'), amt(S.supply.staked)], [t('validators.yield'), `${p.rewardBps / 100} %`], [t('validators.min'), amt(p.minStake)]])}
      <div class="card"><b>${t('validators.what.title')}</b><p class="hint">${t('validators.what.text', { rate: p.rewardBps / 100, rest: 100 - p.burnPct })}</p></div>
      ${help('help.stake')}
      ${me && (mine.length || leaving.length) ? html`<div class="card mystake">
        <div><small>${t('stake.yours')}</small><div class="big">${cred(myTotal)} <small>${sym()}</small></div><small>${t('stake.yours.help', { rate: p.rewardBps / 100, yearly: money(Math.floor((myTotal * p.rewardBps) / 10000)), weight: myTotal && myTotal / S.supply.staked < 0.001 ? '< 0,1 %' : pct(myTotal, S.supply.staked) })}</small></div>
        ${leaving.length ? html`<div class="waiting"><small>${t('validators.leaving')}</small>${leaving.map((e) => html`<div class="row"><b>${money(e.amount)}</b><span class="grow"></span>${e.at <= Date.now() ? html`<span class="tag ok">${t('validators.ready')}</span>` : html`<small>${t('stake.from', { date: when(e.at) })}</small>`}</div>`)}
          ${ready ? html`<button class="primary small" data-act="withdraw">${t('validators.withdraw')}</button>` : ''}</div>` : ''}
      </div>` : ''}
      <h2>${t('validators.nodes')}</h2>
      <p class="hint">${t('stake.nodes.help')}</p>
      <div class="nodes">${Object.entries(all).sort((a, b) => b[1] - a[1]).map(([n, s]) => { const own = (backers[n] ?? []).find(([staker]) => staker === me)?.[1] ?? 0; const active = s >= p.minStake; return html`<div class="card vnode">
        <div class="row">${who(n)}${n === S.node ? html`<span class="tag">${t('validators.this')}</span>` : ''}<span class="grow"></span>${active ? html`<span class="tag ok">${t('validators.active')}</span>` : html`<span class="tag">${t('validators.short')}</span>`}</div>
        <div class="facts3 fixed"><div><small>${t('col.stake')}</small><b>${cred(s)} <small>${sym()}</small></b></div><div><small>${t('validators.weight')}</small><b>${active ? pct(s, S.totalStake) : '—'}</b></div><div><small>${t('stake.yours_here')}</small><b>${own ? html`${cred(own)} <small>${sym()}</small>` : '—'}</b></div></div>
        ${active ? '' : html`<div class="meter" title="${t('validators.min')}"><i style="width:${Math.min(100, (s / p.minStake) * 100)}%"></i></div><small class="hint">${t('stake.missing', { amount: money(p.minStake - s) })}</small>`}
        <details><summary>${t('stake.backers', { n: (backers[n] ?? []).length })}</summary><div class="people">${(backers[n] ?? []).map(([staker, v]) => html`<span>${who(staker)} <small>${cred(v)}</small></span>`)}</div></details>
        <div class="cta"><button class="primary small" data-act="stakeAdd" data-node="${n}">${icon('plus')} ${t('stake.add.ok')}</button>${own ? html`<button class="ghost small" data-act="stakeOut" data-node="${n}" data-mine="${own}">${t('validators.unstake')}</button>` : ''}</div>
      </div>`; })}</div>
      <p class="hint">${t('validators.backers.help')} <a href="#/ledger/moves">${t('ledger.tab.moves')}</a> · <a href="#/network" data-act="stakeAdd">${t('stake.other_node')}</a></p>
      <p class="hint">${t('validators.form.help', { days: p.unstakeDays ?? 3, pct: p.slashPct ?? 5 })}</p>
      <h2>${t('validators.add')}</h2>
      <div class="card"><p class="hint">${t('validators.add.1')}</p><pre>webchain join ${location.origin}\nwebchain start</pre><p class="hint">${t('validators.add.2')}</p></div>`;
  },

  async wallets() {
    const list = V.wallets();
    if (!list.length) { location.hash = '#/'; return html``; }
    const S = st.S;
    const accounts = await Promise.all(list.map((w) => node.account(w.address)));
    const hasPhrase = list.some((w) => w.origin === 'frase');
    return html`
      <div class="head"><div><h1>${t('wallets.title')}</h1><p class="lead">${t('wallets.lead')}</p></div>${st.active ? html`<button class="ghost" data-act="lock">${icon('lock')} ${t('wallets.lock')}</button>` : ''}</div>
      <div class="wallets">${list.map((w, i) => { const on = st.active?.address === w.address; return html`<div class="card wallet ${on ? 'on' : ''}" data-wallet="${w.address}">
        <div class="person">${avatar(w.address, 'lg')}<span><b>${w.label}</b><small>${w.origin === 'frase' ? t('wallets.from_phrase', { n: w.index + 1 }) : t('wallets.from_key')}</small></span>${on ? html`<span class="tag ok">${t('wallets.in_use')}</span>` : ''}</div>
        <div class="big">${cred(accounts[i].balance)} <small>${sym()}</small></div>
        ${accounts[i].staked ? html`<small>${t('wallets.staked', { amount: money(accounts[i].staked) })}</small>` : ''}
        <button class="addrline" data-act="copy" data-value="${w.address}" data-what="${t('common.address_copied')}" title="${t('common.copy_address')}"><code>${w.address.slice(0, 12)}…${w.address.slice(-6)}</code>${icon('copy')}</button>
        <div class="wactions">
          <div class="main">${on ? html`<button class="primary small" data-act="send">${icon('send')} ${t('common.send')}</button><button class="ghost small" data-act="receive">${icon('receive')} ${t('common.receive')}</button>` : html`<button class="primary small" data-act="use" data-address="${w.address}">${t('wallets.enter')}</button>`}</div>
          <div class="tools">
            <a class="btn ghost small icon" href="#/address/${w.address}" title="${t('home.see_moves')}" aria-label="${t('home.see_moves')}">${icon('eye')}</a>
            <button class="ghost small icon" data-act="rename" data-address="${w.address}" title="${t('rename.title')}" aria-label="${t('rename.title')}">${icon('edit')}</button>
            <button class="ghost small icon" data-act="showKey" data-address="${w.address}" title="${t('wallets.see_key')}" aria-label="${t('wallets.see_key')}">${icon('key')}</button>
            <button class="ghost small icon" data-act="remove" data-address="${w.address}" title="${t('remove.ok')}" aria-label="${t('remove.ok')}">${icon('trash')}</button>
          </div></div></div>`; })}</div>
      ${help('help.wallets')}
      <h2>${t('wallets.add')}</h2>
      <div class="options">
        <button class="option" data-act="create">${icon('plus')}<b>${t('wallets.opt.new')}</b><small>${t(hasPhrase ? 'wallets.opt.new.help' : 'wallets.opt.new.help0')}</small></button>
        <button class="option" data-act="restore">${icon('spark')}<b>${t('wallets.opt.restore')}</b><small>${t('wallets.opt.restore.help')}</small></button>
        <button class="option" data-act="importKey">${icon('key')}<b>${t('wallets.opt.key')}</b><small>${t('wallets.opt.key.help')}</small></button>
        <button class="option" data-act="importBackup">${icon('file')}<b>${t('wallets.opt.file')}</b><small>${t('wallets.opt.file.help')}</small></button>
      </div>
      <h2>${t('seal.title')}</h2>
      <div class="card row"><div class="seal big"><span>${V.mySeal()}</span></div><span class="grow hint">${t('seal.text')}</span><button class="ghost" data-act="newSeal">${t('seal.change')}</button></div>
      <h2>${t('wallets.backup')}</h2>
      <div class="options">
        <button class="option" data-act="showPhrase">${icon('eye')}<b>${t('wallets.opt.phrase')}</b><small>${t('wallets.opt.phrase.help')}</small></button>
        <button class="option" data-act="exportBackup">${icon('down')}<b>${t('wallets.opt.export')}</b><small>${t('wallets.opt.export.help')}</small></button>
      </div>`;
  },
};

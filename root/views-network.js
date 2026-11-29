// Vistas de cómo se SOSTIENE y se GOBIERNA la red: validadores, propuestas y costes.
import * as V from './vault.js';
import { t } from './i18n.js';
import { html, raw, icon, avatar } from './ui.js';
import { rootOffer, protocolOffer, upgradeMatch, protocolPending } from './offers.js';
import { holdings } from './views-home.js';
import { node, st, sym, num, cred, amt, money, pct, plain, day, when, ago, feeHint, th, who, table, tabs, tiles, help, notFound, contacts } from './state.js';

const head = (cur) => html`<h1>${t('nav.network')}</h1><p class="lead">${th('network.lead', { node: who(st.S.node) })}</p>
  ${tabs('network', cur, [['', t('network.tab.validators')], ['gov', t('network.tab.gov')], ['mod', t('network.tab.mod')], ['costs', t('network.tab.costs')]])}`;
const showParam = (m, v) => (m.kind === 'token' ? money(v) : m.kind === 'bps' ? `${v / 100} %` : m.kind === 'pct' ? `${v} %` : num(v));

// A qué se refiere una petición de retirada, con enlace a su ficha.
const targetItem = (x) => html`<li><span class="tag">${t('mod.kind.' + x.kind)}</span> ${x.kind === 'service' ? html`<a class="mono" href="#/app/${x.id}">${x.id}</a>` : x.kind === 'tx' ? html`<a class="mono" href="#/tx/${x.id}">${x.id.slice(0, 16)}…</a>` : x.kind === 'record' ? html`<a class="mono" href="#/store/${x.id}">${x.key}</a>` : x.kind === 'store' ? html`<a class="mono" href="#/store/${x.id}">${x.id}</a>` : html`<a href="#/find/${x.id}"><b>${x.id}</b></a>`}</li>`;

// La wallet que publica el software de los nodos, o «ninguna».
const publisherName = (w) => (w ? who(w) : t('gov.publisher.none'));

// Qué se propone, en una frase.
const caseTitle = (p) => (p.kind === 'params' ? t('gov.title.params', { n: Object.keys(p.data).length })
  : p.kind === 'token' ? t('gov.title.token', { name: p.data.name, symbol: p.data.symbol })
    : p.kind === 'upgrade' ? t('gov.title.upgrade')
    : p.kind === 'publisher' ? t(p.data.wallet ? 'gov.title.publisher' : 'gov.title.publisher_none')
    : p.kind === 'protocol' ? t(p.data.cancel ? 'gov.title.protocol_cancel' : 'gov.title.protocol', { version: p.data.version })
      : t('gov.title.' + p.kind, { n: p.data.targets?.length }));

// Una propuesta o una petición de retirada: qué se pide, cómo va la votación y qué puedes hacer tú.
// "open": si se muestra desplegada (en la lista, solo las que siguen en votación).
function proposalCard(p, meta, me, myPower, { expanded = p.status === 'open', single = false } = {}) {
  const moderation = p.kind === 'hide' || p.kind === 'unhide';
  const total = p.status === 'open' ? st.S.supply.staked : p.total;
  const yes = total ? (p.yes / total) * 100 : 0;
  const no = total ? (p.no / total) * 100 : 0;
  const needs = p.kind === 'halt' ? 50 : p.kind === 'erase' || (p.kind === 'protocol' && p.data.urgent) ? 80 : 200 / 3; // la parada se activa con la mitad del stake; el borrado exige el 80 %
  const left = Math.max(0, needs - yes);
  const late = p.status === 'open' && Date.now() > p.expires;
  const votes = p.votes ?? {}; // los votos se guardan aparte de la propuesta: los carga loadVotes
  const mine = me ? votes[me] : undefined;
  const voters = Object.entries(votes);
  const nVoters = p.voters ?? voters.length;
  // Una propuesta de reglas: ¿es la versión publicada vigente, o la ha armado alguien a mano? (root/offers.js)
  // «No es la versión publicada» solo se dice de una propuesta ABIERTA, que es cuando sirve para decidir el voto. El
  // estado solo guarda la última publicación: de una propuesta ya cerrada no se puede saber si coincidió con una
  // versión anterior, así que ahí solo se enseña la coincidencia, nunca la negación.
  const found = upgradeMatch(st.S, p);
  const um = found && (found.published || p.status === 'open') ? found : null;
  const umText = um && (um.published ? t('gov.upgrade.published', { version: um.version }) : t('gov.upgrade.by_hand'));
  const umHelp = um && t(um.published ? 'gov.upgrade.published.help' : 'gov.upgrade.by_hand.help');
  const change = p.kind === 'params'
    ? html`<ul class="changes">${Object.entries(p.data).map(([k, v]) => html`<li>${t('param.' + k)}: ${p.before && meta[k] ? html`<s>${showParam(meta[k], p.before[k])}</s> → ` : ''}<b>${meta[k] ? showParam(meta[k], v) : v}</b></li>`)}</ul>`
    : p.kind === 'token' ? html`<ul class="changes"><li>${t('gov.token.name')}: ${p.before ? html`<s>${p.before.name}</s> → ` : ''}<b>${p.data.name}</b></li><li>${t('gov.token.symbol')}: ${p.before ? html`<s>${p.before.symbol}</s> → ` : ''}<b>${p.data.symbol}</b></li></ul>`
      : p.kind === 'protocol' && p.data.cancel ? html`<p class="hint">${t('gov.protocol.cancel.help', { version: p.data.version })}</p>`
      : p.kind === 'protocol' ? html`<ul class="changes"><li>${p.data.height === undefined ? t(p.data.urgent ? 'gov.protocol.change_urgent' : 'gov.protocol.change_timed', { version: p.data.version, hours: (p.data.urgent ? st.S.params.protocolUrgentHours : st.S.params.protocolHours) ?? (p.data.urgent ? 1 : 24) }) : t('gov.protocol.change', { version: p.data.version, height: num(p.data.height) })}</li>${p.data.urgent ? html`<li><span class="tag burn">${t(p.data.height === undefined ? 'gov.protocol.urgent_timed' : 'gov.protocol.urgent')}</span></li>` : ''}</ul><p class="hint">${t('gov.protocol.help')}</p>`
      : p.kind === 'publisher' ? html`<ul class="changes"><li>${t('gov.publisher.ask.wallet')}: ${p.before ? html`<s>${publisherName(p.before.wallet)}</s> → ` : ''}<b>${publisherName(p.data.wallet)}</b></li>${p.data.wallet ? html`<li>${t('software.delay')}: ${p.before ? html`<s>${t('gov.publisher.hours', { hours: p.before.delayHours })}</s> → ` : ''}<b>${t('gov.publisher.hours', { hours: p.data.delayHours })}</b></li>` : ''}</ul><p class="hint">${t(p.data.wallet ? 'gov.publisher.help' : 'gov.publisher.help_none')}</p>`
      : p.kind === 'upgrade' ? html`<ul class="changes"><li>${t('app.code')}: <code class="tiny">${p.data.codeHash}</code></li><li>${num(p.data.size)} bytes</li></ul><p class="hint relhelp">${umHelp}</p>`
        : p.kind === 'halt' || p.kind === 'halt_extend' ? html`<p class="reason">${p.data.category ? html`<span class="tag">${t('mod.cat.' + p.data.category)}</span> ` : ''}«${p.data.reason}»</p><p class="hint">${t(p.kind === 'halt' ? 'halt.card.halt' : 'halt.card.extend', { hours: st.S.params.haltHours ?? 2, extend: st.S.params.haltExtendHours ?? 24 })}</p>`
        : html`${p.kind === 'erase' ? html`<p class="hint">${t('erase.card')}</p>` : ''}<ul class="changes">${p.data.targets.map(targetItem)}</ul><p class="reason"><span class="tag">${t('mod.cat.' + p.data.category)}</span> «${p.data.reason}»</p>`;
  const waiting = p.status === 'open' && !late && myPower > 0 && mine === undefined;
  return html`<details class="card prop ${p.status} ${waiting ? 'waiting' : ''}" data-state="${p.status === 'open' ? 'open' : p.status === 'passed' ? 'passed' : 'closed'}" ${expanded ? raw('open') : ''}>
    <summary><span class="pid">#${p.id}</span><span class="ptitle"><b>${caseTitle(p)}</b><small>${th('gov.by', { who: who(p.by), date: day(p.created) })}</small></span>
      ${um ? html`<span class="tag rel ${um.published ? 'ok' : 'warn'}" data-release="${um.published ? 'match' : 'hand'}" title="${umHelp}">${umText}</span>` : ''}${waiting ? html`<span class="tag warn">${t('gov.waiting.tag')}</span>` : ''}<span class="tag ${p.status === 'passed' ? 'ok' : p.status === 'open' ? '' : 'burn'}">${t('gov.status.' + p.status)}</span></summary>
    ${change}
    <div class="bar" title="${t(p.kind === 'halt' ? 'halt.needs' : p.kind === 'erase' ? 'erase.needs' : 'gov.needs')}"><i class="yes" style="width:${yes}%"></i><i class="no" style="width:${no}%"></i><u style="left:${needs}%"></u></div>
    <div class="tally"><span><b>${yes.toFixed(1)} %</b> ${t('gov.for')}</span><span><b>${no.toFixed(1)} %</b> ${t('gov.against')}</span>
      ${p.status === 'open' ? html`<span class="grow"></span><span>${left > 0 ? t('gov.left', { pct: left.toFixed(1) }) : ''}</span><span>${late ? t('gov.late') : t('gov.until', { date: day(p.expires) })}</span>` : ''}</div>
    ${late ? html`<div class="cta"><button class="ghost small" data-act="closeCase" data-id="${p.id}">${t('mod.close')}</button><small>${t('mod.close.help')}</small></div>`
    : p.status !== 'open' ? ''
      : myPower > 0 ? html`<div class="cta votes">
          <button class="${mine === true ? 'ghost' : 'primary'}" data-act="vote" data-id="${p.id}" data-yes="1">${icon('check')} ${t(moderation ? (p.kind === 'hide' ? 'mod.vote_hide' : 'mod.vote_show') : 'gov.vote_yes')}</button>
          <button class="ghost" data-act="vote" data-id="${p.id}" data-yes="0">${t(moderation ? 'mod.vote_no' : 'gov.vote_no')}</button>
          <small>${mine === undefined ? t('gov.your_weight', { pct: pct(myPower, total) }) : t('gov.you_voted', { vote: t(mine ? 'gov.voted_yes' : 'gov.voted_no') })}</small></div>`
        : html`<p class="hint">${t('gov.only_stakers')}</p>`}
    ${nVoters ? html`<details class="who-voted" ${single ? raw('open') : ''}><summary>${t('gov.voters', { n: nVoters })}</summary><div class="voters">${single ? voters.map(([a, v]) => html`<span>${who(a)} <span class="tag ${v ? 'ok' : 'burn'}">${t(v ? 'gov.voted_yes' : 'gov.voted_no')}</span></span>`) : html`<a class="hint" href="#/network/gov/${p.id}">${t('gov.permalink')}</a>`}</div></details>` : ''}
    ${single ? '' : html`<a class="hint plink" href="#/network/gov/${p.id}">${t('gov.permalink')}</a>`}
  </details>`;
}

// La lista de propuestas: primero las que esperan tu voto; filtro por estado.
// Los votos de cada propuesta viven en registros aparte. En una lista basta saber qué votó la wallet activa en las
// que siguen abiertas; en la ficha de una propuesta se cargan todos.
async function loadVotes(list, me, full = false) {
  await Promise.all(list.map(async (p) => {
    // Descuentos pendientes de sumar a los totales (stake que bajó después de votar).
    if (p.status === 'open') { const tl = await node.get('tally:' + p.id, 'root'); if (tl) { p.yes = Math.max(0, p.yes - tl.yes); p.no = Math.max(0, p.no - tl.no); } }
    if (p.votes) return; // formato anterior: los lleva la propia propuesta
    p.votes = {};
    if (full) for (const x of await node.list(`vote:${p.id}:`, 'root', 500)) p.votes[x.key.slice(x.key.lastIndexOf(':') + 1)] = x.value.yes;
    else if (me && p.status === 'open') { const v = await node.get(`vote:${p.id}:${me}`, 'root'); if (v) p.votes[me] = v.yes; }
  }));
}

function proposalList(list, meta, me, power, empty) {
  if (!list.length) return html`<div class="card empty">${empty}</div>`;
  const count = { open: list.filter((x) => x.status === 'open').length, passed: list.filter((x) => x.status === 'passed').length };
  count.closed = list.length - count.open - count.passed;
  const start = count.open ? 'open' : '';
  const sorted = [...list].sort((a, b) => (a.status === 'open' ? 0 : 1) - (b.status === 'open' ? 0 : 1) || b.id - a.id);
  return html`<div class="chips filter" id="states">${[['open', 'gov.filter.open', count.open], ['passed', 'gov.filter.passed', count.passed], ['closed', 'gov.filter.closed', count.closed], ['', 'gov.filter.all', list.length]].map(([k, label, n]) => html`<a class="chip ${k === start ? 'on' : ''}" href="#/network" data-statefilter="${k}">${t(label)} <small>${n}</small></a>`)}</div>
    <div id="props" data-start="${start}">${sorted.map((x) => proposalCard(x, meta, me, power))}</div>
    <div class="card empty" id="noprops" hidden>${t('gov.filter.none')}</div>`;
}

export const views = {
  async network(tab = '', id) {
    const S = st.S;
    const me = st.active?.address;
    const p = S.params;

    // Una propuesta o petición concreta: #/network/gov/<nº>
    if (tab === 'gov' && id) {
      const [one, meta, acc] = await Promise.all([node.get('prop:' + Number(id), 'root'), node.get('params_meta', 'root'), me ? node.account(me) : null]);
      if (!one) return notFound();
      await loadVotes([one], me, true);
      const moderation = one.kind === 'hide' || one.kind === 'unhide';
      return html`${head(moderation ? 'mod' : 'gov')}
        <p class="hint"><a href="#/network/${moderation ? 'mod' : 'gov'}">← ${t(moderation ? 'mod.cases' : 'gov.list')}</a></p>
        ${proposalCard(one, meta, me, acc?.staked ?? 0, { expanded: true, single: true })}`;
    }
    if (tab === 'gov') {
      const [props, meta, acc, sq] = await Promise.all([node.list('prop:', 'root', 500), node.get('params_meta', 'root'), me ? node.account(me) : null, node.get('staked_sq', 'root')]);
      const list = props.map((x) => x.value).filter((x) => x.kind !== 'hide' && x.kind !== 'unhide');
      const power = acc?.staked ?? 0;
      // Stake mínimo para proponer: un porcentaje de lo que tiene un staker "típico" (ver governance.js).
      const need = S.supply.staked && (p.proposeShare ?? 10) ? Number((BigInt(p.proposeShare ?? 10) * BigInt(sq ?? '0')) / (100n * BigInt(S.supply.staked))) : 0;
      const can = power > 0 && power >= need;
      // Lo que trae el software publicado y aún no rige: reglas y web nuevas, o un protocolo que los nodos ya
      // entienden. La cartera publicadora no lo propone: lo propone, desde aquí, quien tiene stake (root/offers.js).
      const ro = rootOffer(S, list), po = protocolOffer(S, list);
      // Una versión de protocolo aprobada y aún no anotada como vigente: qué le falta exactamente (root/offers.js).
      const pend = protocolPending(S);
      const pendVars = pend ? { version: pend.version, date: when(pend.notBefore), height: num(pend.height), now: num(S.height), left: num(pend.blocksLeft) } : null;
      return html`${head('gov')}
        <div class="card tip">${icon('users')}<span>${power > 0 ? th('gov.power', { amount: amt(power), pct: pct(power, S.supply.staked) }) : t(me ? 'gov.no_power' : 'gov.no_wallet')}</span></div>
        ${pend ? html`<div class="card tip ${pend.ready ? '' : 'warn'}" id="protocol-pending" data-state="${pend.ready ? 'ready' : pend.blocksLeft ? 'blocks' : 'time'}">${icon('gear')}<span>${t(pend.ready ? 'gov.protocol.pending.ready' : pend.blocksLeft ? 'gov.protocol.pending.blocks' : 'gov.protocol.pending.time', pendVars)}</span></div>` : ''}
        ${po ? html`<div class="card" id="protocol-offer"><div class="row">${icon('gear')}<span class="grow">${t('gov.protocol_offer.text', { supported: po.supported, current: po.current })}</span>
          <button class="ghost" data-act="proposeProtocol" ${can ? '' : raw('disabled')}>${t('gov.protocol_offer.button', { version: po.version })}</button></div></div>` : ''}
        ${ro ? html`<div class="card" id="root-offer"><div class="row">${icon('up')}<span class="grow">${t('gov.release_root.text', { version: ro.version })}<br><small class="hint">${t('app.code')}: <code class="tiny">${ro.codeHash}</code>${ro.protocolFirst ? html`<br><span id="root-offer-why">${t(pend && !pend.ready && pend.version >= ro.protocolFirst ? 'gov.release_root.waiting' : 'gov.release_root.protocol_first', { version: ro.protocolFirst })}</span>` : ''}</small></span>
          <button class="ghost" data-act="proposeReleaseRoot" ${can && !ro.protocolFirst ? '' : raw('disabled')}>${t('gov.release_root.button')}</button></div></div>` : ''}
        <h2>${t('gov.list')}</h2>
        ${(await loadVotes(list, me), proposalList(list, meta, me, power, t('gov.none')))}
        <h2>${t('halt.title')}</h2>
        ${(() => {
          // La parada de emergencia: en curso, en espera obligada tras la última, o disponible.
          const h = S.halt, now = Date.now(), free = h ? h.until + (h.until - h.since) * (p.haltCooldownFactor ?? 3) : 0;
          const vars = { hours: p.haltHours ?? 2, extend: p.haltExtendHours ?? 24, factor: p.haltCooldownFactor ?? 3 };
          const state = h && h.until > now ? 'on' : h && free > now ? 'wait' : 'off';
          return html`<div class="card halt ${state}" id="halt">
            <div class="row">${icon('shield')}<span class="grow"><b>${t('halt.state.' + state)}</b><br><small class="hint">${state === 'on' ? th('halt.state.on.text', { date: when(h.until), id: html`<a href="#/network/gov/${h.case}">#${h.case}</a>` }) : state === 'wait' ? t('halt.state.wait.text', { date: when(free) }) : t('halt.state.off.text')}</small></span>
              ${state === 'off' ? html`<button class="ghost danger" data-act="proposeHalt" ${can ? '' : raw('disabled')}>${t('halt.propose')}</button>` : ''}
              ${state === 'on' && !h.extended ? html`<button class="ghost" data-act="proposeHaltExtend" ${can ? '' : raw('disabled')}>${t('halt.extend', vars)}</button>` : ''}
              ${state === 'on' && h.extended ? html`<span class="tag">${t('halt.extended')}</span>` : ''}</div>
            <ul class="list rules">${[1, 2, 3, 4].map((i) => html`<li>${t(`halt.rule${i}`, vars)}</li>`)}</ul>
          </div>`;
        })()}
        <h2>${t('gov.new')}</h2>
        <p class="hint">${need > 0 ? t(can ? 'gov.threshold.ok' : 'gov.threshold.no', { need: money(need), have: money(power), share: p.proposeShare ?? 10 }) : ''}</p>
        <div class="options ${can ? '' : 'off'}">
          <a class="option" href="#/network/costs">${icon('gear')}<b>${t('gov.new.params')}</b><small>${t('gov.new.params.help')}</small></a>
          <button class="option" data-act="proposeToken" ${can ? '' : raw('disabled')}>${icon('tag')}<b>${t('gov.new.token')}</b><small>${t('gov.new.token.help', { name: S.token.name, symbol: S.token.symbol })}</small></button>
          <button class="option" data-act="proposeErase" ${can ? '' : raw('disabled')}>${icon('shield')}<b>${t('erase.propose')}</b><small>${t('erase.rule')}</small></button>
          <button class="option" data-act="proposeUpgrade" ${can ? '' : raw('disabled')}>${icon('up')}<b>${t('gov.new.upgrade')}</b><small>${t('gov.new.upgrade.help', { n: S.root.version })}</small></button>
          <button class="option" data-act="proposePublisher" ${can ? '' : raw('disabled')}>${icon('shield')}<b>${t('gov.new.publisher')}</b><small>${t('gov.new.publisher.help', { now: S.publisher ? S.publisher.wallet.slice(0, 10) + '…' : t('gov.publisher.none') })}</small></button>
          ${pend && !pend.ready
    ? html`<button class="option" data-act="proposeProtocolCancel" ${can ? '' : raw('disabled')}>${icon('shield')}<b>${t('gov.new.protocol_cancel', { version: pend.version })}</b><small>${t(pend.blocksLeft ? 'gov.new.protocol_cancel.help' : 'gov.new.protocol_cancel.help_time', pendVars)}</small></button>`
    : html`<button class="option" data-act="proposeProtocol" ${can ? '' : raw('disabled')}>${icon('gear')}<b>${t('gov.new.protocol')}</b><small>${t('gov.new.protocol.help', { now: S.protocol?.version ?? 1, supported: S.protocol?.supported ?? 1 })}</small></button>`}
        </div>
        ${help('help.threshold')}
        <h2>${t('gov.how')}</h2>
        <div class="steps3">
          <div class="card"><span class="n">1</span><b>${t('gov.step1.title')}</b><p>${t('gov.step1.text')}</p></div>
          <div class="card"><span class="n">2</span><b>${t('gov.step2.title')}</b><p>${t('gov.step2.text')}</p></div>
          <div class="card"><span class="n">3</span><b>${t('gov.step3.title')}</b><p>${t('gov.step3.text', { days: p.voteDays })}</p></div>
        </div>
        <h2>${t('gov.root')}</h2>
        <div class="card"><dl class="kv"><dt>${t('block.network')}</dt><dd>${S.chain}</dd><dt>${t('gov.token')}</dt><dd>${S.token.name} (${S.token.symbol})</dd>
          <dt>${t('app.version')}</dt><dd>${S.root.version}</dd><dt>${t('gov.protocol')}</dt><dd>${S.protocol?.version ?? 1}${pend && !pend.ready ? html` · <span class="tag ${pend.version > S.protocol.supported ? 'burn' : ''}">${t(pend.version > S.protocol.supported ? (pend.blocksLeft ? 'gov.protocol.outdated' : 'gov.protocol.outdated_time') : (pend.blocksLeft ? 'gov.protocol.next' : 'gov.protocol.next_time'), pendVars)}</span>` : ''}</dd><dt>${t('app.code')}</dt><dd class="mono tiny">${S.root.codeHash}</dd></dl>
          <p class="hint">${t('gov.root.help')}</p></div>
        <h2>${t('software.title')}</h2>
        <div class="card" id="software"><dl class="kv"><dt>${t('software.node')}</dt><dd>${S.software ?? '—'} · ${t(S.autoUpdate ? 'software.auto_on' : 'software.auto_off')}</dd>
          <dt>${t('software.publisher')}</dt><dd>${S.publisher ? who(S.publisher.wallet) : t('software.publisher.none')}</dd>
          ${S.publisher ? html`<dt>${t('software.delay')}</dt><dd>${t('gov.publisher.hours', { hours: S.publisher.delayHours })}</dd>` : ''}
          <dt>${t('software.release')}</dt><dd>${S.release ? html`<b>${S.release.version}</b> · ${when(S.release.time)}` : t('software.release.none')}</dd>
          ${S.release ? html`<dt>${t('app.code')}</dt><dd class="mono tiny">${S.release.codeHash}</dd>` : ''}
          ${S.release?.root ? html`<dt>${t('software.root')}</dt><dd><span class="mono tiny">${S.release.root.codeHash}</span> <span class="tag ${S.release.root.codeHash === S.root.codeHash ? 'ok' : ''}">${t(S.release.root.codeHash === S.root.codeHash ? 'software.root.same' : 'software.root.new')}</span></dd>` : ''}</dl>
          <p class="hint">${t('software.help')}</p><p class="hint">${t('software.help.root')}</p></div>`;
    }

    // Retirada de contenido: lo que se ha pedido retirar, lo que se ha decidido y lo que ya no se sirve.
    if (tab === 'mod') {
      const [props, acc, gone] = await Promise.all([node.list('prop:', 'root', 500), me ? node.account(me) : null, node.api('hidden')]);
      const power = acc?.staked ?? 0;
      const cases = props.map((x) => x.value).filter((x) => x.kind === 'hide' || x.kind === 'unhide');
      const parse = (ref) => { const [kind, id, ...rest] = ref.split(':'); return { kind, id, ...(rest.length ? { key: rest.join(':') } : {}) }; };
      return html`${head('mod')}
        <div class="card tip">${icon('search')}<span><b>${t('mod.ask')}</b> ${t('mod.ask.help')}</span><a class="btn primary" href="#/find">${t('mod.ask')}</a></div>
        <h2>${t('mod.cases')}</h2>
        ${(await loadVotes(cases, me), proposalList(cases, {}, me, power, t('mod.none')))}
        <h2>${t('gov.how')}</h2>
        <div class="steps3">
          <div class="card"><span class="n">1</span><b>${t('mod.step1.title')}</b><p>${t('mod.step1.text', { deposit: money(p.reportDeposit ?? 1000000) })}</p></div>
          <div class="card"><span class="n">2</span><b>${t('mod.step2.title')}</b><p>${t('mod.step2.text', { days: p.flagDays ?? 3 })}</p></div>
          <div class="card"><span class="n">3</span><b>${t('mod.step3.title')}</b><p>${t('mod.step3.text')}</p></div>
        </div>
        <p class="hint">${t('mod.effect.name')}</p>
        ${help('help.mod')}
        <p class="hint">${th('mod.legal', { link: html`<a href="#/legal">${t('legal.title')}</a>` })}</p>
        <h2>${t('mod.hidden')}</h2>
        <p class="hint">${t('mod.hidden.help')}</p>
        ${table([t('mod.what'), t('mod.by_case'), ''], gone.voted.map((h) => { const x = parse(h.ref); return [html`<span class="tag">${t('mod.kind.' + x.kind)}</span> <code class="tiny">${x.key ?? x.id}</code>`, html`#${h.case} · ${day(h.time)}`,
    true ? html`<button class="ghost small" data-act="report" data-undo="1" data-kind="${x.kind}" data-id="${x.id}" ${x.key ? raw(`data-key="${x.key.replace(/"/g, '&quot;')}"`) : ''}>${t('mod.undo')}</button>` : '']; }), t('mod.hidden.none'))}
        ${gone.local.length ? html`<h2>${t('mod.local')}</h2><p class="hint">${t('mod.local.help')}</p>${table([t('mod.what')], gone.local.map((ref) => [html`<code class="tiny">${ref}</code>`]))}` : ''}`;
    }

    if (tab === 'costs') {
      const [meta, acc, sq] = await Promise.all([node.get('params_meta', 'root'), me ? node.account(me) : null, node.get('staked_sq', 'root')]);
      // Mismo mínimo que en Gobierno: no basta con tener algo de stake.
      const need = S.supply.staked && (p.proposeShare ?? 10) ? Number((BigInt(p.proposeShare ?? 10) * BigInt(sq ?? '0')) / (100n * BigInt(S.supply.staked))) : 0;
      const can = (acc?.staked ?? 0) > 0 && (acc?.staked ?? 0) >= need;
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
        <div class="card"><b>${t('costs.how.title')}</b><p class="hint">${t('costs.how.text', { base: money(p.baseFee), burn: p.burnPct, rest: 100 - p.burnPct })}</p>
          ${S.fees?.perKb > 0 ? html`<p class="hint" id="costs-size">${t('costs.how.size', { price: money(S.fees.perKb) })}</p>` : ''}</div>
        <div class="card tip">${icon(can ? 'users' : 'lock')}<span>${t(can ? 'costs.can' : 'costs.cannot')}</span>${can ? '' : html`<a class="btn" href="#/network/gov">${t('network.tab.gov')}</a>`}</div>
        <h2>${t('gov.new.token')}</h2>
        <div class="card row token-row">${icon('tag')}<span class="what"><b>${S.token.name} · ${S.token.symbol}</b><small>${t('gov.new.token.help', { name: S.token.name, symbol: S.token.symbol })}</small></span>
          ${can ? html`<button type="button" class="ghost small" data-act="proposeToken">${icon('edit')} ${t('costs.propose')}</button>` : ''}</div>
        <form data-form="params">
          ${Object.entries(groups).map(([g, items]) => html`<h2>${t('group.' + g)}</h2><div class="card params">${items.map(([k, m]) => html`<label class="field"><span>${t('param.' + k)}</span>${input(k, m)}<small>${t('param.' + k + '.help')} ${t('costs.default', { value: showParam(m, m.def) })}</small></label>`)}</div>`)}
          ${can ? html`<div class="cta sticky"><button class="primary">${t('costs.propose')}</button><button type="button" class="ghost" data-act="defaults">${t('costs.defaults')}</button></div>` : ''}
        </form>`;
    }

    // La página de nodos. Lo que es de cada wallet (su stake, su rendimiento, sus condiciones) está en su cartera;
    // aquí queda lo que es de la red: qué nodos hay, cuáles validan, y los botones para elegir a cuál aportar.
    const focus = tab === 'node' ? id : null; // #/network/node/<nodo>: ese nodo, el primero y resaltado
    const LOCKS_MAX = 1000;
    const [sv, misses, lockRecs] = await Promise.all([node.api('stake'), node.get('misses', 'root'), node.list('locks:', 'root', LOCKS_MAX)]);
    const all = sv.validators;
    // Aviso de nodo que no rinde: lleva idleBlocks bloques seguidos sin figurar entre las firmas, durante idleHours.
    const idle = (n) => { const m = (misses ?? {})[n]; return m && m.n >= (p.idleBlocks ?? 20) && Date.now() - m.since >= (p.idleHours ?? 2) * 3600000 ? m : null; };
    const backers = {};
    for (const [n, each] of Object.entries(sv.stakers)) backers[n] = Object.entries(each).sort((a, b) => b[1] - a[1]); // quién aportó el stake de cada nodo
    // Dato para quien audita la red: cuánto hay sujeto a condiciones entre todas las wallets, y cuánto de eso está en stake.
    let lockedAll = 0, lockedStaked = 0;
    for (const { value: l } of lockRecs) { const s = Object.values(l?.at ?? {}).reduce((a, b) => a + b, 0); lockedStaked += s; lockedAll += (l?.bal ?? 0) + (l?.unbonding ?? 0) + s; }
    return html`${head('')}
      <div class="card sentence"><span class="ic">${icon('check')}</span><span>${t('network.ok', { n: num(S.validators.length), when: ago(S.time) })} <a href="#/about">${t('network.join')}</a></span></div>
      ${tiles([[t('validators.count'), num(S.validators.length)], [t('supply.staked'), amt(S.supply.staked)], [t('validators.yield'), `${p.rewardBps / 100} %`], [t('validators.min'), amt(p.minStake)]])}
      <div class="card"><b>${t('validators.what.title')}</b><p class="hint">${t('validators.what.text', { rate: p.rewardBps / 100, rest: 100 - p.burnPct })}</p></div>
      ${help('help.stake')}
      ${lockedAll > 0 ? html`<div class="card" id="netlocks"><b>${t('network.locked.title')}</b><p class="hint">${t('network.locked', { total: money(lockedAll), staked: money(lockedStaked), wallets: num(lockRecs.length) })}${lockRecs.length >= LOCKS_MAX ? ' ' + t('network.locked.limit', { n: num(LOCKS_MAX) }) : ''}</p></div>` : ''}
      ${me ? html`<p class="hint" id="yours">${th('network.yours', { link: html`<a href="#/">${t('network.yours.link')}</a>` })}</p>` : ''}
      <h2>${t('validators.nodes')}</h2>
      <p class="hint">${t('stake.nodes.help')}</p>
      <div class="nodes">${Object.entries(all).sort((a, b) => (b[0] === focus) - (a[0] === focus) || b[1] - a[1]).map(([n, s]) => { const own = (backers[n] ?? []).find(([staker]) => staker === me)?.[1] ?? 0; const out = idle(n); const active = s >= p.minStake; return html`<div class="card vnode ${out && own ? 'warn' : ''} ${n === focus ? 'focus' : ''}">
        <div class="row">${who(n)}${n === S.node ? html`<span class="tag">${t('validators.this')}</span>` : ''}<span class="grow"></span>${out ? html`<span class="tag burn">${t('validators.idle')}</span>` : active ? html`<span class="tag ok">${t('validators.active')}</span>` : html`<span class="tag">${t('validators.short')}</span>`}</div>
        <div class="facts3 fixed"><div><small>${t('col.stake')}</small><b>${cred(s)} <small>${sym()}</small></b></div><div><small>${t('validators.weight')}</small><b>${active ? pct(s, S.totalStake) : '—'}</b></div><div><small>${t('stake.yours_here')}</small><b>${own ? html`${cred(own)} <small>${sym()}</small>` : '—'}</b></div></div>
        ${out ? html`<small class="hint neg">${t(own ? 'validators.idle.yours' : 'validators.idle.help', { n: num(out.n), date: day(out.since) })}</small>` : ''}
        ${active ? '' : html`<div class="meter" title="${t('validators.min')}"><i style="width:${Math.min(100, (s / p.minStake) * 100)}%"></i></div><small class="hint">${t('stake.missing', { amount: money(p.minStake - s) })}</small>`}
        <details><summary>${t('stake.backers', { n: (backers[n] ?? []).length })}</summary><div class="people">${(backers[n] ?? []).map(([staker, v]) => html`<span>${who(staker)} <small>${cred(v)}</small></span>`)}</div></details>
        <div class="cta"><button class="primary small" data-act="stakeAdd" data-node="${n}">${icon('plus')} ${t('stake.add.ok')}</button>${own ? html`<button class="ghost small" data-act="stakeOut" data-node="${n}" data-mine="${own}">${t('validators.unstake')}</button>` : ''}${own ? html`<button class="${out ? 'primary' : 'ghost'} small" data-act="restake" data-node="${n}" data-mine="${own}">${t('validators.restake')}</button>` : ''}</div>
      </div>`; })}</div>
      <p class="hint">${t('validators.backers.help')} <a href="#/ledger/moves">${t('ledger.tab.moves')}</a> · <a href="#/network" data-act="stakeAdd">${t('stake.other_node')}</a></p>
      <p class="hint">${t('validators.form.help', { days: p.unstakeDays ?? 3, pct: p.slashPct ?? 5 })}</p>
      <h2>${t('validators.add')}</h2>
      <div class="card"><p class="hint">${t('validators.add.1')}</p><pre>webchain join ${location.origin}\nwebchain start</pre><p class="hint">${t('validators.add.2')}</p></div>`;
  },

  // Los contactos: nombres puestos a direcciones ajenas. Solo viven en este navegador; aquí se ven, se cambian y se copian.
  async contacts() {
    const list = Object.entries(contacts()).sort((a, b) => a[1].localeCompare(b[1]));
    return html`
      <div class="head"><div><h1>${t('contacts.title')}</h1><p class="lead">${t('contacts.lead')}</p></div><button class="primary" data-act="contactAdd">${icon('plus')} ${t('contacts.add')}</button></div>
      <div class="card tip">${icon('shield')}<span>${t('contacts.local')}</span></div>
      <div id="contacts">${table([t('common.name'), t('contacts.address'), ''], list.map(([a, label]) => [
        html`<a class="person" href="#/address/${a}">${avatar(a)}<span>${label}</span></a>`,
        html`<button class="addrline" data-act="copy" data-value="${a}" data-what="${t('common.address_copied')}" title="${t('common.copy_address')}"><code>${a.slice(0, 12)}…${a.slice(-6)}</code>${icon('copy')}</button>`,
        html`<span class="tools"><button class="ghost small icon" data-act="contactEdit" data-address="${a}" title="${t('contacts.edit')}" aria-label="${t('contacts.edit')}">${icon('edit')}</button><button class="ghost small icon" data-act="uncontact" data-address="${a}" title="${t('contact.remove')}" aria-label="${t('contact.remove')}">${icon('trash')}</button></span>`,
      ]), t('contacts.empty'))}</div>
      <h2>${t('wallets.backup')}</h2>
      <div class="options">
        ${list.length ? html`<button class="option" data-act="contactsExport">${icon('down')}<b>${t('contacts.export')}</b><small>${t('contacts.export.help')}</small></button>` : ''}
        <button class="option" data-act="contactsImport">${icon('file')}<b>${t('contacts.import')}</b><small>${t('contacts.import.help')}</small></button>
      </div>`;
  },

  async wallets(part) {
    const list = V.wallets();
    if (!list.length) { location.hash = '#/'; return html``; }
    const S = st.S;
    const accounts = await Promise.all(list.map((w) => node.account(w.address)));
    const hasPhrase = list.some((w) => w.origin === 'frase');
    const hasLedger = list.some((w) => w.origin === 'ledger');
    const on = st.active ? list.findIndex((w) => w.address === st.active.address) : -1;
    const mine = on >= 0 ? await holdings(st.active.address, accounts[on]) : null; // el desglose de la wallet en uso
    return html`
      <div class="head"><div><h1>${t('wallets.title')}</h1><p class="lead">${t('wallets.lead')}</p></div>${st.active ? html`<button class="ghost" data-act="lock">${icon('lock')} ${t('wallets.lock')}</button>` : ''}</div>
      <div class="wallets">${list.map((w, i) => { const on = st.active?.address === w.address; return html`<div class="card wallet ${on ? 'on' : ''}" data-wallet="${w.address}">
        <div class="person">${avatar(w.address, 'lg')}<span><b>${w.label}</b><small>${w.origin === 'frase' ? t('wallets.from_phrase', { n: w.index + 1 }) : w.origin === 'ledger' ? t('hw.wallets.from', { n: w.index + 1 }) : t('wallets.from_key')}</small></span>${w.origin === 'ledger' ? html`<span class="tag hw">${icon('ledger')} Ledger</span>` : ''}${on ? html`<span class="tag ok">${t('wallets.in_use')}</span>` : ''}</div>
        <div class="big">${cred(accounts[i].balance)} <small>${sym()}</small></div>
        ${accounts[i].staked ? html`<small>${t('wallets.staked', { amount: money(accounts[i].staked) })}</small>` : ''}
        <button class="addrline" data-act="copy" data-value="${w.address}" data-what="${t('common.address_copied')}" title="${t('common.copy_address')}"><code>${w.address.slice(0, 12)}…${w.address.slice(-6)}</code>${icon('copy')}</button>
        <div class="wactions">
          <div class="main">${on ? html`<button class="primary small" data-act="send">${icon('send')} ${t('common.send')}</button><button class="ghost small" data-act="receive">${icon('receive')} ${t('common.receive')}</button>` : html`<button class="primary small" data-act="use" data-address="${w.address}">${t('wallets.enter')}</button>`}</div>
          <div class="tools">
            <a class="btn ghost small icon" href="#/address/${w.address}" title="${t('home.see_moves')}" aria-label="${t('home.see_moves')}">${icon('eye')}</a>
            <button class="ghost small icon" data-act="rename" data-address="${w.address}" title="${t('rename.title')}" aria-label="${t('rename.title')}">${icon('edit')}</button>
            ${w.origin === 'ledger' ? html`<button class="ghost small icon" data-act="ledgerCheck" data-address="${w.address}" title="${t('hw.check.title')}" aria-label="${t('hw.check.title')}">${icon('ledger')}</button>`
              : html`<button class="ghost small icon" data-act="showKey" data-address="${w.address}" title="${t('wallets.see_key')}" aria-label="${t('wallets.see_key')}">${icon('key')}</button>`}
            <button class="ghost small icon" data-act="remove" data-address="${w.address}" title="${t('remove.ok')}" aria-label="${t('remove.ok')}">${icon('trash')}</button>
          </div></div></div>`; })}</div>
      ${mine?.card ? html`<h2 id="detail" ${part === 'detail' ? raw('data-land') : ''}>${t('wallets.detail', { label: st.active.label })}</h2>
      <p class="hint" id="summary">${t('hold.summary2', { total: money(mine.total), free: money(accounts[on].balance) })}</p>${mine.card}` : ''}
      ${help('help.wallets')}
      <h2>${t('wallets.add')}</h2>
      <div class="options">
        <button class="option" data-act="create">${icon('plus')}<b>${t('wallets.opt.new')}</b><small>${t(hasPhrase ? 'wallets.opt.new.help' : 'wallets.opt.new.help0')}</small></button>
        <button class="option" data-act="restore">${icon('spark')}<b>${t('wallets.opt.restore')}</b><small>${t('wallets.opt.restore.help')}</small></button>
        <button class="option" data-act="importKey">${icon('key')}<b>${t('wallets.opt.key')}</b><small>${t('wallets.opt.key.help')}</small></button>
        <button class="option" data-act="importBackup">${icon('file')}<b>${t('wallets.opt.file')}</b><small>${t('wallets.opt.file.help')}</small></button>
        <button class="option" data-act="ledgerSetup">${icon('ledger')}<b>${t('hw.opt.use')}</b><small>${t('hw.opt.use.help')}</small></button>
        ${hasLedger ? html`<button class="option" data-act="ledgerAdd">${icon('plus')}<b>${t('hw.opt.more')}</b><small>${t('hw.opt.more.help')}</small></button>` : ''}
      </div>
      <h2>${t('contacts.title')}</h2>
      <div class="options"><a class="option" href="#/contacts">${icon('users')}<b>${t('contacts.title')}</b><small>${t('contacts.open.help', { n: Object.keys(contacts()).length })}</small></a></div>
      <h2>${t('seal.title')}</h2>
      <div class="card row"><div class="seal big"><span>${V.mySeal()}</span></div><span class="grow hint">${t('seal.text')}</span><button class="ghost" data-act="newSeal">${t('seal.change')}</button></div>
      <h2>${t('wallets.backup')}</h2>
      <div class="options">
        <button class="option" data-act="showPhrase">${icon('eye')}<b>${t('wallets.opt.phrase')}</b><small>${t('wallets.opt.phrase.help')}</small></button>
        <button class="option" data-act="exportBackup">${icon('down')}<b>${t('wallets.opt.export')}</b><small>${t('wallets.opt.export.help')}</small></button>
      </div>`;
  },
};

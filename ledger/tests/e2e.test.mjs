// End-to-end tests of the Webchain Ledger app, run against the Speculos emulator (see ../test.sh).
//
// Expected values are computed with webchain's own code: addresses with root/hd.js + src/client.js (what the web
// wallet does with a recovery phrase), signatures checked with verifyTx of src/crypto.js (what a node does).
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import * as hd from '../../root/hd.js';
import { walletFromSecret } from '../../src/client.js';
import { canonical, verifyTx } from '../../src/crypto.js';
import * as ledger from '../lib/webchain-ledger.mjs';

const SPECULOS = process.env.SPECULOS_URL ?? 'http://127.0.0.1:20200';
// The recovery phrase the emulator is started with (Speculos' public default; never use it for real funds).
const MNEMONIC = process.env.SPECULOS_SEED
  ?? 'glory promote mansion idle axis finger extra february uncover one trip resource lawn turtle enact monster seven myth punch hobby comfort wild raise skin';
const CHAIN = 'webchain-e2e001';
const OTHER = 'w' + '2'.repeat(64);
const NODE = 'w' + '3'.repeat(64);
const APP = 's0123456789abcdef01234567';
// The screen shown before a field whose free text is displayed simplified (SIMPLIFIED_NOTICE in src/tx.rs).
const SIMPLIFIED = ['Simplified', 'Free text below is shown without accents, with ? where a symbol cannot be drawn. You sign the original text.'];
// The screen shown before the data of a proposal whose token name or record keys are displayed with escapes (ESCAPED_NOTICE).
const ESCAPED = ['Escaped', 'Below, each character the screen cannot draw is shown as its exact code, \\uXXXX.'];
// A string as the device displays it when it must be exact: JSON, with \uXXXX for what is not printable ASCII.
const escaped = (text) => JSON.stringify(text).replace(/[\u007f-\uffff]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
const strip = (x) => x.replace(/ /g, ''); // spaces at the edge of a line are not rendered

const t = ledger.speculosTransport(SPECULOS);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const HOME = /app is ready/;

/** Address of account n as the web wallet derives it from the phrase. */
const webAddress = async (n) => (await walletFromSecret(await hd.accountSecret(MNEMONIC, n))).address;

/** The screen once it has stopped changing. */
async function stableScreen() {
  let prev = await t.screen();
  for (let i = 0; i < 100; i++) {
    await sleep(40);
    const cur = await t.screen();
    if (cur === prev && cur !== '') return cur;
    prev = cur;
  }
  throw new Error('screen never settled');
}
async function waitFor(predicate, what) {
  for (let i = 0; i < 150; i++) {
    const s = await stableScreen();
    if (predicate(s)) return s;
    await sleep(40);
  }
  throw new Error('timeout waiting for ' + what + '; screen: ' + JSON.stringify(await t.screen()));
}
const pressAndWait = async (button, prev) => { await t.press(button); return waitFor((s) => s !== prev, 'next screen'); };

/**
 * Walks a review on the device and returns what was displayed, as [name, value] pairs (values spread over several
 * pages are joined). Ends by approving (both buttons on the "Sign"/"Confirm" screen) or rejecting.
 */
async function walkReview({ approve = true, blind = false, first = /^Review operation/, last = /^Sign operation/, reject = /^Reject/, titles = null } = {}) {
  let s = await waitFor((x) => !HOME.test(x), 'the review to start');
  if (blind) {
    assert.match(s, /^Blind signing ahead/, 'a blind-signing warning comes first');
    s = await pressAndWait('both', s); // "To accept risk, press both buttons"
  }
  assert.match(s, first);
  const fields = [];
  for (let i = 0; i < 2000; i++) {
    s = await pressAndWait('right', s);
    if (last.test(s)) break;
    const [title, ...lines] = s.split('\n');
    titles?.push(title); // exactly as displayed, for the tests that check them
    const name = title.replace(/ \(\d+\/\d+\)$/, '');
    const value = lines.join('');
    const prev = fields[fields.length - 1];
    // A page other than the first one continues the previous field. Its title is not compared: when it does not
    // fit, the device shortens it differently from one page to the next.
    if (prev && /\(\d+\/\d+\)$/.test(title) && !/\(1\/\d+\)$/.test(title)) prev[1] += value;
    else fields.push([name, value]);
  }
  assert.match(s, last);
  if (!approve) {
    s = await pressAndWait('right', s);
    assert.match(s, reject);
  }
  await t.press('both');
  await waitFor((x) => HOME.test(x), 'the home screen');
  return fields;
}

/** Sends `message` for signature with account `account` and walks the review; returns { sig, fields } or throws. */
async function signOnDevice(account, message, opts) {
  const pending = ledger.signMessage(t, account, message);
  pending.catch(() => {}); // handled below
  const fields = await walkReview(opts);
  return { sig: await pending, fields };
}

/** Builds an operation of account 0, has the device sign it, and checks the signature as a node would. */
async function signAndVerify(tx, opts) {
  const from = await webAddress(0);
  const full = { service: tx.service, method: tx.method, args: tx.args, from, nonce: tx.nonce, ...(tx.value ? { value: tx.value } : {}) };
  // The message is produced by webchain's own canonical(); the library must produce the same bytes.
  const message = Buffer.from(canonical({ chain: CHAIN, ...full, value: full.value }));
  assert.deepEqual(Buffer.from(ledger.txMessage(CHAIN, full)), message);
  const { sig, fields } = await signOnDevice(0, message, opts);
  assert.equal(sig.length, 64);
  const signed = { ...full, sig: Buffer.from(sig).toString('hex') };
  assert.equal(verifyTx(CHAIN, signed), true, 'verifyTx accepts the device signature');
  assert.equal(verifyTx(CHAIN, { ...signed, nonce: signed.nonce + 1 }), false, 'and it covers the whole operation');
  return { fields, message, signed };
}

const swOf = async (promise) => { try { await promise; return 0x9000; } catch (e) { if (e instanceof ledger.DeviceError) return e.sw; throw e; } };
const raw = async (bytes) => { const out = await t.exchange(Uint8Array.from(bytes)); return (out[out.length - 2] << 8) | out[out.length - 1]; };
const hexSw = (sw) => '0x' + sw.toString(16);
/** Canonical body of an operation of `from`, as text, for tests that then break it on purpose. */
const body = (from, extra = {}) => canonical({ chain: CHAIN, service: 'root', method: 'transfer', args: { to: OTHER, amount: 1000000 }, from, nonce: 1, ...extra });
const expectNoSignature = async (account, text, sw) => {
  const message = typeof text === 'string' ? Buffer.from(text) : text;
  assert.equal(hexSw(await swOf(ledger.signMessage(t, account, message))), hexSw(sw));
  assert.match(await stableScreen(), HOME, 'nothing was shown for approval');
};

test('the emulator is on the home screen', async () => {
  await waitFor((s) => HOME.test(s), 'the home screen');
});

test('GET_VERSION', async () => {
  assert.equal(await ledger.getVersion(t), '0.1.5');
});

test('GET_ADDRESS gives the same addresses as the web wallet (root/hd.js) for accounts 0, 1 and 5', async () => {
  const seen = new Set();
  for (const n of [0, 1, 5]) {
    const expected = await webAddress(n);
    const { address, publicKey } = await ledger.getAddress(t, n);
    assert.equal(address, expected, `account ${n}`);
    assert.equal(publicKey.length, 32);
    seen.add(address);
    console.log(`  account ${n}: ${address}`);
  }
  assert.equal(seen.size, 3);
});

test('GET_ADDRESS with display shows the full address and returns it once confirmed', async () => {
  const expected = await webAddress(1);
  const pending = ledger.getAddress(t, 1, { display: true });
  const fields = await walkReview({ first: /^Verify Webchain\s*address/, last: /^Confirm/ });
  assert.deepEqual(fields, [['Address', expected]]);
  assert.equal((await pending).address, expected);
});

test('GET_ADDRESS with display, rejected by the user: 0x6985', async () => {
  const pending = swOf(ledger.getAddress(t, 0, { display: true }));
  await walkReview({ approve: false, first: /^Verify Webchain\s*address/, last: /^Confirm/, reject: /^Cancel|^Reject/ });
  assert.equal(hexSw(await pending), '0x6985');
});

test('SIGN a transfer: destination and amount are displayed, signature verifies', async () => {
  const { fields } = await signAndVerify({ service: 'root', method: 'transfer', args: { to: OTHER, amount: 12500000 }, nonce: 1 });
  assert.deepEqual(fields, [['Network', CHAIN], ['Operation', 'Send'], ['To', OTHER], ['Amount', '12.5'], ['Nonce', '1']]);
});

test('SIGN a grant with a staking condition', async () => {
  const { fields } = await signAndVerify({ service: 'root', method: 'grant', args: { to: OTHER, amount: 250000000, days: 30, stake: true, node: NODE }, nonce: 2 });
  assert.deepEqual(fields, [
    ['Network', CHAIN], ['Operation', 'Grant with lock'], ['To', OTHER], ['Amount', '250'], ['Locked days', '30'],
    ['Condition', 'must stay staked on ' + NODE], ['Nonce', '2'],
  ]);
});

test('SIGN a grant without staking condition', async () => {
  const { fields } = await signAndVerify({ service: 'root', method: 'grant', args: { to: OTHER, amount: 100000001, days: 365 }, nonce: 3 });
  assert.deepEqual(fields.slice(3, 6), [['Amount', '100.000001'], ['Locked days', '365'], ['Condition', 'non-transferable']]);
});

test('SIGN a vote', async () => {
  const { fields } = await signAndVerify({ service: 'root', method: 'vote', args: { id: 12, yes: false }, nonce: 4 });
  assert.deepEqual(fields, [['Network', CHAIN], ['Operation', 'Vote'], ['Proposal', '12'], ['Vote', 'No'], ['Nonce', '4']]);
});

test('SIGN a stake', async () => {
  const { fields } = await signAndVerify({ service: 'root', method: 'stake', args: { node: NODE, amount: 5000000000 }, nonce: 5 });
  assert.deepEqual(fields, [['Network', CHAIN], ['Operation', 'Stake'], ['Node', NODE], ['Amount', '5000'], ['Nonce', '5']]);
});

test('SIGN a third-party app operation with an attached payment: service, method, payment and raw arguments', async () => {
  const args = { item: 'sword', qty: 2 };
  const { fields } = await signAndVerify({ service: APP, method: 'buy', args, value: 3250000, nonce: 6 });
  assert.deepEqual(fields, [['Network', CHAIN], ['Service', APP], ['Method', 'buy'], ['PAYMENT', '3.25'], ['Args (raw)', canonical(args)], ['Nonce', '6']]);
});

test('SIGN rejected by the user: 0x6985 and no signature', async () => {
  const message = Buffer.from(body(await webAddress(0)));
  const pending = swOf(ledger.signMessage(t, 0, message));
  const fields = await walkReview({ approve: false });
  assert.equal(fields[1][1], 'Send');
  assert.equal(hexSw(await pending), '0x6985');
});

test('SIGN with a `from` that is not the signing account: 0x6A80, nothing shown', async () => {
  const [a0, a1] = [await webAddress(0), await webAddress(1)];
  await expectNoSignature(0, body(OTHER), 0x6a80); // somebody else's address
  await expectNoSignature(0, body(a1), 0x6a80); // another account of the same device
  await expectNoSignature(1, body(a0), 0x6a80);
  await expectNoSignature(0, body(a0.toUpperCase().replace('W', 'w')), 0x6a80);
});

test('SIGN of JSON that is not exactly canonical: 0x6A80, nothing shown', async () => {
  const from = await webAddress(0);
  const good = body(from);
  const cases = {
    'space after a colon': good.replace('"nonce":1', '"nonce": 1'),
    'trailing newline': good + '\n',
    'leading space': ' ' + good,
    'keys out of order': `{"chain":"${CHAIN}","args":{"amount":1000000,"to":"${OTHER}"},"from":"${from}","method":"transfer","nonce":1,"service":"root"}`,
    'nested keys out of order': good.replace(`"amount":1000000,"to":"${OTHER}"`, `"to":"${OTHER}","amount":1000000`),
    'duplicate key': good.replace('"nonce":1', '"nonce":1,"nonce":1'),
    'duplicate key with another value': good.replace('"method":"transfer"', '"method":"transfer","method":"withdraw"'),
    'duplicate nested key': good.replace('"amount":1000000', '"amount":1,"amount":1000000'),
    'escaped character that needs no escape': good.replace('"method":"transfer"', '"method":"tr\\u0061nsfer"'),
    'number with exponent': good.replace('"amount":1000000', '"amount":1e6'),
    'number with fraction': good.replace('"amount":1000000', '"amount":1000000.0'),
    'truncated': good.slice(0, -1),
    'trailing garbage': good + '{}',
    'unknown top-level field': good.replace('"nonce":1', '"memo":"x","nonce":1'),
    'missing nonce': good.replace('"nonce":1,', ''),
    'not JSON': 'hello',
    'empty message': '',
    'invalid UTF-8': Buffer.concat([Buffer.from(good.slice(0, 20)), Buffer.from([0xff]), Buffer.from(good.slice(20))]),
    'nesting too deep': good.replace('"amount":1000000', '"amount":' + '['.repeat(40) + ']'.repeat(40)),
  };
  for (const [name, text] of Object.entries(cases)) {
    if (typeof text === 'string' && name !== 'truncated' && name !== 'not JSON' && name !== 'empty message' && name !== 'trailing garbage' && !/space|newline/.test(name)) {
      assert.doesNotThrow(() => JSON.parse(text), name + ' is still valid JSON, only not canonical');
    }
    assert.equal(hexSw(await swOf(ledger.signMessage(t, 0, typeof text === 'string' ? Buffer.from(text) : text))), '0x6a80', name);
  }
  assert.match(await stableScreen(), HOME);
  // The untouched message is accepted (and rejected by hand here), so the cases above failed for their own reason.
  const pending = swOf(ledger.signMessage(t, 0, Buffer.from(good)));
  await walkReview({ approve: false });
  assert.equal(hexSw(await pending), '0x6985');
});

test('SIGN of a message longer than the maximum: 0x6700, and the rest of it is refused', async () => {
  const from = await webAddress(0);
  const fit = (len) => { // a valid operation whose canonical form is exactly `len` bytes
    const base = canonical({ chain: CHAIN, service: APP, method: 'post', args: { text: '' }, from, nonce: 9 }).length;
    return canonical({ chain: CHAIN, service: APP, method: 'post', args: { text: 'x'.repeat(len - base) }, from, nonce: 9 });
  };
  const tooLong = fit(ledger.MAX_MESSAGE_LEN + 1);
  assert.equal(Buffer.byteLength(tooLong), ledger.MAX_MESSAGE_LEN + 1);
  await expectNoSignature(0, tooLong, 0x6700);
  // The flow is dead: a further chunk is not appended to anything.
  assert.equal(hexSw(await raw([0xe0, 0x03, 0x80, 0x00, 0x01, 0x7d])), '0xb007');
  await expectNoSignature(0, fit(ledger.MAX_MESSAGE_LEN + 5000), 0x6700);
});

test('SIGN of a message sent in several chunks (more than 255 bytes)', async () => {
  const args = { note: 'Webchain e2e. '.repeat(40).trim(), tags: ['a', 'b', { deep: [1, 2, 3] }], n: -5, ok: null };
  const { fields, message } = await signAndVerify({ service: APP, method: 'post', args, nonce: 7 });
  assert.ok(message.length > 255 * 2, `message of ${message.length} bytes`);
  // Long values are shown in numbered parts: joined, they are the complete raw arguments.
  const parts = fields.filter(([name]) => name.endsWith('Args (raw)'));
  assert.ok(parts.length > 1);
  assert.equal(parts.map(([, v]) => v).join(''), canonical(args));
  // Each part is titled with its number first: "1/3 Args (raw)".
  assert.deepEqual(parts.map(([name]) => name), parts.map((_, i) => `${i + 1}/${parts.length} Args (raw)`));
  console.log(`  ${message.length} bytes, ${Math.ceil((message.length + 4) / 255)} APDUs, arguments shown in ${parts.length} parts`);
});

test('SIGN of the longest message accepted (blind: it holds non-ASCII text)', async () => {
  const from = await webAddress(0);
  const mk = (n) => ({ service: APP, method: 'post', args: { text: 'ñ' + 'x'.repeat(n) }, nonce: 8 });
  const base = Buffer.byteLength(canonical({ chain: CHAIN, ...mk(0), from }));
  const tx = mk(ledger.MAX_MESSAGE_LEN - base);
  const { fields, message } = await signAndVerify(tx, { blind: true });
  assert.equal(message.length, ledger.MAX_MESSAGE_LEN);
  const digest = crypto.createHash('sha256').update(message).digest('hex');
  assert.deepEqual(fields, [
    ['Network', CHAIN], ['Service', APP], ['Method', 'post'], ['Args (raw)', '(cannot be displayed)'], ['Nonce', '8'], ['SHA-256', digest],
  ]);
  console.log(`  ${message.length} bytes signed`);
});

test('SIGN of a long message in 17 parts: every screen title starts with the number of its part, even when the device shortens it', async () => {
  // Attack round 15A, H5: "Args (raw) 2/17 (2/5)" did not fit and was displayed "Args (r.../17 (2/5)".
  const args = { memo: 'Gracias por tu compra. '.repeat(170), n: 1 };
  const raw = canonical(args);
  const count = Math.ceil(raw.length / 240);
  assert.equal(count, 17);
  const titles = [];
  const { fields } = await signAndVerify({ service: APP, method: 'post', args, nonce: 14 }, { titles });
  const shown = titles.filter((x) => !/^(Network|Service|Method|Nonce)$/.test(x));
  assert.ok(shown.length > count, `${shown.length} screens for ${count} parts`);
  // Screens come in order: part 1 (all its pages), part 2... and each title says which part it belongs to.
  let part = 0;
  for (const title of shown) {
    const m = /^(\d+)\/17 /.exec(title);
    assert.ok(m, `title without its part number: ${JSON.stringify(title)}`);
    // The device adds "(page/pages)" when a part takes several pages; a part starts at its first page.
    const page = / \((\d+)\/\d+\)$/.exec(title);
    if (!page || page[1] === '1') part += 1;
    assert.equal(Number(m[1]), part, `screens out of order at ${JSON.stringify(title)}`);
  }
  assert.equal(part, count);
  // Nothing is lost: the text read from the screens is the signed one (spaces at line edges are not rendered).
  const strip = (x) => x.replace(/ /g, '');
  assert.equal(strip(fields.slice(3, -1).map(([, v]) => v).join('')), strip(raw));
  console.log(`  titles as displayed: ${JSON.stringify(shown.slice(0, 2))} … ${JSON.stringify(shown.at(-1))}`);
});

test('a root operation holding non-ASCII text anywhere but in free text is refused, not simplified and not signed blind: 0x6A80, nothing shown', async () => {
  const from = await webAddress(0);
  const op = (method, args, extra = {}) => canonical({ chain: CHAIN, service: 'root', method, args, from, nonce: 10, ...extra });
  await expectNoSignature(0, op('name_rent', { name: 'cançó', days: 30 }), 0x6a80);
  await expectNoSignature(0, op('name_rent', { name: 'p\u0430ypal', days: 30 }), 0x6a80); // homograph: Cyrillic "а"
  await expectNoSignature(0, op('name_point', { name: 'p\u0430ypal', target: null }), 0x6a80);
  await expectNoSignature(0, op('domain_rent', { domain: 'ex\u0430mple.org', days: 30 }), 0x6a80);
  await expectNoSignature(0, op('domain_point', { domain: 'año.example', target: null }), 0x6a80);
  await expectNoSignature(0, op('transfer', { to: '\uff57' + OTHER.slice(1), amount: 1 }), 0x6a80); // fullwidth "w"
  await expectNoSignature(0, op('deploy', { codeHash: 'ab12', size: 1, service: 'señal' }), 0x6a80);
  await expectNoSignature(0, op('store_create', { services: ['sé'] }), 0x6a80);
  await expectNoSignature(0, op('propose', { kind: 'params', data: { text: '€' } }), 0x6a80);
  await expectNoSignature(0, op('propose', { kind: 'token', data: { name: 'Centimo', symbol: 'CÉN' } }), 0x6a80);
  // Free text in the data of a proposal is exactly: reason; name for a token; the key of each target to hide, unhide or erase.
  await expectNoSignature(0, op('propose', { kind: 'params', data: { name: 'Céntimo' } }), 0x6a80);
  await expectNoSignature(0, op('propose', { kind: 'halt', data: { targets: [{ kind: 'record', id: 'd' + '0'.repeat(24), key: 'ñ' }] } }), 0x6a80);
  await expectNoSignature(0, op('propose', { kind: 'hide', data: { targets: [{ kind: 'name', id: 'cançó' }] } }), 0x6a80);
  await expectNoSignature(0, op('propose', { kind: 'hide', data: { targets: [[{ kind: 'record', id: 'd' + '0'.repeat(24), key: 'ñ' }]] } }), 0x6a80);
  await expectNoSignature(0, op('propose', { kind: 'hide', data: { key: 'ñ' } }), 0x6a80);
  await expectNoSignature(0, op('propose', { kind: 'halt', data: { category: 'oth\u0435r', reason: 'x' } }), 0x6a80);
  await expectNoSignature(0, op('propose', { kind: 'hide', data: { targets: [{ reason: 'é' }] } }), 0x6a80); // "reason" is free at the top level only
  await expectNoSignature(0, op('withdraw', {}, { chain: 'red-ñ' }), 0x6a80);
  // A null target would be displayed "None" while the rules keep the target of a rental in force.
  await expectNoSignature(0, op('domain_rent', { domain: 'example.org', days: 30, target: null }), 0x6a80);
});

test('a node statement with accents, an emoji and line breaks is signed: shown simplified after a "Simplified" screen that says so, and the signature is over the original text', async () => {
  const text = 'Declaración del nodo: operamos desde Barcelona — 100 % renovable.\n¿Dudas? Escríbenos, «sin compromiso» 😀\tAño 2026.';
  const titles = [];
  const { fields, message, signed } = await signAndVerify({ service: 'root', method: 'statement', args: { text, part: 1, parts: 2 }, nonce: 10 }, { titles });
  // What was signed is the original text, byte for byte (signAndVerify checked the signature over `message`).
  assert.ok(message.includes(Buffer.from('Declaración del nodo')) && message.includes(Buffer.from('😀')) && message.includes(Buffer.from('\\n')));
  assert.equal(signed.args.text, text);
  const simplified = 'Declaracion del nodo: operamos desde Barcelona - 100 % renovable. ?Dudas? Escribenos, "sin compromiso" ? Ano 2026.';
  assert.deepEqual(fields.map(([k, v]) => [k, strip(v)]), [
    ['Network', CHAIN], ['Operation', 'Nodestatement'], [SIMPLIFIED[0], strip(SIMPLIFIED[1])], ['Text', strip(simplified)], ['Part', '1'], ['Of parts', '2'], ['Nonce', '10'],
  ]);
  // No title was shortened by the device: the notice and the text are displayed under their whole titles.
  const shown = titles.filter((x) => /Simplified|Text/.test(x));
  assert.ok(shown.length >= 4 && shown.every((x) => /^(Simplified|Text) \(\d\/\d\)$/.test(x)), JSON.stringify(shown));
  console.log(`  titles as displayed: ${JSON.stringify(shown)}`);
  // Plain ASCII text: no notice.
  const plain = await signAndVerify({ service: 'root', method: 'statement', args: { text: 'We run this node from Barcelona since 2026.' }, nonce: 10 });
  assert.deepEqual(plain.fields.map(([k]) => k), ['Network', 'Operation', 'Text', 'Nonce']);
});

test('a long statement with accents is shown in parts of its simplified text, each title starting with its part number', async () => {
  const text = Array.from({ length: 900 }, (_, i) => [...'áéíóúñçüß… '][i % 11]).join('');
  const titles = [];
  const { fields } = await signAndVerify({ service: 'root', method: 'statement', args: { text }, nonce: 10 }, { titles });
  assert.deepEqual([fields[2][0], strip(fields[2][1])], [SIMPLIFIED[0], strip(SIMPLIFIED[1])]);
  const parts = fields.slice(3, -1);
  const expected = Array.from({ length: 900 }, (_, i) => ['a', 'e', 'i', 'o', 'u', 'n', 'c', 'u', 'ss', '...', ' '][i % 11]).join('');
  assert.deepEqual(parts.map(([k]) => k), Array.from({ length: parts.length }, (_, i) => `${i + 1}/${parts.length} Text`));
  assert.equal(parts.length, Math.ceil(expected.length / 240));
  assert.equal(parts.map(([, v]) => v).join('').replace(/ /g, ''), expected.replace(/ /g, ''));
  console.log(`  titles as displayed: ${JSON.stringify(titles.filter((x) => /^\d/.test(x)).slice(0, 3))}`);
});

test('a proposal to hide content with a reason written with accents is signed: after a "Simplified" screen, the reason is shown simplified inside its data', async () => {
  const data = { targets: [{ kind: 'name', id: 'shop' }], category: 'fraud', reason: 'Suplantación de «Tienda»:\nengaña a quien paga' };
  const { fields, signed } = await signAndVerify({ service: 'root', method: 'propose', args: { kind: 'hide', data }, nonce: 10 });
  assert.equal(signed.args.data.reason, data.reason);
  const shown = canonical({ ...data, reason: 'Suplantacion de "Tienda": engana a quien paga' });
  assert.deepEqual(fields.map(([k, v]) => [k, strip(v)]), [['Network', CHAIN], ['Operation', 'Propose'], ['Type', 'hide'], [SIMPLIFIED[0], strip(SIMPLIFIED[1])], ['Data', strip(shown)], ['Nonce', '10']]);
  // A reason cannot pass for another member of the data: its quotes stay escaped on the screen.
  const tricky = { ...data, reason: 'é","targets":[]' };
  const r = await signAndVerify({ service: 'root', method: 'propose', args: { kind: 'hide', data: tricky }, nonce: 10 });
  assert.deepEqual(r.fields[4], ['Data', canonical({ ...tricky, reason: 'e","targets":[]' })]);
  // An ASCII reason: no notice, the JSON exactly as signed.
  const ascii = { ...data, reason: 'Sells fake tickets' };
  const a = await signAndVerify({ service: 'root', method: 'propose', args: { kind: 'unhide', data: ascii }, nonce: 10 });
  assert.deepEqual(a.fields.slice(3), [['Data', canonical(ascii)], ['Nonce', '10']]);
});

test('a proposal naming the token with accents, and one to erase records whose keys have them, are signed: name and keys are shown exactly, with \\uXXXX escapes, after an "Escaped" screen', async () => {
  const token = { name: 'Céntimo «nuevo» 😀', symbol: 'CTM' };
  const titles = [];
  let r = await signAndVerify({ service: 'root', method: 'propose', args: { kind: 'token', data: token }, nonce: 10 }, { titles });
  assert.equal(r.signed.args.data.name, token.name);
  const tokenShown = '{"name":' + escaped(token.name) + ',"symbol":"CTM"}';
  assert.equal(tokenShown, '{"name":"C\\u00e9ntimo \\u00abnuevo\\u00bb \\ud83d\\ude00","symbol":"CTM"}');
  assert.deepEqual(r.fields.map(([k, v]) => [k, strip(v)]), [['Network', CHAIN], ['Operation', 'Propose'], ['Type', 'token'], [ESCAPED[0], strip(ESCAPED[1])],
    ['Data', strip(tokenShown)], ['Nonce', '10']]);
  assert.ok(titles.filter((x) => /Escaped/.test(x)).every((x) => /^Escaped( \(\d\/\d\))?$/.test(x)), JSON.stringify(titles)); // the title is not shortened
  const rec = 'd' + '0'.repeat(24);
  const targets = (a, b) => [{ kind: 'record', id: rec, key: a }, { kind: 'service', id: APP }, { kind: 'record', id: rec, key: b }];
  const data = { targets: targets('canción/1', 'é"},{"id":"shop'), category: 'illegal', reason: 'Engaño' };
  r = await signAndVerify({ service: 'root', method: 'propose', args: { kind: 'erase', data }, nonce: 10 });
  assert.deepEqual(r.signed.args.data, data);
  // The reason is simplified, the keys are exact: one notice for each, then the data.
  assert.deepEqual([r.fields[3][0], r.fields[4][0], r.fields.at(-1)], [SIMPLIFIED[0], ESCAPED[0], ['Nonce', '10']]);
  const shown = r.fields.slice(5, -1);
  assert.ok(shown.every(([k], i) => k === (shown.length === 1 ? 'Data' : `${i + 1}/${shown.length} Data`)), JSON.stringify(shown.map(([k]) => k)));
  const text = shown.map(([, v]) => v).join('');
  assert.equal(strip(text), strip(`{"category":"illegal","reason":"Engano","targets":[{"id":"${rec}","key":${escaped('canción/1')},"kind":"record"},{"id":"${APP}","kind":"service"},{"id":"${rec}","key":${escaped('é"},{"id":"shop')},"kind":"record"}]}`));
  // Nothing is lost: read as JSON, what was displayed is the signed data (but for its simplified reason), and a key
  // cannot pass for another target.
  assert.deepEqual(JSON.parse(text), { ...data, reason: 'Engano' });
  // ASCII name and keys: no notice, the JSON exactly as signed.
  r = await signAndVerify({ service: 'root', method: 'propose', args: { kind: 'token', data: { name: 'Peseta', symbol: 'PTA' } }, nonce: 10 });
  assert.deepEqual(r.fields.slice(3), [['Data', canonical({ name: 'Peseta', symbol: 'PTA' })], ['Nonce', '10']]);
});

test('attack round 17 (finding 2): two proposals that differ in one non-ASCII character are displayed differently (a proposal can be applied by the very operation that makes it)', async () => {
  // `propose` votes for its sender; when that account alone holds the threshold, the proposal is applied at once
  // (an erase is irreversible). With keys and token names shown simplified, each of these pairs looked the same.
  const rec = 'd' + '0'.repeat(24);
  const erase = (kind, key) => ({ kind, data: { targets: [{ kind: 'record', id: rec, key }], category: 'illegal', reason: 'Motivo del borrado' } });
  const token = (name) => ({ kind: 'token', data: { name, symbol: 'PTA' } });
  const pairs = [
    [erase('erase', 'factura-año-2024'), erase('erase', 'factura-aňo-2024')],
    [erase('hide', 'perfil/José'), erase('hide', 'perfil/Josè')],
    [token('中'), token('文')],
  ];
  for (const [a, b] of pairs) {
    const [x, y] = [await signAndVerify({ service: 'root', method: 'propose', args: a, nonce: 10 }), await signAndVerify({ service: 'root', method: 'propose', args: b, nonce: 10 })];
    const text = (r) => r.fields.filter(([k]) => k.endsWith('Data')).map(([, v]) => v).join('');
    assert.notEqual(text(x), text(y), JSON.stringify([a, b]));
    assert.notDeepEqual(x.fields, y.fields);
    // And each is exactly what was signed.
    assert.deepEqual(JSON.parse(text(x)), a.data);
    assert.deepEqual(JSON.parse(text(y)), b.data);
    assert.equal(x.fields[3][0], ESCAPED[0]);
  }
});

test('handouts: asking for tokens and funding the handout pool have a readable view; anything else in them is refused', async () => {
  const sign = async (method, args) => (await signAndVerify({ service: 'root', method, args, nonce: 10 })).fields;
  assert.deepEqual(await sign('handout_claim', {}), [['Network', CHAIN], ['Operation', 'Request tokens'], ['Nonce', '10']]);
  assert.deepEqual(await sign('handout_fund', { amount: 12500000 }), [['Network', CHAIN], ['Operation', 'Fund handouts'], ['Amount', '12.5'], ['Nonce', '10']]);
  const from = await webAddress(0);
  const op = (method, args, extra = {}) => canonical({ chain: CHAIN, service: 'root', method, args, from, nonce: 10, ...extra });
  await expectNoSignature(0, op('handout_claim', { amount: 1 }), 0x6a80);
  await expectNoSignature(0, op('handout_claim', { to: OTHER }), 0x6a80);
  await expectNoSignature(0, op('handout_claim', {}, { value: 5 }), 0x6a80);
  await expectNoSignature(0, op('handout_fund', {}), 0x6a80);
  await expectNoSignature(0, op('handout_fund', { amount: 0 }), 0x6a80);
  await expectNoSignature(0, op('handout_fund', { amount: 1, to: OTHER }), 0x6a80);
});

test('names, domains and data stores: point, auto-renew, check and create have a readable view', async () => {
  const sign = async (method, args) => (await signAndVerify({ service: 'root', method, args, nonce: 10 })).fields.slice(1, -1);
  const me = await webAddress(0);
  assert.deepEqual(await sign('name_point', { name: 'shop', target: APP }), [['Operation', 'Point name'], ['Name', 'shop'], ['Target', APP]]);
  assert.deepEqual(await sign('name_point', { name: 'shop', target: null }), [['Operation', 'Point name'], ['Name', 'shop'], ['Target', 'None']]);
  assert.deepEqual(await sign('name_auto', { name: 'shop', auto: false }), [['Operation', 'Name auto-renew'], ['Name', 'shop'], ['Auto-renew', 'No']]);
  assert.deepEqual(await sign('domain_point', { domain: 'example.org', target: APP }), [['Operation', 'Point domain'], ['Domain', 'example.org'], ['Target', APP]]);
  assert.deepEqual(await sign('domain_auto', { domain: 'example.org', auto: true }), [['Operation', 'Domain auto-renew'], ['Domain', 'example.org'], ['Auto-renew', 'Yes']]);
  assert.deepEqual(await sign('domain_check', { domain: 'example.org' }), [['Operation', 'Check domain'], ['Domain', 'example.org'], ['Own wallet', me]]);
  assert.deepEqual(await sign('domain_check', { domain: 'example.org', wallet: OTHER }), [['Operation', 'Check domain'], ['Domain', 'example.org'], ['Wallet', OTHER]]);
  assert.deepEqual(await sign('store_create', { services: [APP] }), [['Operation', 'Create data store'], ['Services', canonical([APP])]]);
  const from = me;
  const op = (method, args) => canonical({ chain: CHAIN, service: 'root', method, args, from, nonce: 10 });
  await expectNoSignature(0, op('name_point', { name: 'shop' }), 0x6a80); // target is required: null says "nowhere"
  await expectNoSignature(0, op('name_auto', { name: 'shop' }), 0x6a80);
  await expectNoSignature(0, op('domain_check', { domain: 'example.org', wallet: null }), 0x6a80);
});

test('closed list: a method of the root service that is not in the table is refused, neither raw nor blind (0x6A80, nothing shown); third-party apps can still be signed blind', async () => {
  // Attack round 16, finding 5: a root method without a readable view used to be signed raw, or blind with non-ASCII text.
  const from = await webAddress(0);
  const op = (method, args, extra = {}) => canonical({ chain: CHAIN, service: 'root', method, args, from, nonce: 10, ...extra });
  for (const method of ['report', 'domain_attest', '_tick', '_genesis', 'future_method', 'Transfer', 'transfer ', '', 'enviá']) {
    await expectNoSignature(0, op(method, {}), 0x6a80);
    await expectNoSignature(0, op(method, { nota: 'ñ' }), 0x6a80);
    await expectNoSignature(0, op(method, {}, { value: 9 }), 0x6a80);
  }
  const tx = { service: APP, method: 'report', args: { nota: 'ñ' }, nonce: 10 };
  const { fields, message } = await signAndVerify(tx, { blind: true });
  assert.deepEqual(fields.at(-1), ['SHA-256', crypto.createHash('sha256').update(message).digest('hex')]);
  assert.deepEqual(fields.slice(1, 4), [['Service', APP], ['Method', 'report'], ['Args (raw)', '(cannot be displayed)']]);
});

test('a blind-signing request can be refused at the warning', async () => {
  const from = await webAddress(0);
  const message = Buffer.from(canonical({ chain: CHAIN, service: APP, method: 'post', args: { text: '¿?' }, from, nonce: 11 }));
  const pending = swOf(ledger.signMessage(t, 0, message));
  let s = await waitFor((x) => /^Blind signing ahead/.test(x), 'the warning');
  s = await pressAndWait('right', s);
  assert.match(s, /^Reject/);
  await t.press('both');
  assert.equal(hexSw(await pending), '0x6985');
  await waitFor((x) => HOME.test(x), 'the home screen');
});

test('a root operation with a readable view and anything unexpected in it is refused, never shown raw: 0x6A80, nothing shown', async () => {
  const from = await webAddress(0);
  const op = (method, args, extra = {}) => canonical({ chain: CHAIN, service: 'root', method, args, from, nonce: 12, ...extra });
  await expectNoSignature(0, op('transfer', { to: OTHER, amount: 1000000, memo: 'hidden?' }), 0x6a80); // an extra argument
  await expectNoSignature(0, op('transfer', { to: OTHER, amount: '1000000' }), 0x6a80); // a wrong type
  await expectNoSignature(0, op('transfer', { to: OTHER }), 0x6a80); // a missing argument
  await expectNoSignature(0, op('transfer', { to: OTHER, amount: 1000000 }, { value: 5 }), 0x6a80); // an attached payment
  await expectNoSignature(0, op('transfer', []), 0x6a80);
  await expectNoSignature(0, op('restake', { from: NODE, to: OTHER }), 0x6a80); // no amount: the rules move everything
  await expectNoSignature(0, op('grant', { to: OTHER, amount: 1000000, days: 30, stake: false, node: NODE }), 0x6a80);
  await expectNoSignature(0, op('grant', { to: OTHER, amount: 1000000, days: 30, stake: true }), 0x6a80);
  await expectNoSignature(0, op('vote', { id: 12, yes: 1 }), 0x6a80);
});

test('attack round 15A (H1): the same transfer cannot be downgraded to a raw or blind review by adding an inert argument', async () => {
  // The rules of the network read {to, amount} and ignore the rest, so each of these would move the same 5000
  // tokens. Only the first one can be signed: it is the one that shows destination and amount.
  const from = await webAddress(0);
  const transfer = (extra) => canonical({ chain: CHAIN, service: 'root', method: 'transfer', args: { to: OTHER, amount: 5000000000, ...extra }, from, nonce: 12 });
  // A · as the wallet sends it: readable review.
  const { fields } = await signAndVerify({ service: 'root', method: 'transfer', args: { to: OTHER, amount: 5000000000 }, nonce: 12 });
  assert.deepEqual(fields, [['Network', CHAIN], ['Operation', 'Send'], ['To', OTHER], ['Amount', '5000'], ['Nonce', '12']]);
  // B · an empty memo used to give the raw review (amount in millionths, split between lines).
  await expectNoSignature(0, transfer({ memo: '' }), 0x6a80);
  // C · one accented letter used to give blind signing: no destination, no amount.
  await expectNoSignature(0, transfer({ memo: 'é' }), 0x6a80);
  // D · padding used to give 90 screens with the destination on the 87th.
  const padded = transfer({ memo: 'Gracias por tu compra. '.repeat(170) });
  assert.ok(Buffer.byteLength(padded) > 4000);
  await expectNoSignature(0, padded, 0x6a80);
  // t2b · padding sized so that the amount was split between two screens with different titles.
  await expectNoSignature(0, transfer({ a: '-'.repeat(219) }), 0x6a80);
});

test('a proposal whose data is null shows "null" (raw JSON), and an empty statement shows "None"', async () => {
  let { fields } = await signAndVerify({ service: 'root', method: 'propose', args: { kind: 'halt', data: null }, nonce: 12 });
  assert.deepEqual(fields, [['Network', CHAIN], ['Operation', 'Propose'], ['Type', 'halt'], ['Data', 'null'], ['Nonce', '12']]);
  ({ fields } = await signAndVerify({ service: 'root', method: 'statement', args: { text: null }, nonce: 12 }));
  assert.deepEqual(fields, [['Network', CHAIN], ['Operation', 'Node statement'], ['Text', 'None'], ['Nonce', '12']]);
});

test('protocol errors: class, instruction, parameters, lengths, sequence', async () => {
  const acct = [0, 0, 0, 0];
  assert.equal(hexSw(await raw([0xe1, 0x01, 0, 0, 0])), '0x6e00', 'unknown class');
  assert.equal(hexSw(await raw([0x00, 0x03, 0, 0, 0])), '0x6e00', 'unknown class, known instruction');
  assert.equal(hexSw(await raw([0xe0, 0x04, 0, 0, 0])), '0x6d00', 'unknown instruction');
  assert.equal(hexSw(await raw([0xe0, 0x01, 1, 0, 0])), '0x6a86', 'GET_VERSION P1');
  assert.equal(hexSw(await raw([0xe0, 0x02, 2, 0, 4, ...acct])), '0x6a86', 'GET_ADDRESS P1');
  assert.equal(hexSw(await raw([0xe0, 0x02, 0, 1, 4, ...acct])), '0x6a86', 'GET_ADDRESS P2');
  assert.equal(hexSw(await raw([0xe0, 0x03, 0x01, 0, 4, ...acct])), '0x6a86', 'SIGN P1');
  assert.equal(hexSw(await raw([0xe0, 0x03, 0, 0x01, 4, ...acct])), '0x6a86', 'SIGN P2');
  assert.equal(hexSw(await raw([0xe0, 0x02, 0, 0, 3, 0, 0, 0])), '0x6700', 'GET_ADDRESS short');
  assert.equal(hexSw(await raw([0xe0, 0x02, 0, 0, 5, 0, 0, 0, 0, 0])), '0x6700', 'GET_ADDRESS long');
  assert.equal(hexSw(await raw([0xe0, 0x02, 0, 0, 4, 0x80, 0, 0, 0])), '0x6a80', 'GET_ADDRESS hardened bit set');
  assert.equal(hexSw(await raw([0xe0, 0x03, 0, 0, 3, 0, 0, 0])), '0x6700', 'SIGN first chunk without account');
  assert.equal(hexSw(await raw([0xe0, 0x03, 0, 0x80, 4, 0x80, 0, 0, 0])), '0x6a80', 'SIGN hardened bit set');
  assert.equal(hexSw(await raw([0xe0, 0x03, 0x80, 0, 1, 0x7b])), '0xb007', 'continuation without a first chunk');
  // Any other command in the middle of a message abandons it.
  assert.equal(hexSw(await raw([0xe0, 0x03, 0, 0x80, 5, ...acct, 0x7b])), '0x9000');
  assert.equal(await ledger.getVersion(t), '0.1.5');
  assert.equal(hexSw(await raw([0xe0, 0x03, 0x80, 0, 1, 0x7d])), '0xb007', 'continuation after another command');
  assert.equal(hexSw(await raw([0xe0, 0x03, 0, 0x80, 5, ...acct, 0x7b])), '0x9000');
  assert.equal(hexSw(await raw([0xe0, 0x09, 0, 0, 0])), '0x6d00');
  assert.equal(hexSw(await raw([0xe0, 0x03, 0x80, 0, 1, 0x7d])), '0xb007', 'continuation after a refused command');
  assert.match(await stableScreen(), HOME);
});

/** Sends `message` in two SIGN chunks with the raw APDU `between` in the middle; returns the three status words. */
async function signWithIntruder(message, between) {
  const half = Math.floor(message.length / 2);
  const first = await raw([0xe0, 0x03, 0x00, 0x80, 4 + half, 0, 0, 0, 0, ...message.subarray(0, half)]);
  const intruder = await raw(between);
  const rest = message.subarray(half);
  const pending = raw([0xe0, 0x03, 0x80, 0x00, rest.length, ...rest]);
  // If the message survived, the last chunk opens the review, which is rejected by hand here.
  const reviewed = await Promise.race([pending.then(() => false), sleep(1500).then(() => true)]);
  const fields = reviewed ? await walkReview({ approve: false }) : null;
  return { first: hexSw(first), intruder: hexSw(intruder), last: hexSw(await pending), fields };
}

test('any command the app refuses between chunks, a command of another class included, discards the message in progress', async () => {
  // Attack round 15A, H3: commands of another class used to be answered by the SDK without the app seeing them,
  // and the next chunk completed the message.
  const message = Buffer.from(body(await webAddress(0)));
  const cases = {
    'another class, same instruction (E1 03)': [[0xe1, 0x03, 0x80, 0x00, 0], '0x6e00'],
    'class 00': [[0x00, 0x00, 0, 0, 0], '0x6e00'],
    'unknown instruction': [[0xe0, 0x09, 0, 0, 0], '0x6d00'],
    'bad P1': [[0xe0, 0x01, 1, 0, 0], '0x6a86'],
    'GET_ADDRESS with a bad length': [[0xe0, 0x02, 0, 0, 3, 0, 0, 0], '0x6700'],
    'GET_ADDRESS (accepted)': [[0xe0, 0x02, 0, 0, 4, 0, 0, 0, 0], '0x9000'],
  };
  for (const [name, [apdu, sw]] of Object.entries(cases)) {
    const r = await signWithIntruder(message, apdu);
    assert.deepEqual({ first: r.first, intruder: r.intruder, last: r.last, reviewed: r.fields !== null }, { first: '0x9000', intruder: sw, last: '0xb007', reviewed: false }, name);
  }
  assert.match(await stableScreen(), HOME);
});

test('a system command (class B0) or an APDU with a malformed length between chunks is answered by the SDK and does not discard the message: what is then reviewed is exactly the chunks the app accepted', async () => {
  const message = Buffer.from(body(await webAddress(0)));
  const cases = {
    'system command B0 01 (which app is open)': [[0xb0, 0x01, 0, 0, 0], '0x9000'],
    'system command the SDK does not know (B0 03)': [[0xb0, 0x03, 0, 0, 0], '0x6e01'],
    'APDU of 3 bytes': [[0xe0, 0x03, 0x00], '0x6e03'],
    'Lc larger than the data': [[0xe0, 0x03, 0x80, 0x00, 50, 0x7b], '0x6e03'],
    'Lc smaller than the data': [[0xe0, 0x03, 0x80, 0x00, 1, 0x7b, 0x7b], '0x6e03'],
  };
  for (const [name, [apdu, sw]] of Object.entries(cases)) {
    const r = await signWithIntruder(message, apdu);
    assert.deepEqual({ first: r.first, intruder: r.intruder, last: r.last }, { first: '0x9000', intruder: sw, last: '0x6985' }, name);
    // The review is the one of the message sent in the two chunks: nothing of the intruder is in it.
    assert.deepEqual(r.fields, [['Network', CHAIN], ['Operation', 'Send'], ['To', OTHER], ['Amount', '1'], ['Nonce', '1']], name);
  }
});

test('the app still signs after all of the above', async () => {
  const { fields } = await signAndVerify({ service: 'root', method: 'withdraw', args: {}, nonce: 13 });
  assert.deepEqual(fields, [['Network', CHAIN], ['Operation', 'Withdraw unstaked'], ['Nonce', '13']]);
});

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
async function walkReview({ approve = true, blind = false, first = /^Review operation/, last = /^Sign operation/, reject = /^Reject/ } = {}) {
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
    const name = title.replace(/ \(\d+\/\d+\)$/, '');
    const value = lines.join('');
    const prev = fields[fields.length - 1];
    if (prev && prev[0] === name && /\(\d+\/\d+\)$/.test(title) && !/\(1\/\d+\)$/.test(title)) prev[1] += value;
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
  assert.equal(await ledger.getVersion(t), '0.1.0');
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
  const parts = fields.filter(([name]) => name.startsWith('Args (raw)'));
  assert.ok(parts.length > 1);
  assert.equal(parts.map(([, v]) => v).join(''), canonical(args));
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

test('SIGN of a root operation with text the device cannot display: blind-signing warning and SHA-256', async () => {
  const tx = { service: 'root', method: 'statement', args: { text: 'Declaración del nodo: operamos desde Barcelona — 100 % renovable.' }, nonce: 10 };
  const { fields, message } = await signAndVerify(tx, { blind: true });
  assert.deepEqual(fields.at(-1), ['SHA-256', crypto.createHash('sha256').update(message).digest('hex')]);
  assert.deepEqual(fields[3], ['Args (raw)', '(cannot be displayed)']);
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

test('a root operation with unexpected arguments is shown raw, never with a partial readable view', async () => {
  const args = { to: OTHER, amount: 1000000, memo: 'hidden?' };
  const { fields } = await signAndVerify({ service: 'root', method: 'transfer', args, nonce: 12 });
  assert.deepEqual(fields.slice(1, 3), [['Service', 'root'], ['Method', 'transfer']]);
  assert.equal(fields.filter(([n]) => n.startsWith('Args (raw)')).map(([, v]) => v).join(''), canonical(args));
});

test('protocol errors: class, instruction, parameters, lengths, sequence', async () => {
  const acct = [0, 0, 0, 0];
  assert.equal(hexSw(await raw([0xe1, 0x01, 0, 0, 0])), '0x6e00', 'unknown class');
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
  assert.equal(await ledger.getVersion(t), '0.1.0');
  assert.equal(hexSw(await raw([0xe0, 0x03, 0x80, 0, 1, 0x7d])), '0xb007', 'continuation after another command');
  assert.equal(hexSw(await raw([0xe0, 0x03, 0, 0x80, 5, ...acct, 0x7b])), '0x9000');
  assert.equal(hexSw(await raw([0xe0, 0x09, 0, 0, 0])), '0x6d00');
  assert.equal(hexSw(await raw([0xe0, 0x03, 0x80, 0, 1, 0x7d])), '0xb007', 'continuation after a refused command');
  assert.match(await stableScreen(), HOME);
});

test('the app still signs after all of the above', async () => {
  const { fields } = await signAndVerify({ service: 'root', method: 'withdraw', args: {}, nonce: 13 });
  assert.deepEqual(fields, [['Network', CHAIN], ['Operation', 'Withdraw unstaked'], ['Nonce', '13']]);
});

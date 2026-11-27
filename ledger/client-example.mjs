#!/usr/bin/env node
// Reference client for the Webchain Ledger app: "give me the address" and "sign this transfer".
// No dependencies (Node >= 22). It talks to the Speculos emulator through its REST API; a web page would
// use the same ./lib/webchain-ledger.mjs functions with a WebHID transport instead (see PROTOCOL.md).
//
//   ./test.sh                 # builds, tests, and runs this script against the emulator
//   KEEP_SPECULOS=1 ./test.sh # ...and leaves the emulator running, then:
//   node client-example.mjs [account] [to] [amount in tokens]
//
// While it waits for the signature, approve on the device: in the emulator, POST to /button/right until
// "Sign operation" and then /button/both (or open http://127.0.0.1:20200 in a browser and click the buttons).
// With WEBCHAIN_LEDGER_AUTO_APPROVE=1 the script presses the emulator's buttons itself.
import crypto from 'node:crypto';
import * as ledger from './lib/webchain-ledger.mjs';

const url = process.env.SPECULOS_URL ?? 'http://127.0.0.1:20200';
const account = Number(process.argv[2] ?? 0);
const to = process.argv[3] ?? 'w' + 'ab'.repeat(32);
const amount = Math.round(Number(process.argv[4] ?? 12.5) * 1_000_000); // amounts travel in millionths
const chain = process.env.WEBCHAIN_CHAIN ?? 'webchain-example'; // a real client reads it from GET /status
const nonce = Number(process.env.WEBCHAIN_NONCE ?? 1); // ...and the account's next nonce from the node

const transport = ledger.speculosTransport(url);

console.log('app version:', await ledger.getVersion(transport));

// 1. The address (and public key) of the account, without any confirmation on the device.
const { address, publicKey } = await ledger.getAddress(transport, account);
console.log(`account ${account}: ${address}`);

// 2. Sign a transfer. The device shows network, operation, destination, amount and nonce, and signs
//    only if the user approves. The result has the same shape as signTx() of webchain's src/crypto.js.
const tx = { service: 'root', method: 'transfer', args: { to, amount }, nonce };
console.log('asking the device to sign:', JSON.stringify(tx));
console.log('-> review and approve on the device...');
if (process.env.WEBCHAIN_LEDGER_AUTO_APPROVE === '1') autoApprove();
let signed;
try {
  signed = await ledger.signTx(transport, account, chain, tx);
} catch (e) {
  if (e instanceof ledger.DeviceError && e.sw === ledger.SW.DENIED) { console.log('rejected on the device: nothing was signed'); process.exit(2); }
  throw e;
}
console.log('signed operation:', JSON.stringify(signed));

// 3. Check the signature the way a node does: pure Ed25519 over the canonical JSON of the operation.
const key = crypto.createPublicKey({ key: { kty: 'OKP', crv: 'Ed25519', x: Buffer.from(publicKey).toString('base64url') }, format: 'jwk' });
const ok = crypto.verify(null, ledger.txMessage(chain, signed), key, Buffer.from(signed.sig, 'hex'));
console.log('signature valid:', ok);
// To submit it:  POST <node>/tx  { "tx": signed }
process.exit(ok ? 0 : 1);

// Emulator only: walks the review by pressing the right button until "Sign operation", then both.
async function autoApprove() {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let i = 0; i < 400; i++) {
    await sleep(150);
    const screen = await transport.screen();
    if (/app is ready|^$/.test(screen)) continue; // the review has not started yet
    if (/^Sign operation/.test(screen)) { console.log('   [emulator] ' + screen.replace(/\n/g, ' | ') + '  -> approve'); await transport.press('both'); return; }
    console.log('   [emulator] ' + screen.replace(/\n/g, ' | '));
    await transport.press('right');
  }
}

// Independent reimplementation of the ledgerblue SCP (targetId&0xF>=3) record layer,
// using the browser-compatible WebCrypto API for AES-CBC and SHA-256.
// secp256k1 comes from node:crypto here (a browser would need @noble/curves).
import { readFileSync } from 'node:fs';
import { createECDH, createPublicKey, verify as nodeVerify } from 'node:crypto';
const v = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const hex = b => Buffer.from(b).toString('hex'), un = h => new Uint8Array(Buffer.from(h, 'hex'));
const sha256 = async d => new Uint8Array(await crypto.subtle.digest('SHA-256', d));
const N = BigInt('0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141');
// ECDH "libsecp256k1 style": sha256(02|03 || x)
const e = createECDH('secp256k1'); e.setPrivateKey(Buffer.from('11'.repeat(32), 'hex'));
const shared = e.computeSecret(Buffer.from(v.pubB, 'hex'));           // x only
// need y parity: recompute full point via ECDH trick is not possible; derive from compressed form of a*B
const e2 = createECDH('secp256k1'); e2.setPrivateKey(Buffer.from('22'.repeat(32), 'hex')); // test only: b*A == a*B
// parity: use point multiplication through createECDH with private = a on "public" B is x-only, so compute both candidates
const cand = await Promise.all([2, 3].map(p => sha256(new Uint8Array([p, ...shared]))));
const secret = cand.find(c => hex(c) === v.ecdh);
console.log('ECDH secret matches one parity candidate:', !!secret);
async function derive(secret, index) {
  for (let retry = 0; ; retry++) {
    const pre = new Uint8Array(5 + secret.length); new DataView(pre.buffer).setUint32(0, index); pre[4] = retry; pre.set(secret, 5);
    const di = await sha256(pre);
    const n = BigInt('0x' + hex(di));
    if (n < N) { const k = createECDH('secp256k1'); k.setPrivateKey(Buffer.from(di)); return (await sha256(new Uint8Array(k.getPublicKey()))).slice(0, 16); }
  }
}
async function cbcNoPad(keyBytes, iv, data) { // WebCrypto always adds PKCS7: drop the extra block
  const key = await crypto.subtle.importKey('raw', keyBytes, 'AES-CBC', false, ['encrypt']);
  return new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-CBC', iv }, key, data)).slice(0, data.length);
}
class Scp {
  constructor(enc, mac) { this.enc = enc; this.mac = mac; this.encIv = new Uint8Array(16); this.macIv = new Uint8Array(16); }
  async wrap(data) {
    const padLen = 16 - (data.length % 16); const p = new Uint8Array(data.length + padLen); p.set(data); p[data.length] = 0x80;
    const c = await cbcNoPad(this.enc, this.encIv, p); this.encIv = c.slice(-16);
    const m = await cbcNoPad(this.mac, this.macIv, c); this.macIv = m.slice(-16);
    const out = new Uint8Array(c.length + 14); out.set(c); out.set(this.macIv.slice(-14), c.length); return out;
  }
  async unwrap(data) {
    const c = data.slice(0, -14), tag = data.slice(-14);
    const m = await cbcNoPad(this.mac, this.macIv, c); this.macIv = m.slice(-16);
    if (hex(this.macIv.slice(-14)) !== hex(tag)) throw new Error('bad MAC');
    const key = await crypto.subtle.importKey('raw', this.enc, 'AES-CBC', false, ['encrypt', 'decrypt']);
    // decrypt without padding: append an encrypted PKCS7 block so WebCrypto accepts it
    const padBlock = (await cbcNoPad(this.enc, c.slice(-16), new Uint8Array(16).fill(16)));
    const full = new Uint8Array(c.length + 16); full.set(c); full.set(padBlock, c.length);
    const plain = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-CBC', iv: this.encIv }, key, full));
    this.encIv = c.slice(-16);
    let L = plain.length - 1; while (plain[L] !== 0x80) L--; return plain.slice(0, L);
  }
}
const enc = await derive(secret, 0), mac = await derive(secret, 1);
console.log('enc key match:', hex(enc) === v.enc_key, ' mac key match:', hex(mac) === v.mac_key);
const host = new Scp(enc, mac);
let ok = true;
for (let i = 0; i < v.msgs.length; i++) { const w = hex(await host.wrap(un(v.msgs[i]))); if (w !== v.wrapped[i]) ok = false; }
console.log('wrap output byte-identical to ledgerblue for', v.msgs.length, 'chained messages:', ok);
const rx = new Scp(enc, mac); let ok2 = true;
for (let i = 0; i < v.replies.length; i++) { const p = hex(await rx.unwrap(un(v.replies_wrapped[i]))); if (p !== v.replies[i]) ok2 = false; }
console.log('unwrap recovers ledgerblue-wrapped replies:', ok2);
// ECDSA(SHA-256) DER signature from ledgerblue verified with a standard verifier
const spki = Buffer.concat([Buffer.from('3056301006072a8648ce3d020106052b8104000a034200', 'hex'), Buffer.from(v.masterPub, 'hex')]);
const pub = createPublicKey({ key: spki, format: 'der', type: 'spki' });
console.log('ledgerblue self-signed master cert verifies as plain ECDSA-SHA256/DER:', nodeVerify('sha256', Buffer.concat([Buffer.from([1]), Buffer.from(v.masterPub, 'hex')]), pub, Buffer.from(v.masterSelfSig, 'hex')));

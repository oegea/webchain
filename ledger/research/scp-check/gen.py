import json, hashlib, binascii, struct, sys, os, subprocess
from ledgerblue.hexLoader import HexLoader
from ledgerblue.ecWrapper import PrivateKey, PublicKey
out = {}
# 1. ECDH + key derivation + wrap/unwrap vectors with fixed keys
a = PrivateKey(bytes.fromhex("11"*32)); b = PrivateKey(bytes.fromhex("22"*32))
secret = b.pubkey.ecdh(bytes.fromhex("11"*32))
out["pubB"] = bytes(b.pubkey.serialize(compressed=False)).hex()
out["ecdh"] = secret.hex()
host = HexLoader(None, 0xE0, True, {"ecdh_secret": secret, "devicePublicKey": b""})
out["scpVersion"] = host.scpVersion
out["enc_key"] = host.scp_enc_key.hex(); out["mac_key"] = host.scp_mac_key.hex()
msgs = [bytes.fromhex("0c0474657374"), bytes([0x06,0,0]) + bytes(range(208)), b"\x07", b"\x09"]
out["msgs"] = [m.hex() for m in msgs]
out["wrapped"] = [host.scpWrap(m).hex() for m in msgs]
# device side reply simulated with a second loader sharing keys (fresh IVs) to test unwrap
dev = HexLoader(None, 0xE0, True, {"ecdh_secret": secret, "devicePublicKey": b""})
replies = [b"\x01\x02\x03", bytes(range(40))]
out["replies"] = [r.hex() for r in replies]
out["replies_wrapped"] = [dev.scpWrap(r).hex() for r in replies]
# 2. certificate signature made by python, to be verified by JS, and data for JS-signed cert
m = PrivateKey(bytes.fromhex("33"*32))
mp = bytes(m.pubkey.serialize(compressed=False))
sig = m.ecdsa_serialize(m.ecdsa_sign(bytes(b"\x01" + mp)))
out["masterPub"] = mp.hex(); out["masterSelfSig"] = bytes(sig).hex()
json.dump(out, open("/v/vectors.json", "w"), indent=1)
# 3. offline apdu script from a synthetic hex
from intelhex import IntelHex  # may not exist

#!/bin/sh
# Copies the built app into the web of the network (root/ledger-app/), where the "Use a Ledger" assistant fetches
# it from (these two files and nothing else: no install script is served):
#   root/ledger-app/webchain.apdu   the installation script produced by ./build.sh (one loader command per line)
#   root/ledger-app/app.json        what the web needs to know about it: version, checksum of the file, and the
#                                   identifier the device shows while installing (webchain.sha256)
# Run it after ./build.sh whenever the app changes. The files are served by every node as part of the root service,
# so a new build reaches users with the next upgrade of the root (a governance vote).
#
# Environment:
#   API_LEVEL   API level of the SDK the app was built with (default 27, the one of the image used so far; see README)
set -eu
cd "$(dirname "$0")"
SRC=target/nanosplus/release
OUT=../root/ledger-app
[ -f "$SRC/webchain.apdu" ] && [ -f "$SRC/webchain.sha256" ] || { echo "run ./build.sh first"; exit 1; }
sum() { if command -v sha256sum >/dev/null 2>&1; then sha256sum "$1"; else shasum -a 256 "$1"; fi | cut -d' ' -f1; }
VERSION=$(sed -n 's/^version = "\(.*\)"/\1/p' Cargo.toml | head -1)
mkdir -p "$OUT"
cp "$SRC/webchain.apdu" "$OUT/webchain.apdu"
cat > "$OUT/app.json" <<JSON
{
  "name": "Webchain",
  "version": "$VERSION",
  "model": "nanosp",
  "targetId": "0x33100004",
  "apiLevel": ${API_LEVEL:-27},
  "file": "webchain.apdu",
  "sha256": "$(sum "$OUT/webchain.apdu")",
  "identifier": "$(tr -d ' \n' < "$SRC/webchain.sha256")"
}
JSON
echo "published in $OUT:"; cat "$OUT/app.json"

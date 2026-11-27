#!/bin/sh
# Builds the app and runs every test, using Ledger's official Docker image:
#   1. host unit tests of the JSON validator and of the review rules (host-tests/);
#   2. end-to-end tests on the Speculos emulator, Nano S Plus model (tests/e2e.test.mjs, run with Node >= 22).
#
# Environment:
#   SPECULOS_PORT   host port for the emulator's REST API (default 20200)
#   LEDGER_IMAGE    Docker image (default ghcr.io/ledgerhq/ledger-app-builder/ledger-app-dev-tools:latest)
#   KEEP_SPECULOS=1 leave the emulator running at the end (container name is printed)
set -eu
cd "$(dirname "$0")"
IMAGE="${LEDGER_IMAGE:-ghcr.io/ledgerhq/ledger-app-builder/ledger-app-dev-tools:latest}"
PORT="${SPECULOS_PORT:-20200}"
NAME="webchain-ledger-speculos-$$"
# Speculos' public default recovery phrase. For tests only: never use it for real funds.
SEED="glory promote mansion idle axis finger extra february uncover one trip resource lawn turtle enact monster seven myth punch hobby comfort wild raise skin"

echo "== 1/3 build (Nano S Plus)"
./build.sh

echo "== 2/3 host unit tests"
docker run --rm -v "$PWD:/app" "$IMAGE" sh -c \
  'cd /app && rustc --edition 2021 --test host-tests/lib.rs -o target/host-tests && target/host-tests'

echo "== 3/3 end-to-end tests on Speculos (container $NAME, port $PORT)"
cleanup() {
  if [ "${KEEP_SPECULOS:-}" = 1 ]; then echo "emulator left running: docker stop $NAME"; else docker stop "$NAME" >/dev/null 2>&1 || true; fi
}
trap cleanup EXIT
docker run -d --rm --name "$NAME" -p "127.0.0.1:$PORT:5000" -v "$PWD/target/nanosplus/release:/webchain-app:ro" "$IMAGE" \
  speculos --model nanosp --display headless --seed "$SEED" --api-port 5000 --apdu-port 9999 /webchain-app/webchain >/dev/null
i=0
until curl -fs "http://127.0.0.1:$PORT/events?currentscreenonly=true" 2>/dev/null | grep -q "app is ready"; do
  i=$((i + 1))
  if [ "$i" -gt 100 ]; then echo "the emulator did not start:"; docker logs "$NAME" 2>&1 | tail -20; exit 1; fi
  sleep 0.3
done
SPECULOS_URL="http://127.0.0.1:$PORT" SPECULOS_SEED="$SEED" node --test tests/e2e.test.mjs
SPECULOS_URL="http://127.0.0.1:$PORT" WEBCHAIN_LEDGER_AUTO_APPROVE=1 node client-example.mjs
echo "== all tests passed"

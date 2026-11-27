#!/bin/sh
# Builds the app for the Nano S Plus inside Ledger's official Docker image.
# Output: target/nanosplus/release/webchain (ELF), webchain.apdu (install script), webchain.sha256.
set -eu
cd "$(dirname "$0")"
IMAGE="${LEDGER_IMAGE:-ghcr.io/ledgerhq/ledger-app-builder/ledger-app-dev-tools:latest}"
mkdir -p target/cargo-registry
docker run --rm -v "$PWD:/app" -v "$PWD/target/cargo-registry:/opt/.cargo/registry" "$IMAGE" \
  sh -c 'cd /app && cargo ledger build nanosplus "$@"' sh "$@"

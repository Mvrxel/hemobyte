#!/usr/bin/env bash
# Build the C host for WebAssembly as build/hemobyte.wasm. See examples/c_host/README.md.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p build

# Blood links with a stack of 1 MiB. Deep recursion takes up to 1.7 MiB, and an overflow would leave the instance
# unusable for every later run.
cat > build/wasm-ld <<'LINK'
#!/bin/sh
exec wasm-ld-19 "$@" -z stack-size=4194304
LINK
chmod +x build/wasm-ld
BLOOD_WASM_LD=$PWD/build/wasm-ld blood build --release hemobyte-c \
    --target wasm32-unknown-unknown --emit cdylib -o build/hemobyte.wasm

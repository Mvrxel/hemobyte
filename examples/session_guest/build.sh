#!/usr/bin/env bash
# Build build/hemobyte-session.wasm, with Intl and Temporal. Needs wasm-ld 19.
set -euo pipefail
cd "$(dirname "$0")/../.."
mkdir -p build
# Blood links with a stack of 1 MiB. Deep recursion takes up to 1.7 MiB.
printf '#!/bin/sh\nexec wasm-ld-19 "$@" -z stack-size=4194304\n' > build/session-ld
chmod +x build/session-ld
BLOOD_WASM_LD=$PWD/build/session-ld blood build --release hemobyte-session \
    --target wasm32-unknown-unknown --emit cdylib -o build/hemobyte-session.wasm

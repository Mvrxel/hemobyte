#!/usr/bin/env bash
# usage: tools/wasm.sh    Builds the npm package's modules: wasm/hemobyte.wasm and wasm/intl.wasm. See wasm/README.md.
set -euo pipefail
cd "$(dirname "$0")/.."
root=$PWD
mkdir -p build

for file in LICENSE docs/*-license.txt; do printf '==> %s <==\n\n' "$file"; cat "$file"; echo; done > wasm/LICENSES.txt
clang-19 --target=wasm32 -O2 -Wall -Wextra -Werror -c wasm/callbacks.c -o build/callbacks.o
# Blood links with a stack of 1 MiB. Deep recursion takes up to 2.5 MiB. The split needs symbols and relocations.
cat > build/wasm-ld <<LINK
#!/bin/sh
for arg; do shift; [ "\$arg" = --strip-all ] || set -- "\$@" "\$arg"; done
exec wasm-ld-19 "\$@" "$root/build/callbacks.o" -z stack-size=4194304 --emit-relocs
LINK
chmod +x build/wasm-ld
rm -f build/linked.wasm     # Blood does not see a change of callbacks.o.
BLOOD_WASM_LD=$root/build/wasm-ld blood build --release hemobyte-c \
    --target wasm32-unknown-unknown --emit cdylib -o build/linked.wasm
python3 tools/wasm_split.py build/linked.wasm wasm/hemobyte.wasm wasm/intl.wasm

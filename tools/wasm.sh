#!/usr/bin/env bash
# usage: tools/wasm.sh          wasm/hemobyte.wasm, the engine of the npm package, with neither Intl nor Temporal
#        tools/wasm.sh --full   build/hemobyte-full.wasm, with everything
# See wasm/README.md.
set -euo pipefail
cd "$(dirname "$0")/.."
root=$PWD source=$PWD out=$PWD/wasm/hemobyte.wasm
mkdir -p build
case ${1-} in
--full) out=$root/build/hemobyte-full.wasm ;;
'')
    source=$root/build/wasm-source
    rm -rf "$source"
    python3 tools/intl_subset.py --no-globals --output "$source" en
    ;;
*) sed -n '2,3s/^# //p' "$0" >&2; exit 2 ;;
esac

for file in LICENSE docs/*-license.txt; do printf '==> %s <==\n\n' "$file"; cat "$file"; echo; done > wasm/LICENSES.txt
clang-19 --target=wasm32 -O2 -Wall -Wextra -Werror -c wasm/callbacks.c -o build/callbacks.o
# Blood links with a stack of 1 MiB. Deep recursion takes up to 1.7 MiB.
cat > build/wasm-ld <<LINK
#!/bin/sh
exec wasm-ld-19 "\$@" "$root/build/callbacks.o" -z stack-size=4194304
LINK
chmod +x build/wasm-ld
cd "$source"
BLOOD_WASM_LD=$root/build/wasm-ld blood build --release hemobyte-c \
    --target wasm32-unknown-unknown --emit cdylib -o "$out"

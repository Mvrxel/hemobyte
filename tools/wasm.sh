#!/usr/bin/env bash
# usage: tools/wasm.sh    Builds the npm package's WebAssembly modules. See wasm/README.md.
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
# ThinLTO runs a second loop pass that does not inherit Clang's -fno-unroll-loops.
set -- "\$@" --mllvm=-unroll-threshold=0 --mllvm=-unroll-max-count=1 --mllvm=-unroll-full-max-count=1 --mllvm=-unroll-runtime=false
exec wasm-ld-19 "\$@" "$root/build/callbacks.o" -z stack-size=4194304 --emit-relocs
LINK
chmod +x build/wasm-ld
rm -f build/linked.wasm     # Blood does not see a change of callbacks.o.
# Blood recognizes the Clang driver by its name and enables ThinLTO.
ln -sf ../tools/wasm_grow.py build/clang-19
# The cache also contains ThinLTO output. A change to either driver can change the code.
BLOOD_CACHE_DIR=${XDG_CACHE_HOME:-$HOME/.cache}/hemobyte/clang-$(cat tools/wasm_grow.py build/wasm-ld | cksum | cut -d' ' -f1) \
BLOOD_CC=$root/build/clang-19 BLOOD_RELEASE_CC=$root/build/clang-19 \
BLOOD_WASM_LD=$root/build/wasm-ld blood build --release --opt 2 hemobyte-c \
    --target wasm32-unknown-unknown --emit cdylib -o build/linked.wasm
linked=build/linked.wasm
grep -aq bytes_grow "$linked" || { echo 'Missing shared Blood buffer growth path' >&2; exit 1; }
grep -aq bytes_cow_ "$linked" || { echo 'Missing Blood buffer copy helpers' >&2; exit 1; }
if [[ ${KEEP_TRAP_LOCATIONS:-0} != 1 ]]; then
    python3 -B tools/wasm_traps.py "$linked" build/compact.wasm
    linked=build/compact.wasm
fi
modules=(wasm/hemobyte.wasm wasm/intl.wasm wasm/extras.wasm)
python3 tools/wasm_split.py "$linked" "${modules[@]}"
# Inlining would make the frames of the recursive functions larger, and deep source would overflow the stack of the JavaScript engine.
for file in "${modules[@]}"; do
    # Do not undo the joining of nearby segments in the engine.
    flags=()
    if [[ $file == wasm/hemobyte.wasm ]]; then flags+=(--skip-pass=memory-packing); fi
    wasm-opt -Oz --all-features --always-inline-max-function-size=0 --flexible-inline-max-function-size=0 \
        --one-caller-inline-max-function-size=0 "${flags[@]}" "$file" -o "$file"
done
ls -l wasm/*.wasm

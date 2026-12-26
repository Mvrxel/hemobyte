#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
root=$PWD
mkdir -p build
tmp=$(mktemp -d "$root/build/site.XXXXXXXX")
trap 'rm -rf "$tmp"' EXIT

# Use the real C host and the page's frame renderer in a single module, with a smaller locale set.
python3 tools/intl_subset.py --output "$tmp/work" en de pl ja
cp -r site/web "$tmp/work/"
cp examples/c_host/src/*.blood "$tmp/work/web/src/"
echo 'Workspace { members: ["engine", "web", "examples/task_map"] }' > "$tmp/work/workspace.blood"
clang-19 --target=wasm32 -O2 -c wasm/callbacks.c -o "$tmp/work/callbacks.o"
cd "$tmp/work"
BLOOD_WASM_LD="$root/site/web/ld.sh" blood build --release --opt 3 hemobyte-web \
    --target wasm32-unknown-unknown --emit cdylib -o "$tmp/page.wasm"
gzip -9nc "$tmp/page.wasm" > "$root/build/page.wasm.gz"

#!/usr/bin/env bash
# Run from the repository root, after tools/references.sh. NAME REVISION builds one host.
set -euo pipefail
mkdir -p build/reuse
if [[ $# == 0 ]]; then
    clang-19 -O3 -I.deps/quickjs bench/reuse/reuse.c .deps/quickjs/.obj/{quickjs,dtoa,libregexp,libunicode,cutils}.o -lm -lpthread -ldl -o build/reuse/qjs
    clang-19 -O3 -I.deps/quickjs-ng bench/reuse/reuse.c build/quickjs-ng/libqjs.a -lm -lpthread -ldl -o build/reuse/qjs-ng
    exit
fi
[[ $1 =~ ^[a-zA-Z0-9_-]+$ ]]
dir=$(mktemp -d "$PWD/build/reuse/source-XXXXXXXX")
trap 'rm -rf "$dir"' EXIT
if [[ $2 == . ]]; then
    cp -R engine cli "$dir/"
else
    git archive "$2" engine cli | tar x -C "$dir"
fi
echo 'Workspace { members: ["engine", "cli"] }' > "$dir/workspace.blood"
cp cli/package.blood "$dir/cli/"
entry=reuse
if [[ ${3:-} == --prepared ]]; then entry=reuse_prepared; fi
cp "bench/reuse/$entry.blood" "$dir/cli/src/"
out="$PWD/build/reuse/$1"
(cd "$dir" && blood build --release "$entry.main" -o "$out")

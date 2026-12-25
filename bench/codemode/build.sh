#!/usr/bin/env bash
# usage: bench/codemode/build.sh OUT references        the QuickJS hosts, from the profiles of the fast references
#        bench/codemode/build.sh OUT hemobyte PROFILE  the hemobyte hosts of this checkout. PROFILE is what tools/release.py wrote beside
#                                                      the shell.main it built from the same source. Only the Blood host uses it.
# Run from the repository root. See docs/benchmark.md.
set -euo pipefail
out=$(realpath -m "$1") host=$PWD/bench/codemode/host
mkdir -p "$out"
flags=(-std=gnu11 -Wall -Wextra -O3 -march=x86-64-v3 -ffp-contract=off -fuse-ld=lld-19)

case $2 in
references)
    # The objects of the two release builds hold LLVM code that was compiled with their profiles. The link optimizes them with the host.
    objects=build/quickjs-fast/.obj pad=build/quickjs-fast.pad
    clang-19 "${flags[@]}" -flto -isystem build/quickjs-fast "$host"/{main,qjs}.c \
        $objects/{quickjs,dtoa,libregexp,libunicode,cutils}.o $objects/{intl,temporal}/*.o $pad.o \
        -Wl,--symbol-ordering-file=$pad.order -Wl,--no-warn-symbol-ordering -lm -lpthread -ldl -o "$out/qjs"
    options=$(python3 -c 'import json; print(json.load(open("build/references.json"))["references"]["quickjs-ng-fast"]["link"])')
    clang-19 "${flags[@]}" -flto -DQUICKJS_NG -isystem .deps/quickjs-ng "$host"/{main,qjs}.c build/quickjs-ng-fast/libqjs.a \
        $options -lm -lpthread -ldl -o "$out/qjs-ng"
    ;;
hemobyte)
    profile=$(realpath "$3")
    mkdir -p "$out"/{hb-c,hb-c-fast}.lib
    # hb-c is what examples/c_host/README.md says to build, and hb-c-fast is the release build of the same library.
    blood build --release hemobyte-c --emit cdylib --emit-header "$out/hb-c.lib/hemobyte.h" -o "$out/hb-c.lib/libhemobyte.so"
    python3 tools/release.py --entry hemobyte-c -o "$out/hb-c-fast.lib/libhemobyte.so"
    for name in hb-c hb-c-fast; do
        clang-19 "${flags[@]}" "-I$out/$name.lib" "$host"/{main,hb}.c "-L$out/$name.lib" -lhemobyte -lpthread "-Wl,-rpath,\$ORIGIN/$name.lib" -o "$out/$name"
    done
    # The Blood host is no part of the product, so it gets a workspace of its own.
    work=$(mktemp -d "$out/work-XXXXXX")
    trap 'rm -rf "$work"' EXIT
    cp -r engine bench/codemode/blood "$work/"
    echo 'Workspace { members: ["engine", "blood"] }' > "$work/workspace.blood"
    (cd "$work" && blood build --release --lto full --pgo "use=$profile" codemode.main -o "$out/hb")
    ;;
*) echo "usage: $0 OUT references | OUT hemobyte PROFILE" >&2; exit 2 ;;
esac

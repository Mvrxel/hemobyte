#!/usr/bin/env bash
# On Debian 13 x64, bundle the tested Mac build with three Linux builds. No publishing credentials needed.
set -euo pipefail
cd "$(dirname "$0")/.."
version=$(python3 -c 'import json; print(json.load(open("wasm/package.json"))["version"])')
[[ $version =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]
epoch=$(git show -s --format=%ct HEAD)
tmp=$(mktemp -d "$PWD/build/binaries.XXXXXXXX")
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/dist" "$tmp/licenses/blood" "$tmp/build" "$tmp/wasm" "$tmp/tests"
cp docs/*-license.txt "$tmp/licenses/"
toolchain=$(dirname "$(readlink -f "$(command -v blood)")")
cp "$toolchain"/{LICENSE,THIRD-PARTY-NOTICES.md,UNICODE-LICENSE.txt} "$tmp/licenses/blood/"
sed -n '/PROMPT_SCRIPT: .*\/\*/,/^ \*\//{ /^ \*/!d; /^ \*\//d; s/^ \* \{0,1\}//; p; }' \
    cli/src/prompt_script.blood > "$tmp/licenses/quickjs-repl.txt"
grep -q 'Permission is hereby granted' "$tmp/licenses/quickjs-repl.txt"

archive() {
    local name=$1 exe=$2
    mkdir "$tmp/$name"
    cp -R LICENSE "$tmp/licenses" "$tmp/$name/"
    install -m 755 "$exe" "$tmp/$name/"
    tar --sort=name --mtime="@$epoch" --owner=0 --group=0 --numeric-owner -C "$tmp" -cf - "$name" |
        gzip -n -9 > "$tmp/dist/$name.tar.gz"
    tar -xzf "$tmp/dist/$name.tar.gz" -C "$tmp/build"
    diff -r "$tmp/$name" "$tmp/build/$name"
    test -x "$tmp/build/$name/${exe##*/}"
}

(cd build/macos-arm64 && sha256sum -c --strict hemobyte.sha256)
archive "hemobyte-$version-macos-arm64" build/macos-arm64/hemobyte

# Test the extracted archives without replacing the developer's build/hemobyte.
tools/references.sh quickjs quickjs-ng
cp -R tests/cli "$tmp/tests/"
cp wasm/package.json "$tmp/wasm/"
ln -s "$PWD"/build/{qjs,qjs-ng} "$tmp/build/"
ln -s "$PWD/tools" "$tmp/tools"
for platform in linux-x64-v2 linux-arm64 linux-x64-v3; do
    exe=hemobyte
    glibc=2.36
    case $platform in
        linux-x64-v2)
            BLOOD_CPU=x86-64-v2 blood build --release --lto full shell.main -o "$tmp/$exe"
            ;;
        linux-arm64)
            glibc=2.34
            BLOOD_CPU=generic blood build --release --target linux-arm64 --lto full shell.main -o "$tmp/$exe"
            ;;
        linux-x64-v3)
            exe=hemobyte-jit
            python3 -u tools/release.py --entry native.main -o "$tmp/$exe"
            ;;
    esac
    required=$(readelf -V "$tmp/$exe" | grep -oE 'GLIBC_[0-9.]+' | sort -V | tail -1)
    dpkg --compare-versions "${required#GLIBC_}" le "$glibc"
    name=$exe-$version-$platform
    archive "$name" "$tmp/$exe"
    binary=$tmp/build/$name/$exe
    rm -f "$tmp/build/hemobyte"
    if [[ $platform == linux-arm64 ]]; then
        printf '#!/bin/bash\nexec qemu-aarch64 -cpu cortex-a53 -L /usr/aarch64-linux-gnu %q "$@"\n' "$binary" > "$tmp/build/hemobyte"
        chmod +x "$tmp/build/hemobyte"
    else
        ln -s "$binary" "$tmp/build/hemobyte"
    fi
    if [[ $platform == linux-x64-v2 ]]; then
        test "$(qemu-x86_64 -cpu Nehalem "$binary" -e 'print(12 * 3.5)')" = 42
    fi
    python3 -m unittest discover -s "$tmp/tests/cli"
done

(cd "$tmp/dist" && sha256sum ./*.tar.gz | sed 's|  \./|  |' | tee SHA256SUMS)
mkdir -p build/binaries
cp "$tmp/dist/"* build/binaries/

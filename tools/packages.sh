#!/usr/bin/env bash
# Build and test the archives without registry credentials. See docs/publishing.md.
set -euo pipefail
cd "$(dirname "$0")/.."
target=${1:-preview}
case "$target" in
    preview|npm|pypi) ;;
    *) echo 'Usage: bash tools/packages.sh [preview|npm|pypi]' >&2; exit 2 ;;
esac
version=$(python3 -c 'import json; print(json.load(open("wasm/package.json"))["version"])')
mkdir -p build/packages
tmp=$(mktemp -d "$PWD/build/pack.XXXXXXXX")
trap 'rm -rf "$tmp"' EXIT

if [[ $target != pypi ]]; then
    npm --prefix wasm run build
    npm pack ./wasm --pack-destination "$tmp"
    tarball="$tmp/hemobyte-$version.tgz"
    npm install --prefix "$tmp" --no-audit --no-fund --ignore-scripts "$tarball"
    (
        cd "$tmp"
        node --input-type=module <<'JS'
import assert from 'node:assert/strict';
import { Done, Sandbox } from 'hemobyte';
import { Vm } from 'hemobyte/vm';
const box = new Sandbox({ tools: { price: { read: item => item === 'bolt' ? 1234.5 : null } } });
const result = await box.run('return new Intl.NumberFormat("en-US").format(await price("bolt"))');
assert.ok(result instanceof Done);
assert.equal(result.value, '1,234.5');
const vm = new Vm();
assert.equal(vm.eval('6 * 7'), 42);
vm.free();
JS
    )
    cp "$tarball" build/packages/
fi

if [[ $target != npm ]]; then
    python3 -m venv "$tmp/tools"
    "$tmp/tools/bin/pip" install --quiet --disable-pip-version-check build==1.6.1 auditwheel==6.8.2 twine==7.0.0 patchelf==0.17.2.4
    "$tmp/tools/bin/python" -m build --wheel --outdir "$tmp/raw"
    PATH="$tmp/tools/bin:$PATH" auditwheel repair --plat manylinux_2_36_x86_64 -w "$tmp" "$tmp"/raw/*.whl
    wheel="$tmp/hemobyte-$version-py3-none-manylinux_2_36_x86_64.whl"
    "$tmp/tools/bin/twine" check --strict "$wheel"
    python3 -m venv "$tmp/consumer"
    "$tmp/consumer/bin/pip" install --no-index "$wheel"
    result=$(sed -n '/^```python$/,/^```$/{p;/^```$/q}' docs/python.md | sed '1d;$d' | "$tmp/consumer/bin/python" -I)
    test "$result" = "New regressions: ['cart']"
    HEMOBYTE_LIBRARY="$PWD/build/python/libhemobyte.so" python3 -m unittest discover -s examples/c_host
    cp "$wheel" build/packages/
fi

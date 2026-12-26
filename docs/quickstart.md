# Run your first script

Start with one tool: `price`. A script can ask for the price of a bolt, but only your program knows how to look it up. Twelve bolts at 3.50 should cost **42**.

## Build from source

Use Debian 13 on x86-64 with AVX2, Git, curl and passwordless `sudo` for the pinned build packages. The setup script installs Blood 0.0.23 in `~/.blood`. Install Node 22+ with npm separately for the JavaScript examples.

```sh
git clone https://github.com/Mvrxel/hemobyte.git
cd hemobyte
.agents/setup
export PATH="$HOME/.local/bin:$PATH"
```

Run the following commands from the repository root. You only need to build the host you choose.

## Node and TypeScript

Build both WebAssembly modules. The package resolves its own name from inside `wasm/`, so no registry install is needed.

```sh
npm --prefix wasm run build
```

Save this as `wasm/price.mjs` and run `node wasm/price.mjs`:

```js
import { Sandbox } from 'hemobyte';

const sandbox = new Sandbox({ steps: 100_000, maxCalls: 1 });
const total = await sandbox.run('return 12 * await price("bolt")', {
    tools: { price: item => item === 'bolt' ? 3.5 : null },
    timeoutMs: 2000,
});
console.log(total); // 42
```

The host runs `price`. The script sees a promise and awaits its answer. Try calling `price` twice in the same script: the second call stops the run with `call_limit`. A new `run` gets a fresh budget.

The same import works from TypeScript. To run a script that itself contains types, [enable type stripping](../wasm/README.md#run-typescript). It doesn't check the types.

## Use the package in another project

After building, run `npm pack ./wasm` at the repository root. In your other project, run `npm install /path/to/hemobyte-0.1.0.tgz` with the path to the resulting file. Keep both `.wasm` files from the same build. For Workers, see [bundling and CPU limits](../wasm/README.md#in-a-worker).

## Python and C

```sh
blood build --release hemobyte-c --emit cdylib --emit-header build/hemobyte.h -o build/libhemobyte.so
```

Run this with Python 3.11+ at the repository root:

```python
import asyncio
from examples.c_host.sandbox import Sandbox

box = Sandbox('build/libhemobyte.so')
prices = {'bolt': 3.5}
print(asyncio.run(box.run('return 12 * await price("bolt")', {'price': prices.get})))
```

You can also [handle each call directly from C](../examples/c_host/README.md). Use the header, shared library and Python wrapper from the same revision.

## Command line

```sh
blood build --release shell.main -o build/hemobyte
build/hemobyte --version
build/hemobyte --steps 100000 --memory-limit 16M -e 'print(12 * 3.5)'
```

The CLI can read files. Writing requires `--allow-write`. Use `--help` for options; its first line describes QuickJS command-line compatibility. Use `--version` to identify hemobyte itself.

## Before running agent code

The embedded engine has no built-in network or file access. Your tools can still access both. Validate arguments and permissions in the host, keep saved sessions private, and use [process isolation](../examples/supervised/README.md) for hostile code. VM budgets don't isolate a process or stop a tool that is already running.

Next, [approve a refund and repair a broken script](refunds.md).

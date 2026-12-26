# Run your first script

Choose [Node](#node-and-typescript) or [Python](#python) to give a script a `price` tool. It calls the tool once and returns **42** for 12 bolts at 3.50 each. To run JavaScript directly in your terminal, [download the CLI](#command-line).

## Start with an agent

Paste this into your coding agent for a one-off run:

```text
Read https://hemobyte.dev/skill.md, set up hemobyte and run the price example.
```

To keep the instructions in your project, run the [skills CLI](https://github.com/vercel-labs/skills) with Node 22.20+ from the project root:

```sh
npx skills add Mvrxel/hemobyte
```

Choose your agent and project scope. [using-hemobyte](https://hemobyte.dev/skill.md) covers installation, tool access and budgets. [resuming-hemobyte](https://hemobyte.dev/checkpoints.md) covers approvals and recovery. To try the second skill, ask your agent to run the mock issue example and check how many times it creates an issue. The count should stay at one after the repair.

## Node and TypeScript

Install the [npm package](https://www.npmjs.com/package/hemobyte) in your project with Node 22+:

```sh
npm install hemobyte
```

Save this as `price.mjs` and run `node price.mjs`:

```js
import { Sandbox } from 'hemobyte';

const sandbox = new Sandbox({ steps: 100_000, maxCalls: 1 });
const total = await sandbox.run('return 12 * await price("bolt")', {
    tools: { price: { read: true, run: item => item === 'bolt' ? 3.5 : null } },
    timeoutMs: 2000,
});
console.log(total); // 42
```

The host runs `price`. The script sees a promise and awaits its answer. Try calling `price` twice in the same script: the second call stops the run with `call_limit`. A new `run` gets a fresh budget.

The same import works from TypeScript and [Cloudflare Workers](../wasm/README.md#in-a-worker). To run a script that itself contains types, [enable type stripping](../wasm/README.md#run-typescript). It doesn't check the types.

## Python

The [PyPI wheel](https://pypi.org/project/hemobyte/) supports **Python 3.11+ on Linux x86-64 with glibc 2.36+**. In your virtual environment:

```sh
pip install hemobyte
```

Save this as `price.py` and run `python price.py`:

```python
import asyncio
from hemobyte import Sandbox, Tool

box = Sandbox(steps=100_000, max_calls=1)
prices = {'bolt': 3.5}
tools = {'price': Tool(prices.get, read=True)}
print(asyncio.run(box.run('return 12 * await price("bolt")', tools, seconds=2)))  # 42
```

Inside an async function, use `await box.run(...)` directly. See the [Python API](../examples/c_host/README.md#run-a-script-from-python) for async tools and error handling.

## Before running agent code

The embedded engine has no built-in network or file access. Your tools can still access both. Validate arguments and permissions in the host, keep saved sessions private, and use [process isolation](../examples/supervised/README.md) for hostile code. VM budgets don't isolate a process or stop a tool that is already running.

Next, [approve a refund and repair a broken script](refunds.md).

## Command line

[Download the CLI for Linux or macOS](https://hemobyte.dev/#downloads) and [SHA256SUMS](https://github.com/Mvrxel/hemobyte/releases/download/v0.1.0/SHA256SUMS) into the same directory. You don't need Node.js, Python or Blood.

Open a terminal in that directory. Set `archive` to the filename you downloaded. This example uses the Linux x64 interpreter.

On macOS, replace `sha256sum -c -` with `shasum -a 256 -c -`. The build isn't notarized by Apple, so macOS may block the first launch.

```sh
archive=hemobyte-0.1.0-linux-x64-v2.tar.gz
grep -F "  $archive" SHA256SUMS | sha256sum -c - &&
tar -xzf "$archive" &&
cd "${archive%.tar.gz}"
```

If verification fails, stop. Once you see `OK`, run the CLI from the extracted directory. For the optional [JIT](native-tier.md) on Linux x86-64-v3, use `./hemobyte-jit` instead.

```sh
./hemobyte --version
./hemobyte --steps 100000 --memory-limit 16M -e 'print(12 * 3.5)'  # 42
```

The CLI can read files. Writing requires `--allow-write`. Use `--help` for options; its first line describes QuickJS command-line compatibility. Use `--version` to identify hemobyte itself.

## Build from source

To build the CLI or C library yourself, use Debian 13 on x86-64 with AVX2, Git, curl and passwordless `sudo` for the pinned build packages. The setup script installs Blood 0.0.23 in `~/.blood`.

```sh
git clone https://github.com/Mvrxel/hemobyte.git
cd hemobyte
.agents/setup
export PATH="$HOME/.local/bin:$PATH"
```

Run the following commands from the repository root. You only need to build the host you choose.

### Use the package in another project

For a local npm build, run `npm --prefix wasm run build` with Node 22+, then `npm pack ./wasm`. In your other project, run `npm install` with the path to the resulting `.tgz` file. Keep both `.wasm` files from the same build.

### Python and C

```sh
blood build --release hemobyte-c --emit cdylib --emit-header build/hemobyte.h -o build/libhemobyte.so
```

To test this build from the repository root, import `Sandbox, Tool` from `examples.c_host.sandbox` and pass `'build/libhemobyte.so'` as the first `Sandbox` argument. You can also [handle each call directly from C](../examples/c_host/README.md). Use the header, shared library and Python wrapper from the same revision.

### Build the CLI

```sh
blood build --release shell.main -o build/hemobyte
build/hemobyte --version
build/hemobyte --steps 100000 --memory-limit 16M -e 'print(12 * 3.5)'
```

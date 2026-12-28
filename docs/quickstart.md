# Run your first script

Choose [Node](#node-and-typescript) or [Python](#python) to give a script one tool. It compares the CI results of a pull request with those of `main` and returns only the tests that the pull request broke. To run JavaScript directly in your terminal, [download the CLI](#command-line).

## Start with an agent

Paste this into your coding agent. It needs an empty directory and Node 22+:

```text
Read https://hemobyte.dev/skill.md and try hemobyte: run its CI example in an empty directory and show me the result.
```

To keep the instructions in your project, run the [skills CLI](https://github.com/vercel-labs/skills) with Node 22.20+ from the project root:

```sh
npx skills add Mvrxel/hemobyte
```

Choose your agent and project scope. [using-hemobyte](https://hemobyte.dev/skill.md) covers installation, tool access and budgets. [resuming-hemobyte](https://hemobyte.dev/checkpoints.md) covers approvals and recovery. To try the second skill, ask your agent to run its example. The script asks before it posts a comment, then goes on without reading the results again.

## Node and TypeScript

Install the [npm package](https://www.npmjs.com/package/hemobyte) in your project with Node 22+:

```sh
npm install hemobyte
```

Save this as `ci.mjs` and run `node ci.mjs`:

```js
import { Sandbox } from 'hemobyte';

// Stand-in for your CI. Swap it for files, an API or an MCP tool.
const ci = {
    main: { login: 'passed', cart: 'passed', export: 'failed' },
    pr: { login: 'passed', cart: 'failed', export: 'failed' },
};
const sandbox = new Sandbox({ tools: { getResults: { read: branch => ci[branch] } } });

// This is the part that a model writes.
const script = `
    const [main, pr] = await Promise.all([getResults('main'), getResults('pr')]);
    return Object.keys(pr).filter(test => pr[test] === 'failed' && main[test] === 'passed');
`;
const { value } = await sandbox.run(script);
console.log('New regressions:', value); // New regressions: [ 'cart' ]
```

The script read six results and returned one name. `export` failed on both branches, so it isn't new. The script can call `getResults` and nothing else: no files, no network. To see a limit, pass `maxCalls: 1` beside `tools`: the second call then ends the run with `call_limit`.

The same import works from TypeScript and [Cloudflare Workers](../wasm/README.md#in-a-worker). To run a script that itself contains types, [enable type stripping](../wasm/README.md#run-typescript). It doesn't check the types.

## Python

The [PyPI wheel](https://pypi.org/project/hemobyte/) supports **Python 3.11+ on Linux x86-64 with glibc 2.36+**. In your virtual environment:

```sh
pip install hemobyte
```

Save this as `ci.py` and run `python ci.py`:

```python
import asyncio
from hemobyte import Sandbox, Tool

# Stand-in for your CI. Swap it for files, an API or an MCP tool.
ci = {
    "main": {"login": "passed", "cart": "passed", "export": "failed"},
    "pr": {"login": "passed", "cart": "failed", "export": "failed"},
}
box = Sandbox({"getResults": Tool(read=ci.get)})

# This is the part that a model writes.
script = """
    const [main, pr] = await Promise.all([getResults('main'), getResults('pr')]);
    return Object.keys(pr).filter(test => pr[test] === 'failed' && main[test] === 'passed');
"""
result = asyncio.run(box.run(script))
print("New regressions:", result.value)  # New regressions: ['cart']
```

Inside an async function, use `await box.run(...)` directly. See the [Python API](../examples/c_host/README.md#run-a-script-from-python) for async tools and error handling.

## Before running agent code

The embedded engine has no built-in network or file access. Your tools can still access both. Validate arguments and permissions in the host, keep saved sessions private, and use [process isolation](../examples/supervised/README.md) for hostile code. VM budgets don't isolate a process or stop a tool that is already running.

Next, [approve a write and fix a script after it](approvals.md), or [add a code mode to your harness](harness.md).

## Command line

[Download the CLI for Linux or macOS](https://hemobyte.dev/#downloads) and [SHA256SUMS](https://github.com/Mvrxel/hemobyte/releases/download/v0.1.5/SHA256SUMS) into the same directory. You don't need Node.js, Python or Blood.

Open a terminal in that directory. Set `archive` to the filename you downloaded. This example uses the Linux x64 interpreter.

On macOS, replace `sha256sum -c -` with `shasum -a 256 -c -`. The build isn't notarized by Apple, so macOS may block the first launch.

```sh
archive=hemobyte-0.1.5-linux-x64-v2.tar.gz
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

For a local npm build, run `npm --prefix wasm run build` with Node 22+, then `npm pack ./wasm`. In your other project, run `npm install` with the path to the resulting `.tgz` file. Keep all three `.wasm` files from the same build.

### Python and C

```sh
blood build --release hemobyte-c --emit cdylib --emit-header build/hemobyte.h -o build/libhemobyte.so
```

To test this build from the repository root, import `Sandbox, Tool` from `examples.c_host.sandbox` and pass `library='build/libhemobyte.so'` to `Sandbox`. You can also [handle each call directly from C](../examples/c_host/README.md). Use the header, shared library and Python wrapper from the same revision.

### Build the CLI

```sh
blood build --release shell.main -o build/hemobyte
build/hemobyte --version
build/hemobyte --steps 100000 --memory-limit 16M -e 'print(12 * 3.5)'
```

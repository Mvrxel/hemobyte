# Run your first script

A script gets one tool, compares the CI results of a pull request with those of `main` and returns the test that the pull request broke. Start [with your coding agent](#start-with-an-agent), in [Node](#node-and-typescript) or in [Python](#python).

## Start with an agent

Paste this into your coding agent. It needs an empty directory and Node 22+:

```text
Read https://hemobyte.dev/skill.md and try hemobyte: run its CI example in an empty directory and show me the result.
```

To keep the skills in your project, run the [skills CLI](https://github.com/vercel-labs/skills) with Node 22.20+ from the project root and choose your agent and the project scope:

```sh
npx skills add Mvrxel/hemobyte
```

| Skill | Ask your agent to |
| --- | --- |
| [using-hemobyte](https://hemobyte.dev/skill.md) | try hemobyte, define tools or set limits |
| [adding-code-mode](https://hemobyte.dev/code-mode.md) | add a code mode to your own harness |
| [resuming-hemobyte](https://hemobyte.dev/checkpoints.md) | ask before a write, continue a pause or repair a failed script |
| [migrating-hemobyte](https://hemobyte.dev/migrate.md) | move code from 0.2.0 to 0.3.0 |

## Node and TypeScript

With Node 22+, run `npm install hemobyte`. Save this as `ci.mjs` and run `node ci.mjs`:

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

`export` failed on both branches, so it isn't new. The script can call `getResults` and nothing else: no files, no network. To see a limit, pass `maxCalls: 1` beside `tools`. The second call then ends the run with `call_limit`.

The same import works in TypeScript and in [Cloudflare Workers](workers.md).

## Python

You need Python 3.11+ on Linux x86-64 with glibc 2.36+. In your virtual environment, run `pip install hemobyte`. Save this as `ci.py` and run `python ci.py`:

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

Inside an async function, use `await box.run(...)`. The [Python guide](python.md) has approvals, repair and all options.

## Before running agent code

- **Limits don't isolate a process.** Use [a separate process](../examples/supervised/README.md) for hostile code.
- Your tools can still reach files and the network. Check arguments and permissions in them.
- A limit does not stop a tool that is already running.

Next: [approve a write and fix a script after it](approvals.md), or [add a code mode to your harness](harness.md).

## Command line

[Download the CLI for Linux or macOS](https://hemobyte.dev/#downloads) and [SHA256SUMS](https://github.com/Mvrxel/hemobyte/releases/download/v0.1.5/SHA256SUMS) into the same directory. You don't need Node.js, Python or Blood.

Set `archive` to the file you downloaded. On macOS, use `shasum -a 256 -c -` instead of `sha256sum -c -`.

```sh
archive=hemobyte-0.1.5-linux-x64-v2.tar.gz
grep -F "  $archive" SHA256SUMS | sha256sum -c - &&
tar -xzf "$archive" &&
cd "${archive%.tar.gz}"
```

If verification fails, stop. Once you see `OK`, run the CLI from the extracted directory:

```sh
./hemobyte --version
./hemobyte --steps 100000 --memory-limit 16M -e 'print(12 * 3.5)'  # 42
```

The CLI can read files. Writing needs `--allow-write`. `--help` lists the options. The optional [JIT](native-tier.md) build for Linux x86-64-v3 is called `./hemobyte-jit`. The macOS build isn't notarized by Apple, so macOS may block the first launch.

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

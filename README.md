<p align="center"><img src="docs/images/hemobyte.gif" width="440" alt="hemobyte"></p>

<h3 align="center">A JavaScript engine for agents</h3>

<p align="center">Run agent scripts inside your app. Choose their tools, set limits and approve writes.<br>Fix a failed script and go on without repeating its writes.<br>Written in <a href="https://blood-lang.org">Blood</a>.</p>

<p align="center">
  <a href="https://hemobyte.dev/">Website</a> &nbsp;·&nbsp;
  <a href="https://hemobyte.dev/docs/">Docs</a> &nbsp;·&nbsp;
  <a href="#quick-start">Quick&nbsp;start</a> &nbsp;·&nbsp;
  <a href="#download-the-cli">Download</a> &nbsp;·&nbsp;
  <a href="#limits">Limits</a> &nbsp;·&nbsp;
  <a href="#performance">Performance</a> &nbsp;·&nbsp;
  <a href="#build">Build</a>
</p>

## Quick start

### With your coding agent

Paste this into it. The agent needs an empty directory and Node 22+:

```txt
Read https://hemobyte.dev/skill.md and try hemobyte: run its CI example in an empty directory and show me the result.
```

### By hand

| Host | Install |
| --- | --- |
| Node.js 22+ or [Cloudflare Workers](docs/workers.md) | `npm install hemobyte` |
| Python 3.11+ on Linux x86-64, glibc 2.36+ | `pip install hemobyte` |
| [C](examples/c_host/README.md), [Blood](examples/embed/README.md) | [Build from source](#build) |
| Terminal | [Download the CLI](#download-the-cli) |

A pull request turned CI red. Which tests did it break? Save this as `ci.mts` and run `node ci.mts`:

```ts
import { Sandbox } from 'hemobyte';

// Stand-in for your CI. Swap it for files, an API or an MCP tool.
const ci = {
    main: { login: 'passed', cart: 'passed', export: 'failed' },
    pr: { login: 'passed', cart: 'failed', export: 'failed' },
};
const sandbox = new Sandbox({ tools: { getResults: { read: (branch: 'main' | 'pr') => ci[branch] } } });

// This is the part that a model writes.
const script = `
    const [main, pr] = await Promise.all([getResults('main'), getResults('pr')]);
    return Object.keys(pr).filter(test => pr[test] === 'failed' && main[test] === 'passed');
`;
const { value } = await sandbox.run(script);
console.log('New regressions:', value); // New regressions: [ 'cart' ]
```

The script read six results and returned one name. It can call `getResults` and nothing else: no files, no network.

<details>
<summary><b>Python</b></summary>

Save this as `ci.py` and run `python ci.py`.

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

[Python guide](docs/python.md)

</details>

<details>
<summary><b>C</b></summary>

```c
#include <stdio.h>
#include "hemobyte.h"
#define S(x) (const uint8_t *)x, sizeof x - 1

int main(void) {
    if (blood_thread_enter()) return 1;
    uint64_t run = hb_start(
        S("export default async () => 12 * await price('bolt')"),
        S("null"), S("[\"price\"]"));   // input, tools

    uint8_t name[64], data[1024];
    hbc_Event e;
    while ((e = hb_next(run, name, sizeof name, data, sizeof data)).kind == hbc_Kind_Call)
        hb_reply(run, e.call, false, S("3.5"));

    printf("%.*s\n", (int)e.data_len, data);   // 42
    hb_release(run);
    blood_thread_leave();
}
```

[C guide](examples/c_host/README.md)

</details>

<details>
<summary><b>Blood</b></summary>

```blood
layer Shop: hb.Host {
    fn call(mut vm: hb.Vm, _id: u32, c: hb.Call) -> hb.Value fails { hb.Stop } {
        hb.Value.num(3.5)
    }
    fn load(_name: str, _from: str) -> Option<Vec<u8>> { .None }   // no imports
    fn write(_stream: u8, _bytes: [u8]) {}
    fn now_ms() -> f64 { 0.0 }
    fn seed() -> u64 { 1 }
}

// Inside `provide { Shop } { ... }`:
let vm = hb.Vm.new(hb.Limits { steps: 100_000 })
vm.host_fn("price", 1, 1)?
let total = vm.eval(b"12 * price('bolt')", "app.js", false)?   // 42
```

[Blood guide](examples/embed/README.md)

</details>

## Give the script tools

| Tool | When to use it |
| --- | --- |
| `{ read: fn }` | It only looks something up. hemobyte may call it again |
| `{ write: fn, approve: true }` | It changes something, and a person agrees to each call first |
| `{ write: fn }` or just `fn` | It changes something and goes out at once |

Arguments and answers cross as JSON. Check both permissions and arguments inside your function. `run` returns `{ status: 'done', value }`, or `{ status: 'paused' }` while a call waits. A failure throws a `ScriptError` with the message, the line and suggestions that a model can use to correct its script.

[Add a code mode to your agent](docs/harness.md) · [All options in TypeScript](docs/typescript.md) · [in Python](docs/python.md)

## Ask before a write

Now the script also comments on the pull request. It pauses there, and after your approval it goes on without reading the results again. Save this as `comment.mjs` and run `node comment.mjs`. The comments stay in memory.

```js
import { Sandbox } from "hemobyte"

const ci = { main: { login: "passed", cart: "passed" }, pr: { login: "passed", cart: "failed" } }
const comments = []
let reads = 0
const sandbox = new Sandbox({
  tools: {
    getResults: { read: branch => (reads++, ci[branch]) },
    comment: { write: text => ({ id: comments.push(text) }), approve: true },
  },
})
const script = `
  const [main, pr] = await Promise.all([getResults("main"), getResults("pr")])
  const broken = Object.keys(pr).filter(test => pr[test] === "failed" && main[test] === "passed")
  return await comment("New regressions: " + broken.join(", "))
`
const paused = await sandbox.run(script)
const [call] = paused.pending
console.log(`${call.tool}(${call.args}) waits. Reads: ${reads}, comments: ${comments.length}`)

// A person agrees to exactly this call.
const { value } = await sandbox.resume(paused.state, { checkpoint: paused.checkpoint, approve: [call.id] })
console.log(`Comment ${value.id} sent. Reads: ${reads}, comments: ${comments.length}`)
```

```text
comment(New regressions: cart) waits. Reads: 2, comments: 0
Comment 1 sent. Reads: 2, comments: 1
```

**Use each checkpoint once.** Two runs from the same checkpoint and approval both send the call. If you keep checkpoints in a database, take one out in the same step that reads it.

If a script fails after a write, give the corrected script `error.checkpoint`. It starts at line 1, and writes that were made return their recorded answers instead of going out twice.

[Walk through an approval and a repair](docs/approvals.md) · [Checkpoint rules](docs/checkpoint.md)

## Skills for coding agents

Install them in your project with `npx skills add Mvrxel/hemobyte`:

| Skill | Task |
| --- | --- |
| [using-hemobyte](.agents/skills/using-hemobyte/SKILL.md) | Try it, define tools, set limits |
| [adding-code-mode](.agents/skills/adding-code-mode/SKILL.md) | Give the model in your own harness one tool that runs scripts |
| [resuming-hemobyte](.agents/skills/resuming-hemobyte/SKILL.md) | Ask before a write, continue a pause, repair a failed script |
| [migrating-hemobyte](.agents/skills/migrating-hemobyte/SKILL.md) | Move code from 0.2.0 to 0.3.0 |

## Limits

> [!IMPORTANT]
> Limits do not isolate a script from your process. Run hostile code in [a process of its own](examples/supervised/README.md). Keep checkpoints and saved sessions where only the host can write: they contain tool data and can authorize writes.

| Default | TypeScript | Python and C |
| --- | ---: | ---: |
| Steps | 20,000,000 | 100,000 |
| Memory | 32 MiB | 16 MiB |
| Tool calls, waiting at once | 1,000, 100 | 32, 8 |
| Data per input, argument list, reply and result | 4 MiB | 8 KiB |
| Source | 1 MiB | 32 KiB |

You can raise or lower each one in [TypeScript](docs/typescript.md#limits), [Python](docs/python.md#limits) and [C](docs/c-reference.md#choose-your-own-budgets). Scripts usually stop within a few hundredths of a second of the time limit, but it is not a hard deadline.

Checkpoints, plans, sessions and TypeScript syntax in scripts are experimental. **Coming from 0.2.0? 0.3.0 changes what `run` returns.** [Migrate](docs/migrate.md) · [Release notes](CHANGELOG.md)

## Conformance

**103,956 of 103,970** test262 runs pass, and none crashes or times out. The suite covers modules, async generators, decorators, `using`, `Temporal`, `Intl`, `SharedArrayBuffer` and `ShadowRealm`. [How we run it](docs/conformance.md)

Claude Opus 5.6 wrote one script for each of 300 requests. **299 worked in hemobyte on the first try**, compared with Node.js 26.15.1. QuickJS `--experimental` passed 287, QuickJS and QuickJS-NG 275 each. One model wrote all scripts, so another may differ. [Method and results](docs/first-try.md)

## Performance

Speed is the geometric mean against the faster of QuickJS and QuickJS-NG on each program. Above 1× hemobyte was faster.

| Programs | Build | Speed | Slower on | Peak memory |
| --- | --- | ---: | ---: | ---: |
| 84 benchmarks | Interpreter | 1.482× | 10 | 1.26× |
| 84 benchmarks | Machine code | 2.351× | 1 | 1.47× |
| 28 benchmarks we did not tune on | Interpreter | 1.355× | 5 | |
| 28 benchmarks we did not tune on | Machine code | 2.038× | 2 | |
| 12 agent scripts | C library, release build | 1.86× | 0 | 1.58× |
| 12 agent scripts | Blood API | 1.89× | 0 | 1.56× |

We tuned hemobyte on the 84 benchmarks. All engines used `x86-64-v3` and profile-guided optimization. The agent scripts took 0.04 to 2.4 ms each. [Method](docs/benchmark.md) · [Results and raw samples](results/README.md)

## Download the CLI

The [v0.1.5 preview](https://github.com/Mvrxel/hemobyte/releases/tag/v0.1.5) runs without Node.js, Python or Blood. On Linux x64, start with the interpreter unless you want to try the [JIT](docs/native-tier.md).

| Download (.tar.gz) | Requirements |
| --- | --- |
| [Linux x64](https://github.com/Mvrxel/hemobyte/releases/download/v0.1.5/hemobyte-0.1.5-linux-x64-v2.tar.gz) | x86-64-v2 · glibc 2.36+ |
| [Linux ARM64](https://github.com/Mvrxel/hemobyte/releases/download/v0.1.5/hemobyte-0.1.5-linux-arm64.tar.gz) | AArch64 · glibc 2.34+ |
| [macOS](https://github.com/Mvrxel/hemobyte/releases/download/v0.1.5/hemobyte-0.1.5-macos-arm64.tar.gz) | Apple silicon · macOS 15+ |
| [Linux x64 + JIT](https://github.com/Mvrxel/hemobyte/releases/download/v0.1.5/hemobyte-jit-0.1.5-linux-x64-v3.tar.gz) | x86-64-v3 · glibc 2.36+ |

[Verify the archive](docs/quickstart.md#command-line) against [SHA256SUMS](https://github.com/Mvrxel/hemobyte/releases/download/v0.1.5/SHA256SUMS), then extract it. The macOS build isn't notarized by Apple.

## Command line

Run these commands in the extracted directory. For the JIT build, use `./hemobyte-jit` instead.

```sh
./hemobyte --version              # hemobyte 0.1.5
./hemobyte                         # prompt, as in qjs; \h lists its commands
./hemobyte script.js one two       # script or module, with arguments in scriptArgs
./hemobyte -e 'print(6 * 7)'       # inline code
./hemobyte --steps 100000 --memory-limit 16M script.js
```

The shell takes the options of `qjs` except memory tracing and source stripping. Scripts can import a subset of QuickJS's `std` and `os`. Unlike an embedded script, one in the shell can read your files. Writing or removing them needs `--allow-write`.

## Build

These source builds need Debian 13 on x86-64 with AVX2. The setup script installs pinned packages with `sudo` and puts Blood 0.0.23 in `~/.blood`.

```sh
git clone https://github.com/Mvrxel/hemobyte.git && cd hemobyte
.agents/setup
export PATH="$HOME/.local/bin:$PATH"

# The shell
blood build --release shell.main -o build/hemobyte

# The shared library for C and Python
blood build --release hemobyte-c --emit cdylib --emit-header build/hemobyte.h -o build/libhemobyte.so

# The fastest shell, trained on the benchmarks, in about four minutes
python3 tools/release.py
```

## Development

We accept [bug fixes only](CONTRIBUTING.md) during the preview. [`engine/`](engine/src) has the parser, compiler, VM and built-ins, [`jit/`](jit/src) the [machine code compiler](docs/native-tier.md), [`cli/`](cli/src) the shell, [`wasm/`](wasm) the npm package and [`examples/`](examples) the C and Python hosts. The [documentation index](docs/README.md) lists all guides.

## License

[MIT](LICENSE). The bundled [Unicode](docs/unicode-license.txt), [CLDR](docs/cldr-license.txt), [ICU](docs/icu-license.txt), [ICU4X](docs/icu4x-chinese-license.txt) and [time zone](docs/tzdata-license.txt) data keep their own licenses.

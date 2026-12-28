<p align="center"><img src="docs/images/hemobyte.gif" width="440" alt="hemobyte"></p>

<h3 align="center">A JavaScript engine for agents</h3>

<p align="center">Run agent scripts inside your app. Choose their tools, set limits and approve writes.<br>Fix a failed script and go on without repeating its writes.<br>Written in <a href="https://blood-lang.org">Blood</a>.</p>

<p align="center">
  <a href="https://hemobyte.dev/">Website</a> &nbsp;·&nbsp;
  <a href="https://hemobyte.dev/docs/">Docs</a> &nbsp;·&nbsp;
  <a href="#quick-start">Quick&nbsp;start</a> &nbsp;·&nbsp;
  <a href="#download-the-cli">Download</a> &nbsp;·&nbsp;
  <a href="#fix-and-resume">Fix&nbsp;and&nbsp;resume</a> &nbsp;·&nbsp;
  <a href="#limits">Limits</a> &nbsp;·&nbsp;
  <a href="#performance">Performance</a> &nbsp;·&nbsp;
  <a href="#build">Build</a>
</p>

## Quick start

### For agents

Paste this into your coding agent:

```txt
Read https://hemobyte.dev/skill.md and try hemobyte: run its CI example in an empty directory and show me the result.
```

To [install both skills](docs/quickstart.md#start-with-an-agent) in your project, run `npx skills add Mvrxel/hemobyte`. [using-hemobyte](.agents/skills/using-hemobyte/SKILL.md) covers tools and limits. [resuming-hemobyte](.agents/skills/resuming-hemobyte/SKILL.md) covers approvals and recovery after a write.

### For humans

Choose one package. Both include the engine.

| Host | Install | Example |
| --- | --- | --- |
| Node.js 22+ or Cloudflare Workers | `npm install hemobyte` | [Node.js](docs/quickstart.md#node-and-typescript) · [Workers](wasm/README.md#in-a-worker) |
| Python 3.11+ on Linux x86-64, glibc 2.36+ | `pip install hemobyte` | [Python](docs/quickstart.md#python) |

[Download the CLI](#download-the-cli) to run scripts in your terminal.

## Embed the engine

A pull request turned CI red. Which tests did it break, and which were broken before? Your app gives the script one tool. The script compares both branches and returns only the new regressions. With [the npm package](https://www.npmjs.com/package/hemobyte) installed, save this as `ci.mts` and run `node ci.mts`:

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

The script read six results and returned one name. `export` failed on both branches, so it isn't new. The script can call `getResults` and nothing else: no files, no network.

A tool is `{ read: fn }` if it only looks something up and `{ write: fn }` if it changes something. Add `approve: true` to [ask a person first](#ask-before-a-write). `run` returns `{ status: "done", value }`, or `{ status: "paused" }` when a call waits for that person. Errors are exceptions.

> [!IMPORTANT]
> VM budgets don't isolate a process. [Run hostile code separately](examples/supervised/README.md). The CLI can read files. Keep checkpoints and saved sessions private and under host control: they contain tool data and can authorize writes.

<details>
<summary><b>Python</b></summary>

With the [PyPI wheel](https://pypi.org/project/hemobyte/) installed, save this as `ci.py` and run `python ci.py`.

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

[Python guide](examples/c_host/README.md#run-a-script-from-python)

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

[C guide](examples/c_host/README.md), also for the [WebAssembly module](examples/c_host/README.md#build-for-webassembly), which exports the same functions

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

[Blood guide](examples/embed/README.md), with [async host functions](examples/async_host/README.md) and [prepared programs](docs/agents.md#start-many-runs-from-one-program)

</details>

## What a script can reach

In the TypeScript and Python hosts, a script is the body of an async function. Every run gets a new VM with its own globals.

- **Your app controls I/O.** The host supplies modules, the clock, the random seed, console output and tools. Scripts have no built-in `fetch`, `setTimeout`, `process` or `require`.
- **Tool calls return promises.** The host can resolve them in any order. Other scripts keep running while one waits.
- **Tools exchange JSON.** Copying a value never runs script code. A getter, a `toJSON` method, a cycle or a `BigInt` raises a `TypeError`. [Conversion rules](docs/agents.md#data-crosses-as-json)
- **Runs are reproducible.** Give the same script the same inputs, clock, seed and tool replies in the same order to repeat a run.
- **Inspect names before running a script.** `await sandbox.names(script)` lists the tools and globals the script names directly. This is a hint: `eval` and `globalThis[x]` can reach other names. [Inspect a script](wasm/README.md#see-what-a-script-uses-before-it-runs)
- **Disable code generation from strings.** Set `codeFromStrings: false` to make `eval` and `Function` throw an `EvalError`. [Run only the code you received](wasm/README.md#run-only-the-code-that-you-were-given)

A failed run raises a `ScriptError` with a `line`, a `column` and one of these codes:

| `code` | Cause |
| --- | --- |
| `script` | A syntax error, an uncaught exception or a refused value |
| `steps` | The step budget ran out |
| `memory` | The heap is full, and the script did not catch the error |
| `call_limit` | Too many tool calls |
| `timeout` | The time limit passed |
| `stalled` | The script waits for a promise that nothing can settle |
| `host` | One of your functions threw. The exception is the `cause` |
| `aborted` | Your `signal` ended the run |
| `check` | You asked for a check first, and it found an error |
| `different_write`, `unknown_write`, `checkpoint_limit` | See [Fix and resume](#fix-and-resume) |

A script cannot catch `steps`, `call_limit` or `timeout`. A run that waits for a person or a tool is no error: it returns a [`paused` result](#ask-before-a-write).

`error.kind` gives the error class, such as `TypeError`. For a misspelled name or a missing property, `error.suggestions` can give the model a fix:

| The script wrote | `suggestions` |
| --- | --- |
| `fs.raed(path)` | `["fs.read"]` |
| `page.map(f)`, where `page` is `{ items: [...] }` | `["page.items.map"]` |
| `orders.map(f)`, where `orders` is a promise | `["(await orders).map"]` |
| `fetch(url)`, with the tools `search` and `save` | `["search", "save"]` |

Send the suggestions to the model with the message and line number. Treat all three as untrusted input: names can come from the script or a tool's reply. [Example](wasm/README.md#let-the-model-repair-its-script)

## Limits

| Limit | TypeScript | Python and C | What it counts |
| --- | ---: | ---: | --- |
| Steps | 20,000,000 | 100,000 | Loop iterations, calls, regex backtracking and long-running built-ins |
| Memory | 32 MiB | 16 MiB | The script's heap |
| Tool calls | 1,000 | 32 | Per run |
| Pending calls | 100 | 8 | Waiting at the same time |
| Data | 4 MiB | 8 KiB | Per input, argument list, reply and result |
| Source | 1 MiB | 32 KiB | All modules together |

These are defaults, and a host can [raise or lower each one](examples/c_host/README.md#choose-your-own-budgets).

The engine checks with the host at least every 1,024 steps. Scripts usually stop within a few hundredths of a second of the time limit. Operations on very large values can take longer, so the limit is not a hard deadline.

> [!IMPORTANT]
> Limits do not isolate a script from your process. Run hostile code in [a process of its own](examples/supervised/README.md).

## Fix and resume

### Ask before a write

The script from above can also comment on the pull request. **It pauses there, and you decide.** Then it goes on where it stopped, without reading the results again. Save this as `comment.mjs` and run `node comment.mjs`. The comments stay in memory.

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

To refuse a call, pass `answers: { [call.id]: { error: "Not approved" } }`. The script gets the error and can go on. The answer can come days later and in another process: save `checkpoint` and `state` until then.

**Use each checkpoint once.** Two runs from the same checkpoint and approval both send the call, and hemobyte cannot see it. If you keep records in a database, take the record out in the same step that reads it, and let one process continue a run at a time.

### Fix a script without repeating its writes

**A checkpoint records tool calls, their arguments and their results.** Suppose the script fails on its last line, after the comment went out. Give the corrected script the checkpoint of the error. It starts at line 1, and `comment` returns the recorded answer instead of posting twice:

```ts
try {
  return await sandbox.run(script, { input })
} catch (error) {
  if (!(error instanceof ScriptError) || error.code !== "script") throw error
  const fixed = await askModel(script, error.message)
  return await sandbox.run(fixed, { input, checkpoint: error.checkpoint })
}
```

Each call counts as a write unless the tool is `{ read: fn }`. On replay, hemobyte reuses completed writes and can repeat reads if the preceding writes changed. `Math.random()` and `Date.now()` replay their earlier values until the script catches up.

| If you see | What to do |
| --- | --- |
| `different_write` | The corrected script changed or left out a write that was made. By default, it must repeat each one with the same arguments before it can send new ones. |
| `unknown_write` | A write went out and its answer was lost. Find out whether it happened, then answer the pending call. |
| `warning` and no checkpoint | Stop and check which writes were made. Exceeding the default 8 MiB record limit discards the checkpoint. |
| `TypeError: checkpoint …` | You passed a missing or empty record. Nothing ran. With a `store`, read the record from there: the error does not carry one. |
| `checkpoint_limit` | A call needs approval but its record is too large to save. Check earlier writes before starting over. |

To survive a crash, save the record in a durable `store` and go on from it instead of `error.checkpoint`. **If the service takes idempotency keys, write the tool as `{ idempotent: (key, order) => ... }`.** Each call gets its own key, and a retry after a crash sends the same one. For long jobs, use `start` and `wait`. [Writes with keys and jobs](wasm/README.md#writes-with-keys-and-jobs)

[Walk through an approval](docs/approvals.md) · [Replay rules](docs/checkpoint.md)

### See what a script would do first

`plan` runs real reads and lists proposed writes without sending them. In your app, show the list to the person approving the calls:

```ts
const plan = await sandbox.plan(script)
// plan.writes: [{ id: "3-5d1c07ab", tool: "comment", args: ["New regressions: cart"], reason: "approval" }]
if (plan.status === "planned" && await askPerson(plan.writes)) {
  await sandbox.run(script, { checkpoint: plan.checkpoint, approve: plan.writes.map(write => write.id) })
}
```

A write that is not in the plan pauses the run. The `before` and `after` hooks let you inspect each call, and `before` can refuse it.

### Pause a run and resume it later

A tool can throw `Pause` if it hasn't acted yet and needs to wait. The run returns a `paused` result with a checkpoint. Resume from that checkpoint when the answer is ready, even in another process. hemobyte retries the paused call and reuses completed writes. [Example](wasm/README.md#pause-a-run-and-go-on-later)

**The script can also go on in the middle.** `result.state` holds its variables and its place in the code, usually in a few kilobytes, and `sandbox.resume(state, { checkpoint })` continues there on any machine with the same version of hemobyte. The checkpoint still decides what went out, so no completed write is sent twice. [Example](wasm/README.md#go-on-in-the-middle-of-the-script)

Python and C follow the same rules and read the same checkpoints and states. [All rules](docs/checkpoint.md) · [TypeScript](wasm/README.md#fix-a-script-and-continue) · [C](examples/c_host/README.md#continue-a-run-from-its-record)

## Run one cell after another

A session keeps its VM, so that each piece of code sees what the earlier ones declared, as in a notebook:

```ts
const session = sandbox.session()
await session.run("const users = await search({ team: 'east' })")
const { value } = await session.run("users.length") // 12
```

Cells support top-level `await` and can redeclare names. Each cell returns its last expression. **An error leaves the session open.** Retry the corrected cell with `error.checkpoint` as you would a script. Step and call limits apply per cell. The memory limit applies to the whole session.

`session.snapshot()` returns the session as bytes. Another process with the same version of hemobyte opens them without running a cell again. `session.save()` returns a string that also works after an update: it replays the cells with recorded replies, without calling the tools again. [TypeScript](wasm/README.md#run-one-cell-after-another) · [Python and C](examples/c_host/README.md#run-one-cell-after-another)

## Run TypeScript

```ts
const sandbox = new Sandbox({ tools, typescript: true })
await sandbox.run("const users: User[] = await search({ team: 'east' }); return users.length")
```

**The parser skips type annotations without checking them.** Errors point to the original line and column. For `enum`, namespaces with runtime values and parameter properties, the parser reports an error and suggests an alternative. TypeScript support is off by default. [TypeScript](wasm/README.md#run-typescript) · [Python and C](examples/c_host/README.md#run-typescript)

The APIs for checkpoints, plans, sessions and TypeScript are experimental. **Coming from 0.2.0? 0.3.0 changes what `run` returns.** [Migrate](docs/migrate.md) · [Release notes](CHANGELOG.md)

## How the engine works

| Part | Design |
| --- | --- |
| Parser | UTF-8 source to a flat syntax tree: 24-byte nodes that refer to each other by 32-bit index |
| Bytecode | Register code with 8-byte instructions and up to 250 registers per function. Every operand is checked once, before the code runs |
| Values | NaN-boxed in 64 bits. Doubles, 32-bit integers and small BigInts are stored in place, everything else as a 32-bit id |
| Objects | Shared shapes with an inline cache at each property access. An object with more than 64 properties gets a dictionary |
| Strings | One byte per unit when all fit, otherwise UTF-16. Concatenation builds ropes |
| Memory | A mark-and-sweep collector that never moves objects |
| RegExp | A backtracking matcher for all eight flags, including `v`. It spends the script's steps |
| Startup | The Blood compiler builds the first realm into the binary. A new VM is a copy-on-write clone of it |
| Machine code | A baseline compiler in a separate build, for x86-64 Linux. It compiles a function after about 500 steps and gives the interpreter whatever it cannot compile. No page is writable and executable at once |

More about [machine code](docs/native-tier.md), the [release build](docs/release.md) and [what we tried for speed](results/experiments.md).

## Conformance

**103,956 of 103,970** test262 runs pass, and none crashes or times out. The suite covers modules, async generators, decorators, `using`, `Temporal`, `Intl`, `SharedArrayBuffer` and `ShadowRealm`. Of the 14 failures, 13 are in the suite's `staging` folder. [How we run it](docs/conformance.md)

The TypeScript package loads `Intl` and `Temporal` from a second file the first time a script uses them. QuickJS-NG 0.19 supports neither. No hemobyte build exposes a `WebAssembly` object to scripts.

### Do agent scripts work on the first try?

Claude Opus 5.6 wrote 300 requests and, in separate conversations, one script per request. We ran the same scripts on each engine without edits or retries. We compared each script's return value and writes against Node.js 26.15.1. A model reviewed differences without seeing engine names. Equivalent results passed.

| Engine | Scripts passed |
| --- | ---: |
| **hemobyte** | **299 of 300** |
| QuickJS `--experimental` | 287 of 300 |
| QuickJS | 275 of 300 |
| QuickJS-NG | 275 of 300 |

For example, [script 200](bench/agents/tasks/200/script.js) converts 12 local sale times to Eindhoven time. For Australia, QuickJS `--experimental` returned March 26 at 09:00 instead of March 25 at 23:00. All four builds failed [script 259](bench/agents/tasks/259/script.js), which exceeded their BigInt limit.

This measures compatibility with Node.js. If a script misunderstands the request on every engine, it can still pass. One model wrote all the scripts, so results may differ with another model. A separate run of the TypeScript package matched the hemobyte CLI on every script. [Method and results](docs/first-try.md)

## Performance

For each program, we compare hemobyte with the faster of QuickJS and QuickJS-NG. The speed column shows the geometric mean of those ratios. A value above 1× means hemobyte was faster.

| Programs | Build | Speed | Slower on | Peak memory |
| --- | --- | ---: | ---: | ---: |
| 84 benchmarks | Interpreter | 1.482× | 10 | 1.26× |
| 84 benchmarks | Machine code | 2.351× | 1 | 1.47× |
| 12 agent scripts | C library, release build | 1.86× | 0 | 1.58× |
| 12 agent scripts | Blood API | 1.89× | 0 | 1.56× |

The agent scripts took 0.04 to 2.4 ms each. If the model takes seconds to reply, that difference matters more for throughput than for a single request.

The C library records calls for [replay](#fix-and-resume) on every run. The figures include the 2.5% overhead of recording and other recent changes.

We tuned hemobyte on the 84 benchmarks above. On 28 separate benchmarks, the interpreter reached 1.355× (slower on 5) and machine code reached 2.038× (slower on 2). All engines used `x86-64-v3` and profile-guided optimization. [Results and raw samples](results/README.md) · [Method](docs/benchmark.md)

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

We accept [bug fixes only](CONTRIBUTING.md) during the preview. See the [documentation index](docs/README.md) and [website build instructions](site/README.md).

```sh
blood test --release                                    # engine and host tests
tools/references.sh quickjs quickjs-ng test262          # fetch and build what the next two need
python3 tools/conformance.py --engine build/hemobyte harness annexB
python3 tools/differential.py --engine build/hemobyte   # compare output with QuickJS
```

| Path | Contents |
| --- | --- |
| [`engine/`](engine/src) | Parser, compiler, VM and built-ins |
| [`jit/`](jit/src) | The compiler to x86-64 machine code |
| [`cli/`](cli/src) | The `hemobyte` shell |
| [`examples/`](examples) | Host programs |
| [`wasm/`](wasm) | The WebAssembly build for Node.js and Cloudflare Workers |
| `tests/`, `bench/`, `tasks/` | Test cases, benchmarks and agent workflows |
| `tools/` | Test runners and generators for Unicode, CLDR and time zone tables |

Guides: [differential testing](docs/differential.md), [reference engines](docs/references.md), [profiling](docs/profiling.md) and [builds with fewer `Intl` locales](docs/intl-subset.md).

## License

[MIT](LICENSE). The bundled [Unicode](docs/unicode-license.txt), [CLDR](docs/cldr-license.txt), [ICU](docs/icu-license.txt), [ICU4X](docs/icu4x-chinese-license.txt) and [time zone](docs/tzdata-license.txt) data keep their own licenses.

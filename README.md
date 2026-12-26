<p align="center"><img src="docs/images/hemobyte.gif" width="440" alt="hemobyte"></p>

<h3 align="center">An embeddable JavaScript engine, written in <a href="https://blood-lang.org">Blood</a></h3>

<p align="center">Give an agent a few tools and a budget. Inspect its proposed writes before they run.<br>If its script fails, a checkpoint lets the fix reuse completed writes.</p>

<p align="center">
  <a href="docs/README.md">Documentation</a> &nbsp;·&nbsp;
  <a href="#quick-start">Quick start</a> &nbsp;·&nbsp;
  <a href="#fix-and-resume">Fix and resume</a> &nbsp;·&nbsp;
  <a href="#limits">Limits</a> &nbsp;·&nbsp;
  <a href="#performance">Performance</a> &nbsp;·&nbsp;
  <a href="#build">Build</a>
</p>

## Quick start

**0.1 preview, from source.** After [setting up the build tools](#build), run this from the repository root with Node 22+:

```sh
cd wasm && npm run build && node examples/resume.mjs
```

Watch a script refund two mock orders and fail on its last line. The corrected script sends only the third refund. A separate dry run shows how to approve one refund and leave the other waiting. [Walk through the code](docs/refunds.md).

## Embed the engine

The TypeScript package runs in Node and Cloudflare Workers. Until it is on npm, run this example inside the built `wasm/` package or [install a local tarball](docs/quickstart.md#use-the-package-in-another-project).

```ts
import { Sandbox } from "hemobyte"

const prices: Record<string, number> = { bolt: 3.5, nut: 1.25 }
const sandbox = new Sandbox()

const total = await sandbox.run(`
  return 12 * await price("bolt")
`, {
  tools: { price: async (item: string) => prices[item] },
  timeoutMs: 2000,
})
console.log(total)   // 42
```

> [!IMPORTANT]
> VM budgets don't isolate a process. [Run hostile code separately](examples/supervised/README.md). The CLI can read files. Keep checkpoints and saved sessions private and under host control: they contain tool data and can authorize writes.

<details>
<summary><b>Python</b></summary>

Build the [shared library](#build) first. Run this with Python 3.11+ from the repository root.

```python
import asyncio
from examples.c_host.sandbox import Sandbox

prices = {"bolt": 3.5, "nut": 1.25}
box = Sandbox("build/libhemobyte.so", steps=1_000_000)

total = asyncio.run(box.run("""
  return 12 * await price("bolt")
""", {"price": prices.get}, seconds=2))
print(total)   # 42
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

- **The host supplies every effect.** The engine does no I/O of its own. Modules, the clock, the random seed, console output and tools all go through the host. `fetch`, `setTimeout`, `process` and `require` do not exist.
- **A tool call returns a promise.** The host can settle calls in any order, and other runs go on while one waits.
- **Data crosses as JSON.** The host gets what `JSON.stringify` writes, and the script gets what `JSON.parse` returns. A copy never runs script code, so a getter, a `toJSON` method, a cycle or a `BigInt` raises a `TypeError`. [Details](docs/agents.md#data-crosses-as-json)
- **Runs can repeat exactly.** With the same seed, clock and order of replies, a script does the same thing again.
- **You can see what a script uses before it runs.** `await sandbox.names(script, { tools })` lists the tools and the globals that it names, to show to a person or to send back to the model. It is a hint, because `eval` and `globalThis[x]` can reach more. [Details](wasm/README.md#see-what-a-script-uses-before-it-runs)
- **You can refuse code from strings.** With `codeFromStrings: false`, `eval` and `Function` throw an `EvalError`, so the source that you passed is all that runs. [Details](wasm/README.md#run-only-the-code-that-you-were-given)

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
| `aborted` | Your `signal` ended the run (TypeScript) |
| `paused` | A call waits for the approval of a person, or a tool has no answer yet |
| `different_write`, `unknown_write`, `checkpoint_limit` | See [Fix and resume](#fix-and-resume) |

A script cannot catch `steps`, `call_limit` or `timeout`.

**An error also says what the script may have meant.** `error.kind` is the class, such as `TypeError`, and `error.suggestions` lists what exists where the script used something that does not:

| The script wrote | `suggestions` |
| --- | --- |
| `fs.raed(path)` | `["fs.read"]` |
| `page.map(f)`, where `page` is `{ items: [...] }` | `["page.items.map"]` |
| `orders.map(f)`, where `orders` is a promise | `["(await orders).map"]` |
| `fetch(url)`, with the tools `search` and `save` | `["search", "save"]` |

Send them to the model with the message and the line. The names come from the script and from your tools' answers, so they are as untrusted as the message. [Details](wasm/README.md#let-the-model-repair-its-script)

## Limits

| Limit | TypeScript | Python and C | What it counts |
| --- | ---: | ---: | --- |
| Steps | 20,000,000 | 100,000 | Loop iterations, calls, regular expression backtracks and long work of built-ins |
| Memory | 32 MiB | 16 MiB | The script's heap |
| Tool calls | 1,000 | 32 | Per run |
| Pending calls | 100 | 8 | Waiting at the same time |
| Data | 4 MiB | 8 KiB | Per input, argument list, reply and result |
| Source | 1 MiB | 32 KiB | All modules together |

These are defaults, and a host can [raise or lower each one](examples/c_host/README.md#choose-your-own-budgets).

The engine asks the host whether to stop at least every 1,024 steps. Long built-ins take steps too, so a script ends within a few hundredths of a second of its time limit. A few operations on very large values take longer, so a time limit is not a hard deadline.

> [!IMPORTANT]
> Limits do not isolate a script from your process. Run hostile code in [a process of its own](examples/supervised/README.md).

## Fix and resume

**Resume only with a checkpoint.** The corrected script runs from the top. For matching writes it receives the recorded answer instead of sending the write again:

```ts
import { ScriptError } from "hemobyte"

const tools = {
  listOrders: { read: true, run: (query: { team: string }) => db.orders(query) },
  refund: (order: { id: number; cents: number }) => bank.refund(order),
}

try {
  return await sandbox.run(script, { tools })
} catch (error) {
  if (!(error instanceof ScriptError) || error.code !== "script" || !error.checkpoint) throw error
  const corrected = await askModel(error.message)
  return await sandbox.run(corrected, { tools, checkpoint: error.checkpoint })
}
```

- **What it records.** Each tool call with its arguments and answer, outside the script's memory limit. `Math.random` and `Date.now` repeat too, so the corrected script comes to the same arguments.
- **Writes and reads.** A tool counts as a write unless you mark it with `read: true`. A write that was made is never sent again. A read goes out again when a write before it has changed.
- **A changed write.** If the corrected script leaves out or changes a write that was made, it stops with `different_write` before it sends any other write, unless your app allows it.
- **Approval.** A tool with `approve: true` pauses the run until a person has agreed to exactly that call.

Above the default **8 MiB** record limit a run can fail with `warning` and no checkpoint. Starting over can repeat payments. Check what went through first. An unanswered write in a checkpoint stops replay with `unknown_write` until you resolve it. For payments, use a durable `store` and a stable idempotency key per refund at the provider. With a `store`, resume from your saved record instead of `error.checkpoint`.

### See what a script would do first

`plan` runs a script with real reads, and its writes only go into a list. A person looks at the list, and then exactly the approved writes are sent:

```ts
const plan = await sandbox.plan(script, { tools })
// plan.writes: [{ id: "2-5d1c07ab", tool: "refund", args: [{ id: 17, cents: 500 }], reason: "approval" }]
if (await askPerson(plan.writes)) {
  await sandbox.run(script, { tools, checkpoint: plan.checkpoint, approve: plan.writes.map(write => write.id) })
}
```

If the script then wants a write that is not in the plan, the run pauses instead of sending it. To check calls one by one, pass `before` and `after`: they run around every call that a tool gets, and `before` can refuse it.

### Wait for hours without a process

In TypeScript, a tool that has no answer yet throws a `Pause`. The run ends with the code `paused` and a checkpoint. When the answer is there, a run from that checkpoint makes the paused call again and no other one, also in another process. [Details](wasm/README.md#pause-a-run-and-go-on-later)

Python and C follow the same rules and read the same checkpoints. [All rules](docs/checkpoint.md) · [TypeScript](wasm/README.md#fix-a-script-and-continue) · [C](examples/c_host/README.md#continue-a-run-from-its-record)

## Run one cell after another

A session keeps its VM, so that each piece of code sees what the earlier ones declared, as in a notebook:

```ts
const session = sandbox.session({ tools })
await session.run("const users = await search({ team: 'east' })")
await session.run("users.length") // 12
```

A cell awaits at its top level, and its value is its last expression. It may declare a name again. **An error does not end the session**, and the corrected cell can go on from `error.checkpoint` like a corrected script. Steps and calls count for each cell, memory for the session.

`session.save()` gives a string from which another process goes on. The cells run again there, but their calls get the recorded answers and none goes out. [TypeScript](wasm/README.md#run-one-cell-after-another) · [Python and C](examples/c_host/README.md#run-one-cell-after-another)

## Run TypeScript

```ts
const sandbox = new Sandbox({ typescript: true })
await sandbox.run("const users: User[] = await search({ team: 'east' }); return users.length", { tools })
```

**The parser skips the types and runs the rest. It does not check them.** Errors keep the line and column of the source as written. `enum`, a `namespace` with values and parameter properties are refused with an error that says what to write instead. The option is off by default. [TypeScript](wasm/README.md#run-typescript) · [Python and C](examples/c_host/README.md#run-typescript)

The APIs for checkpoints, plans, sessions and TypeScript are experimental. [Compatibility and upgrade notes](CHANGELOG.md).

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

Models write code for the JavaScript they know, so an engine for agents has to run it unchanged. `Intl` and `Temporal` make dates, time zones and currency formats work. QuickJS-NG 0.19 defines neither. In the TypeScript package they are a second file, which loads when a script first uses them. No build has a `WebAssembly` object.

**We counted how often a model's script works on the first try.** Claude Opus 5.6 wrote 300 ordinary requests and one script for each. Nobody repaired a script, and Node decides what is right:

| Engine | Right on the first try |
| --- | ---: |
| **hemobyte** | **299 of 300** |
| QuickJS `--experimental` | 287 of 300 |
| QuickJS | 275 of 300 |
| QuickJS-NG | 275 of 300 |

The TypeScript package gives the same result on every script. One model wrote all of them, and other models may do better or worse. [Method, causes and every script](docs/first-try.md)

## Performance

Speed is relative to the faster of QuickJS and QuickJS-NG on each program, as a geometric mean:

| Programs | Build | Speed | Slower on | Peak memory |
| --- | --- | ---: | ---: | ---: |
| 84 benchmarks | Interpreter | 1.482× | 10 | 1.26× |
| 84 benchmarks | Machine code | 2.351× | 1 | 1.47× |
| 12 agent scripts | C library, release build | 1.86× | 0 | 1.58× |
| 12 agent scripts | Blood API | 1.89× | 0 | 1.56× |

The agent scripts take 0.04 to 2.4 ms each, while a model takes seconds to reply, so this difference hardly shows in an agent. It counts when you run many of them.

Runs through the C library now always keep the record for [Fix and resume](#fix-and-resume). That and the other new features cost 2.5% of their time, which is included above.

We tune on the 84 benchmarks. On 28 others that we hold back, it reaches 1.355× and is slower on 5, or 2.038× and 2 with machine code. All engines use `x86-64-v3` and profile-guided optimization. [Results and raw samples](results/README.md) · [Method](docs/benchmark.md)

## Build

You need Debian 13 on x86-64 with AVX2. The setup script installs pinned packages with `sudo` and puts Blood 0.0.23 in `~/.blood`.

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

## Command line

```sh
build/hemobyte --version              # hemobyte 0.1.0
build/hemobyte                         # prompt, as in qjs; \h lists its commands
build/hemobyte script.js one two       # script or module, with arguments in scriptArgs
build/hemobyte -e 'print(6 * 7)'       # inline code
build/hemobyte --steps 100000 --memory-limit 16M script.js
```

The shell takes the options of `qjs` except memory tracing and source stripping. Scripts can import a subset of QuickJS's `std` and `os`. Unlike an embedded script, one in the shell can read your files. Writing or removing them needs `--allow-write`.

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
| [`wasm/`](wasm) | The npm package for Node and Cloudflare Workers |
| `tests/`, `bench/`, `tasks/` | Test cases, benchmarks and agent workflows |
| `tools/` | Test runners and generators for Unicode, CLDR and time zone tables |

Guides: [differential testing](docs/differential.md), [reference engines](docs/references.md), [profiling](docs/profiling.md) and [builds with fewer `Intl` locales](docs/intl-subset.md).

## License

[MIT](LICENSE). The bundled [Unicode](docs/unicode-license.txt), [CLDR](docs/cldr-license.txt), [ICU](docs/icu-license.txt), [ICU4X](docs/icu4x-chinese-license.txt) and [time zone](docs/tzdata-license.txt) data keep their own licenses.

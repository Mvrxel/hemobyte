# hemobyte

An independent JavaScript engine in [Blood](https://blood-lang.org), targeting QuickJS behavior. MIT licensed. See [progress](PROGRESS.md) for measured coverage and limits.

## Reproduce the build environment

Use a fresh Amp orb or Debian 13 x86-64 with an AVX2-capable CPU, Bash, Git, curl, CA certificates, tar, gzip, coreutils, Python 3 and passwordless sudo for apt. Run from the checkout root:

```sh
.agents/setup
export PATH="$HOME/.local/bin:$PATH"  # already on the orb's PATH
.agents/resume
cat build/machine.json
```

Amp runs the executable setup hook on fresh provisioning and the resume hook on activation. No credentials, shell customization or other environment variables are needed. Setup verifies the upstream Blood installer and x86-64 release archive against pinned SHA-256 values, installs **0.0.22** under `~/.blood`, and exposes `blood` via `~/.local/bin`. Use a clean account: the installer sets this user's default Blood toolchain. Don't set `BLOOD_CPU` for comparisons.

[Debian package pins](tools/debian.lock) cover Clang, LLVM and LLD 19.1.7, build tools, Python 3.13.5, PyYAML 6.0.2, perf, Valgrind, GNU time and hyperfine. Apt resolves transitive dependencies from trixie; missing exact versions fail rather than silently upgrading. [The original orb](docs/orb.json) records compiler builds, base utilities and resource limits. Resume prints differences and writes the local record, without making a different machine look equivalent. The initial machine had 60 GiB free and no swap. Two logical CPUs share one physical core and the workload has a 3 GiB cgroup limit. Don't benchmark during builds or other runs.

Setup creates a temporary package with `blood new`, runs `blood test` and `blood run`, compiles a C smoke test with `clang-19 -O3`, runs it under Valgrind and checks the measurement tools. Rerun setup to verify a warm environment. `perf stat -e task-clock true` probes software counter access. Use Callgrind when hardware counters are unavailable. See `blood guide` and `blood guide std` for the pinned language and library reference.

## Run a script

```sh
blood build --release shell.main -o build/hemobyte
build/hemobyte -e 'function add(x) { return y => x + y } print(add(7)(35))'
echo 'console.log(6 * 7)' | build/hemobyte -
build/hemobyte bench/closure.js
build/hemobyte --steps 10000 -e 'while (true) {}'
```

The first three examples print `42`, `42`, and the three counter results. The last one exits 1 with `InternalError: interrupted`. The step budget limits execution, not elapsed time. Compiling has a budget of the same size, where a step pays for 64 bytes of source. Regular expressions draw on it for what they expand to, such as the ranges of `\p{L}`, whether they are literals or made at run time. The CLI exits 2 with `UnsupportedError` for explicitly unsupported features. `-m FILE` loads a module and reports an error if top-level `await` never settles. The CLI resolves static and dynamic imports beginning with `./` or `../` relative to the importing file.

Use `build/hemobyte --memory-limit 16M --steps 100000 script.js` to limit each VM's JavaScript heap. Give a positive integer in bytes or use `K`, `M` or `G` for powers of 1024. The default is 1 GiB. Each worker gets its own budget. This counts built-ins, retained code and guest data, so a small limit can fail before your script starts. It does not cap the process's RSS, input files, native stack or all compiler allocations.

Pass inputs as arguments instead of interpolating them into JavaScript. `build/hemobyte -e 'print(scriptArgs.join(" / "))' one 'two words'` prints `one / two words`. With a script or module file, `scriptArgs[0]` holds the path as typed and inputs start at index 1. The shell also exposes `performance.now()` in monotonic milliseconds. Neither helper is installed in embedded VMs.

JSON, text and byte modules export only `default`. `import data from './data.json' with { type: 'json' }` and `await import('./data.json', { with: { type: 'json' } })` share the same value. As in QuickJS, omitting the attribute on a `.json` file loads a separate JSON instance. `import raw from './data.json' with { type: 'text' }` gives the UTF-8 text without parsing it. Use `type: 'bytes'` for a `Uint8Array` over an immutable buffer. Call `slice()` to get a writable copy. Other types and attribute keys raise `TypeError`. Unlike both pinned engines, hemobyte reports an earlier missing export before a later unknown attribute, as test262 expects.

`import defer * as ns from './dep.mjs'` and `await import.defer('./dep.mjs')` link the graph immediately and wait for dependencies with top-level `await`. Synchronous bodies run on the first export lookup or enumeration. Reading a symbol or `then` does not trigger evaluation. Neither pinned QuickJS engine accepts this syntax.

`import source x from './dep.mjs'` and `import.source('./dep.mjs')` request a module source object. A valid JavaScript module raises `SyntaxError` in this phase without running the module body. Only `--test262` supplies a synthetic source object for the suite's `<module source>` specifier.

The shell provides a subset of QuickJS's `std` and `os` modules. Use `std.puts` for plain output, `std.printf` for formatted output and `std.sprintf` to return the formatted string. `std.loadFile` reads a file and `std.loadScript` runs a global script. Paths resolve relative to the calling script and can include `..`. `std.gc` collects garbage and `std.exit` terminates the process. The shell also exposes `setTimeout`, `clearTimeout` and `sleepAsync` as globals and through `os`. For example:

```sh
echo 'import { sleepAsync } from "os"; import { puts } from "std"; await sleepAsync(1); puts("ready\n")' | build/hemobyte -m -
```

`std.tmpfile()` opens a private read/write file and unlinks it before returning. `std.open(path, 'r')` opens a regular file relative to the calling script. Only `build/hemobyte --allow-write -m FILE` or another shell invocation with `--allow-write` before the entry point permits named writes (`w`, `a` and `+` modes). This grants access to paths containing `..` too. Failed opens return `null` and set `errno` on an optional error object. Use `getline()`, `readAsString()`, byte methods or `read` and `write` with an `ArrayBuffer`.

`os.remove(path)` also requires `--allow-write`. It removes a file, symbolic link or empty directory relative to the calling script and returns zero or a negative error number. It never recursively deletes a directory. The write grant does not allow running commands.

Call `close()` to release a file immediately. Each VM allows up to 256 open files. The shell closes abandoned files after garbage collection and collects before refusing an open at that limit. It closes any remaining files when the VM exits. Workers have their own file handles and do not inherit `--allow-write`.

`std.parseExtJSON` reads QuickJS's extended JSON dialect without evaluating JavaScript. Ordinary `JSON.parse` stays strict. `os.pipe()` creates two private endpoints for nonblocking byte transfers. `os.setReadHandler` and `os.setWriteHandler` register callbacks. These endpoints are local to this shell and cannot access inherited system descriptors.

For `const [r, w] = os.pipe()`, wrap either end once with `std.fdopen(r, 'r')` or `std.fdopen(w, 'w')`. Closing the stream closes that endpoint and removes its handler. The stream stays nonblocking: an empty pipe with a live writer sets `error()`, not `eof()`. Call `clearerr()` and retry when readable. Only endpoints from this VM's `os.pipe()` work with `fdopen`.

Use `import { Worker } from 'os'` and `new Worker('./child.mjs')` to run another module in a separate VM. Send data with `worker.postMessage(value)` and reply from the child with `Worker.parent.postMessage(value)`. Read `event.data` in `onmessage` and set the handler to `null` when finished. The [example](tests/cli/worker.mjs) sends cycles, shared references and typed views. Normal buffers are copied. The shell permits up to eight children and no nested workers. A child gets its own timers, pipes and file handles. It cannot open named files for writing, even when the parent has `--allow-write`.

Send a fixed `SharedArrayBuffer` to share memory instead of copying it. A worker can wake another VM's `Atomics.waitAsync` with `Atomics.notify`. Shared storage stays live until the shell and its workers exit and has a 256 MiB budget per invocation. Workers cannot exchange growable shared buffers.

The CLI runs scripts with closures, classes, destructuring, spread, `for-of`, exceptions, BigInt, RegExp, JSON, collections and Promise jobs. It drains queued jobs after a successful script. `new ShadowRealm().evaluate('1 + 2')` runs with separate globals and returns `3`. A realm shares the VM's heap and limits, and the collector frees it once nothing can use it or its functions. Do not use realms or the shell as a security boundary for untrusted code.

`Temporal` supports ISO dates, durations, instants and zoned date-times. For example, `build/hemobyte -e 'print(Temporal.ZonedDateTime.from("2024-03-10T01:30-05:00[America/New_York]").add({hours:1}).toString())'` prints `2024-03-10T03:30:00-04:00[America/New_York]`. The default zone is UTC. Named zones use the bundled [tzdb 2026f](docs/tzdata-license.txt) rather than the system database. Run `python3 tools/tzdata.py` to regenerate the pinned data.

Use `Intl` for localized numbers, dates, durations, lists, plural rules, collation and text segmentation. For example, `build/hemobyte -e 'print(new Intl.NumberFormat("de-DE").format(1234.5))'` prints `1.234,5`. Locale coverage varies by operation. Check `supportedLocalesOf` before choosing a locale. The engine ships [Unicode](docs/unicode-license.txt) and CLDR tables and does not require ICU at run time.

Full locale data is the default. To [build a smaller workspace](docs/intl-subset.md), run `python3 tools/intl_subset.py --output build/mini fr-CA zh-Hant` and build your host inside `build/mini`.

## Call Blood from JavaScript

Run `blood run embed.main` for a [working host example](examples/embed/README.md). A JavaScript call to `quote({units: 6})` returns an object whose `total` is 42. The host reads the property directly, without a JSON round trip. The same VM catches an invalid request, interrupts a loop and runs another script.

If the same script runs against changing data, `blood run prepared.main` shows how to prepare it once. Call `vm.run_prepared` for each input. Each call checks declarations again, runs side effects and resets the step budget. `vm.release_prepared` invalidates all copies of that VM's handle. Ordinary `vm.eval` still compiles on every call.

Run `blood run async_host.main` to [chain two asynchronous tools](examples/async_host/README.md). `vm.host_pending()` returns a promise and a single-use ticket. Return the promise to the script, send the ticket and owned input to the worker, then call `vm.host_settle` on the VM when the worker finishes. `vm.pump_jobs` runs queued callbacks. An empty queue can still have outstanding tickets. `vm.cancel_pending()` invalidates them without running JavaScript; reject an individual ticket instead to notify its caller.

To interrupt active code, set `hb.Limits { interruptible: true }` and implement `fn cancelled() -> bool` on the host. The VM checks at safe points, including during long loops and before entering a prepared script. Cancellation discards jobs and invalidates tickets. It does not undo writes. `AgentRun` reports `Cancelled`; a direct VM reports `Halted(.Steps)` with `vm.cancelled` set for that turn. Polling cannot preempt compilation, garbage collection, a blocking host call or all native routines. Use a separate process for hard deadlines.

Run `blood run supervised.main` for [a host with worker deadlines](examples/supervised/README.md). It runs requests in separate processes so a blocked tool does not prevent other work from finishing. The host can stop a worker, but does not isolate the filesystem or roll back writes.

To [keep asynchronous tools in Python](examples/stream_host/README.md), build `blood build --release stream_host.main -o build/stream-host` and run `python3 examples/stream_host/invoices.py`. Python grants two tools to a single JavaScript module, checks each call and saves a report with a net total of 6025. The worker communicates over standard input and output and never sees the ledger directly.

To [embed a trusted module in C](examples/c_host/README.md), build the shared library and generated header. The C host pulls requests with `hb_next`, performs its own I/O and can return results out of order. The example keeps the ledger in SQLite. Use the subprocess worker when you need a hard deadline.

The [paged example](examples/invoice_pages.md) runs the same task in C and Python, reads 1,000 invoices in ten bounded replies and writes one report. For IDs that may exceed JavaScript's safe integer range, send decimal strings. Set `exact_integers` in the host options to reject unsafe numeric IDs before dispatch.

For binary data, `blood run chunk_agent.main` reads a length-prefixed record through two asynchronous tool calls. Use `vm.with_bytes` to read a view during a callback, `vm.snapshot_bytes` to keep an owned copy, or `vm.import_bytes` to move a byte vector into a JavaScript `Uint8Array`. The [example](examples/agent_host/src/chunk_agent.blood) charges the bytes in both directions.

`blood run module_agent.main` calls an exported async function with a structured order as its argument. `hb.AgentRun.start_module` links the export and copies the input before executing module code. It waits for top-level `await`, then calls the function once. Initialization and the call share the same tool and execution limits. To repeat a script or module without rebuilding its realm or compiling it, start each run from [an `hb.AgentProgram`](docs/agents.md#start-many-runs-from-one-program).

For a single task, [the agent host](examples/agent_host/src/agent_host.blood) uses `hb.AgentRun` to limit total tool calls and wait for the final expression's promise. A pending answer with no jobs or tickets left is a stalled run. Try all five workflows with real Blood callbacks:

```sh
blood build --release agent_host.main -o build/agent-host
python3 tools/agents.py run --mode native
```

## Check the engine

Run `blood test --release` from the workspace root. The engine package has no host capabilities. The shell provides output through `hb.Host`. `tools/unicode.py` regenerates the regexp case tables from the pinned Unicode 17.0 files ([license](docs/unicode-license.txt)).

Run `tools/references.sh` to build [the reference engines](docs/references.md). The [conformance runner](docs/conformance.md), [differential checks](docs/differential.md) and [benchmark harness](docs/benchmark.md) take an executable path, so the same workloads can target a candidate or a saved build. See [measured results](results/README.md) for the first baseline.

The [agent harness](docs/agents.md) runs five JavaScript workflows and checks every tool call, argument, write and final answer. After building the references, try:

```sh
python3 tools/agents.py list
python3 tools/agents.py run qjs --task quotes
python3 tools/agents.py compare qjs qjs-ng hemobyte psychoscript --json build/agents.json
```

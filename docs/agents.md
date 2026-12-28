# Agent tasks

`tools/agents.py` checks five workflows against fixed event traces. Exit 0 means every selected pair passed, 1 that one did not, 2 a usage error.

```sh
blood build --release agent_host.main -o build/agent-host
python3 tools/agents.py run --mode native
```

**Native mode calls Blood tools from JavaScript.** Mock mode runs the same workflows with JavaScript tools, for portable comparisons. Both use deterministic, in-memory data.

## Grant fewer tools

The benchmark driver offers every fixture tool. To narrow that, choose a grant in the host before reading the script:

```sh
blood build --release granted_agent.main -o build/granted-agent
build/granted-agent --grant quotes tasks/quotes.js
```

The `lookup`, `invoices`, `quotes`, `retry` and `triage` profiles expose only their workflow's tools. The [sample policies](../examples/agent_host/src/grants.blood) check owned argument values against the approved targets and amounts, and spend each write grant before dispatch.

Denial stops the run; earlier writes remain. A new run gets new grants, so the host still needs [retry handling](../examples/embed/README.md#retry-a-reservation-without-booking-twice) across runs. **These in-memory examples do not isolate guest code from the host process.**

## Compare engines in mock mode

```sh
tools/references.sh quickjs quickjs-ng
python3 tools/agents.py list
python3 tools/agents.py run qjs --task quotes
python3 tools/agents.py compare qjs qjs-ng --json build/agents.json
python3 tools/agents.py run qjs --task retry --json -
```

- `--mode mock` is the default. There `run` defaults to `qjs` and `compare` to both QuickJS builds.
- Both modes run all tasks unless you repeat `--task NAME`.
- End a command with `--json` or `--json -` for JSON alone, or `--json PATH` to save it beside the human report.
- `--timeout` defaults to five seconds per process.

## Select a candidate by name or path

`list` shows the expected `build/hemobyte`, the three [reference binaries](references.md) and every executable `build/hemobyte-*`. After saving a release build as `build/hemobyte-first`, compare with `python3 tools/agents.py compare qjs hemobyte-first hemobyte`. A missing registered binary reports `unavailable`; no other engine is substituted.

For a one-off mock variant, pass `NAME=COMMAND`, such as `python3 tools/agents.py run 'candidate=build/qjs --script'`. The command takes a script path as its last argument and must support `console.log`. Arguments are split without a shell.

**Only run trusted commands.** The temporary working directory and timeout are not a security sandbox.

## A correct answer alone cannot pass

| Task | What the trace checks |
| --- | --- |
| `lookup` | Use the team from a member lookup to query quota and calculate free seats. |
| `invoices` | Parse JSON, ignore unpaid rows, subtract refunds, aggregate by team and write a sorted report. |
| `quotes` | Start two quotes, observe the second settle first, preserve input order in `Promise.all` and reserve the cheaper shipment. |
| `retry` | Catch the expired-session rejection, persist one refresh and retry the same document with the new token. |
| `triage` | Page through overlapping results, inspect each issue once, assign only urgent open issues and send one digest. |

Each fresh process runs one [workflow](../tasks). Only mock mode adds [the tracing helpers](../tasks/mock.js), the task's [JS tools](../tasks/mock) and `complete(answer)`. Both modes snapshot arguments at invocation, before mutation, and record writes to an in-memory store.

The runner compares **every line** with [expected.json](../tasks/expected.json), including exactly one final `done` event with the answer, and names the first differing event. The expected trace is never injected into guest code. A missing await, duplicate completion, late write, stderr, unexpected working-directory file or nonzero exit can invalidate a run.

The JSON holds executable and source hashes, matching reference revisions from `build/references.json`, expected traces, observed answers, sample details and counts. Success rate is passing tasks over selected tasks per variant, and `fail`, `crash`, `timeout`, `unsupported` and `unavailable` are counted separately. To declare missing language support, an engine pairs `UnsupportedError:` on stderr with exit 2.

## Native capabilities stay separate

`run --mode native` selects `hemobyte` and runs [the Blood host](../examples/agent_host/src/agent_host.blood) instead of the shell. To see its trace, run `build/agent-host tasks/quotes.js`.

The host registers [12 tools](../examples/agent_host/src/tools.blood) and runs only the workflow file in a fresh `hb.AgentRun`, whose last expression supplies the answer or a promise for it. Blood pumps runnable jobs, settles pending tickets newest first and stops when the root settles. Guest output fails the run; only the host writes the trace.

### Failures

On `.Failed`, `run.failure()` returns an owned `AgentFailureRecord`, otherwise `None`. Branch on `kind`:

- `Syntax`: a compiler syntax diagnostic. `Unsupported`: a compiler or VM refusal. `Engine`: an internal halt. `Limit`: exhausted budgets.
- `Guest`: other throws and rejections. Also `Cancelled` and `Stalled`.

The host exits 2 only for `Unsupported`, and a guest throwing `InternalError` or text starting `UnsupportedError:` cannot choose that status. No failure retries the task or undoes earlier calls.

- `phase` names the boundary that saw the failure, including `Job` for resumed work and `Settle` for a reply.
- `location` holds a one-based line and column from a compiler diagnostic or an escaping frame. Explicit or forwarded rejections, collection and native failures can leave it absent. The engine never parses a guest stack.
- A caught resource exception keeps its limit marker when rethrown; replacing it creates an ordinary guest exception.
- Errors raised while reading a successful result in `finish` belong to the caller.
- `error` names the built-in class thrown, such as `TypeError`, or the one the script's own class extends. `Vm.tool_error(message)` makes the `Error` for a call that failed in the host; its `error` is `ToolError`, and an uncaught one is located at the call it answers, not at the `await`.

`suggestions` lists source text the script may have meant where it used a missing name: a similar name, the way to data of another shape, or the few names there are. The engine derives them from data alone when an `Error` leaves its functions uncaught in an agent's run, so no getter or proxy runs. There are none if an `if` or a loop decided which read gave the missing value.

All Errors of one run together examine up to 16,384 names, so after a thousand that needed a search, or fewer in long functions, the next get none. Suggestions are as untrusted as `message`.

The untrusted `message` preview and `location.source` have separate `truncated` flags and UTF-8 limits of 512 and 256 bytes. Previews read only an own string data property for `message`; long strings, other objects, symbols and big integers can become placeholders. Existing `AgentFailure` matches still work, and `Script` carries the same bounded preview rather than a stack dump.

## Data crosses as JSON

**A host gets what `JSON.stringify` writes, and a script gets what `JSON.parse` returns.**

- In a tool, `vm.snapshot_args_json(c, hb.DataLimits {})?` returns the arguments as the text of an array. `vm.snapshot_json(value, limits)?` does so for one value, such as a result. Queue the text, not guest references.
- `vm.import_json(text, limits)?` builds the value in the destination VM, or returns `None` for invalid text. Return the value or root it before a call that might collect it.
- `vm.snapshot_args`, `vm.snapshot_data` and `vm.import_data` do the same with `std.json.Value` trees, for a host that inspects the data. A tree holds UTF-8, so half a surrogate pair becomes U+FFFD. Text is faster for a host that only passes data on.

An `undefined` field disappears; an `undefined` argument, array item or result becomes `null`. `NaN` becomes `null`, a `Date` its ISO string, a class instance its own fields and a `Map` `{}`. Shared objects become independent copies, and imported records are ordinary objects where `__proto__` is a plain property.

No transfer calls guest code. Where `JSON.stringify` would, for a getter, a `toJSON` method, a proxy or a `Date` with replaced methods, the copy raises a catchable `TypeError`: `cannot copy args[0].items[2].total: reading it would call a function`. A `BigInt`, a cycle and a `Temporal` value raise one too; convert a `Temporal` value with `toString()` first.

The default budget per transfer is 16,384 values, 16,384 UTF-8 bytes across keys, strings and number spellings, and 12 levels below the root. A field that disappears counts as a value. Exceeding any limit raises `RangeError`.

## Limits and other engines

`--max-calls N` sets the native budget per task (default 16, zero disables tools). Every call counts, including a rejected read. The host also allows two pending requests, 100,000 VM steps and a 16 MiB VM heap.

`python3 tools/agents.py run --mode native --task retry --max-calls 2 --json -` fails after the refresh write, before dispatching the retry; with 3 it passes. A failure keeps the partial trace in the sample and emits no `done`.

`compare --mode native` selects hemobyte and the two references, and exits 1 because the references have no bindings for these tasks. They and other unbound variants report `unsupported` without running, even if they pass mock mode. A missing `build/agent-host` reports `unavailable`; there is no mock fallback or cross-mode speedup.

## Read a bounded binary chunk

`blood run chunk_agent.main` runs the [in-memory reader](../examples/agent_host/src/chunk_agent.blood) and prints `00ff41`. JavaScript awaits a one-byte header, reads the five bytes it names and returns a three-byte subarray.

The host's nine-byte budget covers **both replies and the final snapshot**. It checks each request before reading, aborts on excess and clears its own request slot on every exit. `AgentRun.abort()` invalidates tickets but cannot cancel external I/O.

- `vm.snapshot_bytes(view, limit)?` copies only the current byte range of a typed array or `DataView`, without converting elements. A tracking typed array excludes a partial last element. Immutable and single-agent shared views are readable; bare buffers, proxies, detached and out-of-bounds views raise `TypeError`. Exceeding `limit` raises `RangeError` before the copy, and zero permits an empty view.
- `vm.with_bytes(view, limit) { bytes => bytes.len() }?` decodes a non-shared view synchronously without copying. The decoder cannot return a reference to `bytes` or reenter the VM. Use a snapshot when a worker needs the bytes later.
- `vm.import_bytes(move bytes)?` moves a Blood vector into a fresh fixed `Uint8Array` and charges its capacity against the VM heap. Return or root the view before calling back into JS.

No byte operation invokes guest code. Promise resolution separately looks up `then`, so the example defines it as an own, non-enumerable `undefined` property on each reply.

## Start many runs from one program

`hb.AgentProgram` builds the realm, installs the tools and compiles the task once. Each start returns an ordinary `hb.AgentRun` on its own copy.

```blood
let program = hb.AgentProgram.prepare(limits, tools, source, "task.js")?
let run = program.start(max_calls)
// Pump and settle the run as usual.
let answer = program.finish(move run) { (mut vm, value) -> str => read(mut vm, value) }
```

No guest code runs in the program, so a run can't reach another run's globals, prototypes, tickets, caches or remaining budget. `prepare` fails with the reason `AgentRun.start` would give when a script can't load. Tools and limits belong to the program, the call limit to each start; `program.finish` reads the answer as `run.finish` does.

For a module, use `prepare_module(limits, tools, source, name, export_name)` and `start_module(max_calls, input)`. **The host's `load` supplies static imports once, while preparing**, and each start gets its own instances with the source they had then. A dynamic `import()` still calls `load` in each run, so prepare a new program when a static import changes; `AgentRun.start_module` loads both kinds in every run.

Effects, pending requests and spent permissions live in the host's services, so provide new ones around each start. [These checks](../examples/agent_host/src/program_tests.blood) repeat all five workflows under their grants, with denied, exhausted and hostile runs between:

```sh
blood test examples/agent_host/src/program_tests.blood
```

A program keeps only what the tools and the task add to the realm in the binary. Each start copies that realm, as a fresh run does, and adds them to the copy instead of installing tools and compiling again.

## Measure only verified runs

By default the runner checks correctness once. For repeated measurements on an idle machine:

```sh
python3 tools/agents.py compare qjs qjs-ng --rounds 15 --seed 1 --json build/agents-timed.json
```

The initial check doubles as warmup. The runner pins one CPU, interleaves variants in seeded order each round, then makes one separate GNU `time` pass for peak RSS in KiB. Every run must pass: one bad sample or a changed binary drops the pair's aggregate metrics but keeps raw evidence.

As in the [benchmark harness](benchmark.md), latency spans startup through process exit, so startup can dominate short tasks. JSON reports median, p95, range, relative IQR and tasks per second (1,000 divided by median milliseconds).

Only variants that the script-mode probe confirms run as scripts share ratios; the first is the baseline. Speedup divides its median by the candidate's on each task all those variants passed, and the JSON names that set and gives its geometric mean. No shared tasks means no ratio.

Run `python3 -m unittest discover -s tests/agents -v` after building both QuickJS pins and `build/agent-host`; the native checks run when their binary exists. Controls corrupt events, hang, crash, leave files, change a binary and fail after a correct answer. Timing-path tests use stand-ins, not performance baselines.

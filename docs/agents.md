# Agent tasks

`tools/agents.py` checks five workflows against fixed event traces. **Native mode calls Blood tools from JavaScript.** Mock mode runs the same workflows with JavaScript tools for portable comparisons. Both use deterministic, in-memory data.

```sh
blood build --release agent_host.main -o build/agent-host
python3 tools/agents.py run --mode native
```

The benchmark driver offers every fixture tool. To give a script a narrower set, choose a grant in the host before reading the script:

```sh
blood build --release granted_agent.main -o build/granted-agent
build/granted-agent --grant quotes tasks/quotes.js
```

The `lookup`, `invoices`, `quotes`, `retry` and `triage` profiles each expose only their workflow's tools. The [sample policies](../examples/agent_host/src/grants.blood) check owned argument values against the approved targets and amounts, and spend each write grant before dispatch. Denial stops the run. Earlier writes remain in effect. A new run gets new grants, so the host still needs [retry handling](../examples/embed/README.md) across runs. These in-memory examples do not isolate guest code from the host process.

For mock comparisons:

```sh
tools/references.sh quickjs quickjs-ng
python3 tools/agents.py list
python3 tools/agents.py run qjs --task quotes
python3 tools/agents.py compare qjs qjs-ng --json build/agents.json
python3 tools/agents.py run qjs --task retry --json -
```

In the default `--mode mock`, `run` defaults to `qjs`, `compare` to both QuickJS builds. Both modes select all tasks unless you repeat `--task NAME` for the ones you want. End any command with `--json` or `--json -` for JSON alone, or `--json PATH` to save it alongside the human report. Exit 0 means all selected pairs passed, 1 means at least one did not, and 2 means a usage error.

## Select a candidate by name or path

`list` shows the expected `build/hemobyte`, the three [reference binaries](references.md) and every executable `build/hemobyte-*`. For example, after saving a release build as `build/hemobyte-first`, compare it with `python3 tools/agents.py compare qjs hemobyte-first hemobyte`. The harness reports a missing registered binary as `unavailable` and never substitutes another engine.

For a one-off mock variant, pass `NAME=COMMAND`, for example `python3 tools/agents.py run 'candidate=build/qjs --script'`. The command takes a script path as its last argument and must support `console.log`. The runner splits arguments without invoking a shell. Only run trusted commands. The temporary working directory and timeout are not a security sandbox.

## A correct answer alone cannot pass

| Task | What the trace checks |
| --- | --- |
| `lookup` | Use the team from a member lookup to query quota and calculate free seats. |
| `invoices` | Parse JSON, ignore unpaid rows, subtract refunds, aggregate by team and write a sorted report. |
| `quotes` | Start two quotes, observe the second settle first, preserve input order in `Promise.all` and reserve the cheaper shipment. |
| `retry` | Catch the expired-session rejection, persist one refresh and retry the same document with the new token. |
| `triage` | Page through overlapping results, inspect each issue once, assign only urgent open issues and send one digest. |

Each fresh process runs one [workflow](../tasks). Only mock mode adds [the tracing helpers](../tasks/mock.js), the task's [JS tools](../tasks/mock) and `complete(answer)`. Both modes snapshot arguments at invocation, before mutation, and record writes to an in-memory store. The runner compares **every line** with [expected.json](../tasks/expected.json), including exactly one final `done` event with the answer. A missing await, duplicate completion, late write, stderr, unexpected working-directory file or nonzero exit can invalidate a run. A mismatch names the first differing event. The expected trace is never injected into guest code.

The JSON includes executable and source hashes, matching reference revisions from `build/references.json`, expected traces, observed answers, sample details and counts. Success rate is passing tasks divided by all selected tasks per variant. `fail`, `crash`, `timeout`, `unsupported` and `unavailable` each have their own count. The engine must pair `UnsupportedError:` on stderr with exit 2 to declare missing language support. `--timeout` defaults to five seconds per process.

## Native capabilities stay separate

`run --mode native` selects `hemobyte` and runs [the Blood host](../examples/agent_host/src/agent_host.blood) instead of the shell. The host registers [12 tools](../examples/agent_host/src/tools.blood) and runs just the workflow file in a fresh `hb.AgentRun`. The last expression supplies the answer or a promise for it. Blood pumps runnable jobs, settles pending tickets newest first and stops when the root settles. Guest output fails the run. Only the host writes the trace. To see it directly, run `build/agent-host tasks/quotes.js`.

On `.Failed`, `run.failure()` returns an owned `AgentFailureRecord`. It returns `None` in other states. Branch on `kind`: `Syntax` for a compiler syntax diagnostic, `Unsupported` for a compiler or VM refusal, `Engine` for an internal halt, `Limit` for exhausted budgets, `Guest` for other throws and rejections, `Cancelled` or `Stalled`. The host uses exit 2 only for `Unsupported`. A guest throwing `InternalError` or text beginning with `UnsupportedError:` cannot choose that status. No failure retries the task or undoes earlier calls.

`phase` names the boundary that observed the failure, including `Job` for resumed work and `Settle` for a reply. A compiler diagnostic or an escaping frame can supply `location` with one-based line and column. Explicit or forwarded rejections, collection and native failures can leave it absent. The engine never parses a guest stack. A caught resource exception keeps its limit marker when rethrown; replacing it creates an ordinary guest exception. Errors raised while reading a successful result in `finish` belong to the caller.

`error` names the built-in class of what was thrown, such as `TypeError`, or the one that the script's own class extends. `Vm.tool_error(message)` makes the `Error` for a call that failed in the host, and its `error` is `ToolError`. An uncaught one is located at the call that it answers, not at the `await`. `suggestions` lists source text that the script may have meant where it used a name that does not exist: a similar name, the way to data of another shape, or the few names that there are. The engine works them out when an `Error` leaves its functions uncaught in an agent's run, from data alone, so neither getters nor proxies run. There are none if an `if` or a loop decided which read gave the missing value. All Errors of one run together look at up to 16,384 names, so after a thousand that needed a search, or fewer in long functions, the next get none. Both are as untrusted as `message`.

The untrusted `message` preview and `location.source` have independent `truncated` flags and UTF-8 limits of 512 and 256 bytes. Error previews read only an own string data property for `message`. Long strings, other objects, symbols and big integers can produce placeholders. Existing `AgentFailure` matches still work; `Script` carries the same bounded preview rather than a stack dump.

## Data crosses as JSON

**A host gets what `JSON.stringify` writes, and a script gets what `JSON.parse` returns.** Inside a tool, `vm.snapshot_args_json(c, hb.DataLimits {})?` returns the arguments as the text of an array. `vm.snapshot_json(value, limits)?` does the same for one value, such as a result. Queue the text instead of guest references. `vm.import_json(text, limits)?` builds the value of a text in the destination VM, or returns `None` if the text is not valid. Return the value or root it before a call that might collect it.

An `undefined` field disappears, and an `undefined` argument, array item or result becomes `null`. `NaN` becomes `null`, a `Date` its ISO string, a class instance its own fields and a `Map` `{}`. Shared objects become independent copies. Imported records are ordinary objects, and a `__proto__` key is a plain property of theirs.

No transfer calls guest code. Where `JSON.stringify` would have to, for a getter, a `toJSON` method, a proxy or a `Date` whose methods were replaced, the copy raises a `TypeError` that the script can catch: `cannot copy args[0].items[2].total: reading it would call a function`. A `BigInt`, a cycle and a `Temporal` value raise one too. Convert a `Temporal` value with `toString()` first.

The default budget per transfer is 16,384 values, 16,384 UTF-8 bytes across keys, strings and number spellings, and 12 levels below the root. A field that disappears counts as a value. Exceeding any limit raises `RangeError`.

`vm.snapshot_args`, `vm.snapshot_data` and `vm.import_data` do the same with `std.json.Value` trees, for a host that inspects the data itself. A tree holds UTF-8, so half a surrogate pair becomes U+FFFD in it. For a host that only passes the data on, the text is faster.

## Limits and other engines

`--max-calls N` sets the native budget per task (default 16, zero disables tools). Every call counts, including a rejected read. The host also allows two pending requests, 100,000 VM steps and a 16 MiB VM heap. For example, `python3 tools/agents.py run --mode native --task retry --max-calls 2 --json -` fails after the refresh write, before dispatching the retry. Set the limit to 3 and it passes. A failure preserves the partial trace in the sample and emits no `done`.

`compare --mode native` selects hemobyte and the three references. It exits 1 because the references have no bindings for these tasks. They and any other unbound variants report `unsupported` without running, even if they pass mock mode. A missing `build/agent-host` reports `unavailable`. No mock fallback or cross-mode speedup applies.

To check PsychoScript, run `tools/references.sh psychoscript` then `python3 tools/agents.py compare qjs qjs-ng psychoscript`. On the pinned Blood CLI, `--file` installs the [fixed benchmark tools](https://github.com/anomalyco/psychoscript/blob/430022e57b26604c9ea329e3c05abd0f8b3e83ba/blood/psychoscript/src/host.blood#L516-L537): async `echo`, `git.status` and `fail`, plus synchronous `upload`. `tools.findMember` rejects as missing. `--eval` has no `tools`. The `--file` adapter reads the same events from a successful, untruncated outcome's `logs` and rejects warnings or an unexpected return value. Its strict async function body, host setup and JSON envelope differ from script execution, so **it never contributes to script speedups**.

## Read a bounded binary chunk

Run `blood run chunk_agent.main` for the [in-memory reader](../examples/agent_host/src/chunk_agent.blood). JavaScript awaits a one-byte header, then reads the five bytes it names and returns a three-byte subarray. The host prints `00ff41`. Its nine-byte budget covers **both replies and the final snapshot**. It checks each request before reading, aborts on excess and clears its own request slot on every exit. `AgentRun.abort()` invalidates tickets but cannot cancel external I/O.

`vm.snapshot_bytes(view, limit)?` copies only the current byte range of a typed array or `DataView`, without converting elements. A tracking typed array excludes any partial last element. Immutable and single-agent shared views are readable. Bare buffers, proxies, detached and out-of-bounds views raise `TypeError`. Exceeding `limit` raises `RangeError` before the copy. Zero permits an empty view.

Use `vm.with_bytes(view, limit) { bytes => bytes.len() }?` to decode a non-shared view synchronously without copying. The decoder cannot return a reference to `bytes` or reenter the VM. Use a snapshot when a worker will need the bytes later.

`vm.import_bytes(move bytes)?` transfers a Blood vector into a fresh fixed `Uint8Array`. The VM charges the vector's capacity against its heap. Return or root the view before calling back into JS. None of the byte operations invoke guest code. Promise resolution separately looks up `then`, so the example defines it as an own, non-enumerable `undefined` property on each reply.

## Start many runs from one program

`hb.AgentProgram` builds the realm, installs the tools and compiles the task once. Each start returns an ordinary `hb.AgentRun` on its own copy. No guest code runs in the program itself, so a run can't reach another run's globals, prototypes, tickets, caches or remaining budget.

```blood
let program = hb.AgentProgram.prepare(limits, tools, source, "task.js")?
let run = program.start(max_calls)
// Pump and settle the run as usual.
let answer = program.finish(move run) { (mut vm, value) -> str => read(mut vm, value) }
```

`prepare` fails with the reason `AgentRun.start` would give when a script can't load. The tools and limits belong to the program, the call limit to each start. `program.finish` reads the answer as `run.finish` does.

For a module, use `prepare_module(limits, tools, source, name, export_name)` and `start_module(max_calls, input)`. **The host's `load` supplies static imports once, while preparing.** Every start gets its own instances of those modules, with the source they had then. A dynamic `import()` still calls `load` in each run. Prepare a new program when a static import changes. `AgentRun.start_module` loads both kinds in every run.

Effects, pending requests and spent permissions live in the host's services, so provide new ones around each start. [These checks](../examples/agent_host/src/program_tests.blood) repeat all five workflows under their grants, with denied, exhausted and hostile runs in between:

```sh
blood test examples/agent_host/src/program_tests.blood
```

A program keeps only what the tools and the task add to the realm in the binary. Each start copies that realm, as a fresh run does, and puts the additions into the copy instead of installing the tools and compiling the task again.

## Measure only verified runs

By default the runner checks correctness once. To collect repeated measurements on an idle machine:

```sh
python3 tools/agents.py compare qjs qjs-ng --rounds 15 --seed 1 --json build/agents-timed.json
```

The initial check doubles as warmup. The runner pins one CPU, interleaves variants in seeded order each round, then runs one separate GNU `time` pass for peak RSS in KiB. Every run must pass. One bad sample or a changed binary removes the pair's aggregate metrics while retaining raw evidence. As in the [benchmark harness](benchmark.md), latency includes startup through process exit. JSON reports median, p95, range, relative IQR and tasks per second (1,000 divided by median milliseconds). Short tasks can be dominated by startup.

Only variants that the script-mode probe confirms run as scripts share ratios. The first such variant is the baseline. Speedup divides its median by the candidate's on each task all those variants passed. The JSON names that shared set and gives its geometric mean. No shared tasks means no ratio.

Run `python3 -m unittest discover -s tests/agents -v` after building both QuickJS pins and `build/agent-host`. The native and PsychoScript checks run when their binaries exist. Controls corrupt events, hang, crash, leave files, change a binary and fail after a correct answer. Timing-path tests use stand-ins, not performance baselines.

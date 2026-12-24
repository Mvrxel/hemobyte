# Agent tasks

`tools/agents.py` checks five workflows against fixed event traces. Every variant gets the same JavaScript, including deterministic mock tools. **These checks exercise JavaScript, not native tool calls or external I/O.**

```sh
tools/references.sh quickjs quickjs-ng
python3 tools/agents.py list
python3 tools/agents.py run qjs --task quotes
python3 tools/agents.py compare qjs qjs-ng --json build/agents.json
python3 tools/agents.py run qjs --task retry --json -
```

`run` defaults to `qjs`, `compare` to both QuickJS builds. Both select all tasks unless you repeat `--task NAME` for the ones you want. End any command with `--json` or `--json -` for JSON alone, or `--json PATH` to save it alongside the human report. Exit 0 means all selected pairs passed, 1 means at least one did not, and 2 means a usage error.

## Select a candidate by name or path

`list` shows the expected `build/hemobyte`, the three [reference binaries](references.md) and every executable `build/hemobyte-*`. For example, after saving a release build as `build/hemobyte-first`, compare it with `python3 tools/agents.py compare qjs hemobyte-first hemobyte`. The harness reports a missing registered binary as `unavailable` and never substitutes another engine.

For a one-off name, pass `NAME=COMMAND`, for example `python3 tools/agents.py run 'candidate=build/qjs --script'`. The command takes a script path as its last argument and must support `console.log`. The runner splits arguments without invoking a shell. Only run trusted commands. The temporary working directory and timeout are not a security sandbox.

## A correct answer alone cannot pass

| Task | What the trace checks |
| --- | --- |
| `lookup` | Use the team from a member lookup to query quota and calculate free seats. |
| `invoices` | Parse JSON, ignore unpaid rows, subtract refunds, aggregate by team and write a sorted report. |
| `quotes` | Start two quotes, observe the second settle first, preserve input order in `Promise.all` and reserve the cheaper shipment. |
| `retry` | Catch the expired-session rejection, persist one refresh and retry the same document with the new token. |
| `triage` | Page through overlapping results, inspect each issue once, assign only urgent open issues and send one digest. |

Each fresh process runs [mock.js](../tasks/mock.js) followed by the task file. The mocks serialize the full JSON argument list at invocation, before mutation. They record writes to an in-memory store, including their order and values. The runner compares **every line** with [expected.json](../tasks/expected.json), including exactly one final `done` event with the answer. A missing await, duplicate completion, late write, stderr, unexpected working-directory file or nonzero exit can invalidate a run. A mismatch names the first differing event. The expected trace is never injected into guest code.

The JSON includes executable and source hashes, matching reference revisions from `build/references.json`, expected traces, observed answers, sample details and counts. Success rate is passing tasks divided by all selected tasks per variant. `fail`, `crash`, `timeout`, `unsupported` and `unavailable` each have their own count. The engine must pair `UnsupportedError:` on stderr with exit 2 to declare missing language support. `--timeout` defaults to five seconds per process.

## Native capabilities stay separate

`--mode native` reports `unsupported` without launching any task. No current adapter installs the workflow-specific native bindings and records their effects. The default `--mode mock` uses JS promises, including the two different completion orders in `quotes`. It does not test a host scheduler, suspension or an embedding API.

To check PsychoScript, run `tools/references.sh psychoscript` then `python3 tools/agents.py compare qjs qjs-ng psychoscript`. On the pinned Blood CLI, `--file` installs the [fixed benchmark tools](https://github.com/anomalyco/psychoscript/blob/430022e57b26604c9ea329e3c05abd0f8b3e83ba/blood/psychoscript/src/host.blood#L516-L537): async `echo`, `git.status` and `fail`, plus synchronous `upload`. `tools.findMember` rejects as missing. `--eval` has no `tools`. The `--file` adapter reads the same events from a successful, untruncated outcome's `logs` and rejects warnings or an unexpected return value. Its strict async function body, host setup and JSON envelope differ from script execution, so **it never contributes to script speedups**.

## Measure only verified runs

By default the runner checks correctness once. To collect repeated measurements on an idle machine:

```sh
python3 tools/agents.py compare qjs qjs-ng --rounds 15 --seed 1 --json build/agents-timed.json
```

The initial check doubles as warmup. The runner pins one CPU, interleaves variants in seeded order each round, then runs one separate GNU `time` pass for peak RSS in KiB. Every run must pass. One bad sample or a changed binary removes the pair's aggregate metrics while retaining raw evidence. As in the [benchmark harness](benchmark.md), latency includes startup through process exit. JSON reports median, p95, range, relative IQR and tasks per second (1,000 divided by median milliseconds). Short tasks can be dominated by startup.

Only variants that the script-mode probe confirms run as scripts share ratios. The first such variant is the baseline. Speedup divides its median by the candidate's on each task all those variants passed. The JSON names that shared set and gives its geometric mean. No shared tasks means no ratio.

Run `python3 -m unittest discover -s tests/agents -v` after building both QuickJS pins. The optional PsychoScript check runs when its binary exists. Controls corrupt events, hang, crash, leave files, change a binary and fail after a correct answer. Timing-path tests use stand-ins, not performance baselines.

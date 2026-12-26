# Keep the tools in Python

`stream_host.main` runs one JavaScript module in a fresh process. [Python](parent.py) chooses the grants, calls the actual async functions and sends their results over pipes. The Blood worker has only the `Stdio` capability. The regular shell does not speak this protocol.

From the repository root with Blood 0.0.23 and Python 3.11 or newer:

```sh
blood build --release stream_host.main -o build/stream-host
python3 examples/stream_host/invoices.py
python3 -m unittest discover -s examples/stream_host -v
```

In [the invoice example](invoices.py), Python owns the ledger and grants `exportInvoices` and `saveReport` for one month. [The guest](invoices.mjs) awaits the export, skips unpaid invoices, subtracts refunds and awaits the save. Python checks the target, team list and row shape, then writes once to the caller's in-memory reports. You should see east 2000, west 4025 and `{"saved": 2, "net": 6025}`. The example trusts the guest's arithmetic. Validate amounts independently before authorizing an external transaction.

## Run a task with imports

For a single source string, export `run` and pass the string as the second argument to `parent.run`. For a multi-file task, pass a dictionary like [invoices.json](../task_map/invoices.json) instead. Set `entry` to the starting path, `export` to the function name and `modules` to a map of paths to source strings. Both static imports and dynamic imports after a tool reply use only those files. There is no filesystem or network fallback.

Add `"required_tools":["exportInvoices","saveReport"]` to check that Python granted both names before the worker links any module. A missing name raises `RuntimeError("requirements")` before any tool runs. The shared map accepts up to 16 distinct, case-sensitive names matching `[A-Za-z][A-Za-z0-9_]{0,47}`. Invalid lists raise `RuntimeError("invalid module map")`. This worker can grant at most eight tools.

Omitting `required_tools` is equivalent to `[]`. The list never changes the host's grants or authorizes a call. An undeclared dependency can still fail after a write.

Use up to 32 files with canonical relative paths and 32 KiB of source in total. The entire JSON frame still needs to fit in one line, including escaping, grants and input.

## One JSON array per line

Use UTF-8, LF termination, and at most 65,536 bytes per line including LF. Only the trusted parent sends the first frame. Pass input as data, separate from source. This exchange runs a module with a single grant:

```text
parent  ["run",["double"],"export async function run(x){return await double(x)}",21]
worker  ["call",1,"double",[21]]
parent  ["resolve",1,42]
worker  ["done",42]
```

- Supply up to eight distinct tool names matching `[A-Za-z][A-Za-z0-9_]{0,47}`. Use names that do not shadow built-ins. The parent checks every call against its own mapping. Each tool must validate its arguments and authorize its effects.
- The worker snapshots arguments at invocation and sends all new calls when the guest waits. IDs start at 1 and never repeat in a process. The parent may reply in any order. `["reject", id, reason]` rejects one promise (`raise Reject(reason)` in Python). Other Python exceptions abort the run. The worker ignores duplicate replies for spent IDs, rejects unknown IDs and reads at most 32 replies.
- `["cancel"]` stops a waiting worker. Malformed input, premature EOF, a stalled root, an uncaught exception or a budget failure ends the run with `["error", reason]` and nonzero exit. Treat missing or extra output as failure. Success requires one final `["done", value]`, EOF and exit zero. Guest prints are discarded.
- The root determines completion. Unawaited calls may never dispatch. Python cancels outstanding tasks at completion and kills and reaps the worker on timeout (five seconds by default). Use cancellation-aware async tools. Blocking the Python event loop defeats supervision. Cancellation cannot undo a write already made.

Python raises `RuntimeError(reason)` for an error frame. The worker maps typed run failures to `step limit`, `call limit`, `stalled`, `cancelled` or `guest failed`. The last covers all other run failures, including unsupported features and data limits. The worker never forwards the guest's message. Throwing `"cancelled"` or rejecting a tool with that string still gives `guest failed`.

## Supply time and replay random draws

By default, each run sees the Unix epoch and starts `Math.random()` with seed 1. Python can supply either value independently. The worker still has no system clock or entropy source.

```python
import time

result = await run(executable, source, input_data, grants,
                   clock_ms=lambda: time.time_ns() // 1_000_000, seed=42)
```

Python calls `clock_ms()` once before starting the worker and once as each tool resolves or rejects. Return integer Unix milliseconds in ±8,640,000,000,000,000. `Date` and `Temporal.Now` share that snapshot until the next accepted reply. Wall time can go backwards and does not drive timers. `seed` accepts integers from 0 to 2⁶⁴ − 1. Zero acts like 1. Replies never restart the random sequence. Do not use `Math.random()` for secrets.

The original frames stay unchanged when you omit both options. Otherwise the sixth run item is an object with optional `epoch_ms` and `seed` fields. Use `{}` for the fifth item if you have no policy. A fourth item on `resolve` or `reject` supplies the new epoch in milliseconds. Omitted timestamps and duplicate replies leave the clock alone. Replay the same frames in the same order to reproduce the run without consulting a clock or repeating any tools.

## Limits and tradeoffs

The parent can pass `policy={"max_calls": 17}` to `run` or inspect all nine limits with `await effective_limits(executable, policy=policy)`. Only the parent chooses this optional fifth run-frame item. The query sends `["limits", policy]` without a task and receives `["done", limits]`.

Pass `policy={"exact_integers": True}` to reject numbers outside ±9,007,199,254,740,991 in input, tool arguments, replies (including rejections) and results. The worker checks incoming JSON spellings before rounding and refuses unsafe arguments before dispatch. Pass `"9007199254740993"` as a string to preserve the ID. With the option off, JavaScript rounds that numeric ID to `9007199254740992`. Fractions still use floating-point arithmetic. This host-only flag is separate from the nine numeric limits and cannot appear in `requires`.

A module map can declare minimum needs with `"requires":{"max_calls":17}` alongside `entry`, `export` and `modules`. The default worker rejects this example with `RuntimeError("requirements")` before linking or dispatching a tool. A host that authorizes 17 calls can run it. Requirements never change the budget. A task that understates its needs can still fail after earlier writes.

Both objects accept any subset of these unsigned integer fields. Unknown and duplicate fields fail. The [C adapter](../c_host/README.md#set-limits-before-starting) defaults to the shared maximum in every row.

| Field | Python default | Shared maximum |
| --- | ---: | ---: |
| `max_calls` | 16 | 32 |
| `pending_calls` | 4 | 8 |
| `steps` | 100,000 | 100,000 |
| `memory_bytes` | 16,777,216 | 16,777,216 |
| `stack_slots` | 8,192 | 8,192 |
| `native_depth` | 400 | 400 |
| `data_nodes` | 1,024 | 1,024 |
| `data_bytes` | 8,192 | 8,192 |
| `data_depth` | 12 | 12 |

The host must allow at least one step, one heap byte and 1,024 stack slots. Zero calls disables tools. Effective pending calls cannot exceed total calls. Input, each argument list, each reply and the answer each get a fresh data budget. Bytes count UTF-8 keys, strings and number spellings. Depth counts edges below the root. Values leave the guest as [`JSON.stringify` writes them](../../docs/agents.md#data-crosses-as-json) and arrive as `JSON.parse` returns them. Send precise large identifiers as strings. The VM heap limit does not bound total process memory. Use OS isolation for untrusted workloads.

Lines are easy to inspect and replay without a framing library. They require escaping, a bounded line scan and JSON conversion on each side. A binary length prefix lets the receiver check a declared size before reading the payload. This example does not multiplex runs, reuse workers, transport raw bytes or provide durable delivery.

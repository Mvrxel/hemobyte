# Keep the tools in Python

`stream_host.main` runs one JavaScript module in a fresh process. [Python](parent.py) chooses the grants, calls the actual async functions and sends their results over pipes. The Blood worker has only the `Stdio` capability. The regular shell does not speak this protocol.

From the repository root with Blood 0.0.22 and Python 3.11 or newer:

```sh
blood build --release stream_host.main -o build/stream-host
python3 examples/stream_host/invoices.py
python3 -m unittest discover -s examples/stream_host -v
```

In [the invoice example](invoices.py), Python owns the ledger and grants `exportInvoices` and `saveReport` for one month. [The guest](invoices.mjs) awaits the export, skips unpaid invoices, subtracts refunds and awaits the save. Python checks the target, team list and row shape, then writes once to the caller's in-memory reports. You should see east 2000, west 4025 and `{"saved": 2, "net": 6025}`. The example trusts the guest's arithmetic. Validate amounts independently before authorizing an external transaction.

## Run a task with imports

For a single source string, export `run` and pass the string as the second argument to `parent.run`. For a multi-file task, pass a dictionary like [invoices.json](../task_map/invoices.json) instead. Set `entry` to the starting path, `export` to the function name and `modules` to a map of paths to source strings. Both static imports and dynamic imports after a tool reply use only those files. There is no filesystem or network fallback.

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

## Limits and tradeoffs

Each run allows 16 calls, four pending tickets, 100,000 VM steps, 16 MiB of VM heap, 8,192 stack slots and native depth 64. Input, each argument list, each reply and the answer each get 1,024 data nodes, 8,192 bytes of keys, strings and number spellings, and 12 levels below the root. Use plain JSON data and finite numbers. Send precise large identifiers as strings. Incoming records have null prototypes. The VM limit does not bound total process memory. Use OS isolation for untrusted workloads.

Lines are easy to inspect and replay without a framing library. They require escaping, a bounded line scan and JSON conversion on each side. A binary length prefix lets the receiver check a declared size before reading the payload. This example does not multiplex runs, reuse workers, transport raw bytes or provide durable delivery.

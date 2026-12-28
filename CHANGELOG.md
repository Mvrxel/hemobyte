# Release notes

## 0.3.0 preview (unreleased)

**This release breaks code written for 0.2.0, and there is no compatibility mode.** npm keeps `^0.2.0` on 0.2.x, but `>=0.2` in pip installs it. The dangerous part is silent in JavaScript: `run` now resolves to a result, and the script's value is in `result.value`. [Migrate](docs/migrate.md)

The engine does what it did in 0.2.0. C, Blood and the command line do not change.

### Changed, and will break your code

- **`run`, `resume` and the cells of a session return `{ status: 'done', value, unhandled }` or `{ status: 'paused', pending, checkpoint, state }`**, in npm and Python. A run that waits for a person or a tool is no longer a `ScriptError`. All other ends are still exceptions. Reading the `value` of a paused result throws.
- **A `checkpoint` that is passed but missing or empty is an error, and nothing runs.** In 0.2.0 it started a new run. With a `store`, whose errors carry no checkpoint, that could send a finished payment again.
- **Tools say what they do: `{ read: fn }` or `{ write: fn, approve: true }`**, `Tool(read=fn)` or `Tool(write=fn, approve=True)` in Python. `readWhen` marks single calls of a write as reads. `{ run, read: true }` is refused with a hint.
- **`Vm`, `Ref`, `GuestError` and `StopError` come from `hemobyte/vm`.** The options `module`, `extras` and a loader for `intl` are only in `hemobyte/core`.
- `value` has the type `unknown` instead of `any`.
- `plan` returns `status: 'planned'`, or a paused result. The option `unhandled` became `result.unhandled`.
- Python refuses a `store` or `log` that returns an awaitable. In 0.2.0 nobody waited for it, so a record could be lost.
- In Python, `run`, `plan`, `resume`, `check`, `names` and `session` take `tools` only by name, `Tool` takes only named arguments, `library` is a named argument of `Sandbox`, and `error.facts` became `made`, `tried` and `hint`.

### New

- **`new Sandbox({ tools })`** holds the tools for all runs. `tools` in a single run replaces the whole set for that run and changes no other.
- **`Pause` in Python**, for a tool that has no answer yet, and type hints that type checkers read.
- [How to add a code mode to a harness](docs/harness.md), with the tools of pi, OpenCode, the AI SDK, MCP and LangChain.
- Two more [skills for coding agents](docs/quickstart.md#start-with-an-agent): `adding-code-mode` and `migrating-hemobyte`.
- Shorter guides with one page per host: [TypeScript](docs/typescript.md), [Vm](docs/vm.md), [Workers](docs/workers.md), [Python](docs/python.md) and [C](docs/c-reference.md).

### Fixed

- A run whose `store` fails while it pauses rejects with `host`. Before, it could end as `paused` with a record that has a hole.
- An unknown limit in Python raises a `TypeError` with its name instead of a bare `StopIteration`.

## 0.2.0 preview (2026-12-28)

### New

- **Session snapshots.** `session.snapshot()` saves bytes between cells. Open them with `sandbox.session({ tools, state })` without replaying the cells. For the state of a paused cell, use `session.resume` or `session.drop`. Python has the same methods. In C use `hb_save_state`, `hb_resume_session`, `hb_resume_cell` and `hb_cancel`.
- **`webGlobals`** adds `URL` with ASCII hosts, live `URLSearchParams`, `structuredClone` without transfer, `TextEncoder` and `TextDecoder` for UTF-8, and repeatable `crypto.randomUUID()` for IDs, not secrets.
- **[Check a script before the first call](docs/typescript.md#check-a-script-before-the-first-call).** `Sandbox.check` and `Session.check` in npm and Python report parse errors, unknown names, writes to constants and likely missing `await`s. Opt in on `run` to stop before any tool runs. In C, use `hb_check` and `hb_check_cell`.
- **A paused script goes on in the middle, on another machine if you like.** `error.state` has its variables, promises and place in the code as bytes, and `Sandbox.resume(state, { checkpoint, tools })` continues there. The npm package on any platform and the C library of the same version read each other's states. Limits, approvals, pending calls, the clock and `Math.random` go on where they were. A state that is damaged, stale or from another version is refused with a `StateError`, and the checkpoint stays good for a run from the top or a corrected script. See [the rules](docs/checkpoint.md#go-on-in-the-middle-of-a-script). It is `Sandbox.resume` in Python, `hb_save_state` and `hb_resume` in C, and `AgentRun.save` and `AgentRun.load` in Blood.
- **[Writes with keys and jobs](docs/checkpoint.md#open-calls).** In npm and Python, `idempotent` retries a write with its original key. For a durable job, `start` gets the key and `wait` gets the recorded job, even in another process. In C use `"keyed":true` and `hb_job`.
- **`suspend`** for `run` and `resume` ends a waiting run as `paused` after `run` and `start`, without waiting for `idempotent` or `wait`. It is an `AbortSignal` in npm and an `asyncio.Event` in Python.
- **`unhandled`**, an option beside `log`, reports the unhandled rejections known when the script ended well, oldest first and at most 100. It is `unhandled` in Python, `hb_unhandled` in C and `AgentRun.unhandled` in Blood.
- **`Vm.save` and `Vm.load`** do the same for a bare VM, `hb_vm_save` and `hb_vm_load` in C.
- **Prepare a VM once** and pass `seed` to `Vm.load` to start independent runs from the same idle template. Each gets its own random sequence, elapsed clock and limits. Without `seed`, loading still continues the saved run. In C, rebuild with the new `hbc_VmHost` and set `fresh` for a template.
- **A bare `Vm` can wait in a synchronous call or pause in a loop.** Return `vm.wait()` from a host function or give the VM a `pause` callback. While waiting for an answer you can settle promises and run jobs. `vm.goOn()` continues with the steps left, even after `save` and `load`.
- **`vm.evalCell()`** starts a script with `await` whose names stay. Several cells can wait at once in one VM.
- **[Keep idle strings outside the VM](docs/vm.md#keep-long-strings-of-idle-variables-elsewhere)** between cells, for both lexical names and writable, configurable properties of `globalThis`.
- **`vm.unhandled()`** in npm returns up to 100 unhandled rejections as `{ reason, cell }` at a time, oldest first, without running jobs or script.

### Faster

- The npm package copies large locale tables into a WebAssembly instance only when it first uses them. Formatting a date no longer copies the names of currencies.
- The npm package loads URL handling, text codecs and `structuredClone` on first use, not when installing the web globals.
- Source checks, variable storage and forecasting, and `Vm.goOn` also load on demand from `extras.wasm`.
- Saving and loading a state does not make the npm package carry the initial state of `Intl` and `Temporal` in `hemobyte.wasm`. It stays in `intl.wasm` until needed.
- `Object.getOwnPropertyDescriptor` and `Object.getOwnPropertyDescriptors` take less time, for example when a script freezes all the built-ins.

### Changed, and may break your code

- **If you load the WebAssembly modules yourself**, supply `extras: () => extrasModule` with `module` and `intl`, even with `intl: false`. `hemobyte/extras.wasm` holds the code for saved states and language features such as classes and BigInt. The default Node and Worker imports take care of this for you.
- The WebAssembly modules keep Blood's trap codes but omit the source locations to save space. Build with `KEEP_TRAP_LOCATIONS=1` to keep them.
- **BigInt arithmetic and `BigInt(string)` allow 65,536 words of 64 bits** instead of 16,384. Literals, `Intl` and the values that a bare `Vm` gives to or takes from its host stay at 16,384. A longer literal ends the script with an `InternalError`, the others throw a `RangeError`.
- The memory of long BigInts is counted by the buffers that they take. A script close to `memoryBytes` can now run out of memory where it went over the limit unnoticed before.
- Rebuild C hosts: `hbc_RunContext` now ends with `run_id` and `run_id_len`. `pending` can also list `running` calls, which take no decisions.
- `hbc_RunContext.answer` takes a final `bool read`, and `hbc_Event` ends with the same flag for `Call`. npm and Python use the record's decision instead of asking `read` again, so a planned write cannot become a real call.
- Call ids now distinguish reads from writes. Get the new ids from `pending` before approving calls.
- A read no longer takes the answer of a write. If you mark a previous write as a read, use `skip` for the write or the run ends with `different_write`.
- A session no longer runs the callbacks, promise reactions or generator requests a failed, cancelled or paused cell left waiting. Values passed through variables and `FinalizationRegistry` callbacks stay.
- The first line of a checkpoint says version 2. 0.2 refuses records and saved sessions of 0.1, so finish those runs with 0.1.

### Fixed

- In npm, a run that ends because the host's code or the WebAssembly instance failed waits for a `store` that returns a promise. Before, a host that closed its store at once could lose the answer of a write that was made.
- In npm, an `after` hook whose promise rejects no longer keeps the answer of a write out of `store`, and a slow one no longer delays it. Before, the next run could stop with `unknown_write`.
- In npm, an abort while a run waits for its last `store` or `after` cancels the open jobs, and a script that had ended well gives `aborted`. Before, the jobs went on.
- In npm, a job whose `start` finishes just as the run ends no longer reaches `store` after the host has heard of the end. The next run calls `start` with the same key.
- In npm, a run ends at once when another one breaks the instance that both share. Before, it could wait until `timeoutMs`, give `after` an error that no tool threw, or end as `paused` without anything to go on from.
- In npm, no tool starts after another run has broken the instance that both share, because nothing could record its answer.
- In npm, a run waits for room under `pendingCalls` to send approved calls even after the script ends.
- A run that is cancelled or out of time no longer starts approved calls that still waited for room, and it fails also if that happens in the last of them. In Python, no tool starts after the time limit, even if `store` or `before` took too long.
- A session cell whose time runs out no longer ends well while an approved call has not gone out or a call waits for a person.
- A restored session no longer gives a script an answer that came after its cell was stopped.
- In Python, a run fails if `before` fails for a call that the script did not await. Before, it could end well although the tool never got the call.
- In npm, a run whose signal is aborted, or whose hook has failed, says so instead of `paused`.
- A call whose tool threw a `Pause`, or that `hb_unsend` gave back, no longer counts under `pendingCalls`. Other calls could fail for lack of room, although their tools had run.
- An error message of a tool that is longer than `jsonBytes` is cut. Before, the run could wait until its time limit.
- In Python, a `before` hook that catches cancellation can no longer start a tool after the run ends and cause a second payment on retry.
- Python now stops the run and passes interruptions in host callbacks back to the caller instead of letting a tool run without approval.

## 0.1.5 preview (2026-12-26)

**This release lets a coding agent such as pi run its code mode on hemobyte without building an engine of its own.** The experimental [port of pi](https://github.com/Mvrxel/pi-hemobyte) passes all 311 of its code mode tests on the npm package.

### New

- **`Vm` in the npm package** is the layer below `Sandbox`: evaluate code, call functions in the VM, give scripts host functions that answer at once, settle promises and run jobs in slices. See [Build your own sandbox with Vm](docs/vm.md). The C library has the same as `hb_vm_new`, `hb_vm_do` and `hb_vm_free`.
- **`hemobyte/core`** has the same classes without loading a file, and the package exports both WebAssembly modules. It works in a single-file executable of Bun.
- **Other Blood projects can depend on the engine**: `blood pkg add github:Mvrxel/hemobyte@v0.1.5 --path engine --name hb`. See [Embed hemobyte in Blood](examples/embed/README.md).
- **`webGlobals`** adds `queueMicrotask`, `atob`, `btoa`, `performance.now()` and `DOMException` where a host asks for them. It is `web_globals` in C, Python and Blood.
- **The host can set the time zone** of `Date`, `Intl` and `Temporal.Now` in `Vm` and in `hb.Host`. The default is still UTC.
- **Calls that go through built-in functions nest deeper.** In the npm package a `map` in the callback of a `map` reaches 300 levels instead of 32.
- **Builds without `Intl` and `Temporal`** for scripts that need neither. In the npm package `intl: false` does without `intl.wasm`. In a Blood program, [one function of the host](examples/embed/README.md#leave-out-intl-and-temporal) leaves out the code and the tables. `tools/intl_subset.py none` exports sources for a command line program of 4.0 MB or a C library of 4.1 MB.
- **`localeCompare` of ASCII text needs no tables**, so the npm package sorts names and dates without loading `intl.wasm`.
- **A `Vm` loads `intl.wasm` only when a script calls something in it.** `typeof Intl` or freezing all built-ins does not.

### Smaller

| | 0.1.0 | 0.1.5 | without `Intl` |
|---|---:|---:|---:|
| `hemobyte.wasm` | 3.87 MB | 3.31 MB | 3.31 MB |
| `intl.wasm` | 9.96 MB | 9.54 MB | |
| both with gzip | 4.23 MB | 3.61 MB | 1.28 MB |
| Command line program, `--lto full` | 14.54 MB | 13.46 MB | 4.03 MB |
| C library | 13.92 MB | 13.78 MB | 4.07 MB |

### Changed, and may break your code

- Too deep recursion throws `RangeError: Maximum call stack size exceeded`, as in V8, instead of `InternalError: stack overflow`. Out of memory is still an `InternalError`.
- `nativeDepth`, or `native_depth` in C, Python and Blood, counts the stack that calls really take. The defaults are now 600 in npm, which is also the maximum, 400 in C and Python with a maximum of 1,600, and 600 in Blood. If you set a value yourself, multiply it by five. Scripts then nest at least about as deeply as before, in no more stack.
- With the default limits of the Blood API, source nests up to 510 levels instead of 600, and chains such as `a.b.c` up to 1,210 links instead of 2,000. Set `native_depth: 1000`, as the CLI does, for the old limits.
- The seed 0 gives random numbers of its own. It used to give those of seed 1, so a checkpoint of a run with seed 0 may not replay.
- `globalThis[Symbol.toStringTag]` is `"global"`.
- The Blood package of the engine is called `hb`, like its namespace. It was `hemobyte`.
- `hbc_Profile` has two new fields, `web_globals` and `intl`. Rebuild C hosts with the new header.
- `hemobyte.wasm` exports only the functions of the C library that the package calls. `build/linked.wasm`, which `tools/wasm.sh` leaves behind, still has them all.

## 0.1.0 preview (2026-12-26)

Install from [npm](https://www.npmjs.com/package/hemobyte/v/0.1.0) for Node 22+ and Cloudflare Workers or [PyPI](https://pypi.org/project/hemobyte/0.1.0/) for Python 3.11+ on Linux x86-64 with glibc 2.36+. [Download the CLI](https://github.com/Mvrxel/hemobyte/releases/tag/v0.1.0) for Linux x64, Linux ARM64 or macOS on Apple silicon. Linux x86-64-v3 also has a separate JIT build. Hosts for Blood and C are available [from source](docs/quickstart.md#build-from-source).

- Give a script tools with step, memory and call limits. Preview writes, approve individual calls and use a checkpoint to resume a failed script.
- Keep state across cells and run scripts with erasable TypeScript syntax. The engine doesn't type-check them.
- Use `hemobyte --version` for the project version. The first line of `--help` still identifies the QuickJS CLI interface for clients such as yt-dlp.

## Before upgrading

Plans, checkpoints, sessions and TypeScript support are experimental. The preview makes no compatibility guarantee across revisions for their APIs, saved records or the C ABI. Keep the header, library and Python wrapper together, and replace both WebAssembly files as a pair.

Keep the original build available for unfinished runs. Finish pending writes there or verify that a copy of the record restores with the new build using mock tools. An unknown checkpoint version is rejected. Session restore replays earlier cells and can fail if limits or behavior change. Never fall back to a fresh run after a restore error without checking which writes already took effect.

See [build and runtime requirements](docs/README.md), [known test262 failures](docs/conformance.md) and [replay rules](docs/checkpoint.md).

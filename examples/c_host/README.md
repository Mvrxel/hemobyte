# Run a JavaScript module from C

This prototype embeds Hemobyte in a trusted process. The C host pulls messages and owns all I/O. Only the invoice example needs SQLite 3.38+ with JSON support. Build on Linux from the workspace root:

```sh
mkdir -p build
blood build --release hemobyte-c --emit cdylib --emit-header build/hemobyte.h -o build/libhemobyte.so
cc -std=c11 -Ibuild examples/c_host/test.c -Lbuild -lhemobyte -pthread -Wl,-rpath,'$ORIGIN' -o build/c-test
build/c-test
cc -std=c11 -Ibuild examples/c_host/invoices.c -Lbuild -lhemobyte -lsqlite3 -Wl,-rpath,'$ORIGIN' -o build/c-invoices
build/c-invoices < examples/c_host/invoices.mjs
build/c-invoices --task < examples/task_map/invoices.json
```

For a faster library, replace the `blood build` line with `python3 tools/release.py --entry hemobyte-c -o build/libhemobyte.so`. That takes a few minutes, because it [trains the library first](../../docs/release.md#the-c-library-needs-a-profile-of-its-own).

`hb_start_task` takes a JSON module map instead of the single source passed to `hb_start`. The [invoice task](../task_map/invoices.json) names the entry file and export. It imports a grouping helper statically, then loads its reporter with `import()` after the first tool reply. Both commands above produce the same trace. Input and grants stay separate from the map.

By default the manifest can use up to 65,536 encoded bytes, 32 files and 32,768 UTF-8 bytes of module text in total. Each key is a canonical relative path of up to 128 ASCII letters, digits, `_`, `-`, `.` and `/`. Use `./` and `../` relative to the importing file, or an exact key. The loader has no filesystem or network fallback. The export name takes 1 to 64 UTF-8 bytes.

Call `blood_thread_enter()` first. Check `blood_last_trap_code()` immediately after each `hb_*` call. Keep a session on the thread that created it. Release every handle before `blood_thread_leave()`.

1. `hb_start` takes UTF-8 module source, a JSON input and a JSON array of tool names. It calls the default export with the input. Zero means the host request failed, and no script ran. A guest error yields a handle with a `Failed` message.
2. `hb_next` copies a UTF-8 name and a JSON payload into caller-owned buffers. Lengths count bytes, without terminators. If either buffer is too short, neither changes and the message stays queued. Pass `(NULL, 0)` for both buffers to query sizes.
3. `Call` carries a tool name, an argument array and a session-local call ID. Authorize each request in the host. Use `hb_reply` once with that ID, a rejection flag and a JSON value. For a tool that failed, `hb_fail(run, id, text, len)` rejects with an `Error` that has your message, so `catch (e) { e.message }` works. Both `hb_fail` and a `Fail` from `answer` cut the message at the last whole character within `json_bytes`. Replies can arrive in any order. `Waiting` means a reply is needed before more work can run.
4. `Done` carries the result, or `null` if there is none. `Failed` carries a failure code and a JSON string. The next read returns `Closed`. **The end of a run drops the calls that you have not read yet.** After `log(x); return 1` in a script, `hb_next` gives you `Done` and never the call. To see every call, [answer calls at once](#answer-a-call-at-once). With `answer`, a run from a checkpoint can still give `Waiting` after the script ends while calls wait for room under `pending_calls`. `hb_cancel` discards a waiting run and queues `Failed` with code `cancelled`. The host still owns any work it dispatched.
5. `hb_release` drops the session, even while waiting. Stale or wrong-thread handles return `Invalid` from `hb_next`, zeroed limits from `hb_effective_limits` and false from reply, cancellation and release. A process can hold 65,535 handles of runs and prepared programs, over all threads, and a WebAssembly instance 1,023. Then every start returns zero until you release one.

Arguments and results are what `JSON.stringify` writes, and the input and replies are what `JSON.parse` returns. An `undefined` argument becomes `null`, and a `Date` its ISO string. No transfer calls guest code, so [a getter or a `toJSON` method raises a `TypeError`](../../docs/agents.md#data-crosses-as-json) in the script.

On `Failed`, branch on the event name. The adapter maps typed run failures to `steps`, `memory`, `call_limit`, `stalled`, `cancelled` or `script`. The first five carry `""`. `script` covers all other run failures, including unsupported features and data limits. Its JSON string is an untrusted diagnostic. A guest can throw `"step limit exceeded"` and still get `script`. A script can also catch the error of a full heap, and then the run goes on.

`event.line` and `event.column` say where the script threw, counting from one, also after an `await`. For a module map they refer to the module that threw. Both are zero if no place is known, as when the result is not plain data. For a tool that failed they name its call, even if the script awaited it later.

To let a model repair its script, send back the message, the line, the text of that line and what `hb_failure` adds:

```c
uint8_t text[4096];
uint64_t len = hb_failure(run, text, sizeof text); /* {"kind":"TypeError","suggestions":["fs.read"]} */
```

Call it before or after you read the `Failed` event, until you release the run. It returns the length of the JSON and writes nothing if the buffer is shorter. Zero means that the run has not failed. `kind` is the built-in class of the error, `ToolError` for a call that you answered with `hb_fail`, or empty for a limit and for a thrown value that is no `Error`. `suggestions` lists what exists where the script used a name that does not. The [npm package](../../wasm/README.md#let-the-model-repair-its-script) shows all cases. The names come from the script and your replies, so they are as untrusted as the message. A program that `hb_prepare_task` refuses has neither.

After `Done`, `hb_unhandled` gives the unhandled rejections known when the script ended, oldest first and at most 100. A run drops outstanding calls once it has its value. A cell waits for them. A place outside the entry file or current cell goes into the message instead of `line` and `column`. Both fields are zero if the place is unknown, even for an Error from an older cell. As with `hb_failure`, zero means there is nothing to read:

```c
len = hb_unhandled(run, text, sizeof text); /* [{"message":"Error: HTTP 404","line":2,"column":5,"kind":"ToolError","suggestions":[]}] */
```

## Run a script from Python

Run `pip install hemobyte` with Python 3.11+ on Linux x86-64 with glibc 2.36+. The [wheel](https://pypi.org/project/hemobyte/) includes the shared library. Supply synchronous or async tools by name:

```python
import asyncio
from hemobyte import Sandbox, ScriptError, Tool

prices = {'bolt': 3.5}
box = Sandbox({'price': Tool(read=prices.get)}, steps=100_000, max_calls=1)
script = 'return 12 * await price(input.item)'
try:
    result = asyncio.run(box.run(script, {'item': 'bolt'}, seconds=2, log=print))
    if result.status == 'done':
        print(result.value)  # 42
except ScriptError as e:
    print(e.message, e.line, e.suggestions)
```

When testing a local build, [load the matching library](../../docs/quickstart.md#python-and-c) with the repository's [`sandbox.py`](sandbox.py) instead.

In an async function use `await box.run(script, data)`. The script sees `data` as `input`. Pass `tools=` to replace the whole set for one call. `tools={}` grants nothing. `seconds` covers running and waiting. `log` gets each line of console output. Set `epoch_ms` and `seed` to choose the clock and random sequence.

`Done` has `value` and `unhandled`, a list of up to 100 `ScriptError` objects for unhandled rejections, oldest first. A run drops outstanding calls once it has its value. A cell waits for them. `Paused` has `status == 'paused'` and no value yet. Test `result.status`, not `if result`.

`Tool(write=pay, approve=True)` waits for a person. See the [approval loop](../../docs/python.md#ask-before-a-write). **Take the record out of the database in the same step that reads it; one process per run.** `box.plan` runs reads and previews writes. The `before` and `after` hooks see each call that goes to a tool.

Raise `ToolError('HTTP 404')` to reject a call with an `Error` the script can catch. Raise `Pause` in a tool or `before` only if nothing happened yet. The next run sends the call again. Other exceptions stop the run with code `host` and the original exception in `__cause__`.

`e.kind` and `e.suggestions` hold what `hb_failure` returns. If `e.code == 'script'` and `e.checkpoint` is present, pass `checkpoint=e.checkpoint` to `run` with the corrected script to [reuse recorded writes](#continue-a-run-from-its-record). With `store`, use its latest text instead. Without a record, check which writes took effect. Passing `None` or `''` as a checkpoint raises `ValueError`.

For a service that remembers keys, use `Tool(idempotent=pay)` or `Tool(start=deploy, wait=result, cancel=cancel)`. `pay` and `deploy` get the key before the script's arguments. The same key must give the same answer or JSON job without repeating the effect. `result(job)` can run many times without changing anything. A `ToolError` from it is final. Other errors leave the job open.

`run` and `resume` take `asyncio.Event` objects, also in a session. Set `suspend` to pause a waiting run after `start`, without waiting for `result` or `pay`. Set `signal` to end it as `aborted` and call the optional `cancel(job)` for each open job. Cancelling the asyncio task raises `CancelledError` and loses the record unless you use `store`. Use `signal` or `seconds` instead.

Each run gets a new VM in this process. The library releases Python's lock while a script runs, so threads run scripts in parallel. To keep a crash of the engine away from your process, use the [stream host](../stream_host/README.md), which starts a worker for each run. Test with `python3 -m unittest discover -s examples/c_host`.

`box.names(script, tools=['search', 'remove'])` gives [the names that a script uses](#see-what-a-script-uses-before-it-runs) before it runs, as in `{'tools': ['search'], 'globals': ['Math']}`.

## See what a script uses before it runs

`hb_names(source, len, tools, tools_len, &profile)` reads a single source without running it. It returns a run handle with one event, or zero if the host request failed. `Done` carries the names that the source uses and does not declare, sorted, with those of your tools apart:

```json
{"tools":["search"],"globals":["Math"]}
```

Show them to a person, or tell a model that `fetch` does not exist here. `undefined`, `NaN` and `Infinity` are left out. `Failed` is what a start would give for source that does not compile, with its line and column. Release the handle as usual.

**The list is a hint, no security check.** Names that go through `eval`, `Function` or `globalThis[x]` cannot be known before the run, so authorize each `Call`.

`hb_check(source, len, tools, tools_len, &profile)` and `hb_check_cell(session, source, len)` return a separate handle to release. `Done` carries a JSON array of [problems](../../wasm/README.md#check-a-script-before-the-first-call), including syntax errors. A limit can give `Failed`. A tool marked `"plain":true` gets no warning about `await`. A check changes no session state. While the session runs, `hb_check_cell` returns zero.

In Python, `box.check(script)` and `session.check(source)` give the list without running the script. Pass `check=True` to `run` to raise `ScriptError` with code `check` and `error.problems` before starting if there is an error. Warnings alone do not stop a run.

A session keeps its VM for one cell of code after another. `hb_open_session` below has the rules:

```python
import asyncio
from hemobyte import Sandbox

async def main():
    box = Sandbox()
    with box.session() as session:
        await session.run('const rows = [1, 2, 3]')
        text = session.save()
    with box.session(saved=text) as later:
        print((await later.run('rows.length')).value)  # 3

asyncio.run(main())
```

For the same version, `box.session(state=session.snapshot())` goes on without replaying any cell. If a cell pauses with state, open `box.session(state=result.state)` and call `await later.resume(checkpoint=result.checkpoint, approve=ids)` on that session, or `later.drop()` to give up the cell. With `store`, use its latest checkpoint instead.

## Run one cell after another

A session is a run handle whose VM stays. Cells of source run in it one at a time and see what earlier ones left, as in a notebook:

```c
uint64_t session = hb_open_session(tools, tools_len, &profile);
hbc_RunContext context = {.epoch_ms = now_ms(), .seed = 42};
hb_run_cell(session, source, len, &context);
/* Read events and answer calls as for a run, until Done or Failed. Then start the next cell. */
hb_release(session);
```

`hb_next`, `hb_reply`, `hb_reply_at` and `hb_fail` work as for a run. `hb_open_session` returns zero if it refuses the tools or the profile. `hb_run_cell` returns false while another cell runs, and for source that is not UTF-8 or longer than `source_bytes`.

**A cell is a strict script with top-level `await`.** Its value is the last expression, or what a top-level `return` gives, and a promise is awaited. `Done` has the value as JSON. For a value that JSON cannot hold, the event's name is its `typeof`, such as `undefined`, `function` or `object`, and the JSON string is what `console.log` would show.

**Every name of the top level stays, and a later cell may declare it again.** Any mix of `var`, `let`, `const`, `class` and `function` works, and functions of older cells then see the new value. A `const` is constant only for the cell that declares it: later cells may assign to it. A `let` whose cell failed before it got a value counts as never declared.

**A cell that fails leaves the session usable**, with everything it did until then. Its open calls are dropped at once. A cell that does not fail ends only when all its calls are answered and the reactions have run, so a forgotten `await` still leaves a promise that the next cell can use. If the host cancels a cell that only waits for calls it does not need, the event is `Done` with its value unless a call still waits for room or approval.

A cell that does not end well takes its waiting callbacks, promise reactions and queued generator requests with it. A promise that lost its only continuation stays pending, and a generator the cell left waiting does not go on. What it passed on through variables and callbacks registered with `FinalizationRegistry` stay.

Steps, calls and the context count for each cell. The seed of the first cell counts for the whole session. Memory counts for the whole session. After `memory`, a cell still gets up to 64 KiB more, at most 1 MiB in all, so that it can let go of something. `line` and `column` of a failure are places in the source of that cell. If a function of an older cell threw, they are zero, and the message names the cell and the place.

`hb_cancel` ends the running cell and `hb_release` the session. If you do not accept the value, call `hb_decline(session)` instead of `hb_cancel`, even after `Done`. It takes no cell number and always means the current or latest cell, so call it only if `hb_run_cell` returned true and before starting another cell.

**A corrected cell goes on like a corrected run.** After a failure, `hb_checkpoint(session)` has the record of that cell. Set it as `checkpoint` in the context of the next one. `hb_failure(session)` has what the script may have meant, also names of earlier cells, until the next cell starts.

### Save a session

**For the same version**, use `hb_save_state` between cells or while one waits, before `hb_decline`. Open the bytes with `hb_resume_session(state, len, tools, tools_len, &profile)` and the same tool names in order. `hb_next` gives `Closed` between cells, `Failed` on refusal or `Waiting` once for a waiting cell. After `Waiting`, another `hb_next` gives `Closed`, but you must still use `hb_resume_cell(session, &context)` with [the matching checkpoint and decisions](../../docs/checkpoint.md#go-on-in-the-middle-of-a-script), or `hb_cancel` to drop the cell. A refusal leaves the bytes good for a new attempt. Keep the bytes where only the host can write.

**For another version**, save text. This is not available after opening bytes or using a store.

```c
hbc_Saving saved = hb_save_session(session, buffer, sizeof buffer);  /* larger than the buffer: nothing was copied */
if (saved.status == hbc_SaveStatus_Saved) write_file(buffer, saved.len);
uint64_t later = hb_restore_session(buffer, saved.len, tools, tools_len, &profile);
```

The text has one line for each cell: its source, how it ended and [the record](../../docs/checkpoint.md) of its calls. `hb_restore_session` runs the cells again in a new VM and returns when all have run. Every call gets its recorded answer, and `answer`, `write` and `store` are not used. That works in another build of the engine too, and with other limits for steps and calls: each old cell gets the ones that it had.

**A cell that your clock or `hb_cancel` stopped stops again in the same place.** The VM asks at fixed steps whether it has to stop, and the text says which time it was.

The first event of the new session is `Closed`, or `Failed` with the name `restore` and the reason if a cell ends in another way than the first time. Then no cell can run in it. A cell that got the error of a limit, such as `out of memory`, has to get it at the same step again, also if it caught the error. If all cells stayed below the limits, you may raise them. A build that counts steps in another way refuses a session with a cell that was stopped or met a limit.

**Keep the text where only the host can write.** It holds all data of the session, and whoever edits it can forge answers. It also says how many steps each old cell may take, up to 1,000,000,000,000 whatever your profile says, and nothing stops `hb_restore_session` before its end.

| `status` | Why there is no text |
| --- | --- |
| `Running` | A cell runs. Wait for its end or cancel it |
| `TooLarge` | The cells and their records took more than `checkpoint_bytes`. This stays so |
| `Stored` | A cell had a `store` in its context, so its record is not here. This stays so |
| `Unrepeatable` | Your `answer` function gave something invalid, or started more than `pending_calls`, and the script got an error that is not in the record. Or a cell ended with `different_write`, `paused` or `tool_answer` within a call of a tool with plain answers. This stays so |
| `Invalid` | This is no session, or restoring it failed |

## Interrupt active JavaScript from another thread

```sh
cc -std=c11 -Ibuild examples/c_host/interrupt.c -Lbuild -lhemobyte -pthread -Wl,-rpath,'$ORIGIN' -o build/c-interrupt
build/c-interrupt
```

The [supervisor](interrupt.c) interrupts a busy function during entry, then interrupts a second run inside `hb_reply`. Both report `cancelled`. It uses `hb_attempt_polls(token)` to wait for VM checkpoints without a timer. The count starts at zero, grows across replies and returns −1 for a retired or invalid token.

1. Call `hb_new_attempt()` before each start. Check for zero. Pass **only the token** to a supervisor thread that also calls `blood_thread_enter()` and `blood_thread_leave()`. Keep the program and run on the VM thread.
2. Pass the token last to `hb_start_prepared_attempt(program, input, len, token)`. For source or task maps, `hb_start_attempt` and `hb_start_task_attempt` take the corresponding `_with_options` arguments followed by the token. If you abandon a token or start returns zero, call `hb_release_attempt(token)` to discard it if still unused. Once bound, the run retires it automatically on completion or release.
3. `hb_interrupt(token)` returns true for the first request that wins the race with completion, even before entry. A winning request gives one `Failed` event named `cancelled`. Repeated and late requests return false and cannot reach another run. A waiting run observes the request on `hb_next` or `hb_reply`, discarding queued calls and outstanding tickets. An already accepted reply can return true even if its job was interrupted. Check the terminal event.

Interruption is cooperative. It neither undoes host I/O nor establishes a hard deadline. Use a separate process for fault isolation or a hard deadline. Do not call these functions from a signal handler.

## Supply time and randomness per run

```c
hbc_RunContext context = {.epoch_ms = INT64_C(1709164800000), .seed = 42};
uint64_t run = hb_start_prepared_with_context(program, input, len, &context);
```

For source and module maps, use `hb_start_with_context` or `hb_start_task_with_context` with the `_with_options` arguments followed by `&context`. Set `context.attempt` to a fresh token if you also need interruption. The run copies the context before module initialization. Concurrent runs of the same prepared program have independent clocks and random sequences.

`Date` and `Temporal.Now` see the supplied Unix milliseconds until the host changes them. Use `hb_reply_at(run, call, reject, json, len, epoch_ms)` to refresh time before resolving or rejecting a tool call. `hb_reply` keeps the last snapshot. Times outside ±8,640,000,000,000,000 return zero at start or false on reply. A refused reply leaves the clock unchanged and consumes no ticket.

**Without `epoch_ms`, `Date` says 1 January 1970.** So do the starts without a context, with seed 1. `Math.random()` accepts any unsigned 64-bit seed, also zero. For deterministic replay, repeat the seed, timestamps and reply order. Replies never reseed the generator. These snapshots do not drive timers or deadlines.

## Prepare once and run with different inputs

```sh
build/c-invoices --prepared < examples/task_map/invoices.json
```

The example links one program and runs it for November and December. The host authorizes each month separately. November saves two rows totaling 6,025 cents. December saves one totaling 850.

1. `hb_prepare_task` takes the manifest and grants. `hb_prepare_task_with_policy` also takes `&p`. Both copy the sources, grants and effective policy and link the static imports without executing module bodies. Change any of these by preparing a new program.
2. Check `hbc_Preparation`. A nonzero `program` is ready to use. A nonzero `failure` is a run handle: read its `Failed` event with `hb_next` and call `hb_release`. Two zeros mean the host request failed.
3. `hb_start_prepared(program, input, len)` takes a fresh JSON input and returns a normal run handle or zero. Each run has its own globals, module state, budget and call IDs. You can start another run while one waits for a reply. Keep both on the program's thread. `hb_effective_limits` accepts either kind of handle.
4. Call `hb_release` on every run, including completed and cancelled runs. Until then `hb_release_program(program)` returns false and keeps the program available for late imports. Release the program before leaving the thread.

## Set limits before starting

`taskmap_RunPolicy p = hb_default_policy();` gives the C defaults and the ceilings for the policy and options entry points. Lower fields such as `p.max_calls = 16; p.pending_calls = 4;` to match [Python's defaults](../stream_host/README.md#limits-and-tradeoffs). Pass `&p` as the last argument to `hb_start_with_policy` or `hb_start_task_with_policy`. The session copies the policy. `hb_effective_limits(handle)` reports the limits, including pending calls capped at total calls, without consuming an event. Invalid policies return a zero handle.

A task can declare minima such as `"requires":{"max_calls":17}` alongside `entry`, `export` and `modules`. A valid task that needs more than the host allows produces `Failed` with code `requirements` before linking, even if a dependency would issue a call at top level. The task cannot grant itself limits. Runtime limits still apply if it underestimates its needs.

The optional `"required_tools":["exportInvoices","saveReport"]` lists up to 16 distinct names matching `[A-Za-z][A-Za-z0-9_]{0,47}`. An invalid list makes the manifest invalid. `hb_start_task` and `hb_prepare_task` check each name against the host's explicit grants before linking. A missing name produces `Failed` with code `requirements`. Names are case-sensitive. Omitting the list is equivalent to `[]`.

The list neither adds nor removes grants. Authorize each `Call` separately. If the task omits a tool it later needs, it can still fail after earlier writes.

## Answer a call at once

A tool that only looks something up need not go through `hb_next`. Give the context a function and a pointer of your choice, and every tool call goes there first:

```c
static hbc_Answer answer(uint8_t *host, uint32_t tool, const uint8_t *args, size_t args_len, bool read) {
    Prices *prices = (Prices *)host;
    if (tool != 0) return (hbc_Answer){hbc_AnswerKind_Later};
    find_price(prices, args, args_len); /* writes JSON to prices->data */
    return (hbc_Answer){hbc_AnswerKind_Resolve, prices->data, prices->data_len};
}

hbc_RunContext context = {.seed = 42, .answer = answer, .host = (uint8_t *)&prices};
uint64_t run = hb_start_profile_with_context(source, len, input, input_len, tools, tools_len, &profile, &context);
```

`tool` is the index of the tool in the JSON array of names, and `args` holds the JSON array of arguments. `read` says whether the record counts this call as a read. A `Call` from `hb_next` has the same `read` flag. Both pointers are valid only during the call. The library reads your JSON before the script goes on, so one buffer can serve every answer.

| Kind | The script gets |
| --- | --- |
| `Later` | a pending promise, and `hb_next` delivers the call as usual |
| `Resolve`, `Reject` | a promise that is already settled |
| `Fail` | a promise rejected with an `Error`, whose message is the plain text in `data` |
| `Started` | a pending promise for a call that your function has started itself. Reply to the number that you put into `data_len` |
| `Return`, `Throw` | the value itself, for a tool you describe to the script's author as synchronous |

Use either promises or plain values for a tool, never both. `await` accepts both, but `price(1).then(...)` needs a promise. An answer counts toward `max_calls`, not `pending_calls`. It can overtake an earlier call that still waits in the queue. Invalid JSON, or more than `json_bytes` of it, throws a `TypeError` in the script.

`Started` saves the way through `hb_next`: begin the work in the function, and call `hb_reply` or `hb_fail` with your number when it is done. Take a new number from 2^31 to 2^32 − 1 for each call of a run. Count the open ones, because a call above `pending_calls` throws in the script only after your function has returned.

The function runs on the VM's thread and the script waits for it. In a run from a checkpoint even `hb_next` can run the script and call your functions. Return `Later` for slow work. **Do not call `hb_*` with this run or its program from it, and do not leave it with `longjmp` or a C++ exception.**

## Continue a run from its record

A run that fails halfway may already have written something. Every run records its calls and their answers, and a later run with a corrected script goes on from there:

```c
const char tools[] = "[{\"name\":\"find\",\"read\":true},\"refund\",{\"name\":\"pay\",\"approve\":true}]";
uint64_t run = hb_start_profile_with_context(source, len, input, input_len, tools, tools_len, &profile, &context);
/* ... hb_next and hb_reply as usual, until the run has failed ... */
context.checkpoint_len = hb_checkpoint(run, buffer, sizeof buffer);
hb_release(run);
if (!context.checkpoint_len || context.checkpoint_len > sizeof buffer) return 1;  /* nothing was copied */
context.checkpoint = buffer;
run = hb_start_profile_with_context(fixed, fixed_len, input, input_len, tools, tools_len, &profile, &context);
```

**The second run does not repeat a write.** [The rules](../../docs/checkpoint.md) say which calls go out again and what your tools have to do. These failure codes belong to it:

| Code | Meaning |
| --- | --- |
| `different_write` | The script leaves out or changes a write that was made. The payload is an object with `message`, `made`, `tried` and `hint` |
| `unknown_write` | A write without a key has no answer, so nobody knows whether it happened. No script ran |
| `checkpoint` | The checkpoint or the decisions cannot be used. No script ran |
| `checkpoint_limit` | A call waits for a person, but the record took more than `checkpoint_bytes` |
| `tool_answer` | An invalid tool answer, a missing run id or a keyed write whose tool no longer takes a key |

**For a write with a key**, grant `{"name":"pay","keyed":true}` and supply a fresh UUID as `run_id` and `run_id_len` in `hbc_RunContext` for each new record. The checkpoint keeps that UUID. Both `answer` and `Call` get `{"key":"<uuid>:1","args":[...]}` instead of the array. The service must remember the key and give the same answer or job on a retry. With `"retry":true`, refusing to send the call is not an answer: the first request may have gone through. Marks and previews still get the array.

**For a job**, call `hb_job(handle, call, json, len)` once after starting it, outside the callback. It returns false for an invalid job or call. It gives the job to `store` without settling the promise. Once stored, ask for the result and use `hb_reply` or `hb_fail` as usual. If the call already has a `job` member, even `null`, ask only for its result. See [open calls](../../docs/checkpoint.md#open-calls).

`Paused` ends a run in which nothing can go on before a person has agreed to a call. `hb_pending` lists open calls as an array of `{"id","tool","args","reason"}`. A keyed call without an answer has reason `running`, with `job` if recorded. It accepts `answers`, not `approve`. Pass `decisions` in the context of the next start:

```json
{"approve": ["3-09b840c0"], "answers": {"5-1f0c9a2e": {"value": {"receipt": 7}}, "6-77d1b0c4": {"error": "Ann said no"}}, "skip": []}
```

`approve` sends a call, also one with an unknown outcome. `answers` gives the script an answer without sending it. `skip` names made or open keyed writes that the script may leave out.

A tool with `"ask":true` lets your `mark` function decide for each call. It returns 1 for a read, 2 for a call that needs a person, and 0 for any other write. A tool whose first call in a run answers with `Return` or `Throw` keeps doing so. If a run from a checkpoint can call such a tool for the first time, say `"plain":true`.

**Set `store` to survive a crash of your process.** It gets the record in pieces, and it has each call before you do. Append them to a file, and the file is the checkpoint. Then `hb_checkpoint` has nothing.

**For a dry run, say `"plan":true` beside the names of your tools.** Reads reach you as usual. A write reaches you too, but only for a made-up answer: do not send it. `hb_pending` then lists the writes, and a later run from this checkpoint sends only those that you approve. If a call cannot start after all, `hb_unsend(run, call)` counts it as not made. The script gets no answer. The next `hb_next` can use the place for another call, so end the run only when it says `Waiting` and no call is open.

`hb_reply` and `hb_fail` also accept one answer for each open call after the end of the script, so that the record knows about a write that was still on its way. `pending_calls` counts the calls that you have, not the ones that wait for a person. The seed and the clock come from the checkpoint. `checkpoint_bytes` in the profile bounds the record, 8 MiB by default.

## Read the console and stop a run

Two more functions in the context are optional. `write` gets each line that the script prints with `print` or the `log`, `info`, `debug`, `warn` and `error` of `console`. The last two have `stream` 2, the others 1. Without it the lines are lost. `stop` is asked at each entry and job and at least every 1,024 steps, so keep it cheap. `true` ends the run with `Failed` and the code `cancelled`. That gives a time limit without a second thread:

```c
static bool stop(uint8_t *host) { return now_ms() > ((Task *)host)->deadline_ms; }
static void write(uint8_t *host, uint32_t stream, const uint8_t *text, size_t len) { append(&((Task *)host)->log, text, len); }

hbc_RunContext context = {.seed = 42, .answer = answer, .write = write, .stop = stop, .host = (uint8_t *)&task};
```

Limit what you keep: a script can print until its steps run out. Nobody asks `stop` while a script waits for a reply, so check the deadline in your own loop too, and call `hb_cancel`. Once the script has ended and calls still wait for room, `hb_next` asks it each time. The rules for `answer` hold for both functions.

## Choose your own budgets

The defaults suit a small task from a stranger. Start with `hb_default_profile()` and raise what your scripts need. This host lets a script make 200 calls, wait for 50 of them at once and read a list of 1 MiB:

```c
hbc_Profile p = hb_default_profile();
p.json_bytes = p.options.limits.data_bytes = 1024 * 1024;
p.options.limits.data_nodes = 100000;
p.options.limits.max_calls = 200;
p.options.limits.pending_calls = 50;
p.options.limits.steps = 10000000;
p.options.limits.memory_bytes = 64 * 1024 * 1024;
uint64_t run = hb_start_with_profile(source, len, input, input_len, tools, tools_len, &p);
```

For a module map, use `hb_start_task_with_profile` or `hb_prepare_task_with_profile` with `&p` in place of the options pointer. To supply a clock, seed or interruption token as well, use `hb_start_profile_with_context` or `hb_start_task_profile_with_context` and pass the context pointer after `&p`.

A prepared program copies the limits for every run. `hb_effective_limits` still reports the nine execution and transfer limits. `hb_native_profile()` returns the highest accepted settings. They only keep a value inside what the engine can count, so do not use them as your limits:

| Field | Default | Highest |
| --- | ---: | ---: |
| `source_bytes` (single source or sum of all decoded modules) | 32 KiB | 16 MiB |
| `manifest_bytes` (encoded JSON) | 64 KiB | 64 MiB |
| `json_bytes` (encoded input or reply) | 64 KiB | 256 MiB |
| `options.limits.data_bytes` | 8 KiB | 256 MiB |
| `options.limits.data_nodes` | 1,024 | 16,777,216 |
| `options.limits.data_depth` | 64 | 64 |
| `options.limits.max_calls` | 32 | 1,000,000 |
| `options.limits.pending_calls` | 8 | 65,536 |
| `options.limits.steps` | 100,000 | 1,000,000,000,000 |
| `options.limits.memory_bytes` | 16 MiB | 4 GiB |
| `options.limits.stack_slots` | 8,192 | 1,048,576 |
| `options.limits.native_depth` | 400 | 1,600 |

The input, each argument list, each reply and the result each have a fresh data budget. Bytes count decoded UTF-8 keys, strings and number spellings. An oversized encoded reply returns false without spending its call ID. A valid reply exceeding the decoded budget consumes the ID and fails the run.

`steps` counts turns of loops and calls. Long work of a built-in costs one more step for each 64 units, and up to 32 where a unit takes longer, as in `normalize`. A unit is a character, an array element, a property, an entry of a `Map` or `Set`, or 8 bytes of a buffer. An interruption or `stop` therefore acts within a few hundredths of a second. A few single operations take longer: up to 0.8 s for `String` of a BigInt with a million bits.

`memory_bytes` covers the script's heap. The arguments of calls that wait in the queue come on top, up to `pending_calls` times `data_bytes`.

Run scripts on a thread with a stack of at least 2 MiB, or 8 MiB if you raise `native_depth` to 1,600. The worst script we found needs 3.4 KiB for each of it. `native_depth` also limits how deeply source may nest: at 400 about 340 brackets, or 810 links in a chain such as `a.b.c`. Threads get 8 MiB on most Linux systems, but 512 KiB on macOS and 128 KiB with musl.

Values above the highest settings reject the host request. A task's `requires` only checks minima before linking. A manifest cannot supply a profile. The policy and options entry points keep the defaults as their ceilings. Every entry point takes up to 1,024 tools with names of up to 64 bytes.

## Keep identifiers exact

```c
taskmap_RunOptions options = {.limits = hb_default_policy(), .exact_integers = true};
```

Pass `&options` last to `hb_start_with_options`, `hb_start_task_with_options` or `hb_prepare_task_with_options`. Prepared programs keep the setting for every run. The original APIs keep the usual JavaScript rounding behavior.

The option rejects numeric magnitudes above 9,007,199,254,740,991 in input, tool arguments, replies (including rejections) and results. It checks incoming JSON tokens before rounding and outgoing JS numbers before dispatch. An unsafe argument raises `RangeError` without queuing a call. An unsafe reply consumes its ticket and fails the run. Send large IDs as strings: `"9007199254740993"` survives unchanged. Fractions still use JS floating-point arithmetic.

## Refuse code from strings

```c
hbc_Profile p = hb_default_profile();
p.code_from_strings = false;
```

`eval`, `Function`, the constructors of async and generator functions and `ShadowRealm.prototype.evaluate` then throw an `EvalError`, however the script gets hold of them. The source that you pass is all that runs. The flag is true by default, and a prepared program keeps it for every run. `Sandbox(code_from_strings=False)` sets it in Python. Hosts that embed the engine in Blood set `code_from_strings` in `hb.Limits`.

## Run TypeScript

```c
hbc_Profile p = hb_default_profile();
p.typescript = true;
```

The parser then skips types in every source that you pass, also in those for `hb_names`, and runs the rest. It does not check them. Errors keep the line and column of the source as you passed it. The flag is false by default, and a prepared program keeps it for every run. `Sandbox(typescript=True)` sets it in Python. Hosts that embed the engine in Blood set `typescript` in `hb.Limits`. The [npm package](../../wasm/README.md#run-typescript) lists what is refused, such as `enum`.

### Go on in the middle of the script

**While a run waits, and after `Paused` until you release it, `hb_save_state` writes its variables, promises and place in the code as bytes.** Another process on another machine goes on from there:

```c
hbc_Saving saving = hb_save_state(run, state, sizeof state);         // copies nothing if saving.len is larger
context.checkpoint = record;                                         // hb_checkpoint, or your store, at that moment
run = hb_resume(state, saving.len, tools, tools_len, &profile, &context);
```

The library, or the npm package, has to be of the same version, and the tools need the same names in the same order. Call `hb_save_state` before you take the checkpoint, because it can add lines to the record or to your store. `decisions` works as above, without `skip`. No limit gets higher than it was: `hb_resume_profile` says what `hb_resume` makes of your profile, if you check `json_bytes` or `pending_calls` yourself. If nothing can go on from the bytes, the first event is `Failed` with the name `state` and `{"reason":word,"message":text}`. Then nothing of the script has run, and the checkpoint is still good for a run from the top. [The rules](../../docs/checkpoint.md#go-on-in-the-middle-of-a-script) list the reasons and say what your store has to do. In Python, if `result.state` has the bytes after a pause, use `await box.resume(result.state, checkpoint=result.checkpoint)`.

## Evaluate and call without a run

A run has one entry function, tools and a record. A program that builds its own sandbox can take a bare VM instead:

```c
hbc_Profile p = hb_default_profile();
hbc_VmHost host = {.call = call, .write = write, .stop = stop, .host = (uint8_t *)&desk, .seed = 42};
uint64_t vm = hb_vm_new(&p, &host);
hbc_VmStatus status = hb_vm_do(vm, op, id, data, len);          // the reply goes to `write` with stream 0
hb_vm_free(vm);
```

`hb_vm_do` performs one operation: evaluate a script, get or set a property, call or construct, make a function of the host, run queued jobs, settle a promise. [vm.blood](src/vm.blood) lists them, and [wire.blood](src/wire.blood) has the format of their values. A function of the host runs while the script waits. It gets `again`, which does what `hb_vm_do` does at other times. [vm.js](../../wasm/src/vm.js) wraps all this for JavaScript, and `bare_vm` in [test.c](test.c) shows it in C.

If `write` for console output, `now`, `zone_offset` or `pause` fails, set a flag and return normally. Have `hbc_VmHost.failed` take the flag and return true to stop the script there. A host function cannot start or drop a cell or use KEEP through `again`.

`Stopped` returns a message. A `false` after the message means the VM was interrupted reading the arguments, before the operation began. You may repeat it, including SETTLE or GO. For GO, `call` will be asked for the answer again. An interruption during a script instead ends its turn; do not replay its effects.

Return `Started` from `call` to answer later, or return true from `pause` at each poll until the script can pause. In a bare VM `Started` needs neither a call number nor a buffer. `hb_vm_do` returns `Parked` with the text `answer` or `pause`. While the script stands still, EVAL, EVAL_CELL, GET, SET, CALL and NEW return the same without running. JOBS and SETTLE can run during `answer`, not `pause`, with the steps left and without another wait or pause.

| Operation | What it does |
|---|---|
| 17 UNHANDLED | Up to 100 pairs of cell number and rejection reason, oldest first. The number is 0 outside a cell or after reuse |
| 18 GO | For an answer, asks `call` with the given `id` and no arguments. Goes on with the script, call or single job. Can return `Parked` again. An `id` above 2^32 − 1 leaves the script `Parked` |
| 19 GIVE_UP | Ends the waiting script like `stop`, without running `finally` |
| 20 MAY_WAIT | A boolean, then `answer` or `pause` if the script stands still. Ask with `again(vm, 20, 0, BYTES(""))` before starting work: if false, `Started` gives the script a `TypeError` |
| 21 EVAL_CELL | Source, name, then pairs of binding name and value. Names and source are UTF-8 blocks without tags. Returns the cell number and promise, or `Parked` with the waiting text and number. Then GO gives the promise. Refused inside a host function |
| 22 DROP_CELL | Give up the waiting cell with number `id`. Its promise stays pending |
| 23 CELL | The cell whose code runs or stands still, or 0 outside a cell. Also available from `stop` and `pause` |
| 24 CELLS | The numbers of cells whose promises still wait |
| 25 VARIABLES | Groups of name, UTF-16 length, whether the string is out and whether it is a global property |
| 26 VARIABLE | Tagged UTF-8 name. Returns the string in memory or undefined |
| 27 REACHES | Optional source as an untagged block. Returns names or true for all |
| 28 TAKE_OUT | Tagged UTF-8 name and string. True if it removed this exact string |
| 29 PUT_BACK | Tagged UTF-8 name and string. True if the variable was out and is now restored |
| 30 HOLDS | References. Returns a boolean per reference, ignoring the host's handles |
| 31 ERROR_INFO | Reference `id`. Returns name, message and original stack without getters; missing fields are undefined |

For 26, 28 and 29 use `id` 0 for a lexical name or 1 for a writable, configurable own data property of `globalThis`. A name from 27 covers both.
Use 27–30 between turns, not from `again`. Only 28 and 29 are refused while parked. Serialize storage and restoration between cells, and keep the original UTF-16 units, even lone surrogates.
Save the key for each text with the VM, never overwrite a text, and delete it only when no live or saved VM needs it.

A reference number belongs to its VM and to any VM loaded from that state; another VM takes it for one of its own.

`again` needs a non-null data pointer even for zero bytes. `BYTES` is the macro in [test.c](test.c).

`hb_vm_save` writes the whole VM as bytes, and `hb_vm_load` makes a VM of them, in which all handles keep their numbers. The VM that was saved goes on unchanged. Load only bytes that your own program has stored: their hash finds damage, but no forgery.

Set `hbc_VmHost.fresh` on `hb_vm_load` to start from an idle template with the host's seed, a new origin for `performance.now()` and the profile's limits. The language and global flags must match. Leave it false to resume, including the saved random sequence and elapsed clock, with limits that can only decrease.

Set `web_globals` in the profile to add [the web names](../../wasm/README.md#names-from-browsers-and-node), including `structuredClone`, `TextEncoder`, `TextDecoder` and `crypto.randomUUID` (not for secrets), also for runs. Clear `intl` to give scripts no `Intl` and no `Temporal`. The library keeps their tables. [Build it without them](../../docs/intl-subset.md#build-without-intl) if you never need them.

## Build for WebAssembly

The [npm package](../../wasm/README.md) runs this host in Node and Cloudflare Workers. `tools/wasm.sh` builds its module, which exports the same functions as the library. The package cuts it in three and drops the functions that it never calls. A host of your own can take the whole one, `build/linked.wasm`. In 32-bit memory a pointer has 4 bytes, so an `hbc_Answer` has 16, an `hbc_RunContext` 96 and an `hbc_Event` 40.

A WebAssembly table takes only functions of a module, so the module brings its own. `hb_callback(0)`, `(1)` and `(2)` give their addresses for `answer`, `write` and `stop`, and higher numbers those for an `hbc_VmHost`. They call the imports `host.answer`, `host.write` and `host.stop`, with `host` from the context as an integer first. [callbacks.c](../../wasm/callbacks.c) has their signatures, and [sandbox.js](../../wasm/src/sandbox.js) shows their use.

**If a call into the module throws, drop the instance.** The script that caused it can leave memory in any state. No script we tried does that with `native_depth` up to 600. Higher values can overflow the stack of the JavaScript engine around the module, which is about 1 MB in V8, also in Node.

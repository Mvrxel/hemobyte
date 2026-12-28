# C API reference

The [C guide](../examples/c_host/README.md) shows the build, a first program, the event loop and failures. This page has the rest of the API in `build/hemobyte.h`, which the build writes.

| To | Read |
| --- | --- |
| Run several modules, or require limits and tools | [Run a module map](#run-a-module-map), [Set limits before starting](#set-limits-before-starting) |
| Link once and run with many inputs | [Prepare once and run with different inputs](#prepare-once-and-run-with-different-inputs) |
| Set the clock and the random seed | [Supply time and randomness per run](#supply-time-and-randomness-per-run) |
| Answer a lookup without `hb_next` | [Answer a call at once](#answer-a-call-at-once) |
| Go on after a failure without repeating a write | [Runs from a record](#runs-from-a-record), [Keyed writes and jobs](#keyed-writes-and-jobs), [Plans](#plans), [Decisions](#decisions) |
| Run code cell after cell, and save it | [Run one cell after another](#run-one-cell-after-another), [Save a session](#save-a-session) |
| Save a waiting run and go on elsewhere | [Go on in the middle of the script](#go-on-in-the-middle-of-the-script) |
| End a run from another thread | [Interrupt active JavaScript from another thread](#interrupt-active-javascript-from-another-thread) |
| Raise or lower limits | [Choose your own budgets](#choose-your-own-budgets) |
| Keep large IDs, refuse `eval`, run TypeScript | [Keep identifiers exact](#keep-identifiers-exact), [Refuse code from strings](#refuse-code-from-strings), [Run TypeScript](#run-typescript) |
| List the names or problems of a script before it runs | [See what a script uses before it runs](#see-what-a-script-uses-before-it-runs) |
| Add web names, or leave out `Intl` | [Add web names or leave out Intl](#add-web-names-or-leave-out-intl) |
| Build your own sandbox on a VM | [Evaluate and call without a run](#evaluate-and-call-without-a-run) |
| Run the library in WebAssembly | [Build for WebAssembly](#build-for-webassembly) |

## Run a module map

`hb_start_task` takes a JSON module map, the task manifest, instead of the single source that `hb_start` takes. The [invoice task](../examples/task_map/invoices.json) names the entry file and the export. It imports a grouping helper statically, then loads its reporter with `import()` after the first tool reply.

Input and grants stay separate from the map. The [invoice host](../examples/c_host/invoices.c) needs SQLite 3.38+ with JSON support. Both runs below produce the same trace:

```sh
cc -std=c11 -Ibuild examples/c_host/invoices.c -Lbuild -lhemobyte -lsqlite3 -Wl,-rpath,'$ORIGIN' -o build/c-invoices
build/c-invoices < examples/c_host/invoices.mjs
build/c-invoices --task < examples/task_map/invoices.json
```

By default the manifest can use up to 65,536 encoded bytes, 32 files and 32,768 UTF-8 bytes of module text in total. The export name takes 1 to 64 UTF-8 bytes.

Each key is a canonical relative path of up to 128 ASCII letters, digits, `_`, `-`, `.` and `/`. An import uses `./` and `../` relative to the importing file, or an exact key. The loader has no filesystem or network fallback.

## Set limits before starting

`taskmap_RunPolicy p = hb_default_policy();` gives the C defaults and the ceilings for the policy and options entry points. Lower fields such as `p.max_calls = 16; p.pending_calls = 4;` to match [Python's defaults](../examples/stream_host/README.md#limits-and-tradeoffs). Pass `&p` as the last argument to `hb_start_with_policy` or `hb_start_task_with_policy`.

The session copies the policy. An invalid policy gives a zero handle. `hb_effective_limits(handle)` reports the limits without consuming an event, with pending calls capped at total calls.

A task can declare minima such as `"requires":{"max_calls":17}` beside `entry`, `export` and `modules`. If a valid task needs more than the host allows, it gets `Failed` with the code `requirements` before linking, even if a dependency would issue a call at top level. The task cannot grant itself limits, and runtime limits still apply if it underestimates its needs.

The optional `"required_tools":["exportInvoices","saveReport"]` lists up to 16 distinct names matching `[A-Za-z][A-Za-z0-9_]{0,47}`. An invalid list makes the manifest invalid. Omitting the list is the same as `[]`.

`hb_start_task` and `hb_prepare_task` check each name against the host's explicit grants before linking, case-sensitively. A missing name gives `Failed` with the code `requirements`.

The list neither adds nor removes grants, so authorize each `Call` separately. If the task omits a tool that it later needs, it can still fail after earlier writes.

## Prepare once and run with different inputs

```sh
build/c-invoices --prepared < examples/task_map/invoices.json
```

The example links one program and runs it for November and December. The host authorizes each month separately. November saves two rows totaling 6,025 cents, and December one totaling 850.

1. `hb_prepare_task` takes the manifest and grants, and `hb_prepare_task_with_policy` also takes `&p`. Both copy the sources, grants and effective policy, and link the static imports without executing module bodies. To change any of these, prepare a new program.
2. In the `hbc_Preparation`, a nonzero `program` is ready to use. A nonzero `failure` is a run handle: read its `Failed` event with `hb_next` and call `hb_release`. Two zeros mean that the host request failed.
3. `hb_start_prepared(program, input, len)` takes a fresh JSON input and returns a normal run handle or zero. Each run has its own globals, module state, budget and call IDs. You can start another run while one waits for a reply, and both stay on the program's thread.
4. `hb_effective_limits` accepts either kind of handle.
5. Call `hb_release` on every run, including completed and cancelled ones. Until then `hb_release_program(program)` returns false and keeps the program for late imports. Release the program before leaving the thread.

## Supply time and randomness per run

```c
hbc_RunContext context = {.epoch_ms = INT64_C(1709164800000), .seed = 42};
uint64_t run = hb_start_prepared_with_context(program, input, len, &context);
```

For source and module maps, use `hb_start_with_context` or `hb_start_task_with_context` with the `_with_options` arguments followed by `&context`. Set `context.attempt` to a fresh token if you also need [interruption](#interrupt-active-javascript-from-another-thread). The run copies the context before module initialization, so concurrent runs of the same prepared program have independent clocks and random sequences.

`Date` and `Temporal.Now` see the supplied Unix milliseconds until the host changes them. `hb_reply_at(run, call, reject, json, len, epoch_ms)` refreshes the time before it resolves or rejects a tool call, and `hb_reply` keeps the last snapshot. These snapshots do not drive timers or deadlines.

Times outside ±8,640,000,000,000,000 return zero at start or false on reply. A refused reply leaves the clock unchanged and consumes no ticket.

Without `epoch_ms`, `Date` says 1 January 1970. So do the starts without a context, which also use seed 1. `Math.random()` accepts any unsigned 64-bit seed, also zero.

For deterministic replay, repeat the seed, timestamps and reply order. Replies never reseed the generator.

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

`tool` is the index of the tool in the JSON array of names, and `args` holds the JSON array of arguments. Both pointers are valid only during the call. The library reads your JSON before the script goes on, so one buffer can serve every answer.

`read` says whether the record counts this call as a read. A `Call` from `hb_next` has the same `read` flag.

| Kind | The script gets |
| --- | --- |
| `Later` | A pending promise, and `hb_next` delivers the call as usual |
| `Resolve`, `Reject` | A promise that is already settled |
| `Fail` | A promise rejected with an `Error`, whose message is the plain text in `data`, cut like that of `hb_fail` at the last whole character within `json_bytes` |
| `Started` | A pending promise for a call that your function has started itself. Reply to the number that you put into `data_len` |
| `Return`, `Throw` | The value itself, for a tool that you describe to the script's author as synchronous |

Use either promises or plain values for a tool, never both. `await` accepts both, but `price(1).then(...)` needs a promise.

An answer counts toward `max_calls`, not `pending_calls`. It can overtake an earlier call that still waits in the queue. Invalid JSON, or more than `json_bytes` of it, throws a `TypeError` in the script.

`Started` saves the way through `hb_next`. Begin the work in the function, and call `hb_reply` or `hb_fail` with your number when it is done. Take a new number from 2^31 to 2^32 − 1 for each call of a run.

Count the open `Started` calls yourself. A call above `pending_calls` throws in the script only after your function has returned.

With `answer`, a run from a checkpoint can still give `Waiting` after the script ends, while calls wait for room under `pending_calls`.

The function runs on the VM's thread, and the script waits for it. In a run from a checkpoint even `hb_next` can run the script and call your functions. Return `Later` for slow work.

**Do not call `hb_*` with this run or its program from the function, and do not leave it with `longjmp` or a C++ exception.** The same rules hold for `write` and `stop`.

## Runs from a record

The [C guide](../examples/c_host/README.md#continue-a-run-from-its-record) shows how a corrected script starts from `hb_checkpoint`. The [checkpoint rules](checkpoint.md) say which calls go out again. These failure codes belong to such runs:

| Code | Meaning |
| --- | --- |
| `different_write` | The script leaves out or changes a write that was made. The payload is an object with `message`, `made`, `tried` and `hint` |
| `unknown_write` | A write without a key has no answer, so nobody knows whether it happened. No script ran |
| `checkpoint` | The checkpoint or the decisions cannot be used. No script ran |
| `checkpoint_limit` | A call waits for a person, but the record took more than `checkpoint_bytes` |
| `tool_answer` | An invalid tool answer, a missing run id or a keyed write whose tool no longer takes a key |

The seed and the clock come from the checkpoint. `checkpoint_bytes` in the profile bounds the record, 8 MiB by default.

`hb_reply` and `hb_fail` also accept one answer for each open call after the end of the script, so that the record knows about a write that was still on its way. `pending_calls` counts the calls that you have, not the ones that wait for a person.

**Set `store` to survive a crash of your process.** It gets the record in pieces, and it has each call before you do. Append the pieces to a file, and the file is the checkpoint; `hb_checkpoint` then has nothing.

If a call cannot start after all, `hb_unsend(run, call)` counts it as not made, and the script gets no answer. The next `hb_next` can use its place for another call, so end the run only when it says `Waiting` and no call is open.

### Keyed writes and jobs

For a write with a key, grant `{"name":"pay","keyed":true}`. Supply a fresh UUID as `run_id` and `run_id_len` in `hbc_RunContext` for each new record, and the checkpoint keeps it. Both `answer` and `Call` then get `{"key":"<uuid>:1","args":[...]}` instead of the array.

The service must remember the key and give the same answer or job on a retry. When the payload has `"retry":true`, refusing to send the call is not an answer: the first request may have gone through. Marks and previews still get the array.

For a job, call `hb_job(handle, call, json, len)` once after starting it, outside the callback. It returns false for an invalid job or call. It gives the job to `store` without settling the promise.

Once the job is stored, ask for its result and use `hb_reply` or `hb_fail` as usual. If the call already has a `job` member, even `null`, ask only for its result. See [open calls](checkpoint.md#open-calls).

### Decisions

`Paused` ends a run in which nothing can go on before a person has agreed to a call. `hb_pending` lists the open calls of a checkpoint as an array of `{"id","tool","args","reason"}`. A keyed call without an answer has the reason `running`, with `job` if recorded, and it accepts `answers`, not `approve`.

Pass `decisions` in the context of the next start:

```json
{"approve": ["3-09b840c0"], "answers": {"5-1f0c9a2e": {"value": {"receipt": 7}}, "6-77d1b0c4": {"error": "Ann said no"}}, "skip": []}
```

`approve` sends a call, also one with an unknown outcome. `answers` gives the script an answer without sending the call. `skip` names made or open keyed writes that the script may leave out.

A tool with `"ask":true` lets your `mark` function decide for each call. It returns 1 for a read, 2 for a call that needs a person and 0 for any other write.

A tool whose first call in a run answers with `Return` or `Throw` keeps doing so. If a run from a checkpoint can call such a tool for the first time, grant it with `"plain":true`.

### Plans

For a dry run, add `"plan":true` to the grants of your tools, as in `{"name":"buy","plan":true}`. Reads reach you as usual. A write reaches you too, but only for a made-up answer: do not send it.

`hb_pending` then lists the writes, and a later run from this checkpoint sends only those that you approve.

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

A cell is a strict script with top-level `await`. Its value is the last expression, or what a top-level `return` gives, and a promise is awaited. `Done` has the value as JSON.

For a value that JSON cannot hold, the event's name is its `typeof`, such as `undefined`, `function` or `object`. The JSON string is then what `console.log` would show.

Every name of the top level stays, and a later cell may declare it again. Any mix of `var`, `let`, `const`, `class` and `function` works, and functions of older cells then see the new value. A `const` is constant only for the cell that declares it: later cells may assign to it.

A `let` whose cell failed before it got a value counts as never declared.

A cell that fails leaves the session usable, with everything that it did until then. Its open calls are dropped at once.

A cell that does not fail ends only when all its calls are answered and the reactions have run. So a forgotten `await` still leaves a promise that the next cell can use. If the host cancels a cell that only waits for calls that it does not need, the event is `Done` with its value, unless a call still waits for room or approval.

A cell that does not end well takes its waiting callbacks, promise reactions and queued generator requests with it. A promise that lost its only continuation stays pending, and a generator that the cell left waiting does not go on. What it passed on through variables, and callbacks registered with `FinalizationRegistry`, stay.

Steps, calls and the context count for each cell. The seed of the first cell counts for the whole session.

Memory counts for the whole session. After `memory`, a cell still gets up to 64 KiB more, at most 1 MiB in all, so that it can let go of something.

`line` and `column` of a failure are places in the source of that cell. If a function of an older cell threw, they are zero, and the message names the cell and the place.

`hb_cancel` ends the running cell, and `hb_release` the session. If you do not accept the value, call `hb_decline(session)` instead of `hb_cancel`, even after `Done`. It takes no cell number and always means the current or latest cell, so call it only if `hb_run_cell` returned true and before starting another cell.

A corrected cell goes on like a corrected run. After a failure, `hb_checkpoint(session)` has the record of that cell. Set it as `checkpoint` in the context of the next one.

`hb_failure(session)` has what the script may have meant, also names of earlier cells, until the next cell starts. `hb_check_cell` checks a cell before it runs, as in [See what a script uses before it runs](#see-what-a-script-uses-before-it-runs).

### Save a session

For the same version, use `hb_save_state` between cells or while one waits, before `hb_decline`. Open the bytes with `hb_resume_session(state, len, tools, tools_len, &profile)` and the same tool names in the same order. A refusal leaves the bytes good for a new attempt.

The first `hb_next` of the new session gives `Closed` between cells, `Failed` on refusal, or `Waiting` once for a waiting cell. After `Waiting`, another `hb_next` gives `Closed`. You must still call `hb_resume_cell(session, &context)` with [the matching checkpoint and decisions](checkpoint.md#go-on-in-the-middle-of-a-script), or `hb_cancel` to drop the cell.

**Keep the bytes where only the host can write.**

For another version, save text. This is not available after opening bytes or using a store.

```c
hbc_Saving saved = hb_save_session(session, buffer, sizeof buffer);  /* larger than the buffer: nothing was copied */
if (saved.status == hbc_SaveStatus_Saved) write_file(buffer, saved.len);
uint64_t later = hb_restore_session(buffer, saved.len, tools, tools_len, &profile);
```

The text has one line for each cell: its source, how it ended and [the record](checkpoint.md) of its calls. `hb_restore_session` runs the cells again in a new VM and returns when all have run.

Every call gets its recorded answer, and `answer`, `write` and `store` are not used. That works in another build of the engine too, and with other limits for steps and calls: each old cell gets the ones that it had.

A cell that your clock or `hb_cancel` stopped stops again in the same place. The VM asks at fixed steps whether it has to stop, and the text says which time it was.

The first event of the new session is `Closed`. It is `Failed` with the name `restore` and the reason if a cell ends in another way than the first time, and then no cell can run in the session.

A cell that got the error of a limit, such as `out of memory`, has to get it at the same step again, also if it caught the error. If all cells stayed below the limits, you may raise them. A build that counts steps in another way refuses a session with a cell that was stopped or met a limit.

**Keep the text where only the host can write.** It holds all data of the session, and whoever edits it can forge answers. It also says how many steps each old cell may take, up to 1,000,000,000,000 whatever your profile says, and nothing stops `hb_restore_session` before its end.

| `status` | Why there is no text |
| --- | --- |
| `Running` | A cell runs. Wait for its end or cancel it |
| `TooLarge` | The cells and their records took more than `checkpoint_bytes`. This stays so |
| `Stored` | A cell had a `store` in its context, so its record is not here. This stays so |
| `Unrepeatable` | Your `answer` function gave something invalid, or started more than `pending_calls`, and the script got an error that is not in the record. Or a cell ended with `different_write`, `paused` or `tool_answer` within a call of a tool with plain answers. This stays so |
| `Invalid` | This is no session, or restoring it failed |

## Go on in the middle of the script

While a run waits, and after `Paused` until you release it, `hb_save_state` writes its variables, promises and place in the code as bytes. Another process on another machine goes on from there:

```c
hbc_Saving saving = hb_save_state(run, state, sizeof state);         // copies nothing if saving.len is larger
context.checkpoint = record;                                         // hb_checkpoint, or your store, at that moment
run = hb_resume(state, saving.len, tools, tools_len, &profile, &context);
```

The library, or the npm package, has to be of the same version, and the tools need the same names in the same order. Call `hb_save_state` before you take the checkpoint, because it can add lines to the record or to your store. `decisions` works as [in a run from a record](#decisions), without `skip`.

No limit gets higher than it was. If you check `json_bytes` or `pending_calls` yourself, `hb_resume_profile` says what `hb_resume` makes of your profile.

If nothing can go on from the bytes, the first event is `Failed` with the name `state` and `{"reason":word,"message":text}`. Then nothing of the script has run, and the checkpoint is still good for a run from the top. [The rules](checkpoint.md#go-on-in-the-middle-of-a-script) list the reasons and say what your store has to do.

## Interrupt active JavaScript from another thread

```sh
cc -std=c11 -Ibuild examples/c_host/interrupt.c -Lbuild -lhemobyte -pthread -Wl,-rpath,'$ORIGIN' -o build/c-interrupt
build/c-interrupt
```

The [supervisor](../examples/c_host/interrupt.c) interrupts a busy function during entry, then interrupts a second run inside `hb_reply`. Both report `cancelled`.

It uses `hb_attempt_polls(token)` to wait for VM checkpoints without a timer. The count starts at zero, grows across replies and returns −1 for a retired or invalid token.

1. Call `hb_new_attempt()` before each start, and check for zero. Pass **only the token** to a supervisor thread, which also calls `blood_thread_enter()` and `blood_thread_leave()`. Keep the program and the run on the VM thread.
2. Pass the token last to `hb_start_prepared_attempt(program, input, len, token)`. For source or task maps, `hb_start_attempt` and `hb_start_task_attempt` take the corresponding `_with_options` arguments followed by the token.
3. If you abandon a token or the start returns zero, call `hb_release_attempt(token)` to discard it if it is still unused. Once bound, the run retires it automatically on completion or release.
4. `hb_interrupt(token)` returns true for the first request that wins the race with completion, even before entry. A winning request gives one `Failed` event named `cancelled`. Repeated and late requests return false and cannot reach another run.
5. A waiting run observes the request on `hb_next` or `hb_reply`, and discards queued calls and outstanding tickets. An already accepted reply can return true even if its job was interrupted, so check the terminal event.

Interruption is cooperative. It neither undoes host I/O nor sets a hard deadline. Use a separate process for fault isolation or a hard deadline.

**Do not call these functions from a signal handler.**

## Choose your own budgets

The [C guide](../examples/c_host/README.md#choose-your-own-budgets) shows how to raise limits in an `hbc_Profile` and which entry points take it. A prepared program copies the limits for every run. `hb_effective_limits` still reports the nine execution and transfer limits.

`hb_native_profile()` returns the highest accepted settings. They only keep a value inside what the engine can count, so do not use them as your limits:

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
| `checkpoint_bytes` | 8 MiB | |

Values above the highest settings reject the host request. A task's `requires` only checks minima before linking, and a manifest cannot supply a profile.

The policy and options entry points keep the defaults as their ceilings. Every entry point takes up to 1,024 tools with names of up to 64 bytes.

The input, each argument list, each reply and the result each have a fresh data budget. Bytes count decoded UTF-8 keys, strings and number spellings. An oversized encoded reply returns false without spending its call ID, and a valid reply above the decoded budget consumes the ID and fails the run.

`steps` counts turns of loops and calls. Long work of a built-in costs one more step for each 64 units, and up to 32 where a unit takes longer, as in `normalize`. A unit is a character, an array element, a property, an entry of a `Map` or `Set`, or 8 bytes of a buffer.

An interruption or `stop` therefore acts within a few hundredths of a second. A few single operations take longer: up to 0.8 s for `String` of a BigInt with a million bits.

`memory_bytes` covers the script's heap. The arguments of calls that wait in the queue come on top, up to `pending_calls` times `data_bytes`.

**Run scripts on a thread with a stack of at least 2 MiB, or 8 MiB if you raise `native_depth` to 1,600.** The worst script we found needs 3.4 KiB for each level. Threads get 8 MiB on most Linux systems, but 512 KiB on macOS and 128 KiB with musl.

`native_depth` also limits how deeply source may nest: at 400 about 340 brackets, or 810 links in a chain such as `a.b.c`.

## Keep identifiers exact

```c
taskmap_RunOptions options = {.limits = hb_default_policy(), .exact_integers = true};
```

Pass `&options` last to `hb_start_with_options`, `hb_start_task_with_options` or `hb_prepare_task_with_options`. Prepared programs keep the setting for every run. The original APIs keep the usual JavaScript rounding.

The option rejects numeric magnitudes above 9,007,199,254,740,991 in input, tool arguments, replies (including rejections) and results. It checks incoming JSON tokens before rounding and outgoing JS numbers before dispatch.

An unsafe argument raises `RangeError` without queuing a call. An unsafe reply consumes its ticket and fails the run.

Send large IDs as strings: `"9007199254740993"` survives unchanged. Fractions still use JS floating-point arithmetic.

## Refuse code from strings

```c
hbc_Profile p = hb_default_profile();
p.code_from_strings = false;
```

`eval`, `Function`, the constructors of async and generator functions and `ShadowRealm.prototype.evaluate` then throw an `EvalError`, however the script gets hold of them. The source that you pass is all that runs.

The flag is true by default, and a prepared program keeps it for every run. Hosts that embed the engine in Blood set `code_from_strings` in `hb.Limits`.

## Run TypeScript

```c
hbc_Profile p = hb_default_profile();
p.typescript = true;
```

The parser then skips types in every source that you pass, also in those for `hb_names`, and runs the rest. It does not check them. Errors keep the line and column of the source as you passed it.

The flag is false by default, and a prepared program keeps it for every run. Hosts that embed the engine in Blood set `typescript` in `hb.Limits`. The [npm package](typescript.md#run-typescript) lists what is refused, such as `enum`.

## See what a script uses before it runs

`hb_names(source, len, tools, tools_len, &profile)` reads a single source without running it. It returns a run handle with one event, or zero if the host request failed. Release the handle as usual.

`Done` carries the names that the source uses and does not declare, sorted, with those of your tools apart:

```json
{"tools":["search"],"globals":["Math"]}
```

Show them to a person, or tell a model that `fetch` does not exist here. `undefined`, `NaN` and `Infinity` are left out. For source that does not compile, `Failed` is what a start would give, with its line and column.

**The list is a hint, no security check.** Names that go through `eval`, `Function` or `globalThis[x]` cannot be known before the run, so authorize each `Call`.

`hb_check(source, len, tools, tools_len, &profile)` and `hb_check_cell(session, source, len)` return a separate handle to release. `Done` carries a JSON array of [problems](typescript.md#check-a-script-before-the-first-call), including syntax errors. A limit can give `Failed`.

A tool granted with `"plain":true` gets no warning about `await`. A check changes no session state. While the session runs, `hb_check_cell` returns zero.

## Add web names or leave out Intl

Set `web_globals` in the profile to add [the web names](typescript.md#names-from-browsers-and-node), including `structuredClone`, `TextEncoder`, `TextDecoder` and `crypto.randomUUID` (not for secrets). It works for runs and for a [bare VM](#evaluate-and-call-without-a-run).

Clear `intl` to give scripts no `Intl` and no `Temporal`. The library keeps their tables. [Build it without them](intl-subset.md#build-without-intl) if you never need them.

## Evaluate and call without a run

A run has one entry function, tools and a record. A program that builds its own sandbox can take a bare VM instead:

```c
hbc_Profile p = hb_default_profile();
hbc_VmHost host = {.call = call, .write = write, .stop = stop, .host = (uint8_t *)&desk, .seed = 42};
uint64_t vm = hb_vm_new(&p, &host);
hbc_VmStatus status = hb_vm_do(vm, op, id, data, len);          // the reply goes to `write` with stream 0
hb_vm_free(vm);
```

`hb_vm_do` performs one operation: evaluate a script, get or set a property, call or construct, make a function of the host, run queued jobs, settle a promise. [vm.blood](../examples/c_host/src/vm.blood) lists them, and [wire.blood](../examples/c_host/src/wire.blood) has the format of their values. [vm.js](../wasm/src/vm.js) wraps all this for JavaScript, as [the Vm reference](vm.md) describes, and `bare_vm` in [test.c](../examples/c_host/test.c) shows it in C.

A function of the host runs while the script waits. It gets `again`, which does what `hb_vm_do` does at other times. `again` needs a non-null data pointer even for zero bytes; `BYTES` is the macro in [test.c](../examples/c_host/test.c).

If `write` for console output, `now`, `zone_offset` or `pause` fails, set a flag and return normally. Have `hbc_VmHost.failed` take the flag and return true to stop the script there. A host function cannot start or drop a cell or use KEEP through `again`.

`Stopped` returns a message. A `false` after the message means that the VM was interrupted while it read the arguments, before the operation began. You may repeat the operation, including SETTLE or GO, and for GO `call` will be asked for the answer again.

An interruption during a script instead ends its turn. **Do not replay its effects.**

Return `Started` from `call` to answer later, or return true from `pause` at each poll until the script can pause. In a bare VM, `Started` needs neither a call number nor a buffer. `hb_vm_do` then returns `Parked` with the text `answer` or `pause`.

While the script stands still, EVAL, EVAL_CELL, GET, SET, CALL and NEW return the same without running. JOBS and SETTLE can run during `answer`, not during `pause`, with the steps left and without another wait or pause.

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

For 26, 28 and 29, use `id` 0 for a lexical name or 1 for a writable, configurable own data property of `globalThis`. A name from 27 covers both.

Use 27 to 30 between turns, not from `again`. Only 28 and 29 are refused while parked. Serialize storage and restoration between cells, and keep the original UTF-16 units, even lone surrogates.

**Save the key for each text with the VM, never overwrite a text, and delete it only when no live or saved VM needs it.**

A reference number belongs to its VM and to any VM loaded from that state. Another VM takes it for one of its own.

`hb_vm_save` writes the whole VM as bytes, and `hb_vm_load` makes a VM of them, in which all handles keep their numbers. The VM that was saved goes on unchanged. **Load only bytes that your own program has stored:** their hash finds damage, but no forgery.

Set `hbc_VmHost.fresh` on `hb_vm_load` to start from an idle template with the host's seed, a new origin for `performance.now()` and the profile's limits. The language and global flags must match. Leave it false to resume, including the saved random sequence and elapsed clock, with limits that can only decrease.

## Build for WebAssembly

The [npm package](typescript.md) runs this host in Node and [Cloudflare Workers](workers.md). `tools/wasm.sh` builds its module, which exports the same functions as the library. The package cuts it in three and drops the functions that it never calls.

A host of your own can take the whole module, `build/linked.wasm`. In 32-bit memory a pointer has 4 bytes, so an `hbc_Answer` has 16, an `hbc_RunContext` 96 and an `hbc_Event` 40.

A WebAssembly table takes only functions of a module, so the module brings its own. `hb_callback(0)`, `(1)` and `(2)` give their addresses for `answer`, `write` and `stop`, and higher numbers those for an `hbc_VmHost`. They call the imports `host.answer`, `host.write` and `host.stop`, with `host` from the context as an integer first.

[callbacks.c](../wasm/callbacks.c) has their signatures, and [sandbox.js](../wasm/src/sandbox.js) shows their use.

**If a call into the module throws, drop the instance.** The script that caused it can leave memory in any state. No script we tried does that with `native_depth` up to 600; higher values can overflow the stack of the JavaScript engine around the module, which is about 1 MB in V8, also in Node.

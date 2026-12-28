# Use hemobyte from TypeScript

This is the guide and reference to `Sandbox` from the npm package `hemobyte`. To install it, see [the package page](../wasm/README.md). The layer below is [Vm](vm.md), and Cloudflare has [its own page](workers.md).

- Basics: [How a run works](#how-a-run-works)
- Correct a script after a write: [Fix a script and continue](#fix-a-script-and-continue)
- Let a person decide: [Ask for approval](#ask-for-approval), [Plan first, then apply](#plan-first-then-apply)
- Survive a crash: [Keep the record in a store](#keep-the-record-in-a-store), [Writes with keys and jobs](#writes-with-keys-and-jobs)
- Wait hours or days: [Pause a run and go on later](#pause-a-run-and-go-on-later)
- Review before running: [See what a script uses](#see-what-a-script-uses-before-it-runs), [Check a script](#check-a-script-before-the-first-call)
- Watch the run: [Look at each call](#look-at-each-call), [Notice ignored failures](#notice-failures-that-the-script-ignored), [Let the model repair its script](#let-the-model-repair-its-script)
- Work like a notebook: [Run one cell after another](#run-one-cell-after-another)
- Set budgets: [Limits](#limits)
- Options: [Large IDs](#keep-large-ids-exact), [No eval](#run-only-the-code-that-you-were-given), [TypeScript](#run-typescript), [Web names](#names-from-browsers-and-node), [Intl](#languages-time-zones-and-currencies)

## How a run works

Read this before any other section.

```js
import { Sandbox } from 'hemobyte';

const sandbox = new Sandbox({ tools: { find: { read: id => ({ id, name: 'Ann' }) } } });
const result = await sandbox.run('return (await find(input.id)).name', { input: { id: 7 } });
if (result.status === 'done') console.log(result.value); // Ann
```

**The script is the body of an async function.** It uses `return` and `await`, and sees `input` and each tool as variables.

- Every run starts with fresh globals. Runs of one `Sandbox` can wait at the same time and share only the memory of the WebAssembly instance.
- `run`, `resume` and their session counterparts resolve to a `Done` (`status: 'done'`, `value`, `unhandled`) or a `Paused` (`status: 'paused'`, `pending`, `checkpoint`, `state`). Both classes are exported. Failures reject.
- Reading `value` of a `Paused` throws. Both results throw on implicit conversion, so use `result.value` in arithmetic or a template string. In TypeScript the value is `unknown`: check its shape.
- **Values are copied as JSON** in both directions, as `JSON.stringify` and `JSON.parse` do it. `undefined` as an answer or as the whole result becomes `null`.
- A script fails if it returns or passes on a value without a JSON form, such as a `BigInt`, or with a getter or its own `toJSON`, because a copy never runs code of the script. A `BigInt` from a tool ends the run too, but there the error is yours.

**A function on its own is a write**, like `{ write: fn }`. Use `{ read: fn }` only for a lookup.

- `{ write: request, readWhen: ({ method }) => method === 'GET' }` makes a call a read when `readWhen` returns true. Only `write` can have `readWhen`.
- Choose one kind per object: `read`, `write`, [`idempotent` or `start` with `wait`](#writes-with-keys-and-jobs). Each takes optional `approve` and `preview`. A method gets its tool object as `this`.
- A tool gets copies of the arguments and can answer with a value or a promise. The script always gets a promise. A plain value is faster.
- **The tools you pass to a method replace the whole set**, for `run`, `resume`, `plan`, `check`, `names` and `session`. Omit `tools` for the defaults, or pass `tools: {}` for none. `tools: undefined` is a `TypeError`.
- The sandbox reads each set once. Editing the original object does not change the methods, names or rules of a run in progress.

| What happens | What `run` does |
|---|---|
| The script throws, or its source has an error | rejects with a `ScriptError` with `code` `script`, with [repair hints](#let-the-model-repair-its-script) |
| A tool throws a `ToolError` | goes on. The script's call rejects with an `Error` with the same message |
| A call waits for approval, or a tool throws `Pause` | resolves to `Paused` once the record is ready |
| A tool, a hook, `log` or `store` throws anything else | rejects with `code` `host` and the exception as `cause`. The script cannot catch it |
| The script reaches a limit | rejects with `code` `steps`, `memory`, `call_limit` or `timeout` |
| The script waits for a promise that nothing will settle | rejects with `code` `stalled` |
| `signal` is aborted | rejects with `code` `aborted` and the signal's reason as `cause` |

- The other codes are `different_write`, `unknown_write`, `checkpoint_limit`, `check` and `tool_answer`.
- A run that ends early does not stop its tools. Pass them the same `signal` if they should stop.
- After a failure, `run` still waits for writes on their way, at most until `timeoutMs`, so that you learn what became of them.
- If the WebAssembly instance itself fails, the runs that share it reject with an `Error`, and the next run gets a new instance.

## Fix a script and continue

Use this when a script fails after it has already made a write.

```js
import { Sandbox, ScriptError } from 'hemobyte';

const sandbox = new Sandbox({ tools: {
    getRegressions: { read: () => ['cart'] },
    comment: text => console.log('Posted:', text),
} });
const script = `
    const tests = await getRegressions();
    for (const test of tests) await comment(test + ' broke');
    return tests.lenght.toString();
`;
try {
    await sandbox.run(script);
} catch (error) {
    if (!(error instanceof ScriptError) || error.code !== 'script' || !error.checkpoint) throw error;
    const corrected = script.replace('lenght', 'length');
    const result = await sandbox.run(corrected, { checkpoint: error.checkpoint });
    console.log(result.value); // 1, with just one comment
}
```

It prints `Posted: cart broke` once, then `1`.

- The second run starts at the top. Matching writes return their recorded answers. Reads can run again if the writes before them change. `Date.now()` and `Math.random()` repeat too.
- **Omit `checkpoint` only for a new run.** `undefined`, `null`, `''` or a non-string rejects before the script starts.
- Above `checkpointBytes` you get `error.warning` instead of a checkpoint. A run that cannot pause with a complete record rejects with `checkpoint_limit`. **Then check the provider's records before retrying.**
- For writes that must not happen twice, such as payments, use a durable `store` and a stable idempotency key per logical write, chosen by the host.
- A script that does not repeat every made write and open keyed write before a new one rejects with `different_write`. `skip: error.made.map(({ id }) => id)` lets it leave them out, and undoes nothing. [The rules](checkpoint.md#reads-writes-and-approvals)

## Ask for approval

Use this when a person must agree to a write before it goes out.

```js
const comment = { write: text => `Posted: ${text}`, approve: true };
const result = await sandbox.run(script, { tools: { comment } });
const [call] = result.pending;          // { id, tool: 'comment', args: ['cart broke'], reason: 'approval' }
await sandbox.run(script, { tools: { comment }, checkpoint: result.checkpoint, approve: [call.id] });
```

The [package page](../wasm/README.md#approve-a-write) has this as a complete program.

- `approve` takes `true` or a function of the arguments that returns a boolean. An approval is good for one call with exactly these arguments.
- To decline, pass `answers: { [call.id]: { error: 'Not approved' } }` instead of `approve`.
- `sandbox.pending(checkpoint)` lists the open calls of a stored record. A failure can have `error.pending` too.
- **Take the record out of the database in the same step that reads it, with one process per run.** Two workers with the same record could both post the comment.
- **Never show the checkpoint to the model or let a user edit it.** It holds all arguments and answers, and an edited one can forge approvals. `console.log(error)` leaves it out.

| `reason` | What to do |
|---|---|
| `approval` | Pass its ID in `approve`, or decline with `answers` |
| `unknown` | A write without a key went out and never answered. Check with the service. If it succeeded, pass `answers: { [call.id]: { value: receipt } }`. **Approve a retry only if you know it did not happen** |
| `running` | An open keyed call. See [Writes with keys and jobs](#writes-with-keys-and-jobs) |

[What tools and hosts have to do](checkpoint.md#what-tools-and-hosts-have-to-do), for example throw a `ToolError` from a write only if nothing happened.

### Keep the record in a store

Use this when the record must survive a crash of your process or of the WebAssembly instance. Without a store, a run from scratch then repeats the writes.

```js
let checkpoint = '';
const result = await sandbox.run(script, { input, tools, store: text => { checkpoint += text; } });
const open = sandbox.pending(checkpoint);
```

- Append each piece in order. Resolve only once the data is safe. The store gets each call before the tool starts.
- The run waits for the store even on a pause or failure. Then neither has `checkpoint` or `pending`: use your latest record.
- A store also keeps the record of a run that ended well.

## Writes with keys and jobs

Use this when a service remembers idempotency keys, or a job takes long.

```js
const tools = {
    pay: { idempotent: (key, order) => api.pay(order, { idempotencyKey: key }), approve: true },
    deploy: {
        start: (key, target) => api.deploy(target, { idempotencyKey: key }),
        wait: job => api.result(job.id),
        cancel: job => api.cancel(job.id),
    },
};
```

If the process dies before the answer or job is recorded, the next run calls the tool with the same key. **The service must return the same answer or job for a key without doing the work twice.** Pass a durable `store` and go on from its latest record.

`start` returns a JSON job, and after it is recorded only `wait` runs, which must change nothing. Only `signal` calls `cancel`. [All rules for open calls](checkpoint.md#open-calls)

## Pause a run and go on later

Use this when a tool has no answer yet, for example a report that takes hours.

```js
import { Pause, Sandbox } from 'hemobyte';

const reports = new Map();
function report(month) {
    if (!reports.has(month)) throw new Pause();
    return reports.get(month);
}
const sandbox = new Sandbox({ tools: { report: { read: report } } });
const script = 'return (await report("June")).total';
const first = await sandbox.run(script);
if (first.status === 'paused') {
    reports.set('June', { total: 42 });
    const next = await sandbox.run(script, { checkpoint: first.checkpoint });
    console.log(next.value); // 42
}
```

- The next run makes the paused calls again, with the same arguments. All others return their recorded answers.
- The first run waits for its other calls before it ends, so none is lost or made twice. A run can pause any number of times.
- A script that returns without awaiting the paused call does not pause.
- **Throw a `Pause` only if nothing happened that must not happen twice.** `before` can throw one too. A `Pause` from `wait` leaves the job in `pending` as `running`.
- To wait only for a person, use `approve: true` instead.

### Go on in the middle of the script

Use this when the script should not compute everything again: `run` starts at the top, `resume` goes on where the script waits.

```js
const result = await sandbox.run(script, { input, tools });
if (result.status === 'paused') {
    await db.put(runId, { checkpoint: result.checkpoint, state: result.state });
}

// Later, on any machine with the same version of hemobyte:
const { checkpoint, state } = await db.take(runId);
const next = state ? await sandbox.resume(state, { checkpoint, tools })
                   : await sandbox.run(script, { checkpoint, input, tools });
```

- `result.state` is a `Uint8Array` with the script's variables, promises and place in the code, a few kilobytes when small. A pause without a state, for example after the script returned, needs `run`.
- `resume` takes the options of `run` except `input`, `seed`, `skip` and `check`. A run that pauses again gives the next `state`.
- The tools need the same names in the same order. An open call goes out only if its tool is still a read or still a write and needs no new approval. No limit gets higher, and used steps and calls stay used.
- **Save both values explicitly, and keep them out of reach of users.** Neither is enumerable on a pause. The engine trusts what a state holds.
- `resume` throws a `StateError` if it cannot go on, and then nothing has run. Its `reason` is `stale`, `engine`, `checkpoint`, `tools`, `limits` or `damaged`. The checkpoint stays good for `run`, also with a corrected script.
- To move a run away from this process, abort the `suspend` signal. No tool starts from then on. The run waits for `read`, `write` and `start`, not `idempotent` or `wait`, and can still time out. It finishes if it needs no further calls, and pauses otherwise.

[All rules for states](checkpoint.md#go-on-in-the-middle-of-a-script)

## See what a script uses before it runs

Use this to show a person what a script names, or to spot names that do not exist here, such as `fetch`.

```js
await sandbox.names('const user = await find(input.id); if (user.age > Math.PI) await remove(user)', { tools });
// { tools: ['find', 'remove'], globals: ['Math'] }
```

- `names` reads the script without running it. `globals` has the names that are not your tools and that the script does not declare. Both lists are in alphabetical order.
- `input`, `undefined`, `NaN` and `Infinity` are left out. An error in the source rejects as in `run`.
- **The list is a hint, no security check.** `eval('rem' + 'ove(1)')` or `globalThis['rem' + 'ove'](1)` reach a tool without its name. Check a call in the tool.

## Check a script before the first call

Use this to catch a typo before any tool runs.

```js
await sandbox.check('await fnd(1)', { tools: { find } });
// [{ severity: 'error', kind: 'name', message: "ReferenceError: 'fnd' is not defined", line: 1, column: 7, suggestions: ['find'] }]
await sandbox.run(script, { tools, check: true });
```

- `check` reads the source without running it, and gives up to 100 problems in source order.
- With `check: true`, `run` rejects before starting on an error, with code `check` and the list in `error.problems`. Warnings alone do not stop a run.
- `session.check(source)` and `session.run(source, { check: true })` also see earlier cells. Check only between cells.
- An error means that the check expects a throw if execution gets there, and sees no way to catch it or define the name.
- An empty list is no guarantee. The check does not follow aliases, run generated code or know what arguments a tool accepts.

| Kind | What to look at |
| --- | --- |
| `syntax` | The first parse error, alone. |
| `name` | An unknown name outside `typeof name`. A warning if globals may be added or a later cell could supply it to a function. |
| `const` | A write to a constant. |
| `await` | A direct tool call discarded, spread, iterated, destructured, interpolated, used in math or comparison, or read like a result. Warning only. |

## Plan first, then apply

Use this when a person should see every write before anything happens. Reads are real, and each write goes into a list.

```js
const plan = await sandbox.plan(script, { input, tools });
if (plan.status === 'planned' && await askPerson(plan.writes)) {
    await sandbox.run(script, { input, tools, checkpoint: plan.checkpoint, approve: plan.writes.map(({ id }) => id) });
}
```

- A plan has `status: 'planned'`, `writes`, `value`, `unhandled` and `checkpoint`. Its value uses made-up answers.
- **Store the plan privately.** Unlike a pause, it includes the checkpoint in its JSON.
- `plan` takes no `store` or `check`. If a read throws `Pause` or you suspend it, you get `Paused`. Call `plan` again with that checkpoint.
- The second run sends only approved writes, and reads return the answers of the plan. A new write pauses the run.
- A script that fails gives no plan. `plan` rejects as `run`, with the writes so far in `error.pending`. Call `plan` again with `error.checkpoint`.

A write answers `null` in a plan. Give the tool a `preview` that changes nothing if the script uses the answer:

```js
const tools = { createIssue: { write: createIssue, preview: ({ title }) => ({ id: 'new', title }) } };
```

A later write with the made-up `id` gets the real one when the plan is applied, so it is another write and the run asks again. [The rules for plans](checkpoint.md#plans)

## Look at each call

Use this to audit calls or refuse some in your own code.

```js
await sandbox.run(script, {
    input, tools,
    before: async ({ tool, args, read }) => { if (!read && !await allowed(tool, args)) throw new ToolError('not allowed'); },
    after: ({ tool, args, value, error }) => audit.log(tool, args, error ?? value),
});
```

- `before` runs before each call that a tool gets, and the tool waits for its promise.
- **If `before` throws a `ToolError`, the tool does not run.** The script can catch it on a first call. On a retry with a key the run ends with `host`, because the first request may have gone through.
- `after` gets the `value` or the `error`. The script does not wait for it, but the next call and the end of the run do. For a call that still runs at the end, `after` comes later, and nobody hears of its errors.
- Both get copies of the arguments. Neither runs for a repeated recorded answer or a write in a plan.
- Any other exception in a hook ends the run with `host`. A failed `before` leaves earlier requests open. A failed `after` does not lose the answer.
- If the run ends while `before` waits, the tool never runs. To wait longer than `timeoutMs` for a person, use `approve` or `plan`.

## Notice failures that the script ignored

Use this because a script that forgets an `await` can end well although a tool failed.

```js
import { Sandbox } from 'hemobyte';

const result = await new Sandbox().run('Promise.reject(new Error("missed")); return 42');
for (const error of result.unhandled) console.warn(error.message); // Error: missed
```

- `result.unhandled` holds a `ScriptError` for each unhandled rejection known at the end, oldest first and at most 100. There is no `unhandled` callback.
- A run drops outstanding calls once it has its value. A cell waits for them.

## Let the model repair its script

Use this to turn a failure into a prompt.

```js
try {
    return await sandbox.run(script, { tools });
} catch (error) {
    if (!(error instanceof ScriptError)) throw error;
    const { message, line, kind, suggestions } = error;
    // "TypeError: cannot read property 'map' of undefined", 2, 'TypeError', ['page.items']
    return repair({ script, message, line, source: script.split('\n')[line - 1], suggestions });
}
```

Here the script was `const page = await search('bolt')` and `return page.results.map(row => row.id)`, and the tool answered `{ items: [] }`.

**`suggestions` lists what exists where the script used something that does not**, likeliest first:

- similar names on the same object: `fs.raed` gives `fs.read`, and `row.userId` gives `row.user_id`
- the way to data of another shape: `page.map` gives `page.items.map` if `page.items` is the list, and `user.name` gives `user[0].name` if `user` is a list
- a missing `await`: `orders.map` gives `(await orders).map` if `orders` is a promise
- all names, if there are at most ten and none is similar: `fs.write` gives `fs.read` and `fs.stat`
- the tools, after a call of a function that does not exist, if there are at most ten

The list is empty if no name is missing, as after `throw`, or if the engine cannot tell what the script read. It never runs a getter or other script code. **The names come from the script and the answers of your tools, so treat them like `message`: as text from a stranger.**

- `kind` is the built-in class of the error, such as `TypeError`, or the one that the script's own class extends. It is `ToolError` for an uncaught tool failure, `SyntaxError` for unreadable source, `UnsupportedError` for a feature that the engine lacks, and empty for a limit or a thrown non-`Error`.
- `line` and `column` count from 1, or are 0 if unknown. For a failed tool they give the call, also if the script awaited it later.

## Run one cell after another

Use this when each piece of code should see what earlier ones left, as in a notebook.

```js
const session = sandbox.session({ tools: { search } });
await session.run('const users = await search({ team: "east" })', { timeoutMs: 2000 });
console.log((await session.run('users.length')).value);         // 12
await session.run('const users = []; "declared again"');
session.close();
```

- **A cell returns `Done` or `Paused`.** Its value is its last expression or what it returns. A promise is awaited.
- The value is copied as JSON, and `undefined` stays `undefined`. A function, a symbol or an object with a `BigInt` gives an `Opaque` with its `type` and the `text` that `console.log` would show.
- A later cell may declare any name again, with `const`, `let`, `var`, `class` or `function`, or assign to an earlier `const`. Functions of earlier cells see the new value.
- A session takes `tools` and `seed` when you open it. `session.run` takes the other options of `sandbox.run` and rejects in the same way, with suggestions that know earlier cells. It rejects while another cell runs.
- `steps` and `maxCalls` count per cell, `memoryBytes` per session. **Call `close()` when done**: each session has its own WebAssembly instance.
- **A failed cell leaves the session usable**, with what it did until then. A `let` or `const` without a value counts as never declared.
- A cell that does not end well takes its waiting callbacks, promise reactions and queued generator requests along. A promise that lost its only continuation stays pending, and a generator it left waiting does not go on. Values passed on through variables, and `FinalizationRegistry` callbacks, stay.
- A cell ends when all its tool calls are answered, so an unawaited call leaves a promise for the next cell. If time runs out while a cell only waits for calls it does not need, `run` still resolves, unless a call waits for room or approval.
- A corrected cell can reuse recorded writes: check `error.code === 'script'` and `error.checkpoint` as for a script, then `session.run(corrected, { checkpoint: error.checkpoint })`.

### Save a session

Use this to keep a session beyond its process.

```js
const bytes = session.snapshot();                               // between cells, same version
const saved = session.save();                                   // a string, also for a later version
const later = sandbox.session({ tools: { search }, state: bytes });   // or { tools, saved }
```

| From | Opening it |
|---|---|
| `snapshot()` | runs no cell. Same version of hemobyte, same tool names in the same order. Limits can go down, not up |
| `result.state` of a paused cell | as `snapshot()`. The original session goes on without that cell. In the new one, `resume({ checkpoint, approve })`, `drop()` or `close()` it first |
| `save()` | replays the source of all cells with their recorded calls and answers. No call goes out and nothing is printed. It takes the time of the cells without their waiting |

- For 100 cells that each declared one number from the last, the snapshot took 2,092 bytes and 0.26 ms to save, 1.34 ms to open. Text took 22,968 bytes and 0.25 ms to save, 3.81 ms to replay (Node, medians of 25 runs).
- A paused cell follows [the checkpoint rules of a paused run](checkpoint.md#go-on-in-the-middle-of-a-script), with the latest record from `store` if you use one.
- `save` is not available after opening bytes or using `store`. It throws while a cell runs, and above `checkpointBytes`. A call that had no answer never gets one.
- Opening a string throws if a cell does not do the same again, for example with a missing tool or less memory. After an update, that can also happen to a cell that was stopped or met a limit. New limits apply, and `steps` and `maxCalls` count for new cells only.
- **Keep bytes, strings and records where only the host can write.** Whoever edits a string can forge answers, or give an old cell more steps than your limits, so that restoring takes hours and nothing stops it.

## Limits

Use this to set budgets. `new Sandbox({ steps: 5e6 })` sets limits for all its runs.

| Limit | Default | Highest |
|---|---:|---:|
| `steps` | 20,000,000 | 10¹² |
| `memoryBytes` | 32 MiB | 2 GiB |
| `maxCalls` | 1,000 | 1,000,000 |
| `pendingCalls` | 100 | 65,536 |
| `jsonBytes`, `dataBytes` | 4 MiB | 256 MiB |
| `checkpointBytes` | 8 MiB | 1 GiB |
| `dataNodes` | 1,000,000 | 16,777,216 |
| `dataDepth` | 64 | 64 |
| `sourceBytes` | 1 MiB | 16 MiB |
| `stackSlots` | 65,536 | 1,048,576 |
| `nativeDepth` | 600 | 600 |

- `run` takes `timeoutMs`, 5,000 by default, which includes the time spent waiting.
- `nativeDepth` bounds calls that need the stack of the JavaScript engine around the sandbox. At 600, a `map` in the callback of a `map` can nest 300 levels, and `sort`, `toJSON` and proxies 200. Beyond that the script gets a `RangeError` that it can catch. Plain recursion is bounded by `stackSlots`. Lower `nativeDepth` if your code calls `run` with little stack left.
- `checkpointBytes` bounds [the record](checkpoint.md#limits), which `memoryBytes` does not count. A longer record lets the run go on, but nothing can continue it, and its error has a `warning` instead of a `checkpoint`.
- BigInt arithmetic and `BigInt(string)` allow 65,536 64-bit words, including the sign, and source literals 16,384. `Intl`, `toLocaleString()` and the bare `Vm` host interface accept at most 1,048,576 bits of magnitude (16,384 words). For larger integers, send `.toString()` digits to the host.
- `keepBytes`, 64 MiB by default, replaces an idle WebAssembly instance whose memory is larger.
- **`timeoutMs` and `steps` also end a long call of a built-in.** The sandbox checks the time at least every 1,024 steps, and a built-in takes a step per 64 characters, elements or properties. Long BigInt work checks for interruption inside the engine. In 298 hostile scripts with values of up to 64 MB, the slowest ended 83 ms after its limit.
- **The limits do not protect your process.** The host's own conversions cannot be interrupted. For scripts from people you do not trust, also use a low `memoryBytes`, and a process or Worker that you can end.

## Keep large IDs exact

Use this when IDs can exceed 9,007,199,254,740,991. JavaScript rounds them silently: deleting the record 9007199254740993 would delete 9007199254740992.

```js
const sandbox = new Sandbox({ exactIntegers: true });
await sandbox.run('const { id } = await find("Ann"); await remove(id)', { tools });
// ScriptError: RangeError: unsafe integer: use a decimal string
```

- It refuses every number beyond that limit, positive or negative, in the input, tool arguments, answers and the result. It is off by default.
- **Let large IDs travel as strings**, such as `"9007199254740993"`, which pass unchanged. `response.json()` in your tool has already rounded a number, and the sandbox refuses it without knowing the right one.

## Run only the code that you were given

Use this when the source that somebody logged or approved must be all that runs.

```js
const sandbox = new Sandbox({ codeFromStrings: false });
await sandbox.run('return eval(input)', { input: '1 + 1' });
// ScriptError: EvalError: code from strings is not allowed
```

`eval`, `Function`, the constructors of async and generator functions and `ShadowRealm.prototype.evaluate` then throw an `EvalError`, however the script gets them. By default a script can build code. The option protects nothing by itself: a script can still call every tool that you give it.

## Run TypeScript

Use this when the model writes TypeScript.

```js
const sandbox = new Sandbox({ typescript: true });
await sandbox.run('const users: User[] = await find<User>(input as string); return users.length', { input: 'Ann', tools });
```

**The sandbox skips the types and does not check them.** A script with a wrong type runs like the JavaScript that is left.

- Errors keep the line and column of your source, and `names` accepts types too. It is off by default.
- Decorators on parameters and JSX do not work, and code passed to `eval` or `Function` must be JavaScript.

| Refused with a `SyntaxError` | Instead |
|---|---|
| `enum Color { Red }` | `const Color = { Red: 'red' }` |
| `namespace A { export const b = 1 }` | An object or a module. A namespace with only types is skipped |
| `constructor(private a: A) {}` | A field, and `this.a = a` in the constructor |
| `<T>value` | `value as T` |
| `import a = require('b')` | `import a from 'b'` |

## Names from browsers and Node

Use this when scripts expect names that are not ECMAScript. `webGlobals: true` adds them, in `Sandbox` and `Vm`. They are off by default.

| Name | Rules |
|---|---|
| `queueMicrotask`, `atob`, `btoa` | |
| `DOMException` | without old constants such as `ABORT_ERR` |
| `performance.now()` | the script's clock, which stands still in a `Sandbox` between answers of tools |
| `structuredClone` | copies cycles and shared references. No shared buffers, no `transfer` |
| `URL`, `URLSearchParams` | share a live query, even across `save` and `load`. Hosts must be ASCII: use an `xn--` name, because the VM does not convert it. Paths, queries and fragments can be Unicode |
| `TextEncoder`, `TextDecoder` | UTF-8 only. With `stream: true`, a decoder keeps an incomplete character, even across `save` and `load` |
| `crypto.randomUUID()` | the sequence of `Math.random()`, so a replay gives the same IDs. **They are predictable: never use them as secrets.** No `crypto.getRandomValues` |

## Languages, time zones and currencies

You need nothing: `Intl`, `Temporal` and the locale methods load automatically.

```js
(1234.5).toLocaleString('de', { style: 'currency', currency: 'EUR' }); // '1.234,50 €'
```

- Coverage varies by API. `Intl.DisplayNames` has English and French names, so `DE` in Polish can give `DE` instead of `Niemcy`.
- The code and tables are in `intl.wasm`, loaded at the first use, so `eval('In' + 'tl')` works. A `Sandbox` run whose source contains `Intl` or `Temporal` loads it at the start. It then serves all later runs of the instance.
- `toLocaleString` needs it even without arguments. `localeCompare` does not, for ASCII text without a locale and options.
- **The first use counts against the `timeoutMs` of its run.**

| | without it | with it |
|---|---:|---:|
| memory of one WebAssembly instance | 1.2 MB | 10.6 MB |
| first run of a Node process, with loading | 29 ms | 55 ms |
| download, with gzip | 1.3 MB | 3.6 MB |

**In Node, a missing file throws from `new Sandbox`**, before any script runs. A module that cannot load in the middle of a script loses the WebAssembly instance. The script cannot catch it, other runs in the instance fail, and the next run gets a new instance.

**That error has no checkpoint, so only a `store` keeps the record.** The run waits for outstanding store work, then rejects with an `Error` whose `cause` says why. A write may have happened without a receipt, so **check with the tool before retrying, and never simply repeat the write.**

### Without Intl

Use this when scripts need no `Intl` and you want to save memory and download size.

```js
import engine from 'hemobyte/hemobyte.wasm';
import extras from 'hemobyte/extras.wasm';
import { Sandbox } from 'hemobyte/core';

const sandbox = new Sandbox({ module: engine, extras: () => extras, intl: false });
```

- `intl: false` works in `Sandbox` and `Vm`. With [`hemobyte/core`](vm.md#load-the-modules-yourself), as here, you need not ship `intl.wasm` at all.
- These imports need a runtime that gives a `.wasm` import as a compiled module, as Workers do. Node does not, so compile the files there with `new WebAssembly.Module(readFileSync(file))`.
- Scripts find no `Intl` and no `Temporal`, so they can test for them.
- The locale methods of numbers and dates throw a `TypeError` that says why, as do `localeCompare`, `toLocaleUpperCase` and `toLocaleLowerCase` with a locale. Without a locale and options, `localeCompare` still sorts ASCII text, and can throw for other text.

## What is missing

There is no `fetch`, `setTimeout` or `Buffer`. Give the script a tool instead, or a host function in a [`Vm`](vm.md).

## Compared with quickjs-emscripten

**Scripts take 0.3 to 0.6 of the time and get `Intl` and `Temporal`, which quickjs-emscripten lacks. The download is 18 times as large, and a waiting run takes 1.6 times the memory.**

Each row runs a script in a fresh sandbox with four tools, a time limit and a memory limit, and reads its result. Medians in Node 26 on one machine, with quickjs-emscripten 0.32.0. `npm run compare` in `wasm` measures it.

| | hemobyte | quickjs-emscripten |
|---|---:|---:|
| no call | 187 µs | 354 µs |
| one awaited call | 288 µs | 464 µs |
| 30 awaited calls in turn | 516 µs | 945 µs |
| 30 calls answered at once | 335 µs | 659 µs |
| 8 pages of 100 rows, grouped | 0.7 ms | 1.9 ms |
| 2,000 rows, filtered | 1.0 ms | 3.3 ms |
| 300,000 turns of a loop | 4.3 ms | 12.7 ms |
| first run of a process, with loading | 31 ms | 26 ms |
| memory of a run that waits for a tool | 148 KiB | 90 KiB |
| engine, with gzip | 1.02 MB | 0.2 MB |
| `extras.wasm`, with gzip | 0.3 MB | |
| `intl.wasm`, with gzip | 2.3 MB | |

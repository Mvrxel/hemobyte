# hemobyte

[hemobyte](https://hemobyte.dev/) is a JavaScript engine for agents. It runs in Node 22+ and Cloudflare Workers using WebAssembly. Give a script an input, a set of tools and a budget. The script has no built-in access to files, the network or timers.

```sh
npm install hemobyte
```

All three WebAssembly modules come with the package. Which tests did a pull request break? Save this as `ci.mjs` and run `node ci.mjs`:

```js
import { Sandbox } from 'hemobyte';

// Stand-in for your CI. Swap it for files, an API or an MCP tool.
const ci = {
    main: { login: 'passed', cart: 'passed', export: 'failed' },
    pr: { login: 'passed', cart: 'failed', export: 'failed' },
};
const sandbox = new Sandbox({ tools: { getResults: { read: branch => ci[branch] } } });

// This is the part that a model writes.
const script = `
    const [main, pr] = await Promise.all([getResults('main'), getResults('pr')]);
    return Object.keys(pr).filter(test => pr[test] === 'failed' && main[test] === 'passed');
`;
const { value } = await sandbox.run(script);
console.log('New regressions:', value); // New regressions: [ 'cart' ]
```

The script read six results and returned one name. `export` failed on both branches, so it isn't new. The script can call `getResults` and nothing else: no files, no network.

Complete programs: [Node](https://github.com/Mvrxel/hemobyte/blob/main/wasm/examples/node.mjs), [approve a refund and fix a script with a file as the store](https://github.com/Mvrxel/hemobyte/blob/main/wasm/examples/resume.mjs), and a [Worker](https://github.com/Mvrxel/hemobyte/blob/main/wasm/examples/worker/index.js). The same import works in both.

## How a run works

**The script is the body of an async function.** It uses `return` and `await`, and sees `input` and each tool as variables. Every run starts with fresh globals. Runs of one `Sandbox` can wait at the same time and share only the memory of the WebAssembly instance.

**Read `result.status` first.** `run`, `resume` and their session counterparts resolve to a `Done` or a `Paused`. Both classes are exported from `hemobyte`.

- `'done'`: `result.value` holds the answer. `result.unhandled` lists rejections the script ignored.
- `'paused'`: the run can go on later. Keep `result.checkpoint` and, if present, `result.state`. With a `store`, read the record there instead. Reading `result.value` throws.

Failures reject. Use `result.value`, not the result itself, in arithmetic or a template string. Both results throw on implicit conversion. In TypeScript the value is `unknown`. Check its shape before you use it.

**The tools you pass to a method replace the whole set.** This works for `run`, `resume`, `plan`, `check`, `names` and `session`. Omit `tools` for the defaults, or pass `tools: {}` for none. `tools: undefined` is a `TypeError`. A session takes its tools when you open it, not per cell. The sandbox reads each set once. Editing the original object does not change the methods, names or rules of a run in progress.

**Values are copied as JSON** in both directions, as `JSON.stringify` and `JSON.parse` do it. `undefined` as an answer or as the whole result becomes `null`. A script that returns or passes on another value without a JSON form, such as a `BigInt`, fails. So does one with a getter or its own `toJSON`, because a copy never runs code of the script. A `BigInt` from a tool ends the run too, but there the error is yours.

**A tool can answer with a value or a promise.** The script always gets a promise. A plain value is faster.

| What happens | What `run` does |
|---|---|
| The script throws, or its source has an error | rejects with a `ScriptError` with `code` `script`. It has [what a model needs to repair the script](#let-the-model-repair-its-script) |
| A tool throws a `ToolError` | goes on. The script's call rejects with an `Error` that has the same message |
| A call waits for approval, or the script waits on a tool that throws `Pause` | resolves to `Paused` once the record is ready |
| A tool, a hook, `log` or `store` throws anything else | rejects with a `ScriptError` with `code` `host` and the exception as `cause`. The script cannot catch it |
| The script reaches a limit | rejects with a `ScriptError` with `code` `steps`, `memory`, `call_limit` or `timeout` |
| The script waits for a promise that nothing will settle | rejects with a `ScriptError` with `code` `stalled` |
| `signal` is aborted | rejects with a `ScriptError` with `code` `aborted` and the signal's reason as `cause` |

A run that ends early does not stop its tools. Pass them the same `signal` if they should stop. After a failure, `run` still waits for writes that are on their way, at most until `timeoutMs`, so that you learn what became of them.

## Fix a script and continue

**Resume only when you have the record.** A script can fail after it has already posted a comment. The corrected script needs the `checkpoint` to recognize that comment:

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

The second run starts at the top. Matching writes return their recorded answers. Reads can run again if the writes before them change. `Date.now()` and `Math.random()` repeat too, so the arguments come out the same.

**Omit `checkpoint` only for a new run.** Passing `undefined`, `null`, `''` or a non-string rejects before the script starts. A missing record could repeat writes. Above the default 8 MiB record limit you get `error.warning` instead of a checkpoint. A run that cannot pause with a complete record rejects with `checkpoint_limit`. Stop and check the provider's records before retrying. For writes that must not happen twice, such as payments, use a durable `store` and give the provider a stable idempotency key per logical write, chosen by the host.

**Use `{ read: fn }` only for a lookup.** A function on its own is a write, just like `{ write: fn }`. For a tool that does both, use `{ write: request, readWhen: ({ method }) => method === 'GET' }`. A true answer makes that call a read. A method gets its tool object as `this`. Choose one kind per object: `read`, `write`, `idempotent` or `start` with `wait`. Each takes optional `approve` and `preview`.

**New writes wait for the script to repeat every made write and every open keyed write.** If it cannot, `error.code` is `different_write`, and `error.message` says which calls are missing. You can allow the script to leave them out with `skip: error.made.map(({ id }) => id)` in the next run. That undoes nothing: the calls stay in the record.

## Ask for approval

`result.pending` lists open calls as `{ id, tool, args, reason }`. A tool with `approve: true` waits for a person. You can also pass a function of the arguments that returns a boolean. Take the decision ID from the call you reviewed:

```js
import { Sandbox } from 'hemobyte';

const comment = { write: text => `Posted: ${text}`, approve: true };
const sandbox = new Sandbox({ tools: { comment } });
const script = 'return await comment("cart broke")';
const result = await sandbox.run(script);
if (result.status === 'paused') {
    const [call] = result.pending;
    console.log(call.tool, call.args); // comment [ 'cart broke' ]
    // A person approved this call.
    const next = await sandbox.run(script, { checkpoint: result.checkpoint, approve: [call.id] });
    console.log(next.value); // Posted: cart broke
}
```

**Take the record out of the database in the same step that reads it; one process per run.** Two workers using the same record could both post the comment. An approval is good for one call with exactly these arguments. To decline, use `answers: { [call.id]: { error: 'Not approved' } }` instead of `approve`.

A failure can also have `error.pending`. The reason `unknown` means a write without a key went out but never answered. Check with the service before deciding. If it succeeded, pass `answers: { [call.id]: { value: receipt } }`. Only approve a retry if you know it did not happen. `sandbox.pending(checkpoint)` gives the list for a stored record.

Three rules for your side, with the reasons in [the full description](https://hemobyte.dev/docs/checkpoint/):

- Throw a `ToolError` from a write only if nothing happened. The next run may send it again.
- Never show the checkpoint to the model or let a user edit it. It is a string with all arguments and answers, and an edited one can forge approvals. `console.log(error)` leaves it out.
- If your process or the WebAssembly instance dies during a run, the record is lost, and a run from scratch repeats the writes. Pass a `store` to survive that.

**`store` gets the record in pieces while the script runs.** Append each piece in order. Resolve only once the data is safe. The store gets the call before the tool starts. The run waits for the store even on a pause or failure. With `store`, neither a pause nor an error has `checkpoint` or `pending`. Use your latest record instead. This also keeps the record of a run that ended well. Here is the idea in memory:

```js
let checkpoint = '';
const result = await sandbox.run(script, { input, tools, store: text => { checkpoint += text; } });
const open = sandbox.pending(checkpoint);
```

## Writes with keys and jobs

If a service remembers keys, let the sandbox give it a key per call. To survive a crash, pass a durable `store` and go on from its latest record.

```js
const tools = {
    find: { read: find },
    pay: { idempotent: (key, order) => api.pay(order, { idempotencyKey: key }), approve: true },
    deploy: {
        start: (key, target) => api.deploy(target, { idempotencyKey: key }),
        wait: job => api.result(job.id),
        cancel: job => api.cancel(job.id),
    },
};
```

`idempotent` and `start` are writes. Only `write` can have `readWhen`. If the process dies before the answer or job is recorded, the next run calls the tool with the same key. **The service must return the same answer or job without doing the work twice.** Two calls with the same arguments get different keys.

`start` returns a JSON job. The store gets it before `wait` starts. After that, even in a new process, only `wait` runs. It must change nothing. A `ToolError` from `wait` says the job failed. `Pause` asks to wait again later. Other errors end the run with `host` and leave the job open. Look for `reason: 'running'` in `pending`, with `job` if recorded. You can give `answers` for these calls, not `approve`.

Only `signal` calls the optional `cancel(job)`, once per open job. A later run still asks `wait` what happened.

## Pause a run and go on later

A report can take hours and a delivery days. **A tool that has no answer yet throws a `Pause`, and the run ends until there is one:**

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

**The next run makes the paused calls again, with the same arguments. All others return their recorded answers.** The first run waits for its other calls before it ends, so none is lost or made twice. A run can pause any number of times. A script that returns without awaiting the paused call does not pause.

### Go on in the middle of the script

**`run` with a checkpoint starts the script at the top. `resume` goes on where the script waits.** It needs `result.state`, a `Uint8Array` with the script's variables, promises and place in the code. A pause can have a checkpoint without a state, for example if the script has already returned. Then use `run`:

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

`approve`, `answers`, `store`, `signal` and the hooks work as in `run`, and a run that pauses again gives the next `state`. The tools need the same names in the same order, and an open call goes out only if its tool is still a read or still a write and needs no new approval. No limit gets higher than it was, and steps and calls that the script used stay used. A small state takes a few kilobytes.

**`resume` throws a `StateError` if it cannot go on, and then nothing of the script has run.** Its `reason` is `stale` if the run has gone on since, `engine` after an update of hemobyte, or `tools`, `limits`, `checkpoint` or `damaged`. The checkpoint stays good, also for a corrected script: `run(script, { input, tools, checkpoint })` repeats no write.

**To move a run away from this process, abort the signal in `suspend`.** No tool starts from then on. The run waits for plain calls, `read`, `write` and `start`, not `idempotent` or `wait`. If a plain tool never answers, the run can still reject with `timeout`. If the script needs no further calls it can finish. Otherwise, a successful pause gives `Paused`.

Keep both values out of reach of users. A state is as sensitive as a checkpoint, and the engine trusts what it holds. Neither is enumerable on a pause. Save both explicitly. [All rules](https://hemobyte.dev/docs/checkpoint/#go-on-in-the-middle-of-a-script)

**Throw a `Pause` only if nothing happened that must not happen twice**, as with a `ToolError`. `before` can throw one too. A `Pause` from `wait` leaves the job in `result.pending` as `running`. If you only wait until a person agrees, use `approve: true`. The next run needs your decision.

## See what a script uses before it runs

```js
await sandbox.names('const user = await find(input.id); if (user.age > Math.PI) await remove(user)', { tools });
// { tools: ['find', 'remove'], globals: ['Math'] }
```

`names` reads the script without running it. `tools` has the names of your tools that the script uses, and `globals` all other names that it uses and does not declare itself, both in alphabetical order. Show them to a person who approves the script. Or look in `globals` for names that do not exist here, such as `fetch`, and ask the model for another script. `input`, `undefined`, `NaN` and `Infinity` are left out. An error in the source rejects with the same `ScriptError` as `run`.

**The list is a hint, no security check.** A script can reach a tool without writing its name, as in `eval('rem' + 'ove(1)')` or `globalThis['rem' + 'ove'](1)`, and `names` cannot know that. Check a call when it happens, in the tool.

## Check a script before the first call

```js
await sandbox.check('await fnd(1)', { tools: { find } });
// [{ severity: 'error', kind: 'name', message: "ReferenceError: 'fnd' is not defined", line: 1, column: 7, suggestions: ['find'] }]
await sandbox.run(script, { tools, check: true });
```

`check` reads the source without running it. It gives up to 100 problems in source order. With `check: true`, `run` rejects before starting if it finds an error, with code `check` and the list in `error.problems`. Warnings alone do not stop a run. `await session.check(source)` and `session.run(source, { check: true })` also see declarations of earlier cells. Check only between cells.

| Kind | What to look at |
| --- | --- |
| `syntax` | The first parse error, alone. |
| `name` | An unknown name outside `typeof name`. A warning if globals may be added or a later cell could supply it to a function. |
| `const` | A write to a constant. |
| `await` | A direct tool call discarded, spread, iterated, destructured, interpolated, used in math or comparison, or read like a result. Warning only. |

An error means the check expects a throw if execution gets there and sees no way for the script to catch it or define the name. An empty list is no guarantee: the check does not follow aliases, run generated code or know what arguments a tool accepts.

## Plan first, then apply

**`plan` runs a script without its writes.** Reads are real. Each write goes into a list instead of to your tool, and a person can look at the list before anything happens:

```js
const plan = await sandbox.plan(script, { input, tools });
if (plan.status === 'planned' && await askPerson(plan.writes)) {
    await sandbox.run(script, { input, tools, checkpoint: plan.checkpoint, approve: plan.writes.map(({ id }) => id) });
}
```

**The second run sends only approved writes.** Reads return the answers from the plan. A new write pauses the run. Look in `result.pending` and go on from `result.checkpoint` as before.

A finished plan has `status: 'planned'`, `writes`, `value`, `unhandled` and `checkpoint`. Its value uses made-up answers. Unlike a pause, a plan includes the checkpoint in its JSON. Store it privately. If a read throws `Pause` or the host suspends the plan, you can get `Paused` instead. Call `plan` again with that checkpoint.

In a plan, a write answers `null`. A script that uses the answer needs something better, so give the tool a `preview`, which must not change anything:

```js
const tools = { createIssue: { write: createIssue, preview: ({ title }) => ({ id: 'new', title }) } };
```

A later write that contains the made-up `id` gets the real one when the plan is applied. That is another write than the one in the plan, so the run asks again.

**A script that fails gives no plan**, because its list may be incomplete. `plan` rejects with the same error as `run`, and `error.pending` has the writes up to that point. Correct the script and call `plan` again with `error.checkpoint`.

## Look at each call

```js
await sandbox.run(script, {
    input, tools,
    before: async ({ tool, args, read }) => { if (!read && !await allowed(tool, args)) throw new ToolError('not allowed'); },
    after: ({ tool, args, value, error }) => audit.log(tool, args, error ?? value),
});
```

`before` runs before each call that a tool gets, and the tool waits for its promise. **If it throws a `ToolError`, the tool does not run.** The script can catch the error on a first call. On a retry with a key the run ends with `host` instead: the first request may have gone through. `after` gets the `value` or the `error` of the tool. The script does not wait for `after`, but the next call and the end of the run do. If the script did not await a call and its tool still runs at the end, `after` comes later, and nobody hears of its errors. Both get copies of the arguments. Neither runs for a call that only repeats its recorded answer, or for a write in a plan.

Any other exception in a hook ends the run with the code `host`. A failed `before` leaves earlier requests open. A failed `after` does not lose the answer.

If the run ends while `before` still waits, for example because time is up, the tool never runs. To wait longer than `timeoutMs` for a person, use `approve` or `plan`.

## Notice failures that the script ignored

A script that forgets an `await` can end well even though a tool failed. `result.unhandled` holds a `ScriptError` for each unhandled rejection known at the end, oldest first and at most 100:

```js
const result = await sandbox.run('Promise.reject(new Error("missed")); return 42');
if (result.status === 'done') {
    for (const error of result.unhandled) console.warn(error.message);
}
```

A run drops outstanding calls once it has its value. A cell waits for them. There is no `unhandled` callback.

## Let the model repair its script

A `ScriptError` says what happened, where, and what the script may have meant:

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

**`suggestions` lists what exists where the script used something that does not.** For the script `const page = await search('bolt')` and `return page.results.map(row => row.id)`, a tool that answers `{ items: [] }` gives `page.items`. There are five kinds:

- similar names on the same object: `fs.raed` gives `fs.read`, and `row.userId` gives `row.user_id`
- the way to data of another shape: `page.map` gives `page.items.map` if `page.items` is the list, and `user.name` gives `user[0].name` if `user` is a list
- a missing `await`: `orders.map` gives `(await orders).map` if `orders` is a promise
- all names, if there are at most ten and none is similar: `fs.write` gives `fs.read` and `fs.stat`
- the tools, after a call of a function that does not exist, if there are at most ten

The list is empty if no name is missing, as after `throw`, or if the engine cannot tell what the script read. It never runs a getter or other code of the script to find out. **The names come from the script and from the answers of your tools**, so treat them like `message`: as text that a stranger may have written.

`kind` is the built-in class of the error, such as `TypeError`. If the script threw its own class, it is the one that this extends. It is `ToolError` if a tool failed and nobody caught that, `SyntaxError` if the script cannot be read, and empty if the script threw something else or reached a limit. For a tool that failed, `line` is the place of the call, also if the script awaited it later.

## Run one cell after another

A session keeps its sandbox, so that each piece of code sees what the earlier ones left, as in a notebook:

```js
const session = sandbox.session({ tools: { search } });
await session.run('const users = await search({ team: "east" })', { timeoutMs: 2000 });
console.log((await session.run('users.length')).value);         // 12
await session.run('const users = []; "declared again"');
session.close();
```

**A cell returns `Done` or `Paused`.** Its value is its last expression, or what it returns. A promise is awaited. The value is copied as JSON, and `undefined` stays `undefined`. For a function, a symbol or an object with a `BigInt` in it you get an `Opaque` with its `type` and the `text` that `console.log` would show.

**A later cell may declare any name again**, with `const`, `let`, `var`, `class` or `function`. It may also assign to a `const` of an earlier cell. Functions of earlier cells see the new value.

**A cell that fails leaves the session usable**, with everything it did until then. A `let` or `const` that got no value counts as never declared.

A cell that does not end well takes its waiting callbacks, promise reactions and queued generator requests with it. A promise that lost its only continuation stays pending, and a generator the cell left waiting does not go on. What it passed on through variables and callbacks registered with `FinalizationRegistry` stay.

A cell ends when all its tool calls are answered, so a call without `await` leaves a promise that the next cell can use. If time runs out while a cell only waits for calls that it does not need, `run` still resolves to its value unless a call still waits for room or approval.

One cell runs at a time. `run` rejects while another one does. It takes the options of `sandbox.run` except `input`, `tools` and `seed`, and it rejects in the same way, with suggestions that know the names of earlier cells. `steps` and `maxCalls` count for each cell, `memoryBytes` for the session. Each session has a WebAssembly instance of its own, so call `close()` when you are done.

**A corrected cell can reuse recorded writes.** Check for the record just as you would for a standalone script:

```js
if (!(error instanceof ScriptError) || error.code !== 'script' || !error.checkpoint) throw error;
await session.run(corrected, { checkpoint: error.checkpoint });
```

### Save a session

**For the same version**, take bytes between cells. Opening them runs no script. Use the same tool names in the same order. Limits can go down, not up. For 100 cells that each declared one number from the last, the snapshot took 2,092 bytes and 0.26 ms to save, 1.34 ms to open. Text took 22,968 bytes and 0.25 ms to save, 3.81 ms to replay (Node, medians of 25 runs).

```js
const state = session.snapshot();
const later = sandbox.session({ tools: { search }, state });
```

**In a waiting cell**, use the bytes on the `Paused` result instead. The original session goes on without that cell. In the new one, resume it, drop it with `later.drop()` or close the session before doing anything else.

```js
if (result.status === 'paused' && result.state) {
    const later = sandbox.session({ tools, state: result.state });
    const next = await later.resume({ checkpoint: result.checkpoint, approve: ids });
    later.close();
}
```

Use [the same checkpoint rules as for a paused run](../docs/checkpoint.md#go-on-in-the-middle-of-a-script), including the latest record from `store` if you use one. Keep the bytes and the record where only the host can write.

**For another version**, save text. This is not available after opening bytes or using `store`.

```js
const saved = session.save();                                   // a string
const later = sandbox.session({ tools: { search }, saved });    // in another process, or after an update of hemobyte
```

**The string has the source of all cells, with their calls and answers.** They run again in the new session, but no call goes out and nothing is printed. That takes the time of the cells without their waiting. A call that had no answer never gets one.

`save` throws while a cell runs, and when all this takes more than `checkpointBytes`. `sandbox.session` throws if a cell does not do the same again, for example because a tool is missing or there is less memory. After an update of hemobyte, that can also happen to a cell that was stopped or met a limit. The new limits may be different. `steps` and `maxCalls` count for new cells only.

Treat the string like a checkpoint. It holds all your data, and whoever edits it can forge answers. Such a person can also give an old cell more steps than your limits allow, and then restoring can take hours and nothing stops it.

## Limits

`new Sandbox({ steps: 5e6 })` sets limits for all its runs.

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

`run` takes `timeoutMs`, 5,000 by default, which includes the time spent waiting.

`nativeDepth` bounds calls that need the stack of the JavaScript engine around the sandbox. At 600, a `map` in the callback of a `map` can nest 300 levels, and `sort`, `toJSON` and proxies 200. Beyond that a script gets a `RangeError` that it can catch, as in other engines. Plain recursion is bounded by `stackSlots` instead. Lower `nativeDepth` if your own code calls `run` with little stack left.

`checkpointBytes` bounds the record of the calls, which `memoryBytes` does not count. A run whose record gets longer goes on, but nothing can continue it. If it fails, its error has a `warning` instead of a `checkpoint`.

**BigInt arithmetic and `BigInt(string)`** allow up to 65,536 64-bit words, including the sign. Source literals still have a 16,384-word limit. `Intl`, `toLocaleString()` and the bare `Vm` host interface accept at most 1,048,576 bits of magnitude (16,384 words). To send a larger integer to the host, call `.toString()` in the script and send the digits instead.

**`timeoutMs` and `steps` also end a long call of a built-in function.** The sandbox checks the time at least every 1,024 steps, and a built-in takes a step for each 64 characters, elements or properties that it works on. We ran 298 hostile scripts with values of up to 64 MB. The slowest ended 83 ms after its limit. Long BigInt calculations and conversions check for interruption inside the engine. The host's own conversions cannot be interrupted. If you run scripts from people you do not trust, also use a low `memoryBytes`, and a process or Worker that you can end.

## Keep large IDs exact

JavaScript rounds integers above 9,007,199,254,740,991. A script that looks up the record 9007199254740993 and deletes it would delete 9007199254740992, and nobody would see an error. `exactIntegers` stops that:

```js
const sandbox = new Sandbox({ exactIntegers: true });
await sandbox.run('const { id } = await find("Ann"); await remove(id)', { tools });
// ScriptError: RangeError: unsafe integer: use a decimal string
```

It refuses every number beyond that limit, positive or negative, in the input, in what the script passes to a tool, in a tool's answer and in the result. It is off by default.

**Let large IDs travel as strings.** `response.json()` in your tool has already rounded a number before the sandbox sees it. The sandbox still refuses the rounded number, because it is as large, but it cannot tell you the right one. Strings such as `"9007199254740993"` pass unchanged.

## Run only the code that you were given

```js
const sandbox = new Sandbox({ codeFromStrings: false });
await sandbox.run('return eval(input)', { input: '1 + 1' });
// ScriptError: EvalError: code from strings is not allowed
```

Without the option a script can build more code while it runs. With it, `eval`, `Function`, the constructors of async and generator functions and `ShadowRealm.prototype.evaluate` throw an `EvalError`, however the script gets hold of them. Then the source that you logged or that somebody approved is all that runs. It protects nothing by itself: a script can still call every tool that you give it.

## Run TypeScript

```js
const sandbox = new Sandbox({ typescript: true });
await sandbox.run('const users: User[] = await find<User>(input as string); return users.length', { input: 'Ann', tools });
```

**The sandbox skips the types and runs the rest. It does not check them.** A script with a wrong type runs like the JavaScript that is left without it. Error messages keep the line and column of the source that you passed, and `names` accepts types too. The option is off by default.

Some of TypeScript is code and not a type. The sandbox refuses it with a `SyntaxError` that says what to write instead:

| Refused | Instead |
|---|---|
| `enum Color { Red }` | `const Color = { Red: 'red' }` |
| `namespace A { export const b = 1 }` | An object or a module. A namespace with only types is skipped |
| `constructor(private a: A) {}` | A field, and `this.a = a` in the constructor |
| `<T>value` | `value as T` |
| `import a = require('b')` | `import a from 'b'` |

Decorators on parameters and JSX do not work either. Text that a script passes to `eval` or `Function` has to be JavaScript.

## Build your own sandbox with Vm

`Sandbox` makes choices for you: one async function for each run, tools that answer with promises, limits, records. **`Vm` is the layer below, for a program that has its own.** It is one JavaScript context that you evaluate code in, call functions of, and give functions to:

```js
import { Vm } from 'hemobyte/vm';

const files = new Map([['a.txt', '…']]), deadline = performance.now() + 5000;
const vm = new Vm({ memoryBytes: 64 * 2 ** 20, interrupt: () => performance.now() > deadline });
vm.global.set('readFile', vm.hostFunction('readFile', path => files.get(path)));   // runs while the script waits
const summary = vm.eval('(path, most) => ({ path, start: readFile(path).slice(0, most) })', 'summary.js');
summary.call(undefined, 'a.txt', 80).json();                                       // { path: 'a.txt', start: '…' }
```

**Promises move only when you say so.** `deferred()` makes a promise that you settle later, and `runJobs(most)` runs the queued jobs in slices, so that you can look at the clock in between:

```js
const answer = vm.deferred();
vm.global.set('answer', answer.promise);
const result = vm.eval('answer.then(n => n + 1)');
answer.resolve(41);
while (vm.runJobs(1000)) if (stopped()) break;
result.outcome();                                               // { state: 'fulfilled', value: 42 }
```

**`vm.unhandled()` returns unhandled rejections as `{ reason, cell }`**, oldest first and at most 100. `reason` is a value like `outcome().value`. A BigInt too large for the host is reported as a `Ref` to a `RangeError` in that entry. `cell` is 0 outside a cell or after its number was reused. Large reasons come in smaller batches, so call until you get an empty array. It runs no jobs or script. Each reason it returns counts as handled. A later `catch` still runs. If the call throws while preparing the batch, the whole batch stays for the next call.

**Primitive values cross as they are, and everything else stays inside behind a `Ref`.** A `Ref` has `get`, `set`, `call` and `construct`. `json()` copies plain data and `bytes()` a typed array. An object that you pass in is copied as JSON, a `Uint8Array` as bytes.

**Free each `Ref` that you do not keep.** Every result and every argument of your functions is a new one, and it keeps its object alive until `free()` or until the VM is gone. `using` works too.

An exception of the script arrives as a `GuestError` with its `name`, `message`, `stack` and `value`. What your function throws, the script can catch, and a `GuestError` that passes through your code is the same object again on the other side. When `interrupt` returns `true` or the `steps` run out, you get a `StopError`. No script can catch it, and a function of yours that does cannot keep the script around it alive.

**A host function can answer later without giving the script a promise.** Return `vm.wait()` and the script stands still at the call:

```js
let pending;
vm.global.set('read', vm.hostFunction('read', path => {
    if (!vm.mayWait) throw new TypeError('call read directly');
    pending = readFile(path);
    return vm.wait();
}));
let value = vm.eval('read("notes.txt").length');
while (vm.waiting === 'answer') {
    value = await pending.then(
        text => vm.goOn(() => text),
        error => vm.goOn(() => { throw error; }),
    );
}
```

Ask `vm.mayWait` **before** starting work. In a callback of `map`, for example, it is false. Returning `vm.wait()` then gives the script a `TypeError`, but the host function has already run. The script can catch what the answer function throws too.

**`pause: () => performance.now() > until`** asks for a pause, for example in a loop. When `vm.waiting` is `'pause'`, move the deadline and call `vm.goOn()` without an answer.

Check `vm.waiting` after `eval`, `call`, `runJobs` and `goOn`. The operation that stops at a call or a pause returns `undefined`. `goOn` returns the result of the script or call, or finishes just the interrupted job: call `runJobs` again for the rest. `vm.giveUp()` stops the script like `interrupt`, without running `finally`.

While the script stands still you can save it and collect garbage. `eval`, `evalCell`, `get`, `set`, `call` and `construct` throw until `goOn` or `giveUp`. `Vm.load` restores `waiting` and the steps left.

**While waiting for an answer, but not during a pause, you can settle deferreds and run jobs.** For example, a synchronous function can wait for a promise in its arguments:

```js
let pending;
vm.global.set('twice', vm.hostFunction('twice', promise => {
    if (!vm.mayWait) throw new TypeError('call twice directly');
    pending = promise;
    return vm.wait();
}));
vm.eval('twice((async () => { await null; return 21 })())');
while (pending.outcome().state === 'pending' && vm.runJobs(1)) {}
const answer = pending.outcome();
pending.free();
if (answer.state === 'fulfilled') vm.goOn(() => answer.value * 2);  // 42
else vm.giveUp();
```

`runJobs` still returns whether more jobs wait. These jobs share the steps left and cannot pause or wait again. They can change what the waiting script sees. A stop also ends the waiting script if both belong to the same cell or neither belongs to a cell.

**`save()` gives the whole VM as bytes, and `Vm.load` goes on with it**, also in another process with the same version of hemobyte. Name the `Ref`s that you want back. Your functions do not travel, so `functions` returns each of them by its name:

```js
const state = vm.save({ summary, waiting: answer.promise });
const { vm: next, refs } = Vm.load(state, { functions: name => ({ readFile })[name] });
next.deferred(refs.waiting).resolve(41);                        // settles a promise from before
refs.summary.call(undefined, 'a.txt', 80);
```

`Vm.load` takes the options of a new `Vm` and throws a `StateError` for a state that is damaged, too large or from another version. A hash finds damage, but no forgery, so load only what your own code has stored.

**To prepare a template**, save after your common setup, before attaching permissions or data for any one run. Pass a `seed` on each load to start a new run instead of continuing the old one:

```js
const base = new Vm();
const start = base.eval('Object.freeze(Array.prototype); (input) => input.map(x => x * 2)');
const template = base.save({ start });
base.free();

const { vm, refs } = Vm.load(template, { seed: 42, steps: 100_000 });
try { console.log(refs.start.call(undefined, [3, 7]).json()); } finally { vm.free(); }
```

Each load has its own heap, host functions, clock, time zone and interrupt. With `seed` (including zero), `Math.random` starts from that seed, `performance.now()` counts from the first script or call and the new limits apply. Without `seed`, the random sequence and elapsed clock continue and limits can only decrease. Neither mode rewrites values already computed by the setup, including dates, random numbers and closed-over data.

A template must have no paused script, queued jobs, unhandled rejections, pending host tickets or running cells. Use the same `webGlobals`, `typescript`, `codeFromStrings` and Intl setting as at setup. A mismatch throws `StateError` with reason `limits` before `functions` runs. All saved globals, including the presence or absence of `console`, stay as they were.

| Option of `Vm` | |
|---|---|
| `steps`, `memoryBytes`, `stackSlots`, `nativeDepth` | As for `Sandbox`. Each new script or call gets all `steps`, 10¹² by default. `goOn` adds none |
| `interrupt` | Asked every 1,024 steps. A turn of an empty loop is one step, and some built-ins take many at once, such as `repeat` for a long text. `true` stops the script |
| `pause` | Asked like `interrupt`. While it says yes, the script pauses at the first place it can |
| `now`, `seed`, `timeZone` | The clock, the numbers of `Math.random` and the zone of `Date`, `Intl` and `Temporal`. `Date.now`, a new seed and `'UTC'` by default |
| `log` | Gets what the script prints. Without it there is no `console` |
| `codeFromStrings`, `typescript`, `webGlobals` | As for `Sandbox` |

A `Vm` has a WebAssembly instance of its own, 1.2 MB of memory. It has no time limit, tools, checkpoints or repair hints.

**To load the modules yourself**, import `hemobyte/core`. It exports both APIs and reads no files. Give `Vm`, `Vm.load` and `Sandbox` the modules of the same build. Both loaders must return a compiled module synchronously, while the script waits. The packaged entries take only a boolean for `intl` and reject `module` and `extras`. In a single-file executable of Bun, for example:

```js
import { readFileSync } from 'node:fs';
import engine from 'hemobyte/hemobyte.wasm' with { type: 'file' };
import more from 'hemobyte/extras.wasm' with { type: 'file' };
import tables from 'hemobyte/intl.wasm' with { type: 'file' };
import { Vm } from 'hemobyte/core';

const load = file => new WebAssembly.Module(readFileSync(file));
let extras, intl;
const vm = new Vm({ module: load(engine), extras: () => extras ??= load(more), intl: () => intl ??= load(tables) });
```

**`extras.wasm` starts on first use.** It handles saving and loading states, type syntax, classes, decorators, generators, BigInt, typed arrays, ShadowRealm, weak references, iterator zip and parts of module loading and regular expressions. It also holds uncommon Unicode decompositions, the rule for Greek final sigma and most script and binary properties. Normalizing Latin accents or matching `\p{L}` needs only the engine.

With `webGlobals: true`, using `URL`, `URLSearchParams`, `TextEncoder`, `TextDecoder` or `structuredClone` also starts `extras.wasm`. Looking up or freezing those globals does not.

The host loads `extras.wasm` before `names`, `check`, a run with `check: true`, and the VM operations `variables`, `variable`, `takeOut`, `putBack`, `reaches`, `holds` and `goOn`. A failed load leaves a waiting VM ready to retry `goOn`. Ordinary runs and cells need none of this code.

`extras.wasm` works without `intl.wasm`. Restoring a state made with the full Intl image needs all three modules. A build that is not split needs neither loader.

If loading fails while saving state, a pause can still have its checkpoint, but no `state`. If loading fails before `resume`, no tool runs. A failed load before `Vm.save` leaves the VM usable.

## Several cells in one Vm

A cell is a strict script with `await` and `return` whose top-level names stay. While it waits, another cell can use those names but not declare them again. Only the cell and the functions it makes see its `bindings`.

```js
const vm = new Vm(), gate = vm.deferred();
const a = vm.evalCell('let total = 0; await start; total += 2', { bindings: { start: gate.promise } });
const b = vm.evalCell('await start; total += 40', { bindings: { start: gate.promise } });
vm.cells;                       // [1, 2]
gate.resolve();
vm.runJobs();
a.promise.outcome().value;      // 2
b.promise.outcome().value;      // 42
```

All cells share memory and one queue of jobs. Steps are per operation. A halt ends only the cell whose code was running. Outside a cell it ends the work of all code without a cell and leaves the cells alone. `vm.currentCell` gives its number, or 0 outside a cell. `vm.dropCell(a.cell)` gives up a waiting cell and leaves its promise pending. A new cell can reuse the number.

If the script stands still, `evalCell` gives the number but `promise` is `undefined`. The last `goOn` returns the promise. You cannot start a cell while a script stands still, or start or drop one inside a host function.

## Keep long strings of idle variables elsewhere

Do one thing at a time between cells: no other cell, save or trim during either operation. Save a copy of the name-to-key map with each VM. Never overwrite a text or delete it while a live or saved VM names its key. The store must preserve all UTF-16 units and throw on a missing value.

```js
async function trim(vm, store, keys) {
    const live = vm.reaches();
    for (const { name, length, out, global } of vm.variables()) {
        if (out || length < 16384 || live === true || live.includes(name)) continue;
        const value = vm.variable(name, global), key = crypto.randomUUID();
        await store.set(key, value);
        if (vm.takeOut(name, value, global)) keys.set((global ? 'g:' : 'l:') + name, key);
    }
}
async function start(vm, store, keys, source) {
    const live = vm.reaches(source);
    const needed = vm.variables().filter(v => v.out && (live === true || live.includes(v.name)));
    const values = await Promise.all(needed.map(v => store.get(keys.get((v.global ? 'g:' : 'l:') + v.name))));
    needed.forEach(({ name, global }, i) => vm.putBack(name, values[i], global));
    return vm.evalCell(source);
}
```

`global: true` marks a writable, configurable own data property of `globalThis`. It keeps its place as an accessor while out. A lexical string can have the same name: store them separately, but restore both if `reaches` lists that name. The forecast can miss dynamically generated code or modules loaded later. Reading or assigning a missing string throws `ReferenceError: 'pages' is not in memory. Name it in the script, so that it is loaded before the script starts.`

## Names from browsers and Node

`webGlobals: true` adds `structuredClone`, `queueMicrotask`, `atob`, `btoa`, `performance.now()` and `DOMException` without its old constants such as `ABORT_ERR`, for `Sandbox` and `Vm`. `performance.now()` follows the clock of the script, which stands still in a `Sandbox` between answers of tools. They are off by default, because they are not part of ECMAScript.

`structuredClone` copies cycles and shared references. It does not share buffers or support `transfer`.

`URL` and `URLSearchParams` share a live query, even across `save` and `load`. Host names must be ASCII. Use an `xn--` name for an international domain; the VM does not convert it for you. Paths, queries and fragments can contain Unicode.

`TextEncoder` and `TextDecoder` handle UTF-8 only. With `stream: true`, a decoder keeps an incomplete character across calls, even across `save` and `load`.

`crypto.randomUUID()` draws from the same sequence as `Math.random()`. Replaying a script from its checkpoint gives the same IDs. **These IDs are predictable. Never use them as secrets.** There is no `crypto.getRandomValues`.

## Languages, time zones and currencies

**`Intl`, `Temporal` and the locale methods load automatically.** `(1234.5).toLocaleString('de', { style: 'currency', currency: 'EUR' })` gives `1.234,50 €`. Coverage varies by API: `Intl.DisplayNames` has English and French names. For example, a region lookup for `DE` in Polish can return the code `DE` instead of `Niemcy`.

**Their code and tables are in `intl.wasm`, which starts when a script first needs it.** The engine loads the module at the moment of the first use, so `eval('In' + 'tl')` works too. A run of a `Sandbox` whose source contains the word `Intl` or `Temporal` loads it at the start. In a `Vm`, only a call does: `typeof Intl` or freezing all built-ins does not. `toLocaleString` needs it even without arguments. `localeCompare` does without it for ASCII text if it gets neither a locale nor options. Once loaded, the module serves all later runs of the instance.

| | without it | with it |
|---|---:|---:|
| memory of one WebAssembly instance | 1.2 MB | 10.6 MB |
| first run of a Node process, with loading | 29 ms | 55 ms |
| download, with gzip | 1.3 MB | 3.6 MB |

Node opens the files at the start, but reads `extras.wasm` and `intl.wasm` only on first use. V8 keeps a copy of each compiled module once per process. **The first use counts against the `timeoutMs` of its run.**

**In Node, a missing file throws from `new Sandbox`**, before any script runs. If a module cannot load in the middle of a script, the WebAssembly instance is lost. The script cannot catch the failure. Other runs in that instance fail too, and the next run gets a new instance.

**The error has no checkpoint. Only a `store` can keep the record.** The run waits for outstanding store work before rejecting with an `Error` whose `cause` says why the module failed. A write may have happened even if its receipt is missing. Check with the tool before retrying; never simply repeat the write.

### Without Intl

**`intl: false` does without `intl.wasm`**, in `Sandbox` and `Vm`. A script then finds no `Intl` and no `Temporal`, so it can test for them. The locale methods of numbers and dates throw a `TypeError` that says why, and so do `localeCompare`, `toLocaleUpperCase` and `toLocaleLowerCase` with a locale. Without a locale and options, `localeCompare` still sorts ASCII text as before. It can throw for other text. With `hemobyte/core` you need not ship `intl.wasm` at all:

```js
import engine from 'hemobyte/hemobyte.wasm';
import extras from 'hemobyte/extras.wasm';
import { Sandbox } from 'hemobyte/core';

const sandbox = new Sandbox({ module: engine, extras: () => extras, intl: false });
```

## In a Worker

**Set `steps`.** The clock of a deployed Worker stands still while code runs, so `timeoutMs` cannot end a loop there. It still ends a script that waits. The local runtime takes about 7 ms per million steps on our machine. Keep the limit well below the [CPU time](https://developers.cloudflare.com/workers/platform/limits/) of your plan, because Cloudflare ends the whole request there.

An isolate has 128 MB for everything. The engine takes about 1.2 MB of it, and with `Intl` 11 MB. V8 also keeps all three compiled modules from the start, whether a script uses them or not. Memory that a WebAssembly instance took never goes back to the system. The sandbox therefore starts a new instance when an idle one has more than `keepBytes`, by default 64 MiB. Lower that and `memoryBytes` if you need the room yourself.

**On the Free plan, warm the sandbox up outside of `fetch`.** A request has [10 ms of CPU time](https://developers.cloudflare.com/workers/platform/limits/#cpu-time) there, and Cloudflare only tolerates it if a Worker goes over that now and then. The first run of an isolate takes 20 ms, because V8 compiles the engine as it goes. The first use of `Intl` takes another 14 ms, although `intl.wasm` is compiled already. Code outside of `fetch` has one second instead:

```js
const sandbox = new Sandbox();
await sandbox.run('return (1).toLocaleString()');       // 'return 1' if your scripts need no Intl
```

Cloudflare allows no timers and no network calls out there. This script needs neither, but one that waits for a tool would fail, because its time limit is a timer.

After this, the first run in a request took 2.5 ms, and the first price in German 5 ms. We measured all of this in Cloudflare's local runtime, not in a deployed Worker.

Your upload contains three modules, 13.0 MB together, or 3.5 MB [without Intl](#without-intl). Cloudflare allows 64 MiB on every plan, measured before compression.

## What is missing

There is no `fetch`, `setTimeout` or `Buffer`. Give the script a tool instead, or a function of the host in a `Vm`.

## Compared with quickjs-emscripten

**Scripts take 0.3 to 0.6 of the time and get `Intl` and `Temporal`, which quickjs-emscripten lacks. The download is 18 times as large, and a waiting run takes 1.6 times the memory.** Each row runs a script in a fresh sandbox with four tools, a time limit and a memory limit, and reads its result. Medians in Node 26 on one machine, with quickjs-emscripten 0.32.0:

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

## Build and test

These commands are for contributors working in the [wasm directory](https://github.com/Mvrxel/hemobyte/tree/main/wasm). All three modules are already included in the npm tarball.

```sh
npm install
npm run build      # needs Blood, clang-19, wasm-ld-19, binaryen and Python 3
npm test           # the same cases in Node and in Cloudflare's local runtime
npm run locales    # 29,000 lines of dates, numbers and names against ../build/hemobyte
npm run compare    # the table above
npm pack           # a tarball to install elsewhere
```

For a build that records Blood source locations in `__blood_last_trap_ptr`, run `KEEP_TRAP_LOCATIONS=1 npm run build`. The default build keeps the checks and trap codes but omits those locations.

[wasm_split.py](https://github.com/Mvrxel/hemobyte/blob/main/tools/wasm_split.py) splits the linked engine into three modules. It moves the functions and tables needed only by `intl.wasm` or `extras.wasm` and leaves every address as it is.

If the WebAssembly instance itself fails, the runs that share it reject with an `Error`, and the next run gets a new instance. The tests try to cause that with deep recursion, deeply nested source and full memory. They only manage it when your own code calls `run` with almost no stack left.

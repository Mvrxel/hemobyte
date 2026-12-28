# Migrate from 0.2.0 to 0.3.0

**0.3.0 breaks code written for 0.2.0, and there is no compatibility mode.** `npm update` stays on 0.2.x for `^0.2.0`. After the changes below, run `npm install hemobyte@^0.3.0`. pip installs 0.3.0 for `>=0.2`, so write `hemobyte>=0.2,<0.3` until you have made them.

To let a coding agent do it, give it the [migrating-hemobyte skill](https://hemobyte.dev/migrate.md).

The engine, the C library, the Blood package and the command line program work as before. Only the npm package and the Python package change.

## Look for these first: they fail without an error

`run` used to resolve to the script's value. It now resolves to a result that holds the value. JavaScript cannot tell you about these places, so search for every `.run(` and `.resume(`, also on sessions.

| 0.2.0 code | What it does in 0.3.0 | Write |
| --- | --- | --- |
| `const rows = await box.run(script)` | `rows` is `{ status, value, unhandled }`, so `rows.length` is `undefined` | `const { value: rows } = await box.run(script)` |
| `if (await box.run(script))` | always true | `if ((await box.run(script)).value)` |
| `Response.json(await box.run(script))` | sends the whole result, not the value | `Response.json((await box.run(script)).value)` |
| `catch (error) { if (error.code === 'paused') … }` | never runs. The pause is a result, and nobody saves its checkpoint | `if (result.status === 'paused') …` |

These places do fail loudly: reading `value` of a paused result, a result in a calculation or a template string, and in Python a result as a condition. TypeScript reports the rest, because `value` is `unknown`.

In Python, `box.run(script, tools)` now takes `tools` for the `input`. It raises a `TypeError` if the dictionary holds a function or a `Tool`. An empty dictionary looks like an ordinary input.

## Tools

The key says what a tool does. Old forms throw a `TypeError` that names the tool.

| 0.2.0 | 0.3.0 | Python 0.3.0 |
| --- | --- | --- |
| `{ read: true, run: fn }` | `{ read: fn }` | `Tool(read=fn)` |
| `{ run: fn, approve: true }` | `{ write: fn, approve: true }` | `Tool(write=fn, approve=True)` |
| `{ run: fn, read: args => … }` | `{ write: fn, readWhen: args => … }` | `Tool(write=fn, read_when=…)` |
| `fn` | `fn`, still a write that goes out at once | `fn` |
| `{ idempotent }`, `{ start, wait, cancel }` | the same | the same names |

Give the tools to `new Sandbox({ tools })`. **Tools that you pass to one `run` replace the whole set for that run**, so 0.2.0 code that passes `tools` each time stays correct. `tools: {}` gives the script none. Other runs at the same time keep their own.

## Pauses and results

```js
// 0.2.0
try {
    return await sandbox.run(script, { input, tools });
} catch (error) {
    if (!(error instanceof ScriptError) || error.code !== 'paused') throw error;
    await db.put(id, error.checkpoint);
}

// 0.3.0
const result = await sandbox.run(script, { input, tools });
if (result.status === 'done') return result.value;
await db.put(id, result.checkpoint);
```

- `pending`, `checkpoint` and `state` move from the error to the paused result. `resume` and the cells of a session return the same two results.
- `plan` returns `status: 'planned'`, or a paused result if a tool that reads throws `Pause`.
- The `unhandled` option is gone. Read the list `result.unhandled` of a `done` result.
- Python has `Pause` now, and `error.facts` became `error.made`, `error.tried` and `error.hint`.

## Checkpoints

**A `checkpoint` that is missing or empty is now an error.** In 0.2.0, `checkpoint: undefined` started a new run. With a `store`, `error.checkpoint` is always `undefined`, so passing it on sent a finished refund a second time. Leave the option out for a new run, and read the record from your store for any other.

This cannot protect you from using one good record twice. Take it out of your database in the same step that reads it, and let one process continue a run at a time.

**Checkpoints of 0.2.0 work in 0.3.0**, so approvals that people still owe you survive the update. A saved `state` and the bytes of `session.snapshot()` do not: `resume` throws a `StateError` with the reason `engine`. Go on from the checkpoint with `run(script, { input, checkpoint })`, and move a session with `save()`.

## Imports

| 0.2.0 | 0.3.0 |
| --- | --- |
| `import { Vm, Ref, GuestError, StopError } from 'hemobyte'` | `from 'hemobyte/vm'` |
| `new Sandbox({ module, extras, intl: () => … })` | the same, with `Sandbox` from `'hemobyte/core'` |
| `new Sandbox({ intl: false })` | the same |

In Python, `store` and `log` must finish before they return. An `async def` is refused, because nobody ever waited for it. `Sandbox` takes the path of a library as `library=`, and `check`, `names`, `resume` and `session` take `tools=` by name.

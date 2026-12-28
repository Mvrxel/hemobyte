---
name: resuming-hemobyte
description: Asks a person before a hemobyte script writes, continues a paused run, and repairs a failed script without repeating its writes. Use for hemobyte approvals, checkpoints, stores, paused results, unknown_write or different_write. Not for general job retries.
---

# Approve, continue and repair hemobyte runs

**If a write may have happened, find the latest record before you run any code again.** Leaving out `checkpoint` starts a new run, which makes every write once more.

## Ask first, then go on

A tool with `approve: true` stops the script before the write. After the approval the script goes on where it stopped, so the number of reads stays at 2. To try it, run `npm install hemobyte@^0.3.0` in an empty directory with Node 22 or later, save this as `comment.mjs` and run `node comment.mjs`. The comments go into an array, so the example approves the call itself.

```js
import { Sandbox } from "hemobyte"

const ci = { main: { login: "passed", cart: "passed" }, pr: { login: "passed", cart: "failed" } }
const comments = []
let reads = 0
const sandbox = new Sandbox({
  tools: {
    getResults: { read: branch => (reads++, ci[branch]) },
    comment: { write: text => ({ id: comments.push(text) }), approve: true },
  },
})
const script = `
  const [main, pr] = await Promise.all([getResults("main"), getResults("pr")])
  const broken = Object.keys(pr).filter(test => pr[test] === "failed" && main[test] === "passed")
  return await comment("New regressions: " + broken.join(", "))
`
const paused = await sandbox.run(script)
const [call] = paused.pending
console.log(`${call.tool}(${call.args}) waits. Reads: ${reads}, comments: ${comments.length}`)

// A person agrees to exactly this call.
const { value } = await sandbox.resume(paused.state, { checkpoint: paused.checkpoint, approve: [call.id] })
console.log(`Comment ${value.id} sent. Reads: ${reads}, comments: ${comments.length}`)
```

```text
comment(New regressions: cart) waits. Reads: 2, comments: 0
Comment 1 sent. Reads: 2, comments: 1
```

In an app, ask a person before that `resume`:

1. Check the arguments in `pending`. The tool has not looked at them yet.
2. Show the person the tool and its exact arguments. Never approve for them.
3. Pass the ids they agreed to in `approve`, and refuse the others with `answers: { [call.id]: { error: 'Not approved' } }`. The refused tool is not called, and the call throws in the script. If the script does not catch it, the run ends with a `ScriptError`. Report that as a refusal; do not repair the script and try again.
4. The next result can be `paused` again. Repeat until it is `done`.

To see all writes at once, call `sandbox.plan(script)`. Reads run, and writes only go into `plan.writes`. Then run the script with `checkpoint: plan.checkpoint` and the approved ids.

## Choose how to continue

- **The same script, waiting:** `sandbox.resume(result.state, { checkpoint, approve })`. It needs the same version of hemobyte and the same tool names in the same order. In Python: `await box.resume(result.state, checkpoint=…, approve=[…])`.
- **A corrected script, another version, or no `state`:** `sandbox.run(script, { input, checkpoint, approve })`. It starts at line 1, and recorded writes return their answers. Keep the `input` and make every earlier write again with the same arguments.

After a failure the record is `error.checkpoint`. With a `store`, results and errors carry none: read it from the store.

## Keep the record

- **Use a record once.** Two runs from the same record and approval both send the write. Take it out of the database in the same step that reads it, and let one process continue a run at a time.
- Save the user and tenant beside it, and check them before you go on.
- Keep it where only the host can write, and never show it to a model. An edited record can forge approvals.
- To survive a crash, pass a `store` that saves each piece before it returns. If the service remembers keys, write the tool as `{ idempotent: (key, ...args) => … }`.

## Act on what you see

- `script`: correct the script and run it with the checkpoint.
- `paused` with nothing in `pending`: a tool threw `Pause` because it has no answer yet. Continue once it has one.
- `unknown_write`, or the reason `unknown` in `pending`: the write went out and its answer was lost. Look it up in the service. If it happened, pass `answers: { [call.id]: { value: receipt } }`. Approving would send it again. If you cannot tell, leave it and ask.
- Reason `running`: a tool with a key has no answer yet. Run again from the record. The retry sends the same key.
- `different_write`: the script changed or dropped a write that was made. Compare `error.made` with `error.tried` and put it back.
- `StateError`: nothing of the script ran. Use `run` with the latest checkpoint.
- A `TypeError` about `checkpoint`, `checkpoint_limit`, or no record at all: find out which writes were made, and ask the person before a new run.

[All rules](https://hemobyte.dev/docs/checkpoint/)

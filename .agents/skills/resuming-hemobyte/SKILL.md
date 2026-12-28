---
name: resuming-hemobyte
description: Asks a person before a hemobyte script writes, continues a paused run, and repairs a failed script without repeating its writes. Use for hemobyte approvals, checkpoints, paused results, unknown_write or different_write. Not for general job retries.
---

# Approve, continue and repair hemobyte runs

**If a write may have happened, find the latest record before you run any code again.** Leaving out `checkpoint` starts a new run, which makes every write once more.

## Ask first, then go on

A tool with `approve: true` stops the script before the write. This example compares CI results and wants to post a comment. After the approval it goes on where it stopped: the number of reads stays at 2. In an empty directory with Node 22 or later, run `npm install hemobyte@^0.3.0`, save it as `comment.mjs` and run `node comment.mjs`. Its comments go into an array, so it approves the call itself.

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
3. Pass the ids they agreed to in `approve`. Refuse the others with `answers: { [call.id]: { error: 'Not approved' } }`. The refused tool is not called, and the call throws in the script. If the script does not catch that, the run ends with a `ScriptError` with the message `Error: Not approved`. Report it as a refusal; do not repair the script and try again.
4. The next result can be `paused` again. Repeat until it is `done`.

To see all writes of a script at once, call `sandbox.plan(script)`. Reads run, writes only go into `plan.writes`. Then run the script with `checkpoint: plan.checkpoint` and the approved ids.

## Choose how to continue

- **The same script, waiting:** `sandbox.resume(result.state, { checkpoint, approve })`. It goes on in the middle. It needs the same version of hemobyte and the same tool names in the same order. In Python: `await box.resume(result.state, checkpoint=…, approve=[…])`.
- **A corrected script, another version, or no `state`:** `sandbox.run(script, { input, checkpoint, approve })`. It starts at line 1. Recorded writes return their answers, and reads made before the same writes do too. Keep the `input` and every write that was made, with the same arguments and in the same number.

After a failure the record is `error.checkpoint`. With a `store`, results and errors carry none: read it from the store.

**Use a record once.** Two runs from the same record and approval both send the write. Take it out of storage in the same step that reads it, let one process continue a run at a time, and save the user and tenant beside it. Keep records where only the host can write, and do not show them to a model.

## Act on what you see

- `script`: the script failed. Correct it and run it with the checkpoint.
- `paused` with nothing in `pending`: a tool threw `Pause` because it has no answer yet. Continue once it has one.
- `unknown_write`, or a pending call with the reason `unknown`: the write went out and its answer was lost. Look it up in the service. If it happened, pass `answers: { [call.id]: { value: receipt } }`. Approving would send it again. If you cannot tell, leave it and ask.
- Reason `running`: a tool with a key has no answer yet. Run again from the record. The retry sends the same key.
- `different_write`: the script changed or dropped a write that was made. Compare `error.made` with `error.tried` and put it back.
- `StateError`: nothing of the script ran. Use `run` with the latest checkpoint.
- A `TypeError` about `checkpoint`, `checkpoint_limit`, or no record at all: find out which writes were made, and ask the person before a new run.

To survive a crash, pass a `store` that saves each piece before it returns. If the service remembers keys, write the tool as `{ idempotent: (key, ...args) => … }`. All rules: [replay](https://hemobyte.dev/docs/checkpoint/), [a walk through an approval](https://hemobyte.dev/docs/approvals/).

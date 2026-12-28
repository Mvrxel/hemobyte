# Approve a write and go on

A script compares the CI results of a pull request with those of `main` and wants to post a comment. You see the comment before it goes out. After that the script goes on without reading the results again, and even a mistake in its last line does not post the comment twice.

With [Node 22+](quickstart.md#node-and-typescript), run `npm install hemobyte`. Save the three blocks in order as `approve.mjs` in the same directory and run `node approve.mjs`. CI and the comments are stand-ins in memory.

## Stop before the write

```js
import { Sandbox, ScriptError } from 'hemobyte';

const ci = {
    main: { login: 'passed', cart: 'passed', export: 'failed' },
    pr: { login: 'passed', cart: 'failed', export: 'failed' },
};
const comments = [];
let reads = 0;
const sandbox = new Sandbox({ tools: {
    getResults: { read: branch => (reads++, ci[branch]) },
    comment: { write: text => ({ id: comments.push(text) }), approve: true },
} });
const compare = `
    const [main, pr] = await Promise.all([getResults('main'), getResults('pr')]);
    const broken = Object.keys(pr).filter(test => pr[test] === 'failed' && main[test] === 'passed');
    const sent = await comment('New regressions: ' + broken.join(', '));
`;
const script = compare + 'return sent.uid.toString()';   // a mistake: the field is called id
const paused = await sandbox.run(script);
const [call] = paused.pending;
console.log(paused.status, call.tool, call.args, { reads, comments: comments.length });
```

`run` returns as soon as nothing but the comment is left to wait for. `paused.pending` has the exact arguments. Show them to the person who decides. Check them first: the tool has not looked at them yet.

## Go on where it stopped

```js
let checkpoint;
try {
    await sandbox.resume(paused.state, { checkpoint: paused.checkpoint, approve: [call.id] });
} catch (error) {
    if (!(error instanceof ScriptError) || error.code !== 'script') throw error;
    console.log(error.kind, { reads, comments: comments.length });
    checkpoint = error.checkpoint;
}
```

`resume` continues in the middle of the script, also in another process with the same version of hemobyte. The comment goes out once. Then the script stops at its mistake.

An approval is good for this call with these arguments. Any other write pauses the run again. To refuse, pass `answers: { [call.id]: { error: 'Not approved' } }` instead of `approve`. The call then throws in the script. If the script does not catch it, the run ends with a `ScriptError`, and the tool is never called.

## Fix the script

```js
const fixed = compare + 'return sent.id';
const { value } = await sandbox.run(fixed, { checkpoint });
console.log(value, { reads, comments: comments.length });
```

```text
paused comment [ 'New regressions: cart' ] { reads: 2, comments: 0 }
TypeError { reads: 2, comments: 1 }
1 { reads: 2, comments: 1 }
```

**The corrected script starts at the top, but the two reads and the comment return their recorded answers.** Use `run` with a checkpoint for a script that changed, after an update of hemobyte, or when a paused result has no `state`.

If `checkpoint` were missing, `run` would throw a `TypeError` before the script starts. It never takes a lost record for a new run.

## Before you use it for real

- **Take the record out of your database in the same step that reads it, and let one process continue a run at a time.** Two runs from the same record and approval both send the write.
- To survive a crash, pass a `store` that saves each piece of the record before it returns. Results and errors then carry no checkpoint. Read it from your store.
- Keep the checkpoint and the state where only your host can write. They hold private data and can authorize calls.
- If the service remembers keys, use `{ idempotent: (key, text) => … }`. A retry after a crash then sends the same key.

| What happened | What the host should do |
| --- | --- |
| No record, for example after exceeding 8 MiB | Stop. Check which writes were made before you start a new run. |
| `unknown_write` | Find out whether the service did it, then answer the pending call. |
| `different_write` | Compare the new arguments with the write that was made. Changing the script cannot undo it. |

[Read the full replay rules](checkpoint.md).

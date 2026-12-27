---
name: resuming-hemobyte
description: Plans and approves hemobyte tool calls and repairs scripts without repeating completed writes. Use for hemobyte checkpoints, paused runs, missing receipts, unknown_write or different_write, not general job retries.
---

# Approve and resume hemobyte runs

**If a write may have happened, recover the latest record before running any code again.** An absent checkpoint starts a fresh run. The checkpoint from the plan predates the write. After a failure, use the failed run's `error.checkpoint` or the host's durable record. If neither exists, check the provider's records before deciding what to do.

## Decide in the host

1. For a new operation, call `box.plan(script, { tools, input })`. Reads run for real. Writes go into `plan.writes` and return `null` unless the tool has a side-effect-free `preview`. If the script needs a generated ID, preview the shape of the result. A real ID can change the next call.
2. Show the person the target, tool and exact arguments of each proposed write. Pass only the IDs they approved to `box.run(script, { tools, input, checkpoint: plan.checkpoint, approve: [call.id] })`. A new or changed proposal pauses for a fresh decision. Recheck `box.pending(checkpoint)` after each attempt.
3. Keep plans, approvals and checkpoints in trusted host storage. They include private data and can authorize calls. Send the model only the source and sanitized diagnostics needed to fix it. Never ask it to supply or edit a checkpoint.

In Python use `await box.plan(script, tools, input)` and `await box.run(script, tools, input, checkpoint=plan.checkpoint, approve=[call['id']])`. Calls in `plan.writes` and `box.pending(checkpoint)` are dictionaries.

## Choose the next action from the evidence

- `script` after a write: fix the source and run from the failed run's checkpoint with the same input and tools. Execution starts at line one. Preserve the completed calls, arguments, order and count. A second identical call is a separate write.
- `paused`: inspect pending calls. `reason: 'approval'` needs a decision. An empty list can mean a tool paused before doing anything. Resume that call when the tool is ready.
- `unknown_write` or `reason: 'unknown'`: the provider may have committed a write even though its reply was lost. Look it up by the host's operation ID. If confirmed, supply the actual result via `answers: { [call.id]: { value: receipt } }` with the checkpoint. Approving the call would send it again. Leave unresolved outcomes pending.
- `reason: 'running'`: a tool with a key (`idempotent`, or `start` and `wait`) has no answer yet. Run again from the record. The retry sends the same key, or only waits for the recorded job. Do not approve it.
- `different_write`: compare the attempted call with completed writes (`error.made` and `error.tried` in JS, `error.facts` in Python). Restore the original calls. `skip` cannot undo a write.
- `checkpoint_limit`, a missing record or a failed restore: reconcile with the provider. Do not fall back to a fresh run.

Throw `ToolError` only when the tool definitely had no effect. A later run can retry it. Let an ambiguous failure propagate as a host exception. For crash recovery, persist each `store` chunk in order before acknowledging it. With `store`, reconstruct the record from storage, not the error. If the provider takes idempotency keys, use `{ idempotent: (key, ...args) => ... }` so that a retry sends the same key.

## Test the repair without an external service

With `npm install hemobyte` on Node 22+, save this as `checkpoint.mjs` and run `node checkpoint.mjs`. The approval below applies only to this in-memory mock. Check the host's call count after planning, failure and repair: **0 → 1 → 1**.

```js
import assert from 'node:assert/strict';
import { Sandbox, ScriptError } from 'hemobyte';

const box = new Sandbox({ steps: 100_000, maxCalls: 1, exactIntegers: true });
const created = [];
const tools = { openIssue: title => ({ number: created.push(title) }) };
const write = 'const issue = await openIssue("Fix the broken link");';
const plan = await box.plan(write, { tools });
assert.equal(created.length, 0);
assert.equal(plan.writes.length, 1);
const [call] = plan.writes;
assert.equal(call.tool, 'openIssue');
assert.deepEqual(call.args, ['Fix the broken link']);

let checkpoint;
try {
    await box.run(write + 'return issue.nubmer.toString()', {
        tools, checkpoint: plan.checkpoint, approve: [call.id],
    });
} catch (error) {
    if (!(error instanceof ScriptError) || error.code !== 'script' || !error.checkpoint) throw error;
    assert.equal(error.kind, 'TypeError');
    checkpoint = error.checkpoint;
}
assert.ok(checkpoint);
assert.equal(created.length, 1);
const number = await box.run(write + 'return issue.number.toString()', { tools, checkpoint });
assert.equal(number, '1');
assert.deepEqual(created, ['Fix the broken link']);
console.log('Issue #1. Calls after plan, failure and repair: 0, 1, 1.');
```

For a real integration, test that an unapproved call stays pending and that changing a completed write stops before a second dispatch. See the [replay rules](https://hemobyte.dev/docs/checkpoint/) for interleaved reads, failed calls and multiple writes.

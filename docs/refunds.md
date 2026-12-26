# Approve a refund

Suppose an agent gets the refund right but prints the wrong receipt. You want to fix the receipt without paying twice. This example uses the real engine and a mock bank. The counter lives in the host, outside the script.

With [Node 22+](quickstart.md#node-and-typescript), run `npm install hemobyte`. Save the three blocks in order as `refund.mjs` in the same directory. Run them together with `node refund.mjs`.

## Preview the write

```js
import { Sandbox, ScriptError } from 'hemobyte';

const box = new Sandbox();
let payments = 0;
const tools = {
    refund: order => ({ order, receipt: ++payments }),
};
const pay = 'const result = await refund({ id: 17, cents: 500 });\n';
const plan = await box.plan(pay, { tools });
console.log(plan.writes[0].args, payments); // [{ id: 17, cents: 500 }], 0
```

`plan` runs real reads. It records writes and returns `null` in their place unless a tool supplies a preview. Only mark a tool `read: true` if calling it cannot change anything.

## Approve one call

In an app, show the tool name, order and amount to the person making the decision. Here the decision is fixed: approve only this one $5 refund. The agent's reporting line has a typo.

```js
const [write] = plan.writes;
const [order] = write.args;
if (write.tool !== 'refund' || order.id !== 17 || order.cents !== 500) {
    throw new Error('Unexpected refund');
}
let record;
try {
    await box.run(pay + 'return result.reciept.toString()', {
        tools, checkpoint: plan.checkpoint, approve: [write.id],
    });
} catch (error) {
    if (!(error instanceof ScriptError) || error.code !== 'script' || !error.checkpoint) throw error;
    record = error.checkpoint;
    console.log(error.kind, payments); // TypeError 1
}
```

An approval belongs to this call with these arguments. Another write will pause the run for a new decision. Keep the plan and checkpoint in the host: they contain private answers and can authorize calls.

## Correct the receipt

```js
if (!record) throw new Error('No checkpoint to resume');
const receipt = await box.run(pay + 'return result.receipt.toString()', {
    tools, checkpoint: record,
});
console.log(receipt, payments); // 1 1
```

The corrected script starts from the top. The recorded answer supplies receipt 1. The mock bank still saw just one call.

## When to stop

| What happened | What the host should do |
| --- | --- |
| No record, for example after exceeding 8 MiB | Stop. Check the provider's records. Passing `undefined` starts over. |
| `unknown_write` | Find out whether the provider processed the request before answering the pending call. |
| `different_write` | Compare the new arguments with the completed write. Changing the script cannot undo a payment. |

For real payments, persist each `store` chunk in order before acknowledging it. Resume from the stored record; the error won't carry a copy. Use a provider-side idempotency key chosen by the host for that logical refund. [Read the full replay rules](checkpoint.md).

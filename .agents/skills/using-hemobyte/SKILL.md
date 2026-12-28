---
name: using-hemobyte
description: Sets up hemobyte and runs agent-written JavaScript with bounded tools in Node, Cloudflare Workers or Python. Use for hemobyte installation, guest scripts, tool bindings and run limits, not ordinary JavaScript debugging.
---

# Run JavaScript with hemobyte

The host is your application. The guest is the body of an async JavaScript function. Give it JSON `input` and named tools. Inside the guest, `await` each tool and `return` the result. Put imports, credentials and authorization in the host. Pass data through `input` instead of splicing it into source.

For **writes, approvals or a failed run**, read [resuming-hemobyte](https://hemobyte.dev/checkpoints.md) before calling a tool that could change anything. A fresh run can repeat an earlier write.

## Pick one host

Use the app's existing runtime, package manager and installed version. For a standalone demo, use Node 22+ in an empty directory. The packages include the engine. No checkout or Blood compiler is needed.

- **Node or TypeScript:** `npm install hemobyte`. Use an ES module. Run the example below with `node price.mjs`.
- **Cloudflare Workers:** use the same npm package and import. Bundle all three Wasm modules via the `workerd` export. Set `steps` even with `timeoutMs`: a Worker's clock can stand still during a loop. See [Worker setup](https://hemobyte.dev/docs/typescript/#in-a-worker).
- **Python 3.11+ on Linux x86-64 with glibc 2.36+:** `python -m pip install hemobyte` in the project's virtual environment. Run `python price.py`. On other platforms, explain the wheel requirement and offer Node for a standalone demo.

## Check the integration

Run only the example for the selected host. The same guest asks the host for one price and returns **42**. In an existing app, adapt this boundary to the requested task rather than adding a second demo.

```js
import { Sandbox, ToolError } from 'hemobyte';

const box = new Sandbox({ steps: 100_000, maxCalls: 1 });
const price = { read: true, run(item) {
    if (item !== 'bolt') throw new ToolError('Unknown item');
    return 3.5;
} };
const total = await box.run('return input.qty * await price(input.item)', {
    tools: { price }, input: { item: 'bolt', qty: 12 }, timeoutMs: 2000,
});
console.log(total);
```

```python
import asyncio
from hemobyte import Sandbox, Tool, ToolError

def price(item):
    if item != 'bolt':
        raise ToolError('Unknown item')
    return 3.5

box = Sandbox(steps=100_000, max_calls=1)
total = asyncio.run(box.run('return input.qty * await price(input.item)',
                            {'price': Tool(price, read=True)},
                            {'item': 'bolt', 'qty': 12}, seconds=2))
print(total)
```

For a negative check, prepend `await price(input.item);` to the guest. Expect `ScriptError.code` to be `call_limit` and only one host call. In a running Python event loop, use `await box.run(...)` directly.

## Adapt the guest and host

- If asked for just the guest, return the function body. It has no `process`, `require`, `fetch`, timers or file APIs unless the host provides them. Filter and aggregate inside the guest so the model gets one small JSON value. Send large IDs as decimal strings before parsing them as numbers.
- Expose only the tools the task needs. Check the caller's permissions and validate arguments in each host function. Plain functions count as writes. Mark a tool `read` only if repeating it cannot change anything. A plan runs real reads.
- Bound steps, memory, call count and elapsed time. Set timeouts on external tools separately: ending a run doesn't stop an in-flight request. [Isolate hostile code](https://hemobyte.dev/docs/supervised/) in a separate process.
- To port an app that already drives an engine itself, with calls into the guest, host functions that answer at once or its own job loop, use `Vm` from the npm package instead of `Sandbox`. Read [Build your own sandbox with Vm](https://hemobyte.dev/docs/typescript/#build-your-own-sandbox-with-vm) first.
- `run` starts with fresh globals. For notebook cells use a [session](https://hemobyte.dev/docs/typescript/#run-one-cell-after-another). For guest TypeScript, [enable type stripping](https://hemobyte.dev/docs/typescript/#run-typescript) explicitly. It doesn't type-check.

# hemobyte

[hemobyte](https://hemobyte.dev/) is a JavaScript engine for agents. It runs a script with your tools and a budget, in Node 22+ and Cloudflare Workers. The script has no built-in access to files, the network or timers.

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

The script read six results and returned one name. `export` failed on both branches, so it isn't new. The script can call `getResults` and nothing else.

Using a coding agent? Give it [hemobyte.dev/skill.md](https://hemobyte.dev/skill.md), or [code-mode.md](https://hemobyte.dev/code-mode.md) to add a code mode to your own harness.

## Define a tool

A tool is a function that the script calls by name. **Every tool is a write unless you mark it as a read**, because a write must not happen twice.

- `{ read: fn }` is a lookup that changes nothing. It may go out twice.
- `fn` or `{ write: fn }` changes something. A run from a checkpoint never sends a made write again.
- `{ write: fn, approve: true }` waits for a person. `approve` can also be a function of the arguments that returns a boolean.
- `idempotent` and `start` with `wait` are [writes with keys and long jobs](https://hemobyte.dev/docs/typescript/#writes-with-keys-and-jobs).

A tool gets copies of the arguments and can answer with a value or a promise. Throw a `ToolError` to make the script's call fail, and **only if nothing happened**, because the next run may send a failed write again. Any other exception ends the run.

## Approve a write

A write with `approve: true` pauses the run until your code passes the call's ID:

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

An approval is good for one call with exactly these arguments. To decline, pass `answers: { [call.id]: { error: 'Not approved' } }` instead of `approve`.

## Results

`run` resolves to a result with a `status`, or rejects with a `ScriptError` that has a `code`.

| You get | What to do |
|---|---|
| `status: 'done'` | Read `result.value`. `result.unhandled` lists rejections that the script ignored |
| `status: 'paused'` | Keep `result.checkpoint` and `result.state` privately. Decide `result.pending`, then run again with the checkpoint |
| `code: 'script'` | Give `message`, `line` and `suggestions` to the model. Run the corrected script with `error.checkpoint`, if present |
| `code: 'steps'`, `'memory'`, `'call_limit'`, `'timeout'`, `'stalled'` | The script reached a limit, or waits for a promise that nothing will settle |
| `code: 'host'` | Your tool, hook, `log` or `store` threw. `error.cause` has the exception |
| `code: 'different_write'` | The corrected script did not repeat a made write. See [the replay rules](https://hemobyte.dev/docs/checkpoint/) |

## Limits

- **The limits bound the script, not your process.** The host's own conversions cannot be interrupted. For scripts from people you do not trust, also set a low `memoryBytes`, and use a process or Worker that you can end.
- A run gets 20,000,000 `steps`, 32 MiB of `memoryBytes`, 1,000 `maxCalls` and a `timeoutMs` of 5,000 by default. [All limits](https://hemobyte.dev/docs/typescript/#limits)
- **Never show a checkpoint to the model or let a user edit it.** It holds all arguments and answers, and an edited one can forge approvals.
- **Use a checkpoint once.** Take it out of your database in the same step that reads it. Two workers with the same record could both post the comment.
- If your process dies during a run, the record is lost, and a run from scratch repeats the writes. Pass a `store` to survive that.

### In a Worker

**Set `steps`.** The clock of a deployed Worker stands still while code runs, so `timeoutMs` cannot end a loop there. [Run hemobyte in a Cloudflare Worker](https://hemobyte.dev/docs/workers/)

## Learn more

- [Use hemobyte from TypeScript](https://hemobyte.dev/docs/typescript/), every method and option of `Sandbox`
- [Continue a run from its record](https://hemobyte.dev/docs/checkpoint/), the replay rules
- [Build your own sandbox with Vm](https://hemobyte.dev/docs/vm/), `hemobyte/vm` and `hemobyte/core`
- [Run hemobyte in a Cloudflare Worker](https://hemobyte.dev/docs/workers/)
- Complete programs: [Node](https://github.com/Mvrxel/hemobyte/blob/main/wasm/examples/node.mjs), [approve a refund and fix a script with a file as the store](https://github.com/Mvrxel/hemobyte/blob/main/wasm/examples/resume.mjs), and a [Worker](https://github.com/Mvrxel/hemobyte/blob/main/wasm/examples/worker/index.js). The same import works in both.

## Build and test

These commands are for contributors working in the [wasm directory](https://github.com/Mvrxel/hemobyte/tree/main/wasm). All three modules are already included in the npm tarball.

```sh
npm install
npm run build      # needs Blood, clang-19, wasm-ld-19, binaryen and Python 3
npm test           # the same cases in Node and in Cloudflare's local runtime
npm run locales    # 29,000 lines of dates, numbers and names against ../build/hemobyte
npm run compare    # the comparison with quickjs-emscripten
npm pack           # a tarball to install elsewhere
```

For a build that records Blood source locations in `__blood_last_trap_ptr`, run `KEEP_TRAP_LOCATIONS=1 npm run build`. The default build keeps the checks and trap codes but omits those locations.

[wasm_split.py](https://github.com/Mvrxel/hemobyte/blob/main/tools/wasm_split.py) splits the linked engine into three modules. It moves the functions and tables needed only by `intl.wasm` or `extras.wasm` and leaves every address as it is.

The tests try to make the WebAssembly instance itself fail, with deep recursion, deeply nested source and full memory. They only manage it when your own code calls `run` with almost no stack left.

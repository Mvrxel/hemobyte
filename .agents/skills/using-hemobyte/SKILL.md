---
name: using-hemobyte
description: Tries, installs and embeds hemobyte, a JavaScript engine that runs scripts written by a model with only the tools the host gives them, in Node, Cloudflare Workers or Python. Use when asked to try hemobyte, add a code mode to an agent, or give a script tools and limits. Not for ordinary JavaScript debugging.
---

# Run a model's script with hemobyte

Your program is the **host**. It gives a script named tools and limits. The **script** is the body of an async JavaScript function. It calls a tool like any function, `await getResults('main')`, does its filtering and counting inside, and returns one small value. So the model reads the answer and not every tool result.

## Try it

When asked to try hemobyte, do this in an empty directory with Node 22 or later. You need no account, checkout or compiler.

1. Run `npm install hemobyte@^0.3.0`. This skill describes 0.3.0. Earlier versions have another API.
2. Save the example as `ci.mjs` and run `node ci.mjs`.
3. Show the person the script, the output, and in one sentence what happened: the script read the results of both branches through its only tool and returned just the test that the pull request broke.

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

If the person has real results, such as two JSON reports, let `getResults` read those files and keep the script. Then offer the next step: a script that asks before it posts the regressions as a comment, in [resuming-hemobyte](https://hemobyte.dev/checkpoints.md).

For Python you need 3.11 or later and Linux x86-64 with glibc 2.36 or later. On any other system, use Node. Run `python3 -m venv .venv` and `.venv/bin/pip install 'hemobyte>=0.3.0'`, save the example as `ci.py` and run `.venv/bin/python ci.py`.

```python
import asyncio
from hemobyte import Sandbox, Tool

# Stand-in for your CI. Swap it for files, an API or an MCP tool.
ci = {
    "main": {"login": "passed", "cart": "passed", "export": "failed"},
    "pr": {"login": "passed", "cart": "failed", "export": "failed"},
}
box = Sandbox({"getResults": Tool(read=ci.get)})

# This is the part that a model writes.
script = """
    const [main, pr] = await Promise.all([getResults('main'), getResults('pr')]);
    return Object.keys(pr).filter(test => pr[test] === 'failed' && main[test] === 'passed');
"""
result = asyncio.run(box.run(script))
print("New regressions:", result.value)  # New regressions: ['cart']
```

## Put it into an app

Use the app's runtime, package manager and existing tool functions. [Turn existing tools into a set](https://hemobyte.dev/docs/harness/) shows AI SDK and MCP tools.

- **Say what each tool does.** `{ read: fn }` changes nothing, so hemobyte may call it again. `{ write: fn, approve: true }` changes something and waits for a person. A plain function is a write that goes out at once. In Python: `Tool(read=fn)`, `Tool(write=fn, approve=True)`. Decide this yourself, not from a tool's description.
- **Check the result.** `run` returns `{ status: 'done', value }` or `{ status: 'paused', pending, checkpoint, state }`. It throws a `ScriptError` if the script fails. Read `status` before `value` if a tool can pause, for example with `approve`, and validate `value`: it comes from the script. If you see code that uses the return value of `run` as the answer, it was written for 0.2.0. [Migrate it](https://hemobyte.dev/docs/migrate/).
- **Give each user their own tools.** Keep one `Sandbox` and pass `tools` to `run`. They replace the whole set for that run only. Leave `tools` out to use the ones from the constructor.
- **Check arguments and permissions inside each tool.** Throw a `ToolError` to tell the script what is wrong. From a write, throw it only if nothing happened.
- **Set limits:** `steps`, `memoryBytes` and `maxCalls` on `Sandbox`, `timeoutMs` on `run`. Python has `steps`, `memory_bytes`, `max_calls` and `seconds`, with lower defaults. In a Worker always set `steps`, because the clock stands still while a script runs.
- **Pass data as `input`.** Do not paste it into the source.
- **Repair a failed script with the model.** Send it `error.message`, `error.line` and `error.suggestions`. If a write may have gone out, read [resuming-hemobyte](https://hemobyte.dev/checkpoints.md) before you run anything again.
- Limits do not isolate a process. Run hostile code in [a process of its own](https://hemobyte.dev/docs/supervised/).

## Write the script

A script has the tools, `input` and the JavaScript language, with `Intl` and `Temporal`. It has no `fetch`, `process`, `require`, imports, timers or files. Start independent calls together with `Promise.all`. Return JSON. Each run starts with fresh variables; to keep them from one piece of code to the next, use a [session](https://hemobyte.dev/docs/typescript/#run-one-cell-after-another). For scripts with types, set `typescript: true`.

`Vm` in `hemobyte/vm` is a lower layer for programs that drive an engine themselves. It has no tools, approvals or checkpoints. [Read this first](https://hemobyte.dev/docs/typescript/#build-your-own-sandbox-with-vm).

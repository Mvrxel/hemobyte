---
name: using-hemobyte
description: Tries, installs and calls hemobyte, a JavaScript engine that runs scripts written by a model with only the tools and limits the host gives them, in Node, Cloudflare Workers or Python. Use when asked to try hemobyte, run an untrusted or generated script with it, define its tools or set its limits. To build a code mode for an agent use adding-code-mode, for approvals and failed runs resuming-hemobyte. Not for ordinary JavaScript debugging.
---

# Run a script with hemobyte

Your program is the **host**. It gives a script named tools and limits. The **script** is the body of an async JavaScript function: it calls `await getResults('main')`, filters and counts inside, and returns one small value.

## Try it

You need Node 22 or later and an empty directory, and no account or compiler.

1. Run `npm install hemobyte@^0.3.0`. This skill describes 0.3.0. Earlier versions have another API.
2. Save this as `ci.mjs` and run `node ci.mjs`.
3. Show the person the script, its output, and one sentence on what happened: the script read the results of both branches through its only tool and returned just the test that passes on main and fails in the pull request.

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

If the person has real results, let `getResults` read them and keep the script.

**In Python** you need 3.11 or later and Linux x86-64 with glibc 2.36 or later. Run `python3 -m venv .venv` and `.venv/bin/pip install 'hemobyte>=0.3.0'`. The script stays the same, and the host is:

```python
import asyncio
from hemobyte import Sandbox, Tool

box = Sandbox({"getResults": Tool(read=lambda branch: ci[branch])})  # ci: the same dict, script: the same string
print("New regressions:", asyncio.run(box.run(script)).value)
```

## Define tools

- `{ read: fn }` changes nothing, so hemobyte may call it again. `{ write: fn, approve: true }` changes something and waits for a person. A plain function is a write that goes out at once. In Python: `Tool(read=fn)`, `Tool(write=fn, approve=True)`.
- Check arguments and permissions inside the tool. Throw a `ToolError` to tell the script what is wrong. From a write, throw it only if nothing happened.
- `tools` passed to `run` replace the whole set for that run. Use this to give each user their own tools with one `Sandbox`.

## Run and read the result

- `run(script, { input })` passes data. Do not paste data into the source.
- It returns `{ status: 'done', value }` or `{ status: 'paused', pending, checkpoint, state }`. Read `status` first if a tool can pause. Validate `value`: it comes from the script.
- A failure throws a `ScriptError` with `code`, `message`, `line` and `suggestions`. If a write may have gone out, follow [resuming-hemobyte](https://hemobyte.dev/checkpoints.md) before you run anything again.
- Every run has default limits, such as 20,000,000 steps and 5 seconds in npm. Set `steps`, `memoryBytes` and `maxCalls` on `Sandbox` and `timeoutMs` on `run`. Python has `steps`, `memory_bytes`, `max_calls` and `seconds`, with lower defaults. In a Worker always set `steps`: the clock stands still while a script runs.
- Limits do not isolate a process. Run hostile code in [a process of its own](https://hemobyte.dev/docs/supervised/).

## Write the script

A script has its tools, `input` and the JavaScript language with `Intl` and `Temporal`. It has no `fetch`, `process`, `require`, imports, timers or files. Start independent calls together with `Promise.all`, and return JSON. Each run starts with fresh variables.

## Where to go next

- Give a model a code tool in your own agent: [adding-code-mode](https://hemobyte.dev/code-mode.md)
- Ask before a write, continue a pause, repair after a failure: [resuming-hemobyte](https://hemobyte.dev/checkpoints.md)
- Code that uses the return value of `run` as the answer was written for 0.2.0: [migrating-hemobyte](https://hemobyte.dev/migrate.md)
- All options: [TypeScript](https://hemobyte.dev/docs/typescript/), [Python](https://hemobyte.dev/docs/python/), [Workers](https://hemobyte.dev/docs/workers/)

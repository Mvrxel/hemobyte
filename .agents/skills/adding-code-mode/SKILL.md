---
name: adding-code-mode
description: Adds a code mode to an agent, chat app or harness with hemobyte, so that the model writes one script that calls many tools instead of one tool call per turn. Use when asked for code mode, a code execution or run_code tool, programmatic tool calling, or fewer tool round trips with existing AI SDK, MCP or custom tools. Not for a first try of hemobyte or for running a single known script.
---

# Add a code mode to a harness

You add one tool, `run_code`, to the harness. The model passes it a script, the script calls the existing tools, and the model reads only the small answer. You need `hemobyte@^0.3.0`, Node 22 or later, and the harness's own tools.

## Decide first

1. **Which tools only read?** List them yourself. Do not take it from a tool's name, description or MCP hint: hemobyte may repeat a read. Everything else is a write and asks a person.
2. **Who approves a write?** Find the harness's existing approval dialog and use it for `ask`. If there is none, ask the user how they want to approve. Do not approve in code.
3. **What did the framework do around a tool call?** Calling a tool's `execute` yourself skips its approvals, hooks, permission checks and logging. Repeat what matters in `execute` or in the `before` hook of `run`.

## Add the adapter

Save this as `code-mode.mjs`. It checks arguments, asks before writes, and turns a mistake into text that the model can act on. It keeps the checkpoint, so a corrected script does not repeat a write.

```js
import { ScriptError, ToolError } from 'hemobyte';

const REPAIR = new Set(['script', 'check', 'steps', 'memory', 'call_limit', 'timeout', 'stalled', 'different_write']);

/** Make one per task and user. `ask(tool, args)` shows a person the exact call and resolves to true or false. */
export function codeMode({ sandbox, tools, reads, ask }) {
    const set = Object.fromEntries(Object.entries(tools).map(([name, tool]) => {
        const call = args => {
            let checked;
            try { checked = tool.parse(args); } catch (error) { throw new ToolError(error.message); }
            return tool.execute(checked);
        };
        return [name, reads.has(name) ? { read: call } : { write: call, approve: true }];
    }));
    let checkpoint, stopped;                                  // the record of a failed script, and why to stop
    return async function runCode(script, signal) {
        if (stopped) throw stopped;
        let refused = false;
        const run = more => sandbox.run(script, { tools: set, signal, ...(checkpoint && { checkpoint }), ...more });
        try {
            let result = await run({ check: true });
            while (result.status === 'paused') {
                checkpoint = result.checkpoint;
                if (!result.pending.length) throw new Error('A tool has no answer yet');
                const approve = [], answers = {};
                for (const { id, tool, args, reason } of result.pending) {
                    if (reason !== 'approval') throw new Error(`Look up the outcome of ${tool} (${reason})`);
                    try { tools[tool].parse(args[0]); } catch (error) { answers[id] = { error: error.message }; continue; }
                    if (await ask(tool, args)) approve.push(id);
                    else { refused = true; answers[id] = { error: 'The user refused this call' }; }
                }
                result = await run({ approve, answers });
            }
            checkpoint = undefined;
            const text = JSON.stringify(result.value);
            return text.length > 20_000 ? 'The answer is too long. Return less: filter, count or slice in the script.' : text;
        } catch (error) {
            const known = error instanceof ScriptError && REPAIR.has(error.code);
            if (!known || !error.checkpoint && error.code !== 'check') throw stopped = error;
            checkpoint = error.checkpoint ?? checkpoint;
            const { message, line, suggestions } = error;
            return JSON.stringify({ error: message, line, source: script.split('\n')[line - 1], suggestions })
                + (refused ? '\nThe user refused a call. Do not send it again; tell the user what is left undone.'
                    : '\nTo correct it, send the whole script again. Keep every write that was made: it is not sent twice.');
        }
    };
}
```

Each key of `tools` is the function's name in scripts, so it must be a JavaScript identifier: pass `close-ticket` as `close_ticket`. Each entry needs `parse`, which returns valid arguments or throws, and `execute`. `ask` gets the arguments as an array. With Zod, `parse` is `args => schema.parse(args)`. For AI SDK and MCP tools, copy the few lines from [the harness guide](https://hemobyte.dev/docs/harness/).

Prove it with fake tools before you connect the real ones. Save this as `demo.mjs` and run `node demo.mjs`:

```js
import { Sandbox } from 'hemobyte';
import { codeMode } from './code-mode.mjs';

const text = value => { if (typeof value !== 'string') throw new Error('expected a string'); return value; };
const posted = [];
const runCode = codeMode({
    sandbox: new Sandbox({ steps: 1_000_000, maxCalls: 50 }),
    tools: {
        getFailures: { parse: text, execute: branch => ({ main: ['export'], pr: ['export', 'cart'] })[branch] },
        comment: { parse: text, execute: body => ({ id: posted.push(body) }) },
    },
    reads: new Set(['getFailures']),
    ask: async (tool, args) => { console.log('Ask:', tool, args); return true; },   // your approval dialog
});

const script = `const [main, pr] = await Promise.all([getFailures('main'), getFailures('pr')]);
const { id } = await comment('Broke: ' + pr.filter(test => !main.includes(test)));
return { id, tests: pr.lenght.toFixed() };`;
console.log(await runCode(script));                                // the model reads its mistake
console.log(await runCode(script.replace('lenght', 'length')));    // and corrects it
console.log(posted);
```

```text
Ask: comment [ 'Broke: cart' ]
{"error":"TypeError: cannot read property 'toFixed' of undefined","line":3,"source":"return { id, tests: pr.lenght.toFixed() };","suggestions":[]}
To correct it, send the whole script again. Keep every write that was made: it is not sent twice.
{"id":1,"tests":"2"}
[ 'Broke: cart' ]
```

The person was asked once and the comment went out once, although the script ran twice.

## Describe it to the model

Give `run_code` one string argument, `script`, and a description with these parts:

```text
Runs the body of an async JavaScript function. Call the functions below with one argument and await them. Start independent calls together with Promise.all. Filter, join and count in the script, and return only what you need, as JSON. There is no fetch, import, require, timer or file. Each script starts with fresh variables. If you get an error, send the whole corrected script.
```

Then list each tool with its name, its description and its argument schema, and say what it returns. A model that does not know the shape of a result has to guess.

Keep simple single calls as normal tools if the harness has them. Code mode pays when a task needs several calls or a large result.

## Rules

- **Make one `codeMode` per task and user**, and one shared `Sandbox` for all. A record must never reach another user's tools.
- **When `runCode` throws, stop the task and tell the person.** A tool may have failed after it changed something. Do not catch it, retry it or start over with a new `codeMode`.
- Throw a `ToolError` from a write only if nothing happened. The script may send the call again.
- After a failed script that made a write, the next script must repeat that write. For an unrelated task, make a new `codeMode`, but only once the failed one is settled.
- Limit how often the model may correct a script, as you limit its other turns.
- Limits do not isolate a process. For scripts that people outside your team can influence, use [a process of its own](https://hemobyte.dev/docs/supervised/).
- If a person answers after the request or process has ended, this loop is not enough. Store the record as in [resuming-hemobyte](https://hemobyte.dev/checkpoints.md).

## Check the result

Run these through the finished harness, with a test account: a script that calls two reads at once, one with a typo after a write, a refused write, `while (true) {}`, and one that returns a very large value. Each must end with text for the model, and the write must have gone out once.

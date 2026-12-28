# Add a code mode to your harness

A code mode lets the model write one script that calls several tools, instead of asking for them one at a time. You need no adapter package. A few lines turn the tools that you have into hemobyte tools. We ran the same adapter with the tools of pi, OpenCode, the AI SDK, MCP and LangChain. The part for each framework took 3 to 9 lines.

## Turn your tools into a set

This works for AI SDK tools with a Zod schema:

```js
const reads = new Set(['listOrders']);                  // you decide, not the tool's description
const tools = Object.fromEntries(Object.entries(sdkTools).map(([name, tool]) => {
    const call = args => {
        const { success, data, error } = tool.inputSchema.safeParse(args);
        if (!success) throw new ToolError(error.message);
        return tool.execute(data, { toolCallId: crypto.randomUUID(), messages: [], abortSignal: signal });
    };
    return [name, reads.has(name) ? { read: call } : { write: call, approve: true }];
}));
const result = await sandbox.run(script, { tools, signal });
```

For an MCP server, the call is all that changes:

```js
const call = async args => {
    const { isError, structuredContent, content } = await client.callTool({ name, arguments: args }, undefined, { signal });
    if (isError && reads.has(name)) throw new ToolError(JSON.stringify(content));
    if (isError) throw new Error(`${name} failed, and may have changed something`);
    return structuredContent ?? content;
};
```

- **Choose the reads yourself.** A hint such as `readOnlyHint` comes from the server, and a wrong one lets a write go out twice.
- **Throw a `ToolError` from a write only if nothing happened.** The next run may send the call again. Any other exception leaves the write open until you know.
- **Calling `execute` yourself goes around the framework.** Its own approvals, hooks and permission checks do not run. Use `approve` and `before`, or check in the function.

## Give each user their own tools

Keep one `Sandbox` for its limits and its warm engine. Pass the tools that act for one user to `run`. They replace the whole set for that run, and other runs never see them:

```js
const sandbox = new Sandbox({ steps: 1_000_000 });
const result = await sandbox.run(script, { tools: toolsFor(user), input });
```

**Save who a run belongs to beside its checkpoint, and check it before you go on.** `resume` compares the names, the order and the kinds of the tools. It cannot tell that `refund` now acts for another customer.

## Check the arguments before you ask

A call waits for approval before your function sees it, so its arguments can be nonsense. Validate `result.pending` first. Refuse a bad call with an answer that the script can read:

```js
const approve = [], answers = {};
for (const { id, tool, args } of result.pending) {
    const problem = findProblem(tool, args);
    if (problem) answers[id] = { error: problem };
    else if (await ask(tool, args)) approve.push(id);
    else answers[id] = { error: 'Not approved' };
}
result = await sandbox.run(script, { input, tools, checkpoint: result.checkpoint, approve, answers });
```

## If your prompt says `tools.search()`

Scripts see each tool as a variable of its own: `await search(…)`. pi, OpenCode and the AI SDK teach models to write `tools.search(…)`. To accept that, put an object in front of the script, on the same line so that line numbers stay right. The braces let the script reuse the names:

```js
const source = `const tools = { search, createIssue: globalThis['github-create_issue'] }; { ${script}\n}`;
```

This also gives names such as `github-create_issue`, which are no JavaScript identifiers, one that a script can use. A script may then write `const search = await tools.search()`, which fails with bare names. The price: `check` no longer finds a misspelled tool before the run, and columns in the first line shift. We measured 0.02 ms more per run with 5 tools and 0.1 ms with 50.

## Describe the tools to the model

hemobyte does not write prompts. If you want TypeScript declarations instead of JSON Schemas, [json-schema-to-typescript](https://www.npmjs.com/package/json-schema-to-typescript) makes them. For five sets of two tools they took 40 to 57% fewer characters than the schemas. We did not measure whether models write better scripts with them. Descriptions from a server that you do not trust stay untrusted in either form.

Next: [approve a write](approvals.md), [the replay rules](checkpoint.md) and [all options](../wasm/README.md).

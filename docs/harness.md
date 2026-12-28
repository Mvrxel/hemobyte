# Add a code mode to your harness

In code mode the model writes one script that calls several of your tools, instead of asking for them one at a time. This program turns two ordinary tools into script tools and runs such a script. With Node 22+, run `npm install hemobyte`, save it as `harness.mjs` and run `node harness.mjs`:

```js
import { Sandbox, ToolError } from 'hemobyte';

// Tools as your harness has them today.
const myTools = {
    getOrders: { parse: args => args, execute: ({ team }) => [{ id: 17, team, late: true }, { id: 23, team, late: false }] },
    getCustomer: { parse: args => args, execute: ({ order }) => ({ order, name: 'Ann' }) },
};
const reads = new Set(['getOrders', 'getCustomer']);   // you decide this, not the tool's description

const tools = Object.fromEntries(Object.entries(myTools).map(([name, { parse, execute }]) => {
    const call = args => {
        let checked;
        try { checked = parse(args); } catch (error) { throw new ToolError(error.message); }
        return execute(checked);
    };
    return [name, reads.has(name) ? { read: call } : { write: call, approve: true }];
}));

const script = `
    const late = (await getOrders({ team: 'east' })).filter(order => order.late);
    return await Promise.all(late.map(order => getCustomer({ order: order.id })));
`;
const { value } = await new Sandbox().run(script, { tools });
console.log(value); // [ { order: 17, name: 'Ann' } ]
```

The model wrote one script and reads one row. It never sees the order that was on time.

## Let your coding agent build the rest

A harness also has to ask before writes, send mistakes back to the model and keep the record of a failed script. The [adding-code-mode skill](https://hemobyte.dev/code-mode.md) has a tested adapter for that, a prompt for the model and the cases to test. Install it with `npx skills add Mvrxel/hemobyte`, or copy the code from the page.

## Connect AI SDK or MCP tools

Both snippets give the `parse` and `execute` that the program above and the skill expect. For AI SDK tools with a Zod schema:

```js
const fromAiSdk = tool => ({
    parse: args => tool.inputSchema.parse(args),
    execute: args => tool.execute(args, { toolCallId: crypto.randomUUID(), messages: [] }),
});
```

For a tool of an MCP server, which checks the arguments itself:

```js
const fromMcp = (client, name, isRead) => ({
    parse: args => args,
    execute: async args => {
        const { isError, structuredContent, content } = await client.callTool({ name, arguments: args });
        if (isError && isRead) throw new ToolError(JSON.stringify(content));
        if (isError) throw new Error(`${name} failed, and may have changed something`);
        return structuredContent ?? content;
    },
});
```

We ran the same adapter with the tools of pi, OpenCode, the AI SDK, MCP and LangChain. The part for each took 3 to 9 lines.

- **Choose the reads yourself.** A hint such as `readOnlyHint` comes from the server, and a wrong one lets a write go out twice.
- **Throw a `ToolError` from a write only if nothing happened.** The next run may send the call again. Any other exception leaves the write open until you know.
- **Calling `execute` yourself goes around the framework.** Its approvals, hooks and permission checks do not run. Use `approve` and `before`, or check in the function.

## Give each user their own tools

Keep one `Sandbox` for its limits and its warm engine. Pass the tools that act for one user to `run`. They replace the whole set for that run, and other runs never see them:

```js
const sandbox = new Sandbox({ steps: 1_000_000 });
const result = await sandbox.run(script, { tools: toolsFor(user), input });
```

**Save who a run belongs to beside its checkpoint, and check it before you go on.** `resume` compares the names, the order and the kinds of the tools. It cannot tell that `refund` now acts for another customer.

## Accept `tools.search()`

Scripts see each tool as a variable of its own: `await search(…)`. Some harnesses, such as pi, OpenCode and the AI SDK, teach models to write `tools.search(…)`. To accept that, put an object in front of the script, on the same line so that line numbers stay right:

```js
const source = `const tools = { search, createIssue: globalThis['github-create_issue'] }; { ${script}\n}`;
```

This also names tools such as `github-create_issue`, which are no JavaScript identifiers. The price: `check` no longer finds a misspelled tool before the run, and columns in the first line shift. It took 0.02 ms more per run with 5 tools and 0.1 ms with 50.

## Describe the tools to the model

hemobyte does not write prompts. Give the model the name, description, argument schema and result shape of each tool. If you prefer TypeScript declarations, [json-schema-to-typescript](https://www.npmjs.com/package/json-schema-to-typescript) makes them from JSON Schemas. For five sets of two tools they took 40 to 57% fewer characters. We did not measure whether models write better scripts with them.

Descriptions from a server that you do not trust stay untrusted in either form.

Next: [approve a write](approvals.md), [the checkpoint rules](checkpoint.md) and [all options](typescript.md).

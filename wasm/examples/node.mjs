import { Sandbox, ScriptError, ToolError } from 'hemobyte';

const prices = { bolt: 12.5, nut: 0.4 };
const tools = {
    price: { async read(name) {
        if (!(name in prices)) throw new ToolError(`no price for ${name}`);
        return prices[name];
    } },
};
const sandbox = new Sandbox({ tools, memoryBytes: 16 * 2 ** 20 });

// As a language model could have written them. The second one has a bug.
const scripts = [`
    const lines = await Promise.all(input.order.map(async ({ name, count }) => count * await price(name)));
    console.log('priced', lines.length, 'lines');
    return { total: lines.reduce((sum, line) => sum + line, 0) };
`, `
    const { total } = await price('bolt');
    return total.toFixed(2);
`];
for (const script of scripts) {
    try {
        const order = [{ name: 'bolt', count: 4 }, { name: 'nut', count: 10 }];
        const result = await sandbox.run(script, { input: { order }, log: line => console.log('script:', line), timeoutMs: 1000 });
        console.log(result.value);
    } catch (error) {
        if (!(error instanceof ScriptError)) throw error;
        console.log(`line ${error.line}, column ${error.column}: ${error.message}`);
        if (error.suggestions.length) console.log(`did you mean ${error.suggestions.join(' or ')}?`);
    }
}

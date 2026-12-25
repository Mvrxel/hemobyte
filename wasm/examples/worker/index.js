// Runs the script in the body of a POST request: curl --data 'return await double(21)' http://localhost:8787
import { Sandbox, ScriptError } from 'hemobyte';

// The clock of a Worker stands still while a script runs, so `steps` is what ends an endless loop.
const sandbox = new Sandbox({ steps: 5e6, memoryBytes: 16 * 2 ** 20 });
const tools = { double: async x => 2 * x };
// The first run compiles the engine and the second module with Intl. Out here that does not count against a request.
await sandbox.run('return (1).toLocaleString()');

export default {
    async fetch(request) {
        const lines = [];
        try {
            const result = await sandbox.run(await request.text(), { tools, log: line => lines.push(line), signal: request.signal });
            return Response.json({ result, lines });
        } catch (error) {
            if (!(error instanceof ScriptError)) throw error;
            const { code, message, line, column } = error;
            return Response.json({ error: { code, message, line, column }, lines }, { status: 422 });
        }
    },
};

// A script fails halfway and a corrected one goes on. Then a person sees what a script would do before it does it.
import { Sandbox, ScriptError } from 'hemobyte';

const orders = [{ id: 17, cents: 500 }, { id: 18, cents: 250 }];
const tools = {
    listOrders: { read: true, run: async () => orders },
    async refund({ id, cents }) {
        console.log(`  the bank refunds ${cents} cents for order ${id}`);
        return { receipt: id * 10 };
    },
};
const sandbox = new Sandbox();

console.log('A script with a mistake in its last line:');
const refundAll = 'for (const { id, cents } of await listOrders()) await refund({ id, cents });\n';
try {
    await sandbox.run(refundAll + 'return orders.length', { tools });
} catch (error) {
    if (!(error instanceof ScriptError) || error.code !== 'script' || !error.checkpoint) throw error;
    console.log(`  line ${error.line}: ${error.message}`);
    console.log('The corrected script, with one more refund:');
    await sandbox.run(refundAll + 'await refund({ id: 19, cents: 100 })', { tools, checkpoint: error.checkpoint });
}

console.log('The plan of another script:');
const plan = await sandbox.plan(refundAll, { tools });
for (const { tool, args } of plan.writes) console.log(`  ${tool} ${JSON.stringify(args)}`);
console.log('The same script, but a person has agreed only to the first write:');
try {
    await sandbox.run(refundAll, { tools, checkpoint: plan.checkpoint, approve: [plan.writes[0].id] });
} catch (error) {
    if (error.code !== 'paused') throw error;
    console.log(`  waiting for ${error.pending.map(({ tool, args }) => tool + JSON.stringify(args))}`);
}

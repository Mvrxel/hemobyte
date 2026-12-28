// One process owns this run. Never append another run to the same file.
import { appendFileSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Sandbox, ScriptError } from 'hemobyte';

const file = join(mkdtempSync(join(tmpdir(), 'refund-')), 'record.jsonl');
const store = text => appendFileSync(file, text, { flush: true });
const record = () => readFileSync(file, 'utf8');
console.log('Record:', file);

const refund = {
    approve: true,
    write(id, cents) {
        console.log(`The bank refunds ${cents} cents for order ${id}.`);
        return { receipt: id * 10 };
    },
};
const sandbox = new Sandbox({ tools: { refund } });
const script = 'const payment = await refund(17, 500); return payment.reciept.toString()';
const result = await sandbox.run(script, { store });
if (result.status !== 'paused') throw new Error('Expected a decision');

const checkpoint = record();
const [call] = sandbox.pending(checkpoint);
console.log('Approved:', call.tool, call.args);
try {
    await sandbox.resume(result.state, { store, checkpoint, approve: [call.id] });
} catch (error) {
    if (!(error instanceof ScriptError) || error.code !== 'script') throw error;
    console.log(`Line ${error.line}: ${error.message}`);
    // The file now has the receipt. The corrected script must use this latest record.
    const fixed = script.replace('reciept', 'receipt');
    const done = await sandbox.run(fixed, { store, checkpoint: record() });
    console.log('Receipt:', done.value);
}

import * as hemobyte from '../src/worker.js';
import * as bare from '../src/worker-vm.js';
import { modules } from '../src/modules.js';
import { cases } from './cases.mjs';

export default {
    async test() {
        let failed = 0;
        for (const [name, run] of Object.entries(cases(hemobyte, bare, modules))) {
            const start = performance.now();
            const error = await run().then(() => {}, error => error);
            console.log(`${error ? '✖' : '✔'} ${name} (${performance.now() - start} ms)`);
            if (error) failed++, console.log(error.stack);
        }
        if (failed) throw new Error(`${failed} cases failed`);
    },
};

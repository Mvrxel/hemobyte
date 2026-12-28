import { Engine, Sandbox, ScriptError } from '../../wasm/src/sandbox.js';
import binary from '../../build/page.wasm.gz?url';
import sampleTools from './tools.js';

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const invoices = sampleTools();
let vm, box, hero, plan, record, payments;

function evaluate(handle, source) {
    const bytes = encoder.encode(source);
    const size = Math.max(1, bytes.length);
    const ptr = vm.blood_alloc(size, 16) >>> 0;
    new Uint8Array(vm.memory.buffer, ptr, size).set(bytes);
    const code = vm.hbw_eval(handle, ptr, bytes.length);
    vm.blood_free(ptr, size);
    return code;
}

function read(handle, which = 1) {
    const size = 20000;
    const ptr = vm.blood_alloc(size, 16) >>> 0;
    const length = Math.min(vm.hbw_read(handle, which, ptr, size), size);
    const text = decoder.decode(new Uint8Array(vm.memory.buffer, ptr, length));
    vm.blood_free(ptr, size);
    return text;
}

const api = {
    async init() {
        const response = await fetch(binary);
        if (!response.ok) throw new Error(`Engine download failed: ${response.status}`);
        const bytes = new Uint8Array(await response.arrayBuffer());
        // Some static hosts already decode .gz files via Content-Encoding.
        const module = await WebAssembly.compile(bytes[0] === 0x1f
            ? await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
            : bytes);
        vm = new Engine(module).exports;
        box = new Sandbox({ module });
    },
    load(source) {
        const handle = vm.hbw_open(2e7, 64e6);
        if (evaluate(handle, source)) {
            const error = read(handle);
            vm.hbw_close(handle);
            return { error };
        }
        if (hero) vm.hbw_close(hero);
        hero = handle;
        return {};
    },
    frame(time, size) {
        const ptr = vm.blood_alloc(size, 16) >>> 0;
        const start = performance.now();
        new Uint8Array(vm.memory.buffer, ptr, size).fill(0);
        const code = vm.hbw_frame(hero, time, ptr, size);
        const ms = performance.now() - start;
        const px = new Uint8Array(vm.memory.buffer, ptr, size).slice();
        vm.blood_free(ptr, size);
        return code ? { error: read(hero) } : { px, ms, steps: vm.hbw_steps(hero) };
    },
    run(source) {
        const start = performance.now();
        const handle = vm.hbw_open(5e7, 64e6);
        const code = evaluate(handle, source);
        const ms = performance.now() - start;
        const out = read(handle, 0), value = read(handle);
        vm.hbw_close(handle);
        const again = performance.now();
        const fresh = vm.hbw_open(5e7, 64e6);
        evaluate(fresh, '[1, 2, 3].map(x => x * 2)');
        const next = read(fresh), nextMs = performance.now() - again;
        vm.hbw_close(fresh);
        return { code, ms, out, value, next, nextMs };
    },
    async agent(source, allowed) {
        const calls = [];
        const tools = Object.fromEntries(allowed.map(name => [name, invoices[name]]));
        const after = ({ tool, value }) => calls.push([tool, encoder.encode(JSON.stringify(value)).length]);
        try {
            const { value: answer } = await box.run(source, { tools, after });
            return { calls, answer: JSON.stringify(answer) ?? 'undefined' };
        } catch (error) {
            return { calls, error: error.message, line: error.line };
        }
    },
    async refund() {
        const tools = { refund: order => ({ order, receipt: ++payments }) };
        const pay = 'const result = await refund({ id: 17, cents: 500 });\n';
        if (record) {
            const { value: receipt } = await box.run(pay + 'return result.receipt.toString()', { tools, checkpoint: record });
            record = null;
            return {
                text: `The fixed script ran from line 1. The checkpoint supplied receipt #${receipt}, so the bank saw no second refund.`,
                payments,
                next: 'Plan again',
            };
        }
        if (!plan) {
            payments = 0;
            plan = await box.plan(pay, { tools });
            const [{ id, cents }] = plan.writes[0].args;
            return {
                text: `Refund $${cents / 100} for order ${id}? The mock bank hasn’t received a call yet.`,
                payments,
                next: 'Approve refund',
            };
        }
        const { checkpoint, writes } = plan;
        plan = null;
        try {
            await box.run(pay + 'return result.reciept.toString()', { tools, checkpoint, approve: [writes[0].id] });
        } catch (error) {
            if (!(error instanceof ScriptError) || error.code !== 'script' || !error.checkpoint) throw error;
            record = error.checkpoint;
            return {
                text: `Refund issued. Then a typo caused a ${error.kind} on line ${error.line}: “reciept” instead of “receipt”.`,
                payments,
                next: 'Fix and resume',
            };
        }
    },
};

self.onmessage = async ({ data: { id, method, args } }) => {
    try {
        self.postMessage({ id, value: await api[method](...args) });
    } catch (error) {
        self.postMessage({ id, error: error.message });
    }
};

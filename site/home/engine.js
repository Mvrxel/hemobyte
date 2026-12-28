import { Engine, Sandbox, ScriptError, Pause } from '../../wasm/src/sandbox.js';
import { start, resume as restore } from './harness.mjs';
import { results } from './tools.js';
import binary from '../../build/page.wasm.gz?url';
import { review, resume, tools } from './host.js';
import ci from './ci.txt?raw';

const encoder = new TextEncoder();
const decoder = new TextDecoder();
let vm, box, hero, plan, record, comments;
let paused;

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
    init(module) {
        vm = new Engine(module).exports;
        box = new Sandbox({ module });
    },
    async compile() {
        const response = await fetch(binary);
        if (!response.ok) throw new Error(`Engine download failed: ${response.status}`);
        const bytes = new Uint8Array(await response.arrayBuffer());
        // Some static hosts already decode .gz files via Content-Encoding.
        return WebAssembly.compile(bytes[0] === 0x1f
            ? await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
            : bytes);
    },
    async handoff(script, saved) {
        let reads = 0;
        const bindings = {
            results: { read: args => { reads++; return results(args); } },
            waitForRerun: { read: () => {
                if (!saved) throw new Pause();
                return ['parser.nestedImports'];
            } },
        };
        if (saved) {
            const answer = await restore(box, saved, bindings);
            return { reads, answer };
        }
        const paused = await start(box, script, bindings);
        return { ...paused, reads };
    },
    async volume() {
        const bytes = value => encoder.encode(JSON.stringify(value)).length;
        let input = 0;
        const run = args => {
            const rows = results(args).slice();
            for (let i = 0, count = 1000 - rows.length; i < count; i++) {
                rows.push({ id: i + 100, name: `suite.${i}.roundTrip`, status: 'passed' });
            }
            input += bytes(rows);
            return rows;
        };
        const { value: answer } = await box.run(ci, {
            input: { head: 'pr/42', preview: false }, tools: { results: { read: run } },
        });
        return { input, output: bytes(answer), answer };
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
    async review(head, saved, approval) {
        const calls = [];
        const after = ({ tool, args, value }) => calls.push({ tool, arg: args[0], value });
        const result = saved
            ? await resume(box, saved, approval, after)
            : await review(box, ci, head, after);
        if (result.status === 'done') return { calls, result: result.value };
        const [call] = result.pending;
        if (saved || !result.state || call?.reason !== 'approval' || call.tool !== 'preview') {
            throw new Error('Expected a saved comment preview awaiting approval.');
        }
        paused = { state: result.state, checkpoint: result.checkpoint };
        return { calls, call };
    },
    async agent(source) {
        const calls = [];
        const after = ({ tool, value }) => calls.push([tool, encoder.encode(JSON.stringify(value)).length]);
        try {
            const { value: answer } = await box.run(source, { tools, input: { head: 'pr/42', preview: false }, after });
            return { calls, answer: JSON.stringify(answer) ?? 'undefined' };
        } catch (error) {
            return { calls, error: error.message, line: error.line };
        }
    },
    save() {
        return paused;
    },
    async repair(script) {
        const fixed = script.replace('note.ID', 'note.id');
        const totals = {};
        // Each comparison starts with an empty local PR, including the run without a checkpoint.
        for (const mode of ['saved', 'fresh']) {
            const notes = [];
            const tools = {
                getPR: { read: pr => ({ head: `pr/${pr}` }) },
                getBuild: { read: head => ({ id: head }) },
                getReport: { read: ref => results({ ref }).filter(t => t.status === 'failed').map(t => t.name).join('\n') },
                comment: { write: (pr, body) => ({ id: notes.push({ pr, body }) }) },
            };
            let calls = 0, checkpoint;
            const after = () => { calls++; };
            try {
                await box.run(script, { tools, after });
            } catch (error) {
                if (!(error instanceof ScriptError) || error.kind !== 'TypeError' || error.line !== 5 || !error.checkpoint) throw error;
                checkpoint = error.checkpoint;
            }
            if (!checkpoint) throw new Error('Expected a typo on line 5.');
            totals.broken = { calls, comments: notes.length };
            await box.run(fixed, mode === 'saved' ? { tools, after, checkpoint } : { tools, after });
            totals[mode] = { calls, comments: notes.length };
        }
        return totals;
    },
    async retry() {
        const tools = { comment: data => ({ ...data, id: comments.push(data) }) };
        const write = 'const note = await comment({ pr: 42, body: "Rebase needed" })\n';
        if (record) {
            const { value: id } = await box.run(write + 'return note.id.toString()', { tools, checkpoint: record });
            record = null;
            return {
                text: `The fixed script ran from line 1. The checkpoint returned comment #${id} without creating another one.`,
                count: comments.length,
                next: 'Plan again',
            };
        }
        if (!plan) {
            comments = [];
            plan = await box.plan(write, { tools });
            const [{ pr, body }] = plan.writes[0].args;
            return {
                text: `Add “${body}” to the local preview of PR #${pr}?`,
                count: comments.length,
                next: 'Approve comment',
            };
        }
        const { checkpoint, writes } = plan;
        plan = null;
        try {
            await box.run(write + 'return note.ID.toString()', { tools, checkpoint, approve: [writes[0].id] });
        } catch (error) {
            if (!(error instanceof ScriptError) || error.code !== 'script' || !error.checkpoint) throw error;
            record = error.checkpoint;
            return {
                text: `Comment saved locally. ${error.kind} on line ${error.line}: note.ID is undefined.`,
                count: comments.length,
                next: 'Fix and retry',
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

import { test } from 'node:test';
import { appendFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import * as hemobyte from 'hemobyte';
import { cases } from './cases.mjs';
import { fails, same } from './check.mjs';

for (const [name, run] of Object.entries(cases(hemobyte))) test(name, run);

test('the append got through but its answer did not', async t => {
    const { Sandbox, Vm } = hemobyte, dir = mkdtempSync(`${tmpdir()}/append-`);
    t.after(() => rmSync(dir, { recursive: true }));
    for (const cell of [false, true]) for (const kind of ['run', 'idempotent', 'start']) {
        const file = `${dir}/${cell}-${kind}`, keys = [], waits = [], stop = new AbortController();
        const lost = () => { stop.abort(); return new Promise(() => {}); };
        const append = key => {
            if (!key || !keys.includes(key)) appendFileSync(file, 'paid\n');
            keys.push(key);
            if (!key) throw Error('lost');
            return kind === 'idempotent' && keys.length === 1 ? lost() : 42;
        };
        const tools = { pay: kind === 'run' ? { approve: true, run: append } : kind === 'idempotent' ? { idempotent: append }
            : { start: append, wait: job => waits.push(job) === 1 ? lost() : job } };
        let checkpoint = '';
        const store = text => { checkpoint += text; };
        const go = async (state, options) => {
            const box = new Sandbox(), source = cell ? 'await pay()' : 'return await pay()';
            const args = { checkpoint, store, ...options };
            if (!cell) return state ? box.resume(state, { tools, ...args }) : box.run(source, { tools, ...args });
            const session = box.session({ state, tools });
            try { return await (state ? session.resume(args) : session.run(source, args)); }
            finally { session.close(); }
        };
        const first = await go(undefined, { suspend: stop.signal }).catch(e => e);
        same(first.code, 'paused');
        if (kind === 'run') {
            const id = new Sandbox().pending(checkpoint)[0].id;
            await fails(go(first.state, { approve: [id] }), { code: 'host' });
            await fails(go(first.state), { reason: 'stale' });
            await fails(go(), { code: 'unknown_write' });
            same(await go(undefined, { answers: { [id]: { value: 42 } } }), 42);
            same(keys.length, 1);
        } else {
            same(await go(first.state), 42);
            const key = JSON.parse(checkpoint.split('\n')[0]).run + ':1';
            same([keys, waits], kind === 'start' ? [[key], [42, 42]] : [[key, key], []]);
        }
        same(readFileSync(file, 'utf8'), 'paid\n');
    }

    // A bare VM has no record. The host must find the receipt and settle the old promise.
    const vm = new Vm(), receipt = vm.deferred(), file = `${dir}/vm`;
    const append = () => appendFileSync(file, 'paid\n');
    vm.global.set('pay', vm.hostFunction('pay', () => { append(); return receipt.promise; }));
    vm.eval('let result; pay().then(n => result = n)');
    const state = vm.save({ old: receipt.promise });
    vm.free();
    const { vm: next, refs } = Vm.load(state, { functions: () => append });
    next.runJobs();
    same(refs.old.outcome().state, 'pending');
    next.deferred(refs.old).resolve(42);
    next.runJobs();
    same([next.eval('result'), readFileSync(file, 'utf8')], [42, 'paid\n']);
    next.free();
});

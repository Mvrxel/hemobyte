// What a run from a checkpoint has to do, in Node and in workerd like cases.mjs.
import { fails, same, sleep } from './check.mjs';

const EARLY = Date.UTC(2026, 0, 5);

/** Runs with fixed tools. `run` returns how the script ended and rejects only for a mistake of the host. */
const runs = ({ Sandbox, ScriptError }) => settings => {
    const box = new Sandbox(settings);
    return { box, run: async (script, options) => {
        try {
            return await box.run(script, options);
        } catch (error) {
            if (!(error instanceof ScriptError)) throw error;
            const { checkpoint, pending } = error;
            return { status: 'failed', error, checkpoint, pending };
        }
    } };
};

/** A bank whose refunds are real. */
function bank(createRuntime, { refund, ...options } = {}) {
    const paid = [], reads = [];
    const pay = ({ id, amount, ...rest }) => (paid.push({ id, amount, ...rest }), { receipt: paid.length });
    const tools = {
        listTickets: { read: project => (reads.push(project), [{ id: 17, cents: 500 }, { id: 18, cents: 250 }]) },
        refund: { write: refund ? (...args) => refund(pay, ...args) : pay },
        payOut: { approve: true, write: pay },
    };
    return { paid, reads, runtime: createRuntime({ tools, ...options }) };
}

export function checkpointCases(hemobyte) {
    const { Sandbox, ScriptError, ToolError, core, modules } = hemobyte, createRuntime = runs(hemobyte);
    return {
    async 'a crash at every line leaves one effect per call, from the top, after a repair or from state'() {
        const script = 'return [await pay(7), await pay(7)]';
        for (const kind of ['run', 'idempotent', 'start']) for (const route of ['top', 'repair', 'resume']) {
            // Refuse the next line, including the window between a real payment and its answer or job.
            for (let cut = 1; ; cut++) {
                const bank = new Map(), attempts = [], box = new Sandbox(), crash = new Error('crash');
                let record = '', lines = 0;
                const send = (key, n) => {
                    same(n, 7);
                    attempts.push(key);
                    if (!bank.has(key)) bank.set(key, bank.size + 1);
                    return bank.get(key);
                };
                const pay = kind === 'run' ? { write: n => send(attempts.length, n) }
                    : kind === 'idempotent' ? { idempotent: send }
                    : { start: (key, n) => ({ id: send(key, n) }), wait: job => {
                        same(record.includes(`"job":{"id":${job.id}}`), true);
                        return job.id;
                    } };
                const tools = { pay };
                const store = text => {
                    for (const line of text.trimEnd().split('\n')) {
                        if (lines === cut) throw crash;
                        record += line + '\n';
                        lines++;
                    }
                };
                let state;
                if (route === 'resume') {
                    const first = await box.run(script, { tools: { pay: { ...pay, approve: true } } });
                    state = first.state;
                    record = first.checkpoint;
                    lines = 1;
                    await box.resume(state, { tools, checkpoint: record, approve: first.pending.map(p => p.id), store }).catch(e => { if (e.cause !== crash) throw e; });
                } else await box.run(script, { tools, store }).catch(e => { if (e.cause !== crash) throw e; });
                if (lines < cut) break;
                const next = new Sandbox(), options = { tools, checkpoint: record, store: text => { record += text; } };
                const open = next.pending(record);
                if (state && cut === 1) {
                    options.approve = open.map(p => p.id);
                    same((await next.resume(state, options)).value, [1, 2]);
                } else {
                    if (state) await fails(next.resume(state, options), { reason: 'stale' });
                    if (open[0]?.reason === 'unknown') {
                        same(kind, 'run');
                        await fails(next.run(script, options), { code: 'unknown_write' });
                        if (bank.size) options.answers = { [open[0].id]: { value: bank.size } };
                        else options.approve = [open[0].id];
                    }
                    same((await next.run((route === 'repair' ? 'const fixed = true; ' : '') + script, options)).value, [1, 2], `${kind} ${route} ${cut}`);
                }
                same(bank.size, 2);
                if (kind === 'run') same(attempts.length, 2);
                else {
                    const run = JSON.parse(record.split('\n')[0]).run;
                    same(/^[\da-f-]{36}$/.test(run), true);
                    same([...bank.keys()], [`${run}:1`, `${run}:2`]);
                }
            }
        }
    },

    async 'a key follows a call through two suspensions, not another cell or another write'() {
        const box = new Sandbox(), keys = [], script = 'return await pay(7)';
        let suspend;
        const tools = { pay: { idempotent(key, n) {
            keys.push(key);
            if (!suspend) return n;
            suspend.abort();
            return new Promise(() => {});
        } } };
        let e;
        for (let i = 0; i < 2; i++) {
            suspend = new AbortController();
            const options = { tools, suspend: suspend.signal };
            e = await (i ? box.resume(e.state, { ...options, checkpoint: e.checkpoint }) : box.run(script, options));
            same([e.status, e.pending[0].reason], ['paused', 'running']);
        }
        suspend = null;
        const omitted = await box.run('await find(); throw 1', { tools: { ...tools, find: { read: () => 0 } }, checkpoint: e.checkpoint }).catch(e => e);
        same(omitted.pending, e.pending);
        await fails(box.run(script, { tools: { pay: () => 42 }, checkpoint: e.checkpoint }), { code: 'tool_answer' });
        same((await box.run(script, { tools, checkpoint: omitted.checkpoint })).value, 7);
        same(keys, Array(3).fill(keys[0]));
        const { checkpoint, pending: [{ id }] } = e;
        for (const source of ['return pay(8)', 'return 0']) {
            for (const method of ['run', 'plan']) await fails(box[method](source, { tools, checkpoint }), { code: 'different_write' });
        }
        await fails(box.run(script, { tools, checkpoint, approve: [id] }), { name: 'TypeError' });
        const answers = { [id]: { value: 42 } };
        same((await box.run(script, { tools: { pay: () => 0 }, checkpoint, answers })).value, 42);
        same((await box.resume(e.state, { tools, checkpoint, answers })).value, 42);
        const skipped = await box.run('await pay(8); throw 1', { tools, checkpoint, skip: [id] }).catch(e => e);
        same([skipped.code, skipped.pending, keys.length], ['script', e.pending, 4]);
        same(keys[3] === keys[0], false);
        const session = box.session({ tools, seed: 3 });
        try {
            for (let i = 0; i < 2; i++) same((await session.run('await pay(7)', { now: 100 })).value, 7);
            same(keys[4] === keys[5], false);
        } finally { session.close(); }
        const unknown = await box.run(script, { tools: { pay() { throw Error('lost'); } } }).catch(e => e);
        await fails(box.run(script, { tools, checkpoint: unknown.checkpoint }), { code: 'unknown_write' });
        same(keys.length, 6);
    },

    async 'new writes wait for open writes, retries wait only for made writes'() {
        const sent = [], tools = { pay: { idempotent(key, n) { sent.push(n); return n; } } };
        const { run } = createRuntime({ tools });
        for (const made of [0, 1, 2]) {
            const { checkpoint } = await run('pay(1); pay(2); throw 0', {
                tools: { pay: { idempotent: (key, n) => n === made ? n : new Promise(() => {}) } } });
            const miss = await run('return pay(3)', { checkpoint });
            same([miss.error.code, miss.error.made.map(e => e.args[0]), sent], ['different_write', [1, 2], []]);
            for (const [a, b] of [[1, 2], [2, 1]]) {
                const result = await run(`return [await pay(${a}), await pay(${b})]`, { checkpoint });
                if (made === b) same([result.error.code, sent], ['different_write', []]);
                else same([result.value, sent.splice(0)], [[a, b], made ? [b] : [a, b]]);
            }
            if (!made) {
                for (const source of ['return Promise.all([pay(3),pay(1)])', 'await pay(1); return pay(3)']) {
                    const result = await run(source, { checkpoint });
                    same([result.error.code, sent.splice(0)], ['different_write', [1]]);
                }
            }
        }
    },

    async 'an open write keeps the earlier error, clock and random numbers'() {
        const sent = [], script = 'try { await pay(0) } catch { return pay(Date.now() + Math.random()) }';
        const { run } = createRuntime({ tools: { pay: { idempotent(key, n) {
            sent.push(n);
            if (!n) throw new ToolError('no');
            if (sent.length === 2) throw Error('offline');
            return n;
        } } } });
        const first = await run(script, { now: 100, seed: 1 });
        const second = await run(script, { now: 200, seed: 2, checkpoint: first.checkpoint });
        same([first.error.code, second.value, sent], ['host', sent[1], [0, sent[1], sent[1]]]);
    },

    async 'a run without a keyed tool needs no random id'() {
        const { run } = createRuntime({ tools: { pay: () => 1 } });
        const record = async () => (await run('await pay(); throw 1', { seed: 1, now: 1 })).checkpoint;
        same(await record(), await record());
    },

    async 'withdrawing a retry does not withdraw the first request'() {
        const box = new Sandbox(), script = 'return pay()', keys = [];
        const tools = { pay: { idempotent(key) { keys.push(key); throw Error('lost'); } } };
        const first = await box.run(script, { tools }).catch(e => e);
        for (const before of [() => { throw new ToolError('no'); }, async () => { throw new ToolError('no'); }]) {
            const denied = await box.run(script, { tools, checkpoint: first.checkpoint, before }).catch(e => e);
            same([denied.code, denied.pending], ['host', first.pending]);
        }
        for (const checkpoint of ['', first.checkpoint]) {
            const paused = await box.run(script, { tools, ...checkpoint && { checkpoint }, before() { throw new hemobyte.Pause(); } });
            same(paused.pending, checkpoint ? first.pending : []);
            if (checkpoint) await fails(box.run(script, { tools, checkpoint: paused.checkpoint }), { code: 'host' });
        }
        same(keys, [keys[0], keys[0]]);
        for (const pay of [{ write() {}, start() {} }, { start() {} }, { idempotent() {}, read() {} }, { write() {}, wait() {} }]) {
            await fails(box.run(script, { tools: { pay } }), { name: 'TypeError' });
        }
    },

    async 'suspend waits for start and the store, not wait; only signal cancels a job'() {
        const box = new Sandbox(), script = 'return await deploy(7)', starts = [], waits = [], cancelled = [];
        const suspend = new AbortController(), signal = new AbortController();
        let record = '';
        const deploy = {
            approve: true,
            async start(key, n) { starts.push(key); suspend.abort(); return sleep(1, { id: n }); },
            wait(job) { waits.push(job); return new Promise(() => {}); },
            cancel(job) { cancelled.push(job); },
        };
        const tools = { deploy };
        const plan = await box.plan(script, { tools });
        same([plan.writes.length, starts.length], [1, 0]);
        record = plan.checkpoint;
        const e = await box.run(script, { tools, checkpoint: record, approve: [plan.writes[0].id], suspend: suspend.signal,
            async store(text) { await sleep(1); record += text; } });
        same([e.status, starts.length, waits, cancelled], ['paused', 1, [], []]);
        const [open] = box.pending(record);
        same([open.reason, open.job], ['running', { id: 7 }]);
        const refused = await box.resume(e.state, { tools, checkpoint: record, before() { throw new ToolError('no'); } }).catch(e => e);
        same([refused.code, refused.pending], ['host', [open]]);
        const later = await box.resume(e.state, { checkpoint: record, tools: { deploy: { ...deploy, wait() { throw new hemobyte.Pause(); } } } });
        same([later.status, later.pending], ['paused', [open]]);
        same((await box.resume(later.state, { checkpoint: later.checkpoint, tools: { deploy: { ...deploy, wait: job => job.id } } })).value, 7);
        const second = new Sandbox(), stop = new AbortController();
        const paused = await second.resume(e.state, { checkpoint: record, suspend: stop.signal, tools: { deploy: { ...deploy,
            wait(job) { stop.abort(); return deploy.wait(job); } } } });
        same([paused.status, waits, cancelled], ['paused', [{ id: 7 }], []]);
        const failed = await second.resume(paused.state, { checkpoint: paused.checkpoint, tools: { deploy: { ...deploy,
            wait() { throw Error('offline'); } } } }).catch(e => e);
        same([failed.code, failed.cause.message], ['host', 'offline']);
        const checkpoint = failed.checkpoint;
        await fails(box.run(script, { tools, checkpoint, timeoutMs: 20 }), { code: 'timeout' });
        same(cancelled, []);
        await fails(box.run(script, { checkpoint, signal: signal.signal, tools: { deploy: { ...deploy,
            wait(job) { signal.abort(); return deploy.wait(job); } } } }), { code: 'aborted' });
        same(cancelled, [{ id: 7 }]);
        const denied = await box.run(script, { checkpoint, tools: { deploy: { ...deploy,
            wait() { throw new ToolError('failed'); } } } }).catch(e => e);
        same(denied.code, 'script');
        await fails(box.run(script, { tools, checkpoint: denied.checkpoint }), { code: 'script' });
        same(starts.length, 1);
    },

    async 'too many pending calls is no answer to a retry'() {
        const box = new Sandbox(), keys = [], source = 'return pay(7)';
        const tools = { pay: { idempotent(key) { keys.push(key); throw Error('lost'); } } };
        const first = await box.run(source, { tools }).catch(e => e);
        const pause = { pay: { idempotent() { throw new hemobyte.Pause(); } } };
        const paused = await box.run(source, { tools: pause, checkpoint: first.checkpoint }).catch(e => e);
        for (const resume of [false, true]) {
            const none = new Sandbox({ pendingCalls: 0 });
            const full = await (resume ? none.resume(paused.state, { tools, checkpoint: paused.checkpoint })
                : none.run(source, { tools, checkpoint: first.checkpoint })).catch(e => e);
            same([full.code, full.pending], ['script', first.pending]);
            await fails(box.run(source, { tools, checkpoint: full.checkpoint }), { code: 'host' });
        }
        same(keys, [keys[0], keys[0], keys[0]]);
        const plan = await box.plan(source, { tools, checkpoint: first.checkpoint });
        same([plan.writes, box.pending(plan.checkpoint)], [[], first.pending]);
    },

    async 'resume can answer a write the script has not reached yet'() {
        const box = new Sandbox(), script = 'return [await pay(1), await pay(2)]';
        const tools = { pay: { idempotent: () => new Promise(() => {}) }, read: { read: () => new Promise(() => {}) } };
        const first = await box.run('pay(1); pay(2); throw 0', { tools }).catch(e => e);
        const pause = { ...tools, pay: { idempotent() { throw new hemobyte.Pause(); } } };
        const p = await box.run(script, { tools: pause, checkpoint: first.checkpoint }).catch(e => e);
        const answers = Object.fromEntries(p.pending.map(({ id, args }) => [id, { value: args[0] }]));
        same((await box.resume(p.state, { tools: pause, checkpoint: p.checkpoint, answers })).value, [1, 2]);
        const source = 'await pay(1); read(); return await pay(2)';
        const stopped = await box.run(source, { tools: pause, checkpoint: first.checkpoint }).catch(e => e);
        for (const resume of [false, true]) {
            const one = new Sandbox({ pendingCalls: 1 }), opts = { tools: { ...tools, pay: { idempotent: () => 1 } } };
            const full = await (resume ? one.resume(stopped.state, { ...opts, checkpoint: stopped.checkpoint })
                : one.run(source, { ...opts, checkpoint: first.checkpoint })).catch(e => e);
            same([full.code, full.pending], ['script', [first.pending[1]]]);
        }
    },

    async 'skip never swaps equal open and made writes'() {
        const box = new Sandbox();
        for (const open of [0, 1]) {
            let i = 0;
            const first = await box.run('pay(7); pay(7); throw 0', { tools: { pay: { idempotent: () => i++ === open ? new Promise(() => {}) : 'made' } } }).catch(e => e);
            const tools = { pay: { idempotent: () => 'open' } }, checkpoint = first.checkpoint;
            const missing = await box.run('return 1', { tools, checkpoint }).catch(e => e);
            for (const { id } of missing.made) same((await box.run('return Promise.all([pay(7),pay(7)])', { tools, checkpoint, skip: [id] })).value, open ? ['made', 'open'] : ['open', 'made']);
        }
    },

    async 'a failed job stays failed across an unrelated run'() {
        const box = new Sandbox(), starts = [], tools = { read: { read: () => 1 }, pay: {
            start(key) { starts.push(key); return 2; }, wait() { throw new ToolError('failed'); },
        } };
        let checkpoint;
        for (const source of ['return pay()', 'await read(); throw 1', 'return pay()']) {
            const e = await box.run(source, { tools, ...checkpoint && { checkpoint } }).catch(e => e);
            same(e.code, 'script');
            checkpoint = e.checkpoint;
        }
        same(starts.length, 1);
    },

    async 'a paused job still gets cancel and a late job has no answer'() {
        const signal = new AbortController(), cancelled = [], box = new Sandbox();
        const tools = { pay: { start: (k, n) => n, cancel: n => cancelled.push(n), async wait(n) {
            if (n === 1) throw new hemobyte.Pause();
            await sleep(5); signal.abort(); return new Promise(() => {});
        } } };
        await fails(box.run('return Promise.all([pay(1),pay(2)])', { tools, signal: signal.signal }), { code: 'aborted' });
        same(cancelled, [1, 2]);
        for (const kind of ['signal', 'suspend']) {
            const stop = new AbortController(), seen = [];
            const pay = { start() { stop.abort(); return sleep(5, 7); }, wait: () => seen.push('wait'), cancel: () => 9 };
            const done = box.run(kind === 'signal' ? 'return pay()' : 'pay(); return 1', { tools: { pay }, [kind]: stop.signal, after: v => seen.push(v) });
            if (kind === 'signal') await fails(done, { code: 'aborted' }); else same((await done).value, 1);
            await sleep(15);
            same(seen, []);
        }
    },

    async 'cancel starts every job and waits only until the deadline'() {
        const signal = new AbortController(), seen = [];
        const { run } = createRuntime({ tools: { pay: {
            start: (key, n) => n,
            wait(n) { if (n === 2) signal.abort(); return new Promise(() => {}); },
            cancel(n) { seen.push(n); if (n === 2) throw Error('offline'); return new Promise(() => {}); },
        } } });
        const result = await run('return Promise.all([pay(1),pay(2)])', { timeoutMs: 100, signal: signal.signal });
        same([result.error.code, seen], ['aborted', [1, 2]]);
    },

    async 'approved calls at the pending limit go out in the same attempt'() {
        for (const script of ['pay(1); pay(2); pay(3); return 7', 'return await Promise.race([pay(1), pay(2), pay(3)])']) {
            const paid = [], pay = { approve: true, write: n => { paid.push(n); return sleep(1, n) } };
            const { run } = createRuntime({ tools: { pay }, pendingCalls: 1 });
            const first = await run(script);
            const approve = first.pending.map(p => p.id);
            same(approve.length, 3);
            const result = await run(script, { checkpoint: first.checkpoint, approve });
            same([result.status, paid], ['done', [1, 2, 3]], script);
        }
    },

    async 'approved writes wait for room after the script ends'() {
        const paid = [], pay = { approve: true, write: async n => paid.push(n) };
        const { run } = createRuntime({ tools: { pay }, pendingCalls: 1 });
        const script = 'pay(1); pay(2); return 7', first = await run(script);
        const options = { checkpoint: first.checkpoint, approve: first.pending.map(p => p.id) };
        for (const hook of ['before', 'store']) {
            paid.length = 0;
            const result = await run(script, { ...options, [hook]: () => sleep(5) });
            same([result.status, result.value, paid], ['done', 7, [1, 2]], hook);
        }
        paid.length = 0;
        const stop = new AbortController();
        stop.abort();
        const paused = await run(script, { ...options, approve: options.approve.slice(0, 1), suspend: stop.signal });
        same([paused.status, paused.pending.map(p => p.args), paid], ['paused', [[2]], []]);
        const late = await run(script, { ...options, before: () => new Promise(() => {}), timeoutMs: 30 });
        same([late.error.code, late.pending, paid], ['timeout', [], []]);
        same([(await run(script, { checkpoint: late.checkpoint })).value, paid], [7, [1, 2]]);
    },

    async 'an unawaited read frees room for an approved write'() {
        const paid = [], pay = { approve: true, write: async n => paid.push(n) };
        const read = { read: () => sleep(5, 1) };
        const { run } = createRuntime({ tools: { read, pay }, pendingCalls: 1 });
        const script = 'read(); pay(2); return 7', first = await run(script);
        const options = { checkpoint: first.checkpoint, approve: first.pending.map(p => p.id) };
        const result = await run(script, options);
        same([result.status, result.value, paid], ['done', 7, [2]]);
        paid.length = 0;
        const slow = { read: () => new Promise(() => {}) };
        const late = await run(script, { ...options, timeoutMs: 30, tools: { read: slow, pay } });
        same([late.error.code, late.pending, paid], ['timeout', [], []]);
        const stop = new AbortController();
        const waiting = run(script, { ...options, suspend: stop.signal });
        stop.abort();
        const paused = await waiting;
        same([paused.status, !!paused.checkpoint, !!paused.state, paid], ['paused', true, false, []]);
        same([(await run(script, { checkpoint: late.checkpoint })).value, paid], [7, [2]]);
    },

    async 'a fixed read cannot take a write before a pause'() {
        const paid = [], read = o => Object.keys(o)[0] === 'b';
        const pay = { readWhen: read, write: o => read(o) ? 'read' : `payment ${paid.push(o)}` };
        const tools = { pay, gate: { approve: true, write: () => 1 } }, { run, box } = createRuntime({ tools });
        const first = await run('await pay({a:1,b:2}); throw Error("oops")');
        const source = 'const x = await pay({b:2,a:1}); await gate(); return [x, await pay({a:1,b:2})]';
        const fixed = { checkpoint: first.checkpoint, tools: { ...tools, pay: { read: pay.write } } };
        const next = await run(source, fixed);
        same(next.error.code, 'different_write');
        const paused = await run(source, { ...fixed, skip: next.error.made.map(m => m.id) });
        const value = (await box.resume(paused.state, { tools, checkpoint: paused.checkpoint, approve: paused.pending.map(p => p.id) })).value;
        same([value, paid.length], [['read', 'payment 1'], 1]);
    },

    async 'a refusal belongs to the write and not an equal read'() {
        const paid = [], read = o => Object.keys(o)[0] === 'b';
        const pay = { readWhen: read, write: o => { if (read(o)) return 'read'; if (paid.push(o) === 1) throw Error('lost'); return 'paid' } };
        const { run } = createRuntime({ tools: { pay } });
        const first = await run('await pay({a:1,b:2})');
        const next = await run('return await Promise.all([pay({b:2,a:1}), pay({a:1,b:2})].map(p => p.catch(e => e.message)))',
            { checkpoint: first.checkpoint, answers: { [first.pending[0].id]: { error: 'denied' } } });
        same([next.value, paid.length], [['read', 'denied'], 1]);
    },

    async 'an approval belongs to the write and not an equal read'() {
        const read = o => Object.keys(o)[0] === 'b';
        const pay = { readWhen: read, approve: o => !read(o), write: o => read(o) ? 'read' : 'paid' };
        const { run } = createRuntime({ tools: { pay } });
        const first = await run('await pay({a:1,b:2})');
        const next = await run('return [await pay({b:2,a:1}), await pay({a:1,b:2})]',
            { checkpoint: first.checkpoint, approve: first.pending.map(p => p.id) });
        same([next.status, next.value], ['done', ['read', 'paid']]);
    },

    async 'changing a write to a read leaves the made write to repeat'() {
        const pay = { write: () => 1 }, { run } = createRuntime({ tools: { pay } });
        const first = await run('await pay(); throw Error("oops")');
        for (const approve of [false, () => false]) {
            const next = await run('return await pay()', { checkpoint: first.checkpoint, tools: { pay: { read: pay.write, approve } } });
            same(next.error?.code, 'different_write');
        }
    },

    async 'a read marked per call cannot take the answer of an equal write'() {
        const paid = [], reads = [], read = o => Object.keys(o)[0] === 'b';
        const pay = { readWhen: read, write: o => read(o) ? (reads.push(o), 'read') : `payment ${paid.push(o)}` };
        const tools = { pay, gate: { approve: true, write: () => 1 } }, { run, box } = createRuntime({ tools });
        const first = await run('await pay({a:1,b:2}); await pay({b:2,a:1}); throw Error("oops")');
        const source = 'const x = await pay({b:2,a:1}); await gate(); return [x, await pay({a:1,b:2})]';
        const missing = await run(source, { checkpoint: first.checkpoint });
        same([missing.error.code, paid.length, reads.length], ['different_write', 1, 2]);
        // With skip the script may wait at the gate before repeating the write.
        const paused = await run(source, { checkpoint: first.checkpoint, skip: missing.error.made.map(m => m.id) });
        const value = (await box.resume(paused.state, { tools, checkpoint: paused.checkpoint, approve: paused.pending.map(p => p.id) })).value;
        same([value, paid.length, reads.length], [['read', 'payment 1'], 1, 3]);
    },

    async 'a held read marked per call leaves an equal write to repeat'() {
        const read = o => Object.keys(o)[0] === 'b';
        const { run } = createRuntime({ tools: { pay: { readWhen: read, approve: read, write: () => 1 } } });
        const first = await run('await Promise.all([pay({b:2,a:1}), pay({a:1,b:2})])');
        const next = await run('return await pay({b:2,a:1})', { checkpoint: first.checkpoint, approve: first.pending.map(p => p.id) });
        same(next.error?.code, 'different_write');
    },

    async 'a read value given to an attempt without calls expires'() {
        const { run } = createRuntime({ tools: { get: { approve: true, read: () => 42 } } });
        const script = 'return await get()', first = await run(script);
        const next = await run('throw Error("no call")', { checkpoint: first.checkpoint, answers: { [first.pending[0].id]: { value: 5 } } });
        const last = await run(script, { checkpoint: next.checkpoint });
        same([last.status, last.pending.length], ['paused', 1]);
    },

    async 'the id distinguishes a read from a write on another branch'() {
        const tools = { pay: { approve: true, read: () => 1 } }, { run, box } = createRuntime({ tools });
        const { checkpoint } = await box.plan('return 0', { tools, now: 100 });
        const script = 'return await pay(1)', read = await run(script, { checkpoint });
        const write = await run(script, { checkpoint, tools: { pay: { approve: true, write: () => 1 } } });
        same(read.pending[0].id !== write.pending[0].id, true);
    },

    async 'a corrected script goes on without repeating a write'() {
        for (const later of [false, true]) {
            const { runtime, paid, reads } = bank(createRuntime, later ? { refund: async (pay, order) => (await sleep(1), pay(order)) } : {});
            const script = end => `const tickets = await listTickets(input);
                for (const { id, cents } of tickets) await refund({ id, amount: cents, at: Date.now(), key: Math.random() });
                ${end}`;
            const first = await runtime.run(script('return tickets.lenght.toFixed()'), { input: 'web', now: EARLY });
            same([first.status, first.error.code, first.error.line, first.pending], ['failed', 'script', 3, []]);
            same([paid.length, reads.length], [2, 1]);
            const second = await runtime.run(script('return tickets.length'), { input: 'web', checkpoint: first.checkpoint });
            same(second, { status: 'done', value: 2, unhandled: [] });
            same([paid.length, reads.length, paid[0].at], [2, 1, EARLY]);
            const more = await runtime.run(script('return [await refund({ id: 19, amount: 1 }), Date.now()]'), { input: 'web', checkpoint: first.checkpoint, now: EARLY + 1000 });
            same([more.status, more.value], ['done', [{ receipt: 3 }, EARLY + 1000]]);
        }
    },

    async 'another write than the one that was made stops the run'() {
        const { runtime, paid } = bank(createRuntime);
        const script = (amount, rest = '') => `const [ticket] = await listTickets();\nconst done = await refund({ id: ticket.id, amount: ${amount} });\n${rest}`;
        const first = await runtime.run(script(500, 'done.missing.field'));
        for (const [other, tried, line, column] of [
            [script(400), { tool: 'refund', args: [{ id: 17, amount: 400 }] }, 2, 26],
            [`try { await refund({ id: 17, amount: 400 }) } catch {} return 1`, { tool: 'refund', args: [{ id: 17, amount: 400 }] }, 1, 19],
            ['return 1', null, 0, 0],
        ]) {
            const { status, error, checkpoint, pending } = await runtime.run(other, { checkpoint: first.checkpoint });
            same([status, error instanceof ScriptError, error.code, error.line, error.column], ['failed', true, 'different_write', line, column], other);
            const [{ id }] = error.made;
            same([error.made, error.tried, pending], [[{ id, tool: 'refund', args: [{ id: 17, amount: 500 }] }], tried, []]);
            for (const text of tried ? ['refund({"id":17,"amount":500})', 'refund({"id":17,"amount":400})'] : ['refund({"id":17,"amount":500})']) same(error.message.includes(text), true, error.message);
            same([error.message.includes('skip'), error.hint.includes('skip'), error.hint.includes(id)], [false, true, true]);
            same(checkpoint, first.checkpoint);
        }
        // The order of the members of an object does not make another call.
        same((await runtime.run('return await refund({ amount: 500, id: 17 })', { checkpoint: first.checkpoint })).value, { receipt: 1 });
        same(paid.length, 1);
        // An error of the script itself comes first.
        same((await runtime.run('null.x', { checkpoint: first.checkpoint })).error.code, 'script');
    },

    async 'the host can allow a script to leave out one write that was made'() {
        const { runtime, paid } = bank(createRuntime);
        const first = await runtime.run('await refund({ id: 17, amount: 500 }); await refund({ id: 18, amount: 1 }); null.x');
        const run = (script, options) => runtime.run(script, { checkpoint: first.checkpoint, ...options });
        const { error, checkpoint } = await run('await listTickets(); return await refund({ id: 17, amount: 400 })');
        same(error.made.map(({ args }) => args[0].id), [17, 18]);
        // A call keeps its id in every later checkpoint.
        same(error.made.map(({ id }) => id), (await run('return 1')).error.made.map(({ id }) => id));
        // One allowance covers one write.
        const one = await run('return await refund({ id: 17, amount: 400 })', { checkpoint, skip: [error.made[0].id] });
        same([one.status, one.error.made.map(({ args }) => args[0].id), paid.length], ['failed', [18], 2]);
        // It stays in the checkpoint, and a write that the script still makes is not sent twice.
        const both = await runtime.run('await refund({ id: 17, amount: 500 }); await refund({ id: 18, amount: 1 }); return await refund({ id: 17, amount: 400 })', { checkpoint: one.checkpoint });
        same([both.status, both.value, paid.length], ['done', { receipt: 3 }, 3]);
        const other = await runtime.run('await refund({ id: 18, amount: 1 }); return await refund({ id: 17, amount: 300 })', { checkpoint: one.checkpoint });
        same([other.status, paid.length], ['done', 4]);
        for (const skip of [[1], ['1'], 1]) await fails(run('return 1', { skip }), { name: 'TypeError', message: /skip is not|write that was made/ });
    },

    async 'a write that did nothing may change, and the same call goes out again'() {
        let refuse = true;
        const { runtime, paid } = bank(createRuntime, { refund: (pay, order) => {
            if (refuse) throw new ToolError('invalid id');
            return pay(order);
        } });
        const first = await runtime.run('await refund({ id: "17", amount: 5 })');
        same([first.status, first.error.message, first.pending], ['failed', 'Error: invalid id', []]);
        refuse = false;
        same((await runtime.run('return await refund({ id: 17, amount: 5 })', { checkpoint: first.checkpoint })).status, 'done');
        same((await runtime.run('return 1', { checkpoint: first.checkpoint })).status, 'done');
        same((await runtime.run('return await refund({ id: "17", amount: 5 })', { checkpoint: first.checkpoint })).status, 'done');
        same(paid.map(({ id }) => id), [17, '17']);
        // With a made write after the answer, the way to that write stays the same.
        refuse = true;
        const script = end => `try { await refund({ id: 1, amount: 5 }) } catch (e) { await payOut({ id: 2, amount: 5, why: e.message }) } ${end}`;
        const waits = await runtime.run(script('null.x'));
        const made = await runtime.run(script('null.x'), { checkpoint: waits.checkpoint, approve: waits.pending.map(({ id }) => id) });
        same([made.status, made.error.code], ['failed', 'script']);
        refuse = false;
        same((await runtime.run(script('return 1'), { checkpoint: made.checkpoint })).status, 'done');
        same(paid.slice(2), [{ id: 2, amount: 5, why: 'invalid id' }]);
    },

    async 'a failure in a group of writes can be tried again'() {
        let refuse = true;
        const { runtime, paid } = bank(createRuntime, { refund: async (pay, order) => {
            await sleep(order.id);
            if (order.id === 2 && refuse) throw new ToolError('busy');
            return pay(order);
        } });
        const script = 'return (await Promise.all([1, 2, 3].map(id => refund({ id, amount: 1 })))).length';
        const first = await runtime.run(script);
        // The run waits for the third write, although the script has failed.
        same([first.status, first.pending, paid.map(({ id }) => id)], ['failed', [], [1, 3]]);
        refuse = false;
        const second = await runtime.run(script, { checkpoint: first.checkpoint });
        same([second.status, second.value, paid.map(({ id }) => id)], ['done', 3, [1, 3, 2]]);
    },

    async 'equal calls keep their own answers when one of them failed'() {
        let calls = 0;
        const { runtime, paid } = bank(createRuntime, { refund: async (pay, order) => {
            const fail = order.id === 5 && ++calls === 1;
            await sleep(fail ? 30 : 1);
            if (fail) throw new ToolError('busy');
            return pay(order);
        } });
        const script = `const twice = [refund({ id: 5 }), refund({ id: 5 }).then(({ receipt }) => refund({ id: 6, receipt }))];
            await Promise.allSettled(twice);
            return (await Promise.all(twice)).length`;
        const first = await runtime.run(script);
        same([first.status, paid.map(({ id }) => id)], ['failed', [5, 6]]);
        const second = await runtime.run(script, { checkpoint: first.checkpoint });
        same([second.status, second.value, paid.map(({ id }) => id)], ['done', 2, [5, 6, 5]]);
    },

    async 'a call that was one too many fails again if a write came after it'() {
        const { runtime, paid } = bank(createRuntime, { pendingCalls: 2, refund: async (pay, order) => (await sleep(1), pay(order)) });
        const script = end => `const all = await Promise.all([1, 2, 3].map(id => { try { return refund({ id }) } catch (e) { return e.name } }));
            await refund({ id: 4, all }); ${end}`;
        const first = await runtime.run(script('null.x'));
        const second = await runtime.run(script('return all'), { checkpoint: first.checkpoint });
        same([second.status, second.value, paid.map(({ id }) => id)], ['done', [{ receipt: 1 }, { receipt: 2 }, 'RangeError'], [1, 2, 4]]);
    },

    async 'the host decides about a write with an unknown outcome'() {
        for (const later of [false, true]) {
            let fail = true;
            const lost = pay => { if (fail) throw new TypeError('connection lost'); return pay({ id: 7, amount: 7 }) };
            const { runtime, paid } = bank(createRuntime, { refund: later ? async (...args) => (await sleep(1), lost(...args)) : lost });
            const script = 'try { return await refund({ id: 7 }) } catch (e) { return e.message }';
            const first = await runtime.run(script);
            same([first.status, first.error.code, first.error.cause.message], ['failed', 'host', 'connection lost']);
            const [{ id }] = first.pending;
            same(first.pending, [{ id, tool: 'refund', args: [{ id: 7 }], reason: 'unknown' }]);
            const { checkpoint } = first, asked = await runtime.run(script, { checkpoint });
            same([asked.status, asked.error.code, asked.pending, asked.checkpoint], ['failed', 'unknown_write', first.pending, checkpoint]);
            fail = false;
            same((await runtime.run(script, { checkpoint, answers: { [id]: { value: { receipt: 'x' } } } })).value, { receipt: 'x' });
            same((await runtime.run(script, { checkpoint, answers: { [id]: { error: 'it never arrived' } } })).value, 'it never arrived');
            same(paid.length, 0);
            same((await runtime.run(script, { checkpoint, approve: [id] })).value, { receipt: 1 });
            same(paid.length, 1);
        }
    },

    async 'a write that answers after the end of the script is known'() {
        const { runtime, paid } = bank(createRuntime, { refund: async (pay, order) => (await sleep(5), pay(order)) });
        const first = await runtime.run('refund({ id: 1 }); null.x');
        same([first.error.code, first.pending, paid.length], ['script', [], 1]);
        same([(await runtime.run('return await refund({ id: 1 })', { checkpoint: first.checkpoint })).value, paid.length], [{ receipt: 1 }, 1]);
    },

    async 'a write that is still on its way when time runs out is unknown'() {
        const { runtime } = bank(createRuntime, { refund: () => sleep(200) });
        const { status, error, pending } = await runtime.run('await refund({ id: 1 })', { timeoutMs: 20 });
        same([status, error.code, pending.map(({ reason }) => reason)], ['failed', 'timeout', ['unknown']]);
        const loop = await runtime.run('refund({ id: 1 }); for (;;);', { timeoutMs: 20 });
        same([loop.status, loop.error.code, loop.pending.length], ['failed', 'timeout', 1]);
        const control = new AbortController();
        setTimeout(() => control.abort(new Error('enough')), 5);
        const stopped = await runtime.run('await refund({ id: 1 })', { signal: control.signal });
        same([stopped.status, stopped.error.code, stopped.error.cause.message, stopped.pending.length], ['failed', 'aborted', 'enough', 1]);
    },

    async 'a run pauses until a person has approved exactly its calls'() {
        const { runtime, paid, reads } = bank(createRuntime);
        const script = amount => `const all = [payOut({ id: 1, amount: ${amount} }), payOut({ id: 2, amount: 5 }), listTickets()];
            return (await Promise.allSettled(all)).map(r => r.reason?.message ?? r.value)`;
        const first = await runtime.run(script(5));
        same([first.status, paid.length, reads.length], ['paused', 0, 1]);
        same(first.pending.map(({ args, reason }) => [args[0].id, reason]), [[1, 'approval'], [2, 'approval']]);
        const [one, two] = first.pending.map(({ id }) => id), resume = (script, options, checkpoint = first.checkpoint) => runtime.run(script, { checkpoint, ...options });
        same((await resume(script(5))).pending, first.pending);
        const half = await resume(script(5), { approve: [one] });
        same([half.status, half.pending.map(({ args }) => args[0].id), paid.map(({ id }) => id)], ['paused', [2], [1]]);
        const refused = await resume(script(5), { answers: { [half.pending[0].id]: { error: 'Ann said no' } } }, half.checkpoint);
        same([refused.status, refused.value, paid.length], ['done', [{ receipt: 1 }, 'Ann said no', [{ id: 17, cents: 500 }, { id: 18, cents: 250 }]], 1]);
        // An approval is for the exact call.
        const other = await resume(script(6), { approve: [one, two] });
        same([other.status, other.pending.map(({ args }) => args[0]), paid.slice(1)], ['paused', [{ id: 1, amount: 6 }], [{ id: 2, amount: 5 }]]);
        // A call that waited was never made, so a corrected script may drop it.
        same((await resume('return 1')).status, 'done');
        same(reads.length, 1);
        // A script that does not wait for its answer waits for the person all the same.
        same((await runtime.run('payOut({ id: 3 }); return 1')).status, 'paused');
        // Of two equal calls the person approved the second. A script that makes the call once gets the answer of that one, and nobody is asked again.
        const twice = 'await Promise.all([payOut({ id: 4 }), payOut({ id: 4 })])', both = await runtime.run(twice);
        const later = await resume(twice, { approve: [both.pending[1].id] }, both.checkpoint);
        same([later.status, later.pending, paid.length], ['paused', [both.pending[0]], 3]);
        same(await resume('return await payOut({ id: 4 })', {}, later.checkpoint), { status: 'done', value: { receipt: 3 }, unhandled: [] });
        same(paid.length, 3);
        // An id is good for its call, also if another checkpoint has a call in the same place.
        const [strange] = (await runtime.run('payOut({ id: 9 })')).pending;
        same(strange.id.split('-')[0], one.split('-')[0]);
        for (const approve of [[1], ['1'], [strange.id], [other.pending[0].id], 'x']) await fails(resume('return 1', { approve }), { name: 'TypeError' });
    },

    async 'a later checkpoint still has every write that was made'() {
        const { runtime, paid, reads } = bank(createRuntime);
        const first = await runtime.run('await refund({ id: 1, amount: 1 }); await refund({ id: 2, amount: 2 }); null.x');
        // This one does something new and fails before it reaches the second write.
        const second = await runtime.run('await listTickets(); await refund({ id: 1, amount: 1 }); null.y', { checkpoint: first.checkpoint });
        same([second.status, reads.length], ['failed', 1]);
        const third = await runtime.run('await refund({ id: 1, amount: 1 }); return await refund({ id: 2, amount: 3 })', { checkpoint: second.checkpoint });
        same([third.error.code, third.error.made.map(({ args }) => args[0].id)], ['different_write', [2]]);
        const done = await runtime.run('await listTickets(); await refund({ id: 1, amount: 1 }); return await refund({ id: 2, amount: 2 })', { checkpoint: second.checkpoint });
        same([done.value, paid.length, reads.length], [{ receipt: 2 }, 2, 1]);
        // The ids in an error are those of the checkpoint beside it.
        const skipped = await runtime.run('return await refund({ id: 9, amount: 9 })', { checkpoint: third.checkpoint, skip: third.error.made.map(({ id }) => id) });
        same([skipped.error.made.map(({ args }) => args[0].id)], [[1]]);
    },

    async 'a later checkpoint still has the decisions that the script did not reach'() {
        const { runtime, paid } = bank(createRuntime);
        const script = end => `const all = await Promise.allSettled([payOut({ id: 1 }), payOut({ id: 2 })]); ${end}; return all.map(r => r.value ?? r.reason.message)`;
        const first = await runtime.run(script(''));
        const [one, two] = first.pending.map(({ id }) => id);
        // This one does something new, and never makes the two calls.
        const second = await runtime.run('await listTickets(); null.x', { checkpoint: first.checkpoint, approve: [one], answers: { [two]: { error: 'Ann said no' } } });
        same([second.status, second.pending, paid.length], ['failed', [], 0]);
        const third = await runtime.run(script(''), { checkpoint: second.checkpoint });
        same([third.status, third.value, paid.length], ['done', [{ receipt: 1 }, 'Ann said no'], 1]);
    },

    async 'an approval covers one attempt'() {
        let refuse = true;
        const shop = createRuntime({ tools: { pay: { approve: true, write: () => { if (refuse) throw new ToolError('no money'); return 'paid' } } } });
        const first = await shop.run('return await pay(1)');
        const second = await shop.run('return await pay(1)', { checkpoint: first.checkpoint, approve: [first.pending[0].id] });
        same([second.status, second.error.message, second.pending], ['failed', 'Error: no money', []]);
        refuse = false;
        const third = await shop.run('return await pay(1)', { checkpoint: second.checkpoint });
        same([third.status, third.pending.length], ['paused', 1]);
        same((await shop.run('return await pay(1)', { checkpoint: third.checkpoint, approve: [third.pending[0].id] })).value, 'paid');
    },

    async 'the clock stands still until every write is repeated'() {
        const { runtime, paid } = bank(createRuntime);
        const first = await runtime.run('await refund({ at: Date.now() }); null.x', { now: EARLY });
        const second = await runtime.run('await listTickets(); await refund({ at: Date.now() }); await listTickets(); return Date.now()', { checkpoint: first.checkpoint });
        same([second.status, second.value > EARLY + 1e6, paid.length], ['done', true, 1]);
    },

    async 'a read never tells less than the writes before it'() {
        let open = true;
        const reads = [], runtime = createRuntime({ tools: {
            get: { read: id => (reads.push(id), open ? 'open' : 'closed') },
            close: { write: async () => { await sleep(1); open = false; return true } },
        } });
        // The first script reads before the close and beside it.
        const first = await runtime.run('await get(1); const it = close(1); await get(1); await it; null.x');
        same([first.status, reads.length], ['failed', 2]);
        const fixed = await runtime.run('await close(1); return await get(1)', { checkpoint: first.checkpoint });
        same([fixed.value, reads.length], ['closed', 3]);
        const again = await runtime.run('const before = await get(1), it = close(1), beside = await get(1); await it; return [before, beside]', { checkpoint: first.checkpoint });
        same([again.value, reads.length], [['open', 'open'], 3]);
    },

    async 'a damaged checkpoint starts no script'() {
        const { runtime, paid, reads } = bank(createRuntime);
        const { checkpoint } = await runtime.run('await refund({ id: 1 }); null.x');
        const cut = checkpoint.split('\n').slice(1).join('\n');
        for (const [text, message] of [[checkpoint.replace('"version":2', '"version":1'), /version 1.*version 2/], [cut, /first line/], ['x', /not what a run wrote/],
            ['\n', /empty/], [checkpoint.replace('"id":1', '"id":0'), /damaged/], [checkpoint + '{"step":"sent","id":7}', /damaged/]]) {
            await fails(runtime.run('await listTickets()', { checkpoint: text }), { name: 'TypeError', message }, text);
        }
        await fails(runtime.run('return 1', { checkpoint: { checkpoint } }), { name: 'TypeError', message: /string/ });
        same([paid.length, reads.length], [1, 0]);
        // A store may write the JSON of a line in another way.
        const other = checkpoint.trim().split('\n').map(line => JSON.stringify(Object.fromEntries(Object.entries(JSON.parse(line)).sort()))).join('\n');
        same((await runtime.run('return await refund({ id: 1 })', { checkpoint: other })).value, { receipt: 1 });
    },

    async 'a run whose record gets too long goes on without it'() {
        const { runtime, paid } = bank(createRuntime, { checkpointBytes: 2 ** 20 });
        const script = end => `for (let id = 0; id < 12; id++) await refund({ id, note: "x".repeat(1e5) }); ${end}`;
        const { error } = await runtime.run(script('null.x'));
        same([error.code, error.checkpoint, error.pending, /checkpointBytes/.test(error.warning), paid.length], ['script', undefined, undefined, true, 12]);
        same((await runtime.run(script('return 1'))).value, 1);
        // Then no call can wait for a person either.
        const waits = await runtime.run(script('await payOut(1)'));
        same([waits.status, /person/.test(waits.error.message), waits.error.code], ['failed', true, 'checkpoint_limit']);
    },

    async 'a plan never asks again whether a write is a read'() {
        const paid = [], marks = [];
        const tools = { pay: { readWhen: n => marks.push(n) > 1, write: n => paid.push(n), preview: () => 'preview' } };
        const plan = await new Sandbox().plan('return await pay(7)', { tools });
        same([paid, marks, plan.value, plan.writes.length], [[], [7], 'preview', 1]);
    },

    async 'read and approve each get their own arguments'() {
        const marks = [], hooks = [], box = new Sandbox();
        const tools = { echo: {
            readWhen: x => (marks.push(x.n++), true), approve: x => (marks.push(x.n++), false), write: x => x.n,
        } };
        const before = call => hooks.push(call.read);
        const value = (await box.run('return await echo({n:1})', { tools, before, check: true })).value;
        same([value, marks, hooks], [1, [1, 1], [true]]);
    },

    async 'a tool can say for each call whether it is a read'() {
        const sent = [], http = {
            write: async ({ method, url }) => (await sleep(1), sent.push(method + url), sent.length),
            readWhen: ({ method }) => method === 'GET', approve: ({ method }) => method === 'DELETE',
        };
        const { run } = createRuntime({ tools: { http } });
        const script = (get, end) => `const all = [await http({ method: "GET", url: "${get}" }), await http({ method: "POST", url: "/a" })]; ${end}; return all`;
        const first = await run(script('/a', 'null.x'));
        same((await run(script('/b', ''), { checkpoint: first.checkpoint })).value, [3, 2]);
        same((await run('return 1', { checkpoint: first.checkpoint })).error.code, 'different_write');
        const waits = await run('await http({ method: "DELETE", url: "/a" })');
        same([waits.status, sent], ['paused', ['GET/a', 'POST/a', 'GET/b']]);
        for (const read of [async () => false, () => undefined, () => { throw new Error('bug') }]) {
            const { error } = await createRuntime({ tools: { http: { ...http, readWhen: read } } }).run('await http({ method: "POST", url: "/x" })');
            same([error.code, sent.length], ['host', 3]);
        }
    },

    async 'a synchronous tool uses the recorded read decision even if the predicate changes its mind'() {
        const box = new Sandbox(), source = 'return await pay({ amount: 42 })';
        for (const plan of [false, true]) {
            let asked = 0, sent = 0;
            const tools = { pay: {
                readWhen(order) { order.amount = 0; return ++asked > 1; },
                write(order) { sent++; return order.amount; },
                preview(order) { return -order.amount; },
            } };
            const value = plan ? (await box.plan(source, { tools })).value : (await box.run(source, { tools })).value;
            same([asked, sent, value], plan ? [1, 0, -42] : [1, 1, 42]);
        }
    },

    async 'a plan lists the writes of a script, and exactly the approved ones go out'() {
        for (const wait of [0, 1]) {
            const sent = [], reads = [], answer = value => wait ? sleep(wait, value) : value;
            const box = new Sandbox(), tools = {
                orders: { read: () => (reads.push('orders'), answer([1, 2, 3])) },
                status: { read: id => (reads.push(id), answer(sent.length ? 'changed' : 'open')) },
                refund: { write: order => (sent.push(order), answer({ receipt: sent.length })), preview: ({ id }) => answer({ receipt: `for ${id}` }) },
                close: { approve: true, write: id => (sent.push(id), answer(true)) },
            };
            const script = `const out = [];
                for (const id of await orders()) if (await status(id) === 'open') out.push(await refund({ id, at: Date.now(), key: Math.random() }), await close(id, Date.now()));
                return out`;
            const plan = await box.plan(script, { tools });
            same(plan.writes.map(({ tool, args, reason }) => [tool, args[0].id ?? args[0], reason]),
                [1, 2, 3].flatMap(id => [['refund', id, 'approval'], ['close', id, 'approval']]));
            same([plan.value.slice(0, 3), sent.length, reads.length], [[{ receipt: 'for 1' }, null, { receipt: 'for 2' }], 0, 4]);
            await sleep(3);
            // A plan can wait as JSON. The script sees the reads that the person saw, also after its first write.
            const { checkpoint, writes } = JSON.parse(JSON.stringify(plan)), ids = writes.map(({ id }) => id);
            same((await box.run(script, { tools, checkpoint, approve: ids })).value, [1, 2, 3].flatMap(id => [{ receipt: 2 * id - 1 }, true]));
            same([sent, reads.length], [writes.map(({ args }) => args[0]), 4]);
            // Without one approval the run waits for it, after everything before.
            sent.length = 0;
            const half = await box.run(script, { tools, checkpoint, approve: ids.filter(id => id !== ids[2]) });
            same([half.status, half.pending.map(({ id }) => id), sent.length], ['paused', [ids[2]], 2]);
            same(((await box.run(script, { tools, checkpoint: half.checkpoint, approve: [ids[2]] })).value).length, 6);
            same(sent, writes.map(({ args }) => args[0]));
        }
    },

    async 'a run from a plan stops before a write that is not in it'() {
        const sent = [], box = new Sandbox(), send = (...call) => (sent.push(call), { id: 41 + sent.length });
        const tools = { create: { write: name => send('create', name), preview: () => ({ id: 'new' }) }, link: id => send('link', id) };
        const script = "const { id } = await create('a'); return await link(id)";
        const plan = await box.plan(script, { tools });
        same(plan.writes.map(({ tool, args }) => [tool, args]), [['create', ['a']], ['link', ['new']]]);
        const first = await box.run(script, { tools, checkpoint: plan.checkpoint, approve: plan.writes.map(({ id }) => id) });
        same([first.status, first.pending.map(({ args }) => args), sent], ['paused', [[42]], [['create', 'a']]]);
        same((await box.run(script, { tools, checkpoint: first.checkpoint, approve: [first.pending[0].id] })).value, { id: 43 });
        same(sent, [['create', 'a'], ['link', 42]]);
        // This holds for a corrected script too.
        const other = await box.run("await create('a'); await create('b')", { tools, checkpoint: first.checkpoint });
        same([other.status, other.pending.map(({ args }) => args).includes('b'), sent.length], ['paused', false, 2]);
        same(other.pending.some(({ args }) => args[0] === 'b'), true);
        await fails(box.plan('return 1', { store() {} }), { name: 'TypeError' });
    },

    async 'a script that fails in a plan gives no plan'() {
        const sent = [], box = new Sandbox(), tools = { create: name => (sent.push(name), { id: 7 }) };
        const error = await box.plan("const made = await create('a'); await create(made.id)", { tools }).catch(error => error);
        same([error instanceof ScriptError, error.code, error.pending.map(({ args }) => args), sent], [true, 'script', [['a']], []]);
        const plan = await box.plan("await create('a'); await create('b')", { tools, checkpoint: error.checkpoint });
        same(plan.writes.map(({ args }) => args), [['a'], ['b']]);
        // A new plan lists what was approved before as well.
        const again = await box.plan("await create('b'); await create('a')", { tools, checkpoint: plan.checkpoint, approve: [plan.writes[0].id] });
        same(again.writes.map(({ args }) => args), [['b'], ['a']]);
        same((await box.run("await create('a')", { tools, checkpoint: again.checkpoint })).status, 'paused');
        const less = await box.plan("await create('b')", { tools, checkpoint: plan.checkpoint, approve: [plan.writes[0].id] });
        same((await box.run("await create('a')", { tools, checkpoint: less.checkpoint })).status, 'paused');
        // A plan without writes allows none.
        const { checkpoint: before } = await box.run('null.x', { tools }).catch(error => error);
        for (const options of [{}, { checkpoint: before }, { checkpoint: plan.checkpoint }]) {
            const none = await box.plan('return 1', { tools, ...options });
            same([none.writes, (await box.run("await create('a')", { tools, checkpoint: none.checkpoint })).status, sent], [[], 'paused', []]);
        }
        // A plan can follow a run that has made some writes.
        const half = await box.run("await create('a'); null.x", { tools }).catch(error => error);
        same((await box.plan("await create('a'); await create('b'); return 1", { tools, checkpoint: half.checkpoint })).writes.map(({ args }) => args), [['b']]);
        await fails(box.plan("await create('c')", { tools, checkpoint: half.checkpoint }), { code: 'different_write' });
        same(sent, ['a']);
        await fails(new Sandbox({ checkpointBytes: 60 }).plan("await create('a')", { tools }), { code: 'checkpoint_limit' });
    },

    async 'the host sees each call before and after its tool'() {
        for (const wait of [0, 1]) {
            const seen = [], box = new Sandbox(), later = value => wait ? sleep(wait, value) : value;
            const tools = {
                find: { read: id => (seen.push(['find', id]), later({ id })) },
                pay: order => { seen.push(['pay', order.cents]); if (order.cents > 9) throw new ToolError('too much'); return later('paid'); },
            };
            const before = call => { seen.push(['before', call.tool, call.read]); if (call.tool === 'pay') { if (call.args[0].cents === 7) throw new ToolError('Ann said no'); call.args[0].cents = 1000; } return later(); };
            const after = ({ tool, args, value, error }) => { seen.push(['after', tool, value ?? error.message]); return later(); };
            const script = `await find(1); const out = [];
                for (const cents of [5, 7, 10]) try { out.push(await pay({ cents })) } catch (e) { out.push(e.message) }
                return out`;
            same((await box.run(script, { tools, before, after })).value, ['paid', 'Ann said no', 'too much']);
            same(seen, [['before', 'find', true], ['find', 1], ['after', 'find', { id: 1 }], ['before', 'pay', false], ['pay', 5], ['after', 'pay', 'paid'],
                ['before', 'pay', false], ['before', 'pay', false], ['pay', 10], ['after', 'pay', 'too much']]);
            // Nothing tells the host about writes that only go into a plan, or about calls that a run repeats.
            seen.length = 0;
            const plan = await box.plan("await find(1); await pay({ cents: 5 })", { tools, before, after });
            same(seen.map(([what, tool]) => what + tool), ['beforefind', 'find1', 'afterfind']);
            await box.run("await find(1); await pay({ cents: 5 })", { tools, before, after, checkpoint: plan.checkpoint, approve: [plan.writes[0].id] });
            same(seen.slice(3).map(([what, tool]) => what + tool), ['beforepay', 'pay5', 'afterpay']);
        }
    },

    async 'a hook that fails ends the run, and the record stays true'() {
        for (const wait of [0, 1]) {
            const box = new Sandbox(), sent = [], bug = async () => { await sleep(wait); throw new Error('bug'); }, hook = wait ? bug : () => { throw new Error('bug') };
            const tools = { pay: id => (sent.push(id), 'paid') }, options = { tools, store: undefined };
            const early = await box.run('try { await pay(1) } catch {}', { ...options, before: hook }).catch(error => error);
            // No tool got the call, so there is nothing to ask, and the next run makes it.
            same([early.code, early.cause.message, early.pending, sent], ['host', 'bug', [], []]);
            same([(await box.run('return await pay(1)', { tools, checkpoint: early.checkpoint })).value, sent], ['paid', [1]]);
            const late = await box.run('try { await pay(2); await pay(3) } catch {}', { ...options, after: hook }).catch(error => error);
            same([late.code, late.cause.message, late.pending], ['host', 'bug', []]);
            const count = sent.length;
            same([(await box.run('return await pay(2)', { tools, checkpoint: late.checkpoint })).value, sent.length], ['paid', count]);
            // An approval counts until a tool gets the call.
            const asks = { pay: { approve: true, write: tools.pay } }, script = 'await pay(4); null.x';
            const waits = await box.run(script, { tools: asks }).catch(error => error);
            const failed = await box.run(script, { tools: asks, checkpoint: waits.checkpoint, approve: [waits.pending[0].id], before: hook }).catch(error => error);
            same([failed.code, failed.pending, sent.length], ['host', [], count]);
            const made = await box.run(script, { tools: asks, checkpoint: failed.checkpoint }).catch(error => error);
            same([made.code, sent.slice(count)], ['script', [4]]);
            const more = await box.run('await pay(4); await pay(4)', { tools: asks, checkpoint: made.checkpoint });
            same([more.status, more.pending.length, sent.length], ['paused', 1, count + 1]);
        }
        // Nobody has agreed when the time is over, so the tool never runs.
        const box = new Sandbox(), sent = [], gate = Promise.withResolvers(), tools = { pay: id => { sent.push(id) } };
        for (const [script, code] of [['await pay(1)', 'timeout'], ['pay(1); null.x', 'script'], ['pay(1); return 1', 'timeout']]) {
            const { code: got, pending } = await box.run(script, { tools, before: () => gate.promise, timeoutMs: 30 }).then(() => ({}), error => error);
            same([got, pending], [code, []], script);
        }
        // A script that forgets to await its last call still makes it.
        for (const options of [{ before: () => sleep(5) }, { store: () => sleep(5) }]) {
            const made = [];
            same([(await box.run('pay(1); return 2', { tools: { pay: id => { made.push(id) } }, ...options })).value, made], [2, [1]]);
        }
        gate.resolve();
        await sleep(5);
        same(sent, []);
    },

    async 'an error of the host or the instance waits for the store, so that no receipt is lost'() {
        const failing = { intl() { throw new Error('gone'); } }, tl = `new globalThis['In' + 'tl'].NumberFormat('de')`;
        const host = () => { throw new Error('gone'); };
        const paused = await new Sandbox().run(`await pay(1); ${tl}`, { tools: { pay: { approve: true, write: () => 0 } } });
        for (const [how, source, options, log] of [
            ['run', `await pay(1); ${tl}`, failing], ['cell', `await pay(1); ${tl}`, failing], ['resume', '', failing],
            ['run', 'await pay(1); console.log(1)', {}, host], ['cell', 'await pay(1); console.log(1)', {}, host],
        ]) {
            let record = how === 'resume' ? paused.checkpoint : '', open = true, paid = 0;
            const tools = { pay: { approve: how === 'resume', write: () => ++paid } }, box = new core.Sandbox({ ...modules(), ...options });
            const store = async text => { await sleep(5); if (open) record += text; };
            const error = await (how === 'run' ? box.run(source, { tools, store, log }) : how === 'cell' ? box.session({ tools }).run(source, { store, log })
                : box.resume(paused.state, { tools, store, checkpoint: record, approve: paused.pending.map(({ id }) => id) })).catch(e => e);
            open = false;
            same(error.message, log ? 'a function of the host failed' : 'the WebAssembly instance failed');
            await sleep(10);
            // The corrected script gets the receipt, and nobody pays again.
            const next = new Sandbox(), checkpoint = record;
            same((await (how === 'cell' ? next.session({ tools }).run('await pay(1)', { checkpoint }) : next.run('return await pay(1)', { tools, checkpoint }))).value, 1);
            same(paid, 1);
        }
        // Runs share an instance. After one has broken it, no tool of another starts, because nothing could record its answer.
        let sent = 0;
        const box = new core.Sandbox({ ...modules(), ...failing });
        const gate = Promise.withResolvers(), store = () => gate.promise;
        const other = box.run('await pay(1)', { tools: { pay: () => ++sent }, store }).catch(e => e);
        const saving = box.run('await pay(1)', { tools: { pay: { write: () => ++sent, approve: true } }, store });
        // Break the instance while the approval is going into the store.
        await sleep(1);
        await box.run(tl).catch(() => {});
        gate.resolve();
        await fails(saving, { message: 'the WebAssembly instance of this run failed' });
        same([(await other).message, sent], ['the WebAssembly instance of this run failed', 0]);
    },

    async 'a slow or failed after hook does not keep an answer out of the store'() {
        for (const how of ['run', 'cell']) for (const slow of [false, true]) for (const wait of [0, 1]) {
            let record = '', paid = 0;
            const tools = { pay: () => { paid++; return slow ? sleep(1, paid) : paid; } }, hook = Promise.withResolvers(), told = Promise.withResolvers();
            const write = text => { record += text; if (text.includes('"step":"answer"')) told.resolve(); };
            const store = wait ? text => sleep(wait).then(() => write(text)) : write;
            const start = (source, options) => how === 'run' ? new Sandbox().run(source, { tools, ...options }) : new Sandbox().session({ tools }).run(source, options);
            const run = start('await pay(1); await pay(2)', { store, after: () => hook.promise }).catch(error => error);
            // The answer is there while the hook still works, but the second call waits for the hook.
            await Promise.race([told.promise, sleep(50)]);
            hook.reject(new Error('bug'));
            const error = await run;
            same([error.code, error.cause.message, paid], ['host', 'bug', 1]);
            // The corrected script gets the answer, and nobody pays again.
            same([(await start(how === 'run' ? 'return await pay(1)' : 'await pay(1)', { checkpoint: record })).value, paid], [1, 1]);
        }
    },

    async 'no line goes to the store after the host has heard how the run ended'() {
        // start() finishes in one of the steps in which the run ends.
        for (const abort of [false, true]) for (let steps = 0; steps < 9; steps++) {
            const receipt = Promise.withResolvers(), begun = Promise.withResolvers(), waits = Promise.withResolvers(), stop = new AbortController();
            let open = 0, lines = 0, cancelled = 0;
            const store = async text => { open++; if (text.includes('"step":"answer"')) { waits.resolve(); await receipt.promise; } else await sleep(1); open--; lines++; };
            const tools = { pay: () => 1, deploy: { start: () => begun.promise, wait: () => new Promise(() => {}), cancel() { cancelled++; } } };
            const run = new Sandbox().run(`deploy(1); await pay(2); ${abort ? 'await new Promise(() => {})' : 'return 42'}`, { tools, store, signal: stop.signal })
                .then(result => result.value, error => error.code).then(end => [end, open, lines]);
            await waits.promise;
            if (abort) { stop.abort(); await sleep(1); }
            receipt.resolve();
            for (let i = 0; i < steps; i++) await null;
            begun.resolve({ job: 1 });
            const [end, left, told] = await run;
            await sleep(3);
            same([end, left, lines - told, cancelled], [abort ? 'aborted' : 42, 0, 0, +abort], `${steps} steps`);
        }
    },

    async 'an abort during the last wait for the store cancels an open job'() {
        for (const [script, code] of [['deploy(1); await pay(2); return 42', 'aborted'], ['deploy(1); await pay(2); null.x', 'script']]) {
            const receipt = Promise.withResolvers(), waits = Promise.withResolvers(), stop = new AbortController(), cancelled = [];
            const store = async text => { if (text.includes('"step":"answer"')) { waits.resolve(); await receipt.promise; } };
            const tools = { pay: () => sleep(1), deploy: { start: () => 'job', wait: () => new Promise(() => {}), cancel(job) { cancelled.push(job); } } };
            const run = new Sandbox().run(script, { tools, store, signal: stop.signal }).catch(error => error.code);
            await waits.promise;
            stop.abort();
            receipt.resolve();
            same([await run, cancelled], [code, ['job']]);
        }
    },

    async 'a run ends when another one breaks their instance'() {
        const failing = { intl() { throw new Error('gone'); } }, tl = `new globalThis['In' + 'tl'].NumberFormat('de')`, gone = 'the WebAssembly instance of this run failed';
        for (const kind of ['write', 'idempotent', 'start', 'late start', 'wait']) {
            const box = new core.Sandbox({ ...modules(), ...failing }), begun = Promise.withResolvers(), ends = Promise.withResolvers(), told = [], slow = () => { begun.resolve(); return ends.promise; };
            const pay = kind === 'wait' ? { start: () => 1, wait: slow } : { [kind.split(' ').pop()]: slow, ...kind.endsWith('start') && { wait: () => 1 } };
            const run = box.run('await pay(1)', { tools: { pay }, after: call => { told.push(call); } }).catch(error => error.message);
            await begun.promise;
            await sleep(1);
            const other = box.run(tl).catch(() => {});
            // Otherwise the tool never answers.
            if (kind === 'late start') other.then(ends.resolve);
            same([await Promise.race([run, sleep(1000, 'waits')]), told], [gone, []], kind);
        }
        // The value of a script that has ended is good. Nobody can go on from a pause without its record.
        for (const [suspend, end] of [[false, 42], [true, gone]]) {
            const box = new core.Sandbox({ ...modules(), ...failing }), receipt = Promise.withResolvers(), waits = Promise.withResolvers(), stop = new AbortController();
            const run = box.run('await pay(1); more(2); return 42', { tools: { pay: () => 1, more: () => 2 }, suspend: stop.signal,
                after: ({ tool }) => { if (tool === (suspend ? 'pay' : 'more')) { waits.resolve(); return receipt.promise; } } }).then(r => r.value, error => error.message);
            await waits.promise;
            if (suspend) stop.abort();
            await sleep(1);
            await box.run(tl).catch(() => {});
            receipt.resolve();
            same(await run, end);
        }
    },

    async 'the store of the host has a call before its tool starts'() {
        for (const wait of [0, 1]) {
            const lines = [], seen = [], pay = id => (seen.push(lines.join('').includes(`"args":[${id}]`)), { receipt: id });
            const store = text => { if (!wait) lines.push(text); else return sleep(wait).then(() => { lines.push(text) }); };
            const { box, run } = createRuntime({ tools: { pay, ask: { approve: true, write: pay } } });
            const first = await run('await pay(1); await pay(2); null.x', { store });
            same([first.error.code, first.checkpoint, seen], ['script', undefined, [true, true]]);
            // As after a crash in the middle of the second call.
            const cut = lines.join('').split('\n').filter(line => !line.startsWith('{"step":"answer","id":2')).join('\n');
            same(box.pending(cut).map(({ args, reason }) => [args, reason]), [[[2], 'unknown']]);
            const answers = { [box.pending(cut)[0].id]: { value: 'yes' } };
            lines.splice(0, lines.length, cut);
            const second = await run('return [await pay(1), await pay(2), await pay(3), await ask(4)]', { checkpoint: cut, answers, store });
            same([second.status, seen], ['paused', [true, true, true]]);
            const approve = box.pending(lines.join('')).map(({ id }) => id);
            same((await run('return [await pay(1), await pay(2), await pay(3), await ask(4)]', { checkpoint: lines.join(''), approve, store })).value,
                [{ receipt: 1 }, 'yes', { receipt: 3 }, { receipt: 4 }]);
            same(seen, [true, true, true, true]);
        }
        // Also after a run that ended well, and beyond the limit for what hemobyte keeps.
        const lines = [], { run } = createRuntime({ tools: { pay: id => ({ receipt: id, note: 'x'.repeat(500) }) }, checkpointBytes: 100 });
        same((await run('return (await pay(1)).receipt', { store: text => { lines.push(text); } })).value, 1);
        same((await createRuntime({ tools: { pay: () => 0 } }).run('return (await pay(1)).receipt', { checkpoint: lines.join('') })).value, 1);
        const late = await createRuntime({ tools: { pay: () => 1 } }).run('return await pay(1)', { store: async text => { await sleep(1); if (text.includes('answer')) throw new Error('disk full'); } });
        same([late.status, late.error?.code, late.error?.cause.message], ['failed', 'host', 'disk full']);
        let calls = 0;
        for (const store of [() => { throw new Error('disk full') }, async () => { throw new Error('disk full') }]) {
            const { error } = await createRuntime({ tools: { pay: () => ++calls } }).run('await pay(1); return 1', { store });
            same([error.code, error.cause.message, calls], ['host', 'disk full', 0]);
        }
    },
    };
}

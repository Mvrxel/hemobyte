// What a paused run has to do, in Node and in workerd like cases.mjs.
import { fails, same, sleep } from './check.mjs';

const never = () => new Promise(() => {});

export function pauseCases({ Pause, Sandbox, ToolError }) {
    const paused = { name: 'ScriptError', code: 'paused', message: 'a tool paused the run' };
    const pause = () => { throw new Pause() };
    const run = (script, options) => new Sandbox().run(script, options);
    /** The error of a run that has to pause. */
    const stop = async (script, options) => {
        const error = await run(script, options).then(value => ({ value }), error => error);
        await fails(Promise.reject(error), paused, script);
        return error;
    };

    return {
    async 'an unawaited pause gives its place to the next payment'() {
        for (const first of ['wait()', 'pay(1)']) {
            const box = new Sandbox({ pendingCalls: 1 }), paid = [], asked = [];
            const wait = () => { asked.push(1); pause() };
            const tools = { wait: { read: true, run: wait }, pay: { approve: true, run: n => n === 1 ? wait() : paid.push(n) } };
            const script = `${first}; pay(2); return 7`;
            const { checkpoint, pending } = await box.run(script, { tools }).catch(e => e);
            const result = await box.run(script, { tools, checkpoint, approve: pending.map(p => p.id) });
            same([result, paid, asked.length], [7, [2], first === 'wait()' ? 2 : 1]);
        }
    },

    async 'a pause gives room to a payment that the script still waits for'() {
        const box = new Sandbox({ pendingCalls: 1 });
        for (const where of ['run', 'resume', 'plan', 'race', 'cell', 'suspend', 'person']) {
            const paid = [], control = new AbortController();
            const tools = { pay: { approve: true, run(n) {
                if (n === 1 && !paid.length) {
                    if (where === 'suspend') control.abort();
                    pause();
                }
                paid.push(n);
                return n;
            } } };
            const script = where === 'race' ? 'return await Promise.race([pay(1), pay(2)])'
                : where === 'cell' ? 'pay(1); pay(2); return 7' : 'pay(1); return await pay(2)';
            const first = where === 'plan' ? await box.plan(script, { tools }) : await box.run(script, { tools }).catch(e => e);
            const approve = (first.pending ?? first.writes).map(p => p.id);
            const options = { checkpoint: first.checkpoint, approve: where === 'person' ? approve.slice(0, 1) : approve };
            if (where === 'cell') {
                const session = box.session({ tools });
                const stopped = await session.run(script, options).catch(e => e);
                same([stopped.code, paid], ['paused', [2]]);
                same([await session.run(script, { checkpoint: stopped.checkpoint }), paid], [7, [2, 1]]);
            } else if (where === 'person' || where === 'suspend') {
                const stopped = await box.run(script, { ...options, tools, suspend: control.signal }).catch(e => e);
                same([stopped.code, stopped.pending.map(p => p.args), paid], ['paused', where === 'person' ? [[2]] : [], []]);
                tools.pay.run = n => paid.push(n);
                const value = await box.resume(stopped.state, { tools, checkpoint: stopped.checkpoint, approve: stopped.pending.map(p => p.id) });
                same([value, paid], [2, [1, 2]]);
            } else {
                const value = where === 'resume' ? await box.resume(first.state, { ...options, tools }) : await box.run(script, { ...options, tools });
                same([value, paid], [2, [2]], where);
            }
        }
    },

    async 'a paused call no longer counts against the pending limit'() {
        const box = new Sandbox({ pendingCalls: 2 }), paid = [];
        const tools = { wait: pause, gate: async () => 1, pay: async n => paid.push(n) };
        const value = await box.run('wait(); await gate(); return await Promise.all([pay(1), pay(2)])', { tools });
        same([value, paid], [[1, 2], [1, 2]]);
    },

    async 'a tool can pause a run, which goes on in another sandbox'() {
        const script = `let sum = 0;
            for (const id of input) sum += (await find(id)).cents;
            const by = await approve({ sum });
            for (const id of input) sum += (await find(id)).cents;
            console.log('paid');
            return { sum, by, again: await approve(1) }`;
        for (const later of [false, true]) for (const read of [false, true]) {
            const calls = [], what = `${later} ${read}`, input = [1, 2, 3];
            const find = id => { calls.push(['find', id]); return { id, cents: 100 * id } };
            const tool = answer => ({ read, run: later ? async (...args) => { calls.push(args); await sleep(1); return answer(...args) } : (...args) => { calls.push(args); return answer(...args) } });
            const first = await stop(script, { input, tools: { find, approve: tool(pause) } });
            same([first.pending, first.checkpoint.length > 0], [[], true], what);
            // It does not show in a log.
            same(Object.keys(first).includes('checkpoint'), false);
            // The paused call is made again, and no other one.
            const lines = [], log = line => lines.push(line);
            const second = await stop(script, { input, checkpoint: first.checkpoint, tools: { find, approve: tool(sum => sum === 1 ? pause() : 'Ann') }, log });
            same(second.pending, []);
            same(await run(script, { input, checkpoint: second.checkpoint, tools: { find, approve: tool(() => 'Bob') } }), { sum: 1200, by: 'Ann', again: 'Bob' }, what);
            same(lines, ['paid']);
            const finds = input.map(id => ['find', id]);
            same(calls, [...finds, [{ sum: 600 }], [{ sum: 600 }], ...finds, [1], [1]], what);
        }
    },

    async 'a run pauses when its other calls have ended'() {
        const calls = [], slow = async n => { calls.push(n); await sleep(5); return n };
        const tools = { slow, ask: pause, bad: async () => { await sleep(2); throw new ToolError('no') } };
        const script = 'const all = await Promise.all([slow(1).then(() => slow(2)), ask("a"), bad().catch(e => e.message), ask("b")]); return all';
        const { checkpoint, pending } = await stop(script, { tools });
        same([calls, pending], [[1, 2], []]);
        const asked = [];
        same(await run(script, { checkpoint, tools: { ...tools, ask: async q => (asked.push(q), q === 'a' ? sleep(3, 'A') : 'B') } }), [2, 'A', 'no', 'B']);
        same([calls, asked], [[1, 2], ['a', 'b']]);

        const end = (script, more) => run(script, { tools: { ask: pause, ...more } }).catch(error => error);
        // What ends a run comes before a pause, and the paused call was not made.
        const late = error => async () => { await sleep(2); throw error };
        const bug = await end('await Promise.all([ask(), bug()])', { bug: late(new TypeError('bug')) });
        same([bug.code, bug.cause.message, bug.pending.map(({ tool }) => tool)], ['host', 'bug', ['bug']]);
        const failed = await end('ask(); await bad()', { bad: late(new ToolError('no')) });
        same([failed.code, failed.message, failed.pending], ['script', 'Error: no', []]);
        const long = await run('await Promise.all([ask(1), hang(2)])', { tools: { ask: pause, hang: never }, timeoutMs: 20 }).catch(error => error);
        same([long.code, long.pending.map(({ tool }) => tool)], ['timeout', ['hang']]);
        same(await end('ask(); return 1'), 1);
    },

    async 'the store knows which calls a tool has got'() {
        const script = 'const a = await pay(1), b = await pay(2); return [a, b, await pay(3)]';
        for (const wait of [0, 1]) {
            let text = '';
            const paid = [], store = line => { if (!wait) text += line; else return sleep(wait).then(() => { text += line }) };
            const pay = id => { if (id === 2) pause(); paid.push(id); return id };
            const first = await stop(script, { tools: { pay }, store });
            same([first.checkpoint, new Sandbox().pending(text), paid], [undefined, [], [1]]);
            const seen = [], hang = id => { seen.push(new Sandbox().pending(text).map(({ args }) => args[0])); return never() };
            // The tool gets the call, and nobody hears of it again.
            await fails(run(script, { checkpoint: text, tools: { pay: hang }, store, timeoutMs: 50 }), { name: 'ScriptError', code: 'timeout' });
            const [{ id, args, reason }] = new Sandbox().pending(text);
            same([seen, args, reason], [[[2]], [2], 'unknown']);
            const answers = { [id]: { value: 'two' } };
            same(await run(script, { checkpoint: text, answers, tools: { pay: id => (paid.push(id), id) } }), [1, 'two', 3]);
            same(paid, [1, 3]);
        }
        // A store that failed has no run to go on from.
        for (const wait of [0, 1]) {
            const store = text => { if (text.includes('queued')) return sleep(wait).then(() => { throw new Error('disk full') }) };
            await fails(run('return await ask()', { tools: { ask: pause }, store }), { code: 'host', cause: { message: 'disk full' } });
        }
    },

    async 'a run can wait for a person and for a tool'() {
        const script = 'return await Promise.all([send(1), ask(2)])', sent = [];
        const tools = ask => ({ send: { approve: true, run: id => (sent.push(id), 'sent') }, ask });
        const first = await stop(script, { tools: tools(pause) });
        same(first.pending.map(({ tool, reason }) => [tool, reason]), [['send', 'approval']]);
        // The tool answers first. Then only the person is missing.
        const second = await run(script, { checkpoint: first.checkpoint, tools: tools(() => 'yes') }).catch(error => error);
        same([second.code, /person/.test(second.message), second.pending], ['paused', true, first.pending]);
        const approve = second.pending.map(({ id }) => id);
        same(await run(script, { checkpoint: second.checkpoint, approve, tools: tools(never) }), ['sent', 'yes']);
        same(sent, [1]);
        // An approved call that pauses goes out later without another question.
        const lone = 'return await send(1)', send = run => ({ send: { approve: true, run } }), asks = await run(lone, { tools: send(pause) }).catch(error => error);
        const agreed = await stop(lone, { tools: send(pause), checkpoint: asks.checkpoint, approve: asks.pending.map(({ id }) => id) });
        same(agreed.pending, []);
        same(await run(lone, { checkpoint: agreed.checkpoint, tools: send(() => 'sent') }), 'sent');
    },

    async 'a corrected script can pause between the writes of the earlier one'() {
        const paid = [], pay = id => (paid.push(id), id), tools = { pay, ask: pause };
        const failed = await run('await pay(1); await pay(2); null.x', { tools }).catch(error => error);
        const script = 'const a = await pay(1); const [b, c] = await Promise.all([ask(), pay(2)]); return [a, b, c, await pay(3)]';
        const { pending, checkpoint } = await stop(script, { tools, checkpoint: failed.checkpoint });
        same([pending, paid], [[], [1, 2]]);
        same(await run(script, { checkpoint, tools: { pay, ask: () => 'yes' } }), [1, 'yes', 2, 3]);
        same(paid, [1, 2, 3]);
    },

    async 'equal writes keep their own answers when one of them paused'() {
        const paid = [], pay = id => (paid.push(id), `${id} as number ${paid.length}`), script = 'return await Promise.all([pay(1), pay(1).then(async first => [first, await pay(2)])])';
        let calls = 0;
        const { checkpoint } = await stop(script, { tools: { pay: id => calls++ ? pay(id) : pause() } });
        same(paid, [1, 2]);
        same(await run(script, { checkpoint, tools: { pay } }), ['1 as number 3', ['1 as number 1', '2 as number 2']]);
        // A script that wants only one of them gets the answer of the one that was made.
        same(await run('const a = await pay(1); return [a, await pay(2), await pay(3)]', { checkpoint, tools: { pay } }), ['1 as number 1', '2 as number 2', '3 as number 4']);
    },

    async 'hooks and plans can pause'() {
        const script = 'const a = await look(1); return [a, await pay(a)]', told = [], paid = [], tools = { look: { read: true, run: id => id + 1 }, pay: id => (paid.push(id), 'paid') };
        const hooks = open => ({ before: async ({ tool, args }) => { told.push(['before', tool, ...args]); if (tool === 'pay' && !open) pause() }, after: ({ tool, value }) => { told.push(['after', tool, value]) } });
        const { checkpoint, pending } = await stop(script, { tools, ...hooks(false) });
        same([paid, pending], [[], []]);
        same(await run(script, { checkpoint, tools, ...hooks(true) }), [2, 'paid']);
        same(paid.splice(0), [2]);
        same(told, [['before', 'look', 1], ['after', 'look', 2], ['before', 'pay', 2], ['before', 'pay', 2], ['after', 'pay', 'paid']]);

        const box = new Sandbox(), first = await box.plan(script, { tools: { ...tools, look: { read: true, run: pause } } }).catch(error => error);
        await fails(Promise.reject(first), paused);
        const plan = await box.plan(script, { tools, checkpoint: first.checkpoint });
        same([plan.value, plan.writes.map(({ tool, args }) => [tool, args]), paid], [[2, null], [['pay', [2]]], []]);
        same(await box.run(script, { tools, checkpoint: plan.checkpoint, approve: plan.writes.map(({ id }) => id) }), [2, 'paid']);
        same(paid, [2]);
    },

    async 'a run cannot pause without its record'() {
        const run = new Sandbox({ checkpointBytes: 1000 }).run('await ask("x".repeat(2000))', { tools: { ask: pause } });
        await fails(run, { name: 'ScriptError', code: 'checkpoint_limit', checkpoint: undefined, warning: /No run/ });
    },
    };
}

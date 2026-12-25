// What a paused run has to do, in Node and in workerd like cases.mjs.
import { fails, same, sleep } from './check.mjs';

const never = () => new Promise(() => {});

/** The bytes of a save without compression. */
async function plain(save) {
    const stream = new Blob([save.subarray(56)]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
}
const has = (bytes, text) => {
    const word = new TextEncoder().encode(text);
    for (let at = bytes.indexOf(word[0]); at >= 0; at = bytes.indexOf(word[0], at + 1)) if (word.every((byte, i) => bytes[at + i] === byte)) return true;
    return false;
};

export function saveCases({ Pause, SaveError, Sandbox, ScriptError, ToolError }) {
    const paused = { name: 'ScriptError', code: 'paused', message: 'a tool paused the run' };
    const pause = () => { throw new Pause() };
    /** The error of a run that has to pause. */
    const stop = async (script, options, box = new Sandbox()) => {
        const error = await box.run(script, { pausable: true, ...options }).then(value => ({ value }), error => error);
        await fails(Promise.reject(error), paused, script);
        return error;
    };

    /** The two ways to go on: the same script from the checkpoint, and the save. */
    const ways = {
        checkpoint: (script, { input, now }, { checkpoint }, options, box = new Sandbox()) => box.run(script, { input, now, checkpoint, ...options }),
        save: (script, _, { save }, options, box = new Sandbox()) => box.resume(save, options),
    };

    return {
    async 'a tool can pause a run, which goes on in another sandbox'() {
        const script = `let sum = 0;
            for (const id of input) sum += (await find(id)).cents;
            const by = await approve({ sum });
            for (const id of input) sum += (await find(id)).cents;
            console.log('paid');
            return { sum, by, again: await approve(1) }`;
        for (const [way, goOn] of Object.entries(ways)) for (const later of [false, true]) for (const read of [false, true]) {
            const calls = [], what = `${way} ${later} ${read}`;
            const find = id => { calls.push(['find', id]); return { id, cents: 100 * id } };
            const tool = answer => ({ read, run: later ? async (...args) => { calls.push(args); await sleep(1); return answer(...args) } : (...args) => { calls.push(args); return answer(...args) } });
            const options = { input: [1, 2, 3], tools: { find, approve: tool(pause) }, pausable: way === 'save' };
            const first = await stop(script, options);
            same([first.pending, first.checkpoint.length > 0, first.save instanceof Uint8Array], [[], true, way === 'save'], what);
            // Neither shows in a log.
            same([Object.keys(first).includes('checkpoint'), Object.keys(first).includes('save')], [false, false]);
            // The paused call is made again, and no other one.
            const lines = [], log = line => lines.push(line);
            const second = await goOn(script, options, first, { tools: { find, approve: tool(sum => sum === 1 ? pause() : 'Ann') }, log }).catch(error => error);
            await fails(Promise.reject(second), paused, what);
            same(second.pending, []);
            same(await goOn(script, options, second, { tools: { find, approve: tool(() => 'Bob') } }), { sum: 1200, by: 'Ann', again: 'Bob' }, what);
            same(lines, ['paid']);
            const finds = [1, 2, 3].map(id => ['find', id]);
            same(calls, [...finds, [{ sum: 600 }], [{ sum: 600 }], ...finds, [1], [1]], what);
        }
    },

    async 'a run pauses when its other calls have ended'() {
        const script = 'const all = await Promise.all([slow(1).then(() => slow(2)), ask("a"), bad().catch(e => e.message), ask("b")]); return all';
        for (const [way, goOn] of Object.entries(ways)) {
            const calls = [], slow = async n => { calls.push(n); await sleep(5); return n };
            const tools = { slow, ask: pause, bad: async () => { await sleep(2); throw new ToolError('no') } };
            const error = await stop(script, { tools });
            same([calls, error.pending], [[1, 2], []]);
            const asked = [];
            same(await goOn(script, {}, error, { tools: { ...tools, ask: async q => (asked.push(q), q === 'a' ? sleep(3, 'A') : 'B') } }), [2, 'A', 'no', 'B'], way);
            same([calls, asked], [[1, 2], ['a', 'b']], way);
            // A call that comes later is not confused with one that is still open.
            const next = 'const a = ask("a"), b = await ask("b"), c = slow(7); return [await a, b, await c]', again = await stop(next, { tools });
            same(await goOn(next, {}, again, { tools: { ...tools, ask: async q => (await sleep(q === 'a' ? 20 : 0), q) } }), ['a', 'b', 7], way);
        }
        const run = (script, tools) => new Sandbox().run(script, { tools: { ask: pause, ...tools } }).catch(error => error);
        // What ends a run comes before a pause, and the paused call was not made.
        const late = error => async () => { await sleep(2); throw error };
        const bug = await run('await Promise.all([ask(), bug()])', { bug: late(new TypeError('bug')) });
        same([bug.code, bug.cause.message, bug.pending.map(({ tool }) => tool)], ['host', 'bug', ['bug']]);
        const failed = await run('ask(); await bad()', { bad: late(new ToolError('no')) });
        same([failed.code, failed.message, failed.pending], ['script', 'Error: no', []]);
        const slow = await new Sandbox().run('await Promise.all([ask(1), hang(2)])', { tools: { ask: pause, hang: never }, timeoutMs: 20 }).catch(error => error);
        same([slow.code, slow.pending.map(({ tool }) => tool)], ['timeout', ['hang']]);
        same(await run('ask(); return 1'), 1);
    },

    async 'the store knows which calls a tool has got'() {
        const script = 'const a = await pay(1), b = await pay(2); return [a, b, await pay(3)]';
        for (const wait of [0, 1]) for (const way of ['checkpoint', 'save']) {
            let text = '';
            const paid = [], store = line => { if (!wait) text += line; else return sleep(wait).then(() => { text += line }) };
            const pay = id => { if (id === 2) pause(); paid.push(id); return id };
            const first = await stop(script, { tools: { pay }, store });
            same([first.checkpoint, new Sandbox().pending(text), paid], [undefined, [], [1]]);
            const seen = [], hang = id => { seen.push(new Sandbox().pending(text).map(({ args }) => args[0])); return never() };
            const goOn = tool => way === 'save' ? new Sandbox().resume(first.save, { tools: { pay: tool }, store, timeoutMs: 50 }) : new Sandbox().run(script, { checkpoint: text, tools: { pay: tool }, store, timeoutMs: 50 });
            // The tool gets the call, and nobody hears of it again.
            await fails(goOn(hang), { name: 'ScriptError', code: 'timeout' });
            const [{ id, args, reason }] = new Sandbox().pending(text);
            same([seen, args, reason], [[[2]], [2], 'unknown'], way);
            const answers = { [id]: { value: 'two' } };
            same(await new Sandbox().run(script, { checkpoint: text, answers, tools: { pay: id => (paid.push(id), id) } }), [1, 'two', 3]);
            same(paid, [1, 3]);
        }
        const store = () => {}, tools = { ask: pause }, answers = { ask: () => 1 };
        const kept = await stop('return await ask()', { tools }), stored = await stop('return await ask()', { tools, store });
        await fails(new Sandbox().resume(kept.save, { tools: answers, store }), { name: 'TypeError', message: /store/ });
        await fails(new Sandbox().resume(stored.save, { tools: answers }), { name: 'TypeError', message: /store/ });
        let calls = 0;
        for (const store of [() => { throw new Error('disk full') }, async () => { throw new Error('disk full') }]) {
            await fails(new Sandbox().resume(stored.save, { tools: { ask: () => ++calls }, store }), { code: 'host', cause: { message: 'disk full' } });
        }
        same(calls, 0);
        // A store that failed has no run to go on from.
        for (const wait of [0, 1]) {
            const store = text => { if (text.includes('queued')) return sleep(wait).then(() => { throw new Error('disk full') }) };
            await fails(new Sandbox().run('return await ask()', { tools, store, pausable: true }), { code: 'host', cause: { message: 'disk full' }, save: undefined });
        }
    },

    async 'a run can wait for a person and for a tool'() {
        const script = 'return await Promise.all([send(1), ask(2)])', sent = [];
        const tools = ask => ({ send: { approve: true, run: id => (sent.push(id), 'sent') }, ask });
        for (const [way, goOn] of Object.entries(ways)) {
            const first = await stop(script, { tools: tools(pause) });
            same(first.pending.map(({ tool, reason }) => [tool, reason]), [['send', 'approval']]);
            // The tool answers first. Then only the person is missing, and nothing is left to save.
            const second = await goOn(script, {}, first, { tools: tools(() => 'yes') }).catch(error => error);
            same([second.code, /person/.test(second.message), second.pending, second.save], ['paused', true, first.pending, undefined], way);
            const options = { approve: second.pending.map(({ id }) => id), tools: tools(never) };
            same(await new Sandbox().run(script, { checkpoint: second.checkpoint, ...options }), ['sent', 'yes'], way);
            same(sent.splice(0), [1]);
        }
        // An approved call that pauses goes out later without another question.
        const lone = 'return await send(1)', send = run => ({ send: { approve: true, run } }), asks = await new Sandbox().run(lone, { tools: send(pause) }).catch(error => error);
        const agreed = await stop(lone, { tools: send(pause), checkpoint: asks.checkpoint, approve: asks.pending.map(({ id }) => id) });
        same(agreed.pending, []);
        for (const goOn of Object.values(ways)) same(await goOn(lone, {}, agreed, { tools: send(() => 'sent') }), 'sent');
        // Without its marks, a tool would get calls that nobody has approved.
        const { save } = await stop('await ask(); return await send(1)', { tools: tools(pause) });
        await fails(new Sandbox().resume(save, { tools: { ask: () => 1, send: tools().send.run } }), { name: 'TypeError', message: /send.*approve/ });
        same((await new Sandbox().resume(save, { tools: tools(() => 1) }).catch(error => error)).pending.length, 1);
        same(sent, []);
    },

    async 'a corrected script can pause between the writes of the earlier one'() {
        const paid = [], pay = id => (paid.push(id), id), script = 'const a = await pay(1); const [b, c] = await Promise.all([ask(), pay(2)]); return [a, b, c, await pay(3)]';
        for (const [way, goOn] of Object.entries(ways)) {
            const { checkpoint } = await new Sandbox().run('await pay(1); await pay(2); null.x', { tools: { pay, ask: pause } }).catch(error => error);
            const error = await stop(script, { tools: { pay, ask: pause }, checkpoint });
            same([error.pending, paid], [[], [1, 2]]);
            same(await goOn(script, {}, error, { tools: { pay, ask: () => 'yes' } }), [1, 'yes', 2, 3], way);
            same(paid.splice(0), [1, 2, 3], way);
        }
    },

    async 'equal writes keep their own answers when one of them paused'() {
        const script = 'return await Promise.all([pay(1), pay(1).then(async first => [first, await pay(2)])])';
        for (const [way, goOn] of Object.entries(ways)) {
            const paid = [], pay = id => (paid.push(id), `${id} as number ${paid.length}`);
            let calls = 0;
            const error = await stop(script, { tools: { pay: id => calls++ ? pay(id) : pause() } });
            same(paid, [1, 2]);
            same(await goOn(script, {}, error, { tools: { pay } }), ['1 as number 3', ['1 as number 1', '2 as number 2']], way);
            // A script that wants only one of them gets the answer of the one that was made.
            if (way === 'checkpoint') same(await goOn('const a = await pay(1); return [a, await pay(2), await pay(3)]', {}, error, { tools: { pay } }), ['1 as number 1', '2 as number 2', '3 as number 4']);
        }
    },

    async 'hooks and plans can pause'() {
        const script = 'const a = await look(1); return [a, await pay(a)]';
        for (const [way, goOn] of Object.entries(ways)) {
            const told = [], paid = [], tools = { look: { read: true, run: id => id + 1 }, pay: id => (paid.push(id), 'paid') };
            const hooks = open => ({ before: async ({ tool, args }) => { told.push(['before', tool, ...args]); if (tool === 'pay' && !open) pause() }, after: ({ tool, value }) => { told.push(['after', tool, value]) } });
            const error = await stop(script, { tools, ...hooks(false) });
            same([paid, error.pending], [[], []]);
            same(await goOn(script, {}, error, { tools, ...hooks(true) }), [2, 'paid'], way);
            same(paid, [2]);
            same(told, [['before', 'look', 1], ['after', 'look', 2], ['before', 'pay', 2], ['before', 'pay', 2], ['after', 'pay', 'paid']], way);

            const box = new Sandbox(), first = await box.plan(script, { tools: { ...tools, look: { read: true, run: pause } }, pausable: true }).catch(error => error);
            await fails(Promise.reject(first), paused);
            const plan = way === 'save' ? await box.resume(first.save, { tools }) : await box.plan(script, { tools, checkpoint: first.checkpoint });
            same([plan.value, plan.writes.map(({ tool, args }) => [tool, args]), paid], [[2, null], [['pay', [2]]], [2]], way);
            same(await box.run(script, { tools, checkpoint: plan.checkpoint, approve: plan.writes.map(({ id }) => id) }), [2, 'paid'], way);
        }
    },

    async 'a resumed run keeps its limits, its clock and its random numbers'() {
        const tools = { ask: pause }, answers = { ask: () => 1 }, day = 86400000;
        const save = async (script, options, box) => (await stop(script, { tools, ...options }, box)).save;
        const clock = 'const at = Date.now(); await ask(); return [Date.now() - at, Math.random()]';
        same((await new Sandbox().resume(await save(clock, { now: day }), { tools: answers }))[0], 0);
        const [later, random] = await new Sandbox().resume(await save(clock, { seed: 5 }), { tools: answers });
        same([later >= 0 && later < 60_000, random], [true, (await new Sandbox().run(clock, { tools: answers, seed: 5 }))[1]]);
        const loop = 'await ask(); for (let i = 0; i < 1e5; i++); return 1';
        await fails(new Sandbox({ steps: 1e9 }).resume(await save(loop, {}, new Sandbox({ steps: 1e4 })), { tools: answers }), { name: 'ScriptError', code: 'steps' });
        same(await new Sandbox({ steps: 10, exactIntegers: true }).resume(await save(loop), { tools: answers }), 1);
        const long = await save('await ask(); return (await grow("x".repeat(600))).length', { tools: { ...tools, grow: () => 1 } }, new Sandbox({ jsonBytes: 1000 }));
        await fails(new Sandbox().resume(long, { tools: { ...answers, grow: text => text + text } }), { code: 'host', cause: { name: 'RangeError', message: /jsonBytes/ } });
        await fails(new Sandbox().resume(await save(loop), { tools: { ask: never }, timeoutMs: 10 }), { name: 'ScriptError', code: 'timeout' });
        const large = 'const text = await grow("é".repeat(1e5)); await ask(); return [text.length, (await grow(text)).length]', grow = text => text + text;
        same(await new Sandbox().resume(await save(large, { tools: { ...tools, grow } }), { tools: { ...answers, grow } }), [2e5, 4e5]);
    },

    async 'a run with Intl can be paused before and after its first use'() {
        const script = `const money = new Intl.NumberFormat('de', { style: 'currency', currency: 'EUR' }), day = Temporal.PlainDate.from('2026-12-25');
            await ask();
            return [money.format(1234.5), day.add({ days: 7 }).toLocaleString('fr'), ['ä', 'z', 'a'].sort(new Intl.Collator('sv').compare).join('')]`;
        const answers = { tools: { ask: () => 1 } }, right = await new Sandbox().run(script, answers);
        for (const text of [script, `await ask(); ${script.replace('await ask();', '')}`]) {
            const { save } = await stop(text, { tools: { ask: pause } });
            same(save.length < 300_000, true, `${save.length} bytes`);
            same(await new Sandbox().resume(save, answers), right);
        }
    },

    async 'a save has nothing of other runs, and nothing but a whole save of this build can be resumed'() {
        const box = new Sandbox(), tools = { ask: pause, login: () => 'token-of-another-run', hold: () => sleep(200) };
        const other = box.run('const token = await login(); await hold(); return token', { tools });
        const script = 'const mine = `text-of-${"this"}-run`; await ask(); return mine', { save, checkpoint } = await stop(script, { tools }, box);
        same(await other, 'token-of-another-run');
        const bytes = await plain(save);
        same([has(bytes, 'text-of-this-run'), has(bytes, 'token-of-another-run')], [true, false]);

        const answers = { ...tools, ask: () => 1 }, resume = (save, box = new Sandbox()) => box.resume(save, { tools: answers });
        same(await resume(save), 'text-of-this-run');
        const changed = at => save.map((byte, i) => i === at ? byte ^ 1 : byte);
        for (const at of [4, 8, 20]) await fails(resume(changed(at)), { name: 'SaveError', code: 'other_build' });
        // The checkpoint also fits other builds.
        same(await box.run(script, { tools: answers, checkpoint }), 'text-of-this-run');
        for (const at of [0, 40, 42, 44, 48, 52, 56, 66, save.length >> 1, save.length - 9, save.length - 1]) await fails(resume(changed(at)), { name: 'SaveError', code: 'damaged' }, `byte ${at}`);
        for (const part of [new Uint8Array(0), save.subarray(0, 56), save.subarray(0, -1), save.subarray(0, save.length >> 1), new Uint8Array([...save, 0])]) await fails(resume(part), { name: 'SaveError', code: 'damaged' }, `${part.length} bytes`);
        await fails(resume(changed(51)), { name: 'SaveError' });
        await fails(resume('text'), { name: 'TypeError' });
        await fails(new Sandbox().resume(save), { name: 'TypeError', message: /ask/ });
        await fails(new Sandbox().resume(save, { tools, input: 1 }), { name: 'TypeError', message: /input/ });
    },

    async 'a run that is too large to save still pauses if its record is not'() {
        const tools = { ask: pause }, answers = { ask: () => 1 }, script = 'const mine = "x".repeat(1e6); await ask(); return mine.length';
        const { length } = await plain((await stop(script, { tools })).save);
        // The cap is for the bytes before compression.
        const exact = await stop(script, { tools }, new Sandbox({ saveBytes: length + 100 }));
        same([exact.warning, await new Sandbox({ saveBytes: length + 100 }).resume(exact.save, { tools: answers })], [undefined, 1e6]);
        await fails(new Sandbox({ saveBytes: 1e6 }).resume(exact.save, { tools: answers }), { name: 'SaveError', code: 'too_large' });
        const large = await stop(script, { tools }, new Sandbox({ saveBytes: 1e6 }));
        same([large.save, /saveBytes/.test(large.warning)], [undefined, true]);
        same(await new Sandbox().run(script, { tools: answers, checkpoint: large.checkpoint }), 1e6);

        const long = 'const text = "x".repeat(2000); await ask(text); return text.length', limits = { checkpointBytes: 1000 };
        const only = await stop(long, { tools }, new Sandbox(limits));
        same([only.checkpoint, only.pending, /save.*checkpointBytes/.test(only.warning)], [undefined, undefined, true]);
        same(await new Sandbox().resume(only.save, { tools: answers }), 2000);
        for (const [box, options] of [[new Sandbox(limits), {}], [new Sandbox({ ...limits, saveBytes: 1000 }), { pausable: true }]]) {
            await fails(box.run(long, { tools, ...options }), { name: 'ScriptError', code: 'checkpoint_limit', save: undefined, checkpoint: undefined, warning: /No run/ });
        }
        for (const saveBytes of [NaN, -1, 'much']) {
            let error;
            try { new Sandbox({ saveBytes }) } catch (e) { error = e }
            same(error?.name, 'RangeError');
        }
    },
    };
}

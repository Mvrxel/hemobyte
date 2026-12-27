// A run that goes on in the middle of its script, in Node and in workerd like cases.mjs.
import { fails, same, sleep } from './check.mjs';

export function stateCases({ Pause, Sandbox, ScriptError, ToolError }) {
    const pause = () => { throw new Pause() };
    /** The error of a run that has to pause. */
    const stop = async run => {
        const error = await run.then(value => ({ value }), error => error);
        if (error.code !== 'paused' || !(error.state instanceof Uint8Array)) throw error.code ? error : new Error(`no pause, but ${JSON.stringify(error)}`);
        return error;
    };
    const script = `
        class Row { #total = 0; constructor(id) { this.id = id } add(n) { this.#total += n; return this } get total() { return this.#total } }
        const rows = new Map(input.ids.map(id => [id, new Row(id)])), first = rows.get(1), log = [];
        const count = (function* () { let n = 0; while (true) n += yield n })(); count.next();
        for (const id of input.ids) { rows.get(id).add(await price(id)); count.next(id) }
        const lucky = Math.random(), start = Date.now(), words = /(\\w+) ?/g; words.exec('one two');
        const by = await agree({ sum: [...rows.values()].reduce((sum, row) => sum + row.total, 0) });
        console.log('agreed', by);
        try { await agree('again') } catch (error) { log.push(error.message, error instanceof Error) }
        first.add(1);
        return { by, log, total: rows.get(1).total, count: count.next(10).value, word: words.exec('one two')[1], lucky, next: Math.random(), start, end: Date.now() - start }`;

    return {
    async 'a broken instance waits for the store to finish the receipt'() {
        for (const path of ['run', 'resume', 'cell']) {
            const part = path === 'resume' ? 'intl' : 'extras';
            const box = new Sandbox({ webGlobals: true, [part]() { throw new Error('missing') } });
            const code = 'await pay(); ' + (path === 'resume' ? '(1.5).toLocaleString("de")' : 'structuredClone(42)');
            const tools = { pay: () => 42 }, failure = new Error('disk full');
            let finished = false;
            const store = async text => {
                if (!text.includes('"step":"answer"')) return;
                await sleep(10);
                finished = true;
                if (path === 'cell') throw failure;
            };
            let run;
            if (path === 'resume') {
                const { state, checkpoint } = await stop(box.run(code, { tools: { pay: pause } }));
                run = box.resume(state, { checkpoint, tools, store });
            } else if (path === 'cell') run = box.session({ tools }).run(code, { store });
            else run = box.run(code, { tools, store });
            const error = await run.catch(error => error);
            same([finished, error.message, error.cause?.message, error.checkpoint],
                [true, 'the WebAssembly instance failed', `${part}.wasm could not be loaded`, undefined], path);
            if (path === 'cell') same(error.hostError?.cause === failure, true);
        }
    },

    async 'a failed load on pause leaves the checkpoint and the instance usable'() {
        let writes = 0, loads = 0;
        const box = new Sandbox({ extras: () => { loads++; throw new Error('no room') } });
        const code = 'await pay(10); return await ask()', pay = () => ++writes;
        const error = await box.run(code, { tools: { pay, ask: pause } }).catch(error => error);
        same([error.code, !!error.state, !!error.checkpoint, writes, loads], ['paused', false, true, 1, 1]);
        same(await box.run(code, { checkpoint: error.checkpoint, tools: { pay, ask: () => 42 } }), 42);
        same([writes, loads], [1, 1]);
    },

    async 'a missing module stops resume before any tool and leaves other runs alone'() {
        for (const name of ['extras', 'intl']) {
            const code = (name === 'intl' ? 'Intl.getCanonicalLocales(); ' : '') + 'return await ask()';
            const { state, checkpoint } = await stop(new Sandbox().run(code, { tools: { ask: pause } }));
            const box = new Sandbox({ [name]: () => { throw new Error('no room') } });
            const gate = Promise.withResolvers(), waiting = box.run('return await wait()', { tools: { wait: () => gate.promise } });
            let calls = 0;
            try {
                await fails(box.resume(state, { checkpoint, tools: { ask: () => ++calls } }),
                    { name: 'Error', message: `${name}.wasm could not be loaded`, cause: { message: 'no room' } });
            } finally {
                gate.resolve(42);
            }
            same([await waiting, calls], [42, 0]);
        }
    },

    async 'resume reports unhandled rejections from before and after the pause in order'() {
        const told = [], unhandled = e => told.push([e.message, e.line]);
        const source = 'Promise.reject(new Error("before"));\nawait ask();\nPromise.reject(2); return 3';
        const first = await stop(new Sandbox().run(source, { tools: { ask: pause }, unhandled }));
        same(told, []);
        same(await new Sandbox().resume(first.state, { checkpoint: first.checkpoint, tools: { ask: () => 1 }, unhandled }), 3);
        same(told, [['Error: before', 1], ['2', 0]]);
    },

    async 'a paused run goes on in the middle, and ends like one that never paused'() {
        const input = { ids: [1, 2, 3] };
        const tools = (calls, agree) => ({ price: id => { calls.push(id); return sleep(1, id * 100) }, agree: async question => { calls.push(question); return agree(question) } });
        const answer = question => { if (question === 'again') throw new ToolError('no'); return 'Ann' };
        const whole = [], options = { input, seed: 7, now: 1e12 };
        const expected = await new Sandbox().run(script, { ...options, tools: tools(whole, answer) });
        same([expected.total, expected.count, expected.word, expected.log], [101, 16, 'two', ['no', true]]);
        const calls = [], first = await stop(new Sandbox().run(script, { ...options, tools: tools(calls, pause) }));
        same([Object.keys(first).includes('state'), first.pending, calls.length], [false, [], 4]);
        const lines = [], log = line => lines.push(line);
        const second = await stop(new Sandbox().resume(first.state, { checkpoint: first.checkpoint, now: 1e12, log, tools: tools(calls, question => question === 'again' ? pause() : 'Ann') }));
        same(await new Sandbox().resume(second.state, { checkpoint: second.checkpoint, now: 1e12, log, tools: tools(calls, answer) }), expected);
        same([lines, calls], [['agreed Ann'], [1, 2, 3, { sum: 600 }, { sum: 600 }, 'again', 'again']]);
        // The same from the top, and with a corrected script.
        const rest = [];
        same(await new Sandbox().run(script, { input, checkpoint: second.checkpoint, now: 1e12, tools: tools(rest, answer) }), expected);
        same(await new Sandbox().run(script.replace('return {', 'return { fixed: true,'), { input, checkpoint: second.checkpoint, now: 1e12, tools: tools(rest, answer) }), { fixed: true, ...expected });
        same(rest, ['again', 'again']);
    },

    async 'a person can answer days later'() {
        const paid = [], tools = { pay: { approve: true, run: async (...args) => { paid.push(args); return paid.length } } };
        const first = await stop(new Sandbox().run('const all = [pay("Ann", 5), pay("Bob", 7)]; return [await all[0], await all[1].catch(e => e.message), Date.now()]', { tools, now: 5000 }));
        const [ann, bob] = first.pending.map(({ id }) => id), { checkpoint } = first;
        // Nobody has decided about the other one.
        const second = await stop(new Sandbox().resume(first.state, { checkpoint, tools, approve: [bob], now: 9000 }));
        same([paid, second.pending.map(({ id }) => id)], [[['Bob', 7]], [ann]]);
        const done = await new Sandbox().resume(second.state, { checkpoint: second.checkpoint, tools, answers: { [ann]: { value: 'cash' } }, now: 10000 });
        same([done, paid.length], [['cash', 1, 10000], 1]);
        await fails(new Sandbox().resume(first.state, { checkpoint, tools, approve: ['7-00000000'] }), { name: 'TypeError', message: /no call 7-00000000/ });
    },

    async 'the host can suspend a run that waits'() {
        const work = new AbortController(), calls = [];
        const slow = name => async n => { calls.push(name + n); if (n === 1) setTimeout(() => work.abort(), 1); await sleep(5); return n * 10 };
        const tools = { slow: slow('slow'), sync: n => { calls.push('sync' + n); return n } };
        const source = 'const one = slow(1), two = slow(2).then(n => slow(n)); return [await one, await sync(3), await two, await slow(4)]';
        const first = await stop(new Sandbox().run(source, { tools, suspend: work.signal }));
        // The two that had started have their answers. What the script called after that has not started.
        same([calls, first.message, first.pending], [['slow1', 'slow2'], 'the host paused the run', []]);
        same(await new Sandbox().resume(first.state, { checkpoint: first.checkpoint, tools }), [10, 3, 200, 40]);
        same(calls.slice(2).sort(), ['slow20', 'slow4', 'sync3']);
        // It is no reason to stop a script that needs nobody. One whose hook still waits has not started its tool.
        same(await new Sandbox().run('return 1', { suspend: AbortSignal.abort() }), 1);
        const never = await stop(new Sandbox().run('return sync(1)', { tools, before: () => new Promise(() => {}), suspend: AbortSignal.timeout(5) }));
        same([await new Sandbox().resume(never.state, { checkpoint: never.checkpoint, tools }), calls.length], [1, 6]);
    },

    // The host dies at each point where it can, and comes back with what it had stored. The bank keeps every payment.
    async 'no crash makes a payment twice'() {
        const source = 'const names = await staff(), done = []; for (const name of names) done.push(await pay(name)); return done';
        const names = ['Ann', 'Bob', 'Eve'], expected = names.map(name => `paid ${name}`);
        let deaths = 0;
        for (let deadly = 0; ; deadly++) {
            const bank = [], disk = { record: '', state: undefined };
            let moment = 0, dead = false;
            const maybeDie = () => { if (dead || moment++ === deadly) { dead = true; throw new Error('killed') } };
            const store = async text => { maybeDie(); disk.record += text; maybeDie() };
            const pay = { approve: true, run: async name => { maybeDie(); bank.push(name); maybeDie(); return `paid ${name}` } };
            const tools = { staff: { read: true, run: () => names }, pay };
            let result, options = {}, resumed = 0;
            for (let turn = 0; result === undefined; turn++) {
                if (turn > 12) throw new Error('no end');
                const { state } = disk;
                try {
                    const more = { tools, store, checkpoint: disk.record, ...options };
                    options = {};
                    result = state ? await new Sandbox().resume(state, more) : await new Sandbox().run(source, more);
                } catch (error) {
                    if (dead) {
                        // A new process. It knows only the disk and what the bank says.
                        dead = false;
                        moment = Infinity;
                        deaths++;
                    } else if (error.name === 'StateError') {
                        same(error.reason, 'stale');
                        disk.state = undefined;
                    } else if (error.code === 'paused') {
                        disk.state = error.state;
                    } else if (error.code !== 'unknown_write') throw error;
                }
                if (state && !disk.state) resumed++;
                const pending = disk.record && result === undefined ? new Sandbox().pending(disk.record) : [];
                const paid = pending.filter(({ reason, args }) => reason === 'unknown' && bank.includes(args[0]));
                if (paid.length) options.answers = Object.fromEntries(paid.map(({ id, args }) => [id, { value: `paid ${args[0]}` }]));
                if (pending.length > paid.length) options.approve = pending.filter(call => !paid.includes(call)).map(({ id }) => id);
            }
            same([bank, result], [names, expected], `death at ${deadly}`);
            if (moment !== Infinity) break;
        }
        same(deaths > 20, true, `${deaths} deaths`);
    },

    async 'a state that cannot be used runs nothing'() {
        const calls = [], tools = { ask: pause, note: n => { calls.push(n) } };
        const first = await stop(new Sandbox().run('await note(1); return (await ask()) + (await note(2))', { tools }));
        const { state, checkpoint } = first, refused = (reason, state, options, sandbox = new Sandbox()) =>
            fails(sandbox.resume(state, { tools, checkpoint, ...options }), { name: 'StateError', reason }, reason);
        calls.length = 0;
        const full = await stop(new Sandbox().run('Intl.getCanonicalLocales(); return await ask()', { tools }));
        const noIntl = new Sandbox({ intl: () => { throw new Error('unexpected Intl') } });
        await refused('damaged', full.state.slice(0, -1), { checkpoint: full.checkpoint }, noIntl);
        const later = await stop(new Sandbox().resume(state, { checkpoint, tools: { ...tools, ask: async () => pause() } }));
        await refused('stale', state, { checkpoint: later.checkpoint });
        await refused('checkpoint', later.state, {});
        await refused('tools', state, { tools: { ask: pause } });
        await refused('limits', state, {}, new Sandbox({ memoryBytes: 70_000 }));
        for (let i = 0; i < state.length; i += 97) await refused('damaged', state.with(i, state[i] ^ 16));
        await refused('damaged', state.slice(0, -1));
        await refused('damaged', new Uint8Array());
        same(calls, []);
        for (const wrong of [{ input: 1 }, { seed: 1 }, { skip: [] }, { checkpoint: '' }]) await fails(new Sandbox().resume(state, { tools, checkpoint, ...wrong }), { name: 'TypeError' });
        await fails(new Sandbox().resume('text', { tools, checkpoint }), { name: 'TypeError' });
        // A script that has ended needs no state, although a call still waits for a person.
        const ended = await new Sandbox().run('pay(1); return 5', { tools: { pay: { approve: true, run: pause } } }).catch(error => error);
        same([ended.code, ended.state], ['paused', undefined]);
    },

    // The record says what this script has repeated, also if it did nothing new before it paused.
    async 'a run goes on from a script that only repeated calls'() {
        for (const stored of [false, true]) {
            const paid = [], tools = { pay: n => { paid.push(n); return paid.length }, gate: { approve: true, run: () => 'open' } };
            let text = '';
            const options = () => ({ tools, ...stored ? { checkpoint: text, store: line => { text += line } } : { checkpoint: text } });
            const turn = async (script, more) => {
                const error = await new Sandbox().run(script, { ...options(), ...more }).catch(error => error);
                if (!stored) text = error.checkpoint;
                return error;
            };
            await turn('await pay(1); throw Error("oops")');
            const { made: [{ id }] } = await turn('return 1');
            await turn('await pay(1); return await gate()', { skip: [id] });
            const { state } = await turn('await gate(); return await pay(1)');
            const approve = new Sandbox().pending(text).map(({ id }) => id);
            same([await new Sandbox().resume(state, { ...options(), approve }), paid], [1, [1]], `${stored}`);
        }
        const paid = [], tools = { pay: { approve: true, run: n => { paid.push(n); return n } } };
        const both = await stop(new Sandbox().run('return await Promise.all([pay(1), pay(2)])', { tools }));
        const one = await stop(new Sandbox().run('return await pay(1)', { tools, checkpoint: both.checkpoint, approve: [both.pending[1].id] }));
        same(await new Sandbox().resume(one.state, { tools, checkpoint: one.checkpoint, approve: [both.pending[0].id] }), 1);
        // They go out in the order of this script, not of the one before it.
        const race = await stop(new Sandbox().run('return await Promise.race([pay(2), pay(1), pay(3)])', { tools, checkpoint: both.checkpoint }));
        paid.length = 0;
        same(await new Sandbox().resume(race.state, { tools, checkpoint: race.checkpoint, approve: race.pending.map(({ id }) => id) }), 2);
        same(paid, [2, 1, 3]);
    },

    async 'an open call goes out only under the rules of the tools that it finds'() {
        const paid = [], run = n => { paid.push(n); return n }, suspend = AbortSignal.abort();
        const { state, checkpoint } = await stop(new Sandbox().run('return await pay(1)', { tools: { pay: { read: true, run } }, suspend }));
        const refused = (state, options) => fails(new Sandbox().resume(state, options), { name: 'StateError', reason: 'tools' });
        for (const marks of [{}, { approve: true }, { read: true, approve: true }, { read: n => n > 1 }]) await refused(state, { checkpoint, tools: { pay: { ...marks, run } } });
        const write = await stop(new Sandbox().run('return await pay(1)', { tools: { pay: run }, suspend }));
        for (const marks of [{ read: true }, { approve: true }, { approve: n => n === 1 }]) await refused(write.state, { checkpoint: write.checkpoint, tools: { pay: { ...marks, run } } });
        same(paid, []);
        same([await new Sandbox().resume(state, { checkpoint, tools: { pay: { read: n => n === 1, run } } }), paid.splice(0)], [1, [1]]);
        // Nor does a write go out because somebody has approved a read, even if the script makes it only later.
        const box = new Sandbox(), crash = n => { paid.push(n); throw new Error('crash') };
        const tools = { gate: { approve: true, run: () => 1 }, pay: { approve: true, read: true, run } };
        const { checkpoint: planned } = await box.plan('return 0', { tools });
        const read = await box.run('return await pay(1)', { tools, checkpoint: planned }).catch(error => error);
        const script = 'await gate(); return await pay(1)', at = await stop(box.run(script, { tools, checkpoint: read.checkpoint, approve: read.pending.map(({ id }) => id) }));
        const gate = at.pending.filter(({ tool }) => tool === 'gate').map(({ id }) => id);
        const asks = await box.resume(at.state, { checkpoint: at.checkpoint, approve: gate, tools: { ...tools, pay: { approve: true, run: crash } } }).catch(error => error);
        same([asks.code, asks.pending.some(({ tool, reason }) => tool === 'pay' && reason === 'approval'), paid.splice(0)], ['paused', true, []]);
        // From the top the person is asked.
        const asked = await new Sandbox().run('return await pay(1)', { checkpoint: write.checkpoint, tools: { pay: { approve: true, run } } }).catch(error => error);
        same([asked.code, asked.pending.length, paid], ['paused', 1, []]);
    },

    async 'no limit gets higher than it was, and what is used stays used'() {
        const end = async run => { try { return { value: await run } } catch (error) { return { code: error.code, message: error.message } } };
        const loop = 'for (let i = 0; i < 10000; i++) n += i;';
        for (const [limits, script, more = {}] of [
            [{ dataBytes: 50 }, 'await gate(); return await pay("x".repeat(100))'],
            [{ dataNodes: 20 }, 'await gate(); return await pay(Array(100).fill(1))'],
            [{ pendingCalls: 1 }, 'await gate(); return await Promise.all([pay(1), pay(2)])'],
            [{ jsonBytes: 60 }, 'await gate(); return await pay("answer")'],
            [{ checkpointBytes: 1500 }, 'await gate(); await pay("x".repeat(2000)); return await gate()'],
            [{ maxCalls: 2 }, 'await gate(); await pay(1); return await pay(2)'],
            [{}, 'await gate(); return await pay(1)', { maxCalls: 1 }],
            [{}, 'await gate(); return await pay(1)', { pendingCalls: 0 }],
            [{}, `let n = 0; ${loop} await gate(); ${loop} return n`, { steps: 15_000 }],
        ]) for (const later of [false, true]) {
            const paid = [], answer = x => x === 'answer' ? 'y'.repeat(100) : 1;
            const pay = later ? async x => { paid.push(x); await sleep(1); return answer(x) } : x => { paid.push(x); return answer(x) };
            let turn = 0;
            const gate = open => ({ approve: true, run: () => turn++ && !open ? pause() : 1 });
            const whole = new Sandbox({ ...limits, ...more }), first = await new Sandbox(limits).run(script, { tools: { gate: gate(), pay } }).catch(error => error);
            const approve = first.pending.map(({ id }) => id), { state, checkpoint } = first;
            // The same limits from the top, which the run gets when it goes on under the default ones.
            const expected = await end(whole.run(script, { tools: { gate: gate(true), pay }, checkpoint, approve })), sent = paid.splice(0);
            turn = 0;
            const got = await end(new Sandbox(more).resume(state, { tools: { gate: gate(true), pay }, checkpoint, approve }));
            same([got.code ?? got.value, paid.length], [expected.code ?? expected.value, sent.length], `${JSON.stringify([limits, more, later])}: ${got.message}, not ${expected.message}`);
            // Two calls that answer at once never wait together.
            same(got.value === undefined, later || !limits.pendingCalls, JSON.stringify([limits, more, later]));
        }
        const { state, checkpoint } = await stop(new Sandbox().run('return [await ask(1), await ask(2)]', { tools: { ask: n => n === 2 ? pause() : n } }));
        await fails(new Sandbox({ maxCalls: 1 }).resume(state, { checkpoint, tools: { ask: n => n } }), { name: 'StateError', reason: 'limits' });
    },

    async 'no tool starts after the wish to suspend'() {
        for (const wait of [undefined, 1]) for (const store of [undefined, () => sleep(1)]) {
            const work = new AbortController(), calls = [], tools = { pay: n => { calls.push(n); return 42 } };
            const before = () => { work.abort(); return wait && sleep(wait) };
            const first = await stop(new Sandbox().run('return await pay(1)', { suspend: work.signal, before, tools }));
            same([calls, first.message, first.pending], [[], 'the host paused the run', []]);
            same([await new Sandbox().resume(first.state, { checkpoint: first.checkpoint, tools, store }), calls], [42, [1]]);
        }
        // A hook that never answers holds nobody up, also if the script does not wait for its call.
        const work = new AbortController(), before = () => { work.abort(); return new Promise(() => {}) }, none = [];
        const held = await new Sandbox().run('pay(1); return 5', { suspend: work.signal, before, tools: { pay: n => { none.push(n) } } }).catch(error => error);
        same([held.code, held.state, held.checkpoint.length > 0, none], ['paused', undefined, true, []]);
        // The script does not wait for this call, but it has to be made.
        const paid = [], tools = { pay: n => { paid.push(n) } };
        const ended = await new Sandbox().run('pay(1); return 5', { suspend: AbortSignal.abort(), tools }).catch(error => error);
        same([ended.code, ended.state, paid], ['paused', undefined, []]);
        same([await new Sandbox().run('pay(1); return 5', { checkpoint: ended.checkpoint, tools }), paid], [5, [1]]);
    },

    async 'the state has what only the engine knows of a value'() {
        for (const [script, limits] of [
            // Two strings with the text of one name.
            ['void ({ ["abcdefghij" + Date.now()]: 1 }); const s = "abcdefghij" + Date.now(); void ({ [s]: 1 }); await ask(); return s'],
            ['void Symbol("gone"); void Symbol.for("gone too"); const s = Symbol.for("here"); await ask(); return [s.description, Symbol.keyFor(s)]'],
            [`const r = new RegExp("${'a'.repeat(600)}"); await ask(); return r.test("a")`, { memoryBytes: 300_000 }],
            [`const r = /${'[a-z]'.repeat(200)}/y; r.exec("${'b'.repeat(200)}"); await ask(); return r.lastIndex`, { memoryBytes: 400_000 }],
        ]) {
            const now = 123, expected = await new Sandbox(limits).run(script, { now, tools: { ask: () => 1 } });
            const { state, checkpoint } = await stop(new Sandbox(limits).run(script, { now, tools: { ask: pause } }));
            same(await new Sandbox(limits).resume(state, { now, checkpoint, tools: { ask: () => 1 } }), expected, script);
        }
        const many = await stop(new Sandbox().run('const all = Array.from({ length: 20000 }, (_, i) => ({ i })); await ask(); return all.length', { tools: { ask: pause } }));
        await fails(new Sandbox({ memoryBytes: 100_000 }).resume(many.state, { checkpoint: many.checkpoint, tools: { ask: pause } }), { name: 'StateError', reason: 'limits' });
        // The clock of the new host is behind.
        const script = 'const a = Date.now(); await ask(); return [a, Date.now()]';
        const { state, checkpoint } = await stop(new Sandbox().run(script, { now: 20000, tools: { ask: pause } }));
        for (const ask of [() => 1, async () => 1]) same(await new Sandbox().resume(state, { now: 100, checkpoint, tools: { ask } }), [20000, 20000]);
        // An answer from long before the state.
        const tools = { pay: async n => n, gate: { approve: true, run: () => 1 } }, box = new Sandbox(), run = (script, options) => box.run(script, { tools, now: 5000, ...options }).catch(error => error);
        const paid = await run('await pay(1); throw Error("oops")'), { made: [{ id }] } = await run('return 1', { checkpoint: paid.checkpoint });
        const late = await stop(box.run('await gate(); const t = Date.now(); await pay(1); return [t, Date.now()]', { tools, checkpoint: paid.checkpoint, skip: [id] }));
        same(await box.resume(late.state, { tools, checkpoint: late.checkpoint, approve: late.pending.map(({ id }) => id), now: 3e12 }), [3e12, 3e12]);
    },

    async 'a collection before the pause and deleted keys leave a good state'() {
        for (const [script, expected] of [
            [`globalThis.p = (async () => { await new Promise(() => {}) })();
              for (let i = 0; i < 10000; i++) { void ({ z: i }) }
              await gate(); return typeof p`, 'object'],
            [`const o = {}; for (let i = 0; i < 40; i++) o['f' + i] = i;
              for (let i = 20; i < 40; i++) delete o['f' + i];
              await gate(); o.late = 1; return [Object.keys(o).length, o.f19, o.f20 ?? null]`, [21, 19, null]],
        ]) {
            const box = new Sandbox({ memoryBytes: 1_000_000 }), { state, checkpoint } = await stop(box.run(script, { tools: { gate: pause } }));
            same(await box.resume(state, { checkpoint, tools: { gate: () => 1 } }), expected);
        }
    },

    async 'a call that waited and got another mark asks once, and the clock goes on'() {
        const box = new Sandbox(), code = 'await pay(1); return Date.now()', reads = { pay: { approve: true, read: true, run: () => 1 } };
        const { checkpoint } = await box.plan('return 0', { tools: reads, now: 100 });
        const first = await stop(box.run(code, { tools: reads, checkpoint, now: 200 }));
        for (const approved of [false, true]) {
            const paid = [], tools = { pay: n => { paid.push(n); return n } };
            const approve = approved ? first.pending.map(({ id }) => id) : undefined;
            const second = await stop(box.run(code, { tools, checkpoint: first.checkpoint, approve, now: 300 }));
            // The approval was for a read.
            same([second.pending.map(({ tool, args }) => [tool, args]), paid], [[['pay', [1]]], []]);
            const options = { tools, checkpoint: second.checkpoint, approve: second.pending.map(({ id }) => id), now: 500 };
            same([await box.resume(second.state, options), await box.run(code, options), paid], [500, 500, [1, 1]]);
        }
        // A script that does not come to the read any more has nothing to approve for it.
        const other = await stop(box.run('await gate(); return 1', { tools: { ...reads, gate: { approve: true, run: () => 1 } }, checkpoint: first.checkpoint }));
        same(other.pending.map(({ tool }) => tool), ['gate']);
        // The state forgets the same calls as a run from the top.
        const gate = { approve: true, run: () => 1 }, ids = error => error.pending.map(({ id }) => id);
        for (const [script, value] of [['await gate(); return Date.now()', 700], ['await gate(); await pay(1); return Date.now()', undefined]]) {
            const tools = { ...reads, gate }, last = await stop(box.run(script, { tools, checkpoint: first.checkpoint, now: 300 }));
            const options = { tools, checkpoint: last.checkpoint, approve: ids(last), now: 700 };
            const [on, top] = await Promise.all([box.resume(last.state, options), box.run(script, options)].map(run => run.catch(error => error)));
            if (value) same([on, top], [value, value]);
            else same(ids(on), ids(top));
        }
        // From write to read, and back. An approval is good for the kind of call that the person saw.
        const code2 = 'const n = await pay(1); if (input) throw Error("oops"); return n', done = { read: [], write: [] };
        const as = kind => ({ pay: { approve: true, read: kind === 'read', run: n => { done[kind].push(n); return kind } } });
        const asked = await stop(box.run(code2, { tools: as('write') }));
        const now = await stop(box.run(code2, { tools: as('read'), checkpoint: asked.checkpoint, approve: ids(asked), input: true }));
        same([now.pending.length, ids(now)[0] !== ids(asked)[0], done], [1, true, { read: [], write: [] }]);
        await fails(box.resume(now.state, { tools: as('write'), checkpoint: now.checkpoint, approve: ids(now) }), { name: 'StateError', reason: 'tools' });
        const failed = await box.resume(now.state, { tools: as('read'), checkpoint: now.checkpoint, approve: ids(now) }).catch(error => error);
        same([failed.code, done], ['script', { read: [1], write: [] }]);
        // The answer of the read is no payment.
        const back = await stop(box.run(code2, { tools: as('write'), checkpoint: failed.checkpoint }));
        same([await box.resume(back.state, { tools: as('write'), checkpoint: back.checkpoint, approve: ids(back) }), done], ['write', { read: [1], write: [1] }]);
    },

    async 'what a person decided counts the same in the middle of a script as from the top'() {
        const box = new Sandbox(), gate = { approve: true, run: () => 1 }, first = error => error.pending[0].id;
        const both = async (state, script, options) => {
            const ends = await Promise.all([box.resume(state, options), box.run(script, options)].map(run => run.catch(error => error)));
            return ends.map(end => end instanceof ScriptError ? [end.code, end.message, (end.pending ?? []).map(({ id, args }) => [id, args])] : end);
        };
        // The answer comes now, and the record keeps that time for a later run.
        const code = 'let n; try { n = await gate() } catch (e) { n = e.message } return await pay(Date.now(), n)', tools = { gate, pay: { approve: true, run: (...args) => args } };
        const plan = await box.plan('return 0', { tools, now: 100 });
        for (const checkpoint of [undefined, plan.checkpoint]) for (const [answer, n] of [[{ value: 5 }, 5], [{ error: 'no' }, 'no']]) {
            const one = await stop(box.run(code, { tools, checkpoint, now: 100 }));
            const options = { tools, checkpoint: one.checkpoint, now: 700, answers: { [first(one)]: answer } };
            const [on, top] = await both(one.state, code, options);
            same([on, on[2][0][1]], [top, [700, n]]);
            const two = await stop(box.run(code, options)), last = { tools, checkpoint: two.checkpoint, now: 900, approve: [first(two)] };
            same(await both(two.state, code, last), [[700, n], [700, n]]);
        }
        // About a read that the script had not come to yet. A value was only for that attempt.
        for (const [decision, end] of [[id => ({ answers: { [id]: { value: 5 } } }), undefined], [id => ({ answers: { [id]: { error: 'no' } } }), ['script', 'Error: no', []]], [id => ({ approve: [id] }), 'tool']]) {
            const tools = { gate: { ...gate, read: true }, get: { read: true, approve: true, run: () => 'tool' }, pay: n => n }, now = 100;
            const one = await stop(box.run('await get()', { tools, now }));
            const script = 'await gate(); return await get()', two = await stop(box.run(script, { tools, checkpoint: one.checkpoint, now, ...decision(first(one)) }));
            const options = { tools, checkpoint: two.checkpoint, now, answers: { [first(two)]: { value: 1 } } };
            const ends = await both(two.state, script, options);
            same(ends, end ? [end, end] : [ends[0], ends[0]]);
            same(end !== undefined || ends[0][0] === 'paused' && ends[0][2].length === 1, true);
            const later = 'await gate(); await pay(1); return await get()', three = await stop(box.run(later, { tools, checkpoint: one.checkpoint, now, ...decision(first(one)) }));
            const [on, top] = await both(three.state, later, { tools, checkpoint: three.checkpoint, now, answers: { [first(three)]: { value: 1 } } });
            same([on, top], end ? [end, end] : [on, on]);
        }
        // A value that is older than a payment would make this script pay again. The write is before the pause, or between two.
        for (const code of ['await pay(1); await gate(); if (!await get()) await pay(1); return 7', 'await gate(); await pay(1); await gate(); if (!await get()) await pay(1); return 7']) for (const top of [false, true]) {
            const paid = [], tools = { gate: { read: true, run: pause }, get: { read: true, run: () => paid.length }, pay: n => paid.push(n) }, now = 100;
            const one = await stop(box.run('await get()', { tools: { ...tools, get: { ...tools.get, approve: true } }, now }));
            let last = await stop(box.run(code, { tools, checkpoint: one.checkpoint, answers: { [first(one)]: { value: 0 } }, now }));
            while (last !== 7) {
                let open = 1;
                const options = { tools: { ...tools, gate: { read: true, run: () => open-- > 0 ? 1 : pause() } }, checkpoint: last.checkpoint, now };
                last = await (top ? box.run(code, options) : box.resume(last.state, options)).catch(error => { if (error.code !== 'paused') throw error; return error });
            }
            same(paid, [1], `${code}, from the top: ${top}`);
        }
        // The same if an earlier script had used the value before it paid.
        for (const top of [false, true]) {
            const paid = [], tools = { gate: { ...gate, read: true }, get: { read: true, approve: true, run: () => paid.length }, pay: n => paid.push(n) }, now = 100;
            const one = await stop(box.run('await get(); await pay(1); throw Error("oops")', { tools, now }));
            const two = await box.resume(one.state, { tools, checkpoint: one.checkpoint, answers: { [first(one)]: { value: 0 } }, now }).catch(error => error);
            const code = 'await pay(1); await gate(); if (!await get()) await pay(1); return 7', three = await stop(box.run(code, { tools, checkpoint: two.checkpoint, now }));
            const options = { tools, checkpoint: three.checkpoint, answers: { [first(three)]: { value: 1 } }, now };
            const four = await stop(top ? box.run(code, options) : box.resume(three.state, options));
            same([four.pending.map(({ tool }) => tool), paid], [['get'], [1]]);
        }
        // The record keeps the time of each answer, also of the second one and of a run that sends nothing.
        const twin = 'await Promise.all([gate(1), gate(2)]); throw Error(String(Date.now()))', all = (error, value) => Object.fromEntries(error.pending.map(({ id }) => [id, { value }]));
        for (const top of [false, true]) {
            const one = await stop(box.run(twin, { tools: { gate }, now: 100 })), options = { tools: { gate }, checkpoint: one.checkpoint, now: 700, answers: all(one, 1) };
            let last = await (top ? box.run(twin, options) : box.resume(one.state, options)).catch(error => error);
            for (const now of [700, 900, 1200]) {
                same(last.message, 'Error: 700');
                last = await box.run(twin, { tools: { gate }, checkpoint: last.checkpoint, now: now + 100 }).catch(error => error);
            }
        }
    },

    async 'the limit of open calls is the same error in the middle of a script as from the top'() {
        const code = 'try { return await pay(1) } catch (e) { return [e.name, e.message, e instanceof RangeError] }', paid = [];
        const pay = n => { paid.push(n); return n }, zero = new Sandbox({ pendingCalls: 0 });
        const { state, checkpoint, pending } = await stop(new Sandbox().run(code, { tools: { pay: { approve: true, run: pay } } }));
        const options = { tools: { pay: { approve: true, run: pay } }, checkpoint, approve: pending.map(({ id }) => id) };
        const expected = await zero.run(code, { tools: { pay } });
        same([expected[0], expected[2]], ['RangeError', true]);
        same([await zero.resume(state, options), await zero.run(code, options), paid], [expected, expected, []]);
        // The record knows which error it was.
        const longer = 'let seen; try { await pay(1) } catch (e) { seen = [e.name, e instanceof RangeError] } await gate(); return seen';
        const tools = { ...options.tools, gate: { approve: true, run: () => 1 } }, ids = error => error.pending.map(({ id }) => id);
        const one = await stop(new Sandbox().run(longer, { tools }));
        const two = await stop(zero.resume(one.state, { tools, checkpoint: one.checkpoint, approve: ids(one) }));
        same(two.pending.map(({ tool }) => tool), ['gate']);
        const last = { tools, checkpoint: two.checkpoint, approve: ids(two) };
        same([await new Sandbox().run(longer, last), paid], [['RangeError', true], []]);
        // The state keeps its limit, so this call cannot go out either.
        await fails(new Sandbox().resume(two.state, last), { code: 'script', kind: 'RangeError' });
    },

    async 'a store that fails once gets nothing after that'() {
        const script = 'await gate(); return await pay(1)', paid = [], tools = { gate: { approve: true, run: () => 1 }, pay: n => { paid.push(n); return n } };
        for (const wait of [0, 1]) {
            let disk = '';
            const keep = async text => { await sleep(wait); disk += text };
            const first = await stop(new Sandbox().run(script, { tools, store: wait ? keep : text => { disk += text } }));
            const approve = new Sandbox().pending(disk).map(({ id }) => id);
            const full = text => { if (text.includes('"tool":"pay"')) throw new Error('disk full') };
            const store = wait ? async text => { full(text); await keep(text) } : text => { full(text); disk += text };
            await fails(new Sandbox().resume(first.state, { tools, checkpoint: disk, approve, store }), { code: 'host', cause: { message: 'disk full' } });
            // What it has is short, but good.
            same([new Sandbox().pending(disk), paid.length], [[], 0]);
            same([await new Sandbox().run(script, { tools, checkpoint: disk }), paid.splice(0)], [1, [1]]);
        }
    },
    };
}

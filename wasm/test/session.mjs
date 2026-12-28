// Sandboxes that stay, with one cell after another.

import { same, fails, sleep } from './check.mjs';

const never = () => new Promise(() => {});

export const sessionCases = ({ Opaque, Pause, Sandbox, ToolError }) => ({
    async 'session bytes keep closures, classes, pending promises and limits'() {
        const box = new Sandbox(), a = new Sandbox({ steps: 1000, sourceBytes: 200 }).session();
        await a.run('let resolve; const p = new Promise(r => resolve = r)');
        await a.run('function make(n) { return () => ++n } const next = make(39)');
        await a.run('class Box { #x = next(); get() { return this.#x } } const b = new Box()');
        const state = a.snapshot();
        a.close();
        const later = box.session({ state });
        same((await later.run('resolve(next()); [b.get(), await p, next(), b instanceof Box]')).value, [40, 41, 42, true]);
        await fails((async () => later.save())(), { message: /snapshot/ });
        await fails(later.run(' '.repeat(201)), { name: 'RangeError' });
        await fails(later.run('for (let i = 0; i < 10000; i++);'), { code: 'steps' });
        later.close();
        await fails((async () => box.session({ state, tools: { pay: never } }))(), { reason: 'tools' });
        state[100] ^= 1;
        await fails((async () => box.session({ state }))(), { reason: 'damaged' });
    },

    async 'session bytes continue a waiting cell once with the latest record'() {
        const box = new Sandbox(), paid = [], tools = { pay: { approve: true, write: n => paid.push(n) } };
        const a = box.session({ tools });
        const { state, checkpoint, pending } = await a.run('let n = 1; n += await pay(7); n += await pay(7); n');
        const open = () => box.session({ tools, state });
        const b = open(), id = pending[0].id;
        await fails(b.run('1'), { message: /waiting/ });
        await fails(b.check('1'), { message: /waiting/ });
        await fails((async () => b.snapshot())(), { message: /waiting/ });
        const again = await b.resume({ checkpoint, approve: [id] });
        same([again.status, paid, (await b.run('n')).value, (await a.run('n')).value], ['paused', [7], 2, 1]);
        const stale = open();
        await fails(stale.resume({ checkpoint: again.checkpoint }), { reason: 'stale' });
        same((await stale.run('n')).value, 1);
        const c = box.session({ tools, state: again.state });
        same((await c.resume({ checkpoint: again.checkpoint, answers: { [again.pending[0].id]: { value: 40 } } })).value, 42);
        same([(await c.run('n')).value, paid], [42, [7]]);
        const d = open();
        d.drop();
        same((await d.run('n')).value, 1);
        await fails(box.resume(state, { checkpoint, tools }), { name: 'StateError' });
        const foreign = await box.run('return pay(7)', { tools });
        await fails((async () => box.session({ state: foreign.state, tools }))(), { name: 'StateError' });
        for (const s of [a, b, c, d, stale]) s.close();
    },

    async 'session bytes require their own record, but decision ids name calls, not sessions'() {
        const box = new Sandbox(), keys = [];
        const tools = { pay: { approve: true, idempotent: key => keys.push(key) } };
        const open = state => box.session({ tools, state, seed: 7 });
        const a = open(), b = open(), source = 'await pay(1)';
        const first = await a.run(source, { now: 100 });
        const second = await b.run(source, { now: 100 });
        const wrong = open(first.state), right = open(second.state);
        const id = first.pending[0].id, approve = [id];
        await fails(wrong.resume({ checkpoint: second.checkpoint, approve }), { reason: 'checkpoint' });
        const other = await b.run('await pay(2)', { now: 100 });
        await fails(b.run('await pay(2)', { checkpoint: other.checkpoint, approve }), { name: 'TypeError', message: /no call/ });
        same((await right.resume({ checkpoint: second.checkpoint, answers: { [id]: { value: 91 } } })).value, 91);
        same(keys, []);
        for (const { checkpoint } of [first, second]) await b.run(source, { checkpoint, approve });
        same(keys[0] === keys[1], false);
        same(keys, [first, second].map(e => JSON.parse(e.checkpoint.split('\n')[0]).run + ':1'));
        for (const s of [a, b, wrong, right]) s.close();
    },

    async 'session bytes do not send a write again after a crash'() {
        const box = new Sandbox(), paid = [];
        const tools = { pay: { approve: true, write(n) { paid.push(n); throw Error('lost'); } } };
        let record = '';
        const store = line => { record += line };
        const a = box.session({ tools });
        const { state } = await a.run('await pay(7)', { store });
        const b = box.session({ tools, state });
        const approve = [box.pending(record)[0].id];
        await fails(b.resume({ checkpoint: record, approve, store }), { code: 'host' });
        const c = box.session({ tools, state });
        await fails(c.resume({ checkpoint: record, approve }), { reason: 'stale' });
        await fails(a.run('await pay(7)', { checkpoint: record }), { code: 'unknown_write' });
        const answers = { [box.pending(record)[0].id]: { value: 42 } };
        same([(await a.run('await pay(7)', { checkpoint: record, answers })).value, paid], [42, [7]]);
        for (const s of [a, b, c]) s.close();
    },

    async 'a cell that times out with a late call has a checkpoint but no waiting state'() {
        const control = new AbortController(), paid = [];
        const tools = { slow: never, tick() { control.abort(); return sleep(10); }, pay: n => paid.push(n) };
        const s = new Sandbox().session({ tools });
        const e = await s.run('slow(); (async () => { await tick(); pay(7) })(); 42', { suspend: control.signal, timeoutMs: 100 });
        same([e.status, e.checkpoint.includes('"tool":"pay"'), paid], ['paused', true, []]);
        same(e.state, undefined);
        s.close();
    },

    async 'session bytes keep an open job through suspend and a store'() {
        const box = new Sandbox(), control = new AbortController(), started = [], waits = [];
        const tools = { pay: { start: key => started.push(key), wait(job) {
            waits.push(job);
            if (waits.length === 1) { control.abort(); return never(); }
            return job;
        } } };
        let checkpoint = '';
        const store = line => { checkpoint += line };
        const a = box.session({ tools });
        const e = await a.run('const value = await pay(); value', { store, suspend: control.signal });
        same([e.status, box.pending(checkpoint)[0].reason], ['paused', 'running']);
        const b = box.session({ tools, state: e.state });
        same((await b.resume({ checkpoint, store })).value, 1);
        same([(await b.run('value')).value, started.length, waits], [1, 1, [1, 1]]);
        const c = box.session({ tools, state: e.state });
        await fails(c.resume({ checkpoint }), { reason: 'stale' });
        for (const s of [a, b, c]) s.close();
    },

    async 'only accepted cells leave work waiting'() {
        const box = new Sandbox({ sourceBytes: 256 });
        const bug = () => { throw new Error('bug') };
        for (const repeats of [0, 3]) for (const [end, code, options] of [
            ['throw Error("x")', 'script'], ['needsApproval(); 1', 'paused'], ['bug(); 1', 'host'],
            ['Promise.reject(1); console.log(1); 1', 'host', { log: bug }], ['never(); 1', '', { timeoutMs: 10 }], ['1', ''],
        ]) {
            const paid = [], tools = { pay: n => paid.push(n), needsApproval: { write: bug, approve: true }, bug, never };
            let session = box.session({ tools });
            await session.run('let done; const p = new Promise(r => done = r); 1');
            const cell = session.run(`p.then(() => pay(1)); ${end}`, options);
            if (code === 'paused') same((await cell).status, 'paused');
            else if (code) await fails(cell, { code }, end);
            else {
                same((await cell).value, 1);
                await fails(session.run('1', { checkpoint: '{}' }), { name: 'TypeError' });
                await fails(session.run(' '.repeat(257)), { name: 'RangeError' });
            }
            for (let i = 0; i < repeats; i++) {
                const saved = session.save();
                session.close();
                session = box.session({ tools, saved });
            }
            same((await session.run('done(); 2')).value, 2);
            same(paid, code ? [] : [1], `${end} after ${repeats} restores`);
            session.close();
        }
    },

    async 'cells see what earlier ones declared'() {
        const calls = [], find = async id => (calls.push(id), await sleep(1), { id, name: 'Ann' });
        const session = new Sandbox().session({ tools: { find } });
        same((await session.run('const user = await find(7); let n = 1; class Row { size = n } const next = () => ++n')).value, undefined);
        same((await session.run('next(); ({ user, n, row: new Row() })')).value, { user: { id: 7, name: 'Ann' }, n: 2, row: { size: 2 } });
        same((await session.run('const next = 5; function user() { return n } let n = n + 1; next + user()')).value, 8);
        same((await session.run('for (const x of [1, 2, 3]) if (x > 1) return x')).value, 2);
        same((await session.run('next = 6; next')).value, 6);
        same((await session.run('const c = 1; try { c = 2 } catch (e) { e.name }')).value, 'TypeError');
        same(calls, [7]);
        session.close();
    },

    async 'a value that JSON cannot hold does not fail the cell'() {
        const session = new Sandbox().session();
        for (const [source, value] of [['undefined', undefined], ['null', null], ['let a = 1', undefined], ['', undefined], ['[undefined, () => 1]', [null, null]]]) same((await session.run(source)).value, value, source);
        for (const [source, type, text] of [
            ['const f = () => 1; f', 'function', '[Function f]'], ['5n', 'bigint', '5n'], ['Symbol("a")', 'symbol', 'Symbol("a")'],
            ['({ n: 1n, list: [1] })', 'object', '{ n: 1n, list: [ 1 ] }'], ['const loop = []; loop.push(loop); loop', 'object', '[ [circular 0] ]'],
        ]) {
            const value = (await session.run(source)).value;
            same([value instanceof Opaque, value.type, value.text], [true, type, text], source);
        }
    },

    async 'a cell that fails leaves the session as it was made'() {
        const tools = { bad: () => { throw new ToolError('HTTP 404') }, bug: async () => { await sleep(1); throw new TypeError('bug') }, never, three: () => 3 };
        const session = new Sandbox({ steps: 1e5, maxCalls: 3, memoryBytes: 4 * 2 ** 20 }).session({ tools }), control = new AbortController();
        for (const [source, expected, options] of [
            ['let n = 1;\nlet lost = null.x', { code: 'script', line: 2, column: 16, message: /TypeError/ }],
            ['lost = 1', { code: 'script', line: 1, message: /'lost' is not defined/ }],
            ['let = 1', { code: 'script', line: 1, message: /SyntaxError/ }],
            ['n++; await bad()', { code: 'script', message: 'Error: HTTP 404' }],
            ['n++; await bug()', { code: 'host', cause: { name: 'TypeError', message: 'bug' } }],
            ['n++; for (;;);', { code: 'steps' }],
            ['n++; for (;;) await three()', { code: 'call_limit' }],
            ['n++; const all = []; for (;;) all.push(new Array(1000).fill(1))', { code: 'memory' }],
            ['n++; await new Promise(() => {})', { code: 'stalled' }],
            ['n++; await never()', { code: 'timeout' }, { timeoutMs: 10 }],
            ['n++; await never()', { code: 'aborted', cause: { message: 'enough' } }, { signal: control.signal }],
        ]) {
            if (options?.signal) setTimeout(() => control.abort(new Error('enough')), 5);
            await fails(session.run(source, options), expected, source);
        }
        same((await session.run('n')).value, 9);
        same((await session.run('all.length = 0; let lost = 5; await three() + lost')).value, 8);
    },

    async 'a cell ends when its calls are answered'() {
        const session = new Sandbox().session({ tools: { slow: async x => (await sleep(5), x), never } });
        same((await session.run('const later = slow(1); const seen = []; later.then(x => seen.push(x)); "first"')).value, 'first');
        same((await session.run('[seen, await later]')).value, [[1], 1]);
        same((await session.run('Promise.race([slow(2), slow(3)])')).value, 2);
        same((await session.run('never(); "value"', { timeoutMs: 10 })).value, 'value');
    },

    async 'one cell runs at a time'() {
        const box = new Sandbox(), session = box.session({ tools: { slow: () => sleep(5, 1), again: () => session.run('1').catch(error => error.message) } });
        const first = session.run('await slow()');
        await fails(session.run('2'), { name: 'Error', message: 'the session is still running another cell' });
        let error;
        try { session.close() } catch (e) { error = e }
        same(error.message, 'the session is still running a cell');
        same((await first).value, 1);
        same((await session.run('await again()')).value, 'the session is still running another cell');
        // Others go on beside it and share nothing.
        const other = box.session();
        const results = await Promise.all([session.run('var mine = 1; await slow()'), other.run('typeof mine'), box.run('return typeof mine')]);
        same(results.map(r => r.value), [1, 'undefined', 'undefined']);
        session.close();
        session.close();
        await fails(session.run('1'), { name: 'Error', message: 'the session is closed' });
        same((await other.run('1')).value, 1);
    },

    async 'a session keeps its clock, its random numbers and its console apart for each cell'() {
        const [a, b] = [1, 2].map(() => new Sandbox().session({ seed: 7 })), lines = [];
        const numbers = async session => [(await session.run('Math.random()')).value, (await session.run('Math.random()')).value];
        const [first, second] = await numbers(a);
        same(await numbers(b), [first, second]);
        same(first === second, false);
        same([(await a.run('Date.now()', { now: 5 })).value, (await a.run('Date.now()', { now: 6.5 })).value], [5, 6]);
        await a.run('const say = x => console.log(x); say(1)', { log: line => lines.push(['a', line]) });
        await a.run('say(2)', { log: line => lines.push(['b', line]) });
        await a.run('say(3)');
        same(lines, [['a', '1'], ['b', '2']]);
        for (const wrong of [{ tool: {} }, { tools: { '': () => 1 } }, { tools: { a: 1 } }, { saved: {} }]) await fails((async () => new Sandbox().session(wrong))(), { name: 'TypeError' });
        for (const options of [{ seed: 1 }, { timeoutMs: NaN }, { checkpoint: '{}' }, { store: true }]) await fails(a.run('1', options), { name: /TypeError|RangeError/ });
        await fails(new Sandbox({ sourceBytes: 5 }).session().run('123456'), { name: 'RangeError', message: /sourceBytes/ });
        same((await a.run('1')).value, 1);
    },

    async 'a corrected cell repeats no call, and what fails late does not go on'() {
        const paid = [], ran = [];
        const tools = {
            pay: id => (paid.push(id), paid.length), close: { approve: true, write: id => (paid.push(id), paid.length) },
            slow: async () => { await sleep(5); return 1; }, bug: async () => { await sleep(1); throw new Error('bug'); },
        };
        const session = new Sandbox().session({ tools }), log = line => ran.push(line);
        const wrong = await rejected(session.run('const a = await pay(1);\nconst b = await pay(2); a.x.y'));
        same([wrong.code, wrong.line, wrong.pending], ['script', 2, []]);
        same((await session.run('const a = await pay(1); const b = await pay(2); [a, b, await pay(3)]', { checkpoint: wrong.checkpoint })).value, [1, 2, 3]);
        const waits = await session.run('const c = await close(4); c');
        same([waits.status, waits.pending.map(({ args, reason }) => [args, reason])], ['paused', [[[4], 'approval']]]);
        same((await session.run('const c = await close(4); c', { checkpoint: waits.checkpoint, approve: [waits.pending[0].id] })).value, 4);
        same(paid, [1, 2, 3, 4]);
        // The error of the tool ends the cell. The answer that is still on its way belongs to the record only.
        const lost = await rejected(session.run('slow().then(() => console.log("went on")); await bug()', { log }));
        same([lost.code, lost.pending.map(({ tool }) => tool)], ['host', ['bug']]);
        same([ran, (await session.run('1', { log })).value, ran], [[], 1, []]);
        const unsure = await rejected(session.run('await bug()', { checkpoint: lost.checkpoint }));
        same([unsure.code, unsure.pending.length], ['unknown_write', 1]);
        same((await session.run('[a, b, c]')).value, [1, 2, 4]);
    },

    async 'a saved cell with skip repeats only the answers it received'() {
        let paid = 0;
        const box = new Sandbox(), tools = { pay: async () => (++paid, 7) };
        const { checkpoint } = await rejected(box.run('await pay(); throw 1', { tools }));
        const { made } = await rejected(box.run('return 1', { tools, checkpoint }));
        for (const call of ['answer = await pay()', 'pay()']) {
            const session = box.session({ tools });
            await fails(session.run(`let answer = 0; ${call}; throw 2`, { checkpoint, skip: made.map(m => m.id) }), { code: 'script' });
            const restored = box.session({ tools, saved: session.save() });
            same([(await restored.run('answer')).value, paid], [call === 'pay()' ? 0 : 7, 1]);
            restored.close();
            session.close();
        }
    },

    async 'a stop between approved payments leaves a cell that can be repeated'() {
        const box = new Sandbox({ pendingCalls: 1 }), source = 'pay(1); pay(2); return 7';
        for (const where of ['abort', 'timeout', 'after', 'approve']) {
            const paid = [], control = new AbortController();
            const tools = { pay: { approve(n) {
                if (where === 'approve' && n === 2 && paid.length) control.abort();
                return true;
            }, write(n) {
                if (n === 1 && where === 'abort') control.abort();
                if (n === 1 && where === 'timeout') for (const end = performance.now() + 50; performance.now() < end;);
                return paid.push(n);
            } } };
            const session = box.session({ tools }), first = await session.run(source);
            const after = where === 'after' ? () => { throw Error('after') } : undefined;
            const script = where === 'approve' ? `await ${source}` : 'let seen = 0; pay(1).then(() => seen++); pay(2); return 7';
            const stopped = await rejected(session.run(script, { checkpoint: first.checkpoint, approve: first.pending.map(p => p.id),
                signal: control.signal, timeoutMs: 30, after }));
            same([stopped.code, paid], [where === 'after' ? 'host' : where === 'timeout' ? 'timeout' : 'aborted', [1]], where);
            const saved = session.save(), other = box.session({ tools, saved });
            same(other.save(), saved, where);
            if (where !== 'approve') same((await other.run('seen')).value, 0, where);
            same([(await other.run(script, { checkpoint: stopped.checkpoint })).value, paid], [7, [1, 2]], where);
        }
    },

    async 'a cancelled cell cannot forget a held payment or a question'() {
        const box = new Sandbox({ pendingCalls: 1 }), source = 'pay(1); pay(2); return 7';
        for (const count of [2, 1]) {
            const paid = [], tools = { pay: { approve: true, write(n) { paid.push(n); return n === 1 ? never() : n } } };
            const session = box.session({ tools }), first = await session.run(source);
            const stopped = await rejected(session.run(source, { checkpoint: first.checkpoint,
                approve: first.pending.slice(0, count).map(p => p.id), timeoutMs: 20 }));
            same([stopped.code, stopped.pending.map(p => p.reason), paid], ['timeout', count === 2 ? ['unknown'] : ['unknown', 'approval'], [1]]);
            const saved = session.save(), page = JSON.parse(saved.trim().split('\n').at(-1));
            same([page.end, page.dropped], ['done ', true]);
            const other = box.session({ tools, saved });
            const value = (await other.run(source, { checkpoint: stopped.checkpoint, answers: { [stopped.pending[0].id]: { value: 1 } },
                approve: stopped.pending.slice(1).map(p => p.id) })).value;
            same([value, paid], [7, [1, 2]]);
        }
    },

    async 'an error in a cell knows the names of earlier cells'() {
        const session = new Sandbox().session({ tools: { search: () => ({ items: [1] }) } });
        await session.run('const customers = [1]; const page = await search(1); function older(row) { return row.id.name }');
        for (const [source, kind, suggestions] of [['customrs.length', 'ReferenceError', ['customers']], ['serch(1)', 'ReferenceError', ['search']], ['page.results.map(x => x)', 'TypeError', ['page.items']], ['throw 1', '', []]]) {
            const error = await rejected(session.run(source));
            same([error.code, error.kind, error.suggestions], ['script', kind, suggestions]);
        }
        // The place is in the older cell.
        const older = await rejected(session.run('older({ idd: 1 })'));
        same([older.line, /cell 1, line 1/.test(older.message), older.kind, older.suggestions], [0, true, 'TypeError', ['row.idd']]);
        same((await session.run('customers')).value, [1]);
    },

    async 'the hooks of the host see the calls of a cell'() {
        const seen = [], tools = { pay: id => { seen.push(id); return id } }, session = new Sandbox().session({ tools });
        const before = ({ args }) => { if (args[0] > 5) throw new ToolError('too much'); seen.push('before') }, after = ({ value }) => { seen.push(`after ${value}`) };
        same((await session.run('let why; try { await pay(9) } catch (e) { why = e.message } [await pay(1), why]', { before, after })).value, [1, 'too much']);
        same(seen.splice(0), ['before', 1, 'after 1']);
        // Nobody has agreed when the time is over, so the tool never runs.
        const waits = { before: () => new Promise(() => {}), timeoutMs: 20 };
        same((await session.run('pay(2); "value"', waits)).value, 'value');
        const late = await rejected(session.run('const b = await pay(3); b', waits));
        same([late.code, late.pending, seen], ['timeout', [], []]);
        const saved = session.save();
        same((await session.run('const b = await pay(3); b', { checkpoint: late.checkpoint })).value, 3);
        const other = new Sandbox().session({ tools, saved });
        same([other.save() === saved, (await other.run('const b = await pay(4); [why, b]')).value, seen], [true, ['too much', 4], [3, 4]]);
        await fails(session.run('1', { before: 1 }), { name: 'TypeError' });
    },

    async 'a tool pauses a cell, and the next one goes on from its record'() {
        const sent = [];
        let ready = false;
        const tools = { note: text => { sent.push(text); return sent.length }, pay: id => { if (!ready) throw new Pause(); sent.push(id); return id } };
        const session = new Sandbox().session({ tools }), source = 'const first = await note("a"); const paid = await pay(7); [first, paid]';
        const waits = await session.run(source);
        same([waits.status, waits.pending, sent], ['paused', [], ['a']]);
        same((await session.run('typeof paid')).value, 'undefined');
        const other = new Sandbox().session({ tools, saved: session.save() });
        ready = true;
        same((await session.run(source, { checkpoint: waits.checkpoint })).value, [1, 7]);
        same([(await session.run('paid + 1')).value, sent.splice(0)], [8, ['a', 7]]);
        same([(await other.run(source, { checkpoint: waits.checkpoint })).value, sent], [[1, 7], [7]]);
    },

    async 'cells may have types'() {
        const sandbox = new Sandbox({ typescript: true }), session = sandbox.session();
        await session.run('interface User { name: string }\nconst first = <T,>(list: T[]): T => list[0]; let user: User = first<User>([{ name: "Ann" }])');
        same((await session.run('type Name = User["name"]; (user as User).name satisfies Name')).value, 'Ann');
        await session.run('let user: string = "Bo"');
        same((await sandbox.session({ saved: session.save() }).run('user!')).value, 'Bo');
        await fails(new Sandbox().session().run('let user: string'), { code: 'script', kind: 'SyntaxError' });
    },

    async 'a saved session goes on in another sandbox'() {
        const sent = [], tools = { find: async id => (sent.push(id), await sleep(1), { id }) };
        const session = new Sandbox().session({ tools, seed: 3 });
        same(new Sandbox().session({ saved: session.save() }).save(), session.save());
        await session.run('const user = await find(7); let n = 1; const next = () => ++n; const random = Math.random()', { log: () => {}, now: 5 });
        await fails(session.run('let gone = null.x'), { code: 'script' });
        await fails(session.run('for (;;) n++', { timeoutMs: 1 }), { code: 'timeout' });
        await session.run('const late = find(8); "no await"');
        const running = session.run('await find(9)');
        await fails((async () => session.snapshot())(), { message: /running/ });
        let error;
        try { session.save() } catch (e) { error = e }
        same(error.message, 'cannot save the session: it is still running a cell');
        await running;

        const saved = session.save(), other = new Sandbox({ steps: 1e6 }).session({ tools: { other: () => 1, ...tools }, saved });
        same([sent, other.save() === saved], [[7, 8, 9], true]);
        for (const look of ['[user, n, random, typeof gone]', '[next(), Math.random()]', '(await late).id', '(await find(10)).id']) same((await other.run(look)).value, (await session.run(look)).value, look);
        same(sent, [7, 8, 9, 10, 10]);
        await fails((async () => new Sandbox().session({ saved }))(), { message: /^cannot restore the session: cell 1 does not do the same again/ });
        await fails((async () => new Sandbox().session({ saved: 'text' }))(), { message: 'cannot restore the session: this is not a saved session' });
        await fails((async () => new Sandbox({ memoryBytes: 100000 }).session({ tools, saved }))(), { message: /cannot restore|refused/ });
        const small = new Sandbox({ checkpointBytes: 200 }).session();
        for (let i = 0; i < 3; i++) await small.run('1');
        await fails((async () => small.save())(), { message: /checkpointBytes/ });
        same((await small.run('2')).value, 2);
    },
});

const rejected = promise => promise.then(value => { throw new Error(`no error, but ${value}`) }, error => error);

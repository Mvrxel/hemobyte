// What a sandbox has to do. node.test.mjs and workerd.js run the same cases, so nothing here may need Node.

import { fails, same, sleep } from './check.mjs';
import { checkpointCases } from './checkpoint.mjs';
import { pauseCases } from './pause.mjs';
import { stateCases } from './state.mjs';
import { sessionCases } from './session.mjs';
import { vmCases } from './vm.mjs';

const never = () => new Promise(() => {});
/** How many instances of the module the runs in f make. */
async function instances(f) {
    const { Instance } = WebAssembly;
    let made = 0;
    WebAssembly.Instance = class extends Instance {
        constructor(...args) {
            super(...args);
            made++;
        }
    };
    try {
        await f();
    } finally {
        WebAssembly.Instance = Instance;
    }
    return made;
}
const block = ms => { for (const end = performance.now() + ms; performance.now() < end;); };

export const cases = hemobyte => ({ ...sandboxCases(hemobyte), ...checkpointCases(hemobyte), ...pauseCases(hemobyte), ...stateCases(hemobyte), ...sessionCases(hemobyte), ...vmCases(hemobyte) });

const sandboxCases = ({ Sandbox, ScriptError, ToolError }) => ({
    async 'a script awaits its tools and returns a value'() {
        const calls = [];
        const tools = {
            search: async team => (await sleep(team === 'east' ? 10 : 1), [{ team, cents: 420 }, { team, cents: 315 }]),
            rate: (...args) => (calls.push(args), 1.25),
            nothing: () => {},
        };
        const script = `const rows = (await Promise.all(input.teams.map(team => search(team)))).flat();
            return { teams: rows.map(row => row.team), total: rows.reduce((sum, row) => sum + row.cents, 0) * await rate('EUR', { day: 1 }), nothing: await nothing() }`;
        same(await new Sandbox().run(script, { input: { teams: ['east', 'west'] }, tools }),
            { teams: ['east', 'east', 'west', 'west'], total: 1837.5, nothing: null });
        same(calls, [['EUR', { day: 1 }]]);
    },

    async 'values have the form of JSON'() {
        const box = new Sandbox();
        same(await box.run(''), null);
        same(await box.run('return input'), null);
        const text = '\u0000 "é" 🩸 \u2028 ﻿';
        same(await box.run('return [input, input.length] // the end', { input: text }), [text, text.length]);
        same(Object.keys(await box.run('return JSON.parse(\'{"__proto__": 1, "a": 2}\')')), ['__proto__', 'a']);
        await fails(box.run('return 1n'), { name: 'ScriptError', code: 'script' });
        await fails(box.run('await tool()', { tools: { tool: () => 1n } }), { code: 'host', cause: { name: 'TypeError', message: /BigInt/ } });
    },

    async 'large integers are refused on request, also after the host has rounded them'() {
        const rounded = JSON.parse('9007199254740993'), most = Number.MAX_SAFE_INTEGER, removed = [];
        const script = 'const { id } = await find(); await remove(id); return id', refused = { name: 'ScriptError', code: 'script', message: /^RangeError: unsafe integer/ };
        const remove = id => { removed.push(id) }, tools = (id, find = () => ({ id })) => ({ tools: { find, remove } });
        same(await new Sandbox().run(script, tools(rounded)), 9007199254740992);
        same(removed.splice(0), [9007199254740992]);

        const box = new Sandbox({ exactIntegers: true });
        for (const id of [rounded, -rounded, 1e300]) {
            await fails(box.run(script, tools(id)), refused);
            await fails(box.run(script, tools(id, async () => (await sleep(1), { id }))), refused);
            await fails(box.run('remove(1)', { ...tools(1), input: [id] }), refused);
            await fails(box.run(`return { id: ${id} }`), refused);
            await fails(box.run(`await remove(${id})`, tools(1)), refused);
        }
        same(removed, []);
        for (const id of [most, -most, '9007199254740993', 0.1]) {
            same(await box.run(script, { ...tools(id), input: id }), id);
            same(removed.splice(0), [id]);
        }
        for (const wrong of [1, 'true', null]) {
            let error;
            try { new Sandbox({ exactIntegers: wrong }) } catch (e) { error = e }
            same(error?.name, 'TypeError');
        }
    },

    async 'long values fit in both directions'() {
        const long = 'é'.repeat(300_000), tools = { grow: text => text + text, later: async text => text + '!' };
        same(await new Sandbox().run(`const twice = await grow(input), more = await later(twice);
            return [twice === input + input, more.length, more]`, { input: long, tools }), [true, 600_001, long + long + '!']);
        const box = new Sandbox({ jsonBytes: 1000 }), most = 'é'.repeat(499);
        same(await box.run('return await same(input)', { input: most, tools: { same: x => x } }), most);
        await fails(box.run('', { input: most + 'x' }), { name: 'RangeError', message: /input/ });
        for (const tool of [() => most + 'x', async () => most + 'x']) await fails(box.run('try { await tool() } catch {}', { tools: { tool } }), { code: 'host', cause: { name: 'RangeError', message: /tool/ } });
        await fails(new Sandbox({ sourceBytes: 1000 }).run(' '.repeat(1000)), { name: 'RangeError', message: /script/ });
    },

    async 'the host gets what the script prints'() {
        const lines = [], log = (...args) => lines.push(args);
        await new Sandbox().run('console.log("a", { b: 1 }); console.error("c\\nd"); await tool(); console.warn("\\ufeffe")', { log, tools: { tool: () => log('tool') } });
        same(lines, [['a { b: 1 }', 'stdout'], ['c\nd', 'stderr'], ['tool'], ['\ufeffe', 'stderr']]);
        await fails(new Sandbox().run('console.log(1)', { log() { throw new TypeError('bug') } }), { code: 'host', cause: { name: 'TypeError', message: 'bug' } });
    },

    async 'an error names its place in the script'() {
        const box = new Sandbox();
        for (const [script, line, column, message] of [
            ['null.x', 1, 5, /TypeError/],
            ['\n\n    throw new RangeError("no")', 3, 25, /^RangeError: no$/],
            ['const a = 1;\nconst = 2', 2, 7, /SyntaxError/],
            ['await tool();\nmissing()', 2, 1, /ReferenceError: .*missing/],
            ['const f = async () => {\n  await tool();\n  null.x };\nawait f()', 3, 7, /TypeError/],
        ]) await fails(box.run(script, { tools: { tool: () => sleep(1) } }), { name: 'ScriptError', code: 'script', message, line, column }, script);
    },

    async 'the host learns which rejections the script handled nowhere'() {
        const told = [], unhandled = ({ message, kind, line, column, suggestions }) => told.push([message, kind, line, column, suggestions]);
        const tools = { pay: async n => { throw new ToolError(`no ${n}`) }, wait: () => sleep(5) };
        const script = `pay(1);
            const late = pay(2), caught = pay(3).catch(() => {});
            (async () => { const row = { id: 1 }; row.idd.x })();
            Promise.reject('text');
            await wait();
            late.catch(() => {});
            return 1`;
        same(await new Sandbox().run(script, { tools, unhandled }), 1);
        same(told, [["TypeError: cannot read property 'x' of undefined", 'TypeError', 3, 58, ['row.id']],
            ['"text"', '', 0, 0, []], ['Error: no 1', 'ToolError', 1, 4, []]]);
        // One that ended with an error says only that.
        told.length = 0;
        await fails(new Sandbox().run('Promise.reject(1); throw 2', { unhandled }), { code: 'script' });
        same(told, []);
        await fails(new Sandbox().run('Promise.reject(1)', { unhandled() { throw new TypeError('bug') } }), { code: 'host', cause: { message: 'bug' } });
        await fails(new Sandbox({ checkpointBytes: 60 }).plan('Promise.reject(1); await pay(1)', { tools, unhandled }), { code: 'checkpoint_limit' });
        same(told, []);
        // A cell waits for its calls, and each one reports its own.
        const session = new Sandbox().session({ tools });
        same(await session.run('const f = async () => {\n  throw new RangeError("f") }; pay(4); 1', { unhandled }), 1);
        same(told, [['Error: no 4', 'ToolError', 2, 35, []]]);
        told.length = 0;
        same(await session.run('f(); 2', { unhandled }), 2);
        same(told, [['RangeError: f (cell 1, line 2, column 23)', 'RangeError', 0, 0, []]]);
        session.close();

        const seen = [];
        const broken = error => {
            seen.push(error.message);
            if (error.message === '2') throw new TypeError('bug');
            return { then() { throw new Error('unexpected await') } };
        };
        await fails(new Sandbox().run('Promise.reject(1); Promise.reject(2); Promise.reject(3)', { unhandled: broken }),
            { code: 'host', cause: { message: 'bug' } });
        same(seen, ['1', '2']);
    },

    async 'check gives the same errors as the script, before any tool gets a call'() {
        let calls = 0;
        const box = new Sandbox({ intl: false }), tools = { find() { calls++; return 1; } };
        for (const script of ['await fnd(1)', 'other = 1', 'return { missing }', 'Intl', 'tools.find()', 'const x=1; x++', 'const x=1; x += 2',
            'const x=1;\n++x', 'const x=1; [x]=[2]', 'const x=1; ({x}={x:2})', 'const x=1; for(x of [2]){}', 'const = 2']) {
            const [p] = await box.check(script, { tools });
            const error = await box.run(script, { tools }).catch(e => e);
            same([p.severity, p.message, p.line, p.column, p.suggestions], ['error', error.message, error.line, error.column, error.suggestions], script);
        }
        const script = 'await find(); fnd(); find().id; const x=1; x=3';
        const list = await box.check(script, { tools });
        same(list.map(p => p.kind), ['name', 'await', 'const']);
        same(list[0].suggestions, ['find']);
        const error = await box.run(script, { tools, check: true }).catch(e => e);
        same([error.code, error.problems, calls], ['check', list, 0]);
        same(await box.run('find(); return 2', { tools, check: true }), 2);
        same((await box.check('bad;'.repeat(101))).length, 100);
        for (const src of ['eval(1); x', 'Function; x', 'globalThis.x = 1; x', 'Object.assign(globalThis, {x:1}); x']) {
            same((await box.check(src)).map(p => p.severity), ['warning'], src);
        }
        same((await box.check('globalThis.x; x'))[0].severity, 'error');
        same((await box.check('Promise.resolve().catch(() => 1); missing'))[0].severity, 'error');
        same(await box.check('await find()', { tools: { get find() { throw new Error('read tool'); } } }), []);
        same(await box.run('return typeof fetch === "function" ? fetch() : 42', { check: true }), 42);
        same(await box.run('const x=1; const f=()=>x++; try { f() } catch (e) { return e.name }', { check: true }), 'TypeError');
        same(await box.run('const x=1; x ||= 2; return x', { check: true }), 1);
        const lazy = new Sandbox({ webGlobals: true, intl: () => { throw new Error('loaded Intl'); } });
        same(await lazy.check('queueMicrotask; Temporal; Intl; input'), []);
        await fails(new Sandbox({ steps: 1 }).check('a;'.repeat(100)), { code: 'steps' });
    },

    async 'check knows a cell awaits its result and can declare names later'() {
        const box = new Sandbox(), tools = { find: async x => x };
        const s = box.session({ tools });
        const message = "'find' returns a promise; did you mean to await it?";
        same((await box.check('find(1)', { tools })).map(p => p.message), [message]);
        same((await s.check('find(1); 2')).map(p => p.message), [message]);
        same(await s.check('find(1)'), []);
        same(await s.check('find(1); let b'), []);
        same(await s.run('find(1)', { check: true }), 1);
        const declaration = 'function f() { return z }';
        same((await box.check(declaration))[0].severity, 'error');
        same((await s.check(declaration))[0].severity, 'warning');
        same((await s.check('const g = () => z; (() => z)(); [1].map(id => fnd(id))')).map(p => p.severity),
            ['warning', 'error', 'error']);
        await s.run(declaration, { check: true });
        same(await s.run('let z = 3; f()', { check: true }), 3);
        s.close();
    },

    async 'check reads a session without getters or changes to the record'() {
        const s = new Sandbox().session();
        await s.run('const a = 1; let hits = 0; Object.defineProperty(globalThis, "lazy", {get(){ hits++ }})');
        const before = s.save();
        same(await s.check('a; lazy; typeof absent'), []);
        same((await s.check('a = 2; missing')).map(p => p.kind), ['name']);
        await fails(s.run('let b = 1; missing', { check: true }), { code: 'check' });
        same(s.save(), before);
        same(await s.run('[a, hits, typeof b]', { check: true }), [1, 0, 'undefined']);
        same(await s.run('a++; a', { check: true }), 2);
        await fails(s.run('throw 2; const before = 4'), { code: 'script' });
        same((await s.check('before'))[0].severity, 'error');
        await fails(s.run('before'), { code: 'script', message: /not defined/ });
        same(await s.run('const alias = this; alias.x = 3; x', { check: true }), 3);
        same(await s.run('let fn; function stash(f){fn=f}; stash(()=>future); 1', { check: true }), 1);
        same(await s.run('const future=8; fn()', { check: true }), 8);
        const running = s.run('await 1');
        await fails(s.check('a'), { message: /running/ });
        await running;
        s.close();
    },

    async 'the names that a script uses are known before it runs'() {
        const box = new Sandbox({ sourceBytes: 1000 }), tools = Object.fromEntries(['remove', 'find', 'other'].map(name => [name, () => { throw new Error('it ran') }]));
        same(await box.names('const user = await find(input.id); if (user.age > Math.PI) remove(user); { const other = 1; other } undefined; fetch', { tools }),
            { tools: ['find', 'remove'], globals: ['Math', 'fetch'] });
        same(await box.names(''), { tools: [], globals: [] });
        same(await box.names("eval('find()'); globalThis['fi' + 'nd']()", { tools }), { tools: [], globals: ['eval', 'globalThis'] });
        await fails(box.names('a;\nconst = 1'), { name: 'ScriptError', code: 'script', message: 'SyntaxError: variable name expected', kind: 'SyntaxError', line: 2, column: 7 });
        await fails(new Sandbox({ steps: 1 }).names('a;'.repeat(100)), { name: 'ScriptError', code: 'steps' });
        await fails(new Sandbox({ memoryBytes: 10_000 }).names('a;'.repeat(400)), { name: 'ScriptError', code: 'memory' });
        await fails(box.names('a;'.repeat(600)), { name: 'RangeError', message: /script/ });
        await fails(box.names('a', { tools: { '': () => 1 } }), { name: 'TypeError' });
        // Also from a tool, while the module is on the stack.
        same(await box.run('return await ask("Date.now(); ask()")', { tools: { ask: async script => box.names(script, { tools: { ask() {} } }) } }), { tools: ['ask'], globals: ['Date'] });
    },

    async 'code from strings is refused on request'() {
        const script = 'const all = []; for (const f of [eval, Function, (() => {}).constructor, (async () => {}).constructor]) try { all.push(typeof f("1")) } catch (e) { all.push(String(e)) } return all';
        same(await new Sandbox().run(script), ['number', 'function', 'function', 'function']);
        same(await new Sandbox({ codeFromStrings: false }).run(script), Array(4).fill('EvalError: code from strings is not allowed'));
        // It keeps no other setting of the run from its place.
        await fails(new Sandbox({ codeFromStrings: false, exactIntegers: true }).run('return 1e300'), { name: 'ScriptError', message: /unsafe integer/ });
        for (const wrong of [0, 'false', null]) {
            let error;
            try { new Sandbox({ codeFromStrings: wrong }) } catch (e) { error = e }
            same(error?.name, 'TypeError');
        }
    },

    async 'an error names its kind and what the script may have meant'() {
        const box = new Sandbox(), tools = { find: async () => (await sleep(1), { items: [{ id: 1 }], next: null }), later: () => sleep(1), refuse: async () => { throw new ToolError('no') } };
        for (const [script, kind, line, suggestions] of [
            ['const fs = { read() {}, stat() {} };\nfs.write()', 'TypeError', 2, ['fs.read', 'fs.stat']],
            ['const page = await find();\nawait later();\nreturn page.itms.map(x => x)', 'TypeError', 3, ['page.items']],
            ['const page = await find();\nfor (const item of page) await later()', 'TypeError', 2, ['page.items']],
            ['return Find()', 'ReferenceError', 1, ['find']],
            ['return fetch("x")', 'ReferenceError', 1, ['find', 'later', 'refuse']],
            ['throw new (class extends RangeError {})("no")', 'RangeError', 1, []],
            ['const a = later(), b = refuse(),\n    c = later();\nawait Promise.all([a, b, c])', 'ToolError', 1, []],
            ['return refuse()', 'ToolError', 1, []],
            ['const = 1', 'SyntaxError', 1, []],
            ['return 1n', 'TypeError', 0, []],
            ['throw "no"', '', 1, []],
        ]) {
            await fails(box.run(script, { tools }), { name: 'ScriptError', code: 'script', kind, line }, script);
            same(await box.run(script, { tools }).catch(error => error.suggestions), suggestions, script);
        }
        await fails(new Sandbox({ steps: 1000 }).run('for (;;);'), { code: 'steps', kind: '' });
        await fails(new Sandbox().run('await later()', { tools: { later: never }, timeoutMs: 5 }), { code: 'timeout', kind: '' });
    },

    async 'types are skipped on request'() {
        const box = new Sandbox({ typescript: true }), script = 'type Row = { id: number };\nconst rows: Row[] = await find<Row>(input as string);\nreturn rows.map((r): number => r.id!)';
        const tools = { find: async name => [{ id: name.length }, { id: 2 }] };
        same(await box.run(script, { input: 'Ann', tools }), [3, 2]);
        same(await box.names(script, { tools }), { tools: ['find'], globals: [] });
        await fails(new Sandbox().run(script, { tools }), { name: 'ScriptError', message: /^SyntaxError/, line: 1, column: 6 });
        await fails(box.run('let a: any;\n enum B {}'), { name: 'ScriptError', message: /^SyntaxError: TypeScript enum is not supported, use an object/, line: 2, column: 2 });
        await fails(box.run('let a: any =\n  null as any; a.b'), { name: 'ScriptError', message: /^TypeError/, line: 2, column: 17 });
        // It keeps no other setting of the run from its place.
        await fails(new Sandbox({ typescript: true, codeFromStrings: false }).run("return eval('1')"), { name: 'ScriptError', message: /EvalError/ });
        same(await new Sandbox({ typescript: true }).run("return eval('1')"), 1);
    },

    async 'a tool can fail for the script or for the host'() {
        const box = new Sandbox();
        for (const later of [false, true]) {
            const wrap = f => later ? async () => (await sleep(1), f()) : f;
            const long = wrap(() => { throw new ToolError('水'.repeat(300)) });
            same(await new Sandbox({ jsonBytes: 256 }).run('try { await long() } catch (e) { return e.message.length + ":" + e.message.slice(-1) }',
                { tools: { long }, timeoutMs: 100 }), '85:水');
            const tool = wrap(() => { throw new ToolError('HTTP 404') }), bug = wrap(() => { throw new TypeError('bug') });
            same(await box.run('try { await tool() } catch (e) { return [e instanceof Error, e.message] }', { tools: { tool } }), [true, 'HTTP 404']);
            await fails(box.run('\nawait tool()', { tools: { tool } }), { name: 'ScriptError', message: 'Error: HTTP 404', line: 2 });
            await fails(box.run('try { await bug() } catch {} return 1', { tools: { bug } }), { code: 'host', message: 'a function of the host failed', cause: { name: 'TypeError', message: 'bug' } });
        }
        let calls = 0;
        const tools = { bug: () => { throw new TypeError('bug') }, count: () => { calls++ } };
        const both = await box.run('bug(); count()', { tools }).catch(error => error);
        same([both.code, both.cause.name, both.pending.map(({ tool }) => tool)], ['host', 'TypeError', ['bug']]);
        same(calls, 0);
        await fails(box.run('await tool()', { tools: { tool: () => { throw undefined } } }).then(() => 0, error => { throw { code: error.code, was: error.cause } }), { code: 'host', was: undefined });
    },

    async 'every limit ends a run'() {
        const box = new Sandbox({ steps: 1e5, maxCalls: 3, memoryBytes: 4 * 2 ** 20 }), tools = { tool: () => 1 };
        await fails(box.run('for (;;);'), { name: 'ScriptError', code: 'steps', message: /step limit/, line: 1 });
        await fails(box.run('for (;;) await tool()', { tools }), { name: 'ScriptError', code: 'call_limit' });
        await fails(box.run('const all = []; for (;;) all.push(new Array(1000).fill(1))'), { name: 'ScriptError', code: 'memory', message: /out of memory/, line: 1 });
        await fails(box.run('await new Promise(() => {})'), { name: 'ScriptError', code: 'stalled' });
        const unlimited = new Sandbox({ steps: 1e12 });
        await fails(unlimited.run('for (;;);', { timeoutMs: 20 }), { name: 'ScriptError', code: 'timeout' });
        await fails(unlimited.run('await tool()', { timeoutMs: 20, tools: { tool: never } }), { name: 'ScriptError', code: 'timeout' });
        same(await box.run('return await tool() + 41', { tools }), 42);
    },

    async 'no tool runs without room for its promise'() {
        let calls = 0;
        const box = new Sandbox({ pendingCalls: 2 });
        const tool = async () => (calls++, await sleep(1), calls);
        await fails(box.run('await Promise.all([tool(), tool(), tool()])', { tools: { tool } }), { name: 'ScriptError' });
        same(calls, 2);
        same(await box.run('for (let i = 0; i < 5; i++) await Promise.all([tool(), tool()]); return 1', { tools: { tool } }), 1);
        same(calls, 12);
    },

    async 'a stop between approved calls leaves the rest for the next run'() {
        const box = new Sandbox({ pendingCalls: 1 }), script = 'pay(1); pay(2); pay(3); return 7';
        for (const where of ['store', 'tool', 'before']) {
            const paid = [], control = new AbortController();
            const tools = { pay: { approve: true, run(n) {
                if (where === 'tool' && n === 1) block(50);
                return paid.push(n);
            } } };
            const first = await box.run(script, { tools }).catch(e => e);
            let checkpoint = first.checkpoint;
            const store = text => {
                checkpoint += text;
                if (where === 'store' && text.includes('"sent","id":2')) control.abort();
            };
            const before = where === 'before' ? async () => { await Promise.resolve(); block(50) } : undefined;
            const stopped = await box.run(script, { tools, checkpoint, approve: first.pending.map(p => p.id), store,
                before, signal: control.signal, timeoutMs: 30 }).catch(e => e);
            same([stopped.code, paid], [where === 'store' ? 'aborted' : 'timeout', where === 'before' ? [] : [1]], where);
            same([await box.run(script, { tools, checkpoint }), paid], [7, [1, 2, 3]], where);
        }
    },

    async 'a stop in the last approved call counts too'() {
        const box = new Sandbox({ pendingCalls: 1 }), script = 'pay(1); pay(2); return 7';
        for (const code of ['aborted', 'timeout']) {
            const paid = [], control = new AbortController();
            const tools = { pay: { approve: true, run(n) {
                if (n === 2) code === 'aborted' ? control.abort() : block(50);
                return paid.push(n);
            } } };
            const first = await box.run(script, { tools }).catch(e => e);
            const stopped = await box.run(script, { tools, checkpoint: first.checkpoint, approve: first.pending.map(p => p.id),
                signal: control.signal, timeoutMs: 30 }).catch(e => e);
            same([stopped.code, paid], [code, [1, 2]]);
            same([await box.run(script, { tools, checkpoint: stopped.checkpoint }), paid], [7, [1, 2]]);
        }
    },

    async 'an abort or failed hook takes precedence over a pause'() {
        const box = new Sandbox(), script = 'pay(1); pay(2); return 7';
        for (const code of ['aborted', 'host', 'paused']) {
            const control = new AbortController();
            const tools = { pay: { approve: true, run(n) {
                if (code === 'aborted') control.abort();
                if (code === 'paused') block(50);
                return n;
            } } };
            const first = await box.run(script, { tools }).catch(e => e);
            const stopped = await box.run(script, { tools, checkpoint: first.checkpoint, approve: [first.pending[0].id],
                signal: control.signal, timeoutMs: 30, after() { if (code === 'host') throw new Error('hook'); } }).catch(e => e);
            same([stopped.code, stopped.pending, box.pending(stopped.checkpoint)], [code, first.pending.slice(1), first.pending.slice(1)]);
        }
    },

    async 'a signal ends a run with its reason'() {
        const box = new Sandbox();
        for (const [tool, script] of [[never, 'await tool()'], [() => 1, 'await tool(); for (;;);']]) {
            const control = new AbortController(), reason = new Error('enough');
            const run = box.run(script, { signal: control.signal, tools: { tool: () => (control.abort(reason), tool()) } });
            await fails(run, { code: 'aborted', cause: { message: 'enough' } }, script);
        }
        const control = new AbortController();
        setTimeout(() => control.abort(new Error('later')), 5);
        await fails(Promise.race([box.run('await tool()', { signal: control.signal, tools: { tool: never } }), sleep(1000, 'too late')]), { code: 'aborted', cause: { message: 'later' } });
        await fails(box.run('return 1', { signal: control.signal }), { code: 'aborted', cause: { message: 'later' } });
    },

    async 'runs share no values, also when they wait at the same time'() {
        const box = new Sandbox();
        const run = i => box.run(`const before = [typeof globalThis.mine, typeof [].mine]; globalThis.mine = Array.prototype.mine = input;
            await tool(); return [before, mine, [].mine]`, { input: i, tools: { tool: () => sleep(i % 3) } });
        same(await Promise.all([1, 2, 3, 4, 5].map(run)), [1, 2, 3, 4, 5].map(i => [['undefined', 'undefined'], i, i]));
    },

    async 'a tool can run another script'() {
        const box = new Sandbox();
        const lines = [], log = line => lines.push(line);
        const tools = { tool: () => box.run('console.log("inside"); return await two() * 21', { log, tools: { two: () => 2 } }), after: x => x };
        same(await box.run('const it = tool(); console.log("outside"); return [await after(1), await it]', { log, tools }), [1, 42]);
        same(lines, ['outside', 'inside']);
        let levels = 0;
        const down = () => ++levels < 200 ? box.run('return await down() + 1', { tools: { down } }) : 0;
        same(await down(), 199);
    },

    async 'more runs can wait than one instance holds'() {
        const box = new Sandbox(), gate = Promise.withResolvers();
        const runs = Array.from({ length: 2500 }, (_, i) => box.run('return await tool() + input', { input: i, tools: { tool: () => gate.promise }, timeoutMs: 60_000 }));
        setTimeout(gate.resolve, 1, 1);
        same((await Promise.all(runs)).every((value, i) => value === i + 1), true);
    },

    async 'a UUID is the same argument on a repeat'() {
        const box = new Sandbox({ webGlobals: true, intl: false });
        const script = 'return await write(crypto.randomUUID())';
        const calls = [], tools = { write: { approve: true, run(id) { calls.push(id); return id } } };
        const paused = await box.run(script, { tools }).catch(e => e);
        const id = await box.run(script, { tools, checkpoint: paused.checkpoint, approve: paused.pending.map(p => p.id) });
        same(calls, [id]);
        const names = ['structuredClone', 'TextEncoder', 'TextDecoder', 'crypto', 'URL', 'URLSearchParams'];
        same(await box.check(names.join(';')), []);
        same((await box.names(names.join(';'))).globals.sort(), names.sort());
    },

    async 'the clock and the random numbers come from the host'() {
        const box = new Sandbox(), script = 'return [Date.now(), new Date().toISOString(), Math.random()]';
        const [now, text, random] = await box.run(script, { now: 1e12 + 0.5, seed: 7 });
        same([now, text], [1e12, '2001-09-09T01:46:40.000Z']);
        same(await box.run(script, { now: 1e12, seed: 7 }), [now, text, random]);
        same((await box.run(script, { now: 1e12 }))[2] !== random, true);
        same(await box.run('await tool(); return Date.now()', { now: 1e12, tools: { tool: () => sleep(5) } }), 1e12);
        const start = Date.now(), [before, after] = await box.run('const before = Date.now(); await tool(); return [before, Date.now()]', { tools: { tool: () => sleep(30) } });
        same([before >= start, after - before >= 25, after <= Date.now()], [true, true, true], `${start} ${before} ${after}`);
    },

    async 'Intl, Temporal and the locale methods know every language'() {
        const box = new Sandbox();
        same(await box.run(`const date = new Date(0), sweden = new Intl.Collator('sv');
            return [(1234.5).toLocaleString('de', { style: 'currency', currency: 'EUR' }), (0.5).toLocaleString('en', { style: 'percent' }), date.toLocaleDateString('ja', { timeZone: 'Asia/Tokyo', dateStyle: 'full' }),
                date.toLocaleString('en-US', { timeZone: 'America/New_York' }), ['z', 'ä', 'a'].sort(sweden.compare), ['z', 'ä', 'a'].sort((a, b) => a.localeCompare(b)), new Intl.PluralRules('pl').select(3),
                Temporal.PlainDate.from('2026-01-31').add({ months: 1 }).toString(), date.toTemporalInstant().toZonedDateTimeISO('Asia/Kolkata').toString()]`),
            ['1.234,50\xa0€', '50%', '1970年1月1日木曜日', '12/31/1969, 7:00:00 PM', ['a', 'z', 'ä'], ['a', 'ä', 'z'], 'few', '2026-02-28', '1970-01-01T05:30:00+05:30[Asia/Kolkata]']);
    },

    async 'Intl starts when a script first needs it, however it asks'() {
        const box = new Sandbox();
        same(await instances(async () => {
            same(await box.run(`return [new Date(0).toISOString(), (1.5).toFixed(2), 'b' < 'ä', 'x'.normalize('NFD'), /\\p{L}/u.test('ä'), 'a-1'.localeCompare('B')]`), ['1970-01-01T00:00:00.000Z', '1.50', true, 'x', true, -1]);
        }), 1);
        for (const [script, value, count = 2] of [
            ["new Intl.NumberFormat('de').format(1.5)", '1,5'], ["new (eval('In' + 'tl').NumberFormat)('de').format(1.5)", '1,5'], ["new Function('return Intl')().getCanonicalLocales('DE')", ['de']],
            ["String(globalThis[['Temp', 'oral'].join('')].PlainDate.from('2026-12-25'))", '2026-12-25'], ["Reflect.ownKeys(globalThis).includes('Intl') && new Intl.PluralRules('en').select(1)", 'one'],
            ["new ShadowRealm().evaluate('new Intl.NumberFormat(`de`).format(1.5)')", '1,5', 3],
            ["(1.5).toLocaleString('de')", '1,5'], ["(15n).toLocaleString('de')", '15', 3], ["[1.5].toLocaleString('de')", '1,5'], ["new Date(0).toLocaleDateString('de', { timeZone: 'UTC' })", '1.1.1970'],
            ["'ä'.localeCompare('b')", -1], ["'i'.toLocaleUpperCase('tr')", 'İ'], ["'I'.toLocaleLowerCase('tr')", 'ı'], ['String(new Date(0).toTemporalInstant())', '1970-01-01T00:00:00Z'],
        ]) {
            const fresh = new Sandbox(), made = await instances(async () => {
                for (let i = 0; i < 3; i++) same(await fresh.run(`return ${script}`), value, script);
            });
            same(made, count, script);
        }
    },

    async 'runs that wait keep their values when another one starts the second module'() {
        const box = new Sandbox(), gate = Promise.withResolvers(), script = `const rows = Array.from({ length: 500 }, (_, i) => ({ i, text: input.name + i }));
            const before = JSON.stringify(rows); await wait(); return [before === JSON.stringify(rows), rows.length, (1.5).toLocaleString('de')]`;
        const waiting = ['a', 'ä', '木'].map(name => box.run(script, { input: { name }, tools: { wait: () => gate.promise } }));
        same(await box.run("return new Intl.NumberFormat('fr').format(1.5)"), '1,5');
        gate.resolve();
        same(await Promise.all(waiting), Array(3).fill([true, 500, '1,5']));
    },

    async 'the second module starts below deep recursion'() {
        for (const nativeDepth of [200, 600]) for (let calls = 0; calls <= nativeDepth / 2; calls += nativeDepth / 25) {
            const box = new Sandbox({ nativeDepth }), script = `const down = n => n ? [0].map(() => down(n - 1))[0] : (1.5).toLocaleString('de'); return down(input)`;
            const said = await box.run(script, { input: calls }).catch(error => error.message);
            same(/^1,5$|Maximum call stack size exceeded$/.test(said), true, `${calls} calls of ${nativeDepth}: ${said}`);
            if (calls < 20) same(said, '1,5', `${calls} calls`);
            same(await box.run("return (1.5).toLocaleString('de')"), '1,5', `after ${calls} calls`);
        }
    },

    async 'without the second module only the scripts that need it fail'() {
        const box = new Sandbox(), { Instance } = WebAssembly;
        WebAssembly.Instance = class extends Instance {
            constructor(module, imports) {
                if (imports.engine) throw new RangeError('no room');
                super(module, imports);
            }
        };
        try {
            const waiting = box.run('return await tool()', { tools: { tool: () => sleep(20, 1) } });
            await fails(box.run('try { return (1.5).toLocaleString() } catch { return 1 }'), { name: 'Error', message: 'the WebAssembly instance failed' });
            await fails(waiting, { name: 'Error', message: 'the WebAssembly instance of this run failed' });
            const { cause } = await box.run('return Intl.getCanonicalLocales()').catch(error => error);
            same([cause.message, cause.cause.message], ['intl.wasm could not be loaded', 'no room']);
            same(await box.run('return 1'), 1);
        } finally {
            WebAssembly.Instance = Instance;
        }
        same(await box.run("return (1.5).toLocaleString('de')"), '1,5');
        await fails(new Sandbox({ intl: undefined }).run('return 1'), { name: 'TypeError', message: 'this module needs the option intl, which can be false' });
    },

    async 'a script can do without the second module'() {
        const sort = "return ['Zoe', 'anna B', 'Anna'].sort((a, b) => a.localeCompare(b)).join()";
        same(await new Sandbox({ intl: () => { throw new Error('nothing needs it') } }).run(sort), 'Anna,anna B,Zoe');
        const box = new Sandbox({ intl: false });
        same(await box.run(sort), 'Anna,anna B,Zoe');
        same(await box.run('return typeof Intl + typeof Temporal'), 'undefinedundefined');
        await fails(box.run('return new Intl.NumberFormat()'), { name: 'ScriptError', message: /'Intl' is not defined: this host has no Intl/ });
        await fails(box.run('return (1.5).toLocaleString()'), { name: 'ScriptError', message: /this host has no Intl/ });
        same(await box.run('try { return (1.5).toLocaleString() } catch { return 1 }'), 1);
        const session = box.session();
        same((await session.run('typeof Intl')), 'undefined');
    },

    async 'the web globals are there on request'() {
        same(await new Sandbox().run('return [typeof queueMicrotask, typeof btoa, typeof performance, typeof DOMException]'), Array(4).fill('undefined'));
        const script = "return [atob(btoa('a')), performance.now(), new DOMException('', 'AbortError').code, await new Promise(done => queueMicrotask(() => done('later')))]";
        same(await new Sandbox({ webGlobals: true }).run(script), ['a', 0, 20, 'later']);
        const lines = [];
        await new Sandbox({ webGlobals: true }).run(`const u = new URL('https://example.org/?x=a+b');
            console.log(new TextEncoder(), new TextDecoder(), u, u.searchParams)`, { log: t => lines.push(t) });
        same(lines, ['TextEncoder {  } TextDecoder {  } URL { href: "https://example.org/?x=a+b" } URLSearchParams { size: 1 }']);
        const session = new Sandbox({ webGlobals: true }).session();
        same(await session.run("btoa('b')"), 'Yg==');
        same(await session.run("new URL('https://EXAMPLE.org')"), 'https://example.org/');
        session.close();
        same(await new Sandbox({ webGlobals: true }).run(`const u = new URL('https://EXAMPLE.org');
            return [await echo(u), u]`, { tools: { echo: x => x } }), ['https://example.org/', 'https://example.org/']);
    },

    async 'a wrong option is an error'() {
        const box = new Sandbox();
        for (const options of [{ step: 1 }, { steps: -1 }, { steps: 1.5 }, { nativeDepth: 601 }]) await fails((async () => new Sandbox(options))(), { name: /TypeError|RangeError/ });
        for (const options of [{ timeout: 1 }, { timeoutMs: NaN }, { tools: { a: 1 } }, { tools: { a: null } }, { tools: { a: { run: 1 } } }, { tools: { a: { run: () => 1, reads: true } } }, { tools: { a: { run: () => 1, read: 1 } } }, { tools: { '': () => 1 } }, { skip: [] }, { checkpoint: {} }, { now: 1e300 }]) await fails(box.run('return 1', options), { name: /TypeError|RangeError/ }, Object.keys(options)[0]);
        same(await box.run('return 1'), 1);
    },

    async 'a run that has ended leaves nothing in the instance'() {
        const box = new Sandbox();
        const tools = { fine: () => 1, bad: () => { throw new TypeError('bug') }, later: () => sleep(0) };
        same(await instances(async () => {
            for (let i = 0; i < 260; i++) {
                await box.run('await later(); return 1', { tools });
                await fails(box.run('throw 1'), { name: 'ScriptError' });
                await fails(box.run('await bad()', { tools }), { code: 'host' });
                await fails(box.run('return 1', { tools: { '': () => 1 } }), { name: 'TypeError' });
            }
        }), 1);
    },

    async 'an instance that has grown makes room for a new one'() {
        const box = new Sandbox({ keepBytes: 0 });
        same(await instances(async () => {
            const left = fails(box.run('await tool()', { timeoutMs: 10, tools: { tool: never } }), { code: 'timeout' });
            const waits = box.run('return await tool()', { tools: { tool: () => sleep(40, 1) } });
            block(20);          // The first run is over, but its timer had no chance to say so.
            same(await box.run('return 2'), 2);
            await left;
            same(await waits, 1);
        }), 1);
        same(await instances(async () => {
            const left = fails(box.run('await tool()', { timeoutMs: 10, tools: { tool: never } }), { code: 'timeout' });
            block(20);
            same(await box.run('return 2'), 2);
            await left;
        }), 2);
    },

    async 'no hostile script breaks the instance for the next one'() {
        const box = new Sandbox({ steps: 1e7 });
        for (const [script, expected] of [
            ['const f = () => f(); f()', /Maximum call stack size exceeded/],
            ['const o = { toString: () => `${o}` }; `${o}`', /Maximum call stack size exceeded/],
            ['const all = []; for (;;) all.push(new Array(1000).fill(1))', /out of memory/],
            ["'x'.repeat(2 ** 29)", /out of memory|string/i],
            ['new ArrayBuffer(2 ** 31)', /memory|length/i],
            ["/(a+)+$/.test('a'.repeat(40) + 'b')", /step limit/],
            ["JSON.parse('['.repeat(1e5))", /Maximum call stack size exceeded/],
            ['let data = {}; for (let i = 0; i < 1e5; i++) data = { data }; return data', /./],
            ['let data = {}; for (let i = 0; i < 1e5; i++) data = { data }; await tool(data)', /./],
            ['}); for (;;) {', /SyntaxError/],
        ]) {
            await fails(box.run(script, { tools: { tool: () => 1 } }), { name: 'ScriptError', message: expected }, script);
            same(await box.run('return input.a + 2', { input: { a: 40 } }), 42, script);
        }
    },

    async 'a full stack of the host harms only the runs that share its instance'() {
        const box = new Sandbox(), script = 'const f = n => n && [0].map(() => f(n - 1)); f(25); return 1', results = [];
        // Go down until nothing fits, and start runs at many depths on the way back.
        const down = depth => {
            try { down(depth + 1) } catch {}
            if (depth % 20 === 0) results.push(box.run(script).catch(error => error.message));
        };
        const made = await instances(async () => {
            try { down(0) } catch {}
            results.splice(0, results.length, ...await Promise.all(results));
            same(await box.run(script), 1);
        });
        same([made > 1, results.includes(1)], [true, true], `${made} instances and ${[...new Set(results)]}`);
    },

    ...deepSource(Sandbox),
});

// Compiling nested source and calling back into the script both recurse, on two stacks: the module's own and that of
// the JavaScript engine around it. Neither may overflow, however a script combines them.
const recursions = {
    callback: '[0].map(() => down(n - 1))',
    setter: '({ set x(value) { down(n - 1) } }).x = 0',
    conversion: '`${{ toString() { down(n - 1); return "" } }}`',
    eval: 'eval("down(n - 1)")',
};
const levels = { callback: 2, setter: 2, conversion: 2, eval: 2 };           // How much of nativeDepth each of them takes.
const sources = {
    array: n => '['.repeat(n) + ']'.repeat(n),
    parentheses: n => '0' + '+(0'.repeat(n) + ')'.repeat(n),
    call: n => 'Object('.repeat(n) + ')'.repeat(n),
    template: n => '`${'.repeat(n) + '0' + '}`'.repeat(n),
    arrow: n => '(() => '.repeat(n) + '0' + ')'.repeat(n),
    class: n => '(class { x = '.repeat(n) + '0' + '})'.repeat(n),
    block: n => '{'.repeat(n) + '}'.repeat(n),
    function: n => 'function f() {'.repeat(n) + '}'.repeat(n),
    try: n => 'try {'.repeat(n) + '} finally {}'.repeat(n),
    'chain of calls': n => '(function f() { return f })' + '(0)'.repeat(n),
    'chain of members': n => 'Object' + '.constructor'.repeat(n),
    'chain of conditions': n => '0' + ' && 0'.repeat(n),
    pattern: n => '/' + '(?:'.repeat(n) + ')'.repeat(n) + '/',
};

function deepSource(Sandbox) {
    return Object.fromEntries(Object.entries(recursions).map(([name, again]) => [`deep source fits on the stack below deep recursion: ${name}`, async () => {
        for (const nativeDepth of [300, 600]) {
            const box = new Sandbox({ steps: 1e7, nativeDepth });
            const script = `let said = 'not reached';
                const down = n => { if (n) { ${again} } else try { eval(input.source); said = 'ran' } catch (e) { said = e.message } };
                down(input.calls);
                return said`;
            for (const [kind, source] of Object.entries(sources)) for (const left of [nativeDepth, nativeDepth / 2, 130, 60, 25, 6]) for (const n of [60, 250, 580, 900, 1900, 2100]) {
                const calls = Math.floor((nativeDepth - left) / levels[name]), what = `${kind} ${n} below ${calls} calls of ${nativeDepth}`;
                // The compiler has a third limit, which only ends the run.
                const said = await box.run(script, { input: { source: source(n), calls } }).catch(error => error.message);
                same(await box.run('return 42'), 42, what);
                if (n === 60 && !calls) same(said, 'ran', what);
                else if (n === 2100) same(/Maximum call stack size exceeded|too deeply|250 registers/.test(said), true, `${what}: ${said}`);
                else same(/^ran$|^Maximum call stack size exceeded$|too deeply|250 registers/.test(said), true, `${what}: ${said}`);
            }
        }
    }]));
}

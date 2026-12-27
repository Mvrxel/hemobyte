import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { test } from 'node:test';
import { appendFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import * as hemobyte from 'hemobyte';
import { Sandbox, Vm } from 'hemobyte/core';
import { cases } from './cases.mjs';
import { fails, same } from './check.mjs';

for (const [name, run] of Object.entries(cases(hemobyte))) test(name, run);

test('URI widening and expansion fit the default memory limit', async () => {
    const box = new hemobyte.Sandbox();
    assert.equal(await box.run("return decodeURI('%E2%82%AC'.padStart(8388617,'x')).length"), 8_388_609);
    assert.equal(await box.run("return escape('中'.repeat(3000000)).length"), 18_000_000);
});

test('typed comparator sort fits the default memory limit', async () => {
    const box = new hemobyte.Sandbox();
    assert.equal(await box.run('return new Uint8Array(1350000).sort((a,b)=>a-b).length'), 1_350_000);
});

function modules(calls) {
    const read = name => new WebAssembly.Module(readFileSync(new URL(import.meta.resolve(`hemobyte/${name}.wasm`))));
    const late = name => () => { calls.push(name); return read(name) };
    return { module: read('hemobyte'), extras: late('extras'), intl: late('intl') };
}

test('each extra works on first use without Intl', () => {
    const calls = [], options = modules(calls);
    assert.throws(() => new Vm({ ...options, extras: undefined }), /needs the option extras/);
    for (const [script, value, typescript = false] of [
        ['new Uint8Array([42])[0]', 42],
        ['const n: number = 42; n', 42, true],
        ['new ShadowRealm().evaluate("6 * 7")', 42],
        ['Number(6n * 7n)', 42],
        ['class C { #x = 42; read() { return this.#x } }; new C().read()', 42],
        ['@((C) => { C.x = 42 }) class C {}; C.x', 42],
        ['(function* () { yield 42 })().next().value', 42],
        ['/[[a-z]&&[x]]/v.test("x")', true],
        [String.raw`/\p{Script=Greek}/u.test("α")`, true],
        [String.raw`/\p{scx=Latn}/u.test("A")`, true],
        [String.raw`/\p{Emoji}/u.test("🚲")`, true],
        ['"ﬃ".normalize("NFKD")', 'ffi'],
        ['"Å".normalize("NFC")', 'Å'],
        ['new WeakRef({ x: 42 }).deref().x', 42],
        ['new FinalizationRegistry(() => {}).unregister({})', false],
        ['Iterator.zip([[4], [2]]).next().value.join("")', '42'],
        [String.raw`/(é)\1/iu.test('éÉ')`, true],
        ['"ΟΣ".toLowerCase()', 'ος'],
        ['import("missing").catch(() => { globalThis.result = 42 })', 42],
    ]) {
        const vm = new Vm({ ...options, typescript });
        assert.deepEqual(calls, []);
        const answer = vm.eval(script);
        while (vm.runJobs()) {}
        assert.equal(answer?.type === 'promise' ? vm.global.get('result') : answer, value, script);
        assert.deepEqual(calls.splice(0), ['extras'], script);
        vm.free();
    }
    const limited = new Vm({ ...options, intl: false, steps: 1000 });
    assert.throws(() => limited.eval('new Uint8Array(500000).map(x => x + 1)'), hemobyte.StopError);
    assert.equal(limited.eval('Number(42n)'), 42);
    assert.deepEqual(calls, ['extras']);
});

test('installing and freezing web globals leaves their implementations unloaded', () => {
    const calls = [], options = { ...modules(calls), webGlobals: true };
    for (const script of [
        'Number(new URL("https://example.org/42").pathname.slice(1))',
        'Number(new URLSearchParams("a=42").get("a"))',
        'new TextEncoder().encode("*")[0]',
        'new TextDecoder().decode().length + 42',
        'structuredClone({ n: 42 }).n',
    ]) {
        for (const first of [false, true]) {
            const vm = new Vm(options);
            vm.eval('[URL, URLSearchParams, TextEncoder, TextDecoder, structuredClone].forEach(Object.freeze)');
            assert.deepEqual(calls, []);
            const format = () => assert.equal(vm.eval('(1.5).toLocaleString("de")'), '1,5');
            if (first) format();
            assert.equal(vm.eval(script), 42, script);
            if (!first) format();
            assert.deepEqual(calls.splice(0), first ? ['intl', 'extras'] : ['extras', 'intl']);
            vm.free();
        }
        const vm = new Vm({ ...options, extras() { throw Error('unavailable'); } });
        assert.throws(() => vm.eval(script), error => error.cause?.message === 'extras.wasm could not be loaded');
        vm.free();
    }
});

test('unchanged text, Latin accents and ordinary collation do not need extras', () => {
    const calls = [], vm = new Vm(modules(calls));
    assert.equal(vm.eval('"éřệ".normalize("NFD")'), 'éřệ'.normalize('NFD'));
    assert.equal(vm.eval('"ﬃ".normalize("NFD")'), 'ﬃ');
    assert.equal(vm.eval('"ά가🚲日".normalize()'), 'ά가🚲日');
    assert.equal(vm.eval(String.raw`/\p{Script=Latin}\p{M}\p{N}\p{L}/u.test("a\u03012é")`), true);
    assert.equal(vm.eval(String.raw`/\p{sc=Latn}\p{Soft_Dotted}/u.test("Ai")`), true);
    assert.deepEqual(calls, []);
    assert.equal(vm.eval('new Intl.Collator("fr").compare("é", "e\\u0301")'), 0);
    assert.equal(vm.eval('new Intl.NumberFormat("en").format(1234)'), '1,234');
    assert.equal(vm.eval('new Intl.DateTimeFormat("en", { year: "numeric" }).format(0)'), '1970');
    assert.equal(vm.eval('new Intl.DurationFormat("en").format({hours:2})'), '2 hr');
    assert.equal(vm.eval('Temporal.Duration.from("PT1.5S").toString()'), 'PT1.5S');
    assert.equal(vm.eval('Temporal.PlainDate.from("2000-01-01").add({days:1}).day'), 2);
    assert.deepEqual(calls, ['intl']);
});

test('each VM has its own tables and can load the two parts in either order', async () => {
    const calls = [], options = modules(calls);
    const box = new Sandbox(options);
    assert.equal(await box.run('return await find(42)', { tools: { find: x => x } }), 42);
    await assert.rejects(box.run('return Math.sqrtt(42)'), { name: 'ScriptError' });
    const session = box.session();
    assert.equal(await session.run('let n = 40; n + 2'), 42);
    await assert.rejects(session.run('misspelled'), { name: 'ScriptError' });
    assert.deepEqual(calls, []);
    assert.deepEqual(await box.check('return await find(42)', { tools: { find: x => x } }), []);
    assert.deepEqual(await session.check('let x = 42'), []);
    session.close();
    assert.deepEqual(calls.splice(0), ['extras', 'extras']);
    const a = new Vm(options), b = new Vm(options);
    const number = vm => assert.equal(vm.eval('Number(42n)'), 42);
    const format = vm => assert.equal(vm.eval('(1.5).toLocaleString("de")'), '1,5');
    number(a); format(b); format(a); number(b);
    format(a); number(b);
    assert.deepEqual(calls, ['extras', 'intl', 'intl', 'extras']);
});

test('source checks load before a tool can run and can be retried', async () => {
    for (const first of [false, true]) {
        const calls = [], options = modules(calls);
        let fail = true;
        const box = new Sandbox({ ...options, extras() {
            if (fail) throw Error('unavailable');
            return options.extras();
        } });
        const format = async () => assert.equal(await box.run('return (1.5).toLocaleString("de")'), '1,5');
        if (first) await format();
        const session = box.session();
        await assert.rejects(session.check('let x'), /extras.wasm/);
        assert.equal(await session.run('42'), 42);
        session.close();
        let sent = 0;
        await assert.rejects(box.run('return pay()', { check: true, tools: { pay: () => ++sent } }), /extras.wasm/);
        assert.equal(sent, 0);
        await assert.rejects(box.names('a'), /extras.wasm/);
        fail = false;
        assert.deepEqual(await box.names('a'), { tools: [], globals: ['a'] });
        if (!first) await format();
        assert.deepEqual(calls, first ? ['intl', 'extras'] : ['extras', 'intl']);
    }
});

test('a failed extras load leaves variables and a parked call intact', () => {
    for (const use of [
        vm => () => assert.ok(vm.reaches('pages').includes('pages')),
        vm => () => { assert.ok(vm.takeOut('pages', 'abc')); assert.ok(vm.putBack('pages', 'abc')); },
        vm => {
            vm.global.set('ask', vm.hostFunction('ask', () => vm.wait()));
            vm.eval('2 + ask()');
            return () => assert.equal(vm.goOn(() => 40), 42);
        },
    ]) for (const first of [false, true]) {
        const calls = [], options = modules(calls);
        let fail = true;
        const vm = new Vm({ ...options, extras() {
            if (fail) throw Error('unavailable');
            assert.throws(() => vm.variables(), /already loading/);
            return options.extras();
        } });
        vm.eval('let pages = "abc"');
        const format = () => assert.equal(vm.eval('(1.5).toLocaleString("de")'), '1,5');
        if (first) format();
        const attempt = use(vm);
        assert.throws(attempt, /extras.wasm/);
        fail = false;
        attempt();
        assert.equal(vm.eval('pages'), 'abc');
        if (!first) format();
        assert.deepEqual(calls, first ? ['intl', 'extras'] : ['extras', 'intl']);
        vm.free();
    }
});

test('a loader cannot replace a cell or its arguments', () => {
    const calls = [], options = modules(calls);
    const vm = new Vm({ ...options, extras() {
        assert.throws(() => vm.evalCell('17'), /cannot run in a host function/);
        assert.throws(() => vm.eval(' '.repeat(100000)), /busy/);
        return options.extras();
    } });
    vm.evalCell('let pages = "x".repeat(20000); 0');
    assert.deepEqual(calls, []);
    const bytes = new class extends Uint8Array { get byteLength() { throw Error('host getter') } }([40]);
    const { promise } = vm.evalCell('Number(2n) + bytes[0]', { bindings: { bytes } });
    assert.equal(promise.outcome().value, 42);
    const store = new Map();
    store.set('pages', vm.variable('pages'));
    assert.ok(vm.takeOut('pages', store.get('pages')));
    assert.ok(vm.putBack('pages', store.get('pages')));
    assert.deepEqual(calls, ['extras']);
    vm.free();
});

test('a checkpoint store can start another run on the same sandbox', async () => {
    const box = new Sandbox(modules([]));
    let nested, record = '';
    const script = 'return await pay(41)';
    const result = await box.run(script, {
        tools: { pay: n => n + 1 },
        store(line) { record += line; nested ??= box.run('return 17'); },
    });
    assert.deepEqual([result, await nested], [42, 17]);
    assert.equal(await box.run(script, { checkpoint: record, tools: { pay: assert.fail } }), 42);
});

test('only a state made from the full image needs both parts', async () => {
    for (const full of [false, true]) {
        const calls = [], options = modules(calls);
        const code = (full ? 'Intl.getCanonicalLocales(); ' : '') + 'return await ask()';
        const ask = () => { throw new hemobyte.Pause() };
        const { state, checkpoint } = await new Sandbox(options).run(code, { tools: { ask } }).catch(error => error);
        assert.deepEqual(calls.splice(0), full ? ['intl', 'extras'] : ['extras']);
        assert.equal(await new Sandbox(options).resume(state, { checkpoint, tools: { ask: () => 42 } }), 42);
        assert.deepEqual(calls, full ? ['extras', 'intl'] : ['extras']);
    }
});

for (const part of ['extras', 'intl']) test(`a nested resume in the ${part} loader cannot replace the first state`, async () => {
    const options = modules([]), load = options[part];
    const prefix = part === 'intl' ? 'Intl.getCanonicalLocales(); ' : '';
    const pause = n => new Sandbox(options).run(`${prefix}return ${n}+await ask()`, {
        tools: { ask() { throw new hemobyte.Pause() } }, seed: 1, now: 0,
    }).catch(error => error);
    const first = await pause(1), second = await pause(2);
    assert.equal(first.state.length, second.state.length);
    let nested, started = false;
    const box = new Sandbox({ ...options, [part]() {
        if (!started) {
            started = true;
            assert.deepEqual(box.pending(second.checkpoint), second.pending);
            nested = resume(second);
        }
        return load();
    } });
    const resume = ({ state, checkpoint }) => box.resume(state, { checkpoint, tools: { ask: () => 40 } });
    assert.deepEqual([await resume(first), await nested], [41, 42]);
});

test('session snapshots load their parts before entering the engine', async () => {
    const calls = [], options = modules(calls);
    let fail = true;
    const session = new Sandbox({ ...options, extras() {
        assert.throws(() => session.close(), /still running/);
        if (fail) throw Error('unavailable');
        return options.extras();
    } }).session();
    await session.run('let n = 40');
    assert.throws(() => session.snapshot(), /extras.wasm/);
    assert.equal(await session.run('++n'), 41);
    fail = false;
    const plain = session.snapshot();
    await session.run('Intl.getCanonicalLocales()');
    const withLocales = session.snapshot();
    session.close();
    assert.deepEqual(calls.splice(0), ['extras', 'intl']);
    const box = new Sandbox({ ...options, intl() { throw Error('unavailable'); } });
    const restored = box.session({ state: plain });
    assert.equal(await restored.run('++n'), 42);
    restored.close();
    assert.throws(() => box.session({ state: withLocales.slice(0, -1) }), { reason: 'damaged' });
    // A session starts from the small image even when a later cell uses Intl.
    const next = box.session({ state: withLocales });
    assert.equal(await next.run('++n'), 42);
    next.close();
    const again = new Sandbox(options).session({ state: withLocales });
    assert.equal(await again.run('(1.5).toLocaleString("de")'), '1,5');
    again.close();
});

test('save and load an ordinary VM in different processes without Intl', () => {
    const calls = [], vm = new Vm(modules(calls));
    vm.eval('globalThis.x = 41');
    const input = vm.save();
    assert.deepEqual(calls, ['extras']);
    const child = `import { Vm } from 'hemobyte'; import { readFileSync } from 'node:fs';
        const { vm } = Vm.load(readFileSync(0), { intl: () => { throw Error('unexpected Intl') } });
        console.log(vm.eval('++x'));`;
    const cwd = new URL('..', import.meta.url);
    assert.equal(execFileSync(process.execPath, ['--input-type=module', '-e', child], { cwd, input, encoding: 'utf8' }), '42\n');
});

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

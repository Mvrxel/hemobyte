import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as hemobyte from 'hemobyte';
import { Sandbox, Vm } from 'hemobyte/core';
import { cases } from './cases.mjs';

for (const [name, run] of Object.entries(cases(hemobyte))) test(name, run);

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
    assert.deepEqual(await box.check('return await find(42)', { tools: { find: x => x } }), []);
    const session = box.session();
    assert.deepEqual(await session.check('let x = 42'), []);
    session.close();
    assert.deepEqual(calls, []);
    const a = new Vm(options), b = new Vm(options);
    const number = vm => assert.equal(vm.eval('Number(42n)'), 42);
    const format = vm => assert.equal(vm.eval('(1.5).toLocaleString("de")'), '1,5');
    number(a); format(b); format(a); number(b);
    format(a); number(b);
    assert.deepEqual(calls, ['extras', 'intl', 'intl', 'extras']);
});

test('a loader cannot replace a cell or its arguments', () => {
    const calls = [], options = modules(calls);
    const vm = new Vm({ ...options, extras() {
        assert.throws(() => vm.evalCell('17'), /cannot run in a host function/);
        assert.throws(() => vm.eval(' '.repeat(100000)), /busy/);
        return options.extras();
    } });
    vm.evalCell('let pages = "x".repeat(20000); 0');
    const store = new Map();
    store.set('pages', vm.variable('pages'));
    assert.ok(vm.takeOut('pages', store.get('pages')));
    assert.ok(vm.putBack('pages', store.get('pages')));
    assert.deepEqual(calls, []);
    const bytes = new class extends Uint8Array { get byteLength() { throw Error('host getter') } }([40]);
    const { promise } = vm.evalCell('Number(2n) + bytes[0]', { bindings: { bytes } });
    assert.equal(promise.outcome().value, 42);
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

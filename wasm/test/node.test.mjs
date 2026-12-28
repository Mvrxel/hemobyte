import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { test } from 'node:test';
import { appendFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import * as hemobyte from 'hemobyte';
import * as bare from 'hemobyte/vm';
import { Sandbox, Vm } from 'hemobyte/core';
import { modules as packaged } from '../src/files.js';
import { cases } from './cases.mjs';
import { fails, same } from './check.mjs';

for (const [name, run] of Object.entries(cases(hemobyte, bare, packaged))) test(name, run);

test('URI widening and expansion fit the default memory limit', async () => {
    const box = new hemobyte.Sandbox();
    assert.equal((await box.run("return decodeURI('%E2%82%AC'.padStart(8388617,'x')).length")).value, 8_388_609);
    assert.equal((await box.run("return escape('中'.repeat(3000000)).length")).value, 18_000_000);
});

test('typed comparator sort fits the default memory limit', async () => {
    const box = new hemobyte.Sandbox();
    assert.equal((await box.run('return new Uint8Array(1350000).sort((a,b)=>a-b).length')).value, 1_350_000);
});

test('a stopped argument decode releases the earlier byte argument before retry', () => {
    let stop = false;
    const vm = new bare.Vm({ memoryBytes: 4_000_000, interrupt: () => stop });
    try {
        const f = vm.eval('bytes => bytes.byteLength'), data = new Uint8Array(2_100_000);
        stop = true;
        assert.throws(() => f.call(null, data, 1n << 8000n), /interrupted/);
        stop = false;
        assert.equal(f.call(null, data, 1n << 8000n), data.length);
    } finally { vm.free(); }
});

test('narrow BigInt results fit without scratch for a full-width result', () => {
    const memoryBytes = 8_000_000, vm = new bare.Vm({ memoryBytes });
    try {
        const x = (1n << 899999n) + (1n << 63n) + 123n;
        vm.eval('const x = (1n << 899999n) + (1n << 63n) + 123n, y = -x');
        vm.eval(`const fill = new ArrayBuffer(${memoryBytes - vm.collect() - 200_000})`);
        for (const [name, n] of [['x', x], ['y', -x]]) {
            for (const width of [0, 1, 63, 64, 65, 2000]) for (const wrap of ['asUintN', 'asIntN']) {
                vm.collect();
                assert.equal(vm.eval(`BigInt.${wrap}(${width}, ${name})`), BigInt[wrap](width, n));
            }
            vm.collect();
            assert.equal(vm.eval(`${name} % 3n`), n % 3n);
            assert.equal(vm.eval(`${name} & 255n`), n & 255n);
            assert.equal(vm.eval(`${name} >> 899999n`), n >> 899999n);
        }
    } finally { vm.free(); }
});

test('BigInt scratch fits the live buffers, not a multiple of the widest operand', () => {
    const memoryBytes = 4_000_000, vm = new bare.Vm({ memoryBytes });
    try {
        vm.eval(`let fill; const x = -((1n << 900000n) - 1n), a = (1n << 131072n) - 1n,
            b = a - 12n, c = 1n << 65536n, s = '9'.repeat(39452), opposite = -x,
            fits = (1n << 119295n) - 1n, dividend = (1n << 196607n) - 1n,
            divisor = dividend >> 65535n, sparse = 1n << 150842n,
            high = (1n << 786430n) + 1n, almost = (1n << 786367n) - 1n`);
        const fill = vm.eval('n => { fill = n ? new ArrayBuffer(n) : null }');
        // Compile before filling. Consume the result in the guest so the host
        // wire does not add decimal formatting to the operation under test.
        for (const [free, expressions] of [
            [8_000, ['x < a', 'Number(x) < 0', 'x >> 899999n', 'x % 7n === 0n', 'x + opposite === 0n']],
            [35_000, ['BigInt.asIntN(119296, fits) === fits', 'BigInt.asUintN(119296, fits) === fits']],
            [90_000, ['a / c', 'a % c', 'a.toString(16)']],
            [100_000, ['dividend / divisor', 'dividend % divisor']],
            [105_000, ['high / almost === 1n << 63n', 'high % almost']],
            [120_000, ['x + a', 'x - a', 'x | a', 'x ^ a', '~x', '-x', 'x << 1n',
                'BigInt.asIntN(65,x)', 'BigInt.asUintN(65,x)', 'a * b', 'BigInt(s)']],
            [130_000, ['dividend * sparse']],
            [160_000, ['a ** 2n', 'a.toString(10)']],
            [200_000, ['(x & ((1n << 65n) - 1n)) === 1n', 'a.toString(3)']],
            [215_000, ['sparse ** 3n']],
        ]) for (const expr of expressions) {
            const run = vm.eval(`() => !!(${expr})`);
            fill.call(null, memoryBytes - vm.collect() - free);
            vm.collect();
            assert.equal(run.call(), true, expr);
            fill.call(null, 0);
            run.free();
        }
    } finally { vm.free(); }
});

test('a shrinking BigInt pays for its copy while earlier results are still live', () => {
    const memoryBytes = 8_000_000, vm = new bare.Vm({ memoryBytes });
    try {
        vm.eval(`let fill, kept; const a = (1n << 3600000n) - 1n, b = a >> 1584000n, e = a ^ b`);
        const fill = vm.eval('n => { fill = n ? new ArrayBuffer(n) : null }');
        // Each XOR first owns 450,000 bytes, then copies 252,000 significant bytes.
        // At the last copy the other compact results must still be charged.
        for (const [count, expr] of [[2, '(a ^ e) + (a ^ e) === b + b'],
            [10, '(kept = Array.from({length:10}, () => a ^ e)).every(x => x === b)']]) {
            const run = vm.eval(`() => ${expr}`);
            const peak = 450_000 + count * 252_000;
            for (const free of [peak - 100_000, peak + 20_000]) {
                fill.call(null, memoryBytes - vm.collect() - free);
                vm.collect();
                if (free < peak) assert.throws(() => run.call(), /out of memory/);
                else assert.equal(run.call(), true);
                fill.call(null, 0);
            }
            run.free();
        }
        const used = vm.collect();
        assert.equal(vm.eval('kept.length'), 10);
        vm.eval('kept = null');
        assert.ok(Math.abs(used - vm.collect() - 2_520_000) < 10_000);
        // Saving only 10% does not warrant a copy. Collection must count
        // the original 450,000-byte vectors, not the 405,000-byte values.
        vm.eval('const mask = a ^ (a >> 360000n); kept = Array.from({length:10}, () => a ^ mask); 0');
        const full = vm.collect();
        vm.eval('kept = null');
        assert.ok(Math.abs(full - vm.collect() - 4_500_000) < 10_000);
    } finally { vm.free(); }
});

test('BigInt division sizes the blocks by the divisor, not the whole dividend', () => {
    let polls = 0;
    const vm = new bare.Vm({ interrupt() { polls++; return false; } });
    try {
        vm.eval('const a = (1n << 1023999n) - 99n, b = (1n << 4095n) - 31n');
        polls = 0;
        vm.eval('const q = a / -b, r = -a % b');
        // About a million word pairs per division: a few blocks plus checks
        // at entry and exit, not thousands of divisions by shifted copies of b.
        assert.ok(polls < 32, `${polls} polls`);
        assert.equal(vm.eval('q * b + r === -a && -b < r && r <= 0n'), true);
    } finally { vm.free(); }
});

test('long BigInt operations stop within a call, before returning a value or writing a line', () => {
    let polls = 0, writes = 0, last = 0, longest = 0;
    function sample() {
        const now = performance.now();
        longest = Math.max(longest, now - last);
        last = now;
    }
    const vm = new bare.Vm({ interrupt() { sample(); return --polls === 0; }, log: () => writes++ });
    try {
        // A divisor just below a power of two can leave only a few non-zero quotient blocks.
        vm.eval(`const a = BigInt('0x' + 'b4d3'.repeat(32760)), b = (1n << 1048416n) - 107n, digits = '9'.repeat(300000)`);
        for (const expr of ['a*a', 'b/a', 'b%a', '3n**661416n', 'BigInt(digits)', 'b.toString()',
            'b.toString(3)', 'b+""', 'b==digits', 'console.log({b})', 'b.toLocaleString()',
            '(() => { for (let i = 0; i < 5000; ++i) if (!(b >> 300n << 200n)) return false })()']) {
            const f = vm.eval(`() => !!(${expr})`);
            writes = 0;
            polls = 6; // Past the checks at entry and when paying for the operation.
            assert.throws(() => f.call(undefined), /interrupted/, expr);
            assert.equal(writes, 0, expr);

            // Include both ends. Even a machine that finishes before 10 ms must poll
            // through the work: the shortest case splits a 524160-bit square three times.
            polls = longest = 0;
            last = performance.now();
            f.call(undefined);
            sample();
            assert.ok(-polls >= 2 ** 3, `${expr}: only ${-polls} polls`);
            assert.ok(longest < 250, `${expr}: ${longest} ms without a poll`);
            f.free();
        }
        for (const source of ['9'.repeat(300000) + 'n', `0x${'ac'.repeat(110000)}n`]) {
            polls = 6;
            assert.throws(() => vm.eval(source), /interrupted/);
        }
        const large = -(1n << 600000n);
        vm.global.set('give', vm.hostFunction('give', () => { polls = 1; return large; }));
        vm.global.set('arm', vm.hostFunction('arm', () => { polls = 1; }));
        assert.throws(() => vm.eval('!!give()'), /interrupted/);
        assert.throws(() => vm.eval('let ran = false; Promise.resolve().then(() => ran = true); arm(); b'), /interrupted/);
        vm.runJobs();
        assert.equal(vm.eval('ran'), false);
        assert.equal(writes, 0);
    } finally { vm.free(); }
});

test('BigInt conversion uses actual width and compares long values in interruptible work', () => {
    let polls = 0;
    const vm = new bare.Vm({ steps: 1e9, memoryBytes: 128 * 2 ** 20, interrupt: () => --polls === 0 });
    try {
        assert.equal(vm.eval(`const digits = '1' + '0'.repeat(1250000), x = 10n ** 1250000n;
            x == digits && x === BigInt(digits) && Number(x) === Infinity && x > 1 && 1 < x`), true);
        vm.eval('const y = x + 1n, values = Array(1024).fill(x), frozen = Object.freeze({x}), desc = {value: y - 1n}');
        for (const expr of ['values.includes(y)', 'for (let i=0; i<1024; ++i) if (x === y) break',
            'for (let i=0; i<1024; ++i) Object.defineProperty(frozen, "x", desc)',
            'for (let i=0; i<1024; ++i) if (x > y) break']) {
            polls = 20;
            assert.throws(() => vm.eval(expr), /interrupted/, expr);
        }
    } finally { vm.free(); }
});

test('identity comparisons and invalid Temporal epochs do not scan or copy long BigInts', () => {
    const memoryBytes = 12_000_000;
    const vm = new bare.Vm({ memoryBytes, steps: 1e9 });
    try {
        vm.eval('const x = 1n << 4193999n, equal = x + 0n, small = 1n << 500n');
        const compare = vm.eval(`same => {
            const v = same ? x : equal;
            for (let i=0; i<1024; ++i) if (x < v || !(x <= v)) throw 1;
        }`);
        const epoch = vm.eval(`large => {
            const v = large ? x : small;
            for (let i=0; i<1024; ++i) {
                try { new Temporal.Instant(v); throw 1 } catch (e) { if (!(e instanceof RangeError)) throw e }
            }
        }`);
        // Relative to the same code on this machine. Take the best of several runs to ignore pauses.
        function cost(f, arg) {
            f.call(null, arg);
            return Math.min(...Array.from({ length: 5 }, () => {
                const start = performance.now();
                f.call(null, arg);
                return performance.now() - start;
            }));
        }
        assert.ok(cost(compare, true) * 4 < cost(compare, false), 'identity should avoid the limb comparison');
        assert.ok(cost(epoch, true) < cost(epoch, false) * 4, 'reject by width, not after a copy');
        vm.eval(`const fill = new ArrayBuffer(${memoryBytes - vm.collect() - 16000})`);
        assert.ok(memoryBytes - vm.collect() < 524288);
        assert.throws(() => vm.eval('new Temporal.Instant(x)'), { name: 'RangeError', message: 'epochNanoseconds out of range' });
    } finally { vm.free(); }
});

test('name analysis skips key formatting; the compiler checks even discarded BigInt tokens', async t => {
    const vm = new bare.Vm(), box = new hemobyte.Sandbox({ steps: 1e9 });
    try {
        const source = `({0x${'a'.repeat(247000)}n: missing})`;
        const start = performance.now();
        assert.deepEqual(vm.reaches(source), ['missing']);
        assert.equal((await box.check(source))[0].kind, 'name');
        assert.ok(performance.now() - start < 500);
        for (const code of [`({${'9'.repeat(315653)}n: 1})`, `0x${'f'.repeat(262145)}n; 0`]) {
            assert.throws(() => vm.eval(code), /BigInt literal exceeds/);
        }
        // Advance the host deadline on clock reads, not according to compiler speed.
        let clock = 0;
        t.mock.method(performance, 'now', () => ++clock);
        await assert.rejects(box.run(`return !!${'9'.repeat(300000)}n`, { timeoutMs: 30 }), { code: 'timeout' });
    } finally { vm.free(); }
});

test('failed wire batches release handles and keep undelivered rejections in order', () => {
    let stop = false;
    const vm = new bare.Vm({ interrupt: () => stop });
    try {
        vm.global.set('take', vm.hostFunction('take', assert.fail));
        const before = vm.collect();
        vm.eval(`for (let i=0; i<40; i++) {
            try { take({data:'x'.repeat(30000)}, 1n<<1048576n) } catch (e) { if (!(e instanceof RangeError)) throw e }
        }`);
        assert.ok(vm.collect() - before < 100000);
        vm.eval('Promise.reject(1); Promise.reject(1n<<1048576n); Promise.reject(2); Promise.reject(1n<<100000n); void 0');
        stop = true;
        assert.throws(() => vm.unhandled(), /interrupted/);
        stop = false;
        const [first, error, last, big] = vm.unhandled().map(r => r.reason);
        assert.deepEqual([first, last, big], [1, 2, 1n << 100000n]);
        assert.equal(error.get('name'), 'RangeError');
        assert.match(error.get('message'), /1048576 bits/);
        error.free();
        assert.deepEqual(vm.unhandled(), []);
    } finally { vm.free(); }
});

test('BigInts can grow inside a VM but not in literals or across the decimal wire', () => {
    const vm = new bare.Vm();
    const refusal = { name: 'RangeError', message: /1048576 bits; send it as a string/ };
    try {
        const max = (1n << 1048576n) - 1n;
        vm.global.set('max', max);
        assert.equal(vm.eval('max'), max);
        assert.throws(() => vm.global.set('max', max + 1n), refusal);
        assert.equal(vm.eval('max + 1n === BigInt("0x1" + "0".repeat(262144))'), true);
        assert.throws(() => vm.eval(`0x1${'0'.repeat(262144)}n`), /BigInt literal exceeds/);
        let calls = 0;
        vm.global.set('take', vm.hostFunction('take', () => ++calls));
        vm.eval('const wide = max + 1n');
        for (const source of ['wide', 'throw wide', 'take(wide)']) assert.throws(() => vm.eval(source), refusal);
        assert.equal(calls, 0);
        assert.equal(vm.eval('wide.toString(16)'), '1' + '0'.repeat(262144));
    } finally { vm.free(); }
});

test('oversized BigInts fail before loading Intl and after NumberFormat coerces an argument', () => {
    const calls = [], vm = new Vm(modules(calls));
    const refusal = { name: 'RangeError', message: /Intl limit of 1048576 bits/ };
    try {
        vm.eval('const wide = 1n << 1048576n');
        assert.throws(() => vm.eval('wide.toLocaleString()'), refusal);
        assert.equal(calls.includes('intl'), false);
        vm.eval('const f = new Intl.NumberFormat("en")');
        for (const expr of ['f.format(wide)', 'f.formatToParts(Object(wide))',
            'f.formatRange(1, wide)', 'f.formatRangeToParts({valueOf: () => wide}, 2)']) {
            assert.throws(() => vm.eval(expr), refusal);
        }
    } finally { vm.free(); }
});

test('BigInts on both sides of the wire limit and at the arithmetic limit survive save, resume and replay', async () => {
    const values = '[1n << 1048511n, 1n << 1048575n, 1n << 1048576n, (-2n) ** 4194303n]';
    const check = `numbers.every((n, i) => n === ${values}[i])`;
    const vm = new bare.Vm();
    try {
        vm.eval(`const numbers = ${values}`);
        const restored = bare.Vm.load(vm.save()).vm;
        try { assert.equal(restored.eval(check), true); } finally { restored.free(); }
    } finally { vm.free(); }
    const box = new hemobyte.Sandbox();
    const code = `const numbers = ${values}; await ask(); return ${check}`;
    const pause = await box.run(code, { tools: { ask() { throw new hemobyte.Pause(); } } }).catch(e => e);
    assert.equal(pause.status, 'paused');
    assert.ok(pause.state && pause.checkpoint);
    const options = { checkpoint: pause.checkpoint, tools: { ask: () => 42 } };
    assert.equal((await box.resume(pause.state, options)).value, true);
    assert.equal((await box.run(code, options)).value, true);
});

test('a split can reclaim unreachable space without repeating operand conversion', () => {
    const memoryBytes = 4_000_000, vm = new bare.Vm({ memoryBytes });
    try {
        vm.eval(`let fill, count; const a = (1n << 196607n) - 1n, s = '9'.repeat(64000),
            value = {valueOf() { count++; fill = null; return a - 1n; }}`);
        const fill = vm.eval('n => { fill = new ArrayBuffer(n); count = 0 }');
        for (const expr of ['value * a && count === 1', 'a.toString().length', 'BigInt(s)']) {
            const run = vm.eval(`() => { fill = null; return !!(${expr}) }`);
            fill.call(null, memoryBytes - vm.collect() - 60_000);
            vm.collect();
            assert.equal(run.call(), true, expr);
            run.free();
        }
    } finally { vm.free(); }
});

test('a BigInt operation needs room for scratch even if its result is discarded', () => {
    const vm = new bare.Vm({ memoryBytes: 1048576, intl: false });
    try {
        vm.eval('const x = (1n << 490000n) - 1n');
        const square = vm.eval('() => !!(x*x)');
        assert.equal(square.call(), true);
        // Enough for the 122,504-byte result, not for the live split products.
        vm.eval(`let fill = new ArrayBuffer(${1048576 - vm.collect() - 250_000})`);
        assert.throws(() => square.call(), /out of memory/);
        assert.equal(vm.eval('x > 0n'), true);
        vm.eval('fill = null');
        assert.equal(square.call(), true);
    } finally { vm.free(); }
});

test('BigInt split products, quotients and radix blocks agree with Node', () => {
    const vm = new bare.Vm();
    let seed = 0x51a17;
    function random(words) {
        let x = 0n;
        for (let i = 0; i < words * 2; i++) {
            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
            x = (x << 32n) | BigInt(seed);
        }
        return x;
    }
    try {
        const product = vm.eval('(a,b) => a*b'), div = vm.eval('(a,b) => a/b'), rem = vm.eval('(a,b) => a%b');
        // A negative shift can round into a new high limb. The two adjacent
        // results have the same width when shifted one more bit.
        const shift = vm.eval('x => x >> 64n');
        for (const tail of [-1n, 0n, 1n, 1n << 63n]) {
            const x = -(1n << 24576n) + (1n << 64n) + tail;
            assert.equal(shift.call(undefined, x), x >> 64n);
        }
        for (const words of [383, 384, 385, 767, 768, 769, 1535, 1536, 1537]) {
            const a = random(words), mask = (1n << BigInt(64 * words)) - 1n;
            for (const b of [random(words), -mask, mask + 1n]) {
                assert.equal(product.call(undefined, a, b), a * b);
                for (const x of [-a * b, -a * b + 1n, a * b - 1n]) {
                    assert.equal(div.call(undefined, x, b), x / b);
                    assert.equal(rem.call(undefined, x, b), x % b);
                }
            }
        }
        const parse = vm.eval('s => BigInt(s)'), format = vm.eval('(n,r) => n.toString(r)');
        for (const width of [4095, 4096, 4097, 8191, 8192, 8193, 16384]) {
            for (const n of [10n ** BigInt(width), -BigInt('1' + '0'.repeat(width) + '37'), random(810)]) {
                assert.equal(parse.call(undefined, String(n)), n);
                for (const radix of [3, 10, 16, 36]) assert.equal(format.call(undefined, n, radix), n.toString(radix));
            }
        }
        const x = random(1600);
        vm.eval(`const x = 0x${x.toString(16)}n`);
        assert.equal(vm.eval(`({0x${x.toString(16)}n:42})[x]`), 42);
        const next = bare.Vm.load(vm.save()).vm;
        try { assert.equal(next.eval('x'), x); } finally { next.free(); }
    } finally { vm.free(); }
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
    assert.throws(() => limited.eval('new Uint8Array(500000).map(x => x + 1)'), bare.StopError);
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
    assert.equal((await box.run('return await find(42)', { tools: { find: x => x } })).value, 42);
    await assert.rejects(box.run('return Math.sqrtt(42)'), { name: 'ScriptError' });
    const session = box.session();
    assert.equal((await session.run('let n = 40; n + 2')).value, 42);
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
        const format = async () => assert.equal((await box.run('return (1.5).toLocaleString("de")')).value, '1,5');
        if (first) await format();
        const session = box.session();
        await assert.rejects(session.check('let x'), /extras.wasm/);
        assert.equal((await session.run('42')).value, 42);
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
    const result = (await box.run(script, {
        tools: { pay: n => n + 1 },
        store(line) { record += line; nested ??= box.run('return 17'); },
    })).value;
    assert.deepEqual([result, (await nested).value], [42, 17]);
    assert.equal((await box.run(script, { checkpoint: record, tools: { pay: assert.fail } })).value, 42);
});

test('only a state made from the full image needs both parts', async () => {
    for (const full of [false, true]) {
        const calls = [], options = modules(calls);
        const code = (full ? 'Intl.getCanonicalLocales(); ' : '') + 'return await ask()';
        const ask = () => { throw new hemobyte.Pause() };
        const { state, checkpoint } = await new Sandbox(options).run(code, { tools: { ask } }).catch(error => error);
        assert.deepEqual(calls.splice(0), full ? ['intl', 'extras'] : ['extras']);
        assert.equal((await new Sandbox(options).resume(state, { checkpoint, tools: { ask: () => 42 } })).value, 42);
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
    assert.deepEqual([(await resume(first)).value, (await nested).value], [41, 42]);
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
    assert.equal((await session.run('++n')).value, 41);
    fail = false;
    const plain = session.snapshot();
    await session.run('Intl.getCanonicalLocales()');
    const withLocales = session.snapshot();
    session.close();
    assert.deepEqual(calls.splice(0), ['extras', 'intl']);
    const box = new Sandbox({ ...options, intl() { throw Error('unavailable'); } });
    const restored = box.session({ state: plain });
    assert.equal((await restored.run('++n')).value, 42);
    restored.close();
    assert.throws(() => box.session({ state: withLocales.slice(0, -1) }), { reason: 'damaged' });
    // A session starts from the small image even when a later cell uses Intl.
    const next = box.session({ state: withLocales });
    assert.equal((await next.run('++n')).value, 42);
    next.close();
    const again = new Sandbox(options).session({ state: withLocales });
    assert.equal((await again.run('(1.5).toLocaleString("de")')).value, '1,5');
    again.close();
});

test('save and load an ordinary VM in different processes without Intl', () => {
    const calls = [], vm = new Vm(modules(calls));
    vm.eval('globalThis.x = 41');
    const input = vm.save();
    assert.deepEqual(calls, ['extras']);
    const child = `import { Vm } from 'hemobyte/core'; import { readFileSync } from 'node:fs';
        const { vm } = Vm.load(readFileSync(0), { ...(${modules})([]), intl: () => { throw Error('unexpected Intl') } });
        console.log(vm.eval('++x'));`;
    const cwd = new URL('..', import.meta.url);
    assert.equal(execFileSync(process.execPath, ['--input-type=module', '-e', child], { cwd, input, encoding: 'utf8' }), '42\n');
});

test('the append got through but its answer did not', async t => {
    const { Sandbox } = hemobyte, { Vm } = bare, dir = mkdtempSync(`${tmpdir()}/append-`);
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
        const tools = { pay: kind === 'run' ? { approve: true, write: append } : kind === 'idempotent' ? { idempotent: append }
            : { start: append, wait: job => waits.push(job) === 1 ? lost() : job } };
        let checkpoint = '';
        const store = text => { checkpoint += text; };
        const go = async (state, options) => {
            const box = new Sandbox(), source = cell ? 'await pay()' : 'return await pay()';
            const args = { ...checkpoint && { checkpoint }, store, ...options };
            if (!cell) return state ? box.resume(state, { tools, ...args }) : box.run(source, { tools, ...args });
            const session = box.session({ state, tools });
            try { return await (state ? session.resume(args) : session.run(source, args)); }
            finally { session.close(); }
        };
        const first = await go(undefined, { suspend: stop.signal }).catch(e => e);
        same(first.status, 'paused');
        if (kind === 'run') {
            const id = new Sandbox().pending(checkpoint)[0].id;
            await fails(go(first.state, { approve: [id] }), { code: 'host' });
            await fails(go(first.state), { reason: 'stale' });
            await fails(go(), { code: 'unknown_write' });
            same((await go(undefined, { answers: { [id]: { value: 42 } } })).value, 42);
            same(keys.length, 1);
        } else {
            same((await go(first.state)).value, 42);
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

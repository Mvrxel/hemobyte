// examples/session_guest/build.sh && node --test examples/session_guest/test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const module = new WebAssembly.Module(readFileSync(new URL('../../build/hemobyte-session.wasm', import.meta.url)));
const [OK, THREW, BUSY] = [0, 1, 2];
const [UNDEFINED, NULL, FALSE, TRUE, NUMBER, STRING, BIGINT, BYTES, JSON_TEXT, LIST, MAP, , FAILED, PENDING, REFUSED] = Array(15).keys();
const [WAITS, FULFILLED, REJECTED] = [1, 2, 3];

const tagged = (tag, content) => {
    const data = Buffer.from(content), head = Buffer.alloc(5);
    head[0] = tag;
    head.writeUInt32LE(data.length, 1);
    return Buffer.concat([head, data]);
};
const json = value => tagged(JSON_TEXT, JSON.stringify(value));
const pending = id => { const b = Buffer.alloc(5); b[0] = PENDING; b.writeUInt32LE(id, 1); return b; };

/** What wire.blood wrote, as a JavaScript value. */
function decode(b) {
    let at = 0;
    const u32 = () => (at += 4, b.readUInt32LE(at - 4));
    const span = () => { const n = u32(); at += n; return b.subarray(at - n, at); };
    const value = () => {
        const tag = b[at++];
        switch (tag) {
        case UNDEFINED: return undefined;
        case NULL: return null;
        case FALSE: return false;
        case TRUE: return true;
        case NUMBER: at += 8; return b.readDoubleLE(at - 8);
        case STRING: return span().toString();
        case BIGINT: return BigInt(span().toString());
        case BYTES: return new Uint8Array(span());
        case JSON_TEXT: return JSON.parse(span());
        case LIST: return Array.from({ length: u32() }, value);
        case MAP: return Object.fromEntries(Array.from({ length: u32() }, () => [span().toString(), value()]));
        case REFUSED: return { refused: span().toString() };
        default: throw new Error(`tag ${tag}`);
        }
    };
    const all = [];
    while (at < b.length) all.push(value());
    return all;
}

class Session {
    functions = new Map();
    interrupt = () => false;

    /** A new session, or one that goes on from the memory of another. */
    constructor(image) {
        const env = {
            host_call: (id, at, n) => (this.result = this.functions.get(id)(...decode(this.read(at, n))[0])).length,
            host_take: at => { this.bytes().set(this.result, at >>> 0); },
            host_reply: (at, n) => { this.reply = this.read(at, n); },
            host_interrupt: () => +this.interrupt(),
            host_now: () => Date.now(),
            host_seed: () => 7n,
        };
        this.guest = new WebAssembly.Instance(module, { env }).exports;
        if (image) {
            this.guest.memory.grow((image.memory.length - this.bytes().length) / 65536);
            this.bytes().set(image.memory);
            this.id = image.id;
        } else {
            this.guest.__wasm_call_ctors();
            this.id = this.guest.hs_new();
            assert.notEqual(this.id, 0n);
        }
    }
    bytes() { return new Uint8Array(this.guest.memory.buffer); }
    read(at, n) { return Buffer.from(this.bytes().slice(at >>> 0, (at >>> 0) + n)); }
    image() { return { memory: this.bytes().slice(), id: this.id }; }

    /** Runs an export. Text and bytes go through the memory of the guest. */
    run(name, ...args) {
        const blocks = [];
        const flat = args.flatMap(arg => {
            if (typeof arg !== 'string' && !ArrayBuffer.isView(arg)) return [arg];
            const data = Buffer.from(arg), at = this.guest.blood_alloc(data.length, 1);
            this.bytes().set(data, at >>> 0);
            blocks.push([at, data.length]);
            return [at, data.length];
        });
        const status = this.guest[name](this.id, ...flat);
        for (const block of blocks) this.guest.blood_free(...block);
        return status;
    }
    ok(name, ...args) {
        const status = this.run(name, ...args);
        assert.equal(status, OK, status === THREW ? decode(this.reply).join('\n') : `status ${status}`);
        return this.reply;
    }
    fails(name, ...args) {
        assert.equal(this.run(name, ...args), THREW);
        const [error, message] = decode(this.reply);
        return `${error}: ${message}`;
    }
    define(name, id, f) { this.functions.set(id, f); this.ok('hs_function', name, id); }
    value(source) { return decode(this.ok('hs_eval', source, 'cell.js', 0, 0))[0]; }
    handle(source, awaits = 0) { return this.ok('hs_eval', source, 'cell.js', awaits, 1).readUInt32LE(); }
    copy(id) { return decode(this.ok('hs_copy', id))[0]; }
    status(id) { return this.ok('hs_describe', id)[0]; }
    outcome(id) { return this.ok('hs_outcome', id).readUInt32LE(); }
}

test('names stay between cells, also after a cell that throws', () => {
    const s = new Session();
    s.value('let total = 40; function add(n) { return total += n }');
    assert.equal(s.fails('hs_eval', 'add(1); throw new RangeError("too far")', 'cell.js', 0, 0), 'RangeError: too far');
    assert.equal(s.value('add(1)'), 42);
});

test('a cell declares names of earlier cells again, and functions of those see the new value', () => {
    const s = new Session();
    s.value('const rate = 2; let unit = "kg"; class Box { n = 1 } var price = () => rate + unit');
    s.fails('hs_eval', 'let lost = null.x', 'cell.js', 0, 0);
    assert.equal(s.value('let rate = 3; const unit = "g"; class Box { n = 2 } let lost = 4; price() + new Box().n + lost'), '3g24');
    assert.equal(s.value('unit = "t"; price()'), '3t');
    assert.match(s.fails('hs_eval', 'const own = 1; own = 2', 'cell.js', 0, 0), /^TypeError/);
});

test('a cell may return its value', () => {
    const s = new Session();
    assert.equal(s.value('if (true) return 5; 6'), 5);
    const cell = s.handle('const n = await 7; return n', 1);
    s.ok('hs_jobs');
    assert.equal(s.copy(s.outcome(cell)), 7);
});

test('values keep their type on the way out', () => {
    const s = new Session();
    assert.deepEqual(s.value('({ a: [1, "ż", null], b: { c: true } })'), { a: [1, 'ż', null], b: { c: true } });
    assert.deepEqual(s.value('({ n: 1n, u: undefined, list: [2n ** 70n] })'), { n: 1n, u: undefined, list: [2n ** 70n] });
    assert.deepEqual(s.value('new Uint8Array([0, 255])'), new Uint8Array([0, 255]));
    assert.ok(Object.is(s.value('-0'), -0));
    assert.match(s.value('() => 1').refused, /function/);
});

test('a cell waits for host calls that settle in any order', () => {
    const s = new Session(), asked = [];
    s.define('fetchRow', 5, (...args) => (asked.push(args), pending(asked.length)));
    const cell = s.handle('const rows = await Promise.all([fetchRow("a"), fetchRow("b", { deep: [1] })]); rows.map(r => r.n)', 1);
    s.ok('hs_jobs');
    assert.deepEqual(asked, [['a'], ['b', { deep: [1] }]]);
    s.ok('hs_settle', 2, 0, json({ n: 20 }));
    s.ok('hs_jobs');
    assert.equal(s.status(cell), WAITS);
    s.ok('hs_settle', 1, 0, json({ n: 10 }));
    s.ok('hs_jobs');
    assert.equal(s.status(cell), FULFILLED);
    assert.deepEqual(s.copy(s.outcome(cell)), [10, 20]);
    assert.equal(s.value('rows.length'), 2);
});

test('a host call that fails is an error the script can catch', () => {
    const s = new Session();
    s.define('now', 1, () => Buffer.from([FAILED]));
    s.define('later', 2, () => pending(9));
    assert.equal(s.value('try { now() } catch (e) { e.name }'), 'HostError');
    const cell = s.handle('await later()', 1);
    s.ok('hs_settle', 9, 1, Buffer.concat([tagged(STRING, 'ToolError'), tagged(STRING, 'no such row')]));
    s.ok('hs_jobs');
    assert.equal(s.status(cell), REJECTED);
    const error = s.outcome(cell), text = key => s.copy(s.ok('hs_get', error, key).readUInt32LE());
    assert.deepEqual([text('name'), text('message')], ['ToolError', 'no such row']);
});

test('a host function cannot enter the session that called it', () => {
    const s = new Session();
    let status;
    s.define('again', 1, () => (status = s.run('hs_eval', '1', 'cell.js', 0, 0), Buffer.from([NULL])));
    assert.equal(s.value('again()'), null);
    assert.equal(status, BUSY);
});

test('the host stops a loop, a regular expression and too much memory, and the session goes on', () => {
    const s = new Session();
    s.value('var kept = 1');
    const end = Date.now() + 100;
    s.interrupt = () => Date.now() > end;
    s.fails('hs_eval', 'for (;;) try { for (;;); } catch {}', 'cell.js', 0, 0);
    s.fails('hs_eval', '/^(a+)+$/.test("a".repeat(40) + "b")', 'cell.js', 0, 0);
    s.interrupt = () => false;
    s.ok('hs_limits', 32n << 20n, 100);
    s.fails('hs_eval', 'const list = []; for (;;) list.push(new Array(1000).fill(0))', 'cell.js', 0, 0);
    s.fails('hs_eval', '(function f() { f() })()', 'cell.js', 0, 0);
    assert.equal(s.value('kept + 1'), 2);
});

test('a dropped handle is stale, and the others stay', () => {
    const s = new Session();
    const [a, b] = [s.handle('({ n: 1 })'), s.handle('({ n: 2 })')];
    s.ok('hs_drop', a);
    s.ok('hs_collect');
    assert.match(s.fails('hs_copy', a), /stale handle/);
    assert.deepEqual(s.copy(b), { n: 2 });
});

test('a copy of the memory goes on by itself, with a call still open', () => {
    const s = new Session();
    s.define('ask', 3, () => pending(1));
    const cell = s.handle('let n = 1; const next = () => ++n; const answer = await ask(); answer + next()', 1);
    s.ok('hs_jobs');
    const copy = new Session(s.image());
    copy.ok('hs_settle', 1, 0, json(100));
    copy.ok('hs_jobs');
    assert.deepEqual(copy.copy(copy.outcome(cell)), 102);
    assert.equal(s.status(cell), WAITS);
    assert.deepEqual([s.value('n'), copy.value('n')], [1, 2]);
});

test('Intl, time zones and Temporal are there', () => {
    const s = new Session();
    assert.equal(s.value('new Date("2026-07-01T12:00:00Z").toLocaleString("en-US", { timeZone: "America/New_York" })'), '7/1/2026, 8:00:00 AM');
    assert.equal(s.value('Temporal.PlainDate.from("2026-01-31").add({ months: 1 }).toString()'), '2026-02-28');
});

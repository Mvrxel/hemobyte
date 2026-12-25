// Run scripts in build/hemobyte.wasm, all in one instance. Build it with tools/wasm.sh.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const bytes = readFileSync(new URL('../../build/hemobyte.wasm', import.meta.url));
const { exports: hb } = (await WebAssembly.instantiate(bytes)).instance;
hb.__wasm_call_ctors();

const KINDS = ['Invalid', 'Call', 'Done', 'Failed', 'Waiting', 'Closed'];
const NAME = 256, DATA = 1 << 20;
const event = hb.blood_alloc(32, 8) >>> 0, name = hb.blood_alloc(NAME, 1) >>> 0, data = hb.blood_alloc(DATA, 1) >>> 0;
const profile = hb.blood_alloc(104, 8) >>> 0;
const text = (at, length) => new TextDecoder().decode(new Uint8Array(hb.memory.buffer, at, length));

/** Call f with the address and length of a copy of each string. */
function lend(strings, f) {
    const parts = strings.map(string => new TextEncoder().encode(string));
    const spans = parts.map(part => [hb.blood_alloc(part.length, 1) >>> 0, part.length]);
    spans.forEach(([at], i) => new Uint8Array(hb.memory.buffer).set(parts[i], at));
    try {
        return f(...spans.flat());
    } finally {
        for (const [at, length] of spans) hb.blood_free(at, length);
    }
}

/** The result of the module's default export, or what failed. */
function run(source, input = null, tools = {}) {
    hb.hb_default_profile(profile);
    // 10 million steps, so that scripts reach the other limits.
    new DataView(hb.memory.buffer).setBigUint64(profile + 16, 10_000_000n, true);
    const id = lend([source, JSON.stringify(input), JSON.stringify(Object.keys(tools))], (...spans) => hb.hb_start_with_profile(...spans, profile));
    assert.notEqual(id, 0n, 'the host request failed');
    try {
        for (;;) {
            hb.hb_next(event, id, name, NAME, data, DATA);
            const view = new DataView(hb.memory.buffer), kind = KINDS[view.getUint32(event, true)];
            const what = text(name, Number(view.getBigUint64(event + 8, true)));
            const value = text(data, Number(view.getBigUint64(event + 16, true)));
            if (kind !== 'Call') return kind === 'Done' ? JSON.parse(value) : `${kind} ${what} ${value}`;
            const reply = JSON.stringify(tools[what](...JSON.parse(value)));
            assert(lend([reply], (...span) => hb.hb_reply(id, view.getUint32(event + 4, true), 0, ...span)));
        }
    } finally {
        hb.hb_release(id);
    }
}

function survives(source) {
    const result = run(source);
    assert.equal(run('export default input => input.a + 2', { a: 40 }), 42, `after ${source}`);
    return result;
}

test('a script awaits its tools and has every built-in', () => {
    const source = `export default async ({ teams }) => {
        const rows = (await Promise.all(teams.map(team => search(team)))).flat();
        return [rows.reduce((sum, row) => sum + row.cents, 0), [...new Set(rows.map(row => row.team))], Math.f16round(1.1),
            new Intl.NumberFormat('de').format(1234.5), String(Temporal.PlainDate.from('2024-02-28').add({ days: 2 }))]
    }`;
    const search = team => [{ team, cents: 420 }, { team, cents: 315 }];
    assert.deepEqual(run(source, { teams: ['east', 'west'] }, { search }), [1470, ['east', 'west'], 1.099609375, '1.234,5', '2024-03-01']);
});

test('no hostile script breaks the instance for the next one', () => {
    for (const [body, expected] of [
        ['const f = () => f(); f()', /stack overflow/],
        ['const o = { toString: () => `${o}` }; `${o}`', /stack overflow/],
        ['const all = []; for (;;) all.push(new Array(1000).fill(1))', /out of memory/],
        ["'x'.repeat(2 ** 29)", /out of memory|string/i],
        ['new ArrayBuffer(2 ** 31)', /memory|length/i],
        ["/(a+)+$/.test('a'.repeat(40) + 'b')", /^Failed steps/],
        ['for (;;);', /^Failed steps/],
        ["JSON.parse('['.repeat(1e5))", /stack overflow/],
        ['let data = {}; for (let i = 0; i < 1e5; i++) data = { data }; return data', /^Failed script/],
    ]) assert.match(String(survives(`export default () => { ${body} }`)), expected, body);
});

// Compiling nested source and calling back into the script both recurse, on two stacks: the module's own and that of
// the JavaScript engine around it. Neither may overflow, however a script combines them.
const recursions = {
    callback: '[0].map(() => down(n - 1))',
    setter: '({ set x(value) { down(n - 1) } }).x = 0',
    conversion: '`${{ toString() { down(n - 1); return "" } }}`',
    eval: 'eval("down(n - 1)")',
};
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
    'chain of calls': n => 'Object' + '(0)'.repeat(n),
    'chain of members': n => 'Object' + '.constructor'.repeat(n),
    'chain of conditions': n => '0' + ' && 0'.repeat(n),
    pattern: n => '/' + '(?:'.repeat(n) + ')'.repeat(n) + '/',
};
for (const [recursion, again] of Object.entries(recursions)) {
    test(`deep source fits on the stack below deep recursion: ${recursion}`, () => {
        for (const [kind, source] of Object.entries(sources)) for (const calls of [0, 20, 40, 55, 62]) for (const n of [90, 250, 580, 900, 1900]) {
            const said = survives(`export default () => {
                let said;
                const down = n => { if (n) { ${again} } else try { eval(${JSON.stringify(source(n))}); said = 'ran' } catch (e) { said = e.message } };
                down(${calls});
                return said;
            }`);
            if (n === 90 && calls === 0) assert.doesNotMatch(said, /stack overflow|too deeply/, kind);
            if (n === 1900) assert.match(said, /stack overflow|too deeply/, kind);
        }
    });
}

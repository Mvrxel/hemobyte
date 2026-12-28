// Compare the package with quickjs-emscripten in Node: npm run compare. Every script gets a fresh sandbox with tools,
// a time limit and a memory limit, and its result comes back as a value.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const rows = Array.from({ length: 2000 }, (_, i) => ({ id: i, city: ['Graz', 'Wien', 'Linz'][i % 3], cents: i * 7 % 1000, open: i % 4 === 0 }));
const tools = {
    page: async n => rows.slice(100 * n, 100 * n + 100),
    all: async () => rows,
    ask: async i => ({ id: i, price: 12.5, name: 'bolt' }),
    know: i => ({ id: i, price: 12.5, name: 'bolt' }),
};
const scripts = {
    'no call': 'return 1',
    'one call': 'const { price } = await ask(1); return price',
    '30 calls in turn': 'let sum = 0; for (let i = 0; i < 30; i++) sum += (await ask(i)).price; return sum',
    '30 calls answered at once': 'let sum = 0; for (let i = 0; i < 30; i++) sum += (await know(i)).price; return sum',
    '8 pages of 100 rows, grouped': `const pages = await Promise.all([0, 1, 2, 3, 4, 5, 6, 7].map(n => page(n)));
        const by = {};
        for (const row of pages.flat()) if (row.open) { const sum = by[row.city] ??= { count: 0, cents: 0 }; sum.count++; sum.cents += row.cents }
        return Object.entries(by).map(([city, sum]) => ({ city, ...sum, mean: Math.round(sum.cents / sum.count) })).sort((a, b) => b.cents - a.cents)`,
    '2,000 rows, filtered': `const rows = await all();
        return rows.filter(row => row.open && row.city !== 'Linz').map(row => ({ id: row.id, euros: (row.cents / 100).toFixed(2) })).slice(0, 20)`,
    '300,000 turns of a loop': 'let sum = 0; for (let i = 0; i < 300000; i++) sum = (sum + i * 7) % 1000003; return sum',
};
const waiting = 'const text = await wait(); return text.length';

const engines = {
    async hemobyte() {
        const { Sandbox } = await import('hemobyte');
        const box = new Sandbox({ memoryBytes: 64 * 2 ** 20, tools });
        return async (script, more) => (await box.run(script, more && { tools: { ...tools, ...more } })).value;
    },
    async quickjs() {
        const { newQuickJSWASMModule } = await import('quickjs-emscripten');
        const quickjs = await newQuickJSWASMModule();
        return async (script, more) => {
            const deadline = performance.now() + 5000;
            const runtime = quickjs.newRuntime(), vm = runtime.newContext();
            runtime.setMemoryLimit(64 * 2 ** 20);
            runtime.setInterruptHandler(() => performance.now() > deadline);
            const json = vm.getProp(vm.global, 'JSON'), parse = vm.getProp(json, 'parse');
            const load = value => {
                const text = vm.newString(JSON.stringify(value)), loaded = vm.unwrapResult(vm.callFunction(parse, json, text));
                text.dispose();
                return loaded;
            };
            const open = new Set();
            for (const [name, tool] of Object.entries({ ...tools, ...more })) {
                const f = vm.newFunction(name, (...args) => {
                    const value = tool(...args.map(vm.dump));
                    if (typeof value?.then !== 'function') return load(value);
                    const promise = vm.newPromise();
                    const call = value.then(value => {
                        const loaded = load(value);
                        promise.resolve(loaded);
                        loaded.dispose();
                        promise.dispose();
                        open.delete(call);
                    });
                    open.add(call);
                    return promise.handle;
                });
                vm.setProp(vm.global, name, f);
                f.dispose();
            }
            const result = vm.unwrapResult(vm.evalCode(`(async () => {${script}\n})().then(JSON.stringify)`));
            vm.unwrapResult(runtime.executePendingJobs());
            while (open.size) {
                await Promise.race(open);
                vm.unwrapResult(runtime.executePendingJobs());
            }
            const state = vm.getPromiseState(result), text = vm.getString(vm.unwrapResult(state));
            for (const handle of [state.value, result, parse, json, vm, runtime]) handle.dispose();
            return JSON.parse(text);
        };
    },
};

const median = times => times.sort((a, b) => a - b)[times.length >> 1];
const [, self, mode, name] = process.argv;

if (mode === 'first') {
    // The files are in the cache of the operating system, but nothing is compiled.
    const start = performance.now(), run = await engines[name]();
    await run(scripts['one call']);
    console.log(performance.now() - start);
} else if (mode === 'memory') {
    // Runs that wait for a tool at the same time. The first ones use room that the module has from the start.
    const run = await engines[name](), gate = Promise.withResolvers(), sizes = [], runs = [];
    for (let i = 0; i < 900; i++) {
        runs.push(run(waiting, { wait: () => gate.promise }));
        await null;
        if (i === 299 || i === 899) sizes.push(process.memoryUsage().rss);
    }
    console.log((sizes[1] - sizes[0]) / 600);
    gate.resolve('text');
    await Promise.all(runs);
} else {
    const child = (...args) => +execFileSync(process.execPath, [self, ...args], { encoding: 'utf8' });
    const table = [], add = (what, hemobyte, quickjs, digits = 0) => table.push({ what, hemobyte: +hemobyte.toFixed(digits), quickjs: +quickjs.toFixed(digits), ratio: +(hemobyte / quickjs).toFixed(2) });
    const run = { hemobyte: await engines.hemobyte(), quickjs: await engines.quickjs() };
    for (const [what, script] of Object.entries(scripts)) {
        const times = { hemobyte: [], quickjs: [] }, values = {};
        for (let i = 0; i < 330; i++) for (const name in run) {
            const start = performance.now();
            values[name] = JSON.stringify(await run[name](`${script}// ${i}`));
            if (i >= 30) times[name].push(performance.now() - start);
        }
        if (values.hemobyte !== values.quickjs) throw new Error(`${what}: ${values.hemobyte} and ${values.quickjs}`);
        add(`${what}, µs`, 1000 * median(times.hemobyte), 1000 * median(times.quickjs));
    }
    const both = f => Object.keys(engines).map(f);
    add('first run of a process, ms', ...both(name => median(Array.from({ length: 15 }, () => child('first', name)))), 1);
    add('waiting run, KiB', ...both(name => median(Array.from({ length: 5 }, () => child('memory', name))) / 1024));
    const require = createRequire(import.meta.url);
    const [engine, extras, intl, quickjs] = [...['hemobyte', 'extras', 'intl'].map(name => fileURLToPath(new URL(`../${name}.wasm`, import.meta.url))), require.resolve('@jitl/quickjs-wasmfile-release-sync/wasm')].map(file => readFileSync(file));
    for (const [what, size] of [['', file => file.length], [' with gzip', file => gzipSync(file, { level: 9 }).length]]) {
        add(`engine${what}, kB`, size(engine) / 1000, size(quickjs) / 1000);
        add(`all modules${what}, kB`, (size(engine) + size(extras) + size(intl)) / 1000, size(quickjs) / 1000);
    }
    console.table(table);
}

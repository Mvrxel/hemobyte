// Run tests/intl/locales.js in the package and in a shell of the same commit: node test/locales.mjs ../build/hemobyte
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Sandbox } from 'hemobyte';
import * as core from 'hemobyte/core';
import { Run } from '../src/sandbox.js';

const file = fileURLToPath(new URL('../../tests/intl/locales.js', import.meta.url)), lines = [];
const wanted = execFileSync(process.argv[2], [file], { encoding: 'utf8', maxBuffer: 2 ** 28 });
const read = name => new WebAssembly.Module(readFileSync(`${process.argv[3]}/${name}.wasm`));
const script = `const print = (...values) => console.log(values.map(value => Object.is(value, -0) ? '-0' : String(value)).join(' '));\n${readFileSync(file, 'utf8')}`;
const limits = { steps: 1e12, memoryBytes: 2 ** 28 }, options = { log: line => lines.push(line), timeoutMs: 600_000 };
if (process.argv[3]) {
    const intl = read('intl'), sandbox = new core.Sandbox({ ...limits, module: read('hemobyte'), intl: () => intl, extras: () => read('extras') });
    // Require actual reads both in the shell comparison and in isolated first uses. A previous
    // operation in the same instance could have copied the table through a different guard.
    async function cover(sources, settings) {
        const unread = new Set(process.argv.slice(4));
        for (const source of sources) {
            const [engine, limits, flags] = sandbox.parts();
            const run = new Run(engine, limits, flags, [], settings);
            try { await run.complete(source); } finally { run.release(); }
            for (const range of unread) {
                const [at, size] = range.split(':').map(Number);
                if (new Uint8Array(engine.exports.shadow.buffer, at, size).includes(2)) unread.delete(range);
            }
        }
        if (unread.size) throw new Error(`Unread deferred tables: ${[...unread].join(', ')}`);
    }
    await cover([
        `new Intl.Locale('zh').maximize()`,
        `new Intl.DateTimeFormat('ja', { calendar: 'japanese', dateStyle: 'full' }).format(0)`,
        `new Intl.DateTimeFormat('de', { timeZone: 'America/New_York', timeZoneName: 'long' }).format(0)`,
        `new Intl.RelativeTimeFormat('fr').format(-2, 'day')`,
        `'résumé'.localeCompare('Resume', 'fr')`,
        `'ch'.localeCompare('h', 'cs')`,
        `(5).toLocaleString('de', { style: 'unit', unit: 'megabyte', unitDisplay: 'long' })`,
        ...['symbol', 'name', 'narrowSymbol'].map(display => `(1).toLocaleString('en', { style: 'currency', currency: 'CAD', currencyDisplay: '${display}' })`),
    ], {});
    await cover([script], options);
} else await new Sandbox(limits).run(script, options);
const [a, b] = [wanted, `${lines.join('\n')}\n`].map(text => text.split('\n')), wrong = a.findIndex((line, i) => line !== b[i]);
if (wrong >= 0 || a.length !== b.length) throw new Error(`line ${wrong + 1} of ${a.length} and ${b.length}:\n${a[wrong]}\n${b[wrong]}`);
console.log(`${a.length - 1} lines are the same`);

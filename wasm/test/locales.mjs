// Run tests/intl/locales.js in the package and in a shell of the same commit: node test/locales.mjs ../build/hemobyte
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Sandbox } from 'hemobyte';

const file = fileURLToPath(new URL('../../tests/intl/locales.js', import.meta.url)), lines = [];
const wanted = execFileSync(process.argv[2], [file], { encoding: 'utf8', maxBuffer: 2 ** 28 });
await new Sandbox({ steps: 1e12, memoryBytes: 2 ** 28 }).run(`const print = (...values) => console.log(values.map(value => Object.is(value, -0) ? '-0' : String(value)).join(' '));\n${readFileSync(file, 'utf8')}`, { log: line => lines.push(line), timeoutMs: 600_000 });
const [a, b] = [wanted, `${lines.join('\n')}\n`].map(text => text.split('\n')), wrong = a.findIndex((line, i) => line !== b[i]);
if (wrong >= 0 || a.length !== b.length) throw new Error(`line ${wrong + 1} of ${a.length} and ${b.length}:\n${a[wrong]}\n${b[wrong]}`);
console.log(`${a.length - 1} lines are the same`);

// Runs one file through the npm package in wasm/, with default options, as an engine of tools/first_try.py:
//     --engine "npm=node $PWD/bench/agents/npm.mjs"
// The file is the text that every engine gets, so host.js, the tools and the clock run inside the sandbox.
import { readFileSync } from 'node:fs';
import { Sandbox } from '../../wasm/src/node.js';

function log(line) {
    console.log(line);
    if (line.startsWith('OUTCOME ')) process.exit(0);
}

// The file ends before its promises do. A run would be over then, so the script waits until the outcome is there.
const text = `${readFileSync(process.argv[2], 'utf8')}\nawait new Promise(() => {});`;
await new Sandbox().run(text, { log });

import { readFileSync } from 'node:fs';
import { Sandbox as Base } from './sandbox.js';

export { ScriptError, ToolError } from './sandbox.js';

let standard;

export class Sandbox extends Base {
    constructor(options) {
        standard ??= new WebAssembly.Module(readFileSync(new URL('../hemobyte.wasm', import.meta.url)));
        super({ module: standard, ...options });
    }
}

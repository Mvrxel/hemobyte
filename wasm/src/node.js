import { closeSync, fstatSync, openSync, readFileSync, readSync } from 'node:fs';
import { Sandbox as Base } from './session.js';

export { Pause, SaveError, ScriptError, ToolError } from './sandbox.js';
export { Opaque } from './session.js';

let standard, file, second;

function module() {
    // Without this file the engine must not start, because a script could need it at any time.
    file ??= openSync(new URL('../intl.wasm', import.meta.url));
    return standard ??= new WebAssembly.Module(readFileSync(new URL('../hemobyte.wasm', import.meta.url)));
}

/** Read on first use, from the file that was there with the engine, even if an update has replaced it since. */
function intl() {
    if (!second) {
        const bytes = new Uint8Array(fstatSync(file).size);
        readSync(file, bytes, 0, bytes.length, 0);
        second = new WebAssembly.Module(bytes);
        closeSync(file);
    }
    return second;
}

export class Sandbox extends Base {
    constructor(options) {
        super({ module: module(), intl, ...options });
    }
}

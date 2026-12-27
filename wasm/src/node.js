import { closeSync, fstatSync, openSync, readFileSync, readSync } from 'node:fs';
import * as core from './core.js';

export { GuestError, Opaque, Pause, Ref, ScriptError, StateError, StopError, ToolError } from './core.js';

let standard, file, second;

/** The two modules of the package, unless the caller brings its own. */
function modules(options) {
    if (options?.module) return options;
    // Without this file the engine must not start, because a script could need it at any time.
    if (options?.intl !== false) file ??= openSync(new URL('../intl.wasm', import.meta.url));
    standard ??= new WebAssembly.Module(readFileSync(new URL('../hemobyte.wasm', import.meta.url)));
    return { module: standard, intl, ...options };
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

export class Sandbox extends core.Sandbox {
    constructor(options) { super(modules(options)); }
}

export class Vm extends core.Vm {
    constructor(options) { super(modules(options)); }
}

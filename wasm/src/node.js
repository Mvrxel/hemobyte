import { closeSync, fstatSync, openSync, readFileSync, readSync } from 'node:fs';
import * as core from './core.js';

export { GuestError, Opaque, Pause, Ref, ScriptError, StateError, StopError, ToolError } from './core.js';

let standard, intl, extras;

/** The modules of the package, unless the caller brings its own. */
function modules(options) {
    if (options?.module) return options;
    if (options?.intl !== false) intl ??= open(new URL('../intl.wasm', import.meta.url));
    extras ??= open(new URL('../extras.wasm', import.meta.url));
    standard ??= new WebAssembly.Module(readFileSync(new URL('../hemobyte.wasm', import.meta.url)));
    return { module: standard, intl, extras, ...options };
}

/** Read on first use, from the file that was there with the engine, even if an update has replaced it since. */
function open(url) {
    const file = openSync(url);
    let module;
    return () => {
        if (module) return module;
        const bytes = new Uint8Array(fstatSync(file).size);
        if (readSync(file, bytes, 0, bytes.length, 0) !== bytes.length) throw new Error(`short read of ${url}`);
        module = new WebAssembly.Module(bytes);
        closeSync(file);
        return module;
    };
}

export class Sandbox extends core.Sandbox {
    constructor(options) { super(modules(options)); }
}

export class Vm extends core.Vm {
    constructor(options) { super(modules(options)); }
}

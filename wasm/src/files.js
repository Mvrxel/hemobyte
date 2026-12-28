import { closeSync, fstatSync, openSync, readFileSync, readSync } from 'node:fs';
import { packaged } from './late.js';

let standard, intl, extras;

export function modules(options) {
    const settings = packaged(options);
    if (settings.intl !== false) intl ??= open(new URL('../intl.wasm', import.meta.url));
    extras ??= open(new URL('../extras.wasm', import.meta.url));
    standard ??= new WebAssembly.Module(readFileSync(new URL('../hemobyte.wasm', import.meta.url)));
    return { module: standard, intl, extras, ...settings };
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

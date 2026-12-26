// hemobyte.wasm lacks what only Intl, Temporal and the locale methods need: tools/wasm_split.py moves that to intl.wasm.
// In place of each function that leads there, the module imports a stub. The first stub that a script reaches loads the
// second module into the memory and the function table of the instance, while the script waits on the stack.
// Loading puts constants and functions into places that nothing else uses, the same ones every time.

/** Start the module. `intl` returns the second one, as a WebAssembly.Module. With false, no script gets as far as a stub. */
export function start(module, host, intl) {
    const second = {
        loaded: false,
        load() {
            if (this.loaded) return;
            try {
                new WebAssembly.Instance(intl(), { engine: exports });
            } catch (cause) {
                throw new Error('intl.wasm could not be loaded', { cause });
            }
            this.loaded = true;
        },
    };
    // The name of a stub is the place in the table where the second module puts the function.
    const late = new Proxy({}, {
        get(_, place) {
            if (intl === undefined) throw new TypeError('this module needs the option intl, which can be false');
            return (...args) => {
                second.load();
                return exports[table].get(+place)(...args);
            };
        },
    });
    const { exports } = new WebAssembly.Instance(module, { host, late });
    // Its name contains the build, so that a second module from another one does not fit.
    const table = Object.keys(exports).find(name => name.startsWith('late '));
    return { exports, second };
}

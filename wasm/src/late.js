// Each part replaces its stubs in a table of the engine while the script waits on the stack.
// The table name includes the build, so a part from another build cannot start.
export function start(module, host, intl, extras) {
    function part(name, get) {
        let loaded;
        function load() {
            if (loaded) return loaded;
            const table = exports[Object.keys(exports).find(key => key.startsWith(name + ' '))];
            if (!table) return; // An unsplit build.
            try {
                const stub = table.get(0);
                // Only now make JS references to the helpers this part imports from the engine.
                const engine = new Proxy(exports, {
                    get(target, key) { return key[0] === '#' ? target.shared.get(+key.slice(1)) : target[key]; },
                });
                new WebAssembly.Instance(get(), { engine });
                if (table.get(0) === stub) throw new Error(`expected ${name}.wasm`);
            } catch (cause) {
                throw new Error(`${name}.wasm could not be loaded`, { cause });
            }
            loaded = table;
            return table;
        }
        const stubs = new Proxy({}, {
            get(_, place) {
                if (typeof get !== 'function' && !(name === 'intl' && get === false)) {
                    throw new TypeError(`this module needs the option ${name}` + (name === 'intl' ? ', which can be false' : ''));
                }
                return (...args) => load().get(+place)(...args);
            },
        });
        return { stubs, load };
    }
    const locales = part('intl', intl), more = part('extras', extras);
    const { exports } = new WebAssembly.Instance(module, { host, intl: locales.stubs, extras: more.stubs });

    // Load before entering wasm so a failed save leaves the checkpoint and the running instance intact.
    function loadState(state, run = false) {
        more.load();
        if (!state || intl === false) return;
        // Tape.begin writes 13 bytes, then Vm.write writes the full-image flag. A run has a JSON header too.
        // This is just a loading hint. The engine still checks the entire state before it runs anything.
        const at = run && state.length >= 8 ? 8 + new DataView(state.buffer, state.byteOffset).getUint32(4, true) : 0;
        if (state[at + 13] === 1) locales.load();
    }
    return { exports, loadState };
}

/** Only core accepts loaders. A boolean here must never replace a loader with `true`. */
export function packaged({ intl = true, ...options } = {}) {
    if ('module' in options || 'extras' in options || typeof intl !== 'boolean') {
        throw new TypeError('use hemobyte/core for module, extras or an intl loader; here intl must be true or false');
    }
    if (!intl) options.intl = false;
    return options;
}

// Each part replaces its stubs in a table of the engine while the script waits on the stack.
// The table name includes the build, so a part from another build cannot start.
export function start(module, host, intl, extras) {
    function part(name, get) {
        let loaded, loading = false;
        function load() {
            if (loaded) return loaded;
            if (loading) throw new Error(`${name}.wasm is already loading`);
            const table = exports[Object.keys(exports).find(key => key.startsWith(name + ' '))];
            if (!table) return; // An unsplit build.
            try {
                loading = true;
                const stub = table.get(0);
                // Only now make JS references to the helpers this part imports from the engine.
                const engine = new Proxy(exports, {
                    get(target, key) { return key[0] === '#' ? target.shared.get(+key.slice(1)) : target[key]; },
                });
                new WebAssembly.Instance(get(), { engine });
                if (table.get(0) === stub) throw new Error(`expected ${name}.wasm`);
            } catch (cause) {
                throw new Error(`${name}.wasm could not be loaded`, { cause });
            } finally {
                loading = false;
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

    // Load outside Engine.call so a failed save leaves the checkpoint and the running instance intact.
    function loadExtras(at, length, run = false) {
        // A loader can start another run. It must wait until resume has consumed the borrowed bytes.
        this.busy++;
        try {
            more.load();
            if (length && intl !== false && this.call('hb_state_needs_intl', at, length, run)) locales.load();
        } finally {
            this.busy--;
        }
    }
    return { exports, loadExtras };
}

export const meta = () => import.meta;
export const load = () => import('./counter.mjs');
if (import.meta.main) {
    const m = meta();
    print(m === import.meta, Object.getPrototypeOf(m) === null, Object.keys(m).join(','));
    print(m.main, m.url.startsWith('file:///'), m.url.endsWith('/meta.mjs'));
    const d = Object.getOwnPropertyDescriptor(m, 'main');
    print(d.writable, d.enumerable, d.configurable);
    m.test = 42;
    import('./meta.mjs').then(ns => print(ns.meta().test, ns.meta() === m));
}

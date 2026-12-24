const a = import('./tla-cycle-a.mjs');
const b = import('./tla-cycle-b.mjs');
const again = import('./tla-cycle-a.mjs');
b.then(ns => print('b ready', ns.b()));
print('a ready', (await a).a(), (await a) === (await again));
try { await import('./tla-throw.mjs'); } catch (e) {
    try { await import('./tla-throw.mjs'); } catch (other) { print('same failure', e === other, e.message); }
}

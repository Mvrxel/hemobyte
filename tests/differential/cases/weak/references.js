// Keep every target reachable. Garbage collection, unlike these results, is host-dependent.
const targets = [{}, function() {}, Symbol("private"), Symbol.iterator];
const registry = new FinalizationRegistry(() => { throw Error("live target"); });
const token = {}, symbol = Symbol("token");
function check(f) { try { print(String(f())); } catch (e) { print(e.name); } }
for (const C of [WeakRef, FinalizationRegistry]) {
    print(C.name, C.length, Reflect.ownKeys(C.prototype).map(String).join());
    for (const k of Object.getOwnPropertyNames(C.prototype)) {
        const d = Object.getOwnPropertyDescriptor(C.prototype, k);
        print(k, d.value.length, d.writable, d.enumerable, d.configurable);
    }
}
class Reference extends WeakRef {}
for (const target of targets) {
    const w = new Reference(target);
    print(w instanceof Reference, w.deref() === target, Object.prototype.toString.call(w));
    print(registry.register(target, 1, token), registry.register(target, 2, symbol));
}
print(registry.unregister({}), registry.unregister(token), registry.unregister(token));
print(registry.unregister(symbol), registry.unregister(symbol), Object.prototype.toString.call(registry));
for (const bad of [undefined, null, true, 1, 1n, "x", Symbol.for("public")]) {
    check(() => new WeakRef(bad));
    check(() => registry.register(bad, 7));
    check(() => registry.unregister(bad));
    if (bad !== undefined) check(() => registry.register(targets[0], 7, bad));
}
check(() => new FinalizationRegistry({}));
check(() => WeakRef(targets[0]));
check(() => FinalizationRegistry(() => {}));
check(() => WeakRef.prototype.deref.call(Object.create(WeakRef.prototype)));
check(() => registry.register.call({}, targets[0]));
check(() => registry.unregister.call(new Proxy(registry, {}), token));
print(targets.length);

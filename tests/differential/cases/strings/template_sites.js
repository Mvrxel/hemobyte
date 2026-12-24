function tag(parts) { return parts; }
function make() { return (t, x) => t`a${x}b`; }
const f = make(), a = f(tag, 1), b = make()(tag, 2);
print(a === b, a.raw === b.raw, a === f(x => x, 3));
print(a === tag`a${1}b`, tag`same` === tag`same`, a !== a.raw);
for (const o of [a, a.raw]) {
    print(Array.isArray(o), Object.getPrototypeOf(o) === Array.prototype, Object.isFrozen(o));
    print(Object.keys(o).join(), Object.getOwnPropertyNames(o).join());
    for (const k of Object.getOwnPropertyNames(o)) {
        const d = Object.getOwnPropertyDescriptor(o, k);
        print(k, d.writable, d.enumerable, d.configurable);
    }
    o[0] = "changed";
    print(delete o[1], o.join(), o.length);
    try { o.push(1); } catch (e) { print(e.name); }
}
try { (function () { "use strict"; a.raw = []; })(); } catch (e) { print(e.name); }
print(String.raw(a, "!"), f(tag, 4) === a);

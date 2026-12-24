function check(f) { try { print(f()); } catch (e) { print(e.name); } }
var a = Object.defineProperties({}, { x: { value: -0 }, n: { value: NaN },
    g: { get: undefined, set: undefined }, y: { value: 1, configurable: true } });
var p = new Proxy(a, { get(t, k) { return k === "n" ? 0 / 0 : 0; }, set() { return true; },
    has() { return false; }, deleteProperty() { return true; } });
check(() => p.x); check(() => p.g); check(() => p.n);
check(() => Reflect.set(p, "x", 0)); check(() => Reflect.set(p, "x", -0));
check(() => Reflect.set(p, "g", undefined)); check(() => Reflect.set(p, "n", NaN));
check(() => "x" in p); check(() => delete p.x);
print("y" in p, delete p.y, a.y);
Object.preventExtensions(a);
check(() => "y" in p); check(() => delete p.y);
print("z" in p, delete p.z);
var late = new Proxy({}, { get(t, k) { Object.defineProperty(t, k, { value: 1 }); return 2; } });
check(() => late.locked);
var drop = new Proxy(a, { deleteProperty: Reflect.deleteProperty });
print(delete drop.y, "y" in a);

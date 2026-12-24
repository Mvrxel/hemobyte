var o = {}, log = "", k = { toString() { log += "k"; return "x"; } };
var desc = { __proto__: { get enumerable() { log += "e"; return true; } },
    get value() { log += "v"; return { n: 2 }; }, get writable() { log += "w"; return false; } };
print(Reflect.defineProperty(o, k, desc), log, o.x.n);
var d = Reflect.getOwnPropertyDescriptor(o, "x");
print(d.value === o.x, d.enumerable, d.writable, d.configurable);
print(Reflect.defineProperty(o, "x", { value: o.x }), Reflect.defineProperty(o, "x", { value: 3 }));
print(Reflect.deleteProperty(o, "x"), Reflect.deleteProperty(o, "missing"));
var a = [1, 2, 3], calls = 0;
print(Reflect.set(a, "length", { valueOf() { calls++; return 2; } }), calls, a.length);
Reflect.defineProperty(a, "1", { configurable: false });
print(Reflect.defineProperty(a, "length", { value: 0, writable: false }), a.length, Reflect.set(a, 2, 4));
try { Reflect.defineProperty([], "length", { value: 0.5 }); } catch (e) { print(e.name); }
function fresh(x, y) {}
print(Reflect.getOwnPropertyDescriptor(fresh, "length").value, Reflect.defineProperty(fresh, "prototype", { configurable: true }));

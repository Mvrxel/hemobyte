var seen, base = {
    get x() { "use strict"; return this; },
    set x(v) { "use strict"; seen = this; },
    get fail() { throw "getter"; },
    set fail(v) { throw v; },
    y: 1
};
var t = Object.create(base), r = {};
print(Reflect.get(t, "x") === t, Reflect.get(t, "x", r) === r, Reflect.get(t, "x", undefined) === undefined);
print(Reflect.set(t, "x", 2, null), seen === null, Reflect.set(t, "x", 3), seen === t);
print(Reflect.set(t, "y", 4, r), r.y, t.y, Reflect.set(t, "y", 5, undefined));
print(Reflect.set(t, "y", 6, { set y(v) { throw v; } }));
Reflect.defineProperty(r, "y", { writable: false });
print(Reflect.set(t, "y", 7, r), r.y, Reflect.has(t, "y"), Reflect.getOwnPropertyDescriptor(t, "y"));
try { Reflect.get(t, "fail", 1); } catch (e) { print(e); }
try { Reflect.set(t, "fail", "setter"); } catch (e) { print(e); }

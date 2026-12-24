var t = { n: 3, get who() { "use strict"; return this; }, set v(x) { this.n = x; } };
var p = new Proxy(t, {}), child = Object.create(p);
print(p.who === p, child.who === child, Reflect.get(p, "who", undefined) === undefined);
child.v = 6; p.v = 4;
print(child.n, t.n, p.n, "n" in child, Reflect.set(p, "n", 5, null));
var trace = "", receiver = new Proxy(t, {
    set() { throw "unexpected set"; },
    getOwnPropertyDescriptor(a, k) { trace += "?" + k; return Reflect.getOwnPropertyDescriptor(a, k); },
    defineProperty(a, k, d) { trace += ":" + Object.keys(d).join("/"); return Reflect.defineProperty(a, k, d); }
});
print(Reflect.set({}, "n", 7, receiver), Reflect.set(p, "q", 9, receiver), t.n, t.q, trace);
var seen = 0, other = new Proxy({}, { get(a, k, r) { return r; }, set(a, k, v, r) { seen = r; return 1; } });
print(Reflect.get(other, "z", child) === child, Reflect.set(other, "z", 2, undefined), seen === undefined);

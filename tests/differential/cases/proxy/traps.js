var s = Symbol("s"), log = "", t = { x: 2, 3: 7, [s]: 9 };
var h = {
    get(a, k, r) { log += (this === h && a === t && r === p ? "g" : "!") + (k === s ? "s" : typeof k); return a[k]; },
    set(a, k, v, r) { log += this === h && r === p ? "w" : "!"; a[k] = v + 1; return {}; },
    has(a, k) { log += "h"; return k === s; },
    deleteProperty(a, k) { log += "d"; return delete a[k]; }
};
var p = new Proxy(t, h);
p.x++; p[s] = 4;
print(p.x, p[3], p[s], "x" in p, Reflect.has(p, s), delete p[3], t[3], log);
h.get = null; h.has = undefined; h.set = () => 0; h.deleteProperty = () => false;
print(p.x, "x" in p, Reflect.set(p, "x", 9), p.x = 8, t.x, delete p.x, Reflect.deleteProperty(p, "x"));
function strict(f) { try { f(); } catch (e) { print(e.name); } }
strict(function () { "use strict"; p.x = 0; });
strict(function () { "use strict"; delete p.x; });
h.get = 17; strict(() => p.x);
Object.defineProperty(h, "get", { get() { throw "lookup"; } });
try { p.x; } catch (e) { print(e); }

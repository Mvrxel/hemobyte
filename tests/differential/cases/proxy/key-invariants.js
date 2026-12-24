var s = Symbol(), t = Object.defineProperty({ x: 2 }, s, { value: 1 });
function probe(keys) {
    try { print(Object.getOwnPropertyNames(new Proxy(t, { ownKeys() { return keys; } })).join()); }
    catch (e) { print(e.name || e); }
}
probe(null); probe("x"); probe([1, s]); probe([s, s]); probe(["x", "x", s]); probe(["x"]);
probe({ 0: s, 1: s, get 2() { throw "late"; }, length: 3 });
probe(["v", s]); probe([s]); Object.preventExtensions(t);
probe([s]); probe([s, "x", "v"]); probe([s, "x"]);
var pair = Proxy.revocable({}, { ownKeys() { pair.revoke(); return []; } });
try { Reflect.ownKeys(pair.proxy); } catch (e) { print(e.name); }
var raw = { a: 1, b: 2 }, p = new Proxy(raw, { get(t, k) { if (k === "a") delete t.b; return t[k]; } });
print(Object.keys(Object.assign({}, p)).join());

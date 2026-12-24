function probe(target) {
    const p = new Proxy(target, { get: Reflect.get, defineProperty: Reflect.defineProperty });
    p.x = 6;
    print(Object.prototype.toString.call(p), p.x, target.x, delete p.x, "x" in target);
}
for (const obj of [new Map(), new Set(), /x/, new Date(0), new Error("e"), Promise.resolve(),
    new ArrayBuffer(3), [][Symbol.iterator](), Object(1), Object(true), Object(2n), Object(Symbol())]) probe(obj);
const str = new Proxy(Object("abc"), {});
print(Object.keys(str).join(), str[1], Reflect.set(str, 1, "x"), Reflect.deleteProperty(str, 1));
function mapped(x) { const p = new Proxy(arguments, {}); p[0] += 4; print(x, p[0], p.length); }
mapped(5);
const m = new Map([[1, "one"]]);
try { print(new Proxy(m, {}).size); } catch (e) { print(e.name); }
print(new Proxy(m, { get(t, k) { return Reflect.get(t, k, t); } }).size);

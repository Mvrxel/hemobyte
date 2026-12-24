// One instruction stores into, or defines a field of, objects of many shapes. Every store runs several times first.
const show = (name, f) => { let r; try { r = f(); } catch (e) { r = e instanceof Error ? e.name + ": " + e.message : e; } print(name, typeof r === "string" ? r : JSON.stringify(r)); };
const keys = o => Reflect.ownKeys(o).map(k => { const d = Object.getOwnPropertyDescriptor(o, k); return String(k) + (d.get || d.set ? "accessor" : JSON.stringify(d.value)) + +!!d.writable + +d.enumerable + +d.configurable; }).join();
class Base { constructor(x) { this.x = x; this.y = x + 1; } }
class One extends Base { constructor(x) { super(x); this.z = 1; } } class Two extends Base { z = 2; } class Three extends Base { constructor(x) { super(x); this.x += 10; } }
const kinds = [Base, One, Two, Three], build = () => kinds.map(K => keys(new K(1))).join(" | "), sloppy = Function("o", "v", "o.x = v; return o");
const store = (o, v) => { "use strict"; o.x = v; return o; }, again = f => { let r; for (let i = 0; i < 4; i++) r = f(); return r; };

show("subclasses", () => again(build));
const log = [];
Object.defineProperty(Base.prototype, "x", { set(v) { log.push("set " + v); }, configurable: true }); show("setter on Base", () => [again(build), log.splice(0).join()]);
Object.defineProperty(Base.prototype, "x", { value: 0, writable: false, configurable: true }); show("read-only on Base", () => again(build));
delete Base.prototype.x; show("gone", () => again(build));
Object.defineProperty(Two.prototype, "y", { set(v) { log.push("two " + v); }, configurable: true }); show("setter on Two", () => [again(build), log.splice(0).join()]); delete Two.prototype.y;
Object.setPrototypeOf(One.prototype, { __proto__: Base.prototype, set x(v) { log.push("between " + v); } }); show("new parent", () => [again(build), log.splice(0).join()]); Object.setPrototypeOf(One.prototype, Base.prototype);

const make = () => [{}, { x: 0 }, { a: 0 }, { a: 0, x: 0 }, new One(5), Object.create({ x: "inherited" }), [], [1, 2], Object.assign([1], { x: 0 }), () => 1, Object.assign(Object.create(null), { x: 0 }), new Proxy({}, {})];
for (const f of [store, sloppy]) {
    show("existing", () => again(() => make().map((o, i) => f(o, i).x)));
    show("refused", () => again(() => [Object.freeze({ x: 0 }), Object.preventExtensions({}), Object.seal({ x: 0 }), Object.defineProperty({}, "x", { value: 0 }), Object.defineProperty({}, "x", { get: () => "got" }), Object.create(Object.freeze({ x: 0 })), "text", 5, new Proxy({}, { set: () => false })].map(o => { try { return String(f(o, "new").x); } catch (e) { return e.name; } })));
    const same = make(); same.forEach(o => f(o, 1)); same.forEach(Object.freeze); show("frozen later", () => same.map(o => { try { return f(o, 2).x; } catch (e) { return e.name; } }));
    const large = make().slice(0, 4); large.forEach((o, i) => { for (let n = 0; n < 100; n++) o["p" + n] = n; if (i) delete o.p50; }); show("large", () => again(() => large.map(o => { delete o.x; f(o, "back"); return Object.keys(o).length + o.x; })));
    show("large twice", () => large.map(o => { delete o.x; for (let i = 0; i < 4; i++) f(o, i); return [o.x, Object.keys(o).length, Object.values(o).pop()]; }));
}
const list = [1, 2, 3], other = { length: 1 }; const resize = (o, n) => { o.length = n; return o; }; show("length", () => again(() => [resize([1, 2, 3], 1), resize({ length: 9 }, 2), resize([1], 3).length, resize({}, 4)]));

// Literals define. They never meet a setter, and stores next to them still do
const literal = v => ({ x: v, y: v, "z w": v, 5: v, x2: { x: v } }), twice = v => ({ x: 1, x: v, y: 0 }), accessor = v => ({ get x() { return "get"; }, x: v, set y(q) {}, y: v }), hidden = v => ({ x: v, get x() { return "won"; } });
const named = v => ({ f() { return super.x; }, g: () => 1, ["x" + v]: v, x: v, __proto__: null }), spread = v => ({ ...{ x: 0, a: 0 }, x: v, ...{ a: v } }), proto = v => ({ __proto__: { set x(q) { log.push("literal setter"); } }, x: v });
const literals = () => again(() => [literal, twice, accessor, hidden, named, spread, proto].map(f => keys(f(3)))).join(" | ") + log.splice(0).join();
show("literals", literals);
Object.defineProperty(Object.prototype, "x", { set(v) { log.push("root " + v); }, configurable: true });
show("literals with a setter", literals); show("store with a setter", () => [again(() => [store({}, 1), store({ a: 1 }, 2)]), log.splice(0).join(), again(() => { const o = { y: 1 }; o.x = 3; return keys(o) + keys({ y: 1, x: 3 }); }), log.splice(0).join()]);
delete Object.prototype.x; show("literals again", literals); show("store again", () => again(() => [store({}, 1), store({ a: 1 }, 2)]));
{ const o = literal(1), p = literal(2); Object.freeze(o); show("frozen literal", () => { try { store(o, 9); } catch (e) { return [e.name, o.x, store(p, 9).x, literal(4)]; } }); }

// prototype is read for every new
function F() { this.made = 1; } const first = F.prototype, second = { second: true }; const news = () => again(() => { const o = new F; return Object.getPrototypeOf(o) === first ? "first" : Object.getPrototypeOf(o) === second ? "second" : Object.getPrototypeOf(o) === Object.prototype ? "Object" : "other"; });
show("first", news); F.prototype = second; show("second", news); F.prototype = 5; show("number", news); F.prototype = first; F.extra = 1; show("extra", news); delete F.extra; show("deleted", news);
const via = (C, N) => Object.getPrototypeOf(Reflect.construct(C, [], N)); let reads = 0;
const watched = new Proxy(F, { get(t, k) { reads++; return k === "prototype" ? second : t[k]; } }), bound = F.bind(null);
show("new.target", () => again(() => [via(F, One) === One.prototype, via(One, F) === first, via(F, watched) === second, via(Array, Two) === Two.prototype, via(F, bound) === Object.prototype, via(bound, bound) === first, Object.getPrototypeOf(new watched) === second]).concat(reads));
Object.defineProperty(bound, "prototype", { get() { reads++; return second; } }); show("getter", () => again(() => [via(F, bound) === second, via(One, bound) === second]).concat(reads));
show("not a constructor", () => again(() => [() => 1, { m() {} }.m, async function () {}].map(f => { try { return typeof new f; } catch (e) { return e.name; } })));
{ let s = 0; for (let n = 0; n < 40; n++) { const all = []; for (let i = 0; i < 300; i++) { const o = new kinds[i % 4](i); o["k" + i % 20] = n; all.push(o, { x: i, ["c" + n]: i }); } for (const o of all) s += o.x; } print(s); }

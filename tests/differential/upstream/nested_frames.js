// Constructors, super() and getters inside each other, with errors, handlers and limits at every level
const show = (name, f) => { let r; try { r = f(); } catch (e) { r = e instanceof Error ? e.name + ": " + e.message : "threw " + String(e); } print(name, JSON.stringify(r)); };
const again = f => { let r; for (let i = 0; i < 4; i++) r = f(); return r; }, log = [];
class A { constructor(...a) { log.push("A", new.target.name, a.length); this.a = a; } get size() { return this.a.length; } get deep() { return this.size + new A(1, 2).size; } get self() { return this; } }
class B extends A { constructor(x, y) { log.push("B"); super(x, y, x); this.b = this.size; } get size() { return super.size * 10; } }
class C extends B { } class D extends A { constructor(r) { const v = super(r); this.same = v === this; if (r) return r; } }
class E extends A { constructor(r) { super(); return r; } } class N extends A { constructor() { } } class T extends A { constructor() { super(); super(); } } class L extends A { constructor() { const f = () => super(7); f(); this.late = this.a[0]; } }
show("plain", () => again(() => [new A().size, new B(1, 2).size, new C(3, 4).b, new C(...[5, 6, 7]).a, new A(...Array(300).fill(1)).size])); show("order", () => log.splice(0).length);
show("results", () => again(() => [new D().same, new D([9]), new D(new Map).constructor.name, new L().late, new (class { constructor() { return 5; } }), new (function () { this.x = 1; return { y: 2 }; }), new (function () { this.x = 1; return "text"; })]));
for (const v of [1, null, "s", undefined, {}]) show("derived result " + typeof v, () => new E(v));
show("no super", () => new N); show("super twice", () => new T); show("without new", () => A()); show("not a constructor", () => new (() => 1)); show("bound", () => again(() => new (B.bind(null, 1))(2).a));
show("getters", () => again(() => [new A(1).deep, new B(1).deep, new A(1).self.self.self.size, new A(1).self.deep]));

const fails = n => class { constructor(x) { if (x === n) throw new RangeError("ctor " + x); this.x = x; } get bad() { throw new TypeError("getter " + this.x); } get caught() { try { return this.bad; } catch (e) { return e.message; } finally { log.push("finally"); } } };
const F = fails(3), G = class extends F { constructor(x) { try { super(x); } catch (e) { super(0); this.saved = e.message; } } };
show("caught inside", () => [again(() => [new G(3), new G(4)]), new F(1).caught, log.splice(0)]);
show("caught outside", () => { const r = []; for (let i = 1; i < 6; i++) try { r.push(new F(i).x); try { new F(i).bad; } catch (e) { r.push(e.message); } } catch (e) { r.push(e.message); } return r; });
const place = e => e.stack.split("\n").filter(l => l && !l.includes("(native)")).map(l => l.trim().replace("at get ", "at ").replace(/\(.*\/([^/]*)\)/, "($1)"));
show("stack", () => { class S { constructor() { this.e = new Error("x"); } get where() { return new S().e; } } class U extends S { constructor() { super(); } } return [place(new U().e), place(new S().where)]; });

const O = { get accessor() { return arguments.length + (this === O) + typeof this; }, get args() { return [...arguments].length; }, get gen() { return [...(function* (o) { yield o.n; yield new A(1).size; })(this)]; }, n: 5, get rec() { return --this.n > 0 ? this.rec + 1 : (this.n = 5, 0); } };
show("object getters", () => again(() => [O.accessor, O.args, O.gen, O.rec, O.n]));
const late = { get v() { Object.defineProperty(this, "v", { value: "settled", configurable: true }); return "first"; } }; show("replaces itself", () => { const read = () => late.v; const r = [read(), read(), read()]; Object.defineProperty(late, "v", { get: () => "arrow", configurable: true }); r.push(read(), read()); delete late.v; r.push(read()); return r.map(String); });
const inherit = Object.create({ get p() { return Object.keys(this).join(); } }, { own: { value: 1, enumerable: true } }), read = o => o.p, over = Object.create(inherit, { p: { get() { return "nearer"; } } });
show("inherited", () => again(() => [inherit, over, Object.create(over), { p: 1 }].map(read))); Object.defineProperty(Object.getPrototypeOf(inherit), "p", { get: undefined }); show("no getter", () => again(() => read(inherit)));
const far = { get q() { return "far"; } }, mid = Object.create(far), near = Object.create(mid), q = o => o.q, reads = () => again(() => [q(near), q(mid)]);
show("far", reads); Object.defineProperty(mid, "q", { value: "mid", configurable: true }); show("mid", reads); delete mid.q; show("far again", reads);
Object.defineProperty(far, "q", { value: "data", configurable: true }); show("data", reads); Object.defineProperty(far, "q", { get() { return "getter"; }, configurable: true }); show("getter again", reads); delete far.q; show("gone", reads);
class Len { get length() { return "len"; } static get prototype2() { return 1; } } const len = o => o.length; show("length", () => again(() => [new Len, [1, 2], "abc", new Uint8Array(3), Object.create({ get length() { return 9; } })].map(len)));
show("sloppy this", () => { Object.defineProperty(Number.prototype, "me", { get: Function("return typeof this"), configurable: true }); Object.defineProperty(String.prototype, "me", { get() { "use strict"; return typeof this; }, configurable: true }); return again(() => [(5).me, "s".me, new Number(1).me]); });
show("deep new", () => { let depth = 0; class R { constructor() { depth++; this.next = new R; } } try { new R; } catch (e) { return [e.name, e.message, depth > 100]; } });
show("deep super", () => { let K = A; for (let i = 0; i < 60; i++) K = class extends K { constructor(...a) { super(...a, i); } }; return new K().a.length; });
show("deep getter", () => { let n = 0; const o = { get x() { n++; return this.x; } }; try { o.x; } catch (e) { return [e.name, e.message, n > 100]; } });
{ let s = 0; for (let i = 0; i < 20000; i++) { const b = new B(i, { i }); s += b.b + b.size + b.a[1].i + new C(b).deep; } print(s); }

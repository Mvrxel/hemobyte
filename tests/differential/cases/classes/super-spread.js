// super(...args) in every place it can appear, and patterns that assign to super properties.
class A { constructor(...list) { this.list = list; this.target = new.target.name; this.n = arguments.length; } }
const show = (o) => print(JSON.stringify(o));
const log = [], iter = (n) => ({ [Symbol.iterator]() { log.push("open"); let i = 0; return { next() { log.push("next" + i); return { value: i, done: i++ >= n }; }, return() { log.push("return"); return {}; } }; } });
class B extends A { constructor(...args) { super(...args); this.b = 1; } }
show(new B()); show(new B(1, 2, 3));
class C extends A { constructor(a) { super(0, ...a, ...iter(2), "z"); } }
show(new C("xy")); print(log.splice(0).join());
class D extends B {} show(new D(...[7, 8]));
class E extends A { constructor(...args) { const init = () => super(...args, args.length); init(); } }
show(new E(4, 5));
class F extends Array { constructor(...args) { super(...args); } }
{ const f = new F(3, 4, 5); print(f.length, f instanceof F, f.join()); }
class G extends A { constructor() { super(...arguments); } } show(new G(1, 2));
class H extends A { constructor() { try { super(...1); } catch (e) { print(e.name); super("ok"); } } } show(new H());
class I extends A { constructor() { super(...iter(1)); try { super(...iter(1)); } catch (e) { print(e.name, log.splice(0).join()); } } } show(new I());
class J extends A { constructor() { super(...{ [Symbol.iterator]() { return { next() { throw new RangeError("step"); } }; } }); } }
try { new J(); } catch (e) { print(e.name, e.message); }
class K { constructor({ a }, [b], ...[c]) { this.v = [a, b, c]; } } class L extends K { constructor(...x) { super(...x); } } show(new L({ a: 1 }, [2], 3));
{ function P(...x) { this.x = x; } class Q extends P { constructor(x) { super(...x); } } show(new Q([1, 2])); show(Reflect.construct(Q, [[3]], A).constructor === A); }
{ class R extends null { constructor() { try { super(...iter(1)); } catch (e) { print(e.name, log.splice(0).join()); } return {}; } } new R(); }
// Pattern targets on super, and super methods called with spread.
class M { set x(v) { this.sx = v; } sum(...n) { return this.k + n.reduce((a, b) => a + b, 0); } }
class N extends M { constructor() { super(); this.k = 100; } go(k) { [super.x, super[k] = 5] = [1]; ({ a: super["z" + k], ...super.rest } = { a: 6, r: 7 }); return super.sum(...[1, 2], ...iter(3)); } }
{ const n = new N(); print(n.go("y"), JSON.stringify(n), log.splice(0).join()); }

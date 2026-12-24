// Instructions that meet objects of several shapes. Each reads every object several times before something changes.
const x = o => o.x, size = o => o.length, inherited = o => o.inherited, late = o => o.late;
const base = { inherited: "base", set later(v) {} }, other = Object.create(base, { other: { value: 1 } });
class A { constructor() { this.a = 1; this.x = "A"; } get y() { return "getter " + this.x; } m() { return "A.m " + this.x; } }
class B extends A { constructor() { super(); this.b = 2; } m() { return "B.m, " + super.m(); } }
class C extends A { x = "field"; get y() { return "C " + super.y; } }
const make = () => [{ x: 1 }, { a: 0, x: 2 }, { b: 0, c: 0, x: 3 }, new A, new B, new C, Object.create(base), Object.create(other), [1, 2], Object.assign([1, 2, 3], { x: "array" }), "str", 5, () => 1, { length: "own" }, Object.assign(Object.create(null), { x: "bare", length: 7 })];
let all = make();
const each = f => { let r; for (let i = 0; i < 4; i++) r = all.map(f); return r.map(v => typeof v === "function" ? "function" : String(v)).join(); };
print(each(x)); print(each(size)); print(each(inherited)); print(each(late)); print(each(o => o.y)); print(each(o => o.m?.()));

base.inherited = "changed"; print(each(inherited));
other.inherited = "nearer"; print(each(inherited));
delete other.inherited; print(each(inherited));
base.late = "now there"; print(each(late));
Object.prototype.late = "everywhere"; print(each(late));
delete Object.prototype.late; delete base.late; print(each(late));
Object.setPrototypeOf(other, { inherited: "new parent" }); print(each(inherited));
Object.defineProperty(A.prototype, "m", { value: () => "replaced" }); print(each(o => o.m?.()));
Object.defineProperty(base, "inherited", { get() { return "accessor " + (this === all[6]); } }); print(each(inherited));

// The objects themselves change
all[0].x = "stored"; all[1].x = undefined; delete all[2].x; all[3].extra = 1; print(each(x));
Object.defineProperty(all[4], "x", { get() { return "own getter"; } }); print(each(x));
Object.defineProperty(all[5], "x", { value: "read-only" }); Object.freeze(all[0]); print(each(x));
all[7].x = "added"; print(each(x)); delete all[7].x; print(each(x));
for (let i = 0; i < 200; i++) all[2]["p" + i] = i;
all[2].x = "large"; print(each(x)); delete all[2].p5; print(each(x)); delete all[2].x; print(each(x)); all[2].x = "again"; print(each(x));

// Hundreds of names on the same few shapes, read through one function per name
const names = Array.from({ length: 300 }, (_, i) => "n" + i), first = {}, second = { extra: 0 }, readers = names.map(n => new Function("o", "return o." + n));
names.forEach((n, i) => { first[n] = i; second[n] = -i; });
const few = [{ p: 1, q: 2, r: 3, s: 4, t: 5, u: 6, v: 7, w: 8 }, { z: 0, w: "a", v: "b", u: "c", t: "d", s: "e", r: "f", q: "g", p: "h" }], letters = "pqrstuvw".split("").map(n => new Function("o", "return o." + n));
for (let n = 0; n < 6; n++) { for (const [i, f] of readers.entries()) if (f(first) !== i || f(second) !== -i) throw new Error("wrong name " + i); if (letters.map(f => few.map(f).join("")).join() !== "1h,2g,3f,4e,5d,6c,7b,8a") throw new Error("wrong letter"); }

// More shapes than anything remembers, and new objects after the old ones are gone
const many = Array.from({ length: 600 }, (_, i) => ({ ["k" + i]: i, x: i, length: -i }));
let sum = 0; for (let n = 0; n < 5; n++) for (const o of many) sum += o.x + x(o) + size(o);
print(sum);
for (let n = 0; n < 30; n++) { all = make(); each(x); const gone = Array.from({ length: 2000 }, (_, i) => ({ ["g" + n + i % 50]: 0, x: i })); for (const o of gone) if (x(o) !== o.x) throw new Error("wrong slot"); }
print(each(x));
for (const o of [null, undefined]) try { [{ x: 1 }, { y: 1, x: 2 }, o].map(x); } catch (e) { print(e.name, e.message); }

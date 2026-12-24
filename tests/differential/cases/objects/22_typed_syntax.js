// Spread, destructuring, class fields, super and for-in reach typed array elements like any other access.
const kind = f => { try { return f(); } catch (e) { return e.name; } };
const keys = o => { const out = []; for (const k in o) out.push(typeof k + ":" + k); return out.join(); };
const b = new ArrayBuffer(4, { maxByteLength: 8 });
const ta = new Uint8Array(b); ta[0] = 1; ta[1] = 2; ta.extra = 3;
print(JSON.stringify({ ...ta }), [...ta].join());
const { 0: first, 9: gone = "default", "-0": minus = "none", ...rest } = ta;
print(first, gone, minus, JSON.stringify(rest));
[ta[2], ta[9]] = [300, 5]; print(ta.join(), 9 in ta);
({ a: ta[3], b: ta["1.5"] } = { a: "7", b: { valueOf() { b.resize(2); return 1; } } }); print(ta.length, ta["1.5"]);

class Base { constructor(o) { return o; } }
class Good extends Base { 0 = 9; "x" = 1; } print(new Good(ta) === ta, ta[0], ta.x);
class Out extends Base { 5 = 9; } print(kind(() => new Out(ta)), 5 in ta);
class Minus extends Base { "-0" = 9; } print(kind(() => new Minus(ta)));
class Grow extends Base { 3 = { valueOf() { b.resize(8); return 9; } }; } print(kind(() => new Grow(ta)), ta.length);
class Shrink extends Base { 1 = { valueOf() { b.resize(1); return 9; } }; } print(new Shrink(ta) === ta, ta.join());
b.resize(3);
class Mine extends Uint8Array { put(k, v) { super[k] = v; return this[k]; } up(k) { return super[k]; } }
const m = new Mine(2); print(m.put(0, 257), kind(() => m.put(5, 1)), kind(() => m.put("1.5", 1)), m.up(0), m[0]);

print(keys(ta), keys(new Uint8Array(0)), keys(new Float64Array(2)));
const plain = new Uint8Array(b); print(keys(plain), keys(Object.create(plain)));
let seen = []; for (const k in plain) { seen.push(k); if (k === "0") b.resize(2); } print(seen.join());
seen = []; for (const k in plain) { seen.push(k); if (k === "0") b.resize(6); } print(seen.join());
seen = []; for (const k in ta) { seen.push(k); if (k === "0") { b.resize(1); delete ta.extra; } } print(seen.join());
b.resize(2);
const named = Object.setPrototypeOf(new Uint8Array(b), { 0: 0, 1: 0, other: 0 }); print(keys(named));
const child = Object.create(named, { 1: { value: 0 }, own: { value: 0, enumerable: true } }); print(keys(child));

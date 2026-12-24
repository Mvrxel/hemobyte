// Error texts for typed array indexes, and the name NaN, which quickjs-ng takes for an ordinary one. Needs Reflect.
function e(n, f) { try { print(n, "ok", f()); } catch (x) { print(n, x.name + ": " + x.message); } }
const t = new Uint8Array(3), rab = new ArrayBuffer(4, { maxByteLength: 8 }), r = new Uint8Array(rab), rf = new Uint8Array(rab, 0, 2);
{ const ks = [3, "-0", "1.5", "NaN", "Infinity", "-Infinity", "-1", "4294967296", "1e21", "1e+21", 2147483648]; for (let i = 0; i < ks.length; i++) { const k = ks[i]; e("define " + k, () => Object.defineProperty(t, k, { value: 1 }) === t); } }
e("flags", () => Object.defineProperty(t, 0, { value: 1, writable: false }));
e("config", () => Object.defineProperty(t, 0, { configurable: false }));
e("accessor", () => Object.defineProperty(t, 0, { get() {} }));
e("enumerable", () => Object.defineProperty(t, 0, { enumerable: false }));
e("oob before flags", () => Object.defineProperty(t, 9, { get() {} }));
e("value", () => Object.defineProperty(t, 0, { value: 300 })[0]);
e("freeze", () => Object.freeze(t)); e("ext", () => Object.isExtensible(t)); e("seal", () => Object.seal(new Uint8Array(1)));
e("freeze empty", () => Object.isFrozen(Object.freeze(new Uint8Array(0))));
e("pe resizable", () => Object.preventExtensions(r)); e("pe fixed on resizable", () => Object.preventExtensions(rf));
e("seal resizable", () => Object.seal(r)); e("freeze resizable", () => Object.freeze(r));
e("reflect pe", () => Reflect.preventExtensions(r)); e("ext r", () => Object.isExtensible(r));
e("delete", () => (function () { "use strict"; return delete new Uint8Array(3)[0]; })()); e("delete oob", () => (function () { "use strict"; return delete t[7]; })());
e("proto pe", () => { const x = new Uint8Array(1); Object.preventExtensions(x); x[0] = 5; x[4] = 1; return x[0] + "," + x[4]; });
e("new prop", () => (function () { "use strict"; const x = Object.preventExtensions(new Uint8Array(1)); x.foo = 1; })());
e("receiver", () => Reflect.set({}, 0, 7, t) + "," + t[0] + "," + Reflect.set({}, 9, 7, t));
e("bigint", () => { new BigInt64Array(1)[0] = 1; }); e("number", () => { t[0] = 1n; }); e("oob convert", () => { t[9] = Symbol(); }); e("oob name", () => { t["1.5"] = 1n; });
e("proto oob converts", () => { const c = Object.create(t); c[9] = Symbol(); return Object.keys(c).length + "," + (9 in c); });
e("proto in range", () => { const c = Object.create(t); c[1] = "x"; return Object.keys(c).join() + "," + t[1] + "," + c[1]; });
e("primitive receiver", () => (function () { "use strict"; const p = Object.getPrototypeOf(Number.prototype); Object.setPrototypeOf(Number.prototype, t); try { (5)[9] = 1; (5)[1] = 1; } finally { Object.setPrototypeOf(Number.prototype, p); } })());
const P = Object.setPrototypeOf({ NaN: "proto" }, Uint8Array.prototype), n = Object.setPrototypeOf(new Uint8Array(1), P);
n.NaN = 1; print("NaN", n.NaN, "NaN" in n, Object.keys(n).join(), Object.hasOwn(n, "NaN"), Object.create(n).NaN);

// Class fields define, and an assignment through super gives the receiver a new property.
class Base { constructor(o) { return o; } }
for (const C of [class extends Base { 5 = 9; }, class extends Base { "-0" = 9; }, class extends Base { "1.5" = 9; }]) {
  try { new C(new Uint8Array(2)); print("stored"); } catch (e) { print(e.name + ": " + e.message); }
}
class Mine extends Uint8Array { put(k) { super[k] = 1; } }
for (const k of [5, "1.5", "-0"]) { try { new Mine(2).put(k); print("stored"); } catch (e) { print(e.name + ": " + e.message); } }
for (const o of [{}, new Uint8Array(1), Object.create(new Uint8Array(1)), {}]) { o.NaN = 1; print(o.NaN, Object.keys(o).join()); }
// for-in: an inherited index that is out of range is listed, and a key added during the loop hides the prototype's.
const named = Object.setPrototypeOf(new Uint8Array(2), { 0: 0, 7: 0, late: 0, other: 0 });
const seen = []; for (const k in named) { seen.push(k); named.late = 1; } print(seen.join());

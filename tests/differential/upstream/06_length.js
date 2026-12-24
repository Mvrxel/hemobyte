// Array length is a checked property. Needs: Object.defineProperty, accessors, try.
function is(name, got, want) { got = String(got); print(got === want ? "ok " + name + ": " + got : "SPEC " + name + ": got " + got + ", want " + want); }
function err(f) { try { return "no error " + f(); } catch (e) { return e.name; } }
const def = Object.defineProperty;
const a = [1, 2, 3, 4, 5];
def(a, 2, { configurable: false });
is("shrink stops at a fixed element", [Reflect.set(a, "length", 0), a.length, a], "false,3,1,2,3");
is("strict shrink", err(() => { "use strict"; a.length = 1; }), "TypeError");
const s = [];
s[1000] = 1; s[5] = 1; def(s, 7, { value: 1 }); s[900] = 1;
is("sparse shrink stops too", [Reflect.set(s, "length", 2), s.length, Object.keys(s)], "false,8,5");
const c = [1, 2, 3];
def(c, 1, { configurable: false });
is("shrink and lock", [Reflect.defineProperty(c, "length", { value: 0, writable: false }), c.length, Object.getOwnPropertyDescriptor(c, "length").writable], "false,2,false");

for (const bad of [-1, 1.5, NaN, 4294967296, "x", undefined, {}]) is("bad length " + String(bad), err(() => { [].length = bad; }), "RangeError");
for (const good of ["3", 3.0, true, null, [2], -0]) is("coerced length " + String(good), (x => (x.length = good, x.length))([1]), String(Number(good)));
is("constructor", [err(() => new Array(-1)), new Array("3").length, err(() => new Array(1.5)), new Array(4294967295).length], "RangeError,1,RangeError,4294967295");

let n = 0;
const counted = [1, 2, 3];
counted.length = { valueOf() { n++; return 1; } };
is("converted twice", [n, counted.length], "2,1");
const hostile = [1, 2, 3];
is("locked while converting", err(() => { "use strict"; hostile.length = { valueOf() { def(hostile, "length", { writable: false }); return 0; } }; }), "TypeError");
is("nothing was removed", hostile, "1,2,3");

const r = def([1, 2, 3], "length", { writable: false });
is("read-only length, inside", [(r[1] = 9), r], "9,1,9,3");
is("read-only length, append", [(r[3] = 4), r.length, 3 in r, Reflect.defineProperty(r, 3, { value: 1 })], "4,3,false,false");
is("read-only length, push", [err(() => r.push(4)), r.length, 3 in r], "TypeError,3,false");
is("read-only length, pop", [err(() => r.pop()), r.length, 2 in r], "TypeError,3,false");
is("read-only length, refill below it", [(r[2] = 7), r], "7,1,9,7");
is("same length allowed", Reflect.defineProperty(r, "length", { value: 3 }), "true");
is("check order", err(() => { "use strict"; r.length = -1; }), "TypeError");
is("define checks the range first", err(() => def(r, "length", { value: -1 })), "RangeError");
is("length is not configurable", [err(() => def([], "length", { get() {} })), err(() => def([], "length", { enumerable: true })), delete [].length], "TypeError,TypeError,false");

const fz = Object.freeze([1, 2]);
is("frozen", ["push", "pop", "shift", "reverse", "sort"].map(m => err(() => fz[m](0))) + ";" + fz, "TypeError,TypeError,TypeError,TypeError,TypeError;1,2");
const pe = Object.preventExtensions([1, 2]);
is("not extensible", [err(() => pe.push(3)), pe.length, (pe[2] = 3), 2 in pe, (pe[0] = 7), pe.pop(), pe.length, (pe[1] = 5), 1 in pe], "TypeError,2,3,false,7,2,1,5,false");
const sealed = Object.seal([1, 2]);
is("sealed", [(sealed[0] = 5), delete sealed[1], err(() => sealed.pop()), sealed], "5,false,TypeError,5,2");

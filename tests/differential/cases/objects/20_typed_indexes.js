// Numeric names of typed arrays: reads, writes, in, delete, descriptors, keys and lost bytes.
// Needs: typed arrays, resizable ArrayBuffer, Object.*, array map and join. No for-of, destructuring, classes or Reflect.
function show(name, ...v) { print(name + ": " + v.map(String).join()); }
function err(f) { try { return "no error " + String(f()); } catch (e) { return e.name; } }
function flags(o, k) { const d = Object.getOwnPropertyDescriptor(o, k); return d ? String(d.value) + (d.writable ? "w" : "-") + (d.enumerable ? "e" : "-") + (d.configurable ? "c" : "-") : "none"; }
const strange = ["-0", "-1", "1.5", "3", "4294967294", "4294967296", "1e+21", "Infinity", "-Infinity"], ordinary = ["01", "+1", "1.0", "1e21", " 1", "", "0x1", "-", "infinity", "Nan", "--1", ".5", "1e3"];

// The prototype offers every name. Only an ordinary one may be found there.
const P = Object.create(Uint8Array.prototype); for (let i = 0; i < strange.length; i++) P[strange[i]] = "proto"; for (let i = 0; i < ordinary.length; i++) P[ordinary[i]] = "proto"; P[1] = "proto";
const t = Object.setPrototypeOf(new Uint8Array([7, 8, 9]), P);
show("elements", t[0], t["1"], t[2], t[3]);
show("numeric names stay here", strange.map(k => t[k]), strange.map(k => k in t));
show("other names go on", ordinary.map(k => t[k]), ordinary.map(k => k in t));
show("own", [0, 2, 3].concat(strange).map(k => Object.hasOwn(t, k)));
const kid = Object.create(t); show("through an inheriting object", kid[0], kid[3], kid["-0"], kid.Infinity, kid["01"], 2 in kid, 3 in kid, "Infinity" in kid);

show("write", (t[0] = 300, t[0]), (t["1"] = -1, t[1]), (t[2] = "4", t[2]), t[2] = 1000);
show("writes out of range vanish", strange.map(k => (t[k] = 1, t[k])), Object.keys(t).length, Object.getOwnPropertyNames(t).length);
show("strict ones too", err(() => { "use strict"; t[3] = 1; t["-0"] = 1; t[1.5] = 1; }));
show("ordinary names are properties", ordinary.map(k => (t[k] = k + "!", t[k] === k + "!" && Object.hasOwn(t, k))), Object.keys(t).length);
let log = ""; const value = n => ({ valueOf() { log += n + ";"; return n; } });
t[0] = value(1); t[9] = value(2); t["-0"] = value(3); t["1.5"] = value(4); t["01"] = value(5); kid[1] = value(6); kid[9] = value(7); show("which writes convert", log, t[0]);
show("a write through an inheriting object", typeof kid[1], Object.keys(kid), t[1], 9 in kid);
show("wrong type", err(() => { t[0] = 1n; }), err(() => { t[9] = 1n; }), err(() => { t["1.5"] = Symbol(); }), err(() => { new BigInt64Array(1)[0] = 1; }), err(() => { new BigInt64Array(1)[5] = 1; }), t[0]);
const x = new Uint8Array(2); x.Infinity = 1; x[0]++; x[0] += 5; x[1]--; x[7]++; show("compound", x[0], x[1], x[7], x.Infinity, Object.keys(x));

const d = new Uint8Array([1, 2, 3]);
show("descriptor", flags(d, 0), flags(d, "2"), flags(d, 3), strange.map(k => flags(d, k)));
show("define", Object.defineProperty(d, 0, { value: 257 })[0], Object.defineProperty(d, 1, { value: "9", writable: true, enumerable: true, configurable: true })[1], Object.defineProperty(d, 2, {})[2]);
show("refused attributes", [{ writable: false }, { enumerable: false }, { configurable: false }, { value: 5, writable: false }, { get() {} }, { set() {} }].map(x => err(() => Object.defineProperty(d, 0, x))), d[0]);
log = ""; show("refused before converting", err(() => Object.defineProperty(d, 9, { value: value(1) })), err(() => Object.defineProperty(d, 0, { value: value(2), writable: false })), log);
show("define anywhere else", ["-0", "-1", "1.5", "3", "4294967296", "Infinity"].map(k => err(() => Object.defineProperty(d, k, { value: 1 }))), err(() => Object.defineProperty(d, "01", { value: 1 }) === d), d["01"]);
show("delete", err(() => { "use strict"; delete d[0]; }), delete d[0], d[0], err(() => { "use strict"; return delete d[3] && delete d["-0"] && delete d["1.5"]; }), delete d["01"], d["01"]);

const k = new Int16Array(3), s = Symbol("s"); k.b = 1; k[s] = 2; k.a = 3; k["01"] = 4;
show("keys", Object.keys(k), Object.getOwnPropertyNames(k), Object.getOwnPropertySymbols(k).length, Object.values(new Int8Array([5, 6])), Object.entries(new Int8Array([5, 6])).map(e => e.join("=")));
show("copies", Object.keys({ ...new Uint8Array(2) }), Object.keys(Object.assign({}, k)).length, Object.assign(new Uint8Array(2), [1, 2, 3]).join());
show("locks", err(() => Object.freeze(new Uint8Array(1))), err(() => Object.seal(new Uint8Array(1))), Object.isFrozen(Object.freeze(new Uint8Array(0))), Object.isSealed(Object.preventExtensions(new Uint8Array(1))));
const f = Object.preventExtensions(new Uint8Array(1)); f[0] = 5; f.x = 1; f[3] = 1; show("not extensible", f[0], f.x, Object.isExtensible(f), err(() => { "use strict"; f.x = 1; }));

// Bytes come and go.
const buffer = new ArrayBuffer(4, { maxByteLength: 8 }), all = new Uint8Array(buffer), two = new Uint8Array(buffer, 2, 2);
all[3] = 9; show("resizable", Object.keys(all).length, two[1], err(() => Object.preventExtensions(all)), err(() => Object.preventExtensions(two)), Object.isExtensible(all));
buffer.resize(3); show("shorter", all[3], 3 in all, Object.keys(all), two[0], 0 in two, Object.keys(two).length, flags(two, 0), delete two[0], err(() => Object.defineProperty(two, 0, { value: 1 })), (two[0] = 5, all[2]));
buffer.resize(8); show("longer", Object.keys(all).length, all[3], all[7], two[0], Object.keys(two)); all[9] = 1; show("still in range only", all[9], 9 in all);
all[1] = { valueOf() { buffer.resize(1); return 5; } }; show("shrinks while converting", all[1], Object.keys(all)); buffer.resize(4); show("nothing was stored", all[1]);
all[6] = { valueOf() { buffer.resize(8); return 6; } }; show("grows while converting", all[6]);
Object.defineProperty(all, 7, { value: { valueOf() { buffer.resize(2); return 5; } } }); buffer.resize(8); show("define while shrinking", all[7]);
all[0] = 3; all[0] = { valueOf() { buffer.transfer(); return 5; } }; show("detached while converting", all[0], 0 in all, Object.keys(all).length, flags(all, 0), delete all[0], err(() => { all[0] = 1; }), err(() => { all[0] = 1n; }), err(() => Object.defineProperty(all, 0, { value: 1 })));

const kinds = [[Int8Array, 200], [Uint8Array, -1], [Uint8ClampedArray, 1.5], [Int16Array, 40000], [Uint16Array, -1], [Int32Array, 2147483648], [Uint32Array, -1], [Float32Array, 0.1], [Float64Array, -0], [BigInt64Array, 9223372036854775808n], [BigUint64Array, -1n]];
show("every kind", kinds.map(e => { const C = e[0], a = new C(new ArrayBuffer(24), 8, 2); a[1] = e[1]; return (Object.is(a[1], -0) ? "-0" : String(a[1])) + "/" + a[0] + "/" + a[2]; }));
// One site, several classes with the same prototype.
function store(o, v) { o.Infinity = v; o.foo = v; return o.Infinity + "/" + o.foo; } const base = {};
show("one site", store(Object.create(base), 1), store(Object.create(base), 2), store(Object.setPrototypeOf(new Uint8Array(1), base), 3), store(Object.create(base), 4));

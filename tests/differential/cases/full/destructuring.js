// Declarations, assignments and parameters.
let log = [];
const say = (x) => { log.push(x); return x; };
const plain = (x) => x === undefined ? "undefined" : typeof x === "symbol" ? "symbol" : x;
const show = (label, ...xs) => print(label, JSON.stringify(xs.map(plain)));
const tries = (label, f) => { try { show(label, f()); } catch (e) { print(label, "throws", e && e.name || e); } };
const iter = (n, extra) => ({ [Symbol.iterator]() { let i = 0; say("open"); return { next() { say("next" + i); return i < n ? { value: i++, done: false } : { value: "last", done: true }; }, return() { say("return"); return {}; }, ...extra }; } });
const flush = (label) => { show(label, ...log); log = []; };

{ let [a, b, c] = [1, 2]; show("array", a, b, c); }
{ const [a, , b, ...c] = [1, 2, 3, 4, 5]; show("elision and rest", a, b, c); }
{ var [va = 1, vb = 2, vc = va] = [undefined, null]; show("defaults", va, vb, vc); }
{ let [[a, [b]], { c }] = [[1, [2]], { c: 3 }]; show("nested", a, b, c); }
{ let [...[a, b = 9, ...c]] = [1, undefined, 3]; show("nested rest", a, b, c); }
{ let [...{ length, 0: first }] = "xyz"; show("rest object", length, first); }
{ let [] = [1]; let [, ,] = [1]; const [x] = "\u{1F600}!"; show("string", x); }
{ let { a, b: c, d = 4, e: f = 5, "g h": g, 7: h, [say("i") + "j"]: i } = { a: 1, b: 2, "g h": 6, 7: 7, ij: 8 }; show("object", a, c, d, f, g, h, i); log = []; }
{ let { a, ...rest } = { a: 1, b: 2, 3: 4 }; show("object rest", a, rest); }
{ const s = Symbol(), k = "x"; let { [s]: a, [k]: b, 1: c, "2": d, ...rest } = { [s]: 1, x: 2, 1: 3, 2: 4, 5: 6 }; show("rest skips", a, b, c, d, rest, Object.getOwnPropertySymbols(rest).length); }
{ let { ...r } = "ab"; let { length } = "abc"; let { toFixed } = 5; show("primitives", r, length, typeof toFixed); }
{ let { a: { b: [c, { d = 8 } = {}] } } = { a: { b: [1] } }; show("deep", c, d); }
{ let n = 0; let { a, ...r } = { get a() { n++; return 1; }, get b() { n += 10; return 2; } }; show("getter once", a, r, n); }

// Assignment
{ let a = 1, b = 2; [a, b] = [b, a]; show("swap", a, b); }
{ let a = { a: { a: 5 }, b: 6 }, b; ({ a, b } = a); show("target is the source", a, b); }
{ let a = [[1, 2], 3], b; [a, b] = a; show("target is the source array", a, b); }
{ var c = { c: 1, d: 2 }, d; var { c, d } = c; show("redeclared source", c, d); }
{ let src = { x: undefined, y: 2 }; let { x = (src = null, 1), y } = src; show("default assigns the source", x, y, src); }
{ let o = {}, i = 0, arr = [0, 0, 0]; [o.a, o["b"], arr[i++], arr[i++]] = [1, 2, 3, 4]; show("properties", o, arr, i); }
{ let o = {}; ({ a: o.x, b: o["y z"], ...o.rest } = { a: 1, b: 2, c: 3 }); show("object properties", o); }
{ let a, b; const r = [a, b] = [1, 2, 3]; show("result is the right side", r, a, b); }
{ let a, b, c; a = [b, c] = [[1], 2]; show("chained", a, b, c); }
{ let a, b; [a = 1, b = a] = []; show("assigned defaults", a, b); }
{ let a = 7; [a = a] = []; show("default reads the old value", a); }
{ var w = 7; var { w = w } = {}; show("var default reads the old value", w); }
{ let a; [[a]] = [[4]]; ({ q: [a] } = { q: [a + 1] }); show("nested assignment", a); }
{ let f; [f = function () {}] = []; let { g = () => 1, h: j = function () {} } = {}; show("names", f.name, g.name, j.name); }
{ let get = () => { say("object"); return { set p(v) { say("set " + v); } }; }, key = () => { say("key"); return "p"; };
  [get()[key()] = say("default")] = iter(0); flush("target before step");
  ({ [say("name")]: get()[key()] = say("default") } = { get name() { say("get"); return undefined; } }); flush("name, target, get, default, set"); }
{ let o = {}, k = "a"; [o[k] = (k = "b", 1)] = []; show("key kept across the default", o, k); }
{ const k = { toString() { say("to key"); return "x"; } }; let o = {}, r; ({ [k]: (say("target"), o).z, ...r } = { x: 1, y: 2 }); show("key converted once", o, r); flush("key before target"); }
{ let o = { a: { v: 1 } }, p = o.a; [p.v = (p = { v: 0 }, 5)] = []; show("object kept across the default", o, p); }

// Closing the iterator
{ let [a] = iter(5); flush("closes"); }
{ let [a, b] = iter(1); flush("exhausted, no close"); }
{ let [a, ...b] = iter(3); flush("rest, no close"); }
{ let [] = iter(3); flush("empty pattern closes"); }
{ let [, ,] = iter(1); flush("elisions"); }
{ let [a, b, c] = iter(0); flush("one step after the end"); }
const bad = () => { throw "bad"; };
tries("default throws", () => { let [a = bad()] = iter(1, { next() { say("next"); return { done: false }; } }); }); flush("closed");
tries("close error is dropped", () => { let [a = bad()] = iter(1, { next() { return { done: false }; }, return() { say("return"); throw "other"; } }); }); flush("closed once");
tries("close error is thrown", () => { let [a] = iter(1, { return() { say("return"); throw "other"; } }); }); flush("closed once");
tries("close returns a primitive", () => { let [a] = iter(1, { return() { say("return"); return 1; } }); }); flush("closed once");
tries("no return method", () => { let [a] = iter(1, { return: undefined }); return a; }); log = [];
tries("next throws", () => { let [a] = iter(1, { next() { say("next"); throw "step"; } }); }); flush("not closed");
tries("next throws in rest", () => { let [...a] = iter(1, { next() { say("next"); throw "step"; } }); }); flush("not closed");
tries("setter throws", () => { [{ set a(v) { throw "set"; } }.a] = iter(2); }); flush("closed");
tries("target throws", () => { [bad().x] = iter(2); }); flush("closed before any step");
tries("nested throws", () => { let [[a]] = iter(1); }); flush("outer closed");
tries("nested default throws", () => { let [[a = bad()]] = [iter(1, { next() { return { done: false }; } })]; }); flush("inner closed");
tries("const target", () => { const c = 1; [c] = iter(2); }); flush("closed");
tries("uninitialized target", () => { [t] = iter(2); let t; }); flush("closed");
tries("try inside", () => { try { let [a = bad()] = [undefined]; } catch (e) { return "caught " + e; } finally { say("finally"); } }); flush("finally");

// Errors
tries("null object", () => { let { a } = null; });
tries("empty from undefined", () => { let {} = undefined; });
tries("empty assignment", () => { ({} = null); });
tries("rest of null", () => { let { ...r } = null; });
tries("null array", () => { let [a] = null; });
tries("not iterable", () => { let [a] = {}; });
tries("nested undefined", () => { let { a: { b } } = {}; });
tries("own name in default", () => { let { a = a } = {}; });
tries("later name in default", () => { let [a = b, b] = []; });
tries("unresolvable in strict code", () => { "use strict"; ({ a: nowhere } = { a: 1 }); });

// Parameters
show("parameters", (({ a, b = 2 }, [c, d = 4] = [3], ...[e, ...f]) => [a, b, c, d, e, f])({ a: 1 }, undefined, 5, 6, 7));
function plainPattern({ a }, [b]) { return [a, b]; } show("plain patterns", plainPattern({ a: 1 }, [2]));
show("captured", (({ a }, [b]) => () => a + b)({ a: 1 }, [2])());
show("parameter default object", (({ x = 1, y = 2 } = {}) => x + y)());
show("length", (({ a }, [b], c = 1, d) => 0).length);
show("arguments", (function ({ a }) { a = 9; return arguments[0].a; })({ a: 1 }));
tries("missing argument", () => (({ a }) => a)());
const setter = { set v([a, b]) { this.sum = a + b; } }; setter.v = [1, 2]; show("setter", setter.sum);
try { throw { code: 5, info: ["x"] }; } catch ({ code, info: [i] }) { show("catch", code, i); }

// Captured bindings and the top level
{ let fs = []; let { a, b: [c] } = { a: 1, b: [2] }; fs.push(() => a++, () => c); fs[0](); show("closures", a, fs[1]()); }
let [top1, { top2 }] = [1, { top2: 2 }]; var { top3 } = { top3: 3 }; [top1, globalThis.top4] = [10, 4];
show("top level", top1, top2, top3, top4, Object.keys(globalThis).includes("top3"));
for (let [i, j] = [0, 3]; i < j; [i, j] = [i + 1, j - 1]) say(i + ":" + j); flush("for head");
// Patterns after plain parameters, as JSON revivers use them.
function third(a, b, { source }) { print(a, b, source); }
third("ok", 1, { source: 42 });
function mixed({ a }, [b, c = 3], ...[d]) { print(a, b, c, d, arguments.length); }
mixed({ a: 1 }, [2], 4, 5);
print(((a, { b }) => () => a + b)(1, { b: 2 })(), { m({ x }, y) { return x + y; } }.m({ x: 1 }, 2));
JSON.parse('{"a":1.50,"b":[2,"x"]}', function (key, value, { source }) { print(key, source); return value; });
try { third(1, 2); } catch (e) { print(e.name); }

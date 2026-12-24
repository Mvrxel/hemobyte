// Array, call, constructor and object spread.
let log = [];
const say = (x) => { log.push(x); return x; };
const show = (label, x) => print(label, typeof x === "string" ? x : JSON.stringify(x));
const tries = (label, f) => { try { show(label, f()); } catch (e) { print(label, "throws", e.name || e); } };
const iter = (n, extra) => ({ [Symbol.iterator]() { let i = 0; say("open"); return { next() { say("next" + i); return i < n ? { value: i++, done: false } : { value: "last", done: true }; }, return() { say("return"); return {}; }, ...extra }; } });
const args = function () { return [arguments.length, ...arguments]; };

show("empty", [...[]]);
show("one", [...[1, 2, 3]]);
show("around", [0, ...[1, 2], 3, ...[4], ...[], 5]);
show("string", [..."a\u{1F600}b"]);
show("holes", [[...[1, , 3]].hasOwnProperty(1), [, ...[1], , 2].hasOwnProperty(0), [, ...[1], , 2].length, [...[1], ,].length]);
let long = []; let k = 0; while (k < 100) { long[k] = k; k++; }
show("long", [...long, 7, ...long].length);
show("many literals", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, ...[33, 34], 35]);
show("custom", [...iter(3)]); show("custom log", log); log = [];
show("set", [...new Set([1, 1, 2])]);
show("map", [...new Map([[1, 2]])]);
show("nested", [...[...[1, ...[2, 3]]], [...[4]]]);
{ let a = [1]; show("reads before later assignment", [...a, ...(a = [2, 3], a), a.length]); }

show("call", args(...[1, 2]));
show("call mixed", args(0, ...[1, 2], 3, ...iter(2))); log = [];
show("call none", args(...[]));
show("holes as arguments", args(...[1, , 3]).length + "," + (args(...[, 1])[1] === undefined));
show("max", Math.max(...long, 500));
show("apply limit", Math.max(...long, ...long, ...long, ...long));
const o = { n: 5, f(...r) { return [this === o, this.n, ...r]; }, g: { f() { return this === o.g; } } };
show("method", o.f(...[1, 2]));
show("computed method", o["f"](1, ...[2]));
show("chained", o.g.f(...[]));
show("optional", [o?.f(...[1]), o.nope?.(...[say("not run")]), o.f?.(...[2])].map((x) => x === undefined ? "undefined" : x)); show("optional log", log);
show("new", [...new Array(...[1, 2, 3])]);
show("new mixed", new Date(...[2020, 0], 15).getDate());
function Point(x, y) { this.x = x; this.y = y; this.target = new.target === Point; }
show("new function", new Point(...[1, 2]));
show("new member", new (class_free())(...[3]).x);
function class_free() { return function (x) { this.x = x; }; }

log = [];
args(say("a"), ...[say("b"), say("c")], say("d")); show("argument order", log);
log = [];
const getter = { get f() { say("get f"); return args; } };
getter.f(...iter(1), say("after")); show("callee first", log);

tries("spread number", () => [...5]);
tries("spread null", () => [...null]);
tries("spread undefined argument", () => args(...undefined));
tries("spread object", () => args(...{}));
tries("not a function", () => { const x = {}; return x.f(...[1]); });
tries("not a constructor", () => new (() => 1)(...[1]));
tries("next returns a primitive", () => [...iter(2, { next() { return 1; } })]);

show("object", { ...{ a: 1, b: 2 }, b: 3, ...{ c: 4 } });
show("object order", { a: 1, ...{ a: 2, z: 0 }, b: 1 });
show("object nullish", { ...null, ...undefined, ...1, ...[7] });
show("object getter", (() => { let n = 0; const r = { ...{ get a() { return ++n; } } }; return [r.a, r.a, n]; })());
show("object proto", (() => { const r = { ...{ ["__proto__"]: 5 } }; return Object.getPrototypeOf(r) === Object.prototype && r["__proto__"]; })());

// Arguments objects iterate, and spread calls nest and carry as many arguments as other calls.
{
  function f() { return [...arguments]; }
  print(JSON.stringify(f(1, 2, 3)), f().length);
  function g() { "use strict"; const [a, ...b] = arguments; return a + "|" + b; }
  print(g(1, 2, 3));
  function d() { const p = Object.getOwnPropertyDescriptor(arguments, Symbol.iterator); return [p.value === Array.prototype.values, p.writable, p.enumerable, p.configurable].join(); }
  print(d(1));
  function h(a) { a = 9; return Math.max(...arguments); }
  print(h(1, 2));
  function k() { let s = 0; for (const x of arguments) s += x; return s; }
  print(k(1, 2, 3));
  // Recursion through spread must go as deep as a plain call.
  function sum(a, ...r) { return r.length ? a + sum(...r) : a; }
  print(sum(...Array.from({ length: 300 }, (_, i) => i)));
  function depth(n, ...x) { return n ? depth(n - 1, ...x) : x.join(); }
  print(depth(500, 1, 2));
  for (const n of [65534]) {
    try { print(f(...Array(n)).length); } catch (e) { print(String(e)); }
    try { print(new (function () { this.n = arguments.length; })(...Array(n)).n); } catch (e) { print(String(e)); }
    try { print(Math.max(...Array(n).fill(n))); } catch (e) { print(String(e)); }
  }
  const bound = f.bind(null, 0); print(JSON.stringify(bound(...[1, 2])));
  print(JSON.stringify((() => { const values = Array.prototype.values; Array.prototype.values = null; try { return (function () { return [...arguments]; })(7, 8); } finally { Array.prototype.values = values; } })()));
}

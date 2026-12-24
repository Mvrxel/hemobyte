// Every observable step appends to a log, so evaluation order mistakes show up.
const log = [];
const note = (name, value) => (log.push(name), value);
const flush = label => { print(label + ": " + log.join(" ")); log.length = 0; };
const box = (name, value) => ({ valueOf() { return note(name + ".valueOf", value); }, toString() { return note(name + ".toString", String(value)); } });
box("a", 1) + box("b", 2); flush("add");
`${box("a", 1)}` + box("b", 2); flush("template");
box("a", 1) < box("b", 2); box("a", 1) > box("b", 2); flush("relational");
note("object", {})[box("key", "k")] = note("value", 1); flush("assign");
({ [`${box("k1", "x")}`]: note("v1", 1), [`${box("k2", "y")}`]: note("v2", 2) }); flush("computed");
const target = { get p() { return note("get p", 1); }, set p(v) { note("set p=" + v); } };
target.p += 2; target.p++; target.p ??= 5; target.p &&= 6; flush("accessors");
const handler = {};
for (const trap of ["get", "set", "has", "deleteProperty", "ownKeys", "getOwnPropertyDescriptor", "defineProperty", "getPrototypeOf"])
  handler[trap] = (...args) => { note(trap + (typeof args[1] === "string" ? ":" + args[1] : "")); return Reflect[trap](...args); };
const proxy = new Proxy({ a: 1, b: 2 }, handler);
proxy.a; proxy.c = 3; "a" in proxy; delete proxy.b; flush("proxy basic");
({ ...proxy }); flush("proxy spread");
Object.keys(proxy); flush("proxy keys");
Object.assign({}, proxy); JSON.stringify(proxy); flush("proxy assign json");
const iterable = { [Symbol.iterator]() { let n = 0; return { next() { return note("next", { value: n++, done: n > 3 }); }, return() { note("return"); return {}; } }; } };
const [first] = iterable; flush("destructure closes");
const [...rest] = iterable; flush("rest exhausts");
for (const v of iterable) if (v === 1) break; flush("break closes");
try { for (const v of iterable) throw 1; } catch {} flush("throw closes");
Array.from(iterable, v => note("map" + v)); flush("from");
new Date(box("y", 2020), box("m", 1)); flush("date");
"abc".replace("b", (...a) => note("replacer " + a.join())); flush("replace");
[3, 1, 2].includes(2, box("from", 0)); flush("includes");

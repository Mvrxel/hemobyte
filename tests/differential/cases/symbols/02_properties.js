// Attributes, names and lengths of Symbol and Symbol.prototype. Needs: Object.getOwnPropertyDescriptor, Object.isFrozen.
function is(name, got, want) { got = String(got); print(got === want ? "ok " + name + ": " + got : "SPEC " + name + ": got " + got + ", want " + want); }
function err(f) { try { return "no error " + String(f()); } catch (e) { return e.name; } }
function show(o, k) {
  const d = Object.getOwnPropertyDescriptor(o, k);
  if (!d) return "none";
  const f = (d.enumerable ? "e" : "-") + (d.configurable ? "c" : "-"), fn = g => g ? g.name + "/" + g.length : g;
  if ("value" in d) return (d.writable ? "w" : "-") + f + " " + (typeof d.value === "function" ? fn(d.value) : typeof d.value === "object" ? "object" : String(d.value));
  return "a" + f + " " + fn(d.get) + " " + fn(d.set);
}
for (const k of ["toPrimitive", "iterator", "match", "matchAll", "replace", "search", "split", "toStringTag", "isConcatSpreadable", "hasInstance", "species", "unscopables", "asyncIterator", "dispose", "asyncDispose"]) is(k, show(Symbol, k), "--- Symbol(Symbol." + k + ")");
is("Symbol", [show(globalThis, "Symbol"), show(Symbol, "prototype"), show(Symbol, "for"), show(Symbol, "keyFor")], "w-c Symbol/0,--- object,w-c for/1,w-c keyFor/1");
const p = Symbol.prototype;
is("prototype", ["constructor", "toString", "valueOf", "description", Symbol.toPrimitive, Symbol.toStringTag].map(k => show(p, k)), "w-c Symbol/0,w-c toString/0,w-c valueOf/0,a-c get description/0 undefined,--c [Symbol.toPrimitive]/1,--c Symbol");
is("prototype is an ordinary object", [Object.getPrototypeOf(p) === Object.prototype, Object.prototype.toString.call(p), err(() => p.toString()), err(() => p.valueOf()), err(() => p.description)], "true,[object Symbol],TypeError,TypeError,TypeError");
const s = Symbol("q"), w = Object(s);
is("receivers", [w.toString(), w.description, w.valueOf() === s, w[Symbol.toPrimitive]("any") === s, s[Symbol.toPrimitive]() === s], "Symbol(q),q,true,true,true");
is("wrong receivers", [p.toString, p.valueOf, p[Symbol.toPrimitive], Object.getOwnPropertyDescriptor(p, "description").get].map(f => [undefined, "q", {}, Object("q")].map(t => err(() => f.call(t)) === "TypeError").join("")), "truetruetruetrue,truetruetruetrue,truetruetruetrue,truetruetruetrue");
is("names from symbol keys", [({ [s]() {} })[s].name, ({ [s]: () => 1 })[s].name, ({ [Symbol()]: function () {}, get [s]() { return 1; } }, Object.getOwnPropertyDescriptor({ get [s]() { return 1; } }, s).get.name), (o => o[Object.getOwnPropertySymbols(o)[0]].name === "")({ [Symbol()]: () => 1 })], "[q],[q],get [q],true");

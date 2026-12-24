// fileName, lineNumber and columnNumber are inherited getters that say where a JS function was defined.
const attempt = f => { try { return String(f()); } catch (e) { return e.name + ": " + e.message; } };
const at = f => [typeof f.fileName === "string" ? f.fileName.replace(/^.*24_function_positions/, "") : f.fileName, f.lineNumber, f.columnNumber].join(":");
const names = ["fileName", "lineNumber", "columnNumber"], getters = names.map(k => Object.getOwnPropertyDescriptor(Function.prototype, k));
print(Reflect.ownKeys(Function.prototype).map(String).join());
getters.forEach((d, i) => {
  const k = names[i];
  print(k, d.enumerable, d.configurable, d.set, d.get.name, d.get.length, Reflect.ownKeys(d.get).join(), at(d.get));
  // They never throw. A proxy, a bound or a native function, and an object that inherits from a function have no position.
  print(k, [undefined, null, 1, "s", {}, Function.prototype, Math.max, Map, at.bind(), new Proxy(at, {}), Object.create(at)].map(r => attempt(() => d.get.call(r))).join());
  print(k, attempt(() => { "use strict"; at[k] = 1; }), attempt(() => { at[k] = 1; }), Reflect.set(at, k, 1), Object.hasOwn(at, k));
});

function first() {}   function second() {}
  async function third() {}  function* fourth() {}
const list = [first, second, third, fourth, function () {}, function named() {}, () => 1, x => x, async () => 1, async x => x,
	async function () {}, async function* () {}, (function () {}), ((a, b = () => 1) => b)()];
print(list.map(at).join(" "));
const o = { m() {}, get g() { return 1; }, set g(v) {}, async am() {}, *gm() {}, async *agm() {}, ["a" + 1]() {}, f: function () {}, "s"() {}, 5() {},
  async
    () {}, set
    split(v) {} };
for (const [k, d] of Object.entries(Object.getOwnPropertyDescriptors(o))) print(k, [d.value, d.get, d.set].filter(Boolean).map(at).join(" "));

// A class is where its constructor is, though its source text is the whole class. Positions of static members leave out `static`.
class Base {
  m() {}
    constructor() { this.f = () => 1; }
  static s() {} static
    split() {}
  field = () => 1; static field = function () {}; static { this.block = () => 1; }
  #p() {} static p(o) { return o.#p; }
}
class Derived extends Base { x = 1; constructor(a = () => 1) { super(); this.a = a; } }
const b = new Base(), d = new Derived();
print([Base, Derived, class { 'constructor'() {} }, Base.prototype.m, Base.s, Base.split, b.f, d.f, d.a, b.field, Base.field, Base.block, Base.p(b)].map(at).join(" "));
print(Base.toString().slice(0, 12), Derived.toString().slice(-3));

// Each closure of one function has its position. Nesting and the way it is called do not matter.
const make = () => function () { return { deep: () => { return function () {}; } }; };
print(at(make()), at(make()().deep), at(make()().deep()), at(make()) === at(make()), make() === make());
// Text that a program compiles counts its own lines.
print(at(eval("\n\n  function e() {} e")), at((0, eval)("1;\n var g = function () {}; g")), at((function () { eval("function q() {}"); return q; })()));
print(at(Function("return () => 1")()), at(Function("a\n, b = () => 1", "return b")()), at(Function("return Function('return function () {}')()")()));
// Both are ordinary configurable properties.
const own = Object.defineProperty(() => 1, "lineNumber", { value: "own" });
print(own.lineNumber, (class { static fileName = "static"; }).fileName, delete Function.prototype.columnNumber, own.columnNumber);

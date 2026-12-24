// `callee` of unmapped arguments and the inherited `caller` and `arguments` of functions share one frozen thrower.
const attempt = f => { try { return String(f()); } catch (e) { return e.name + ": " + e.message; } };
const own = Object.getOwnPropertyDescriptor;
const show = d => !d ? "none" : (d.enumerable ? "e" : "-") + (d.configurable ? "c" : "-") + ("value" in d ? (d.writable ? "w" : "-") + " value" : d.get === thrower && d.set === thrower ? " thrower" : " other");
const thrower = own((function () { "use strict"; return arguments; })(), "callee").get;

print("thrower:", typeof thrower, Object.isExtensible(thrower), Object.isFrozen(thrower), Object.getPrototypeOf(thrower) === Function.prototype);
for (const k of Reflect.ownKeys(thrower)) print(k, show(own(thrower, k)), JSON.stringify(thrower[k]));
print(attempt(() => { "use strict"; thrower.extra = 1; }), attempt(() => { "use strict"; thrower.length = 1; }), attempt(() => { "use strict"; delete thrower.name; }),
  attempt(() => Object.setPrototypeOf(thrower, null)));

// A default, a pattern or a rest parameter makes sloppy arguments unmapped. The function that owns them decides, not an arrow or an eval inside.
const o = { plain(a) { return arguments; }, def(a = 1) { return arguments; }, get g() { return arguments; }, set s({ x }) { this.r = arguments; }, *gen([a]) { yield arguments; } };
const lists = {
  none: (function () { return arguments; })(), plain: (function (a, b) { return arguments; })(1),
  default: (function (a, b = 1) { return arguments; })(1), rest: (function (a, ...b) { return arguments; })(1), onlyRest: (function (...b) { return arguments; })(),
  object: (function ({ a }) { return arguments; })({}), array: (function ([a]) { return arguments; })([]), emptyPattern: (function ({}) { return arguments; })({}),
  patternDefault: (function ({ a } = {}) { return arguments; })(), readInDefault: (function (a, b = arguments) { return b; })(1),
  strict: (function (a) { "use strict"; return arguments; })(1), method: o.plain(1), methodDefault: o.def(1), getter: o.g, setter: (o.s = {}, o.r), generator: o.gen([]).next().value,
  arrowInDefault: (function (a = 1) { return (() => arguments)(); })(1), defaultArrow: (function (a) { return ((x = 1) => arguments)(); })(1),
  evalInDefault: (function (a = 1) { return eval("arguments"); })(1), evalInPlain: (function (a) { return eval("arguments"); })(1),
  dynamic: Function("a", "return arguments")(1), dynamicDefault: Function("a = 1", "return arguments")(1),
  classStatic: (class { static m() { return arguments; } }).m(), constructed: new (class { constructor() { this.a = arguments; } })().a,
};
for (const [name, list] of Object.entries(lists))
  print(name + ":", show(own(list, "callee")), Reflect.ownKeys(list).map(String).join(), attempt(() => typeof list.callee), attempt(() => { list.callee = 1; return "written"; }), Reflect.deleteProperty(list, "callee"));

print(Reflect.ownKeys(Function.prototype).slice(0, 5).join(), show(own(Function.prototype, "caller")), show(own(Function.prototype, "arguments")));
const functions = {
  sloppy: function () {}, defaults: function (a = 1) {}, dynamic: Function(""), strict: function () { "use strict"; }, dynamicStrict: Function("'use strict'"), arrow: () => 1,
  method: o.plain, getter: own(o, "g").get, setter: own(o, "s").set, generator: function* () {}, async: async function () {}, asyncArrow: async () => 1, asyncGenerator: async function* () {},
  class: class {}, derived: class extends Array {}, bound: function () {}.bind(), native: Math.max, constructor: Map, prototype: Function.prototype, thrower,
  proxy: new Proxy(function () {}, {}), noPrototype: (() => { const f = function () {}; f.prototype = undefined; return f; })(),
};
for (const [name, f] of Object.entries(functions))
  print(name + ":", ["caller", "arguments"].map(k => (k in f) + " " + Object.hasOwn(f, k) + " " + attempt(() => f[k])).join(" | "));
// It judges its receiver, not the object that holds the property.
print(attempt(() => thrower()), "|", attempt(() => thrower.call({})), "|", attempt(() => thrower.call(functions.sloppy)), "|", attempt(() => Object.create(Function.prototype).caller));
print(attempt(() => Reflect.get(Function.prototype, "caller", functions.sloppy)), "|", attempt(() => Reflect.get(functions.sloppy, "caller", functions.strict)));
// A running function reveals neither its caller nor its arguments.
print((function outer() { return (function inner() { return [inner.caller, inner.arguments].map(String).join(); })(1); })());
// Both are ordinary configurable properties, so a program can shadow or delete them.
class Shadow { static caller = 1; static arguments() { return 2; } }
print(Shadow.caller, Shadow.arguments(), Object.defineProperty(functions.strict, "caller", { value: 3 }).caller);
print(delete Function.prototype.caller, attempt(() => functions.arrow.caller), attempt(() => functions.arrow.arguments));

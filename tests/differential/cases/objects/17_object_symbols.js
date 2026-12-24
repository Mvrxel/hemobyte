var a = Symbol("x"), b = Symbol("x"), o = { x: 1 };
o[a] = 2;
Object.defineProperty(o, b, { value: 3 });
var syms = Object.getOwnPropertySymbols(o), copy = Object.assign({}, o);
print(Object.keys(o) + ":" + Object.values(o) + ":" + Object.entries(o));
print(syms.length + ":" + (syms[0] === a) + ":" + (syms[1] === b) + ":" + copy[a] + ":" + Object.hasOwn(copy, b));
var clone = Object.create(null, Object.getOwnPropertyDescriptors(o));
print(clone[b] + ":" + Object.prototype.propertyIsEnumerable.call(clone, b));
var tag = Symbol.toStringTag, calls = 0, p = {}, x = Object.create(p);
Object.defineProperty(p, tag, { get() { calls++; return this.name; } });
x.name = "\ud800😀";
print((x.toString() === "[object \ud800😀]") + ":" + calls);
var list = [];
list[tag] = { toString() { throw 1; } };
print(Object.prototype.toString.call(list) + ":" + Object.prototype.toString.call(a));
Object.defineProperty(x, tag, { get() { throw "tag"; } });
try { x.toString(); } catch (e) { print(e); }

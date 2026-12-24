// qjs prints values that are not strings with its inspector, quickjs-ng with ToString.
print(-0); print(1n); print([1, "a"], { a: 1 }); print(Symbol("s"));
print("text after a NUL is lost in quickjs-ng:\0shown by qjs");
const wide = -0x10000000000000001n, box = Object(wide);
print(0n, 9007199254740993n, wide, box);
box.x = wide;
box.self = box;
console.log([box, [wide, box]], { wide });
const sym = Symbol.for("s"), wrapped = Object(sym);
print(Symbol(), Symbol(""), Symbol.iterator, Symbol("\0\n\"\\💜\ud800"), wrapped);
wrapped[sym] = wrapped;
wrapped.s = sym;
Object.defineProperty(wrapped, Symbol("s"), { get() { throw 1; }, enumerable: true });
const items = [wrapped];
items[Symbol.iterator] = false;
print(items);
function showArguments(a, b, c) {
  arguments.x = true;
  print(arguments);
  delete arguments[0];
  b = 33;
  c = arguments;
  print([arguments]);
}
showArguments(1, 2, 3);
const map = new Map([[1, 2], [3, 4]]), set = new Set([map]);
map.delete(1);
map.set(3, "three").set(set, map).set(1, set);
map.x = "x";
print(map, [map, set]);
const weak = new WeakMap([[map, set]]);
weak.extra = weak;
print([weak, new WeakSet([set])]);

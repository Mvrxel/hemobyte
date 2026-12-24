var s = Symbol("k"), key = { [Symbol.toPrimitive](hint) { print(hint); return s; } };
var o = { a: 1 }, r = {};
print(Reflect.defineProperty(o, key, { writable: true, value: 4 }), Reflect.set(o, s, 6, r));
var keys = Reflect.ownKeys(o);
print(keys.length, keys[0], keys[1] === s, Reflect.has(r, s), Reflect.get(o, s, r), r[s]);
var d = Reflect.getOwnPropertyDescriptor(Reflect, Symbol.toStringTag);
print(d.value, d.writable, d.enumerable, d.configurable, Reflect.apply(Object.prototype.toString, Reflect, []));

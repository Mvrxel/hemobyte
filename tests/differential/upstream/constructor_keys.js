// Built-in constructors list their static properties before prototype, and prototypes list constructor after their methods.
const keys = o => Reflect.ownKeys(o).map(String).join();
const flags = (o, k) => { const d = Object.getOwnPropertyDescriptor(o, k); return (d.writable ? "w" : "-") + (d.enumerable ? "e" : "-") + (d.configurable ? "c" : "-"); };
const TypedArray = Object.getPrototypeOf(Uint8Array);
for (const C of [Object, Function, Array, String, Number, Boolean, Symbol, Date, RegExp, Map, Set, WeakMap, WeakSet, Promise, Error, TypeError,
  AggregateError, SuppressedError, ArrayBuffer, SharedArrayBuffer, DataView, TypedArray, Uint8Array, Float64Array, DisposableStack, AsyncDisposableStack]) {
  print(C.name + ": " + keys(C));
  print("  " + [flags(C, "prototype"), flags(C.prototype, "constructor"), C.prototype.constructor === C, C.name in globalThis && flags(globalThis, C.name), Object.getPrototypeOf(C).name || "Function.prototype"].join());
}
for (const C of [Object, String, Number, Boolean, Symbol, Map, Set, Promise, AggregateError, TypeError]) print(C.name + ".prototype: " + keys(C.prototype));
// The order is visible to programs that copy or walk the properties.
print(Object.keys(Object.getOwnPropertyDescriptors(Map)).join(), Object.getOwnPropertyNames(class extends Promise { static own() {} }).join());

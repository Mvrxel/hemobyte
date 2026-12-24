async function* example(x) { yield await x; }
const AsyncGeneratorFunction = Object.getPrototypeOf(example).constructor;
print(example.toString());
const fn = AsyncGeneratorFunction("x", "yield await x; return 2;");
print(fn.toString());
print(fn.name, fn.length, Object.getPrototypeOf(fn) === AsyncGeneratorFunction.prototype);
const g = fn(Promise.resolve(5));
g.next().then(r => print(r.value, r.done));
g.next().then(r => print(r.value, r.done));
const other = new AsyncGeneratorFunction("yield* [3, 4]");
other().next().then(r => print(r.value, r.done));
for (const param of ["await", "yield", "x = await 1", "x = yield 1"]) {
  try { AsyncGeneratorFunction(param, ""); } catch (e) { print(e.name); }
}

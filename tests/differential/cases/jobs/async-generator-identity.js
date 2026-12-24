async function* range(start, end = 4) {
  for (let n = start; n < end; n++) yield n;
  return "done";
}
const it = range(1);
const fn = Object.getPrototypeOf(range);
const gen = Object.getPrototypeOf(range.prototype);
print(range.name, range.length, fn.constructor.name, fn.prototype === gen);
print(Object.getPrototypeOf(it) === range.prototype, gen.constructor === fn);
print(it[Symbol.asyncIterator]() === it, it[Symbol.iterator]);
print(Object.prototype.toString.call(range), Object.prototype.toString.call(it));
print(it.next.length, it.return.length, it.throw.length);
try { new range(); } catch (e) { print(e.name); }
const obj = { base: 8, async *items() { yield this.base; yield* range(2); } };
(async () => {
  const values = [];
  for await (const value of obj.items()) values.push(value);
  print(values.join(","));
  const dispose = it[Symbol.asyncDispose];
  print((await it.next()).value, await dispose.call(it), (await it.next()).done);
  print(await dispose.call({}));
  print(await dispose.call({ return() { print(arguments.length); return 9; } }));
  try { await dispose.call({ get return() { throw 8; } }); } catch (e) { print(e); }
})();

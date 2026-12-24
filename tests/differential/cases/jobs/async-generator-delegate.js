async function* outer(source) {
  try { return "end:" + (yield* source); }
  finally { print("finally"); }
}
function source(sync) {
  return {
    [sync ? Symbol.iterator : Symbol.asyncIterator]() { return this; },
    get next() {
      print("cached");
      return function (x) {
        print("next", arguments.length, x);
        return { done: false, value: sync ? Promise.resolve(1) : 1 };
      };
    },
    throw(x) { print("throw", x); return { done: false, value: "ok" }; },
    return(x) { print("return", x); return { done: true, value: x + 1 }; }
  };
}
async function show(p) {
  try { const r = await p; print(r.value, r.done); }
  catch (e) { print(e.name); }
}
(async () => {
  for (const sync of [true, false]) {
    const g = outer(source(sync));
    await show(g.next());
    await show(g.next(3));
    await show(g.throw(5));
    await show(g.return(Promise.resolve(7)));
  }
  const missing = source(false);
  delete missing.throw;
  const g = outer(missing);
  await show(g.next());
  await show(g.throw(8));
  const list = outer([Promise.resolve(4)]);
  await show(list.next());
  await show(list.next());
})();

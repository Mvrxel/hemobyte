// return() injected at a yield in an assignment default must close every
// unfinished pattern, innermost first. A close error overrides that return.
let log;
function input(name, value, bad) {
  return {
    [Symbol.iterator]() { return this; },
    next() { return { value }; },
    return() { log += name; return bad ? null : {}; }
  };
}
function* sync(items) {
  try { const [[v = yield 1]] = items; }
  finally { log += "F"; }
}
async function* asyncGen(items) {
  for await (const [[v = yield 1]] of [items]) {}
}
(async () => {
  for (const make of [sync, asyncGen]) {
    for (const bad of [false, true]) {
      log = "";
      const g = make(input("O", input("I", undefined, bad), false));
      print((await g.next()).value, log.length);
      try { print((await g.return(7)).value, log); }
      catch (e) { print(e.name, log); }
    }
  }
})();

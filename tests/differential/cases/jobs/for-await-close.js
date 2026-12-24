function source(name, sync, fail) {
  return {
    [sync ? Symbol.iterator : Symbol.asyncIterator]() { return this; },
    next() { return { done: false, value: 1 }; },
    get return() {
      print("get", name);
      return function () {
        print("close", name, arguments.length);
        if (fail) throw name;
        const value = Promise.resolve().then(() => { print("wait", name); return {}; });
        return sync ? { value, done: true } : value;
      };
    }
  };
}
async function test() {
  outer: for (let i = 0; i < 2; i++) {
    for await (const x of source("outer" + i, false, false)) {
      for await (const y of source("inner" + i, true, false)) {
        if (!i) continue outer;
        break outer;
      }
    }
  }
  try { for await (const x of source("break", false, true)) break; }
  catch (e) { print("caught", e); }
  try { for await (const x of source("throw", false, true)) throw "body"; }
  catch (e) { print("caught", e); }
  for await (const x of source("return", false, false)) {
    try { return x + 8; } finally { print("finally", await x); }
  }
}
test().then(n => print("answer", n));

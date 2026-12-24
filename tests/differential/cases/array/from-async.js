// Async steps preserve the value. Sync steps and array-like reads unwrap it.
(async () => {
  const promised = Promise.resolve(7);
  let n = 0;
  const source = {
    get [Symbol.iterator]() { throw "wrong protocol"; },
    [Symbol.asyncIterator]() { return this; },
    next() { return n++ ? { done: true } : { value: promised }; }
  };
  const raw = await Array.fromAsync(source);
  const sync = await Array.fromAsync([promised, { then(f) { f(8); f(9); } }]);
  print(raw[0] === promised, sync.join(","));

  let log = "";
  const items = {
    get [Symbol.asyncIterator]() { log += "A"; return null; },
    get [Symbol.iterator]() { log += "S"; },
    get length() { log += "L"; return 3; },
    get 0() { log += "0"; return promised; },
    get 1() { log += "1"; return 4; }
  };
  function Result(len) { log += "C" + len; }
  const p = Array.fromAsync.call(Result, items, function (v, i) {
    log += "M" + i;
    return { then: resolve => { log += "T"; resolve(this.base + (v || 0) + i); } };
  }, { base: 10 });
  log += "!";
  const result = await p;
  print(log, result instanceof Result, result.length, result[0], result[1], result[2]);
  async function* values() { yield 1; yield Promise.resolve(3); }
  print((await Array.fromAsync(values(), async x => x * 2)).join(","));
})();

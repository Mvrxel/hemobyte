(async () => {
  let log = "";
  let n = 0;
  const source = {
    [Symbol.asyncIterator]() { log += "open "; return this; },
    get next() {
      log += "get ";
      return () => n++ ? { done: true, get value() { log += "end "; } } : { value: 1 };
    },
    return() { log += "close "; return {}; }
  };
  function Output() { log += "new" + arguments.length + " "; }
  const out = await Array.fromAsync.call(Output, source);
  print(log + out[0]);

  log = "";
  n = 0;
  source.return = () => Promise.resolve().then().then(() => { log += "closed "; });
  try { await Array.fromAsync(source, () => { throw "map"; }); }
  catch (e) { print(log + e); }
})();

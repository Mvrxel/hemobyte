(async () => {
  let reads = 0;
  const invalid = Array.fromAsync({ get [Symbol.asyncIterator]() { reads++; } }, null);
  print(invalid instanceof Promise, reads);
  try { await invalid; } catch (e) { print(e.name); }
  const items = { length: 2, get 0() { throw "read"; }, get 1() { reads++; } };
  try { await Array.fromAsync(items); } catch (e) { print(e, reads); }

  for (const failure of ["step", "map", "write"]) {
    let log = "";
    const source = {
      [Symbol.asyncIterator]() { return this; },
      next() { log += "N"; return failure === "step" ? Promise.reject("step") : { value: 1 }; },
      return() { log += "R"; return { done: true }; }
    };
    function Output() { Object.defineProperty(this, 0, { value: 2 }); }
    try {
      await Array.fromAsync.call(Output, source, v => {
        log += "M";
        return failure === "map" ? Promise.reject("map") : v;
      });
    } catch (e) { print(log, e.name || e); }
  }
})();

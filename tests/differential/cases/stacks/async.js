(async () => {
  const s = new AsyncDisposableStack(), log = [];
  const x = {get [Symbol.asyncDispose]() { log.push("async?"); return null; },
    get [Symbol.dispose]() { log.push("sync?"); return function () {
      log.push(this === x); return {get then() { log.push("wrong"); }};
    }; }};
  print(s.use(x) === x, s.use(null), s.use(undefined));
  s.adopt(21n, async function (v) { "use strict"; log.push(this, arguments.length, String(v * 2n)); });
  s.use({[Symbol.asyncDispose]() { log.push("thenable"); return {then(ok) { log.push("then"); ok(8); }}; }});
  let resume;
  s.defer(function () { "use strict"; log.push(this, arguments.length); return new Promise(ok => resume = ok); });
  const t = s.move();
  print(s.disposed, t.disposed, log.join());
  const p = t[Symbol.asyncDispose]();
  print(t.disposed, log.join(), await t.disposeAsync());
  resume(); print(await p, log.join());
  const bad = new AsyncDisposableStack();
  bad.adopt(1, x => Promise.reject(x));
  bad.use({[Symbol.asyncDispose]() { throw 2; }});
  bad.defer(() => Promise.reject(undefined));
  try { await bad.disposeAsync(); } catch (e) {
    print(e instanceof SuppressedError, e.error, e.suppressed.error, e.suppressed.suppressed);
  }
})();

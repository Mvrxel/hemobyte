const log = [];
try {
  using s = new DisposableStack();
  s.defer(() => { log.push("first"); throw "outer"; });
  s.defer(() => { log.push("second"); throw "inner"; });
  throw "body";
} catch (e) { print(log.join(), e.error.error, e.error.suppressed, e.suppressed); }
(async () => {
  try {
    await using s = new AsyncDisposableStack();
    s.defer(async () => { await 0; log.push("async"); throw 7; });
    s.use({[Symbol.dispose]() { log.push("sync"); }});
    throw 8;
  } catch (e) { print(log.join(), e.error, e.suppressed); }
})();

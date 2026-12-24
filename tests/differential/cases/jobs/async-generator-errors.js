async function* fail(mode) {
  try {
    if (mode === 0) yield Promise.reject("yield");
    if (mode === 1) return Promise.reject("return");
    if (mode === 2) throw "early";
    if (mode === 4) {
      const p = Promise.resolve(4);
      Object.defineProperty(p, "constructor", { get() { throw "getter"; } });
      yield p;
    }
    yield "open";
  } catch (e) {
    print("catch", mode, e);
    yield "recovered";
  } finally {
    print("finally", mode);
  }
  return Promise.resolve("last");
}
async function result(p) {
  try { const r = await p; print(r.value, r.done); }
  catch (e) { print("error", e instanceof TypeError ? e.name : e); }
}
(async () => {
  for (let i = 0; i < 5; i++) {
    const g = fail(i);
    await result(g.next());
    if (i === 3) await result(g.return(Promise.reject("injected")));
    await result(g.next());
    await result(g.throw("closed"));
    await result(g.return(Promise.resolve(9)));
  }
  await result(fail().throw("before start"));
  await result(fail().return(Promise.reject("before start")));
  await result(fail().next.call({}));
  // In ordinary async functions both pins reject the outer promise instead.
  const broken = Promise.resolve(1);
  Object.defineProperty(broken, "constructor", { get() { throw "getter"; } });
  async function ordinary() {
    try { await broken; } catch (e) { print("ordinary caught", e); }
    finally { print("ordinary finally"); }
  }
  await ordinary().catch(e => print("ordinary rejected", e));
})();

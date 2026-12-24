function check(f) { try { f(); } catch (e) { print(e.name); } }
for (const [C, key, sym] of [[DisposableStack, "dispose", Symbol.dispose],
                            [AsyncDisposableStack, "disposeAsync", Symbol.asyncDispose]]) {
  const p = C.prototype, d = Object.getOwnPropertyDescriptor(p, "disposed");
  print(C.name, C.length, p[key] === p[sym], d.get.name, d.set, d.configurable, d.enumerable);
  print(p.adopt.length, p.defer.length, p.use.length, p.move.length, p[key].length, p[Symbol.toStringTag]);
  check(() => C()); check(() => d.get.call(p)); check(() => p.use.call(Object.create(p), null));
  class Child extends C {}
  const s = new Child();
  for (const x of [0, false, Symbol(), {}, {[sym]: 2}]) check(() => s.use(x));
  check(() => s.adopt(null)); check(() => s.defer({}));
  Object.defineProperty(s, "constructor", {get() { throw 7; }});
  const t = Object.freeze(s).move();
  print(s.disposed, t.disposed, Object.getPrototypeOf(t) === p, Object.keys(t).length);
  for (const f of [p.move, p.adopt, p.defer, p.use]) check(() => f.call(s));
}
AsyncDisposableStack.prototype.disposeAsync.call(new DisposableStack()).catch(e => print(e.name));

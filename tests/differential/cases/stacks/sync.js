const s = new DisposableStack(), log = [], intrinsic = SuppressedError.prototype;
const x = {get [Symbol.dispose]() {
  log.push("get"); s.defer(() => { log.push("nested"); throw 1; });
  return function () { log.push(this === x); throw undefined; };
}};
print(s.use(null), s.use(undefined), s.use(x) === x);
delete x[Symbol.dispose];
try { s.use({get [Symbol.dispose]() { throw "lookup"; }}); } catch (e) { print(e, s.disposed); }
print(s.adopt(3, function (n) { "use strict"; log.push(this, arguments.length, n); throw n; }));
const t = s.move();
print(t.defer(function () { "use strict"; log.push(t.disposed, this, arguments.length); t.dispose(); }));
SuppressedError = intrinsic.constructor = null;
print(log.join(), s.dispose());
try { t[Symbol.dispose](); } catch (e) {
  print(Object.getPrototypeOf(e) === intrinsic, e.error, e.suppressed.error, e.suppressed.suppressed);
}
print(log.join(), t.dispose());
const u = new DisposableStack();
u.use({get [Symbol.dispose]() { u.dispose(); return () => print("late"); }});
print(u.disposed, u.dispose());

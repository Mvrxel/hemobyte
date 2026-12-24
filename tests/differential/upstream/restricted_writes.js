// Writing `caller` or `arguments` throws for every function, though reading them on a sloppy one gives undefined.
const attempt = f => { try { return String(f()); } catch (e) { return e.name + ": " + e.message; } };
const thrower = Object.getOwnPropertyDescriptor(Function.prototype, "caller").set;
for (const f of [function () {}, function (a = 1) {}, Function(""), function () { "use strict"; }, () => 1]) {
  for (const k of ["caller", "arguments"])
    print(k, attempt(() => { f[k] = 1; return "written"; }), "|", attempt(() => { "use strict"; f[k] = 1; return "written"; }), "|", attempt(() => Reflect.set(f, k, 1)), "|", Object.hasOwn(f, k));
}
// Any argument makes the shared function throw, even undefined.
const f = function () {};
print(attempt(() => thrower.call(f)), "|", attempt(() => thrower.call(f, undefined)), "|", attempt(() => thrower.call(f, 1)));

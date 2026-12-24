// ECMA-262: object2 2 2 function true number function ReferenceError. Both QuickJS pins: number2 1 1 undefined false function undefined TypeError.
const results = [];
results.push((function (a, get = () => arguments) { var arguments = 2; return typeof get() + arguments; })(1));
results.push((function (a, get = () => a) { a = 2; return get(); })(1));
results.push((function () { { function f() { return 1; } function f() { return 2; } } return f(); })());
results.push((function () { if (0) function f() {} else function f() {} return typeof f; })());
results.push((function () { let inner; { function f() {} inner = f; } return f === inner; })());
results.push((function ({ a }) { { function a() {} } return typeof a; })({ a: 1 }));
results.push(typeof labelled);
x: function labelled() {}
results.push((function () { try { c = 2; } catch (e) { return e.name; } const c = 1; })());
print(results.join(" "));

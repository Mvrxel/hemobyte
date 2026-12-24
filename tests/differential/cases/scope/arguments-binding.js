// var, a body function and a function expression's own name share the arguments object's variable. Parameters and let hide it.
print((function (a) { var arguments; arguments[0] = 2; return a; })(1));
print((function (a) { a = 2; var arguments; return arguments[0]; })(1));
print((function (a) { var before = typeof arguments; var arguments = 2; return before + arguments; })(1));
print((function (a) { function a() {} return typeof arguments[0]; })(1));
print((function () { var before = typeof arguments; var arguments = 2; function arguments() {} return before + arguments; })());
print((function arguments() { return typeof arguments; })());
print((function () { try { throw 1; } catch (arguments) { var arguments = 2; } return typeof arguments; })());
print((function () { return (() => { var arguments; return typeof arguments; })(); })());
print((function () { let arguments; return typeof arguments; })());
print((() => { { function arguments() {} } return typeof arguments; })());
print((function (arguments = 1) { var arguments; return arguments; })());

// With a default, the body has a variable of its own, which starts as the object.
print((function (a = 1) { { var arguments; } return arguments.length; })(1, 2));
print((function (a = arguments) { var arguments = 2; return typeof a + arguments; })());

// In both QuickJS pins, an eval's var assigns only to a variable that the function declares. The specification has it always
// assign, so a conforming engine prints number first. An assignment always reaches the variable.
print((function () { eval("var arguments = 2"); return typeof arguments; })());
print((function () { var arguments; eval("var arguments = 2"); return typeof arguments; })());
print((function () { var arguments; (() => { eval("var arguments = 2"); })(); return typeof arguments; })());
print((function (a = 1) { var arguments; eval("arguments = 3"); return arguments; })());
print((function () { with ({ arguments: 7 }) { print(arguments); var arguments = 8; } return typeof arguments; })());
print((function () { with ({}) { var arguments = 8; } return typeof arguments; })());

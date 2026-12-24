// Both references break the specification here, so a conforming engine mismatches on purpose. The other files in this
// directory compare the same rules with the references, and mismatch on them too.
function is(name, got, want) { print(got === want ? "ok " + name + ": " + got : "SPEC " + name + ": got " + got + ", want " + want); }
function t(name, want, f) { let got; try { got = String(f()); } catch (e) { got = e.name; } is(name, got, want); }

// EvalDeclarationInstantiation: a var or function of an eval uses the function's own `arguments`.
t("var arguments", "number", () => (function () { eval("var arguments = 2"); return typeof arguments; })());
t("function arguments", "function", () => (function () { eval("function arguments() {}"); return typeof arguments; })());
t("block function arguments", "function", () => (function () { eval("{ function arguments() {} }"); return typeof arguments; })());
t("var arguments, no value", "object", () => (function () { eval("var arguments"); return typeof arguments; })());
t("var arguments beside a default", "undefined", () => (function (a = 1) { eval("var arguments"); return typeof arguments; })());
t("closure in a parameter", "number,object", () => (function (get = () => typeof arguments) { eval("var arguments = 2"); return [typeof arguments, get()]; })());

// A let around the eval keeps a block function inside its block. It is no error.
t("let", "number", () => { let f = 1; eval("{ function f() {} }"); return typeof f; });
t("const around a branch", "number", () => { const f = 1; eval("if (1) function f() {}"); return typeof f; });
t("let in a block", "number,undefined", () => { let r; { let f = 1; eval("{ function f() {} }"); r = typeof f; } return [r, typeof f]; });
t("parameter's default", "3", () => (function (f, g = eval("{ function f() {} }")) { return f; })(3));
t("block function", "1", () => { { function f() { return 1; } eval("{ function f() { return 2; } }"); return f(); } });
let outer = 1;
t("global let", "number", () => { (0, eval)("{ function outer() {} }"); return typeof outer; });

// A var does not reset a variable that exists.
t("function, then var", "function", () => { eval("function f() {} var f"); return typeof f; });
t("function, then var in a loop", "function", () => { eval("function f() {} for (var f of []);"); return typeof f; });
t("two evals", "5", () => { eval("var k = 5"); eval("var k"); return k; });
t("two evals, block function", "5", () => { eval("var k = 5"); eval("if (0) { function k() {} }"); return k; });

// A function skips the objects of `with` and a catch parameter on its way out.
t("block function in with", "function,number", () => { const o = { f: 1 }; with (o) eval("{ function f() {} }"); return [typeof f, typeof o.f]; });
t("block function in catch", "number,function", () => { let r; try { throw 1; } catch (f) { eval("{ function f() {} }"); r = typeof f; } return [r, typeof f]; });
t("function in catch", "number,function", () => { let r; try { throw 1; } catch (f) { eval("function f() {}"); r = typeof f; } return [r, typeof f]; });
t("var in catch", "2,", () => { let r; try { throw 1; } catch (f) { eval("var f = 2"); r = f; } return [r, f]; });
t("let behind a catch parameter", "SyntaxError", () => { let e; try { throw 1; } catch (e) { eval("var e"); } });

// A function expression's own name is outside the function, so a variable that an eval adds hides it.
t("own name", "number,number", () => (function me() { eval("var me = 1"); return [typeof me, (() => typeof me)()]; })());
t("own name, assigned", "3", () => (function me() { eval("var me = 1"); me += 2; return me; })());
t("own name, then delete", "true,function", () => (function me() { eval("var me = 1"); return [delete me, typeof me]; })());
t("own name in defaults", "number,number", () => (function me(a = eval("var me = 1"), b = typeof me) { return [typeof me, b]; })());

// An assignment finds its variable before the right side runs, whatever the right side adds or deletes.
t("assignment", "2,1", () => { let x = 0; const inner = (function () { x = (eval("var x = 2"), 1); return x; })(); return [inner, x]; });
t("compound assignment", "2,12", () => { let x = 3; const inner = (function () { x *= (eval("var x = 2"), 4); return x; })(); return [inner, x]; });
t("default in a pattern", "2,1", () => { let x = 0; const inner = (function () { [x = (eval("var x = 2"), 1)] = []; return x; })(); return [inner, x]; });
t("deleted variable", "1,0", () => { let x = 0; const inner = (function () { eval("var x = 5"); x = (delete x, 1); return x; })(); return [inner, x]; });
t("deleted property of with", "2,0", () => { let x = 0; const o = { x: 1 }; with (o) eval("x = (delete o.x, 2)"); return [o.x, x]; });

// The object of `with` is the receiver of a function found in it. An added variable has none.
t("receiver in with", "true", () => { const o = { f() { return this === o; } }; with (o) return eval("f()"); });
t("receiver of an added function", "undefined", () => { with ({}) return (function () { eval("var f = function () { 'use strict'; return typeof this; }"); return f(); })(); });

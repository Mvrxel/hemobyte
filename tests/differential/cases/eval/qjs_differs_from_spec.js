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

// Both references break the specification here, so a conforming engine mismatches on purpose.
function is(name, source, want) {
    let got;
    try { got = String(eval(source)); } catch (e) { got = e.name; }
    print(got === want ? "ok " + name + ": " + got : "SPEC " + name + ": got " + got + ", want " + want);
}
// Only a static field may not be named prototype.
is("field", "Object.keys(new class { prototype = 1; }).join()", "prototype");
is("string", "new class { 'prototype' = 2; }().prototype", "2");
is("static field", "class C { static prototype; }", "SyntaxError");
// super[key] evaluates the key and only then looks up the prototype. A key converted later cannot change it.
const parent = { p: "old" }, other = { p: "new" };
const home = { __proto__: parent, get(key) { return super[key()]; } };
const move = (to, key) => { Object.setPrototypeOf(home, to); return key; };
is("super key", "move(parent), home.get(() => move(other, 'p'))", "new");
is("super key to null", "move(parent), home.get(() => move(null, 'p'))", "TypeError");
is("super key toString", "move(parent), home.get(() => ({ toString: () => move(other, 'p') }))", "old");
// Every part of a class is strict code, wherever the class is.
const fixed = Object.freeze({ p: 1 });
is("heritage", "(class extends (fixed.p = 2, Object) {}), 'sloppy'", "TypeError");
is("computed key", "(class { [(delete fixed.p, 'm')]() {} }), 'sloppy'", "TypeError");
is("heritage eval", "(class extends (eval('var leaked = 1'), Object) {}), typeof leaked", "undefined");
is("undeclared in heritage", "(class extends (undeclared = 1, Object) {}), 'sloppy'", "ReferenceError");
is("after a class", "(class extends Object {}), fixed.p = 2, delete fixed.p, 'sloppy'", "sloppy");

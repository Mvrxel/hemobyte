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

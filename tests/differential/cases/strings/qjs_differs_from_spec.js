// Both references break the specification here, so a conforming engine mismatches on purpose.
function is(name, got, want) { print(got === want ? "ok " + name + ": " + got : "SPEC " + name + ": got " + got + ", want " + want); }
function run(f) { try { return f(); } catch (e) { return e.name; } }
// Annex B CreateHTML converts the attribute with ToString. Only the string itself may not be null or undefined.
is("anchor()", run(() => "a".anchor()), '<a name="undefined">a</a>');
is("link(null)", run(() => "a".link(null)), '<a href="null">a</a>');
is("fontcolor(undefined)", run(() => "a".fontcolor(undefined)), '<font color="undefined">a</font>');
is("fontsize(null)", run(() => "a".fontsize(null)), '<font size="null">a</font>');
is("no string", run(() => "".anchor.call(null)), "TypeError");

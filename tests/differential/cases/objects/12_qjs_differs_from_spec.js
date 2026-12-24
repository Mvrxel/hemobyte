// Both references break the specification here, so a conforming engine mismatches on purpose.
function is(name, got, want) { got = String(got); print(got === want ? "ok " + name + ": " + got : "SPEC " + name + ": got " + got + ", want " + want); }
function err(f) { try { return "no error " + f(); } catch (e) { return e.name; } }
const target = {};
// ObjectDefineProperties converts every descriptor before it defines the first.
is("defineProperties reads all first", [err(() => Object.defineProperties(target, { a: { value: 1 }, b: 1 })), Object.hasOwn(target, "a")], "TypeError,false");
// PutValue rejects a null or undefined base before ToPropertyKey.
let log = [], base;
const key = { toString() { log.push("k"); return "v"; } };
is("right side runs before a null base fails", (err(() => { base[key] = log.push("rhs"); }) + log), "TypeErrorrhs");

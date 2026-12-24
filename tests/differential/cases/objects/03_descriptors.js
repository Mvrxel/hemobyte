// Descriptor rules. Needs: Object.defineProperty, Object.getOwnPropertyDescriptor, accessors, Object.is.
function is(name, got, want) { got = String(got); print(got === want ? "ok " + name + ": " + got : "SPEC " + name + ": got " + got + ", want " + want); }
function err(f) { try { return "no error " + f(); } catch (e) { return e.name; } }
function show(o, k) {
  const d = Object.getOwnPropertyDescriptor(o, k);
  if (!d) return "none";
  const f = (d.enumerable ? "e" : "-") + (d.configurable ? "c" : "-");
  return "value" in d ? (Object.is(d.value, -0) ? "-0" : String(d.value)) + " " + (d.writable ? "w" : "-") + f : (d.get ? "get" : "") + (d.set ? "set" : "") + " " + f;
}
const def = Object.defineProperty;
const o = { a: 1 };
def(o, "b", {}); def(o, "c", { get() {} }); def(o, "a", { value: 2 });
is("assigned, then partly redefined", show(o, "a"), "2 wec");
is("empty descriptor", show(o, "b"), "undefined ---");
is("accessor defaults", show(o, "c"), "get --");
is("field order", [Object.keys(Object.getOwnPropertyDescriptor(o, "a")), Object.keys(Object.getOwnPropertyDescriptor(o, "c"))], "value,writable,enumerable,configurable,get,set,enumerable,configurable");

const t = {};
def(t, "x", { value: 1, writable: true, enumerable: true, configurable: true });
def(t, "x", { set(v) {} });
is("data to accessor keeps e and c", show(t, "x"), "set ec");
def(t, "x", { get() {} });
is("other half is kept", show(t, "x"), "getset ec");
def(t, "x", { writable: true });
is("accessor to data", show(t, "x"), "undefined wec");

const f = {};
def(f, "n", { value: NaN }); def(f, "z", { value: -0 }); def(f, "w", { value: 1, writable: true });
is("same NaN", err(() => def(f, "n", { value: NaN }) === f), "no error true");
is("same -0", err(() => def(f, "z", { value: -0 }) === f), "no error true");
is("0 for -0", err(() => def(f, "z", { value: 0 })), "TypeError");
is("fixed, still writable", [err(() => def(f, "w", { value: 2 }) === f), show(f, "w")], "no error true,2 w--");
is("writable off once", [err(() => def(f, "w", { writable: false }) === f), show(f, "w")], "no error true,2 ---");
is("writable on again", err(() => def(f, "w", { writable: true })), "TypeError");
is("enumerable flip", err(() => def(f, "w", { enumerable: true })), "TypeError");
is("enumerable restated", err(() => def(f, "w", { enumerable: false }) === f), "no error true");
is("kind change", err(() => def(f, "w", { get: undefined })), "TypeError");
const g = () => 1;
def(f, "g", { get: g });
is("same getter", err(() => def(f, "g", { get: g }) === f), "no error true");
is("missing setter named", err(() => def(f, "g", { set: undefined }) === f), "no error true");
is("other getter", err(() => def(f, "g", { get: () => 1 })), "TypeError");
is("mixed descriptor", err(() => def({}, "x", { get: undefined, value: 1 })), "TypeError");
is("getter not callable", err(() => def({}, "x", { get: 1 })), "TypeError");

const log = [];
const desc = Object.create({ get enumerable() { log.push("e"); return 1; } });
for (const k of ["writable", "value", "configurable"]) def(desc, k, { get() { log.push(k[0]); return 1; } });
def(o, "d", desc);
is("descriptor read order, inherited fields count", [log, show(o, "d")], "e,c,v,w,1 wec");

const arr = [1, 2, 3];
def(arr, 1, { get() { return this.length; } });
is("array accessor element", [arr, show(arr, 0), show(arr, 1)], "1,3,3,1 wec,get ec");
arr.push(4);
is("push after an accessor", arr, "1,4,3,4");
const grown = [];
def(grown, 0, { value: 5 });
is("appended with defaults", [grown.length, show(grown, 0)], "1,5 ---");

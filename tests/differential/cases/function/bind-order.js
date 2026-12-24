let log = "";
function f() {}
let original = Object.getPrototypeOf(f);
let other = { get length() { throw 1; }, name: "inherited" };
Object.defineProperty(f, "length", { get() { log += "L"; Object.setPrototypeOf(f, other); return 2; } });
Object.defineProperty(f, "name", { get() { log += "N"; return "renamed"; } });
let bound = f.bind(null, 3);
print(log, bound.name, bound.length, Object.getPrototypeOf(bound) === original);
delete f.length;
delete f.name;
let inherited = Function.prototype.bind.call(f, null);
print(inherited.name, inherited.length, Object.getPrototypeOf(inherited) === other);
Object.defineProperty(f, "length", { get() { throw 7; } });
Object.defineProperty(f, "name", { get() { log += "!"; } });
try { Function.prototype.bind.call(f); } catch (e) { print(e, log); }

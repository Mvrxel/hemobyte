// Stores to script-level names from code compiled on its own, which cannot know how each name was declared. Every
// function runs several times, because an engine may remember where a name lives after its first use.
function attempt(f, x) { try { return f(x); } catch (e) { return e.name + ": " + e.message; } }
const thrice = (f, g = x => x) => print([1, 2, 3].map(x => g(attempt(f, x))).join(" | "));
const store = name => new Function("x", name + " = x; return " + name), swap = name => new Function("x", "const old = " + name + "; " + name + " = x; return old");
const strict = name => new Function("x", "'use strict'; " + name + " = x; return " + name);

let plain = 0;
const fixed = "fixed";
class Shape {}
var loose = 0;
for (const name of ["plain", "fixed", "loose"]) for (const make of [store, swap, strict]) thrice(make(name));
print(plain, fixed, loose);
thrice(new Function("x", "fixed; return fixed += x"));
thrice(new Function("fixed; return fixed++"));
print(fixed, attempt(new Function("fixed; [fixed] = [1]")), fixed);
thrice(store("Shape"));

const early = store("late"), earlySwap = swap("late"), earlyFixed = store("lateFixed"), read = new Function("return late");
const kind = x => String(x).split(":")[0];    // the pins word an uninitialized read differently
for (const f of [early, read, earlySwap, earlyFixed]) thrice(f, kind);
let late = "declared";
const lateFixed = "constant";
print(late); thrice(early); thrice(read); thrice(earlySwap); thrice(earlyFixed);
print(late, lateFixed);

// The same name as a property and as a variable
let size = 0;
const mixed = new Function("o", "size = size + 1; o.size = o.size + size; return size + ' ' + o.size"), box = { size: 10 };
thrice(() => mixed(box));
const boxed = { fixed: 0 }, mixedFixed = new Function("o", "o.fixed = o.fixed + fixed.length; fixed = 1");
thrice(() => mixedFixed(boxed)); print(boxed.fixed, fixed);

// A property of the global object that changes its kind, and one that a later declaration hides
globalThis.property = 0;
const setProperty = store("property");
thrice(setProperty);
Object.defineProperty(globalThis, "property", { configurable: true, get() { return "getter"; }, set(x) { print("setter", x); } });
thrice(setProperty);
delete globalThis.property;
thrice(setProperty);
Object.defineProperty(globalThis, "property", { writable: false });
thrice(setProperty); thrice(strict("property"));

// Scopes in between
const withStore = new Function("o", "x", "with (o) { plain = x; } return plain"), target = { plain: "own" };
print(withStore(target, 1), target.plain, withStore({}, 2), plain);
(0, eval)("plain = 'eval'"); print(plain);
(function () { eval("var plain = 1"); plain = 2; print(plain); })(); print(plain);

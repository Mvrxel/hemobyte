// Sloppy code may assign to a call. The call runs, then the assignment throws without evaluating the value.
function f() { print("f"); return {}; }
function g() { print("g"); }
for (const run of [
    () => { f() = g(); }, () => { f() += g(); }, () => { f()++; }, () => { --f(); }, () => { print((f)() = 1); },
    () => { for (f() in { a: 1 }) print("body"); }, () => { for (f() of []) print("body"); print("empty"); },
    () => { for (f() of { [Symbol.iterator]() { return this; }, next() { return { done: false }; }, return() { print("closed"); return {}; } }) print("body"); },
]) {
    try { run(); } catch (e) { print(e.name, e.message); }
}

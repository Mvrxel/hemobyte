function* f() {
    yield* {
        [Symbol.iterator]() { return this; },
        next() { return {done: false}; },
        return() { print("close", arguments.length); return 0; }
    };
}
for (const op of ["throw", "return"]) {
    const it = f();
    it.next();
    try { it[op](7); } catch (e) { print(e.name, e.message); }
    print(it.next().done);
}
Object.defineProperty(f, "name", { get() { print("unexpected getter"); return "x"; } });
try { new f(); } catch (e) { print(e.name, e.message); }

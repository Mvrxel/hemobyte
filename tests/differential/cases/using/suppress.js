const Saved = SuppressedError;
const direct = Saved(1, 2, "three");
print(Saved.length, direct.name, direct.message, direct.error, direct.suppressed);
print(direct instanceof Error, Object.getPrototypeOf(Saved) === Error);
function bad(n) { return { [Symbol.dispose]() { throw n; } }; }
Saved.prototype.constructor = SuppressedError = function () { throw "wrong"; };
try {
    using a = bad("first"), b = bad("second");
    using c = { get [Symbol.dispose]() { throw undefined; } };
} catch (e) {
    print(e instanceof Saved, e.error, e.suppressed.error, e.suppressed.suppressed);
    print(Object.keys(e).length, Object.hasOwn(e, "message"));
    for (const key of ["error", "suppressed"]) {
        const d = Object.getOwnPropertyDescriptor(e, key);
        print(key, d.writable, d.enumerable, d.configurable);
    }
}
function run() { using r = bad("dispose"); return "return"; }
try { run(); } catch (e) { print(e); }

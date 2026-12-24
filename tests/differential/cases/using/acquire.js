let trace = "";
const proto = {
    get [Symbol.dispose]() {
        trace += "get" + this.n;
        return function () { trace += "call" + this.n + arguments.length; };
    }
};
function acquire() {
    using first = { __proto__: proto, n: 1 }, nil = null;
    using last = { __proto__: proto, n: 2 }, empty = undefined;
    delete proto[Symbol.dispose];
    last.n += 1;
    return () => first.n;
}
print(acquire()(), trace);
for (const item of [1, true, "s", {}, { [Symbol.dispose]: null }, { [Symbol.dispose]: 3 }]) {
    try { using r = item; } catch (e) { print(e.name, e.message); }
}
try {
    using r = { get [Symbol.dispose]() { return r; } };
} catch (e) { print(e.name); }

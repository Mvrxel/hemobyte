const show = (b) => [b.byteLength, b.maxByteLength, b.resizable, b.detached, b.immutable].join();
function attempt(name, f) { let r; try { r = f(); } catch (e) { r = e.name + ": " + e.message; } print(name, String(r)); }

print(Object.getOwnPropertyNames(ArrayBuffer.prototype).join());
print(ArrayBuffer.length, ArrayBuffer.name, Object.prototype.toString.call(new ArrayBuffer(1)));
Object.getOwnPropertyNames(ArrayBuffer.prototype).forEach((k) => {
    const d = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, k), f = d.get || d.value;
    print(k, d.enumerable, d.configurable, d.writable, f.name, f.length, d.set);
});
attempt("call", () => ArrayBuffer(1));
[[1n], [1, { maxByteLength: -1 }]].forEach((a) => { try { new ArrayBuffer(a[0], a[1]); } catch (e) { print(e.name); } });
[undefined, null, 1.9, -0.5, -1, "3", NaN, 2 ** 31, 2 ** 53, Infinity, {}, "x", true, Symbol()].forEach((n) => attempt("new " + String(n), () => show(new ArrayBuffer(n))));
[undefined, null, 7, {}, { maxByteLength: undefined }, { maxByteLength: 4 }, { maxByteLength: 2 }, { maxByteLength: 1 }, { maxByteLength: 2 ** 31 }].forEach((o, i) =>
    attempt("options " + i, () => show(new ArrayBuffer(2, o))));

// Both lengths are converted before either is judged.
const log = [];
attempt("order", () => new ArrayBuffer({ valueOf() { log.push("length"); return 2 ** 31; } }, { get maxByteLength() { log.push("get"); return { valueOf() { log.push("max"); return 2 ** 32; } }; } }));
attempt("bad length first", () => new ArrayBuffer(-1, { get maxByteLength() { log.push("never"); } }));
print(log.join());
print(ArrayBuffer.isView(new ArrayBuffer(1)), ArrayBuffer.isView({}), ArrayBuffer.isView(), ArrayBuffer.isView(1));
print(new ArrayBuffer(2) instanceof ArrayBuffer, Object.getPrototypeOf(new ArrayBuffer(2)) === ArrayBuffer.prototype);

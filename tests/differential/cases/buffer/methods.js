const show = (b) => [b.byteLength, b.maxByteLength, b.resizable, b.detached, b.immutable].join();
function attempt(name, f) { let r; try { r = f(); } catch (e) { r = e.name + ": " + e.message; } print(name, String(r)); }
const fixed = (n) => new ArrayBuffer(n), growing = (n, max) => new ArrayBuffer(n, { maxByteLength: max });

attempt("resize", () => { const b = growing(2, 5); return b.resize(5) + show(b); });
attempt("resize none", () => { const b = growing(2, 5); b.resize(); return show(b); });
attempt("resize past max", () => growing(2, 5).resize(6));
attempt("resize fixed", () => fixed(2).resize(1));
attempt("resize detaches", () => { const b = growing(2, 5); try { b.resize({ valueOf() { b.transfer(); return 1; } }); } catch (e) { return e.message + show(b); } });

[[], [1], [-2], [1, 3], [3, 1], [-100, 100], [1, undefined], [NaN, 2], [1, null], [Infinity], [0, -Infinity], ["1", "-1"], [1.9, 3.9]].forEach((a) =>
    attempt("slice " + a.map(String), () => ArrayBuffer.prototype.slice.apply(fixed(6), a).byteLength));
attempt("slice of resizable", () => show(growing(6, 9).slice(1)));
attempt("slice detached", () => { const b = fixed(4); b.transfer(); return b.slice(); });
attempt("slice argument detaches", () => { const b = fixed(4); return b.slice({ valueOf() { b.transfer(); return 0; } }); });
attempt("slice argument shrinks", () => { const b = growing(6, 9); return b.slice(0, { valueOf() { b.resize(3); return 6; } }); });
attempt("slice argument shrinks outside the range", () => { const b = growing(6, 9); return show(b.slice(1, { valueOf() { b.resize(4); return 3; } })); });
attempt("slice argument grows", () => { const b = growing(4, 9); return show(b.slice(0, { valueOf() { b.resize(9); return -1; } })); });

[undefined, 0, 2, 6].forEach((n) => ["transfer", "transferToFixedLength", "transferToImmutable"].forEach((k) => [fixed(4), growing(4, 6)].forEach((b) =>
    attempt(k + " " + n, () => { const c = b[k](n); return show(b) + " " + show(c); }))));
attempt("transfer past max", () => growing(4, 6).transfer(7));
attempt("transferToFixedLength past max", () => show(growing(4, 6).transferToFixedLength(7)));
attempt("transfer past the limit", () => fixed(4).transfer(2 ** 31));
attempt("transfer converts, then finds it detached", () => { const b = fixed(4); b.transfer(); let n = 0; try { b.transfer({ valueOf() { n++; return 0; } }); } catch (e) { return n + e.message; } });

["resize", "slice", "sliceToImmutable", "transfer", "transferToImmutable", "transferToFixedLength"].forEach((k) => {
    attempt("immutable " + k, () => { let n = 0; try { fixed(4).transferToImmutable()[k]({ valueOf() { n++; return 1; } }); } catch (e) { return n + e.message; } });
    attempt("wrong this " + k, () => ArrayBuffer.prototype[k].call({}));
});
attempt("sliceToImmutable", () => { const b = fixed(6); return show(b.sliceToImmutable(-3, 5)) + show(b); });
attempt("sliceToImmutable argument shrinks", () => { const b = growing(6, 9); return b.sliceToImmutable(0, { valueOf() { b.resize(3); return 6; } }); });
attempt("getter on the prototype", () => ArrayBuffer.prototype.byteLength);
attempt("own byteLength is ignored", () => Object.defineProperty(fixed(3), "byteLength", { value: 99 }).slice().byteLength);

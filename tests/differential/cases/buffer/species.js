const show = (b) => [b.byteLength, b.maxByteLength, b.resizable, b.detached].join();
function attempt(name, f) { let r; try { r = f(); } catch (e) { r = e.name + ": " + e.message; } print(name, String(r)); }
const make = (species, b = new ArrayBuffer(6)) => { b.constructor = { [Symbol.species]: species }; return b; };

const d = Object.getOwnPropertyDescriptor(ArrayBuffer, Symbol.species);
print(d.enumerable, d.configurable, d.get.name, d.set, ArrayBuffer[Symbol.species] === ArrayBuffer);
attempt("arguments", () => { const log = []; const S = function (...a) { log.push(a.join(), new.target === S); return new ArrayBuffer(8); }; return show(make(S).slice(1, 4)) + log; });
attempt("resizable result", () => show(make(function () { return new ArrayBuffer(4, { maxByteLength: 20 }); }).slice(1, 4)));
attempt("too small", () => make(function () { return new ArrayBuffer(2); }).slice(1, 4));
attempt("same buffer", () => { const b = make(function () { return b; }); return b.slice(1, 4); });
attempt("other object", () => make(function () { return {}; }).slice(1, 4));
attempt("other class", () => make(Date).slice(1, 4));
attempt("detached result", () => make(function () { const b = new ArrayBuffer(6); b.transfer(); return b; }).slice(1, 4));
attempt("immutable result", () => make(function () { return new ArrayBuffer(6).transferToImmutable(); }).slice(1, 4));
attempt("detaches the source", () => { const b = make(function (n) { b.transfer(); return new ArrayBuffer(n); }); return b.slice(1, 4); });
attempt("shrinks the source", () => { const b = make(function (n) { b.resize(2); return new ArrayBuffer(n); }, new ArrayBuffer(6, { maxByteLength: 6 })); return b.slice(1, 4); });
attempt("null", () => show(make(null).slice(1, 4)));
attempt("undefined", () => show(make(undefined).slice(1, 4)));
attempt("arrow", () => { try { make(() => {}).slice(1, 4); } catch (e) { return e.name; } });
attempt("constructor undefined", () => { const b = new ArrayBuffer(6); b.constructor = undefined; return show(b.slice(1, 4)); });
attempt("constructor primitive", () => { const b = new ArrayBuffer(6); b.constructor = 3; return b.slice(1, 4); });
attempt("sliceToImmutable ignores it", () => show(make(function () { throw 1; }).sliceToImmutable(4)));

const log = [];
const attempt = f => { log.length = 0; let r; try { r = String(f()); } catch (e) { r = e.name; } print([r, ...log].join(" ")); };
// new.target supplies the prototype, and reading it can still move the buffer.
class Sub extends DataView {}
attempt(() => { const s = new Sub(new ArrayBuffer(4), 1); s.setInt8(0, 7); return s.getInt8(0) + " " + (s instanceof Sub) + " " + s.byteLength; });
const target = act => { const f = function () {}.bind(); Object.defineProperty(f, "prototype", { get() { log.push("prototype"); if (act) act(); return null; } }); return f; };
for (const act of [undefined, b => b.transfer(), b => b.resize(3), b => b.resize(5), b => b.resize(20)]) for (const args of [[4], [4, 4], [4, 1]]) {
  const b = new ArrayBuffer(8, { maxByteLength: 20 });
  attempt(() => { const w = Reflect.construct(DataView, [b, ...args], target(act && (() => act(b)))); return w.byteLength + " " + (Object.getPrototypeOf(w) === DataView.prototype); });
}

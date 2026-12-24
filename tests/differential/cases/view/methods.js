const kinds = ["Int8", "Uint8", "Int16", "Uint16", "Int32", "Uint32", "BigInt64", "BigUint64", "Float16", "Float32", "Float64"];
const attempt = f => { try { const v = f(); return typeof v + " " + (Object.is(v, -0) ? "-0" : String(v)); } catch (e) { return typeof e === "string" ? e : e.name; } };
const buffer = new ArrayBuffer(24), view = new DataView(buffer, 3, 20);
const dump = () => { const all = new DataView(buffer); let s = ""; for (let i = 0; i < 24; i++) s += (all.getUint8(i) + 256).toString(16).slice(1); return s; };

print(typeof DataView, DataView.name, DataView.length, Object.prototype.toString.call(view), view.buffer === buffer, view.byteLength, view.byteOffset);
print(Object.getOwnPropertyNames(DataView.prototype).join());
["buffer", "byteLength", "getInt8", "setFloat64", Symbol.toStringTag].forEach(k => {
  const d = Object.getOwnPropertyDescriptor(DataView.prototype, k), f = d.get || d.value;
  print(String(k), d.writable, d.enumerable, d.configurable, typeof d.set, typeof f === "function" ? f.name + "/" + f.length : f);
});

// Every kind, both byte orders, at an odd offset: the bytes, then what comes back.
const numbers = [0, -0, 1, -1, 1.5, 2.5, -1.9, 127, 128, 255, 256, 32768, 65504, 65519.99, 65520, 2 ** 31, -(2 ** 31) - 1, 2 ** 32 + 5, 2 ** 53, 1e39, -1e300, 1.5e-323, 3.278255462646484375e-7, 3.874301910400390625e-7, 1.00048828125, 1.0004882812504547, 16777217, Infinity, -Infinity];
const bigs = [0n, 1n, -1n, 2n ** 63n, -(2n ** 63n) - 1n, 2n ** 64n + 5n, 0x1122334455667788n, 123456789012345678901234567890n];
kinds.forEach(kind => (kind[0] === "B" ? bigs : numbers).forEach(v => {
  const before = attempt(() => view["set" + kind](1, v)), big = dump(), b = attempt(() => view["get" + kind](1)), swapped = attempt(() => view["get" + kind](1, true));
  view["set" + kind](1, v, true);
  print(kind, String(v), before, big.slice(8, 24), b, swapped === "number NaN" ? "NaN" : swapped, dump().slice(8, 24), attempt(() => view["get" + kind](1, 1)));
}));
kinds.forEach(kind => print(kind, attempt(() => view["set" + kind](0, "12")), attempt(() => view["get" + kind]()), attempt(() => view["set" + kind](0, true)), attempt(() => view["get" + kind](0, "x")), attempt(() => view["set" + kind](0)), attempt(() => view["set" + kind](0, kind[0] === "B" ? 1 : 1n)), attempt(() => view["set" + kind](0, Symbol()))));
view.setFloat64(0, NaN); print(view.getFloat64(0)); view.setFloat32(0, NaN); print(view.getFloat32(0)); view.setFloat16(0, NaN); print(view.getFloat16(0));

// Payloads that would be tagged values if a NaN were kept as it is.
[0x7ff0000000000001n, 0xfff9000000000007n, 0xfffa000000000003n, 0xfffc000000000001n, 0xfffd000000000001n, 0xffffffffffffffffn].forEach(bits => { view.setBigUint64(0, bits); const v = view.getFloat64(0); print(typeof v, v, v + 1, -v, [v].length, v === v); });
view.setUint32(0, 0xffe00001); print(view.getFloat32(0)); view.setUint16(0, 0xffff); print(view.getFloat16(0));

[1, 2, 4, 8].forEach(size => { const k = { 1: "Uint8", 2: "Uint16", 4: "Uint32", 8: "BigUint64" }[size]; print(size, attempt(() => view["get" + k](20 - size)), attempt(() => view["get" + k](21 - size)), attempt(() => view["set" + k](21 - size, size === 8 ? 1n : 1))); });
[-1, -0.5, 1.9, "2", null, undefined, NaN, Infinity, 2 ** 53 - 1, 2 ** 53, 2 ** 64, 1n, {}, Symbol()].forEach(pos => print(attempt(() => view.getUint8(pos))));
const range = v => v.byteOffset + "+" + v.byteLength;
print(attempt(() => new DataView()));
[undefined, {}, 1, view].forEach(b => print(attempt(() => new DataView(b))));
[24, 25, -1, 1n, 2 ** 53].forEach(offset => print(attempt(() => range(new DataView(buffer, offset)))));
[["2", null], [4, 20], [4, 21], [4, undefined], [0, -1]].forEach(a => print(attempt(() => range(new DataView(buffer, a[0], a[1])))));
print(attempt(() => DataView(buffer)), attempt(() => DataView.prototype.byteLength), attempt(() => DataView.prototype.getInt8.call({}, 0)), attempt(() => DataView.prototype.setInt8.call(buffer, 0, 0)), attempt(() => new view.getInt8(0)));

// An immutable buffer refuses every setter before it converts anything.
const fixed = new DataView(new ArrayBuffer(8).transferToImmutable()), touched = [];
const touch = { valueOf() { touched.push("converted"); return 0; } };
print(attempt(() => fixed.setInt8(touch, touch)), attempt(() => fixed.setFloat64(-1, touch)), attempt(() => fixed.setBigInt64(0, 1)), touched.length, attempt(() => fixed.getInt8(touch)), touched.length);

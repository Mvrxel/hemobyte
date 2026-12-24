let log = [];
const attempt = f => { log = []; let r; try { const v = f(); r = typeof v + " " + String(v); } catch (e) { r = typeof e === "string" ? e : e.name; } print([r].concat(log).join(" ")); };
const on = (name, value, act) => ({ valueOf() { log.push(name); if (act) act(); return value; } });
const make = (length, max) => max === undefined ? new ArrayBuffer(length) : new ArrayBuffer(length, { maxByteLength: max });

// Conversions run in order, before the checks that need the buffer.
const v = new DataView(make(8));
attempt(() => v.setInt16(on("pos", 1), on("value", 2), on("little", 0)));
attempt(() => v.setInt16(on("pos", 7), on("value", 2)));
attempt(() => v.setInt16(on("pos", -1), on("value", 2)));
attempt(() => v.setBigInt64(on("pos", 100), on("value", 2)));
attempt(() => v.getInt16(on("pos", 7), on("little", 0)));
attempt(() => v.setInt8(on("pos", 0, () => { throw "stop"; }), on("value", 1)));
attempt(() => DataView.prototype.setInt8.call({}, on("pos", 0), 1));

// Detached by a conversion.
["Int8", "Float64", "BigInt64"].forEach(kind => {
  const value = kind === "BigInt64" ? 1n : 1;
  let b = make(16), w = new DataView(b, 8);
  attempt(() => w["get" + kind](on("pos", 0, () => b.transfer())));
  b = make(16); w = new DataView(b, 8);
  attempt(() => w["set" + kind](0, on("value", value, () => b.transfer())));
  attempt(() => w["get" + kind](1000));
  attempt(() => w.buffer === b);
});
// Resized by a conversion: shrunk below the element, then grown so that it fits.
[8, 11, 12, 32].forEach(n => {
  const b = make(16, 32), fixed = new DataView(b, 4, 8), tracks = new DataView(b, 4);
  attempt(() => fixed.setUint32(4, on("value", 0x01020304, () => b.resize(n))));
  attempt(() => n >= 12 ? fixed.getUint32(4) + " " + fixed.byteLength + " " + fixed.byteOffset : "short");
  attempt(() => tracks.byteLength + " " + tracks.byteOffset);
  attempt(() => tracks.setUint16(on("pos", 26, () => b.resize(32)), on("value", 0xabcd)));
  attempt(() => tracks.getUint8(26) + " " + tracks.getUint8(27) + " " + tracks.byteLength + " " + new DataView(b).getUint8(30));
});
// The constructor converts both arguments before it settles on a range.
attempt(() => { const b = make(8, 20); return new DataView(b, on("offset", 4, () => b.resize(6)), on("length", 2)).byteLength; });
attempt(() => { const b = make(8, 20); return new DataView(b, on("offset", 4, () => b.resize(6)), on("length", 3)).byteLength; });
attempt(() => { const b = make(8, 20); return new DataView(b, on("offset", 9), on("length", 3)).byteLength; });
attempt(() => { const b = make(8); return new DataView(b, on("offset", 0, () => b.transfer()), on("length", 3)).byteLength; });
attempt(() => { const b = make(8); return new DataView(b, on("offset", 0), on("length", 3, () => b.transfer())).byteLength; });

// A view keeps its buffer, and the result of a conversion that allocates is not lost.
let sum = 0n;
for (let i = 0; i < 200; i++) {
  const w = new DataView(make(16));
  w.setBigUint64({ valueOf() { for (let j = 0; j < 5; j++) make(64); return 8; } }, { valueOf() { return BigInt(i) << 40n; } });
  sum += w.getBigUint64({ valueOf() { for (let j = 0; j < 5; j++) make(64); return 8; } });
}
print(String(sum));

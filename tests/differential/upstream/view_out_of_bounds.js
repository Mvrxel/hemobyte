const attempt = f => { try { return String(f()); } catch (e) { return e.name + ": " + e.message; } };
const buffer = new ArrayBuffer(8, { maxByteLength: 16 }), fixed = new DataView(buffer, 4, 4), tracks = new DataView(buffer, 6);
buffer.resize(5);
print("fixed", attempt(() => fixed.byteLength), attempt(() => fixed.byteOffset), attempt(() => fixed.getInt8(0)), attempt(() => fixed.getInt8(4)));
print("tracks", attempt(() => tracks.byteLength), attempt(() => tracks.byteOffset), attempt(() => tracks.setInt8(0, 1)));
buffer.transfer();
print("detached", attempt(() => fixed.byteLength), attempt(() => fixed.byteOffset), attempt(() => fixed.getInt8(100)));

// The sign and payload of a NaN that a script can see.
const view = new DataView(new ArrayBuffer(8)), hex = () => view.getBigUint64(0).toString(16);
for (const bits of [0x7ff8000000000000n, 0xfff8000000000001n]) { view.setBigUint64(0, bits); view.setFloat64(0, view.getFloat64(0)); print(hex()); }
view.setFloat32(0, NaN); print(hex()); view.setFloat16(0, NaN); print(hex());

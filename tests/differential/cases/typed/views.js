const a = Uint16Array.of(7, 13, 19, 31, 43, 79);
const b = new Uint16Array(a.buffer, 2, 4), c = b.subarray(-3, -1), d = b.slice(1, 3);
print(a.join(), b.join(), c.join(), d.join());
print(c.buffer === a.buffer, d.buffer === a.buffer, c.byteLength, c.byteOffset, d.byteOffset);
c.set([65535, 8]); print(a.join(), d.join(), b.at(-1));
a.set(a.subarray(0, 4), 2); print(a.join());
a.set(a.subarray(2), 0); print(a.join());
b.set(Int8Array.of(-1, -5), 1); print(a.join(), new Int8Array(b).join());
const bytes = new Uint8Array(b.buffer, 3, 5);
print(bytes.join(), bytes.subarray(3, -2).byteOffset, b.slice(3, 1).length);
const f = Float64Array.of(NaN, -0, 1.5, 257.25), g = new Uint8ClampedArray(4);
g.set(f); print(g.join(), 1 / f.slice(1)[0]);
function bad(f) { try { f(); print("no throw"); } catch (e) { print(e.name); } }
bad(() => new Int16Array(bytes.buffer, 1)); bad(() => new Float64Array(a.buffer));
bad(() => new Uint32Array(a.buffer, 4, 3)); bad(() => a.set([], -1)); bad(() => b.set([9], Infinity));
bad(() => a.set(BigInt64Array.of(1n))); bad(() => new BigUint64Array([1]));
const u = Uint32Array.of(0x7fc00011, 0x80000000, 0xffc01122);
const floats = new Float32Array(u.buffer);
print(new Uint32Array(floats.slice().buffer).join(), new Uint32Array(new Float32Array(floats).buffer).join());

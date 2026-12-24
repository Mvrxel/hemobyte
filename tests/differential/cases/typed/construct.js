const types = [Int8Array, Uint8Array, Uint8ClampedArray, Int16Array, Uint16Array,
  Int32Array, Uint32Array, BigInt64Array, BigUint64Array, Float16Array, Float32Array, Float64Array];
const base = Object.getPrototypeOf(Uint8Array), proto = base.prototype;
print(base.name, base.length, base.from.length, base.of.length, typeof TypedArray);
print(proto.values === proto[Symbol.iterator], proto.toString === Array.prototype.toString);
for (let i = 0; i < types.length; ++i) {
  const C = types[i], big = i === 7 || i === 8;
  const a = new C(big ? [-1n, 2n ** 63n, 2n ** 64n + 9n] : [-1.75, 2.5, 3.5, 257, NaN, Infinity]);
  print(C.name, C.length, C.BYTES_PER_ELEMENT, a.BYTES_PER_ELEMENT, a.length, a.byteOffset, a.byteLength);
  print(a[Symbol.toStringTag], a.join(), Object.getPrototypeOf(C) === base,
    Object.getPrototypeOf(C.prototype) === proto, C[Symbol.species] === C);
  const b = new C(a);
  print(b.buffer !== a.buffer, b.join(), b instanceof C, b instanceof base);
}
print(new Uint8Array("3.9").join(), new Uint8Array(-0.4).length, new Int32Array(null).length);
print(new Uint8Array({0: 258, 2: 77, length: 3.9}).join(), Uint8Array.from("429").join());
function bad(f) { try { f(); print("no throw"); } catch (e) { print(e.name); } }
bad(() => base()); bad(() => new base()); bad(() => Int8Array()); bad(() => new Float64Array(Infinity));
bad(() => new Int32Array(-1)); bad(() => new Uint16Array(1n)); bad(() => new BigInt64Array(new Uint8Array(0)));
bad(() => new Uint32Array([1n])); bad(() => proto.at.call([], 1)); bad(() => Uint8Array.from([], null));

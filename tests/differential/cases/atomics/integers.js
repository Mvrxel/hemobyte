const A = Atomics;
for (const C of [Int8Array, Uint8Array, Int16Array, Uint16Array, Int32Array,
                 Uint32Array, BigInt64Array, BigUint64Array]) {
  const all = new C(5), a = all.subarray(1, 4);
  const wide = C.BYTES_PER_ELEMENT === 8;
  const n = x => wide ? BigInt(x) : x;
  const high = wide ? 2n ** 64n - 1n : 4294967295.75;
  const results = [A.store(a, '1.9', high), A.load(a, 1), A.add(a, 1, n(1)),
    A.sub(a, 1, n(1)), A.compareExchange(a, 1, n(-1), n(240)),
    A.compareExchange(a, 1, n(0), n(7)), A.and(a, 1, n(63)),
    A.or(a, 1, n(129)), A.xor(a, 1, n(255)), A.exchange(a, 1, n(11))];
  print(C.name, results.join(), all.join());
}
const u = new Uint8Array(1);
for (const n of [-0, NaN, -3.5, 257, Infinity]) {
  const r = A.store(u, 0, n);
  print(r, Object.is(r, -0), u[0]);
}
print([1, 2, '4.9', 8, 3, 4294967300].map(A.isLockFree).join(), A.pause());
for (const arg of [-2, 0.5, Infinity, {valueOf() { throw 'coerced'; }}]) {
  try { print(A.pause(arg)); } catch (e) { print(e.name); }
}

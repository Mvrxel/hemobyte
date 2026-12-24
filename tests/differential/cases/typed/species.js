// Both pins check from's constructor after reading the source. A typed constructor rejects
// a different content type immediately, but species writes convert just the values copied.
const a = Uint8Array.of(2, 3, 4), b = new BigInt64Array(3);
function probe(f) { try { print(f()); } catch (e) { print(e.name || e); } }
probe(() => Uint8Array.from.call({}, {get length() {throw "length";}}));
probe(() => new BigUint64Array(new Uint8Array()));
probe(() => b.set(a.subarray(3)));
probe(() => b.set(a)); probe(() => a.set(b));
a.constructor = {[Symbol.species]: BigUint64Array};
probe(() => a.map(x => BigInt(x * 2)).join());
probe(() => a.filter(() => false).length); probe(() => a.slice(0, 0).length);
probe(() => a.slice(1).length);
const u = Int8Array.of(3, 5, 7, 9);
u.constructor = {[Symbol.species]: function(n) { return new Int8Array(u.buffer, 1, n); }};
print(u.slice(0, 3).join(), u.join());
Object.defineProperty(u, "length", {value: 1});
print(Array.from(u).join(), u.join(), u.indexOf(3, 2), u.findLastIndex(x => x > 0));

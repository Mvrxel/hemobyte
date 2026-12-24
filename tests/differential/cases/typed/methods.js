const a = Int16Array.of(12, 2, -3, 2, 4);
print(a.includes(2, -2), a.indexOf(2, 2), a.lastIndexOf(2, -3), a.at(-6), a.at(-2));
print(a.find(x => x > 2), a.findLast(x => x > 2), a.findIndex(x => x === 2), a.findLastIndex(x => x === 2));
print(a.every(x => x < 10), a.some(x => x < 0), a.reduce((x, y) => x - y), a.reduceRight((x, y) => x - y, 50));
const trace = []; a.forEach((x, i, v) => trace.push(i + ":" + (v === a ? x : "wrong"))); print(trace.join(";"));
print(a.map((v, i) => v * i).join(), a.filter(x => x % 2 === 0).join(), a.toLocaleString());
print(a.toReversed().join(), a.reverse() === a, a.join("::"));
print(a.copyWithin(-3, 1).join(), a.fill(8, -2).join(), a.with(-1, 99).join(), a.join());
const b = Float64Array.of(12, NaN, 0, -0, -Infinity, Infinity, -3.5, NaN), c = b.toSorted();
print(b.includes(NaN), b.indexOf(NaN), b.lastIndexOf(-0), c.join(), 1 / c[2], 1 / c[3]);
print(Int8Array.of(5, 3, 4, 9, 8).sort((x, y) => x % 2 - y % 2).join());
print(BigInt64Array.of(-1n, 2n, -9n, 1n).sort().join(), BigUint64Array.of(-1n, 0n, 4n).sort().join());
const it = a.entries(); print(it.next().value.join(), it.next().value.join(), a.keys().next().value, a.values().next().value);
print(Array.from(a).join(), a[Symbol.iterator] === a.values, String(a));
try { new Int8Array().reduce((x, y) => 0); } catch (e) { print(e.name); }

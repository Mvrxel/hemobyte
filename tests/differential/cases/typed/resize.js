const b = new ArrayBuffer(9, {maxByteLength: 32});
const a = new Uint16Array(b, 2), fixed = new Uint16Array(b, 2, 3);
const tail = a.subarray(1), part = a.subarray(1, 3);
function info(v) { return [v.length, v.byteOffset, v.byteLength, v.buffer === b].join(":"); }
function test(f) { try { print(f()); } catch (e) { print(e.name); } }
a.set([3, 4, 5]); print(info(a), info(fixed), info(tail), info(part));
const it = a.values(); print(it.next().value);
b.resize(1); print(info(a), info(fixed), info(tail)); test(() => it.next().value);
b.resize(12); a.set([10, 20, 30, 40, 50]); print(info(a), info(tail), info(part), it.next().value);
const shrink = (size, n) => ({valueOf() { b.resize(size); return n; }});
print(a.slice(shrink(6, 1), 4).join(), info(fixed));
test(() => fixed.join()); test(() => a.at(shrink(4, 1)));
b.resize(10); a.fill(7); a.copyWithin(0, shrink(6, 1), 4); print(a.join());
b.resize(10); a.set({get length() {b.resize(6); return 3;}, 0: 14, 1: shrink(4, 18), 2: 20});
print(a.join(), info(part));
b.resize(12); a.set([1, 2, 3, 4, 5]);
print(a.map((v, i) => { if (i === 1) b.resize(6); return v === undefined ? 9 : v; }).join());
const moved = b.transfer(); print(info(a), info(fixed), new Uint16Array(moved).join());
test(() => a.set([])); test(() => a.slice()); test(() => a.subarray()); test(() => a.values());

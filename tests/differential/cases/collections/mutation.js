const map = new Map();
for (let i = 0; i < 8; i++) map.set(i, i);
const a = map.keys(), b = map.entries();
print(a.next().value, a.next().value, a.next().value, a.next().value, b.next().value.join(":"));
map.delete(0); map.delete(1); map.delete(4); map.delete(7);
map.set(5, 50).set(0, 10);
print(b.next().value.join(":"), a.next().value, a.next().value, a.next().value, a.next().done);
map.clear();
map.set(9, "nine").set(10, "ten");
print(a.next().done, b.next().value.join(":"), b.next().value.join(":"), b.next().done);

const scope = {}, seen = [];
map.forEach(function (v, k, m) {
    if (this !== scope || m !== map) throw Error("wrong receiver");
    seen.push(k + ":" + v);
    if (k === 9) { m.delete(10); m.set(11, "eleven"); }
    if (k === 11) { m.clear(); m.set(12, "twelve"); }
}, scope);
print(seen.join(","));
const set = new Set([1, 2, 3]);
set.forEach(function (v, k, s) {
    if (v !== k || s !== set) throw Error("wrong callback arguments");
    print(v);
    if (v === 1) { s.delete(2); s.add(2); }
});
const pairs = set.entries();
print(pairs.next().value.join(":"), pairs.next().value.join(":"), pairs.next().value.join(":"), pairs.next().done);
const first = Symbol("same"), second = Symbol("same");
const numbers = new Set([42, BigInt(42), BigInt(43) - BigInt(1), first, second, first]);
print(numbers.size, numbers.has(BigInt(41) + BigInt(1)), numbers.has(Symbol("same")));

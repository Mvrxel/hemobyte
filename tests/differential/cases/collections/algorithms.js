const m = new Map([[1, undefined]]);
print(m.getOrInsert(1, 2), m.getOrInsert(2, 3), m.size);
print(m.getOrInsertComputed(1, () => { throw Error("must not run"); }));
print(m.getOrInsertComputed(-0, k => { m.clear(); m.set(0, "inner"); return 1 / k; }), m.size, m.get(0));
try { m.getOrInsertComputed(0, null); } catch (e) { print(e.name, e.message); }
const groups = Map.groupBy([1, 2, 3, 4], (v, i) => i % 2 ? NaN : -0);
print(groups instanceof Map, groups.size, groups.get(0).join(","), groups.get(NaN).join(","));
function members(set) {
    const all = [];
    set.forEach(v => all.push(v));
    return all.join(",");
}
const a = new Set([4, 1, 2]), b = new Set([2, 1]);
print(members(a.union(b)), members(a.intersection(b)), members(b.intersection(a)), members(a.difference(b)));
print(a.isDisjointFrom(b), b.isSubsetOf(a), a.isSupersetOf(b), a.isSubsetOf(b), b.isSupersetOf(a));
const log = [];
const other = {
    get size() { log.push("size"); return 2; },
    get has() { log.push("has"); return x => { log.push("h" + x); return x < 4; }; },
    get keys() { log.push("keys"); return () => [2, 2, 1, 5, 5].values(); }
};
print(members(a.symmetricDifference(other)), members(a.intersection(other)));
print(a.isSubsetOf(other), b.isSubsetOf(other), log.join(","));
let closed = 0;
const early = {
    size: 1, has() {},
    keys() {
        let n = 0;
        return {
            next() { return {value: 2, done: n++ > 0}; },
            return() { closed++; return {}; }
        };
    }
};
print(a.isDisjointFrom(early), new Set([1]).isSupersetOf(early), closed);
const invalid = [{}, {size: -1}, {size: 1}, {size: 2, has() {}}];
for (let i = 0; i < invalid.length; i++) {
    try { a.union(invalid[i]); } catch (e) { print(e.name); }
}

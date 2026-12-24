const r = new RegExp("(?:)", "gu");
r.lastIndex = 1;
const it = r[Symbol.matchAll]("a😀b");
r.lastIndex = 0;
print(it[Symbol.toStringTag], it[Symbol.iterator]() === it);
print(it.next().value.index, it.next().value.index, it.next().value.index, it.next().done, it.next().done, r.lastIndex);
const one = new RegExp("a")[Symbol.matchAll]("aa");
print(one.next().value.index, one.next().done);
try { ({ next: it.next }).next(); } catch (e) { print(e.name); }

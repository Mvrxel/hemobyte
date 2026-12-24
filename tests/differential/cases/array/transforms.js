const a = [3, , 1, undefined, 2];
const b = a.toReversed(), c = a.with(-1, 5), d = a.toSpliced(2, 2, 9);
print(b.join() + " " + (3 in b) + " " + c.join() + " " + (1 in c) + " " + d.join() + " " + (1 in d));
print(a.toSorted().join() + " " + (4 in a.toSorted()) + " " + a.join());
a.sort();
print(a.join() + " " + (3 in a) + " " + (4 in a));
const x = [2, , 1, , 3];
const cut = x.splice(1, 2, "a", "b", "c");
print(cut.join() + " " + (0 in cut) + " " + x.join() + " " + (4 in x));
x.copyWithin(1, 0, 5).fill("z", -4, -2).reverse();
print(x.join() + " " + (0 in x) + " " + x.shift() + " " + x.unshift(7, 8));
print(x.splice(1, 4).join() + " " + x.join());
print([1, , [2, , [3]]].flat(2).concat([, 4]).join());
print([1, , 2].flatMap((n, i) => [i, , n]).join());
const records = [21, 10, 11, 20];
print(records.sort((a, b) => a % 10 - b % 10).join());
try { records.sort(() => { throw "stop"; }); } catch (e) { print(e + " " + records.join()); }

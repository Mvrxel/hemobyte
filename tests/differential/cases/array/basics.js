function show(a) {
  let s = a.length + ":";
  for (let i = 0; i < a.length; ++i) s += (i in a ? a[i] : "_") + ";";
  print(s);
}
show(Array(3));
show(new Array("3"));
show(Array.of(3));
const a = new Array(4, undefined, null);
print(Array.isArray(a) + " " + Array.isArray(Array.prototype) + " " + Array.isArray({ length: 2 }));
print(Array(-0).length + " " + Array(4294967295).length);
for (let i = 0; i < 4; ++i) {
  try { Array([-1, 0.5, NaN, 4294967296][i]); } catch (e) { print(e.name); }
}
delete a[0];
print(a.push(NaN, "文", undefined) + " " + a.join("·"));
print(a.indexOf(undefined) + " " + a.lastIndexOf(undefined, -2) + " " + a.includes(NaN) + " " + a.indexOf(NaN));
print(a.pop() + " " + a.at(-1) + " " + a.length);
show(a.slice(-9, -1));
show(Array.from(a));
show(Array.from("a\ud83d\ude00b"));
show(Array.from({ 1: 4, length: 2.8 }, function (v, i) { return this.n + i + (v || 0); }, { n: 10 }));
const live = [10, 20];
show(Array.from(live, (v, i) => { if (i === 0) live.push(30); return v; }));

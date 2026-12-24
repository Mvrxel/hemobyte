// No iterable inputs, symbols, array helpers, or spread needed for the first smoke test.
var m = new Map(), s = new Set(), a = {}, b = {};
print(m.size, s.size, m.set(a, 1) === m, s.add(a) === s);
print(m.get(a), m.get(b), s.has(a), s.has(b));
m.set(undefined, undefined).set(null, "null").set(false, "false");
print(m.size, m.has(undefined), m.get(undefined), m.has(true), m.get(null), m.get(false));
var text = "abcdefghijklmnopqrstuvwxyz0123456789";
m.set(text + text, "long").set("\u0101\u0108", 1).set("\u0102\u0001", 2);
print(m.get("abcdefghijklmnopqrstuvwxyz0123456789abcdefghijklmnopqrstuvwxyz0123456789"),
      m.get("\u0101\u0108"), m.get("\u0102\u0001"));
var nan = 0 / 0;
s.add(nan).add(-nan).add(-0).add(0).add(1).add(1.0).add("1");
print(s.size, s.has(0 / 0), s.has(-0), s.delete(nan), s.delete(nan), s.has(nan));
var it = s.values();
print(it.next().value === a, 1 / it.next().value, it.next().value, it.next().value, it.next().done);
s.add(10);
print(it.next().done, m.delete(b), m.delete(a), m.has(a), m.clear(), m.size, s.clear(), s.size);
for (var i = 0; i < 4096; i++) m.set(i, i + 1);
var total = 0;
for (var i = 0; i < 4096; i++) total += m.get(i);
print(m.size, total);

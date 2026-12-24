function show(name, f) {
    let r;
    try { r = f(); } catch (e) { r = e.name + ": " + e.message; }
    print(name, String(r));
}
for (const k of [undefined, null, 1, "s", true, 1n, NaN, Symbol.for("shared")]) {
    const m = new WeakMap(), s = new WeakSet(), name = String(k);
    show("read " + name, () => [m.has(k), m.get(k), m.delete(k), s.has(k), s.delete(k)].join());
    show("set " + name, () => m.set(k, 1));
    show("add " + name, () => s.add(k));
    show("insert " + name, () => m.getOrInsert(k, 1));
    show("compute " + name, () => m.getOrInsertComputed(k, () => print("ran")));
    show("compute, bad callback " + name, () => m.getOrInsertComputed(k, 1));
}
const o = {}, y = Symbol("own");
show("good", () => { const m = new WeakMap([[o, 1], [y, 2], [print, 3]]); return [m.get(o), m.get(y), m.get(print), m.delete(y), m.has(y)].join(); });
show("self", () => { const m = new WeakMap(); return m.set(m, m).get(m) === m; });
show("callback stores first", () => { const m = new WeakMap(); return m.getOrInsertComputed(o, (k) => { m.set(k, "inner"); return "outer"; }) + m.get(o); });
show("WeakMap method on Map", () => WeakMap.prototype.get.call(new Map(), o));
show("Map method on WeakMap", () => Map.prototype.get.call(new WeakMap(), o));
show("WeakSet method on WeakMap", () => WeakSet.prototype.has.call(new WeakMap(), o));
show("no new", () => WeakSet());
show("bad entry closes", () => {
    const log = [];
    const it = { [Symbol.iterator]: () => ({ next: () => ({ value: [1, 2], done: false }), return: () => { log.push("closed"); return {}; } }) };
    try { new WeakMap(it); } catch (e) { log.push(e.message); }
    return log.join();
});

function show(it) {
    const r = it.next();
    print(r.value, r.done);
}

const a = [10, , 30];
const it = a.values();
print(a.values === a[Symbol.iterator], it[Symbol.iterator]() === it);
show(it);
show(it);
a[2] = 42;
a[3] = 99;
show(it);
show(it);
show(it);
a[4] = 100;
show(it);

const keys = a.keys();
show(keys);
show(keys);
const entries = a.entries();
let p = entries.next().value;
let q = entries.next().value;
print(p !== q, p.length, p[0], p[1], q[0], q[1]);

const chars = "a\ud83d\udc9c\ud800x\udc00"[Symbol.iterator]();
show(chars);
print(chars.next().value === "\ud83d\udc9c");
print(chars.next().value === "\ud800");
show(chars);
print(chars.next().value === "\udc00");
show(chars);
show(chars);

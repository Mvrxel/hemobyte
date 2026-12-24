function write(o, n) { o.x = n; }
function read(o) { return o.x; }
var gets = 0, sets = 0, hits = 0;
var p = new Proxy({}, {
    get(t, k, r) { gets++; return Reflect.get(t, k, r); },
    set(t, k, v, r) { sets++; return Reflect.set(t, k, v + 1, r); },
    has(t, k) { hits++; return Reflect.has(t, k); }
});
for (var i = 0; i < 4; i++) {
    write(Object.create(null), -1); write(p, i);
    var a = Object.create(p);
    print(read(p), read(a), "x" in a);
    write(a, i + 10); print(read(a), Object.hasOwn(a, "x"));
}
print(gets, sets, hits);

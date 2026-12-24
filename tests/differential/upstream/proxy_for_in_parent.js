var log = "", parent = { b: 9, c: 3 }, t = { a: 1, b: 2 };
var p = new Proxy(t, {
    ownKeys(t) { log += "O"; return ["b", "a"]; },
    getOwnPropertyDescriptor(t, k) { log += "D" + k; return Reflect.getOwnPropertyDescriptor(t, k); },
    getPrototypeOf() { log += "P"; return parent; }
});
for (var k in p) { log += "Y" + k; delete t.a; }
print(log);
log = "";
var child = Object.create(p); child.b = 7;
for (var k in child) log += "Y" + k;
print(log);
log = ""; var a = [1]; Object.setPrototypeOf(a, p);
for (var k in a) log += "Y" + k;
print(log);

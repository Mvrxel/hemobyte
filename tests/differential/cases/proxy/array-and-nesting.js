var trace = "", t = [1, 2], p = new Proxy(t, { get(t, k, r) { trace += String(k) + "/"; return Reflect.get(t, k, r); } });
var a = new Proxy(p, {});
print(Array.isArray(a), Object.prototype.toString.call(a), a.push(3), t.join());
print(JSON.stringify(a), trace);
print(JSON.stringify({ x: 1, y: 2 }, new Proxy(["y"], {})));
print(Reflect.ownKeys(a).join(), Object.keys(a).join());
var rev = Proxy.revocable(t, {}), outer = new Proxy(rev.proxy, {}); rev.revoke();
try { Array.isArray(outer); } catch (e) { print(e.name); }
var f = new Proxy(new Proxy((n) => n * 2, {}), { apply(t, r, args) { return t(args[0]) + 1; } });
print(typeof f, f(8));
var z = new Proxy(new Proxy(Object.freeze({ n: 3 }), {}), { get() { return 4; } });
try { print(z.n); } catch (e) { print(e.name); }

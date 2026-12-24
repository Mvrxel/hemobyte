function check(f) { try { print(f()); } catch (e) { print(e.name); } }
print(Proxy.name, Proxy.length, Proxy.revocable.length, Object.hasOwn(Proxy, "prototype"));
check(() => Proxy({}, {})); check(() => new Proxy(0, {})); check(() => Proxy.revocable({}, null));
var pair = Proxy.revocable({ a: 4 }, {}), p = pair.proxy, revoke = pair.revoke;
print(Object.keys(pair).join(), revoke.name === "", revoke.length, p.a);
pair = null;
print(revoke.call({}), revoke(), typeof p);
check(() => p.a); check(() => Reflect.set(p, "a", 3)); check(() => "a" in p); check(() => delete p.a);
check(() => Object.hasOwn(p, "x")); check(() => Reflect.defineProperty(p, "x", {}));
var inner = Proxy.revocable({ a: { n: 17 } }, { name: "handler", get get() {
    inner.revoke(); Object.keys({});
    return function (t, k) { return this.name + ":" + t[k].n; };
} });
print(inner.proxy.a); check(() => inner.proxy.a);

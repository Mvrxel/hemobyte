function check(f) { try { print(f()); } catch (e) { print(e.name); } }
function F(a, b) { if (new.target) { this.sum = a + b; this.ctor = new.target; } else return this.n + a + b; }
function G() {}
var h = {
    apply(t, r, args) { print(this === h, t === F, r.n, Array.isArray(args)); return Reflect.apply(t, r, args) * 2; },
    construct(t, args, ctor) { print(this === h, ctor === p, args.join()); return Reflect.construct(t, args, ctor); }
};
var p = new Proxy(F, h), bound = p.bind({ n: 4 }, 1);
print(typeof p, Object.prototype.toString.call(p), bound.name, bound.length, bound(3));
print(Reflect.apply(p, { n: 7 }, [2, 1]));
var x = new p(1, 2), y = Reflect.construct(p, [3, 4], G);
print(x.sum, x.ctor === p, x instanceof p, y.ctor === G, y instanceof G);
delete h.construct; print(new p(8, 9).ctor === p, new bound(3).sum);
h.construct = () => 1; check(() => new p()); check(() => new (new Proxy(() => 0, h))());
var r = Proxy.revocable(F, {}); r.revoke(); print(typeof r.proxy);
check(() => r.proxy()); check(() => new r.proxy());

// Only a non-object prototype requires looking through the newTarget's wrappers for its realm.
let calls = 0, reads = 0;
function Base() { calls++; }
const direct = Proxy.revocable(Base, { get() { direct.revoke(); } });
check(() => new direct.proxy());
function wrapped(proto) {
    const inner = Proxy.revocable(Base, {});
    return new Proxy(inner.proxy.bind(null), { get() { reads++; inner.revoke(); return proto; } });
}
for (const ctor of [Base, Object, Boolean, Number, String, Date, Error, RegExp]) {
    check(() => typeof Reflect.construct(ctor, [], wrapped(null)));
}
const custom = {};
print(Object.getPrototypeOf(Reflect.construct(Base, [], wrapped(custom))) === custom, calls, reads);

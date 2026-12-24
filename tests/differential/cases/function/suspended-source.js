const gen = function* /* name */ (x) { yield x; };
const fn = async function /* name */ (x) { return await x; };
const o = { *g() { yield 7; }, async a() { return 2; } };
for (const f of [gen, fn, o.g, o.a, async x => await x]) {
    print(JSON.stringify(f.toString()));
}

const G = gen.constructor, A = fn.constructor;
for (const C of [G, A]) {
    const f = C("x", "y=1 // default", "return x+y");
    print(f.name, f.length, Object.getPrototypeOf(f) === C.prototype, JSON.stringify(f.toString()));
    try { new f(); } catch (e) { print(e.name); }
    class D extends C {}
    print(new D() instanceof D);
    function Other() {}
    Other.prototype = 0;
    print(Object.getPrototypeOf(Reflect.construct(C, [], Other)) === C.prototype);
    for (const p of C === G ? ["yield", "x = yield 2"] : ["await", "x = await 1"]) {
        try { C(p, ""); print("accepted"); } catch (e) { print(e.name); }
    }
}
const g = new G("x", "yield x; return 7;");
const it = g(42);
print(Object.getPrototypeOf(it) === g.prototype, it.next().value, it.next().value);
new A("x", "return 1 + await x")(41).then(x => print(x));

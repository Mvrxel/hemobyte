function* f(a, b) { yield a + b; }
const get = Object.getPrototypeOf, gf = get(f), gp = get(f.prototype), ctor = gf.constructor;
print(f.name, f.length, f instanceof ctor, f instanceof Function, get(gf) === Function.prototype);
print(get(ctor) === Function, ctor.prototype === gf, gf.prototype === gp, gp.constructor === gf);
print(get(gp) === Iterator.prototype, get(f()) === f.prototype, f() instanceof f, f() instanceof Iterator);
for (const o of [f, f.prototype, f(), gf, gp, ctor]) {
    print(typeof o, Object.prototype.toString.call(o));
    for (const k of Reflect.ownKeys(o)) {
        const d = Object.getOwnPropertyDescriptor(o, k);
        print(String(k), d.writable, d.enumerable, d.configurable, typeof d.value === "function" ? d.value.length : "-");
    }
}
for (const method of [gp.next, gp.return, gp.throw]) {
    try { method.call(Object.create(gp)); } catch (e) { print(e.message); }
}
try { new f(); } catch (e) { print(e.message); }
try { Reflect.construct(f, []); } catch (e) { print(e.message); }
try { Reflect.construct(Object, [], f); } catch (e) { print(e.message); }
Object.defineProperty(f, "name", { get() { print("unexpected getter"); return "x"; } });
try { new f(); } catch (e) { print(e.name); }
f.prototype = null;
print(get(f()) === gp);
const p = {};
function* changed(a = (changed.prototype = p)) { return a; }
const it = changed();
print(get(it) === p, gp.next.call(it).value === p);
const obj = { x: 16, *run() { yield this.x; } };
print(obj.run.name, obj.run().next().value, get(obj.run.prototype) === gp);

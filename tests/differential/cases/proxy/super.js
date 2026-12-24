let log = "", receiver;
let base = new Proxy({ x: 2 }, {
    get(t, k, r) { log += "g" + (r === receiver); return Reflect.get(t, k, r); },
    set(t, k, v, r) { log += "s" + (r === receiver); return k !== "fail" && Reflect.set(t, k, v, r); }
});
class C {
    run() { super.x += 3; try { super.fail = 1; } catch (e) { print(e.name); } }
}
Object.setPrototypeOf(C.prototype, base);
receiver = new C(); receiver.run();
print(log, receiver.x, Object.hasOwn(receiver, "x"));
let raw = {}, fields = new Proxy(raw, { defineProperty(t, k, d) {
    print(k, d.value, d.enumerable); return Reflect.defineProperty(t, k, d);
} });
class D extends (new Proxy(function () { return fields; }, {})) { value = 7; }
print(new D() === fields, raw.value);

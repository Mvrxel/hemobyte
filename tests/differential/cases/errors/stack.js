const proto = Error.prototype;
const d = Object.getOwnPropertyDescriptor(proto, "stack");
print(Object.getOwnPropertyNames(proto).join(","));
print(d.get.name, d.get.length, d.set.name, d.set.length, d.enumerable, d.configurable);
const e = new RangeError("r"), trace = e.stack;
print(Object.getOwnPropertyNames(e).join(","), typeof trace, d.get.call(e) === trace);
print(proto.stack, Object.create(e).stack, d.get.call({}), d.get.call(new Proxy(e, {})));
e.stack = "override";
const own = Object.getOwnPropertyDescriptor(e, "stack");
print(own.value, own.writable, own.enumerable, own.configurable, d.get.call(e) === trace);
print(delete e.stack, e.stack === trace);
Object.defineProperty(e, "stack", { set(v) { print("setter", v); } });
print(d.set.call(e, "next"), d.get.call(e) === trace);
for (const [o, v] of [[null, ""], [e, 1], [proto, ""], [Object.freeze({}), ""]]) {
    try { d.set.call(o, v); } catch (ex) { print(ex.name, ex.message); }
}
try { null.x; } catch (ex) { print(ex.name, typeof ex.stack, Object.hasOwn(ex, "stack")); }
const group = new AggregateError([], "group");
print(Object.getOwnPropertyNames(group).join(","), typeof group.stack);
Promise.any([]).catch(function first(reason) {
    print(typeof reason.stack, Object.hasOwn(reason, "stack"));
    try { throw reason; } catch (ex) {
        const before = ex.stack;
        print(typeof before, before.includes("first"), Object.hasOwn(ex, "stack"));
        try { throw ex; } catch (again) { print(again.stack === before); }
    }
});

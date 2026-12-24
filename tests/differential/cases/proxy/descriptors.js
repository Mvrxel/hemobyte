function check(f) { try { print(f()); } catch (e) { print(e.name); } }
var t = Object.defineProperty({}, "x", { value: 1, writable: true });
var h = { defineProperty() { return true; }, getOwnPropertyDescriptor() { return { value: 1 }; } };
var p = new Proxy(t, h);
check(() => Object.hasOwn(p, "x")); check(() => Object.hasOwn(p, "no"));
check(() => Reflect.defineProperty(p, "x", { writable: false }));
check(() => Reflect.defineProperty(p, "n", { configurable: false }));
print(Reflect.defineProperty(p, "n", { value: 9 }), t.n);
h.getOwnPropertyDescriptor = () => ({ value: 3, configurable: true, enumerable: true });
print(p.hasOwnProperty("n"), p.propertyIsEnumerable("n"), Reflect.getOwnPropertyDescriptor(p, "n").writable);
h.getOwnPropertyDescriptor = () => ({ get value() { Object.defineProperty(t, "x", { writable: false }); return 1; } });
check(() => Object.getOwnPropertyDescriptor(p, "x").value);
print(Object.getOwnPropertyDescriptor(p, "x").value);
h.defineProperty = () => false;
check(() => Object.defineProperty(p, "q", {})); print(Reflect.defineProperty(p, "q", {}));

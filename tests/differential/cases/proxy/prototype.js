function check(f) { try { print(f()); } catch (e) { print(e.name); } }
function C() {}
var t = {}, trace = "", h = {
    getPrototypeOf(a) { trace += this === h && a === t ? "g" : "!"; return C.prototype; },
    setPrototypeOf(a, v) { trace += this === h && a === t ? "s" : "!"; return v !== null; }
};
var p = new Proxy(t, h);
print(Reflect.getPrototypeOf(p) === C.prototype, C.prototype.isPrototypeOf(p), p instanceof C, p.__proto__ === C.prototype);
print(Reflect.setPrototypeOf(p, null), Object.setPrototypeOf(p, Object.prototype) === p, trace);
check(() => Object.setPrototypeOf(p, null)); h.getPrototypeOf = () => 1; check(() => Object.getPrototypeOf(p));
h.getPrototypeOf = () => null; print(Reflect.getPrototypeOf(p)); Object.preventExtensions(t);
check(() => Reflect.getPrototypeOf(p)); check(() => Reflect.setPrototypeOf(p, C.prototype));
print(Reflect.setPrototypeOf(p, Object.prototype));
var f = new Proxy({}, {}); print(Object.setPrototypeOf(f, null) === f, Object.getPrototypeOf(f));

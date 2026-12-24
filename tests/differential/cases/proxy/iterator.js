var events = "", t = Object.create(Iterator.prototype);
var p = new Proxy(t, {
    getOwnPropertyDescriptor(t, k) { events += "D"; return Reflect.getOwnPropertyDescriptor(t, k); },
    defineProperty(t, k, d) { events += "F"; return Reflect.defineProperty(t, k, d); }
});
p.constructor = 4; p[Symbol.toStringTag] = "outer";
print(t.constructor, Object.prototype.toString.call(p), events);

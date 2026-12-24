var log = "", list = {
    get length() { log += "L"; return { valueOf() { log += "V"; return 2.9; } }; },
    get 0() { log += "0"; return { n: 3 }; },
    __proto__: { get 1() { log += "1"; return 4; } }
};
function sum(a, b) { "use strict"; return this + a.n + b; }
print(Reflect.apply(sum, 5, list), log);
function C(a, b) { this.x = a.n * b; this.nt = new.target; return 0; }
function D() {}
D.prototype = { p: 9 };
var o = Reflect.construct(C, list, D);
print(o.x, o.nt === D, o.p, Reflect.getPrototypeOf(o) === D.prototype, log);
print(Reflect.construct(C, [{ n: 1 }, 2]).nt === C);
print(Reflect.construct(function () { return o; }, [], D) === o);
print(Reflect.construct(Object, [o], D) !== o, Reflect.construct(Object, [o]) === o);
D.prototype = 1;
print(Reflect.getPrototypeOf(Reflect.construct(C, list, D)) === Object.prototype);

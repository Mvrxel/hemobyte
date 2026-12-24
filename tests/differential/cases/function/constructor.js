globalThis.globalName = 42;
function build(globalName) {
    "use strict";
    return Function("a", "b = globalName // parameter", "return [this === globalThis, a, b] // body");
}
const f = build(0);
print(f.name, f.length, f(1).join(","), JSON.stringify(f.toString()));
print(JSON.stringify(new Function().toString()), Function("'use strict'; return this")() === undefined);
print(Function("{x}", "...ys", "return () => x + ys.length")({x: 40}, 1, 2)());
print(Function("x,x", "return x")(1, 2), Function("return arguments.length")(3, 4));
print(JSON.stringify(Function("π", "/*😀*/\r\nreturn π;").toString()));
const C = Function("n", "this.n = n; this.ctor = new.target");
const instance = new C(7);
print(instance.n, instance.ctor === C, instance instanceof C, C.prototype.constructor === C);
class Derived extends Function {}
const d = new Derived("return 42");
print(d(), d instanceof Derived, Object.getPrototypeOf(d) === Derived.prototype);
function T() {}
T.prototype = 1;
print(Object.getPrototypeOf(Reflect.construct(Function, [], T)) === Function.prototype);

let log = "";
function part(text) { return { toString() { log += text; return text; } }; }
try { Function(part("x)"), part("y"), part("return 3")); } catch (e) { print(log, e.name); }
try { Function({ toString() { throw "stop"; } }, part("never")); } catch (e) { print(log, e); }
for (const args of [["a,a", "'use strict';"], ["{x}", "x", ""], ["a=1,a", ""], ["implements", "'use strict'"],
                    ["...a,", ""], ["x", "let x"], ["return super.x"], ["return x.#p"], [Symbol()]]) {
    try { Function(...args); print("accepted"); } catch (e) { print(e.name); }
}

const val = { toString() { throw "coerced"; } }, sym = Symbol();
let order = "";
function tag(s, x, y) {
    "use strict";
    print(this === obj, this === undefined, arguments.length, x === val, y === sym, order);
    return s.join("/");
}
const obj = { get tag() { order += "get"; return tag; } };
function arg(n, x) { order += n; return x; }
print(obj["tag"]`a${arg(1, val)}b${arg(2, sym)}c`);
print((obj?.tag)`group`, (0, obj.tag)`plain`);
try { (null?.tag)`bad${arg(3)}`; } catch (e) { print(e.name, order); }
function change() { this[1] = 99; }
function mapped(t, x) { arguments[0]`a`; return x; }
print(mapped(change, 1));
function ctor(s) { return function (x) { this.x = s[0] + x; }; }
print(new ctor`pre`(42).x);
class Base { tag(s) { return this.x + s[0]; } }
class Derived extends Base { x = "child"; run() { return super.tag`!`; } }
print(new Derived().run());

class Base { m(v) { return this.n + v; } static n() { return 7; } }
class Box extends Base {
    n = 4;
    first = this.#m(1);
    static { this.start = this.#n(); }
    #m(v) { return super.m(v); }
    #self() { return this; }
    receivers() { print(this?.#self() === this, (this.#self)() === this, (this?.#self)() === this); }
    static #n() { return super.n(); }
    static has(o) { return [#m in o, #n in o].join(); }
    static read(o) { return o?.#m; }
    static write(o) { o.#m = print("rhs"); }
}
class Child extends Box {}
let b = new Child(), m = Box.read(b);
b.receivers();
print(b.first, Box.start, m.name, m.length, m.call({n: 8}, 2), m === Box.read(new Box()));
print(Box.has(b), Box.has(Box), Box.has(Child), Box.has(Object.create(b)), Box.read(null));
print(Object.getOwnPropertySymbols(b).length, Object.getOwnPropertySymbols(Box).length);
try { Box.read({}); } catch (e) { print(e.name); }
try { Box.write(b); } catch (e) { print(e.name); }
try { new m(); } catch (e) { print(e.name); }

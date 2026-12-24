class Box {
    before = #x in this;
    #x = 2;
    #f = function (v) { return this.#x += v; };
    after = #x in this;
    static #total = 0;
    static { this.#total++; }
    static read(o) { return o?.#x; }
    static has(o) { return #x in o; }
    static total() { return this.#total; }
    step() { return [this.#x++, this.#f(3), this.#f.name].join(); }
}
class Child extends Box { #x = 9; get own() { return this.#x; } }
let b = new Child();
print(b.before, b.after, b.own, b.step(), Box.read(b), Box.read(null), Box.total());
print(Box.has(b), Box.has(Object.create(b)), Box.has({"#x": 1}));
print(Object.keys(b).join(), Object.getOwnPropertyNames(b).join(), Object.getOwnPropertySymbols(b).length);
Object.freeze(b);
print(b.step());
try { Box.read({}); } catch (e) { print(e.name); }
try { Box.has(3); } catch (e) { print(e.name); }
try { Child.total(); } catch (e) { print(e.name); }

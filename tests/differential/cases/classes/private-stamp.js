class Receiver { constructor(o) { return o; } }
class Stamp extends Receiver {
    #method() { return this.v; }
    static has(o) { return #method in o; }
    static call(o) { return o.#method(); }
}
let obj = {v: 3};
print(Stamp.has(obj), new Stamp(obj) === obj, Stamp.has(obj), Stamp.call(obj));
try { new Stamp(obj); } catch (e) { print(e.name); }
try { Stamp.call({v: 1}); } catch (e) { print(e.name); }
print(Stamp.has(Stamp.prototype), Stamp.has(Object.create(obj)));

class Point {
    constructor(x, y = 4) { this.x = x; this.y = y; }
    get sum() { return this.x + this.y; }
    set sum(v) { this.x = v - this.y; }
    static make(x) { return new this(x); }
    static() { return this; }
}
let p = Point.make(5);
let m = p.static;
print(Point.name, Point.length, p.sum, m() === undefined, p.constructor === Point);
p.sum = 20;
let d = Object.getOwnPropertyDescriptor(Point.prototype, "sum");
print(p.x, d.get.name, d.set.name, d.enumerable, d.configurable);
print(Object.keys(Point.prototype).length, Object.keys(Point).length, m.prototype);
try { Point(); } catch (e) { print(e.name); }
try { new m(); } catch (e) { print(e.name); }

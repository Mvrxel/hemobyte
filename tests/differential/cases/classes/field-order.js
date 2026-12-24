let log = "";
function note(x) { log += x; return x; }
function key(x) { return { toString() { return note(x); } }; }
class A {
    x = note("x");
    constructor(a = note("p")) { note("a"); }
    set y(v) { note("!"); }
    get text() { return this.x + this.y; }
}
class B extends A {
    [key("y")] = note("Y");
    static [key("S")] = note("s");
    static { note(this.later()); }
    [key("M")]() { return super.text; }
    static later() { return "b"; }
    constructor(a = note("d")) { let make = () => super(); note(make().y); }
    z;
}
print(log, B.S);
let b = new B();
print(log, b.M(), Object.keys(b).join(), "z" in b);
new B(1);
print(log);

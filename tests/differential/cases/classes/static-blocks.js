class Base {
    static f() { return this.x + 1; }
    get value() { return this.v * 2; }
}
class C extends Base {
    static x = 4;
    static { var x = 9; this.read = () => [x, super.f(), new.target]; }
    static next = super.f();
    static { var x = 7; print(x, this === C, C.next, this.read().join()); }
    v = C.x;
    first = super.value;
    read = () => super.value;
    target = new.target;
    static instance = new this();
}
let c = C.instance;
c.v++;
print(c.first, c.read(), c.target, typeof x, c.read.name);
try { class D { static { throw 7; } static x = print("wrong"); } } catch (e) { print(e); }

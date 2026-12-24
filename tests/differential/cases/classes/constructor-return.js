class A {
    constructor(x) { if (!x) throw "retry"; return { x, target: new.target }; }
}
class B extends A {
    constructor(x) {
        try { super(0); } catch (e) { print(e); }
        try { return; } finally { super(x); }
    }
}
class C extends B {}
let c = new C(17);
print(c.x, c.target === C, c instanceof C);
class D extends null { constructor() { return { n: 4 }; } }
print(new D().n);

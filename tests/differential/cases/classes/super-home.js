class A {
    kind() { return "instance"; }
    static kind() { return "class"; }
}
class B extends A {
    constructor() {
        let before = 7;
        try { before = this; } catch (e) { print(e.name, before); }
        super();
        print(super.kind());
    }
    static f() { return super.kind(); }
}
new B();
print(B.f());
let home = { __proto__: { get v() { return this.x; } }, m() { return () => super.v; } };
let f = home.m.call({ x: 6 });
print(f(), Object.keys(home).join());

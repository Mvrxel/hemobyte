let calls = 0;
class A { constructor() { calls++; } }
class B extends A {
    constructor(i) {
        if (i === 0) return this;
        if (i === 1) return;
        if (i === 2) return 5;
        if (i === 3) return { x: 7 };
        super();
        super();
    }
}
for (let i = 0; i < 5; i++) {
    try { print(new B(i).x); } catch (e) { print(e.name); }
}
class NullBase extends null {}
print(calls, Object.getPrototypeOf(NullBase.prototype));
try { new NullBase(); } catch (e) { print(e.name); }

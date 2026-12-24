class Base {
    constructor(a, b) { this.value = a * 10 + b; this.target = new.target; }
    f() { return this.value; }
    static id() { return this.name; }
}
class Next extends Base {
    constructor(a, b) { let self = super(b, a); print(self === this); }
    f() { return super.f() + 1; }
    static id() { return super.id() + "!"; }
}
class Final extends Next {}
let x = new Final(2, 7);
print(x.target === Final, x.f(), Final.id(), Final.length, Next.length);
print(x instanceof Base, x instanceof Next, x instanceof Final);
print(Object.getPrototypeOf(Final) === Next, Object.getPrototypeOf(Final.prototype) === Next.prototype);
